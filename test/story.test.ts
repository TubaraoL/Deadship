/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';

// Módulos do Modo História que são funções puras (sem tela): carregados direto no Node.
const load = (path: string): Promise<any> => import(new URL(`../public/js/${path}`, import.meta.url).href);

// Sorteio repetível, para o teste dar sempre o mesmo resultado.
function seeded(seed: number) {
  let state = seed;
  return (n: number) => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return Math.floor((state / 4294967296) * n);
  };
}

test('o mapa do História sempre liga a entrada ao chefe e tem as salas de apoio nas duas metades', async () => {
  const { genStoryMap } = await load('story/map.js');
  const { CONFIG_STORY } = await load('config.js');
  const { MINI_IDS } = await load('data/foes.js');
  const half = CONFIG_STORY.COLS / 2, third = CONFIG_STORY.COLS / 3, gate = `${CONFIG_STORY.COLS - 2},1`;
  assert.equal(MINI_IDS.length, 3);
  for (let seed = 1; seed <= 300; seed++) {
    const map = genStoryMap(seeded(seed), CONFIG_STORY, MINI_IDS);
    const keys = Object.keys(map.rooms);
    assert.ok(keys.length >= 2 * CONFIG_STORY.HALF_ROOMS[0] && keys.length <= 2 * CONFIG_STORY.HALF_ROOMS[1], `sorteio ${seed}: ${keys.length} salas`);
    assert.equal(map.rooms[map.start].t, 'start');
    assert.equal(map.rooms[map.boss].t, 'boss');
    assert.equal(map.start, '0,1');
    assert.equal(map.boss, `${CONFIG_STORY.COLS - 1},1`);

    // todas as salas são alcançáveis a partir da entrada
    const seen = new Set([map.start]), queue = [map.start];
    while (queue.length) {
      const [c, r] = queue.shift()!.split(',').map(Number);
      for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const k = `${c + dc},${r + dr}`;
        if (map.rooms[k] && !seen.has(k)) { seen.add(k); queue.push(k); }
      }
    }
    assert.equal(seen.size, keys.length, `sorteio ${seed}: sala isolada`);

    for (const first of [0, half]) {
      const types = keys.filter((k) => { const c = Number(k.split(',')[0]); return c >= first && c < first + half; }).map((k) => map.rooms[k].t);
      // a segunda metade tem a loja comum e a Loja final, que fica atrás da porta trancada
      for (const kind of ['shop', 'rest', 'double']) assert.equal(types.filter((t) => t === kind).length, kind === 'shop' && first ? 2 : 1, `sorteio ${seed}: ${kind} na metade ${first}`);
    }
    const combat = keys.filter((k) => ['fight', 'double', 'mini'].includes(map.rooms[k].t));
    assert.equal(map.combat, combat.length);
    for (const k of keys) assert.equal(map.rooms[k].cleared, !['fight', 'double', 'boss', 'mini'].includes(map.rooms[k].t));

    // popa fixa e em linha: só se chega ao chefe pela Loja final, e só se chega a ela pela porta trancada
    assert.equal(map.gate, gate);
    assert.equal(map.rooms[gate].t, 'shop');
    assert.equal(map.rooms[gate].lock, 1);
    assert.equal(keys.filter((k) => map.rooms[k].lock).length, 1);
    const [gc] = gate.split(',').map(Number);
    assert.ok(!map.rooms[`${gc},0`] && !map.rooms[`${gc},2`] && map.rooms[`${gc - 1},1`], `sorteio ${seed}: popa fora de linha`);

    // os três minibosses: um em cada terço do navio, e todos alcançáveis sem passar pela porta trancada
    const minis = keys.filter((k) => map.rooms[k].t === 'mini');
    assert.deepEqual(minis.map((k) => map.rooms[k].mini).sort(), [...MINI_IDS].sort(), `sorteio ${seed}: minibosses`);
    assert.deepEqual(minis.map((k) => Math.floor(Number(k.split(',')[0]) / third)).sort(), [0, 1, 2], `sorteio ${seed}: um por terço`);
    const open = new Set([map.start]), line = [map.start];
    while (line.length) {
      const [c, r] = line.shift()!.split(',').map(Number);
      for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const k = `${c + dc},${r + dr}`;
        if (map.rooms[k] && !map.rooms[k].lock && !open.has(k)) { open.add(k); line.push(k); }
      }
    }
    for (const k of minis) assert.ok(open.has(k), `sorteio ${seed}: miniboss atrás da porta`);
    assert.ok(!open.has(map.boss), `sorteio ${seed}: chefe alcançável sem a porta`);
  }

  // a ordem dos minibosses pelos terços muda de um sorteio para outro
  const orders = new Set<string>();
  for (let seed = 1; seed <= 60; seed++) {
    const map = genStoryMap(seeded(seed), CONFIG_STORY, MINI_IDS);
    orders.add(Object.keys(map.rooms).filter((k) => map.rooms[k].t === 'mini').sort((a, b) => Number(a.split(',')[0]) - Number(b.split(',')[0])).map((k) => map.rooms[k].mini).join());
  }
  assert.ok(orders.size > 1);
});

