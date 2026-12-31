// As telas da partida em dupla: criar ou entrar na sala, escolher a luta, a placa do parceiro durante a luta, a espera e o resultado.
// As regras da partida ficam em duo.js. Aqui abrem dois jogos: os Pesadelos unidos (pela cama; screens/dream.js tem o que é só deles) e a
// Prova em dupla, que só o ateliê e /teste/dupla.html abrem.
import { drawHero, itemIconHTML, spriteURL } from '../art/canvas.js';
import { PHASES, fitPhase, suggest, tidy } from '../data/builds.js';
import { CARDS } from '../data/cards.js';
import { CLASSES, OPEN_CLASSES } from '../data/classes.js';
import { ITEM_BY_NAME, SLOTS } from '../data/items.js';
import { SUBS } from '../data/subclasses.js';
import { FOES, again, begin, choose, connect, leave, session, setBuild } from '../duo.js';
import { hostRoom, joinRoom } from '../net.js';
import { actAs, sheet, trip } from '../party.js';
import { change, readStore } from '../save.js';
import { snd } from '../sound.js';
import { G, setG } from '../state.js';
import { $ } from '../util.js';
import { PLAYER_NICK } from './nick.js';
import { R } from './hud.js';
import { askHTML, dreamEntry, dreamLobby, dreamOver, endText, giveUp, myBag } from './dream.js';
import { syncSeal } from './seal.js';
import { due } from '../trip.js';
import { V, closeVila } from '../vila.js';
import { backToVila, btn, closeWin, win } from './vila.js';

const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`), nick = () => PLAYER_NICK || 'Marujo';
let dream = false; // a sala é dos Pesadelos unidos?
let build = null, exit = null, waiting = null, wired = false; // minha build; para onde o Voltar leva; o AbortController da espera pelo amigo

// ---- criar ou entrar ----
export function openDream(back = null, error = '') { dream = true; exit = back; dreamEntry(error); }
export function openDuo(back = null) { dream = false; exit = back; build ||= pick(readStore().char); entry(); }
const pick = (cls) => { const id = OPEN_CLASSES.includes(cls) ? cls : 'warrior', saved = readStore().chars[id]?.build; return saved ? tidy(saved) : suggest(id, 'meio'); };
const seg = (act, list, now) => `<div class="seg">${list.map(([id, n]) => btn(act, n, { id, cls: id === now ? 'on' : '' })).join('')}</div>`;
// Um herói na sala: o rosto com o equipamento, a classe e o que ele leva.
function heroHTML(b, name, phase, tag = '') {
  const f = fitPhase(b, phase), main = CARDS[f.sub ? SUBS[f.sub].main : 'skill_' + f.cls];
  return `<div class="duoHero"><canvas width="96" height="96" data-hero='${JSON.stringify({ classId: f.cls, eq: Object.fromEntries(SLOTS.filter((s) => f.gear[s]).map((s) => [s, { n: f.gear[s] }])) })}'></canvas><b class="nk">${esc(name)}</b><small>${CLASSES[f.cls].n}${f.sub ? '<br>' + SUBS[f.sub].n : ''}</small><div class="kit">${[main, ...f.cards.map((c) => CARDS[c])].map((c) => `<i title="${c.n}">${c.ic}</i>`).join('')}</div><div class="kit">${SLOTS.filter((s) => f.gear[s]).map((s) => itemIconHTML(ITEM_BY_NAME[f.gear[s]])).join('')}</div>${tag}</div>`;
}
export function faces() { for (const c of document.querySelectorAll('#m [data-hero]')) { const x = c.getContext('2d'), h = JSON.parse(c.dataset.hero); x.imageSmoothingEnabled = false; for (const s in h.eq) h.eq[s] = ITEM_BY_NAME[h.eq[s].n]; drawHero(x, h, 12, 36, 48); } }
export const show = (html, acts, foot) => { win(html, acts, foot); faces(); };
const swap = (cls) => { build = pick(cls); change((s) => s); };
export const leaveRoom = () => { closeWin(); if (exit) exit(); };
export const codeHTML = () => `<div class="duoCode"><input id="duoIn" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCDE" aria-label="Código da sala">${btn('entra', 'Entrar')}</div><p><small>Os aparelhos se ligam direto: um fica sabendo o endereço IP do outro. Jogue com quem você conhece.</small></p>`;
export const codeKey = () => $('#duoIn')?.addEventListener('keydown', (e) => { if (e.key === 'Enter') enter(); });
function entry(error = '') {
  if (dream) return dreamEntry(error);
  show(`<h2>Prova em dupla</h2><p>Você e um amigo, cada um no seu aparelho, contra um chefe do navio.</p>${error ? `<p class="warn">${error}</p>` : ''}${seg('cls', OPEN_CLASSES.map((id) => [id, CLASSES[id].n]), build.cls)}<div class="duoPair one">${heroHTML(build, nick(), build.phase)}</div>
<p><small>É a build que você montou com o General Lisado, ou a sugerida por ele.</small></p>${btn('cria', 'Criar sala', { cls: 'prim' })}<p class="or"><small>ou entre na sala do seu amigo</small></p>${codeHTML()}${btn('volta', 'Voltar')}`, {
    cls: (id) => { swap(id); entry(); }, cria: create, entra: enter, volta: leaveRoom,
  }); codeKey();
}
const step = (title, text, acts = '') => show(`<h2>${title}</h2>${text}${acts}`, { cancela: () => { waiting?.abort(); entry(); }, copia: (code) => { navigator.clipboard?.writeText(code).then(() => { const b = $('#m [data-act="copia"]'); if (b) b.textContent = 'Copiado'; }).catch(() => {}); } });
export async function create() {
  const mine = (waiting = new AbortController()); step('Abrindo a sala', '<p>Um instante…</p>', btn('cancela', 'Cancelar'));
  await link('host', () => hostRoom({ signal: mine.signal, onCode: (c) => { if (!mine.signal.aborted) step('Sala aberta', `<p>Diga este código ao seu amigo:</p><div class="duoBig" aria-label="${[...c].join(' ')}">${c}</div><p><small>${dream ? 'Na cama dele, ele escolhe «Pesadelos unidos»' : 'Ele escolhe «Prova em dupla»'}, digita o código e entra. Vale por 10 minutos.</small></p><p class="dots">Esperando</p>`, btn('copia', 'Copiar código', { id: c }) + btn('cancela', 'Cancelar')); } }), mine);
}
export async function enter() {
  const code = $('#duoIn').value.trim().toUpperCase(); if (code.length !== 5) return $('#duoIn').focus();
  const mine = (waiting = new AbortController()); step('Entrando', `<p>Procurando a sala <b>${esc(code)}</b>…</p>`, btn('cancela', 'Cancelar')); await link('guest', () => joinRoom(code), mine, code);
}
async function link(role, open, mine, code) {
  try { const l = await open(); if (mine.signal.aborted) return l.close(); start(l, role); if (code && session()) session().code = code; } catch (e) {
    if (mine.signal.aborted || e.kind === 'desistiu') return; snd('ui-negado');
    entry(e.kind === 'conexao' ? 'Vocês se acharam, mas a ligação direta entre as duas redes não saiu. Tente com um dos dois em outra rede.' : esc(e.message));
  }
}

