// O Fantasma do controle na praça: quebra a quarta parede, pergunta o aparelho, ensina os controles um botão por vez e depois alfineta em balões.
// Enquanto ele ensina, V.drill existe e input.js manda para drillPress() tudo o que for apertado. As falas ficam em data/ghost.js.
import { AT_LAST, BUBBLES, GHOST_LINES as L, POINT, RIGHT, STEPS, WRONG } from '../data/ghost.js';
import { guessKeys, setDevice, usesKeys } from '../device.js';
import { ACTIONS, keyLabel } from '../keys.js';
import { snd } from '../sound.js';
import { $, rnd } from '../util.js';
import { V, caption, endCaption, mark, talk, target, vilaBusy, walkFree } from '../vila.js';
import { setMood } from './console.js';
import { toast } from './deck.js';
import { btn, closeWin, win } from './vila.js';

const WHO = 'Fantasma', plural = (n) => (n === 1 ? '1 erro' : `${n} erros`);
const lines = (key) => L[key].map((t) => [WHO, t]);
const say = (key, done, values) => talk(lines(key), done, values);
// Sorteia sem repetir o último de cada lista.
const last = new Map();
const pick = (list) => { let i = rnd(list.length); if (list.length > 1 && i === last.get(list)) i = (i + 1) % list.length; last.set(list, i); return list[i]; };

// ---- conversa ----
const learning = () => V.vila.step === 'fantasma';
export function meetGhost() {
  if (learning() || !V.vila.fantasma) return say('oi', askDevice);
  talk([[WHO, pick(L.volta)]], menu);
}
function askDevice() {
  const pc = guessKeys(), b = (id, label, sure) => btn('usa', label + (sure ? ' <small>(meu palpite)</small>' : ''), { id });
  win(`<h2>O que você está usando?</h2>${b('pc', 'Computador', pc)}${b('cel', 'Celular ou tablet', !pc)}${btn('pula', 'Já sei jogar')}`, {
    usa: (id) => { closeWin(); setDevice(id); const keys = usesKeys(); say(id === 'pc' ? (keys ? 'pc' : 'pcNao') : keys ? 'celNao' : 'cel', () => say('comeca', startDrill)); },
    pula: () => { closeWin(); say('pula', () => win(`<h2>Pular o tutorial inteiro?</h2><p><small>Os modos abrem agora. Os moradores continuam por aí, se você tiver dúvidas.</small></p>${btn('sim', 'Pular tudo')}${btn('nao', 'Está bem, me ensine')}`, { sim: skip, nao: askDevice })); },
  });
}
function skip() {
  closeWin(); if (!learning()) return say('pulouLivre', () => mark({ fantasma: true, pulou: true }));
  say('pulou', () => { mark({ fantasma: true, pulou: true, step: 'livre' }); snd('vila-objetivo'); toast('Amuleto da Setealém', 'Se você cair no navio, ele traz você de volta à vila.'); });
}
function menu() {
  win(`<h2>Fantasma</h2>${btn('agora', 'O que eu faço agora?')}${btn('controles', 'Me ensine os controles de novo')}${btn('fecha', 'Fechar')}`, {
    agora: () => { closeWin(); say(L[V.vila.step] ? V.vila.step : 'livre'); }, controles: askDevice,
  });
}

