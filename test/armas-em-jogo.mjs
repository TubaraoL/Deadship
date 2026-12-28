// Os efeitos das armas no jogo de verdade (tools/balanceamento/jogo.mjs roda public/js sem navegador). Chamado por armas.test.ts.
// Os dados são travados: `dado(0.99)` tira sempre o maior número (herói 6 no D6, Marujo 4 no D4) e `dado(0)` tira 1, que é erro.
import assert from 'node:assert/strict';
import { carrega, espera } from '../tools/balanceamento/jogo.mjs';
import { monta } from '../tools/balanceamento/cenarios.mjs';

const M = await carrega(), { S, C, Sk, Mapa, Itens, Loja, Cd } = M, G = () => S.G;
const Efeitos = await import('../public/js/effects.js'), Armas = await import('../public/js/weapons.js'), Kit = await import('../public/js/cards/kit.js'), Loot = await import('../public/js/loot.js');
const POR_ID = Object.fromEntries(Itens.ITEMS.filter((i) => i.sl === 'w').map((i) => [i.id, i])), testadas = new Set();
const sorte = Math.random, dado = (v) => { Math.random = () => v; };
const entra = (k) => { Math.random = sorte; Mapa.enter(k, 'w'); dado(0.99); };
const livre = () => !G() || (G().turn === 'p' && !G().pend);
// Uma sala com a arma pedida e um Marujo que não machuca, encostado à direita do herói. `outros`: mais inimigos, por casa.
async function sala(id, quem, mao = [], outros = []) {
  testadas.add(id); Math.random = sorte; monta(M, quem, 'ilha', { mao: [] }); const g = G(), h = g.h, k = Object.keys(g.rooms).find((r) => g.rooms[r].t === 'fight');
  for (const it of Object.values(h.eq)) Loja.app(h, it.m, -1); h.eq = {}; const it = POR_ID[id]; Loja.app(h, it.m, 1); h.eq.w = it; h.hp = h.max;
  h.die = 6; h.attacks = 9; Object.assign(g.rooms[k], { plan: ['marujo'], dim: [13, 9] }); g.hand.skills = [...mao, null, null, null, null].slice(0, 4); g.gold = 0; entra(k);
  g.obs.clear(); g.spk.clear(); const e = g.es[0]; manso(e); Object.assign(h, { x: 3, y: 3, vx: 3, vy: 3 }); por(e, 4, 3); if (g.pet) por(g.pet, 0, 0);
  for (const [x, y] of outros) { const o = Mapa.mk('marujo', x, y); manso(o); por(o, x, y); g.es.push(o); } g.face = [1, 0]; h.mp = 9; g.attacksLeft = 9;
  return { g, h, e, o: g.es.slice(1) };
}
const manso = (e) => Object.assign(e, { hp: 999, max: 999, atk: -50, mov: 0, die: 4 }), por = (u, x, y) => { u.x = u.vx = x; u.y = u.vy = y; };
const bate = async (v = 0.99) => { dado(v); C.atkA(); await espera(livre); dado(0.99); };
const ataca = async (e) => { let fim = false; C.enemyBasic(e).then(() => { fim = true; }); await espera(() => fim); }; // o golpe de um inimigo, com o contra-ataque do herói
const usa = async (i) => { G().h.mp = 9; Sk.tapCard(i); Sk.tapCard(i); await espera(livre); };
const passa = async () => { const t = G().t; C.wait(); await espera(() => G().t > t && livre()); G().attacksLeft = 9; };
const perde = async (e, f) => { const a = e.hp; await f(); return a - e.hp; };
const basico = (g) => S.atkNow() + 6 - 4; // ATQ + dado do herói − defesa do Marujo
const carta = (mult) => Math.ceil(S.atkNow() * mult) - 2; // o Marujo tira 4 e reduz metade