// ---- a sala de espera ----
export function start(l, role) {
  wire(); connect(l, role, { nick: nick(), build, bag: dream ? myBag() : null }, {
    ready: () => { snd('ui-confirma'); lobby(); }, lobby: () => { if (G?.party) return result(); lobby(); }, start: () => { closeWin(); if (V) closeVila(); R(); }, end: result, pause: paused, gaveUp: () => paused(true, true),
    left: () => gone(`${esc(session()?.other?.nick || 'Seu amigo')} saiu da partida.`), version: () => { leave(); entry('Os dois aparelhos estão com versões diferentes do jogo. Feche e abra o jogo nos dois.'); },
  });
}
function lobby() {
  if (dream) return dreamLobby();
  const s = session(), host = s.role === 'host', { phase, foe } = s.choice, P = PHASES[phase], ro = (list, now) => `<p><b class="ac">${list[now]}</b></p>`, own = (b) => (tidy(b).phase === phase ? '' : '<small class="sug">build sugerida</small>');
  show(`<h2>A dupla</h2><div class="duoPair">${heroHTML(s.build, s.nick, phase, own(s.build))}<b class="mais">+</b>${heroHTML(s.other.build, s.other.nick, phase, own(s.other.build))}</div>
<h3>Trocar meu herói</h3>${seg('cls', OPEN_CLASSES.map((id) => [id, CLASSES[id].n]), s.build.cls)}<h3>Força</h3>${host ? seg('fase', Object.entries(PHASES).map(([id, p]) => [id, p.n]), phase) : ro(Object.fromEntries(Object.entries(PHASES).map(([id, p]) => [id, p.n])), phase)}<p><small>Nível ${P.level}, D${P.die}, inimigos do andar ${P.floor}, com mais vida e força por serem dois.</small></p>
<h3>Contra quem?</h3>${host ? `<div class="duoFoes">${Object.entries(FOES).map(([id, n]) => btn('foe', `<img src="${spriteURL({ sala: 'marujo', trio: 'midna', capitao: 'capitao' }[id] || id)}" alt="">${n}`, { id, cls: id === foe ? 'on' : '' })).join('')}</div>` : ro(FOES, foe)}`, {
    cls: (id) => { swap(id); setBuild(build); lobby(); }, fase: (id) => { choose({ phase: id }); lobby(); }, foe: (id) => { choose({ foe: id }); lobby(); }, luta: () => { snd('ui-confirma'); begin(); }, sai: () => { leave(); entry(); },
  }, (host ? btn('luta', 'Começar a luta', { cls: 'prim' }) : `<p class="dots">${esc(s.other.nick)} escolhe a luta</p>`) + btn('sai', 'Sair da sala'));
}
function gone(text) {
  if (G?.end) return; if (dream) { const kept = !!G; quitDuo(); return dreamEntry(kept ? `${text} O pesadelo está guardado para vocês dois.` : text); }
  hideWait(); leave(); setG(null); $('#duo').hidden = true; show(`<h2>Fim da dupla</h2><p>${text}</p>${btn('ok', 'Voltar')}`, { ok: () => entry() }); }
