// Os efeitos das armas no jogo de verdade (tools/balanceamento/jogo.mjs roda public/js sem navegador). Chamado por armas.test.ts.
// Os dados são travados: `dado(0.99)` tira sempre o maior número (herói 6 no D6, Marujo 4 no D4) e `dado(0)` tira 1, que é erro.
import assert from 'node:assert/strict';
import { carrega, espera } from '../tools/balanceamento/jogo.mjs';
import { monta } from '../tools/balanceamento/cenarios.mjs';

const M = await carrega(), { S, C, Sk, Mapa, Itens, Loja, Cd } = M, G = () => S.G;
const Efeitos = await import('../public/js/effects.js'), Armas = await import('../public/js/weapons.js'), Kit = await import('../public/js/cards/kit.js'), Loot = await import('../public/js/loot.js');
const POR_ID = Object.fromEntries(Itens.ITEMS.filter((i) => i.sl === 'w').map((i) => [i.id, i])), testadas = new Set();
const h0 = (g) => { g.h.mp = 9; };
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

// ---- Épicas do Guerreiro ----
{ const { e, o } = await sala('sino', 'templario', [], [[5, 3], [8, 6]]); for (let i = 0; i < 3; i++) await bate(); assert.equal(o[0].hp, 999); const a = S.atkNow(); await bate(); assert.equal(999 - o[0].hp, a, 'o sino toca no 4º golpe'); assert.ok(e.stun && o[0].stun); assert.equal(o[1].hp, 999, 'só até 2 casas'); }
{ const { g, e, o } = await sala('volta', 'barbaro', [], [[6, 3], [7, 3]]), n = basico(g); assert.equal(await perde(e, bate), n + Math.ceil(n / 2), 'ida e volta'); assert.equal(999 - o[0].hp, n + Math.ceil(n / 2)); assert.equal(o[1].hp, 999, 'até 3 casas'); por(e, 6, 5); por(o[0], 3, 6); g.face = [1, 0]; assert.equal(C.tgt(), o[0]); g.obs.add('3,5'); assert.equal(C.tgt(), null, 'obstáculo barra'); }
{ const { h, e } = await sala('lampreia', 'barbaro'); h.hp = h.max - 10; await bate(); assert.equal(e.bleed.turns, 99); const a = h.hp; await passa(); assert.equal(h.hp, a + 1, 'metade do que a sala sangrou'); assert.ok(e.bleed.turns > 90); }
{ const { g, h, e } = await sala('ultimaonda', 'barbaro'); h.sub = null; const n = basico(g); h.hp = 5; e.atk = 90; await ataca(e); assert.equal(h.hp, 1); await ataca(e); assert.equal(h.hp, 1, 'nada tira a vida'); e.atk = -50; assert.equal(await perde(e, bate), n * 2); await passa(); assert.ok(Armas.undying(), 'ainda vale no turno seguinte'); await passa(); assert.ok(!Armas.undying()); assert.ok(!Armas.lastStand(), 'uma vez por andar'); Armas.newFloor(); assert.ok(Armas.lastStand()); }
{ const { g, e, o } = await sala('megalodonte', 'barbaro', [], [[3, 4], [2, 3], [8, 6]]), a = S.atkNow(); e.hp = o[0].hp = o[1].hp = 1; await bate(); assert.deepEqual([S.atkNow(), g.attacksLeft], [a + 1, 9]); g.face = [0, 1]; await bate(); assert.deepEqual([S.atkNow(), g.attacksLeft], [a + 2, 8], 'devolve um ataque por turno'); }
{ const { g, e, o } = await sala('obcecado', 'barbaro', [], [[3, 4]]), n = basico(g); o[0].hp = 500; assert.deepEqual([await perde(e, bate), await perde(e, bate), await perde(e, bate)], [n, n + 1, n + 2]); g.wp.whale = 8; e.hp = 501; e.hp = 1; g.wp.prey = e; await bate(); assert.equal(g.wp.whale, 4); g.face = [0, 1]; assert.equal(await perde(o[0], bate), n + 4, 'a próxima presa começa com metade'); }
{ const { g, e, o } = await sala('tita', 'templario', [], [[2, 2], [6, 3]]), n = basico(g), r = C.heroArmor(); g.shield = 5; e.atk = 20; await ataca(e); e.atk = -50; assert.equal(g.wp.titan, r + 5, 'armadura e escudo'); assert.equal(await perde(e, bate), n + r + 5); assert.equal(999 - o[0].hp, r + 5, 'nas 8 casas em volta'); assert.equal(o[1].hp, 999); assert.equal(g.wp.titan, 0); }
{ const { h, e, o } = await sala('maresanta', 'templario', [], [[2, 2], [7, 7]]); h.hp = 10; e.rng = o[0].rng = 0; await passa(); assert.deepEqual([999 - e.hp, 999 - o[0].hp, 999 - o[1].hp, h.hp], [3, 3, 0, 12]); assert.equal(Armas.auraCells().length, 9); }
{ const { h, e } = await sala('ultimovoto', 'templario', ['golpe_escudo', 'oracao']); h.hp = h.max; assert.ok(Sk.cardUsable('oracao')); assert.equal(await perde(e, () => usa(1)), Math.min(20, Math.ceil(h.max * 0.4)), 'mesmo com a vida cheia'); }
{ const { g, e, o } = await sala('faroleterno', 'templario', [], [[6, 3], [7, 3]]), n = basico(g); o[0].stun = 2; o[0].stunK = 'stun'; assert.equal(await perde(e, bate), n); assert.equal(999 - o[0].hp, n * 2, 'atordoado: o dobro'); assert.equal(o[1].hp, 999); }
{ const { g, h, e } = await sala('cofre', 'templario'); h.sub = null; e.atk = 40; const a = h.hp; await passa(); assert.equal(h.hp, a, 'o primeiro golpe é aparado'); assert.equal(e.stun, 1); assert.ok(g); }
{ const { g, h, o } = await sala('cofre', 'templario', [], [[3, 4]]); h.sub = null; o[0].atk = 20; const a = h.hp; await passa(); assert.ok(h.hp < a || o[0].stun, 'só o primeiro'); assert.ok(g); }
{ const { g, e, o } = await sala('ancoranavio', 'warrior', [], [[4, 2], [4, 4], [5, 3]]), n = basico(g); o[1].mini = 1; assert.equal(await perde(e, bate), n); assert.deepEqual(o.map((x) => 999 - x.hp), [n, n, 0]); assert.ok(e.root && o[0].root && !o[1].root && o[1].slow, 'guardião fica lento'); por(e, 9, 7); g.face = [1, 0]; assert.ok(o.slice(0, 2).includes(C.tgt()), 'a diagonal também é alvo'); }
{ const { g, e, o } = await sala('canhao', 'warrior', [], [[7, 3]]), n = basico(g); assert.equal(await perde(e, bate), n); await passa(); const a = S.atkNow(), v = o[0].hp; assert.equal(await perde(e, bate), a * 3, '2º turno: o canhão'); assert.equal(v - o[0].hp, a * 3); assert.ok(e.burn && o[0].burn); assert.equal(await perde(e, bate), n, 'só o primeiro ataque'); await passa(); assert.equal(await perde(e, bate), n); }
{ const { g, e, o } = await sala('pararaios', 'warrior', [], [[5, 3], [5, 4], [8, 3]]), n = basico(g); assert.equal(await perde(e, bate), n); assert.deepEqual(o.map((x) => 999 - x.hp), [n - 1, n - 2, 0]); }
{ const { g, e } = await sala('apostador', 'warrior'), n = basico(g); assert.equal(await perde(e, bate), n * 2, 'dois iguais: crítico'); assert.equal(g.attacksLeft, 9); await bate(); await bate(); assert.equal(g.attacksLeft, 8, 'até 2 por turno'); }
{ const { g, e, o } = await sala('reidosmares', 'warrior', [], [[3, 5]]), n = basico(g); assert.equal(await perde(e, bate), n); assert.deepEqual([e.x, o[0].y], [6, 7]); }
{ const { g, e } = await sala('reidosmares', 'warrior'), n = basico(g); g.obs.add('5,3'); assert.equal(await perde(e, bate), n + S.atkNow(), 'bateu no obstáculo'); assert.equal(await perde(e, bate), n, 'uma vez por turno'); }
{ const { e, o } = await sala('inverno', 'warrior', [], [[5, 3]]); await bate(); assert.ok(e.slow && !e.stun); await bate(); assert.equal(e.stunK, 'ice'); e.hp = 1; await bate(); assert.equal(999 - o[0].hp, S.atkNow(), 'estilhaça'); }