test('o mapa de um andar do Arcade tem entrada, chefe, loja, descanso e sala dupla, sem sala de miniboss', async () => {
  const { genArcadeMap } = await load('arcade-map.js');
  const { CONFIG_MAP } = await load('config.js');
  const reach = (rooms: Record<string, any>, start: string) => {
    const seen = new Set([start]), queue = [start];
    while (queue.length) {
      const [c, r] = queue.shift()!.split(',').map(Number);
      for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const k = `${c + dc},${r + dr}`;
        if (rooms[k] && !seen.has(k)) { seen.add(k); queue.push(k); }
      }
    }
    return seen;
  };
  for (let seed = 1; seed <= 300; seed++) {
    const map = genArcadeMap(seeded(seed), CONFIG_MAP);
    const keys = Object.keys(map.rooms), count = (t: string) => keys.filter((k) => map.rooms[k].t === t).length;
    assert.ok(keys.length >= 10 && keys.length <= 14, `sorteio ${seed}: ${keys.length} salas`);
    assert.equal(map.rooms[map.start].t, 'start');
    assert.equal(map.rooms[map.boss].t, 'boss');
    assert.equal(map.rooms[map.boss].cleared, false);
    for (const kind of ['shop', 'rest']) assert.equal(count(kind), 1, `sorteio ${seed}: ${kind}`);
    assert.equal(count('mini'), 0, `sorteio ${seed}: sala de miniboss`);
    assert.equal(count('double'), CONFIG_MAP.DOUBLE_ROOMS);
    assert.equal(reach(map.rooms, map.start).size, keys.length, `sorteio ${seed}: sala isolada`);
  }
});

