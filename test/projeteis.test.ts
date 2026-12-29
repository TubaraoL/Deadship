/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const load = (path: string): Promise<any> => import(new URL(`../public/js/${path}`, import.meta.url).href);
const source = (path: string) => readFileSync(new URL(`../public/js/${path}`, import.meta.url), 'utf8');

test('todo projétil está desenhado na grade, com letras da paleta', async () => {
  const { SHOTS } = await load('art/projectiles.js');
  const { P } = await load('art/sprites.js');
  assert.equal(Object.keys(SHOTS).length, 32); // os 30 aprovados, a bola de fogo da Salamandra e o peixe do Naufragado
  for (const [id, s] of Object.entries<any>(SHOTS)) {
    assert.ok(s.n && s.trail && s.hit && s.frames.length, id);
    for (const ch of s.trail + s.hit) assert.ok(P[ch], `${id}: cor ${ch}`);
    for (const rows of s.frames) {
      assert.ok([16, 32].includes(rows.length), id);
      for (const row of rows) { assert.equal(row.length, rows.length, id); for (const ch of row) assert.ok(ch === '.' || P[ch], `${id}: letra ${ch}`); }
    }
  }
});

test('toda carta que atira diz qual projétil usa, e nenhum projétil sobra', async () => {
  const { SHOTS, basicShot, foeShot } = await load('art/projectiles.js');
  const { CARDS } = await load('data/cards.js');
  const { CLASSES } = await load('data/classes.js');
  const { FOES } = await load('data/foes.js');
  const used = new Set<string>();
  for (const [id, c] of Object.entries<any>({ ...CARDS, ...CLASSES })) if (c.shot) { assert.ok(SHOTS[c.shot], `${id}: ${c.shot}`); used.add(c.shot); }
  // golpe de carta a distância (`strike(..., true)`) sem `shot` causaria dano sem nada voar
  for (const file of ['warrior', 'archer', 'mage']) for (const m of source(`cards/${file}.js`).matchAll(/^ {2}(\w+)\(c\) \{([\s\S]*?)^ {2}(?=\w|\/\/|\})/gm)) if (/strike\([^;]*, true\)/.test(m[2].split('\n  ')[0])) assert.ok(CARDS[m[1]].shot, `${m[1]}: falta shot`);
  const hero = (classId: string, sub: string | null = null, arma = '') => basicShot({ classId, sub, eq: arma ? { w: { n: arma } } : {} });
  assert.deepEqual([hero('archer'), hero('archer', 'cacador'), hero('mage'), hero('mage', 'fogo'), hero('mage', 'gelo'), hero('warrior'), hero('warrior', 'barbaro', 'Arpão de Baleeiro')], ['flecha', 'flecha', 'arcano', 'brasa', 'cristal', 'corte', 'arpao']);
  for (const s of ['flecha', 'arcano', 'brasa', 'cristal', 'corte', 'arpao', 'virote', 'ondaRemo']) used.add(s); // o virote é o das bestas e a onda, a do Remo do Barqueiro (weapons.js)
  for (const [id, f] of Object.entries<any>(FOES)) if (f.rng > 1 || f.shot) { assert.ok(SHOTS[foeShot(f)], id); used.add(foeShot(f)); }
  assert.equal(foeShot(FOES.canh), 'balaCanhao'); assert.equal(foeShot(FOES.salamandra), 'bolaFogo');
  assert.deepEqual(Object.keys(SHOTS).filter((id) => !used.has(id)), []);
});

test('o voo dura mais quanto mais longe o alvo, sem passar de 360 ms', async () => {
  const { flightMs } = await load('art/projectiles.js');
  assert.deepEqual([1, 2, 3, 5].map((d) => flightMs(d)), [180, 240, 300, 360]);
  assert.equal(flightMs(9, true), 340);
});
