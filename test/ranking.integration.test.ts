/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';
import { neonRepository } from '../src/db.js';

// Grava no banco apontado por DATABASE_URL: use só a branch de desenvolvimento da Neon, nunca a production.
const skip = process.env.DATABASE_URL ? false : 'DATABASE_URL não definido: teste de integração pulado';

test('ranking guarda o melhor resultado por Nick e deduplica partidas', { skip }, async () => {
  const app = createApp(neonRepository());
  const nickname = `Trip${Date.now().toString(36)}`;
  const submit = (record: Record<string, unknown>) =>
    app.request('/api/scores', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(record),
    });
  const board = async () => {
    const res = await app.request('/api/leaderboard?all=1');
    assert.equal(res.status, 200);
    return res.json();
  };
  const mageRuns = (payload: { classStats: { classId: string; runs: number }[] }) =>
    Number(payload.classStats.find((s) => s.classId === 'mage')?.runs ?? 0);

  const before = mageRuns(await board());

  const firstRun = { nickname, classId: 'mage', cycle: 2, rooms: 7, level: 4, runId: crypto.randomUUID() };
  assert.equal((await submit(firstRun)).status, 200);
  assert.equal((await submit(firstRun)).status, 200, 'reenvio do mesmo runId é aceito');
  const lower = { nickname: nickname.toLowerCase(), classId: 'mage', cycle: 1, rooms: 20, level: 8, runId: crypto.randomUUID() };
  assert.equal((await submit(lower)).status, 200);

  const payload = await board();
  const entry = payload.entries.find((item: { nickname: string }) => item.nickname.toLowerCase() === nickname.toLowerCase());
  assert.ok(entry, 'o Nick aparece no ranking');
  assert.equal(entry.nickname, nickname, 'o recorde maior é mantido com o Nick original');
  assert.deepEqual([entry.cycle, entry.rooms, entry.level], [2, 7, 4]);
  assert.match(entry.updatedAt, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/);
  assert.equal(mageRuns(payload) - before, 2, 'runId duplicado conta uma vez só');
});