test('no Arcade, cada andar tem o seu chefe: minibosses nos andares comuns e o chefe grande no último de cada bloco', async () => {
  const { blockOf, bossGrowth, fenixGrowth, floorBoss, floorLook, isBigFloor, miniGrowth, miniStrength, packShare, placeOfFloor } = await load('arcade-floors.js');
  const { CONFIG_ARCADE: A, CONFIG_MINI: M } = await load('config.js');
  // V = o Vesbend na sala (navio); F = a Fênix (ilha); o número é quantos minibosses
  const boss = (floor: number) => { const b = floorBoss(floor, A); return `${b.vesbend ? (b.place === 2 ? 'F' : 'V') : ''}${b.minis}`; };

  assert.deepEqual([1, 4, 5, 8, 9, 12, 13, 20, 21].map((f) => blockOf(f, A)), [1, 1, 2, 2, 3, 3, 4, 5, 6]);
  // andares comuns: um miniboss sozinho
  for (const floor of [1, 2, 3, 5, 6, 7, 9, 13, 17, 21, 23]) { assert.equal(isBigFloor(floor, A), false); assert.equal(boss(floor), '1', `andar ${floor}`); }
  // último andar de cada bloco: Vesbend sozinho, com um, o trio sem ele, com dois e, do 20 em diante, os quatro
  assert.deepEqual([4, 8, 12, 16, 20].map(boss), ['V0', 'V1', '3', 'V2', 'V3']);
  // o lugar muda a cada 20 andares: navio, ilha, navio... e a rotação dos chefes grandes recomeça a cada lugar
  assert.deepEqual([1, 20, 21, 40, 41, 60, 61].map((f) => placeOfFloor(f, A)), [1, 1, 2, 2, 1, 1, 2]);
  assert.deepEqual([24, 28, 32, 36, 40, 44, 60, 64].map(boss), ['F0', 'F1', '3', 'F2', 'F3', 'V0', 'V3', 'F0']);
  for (const floor of [21, 22, 23, 25, 39]) assert.deepEqual(floorBoss(floor, A), { vesbend: false, minis: 1, place: 2 }, `andar ${floor}`);

  // minibosses: começo da tabela no bloco 1, meio no 2, fim no 3; depois crescem a cada bloco
  assert.deepEqual(miniStrength(1, A, M), { f: 0, extra: 0 });
  assert.deepEqual(miniStrength(4, A, M), { f: 0, extra: 0 });
  assert.deepEqual(miniStrength(5, A, M), { f: 0.5, extra: 0 });
  assert.deepEqual(miniStrength(12, A, M), { f: 1, extra: 0 });
  assert.deepEqual(miniStrength(13, A, M), { f: 1, extra: 1 });
  assert.deepEqual(miniStrength(20, A, M), { f: 1, extra: 2 });
  // na ilha as XABLAU!! entram com o começo da tabela delas e seguem o mesmo ritmo; de volta ao navio, os de lá seguem de onde pararam
  assert.deepEqual([21, 25, 32, 33, 40].map((f) => miniStrength(f, A, M)), [{ f: 0, extra: 0 }, { f: 0.5, extra: 0 }, { f: 1, extra: 0 }, { f: 1, extra: 1 }, { f: 1, extra: 2 }]);
  assert.deepEqual(miniStrength(41, A, M), { f: 1, extra: 3 });
  // e por cima da tabela, vida e ATQ a cada andar, sem voltar atrás ao trocar de lugar
  assert.deepEqual([1, 2, 5, 21].map((f) => miniGrowth(f, M)), [{ hp: 0, atk: 0 }, { hp: 45, atk: 0 }, { hp: 180, atk: 3 }, { hp: 900, atk: 16 }]);

  // em grupo de três ou mais, cada miniboss vem com menos vida; sozinho ou em dupla, com a vida inteira
  assert.deepEqual([1, 2, 3, 4].map((n) => packShare(n, A)), [1, 1, A.packHpPct[3] / 100, A.packHpPct[4] / 100]);

  // maldição do navio: limpa no primeiro andar do bloco e no máximo no andar do chefe grande
  assert.deepEqual([1, 2, 3, 4, 5, 8, 9, 12].map((f) => Math.round(floorLook(f, A) * 100)), [0, 33, 67, 100, 0, 100, 0, 100]);

  // Vesbend: cresce por bloco, não por andar
  assert.deepEqual(bossGrowth(4, A), { hp: 0, atk: 0 });
  assert.deepEqual(bossGrowth(8, A), { hp: A.bossHpPerBlock, atk: Math.floor(1 / A.bossAtkEveryBlocks) });
  assert.deepEqual(bossGrowth(16, A), { hp: 3 * A.bossHpPerBlock, atk: Math.floor(3 / A.bossAtkEveryBlocks) });
  assert.deepEqual(bossGrowth(44, A), { hp: 5 * A.bossHpPerBlock, atk: Math.floor(5 / A.bossAtkEveryBlocks) });
  // a Fênix: os números aprovados no andar 24 e crescendo a cada bloco da ilha
  assert.deepEqual([24, 28, 40].map((f) => fenixGrowth(f, A)), [{ hp: 0, atk: 0 }, { hp: A.fenixHpPerBlock, atk: 0 }, { hp: 4 * A.fenixHpPerBlock, atk: 2 }]);
});

