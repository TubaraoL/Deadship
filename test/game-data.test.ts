/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';

// Os módulos de dados do jogo são JavaScript puro, sem tela: dá para carregá-los direto no Node.
// O caminho vai numa variável para o TypeScript não exigir tipos de arquivos .js do jogo.
const load = (path: string): Promise<any> => import(new URL(`../public/js/${path}`, import.meta.url).href);

test('cada classe tem os atributos básicos e a sua carta de classe', async () => {
  const { CLASSES, CLASS_IDS } = await load('data/classes.js');
  const { CARDS } = await load('data/cards.js');
  assert.equal(CLASS_IDS.length, 6);
  for (const id of CLASS_IDS) {
    const c = CLASSES[id];
    for (const key of ['hp', 'atk', 'mov', 'mana', 'skillCost', 'range']) assert.ok(c[key] > 0, `${id}.${key}`);
    const card = CARDS[`skill_${id}`];
    assert.equal(card.cls, id);
    assert.equal(card.cost, c.skillCost);
  }
});

test('cartas e inimigos têm os campos que as regras usam', async () => {
  const { CARDS } = await load('data/cards.js');
  const { FOES } = await load('data/foes.js');
  for (const [id, card] of Object.entries<any>(CARDS)) {
    assert.ok(card.t === 'skill' || card.t === 'equip', id);
    if (card.t === 'equip') assert.ok(card.mods && card.pro && card.con, id);
  }
  for (const [id, foe] of Object.entries<any>(FOES)) {
    for (const key of ['hp', 'atk', 'mov', 'rng', 'acc']) assert.ok(foe[key] > 0, `${id}.${key}`);
    assert.ok(['tank', 'flank', 'ranged'].includes(foe.role), `${id}.role`);
  }
  assert.equal(FOES.capitao.boss, 1);
});

test('todo sprite é quadrado e só usa letras da paleta', async () => {
  const { P, SP, HERO_BODY, HERO_BOOTS, HERO_ARMOR, HERO_SHIELD, HERO_HELMET, HERO_AMULET, HERO_WEAPONS } = await load('art/sprites.js');
  const sprites: Record<string, string[]> = { ...SP, HERO_BODY, HERO_BOOTS, HERO_ARMOR, HERO_SHIELD, HERO_HELMET, HERO_AMULET };
  for (const [name, rows] of Object.entries<string[]>(HERO_WEAPONS)) sprites[`HERO_WEAPONS.${name}`] = rows;
  const size = 16;
  for (const [name, rows] of Object.entries(sprites)) {
    assert.equal(rows.length, size, `${name}: linhas`);
    for (const row of rows) {
      assert.equal(row.length, size, `${name}: largura`);
      for (const ch of row) assert.ok(ch === '.' || P[ch], `${name}: letra ${ch} fora da paleta`);
    }
  }
});

test('todo item de loja ocupa um espaço conhecido e tem preço', async () => {
  const { ITEMS, SLN, MK } = await load('data/items.js');
  for (const item of ITEMS) {
    assert.ok(SLN[item.sl], `${item.n}: espaço`);
    assert.ok(item.p > 0, `${item.n}: preço`);
    for (const key of Object.keys(item.m)) assert.ok(MK[key], `${item.n}: efeito ${key}`);
  }
});
