// O som do jogo: abre o áudio no primeiro toque, guarda os sons já prontos e toca pelo nome. As receitas ficam em data/sounds.js, as contas
// em synth.js e a janela de volume em screens/sound.js. Sem Web Audio (testes, simulador, navegador antigo), nada acontece e nada dá erro.
// O som nunca é a única pista: tudo que ele avisa também está na tela.
import { tapped, wire } from './wire.js';
import { HEAVY_CARDS, OWN_FLIGHT, OWN_HIT, SHOT_SOUNDS, SOUNDS } from './data/sounds.js';
import { SR, soundOf } from './synth.js';

const STORE = 'shipdeadSound', AC = globalThis.AudioContext || globalThis.webkitAudioContext;
const SAME = 3, MANY = { 'selo-para': 6, 'letra-fantasma': 8 }, GAP = 0.04, DETUNE = 0.06; // cópias do mesmo som ao mesmo tempo (os seis dados do Selo param quase juntos; o eco do Fantasma dura várias letras), intervalo mínimo entre elas (s) e quanto o tom varia
export const VOL_MAX = 10;
const clean = (raw) => { let s = null; try { s = JSON.parse(raw); } catch { /* guardado com defeito: vale o padrão */ } const vol = (k, std) => { const v = Number(s && s[k]); return s && s[k] != null && Number.isFinite(v) ? Math.min(VOL_MAX, Math.max(0, Math.round(v))) : std; }; return { on: !(s && s.on === false), fx: vol('fx', 7), amb: vol('amb', 5) }; };
export const readSound = clean;
let stored = null; try { stored = localStorage.getItem(STORE); } catch { /* sem armazenamento */ }
let set = clean(stored);
export const soundOn = () => set.on;
export const soundVol = (k = 'fx') => set[k]; // 'fx' (efeitos) ou 'amb' (ambiente)
export function setSound(patch) {
  set = clean(JSON.stringify({ ...set, ...patch })); try { localStorage.setItem(STORE, JSON.stringify(set)); } catch { /* vale só até fechar */ }
  if (gain) { gain.gain.setTargetAtTime(level('fx'), ctx.currentTime, 0.02); place.gain.setTargetAtTime(level('amb'), ctx.currentTime, 0.02); }
}
const level = (k) => (set.on ? (set[k] / VOL_MAX) ** 2 * 1.6 : 0); // ao quadrado: cada passo do volume soa do mesmo tamanho