// ---- os controles, um botão por vez ----
const BTN = { up: '▲', down: '▼', left: '◀', right: '▶', A: 'A', B: 'B', X: 'X', Y: 'Y', sel: 'L', start: 'R' };
const wanted = (s) => (s.id === 'anda' ? (usesKeys() ? ['up', 'left', 'down', 'right'].map(keyLabel).join(', ') : 'a cruz') : usesKeys() ? keyLabel(s.acts[0]) : BTN[s.btns[0]]);
const cap = (t) => t[0].toUpperCase() + t.slice(1);
const fill = (t, s, x) => t.replace(/(^|[.!?] )\{k\}/g, (_, a) => a + cap(wanted(s))).replaceAll('{k}', wanted(s)).replaceAll('{x}', x || '').replaceAll('{coisa}', usesKeys() ? 'teclado' : 'celular');
const ask = (d) => fill(d.list[d.i][d.mode], d.list[d.i]);
const show = (d, text) => caption(`${WHO} · ${d.i + 1} de ${d.list.length}`, text);
function startDrill() {
  const mode = usesKeys() ? 'pc' : 'cel', d = V.drill = { mode, list: STEPS.filter((s) => s[mode]), i: 0, miss: 0, total: 0, t: performance.now() };
  show(d, ask(d));
}
// Uma luz em cima do certo: o botão do console ou a tecla, desenhada grande.
function point(s) {
  clearPoint(); if (s && !usesKeys()) return s.btns.forEach((k) => $(`#gb [data-k="${k}"]`).classList.add('aponta'));
  if (s) { const el = $('#vlKey'); el.textContent = s.id === 'anda' ? ['up', 'left', 'down', 'right'].map(keyLabel).join(' ') : wanted(s); el.hidden = false; }
}
export function clearPoint() { document.querySelectorAll('#gb .aponta').forEach((b) => b.classList.remove('aponta')); $('#vlKey').hidden = true; }
// `button` vem do console; `act` e `key`, do teclado.
export function drillPress(button, act, key) {
  const d = V && V.drill; if (!d || !$('#m').hidden || performance.now() - d.t < 350) return; // o segundo toque de quem aperta duas vezes não conta
  const s = d.list[d.i], hit = button ? s.btns.includes(button) : s.acts.includes(act), move = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[button || act];
  if (hit) {
    if (s.id === 'anda' && move) walkFree(...move);
    snd('vila-treino'); setMood('festa', 1100); clearPoint(); const praise = pick(d.miss ? AT_LAST : RIGHT); d.i++; d.miss = 0; d.t = performance.now();
    return d.i < d.list.length ? show(d, `${praise} ${ask(d)}`) : finish(d, praise);
  }
  d.t = performance.now() - 200; d.miss++; d.total++; snd('ui-negado'); setMood('susto', 700);
  const x = button ? BTN[button] || button : act && ACTIONS.some((a) => a.id === act) ? keyLabel(act) : String(key || '?').replace('arrow', 'seta ').toUpperCase();
  if (d.miss >= 3) point(s); show(d, fill(pick(d.miss >= 3 && d.miss % 2 ? POINT : WRONG), s, x));
}
function finish(d, praise) {
  V.drill = null; endCaption(); clearPoint(); const first = learning(), n = d.total;
  talk([[WHO, praise], ...lines(n === 0 ? 'fim0' : n < 5 ? 'fim1' : 'fim2'), ...lines(first ? 'segue' : 'segueLivre')], () => mark({ fantasma: true, erros: n, ...(first ? { step: 'mercador' } : {}) }), { erros: plural(n) });
}

// ---- alfinetadas: um balão curto sobre a cabeça dele, só na praça e nunca durante uma conversa ----
let until = 0, next = 0, moved = 0, spot = '', fell = false, idled = false;
export const noteFall = () => { fell = true; };
function topic(n) {
  const v = V.vila, h = new Date().getHours(), pool = [];
  if (learning()) return BUBBLES.chama;
  if (fell) { fell = false; return BUBBLES.derrota; }
  if (n - moved > 20000 && !idled) { idled = true; return BUBBLES.parado; }
  if (BUBBLES[v.step]) pool.push(BUBBLES[v.step]);
  if (v.erros >= 5) pool.push(BUBBLES.torto); if (v.erros === 0) pool.push(BUBBLES.perfeito); if (v.pulou) pool.push(BUBBLES.pulou);
  if (h < 5) pool.push(BUBBLES.madrugada); else if (h < 9) pool.push(BUBBLES.manha);
  return pool.length && rnd(5) < 2 ? pool[rnd(pool.length)] : BUBBLES.geral;
}
// Chamada a cada quadro da vila, com a hora do quadro.
export function bubble(n) {
  const el = $('#vlBubble'), t = V.place === 'praca' && !vilaBusy() ? target() : null, on = V.place === 'praca' && !vilaBusy() && !(t && t.t === 'fantasma'), at = `${V.place},${V.x},${V.y}`;
  if (at !== spot) { spot = at; moved = n; idled = false; }
  if (!on) { until = 0; next = Math.max(next, n + 2500); } else if (n >= next) { el.textContent = pick(topic(n)).replace('{hora}', new Date().getHours()); until = n + 4800; next = n + (learning() ? 8000 : 12000); }
  const hide = !on || n >= until; if (el.hidden !== hide) el.hidden = hide;
}
