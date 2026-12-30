// Habilidades dos monstros da ilha (29/12/2026), do folclore. crew.js repassa para cá cada momento do turno; os números ficam em CONFIG_ISLE.
//   onca      Emboscada: longe do herói vira fumaça e não pode ser alvo; o primeiro golpe saindo dela dói mais. Ferida, fica visível por um turno
//   mula      Investida: marca a linha até a parede ou a árvore e corre no turno seguinte. Se bater numa árvore, derruba-a e fica atordoada
//   colmeia   cada golpe que a fere sem matar solta uma Vespa
//   boitata   cabeça e cauda, como no jogo da cobrinha: só a cabeça sofre dano, a cauda bloqueia a passagem e deixa brasas. Sem saída, morde a cauda, perde a ponta e fica atordoado
//   saci      Travessura: o tiro que fere esconde uma carta, e ele foge num redemoinho. Cair devolve a carta
//   curupira  acorda a árvore mais perto do herói, avisando um turno antes; sem nenhuma por perto, planta uma
//   maeOuro   cura o aliado mais ferido; ao cair, deixa dobrões
// Em G: embers = casas em brasa [{ x, y, t }], que só ferem o herói; hatch = Colmeias que ainda vão soltar uma Vespa; planted = árvores plantadas na sala.
// Boitatá: e.tail = casas da cauda, da mais perto da cabeça à ponta. Elas ficam em G.obs, como um obstáculo.
import { dodgeAway } from './ai.js';
import { foeSkillHit, slideUnit } from './combat.js';
import { CONFIG_ISLE } from './config.js';
import { CARDS } from './data/cards.js';
import { H, W, hazardHit, mk, spikeAt } from './map.js';
import { aimAt, allDown, asHero, eachHero, gapTo, heroOn } from './party.js';
import { petArea, petTargetFor, spotNear } from './pet.js';
import { fl, fx } from './render.js';
import { R } from './screens/hud.js';
import { snd } from './sound.js';
import { G, L, free } from './state.js';
import { openCells } from './status.js';
import { man, now, rnd, sleep } from './util.js';

const C = CONFIG_ISLE, D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], key = (x, y) => x + ',' + y, inside = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
const awake = (e) => G.es.includes(e) && !(e.stun > 0) && !e.frog;
const near8 = (x, y) => { const l = []; for (let j = y - 1; j <= y + 1; j++) for (let i = x - 1; i <= x + 1; i++) if (inside(i, j) && (i !== x || j !== y)) l.push([i, j]); return l; };
const daze = (e, word, text) => { if (e.noStun > 0) return; e.stun = 1; e.stunK = 'stun'; e.warn = null; e.area = null; fl(e, word, '#ffe45a', 200); snd('est-atordoa', { delay: 0.2 }); L(text); };

// ---- Chão em brasa: só o herói se queima ----
const emberAt = (x, y) => G.embers.some((z) => z.x === x && z.y === y);
function ember(x, y) { G.embers = G.embers.filter((z) => z.x !== x || z.y !== y); G.embers.push({ x, y, t: C.ember }); }
// O herói pisou numa brasa ou terminou o turno em cima dela: queima como na Labareda da Fênix, sem acumular.
export function emberStep() {
  const h = G.h; if (!G.es.length || !emberAt(h.x, h.y) || (G.burn || 0) >= C.emberBurn) return; const fresh = !(G.burn > 0); G.burn = C.emberBurn; if (!fresh) return;
  snd('est-queima'); fl(h, 'QUEIMANDO', '#ff9a4a', 260); L(`Chão em brasa: você está queimando por ${C.emberBurn} rodadas.`);
}

// ---- Onça ----
export const hidden = (e) => e.kind === 'onca' && !(e.seen > 0) && !(e.mark > 0) && awake(e) && gapTo(e) >= C.hide;
// O que muda no golpe que ela dá agora: saindo da fumaça, dói mais e ela se revela.
export function isleBlow(e) { if (!e.ambush) return {}; e.ambush = false; e.seen = 1; fl(e, 'EMBOSCADA!', '#ffd27a', 120); return { mult: C.ambush }; }