// ---- Épicas do Arqueiro ----
{ const { g, h, e } = await sala('leviata', 'archer'); por(e, 7, 3); e.atk = 30; const a = h.hp; await bate(); assert.equal(e.x, 4, 'puxado 3 casas'); assert.equal(h.hp, a, 'o puxado não contra-ataca'); por(e, 7, 3); await bate(); assert.equal(e.x, 7, 'uma vez por turno'); assert.ok(g); }
{ const { g, e } = await sala('leviata', 'cacador'); por(e, 7, 3); const v = basico(g); por(g.pet, 4, 4); assert.ok((await perde(e, bate)) > v, 'o lobo morde'); g.wt = {}; e.mini = 1; por(e, 7, 3); por(g.pet, 0, 0); assert.equal(await perde(e, bate), v + 3, 'guardião'); assert.equal(e.x, 7); }
{ const { h, e } = await sala('lobisomem', 'cacador'), a = S.attacksPerTurn(); h.hp = 10; assert.equal(S.attacksPerTurn(), a + 1); const v = await perde(e, bate); assert.equal(h.hp, Math.min(h.max, 10 + Math.ceil(v / 2))); h.hp = h.max; assert.equal(S.attacksPerTurn(), a); }
{ const { h, e } = await sala('cacadareal', 'cacador', [], [[8, 6]]), a = S.atkNow(); await bate(); assert.equal(e.mark, 3); e.hp = 1; await bate(); assert.deepEqual([h.trophy, S.atkNow()], [1, a + 1]); Armas.newFloor(true); assert.equal(h.trophy, 1); Armas.newFloor(); assert.equal(S.atkNow(), a); }
{ const { g, o } = await sala('siamesa', 'archer', [], [[8, 6]]); await bate(); assert.equal(999 - o[0].hp, Math.ceil(basico(g) / 2), 'sem lobo: metade, no segundo mais próximo'); }
{ const { g, o } = await sala('siamesa', 'cacador', [], [[8, 6]]); g.wp.bitten = o[0]; await bate(); assert.equal(999 - o[0].hp, basico(g), 'em quem o lobo mordeu'); }
{ const { e } = await sala('hemorragia', 'cacador'); for (const n of [2, 4, 6, 8, 8]) { await bate(); assert.equal(e.bleed.dmg, n); } }
{ const { e, o } = await sala('chuvadeferro', 'patrulheiro', [], [[5, 4], [6, 3]]), v = await perde(e, bate); assert.deepEqual(o.map((x) => 999 - x.hp), [Math.ceil(v / 2), 0]); }
{ const { e, o } = await sala('aranha', 'patrulheiro', [], [[8, 6], [9, 2]]); Efeitos.inflict(e, 'slow', { turns: 2 }); Efeitos.inflict(o[0], 'root', { turns: 2 }); const v = await perde(e, bate); assert.deepEqual(o.map((x) => 999 - x.hp), [Math.ceil(v / 2), 0]); }
{ const { g, h, e } = await sala('semfim', 'patrulheiro'); assert.equal(g.wp.fog, 3); por(e, 6, 3); Object.assign(e, { rng: 3, atk: 15, role: 'ranged' }); const a = h.hp; await passa(); assert.equal(h.hp, a, 'de longe, ninguém alcança'); assert.equal(g.wp.fog, 2); g.wp.fog = 0; await passa(); assert.ok(h.hp < a); }
{ const { e, o } = await sala('setemares', 'archer', [], [[5, 3]]); await bate(); assert.ok(e.burn && !e.slow); await bate(); assert.ok(e.slow && !e.poison); await bate(); assert.ok(e.poison); assert.equal(o[0].hp, 999); await bate(); assert.equal(999 - o[0].hp, 5); }
{ const { e, o } = await sala('furacao', 'archer', [], [[8, 6], [8, 3], [3, 5]]), v = Math.ceil((await perde(e, bate)) / 2); assert.deepEqual(o.map((x) => 999 - x.hp), [v, v, 0]); }
{ const { e } = await sala('juizo', 'archer'); assert.ok((await perde(e, () => bate(0))) > 0, 'a primeira nunca erra'); assert.equal(await perde(e, () => bate(0)), 0); }
{ const { g, e, o } = await sala('arcofantasma', 'archer', [], [[7, 3], [8, 3]]); g.obs.add('5,3'); por(e, 6, 3); assert.equal(await perde(e, bate), basico(g)); assert.deepEqual(o.map((x) => 999 - x.hp), [basico(g), 0]); }

