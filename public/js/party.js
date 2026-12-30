// Dois heróis na mesma viagem (coop, docs/coop-p2p.md). As regras do jogo conhecem um herói só, em G; aqui cada um tem a sua ficha, e
// `actAs(i)` põe em G a de quem está agindo ou apanhando agora. Assim, G.h, G.hand, G.cd e o resto continuam valendo no jogo inteiro.
// Em G: party = as fichas (sem ela, o jogo é de uma pessoa, e tudo aqui não faz nada além de chamar a função); who = de quem é a ficha em uso;
//       done = quem já encerrou o turno. Uma ficha tem os campos de HERO e `down` (caído até o fim da sala).
// A ficha de quem está em uso fica velha em G.party até a próxima troca: para ler a de qualquer um, use `sheet`.
import { enemyTurn } from './ai.js';
import { win } from './combat.js';
import { CONFIG_DUO } from './config.js';
import { petRoomHeal, spotNear } from './pet.js';
import { fl, fx } from './render.js';
import { R } from './screens/hud.js';
import { saveRun } from './save.js';
import { G, L, cmv, free } from './state.js';
import { endRoom } from './trip.js';
import { targetFor } from './allies.js';
import { covers, man } from './util.js';
import { foeReach, roomCleared } from './weapons.js';

// O que é do herói. O resto de G (inimigos, obstáculos, armadilhas, chão marcado, barris, mapa) é dos dois.
export const HERO = ['h', 'gold', 'inv', 'pots', 'rel', 'hand', 'own', 'pet', 'allies', 'mvLeft', 'face', 'attacksLeft', 'used', 'cd', 'uses', 'dodged', 'blocked', 'def', 'shield', 'ward', 'wt', 'wp', 'armorTmp', 'cardArmor',
  'prov', 'stealth', 'stealthArmed', 'tb', 'pb', 'burn', 'eagle', 'parryUp', 'hex', 'hexed', 'held', 'braced', 'curse', 'blood', 'aim', 'cardSel', 'skillPreview', 'penaSpent', 'breath', 'pendingUps', 'pendingLv', 'bossDone', 'bossLoot', 'dieUp', 'modal', 'back'];
const take = (g) => Object.fromEntries(HERO.map((k) => [k, g[k]]));

// Junta os heróis de duas viagens (freshState) na primeira delas.
// `me` é o herói de quem está neste aparelho: a tela mostra sempre a ficha dele, seja de quem for a vez.
export function joinParty(g, mate) { g.party = [take(g), take(mate)]; g.who = g.me = 0; g.done = []; return g; }
export function actAs(i) { if (!G.party || i == null || i === G.who) return; Object.assign(G.party[G.who], take(G)); G.who = i; for (const k of HERO) G[k] = G.party[i][k]; }
export const sheet = (i, k) => (!G.party || i === G.who ? G[k] : G.party[i][k]);
export const trip = () => !!G && !!G.party && !G.trial; // a viagem (trip.js); com `trial`, é a Prova em dupla: uma luta só
export const restUsed = (r, i = G.who) => (G.party ? !!r.rested?.[i] : !!r.used); // cada um descansa uma vez
const all = () => (G.party ? G.party.map((_, i) => i) : [0]);
// Quem está de pé. No jogo de uma pessoa, sempre o herói: quem confere a vida dele são as regras de sempre.
export const living = () => (G.party ? all().filter((i) => sheet(i, 'h').hp > 0) : [0]);
export const allDown = () => (G.party ? !living().length : G.h.hp <= 0);
// Faz `fn` como cada um dos heróis de pé (ou de todos) e volta para quem estava. `last` diz se é a última vez.
const each = (list, fn) => { const was = G.who; list.forEach((i, n) => { actAs(i); fn(n === list.length - 1); }); if (G.party) actAs(sheet(was, 'h').hp > 0 ? was : living()[0] ?? was); };
export const eachHero = (fn) => each(living(), fn);
export const allHeroes = (fn) => each(all(), fn);
export const anyHero = (fn) => { let ok = false; eachHero(() => { ok = ok || !!fn(); }); return ok; };
export const bestHero = (fn) => { let v = -Infinity; eachHero(() => { v = Math.max(v, fn()); }); return v; };
export function asHero(i, fn) { if (!G.party || i == null) return fn(); const was = G.who; actAs(i); const out = fn(); actAs(was); return out; }

// Desenha a tela como o herói deste aparelho. Quem já encerrou ou caiu vê o jogo como se não fosse a vez dele (G.turn = 'd').
let viewing = false;
export const outside = () => !!G && !!G.party && !viewing;
export function view(fn) { viewing = true; try { asHero(G.me, () => { const t = G.turn, out = G.es.length > 0 && (G.done[G.me] || G.party[G.me].down); if (t === 'p' && out) G.turn = 'd'; try { fn(); } finally { if (G.turn === 'd') G.turn = t; } }); } finally { viewing = false; } }

// O diário fala com «você». O que aconteceu com o parceiro ganha o nick dele na frente.
export const voice = (t, who = G.who) => (G.party && who !== G.me && /(^|\s)(você|seus?|suas?)(?=[\s.,:!]|$)|^(Carta obtida|Item obtido|Pilha de|Nível|Marco|Mana máxima|Subclasse|Vendido)/i.test(t) ? `${G.party[who].nick || 'Parceiro'} · ${t}` : t);

// ---- De quem é cada coisa ----
export const owned = (o) => { if (G.party) o.by = G.who; return o; }; // armadilha, planta: age com os números de quem a pôs
export const mine = (o) => o.by === G.who;
// O último herói que feriu ou pôs um estado num inimigo: é dele o abate que vier do veneno ou do fogo.
export const credited = (e, fn) => asHero(G.party && e.by != null && sheet(e.by, 'h').hp > 0 ? e.by : null, fn);

