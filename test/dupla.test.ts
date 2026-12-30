/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// Num processo próprio: a conferência troca o relógio e o sorteio do Node pelos do simulador.
test('dois heróis na mesma luta: turno dos dois, passagem, queda, área, armadilhas e comandos embaralhados', () => {
  const r = spawnSync(process.execPath, [fileURLToPath(new URL('./dupla-em-jogo.mjs', import.meta.url))], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr || r.stdout); assert.match(r.stdout, /dupla em jogo: ok/);
});

for (const [parte, nome] of [['regras', 'pedidos, prêmios, loja, descanso, fim do andar e cama'], ['guarda', 'guardar e continuar, trocando quem abre'], ['copia', 'a cópia do convidado acompanha a viagem']]) test(`Pesadelos unidos: ${nome}`, () => {
  const r = spawnSync(process.execPath, [fileURLToPath(new URL('./pesadelo-em-jogo.mjs', import.meta.url)), parte], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr || r.stdout); assert.match(r.stdout, /pesadelo em jogo: ok/);
});

// Os dois aparelhos comparam esta versão antes de jogar: ela precisa andar junto com a do service worker.
test('a versão da partida em dupla é a do service worker', () => {
  const read = (p: string) => readFileSync(new URL(`../public/${p}`, import.meta.url), 'utf8');
  assert.equal(read('js/duo.js').match(/VERSION = '(\w+)'/)?.[1], read('sw.js').match(/VERSION = '(\w+)'/)?.[1]);
});