export function quitDuo() { hideWait(); leave(); $('#duo').hidden = $('#duoAsk').hidden = true; if (dream) { closeWin(); if (G) backToVila('casa', 'cama'); return; } setG(null); closeWin(); entry(); }

// ---- durante a luta: a placa do parceiro e o aviso da vez ----
function wire() {
  if (wired) return; wired = true;
  // No meio de uma ação do parceiro, G é a ficha dele. Um clique em janela ou botão deste aparelho vale para a ficha daqui.
  let was = null; const rest = () => { if (was != null && G?.party && G.who === G.me) actAs(was); was = null; };
  addEventListener('click', () => { if (G?.party && session()?.role === 'host' && G.who !== G.me) { was = G.who; actAs(G.me); setTimeout(rest, 0); } }, true); addEventListener('click', rest);
}
const plate = (i) => {
  const p = G.party[i], h = sheet(i, 'h'), st = p.down ? 'caiu' : !G.es.length || /[cs]/.test(G.turn) ? '' : G.turn === 'e' ? 'espera' : G.done[i] ? 'encerrou' : 'joga';
  return `<canvas width="34" height="34"></canvas><div><b>${esc(p.nick || h.n)}</b><i class="bar"><i style="width:${Math.max(0, (h.hp / h.max) * 100)}%"></i></i><small><span>${Math.max(0, h.hp)}/${h.max}</span><em class="${st}">${{ caiu: 'caiu', espera: 'espera', encerrou: 'fim', joga: 'joga' }[st] || ''}</em></small></div>`;
};
let last = '';
export function paintDuo() {
  const el = $('#duo'); if (!el) return; if (!G?.party) { if (!el.hidden) { el.hidden = $('#duoAsk').hidden = true; last = ''; } return; } due(); syncSeal(); paintAsk(); const me = G.me, he = 1 - me, P = G.party, name = esc(P[he].nick || sheet(he, 'h').n);
  const [turn, tone] = G.over || (trip() && !G.es.length) ? ['', ''] : G.turn === 'c' ? [`Esperando ${name}`, 'wait'] : G.turn === 's' ? ['Selo da Fênix', 'go'] : G.turn === 'e' ? ['Vez dos inimigos', 'foes'] : P[me].down ? [`Você caiu · ${name} luta`, 'down'] : G.done[me] ? [`Esperando ${name}`, 'wait'] : [P[he].down ? 'Sua vez · só você de pé' : G.done[he] ? `Sua vez · ${name} já encerrou` : 'Sua vez', 'go'];
  const html = `<p class="turn ${tone}">${turn}</p><div class="pl mate${P[he].down ? ' down' : ''}">${plate(he)}</div>`; el.hidden = false; if (html === last) return; last = html; el.innerHTML = html;
  const x = el.querySelector('canvas').getContext('2d'); x.imageSmoothingEnabled = false; drawHero(x, { ...sheet(he, 'h'), look: null }, 1, 18, 32); // retrato de frente: a cabeça e o peito
}