test('no Arcade os inimigos comuns nunca enfraquecem de um andar para o outro e crescem mais depois do primeiro bloco', async () => {
  const { foeGrowth } = await load('arcade-floors.js');
  const { CONFIG_ARCADE: A } = await load('config.js');
  assert.deepEqual(foeGrowth(1, A), { hp: 0, atk: 0, n: 0 });
  assert.equal(A.foes.slow, A.blockFloors); // o ritmo muda junto com o fim do primeiro bloco
  const step = (floor: number) => { const a = foeGrowth(floor, A), b = foeGrowth(floor + 1, A); return { hp: b.hp - a.hp, atk: b.atk - a.atk, n: b.n - a.n }; };
  for (let floor = 1; floor < 40; floor++) for (const v of Object.values(step(floor))) assert.ok(v >= 0, `andar ${floor}`);
  assert.ok(step(6).hp > step(2).hp && step(6).atk > step(2).atk);
});

test('a dificuldade do História sobe em linha reta do primeiro ao último tier do arco, pelos números de CONFIG_STORY', async () => {
  const { storyEnemyCount, storyFoe, tierFraction } = await load('story/difficulty.js');
  const { CONFIG_STORY: S, CONFIG_MAP: C, CONFIG_DIFF } = await load('config.js');
  const { FOES } = await load('data/foes.js');
  const marujo = FOES.marujo;

  assert.equal(tierFraction(0, 14), 0);
  assert.equal(tierFraction(14, 14), 1);
  assert.equal(tierFraction(3, 0), 1);

  // primeira sala: 3 inimigos (5 na dupla), sem movimento nem dado a mais
  assert.equal(storyEnemyCount('fight', 0, S, C), 3);
  assert.equal(storyEnemyCount('double', 0, S, C), 5);
  const first = storyFoe(marujo, 0, S, CONFIG_DIFF.baseHpPct);
  assert.equal(first.hp, Math.round((marujo.hp + S.hpAdd[0]) * (1 + CONFIG_DIFF.baseHpPct / 100)));
  assert.equal(first.atk, marujo.atk + S.atkAdd[0]);
  assert.equal(first.die, marujo.die);
  assert.equal(first.mov, marujo.mov);

  // última sala: 5 inimigos, a vida e o dano do fim da tabela, +1 de movimento e um degrau de dado (D4 vira D6)
  assert.equal(storyEnemyCount('fight', 1, S, C), 5);
  const last = storyFoe(marujo, 1, S, CONFIG_DIFF.baseHpPct);
  assert.equal(last.hp, Math.round((marujo.hp + S.hpAdd[1]) * (1 + CONFIG_DIFF.baseHpPct / 100)));
  assert.equal(last.atk, marujo.atk + S.atkAdd[1]);
  assert.equal(last.die, 6);
  assert.equal(last.mov, marujo.mov + 1);
  assert.equal(storyFoe(marujo, 0.5, S, CONFIG_DIFF.baseHpPct).mov, marujo.mov);
  assert.equal(storyFoe(marujo, 0.5, S, CONFIG_DIFF.baseHpPct).die, marujo.die);
  assert.equal(storyFoe(FOES.craca, 1, S, CONFIG_DIFF.baseHpPct).die, 8);

  // nunca fica mais fácil conforme o arco avança
  let previous = first;
  for (let step = 1; step <= 20; step++) {
    const foe = storyFoe(marujo, step / 20, S, CONFIG_DIFF.baseHpPct);
    assert.ok(foe.hp >= previous.hp && foe.atk >= previous.atk && foe.die >= previous.die && foe.mov >= previous.mov);
    previous = foe;
  }

  // o chefe tem bônus próprios e não ganha movimento nem dado
  const boss = storyFoe(FOES.capitao, 1, S, CONFIG_DIFF.baseHpPct);
  assert.equal(boss.hp, Math.round((FOES.capitao.hp + S.bossHpAdd) * (1 + CONFIG_DIFF.baseHpPct / 100)));
  assert.equal(boss.mov, FOES.capitao.mov);
  assert.equal(boss.die, 12);
});