// ---- Quando um golpe do herói (ou de quem luta por ele) fere ----
export function isleHurt(e, v) {
  if (!(v > 0)) return;
  if (e.kind === 'onca') { if (hidden(e)) fl(e, 'REVELADA', '#ffd27a', 260); e.seen = 2; }
  if (e.kind === 'colmeia' && e.hp > 0 && (e.brood || 0) < C.brood) { e.brood = (e.brood || 0) + 1; G.hatch.push(e); }
}
// Entre uma ação e outra: as Vespas saem, e a cauda de um Boitatá empurrado se refaz atrás dele.
export function isleSettle() {
  for (const e of G.hatch.splice(0)) {
    const c = G.es.includes(e) && spotNear(e.x, e.y); if (!c) continue; const v = mk('vespa', c[0], c[1]); v.vx = e.x; v.vy = e.y; G.es.push(v); fx({ k: 'poof', x: c[0], y: c[1], d: 320 }); fl(v, 'VESPA!', '#f2d230', 160); snd('mag-salto', { rate: 1.45, delay: 0.2, vol: 0.7 }); L(`Uma Vespa sai da ${e.n}.`);
  }
  for (const e of G.es) if (e.kind === 'boitata' && (!e.tail || (e.tail[0] && man(e, { x: e.tail[0][0], y: e.tail[0][1] }) !== 1))) layTail(e);
}

// ---- Avisos para o próximo turno ----
export function isleWarn(e) {
  if (e.seen > 0) e.seen--;
  if (e.kind === 'mula') {
    e.runCd = (e.runCd == null ? C.run.every - 1 : e.runCd) + 1; if (e.runCd < C.run.every || e.area || G.stealth > 0 || !awake(e)) return true;
    const h = G.h; if (e.x !== h.x && e.y !== h.y) return true; const dx = Math.sign(h.x - e.x), dy = Math.sign(h.y - e.y), cells = [];
    for (let x = e.x + dx, y = e.y + dy; inside(x, y); x += dx, y += dy) { cells.push(key(x, y)); if (G.obs.has(key(x, y))) break; }
    if (!cells.includes(key(h.x, h.y))) return true; // tem árvore no meio: ela espera
    e.runCd = 0; e.area = { k: 'run', cells, dir: [dx, dy] }; snd('perigo-area', { delay: 0.45 }); L(`${e.n} bate os cascos: saia da linha marcada!`); return true;
  }
  if (e.kind === 'curupira') {
    e.treeCd = (e.treeCd == null ? C.tree.every - 1 : e.treeCd) + 1; if (e.treeCd < C.tree.every || e.area || G.stealth > 0 || !awake(e)) return true;
    const t = treeNear() || plant(); if (!t) return true;
    e.treeCd = 0; e.area = { k: 'tree', tree: key(...t), cells: near8(...t).map((c) => key(...c)) }; snd('perigo-area', { delay: 0.45 }); L(`${e.n} assobia para uma árvore: saia de perto dela!`); return true;
  }
  return ['onca', 'colmeia', 'vespa', 'boitata', 'saci', 'maeOuro'].includes(e.kind);
}
// Árvores do cenário: o resto de G.obs é cauda, barril aceso ou estátua.
const isTree = (k) => G.obs.has(k) && (G.rooms[G.cur].obs || []).includes(k) && !G.kegs.some((b) => key(b.x, b.y) === k) && !G.statues.some((s) => key(s.x, s.y) === k);
const reachesHero = (x, y) => Math.max(Math.abs(x - G.h.x), Math.abs(y - G.h.y)) <= 1;
const treeNear = () => (G.rooms[G.cur].obs || []).filter(isTree).map((k) => k.split(',').map(Number)).filter((c) => reachesHero(...c)).sort((a, b) => Math.abs(a[0] - G.h.x) + Math.abs(a[1] - G.h.y) - Math.abs(b[0] - G.h.x) - Math.abs(b[1] - G.h.y))[0];
// Planta uma árvore ao lado do herói, sem fechar o caminho das portas nem deixar ninguém preso.
function plant() {
  if (G.planted >= C.tree.plant) return null; const h = G.h, mx = Math.floor(W / 2), my = Math.floor(H / 2), list = near8(h.x, h.y).filter(([x, y]) => free(x, y) && x !== mx && y !== my && !spikeAt(x, y));
  while (list.length) {
    const [x, y] = list.splice(rnd(list.length), 1)[0], open = openCells([h.x, h.y], (i, j) => G.obs.has(key(i, j)) || key(i, j) === key(x, y), W, H);
    if (!open.has(key(mx, my)) || G.es.some((e) => !e.under && !open.has(key(e.x, e.y)))) continue;
    G.planted++; G.obs.add(key(x, y)); G.rooms[G.cur].obs.push(key(x, y)); fx({ k: 'dust', x, y, d: 420 }); L('Uma árvore brota ao seu lado.'); return [x, y];
  }
  return null;
}
const uproot = (k) => { G.obs.delete(k); const r = G.rooms[G.cur]; r.obs = r.obs.filter((o) => o !== k); };

