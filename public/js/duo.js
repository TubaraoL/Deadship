// A partida em dupla (docs/coop-p2p.md): junta os dois heróis (party.js), o estado que viaja (duo-sync.js) e a conexão (net.js). Sem tela: quem
// desenha é screens/duo.js, avisada por `on`.
// Quem cria a sala é o anfitrião: o aparelho dele roda as regras, e ele é o herói 0. O convidado, herói 1, envia comandos e recebe o que mudou.
// Mensagens: oi (nick, build, versão) · sala (fase e adversário) · build · foto (estado inteiro) · muda (diferença e efeitos) · cmd · denovo · tchau
import { atkA, step, usePotion, wait } from './combat.js';
import { meet } from './crew.js';
import { ROOM as CREW, PHASES, fitPhase, tidy } from './data/builds.js';
import { decode, diff, encodeEvent, forget, hydrate, patch, snapshot } from './duo-sync.js';
import { enter, setRoom } from './map.js';
import { hostRoom, joinRoom } from './net.js';
import { actAs, joinParty, voice } from './party.js';
import { fl, fx, setFL, setFX } from './render.js';
import { rolls, setRolls } from './rolls.js';
import { heroFor } from './screens/builds.js';
import { toast } from './screens/deck.js';
import { R } from './screens/hud.js';
import { nextTarget, skill, tapCard } from './skills.js';
import { snd } from './sound.js';
import { G, setG } from './state.js';
import { sleep } from './util.js';
import { wire } from './wire.js';

export const VERSION = 'v45'; // a do service worker (test/dupla.test.ts confere): os dois aparelhos precisam da mesma
export const FOES = { sala: 'Sala comum', midna: 'Midna', nayru: 'Nayru', luna: 'Luna', capitao: 'CAPITÃO!! Vesbend', trio: 'As três irmãs' };
const PLAN = { sala: [...CREW, 'marujo'], trio: ['midna', 'nayru', 'luna'] };
const EASE = { trio: [0.63, 0.8] }; // vida e ataque das três juntas, para a dupla ter chance (BALANCE)
const GRACE_MS = 3000, BACK_MS = 120_000; // quanto uma pausa da conexão dura antes de aparecer, e quanto se espera por quem caiu

const DO = { anda: step, atk: atkA, fim: wait, pocao: usePotion, carta: skill, toque: tapCard, alvo: nextTarget, larga: () => { G.skillPreview = false; G.aim = null; R(); } };
const unit = (n) => n === 0 || n === 1 || n === -1;
const VALID = { anda: (x, y) => unit(x) && unit(y) && Math.abs(x) + Math.abs(y) === 1, pocao: (t) => t === 'hp' || t === 'mp', toque: (i) => [0, 1, 2, 3].includes(i) };
const PRIVATE = /^(ui-|carta-previa|gaveta|pocao-escolhe)/; // sons de mexer no controle: só para quem mexeu

let S = null; // { role, me, link, sid, nick, build, other: { nick, build }, choice, on, paused, ... }
export const session = () => S;
const host = () => S?.role === 'host';
const canAct = (i) => !G.over && !G.party[i].down && !(G.es.length && G.done[i]);
const refuse = () => toast(G.party[G.me].down ? 'Você caiu' : 'Turno encerrado', G.party[G.me].down ? 'Se o seu parceiro vencer a sala, você se levanta.' : `Esperando ${S.other.nick}.`, 1600);

// ---- ligação ----
export function connect(link, role, { nick, build }, on) {
  S = { role, nick, build, on, link: null, room: link.room, sid: role === 'host' ? crypto.getRandomValues(new Uint32Array(4)).join('-') : null, other: null, choice: { phase: 'meio', foe: 'midna' }, queue: [], ev: [], sent: null, paused: false, got: 0, out: 0 };
  attach(link); hello(); return S;
}
const send = (m) => S?.link?.send(m);
const hello = () => send({ k: 'oi', v: VERSION, nick: S.nick, build: S.build, sid: S.sid });
function attach(link) {
  const s = S; s.link = link; const mine = () => S === s && s.link === link;
  link.onstate = (st) => {
    if (!mine() || s.bye) return; clearTimeout(s.grace);
    if (st === 'connected') { if (s.other && !s.lost) pause(false); } else if (st === 'disconnected') s.grace = setTimeout(() => mine() && pause(true), GRACE_MS); else lose();
  };
  link.onmessage = (m) => { if (mine()) hear(m); };
}
const pause = (on) => { if (!S || S.paused === on) return; S.paused = on; S.since = Date.now(); S.on.pause?.(on); if (!on) later(); };
// Caiu de vez: quem criou reabre a mesma sala, e o convidado a procura, até BACK_MS.
async function lose() {
  const s = S; if (!s || s.lost || s.bye) return; s.lost = true; pause(true); try { s.link.close(); } catch { /* já fechada */ }
  const until = Date.now() + BACK_MS, stop = (s.stop = new AbortController());
  while (S === s && !s.bye && Date.now() < until) {
    try {
      const timer = setTimeout(() => stop.abort(), until - Date.now()), link = await (s.role === 'host' ? hostRoom({ again: s.room, signal: stop.signal }) : joinRoom(s.code)); clearTimeout(timer);
      if (S !== s || s.bye) return link.close(); s.lost = false; attach(link); if (link.room) s.room = link.room; return hello(); // a partida recomeça quando o outro se apresenta
    } catch { await sleep(2000); }
  }
  if (S === s && !s.bye) S.on.gaveUp?.();
}
export function leave() { if (!S) return; const s = S; s.bye = true; send({ k: 'tchau' }); s.stop?.abort(); clearTimeout(s.grace); S = null; wire.route = wire.tap = null; setTimeout(() => s.link?.close(), 200); }

