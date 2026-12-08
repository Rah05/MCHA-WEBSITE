// Pop-up calendar tests (SCRUM-23: SCRUM-125 to SCRUM-130). Run with: npm test
// Needs a working MySQL database from backend/.env (run `npm run db:setup` first).
require('dotenv').config();
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret';

const { describe, test, before, beforeEach, after } = require('node:test');
const assert = require('node:assert');
const pool = require('../db/pool');
const app = require('../server');
const { signToken } = require('../middleware/auth');
const { shopToday, addDays } = require('../utils/shopTime');

const EMAIL_SUFFIX = '@popups-test.example.com';
const NAME_TAG = '[popups-test]'; // every test pop-up's name ends with this, for clean-up
const tokens = {};
let server;
let baseUrl;

// Far from the sample pop-ups, so the tests never collide with seeded rows.
const DAY = addDays(shopToday(), 400);

async function call(method, path, { token, body } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const res = await fetch(baseUrl + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  return { status: res.status, body: await res.json().catch(() => ({})) };
}

async function addUser(name, role) {
  const [[roleRow]] = await pool.query('SELECT id FROM roles WHERE name = ?', [role]);
  const [result] = await pool.query('INSERT INTO users (email, password_hash, role_id) VALUES (?, ?, ?)', [
    `${name}${EMAIL_SUFFIX}`,
    'not-a-real-hash',
    roleRow.id,
  ]);
  tokens[name] = signToken({ id: result.insertId });
}

function popup(overrides = {}) {
  return {
    name: `Test Park ${NAME_TAG}`,
    shortName: 'Test Park',
    area: 'Sacramento',
    address: '1 Test Way, Sacramento, CA',
    date: DAY,
    startTime: '09:00',
    endTime: '13:00',
    ...overrides,
  };
}

const create = (body, token = tokens.boss) => call('POST', '/api/admin/popups', { token, body });
const publicRange = (from, to) => call('GET', `/api/popups?from=${from}&to=${to}`);

async function cleanUp() {
  await pool.query('DELETE FROM popups WHERE name LIKE ?', [`%${NAME_TAG}`]);
  await pool.query('DELETE FROM users WHERE email LIKE ?', [`%${EMAIL_SUFFIX}`]);
}

describe('Pop-up calendar', () => {
  before(async () => {
    await cleanUp();
    await addUser('boss', 'admin');
    await addUser('staffer', 'staff');
    await addUser('shopper', 'customer');
    server = app.listen(0);
    baseUrl = `http://localhost:${server.address().port}`;
  });

  beforeEach(async () => {
    await pool.query('DELETE FROM popups WHERE name LIKE ?', [`%${NAME_TAG}`]);
  });

  after(async () => {
    await cleanUp();
    server.close();
    await pool.end();
  });

  test('an admin adds a pop-up and it shows on the public calendar', async () => {
    const res = await create(popup({ description: 'Bring a friend', mapQuery: 'Test Park Sacramento' }));
    assert.strictEqual(res.status, 201);
    assert.strictEqual(res.body.popups.length, 1);
    const [made] = res.body.popups;
    assert.deepStrictEqual(
      [made.date, made.startTime, made.endTime, made.status, made.staffNeeded, made.seriesId],
      [DAY, '09:00', '13:00', 'scheduled', 2, null]
    );

    const listed = await publicRange(DAY, DAY);
    assert.strictEqual(listed.status, 200);
    const shown = listed.body.popups.find((p) => p.id === made.id);
    assert.ok(shown, 'on the public calendar');
    assert.strictEqual(shown.mapQuery, 'Test Park Sacramento');
    assert.strictEqual(shown.staffNeeded, undefined, 'staff numbers are not public');
    assert.strictEqual(shown.seriesId, undefined);
  });

  test('repeatWeeks adds the same weekday each week as one series', async () => {
    const res = await create(popup({ repeatWeeks: 4 }));
    assert.strictEqual(res.status, 201);
    const dates = res.body.popups.map((p) => p.date);
    assert.deepStrictEqual(dates, [DAY, addDays(DAY, 7), addDays(DAY, 14), addDays(DAY, 21)]);
    const series = new Set(res.body.popups.map((p) => p.seriesId));
    assert.strictEqual(series.size, 1);
    assert.ok([...series][0], 'has a series id');
  });

  test('a clash with an existing pop-up adds nothing at all', async () => {
    await create(popup({ date: addDays(DAY, 14) }));
    const res = await create(popup({ repeatWeeks: 3 }));
    assert.strictEqual(res.status, 409);
    assert.match(res.body.error, new RegExp(addDays(DAY, 14)));
    const [[{ count }]] = await pool.query('SELECT COUNT(*) AS count FROM popups WHERE name LIKE ?', [`%${NAME_TAG}`]);
    assert.strictEqual(count, 1, 'the series was rolled back');
  });

  test('bad input is rejected', async () => {
    const bad = [
      popup({ name: '' }),
      popup({ date: '2026-02-30' }),
      popup({ date: addDays(shopToday(), -1) }),
      popup({ startTime: '9am' }),
      popup({ startTime: '14:00', endTime: '13:00' }),
      popup({ staffNeeded: -1 }),
      popup({ repeatWeeks: 27 }),
      popup({ status: 'cancelled' }),
      popup({ area: 'Line one\nline two' }),
      { ...popup(), price: 5 },
    ];
    for (const body of bad) {
      assert.strictEqual((await create(body)).status, 400, JSON.stringify(body));
    }
  });

  test('only admins can change pop-ups; staff can read the admin list', async () => {
    assert.strictEqual((await call('POST', '/api/admin/popups', { body: popup() })).status, 401);
    assert.strictEqual((await create(popup(), tokens.shopper)).status, 403);
    assert.strictEqual((await create(popup(), tokens.staffer)).status, 403);

    const made = (await create(popup())).body.popups[0];
    const path = `/api/admin/popups/${made.id}`;
    assert.strictEqual((await call('PATCH', path, { token: tokens.staffer, body: { area: 'X' } })).status, 403);
    assert.strictEqual((await call('DELETE', path, { token: tokens.staffer })).status, 403);

    const staffList = await call('GET', `/api/admin/popups?from=${DAY}&to=${DAY}`, { token: tokens.staffer });
    assert.strictEqual(staffList.status, 200);
    assert.ok(staffList.body.popups.some((p) => p.id === made.id));
    assert.strictEqual((await call('GET', '/api/admin/popups', { token: tokens.shopper })).status, 403);
  });

  test('editing one day leaves the rest of its series alone', async () => {
    const days = (await create(popup({ repeatWeeks: 3 }))).body.popups;
    const res = await call('PATCH', `/api/admin/popups/${days[1].id}`, {
      token: tokens.boss,
      body: { startTime: '10:00', date: addDays(days[1].date, 1) },
    });
    assert.strictEqual(res.status, 200);
    assert.deepStrictEqual([res.body.popups[0].startTime, res.body.popups[0].date], ['10:00', addDays(days[1].date, 1)]);

    const all = (await call('GET', `/api/admin/popups?q=${encodeURIComponent(NAME_TAG)}&from=${DAY}`, { token: tokens.boss }))
      .body.popups;
    assert.deepStrictEqual(all.map((p) => p.startTime), ['09:00', '10:00', '09:00']);
  });

  test('applyToSeries changes this day and the later ones, not earlier ones', async () => {
    const days = (await create(popup({ repeatWeeks: 3 }))).body.popups;
    const res = await call('PATCH', `/api/admin/popups/${days[1].id}`, {
      token: tokens.boss,
      body: { endTime: '15:00', applyToSeries: true },
    });
    assert.strictEqual(res.status, 200);
    assert.deepStrictEqual(res.body.popups.map((p) => p.id), [days[1].id, days[2].id]);
    const [[first]] = await pool.query("SELECT TIME_FORMAT(end_time, '%H:%i') AS t FROM popups WHERE id = ?", [days[0].id]);
    assert.strictEqual(first.t, '13:00');

    const moveAll = await call('PATCH', `/api/admin/popups/${days[1].id}`, {
      token: tokens.boss,
      body: { date: addDays(DAY, 50), applyToSeries: true },
    });
    assert.strictEqual(moveAll.status, 400, 'a series cannot be moved to one date');
  });

  test('a cancelled pop-up leaves the public calendar and can be restored', async () => {
    const made = (await create(popup())).body.popups[0];
    const path = `/api/admin/popups/${made.id}`;
    const cancelled = await call('PATCH', path, { token: tokens.boss, body: { status: 'cancelled' } });
    assert.strictEqual(cancelled.body.popups[0].status, 'cancelled');
    assert.ok(!(await publicRange(DAY, DAY)).body.popups.some((p) => p.id === made.id));

    const onlyCancelled = await call('GET', `/api/admin/popups?status=cancelled&from=${DAY}&to=${DAY}`, { token: tokens.boss });
    assert.ok(onlyCancelled.body.popups.every((p) => p.status === 'cancelled'));
    assert.ok(onlyCancelled.body.popups.some((p) => p.id === made.id));

    await call('PATCH', path, { token: tokens.boss, body: { status: 'scheduled' } });
    assert.ok((await publicRange(DAY, DAY)).body.popups.some((p) => p.id === made.id));
  });

  test('delete removes one day, or the rest of the series with series=future', async () => {
    const days = (await create(popup({ repeatWeeks: 4 }))).body.popups;
    const one = await call('DELETE', `/api/admin/popups/${days[0].id}`, { token: tokens.boss });
    assert.deepStrictEqual(one.body.deleted, [days[0].id]);

    const rest = await call('DELETE', `/api/admin/popups/${days[2].id}?series=future`, { token: tokens.boss });
    assert.deepStrictEqual(rest.body.deleted.sort(), [days[2].id, days[3].id].sort());
    const [left] = await pool.query('SELECT id FROM popups WHERE name LIKE ?', [`%${NAME_TAG}`]);
    assert.deepStrictEqual(left.map((r) => r.id), [days[1].id]);

    assert.strictEqual((await call('DELETE', `/api/admin/popups/${days[0].id}`, { token: tokens.boss })).status, 404);
    assert.strictEqual((await call('DELETE', '/api/admin/popups/abc', { token: tokens.boss })).status, 400);
  });

  test('deleting a pop-up keeps staff shifts linked to it', async () => {
    const made = (await create(popup())).body.popups[0];
    const [[user]] = await pool.query('SELECT id FROM users WHERE email = ?', [`staffer${EMAIL_SUFFIX}`]);
    const [shift] = await pool.query(
      "INSERT INTO shifts (user_id, shift_date, start_time, end_time, type, popup_id) VALUES (?, ?, '08:30', '13:30', 'Pop-up', ?)",
      [user.id, DAY, made.id]
    );
    await call('DELETE', `/api/admin/popups/${made.id}`, { token: tokens.boss });
    const [[kept]] = await pool.query('SELECT popup_id FROM shifts WHERE id = ?', [shift.insertId]);
    assert.strictEqual(kept.popup_id, null);
    await pool.query('DELETE FROM shifts WHERE id = ?', [shift.insertId]);
  });

  test('the public calendar needs a sensible date range', async () => {
    assert.strictEqual((await call('GET', '/api/popups')).status, 400);
    assert.strictEqual((await publicRange(DAY, addDays(DAY, -1))).status, 400);
    assert.strictEqual((await publicRange(DAY, addDays(DAY, 101))).status, 400);
    assert.strictEqual((await publicRange(DAY, addDays(DAY, 41))).status, 200);
  });

  test('admin search matches name, area and address', async () => {
    await create(popup());
    await create(popup({ name: `Other Spot ${NAME_TAG}`, shortName: 'Other', area: 'Folsom', address: '9 Lake Rd' }));
    const search = async (q) =>
      (await call('GET', `/api/admin/popups?from=${DAY}&q=${encodeURIComponent(q)}`, { token: tokens.boss })).body.popups.map(
        (p) => p.shortName
      );
    assert.deepStrictEqual(await search('folsom'), ['Other']);
    assert.deepStrictEqual(await search('Lake Rd'), ['Other']);
    assert.deepStrictEqual((await search(NAME_TAG)).sort(), ['Other', 'Test Park']);
    assert.deepStrictEqual(await search('100%'), [], 'a % is matched literally');
  });
});
