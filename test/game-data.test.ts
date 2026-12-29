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
  const { DICE } = await load('dice.js');
  for (const [id, card] of Object.entries<any>(CARDS)) {
    assert.ok(card.t === 'skill' || card.t === 'equip', id);
    if (card.t === 'equip') assert.ok(card.mods && card.pro && card.con, id);
    else assert.equal([card.cls, card.of, card.sub].filter(Boolean).length, 1, `${id} tem um dono só`); // carta de classe, base da classe ou da subclasse
  }
  for (const [id, foe] of Object.entries<any>(FOES)) {
    for (const key of ['hp', 'atk', 'rng']) assert.ok(foe[key] > 0, `${id}.${key}`);
    assert.ok(id === 'fenix' ? foe.mov === 0 : foe.mov > 0, `${id}.mov`); // a Fênix não anda: voa
    assert.ok(DICE.includes(foe.die), `${id}.die`);
    assert.ok(['tank', 'flank', 'ranged'].includes(foe.role), `${id}.role`);
  }
  assert.equal(FOES.capitao.boss, 1);
  // dados da Fase 3C: comuns D4 ou D6, minibosses D8 e o Vesbend D12; a Nayru ataca duas vezes
  assert.deepEqual(['marujo', 'canh', 'craca', 'midna', 'nayru', 'luna', 'capitao'].map((id) => FOES[id].die), [4, 4, 6, 8, 8, 8, 12]);
  assert.equal(FOES.nayru.attacks, 2);
  // a Fênix: chefe, a única de 4 casas, com os números aprovados
  const { fenix } = FOES;
  assert.deepEqual([fenix.boss, fenix.size, fenix.kind, fenix.hp, fenix.atk, fenix.die, fenix.red], [1, 2, 'fenix', 620, 5, 12, 1]);
  assert.ok(Object.values<any>(FOES).every((foe) => foe === fenix || !foe.size));
});

test('todo sprite é quadrado e só usa letras da paleta', async () => {
  const { P, SP, HERO_BODY, HERO_BOOTS, HERO_ARMOR, HERO_SHIELD, HERO_HELMET, HERO_AMULET, HERO_WEAPONS, HERO_GEAR } = await load('art/sprites.js');
  const sprites: Record<string, string[]> = { ...SP, HERO_BODY, HERO_BOOTS, HERO_ARMOR, HERO_SHIELD, HERO_HELMET, HERO_AMULET };
  for (const [name, rows] of Object.entries<string[]>(HERO_WEAPONS)) sprites[`HERO_WEAPONS.${name}`] = rows;
  for (const [name, rows] of Object.entries<string[]>(HERO_GEAR)) sprites[`HERO_GEAR.${name}`] = rows;
  // Todos em 16×16, menos a Fênix: ela é em 32×32 porque ocupa 4 casas do tabuleiro.
  const BIG: Record<string, number> = { fenix: 32 };
  for (const [name, rows] of Object.entries(sprites)) {
    const size = BIG[name] || 16;
    assert.equal(rows.length, size, `${name}: linhas`);
    for (const row of rows) {
      assert.equal(row.length, size, `${name}: largura`);
      for (const ch of row) assert.ok(ch === '.' || P[ch], `${name}: letra ${ch} fora da paleta`);
    }
  }
});