test('os minibosses seguem a tabela própria de força nos dois modos', async () => {
  const { miniFoe } = await load('story/difficulty.js');
  const { CONFIG_MINI: M } = await load('config.js');
  const { FOES, MINI_IDS } = await load('data/foes.js');
  const at = (id: string, f: number, extra = 0) => miniFoe(id, FOES[id], f, M, extra);
  const expected: Record<string, number[]> = { midna: [64, 106, 3, 4, 2], nayru: [52, 86, 2, 3, 4], luna: [54, 90, 3, 4, 2] };
  for (const id of MINI_IDS) {
    const [hp0, hp1, atk0, atk1, mov] = expected[id];
    const first = at(id, 0), last = at(id, 1);
    assert.deepEqual([first.hp, first.max, first.atk, first.mov], [hp0, hp0, atk0, mov], id);
    assert.deepEqual([last.hp, last.atk, last.mov, last.die], [hp1, atk1, mov, 8], id);
    assert.equal(first.mini, 1);
    assert.ok(!first.boss);
    // os números de partida em FOES são os do começo da tabela
    assert.deepEqual([FOES[id].hp, FOES[id].atk], [hp0, atk0], id);
    // nunca fica mais fraco conforme avança, e no Arcade continua crescendo depois do fim da tabela
    let previous = first;
    for (let step = 1; step <= 10; step++) { const foe = at(id, step / 10); assert.ok(foe.hp >= previous.hp && foe.atk >= previous.atk); previous = foe; }
    assert.equal(at(id, 1, 2).hp, hp1 + 2 * M.hpPerBlock);
    assert.equal(at(id, 1, 2).atk, atk1 + Math.floor(2 / M.atkEveryBlocks));
  }
});

