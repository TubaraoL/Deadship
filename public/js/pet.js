// O lobo do Caçador (Fase 6.5): o primeiro aliado do jogo. Ocupa uma casa, age sozinho logo depois do herói e antes dos
// inimigos, e segura quem encosta nele. G.pet = {n, s, x, y, hp, max, atk, die, mov, down, alpha, back}.
//   down  = caído nesta sala (volta na próxima sala de combate, com parte da vida, ou antes, com a carta Cuidar do Lobo)
//   alpha = Fera Alfa: mais ATQ e um ataque a mais, até o fim da sala
//   back  = Cuidar do Lobo usada com ele caído: volta no começo da rodada seguinte
// Tem ATQ e vida próprios (CONFIG_PET), que crescem com as melhorias de nível do Caçador; o dado é o do herói.
import { alliesArea, targetFor } from './allies.js';
import { dealFoe } from './combat.js';
import { CONFIG_COMBAT, CONFIG_PET, CONFIG_STATES } from './config.js';
import { basicDamage, counterDamage, rollAttack, rollDefense, skillDamage } from './dice.js';
import { H, W, spikeAt } from './map.js';
import { fl, fx } from './render.js';
import { resultHit, resultMiss, showRoll } from './rolls.js';
import { fly, hitAt, shotOf } from './shots.js';
import { foeSnd, snd } from './sound.js';
import { R } from './screens/hud.js';
import { G, L, cmv, free, objAt, petUp, reach } from './state.js';
import { man, rnd, sleep, toward } from './util.js';
import { mauled, moonUp, wolfBonus } from './weapons.js';

const P = CONFIG_PET, C = CONFIG_COMBAT;
const hasWolf = () => !!G && G.h.sub === 'cacador';
// Números do lobo: os de partida mais as melhorias de nível do Caçador (guardadas em h.ups, junto das do herói, para irem
// de uma tentativa do História para a outra). Meio ponto de ATQ só conta quando fecha um inteiro.
export const petStats = (h = G.h) => ({ max: Math.max(1, Math.round(P.hp + ((h.ups && h.ups.petHp) || 0))), atk: Math.max(1, Math.floor(P.atk + ((h.ups && h.ups.petAtk) || 0))) });
function refresh(w) {
  const h = G.h, st = petStats(h);
  if (w.max !== st.max) { w.hp = w.max ? Math.max(w.down ? 0 : 1, w.hp + (st.max - w.max)) : st.max; w.max = st.max; } // a vida a mais entra na hora
  w.atk = st.atk + (w.alpha ? P.alphaAtk : 0); w.die = h.die || C.heroDie; w.mov = P.mov;
}
// Casa livre mais perto do herói (de preferência encostada, e sem espinhos).
export function spotNear(x, y) {
  let best = null, bs = 1e9;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    if (!free(i, j)) continue;
    const s = Math.abs(i - x) + Math.abs(j - y) + (spikeAt(i, j) ? 20 : 0);
    if (s < bs) { bs = s; best = [i, j]; }
  }
  return best;
}
function place(w) { const c = spotNear(G.h.x, G.h.y); if (!c) return false; w.x = w.vx = c[0]; w.y = w.vy = c[1]; return true; }

