// db:setup upgrade tests: existing databases get new ENUM values (SCRUM-103). Run with: npm test
// Needs a working MySQL database from backend/.env (run `npm run db:setup` first).
// Uses its own scratch tables, so the real orders table is never altered.
require('dotenv').config();

const { describe, test, after } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const pool = require('../db/pool');
const { ENUM_UPDATES, parseEnumValues, applyEnumUpdates } = require('../db/setup');

const OLD_STATUSES = ['pending', 'paid', 'fulfilled', 'cancelled', 'refunded']; // before #32
const NEW_STATUSES = ['pending', 'paid', 'preparing', 'ready', 'fulfilled', 'cancelled', 'refunded'];
const SCRATCH = 'db_setup_enum_test';
const SCRATCH_ODD = 'db_setup_enum_test_odd';

const enumSql = (values) => `ENUM(${values.map((v) => `'${v}'`).join(',')})`;
const scratchUpdate = (table) => [{ table, column: 'status', values: NEW_STATUSES, notNullDefault: 'pending' }];

async function columnType(table) {
  const [[row]] = await pool.query(
    'SELECT COLUMN_TYPE AS type, COLUMN_DEFAULT AS def, IS_NULLABLE AS nullable FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?',
    [table, 'status']
  );
  return row;
}

async function dropScratch() {
  await pool.query(`DROP TABLE IF EXISTS \`${SCRATCH}\`, \`${SCRATCH_ODD}\``);
}

describe('db:setup brings existing ENUM columns up to date (SCRUM-103)', () => {
  after(async () => {
    await dropScratch();
    await pool.end();
  });

  test('parseEnumValues reads MySQL ENUM column types', () => {
    assert.deepStrictEqual(parseEnumValues("enum('pending','paid')"), ['pending', 'paid']);
    assert.deepStrictEqual(parseEnumValues("ENUM('it''s')"), ["it's"]);
    assert.strictEqual(parseEnumValues('varchar(20)'), null);
  });

  test("the orders.status entry matches schema.sql's definition", () => {
    const schema = fs.readFileSync(path.join(__dirname, '../db/schema.sql'), 'utf8');
    const ordersTable = /CREATE TABLE IF NOT EXISTS orders \(([\s\S]*?)\) ENGINE/.exec(schema)[1];
    const statusLine = /^\s*status (ENUM\([^)]*\))\s+NOT NULL DEFAULT '([^']+)'/m.exec(ordersTable);
    assert.ok(statusLine, 'orders.status is defined in schema.sql');
    const entry = ENUM_UPDATES.find((u) => u.table === 'orders' && u.column === 'status');
    assert.deepStrictEqual(entry.values, parseEnumValues(statusLine[1]), 'same values, same order');
    assert.strictEqual(entry.notNullDefault, statusLine[2]);
  });

  test('a table created before #32 gets preparing and ready, and keeps its orders', async () => {
    await dropScratch();
    await pool.query(
      `CREATE TABLE \`${SCRATCH}\` (id INT PRIMARY KEY, status ${enumSql(OLD_STATUSES)} NOT NULL DEFAULT 'pending')`
    );
    await pool.query(`INSERT INTO \`${SCRATCH}\` VALUES (1, 'fulfilled'), (2, 'paid')`);

    // The bug this fixes: the old column refuses the new status.
    await assert.rejects(
      pool.query(`UPDATE \`${SCRATCH}\` SET status = 'preparing' WHERE id = 2`),
      /Data truncated/
    );

    await applyEnumUpdates(pool, scratchUpdate(SCRATCH));

    const col = await columnType(SCRATCH);
    assert.deepStrictEqual(parseEnumValues(col.type), NEW_STATUSES);
    assert.strictEqual(col.def, 'pending');
    assert.strictEqual(col.nullable, 'NO');

    const [rows] = await pool.query(`SELECT id, status FROM \`${SCRATCH}\` ORDER BY id`);
    assert.deepStrictEqual(rows.map((r) => r.status), ['fulfilled', 'paid'], 'existing orders unchanged');

    await pool.query(`UPDATE \`${SCRATCH}\` SET status = 'preparing' WHERE id = 2`);
    const [[updated]] = await pool.query(`SELECT status FROM \`${SCRATCH}\` WHERE id = 2`);
    assert.strictEqual(updated.status, 'preparing');
  });

  test('running it again changes nothing', async () => {
    const before = await columnType(SCRATCH);
    await applyEnumUpdates(pool, scratchUpdate(SCRATCH));
    assert.deepStrictEqual(await columnType(SCRATCH), before);
  });

  test('a column with a value setup.js does not know about is left alone', async () => {
    await pool.query(
      `CREATE TABLE \`${SCRATCH_ODD}\` (id INT PRIMARY KEY, status ${enumSql([...OLD_STATUSES, 'on_hold'])} NOT NULL DEFAULT 'pending')`
    );
    await pool.query(`INSERT INTO \`${SCRATCH_ODD}\` VALUES (1, 'on_hold')`);
    const before = await columnType(SCRATCH_ODD);

    await applyEnumUpdates(pool, scratchUpdate(SCRATCH_ODD));

    assert.deepStrictEqual(await columnType(SCRATCH_ODD), before, 'not modified');
    const [[row]] = await pool.query(`SELECT status FROM \`${SCRATCH_ODD}\` WHERE id = 1`);
    assert.strictEqual(row.status, 'on_hold', 'no order lost its status');
  });

  test('a table that does not exist yet is skipped', async () => {
    await applyEnumUpdates(pool, scratchUpdate('db_setup_enum_test_missing'));
  });
});
