/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/api.js';
import type { RankingRepository } from '../src/db.js';
import { CODE, memoryRooms } from '../src/rooms.js';

const ranking: RankingRepository = { async getLeaderboard() { return { entries: [], total: 0, classStats: [] }; }, async saveRun() {} };
const OFFER = 'v=0\r\no=oferta', ANSWER = 'v=0\r\no=resposta';
function setup() {
  let at = 0;
  const app = createApp(ranking, memoryRooms(() => at));
  const post = (path: string, body: unknown) => app.request(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  const wait = (code: string, key: string) => app.request(`/api/rooms/${code}/answer`, { headers: { 'x-room-key': key } });
  return { app, post, wait, later: (min: number) => { at += min * 60_000; } };
}

test('dois aparelhos se encontram pelo código, e a sala some depois', async () => {
  const { app, post, wait } = setup();
  const made = await post('/api/rooms', { sdp: OFFER });
  assert.equal(made.status, 201);
  const { code, key } = await made.json();
  assert.match(code, CODE);
  assert.deepEqual(await (await wait(code, key)).json(), { sdp: null });

  assert.deepEqual(await (await app.request(`/api/rooms/${code.toLowerCase()}`)).json(), { sdp: OFFER }, 'minúsculas valem');
  assert.equal((await post(`/api/rooms/${code}/answer`, { sdp: ANSWER })).status, 200);
  assert.equal((await post(`/api/rooms/${code}/answer`, { sdp: ANSWER })).status, 404, 'só cabe uma pessoa');
  assert.equal((await app.request(`/api/rooms/${code}`)).status, 404, 'sala cheia não mostra a oferta');

  assert.equal((await wait(code, 'outra chave')).status, 404, 'só quem criou recebe a resposta');
  const got = await wait(code, key);
  assert.deepEqual(await got.json(), { sdp: ANSWER });
  assert.equal(got.headers.get('cache-control'), 'no-store');
  assert.equal((await wait(code, key)).status, 404, 'entregue, os dados de conexão são apagados');
});

test('sala vencida, código errado e dados inválidos são recusados', async () => {
  const { app, post, later } = setup();
  const { code } = await (await post('/api/rooms', { sdp: OFFER })).json();
  later(9); assert.equal((await app.request(`/api/rooms/${code}`)).status, 200);
  later(2); assert.equal((await app.request(`/api/rooms/${code}`)).status, 404);
  assert.equal((await post(`/api/rooms/${code}/answer`, { sdp: ANSWER })).status, 404);
  for (const bad of ['ABC', 'ABCDE1', 'AB0DE']) assert.equal((await app.request(`/api/rooms/${bad}`)).status, 404, bad);
  assert.equal((await post('/api/rooms', { sdp: 'oi' })).status, 400);
  assert.equal((await post('/api/rooms', {})).status, 400);
  assert.equal((await post('/api/rooms', { sdp: 'v=0' + 'a'.repeat(12_000) })).status, 400);
  assert.equal((await post('/api/rooms', { sdp: 'v=0' + 'a'.repeat(20_000) })).status, 413);
});

test('há um limite de salas abertas, e as vencidas liberam lugar', async () => {
  const { post, later } = setup();
  for (let i = 0; i < 500; i++) assert.equal((await post('/api/rooms', { sdp: OFFER })).status, 201);
  assert.equal((await post('/api/rooms', { sdp: OFFER })).status, 503);
  later(11); assert.equal((await post('/api/rooms', { sdp: OFFER })).status, 201);
});

test('quem criou reabre a mesma sala depois de uma queda, e só ele', async () => {
  const { app, post, wait } = setup();
  const { code, key } = await (await post('/api/rooms', { sdp: OFFER })).json();
  assert.equal((await post('/api/rooms', { sdp: OFFER, again: { code, key: 'f'.repeat(32) } })).status, 503, 'com outra chave não toma a sala');
  assert.deepEqual(await (await post('/api/rooms', { sdp: OFFER + '2', again: { code, key } })).json(), { code, key });
  assert.deepEqual(await (await app.request(`/api/rooms/${code}`)).json(), { sdp: OFFER + '2' });
  await post(`/api/rooms/${code}/answer`, { sdp: ANSWER }); await wait(code, key);
  assert.equal((await post('/api/rooms', { sdp: OFFER, again: { code, key } })).status, 201, 'depois de entregue também');
  assert.equal((await post('/api/rooms', { sdp: OFFER, again: { code: 'x', key } })).status, 400);
});