// Entrada numa sala (map.js): o lobo acompanha o Caçador. Caído, ele volta nas salas com inimigos, com parte da vida.
export function petEnter() {
  if (!hasWolf()) { G.pet = null; return; }
  const w = G.pet || (G.pet = { n: 'Lobo', s: 'lobo', hp: 0, max: 0, down: false });
  w.alpha = false; w.back = false; w.x = w.y = w.vx = w.vy = -99;
  refresh(w);
  if (w.down && G.es.length) { w.down = false; w.hp = Math.max(1, Math.ceil(w.max * P.backPct / 100)); L('O lobo volta para o seu lado, ainda ferido.'); }
  if (!w.down && !place(w)) w.x = w.y = w.vx = w.vy = -99;
}
// A subclasse acabou de ser escolhida: o lobo chega com a vida cheia.
export function petSummon() {
  if (!hasWolf()) return;
  const ups = G.h.ups || (G.h.ups = { atk: 0, max: 0, attacks: 0, mov: 0 });
  if (ups.petAtk == null) { ups.petAtk = (ups.atk || 0) * P.shareAtk; ups.petHp = Math.round((ups.max || 0) * P.shareHp); } // a mesma proporção das melhorias divididas
  G.pet = { n: 'Lobo', s: 'lobo', hp: 0, max: 0, down: false };
  refresh(G.pet); G.pet.hp = G.pet.max; place(G.pet);
  L('Um lobo passa a lutar ao seu lado.');
}
// O Caçador andou para a casa do lobo: os dois trocam de lugar. Fora de combate, o lobo segue o Caçador.
export function petSwap(x, y) { const w = petUp(); if (w) { w.x = x; w.y = y; } }
export function petFollow(x, y) { const w = petUp(); if (w && !G.es.length && free(x, y)) { w.x = x; w.y = y; } }
// Uma melhoria de nível mudou os números: o lobo que está na sala já passa a usá-los.
export function petSync() { if (G.pet && hasWolf()) refresh(G.pet); }
// Sala limpa: o lobo de pé recupera um pouco de vida, como o herói. Devolve o quanto recuperou.
export function petRoomHeal() { const w = petUp(); if (!w) return 0; refresh(w); const v = Math.min(w.max - w.hp, P.roomHeal); w.hp += v; return v; }
// Descanso: cura o lobo por inteiro.
export function petRest() { const w = G.pet; if (!w || !hasWolf()) return; refresh(w); w.down = false; w.hp = w.max; if (w.x < 0) place(w); }

export function petHurt(v, label) {
  const w = G.pet; w.hp -= v; fl(w, v ? '-' + v : '0', v ? '#ff6a5a' : '#c8d0d8');
  if (v > 0) { snd(w.hp > 0 ? 'lobo-ferido' : 'lobo-cai', { delay: 0.12 }); fx({ k: 'flash', u: w, c: 'r', d: 240 }); fx({ k: 'shake', u: w, d: 280 }); }
  if (w.hp <= 0) { w.hp = 0; w.down = true; fx({ k: 'ghost', s: w.s, z: 1, x: w.x, y: w.y, d: 450 }); w.x = w.y = w.vx = w.vy = -99; L(`${label}: o lobo cai. Ele volta na próxima sala de combate.`); }
}
const dice = (r, mode) => `dado${r.rolls.length > 1 ? 's' : ''} ${r.rolls.join(' e ')}${mode === 'dis' ? ' (desvantagem)' : ''}`;