test('os itens seguem as regras de faixa e todos têm ícone', async () => {
  const { ITEMS, ITEM_ART, ITEM_BY_NAME, SLN, MK } = await load('data/items.js');
  const { P } = await load('art/sprites.js');
  const limit: Record<string, number> = { inicial: 1, intermediario: 2, forte: 2, epico: 3 };
  const fromIntermediate = ['mov', 'healKill'];
  for (const item of ITEMS) {
    assert.ok(SLN[item.sl], `${item.n}: espaço`);
    assert.ok(item.p > 0, `${item.n}: preço`);
    assert.ok(limit[item.tier], `${item.n}: faixa`);
    const effects = Object.keys(item.m);
    assert.ok(effects.length >= 1 && effects.length <= limit[item.tier], `${item.n}: quantidade de efeitos`);
    for (const key of effects) {
      assert.ok(MK[key], `${item.n}: efeito ${key}`);
      assert.ok(item.m[key] > 0, `${item.n}: itens só dão bônus`);
      if (fromIntermediate.includes(key)) assert.notEqual(item.tier, 'inicial', `${item.n}: ${key} só a partir de intermediário`);
      if (key === 'range') assert.ok(['forte', 'epico'].includes(item.tier), `${item.n}: alcance só em forte e épico`);
    }
    const art = ITEM_ART[item.n];
    assert.ok(Array.isArray(art) && art.length === 16, `${item.n}: ícone`);
    for (const row of art) {
      assert.equal(row.length, 16, `${item.n}: largura do ícone`);
      for (const ch of row) assert.ok(ch === '.' || P[ch], `${item.n}: letra ${ch} fora da paleta`);
    }
    assert.equal(ITEM_BY_NAME[item.n], item);
  }
  assert.equal(Object.keys(ITEM_BY_NAME).length, ITEMS.length, 'nomes repetidos');
  const count = (tier: string, slot?: string) => ITEMS.filter((i: any) => i.tier === tier && (!slot || i.sl === slot)).length;
  for (const slot of ['t', 'b']) assert.deepEqual([count('inicial', slot), count('intermediario', slot), count('forte', slot)], [3, 4, 3], `tipo ${slot}`);
});

test('arma e armadura têm dono; cada classe aberta tem opções em todas as faixas, e as fechadas usam tudo', async () => {
  const { ITEMS, ITEM_BY_NAME, ITEM_ART, PENA, itemFits } = await load('data/items.js');
  const { ITEM_LOOK } = await load('data/item-list.js');
  const { HERO_GEAR } = await load('art/sprites.js');
  const { OPEN_CLASSES } = await load('data/classes.js');
  assert.ok(ITEM_ART);
  for (const item of ITEMS) assert.equal(!!item.cls, ['w', 'a'].includes(item.sl), `${item.n}: dono`); // amuletos e botas são de todos
  for (const cls of OPEN_CLASSES) {
    const mine = ITEMS.filter((i: any) => i.cls === cls), count = (sl: string) => ['inicial', 'intermediario', 'forte', 'epico'].map((t) => mine.filter((i: any) => i.sl === sl && i.tier === t).length);
    assert.deepEqual(count('w'), [20, 20, 20, 20], `${cls}: armas`);
    assert.deepEqual(count('a'), [2, 2, 2, 0], `${cls}: armaduras`);
    for (const it of mine) for (const other of OPEN_CLASSES) assert.equal(itemFits(it, { classId: other }), other === cls, `${it.n} em ${other}`);
  }
  assert.ok(itemFits(ITEM_BY_NAME['Arco de Vime'], { classId: 'bard' }) && itemFits(ITEM_BY_NAME[PENA], { classId: 'mage' }));
  // item de partida salva antiga vem sem o dono gravado: quem decide é a lista atual
  assert.ok(!itemFits({ n: 'Sabre Enferrujado', sl: 'w', m: { atk: 2 } }, { classId: 'mage' }));
  // aparência no herói: toda armadura tem peça e cores
  for (const it of ITEMS) if (it.sl === 'a') assert.ok(ITEM_LOOK[it.n], `${it.n}: visual`);
  // toda arma aparece na mão com o desenho do ícone dela
  const { FRAME, inHand } = await load('art/hand.js');
  for (const it of ITEMS) if (it.sl === 'w') {
    const hand = inHand(ITEM_ART[it.n], it.k, it.id);
    assert.ok(it.id && it.k && hand.linhas.some((l: string) => /[^.k]/.test(l)), it.n);
    hand.linhas.forEach((l: string, y: number) => [...l].forEach((ch, x) => { if (ch !== '.') assert.ok(x + hand.x + FRAME.x >= 0 && x + hand.x + FRAME.x < FRAME.w && y + hand.y + FRAME.y >= 0 && y + hand.y + FRAME.y < FRAME.h, `${it.n} sai do quadro`); }));
  }
  assert.ok(ITEM_ART['Machado do Saqueador'].join('').includes('TTTT') && !inHand(ITEM_ART['Machado do Saqueador'], 'machado', 'saqueador').linhas.join('').includes('T'), 'a bolsinha fica só no ícone');
  // subclasse: com ela escolhida, a arma feita para a outra não cai, mas ainda serve
  const { itemDrops } = await load('data/items.js'), serra = ITEM_BY_NAME['Serra de Tubarão'];
  assert.ok(itemDrops(serra, { classId: 'warrior' }) && itemDrops(serra, { classId: 'warrior', sub: 'barbaro' }) && !itemDrops(serra, { classId: 'warrior', sub: 'templario' }) && itemFits(serra, { classId: 'warrior', sub: 'templario' }));
  for (const [name, look] of Object.entries<any>(ITEM_LOOK)) assert.ok(look.f === 'armadura' || HERO_GEAR[look.f], `${name}: peça ${look.f}`);
});

