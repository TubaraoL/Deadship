/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

// Num processo próprio: a conferência troca o relógio e a tela do Node pelos do simulador.
test('um toque no direcional anda uma casa só, na viagem e na vila; segurar anda de novo', () => {
  const r = spawnSync(process.execPath, [fileURLToPath(new URL('./toque-em-jogo.mjs', import.meta.url))], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr || r.stdout); assert.match(r.stdout, /toque em jogo: ok/);
});