// O dano do lobo. G.byPet diz a quem o abate pertence (weapons.js).
function maul(e, v) { G.byPet = 1; v = dealFoe(e, v, '#d8b48a'); G.byPet = 0; mauled(e, v); return v; }
// Mordida do lobo: um ataque básico (duelo de dados) contra o inimigo, com o contra-ataque dele.
// `o.mult` troca o duelo por um golpe de skill (Mordida Feroz); `o.counter` é o lobo contra-atacando.
function bite(e, o = {}) {
  const w = G.pet, bonus = (e.mark > 0 ? CONFIG_STATES.markBonus : 0) + wolfBonus(e), [dx, dy] = toward(w, e);
  fx({ k: 'lunge', u: w, dx, dy, d: 220 }); snd('lobo-mordida', { rate: o.mult ? 0.82 : 1 });
  if (o.mult) {
    const def = rollDefense(e.die || 4, rnd), base = Math.ceil(w.atk * o.mult) + bonus, v = maul(e, skillDamage(base, def, e.red || 0, C));
    L(`${o.label || 'Mordida'} → ${e.n}: ${base} − metade da defesa ${def.v} = ${v} de dano.`);
    return v;
  }
  const atk = rollAttack(w.die, o.counter ? 'one' : 'adv', rnd), def = rollDefense(e.die || 4, rnd);
  const seen = showRoll({ a: w, atk, b: e, def });
  if (atk.miss) { resultMiss(seen); L(`Lobo → ${e.n}: ${dice(atk)} · ERROU.`); return 0; }
  let v = basicDamage(w.atk + bonus, atk, def, e.red || 0, C, e); if (o.counter) v = counterDamage(v, C);
  v = maul(e, v); resultHit(seen, v, { crit: atk.crit, none: def.none });
  L(`Lobo → ${e.n}${o.counter ? ' (contra-ataque)' : ''}: ${dice(atk)} · defesa ${def.v} = ${v} de dano.`);
  return v;
}
// Ataque básico de um inimigo no lobo, e o contra-ataque do lobo.
export async function foeHitsPet(e, o = {}) {
  const w = petUp(), far = !!w && e.rng > 1 && man(e, w) > 1; if (!w || (far && (!(await fly(e, w)) || !petUp()))) return;
  const mode = G.prov || e.blind > 0 || e.cow > 0 ? 'dis' : o.counter ? 'one' : 'adv';
  const atk = rollAttack(e.die || 4, mode, rnd, cmv('enemyDie')), def = rollDefense(w.die, rnd), [dx, dy] = toward(e, w);
  if (far) { if (!atk.miss) hitAt(shotOf(e), w); } else { foeSnd(e, 'ataque'); fx({ k: 'lunge', u: e, dx, dy, d: 220 }); }
  const seen = showRoll({ a: e, atk, b: w, def });
  if (atk.miss) { resultMiss(seen); L(`${e.n} → Lobo: ${dice(atk, mode)} · ERROU.`); }
  else {
    let v = basicDamage(e.atk, atk, def, 0, C, {}); if (o.counter) v = counterDamage(v, C); resultHit(seen, v, { crit: atk.crit, none: def.none });
    L(`${e.n} → Lobo${o.counter ? ' (contra-ataque)' : ''}: ${dice(atk, mode)} · defesa ${def.v} = ${v} de dano.`);
    petHurt(v, e.n);
  }
  R();
  if (!o.counter && petUp() && G.es.includes(e) && man(e, w) === 1) { await sleep(300); if (petUp() && G.es.includes(e)) { bite(e, { counter: true }); R(); } }
}
// Golpe em área de um inimigo (Maré, Rajada, Tremor, pouso da Fênix): se o lobo está nas casas, leva o dano de skill.
export function petArea(e, cells, base, label) {
  alliesArea(cells, base, label);
  const w = petUp(); if (!w || !cells.includes(w.x + ',' + w.y)) return;
  const def = rollDefense(w.die, rnd), v = skillDamage(base, def, 0, C);
  L(`${label} → Lobo: ${base} − metade da defesa ${def.v} = ${v} de dano.`);
  petHurt(v, label);
}
// De quem o inimigo vai atrás: do lobo, se ele estiver estritamente mais perto que o Caçador; senão, do Caçador.
// Os aliados das armas entram na mesma conta (allies.js).
export const petTargetFor = targetFor;