// ---- atributos ----
{ const { g, e } = await sala('mesa', 'warrior'); e.atk = 0; const v = await perde(e, async () => { await ataca(e); }); assert.equal(v, Math.floor(basico(g) / 2) + 3, 'contra-ataque: metade, mais 3'); }
{ const { g, e } = await sala('espeto', 'warrior'), n = basico(g); assert.equal(await perde(e, bate), n + 6, 'primeiro golpe'); assert.equal(await perde(e, bate), n, 'só o primeiro'); }
{ const { e } = await sala('enxo', 'warrior', ['golpe_pesado', 'golpe_circular']), n = carta(2); assert.equal(await perde(e, () => usa(0)), n + 3, 'dano da carta'); }
{ const { g, h, e } = await sala('receitas', 'mage', ['skill_mage', 'explosao_arcana'], [[3, 4]]); g.used = {}; assert.equal(await perde(e, () => usa(0)), carta(1.5) + 3); const n = Math.ceil(S.atkNow() * (1.5 + M.config.CONFIG_MANA.chain)) - 2; h.x = 3; const o = g.es[1]; assert.equal(await perde(o, () => usa(1)), n + 2, 'em área, metade para cima'); }
{ const { g, e } = await sala('serrote', 'warrior'), n = basico(g); assert.equal(await perde(e, bate), n); e.hp = 499; assert.equal(await perde(e, bate), n + 3, 'ferido'); }
{ const { g, e, o } = await sala('ratoeira', 'archer', [], [[3, 0]]); g.h.die = 6; const perto = await perde(e, bate); por(e, 7, 7); g.face = [0, -1]; const longe = await perde(o[0], bate); assert.equal(perto, longe - 1 + 3, 'encostado: um dado com −1, mais 3'); }
{ const { g, h, e } = await sala('escotilha', 'warrior'); assert.equal(g.shield, 4); e.atk = 3; await ataca(e); assert.ok(g.shield < 4 && h.hp <= h.max); g.es = []; entra(g.cur); assert.equal(g.shield, 4, 'volta em cada sala com inimigos'); }
{ const { g, h, e } = await sala('espatula', 'warrior'); h.hp = 10; e.hp = 1; await bate(); assert.equal(h.hp, 10 + 8 + 4); }
{ const { g, e } = await sala('pescar', 'warrior'); g.gold = 0; e.hp = 1; e.bounty = 0; await bate(); assert.equal(g.gold, M.config.CONFIG_LOOT.roomGold + 4); }

// ---- Guerreiro ----
{ const { g, e } = await sala('serra', 'barbaro'), n = basico(g); assert.equal(await perde(e, bate), n); assert.equal(e.bleed.turns, 2); assert.equal(await perde(e, bate), n + 2); }
{ const { e } = await sala('carrasco', 'barbaro'); e.hp = 249; await bate(); assert.ok(e.hp > 0, 'sem sangrar, nada'); Efeitos.inflict(e, 'bleed', { turns: 3 }); await bate(); assert.ok(e.hp <= 0, 'condenado'); }
{ const { g, e } = await sala('carrasco', 'barbaro'), n = basico(g); e.mini = 1; e.hp = 200; Efeitos.inflict(e, 'bleed', { turns: 3 }); assert.equal(await perde(e, bate), n + 3, 'guardião leva só o bônus'); }
{ const { e } = await sala('tubaraomartelo', 'barbaro', ['arremesso_machado']); por(e, 7, 3); assert.equal(await perde(e, () => usa(0)), carta(1.5) + 4, 'a 4 casas, com +4'); }
{ const { h } = await sala('raiva', 'warrior'); const a = S.atkNow(); h.hp = Math.floor(h.max / 2); assert.equal(S.atkNow(), a + 3); }
{ const { h, e } = await sala('sanguessuga', 'warrior', ['golpe_pesado', 'investida']); h.hp = 20; await bate(); assert.equal(h.hp, 20); await usa(0); assert.equal(e.bleed.turns, 2); await bate(); assert.equal(h.hp, 22); }
{ const { g, e } = await sala('vinganca', 'warrior'), n = basico(g); e.atk = 20; await ataca(e); e.atk = -50; assert.equal(g.wp.grudge, 3); assert.equal(await perde(e, bate), n + 3); assert.equal(await perde(e, bate), n); }
{ const { e } = await sala('farol', 'templario'); G().h.sub = null; await ataca(e); assert.ok(e.blind > 0, 'não tirou vida: cego'); }
{ const { g, h, e } = await sala('capela', 'templario', ['golpe_escudo', 'punicao_divina']); h.hp = 20; const n = carta(1.5) + 3; assert.equal(await perde(e, () => usa(1)), n); assert.equal(h.hp, 20 + Math.ceil(n / 4) + 1); e.stun = 1; e.stunK = 'stun'; const b = basico(g); assert.equal(await perde(e, bate), b + 2); }
{ const { e } = await sala('ourico', 'warrior'); G().h.x = 3; e.rng = 1; const a = e.hp; dado(0); await ataca(e); dado(0.99); assert.equal(a - e.hp, 3); }
{ const { e, o } = await sala('santelmo', 'warrior', [], [[5, 3]]); await ataca(e); assert.equal(999 - o[0].hp, 5); }
{ const { g, h } = await sala('juramento', 'templario', ['golpe_escudo', 'oracao']); h.hp = h.max - 2; await usa(1); assert.equal(h.hp, h.max); assert.equal(g.shield, 8); }
{ const { g, h, e } = await sala('ancorademao', 'warrior'); C.wait(); assert.equal(g.cardArmor, 2); assert.equal(C.slideUnit(h, -1, 0, 1), 0, 'não é empurrado'); await espera(livre); assert.equal(g.cardArmor, 0); assert.equal(C.slideUnit(h, -1, 0, 1), 1); assert.ok(e); }
{ const { g, e } = await sala('barqueiro', 'warrior'), n = basico(g); await bate(); assert.equal(e.x, 5); g.obs.add('6,3'); assert.equal(await perde(e, bate), n + 4); }
{ const { g, e } = await sala('iceberg', 'warrior'), n = basico(g); await bate(); assert.equal(e.slow.turns, 2); assert.equal(await perde(e, bate), n + 3); await passa(); assert.ok(e.slow, 'dura até o turno seguinte'); }
{ const { e } = await sala('aticador', 'warrior'); await bate(); assert.equal(e.burn.turns, 2); }
{ const { e } = await sala('ferrao', 'warrior'); for (const n of [2, 3, 4, 5, 5]) { await bate(); assert.equal(e.poison.dmg, n); } const a = e.hp; await passa(); assert.ok(a - e.hp >= 5); }
{ const { g } = await sala('agiota', 'warrior'), a = S.atkNow(); for (const [d, n] of [[39, 0], [40, 1], [125, 3], [900, 3]]) { g.gold = d; assert.equal(S.atkNow(), a + n); } }
{ const { g, e } = await sala('cutelo', 'warrior'), n = basico(g); assert.equal(await perde(e, bate), n * 2, '6 e 6: crítico'); }
{ const { g, h, e } = await sala('baleeiro', 'warrior'), n = basico(g); assert.ok(!S.heroRanged() && S.heroRange() === 2); assert.equal(await perde(e, bate), n, 'encostado, sem a punição de quem atira'); e.mini = 1; por(e, 5, 3); assert.equal(await perde(e, bate), n + 3, 'a 2 casas'); assert.ok(h); }
{ const { g, h, e } = await sala('coral', 'warrior'), a = h.max; e.hp = 1; await bate(); assert.equal(h.max, a + 1); G().inv = []; Loja.unq('w'); assert.equal(h.max, a, 'o Recife sai com a espada'); Loja.eqp(0); assert.equal(h.max, a + 1); assert.ok(g); }