// ---- Golpes já marcados ----
export async function run(e, cells) {
  const base = e.atk * C.run.mult, [dx, dy] = [Math.sign(+cells[0].split(',')[0] - e.x), Math.sign(+cells[0].split(',')[1] - e.y)]; L(`${e.n} dispara!`); snd('fenix-labareda', { rate: 1.15 });
  for (const c of cells) {
    const [x, y] = c.split(',').map(Number);
    if (heroOn(x, y)) { const h = G.h; fx({ k: 'screen', d: 320 }); foeSkillHit(e, base, 'Investida'); if (h.hp > 0 && slideUnit(h, dx, dy, 1)) { e.x = x; e.y = y; fl(h, 'ATROPELADO', '#ffb86a', 200); hazardHit(h); } break; }
    if (isTree(c)) { uproot(c); fx({ k: 'quake', cells: [c], d: 700 }); fx({ k: 'dust', x, y, d: 520 }); snd('luna-tremor', { vol: 0.8 }); daze(e, 'ATORDOADA', `${e.n} bate de frente numa árvore: derruba o tronco e fica atordoada.`); break; }
    if (!free(x, y)) { petArea(e, [c], base, 'Investida'); break; }
    fx({ k: 'dust', x: e.x, y: e.y, d: 320 }); e.x = x; e.y = y; R(); await sleep(45); if (hazardHit(e) && !G.es.includes(e)) return;
  }
}
export async function wake(e, cells, area) {
  if (!G.obs.has(area.tree)) return; const [x, y] = area.tree.split(',').map(Number), base = e.atk * C.tree.mult;
  L('A árvore acorda e bate em tudo em volta!'); snd('luna-tremor', { rate: 0.9 }); fx({ k: 'quake', cells, d: 700 }); fx({ k: 'boom', x, y, d: 420 }); await sleep(260); eachHero(() => { petArea(e, cells, base, 'Mata acordada'); if (cells.includes(key(G.h.x, G.h.y))) { fx({ k: 'screen', d: 320 }); foeSkillHit(e, base, 'Mata acordada'); } });
}

