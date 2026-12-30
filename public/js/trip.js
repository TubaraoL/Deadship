// A viagem da dupla, os Pesadelos unidos (docs/coop-p2p.md, etapa 4): o prêmio de cada um, o que só acontece com os dois de acordo, a cena que
// os dois assistem e a cópia guardada. As lutas ficam em party.js, e a rede, em duo.js.
// Em G, além da dupla: want = o que cada um pediu ('porta:3,2', 'sobe', 'cama' ou 'sai'); busy = o convidado está com uma janela aberta;
//   watch = quem ainda assiste à cena; seq = quantas vezes a viagem foi guardada (entre duas cópias, vale a maior).
import { isSafeFloor } from './arcade-floors.js';
import { cleanCards, recalcCm, refreshGear, spawnDrops } from './cards.js';
import { bossPrize, floorText, loop, safeFloor } from './combat.js';
import { CONFIG_ARCADE, CONFIG_VILA } from './config.js';
import { skillPool } from './data/cards.js';
import { OPEN_CLASSES } from './data/classes.js';
import { ITEM_BY_NAME, itemFits } from './data/items.js';
import { ANC, SIDE } from './data/map.js';
import { packUp } from './forge.js';
import { stopHold } from './input.js';
import { showLevelUp } from './level.js';
import { bossLootHTML } from './loot.js';
import { enter, genMap } from './map.js';
import { allHeroes, asHero, joinParty, sheet, trip } from './party.js';
import { change, readStore } from './save.js';
import { cutActive, playCutscene } from './screens/cutscene.js';
import { toast } from './screens/deck.js';
import { R } from './screens/hud.js';
import { app } from './screens/shop.js';
import { openSubChoice, subDue } from './screens/subclass.js';
import { snd } from './sound.js';
import { G, doorLocked, freshState, placeOf, setG } from './state.js';
import { applyUps } from './upgrades.js';
import { rnd } from './util.js';
import { reefWith } from './weapons.js';
import { said, tapped, wire } from './wire.js';

const name = (i) => G.party[i].nick || 'Seu parceiro';

// ---- começo ----
// O que cada um leva da vila: a classe, as melhorias, as provisões e as peças escolhidas no baú. Vem do outro aparelho, então só entra o que vale.
export const bagOf = (me, cls) => tidyBag({ cls, ups: me.ups, kit: me.kit, gear: me.chest.filter((e) => e.on) });
export function tidyBag(raw) {
  const o = raw && typeof raw === 'object' ? raw : {}, cls = OPEN_CLASSES.includes(o.cls) ? o.cls : OPEN_CLASSES[0], n = (v) => Math.max(0, Math.min(CONFIG_VILA.kit.max, Math.floor(Number(v)) || 0)), gear = [], used = new Set();
  for (const e of Array.isArray(o.gear) ? o.gear : []) { const it = ITEM_BY_NAME[e?.n]; if (!it || used.has(it.sl) || !itemFits(it, { classId: cls })) continue; used.add(it.sl); gear.push({ n: it.n, ...(e.f ? { f: 1 } : {}) }); }
  return { cls, ups: { ...o.ups }, kit: { hp: n(o.kit?.hp), mp: n(o.kit?.mp) }, gear };
}
function fromBag(bag) {
  const g = freshState(bag.cls); setG(g); applyUps(g, bag.ups, bag.kit, skillPool(g.h), rnd);
  for (const e of bag.gear) { const it = { ...ITEM_BY_NAME[e.n], b: 1, ...(e.f ? { f: 1 } : {}) }; app(g.h, it.m, 1); reefWith(it, 1); g.h.eq[it.sl] = it; }
  g.h.hp = g.h.max; return g;
}
const pair = (a, b, nicks) => { const g = joinParty(a, b); g.mode = 'dupla'; g.party.forEach((p, i) => Object.assign(p, { nick: nicks[i], dmg: 0 })); setG(g); return g; };
export function startTrip(bags, nicks) { const [a, b] = bags.map(fromBag), g = pair(a, b, nicks); genMap(); enter(g.cur, 'w'); return g; }