// ---- Arqueiro ----
{ const { e } = await sala('baiacu', 'archer'); for (const n of [2, 3, 4, 5, 5]) { await bate(); assert.equal(e.poison.dmg, n); } }
{ const { g, e } = await sala('presalobo', 'cacador'), a = await perde(e, bate); por(g.pet, 4, 4); assert.equal(await perde(e, bate), a + 3); }
{ const { g, e } = await sala('espinhos', 'cacador'); await bate(); assert.equal(e.bleed.turns, 2); assert.equal(Armas.wolfBonus(e), 1); assert.ok(g); }
{ const { e } = await sala('rastreador', 'cacador'); await bate(); assert.equal(e.mark, 2); delete e.mark; await bate(); assert.ok(!e.mark, 'só o primeiro em cada inimigo'); }
{ const { g, h, e } = await sala('ossoroido', 'cacador', [], [[9, 6]]); g.pet.hp = 10; e.hp = 1; await bate(); assert.equal(g.pet.hp, 14); h.hp = 10; g.byPet = 1; g.es[0].hp = 1; C.dealFoe(g.es[0], 1); g.byPet = 0; assert.equal(h.hp, 12); }
{ const { e } = await sala('suspiro', 'archer'), a = await perde(e, bate); e.hp = 400; assert.equal(await perde(e, bate), a + 4, 'sem o dado de defesa'); }
{ const { e } = await sala('moreia', 'cacador', ['tiro_certeiro']); por(e, 6, 3); Efeitos.inflict(e, 'bleed', { turns: 1 }); assert.equal(await perde(e, () => usa(0)), carta(2) + 2 + 3); assert.equal(e.bleed.turns, 3); }
{ const { e } = await sala('redepesca', 'patrulheiro'); await bate(); assert.equal(e.slow.turns, 2); assert.ok(!e.root); await bate(); assert.equal(e.root, 1); }
{ const { g, e } = await sala('armadilheiro', 'patrulheiro', ['armadilha_caca']); assert.equal(Armas.trapMax(), M.config.CONFIG_STATES.trapMax + 1); g.traps = [{ k: 'caca', x: 4, y: 3 }]; assert.equal(await perde(e, async () => Efeitos.springTrap(e)), carta(1.5) + 5); }
{ const { o } = await sala('polvoraarco', 'archer', [], [[5, 3], [8, 6]]); await bate(); assert.equal(999 - o[0].hp, 3); assert.equal(o[1].hp, 999); }
{ const { e, o } = await sala('fumacanegra', 'archer', [], [[4, 4]]); await bate(); assert.ok(e.blind > 0 && o[0].blind > 0); delete e.blind; await bate(); assert.ok(!e.blind); }
{ const { g, e } = await sala('bestaouricos', 'archer'); await bate(); assert.ok(Efeitos.thornAt(4, 3)); e.rng = 0; const a = e.hp; await passa(); assert.equal(a - e.hp, 2); assert.ok(g); }
{ const { o } = await sala('enguiaarco', 'archer', [], [[6, 3]]); await bate(); assert.equal(999 - o[0].hp, 3); }
{ const { h, e } = await sala('gelofino', 'archer'); await bate(); assert.equal(e.slow.turns, 2); e.atk = 30; const a = h.hp; await bate(); assert.equal(h.hp, a, 'lento não contra-ataca'); }
{ const { h } = await sala('santopescador', 'archer'); h.hp = 10; await bate(); await bate(); assert.equal(h.hp, 10); await bate(); assert.equal(h.hp, 13); }
{ const { g } = await sala('repeticao', 'archer'); await bate(0); assert.equal(g.attacksLeft, 9); await bate(0); assert.equal(g.attacksLeft, 8, 'uma vez por turno'); }
{ const { e } = await sala('estelar', 'archer', ['tiro_certeiro', 'flecha_perfurante']); por(e, 8, 3); assert.equal(Armas.cardRange('tiro_certeiro'), 5); assert.equal(await perde(e, () => usa(0)), Math.ceil(S.atkNow() * 2) + 2); assert.equal(Armas.cardRange('tiro_certeiro'), 4); }
{ const { e } = await sala('costela', 'archer'), n = []; for (let i = 0; i < 5; i++) n.push(await perde(e, bate)); assert.deepEqual(n.map((v) => v - n[0]), [0, 1, 2, 3, 3]); }
{ const { g, e } = await sala('artilheiro', 'archer'); por(e, 5, 3); const a = await perde(e, bate); por(e, 6, 3); assert.equal(await perde(e, bate), a + 2); assert.ok(g); }
{ const { g, e } = await sala('albatroz', 'archer'); por(e, 5, 3); const a = await perde(e, bate); g.wt.steps = 2; assert.equal(await perde(e, bate), a + 3); assert.equal(await perde(e, bate), a); }