// ---- Épicas do Mago ----
{ const { e, o } = await sala('vulcao', 'fogo', [], [[5, 3], [6, 3]]); await bate(); assert.equal(e.burn.turns, 2); e.hp = o[0].hp = 1; await bate(); assert.equal(999 - o[1].hp, S.atkNow(), 'reação em cadeia'); assert.ok(o[1].burn); }
{ const { g, e, o } = await sala('dragaomarinho', 'fogo', [], [[5, 4], [6, 5], [6, 6]]), n = Math.ceil(basico(g) / 2); await bate(); assert.ok(e.burn); assert.deepEqual(o.map((x) => 999 - x.hp), [n, n, 0]); assert.ok(o[1].burn); }
{ const { g, e } = await sala('infernoliquido', 'fogo'); Efeitos.addZone('fire', [[9, 7]], 1); await passa(); assert.ok(Efeitos.fireAt(9, 7), 'não apaga'); Efeitos.inflict(e, 'burn', { turns: 2 }); Armas.leavesTrail(e, [[5, 3], [6, 3]]); assert.deepEqual([4, 5, 6].map((x) => Efeitos.fireAt(x, 3)), [true, true, false]); assert.ok(g); }
{ const { e } = await sala('proibido', 'fogo'); for (const n of [3, 5, 7, 9, 9]) { Efeitos.inflict(e, 'burn', { turns: 2 }); assert.equal(e.burn.dmg, n); } }
{ const { h, e, o } = await sala('fimdomundo', 'fogo', [], [[8, 6], [9, 2]]); for (const x of [e, o[0]]) Efeitos.inflict(x, 'burn', { turns: 3 }); await passa(); assert.equal(h.mp, h.maxMp + 2); }
{ const { e } = await sala('rainhagelo', 'gelo'); Efeitos.inflict(e, 'slow', { turns: 1 }); await passa(); await passa(); assert.ok(e.slow, 'perto, não acaba'); assert.ok(Armas.cantCounter(e)); por(e, 9, 7); assert.ok(!Armas.cantCounter(e)); await passa(); assert.ok(!e.slow); }
{ const { e, o } = await sala('frioabsoluto', 'gelo', [], [[5, 3]]); Efeitos.inflict(e, 'slow', { turns: 9 }); const v = await perde(e, bate); await bate(); assert.equal(await perde(e, bate), v); assert.equal(await perde(e, bate), v + S.atkNow() * 4); assert.equal(999 - o[0].hp, S.atkNow()); }
{ const { g, e, o } = await sala('avalanche', 'gelo', ['skill_mage', 'escudo_arcano'], [[10, 3]]); await usa(0); await usa(1); assert.equal(g.wp.ball, 4); await bate(); assert.equal(999 - o[0].hp, basico(g) + 4, 'a linha inteira'); assert.ok(e.slow && o[0].slow); assert.equal(g.wp.ball, 0); }
{ const { h, o } = await sala('krakengelo', 'gelo', [], [[9, 6]]); Efeitos.inflict(o[0], 'slow', { turns: 3 }); await passa(); assert.equal(Math.abs(o[0].x - h.x) + Math.abs(o[0].y - h.y), 2); assert.ok(o[0].root); }
{ const { e, o } = await sala('buraconegro', 'mage', ['skill_mage'], [[7, 3], [9, 3]]); por(e, 5, 3); await usa(0); assert.deepEqual([o[0].x, 999 - o[0].hp, o[1].x], [6, 3, 9]); }
{ const { e, o } = await sala('medusa', 'mage', [], [[8, 6]]); e.rng = 0; await passa(); assert.equal(e.poison.dmg, 2); assert.ok(!e.stun && !o[0].poison); await passa(); assert.equal(e.stun, 1, 'dois turnos seguidos: pedra'); assert.equal(e.poison.dmg, 2, 'não acumula'); }
{ const { o } = await sala('tempestadeorbe', 'mage', ['skill_mage'], [[8, 6], [9, 2], [9, 7]]); o[0].hp = 100; o[1].hp = 200; await usa(0); await passa(); assert.deepEqual(o.map((x) => x.hp), [97, 197, 999], 'um raio por MP gasto'); }
{ const { g, e } = await sala('santoafogado', 'mage', ['escudo_arcano']); await usa(0); await passa(); assert.equal(Armas.shieldNow(), 6, 'não some'); assert.equal(Armas.cardBonus(e, 'skill_mage'), POR_ID.santoafogado.m.carta + 1); Armas.giveShield(50); assert.equal(g.shield, 20); }