// ---- No tabuleiro ----
const others = () => (G.party ? living().filter((i) => i !== G.who) : []);
export const mateAt = (x, y) => others().map((i) => sheet(i, 'h')).find((h) => h.x === x && h.y === y) || null;
// O lobo ou um aliado do parceiro naquela casa.
export function mateUnitAt(x, y) { for (const i of others()) { const w = sheet(i, 'pet'), u = [...(w && !w.down ? [w] : []), ...sheet(i, 'allies').filter((a) => !a.air)].find((o) => covers(o, x, y)); if (u) return u; } return null; }
// Distância até o herói de pé mais perto.
export const gapTo = (e) => (G.party ? Math.min(...living().map((i) => man(e, sheet(i, 'h')))) : man(e, G.h));
// O herói naquela casa passa a ser o da vez. Devolve false se não há nenhum.
export function heroOn(x, y) { if (!G.party) return G.h.x === x && G.h.y === y; const i = living().find((n) => sheet(n, 'h').x === x && sheet(n, 'h').y === y); if (i == null) return false; actAs(i); return true; }

// Entrada na sala: o primeiro na casa da porta, o outro na livre mais perto dela.
export const spotFor = (a) => allHeroes(() => { const h = G.h; h.x = -99; const c = G.who ? spotNear(...a) || a : a; h.x = h.vx = c[0]; h.y = h.vy = c[1]; });

// ---- Quem o inimigo ataca ----
// Primeiro quem ele já alcança (o herói, o lobo ou um aliado dele), depois o mais perto; no empate, quem o feriu por último. Invisível fica por último.
export function aimAt(e) {
  if (!G.party) return; let best = null;
  for (const i of living()) { actAs(i); const d = man(e, targetFor(e)), v = [G.stealth > 0 ? 1 : 0, d <= foeReach(e) ? 0 : 1, d, e.by === i ? 0 : 1, i]; if (!best || v.find((n, k) => n !== best[k]) < best.find((n, k) => n !== v[k])) best = v; }
  if (best) actAs(best[4]);
}
export const unseen = () => (G.party ? living().every((i) => sheet(i, 'stealth') > 0) : G.stealth > 0);

// ---- O turno, que é dos dois ao mesmo tempo ----
// Um comando do jogador `i`. Devolve false se agora ele não pode agir: outra ação ainda se resolve, ele já encerrou ou caiu.
export function play(i, fn) { if (!G || G.over) return false; if (G.party) { if (G.turn !== 'p' || (G.es.length && G.done[i]) || !(sheet(i, 'h').hp > 0)) return false; actAs(i); } fn(); return true; }
export const waiting = () => living().filter((i) => !G.done?.[i]);
// Quem está em G encerrou. Devolve true se o parceiro ainda joga; senão, é a vez dos inimigos.
export function passTurn() { if (!G.party) return false; G.done[G.who] = true; const n = waiting()[0]; if (n == null) return false; actAs(n); G.turn = 'p'; R(); return true; }

// ---- Queda ----
// O herói da vez caiu. A luta segue com o outro; sem ninguém de pé, a viagem acaba.
export function fall() {
  const p = G.party[G.who], h = G.h; if (p.down) return; p.down = true; h.hp = 0; G.burn = 0; G.hex = G.held = G.curse = null; G.shield = G.ward = 0; G.allies = []; if (G.pet && !G.pet.down) Object.assign(G.pet, { down: true, hp: 0, x: -99, y: -99, vx: -99, vy: -99 });
  fx({ k: 'poof', x: h.x, y: h.y, d: 520 }); fl(h, 'CAIU', '#ff6a5a', 200); L(`${h.n} cai. Vença a sala para levantar quem caiu.`);
  if (!living().length) { G.over = 1; G.turn = 'e'; G.end = { how: 'caiu', turns: G.t + 1 }; L('Os dois caíram.'); return R(); }
  if (G.turn === 'e') return; // a fase inimiga continua (heroDown, em ai.js)
  const g = G; G.turn = 'r'; R(); setTimeout(() => { if (G !== g || G.over) return; if (!G.es.length) { actAs(living()[0]); return win(); } if (passTurn()) return; actAs(living()[0]); enemyTurn(); }, 300);
}
// Sala limpa: quem caiu se levanta, e os dois recebem os dobrões e a vida de sempre.
export function partyWin(gold) {
  if (G.trial) { G.over = 1; G.turn = 'e'; G.end = { how: 'venceu', turns: G.t + 1 }; return R(); } // Prova em dupla: acaba aqui, sem prêmio
  const r = G.rooms[G.cur];
  allHeroes(() => {
    const h = G.h, p = G.party[G.who];
    if (p.down) { p.down = false; h.hp = Math.max(1, Math.ceil(h.max * CONFIG_DUO.risePct / 100)); const at = [h.x, h.y]; h.x = -99; [h.x, h.y] = free(...at) ? at : spotNear(...at) || at; fl(h, 'DE PÉ', '#9fe8a0', 200); L(`${h.n} se levanta com ${h.hp} de vida.`); }
    if (r.t === 'boss') return; const g = Math.round((gold + (h.ouro || 0)) * (1 + cmv('goldPct') / 100)); G.gold += g; h.hp = Math.min(h.max, h.hp + 8); roomCleared(); petRoomHeal(); L(`Sala livre! ${h.n}: +${g} dobrões, +8 vida.`);
  });
  endRoom(r); saveRun(); actAs(living()[0]); R();
}