test('só três classes ficam abertas, cada uma com duas subclasses, e a carta achada é sempre da classe ou da subclasse do herói', async () => {
  const { CLASSES, OPEN_CLASSES, classOpen } = await load('data/classes.js');
  const { SUBS, subsOf } = await load('data/subclasses.js');
  const { CARDS, cardFits, skillPool } = await load('data/cards.js');
  const { CONFIG_LEVEL } = await load('config.js');
  assert.deepEqual(OPEN_CLASSES, ['warrior', 'archer', 'mage']);
  assert.ok(!classOpen('bard') && !classOpen('assassin') && !classOpen('ladino'));
  assert.equal(CONFIG_LEVEL.subLevel, 9);
  for (const cls of OPEN_CLASSES) {
    assert.ok(CLASSES[cls]);
    assert.equal(subsOf(cls).length, 2, cls);
  }
  assert.equal(Object.keys(SUBS).length, 6);
  for (const [id, sub] of Object.entries<any>(SUBS)) {
    const main = CARDS[sub.main];
    assert.ok(main && main.main === 1 && main.sub === id && main.cost > 0, `${id} tem carta principal`);
    assert.ok(sub.passive.n && sub.passive.desc && sub.style, id);
  }
  // antes da subclasse, só cartas base da classe; nunca a carta de classe nem a principal de uma subclasse
  for (const cls of OPEN_CLASSES) {
    for (const id of skillPool({ classId: cls })) assert.equal(CARDS[id].of, cls, id);
    for (const sub of subsOf(cls)) {
      const pool = skillPool({ classId: cls, sub });
      assert.ok(pool.every((id: string) => CARDS[id].of === cls || CARDS[id].sub === sub), sub);
      assert.ok(pool.every((id: string) => !CARDS[id].main && !CARDS[id].cls), sub);
    }
  }
  // as genéricas deixaram de existir: carta de uma classe não serve para outra, e o Curativo saiu do jogo
  assert.ok(cardFits('golpe_pesado', { classId: 'warrior' }) && !cardFits('golpe_pesado', { classId: 'mage' }));
  assert.ok(cardFits('bola_fogo', { classId: 'mage', sub: 'fogo' }) && !cardFits('bola_fogo', { classId: 'mage', sub: 'gelo' }) && !cardFits('bola_fogo', { classId: 'mage' }));
  assert.ok(cardFits('ancora', { classId: 'mage' }));
  assert.equal(CARDS.curativo, undefined);
  assert.ok(!cardFits('curativo', { classId: 'warrior' }));
});