// ---- Mago ----
{ const { e } = await sala('orbe', 'gelo', ['lanca_gelo']); await bate(); assert.equal(e.slow.turns, 2); delete e.slow; assert.equal(await perde(e, () => usa(0)), carta(1.5) + 2); }
{ const { e } = await sala('brasa', 'fogo', ['bola_fogo']); assert.equal(await perde(e, () => usa(0)), carta(1.5) + 3); assert.equal(e.burn.turns, 4); }
{ const { g } = await sala('pavio', 'fogo', ['bola_fogo', 'faisca', 'detonar']); assert.deepEqual(['bola_fogo', 'faisca', 'skill_mage'].map(Sk.cardCost), [1, 1, 2]); await usa(0); assert.equal(g.h.mp, 8); assert.equal(Sk.cardCost('detonar'), 2); }
{ const { e } = await sala('lava', 'fogo'); await ataca(e); assert.ok(e.burn); }
{ const { e } = await sala('chamuscado', 'fogo'); Efeitos.inflict(e, 'burn', { turns: 3 }); e.rng = 0; const a = e.hp; await passa(); assert.equal(a - e.hp, M.config.CONFIG_STATES.burn + 2); }
{ const { e, o } = await sala('fornalha', 'fogo', [], [[8, 6]]), a = S.atkNow(); Efeitos.inflict(e, 'burn', { turns: 3 }); assert.equal(S.atkNow(), a); Efeitos.inflict(o[0], 'burn', { turns: 3 }); assert.equal(S.atkNow(), a + 3); }
{ const { e, o } = await sala('fogofatuo', 'fogo', [], [[8, 6]]); Efeitos.inflict(e, 'burn', { turns: 1 }); e.hp = 1; await passa(); assert.ok(o[0].burn, 'o fogo passou'); }
{ const { e } = await sala('pingente', 'gelo'), a = await perde(e, bate); Efeitos.inflict(e, 'slow', { turns: 2 }); assert.equal(await perde(e, bate), a + 4); }
{ const { g, e } = await sala('cajadonarval', 'gelo', ['lanca_glacial']); g.wp.open = 1; por(e, 9, 3); assert.equal(Armas.cardRange('lanca_glacial'), 6); Efeitos.inflict(e, 'slow', { turns: 2 }); assert.equal(await perde(e, () => usa(0)), carta(3) + M.config.CONFIG_STATES.frost + 2 + 4); }
{ const { g } = await sala('congelado', 'gelo', ['nevasca'], [[3, 4], [2, 3], [3, 2]]); g.shield = 0; await usa(0); assert.equal(g.shield, 6, '2 por inimigo, até 6'); }
{ const { g } = await sala('globoneve', 'gelo'); g.es = []; g.rooms[g.cur].cleared = false; entra(g.cur); assert.ok(g.es.every((o) => o.slow)); }
{ const { h, e } = await sala('geleira', 'gelo'); e.atk = 20; const cai = async () => { const a = h.hp; await ataca(e); return a - h.hp; }, a = await cai(); h.hp = h.max; Efeitos.inflict(e, 'slow', { turns: 2 }); assert.equal(await cai(), a - 2); }
{ const { o } = await sala('raioengarrafado', 'mage', ['skill_mage'], [[5, 3]]); await usa(0); assert.equal(999 - o[0].hp, 2); }
{ const { g, e } = await sala('tudove', 'mage', ['skill_mage']); por(e, 6, 3); g.obs.add('5,3'); assert.ok(Sk.cardUsable('skill_mage')); assert.ok((await perde(e, () => usa(0))) > 0); }
{ const { g, e } = await sala('paginas', 'mage', ['skill_mage']); g.used = { a: 1, b: 1, c: 1 }; assert.equal(Armas.cardBonus(e, 'skill_mage'), 3 + 4); }
{ const { e } = await sala('cogumelo', 'mage', ['skill_mage']); await usa(0); assert.deepEqual(e.poison, { dmg: 1, turns: 2 }); }
{ const { g, h } = await sala('capelao', 'mage', ['skill_mage', 'escudo_arcano', 'piscar']); await usa(1); assert.equal(g.ward, 11); assert.equal(g.shield, 0); h.hp = 10; await usa(0); g.face = [0, 1]; await usa(2); assert.equal(h.hp, 12); await passa(); assert.equal(g.ward, 0); }
{ const { e, g } = await sala('trovao', 'mage', ['skill_mage']); g.wp.storm = 2; const n = carta(1.5); assert.equal(await perde(e, () => usa(0)), n + 5); }
{ const { e } = await sala('cajadofarol', 'mage'); por(e, 6, 3); assert.equal(S.heroRange(), 3); await bate(); assert.ok(e.blind > 0); }
{ const { g, h, e } = await sala('abismo', 'mage', ['skill_mage'], [[8, 6]]); e.hp = 1; await usa(0); assert.equal(h.mp, 9 - 2 + 1); assert.ok(g.wt.feast); }