test('a cadência do História entrega nada, habilidade, item e equipamento a cada quatro salas comuns; a do Arcade alterna habilidade e equipamento', async () => {
  const { arcadeLoot, storyLoot, interChance, rollItem } = await load('story/loot.js');
  const what = (l: any) => (l.skill ? 'habilidade' : l.item ? 'item' : l.equip ? 'equipamento' : '-');
  const cycle = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => storyLoot('fight', i));
  assert.deepEqual(cycle.map(what), ['-', 'habilidade', 'item', 'equipamento', '-', 'habilidade', 'item', 'equipamento']);
  assert.ok(cycle.every((l) => l.counts));
  // sala dupla: habilidade e item, sem mexer na contagem; chefe e salas neutras não deixam nada no chão
  assert.deepEqual(storyLoot('double', 5), { skill: true, item: true, equip: false, counts: false });
  for (const type of ['boss', 'shop', 'rest', 'start']) assert.deepEqual(storyLoot(type, 2), { skill: false, item: false, equip: false, counts: false });

  // Arcade: a primeira sala comum não dá carta, a segunda dá; as cartas alternam, a começar pela habilidade.
  // A sala dupla dá sempre uma habilidade e não entra na contagem.
  const { CONFIG_CARDS } = await load('config.js');
  const arcade = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => arcadeLoot('fight', i, CONFIG_CARDS.cardEvery));
  assert.deepEqual(arcade.map(what), ['-', 'habilidade', '-', 'equipamento', '-', 'habilidade', '-', 'equipamento']);
  assert.ok(arcade.every((l) => l.counts));
  assert.deepEqual(arcadeLoot('double', 0, CONFIG_CARDS.cardEvery), { skill: true, equip: false, counts: false });
  for (const type of ['boss', 'shop', 'rest', 'start', 'mini']) assert.deepEqual(arcadeLoot(type, 1, CONFIG_CARDS.cardEvery), { skill: false, equip: false, counts: false });

  assert.deepEqual([interChance(0), interChance(0.4), interChance(0.9)], [0.2, 0.5, 0.8]);

  const { ITEMS, itemFits } = await load('data/items.js');
  let state = 7;
  const random = () => { state = (state * 1664525 + 1013904223) % 4294967296; return state / 4294967296; };
  // sorteando até acabar, em cada classe: nunca repete, nunca entrega forte nem épico, e entrega todos os 58 que podem sair para ela
  for (const classId of ['warrior', 'archer', 'mage']) {
    const taken = new Set<string>(), mine = ITEMS.filter((it: any) => itemFits(it, { classId }));
    for (let i = 0; i < 58; i++) {
      const item = rollItem(mine, taken, 0.5, random);
      assert.ok(item, `sorteio ${i}`);
      assert.ok(['inicial', 'intermediario'].includes(item.tier));
      assert.ok(!item.cls || item.cls === classId, 'item de outra classe');
      assert.ok(!taken.has(item.n), 'item repetido');
      taken.add(item.n);
    }
    assert.equal(rollItem(mine, taken, 0.5, random), null);
    // o espaço do corpo é sorteado antes da peça: as armas são a maioria da lista, mas caem perto de um quarto das vezes
    let arms = 0; for (let i = 0; i < 2000; i++) if (rollItem(mine, new Set(), 0.5, random).sl === 'w') arms++;
    assert.ok(arms > 420 && arms < 580, `${arms} armas em 2000`);
  }
});

test('o Arco 2 começa com o dano, o movimento e o dado do fim do Arco 1 e com mais vida, e sobe só vida e dano, com cinco inimigos por sala', async () => {
  const { arcConf, miniFoe, storyEnemyCount, storyFoe } = await load('story/difficulty.js');
  const { CONFIG_ARCS: A, CONFIG_DIFF, CONFIG_MAP: C, CONFIG_MINI: M, CONFIG_STORY: S } = await load('config.js');
  const { FOES, MINI_IDS, XABLAU_IDS } = await load('data/foes.js'), ISLE_FOE = { marujo: 'diabrete', craca: 'casca', canh: 'salamandra' }; // os três simples de cada lugar
  const arc1 = arcConf(S, A, 1), arc2 = arcConf(S, A, 2), pct = CONFIG_DIFF.baseHpPct;
  assert.deepEqual(arc1, S);

  // cada inimigo da ilha parte dos números do inimigo do navio que ele substitui
  for (const [ship, isle] of Object.entries<string>(ISLE_FOE)) {
    const a = FOES[ship], b = FOES[isle];
    assert.deepEqual([b.hp, b.atk, b.mov, b.rng, b.die, b.role, b.bounty], [a.hp, a.atk, a.mov, a.rng, a.die, a.role, a.bounty], isle);
    const end1 = storyFoe(a, 1, arc1, pct), start2 = storyFoe(b, 0, arc2, pct), end2 = storyFoe(b, 1, arc2, pct);
    assert.deepEqual([start2.atk, start2.mov, start2.die], [end1.atk, end1.mov, end1.die], isle);
    assert.ok(start2.hp > end1.hp, isle);
    assert.ok(end2.hp > start2.hp && end2.atk > start2.atk, isle);
    assert.deepEqual([end2.mov, end2.die], [start2.mov, start2.die], isle);
  }
  assert.equal(FOES.salamandra.shot, 'bolaFogo');
  for (const f of [0, 0.5, 1]) { assert.equal(storyEnemyCount('fight', f, arc2, C), 5); assert.equal(storyEnemyCount('double', f, arc2, C), 8); }

  // minibosses XABLAU!!: uma para cada original, com a mesma mecânica, 1 de redução e uma tabela mais forte que a da original do começo ao fim
  assert.deepEqual(XABLAU_IDS, MINI_IDS.map((id: string) => id + 'X'));
  for (const id of MINI_IDS) {
    const x = FOES[id + 'X'], last = miniFoe(id, FOES[id], 1, M), first = miniFoe(id + 'X', x, 0, M), end = miniFoe(id + 'X', x, 1, M);
    assert.deepEqual([x.kind, x.red, x.mini, x.mov, x.die, x.attacks], [FOES[id].kind, 1, 1, FOES[id].mov, FOES[id].die, FOES[id].attacks], id);
    assert.ok(!FOES[id].red && !FOES[id].xablau && x.n.endsWith('XABLAU!!'));
    assert.ok(first.hp > last.hp && first.atk > last.atk, id);
    assert.deepEqual([x.hp, x.atk], [first.hp, first.atk], id);
    assert.ok(end.hp > first.hp && end.atk > first.atk && end.red === 1, id);
  }
});

