// Aliados que as armas trazem (29/12/2026), além do lobo do Caçador (pet.js). Ficam em G.allies e só existem na sala: {k, n, s, x, y, hp, max, atk, die, rng, mov, t}
//   ghost = fantasma do Sabre Fantasma: o inimigo abatido, com metade da vida; luta por 3 turnos e pode ser atacado
//   pack  = lobo espectral do Arco da Alcateia: metade do ATQ do lobo, 3 turnos; ninguém o ataca
//   twin  = gêmeo do Orbe do Gêmeo de Gelo: parado, com 12 de vida; pode ser atacado, e as cartas em linha reta saem dele também
//   sun   = sol do Cajado do Sol Poente: flutua (não ocupa casa) e não é atacado
// `t` = turnos que faltam; sem ele, dura a sala inteira. `soft` = ninguém o ataca. `air` = não ocupa casa.
import { dealFoe } from './combat.js';
import { CONFIG_COMBAT as C, CONFIG_PET, CONFIG_STATES } from './config.js';
import { basicDamage, counterDamage, rollAttack, rollDefense, skillDamage } from './dice.js';
import { chase, petStats, spotNear } from './pet.js';
import { fd, fl, fx } from './render.js';
import { R } from './screens/hud.js';
import { fly, hitAt, shotOf } from './shots.js';
import { foeSnd, snd } from './sound.js';
import { G, L, free, petUp } from './state.js';
import { man, rnd, sleep, toward } from './util.js';

const LIMIT = { ghost: 1, pack: 2, twin: 1, sun: 1 }, TWIN_HP = 12;
const count = (k) => G.allies.filter((a) => a.k === k).length;
export const allyAt = (x, y) => G.allies.find((a) => !a.air && a.x === x && a.y === y) || null;
export const twin = () => G.allies.find((a) => a.k === 'twin') || null;
export const sun = () => G.allies.find((a) => a.k === 'sun') || null;
function join(a, x, y) {
  const c = a.air || free(x, y) ? [x, y] : spotNear(x, y); if (count(a.k) >= LIMIT[a.k] || !c) return null;
  Object.assign(a, { x: c[0], y: c[1], vx: c[0], vy: c[1] }); G.allies.push(a); fx({ k: 'poof', x: a.x, y: a.y, d: 420 }); return a;
}
// O inimigo que caiu volta como fantasma, com o ATQ, o dado e o alcance que tinha.
export function raiseGhost(e) {
  const hp = Math.max(1, Math.ceil(e.max / 2));
  if (join({ k: 'ghost', n: `Fantasma de ${e.n}`, s: e.s, hp, max: hp, atk: e.atk, die: e.die || 4, rng: e.rng0 || e.rng || 1, mov: Math.max(1, e.mov), t: 3 }, e.x, e.y)) L(`${e.n} se levanta como fantasma e luta ao seu lado.`);
}
export function raiseWolf(e) {
  if (join({ k: 'pack', n: 'Lobo espectral', s: 'lobo', hp: 1, max: 1, atk: Math.max(1, Math.ceil(petStats().atk / 2)), die: G.h.die, rng: 1, mov: CONFIG_PET.mov, t: 3, soft: 1 }, e.x, e.y)) L('Um lobo espectral atende ao chamado.');
}
export function addTwin() { if (join({ k: 'twin', n: 'Gêmeo de gelo', s: '', hp: TWIN_HP, max: TWIN_HP, atk: 0, die: G.h.die, rng: 1, mov: 0 }, G.h.x, G.h.y)) L('Seu gêmeo de gelo surge ao seu lado.'); }
export function addSun() { const [x, y] = spotNear(G.h.x, G.h.y) || [G.h.x, G.h.y]; join({ k: 'sun', n: 'Pequeno sol', s: 'sol', hp: 1, max: 1, atk: 0, mov: 1, soft: 1, air: 1 }, x, y); }

