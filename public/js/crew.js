// Habilidades dos monstros do navio (29/12/2026), por `kind`. ai.js chama daqui em cada momento do turno; a presença deles na sala fica em crew-plan.js.
//   barril      Agarrão: o golpe que fere prende o herói no turno seguinte. Ao cair, fica aceso no chão e explode depois de um turno inteiro do herói, ferindo todos
//   naufragado  Puxão em linha reta, avisado um turno antes; de longe, atira um peixe que tira movimento
//   rato        dois encostados viram um Enxame na fase inimiga seguinte; Enxame com mais um Rato, a Praga. Quem se funde gasta o turno
//   praga       Maldição: o golpe que fere faz o herói perder vida por rodada enquanto ela viver
//   sereia      Canto: marca casas em cruz um turno antes; quem ficar começa o turno seguinte andando até ela
//   papagaio    Grito: um aliado por perto ataca de novo; ele mesmo não ataca
// Agarrão, Puxão, peixe e Canto tiram movimento e dividem um fôlego: só um por fase inimiga e, depois dele, a fase seguinte é livre dos quatro.
// Em G: hex = { k: 'held' | 'fish' | 'pull' | 'lure', by } o que pega o herói no começo do turno dele; hexed = o que está valendo neste turno; braced = fôlego em vigor;
//       held = quem o segura; curse = a Praga que o amaldiçoou; kegs = barris acesos [{ x, y, t, foe }], com `t` = fases inimigas até explodir.
import { lineDir } from './ai.js';
import { dealFoe, enemyBasic, foeSkillHit, slideUnit } from './combat.js';
import { CONFIG_COMBAT, CONFIG_CREW } from './config.js';
import { FOES } from './data/foes.js';
import { rollDefense, skillDamage } from './dice.js';
import { ISLE_TRICK, isleAct, isleDied, isleHit, isleReset, isleSettle, isleTick, isleWarn } from './isle.js';
import { H, W, hazardHit, mk, spikeAt } from './map.js';
import { allDown, allHeroes, anyHero, eachHero } from './party.js';
import { petArea, petTargetFor } from './pet.js';
import { fl, fx } from './render.js';
import { change, readStore } from './save.js';
import { toast } from './screens/deck.js';
import { R } from './screens/hud.js';
import { fly } from './shots.js';
import { foeSnd, footstep, snd } from './sound.js';
import { G, L, free, heroMov } from './state.js';
import { pathCells } from './status.js';
import { covers, man, rnd, sleep } from './util.js';
import { foeReach, foggy } from './weapons.js';

const C = CONFIG_CREW, D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const awake = (e) => G.es.includes(e) && !e.skip && !(e.stun > 0) && !e.frog;

// ---- O fôlego: o que tira o movimento do herói ----
// Tenta pôr o efeito. Devolve false, com o aviso, quando ele acabou de passar por um.
function hex(k, by) {
  if (G.hex || G.braced) { fl(G.h, 'RESISTIU', '#9fe8a0', 260); L(`Você acabou de se soltar: ${by.n} não consegue de novo agora.`); return false; }
  G.hex = { k, by }; return true;
}
// Começo do turno do herói: o que o pegou na fase inimiga passa a valer.
export async function hexTurn() {
  const x = G.hex, h = G.h; G.hex = null; G.held = null; G.hexed = x ? x.k : null; G.braced = !!x; if (!x || !G.es.includes(x.by)) return;
  if (x.k === 'held' && man(x.by, h) === 1) { G.held = x.by; G.blocked = true; G.mvLeft = 0; fl(h, 'PRESO', '#c48bff', 200); L(`${x.by.n} segura você: sem movimento neste turno. Ataque, use cartas ou derrube quem segura.`); }
  if (x.k === 'fish') { G.mvLeft = Math.max(1, G.mvLeft - C.fish.mov); L(`Escorregando no peixe: ${C.fish.mov} a menos de movimento neste turno.`); }
  if (x.k === 'lure') await lured(x.by);
}
// Atraído pelo Canto: gasta todo o movimento andando até a Sereia, sem pisar em espinhos. Ninguém o bloqueia no caminho.
async function lured(e) {
  const g = G, h = G.h, path = pathCells([h.x, h.y], [e.x, e.y], (x, y) => !free(x, y) || spikeAt(x, y), W, H).slice(0, -1), n = Math.min(G.mvLeft, path.length);
  G.turn = 'r'; G.mvLeft = 0; fl(h, 'ATRAÍDO', '#ff9ad0', 200); snd('est-cego'); L(`O canto arrasta você até ${e.n}: todo o movimento deste turno se vai.`); R(); await sleep(260);
  for (const [x, y] of path.slice(0, n)) { if (G !== g || !free(x, y)) break; G.face = [Math.sign(x - h.x), Math.sign(y - h.y)]; h.x = x; h.y = y; footstep('madeira', true); R(); await sleep(170); }
  if (G === g && !G.over) G.turn = 'p';
}
// Quem segurava caiu, saiu de perto ou perdeu os sentidos, ou o herói se teleportou: ele se solta e recebe o movimento de volta.
export function gripCheck() {
  const e = G.held; if (!e || (awakeHold(e) && man(e, G.h) === 1)) return;
  G.held = null; if (!G.blocked) return; G.blocked = false; G.mvLeft = heroMov(); G.hexed = null; fl(G.h, 'SOLTO', '#9fe8a0', 200); L('Você se solta e recupera o movimento.');
}
// Entre uma ação e outra do herói, e no fim da fase inimiga: solta quem não está mais preso e resolve o que a ilha deixou pendente.
export function settleCrew() { eachHero(gripCheck); isleSettle(); }
const awakeHold = (e) => G.es.includes(e) && !(e.stun > 0) && !e.frog;