let ctx = null, gain = null, place = null, opened = 0; // `gain` é a saída dos efeitos; `place`, a dos ambientes
const ready = {}, busy = {}; // sons já calculados e, por som, os instantes em que cada cópia começa e acaba
const store = (id, x) => { const b = ctx.createBuffer(1, x.length, SR); b.copyToChannel(x, 0); return ready[id] = b; };
const buffer = (id) => ready[id] || store(id, soundOf(SOUNDS[id])); // ainda não chegou do cálculo à parte: faz na hora
// O cálculo é feito à parte (sound-worker.js). Cenas e ambientes são longos: só quando chega a vez deles.
const LONG = /^(cena|amb|final|vila-nevoa)/, waiting = {}; let worker = null;
function prepare() {
  const ids = Object.keys(SOUNDS).filter((id) => !LONG.test(id)), slow = () => { worker = null; const next = () => { const id = ids.shift(); if (id) { buffer(id); setTimeout(next, 60); } }; next(); for (const id in waiting) want(id); };
  try {
    worker = new Worker(new URL('./sound-worker.js', import.meta.url), { type: 'module' }); worker.onerror = slow; worker.postMessage(ids);
    worker.onmessage = ({ data: { id, x } }) => { if (!ready[id]) store(id, x); const then = waiting[id]; delete waiting[id]; if (then) then(ready[id]); };
  } catch { slow(); }
}
// Pede um som longo e chama `then` quando ele fica pronto.
function want(id, then = waiting[id]) {
  if (ready[id]) { delete waiting[id]; return then(ready[id]); }
  const asked = waiting[id]; waiting[id] = then; if (worker) { if (!asked) worker.postMessage(id); } else setTimeout(() => { const f = waiting[id]; delete waiting[id]; if (f) f(buffer(id)); }, 30);
}
// O navegador só deixa tocar depois de um toque. No dedo, vale soltar (pointerup, touchend), não encostar; por isso estes ouvintes, à parte
// dos do console. Depois de uma ligação ou de voltar ao jogo, o toque seguinte também religa o que tiver parado.
function unlock() {
  if (!AC || document.hidden) return;
  if (!ctx) {
    try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch { /* só o Safari tem */ } // mudo junto com a chave do iPhone, e sem parar a música do jogador
    ctx = new AC(); gain = ctx.createGain(); gain.gain.value = level('fx'); place = ctx.createGain(); place.gain.value = level('amb');
    const limit = ctx.createDynamicsCompressor(); limit.threshold.value = -4; limit.knee.value = 4; limit.ratio.value = 12; limit.attack.value = 0.002; limit.release.value = 0.12; // vários golpes juntos não estouram
    gain.connect(limit).connect(ctx.destination); place.connect(ctx.destination); opened = performance.now(); // o ambiente fica fora do limitador: um golpe forte não o faz afundar
    setTimeout(prepare, 300);
  }
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
}
if (AC) {
  for (const t of ['pointerup', 'touchend', 'mousedown', 'keydown', 'click']) addEventListener(t, unlock, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => { if (ctx) (document.hidden ? ctx.suspend() : ctx.resume()).catch(() => {}); });
}
let lastAt = -1e9;
// Nada além de toque e passo começou nos últimos `ms`: o aviso e a janela genéricos só soam quando não há um som próprio no lugar.
export const hushed = (ms = 80) => performance.now() - lastAt > ms;
// Toca um som. `delay` em segundos; `rate` muda o tom (acima de 1, mais agudo e curto); `vol` multiplica o volume.
export function snd(id, { delay = 0, rate = 1, vol = 1 } = {}) {
  if (!wire.quiet && tapped('snd', id, { delay, rate, vol }) === false) return;
  if (!ctx || !set.on || !set.fx || !SOUNDS[id] || (ctx.state !== 'running' && performance.now() - opened > 600)) return; // parado: não acumula sons para tocar tudo na volta
  if (!/^(ui-toque|passo-|letra-)/.test(id)) lastAt = performance.now();
  const b = buffer(id), at = ctx.currentTime + delay, r = rate * (1 + (Math.random() * 2 - 1) * DETUNE), end = at + b.duration / r, list = busy[id] = (busy[id] || []).filter((p) => p[1] > ctx.currentTime);
  if (list.some((p) => Math.abs(p[0] - at) < GAP) || list.filter((p) => p[0] <= at && p[1] > at).length >= (MANY[id] || SAME)) return;
  list.push([at, end]);
  const s = ctx.createBufferSource(); s.buffer = b; s.playbackRate.value = r;
  if (vol !== 1) { const g = ctx.createGain(); g.gain.value = vol; s.connect(g).connect(gain); } else s.connect(gain);
  s.start(at);
}
// Um passo do herói, no chão `ground` ('madeira', 'mata' ou 'pedra'): quatro tons em rodízio, como dois pés. Correndo (125 a 165 ms por
// casa), o intervalo mínimo deixa um passo a cada duas casas; na luta (`slow`), é um por casa.
const FEET = [1, 0.9, 1.04, 0.88], STRIDE = 200; let foot = 0, lastStep = 0;
export function footstep(ground, slow = false) { const t = performance.now(); if (t - lastStep < (slow ? STRIDE / 2 : STRIDE)) return; lastStep = t; snd(`passo-${ground}`, { rate: FEET[foot++ % 4] }); }
// O som de um inimigo: 'ataque', 'ferido' ou 'morte', pelo desenho dele. As XABLAU!! usam os da irmã, mais graves e com fogo.
// Os monstros do navio de 29/12/2026 usam vozes já aprovadas, em outro tom, até ganharem as deles: [desenho emprestado, tom].
const BORROWED = { barrilMau: ['craca', 0.8], naufragado: ['craca', 0.7], atirador: ['canh', 1.15], rato: ['diabrete', 1.35], enxame: ['diabrete', 1.1], praga: ['casca', 0.7], sereia: ['casca', 1.3], papagaio: ['nayru', 1.4],
  onca: ['luna', 1.2], mula: ['luna', 0.85], colmeia: ['casca', 0.85], vespa: ['diabrete', 1.5], boitata: ['salamandra', 0.8], saci: ['diabrete', 1.2], curupira: ['casca', 1.2], maeOuro: ['nayru', 1.2] };