// O que o parceiro pediu (uma porta, a cama, a escada, sair) e o que você pediu a ele.
let asked = '';
function paintAsk() { const box = $('#duoAsk'), html = askHTML(); box.hidden = !html; if (html !== asked) { asked = html; box.innerHTML = html; } }

// ---- a conexão parou ----
let ticking = null;
const hideWait = () => { clearInterval(ticking); ticking = null; $('#duoWait').hidden = true; };
export function paused(on, over = false) {
  const el = $('#duoWait'), s = session(); if (!on || !s) return hideWait(); const name = esc(s.other?.nick || 'seu amigo');
  el.innerHTML = `<div class="card"><h2>${over ? `${name} não voltou` : `Esperando ${name}`}</h2><p>${over ? 'A ligação entre os aparelhos não voltou em 2 minutos.' : 'A ligação caiu ou o outro aparelho parou. O jogo fica como está e continua sozinho quando ele voltar.'}${over && dream ? ' O pesadelo está guardado para vocês dois continuarem outro dia.' : ''}</p>${over ? '' : '<div class="duoBig small" id="duoClock"></div>'}<button type="button" data-w="sai">${dream ? 'Guardar e voltar à vila' : 'Encerrar a partida'}</button>${dream && G ? '<button type="button" data-w="acaba">Encerrar o pesadelo</button>' : ''}</div>`; el.hidden = false;
  const tie = (k, fn) => { const b = el.querySelector(`[data-w="${k}"]`); if (b) b.onclick = fn; }; tie('sai', quitDuo); clearInterval(ticking);
  tie('acaba', () => { clearInterval(ticking); el.innerHTML = `<div class="card"><h2>Encerrar o pesadelo?</h2><p>${endText(s.other?.nick || 'seu amigo')}</p><button type="button" data-w="sim">Encerrar</button><button type="button" data-w="nao">Voltar</button></div>`; tie('sim', () => { quitDuo(); giveUp(); }); tie('nao', () => paused(true, over || Date.now() - s.since > 120000)); }); // se ele voltar no meio disto, a janela se fecha e o jogo continua
  if (over) return;
  const tick = () => { const left = Math.max(0, 120 - Math.floor((Date.now() - s.since) / 1000)); $('#duoClock').textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`; }; tick(); ticking = setInterval(tick, 500);
}

// ---- o resultado ----
export function result() {
  if (trip()) return dreamOver();
  const s = session(), e = G?.end; if (!e) return; const host = !s || s.role === 'host', won = e.how === 'venceu', me = G.me, he = 1 - me, row = (n, a, b) => `<tr><td>${a}</td><th>${n}</th><td>${b}</td></tr>`, H = (i) => sheet(i, 'h'), P = G.party;
  actAs(me); G.modal = `<h2>${won ? 'Vocês venceram!' : 'Vocês caíram'}</h2><p><small>${FOES[G.trial] || ''} · ${e.turns} rodada${e.turns > 1 ? 's' : ''}</small></p><table class="duoEnd"><tr><td class="me">${esc(P[me].nick)}</td><th></th><td class="mate">${esc(P[he].nick)}</td></tr>${row('Dano', P[me].dmg || 0, P[he].dmg || 0)}${row('Vida', ...[me, he].map((i) => (P[i].down ? 'caiu' : `${Math.max(0, H(i).hp)}/${H(i).max}`)))}</table>
${host ? `${s?.wants ? `<p class="ac"><small>${esc(P[he].nick)} quer jogar de novo.</small></p>` : ''}<button data-sound="ui-confirma" onclick="duoGo('luta')">Lutar de novo</button><button onclick="duoGo('sala')">Trocar a luta ou o herói</button>` : `<button onclick="duoGo('pede')"${s?.asked === e ? ' disabled' : ''}>${s?.asked === e ? 'Pedido enviado' : 'Quero jogar de novo'}</button>`}<button onclick="duoGo('sai')">Sair</button>`;
  if (e.heard !== true) { e.heard = true; snd(won ? 'sala-limpa' : 'derrota'); } R();
}
export function duoGo(what) {
  const s = session(); if (what === 'sai' || !s) return quitDuo(); if (what === 'pede') { again(); s.asked = G.end; return result(); }
  if (what === 'luta') return begin(); setG(null); $('#duo').hidden = true; closeWin(); lobby(); choose({});
}