// ---- Depois de um golpe no herói, e no lugar do ataque ----
export function isleHit(e) {
  if (e.kind !== 'saci' || (e.took && asHero(e.from, () => G.cd[e.took] > 0))) return;
  const list = G.hand.skills.filter((id, i) => i > 0 && id && !G.used[id] && !(G.cd[id] > 0)); if (!list.length) return;
  const id = e.took = list[rnd(list.length)]; G.cd[id] = C.steal + 1; e.from = G.who; fl(G.h, 'CARTA SUMIU', '#ffb86a', 260); snd('carta-solta', { delay: 0.2 }); L(`${e.n} esconde ${CARDS[id].n} por ${C.steal} turnos. Derrube-o para pegar de volta.`);
  const h = G.h, far = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (free(x, y) && !spikeAt(x, y) && man({ x, y }, h) >= 3) far.push([x, y]);
  if (!far.length || e.root > 0) return; const [x, y] = far.sort((a, b) => man({ x: a[0], y: a[1] }, e) - man({ x: b[0], y: b[1] }, e))[rnd(Math.min(4, far.length))];
  fx({ k: 'poof', x: e.x, y: e.y, d: 380 }); e.x = e.vx = x; e.y = e.vy = y; e.mvLeft = 0; fx({ k: 'poof', x, y, d: 380 });
}
export function isleAct(e) {
  if (e.kind !== 'maeOuro') return false;
  const o = G.es.filter((a) => a !== e && !a.under && !a.boss && !a.mini && a.hp < a.max && man(a, e) <= C.heal.range).sort((a, b) => a.hp / a.max - b.hp / b.max)[0]; if (!o) return false;
  const v = Math.min(o.max - o.hp, Math.max(1, Math.round((o.max * C.heal.pct) / 100))); o.hp += v; fx({ k: 'cardpop', x: o.x, y: o.y, d: 520 }); fl(o, '+' + v, '#5aff7a'); fl(e, '✦', '#f2d230'); snd('cura', { rate: 1.2 }); L(`${e.n} ilumina ${o.n}: +${v} de vida.`); return true;
}

// ---- Boitatá ----
const cut = (e) => { for (const [x, y] of e.tail || []) G.obs.delete(key(x, y)); e.tail = []; };
// Deita a cauda em casas livres a partir da cabeça, a mais comprida que couber.
function layTail(e) {
  cut(e); let best = [];
  const grow = (x, y, path) => { if (path.length > best.length) best = [...path]; if (best.length >= C.tail) return; for (const [dx, dy] of D4.map((d) => [rnd(9), d]).sort((a, b) => a[0] - b[0]).map((p) => p[1])) { const i = x + dx, j = y + dy; if (free(i, j) && !path.some(([a, b]) => a === i && b === j) && best.length < C.tail) grow(i, j, [...path, [i, j]]); } };
  grow(e.x, e.y, []); e.tail = best; for (const [x, y] of best) G.obs.add(key(x, y));
}
function slither(e, [x, y]) {
  const old = [e.x, e.y]; e.x = x; e.y = y; e.tail.unshift(old); G.obs.add(key(...old));
  if (e.tail.length > C.tail) { const last = e.tail.pop(); G.obs.delete(key(...last)); ember(...last); }
}
const exits = (x, y) => D4.map(([dx, dy]) => [x + dx, y + dy]).filter((c) => free(...c));
function toward(e, t) { // distância pelo caminho até o alvo, com a cauda valendo como parede
  const m = { [key(t.x, t.y)]: 0 }, q = [[t.x, t.y]]; while (q.length) { const [x, y] = q.shift(); for (const [dx, dy] of D4) { const i = x + dx, j = y + dy, k = key(i, j); if (k in m || !(free(i, j) || (i === e.x && j === e.y))) continue; m[k] = m[key(x, y)] + 1; q.push([i, j]); } }
  return m;
}
// O turno inteiro dele: vai até o alvo, morde uma vez e gasta o que sobrou serpenteando, para cercar o herói de brasas. `strike` é o ataque de ai.js.
export async function snakeTurn(e, strike) {
  if (!e.tail) layTail(e); let left = e.mvLeft, bit = false;
  if (!exits(e.x, e.y).length && !(e.noStun > 0)) { // a mordida arranca a ponta, que volta a crescer quando ele anda: abre passagem até a cabeça, que podia ficar trancada dentro da própria cauda
    const last = e.tail.pop(); if (last) { G.obs.delete(key(...last)); ember(...last); fx({ k: 'poof', x: last[0], y: last[1], d: 380 }); }
    return daze(e, 'MORDEU A CAUDA', `${e.n} fica sem saída, morde a própria cauda e perde os sentidos.`);
  }
  for (;;) {
    if (!G.es.includes(e) || allDown()) return; aimAt(e); const t = petTargetFor(e);
    if (!bit && man(e, t) === 1) { bit = true; await strike(e); continue; }
    if (left <= 0 || e.root > 0) return; let list = exits(e.x, e.y).filter((c) => !spikeAt(...c)); if (!list.length) list = exits(e.x, e.y); if (!list.length) return; // só restam espinhos: passa por cima deles
    const m = bit ? null : toward(e, t), worth = bit ? ([x, y]) => Math.min(2, exits(x, y).length) * 2 + (man({ x, y }, t) <= 3 ? 1 : -1) + rnd(3) : ([x, y]) => -(m[key(x, y)] ?? 50 + man({ x, y }, t)) + rnd(10) / 20;
    const c = list.map((o) => [worth(o), o]).sort((a, b) => b[0] - a[0])[0][1]; if (!dodgeAway(e, c)) return;
    slither(e, c); left--; R(); await sleep(75); hazardHit(e); if (e.stun > 0) return;
  }
}
// De quem é a casa de cauda (x, y): { e, i }, para o desenho.
export function tailAt(x, y) { for (const e of G.es) if (e.tail) { const i = e.tail.findIndex((c) => c[0] === x && c[1] === y); if (i >= 0) return { e, i }; } return null; }