// ---- guardar e continuar ----
const SHARED = ['rooms', 'cur', 'side', 'cy', 'cleared', 'heat', 'runId', 'loot', 'miniSeq', 'log', 'seq'];
const OWN = ['h', 'gold', 'inv', 'pots', 'rel', 'pendingUps', 'pendingLv', 'stealthArmed', 'shield', 'hand', 'own', 'bossDone', 'bossLoot', 'dieUp', 'penaSpent', 'breath', 'pet'];
const copy = (o) => JSON.parse(JSON.stringify(o));
const tripRun = () => copy({ ...Object.fromEntries(SHARED.map((k) => [k, G[k]])), party: [0, 1].map((i) => Object.fromEntries(OWN.map((k) => [k, sheet(i, k)]))), nicks: G.party.map((p) => p.nick) });
// Chamado por saveRun, nas mesmas horas em que a viagem de uma pessoa é gravada: fora de luta e na entrada da sala.
export function keepTrip(force) {
  if (G.over || (G.es.length && !force)) return; G.seq = (G.seq || 0) + 1; const run = tripRun(); storeTrip(run, G.me); tapped('copia', run);
}
// `me` = qual dos dois é o deste aparelho. Na primeira cópia de um pesadelo novo, as provisões e as peças que foram junto saem da vila.
export function storeTrip(run, me) {
  change((s) => { if (s.me.dupla.run?.runId !== run.runId) { s.me.kit = { hp: 0, mp: 0 }; packUp(s.me); } s.me.dupla.run = { ...run, me }; });
}
export const savedTrip = () => readStore().me.dupla.run;
// Quem abre a sala é sempre o herói 0: se na cópia dele ele era o 1, os dois trocam de lugar, com o que é de cada um.
export function flipTrip(run) {
  const r = copy(run), rev = (l) => (Array.isArray(l) ? [...l].reverse() : l); r.party.reverse(); r.nicks.reverse(); r.me = 1 - r.me;
  for (const q of Object.values(r.rooms)) { q.stocks = rev(q.stocks); q.rested = rev(q.rested); for (const d of q.drops || []) d.by = 1 - d.by; } return r;
}
export function resumeTrip(run) {
  const r = copy(run), heroes = r.party.map((p) => { const base = freshState(p.h.classId), g = { ...base, ...p, h: { ...base.h, ...p.h } }; refreshGear(g); cleanCards(g); return g; });
  for (const k of SHARED) heroes[0][k] = r[k]; const g = pair(heroes[0], heroes[1], r.nicks); for (const q of Object.values(g.rooms)) for (const d of q.drops || []) d.t0 = 0;
  allHeroes(recalcCm); enter(g.cur, ANC[g.side] ? g.side : 'w'); return g;
}

// ---- a sala vencida: cada um ganha o seu ----
export function endRoom(r) {
  const n = G.loot; allHeroes(() => { if (r.t === 'boss') return bossPrize(r); G.loot = n; spawnDrops(r); }); // os dois na mesma cadência de cartas
}
// As janelas que pedem uma escolha abrem sozinhas, uma de cada vez, para o herói deste aparelho: nível, subclasse e fim do andar.
let floorWin = null;
export function due() {
  if (!trip() || G.over || G.es.length || G.turn !== 'p' || cutActive() || wire.wait?.() || (G.modal && G.modal !== floorWin)) return;
  if (G.pendingUps > 0) return showLevelUp(); if (subDue()) return openSubChoice(); if (!G.bossDone) { if (floorWin && G.modal === floorWin) G.modal = null; return; }
  const he = 1 - G.who, mine = G.want?.[G.who] === 'sobe', up = isSafeFloor(G.cy + 1, CONFIG_ARCADE) ? 'Subir para o andar seguro' : `Subir para o andar ${G.cy + 2}`;
  G.modal = floorWin = `<h2>Andar ${G.cy + 1} concluído!</h2><p>${floorText()} As cartas de equipamento do andar se desfazem; o próximo andar é mais perigoso.</p>${bossLootHTML()}${mine ? `<p class="dots">Esperando ${name(he)}</p>` : `${G.want?.[he] === 'sobe' ? `<p class="ac"><small>${name(he)} já quer subir.</small></p>` : ''}<button onclick="duoWant('sobe')">${up}</button>`}`;
}

