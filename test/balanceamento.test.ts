/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const path = (p: string) => new URL(`../${p}`, import.meta.url);

test('o jogador automático do balanceamento conhece todas as cartas das classes abertas', async () => {
  const { VALOR } = await import(path('tools/balanceamento/cartas.mjs').href);
  const { CARDS } = await import(path('public/js/data/cards.js').href);
  const { OPEN_CLASSES } = await import(path('public/js/data/classes.js').href);
  for (const [id, c] of Object.entries<any>(CARDS)) {
    if (c.t !== 'skill' || (c.cls && !OPEN_CLASSES.includes(c.cls))) continue;
    assert.ok(VALOR[id], `${id}: falta a linha em tools/balanceamento/cartas.mjs`);
  }
});

test('o simulador joga uma luta inteira com o jogo de verdade, sem navegador', () => {
  const out = execFileSync(process.execPath, [fileURLToPath(path('tools/balanceamento/simular.mjs')), 'ver', 'cacador', '--etapa', 'ilha', '--prova', 'chefe'], { encoding: 'utf8', timeout: 30000 });
  assert.match(out, /turno 1:/);
});
