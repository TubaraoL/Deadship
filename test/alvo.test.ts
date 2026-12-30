import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

// Jogado sem navegador, num processo à parte (o relógio de lá é trocado).
test('X troca de alvo sem andar, no ataque e na carta em prévia; e o painel dos dados mostra cada golpe', () => {
  const r = spawnSync(process.execPath, [fileURLToPath(new URL('./alvo-em-jogo.mjs', import.meta.url))], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr + r.stdout); assert.match(r.stdout, /alvo em jogo: ok/);
});
