import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

// Jogado sem navegador, num processo à parte (o relógio de lá é trocado).
test('menu de cartas e EQUIP: trocar não perde carta, item nem vida, a principal não sai e em combate nada muda', () => {
  const r = spawnSync(process.execPath, [fileURLToPath(new URL('./baralho-em-jogo.mjs', import.meta.url))], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr + r.stdout); assert.match(r.stdout, /baralho em jogo: ok/);
});