// ---- o que vale para todas ----
{ // dois escudos: o Escudo Arcano acaba no fim da fase inimiga e não leva o da arma junto
  const { g } = await sala('diario', 'mage', ['escudo_arcano']); await usa(0); assert.deepEqual([g.shield, g.ward], [3, 6]); await passa(); assert.deepEqual([g.shield, g.ward], [3, 0]);
}
{ // viagem salva com os números de antes: a Espada de Coral Vivo curava 2 por abate e hoje cura 1
  const { g, h } = await sala('coral', 'warrior'), a = h.healKill; h.eq.w = { ...POR_ID.coral, m: { atk: 2, healKill: 2 } }; h.healKill += 1; Cd.refreshGear(g); assert.equal(h.healKill, a); assert.deepEqual(h.eq.w.m, { atk: 2, healKill: 1 });
}
{ // recompensa: depois da subclasse, nunca a arma da outra
  await sala('serra', 'barbaro'); let n = 0; const { criaSorteio } = { criaSorteio: () => { let s = 9; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; } }; Math.random = criaSorteio();
  for (let i = 0; i < 400; i++) { const it = Loot.rollStrongItem(); assert.ok(!it.sub || it.sub === 'barbaro', it.n); n += it.sl === 'w'; } assert.ok(n > 60 && n < 140, `${n} armas em 400`);
}
const fortes = Itens.ITEMS.filter((i) => i.sl === 'w' && i.tier === 'forte').map((i) => i.id), falta = fortes.filter((id) => !testadas.has(id));
assert.equal(fortes.length, 60); assert.deepEqual(falta, [], 'toda arma forte tem teste'); assert.ok(Kit);
console.log('armas em jogo: ok');