// ---- Depois de um golpe no herói ----
export function crewHit(e) {
  if (!(e.dealt > 0) || G.h.hp <= 0 || !G.es.includes(e)) return; isleHit(e);
  if (e.kind === 'barril' && (e.grabbed == null || G.t - e.grabbed >= C.grab) && hex('held', e)) { e.grabbed = G.t; e.mvLeft = 0; fl(e, 'AGARROU', '#c48bff'); snd('est-preso', { delay: 0.2 }); L(`Os tentáculos de ${e.n} enrolam você.`); }
  if (e.kind === 'praga' && G.curse !== e) { G.curse = e; fl(G.h, 'MALDIÇÃO', '#c48bff', 260); snd('est-veneno', { delay: 0.2 }); L(`${e.n} amaldiçoa você: −${C.curse} de vida por rodada, até ela cair.`); }
}
export const cursed = () => (G.curse && G.es.includes(G.curse) ? G.curse : null);

// ---- No lugar do ataque: Puxão e peixe. O Papagaio não ataca. Devolve true se o inimigo já gastou a vez ----
export async function crewAct(e) {
  if (e.kind === 'papagaio') return true;
  if (isleAct(e)) return true;
  if (e.kind !== 'naufragado' || G.stealth > 0 || petTargetFor(e) !== G.h) return false;
  const h = G.h, d = man(e, h), dir = (e.pullCd || 0) >= C.pull.every && d > 1 ? lineDir(e, C.pull.range) : null;
  if (dir && !G.hex && !G.braced) {
    e.pullCd = 0; e.warn = null; L(`${e.n} lança a âncora e puxa você!`); snd('arpao-solta', { rate: 0.8 }); fx({ k: 'chain', x0: e.x, y0: e.y, x1: h.x, y1: h.y, d: 460 }); await sleep(240);
    if (slideUnit(h, -dir[0], -dir[1], C.pull.by)) { hex('pull', e); fl(h, 'PUXADO', '#b9d8ff', 200); hazardHit(h); } return true;
  }
  if (d <= 1 || d > C.fish.range || e.blind > 0 || foggy()) return false;
  L(`${e.n} atira um peixe!`); fx({ k: 'lunge', u: e, dx: Math.sign(h.x - e.x), dy: Math.sign(h.y - e.y), d: 220 });
  e.rng = C.fish.range; if (await fly(e, h)) await enemyBasic(e, { mult: C.fish.mult }); e.rng = 1; // só durante o arremesso ele luta de longe
  if (e.dealt > 0 && h.hp > 0 && hex('fish', e)) { fl(h, `−${C.fish.mov} MOV`, '#9fe8ff', 260); snd('est-lento', { delay: 0.2 }); }
  return true;
}
// Grito do Papagaio, depois dos ataques: o aliado mais forte por perto que alcança o herói ataca de novo. `strike` é o ataque de ai.js.
export async function shout(p, strike) {
  if (p.kind !== 'papagaio' || !awake(p) || G.stealth > 0) return;
  const o = G.es.filter((a) => a !== p && awake(a) && !a.under && !['papagaio', 'sereia'].includes(a.kind) && man(a, p) <= C.shout && anyHero(() => man(a, G.h) <= foeReach(a))).sort((a, b) => b.atk - a.atk)[0]; if (!o) return;
  fl(p, 'ATACAR!', '#ffd27a'); fx({ k: 'cardpop', x: p.x, y: p.y, d: 420 }); foeSnd(p, 'ataque'); L(`${p.n} grita: ${o.n} ataca de novo!`); R(); await sleep(300); if (G.es.includes(o)) await strike(o);
}

