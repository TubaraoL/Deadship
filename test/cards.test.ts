/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const load = (path: string): Promise<any> => import(new URL(`../public/js/${path}`, import.meta.url).href);
const source = (path: string) => readFileSync(new URL(`../public/js/${path}`, import.meta.url), 'utf8');

test('cada classe aberta tem 4 cartas base para achar e cada subclasse tem a principal e 10 cartas', async () => {
  const { CARDS } = await load('data/cards.js');
  const { CLASSES, OPEN_CLASSES } = await load('data/classes.js');
  const { SUBS } = await load('data/subclasses.js');
  const skills = Object.entries<any>(CARDS).filter(([, c]) => c.t === 'skill' && !c.cls);
  for (const cls of OPEN_CLASSES) {
    // a quinta habilidade base é a carta de classe, que nasce na mão
    assert.equal(skills.filter(([, c]) => c.of === cls).length, 4, `${cls}: cartas base`);
    assert.ok(CARDS[`skill_${cls}`]);
  }
  for (const [id, sub] of Object.entries<any>(SUBS)) {
    const own = skills.filter(([, c]) => c.sub === id);
    assert.equal(own.filter(([, c]) => c.main).length, 1, `${id}: uma principal`);
    assert.equal(own.filter(([, c]) => !c.main).length, 10, `${id}: dez cartas`);
    // nenhuma carta custa mais que a mana da classe: senão ela nunca poderia ser usada
    for (const [cid, c] of own) assert.ok(c.cost <= CLASSES[sub.cls].mana, `${cid} custa ${c.cost} e a classe tem ${CLASSES[sub.cls].mana} de mana`);
  }
  assert.equal(skills.length, 3 * 4 + 6 * 11);
  for (const [id, c] of skills) {
    assert.ok(c.n && c.ic && c.desc && c.cost >= 0, id);
    assert.ok(['adj', 'line', 'self'].includes(c.kind), `${id}.kind`);
    if (c.kind === 'line') assert.ok(c.range >= 1, `${id}.range`);
    assert.ok(c.main ? c.rar === 0 : [1, 2, 3].includes(c.rar), `${id}.rar`);
  }
  // nomes sem repetição, para o jogador não confundir duas cartas
  const names = Object.values<any>(CARDS).map((c) => c.n);
  assert.equal(new Set(names).size, names.length);
  // o Zero Absoluto gasta a mana inteira do Mago (ajuste do autor)
  assert.equal(CARDS.zero_absoluto.cost, 4);
  assert.equal(CLASSES.mage.mana, 4);
});

test('toda carta de ação tem o seu efeito escrito no arquivo da classe', async () => {
  const { CARDS } = await load('data/cards.js');
  const { SUBS } = await load('data/subclasses.js');
  const files: Record<string, string> = { warrior: source('cards/warrior.js'), archer: source('cards/archer.js'), mage: source('cards/mage.js') };
  for (const [id, c] of Object.entries<any>(CARDS)) {
    if (c.t !== 'skill' || c.cls) continue;
    const cls = c.of || SUBS[c.sub].cls;
    assert.match(files[cls], new RegExp(`^\\s+${id}[(:]`, 'm'), `${id} não tem efeito em cards/${cls}.js`);
  }
});

test('as 30 cartas de equipamento estão em quatro faixas, com bônus e penitência de verdade', async () => {
  const { CARDS, equipsOf } = await load('data/cards.js');
  const equips = Object.entries<any>(CARDS).filter(([, c]) => c.t === 'equip');
  assert.equal(equips.length, 30);
  assert.deepEqual(['inicial', 'intermediario', 'forte', 'epico'].map((t) => equipsOf(t).length), [10, 9, 7, 4]);
  // o que conta como bônus e como penitência em cada chave de `mods`
  const good = (k: string, v: number) => (['enemyDie', 'takeMore', 'selfDmg', 'potHalf', 'oneDie'].includes(k) ? false : k === 'dmgMult' ? v > 1 : v > 0);
  for (const [id, c] of equips) {
    const mods = Object.entries<number>(c.mods);
    assert.ok(mods.some(([k, v]) => good(k, v)), `${id} tem bônus`);
    assert.ok(mods.some(([k, v]) => !good(k, v)), `${id} tem penitência`);
    assert.equal(c.rar, ['inicial', 'intermediario', 'forte', 'epico'].indexOf(c.tier) + 1, `${id}.rar`);
    // a penitência de vida é sempre em porcentagem: vida fixa some com as melhorias de nível
    assert.ok(!(c.mods.hp < 0), `${id} não tira vida fixa`);
    // "−1 alcance (mínimo 1)" não tira nada de quem já tem alcance 1: nenhuma carta usa alcance como penitência
    assert.ok(!(c.mods.range < 0), `${id} não usa alcance como penitência`);
  }
  // a Carta do Pirata, como o autor pediu: dobra o dano e corta o movimento pela metade
  assert.deepEqual(CARDS.pirata.mods, { dmgMult: 2, movPct: -50 });
});

