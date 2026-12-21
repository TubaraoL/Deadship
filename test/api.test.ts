/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/api.js';
import { DatabaseUnavailableError, type RankingRepository } from '../src/db.js';
import type { ScoreSubmission } from '../src/score.js';

function fakeRepo() {
  const saved: ScoreSubmission[] = [];
  const limits: number[] = [];
  const repo: RankingRepository = {
    async getLeaderboard(limit) {
      limits.push(limit);
      return { entries: [], total: 6000, classStats: [] };
    },
    async saveRun(run) {
      saved.push(run);
    },
  };
  return { repo, saved, limits };
}

const post = (app: ReturnType<typeof createApp>, body: unknown) =>
  app.request('/api/scores', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });

const run = { nickname: 'Luck', classId: 'mage', cycle: 2, rooms: 5, level: 4, runId: crypto.randomUUID() };

test('POST /api/scores salva um resultado válido', async () => {
  const { repo, saved } = fakeRepo();
  const res = await post(createApp(repo), run);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true });
  assert.equal(saved.length, 1);
  assert.equal(res.headers.get('cache-control'), 'no-store');
});

test('POST /api/scores devolve as mensagens de erro em português', async () => {
  const { repo, saved } = fakeRepo();
  const app = createApp(repo);

  const badNick = await post(app, { ...run, nickname: 'x' });
  assert.equal(badNick.status, 400);
  assert.match((await badNick.json()).error, /Nick de 2 a 16/);

  const badResult = await post(app, { ...run, cycle: 0 });
  assert.equal(badResult.status, 400);
  assert.equal((await badResult.json()).error, 'Resultado inválido.');

  const badJson = await post(app, '{nope');
  assert.equal(badJson.status, 400);

  assert.equal(saved.length, 0);
});

test('POST /api/scores recusa corpo acima de 4 KB', async () => {
  const { repo } = fakeRepo();
  const res = await post(createApp(repo), { ...run, padding: 'x'.repeat(5000) });
  assert.equal(res.status, 413);
});

test('GET /api/leaderboard usa Top 10 ou lista completa', async () => {
  const { repo, limits } = fakeRepo();
  const app = createApp(repo);
  const top = await (await app.request('/api/leaderboard')).json();
  const all = await (await app.request('/api/leaderboard?all=1')).json();
  assert.deepEqual(limits, [10, 5000]);
  assert.equal(top.truncated, false);
  assert.equal(all.truncated, true);
});

test('sem banco a API responde 503 e rotas desconhecidas respondem 404', async () => {
  const repo: RankingRepository = {
    getLeaderboard: async () => { throw new DatabaseUnavailableError(); },
    saveRun: async () => { throw new DatabaseUnavailableError(); },
  };
  const app = createApp(repo);
  const originalError = console.error;
  console.error = () => {};
  try {
    assert.equal((await app.request('/api/leaderboard')).status, 503);
  } finally {
    console.error = originalError;
  }
  const missing = await app.request('/api/nada');
  assert.equal(missing.status, 404);
  assert.equal((await missing.json()).error, 'Rota da API não encontrada.');
  assert.equal((await app.request('/api/health')).status, 200);
});