// ---- Canto da Sereia ----
export async function song(e, cells) {
  L(`${e.n} canta.`); snd('letra-maga', { rate: 0.8 }); fx({ k: 'song', cells, d: 700 }); await sleep(320);
  eachHero(() => { const h = G.h; if (cells.includes(h.x + ',' + h.y) && hex('lure', e)) { fl(h, 'ENFEITIÇADO', '#ff9ad0', 200); L('O canto entra na sua cabeça: no próximo turno você anda até ela.'); } });
}
// ---- Avisos para o próximo turno, no fim da fase inimiga. Devolve true se o inimigo é daqui ----
export function crewWarn(e) {
  if (isleWarn(e)) return true; const had = e.warn;
  if (e.kind === 'naufragado') e.warn = (e.pullCd || 0) + 1 >= C.pull.every ? 'pull' : null;
  else if (e.kind === 'rato' || e.kind === 'enxame') e.warn = awakeHold(e) && mates(e).some((o) => man(e, o) === 1) ? 'fuse' : null;
  else if (e.kind === 'sereia') {
    e.songCd = (e.songCd == null ? C.song - 1 : e.songCd) + 1; if (e.songCd < C.song || e.area || G.stealth > 0 || !awakeHold(e)) return true;
    const h = G.h, cells = [[0, 0], ...D4].map(([x, y]) => [h.x + x, h.y + y]).filter(([x, y]) => x >= 0 && y >= 0 && x < W && y < H && !G.obs.has(x + ',' + y)).map((c) => c.join());
    e.songCd = 0; e.area = { k: 'song', cells }; snd('perigo-area', { delay: 0.45 }); L(`${e.n} escolhe onde vai cantar: saia das casas marcadas!`);
  } else return false;
  if (e.warn && !had) snd('perigo-golpe', { delay: 0.45 }); return true;
}

// ---- Ratos ----
const SIZE = { rato: 1, enxame: 2 }, FORM = { 2: 'enxame', 3: 'praga' };
const mates = (e) => G.es.filter((o) => o !== e && !o.under && SIZE[o.kind] && FORM[SIZE[o.kind] + SIZE[e.kind]]);
// De quem um Rato vai atrás: do companheiro mais próximo; sem nenhum, do herói, como todos.
export const mateOf = (e) => (SIZE[e.kind] ? mates(e).filter((o) => !(o.stun > 0) && !o.frog).sort((a, b) => man(e, a) - man(e, b))[0] || null : null);
// Quem estava avisado e continua encostado se funde. O que fica gasta o turno e soma a vida que restava, os dobrões e o XP.
export async function fuse(act) {
  for (const a of act) {
    if (a.warn !== 'fuse' || !awake(a)) continue;
    const b = mates(a).filter((o) => awake(o) && man(a, o) === 1).sort((x, y) => SIZE[y.kind] - SIZE[x.kind])[0]; if (!b) continue;
    const [keep, gone] = SIZE[b.kind] > SIZE[a.kind] ? [b, a] : [a, b], id = FORM[SIZE[a.kind] + SIZE[b.kind]], n = mk(id, keep.x, keep.y);
    G.es = G.es.filter((o) => o !== gone); fx({ k: 'poof', x: gone.x, y: gone.y, d: 380 }); fx({ k: 'poof', x: keep.x, y: keep.y, d: 520 });
    Object.assign(keep, { n: n.n, s: n.s, kind: id, atk: n.atk, die: n.die, mov: n.mov, role: n.role, grow: null, hp: keep.hp + gone.hp, max: keep.max + gone.max, bounty: (keep.bounty || 0) + (gone.bounty || 0), xp: (keep.xp || 1) + (gone.xp || 1), skip: true, warn: null });
    fl(keep, id === 'praga' ? 'PRAGA!' : 'ENXAME!', '#7ddc6a'); snd('mag-salto', { rate: 0.7 }); L(`Os ratos se juntam: ${keep.n}!`); meet([id]); R(); await sleep(320);
  }
}