// Quem o lobo persegue: o inimigo marcado, ou o mais próximo dele.
function prey() {
  const w = G.pet, list = G.es.filter((e) => !e.under);
  return list.find((e) => e.mark > 0) || list.sort((a, b) => man(w, a) - man(w, b) || a.hp - b.hp)[0] || null;
}
// Quantos passos cada casa está da presa, contornando paredes, obstáculos e objetos (as unidades não contam: elas se mexem).
function stepsTo(e) {
  const dist = {}, queue = [];
  for (let j = 0; j < (e.size || 1); j++) for (let i = 0; i < (e.size || 1); i++) { dist[(e.x + i) + ',' + (e.y + j)] = 0; queue.push([e.x + i, e.y + j]); }
  while (queue.length) {
    const [x, y] = queue.shift(), n = dist[x + ',' + y];
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy, k = nx + ',' + ny;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H || k in dist || G.obs.has(k) || objAt(nx, ny)) continue;
      dist[k] = n + 1; queue.push([nx, ny]);
    }
  }
  return dist;
}
// Chega o mais perto possível de `e` com `mov` passos, evitando espinhos; com `rng`, basta ficar a essa distância. Vale para o lobo e para os aliados das armas.
export async function chase(w, e, mov, rng = 1) {
  const cells = Object.values(reach(w, mov)).filter((c) => !spikeAt(c[0], c[1]) || (c[0] === w.x && c[1] === w.y));
  const far = stepsTo(e), d = (c) => Math.max(rng, far[c[0] + ',' + c[1]] ?? 999); // distância pelo caminho, não em linha reta: senão ele empaca atrás de um obstáculo
  const best = cells.sort((a, b) => d(a) - d(b) || a[2] - b[2])[0];
  if (best && (best[0] !== w.x || best[1] !== w.y)) { w.x = best[0]; w.y = best[1]; R(); await sleep(240); }
}
// Uma ação do lobo: chega perto da presa e morde (duas vezes com a Fera Alfa). Devolve false se não havia o que fazer.
export async function petAct() {
  const w = petUp(); if (!w || !G.es.length) return false;
  refresh(w);
  let e = prey(); if (!e) return false;
  if (man(w, e) > 1) {
    await chase(w, e, w.mov);
  }
  for (let i = 0; i < (w.alpha ? P.alphaAttacks : 1) + (moonUp() ? 1 : 0); i++) {
    if (!petUp() || !G.es.includes(e)) { e = prey(); if (!e) break; }
    if (man(w, e) !== 1) break;
    bite(e); R();
    if (G.es.includes(e) && !(e.stun > 0) && man(e, w) <= e.rng) { await sleep(300); if (petUp() && G.es.includes(e)) await foeHitsPet(e, { counter: true }); }
    await sleep(160);
  }
  return true;
}
// Turno do lobo: logo depois do Caçador e antes dos inimigos.
export async function petTurn() { if (petUp()) { await sleep(120); await petAct(); R(); } }
// Fim da fase inimiga: com a carta Cuidar do Lobo usada, o lobo caído volta ao lado do Caçador.
export function petReturn() {
  const w = G.pet; if (!w || !w.down || !w.back || !hasWolf()) return;
  refresh(w); w.back = false;
  if (!place(w)) return;
  w.down = false; w.hp = Math.max(1, Math.ceil(w.max * P.healPct / 100)); snd('lobo-chega', { delay: 0.3 }); fl(w, 'DE VOLTA', '#9fe8a0'); L(`O lobo volta para a luta com ${w.hp} de vida.`);
}

// ---- O que as cartas do Caçador pedem ao lobo ----
export const petNear = (u) => { const w = petUp(); return !!w && man(w, u) === 1; };
// Inimigo encostado no lobo: o marcado, senão o de menos vida.
export const petAdjFoe = () => { const w = petUp(); if (!w) return null; const l = G.es.filter((e) => !e.under && man(w, e) === 1); return l.find((e) => e.mark > 0) || l.sort((a, b) => a.hp - b.hp)[0] || null; };
export function petBite(e, mult, label) { return petUp() && G.es.includes(e) ? bite(e, { mult, label }) : 0; }
export function petBasic(e) { if (petUp() && G.es.includes(e) && man(G.pet, e) === 1) bite(e); }
export function petHeal() { const w = petUp(); if (!w) return 0; refresh(w); const v = Math.min(w.max - w.hp, Math.ceil(w.max * P.healPct / 100)); w.hp += v; if (v) snd('cura'); fl(w, '+' + v, '#5aff7a'); return v; }
// Cura o lobo em `n` de vida (Besta de Osso Roído).
export function petMend(n) { const w = petUp(); if (!w) return; const v = Math.min(w.max - w.hp, n); if (v > 0) { w.hp += v; fl(w, '+' + v, '#5aff7a'); L(`O lobo recupera ${v} de vida.`); } }
export function petCallBack() { if (G.pet && G.pet.down) G.pet.back = true; }
export function petAlpha() { const w = petUp(); if (!w) return false; w.alpha = true; refresh(w); fl(w, 'FERA ALFA', '#ffd27a'); return true; }
export function petTrade() { const w = petUp(), h = G.h; if (!w) return false; [w.x, w.y, h.x, h.y] = [h.x, h.y, w.x, w.y]; fx({ k: 'poof', x: w.x, y: w.y, d: 320 }); fx({ k: 'poof', x: h.x, y: h.y, d: 320 }); return true; }