test('a faixa do equipamento sai do trecho do andar ou do arco: as fortes e as épicas só aparecem perto do chefe', async () => {
  const { equipTier } = await load('story/loot.js');
  const { CONFIG_CARDS } = await load('config.js');
  const T = CONFIG_CARDS.equipTiers;
  for (const row of T) assert.equal(row.reduce((a: number, b: number) => a + b, 0), 100);
  assert.deepEqual(T, [[70, 30, 0, 0], [30, 50, 20, 0], [10, 35, 40, 15]]);
  const at = (third: number, roll: number) => equipTier(third, roll, T);
  // primeiro terço: só inicial e intermediário
  assert.deepEqual([at(0, 0), at(0, 69.9), at(0, 70), at(0, 99.9)], ['inicial', 'inicial', 'intermediario', 'intermediario']);
  // segundo terço: aparece o forte, nunca o épico
  assert.deepEqual([at(1, 29), at(1, 30), at(1, 79), at(1, 80), at(1, 99.9)], ['inicial', 'intermediario', 'intermediario', 'forte', 'forte']);
  // último terço: aparece o épico
  assert.deepEqual([at(2, 9), at(2, 10), at(2, 45), at(2, 84.9), at(2, 85), at(2, 99.9)], ['inicial', 'intermediario', 'forte', 'forte', 'epico', 'epico']);
  // trecho fora da faixa é tratado como o mais próximo
  assert.equal(at(-1, 99), 'intermediario');
  assert.equal(at(7, 99), 'epico');
});

test('o lobo tem numeros proprios e as melhorias do Cacador sao divididas entre os dois', async () => {
  const { CONFIG_PET, CONFIG_LEVEL } = await load('config.js');
  // ponto de partida do lobo: nao segue mais a vida nem o ATQ do heroi
  assert.deepEqual([CONFIG_PET.atk, CONFIG_PET.hp], [5, 20]);
  // tabela do autor, em cada par [para o heroi, para o lobo]
  assert.deepEqual(CONFIG_PET.ups, { atk: [1, 0.5], hp: [8, 2], petAtk: [0.5, 1], petHp: [3, 6] });
  // a opcao do heroi vale o mesmo que a das outras classes: o Cacador nunca fica atras por ter o lobo
  assert.equal(CONFIG_PET.ups.atk[0], CONFIG_LEVEL.dmg);
  assert.equal(CONFIG_PET.ups.hp[0], CONFIG_LEVEL.hp);
  // ao chegar, o lobo recebe a mesma proporcao das melhorias que o heroi ja tinha
  assert.equal(CONFIG_PET.shareAtk, CONFIG_PET.ups.atk[1] / CONFIG_PET.ups.atk[0]);
  assert.equal(CONFIG_PET.shareHp, CONFIG_PET.ups.hp[1] / CONFIG_PET.ups.hp[0]);
  assert.ok(CONFIG_PET.roomHeal > 0);
});

test('nenhuma carta tem o nome de um item', async () => {
  const { CARDS } = await load('data/cards.js');
  const items = await load('data/item-list.js');
  const list: any[] = (Object.values(items).find((v) => Array.isArray(v)) as any[]) || [];
  assert.ok(list.length > 30);
  const names = new Set(list.map((it) => it.n));
  for (const [id, c] of Object.entries<any>(CARDS)) assert.ok(!names.has(c.n), `${id}: "${c.n}" tambem e nome de item`);
});

test('pôr e tirar equipamento não cura, não gasta e não recupera mana', async () => {
  const { gearMax } = await load('util.js');
  const hero: any = { hp: 10, max: 49, mp: 0, maxMp: 3 };
  for (let i = 0; i < 5; i++) {
    gearMax(hero, 'hp', 'max', 6); gearMax(hero, 'hp', 'max', -6); // carta ou item que dá vida
    gearMax(hero, 'hp', 'max', -12); gearMax(hero, 'hp', 'max', 12); // penitência que tira mais vida do que ele tem
    gearMax(hero, 'mp', 'maxMp', 2); gearMax(hero, 'mp', 'maxMp', -2);
  }
  assert.deepEqual([hero.hp, hero.max, hero.mp, hero.maxMp], [10, 49, 0, 3]);
  // com a vida cheia, o máximo e o atual andam juntos
  const full: any = { hp: 30, max: 30, mp: 3, maxMp: 3 };
  gearMax(full, 'hp', 'max', 6); assert.deepEqual([full.hp, full.max], [36, 36]);
  full.hp = 3; // apanhou, tirou a carta e a vida ficou em 1; pôr de volta não pode devolver mais do que ele tinha
  gearMax(full, 'hp', 'max', -6); assert.deepEqual([full.hp, full.max], [1, 30]);
  gearMax(full, 'hp', 'max', 6); assert.deepEqual([full.hp, full.max], [3, 36]);
});

test('partida salva antiga: do chão saem as cartas que não existem mais ou não são do herói; o resto fica', async () => {
  const { CARDS, cleanDrops } = await load('data/cards.js');
  assert.equal(CARDS.curativo, undefined); // carta genérica da Beta 0.1, retirada na Fase 6.5
  const drops = [{ id: 'curativo' }, { id: 'golpe_pesado' }, { id: 'perola' }, { item: 'Faca de Cozinha' }, { gold: 5 }];
  assert.deepEqual(cleanDrops(drops, { classId: 'warrior', sub: null }), drops.slice(1));
  assert.deepEqual(cleanDrops(drops, { classId: 'mage', sub: null }), drops.slice(2)); // Golpe Pesado agora é só do Guerreiro
});