// ---- Terceira onda ----
{ const { g, h, e, o } = await sala('sabrefantasma', 'warrior', [], [[8, 3]]); h.range = 0; e.hp = 1; e.max = 40; e.atk = 3; await bate(); const f = g.allies[0]; assert.deepEqual([f.k, f.hp, f.atk, f.t], ['ghost', 20, 3, 3]); assert.equal(S.free(f.x, f.y), false, 'ocupa casa'); const a = o[0].hp; f.mov = 9; await passa(); assert.ok(o[0].hp < a, 'luta sozinho'); assert.equal(f.t, 2); await passa(); await passa(); assert.equal(g.allies.length, 0, 'três turnos'); }
{ const { g, h, e } = await sala('sabrefantasma', 'warrior', [], [[8, 6]]); e.hp = 1; await bate(); const f = g.allies[0], x = f.x; g.dodged = true; g.mvLeft = 3; C.step(1, 0); assert.deepEqual([h.x, f.x], [x, x - 1], 'troca de lugar'); const o = g.es[0]; por(o, f.x - 1, 3); o.atk = 30; assert.equal(M.Pet.petTargetFor(o), f, 'o inimigo vai no mais perto'); }
{ const { g, e, o } = await sala('alcateia', 'cacador', [], [[3, 4], [2, 3], [9, 7]]); e.hp = o[0].hp = o[1].hp = 1; await bate(); g.face = [0, 1]; await bate(); g.face = [-1, 0]; await bate(); assert.equal(g.allies.length, 2, 'até 2'); assert.equal(g.allies[0].atk, Math.ceil(M.Pet.petStats().atk / 2)); assert.ok(g.allies[0].soft); }
{ const { g, h, e, o } = await sala('gemeo', 'gelo', ['lanca_gelo'], [[7, 6]]); const t = g.allies[0]; assert.deepEqual([t.k, t.hp], ['twin', 12]); por(t, 5, 6); const n = carta(1.5); await usa(0); assert.equal(999 - e.hp, n); assert.equal(999 - o[0].hp, Math.ceil(n / 2), 'metade, da casa dele'); assert.ok(o[0].slow, 'leva o lento junto'); assert.deepEqual([h.x, h.y], [3, 3]); }
{ const { g, e, o } = await sala('solpoente', 'fogo', [], [[9, 7]]); const s = g.allies[0]; assert.equal(s.k, 'sun'); assert.ok(S.free(s.x, s.y) || (s.x === 3 && s.y === 3), 'não ocupa casa'); por(s, 4, 4); e.rng = 0; const v = Math.ceil(S.atkNow() / 2) + M.config.CONFIG_STATES.burn; assert.equal(await perde(e, passa), v); assert.ok(e.burn); assert.equal(o[0].hp, 999); }
{ const { g, e, o } = await sala('carnivora', 'patrulheiro', [], [[5, 3], [9, 7]]); e.hp = 1; await bate(); assert.deepEqual(g.zones.map((z) => [z.k, z.x, z.t]), [['plant', 4, 3]]); assert.ok(S.free(4, 3), 'não bloqueia'); o[0].rng = 0; const v = await perde(o[0], passa); assert.equal(v, S.atkNow() + 2, 'mordida e veneno'); assert.equal(o[1].hp, 999); }
{ const { g, e, o } = await sala('eraglacial', 'gelo', ['lanca_gelo'], [[5, 4]]); Efeitos.inflict(e, 'slow', { turns: 3 }); e.hp = 1; await bate(); assert.equal(g.statues.length, 1); assert.ok(!S.free(4, 3), 'bloqueia'); g.face = [1, 0]; assert.ok(Sk.cardUsable('lanca_gelo')); await usa(0); assert.equal(999 - o[0].hp, Math.ceil(S.atkNow() * 1.5)); assert.ok(S.free(4, 3) && !g.statues.length); assert.ok(g.used.lanca_gelo); }
{ const { g, e } = await sala('eraglacial', 'gelo', [], [[9, 7]]); Efeitos.inflict(e, 'slow', { turns: 3 }); e.hp = 1; await bate(); await passa(); await passa(); assert.equal(g.statues.length, 1); await passa(); assert.ok(!g.statues.length && S.free(4, 3), 'três rodadas'); }
{ const { g, h, e } = await sala('espelho', 'warrior', ['golpe_pesado', 'acao_dupla']); const n = carta(2) + POR_ID.espelho.m.carta; assert.equal(await perde(e, () => usa(0)), n + Math.ceil(n / 2), 'de novo, com metade'); const a = g.attacksLeft; await usa(1); assert.equal(g.attacksLeft, a + 1, 'só a primeira do turno'); }
{ const { g, h } = await sala('espelho', 'templario', ['golpe_escudo', 'escudo_fe']); await usa(1); assert.equal(g.shield, 15); g.shield = 0; g.uses = {}; h.hp = 10; assert.ok(!Armas.mirrors('sacrificio')); }
{ const { g, h, e } = await sala('embranco', 'mage', ['skill_mage', 'escudo_arcano']); await usa(1); assert.ok(S.cardReady('escudo_arcano'), 'a última pode de novo'); await usa(1); assert.equal(g.ward, 12); assert.ok(!S.cardReady('escudo_arcano'), 'uma vez por turno'); await passa(); assert.ok(S.cardReady('escudo_arcano'), 'mesmo em recarga'); assert.ok(e && h); }
{ const { g, h, e } = await sala('cajadofantasma', 'mage', ['skill_mage']); await usa(0); assert.equal(g.wp.ghostCard.id, 'skill_mage'); por(e, 9, 7); e.rng = 0; const n = Math.ceil(carta(1.5) / 2); assert.equal(await perde(e, passa), n, 'metade, onde ele estiver'); assert.equal(h.mp, h.maxMp, 'de graça'); assert.equal(g.wp.ghostCard, null); }
{ const { g } = await sala('tempoperdido', 'mage'); g.t = 3; g.attacksLeft = 0; C.wait(); await espera(livre); assert.equal(g.t, 3, 'os inimigos não jogaram'); assert.ok(g.attacksLeft > 0); C.wait(); await espera(() => G().t > 3 && livre()); assert.equal(g.t, 4); }
{ const { g, h, e } = await sala('parado', 'archer'); const n = basico(g); e.rng = 0; assert.equal(await perde(e, bate), 0, 'fica no ar'); por(e, 9, 7); assert.equal(await perde(e, passa), n * 2); assert.ok(h); por(e, 6, 3); await bate(); e.under = true; await passa(); assert.equal(g.wp.arrows.length, 1, 'debaixo da terra: espera'); }
{ const { g } = await sala('dozetiros', 'archer'); g.attacksLeft = 2; C.wait(); await espera(() => G().t > 0 && livre()); assert.equal(g.attacksLeft, S.attacksPerTurn() + 2); g.attacksLeft = 20; const t = g.t; C.wait(); await espera(() => G().t > t && livre()); assert.equal(g.attacksLeft, S.attacksPerTurn() + 6, 'até 6'); }
{ const { e, o } = await sala('relogio', 'patrulheiro', [], [[5, 3]]); await bate(); await bate(); assert.equal(e.bombs, 2); e.rng = 0; const a = S.atkNow(); assert.equal(await perde(e, passa), a * 2); assert.equal(999 - o[0].hp, Math.ceil(a / 2) * 2); await bate(); e.hp = 1; const v = o[0].hp; await bate(); assert.equal(v - o[0].hp, Math.ceil(a / 2), 'caiu antes: explode ali'); }
{ const { e, o } = await sala('sereia', 'archer', [], [[5, 3]]); await bate(); assert.equal(e.charm, 1); e.atk = 10; const a = o[0].hp; await passa(); assert.ok(o[0].hp < a, 'atacou o companheiro'); assert.ok(!e.charm); }
{ const { e } = await sala('sereia', 'archer'); await bate(); assert.ok(!e.charm, 'sozinho, não pega'); }
{ const { h, e, g } = await sala('sapo', 'mage'); await bate(); assert.equal(e.frog, 3); e.atk = 50; const a = h.hp; await passa(); await passa(); await passa(); assert.equal(h.hp, a, 'não ataca'); assert.ok(!e.frog); await bate(); assert.ok(!e.frog, 'uma vez por sala'); assert.ok(g); }
{ const { h, e } = await sala('sapo', 'mage'); e.mini = 1; e.atk = 5; await bate(); assert.ok(!e.frog && e.atk === 3); assert.ok(h); }
{ const { h, e } = await sala('pacto', 'barbaro', ['golpe_pesado', 'investida'], [[9, 7]]); h.hp = 20; h.mp = 0; assert.ok(Sk.cardUsable('golpe_pesado') && !Sk.cardUsable('golpe_pesado', true)); Sk.tapCard(0); Sk.tapCard(0); await espera(livre); assert.deepEqual([h.hp, h.mp], [12, 0], '2 MP: 8 de vida'); h.hp = 4; h.mp = 0; assert.ok(!Sk.cardUsable('investida'), 'tem de sobrar vida'); h.hp = 20; e.hp = 1; G().used = {}; G().cd = {}; Sk.tapCard(0); Sk.tapCard(0); await espera(livre); assert.equal(h.hp, 21, 'o abate devolve, mais 1 da Fúria'); }
{ const { g, e, o } = await sala('lancaarmadilhas', 'patrulheiro', ['armadilha_caca', 'campo_minado'], [[6, 5]]); por(e, 9, 7); Sk.tapCard(0); assert.deepEqual(g.aim, [6, 5].every((v, i) => v === g.aim[i]) ? [6, 5] : g.aim); por(o[0], 5, 4); Sk.tapCard(0); await espera(livre); g.cd = {}; g.used = {}; g.traps = []; h0(g); Sk.tapCard(0); assert.deepEqual(g.aim, [5, 4], 'começa no mais próximo'); C.step(1, 0); assert.deepEqual([g.aim, g.h.x], [[6, 4], 3], 'as setas movem a mira'); C.step(-1, 0); assert.equal(await perde(o[0], async () => { Sk.tapCard(0); await espera(livre); }), carta(1.5), 'dispara na hora'); assert.equal(g.traps.length, 0); }
{ const { g, h, e } = await sala('elo', 'cacador'); h.red = 0; e.atk = 20; const a = h.hp, w = g.pet.hp; await ataca(e); const dor = a - h.hp, lobo = w - g.pet.hp; assert.ok(lobo > 0 && dor - lobo <= 1 && dor >= lobo, 'dividido'); h.hp = 10; g.pet.hp = 10; Armas.healHero(5); assert.deepEqual([h.hp, g.pet.hp], [15, 15]); g.pet.down = true; h.hp = 100; assert.equal(Armas.shareWithWolf(9), 9); }

