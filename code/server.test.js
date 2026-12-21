const test = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');

const base = (process.env.MANUS_WEBDEV_TEST_BASE_URL || `http://127.0.0.1:${process.env.PORT || 3000}`).replace(/\/$/, '');

test('ranking validates nicknames, keeps the best run, aggregates classes, and deduplicates submissions', async () => {
  const nickname = `Trip${Date.now().toString(36)}`;
  const submit = async (record) => fetch(`${base}/api/scores`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(record),
  });

  const invalid = await submit({ nickname: 'x', classId: 'warrior', cycle: 1, rooms: 0, level: 1, runId: randomUUID() });
  assert.equal(invalid.status, 400);

  const firstRun = { nickname, classId: 'mage', cycle: 2, rooms: 7, level: 4, runId: randomUUID() };
  const first = await submit(firstRun);
  assert.equal(first.status, 200);
  const duplicate = await submit(firstRun);
  assert.equal(duplicate.status, 200);
  const lower = await submit({ nickname: nickname.toLowerCase(), classId: 'mage', cycle: 1, rooms: 20, level: 8, runId: randomUUID() });
  assert.equal(lower.status, 200);

  const response = await fetch(`${base}/api/leaderboard?all=1`);
  assert.equal(response.status, 200);
  const payload = await response.json();
  const entry = payload.entries.find((item) => item.nickname.toLowerCase() === nickname.toLowerCase());
  assert.ok(entry, 'submitted nickname appears in the shared leaderboard');
  assert.equal(entry.cycle, 2);
  assert.equal(entry.rooms, 7);
  assert.equal(entry.level, 4);
  assert.ok(payload.total >= 1);
  const mage = payload.classStats.find((item) => item.classId === 'mage');
  assert.ok(mage, 'class summary is included');
  assert.equal(Number(mage.runs), 2, 'duplicate runId is counted once');
  assert.equal(Number(mage.bestCycle), 2);
});
