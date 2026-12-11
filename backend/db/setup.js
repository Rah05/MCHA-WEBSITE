// Creates the database (if missing) and applies db/schema.sql.
// Usage: npm run db:setup          (reads DATABASE_URL from backend/.env)
//        npm run db:seed           (also adds sample products from db/seed.sql)
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

// schema.sql uses CREATE TABLE IF NOT EXISTS, so a column added to a table later never
// reaches a database that already has that table. Each entry here adds one such column
// when it's missing, so `npm run db:setup` brings an existing database up to date
// without deleting anything. MySQL 8 has no ADD COLUMN IF NOT EXISTS, hence the check.
const COLUMN_UPDATES = [
  // SCRUM-101: lets a password reset sign the user out on every device.
  { table: 'users', column: 'token_version', definition: 'INT NOT NULL DEFAULT 0 AFTER reset_token_expires' },
  // SCRUM-86: contact and shipping details saved at checkout. Listed in order, since each
  // is placed AFTER the one before it.
  { table: 'orders', column: 'customer_phone', definition: 'VARCHAR(50) AFTER customer_name' },
  { table: 'orders', column: 'shipping_address', definition: 'VARCHAR(200) AFTER customer_phone' },
  { table: 'orders', column: 'shipping_address2', definition: 'VARCHAR(100) AFTER shipping_address' },
  { table: 'orders', column: 'shipping_city', definition: 'VARCHAR(100) AFTER shipping_address2' },
  { table: 'orders', column: 'shipping_state', definition: 'VARCHAR(100) AFTER shipping_city' },
  { table: 'orders', column: 'shipping_zip', definition: 'VARCHAR(20) AFTER shipping_state' },
  { table: 'orders', column: 'shipping_country', definition: 'VARCHAR(100) AFTER shipping_zip' },
  { table: 'orders', column: 'shipping_cost', definition: 'DECIMAL(10,2) NOT NULL DEFAULT 0 AFTER subtotal' },
  // Admin notes on wholesale inquiries, shown only on the admin pages.
  { table: 'wholesale_inquiries', column: 'admin_note', definition: 'TEXT AFTER status' },
];

async function applyColumnUpdates(db) {
  for (const { table, column, definition } of COLUMN_UPDATES) {
    const [rows] = await db.query(
      'SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?',
      [table, column]
    );
    if (rows.length === 0) {
      await db.query(`ALTER TABLE \`${table}\` ADD COLUMN \`${column}\` ${definition}`);
      console.log(`Added column ${table}.${column}.`);
    }
  }
}

// The same problem for ENUM columns: when schema.sql adds a value to an ENUM, an existing
// table keeps the old list, and inserting the new value fails with "Data truncated".
// Each entry is the column's full, current list; a missing value is added with MODIFY.
// Values are only ever added: if the database has a value that isn't in the list, the
// column is left alone (a MODIFY would fail on, or silently blank, rows using it).
// Keep `values` and `notNullDefault` in step with the column in schema.sql.
const ENUM_UPDATES = [
  // SCRUM-103: adds 'preparing' and 'ready' between 'paid' and 'fulfilled'.
  {
    table: 'orders',
    column: 'status',
    values: ['pending', 'paid', 'preparing', 'ready', 'fulfilled', 'cancelled', 'refunded'],
    notNullDefault: 'pending',
  },
];

/** Reads an ENUM column's values, e.g. "enum('a','b')" -> ['a', 'b']. null if not an ENUM. */
function parseEnumValues(columnType) {
  const match = /^enum\((.*)\)$/i.exec(columnType);
  if (!match) return null;
  return [...match[1].matchAll(/'((?:[^']|'')*)'/g)].map((m) => m[1].replace(/''/g, "'"));
}

async function applyEnumUpdates(db, updates = ENUM_UPDATES) {
  for (const { table, column, values, notNullDefault } of updates) {
    const [rows] = await db.query(
      'SELECT COLUMN_TYPE AS type FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?',
      [table, column]
    );
    if (rows.length === 0) continue; // table or column not created yet; schema.sql handles it
    const current = parseEnumValues(rows[0].type);
    if (!current) continue;

    const missing = values.filter((v) => !current.includes(v));
    if (missing.length === 0) continue;
    const unknown = current.filter((v) => !values.includes(v));
    if (unknown.length > 0) {
      console.warn(
        `Skipped updating ${table}.${column}: the database has values not in setup.js (${unknown.join(', ')}).`
      );
      continue;
    }

    const list = values.map((v) => db.escape(v)).join(',');
    await db.query(
      `ALTER TABLE \`${table}\` MODIFY \`${column}\` ENUM(${list}) NOT NULL DEFAULT ${db.escape(notNullDefault)}`
    );
    console.log(`Added ${missing.join(', ')} to ${table}.${column}.`);
  }
}

async function main() {
  if (!process.env.DATABASE_URL) {
    console.error('DATABASE_URL is not set. Copy .env.example to .env and fill it in.');
    process.exit(1);
  }

  const url = new URL(process.env.DATABASE_URL);
  const database = decodeURIComponent(url.pathname.replace(/^\//, ''));
  if (!database) {
    console.error('DATABASE_URL must end with a database name, e.g. mysql://root:pass@localhost:3306/mcha');
    process.exit(1);
  }

  const ssl = process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : undefined;

  // Connect without a database first so we can create it
  url.pathname = '/';
  const server = await mysql.createConnection({ uri: url.toString(), ssl });
  await server.query(
    `CREATE DATABASE IF NOT EXISTS \`${database.replace(/`/g, '``')}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
  );
  await server.end();

  const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  const db = await mysql.createConnection({
    uri: process.env.DATABASE_URL,
    ssl,
    multipleStatements: true,
  });
  await db.query(schema);
  await applyColumnUpdates(db);
  await applyEnumUpdates(db);
  if (process.argv.includes('--seed')) {
    await db.query(fs.readFileSync(path.join(__dirname, 'seed.sql'), 'utf8'));
    const [[{ count }]] = await db.query('SELECT COUNT(*) AS count FROM products');
    console.log(`Sample data loaded (${count} products).`);
  }
  const [tables] = await db.query('SHOW TABLES');
  await db.end();

  console.log(`Database "${database}" is ready. Tables: ${tables.map((t) => Object.values(t)[0]).join(', ')}`);
}

// Runs only as `npm run db:setup`; tests require this file for its helpers.
if (require.main === module) {
  main().catch((err) => {
    console.error('Database setup failed:', err.code || '', err.message);
    process.exit(1);
  });
}

module.exports = { ENUM_UPDATES, parseEnumValues, applyEnumUpdates };