// ---- Alguém caiu; sala nova ou limpa; fim da fase inimiga ----
export function isleDied(e) {
  if (e.kind === 'boitata') { for (const [x, y] of e.tail || []) fx({ k: 'poof', x, y, d: 380 }); cut(e); }
  if (e.kind === 'saci' && e.took) asHero(e.from, () => { if (!(G.cd[e.took] > 0)) return; delete G.cd[e.took]; fl(G.h, 'CARTA DE VOLTA', '#9fe8a0', 260); L(`Você recupera ${CARDS[e.took].n}.`); });
  if (e.kind === 'maeOuro') { const r = G.rooms[G.cur]; (r.drops ||= []).push({ gold: C.heal.gold, x: e.x, y: e.y, t0: now() }); G.drops = r.drops; snd('premio-aparece', { delay: 0.2 }); L(`${e.n} se apaga e deixa ${C.heal.gold} dobrões no chão.`); }
}
export function isleReset() { G.embers = []; G.hatch = []; G.planted = 0; }
export const isleEnter = () => { for (const e of G.es) if (e.kind === 'boitata') layTail(e); };
export function isleTick() { for (const z of G.embers) z.t--; G.embers = G.embers.filter((z) => z.t > 0); }
// Começo da fase inimiga: quem está na fumaça vai atacar de emboscada, e o herói que ficou na brasa se queima.
export function isleStart(act) { eachHero(emberStep); for (const e of act) if (e.kind === 'onca') e.ambush = hidden(e); }
export const ISLE_TRICK = {
  onca: 'some na fumaça quando está longe: você só vê os olhos. O bote dela dói mais. Fira-a para ela aparecer.', mula: 'marca uma linha e dispara. Fique na frente de uma árvore, saia, e ela bate de cara.',
  colmeia: 'solta uma Vespa a cada golpe que a fere. Bata pouco e forte.', boitata: 'só a cabeça se machuca, e a cauda deixa brasas. Feche as saídas da cabeça, e ele morde a própria cauda.',
  saci: 'atira fagulhas e esconde uma carta sua. Derrube-o para pegar de volta.', curupira: 'acorda as árvores. Saia de perto da que estiver marcada.', maeOuro: 'cura os aliados. Quem a derruba acha ouro.',
};