// ---- o que pede os dois ----
const busy = (i) => (i === G.me ? !!sheet(i, 'modal') || cutActive() : !!G.busy);
const allowed = (k) => k === 'sai' || (!G.es.length && G.turn === 'p' && (k === 'sobe' ? !!G.bossDone || G.rooms[G.cur].t === 'safe' : k === 'cama' ? G.rooms[G.cur].t === 'safe' : k.startsWith('porta:') && G.doors.some((d) => d.to === k.slice(6)) && !doorLocked(k.slice(6))));
// O herói da vez quer algo. Acontece quando o outro quer o mesmo; porta de sala já visitada só espera ele fechar a janela dele.
export function want(k) {
  if (said('quer', k) || !trip() || G.over || typeof k !== 'string' || !allowed(k)) return; G.want ||= [null, null]; if (G.want[G.who] === k) return;
  G.want[G.who] = k; if (settle()) return; asHero(1 - G.who, () => snd('ui-aviso')); R();
}
export const passes = (k, i) => k.startsWith('porta:') && !!G.rooms[k.slice(6)]?.visited && !busy(1 - i);
export function settle() {
  const w = G.want; if (!w || G.over) return false;
  for (const i of [0, 1]) if (w[i] && allowed(w[i]) && (w[1 - i] === w[i] || passes(w[i], i))) { G.want = null; go(w[i]); return true; }
  return false;
}
// Desistir do que pediu ou recusar o que o outro pediu.
export function unwant() {
  if (said('recusa') || !G?.want) return; const he = 1 - G.who, asked = G.want[he] && !G.want[G.who], who = name(G.who); G.want = null; if (asked) asHero(he, () => toast('Ainda não', `${who} quer ficar mais um pouco.`)); R();
}
export function strolled() { if (G.want?.[G.who]?.startsWith('porta:')) G.want[G.who] = null; } // saiu de perto da porta
function go(k) {
  if (k === 'sai' || k === 'cama') return finish(k === 'cama' ? 'acordou' : 'guardou');
  if (k === 'sobe') return G.rooms[G.cur].t !== 'safe' && isSafeFloor(G.cy + 1, CONFIG_ARCADE) ? safeFloor() : loop();
  const d = G.doors.find((x) => x.to === k.slice(6)); snd(placeOf() === 2 ? 'porta-ilha' : 'porta-navio'); enter(d.to, SIDE[d.dx + ',' + d.dy]);
}
function finish(how) { if (!G.es.length) keepTrip(); G.over = 1; G.turn = 'e'; G.end = { how }; stopHold(); R(); }

// ---- a cena que os dois assistem ----
// O jogo para até os dois a fecharem. Fora da dupla, é a cena de sempre.
let after = null;
export function bothWatch(id, done) {
  if (!G.party) return playCutscene(id, done); const g = G, t = G.turn; after = () => { G.turn = t; if (done) done(); else R(); };
  G.turn = 'c'; G.watch = [1, tapped('cena', id) === 'vai' ? 1 : 0]; playCutscene(id, () => { if (G === g) watched(0); });
}
export function watched(i) { if (!G.watch) return; G.watch[i] = 0; if (G.watch.some(Boolean)) return R(); G.watch = null; const f = after; after = null; if (f) f(); }