export function foeSnd(e, what, o = {}) {
  const lent = BORROWED[e.s]; if (lent) { const id = lent[0] + '-' + what; return snd(SOUNDS[id] ? id : 'inimigo-cai', { ...o, rate: lent[1] }); }
  const x = /X$/.test(e.s); snd(e.s.replace(/X$/, '') + '-' + what, { ...o, rate: x ? 0.84 : 1 });
  if (x && what === 'ataque') snd('camada-chama', { delay: (o.delay || 0) + 0.04, vol: 0.7 });
}
// As letras de uma fala: uma em cada três, com o timbre de quem fala e o tom balançando.
const VOICES = { 'Seu Oscar': 'mercador', 'Setealém': 'maga', 'Tião Bigorna': 'mercador', 'General Lisado': 'bardo', Fantasma: 'fantasma', Bardo: 'bardo', Assassino: 'assassino', Ladino: 'ladino', Dorma: 'dorma', '???': 'vesbend' }, SWAY = [1, 1.06, 0.95, 1.12, 1, 0.9, 1.02], HEROES = { Guerreiro: 0.82, Arqueiro: 1.15, Mago: 0.95, 'Tião Bigorna': 0.74, 'General Lisado': 0.8 };
const GHOST_SWAY = [1, 1.12, 0.94, 1.2, 1, 0.88, 1.06, 1.16, 0.96, 1.24, 1.04, 0.9, 1.1, 0.82]; // o Fantasma fala mais cantado que os outros
export function letter(who, i, every = 3) {
  if (i % every) return; const name = who || '', v = VOICES[name] || (/Vesbend/.test(name) ? 'vesbend' : /Minsay/.test(name) ? 'minsay' : 'narracao');
  snd(`letra-${v}`, { rate: (v === 'fantasma' ? GHOST_SWAY[Math.floor(i / every) % 14] : SWAY[Math.floor(i / every) % 7]) * (HEROES[name] || 1) });
}
// O som de uma cena: um por vez, e some em 0,2 s quando ela é pulada (`cue(null)`).
let scene = null, sceneId = null;
export function cue(id, { layer = null, delay = 0 } = {}) {
  if (scene) { scene.g.gain.setTargetAtTime(0, ctx.currentTime, 0.06); scene.s.stop(ctx.currentTime + 0.4); scene = null; } if (sceneId) delete ready[sceneId]; sceneId = null;
  if (!id || !ctx || !set.on || !set.fx || !SOUNDS[id]) return; sceneId = id; const asked = performance.now();
  want(id, (b) => {
    if (sceneId !== id) return; const late = (performance.now() - asked) / 1000, s = ctx.createBufferSource(), g = ctx.createGain(); if (late > 1.2) return; // chegou tarde demais para a imagem
    s.buffer = b; s.connect(g).connect(gain); s.start(ctx.currentTime + Math.max(0, delay - late), Math.max(0, late - delay)); scene = { s, g }; s.onended = () => { if (scene && scene.s === s) scene = null; }; if (layer) snd(layer, { delay: 0.2 });
  });
}
// O ambiente do lugar, em laço. Trocar de um para outro leva cerca de um segundo.
let amb = { id: null };
export function ambience(id, vol = 1) {
  if (!ctx || ctx.state !== 'running') return; if (!set.on || !set.amb || !SOUNDS[id]) id = null;
  if (amb.id === id) { if (amb.g && amb.vol !== vol) { amb.vol = vol; amb.g.gain.setTargetAtTime(vol, ctx.currentTime, 0.4); } return; }
  const old = amb; if (old.g) { old.g.gain.setTargetAtTime(0, ctx.currentTime, 0.35); old.s.stop(ctx.currentTime + 2); } if (old.id) delete ready[old.id]; // 2 MB cada um: só o atual fica
  amb = { id, vol }; if (!id) return; const mine = amb;
  want(id, (b) => {
    if (amb !== mine) return; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.loop = true; g.gain.value = 0;
    s.connect(g).connect(place); s.start(); g.gain.setTargetAtTime(mine.vol, ctx.currentTime, 0.4); Object.assign(mine, { s, g });
  });
}
// O som de cada efeito visual (render.js), no mesmo instante dele. Os dados ficam mudos: o autor tirou o som deles, que abafava os golpes. O golpe entra no meio da investida, quando o corpo encosta.
export function fxSound(o) {
  const at = (o.delay || 0) / 1000;
  if (o.k === 'slash') { const heavy = HEAVY_CARDS[o.card]; if (heavy) snd('mag-golpe', { delay: at + 0.15, rate: heavy }); else if (!o.crit && !OWN_HIT.has(o.card)) snd('golpe-corte', { delay: at + 0.09 }); }
  else if (o.k === 'lunge') snd('golpe-investe', { delay: at });
  else if (o.k === 'ghost') { if (o.s !== 'lobo') snd('inimigo-cai', { delay: at + 0.15 }); }
  else if (o.k === 'portal') snd('portal', { delay: at + 0.1 });
  else if (o.k === 'proj' || o.k === 'hit') { const s = SHOT_SOUNDS[o.id]; if (s && !o.mute && !OWN_FLIGHT.has(o.card)) snd(s[o.k === 'proj' ? 0 : 1], { delay: Math.max(0, at - (o.k === 'hit' && s[4] || 0)), rate: s[2], vol: s[3] }); }
}
// Todo botão da página soa igual, ou como diz o `data-sound` dele. Ficam de fora o console, as poções e as cartas, que têm os seus.
if (AC) document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('button,[role="button"]'); if (b && !b.disabled && !b.closest('#gb,#quickItems,#pcCards,[data-act="tap"],[data-quiet]')) snd(b.dataset.sound || 'ui-toque'); }, true);