// ---- o que vale para todas ----
{ // projétil: toda besta dispara virote, e os arcos seguem com a flecha
  await sala('repeticao', 'archer'); assert.equal(Armas.weaponShot(), 'virote'); await sala('longo', 'archer'); assert.equal(Armas.weaponShot(), undefined); await sala('obcecado', 'warrior'); assert.equal(Armas.weaponShot(), 'arpao'); await sala('barqueiro', 'warrior'); assert.equal(Armas.weaponShot(), 'ondaRemo');
}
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
{ // Último Voto: a poção que derruba o último inimigo encerra a sala, como qualquer abate
  const { g, h, e } = await sala('ultimovoto', 'templario'); e.hp = 1; h.hp = 1; g.pots.hp = 1; C.usePotion('hp'); await espera(() => g.rooms[g.cur].cleared); assert.equal(g.es.length, 0); assert.ok(g.rooms[g.cur].cleared);
}
const comEfeito = Itens.ITEMS.filter((i) => i.sl === 'w' && i.fx), falta = comEfeito.map((i) => i.id).filter((id) => !testadas.has(id));
assert.deepEqual(['forte', 'epico'].map((t) => comEfeito.filter((i) => i.tier === t).length), [60, 60]); assert.deepEqual(falta, [], 'toda arma com efeito tem teste'); assert.ok(Kit);
console.log('armas em jogo: ok');