// ---- o que chega ----
function hear(m) {
  if (m.k === 'oi') {
    if (m.v !== VERSION) return S.on.version?.(); const back = !!S.other;
    if (back && host() && m.sid !== S.sid) { S.link.close(); return; } // não é o parceiro de antes
    if (!host()) S.sid = m.sid; S.other = { nick: String(m.nick).slice(0, 16), build: tidy(m.build) }; if (!host() && !back) hello();
    if (!back) { if (host()) send({ k: 'sala', ...S.choice }); return S.on.ready?.(); }
    if (host() && G?.party) { S.sent = null; S.queue = S.queue.filter((q) => !q.i); } S.out = 0; if (!host()) hello(); pause(false); return later();
  }
  if (m.k === 'tchau') { S.bye = true; S.stop?.abort(); return S.on.left?.(); }
  if (!S.other) return;
  if (m.k === 'build') { S.other.build = tidy(m.build); return S.on.lobby?.(); }
  if (m.k === 'denovo') { S.wants = true; return S.on.lobby?.(); }
  if (host()) { if (m.k === 'cmd') take(m); return; }
  if (m.k === 'sala') { S.choice = { phase: PHASES[m.phase] ? m.phase : 'meio', foe: FOES[m.foe] ? m.foe : 'midna' }; return S.on.lobby?.(); }
  if (m.k === 'foto') return open(m); if (m.k === 'muda') change(m);
}
export function choose(o) { Object.assign(S.choice, o); send({ k: 'sala', ...S.choice }); }
export function setBuild(b) { S.build = b; send({ k: 'build', build: b }); }
export const again = () => send({ k: 'denovo' });