// De quem o inimigo vai atrás: do aliado que estiver estritamente mais perto que o herói (o lobo ganha o empate entre aliados).
export function targetFor(e) {
  if (e.kind === 'fenix') return G.h; let best = G.h, d = man(e, G.h);
  for (const a of [...(petUp() ? [G.pet] : []), ...G.allies.filter((o) => !o.soft)]) if (man(e, a) < d) { d = man(e, a); best = a; }
  return best;
}
function hurt(a, v, label) {
  a.hp -= v; fl(a, v ? '-' + v : '0', v ? '#ff6a5a' : '#c8d0d8'); if (v) { fx({ k: 'flash', u: a, c: 'r', d: 240 }); fx({ k: 'shake', u: a, d: 280 }); snd('escudo-segura', { delay: 0.09 }); }
  if (a.hp <= 0) { leave(a); L(`${label}: ${a.n} se desfaz.`); }
}
function leave(a) { G.allies = G.allies.filter((o) => o !== a); fx({ k: 'poof', x: a.x, y: a.y, d: 380 }); }
const show = (u, r) => { fx({ k: 'dice', d: 520 }); fd(u, r.rolls.map((v, i) => ({ v, on: i === r.pick, bad: i === r.pick && r.miss }))); };
// Um golpe entre um inimigo e um aliado, com o duelo de dados de sempre. Devolve quando acaba.
function clash(from, to, { mode = 'adv', half = false } = {}) {
  const atk = rollAttack(from.die || 4, mode, rnd), def = rollDefense(to.die || 4, rnd), [dx, dy] = toward(from, to); fx({ k: 'lunge', u: from, dx, dy, d: 220 }); show(from, atk);
  if (atk.miss) { fl(from, 'ERROU', '#c8d0d8', 260); return L(`${from.n} → ${to.n}: ERROU.`); }
  let v = basicDamage(from.atk + (to.mark > 0 ? CONFIG_STATES.markBonus : 0), atk, def, to.red || 0, C, to); if (half) v = counterDamage(v, C);
  L(`${from.n} → ${to.n}${half ? ' (contra-ataque)' : ''}: ${v} de dano.`); if (G.es.includes(to)) dealFoe(to, v, '#9fd8ff'); else hurt(to, v, from.n);
}
// Ataque básico de um inimigo num aliado. O gêmeo não revida.
export async function foeHitsAlly(e, a) {
  if (!G.allies.includes(a)) return; const far = e.rng > 1 && man(e, a) > 1; if (far) { if (!(await fly(e, a)) || !G.allies.includes(a)) return; hitAt(shotOf(e), a); } else foeSnd(e, 'ataque');
  clash(e, a, { mode: G.prov || e.blind > 0 || e.cow > 0 ? 'dis' : 'adv' }); R();
  if (a.k !== 'twin' && G.allies.includes(a) && G.es.includes(e) && man(e, a) === 1) { await sleep(300); if (G.allies.includes(a) && G.es.includes(e)) { clash(a, e, { mode: 'one', half: true }); R(); } }
}
// Golpe em área de um inimigo: quem está nas casas leva o dano de skill.
export function alliesArea(cells, base, label) { for (const a of [...G.allies]) if (!a.soft && cells.includes(a.x + ',' + a.y)) hurt(a, skillDamage(base, rollDefense(a.die || 4, rnd), 0, C), label); }
// Um inimigo encantado (Arco da Sereia) ataca o inimigo mais próximo, sem contra-ataque. Quem cai assim conta para o herói.
export async function charmed(e) {
  delete e.charm; const o = G.es.filter((x) => x !== e && !x.under).sort((a, b) => man(e, a) - man(e, b) || a.hp - b.hp)[0]; if (!o) return;
  if (!(e.root > 0) && man(e, o) > e.rng) await chase(e, o, e.mov, e.rng); fl(e, 'ENCANTADO', '#c9a0ff'); if (man(e, o) <= e.rng && G.es.includes(e) && G.es.includes(o)) { await sleep(160); clash(e, o); R(); await sleep(200); }
}
// Turno dos aliados: depois do lobo e antes dos inimigos.
export async function alliesTurn() {
  for (const a of [...G.allies]) {
    if (!G.allies.includes(a) || !G.es.length || a.k === 'twin') continue;
    const e = G.es.filter((x) => !x.under).sort((x, y) => (y.mark > 0) - (x.mark > 0) || man(a, x) - man(a, y) || x.hp - y.hp)[0]; if (!e) continue;
    if (a.k === 'sun') { if (man(a, e) > 1) { const [dx, dy] = toward(a, e); if (dx) a.x += dx; else a.y += dy; } R(); continue; }
    if (man(a, e) > a.rng) await chase(a, e, a.mov, a.rng); if (man(a, e) > a.rng || !G.es.includes(e)) continue;
    clash(a, e); R(); await sleep(200);
    if (!a.soft && G.es.includes(e) && !(e.stun > 0) && !e.frog && man(a, e) <= e.rng) { clash(e, a, { mode: 'one', half: true }); R(); await sleep(200); }
  }
}
// Fim da fase inimiga: o tempo dos aliados anda.
export function alliesTick() { for (const a of [...G.allies]) if (a.t && --a.t <= 0) { leave(a); L(`${a.n} se desfaz.`); } }