test('os ataques em área das minibosses XABLAU!! marcam as casas certas e sempre deixam saída', async () => {
  const { gustCells, tideCells, tremorCells } = await load('areas.js');
  const W = 8, H = 6, set = (cells: string[]) => new Set(cells);

  // Maré: três fileiras inteiras em volta do herói; junto da parede, duas
  const tide = tideCells({ x: 3, y: 2 }, W, H);
  assert.equal(tide.length, 3 * W);
  assert.deepEqual([...new Set(tide.map((c: string) => c.split(',')[1]))], ['1', '2', '3']);
  assert.equal(tideCells({ x: 0, y: 0 }, W, H).length, 2 * W);
  assert.equal(tideCells({ x: 5, y: H - 1 }, W, H).length, 2 * W);

  // Rajada: a fileira do herói quando ela está mais perto na vertical, a coluna quando está mais perto na horizontal,
  // sempre de parede a parede, com o herói dentro e começando pela ponta em que ela está
  const row = gustCells({ x: 7, y: 3 }, { x: 2, y: 2 }, W, H);
  assert.deepEqual(row, ['7,2', '6,2', '5,2', '4,2', '3,2', '2,2', '1,2', '0,2']);
  const col = gustCells({ x: 3, y: 0 }, { x: 2, y: 4 }, W, H);
  assert.deepEqual(col, ['2,0', '2,1', '2,2', '2,3', '2,4', '2,5']);
  assert.deepEqual(gustCells({ x: 0, y: 2 }, { x: 5, y: 2 }, W, H)[0], '0,2');

  // Tremor: as nove casas em volta do herói, com a dele em primeiro; no canto, só as que cabem na sala
  const quake = tremorCells({ x: 4, y: 3 }, W, H);
  assert.equal(quake[0], '4,3');
  assert.equal(set(quake).size, 9);
  assert.deepEqual(tremorCells({ x: 0, y: 0 }, W, H).sort(), ['0,0', '0,1', '1,0', '1,1']);

  // de qualquer casa, dois passos em linha reta bastam para sair de qualquer uma das três áreas (sala de miniboss, 8×6)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const hero = { x, y }, inside = (cx: number, cy: number) => cx >= 0 && cy >= 0 && cx < W && cy < H;
    const areas = [tideCells(hero, W, H), gustCells({ x: 0, y: 0 }, hero, W, H), gustCells({ x: W - 1, y: H - 1 }, hero, W, H), tremorCells(hero, W, H)];
    for (const cells of areas) {
      const marked = set(cells);
      assert.ok(marked.has(`${x},${y}`), `herói fora da área em ${x},${y}`);
      const out = [[2, 0], [-2, 0], [0, 2], [0, -2], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => inside(x + dx, y + dy) && !marked.has(`${x + dx},${y + dy}`));
      assert.ok(out, `sem saída em ${x},${y}`);
    }
  }
});