// ---- anfitrião ----
// Monta a luta da Prova: dois heróis prontos, na mesma sala, contra `foe`. O simulador (tools/balanceamento/prova.mjs) também passa por aqui.
export function trial(builds, nicks, phase, foe) {
  const [a, b] = builds.map((x) => heroFor(fitPhase(x, phase))), g = joinParty(a, b); g.mode = 'dupla'; g.trial = foe; g.party.forEach((p, i) => Object.assign(p, { nick: nicks[i], dmg: 0 })); setG(g); setFL([]); setFX([]); setRolls([]);
  g.rooms = { '0,0': { t: 'fight', plan: PLAN[foe] || [foe], dim: foe === 'trio' ? [12, 9] : [10, 8], obs: ['4,1', '5,6', '8,2'], spikes: [], cleared: false, look: 0 } }; g.cur = '0,0'; return g;
}
export function enterTrial() { enter('0,0', 'w'); const [hp, atk] = EASE[G.trial] || [1, 1]; for (const e of G.es) { e.hp = e.max = Math.round(e.max * hp); e.atk = Math.max(1, Math.round(e.atk * atk)); } }
export function begin() {
  trial([S.build, S.other.build], [S.nick, S.other.nick], S.choice.phase, S.choice.foe);
  Object.assign(S, { queue: [], ev: [], sent: null, wants: false, ended: false, got: 0 }); forget(); wire.route = route; wire.tap = tap; enterTrial(); S.on.start?.(); later();
}
// O comando de quem está neste aparelho. Com o jogo livre, acontece na hora; no meio de uma ação do parceiro, entra na fila.
function route(c) {
  if (!S || S.inside || !G?.party) return false; if (S.paused || G.over) return true; if (!canAct(0)) { refuse(); return true; }
  if (G.turn === 'p' && !S.queue.length) { actAs(0); return false; } if (G.turn !== 'e') enqueue(0, c); return true;
}
const enqueue = (i, c, at) => { if (S.queue.filter((q) => q.i === i).length < 3) { S.queue.push({ i, c, at }); later(); return true; } return false; };
function take(m) {
  S.got++; const [name, ...a] = Array.isArray(m.c) ? m.c : []; if (!G?.party || S.paused || !Object.hasOwn(DO, name) || (VALID[name] && !VALID[name](...a)) || (!VALID[name] && a.length)) return later();
  if (!canAct(1) || G.turn === 'e') return later(); enqueue(1, [name, ...a], m); later();
}
function pump() {
  if (S.paused) return;
  while (G.turn === 'p' && !G.over && S.queue.length) {
    const { i, c: [name, ...a], at } = S.queue.shift(); if (!canAct(i)) continue; actAs(i);
    if (at) { if (Array.isArray(at.f) && at.f.length === 2 && at.f.every(unit)) G.face = [...at.f]; if (G.aim && Array.isArray(at.a) && at.a.every(Number.isInteger)) G.aim = [...at.a]; } // para onde o convidado está virado
    S.inside = true; try { DO[name](...a); } finally { S.inside = false; }
  }
  if (G.turn === 'p' && G.who !== 0) actAs(0); // em repouso, G é sempre a ficha de quem está neste aparelho: menus e mouse funcionam como sempre
}
function tap(kind, ...a) {
  if (!S || !G?.party) return; const his = S.inside && G.who === 1; later();
  if (kind === 'R') return; if (kind === 'snd' && PRIVATE.test(a[0])) { if (his) S.ev.push([kind, ...a]); return his ? false : undefined; }
  if (kind === 'toast') { if (G.who !== 1) return; S.ev.push([kind, ...a]); return false; }
  S.ev.push([kind, ...encodeEvent(a)]);
}
// Junta tudo o que aconteceu neste instante numa mensagem só.
function later() { if (S && host() && !S.timer) { const s = S; s.timer = setTimeout(() => { s.timer = 0; if (S === s && G?.party) { pump(); flush(); } }, 0); } }
function flush() {
  if (G.end && !S.ended) { S.ended = true; setTimeout(() => S?.on.end?.(), 900); }
  if (S.lost || S.paused) { S.ev = []; return; } const now = snapshot(G, rolls()), e = S.ev, got = S.got; S.ev = [];
  if (!S.sent) send({ k: 'foto', s: now, e, got }); else { const d = diff(S.sent, now); if (d.length || e.length || got !== S.told) send({ k: 'muda', d, e, got }); } S.sent = now; S.told = got;
}

// ---- convidado ----
function open(m) {
  const back = G?.guest && G.party && !G.over && m.s.g.t > 0; S.m = m.s; S.units = new Map(); S.out = 0; S.ended = false; S.wants = false; wire.route = ask; wire.tap = listen;
  setFL([]); setFX([]); setG({ guest: true, log: back ? G.log : [], modal: null, inv: [], stock: [], stealthArmed: false }); show(m.e); if (!back) meet(G.es.map((e) => e.kind || e.s)); S.on.start?.();
}
function change(m) { if (!S.m || !G?.guest) return; patch(S.m, m.d); S.out = Math.max(0, S.out - (m.got - (S.seen || 0))); S.seen = m.got; show(m.e); }
function show(events) {
  hydrate(G, S.m, S.units, 1); setRoom(S.m.room.dim); setRolls(decode(S.m.rolls, S.units).filter((r) => r.a)); S.dropped = false;
  S.playing = true; for (const [k, ...a] of events) play(k, a); S.playing = false; R();
  if (G.end && !S.ended) { S.ended = true; setTimeout(() => S?.on.end?.(), 900); }
}
function play(k, a) {
  if (k === 'log') { G.log.push(voice(...a)); if (G.log.length > 30) G.log.shift(); } else if (k === 'snd') snd(...a); else if (k === 'toast') toast(...a); else if (k === 'fl') fl(...a);
  else if (k === 'fx') { const o = decode(a[0], S.units); if (!['u', 'a', 'b'].some((f) => a[0][f] && !o[f])) fx(o); } // efeito de quem já saiu da tela: passa
}
function ask(c) {
  if (!S || !G?.party) return false; if (S.paused || G.over) return true; if (!canAct(1)) { refuse(); return true; } if (G.turn === 'e' || S.out >= (c[0] === 'anda' ? 2 : 4)) return true;
  S.out++; send({ k: 'cmd', c, f: G.face, a: G.aim }); return true;
}
// Fechar a prévia de uma carta (Esc, menu, botão direito) é da tela, sem comando próprio: aqui ela é percebida e avisada.
function listen(kind) { if (kind === 'R' && !S.playing && !S.dropped && S.m?.heroes[1].skillPreview && !G.skillPreview) { S.dropped = true; ask(['larga']); } }
