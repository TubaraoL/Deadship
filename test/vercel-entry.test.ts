/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import entry from '../api/index.js';

// O rewrite do vercel.json (/api/:path* -> /api?__path=:path*) pode chegar à função
// com a URL reescrita ou com a original; os dois casos precisam cair na mesma rota.
test('a entrada da Vercel restaura o caminho original da API', async () => {
  const rewritten = await entry.fetch(new Request('https://deadship.test/api?__path=health'));
  assert.equal(rewritten.status, 200);
  assert.deepEqual(await rewritten.json(), { ok: true });

  const original = await entry.fetch(new Request('https://deadship.test/api/health?__path=health'));
  assert.equal(original.status, 200);

  const nested = await entry.fetch(new Request('https://deadship.test/api?__path=nada/aqui'));
  assert.equal(nested.status, 404);
  assert.equal((await nested.json()).error, 'Rota da API não encontrada.');
});

test('a entrada da Vercel preserva método, corpo e query string', async () => {
  const res = await entry.fetch(new Request('https://deadship.test/api?__path=scores&x=1', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ nickname: 'x' }),
  }));
  assert.equal(res.status, 400);
  assert.match((await res.json()).error, /Nick de 2 a 16/);
});
