/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const load = (path: string): Promise<any> => import(new URL(`../public/js/${path}`, import.meta.url).href);

test('a mana máxima começa em 3 e sobe nos níveis 8 e 16, até 5', async () => {
  const { levelMana } = await load('mana.js');
  assert.deepEqual([1, 7, 8, 15, 16, 40].map((lv) => levelMana(lv)), [3, 3, 4, 4, 5, 5]);
});

test('nem item nem carta mexem na mana: só o nível e a melhoria da vila', async () => {
  const { maxMana } = await load('mana.js'), { ITEMS, MK } = await load('data/items.js'), { CARDS } = await load('data/cards.js');
  assert.equal(maxMana({ level: 1, eq: { w: { m: { maxMp: 2 } } } }), 3); // item de partida salva antiga
  assert.equal(maxMana({ level: 8, manaUp: 1 }), 5);
  assert.ok(!MK.maxMp && ITEMS.every((i: any) => !i.m.maxMp && Object.keys(i.m).every((k) => MK[k])));
  assert.ok(Object.values<any>(CARDS).every((c) => !c.mods || (!c.mods.maxMp && !/MP/.test(c.pro + c.con))));
});

test('recarga: desconta um turno por vez, e nenhum reforço dura mais do que a carta espera', async () => {
  const { coolDown } = await load('mana.js'), { CARDS } = await load('data/cards.js'), { CONFIG_CARDS, CONFIG_STATES } = await load('config.js');
  assert.deepEqual(coolDown({ a: 3, b: 1 }), { a: 2 });
  const cd = (id: string) => CARDS[id].cd || CONFIG_CARDS.cooldown[CARDS[id].rar];
  assert.ok(cd('olho_aguia') >= CONFIG_STATES.eagleTurns); // era o alcance infinito do Arqueiro
  assert.ok(cd('consagrar_chao') >= 3 && cd('parede_fogo') >= 3);
  for (const [id, c] of Object.entries<any>(CARDS)) if (c.t === 'skill' && !c.cls && !c.main) assert.ok(cd(id) >= 1, id);
});

test('Oração e Escudo da Fé rendem 100%, 66%, 33% e, do quarto uso em diante, 10%', async () => {
  const { faded } = await load('mana.js');
  assert.deepEqual([0, 1, 2, 3, 4, 9].map((n) => faded(100, n)), [100, 66, 33, 10, 10, 10]);
  assert.deepEqual([0, 1, 2, 3].map((n) => faded(10, n)), [10, 7, 4, 1]);
});

// O resto é conferido no jogo de verdade, jogado sem navegador, num processo à parte (o relógio de lá é trocado).
test('mana em jogo: várias cartas por turno, recarga, mana cheia no turno seguinte, poção, Encadear, as travas e o Canhoneiro que cansa', () => {
  const r = spawnSync(process.execPath, [fileURLToPath(new URL('./mana-em-jogo.mjs', import.meta.url))], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr + r.stdout); assert.match(r.stdout, /mana em jogo: ok/);
});
