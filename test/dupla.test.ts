/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

// Num processo próprio: a conferência troca o relógio e o sorteio do Node pelos do simulador.
test('dois heróis na mesma luta: turno dos dois, passagem, queda, área, armadilhas e comandos embaralhados', () => {
  const r = spawnSync(process.execPath, [fileURLToPath(new URL('./dupla-em-jogo.mjs', import.meta.url))], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr || r.stdout); assert.match(r.stdout, /dupla em jogo: ok/);
});