// ---- Barril aceso ----
export const kegCells = (k) => { const out = []; for (let y = k.y - 1; y <= k.y + 1; y++) for (let x = k.x - 1; x <= k.x + 1; x++) if (x >= 0 && y >= 0 && x < W && y < H) out.push(x + ',' + y); return out; };
// Alguém caiu (combat.js, die). O Barril deixa o pavio aceso, a não ser que fosse o último da sala.
export function crewDied(e) {
  isleDied(e);
  eachHero(() => { if (G.curse === e) { G.curse = null; fl(G.h, 'LIVRE', '#9fe8a0', 300); L('A Maldição acaba com ela.'); } });
  if (e.kind !== 'barril' || !G.es.length || G.obs.has(e.x + ',' + e.y)) return;
  G.kegs.push({ x: e.x, y: e.y, t: C.fuse, foe: e }); G.obs.add(e.x + ',' + e.y); snd('camada-pavio', { delay: 0.25 }); L('O barril continua aceso: saia de perto! Ele fere todo mundo em volta.');
}
const douse = (k) => { G.kegs = G.kegs.filter((o) => o !== k); G.obs.delete(k.x + ',' + k.y); };
export async function kegsTick() {
  isleTick();
  for (const k of [...G.kegs]) {
    if (--k.t > 0) continue; const cells = kegCells(k), base = k.foe.atk * C.blast; douse(k);
    L('O barril explode!'); snd('abordagem-choca'); fx({ k: 'quake', cells, d: 700 }); fx({ k: 'boom', x: k.x, y: k.y, d: 480, big: 1 }); fx({ k: 'screen', d: 320 }); await sleep(240);
    for (const e of [...G.es]) if (G.es.includes(e) && !e.under && cells.some((c) => { const [x, y] = c.split(',').map(Number); return covers(e, x, y); })) { const v = skillDamage(base, rollDefense(e.die || 4, rnd), e.red || 0, CONFIG_COMBAT); L(`Explosão → ${e.n}: ${v} de dano.`); dealFoe(e, v, '#ff9a4a'); }
    eachHero(() => { petArea(k.foe, cells, base, 'Explosão'); if (cells.includes(G.h.x + ',' + G.h.y)) foeSkillHit(k.foe, base, 'Explosão'); }); R(); if (allDown()) return; await sleep(200);
  }
}
// Sala nova ou sala limpa: nada disto passa de uma para a outra.
export function crewReset() { for (const k of G.kegs || []) G.obs.delete(k.x + ',' + k.y); G.kegs = []; allHeroes(() => { G.hex = null; G.hexed = null; G.held = null; G.curse = null; G.braced = false; G.burn = 0; }); isleReset(); }

// ---- Aviso na primeira vez de cada um: o truque dele, em uma frase ----
const TRICK = {
  ...ISLE_TRICK,
  atirador: 'atira de longe. Saia do alcance dele ou chegue perto.', barril: 'agarra e não deixa andar. Ao cair, fica aceso e explode um turno depois.',
  naufragado: 'puxa você em linha reta a cada 3 turnos. De longe, atira peixe, que tira movimento.', rato: 'procura outro Rato. Encostados, os dois viram um Enxame no turno seguinte.',
  enxame: 'com mais um Rato, vira a Praga.', praga: `se acertar, você perde ${C.curse} de vida por rodada até ela cair.`,
  sereia: 'canta nas casas marcadas. Quem ficar nelas anda até ela no turno seguinte.', papagaio: 'não ataca, mas manda um aliado por perto atacar de novo. Derrube-o cedo.',
};
export function meet(ids) {
  if (G.mode === 'treino') return; const seen = readStore().vila.vistos || {}, news = [...new Set(ids)].filter((id) => TRICK[id] && !seen[id]); if (!news.length) return;
  change((s) => { s.vila = { ...s.vila, vistos: { ...seen, ...Object.fromEntries(news.map((id) => [id, 1])) } }; });
  toast(news.length > 1 ? 'Inimigos novos' : FOES[news[0]].n, news.map((id) => (news.length > 1 ? `<b>${FOES[id].n}</b> ${TRICK[id]}` : TRICK[id][0].toUpperCase() + TRICK[id].slice(1))).join('<br>'), 2600 + 1800 * news.length);
}
