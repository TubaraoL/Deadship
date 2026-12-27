// Console amaldiçoado: o controle em pixel art, com L e R nas pontas, X e Y acima do B e do A, o orbe do turno e o fantasminha.
// O desenho vem pronto da folha css/hud/console.png (feita por tools/hud/hud.mjs); aqui ele é montado num canvas em pixels de arte e
// ampliado pelo CSS. Os botões de verdade são os <button data-k> transparentes por cima: input.js não sabe que o desenho mudou.
//   X = troca a carta escolhida, com a prévia dela (ou a poção, com a escolha de poção aberta)
//   Y = poção: o primeiro toque mostra qual, o segundo bebe
import { ATLAS, FIRE_FRAMES, LAYOUT } from '../art/hud-atlas.js';
import { usePotion } from '../combat.js';
import { CONFIG_MANA } from '../config.js';
import { toast } from './deck.js';
import { cardsLeft, tapCard } from '../skills.js';
import { snd } from '../sound.js';
import { G, attacksPerTurn, cardReady, heroMov, skillSlots } from '../state.js';
import { $ } from '../util.js';
import { V, target, verbOf } from '../vila.js';
import { R } from './hud.js';

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
// Letras de 3×5 das legendas, uma linha por texto de 15 pontos.
const FONT = { A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111', F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010', L: '100100100100111', M: '101111111101101', N: '110101101101101', O: '010101101101010', P: '110101110100100', R: '110101110101101', S: '011100010001110', T: '111010010010010', U: '101101101101111', V: '101101101101010', '0': '111101101101111', '1': '010110010010111', '2': '110001010100111', '3': '110001010001110', '4': '101101111001001', '5': '111100110001110', '6': '011100110101010', '7': '111001010010010', '8': '010101010101010', '9': '010101011001110', '×': '000101010101000' };
let cv = null, cx = null, sheet = null, lay = null, key = '', down = null, mood = 'calmo', moodUntil = 0, lastHp = null, lastFoes = 0;
let pick = null; // poção em escolha: null, 'hp' ou 'mp'

const put = (name, x, y) => { const [sx, sy, w, h] = ATLAS[name]; cx.drawImage(sheet, sx, sy, w, h, x, y, w, h); };
function glyphs(x, y, text, color, scale) {
  cx.fillStyle = color; let px = x;
  for (const ch of text.normalize('NFD')) {
    if (ch === '\u0303') { cx.fillRect(px - 4 * scale, y - 1, 1, 1); cx.fillRect(px - 4 * scale + 1, y - 2, 1, 1); cx.fillRect(px - 4 * scale + 2, y - 1, 1, 1); continue; } // til
    if (ch === '\u0327') { cx.fillRect(px - 4 * scale + 1, y + 5, 1, 1); continue; } // cedilha
    if (ch === '\u0301') { cx.fillRect(px - 4 * scale + 1, y - 1, 1, 1); cx.fillRect(px - 4 * scale + 2, y - 2, 1, 1); continue; } // agudo
    const g = FONT[ch]; if (g) for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) if (g[j * 3 + i] === '1') cx.fillRect(px + i * scale, y + j * scale, scale, scale);
    px += 4 * scale;
  }
}
const textWidth = (t, s = 1) => t.normalize('NFC').length * 4 * s - s;
function label(cxm, y, text, color, scale = 1) { const x = Math.round(cxm - textWidth(text, scale) / 2); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) glyphs(x + a, y + b, text, '#080412', scale); glyphs(x, y, text, color, scale); }

// ---- o que o console mostra agora ----
function view() {
  const combat = !!G && G.es.length > 0, max = combat ? heroMov() : 0, mov = !combat || G.blocked ? 0 : Math.max(0, Math.min(max, G.mvLeft)), atk = combat ? Math.max(0, G.attacksLeft) : 0, atkMax = combat ? Math.max(attacksPerTurn(), atk) : 0;
  return { combat, max, mov, atk, atkMax, blocked: combat && !!G.blocked, cards: combat ? cardsLeft() : 0, cardGone: combat && !cardsLeft(), allUsed: combat && !G.hand.skills.some(cardReady), atkGone: combat && atk <= 0, preview: combat && !!G.skillPreview, pots: G ? G.pots : { hp: 0, mp: 0 } };
}
// Humor do fantasminha. Os sustos e as festas duram um instante; o resto segue o jogo.
export function setMood(m, ms) { mood = m; moodUntil = performance.now() + ms; }
function readMood() {
  if (!G) return; const hp = G.h.hp, foes = G.es.length;
  if (lastHp != null && hp < lastHp) setMood('susto', 650); else if (lastFoes > 0 && !foes && hp > 0) setMood('festa', 2200);
  lastHp = hp; lastFoes = foes;
}
// O mesmo fantasminha mora na praça da vila: o desenho e o humor são estes.
const faces = {};
export function ghostFace() {
  if (!sheet || !sheet.complete || !sheet.naturalWidth) return null; const m = face(performance.now());
  if (!faces[m]) { const [x, y, w, h] = ATLAS['g_' + m], c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(sheet, x, y, w, h, 0, 0, w, h); faces[m] = c; }
  return faces[m];
}
function face(n) {
  if (n < moodUntil) return mood; if (!G) return n % 3600 < 160 ? 'pisca' : 'calmo';
  if (G.turn === 'e' && G.es.length) return 'dorme'; if (G.h.hp / G.h.max < 0.35) return 'medo';
  return n % 3600 < 160 ? 'pisca' : 'calmo';
}

function draw() {
  if (!cx || !sheet || !lay) return; const n = performance.now(), v = view(), W = lay.w, T = lay.topo, still = calm(), f = still ? 0 : Math.floor(n / 100) % FIRE_FRAMES;
  cx.clearRect(0, 0, lay.w, lay.h); put(`fogo${W}_${f}`, lay.fogo[0], T - 14);
  put(`L${W}_${down === 'sel' ? 1 : 0}`, 5, T); put(`R${W}_${down === 'start' ? 1 : 0}`, W - 5 - lay.ombro, T); put('corpo' + W, 0, 0);
  put(`pad${W}_${['up', 'down', 'left', 'right'].includes(down) ? down : ''}`, lay.pad[0] - 1, lay.pad[1] + T);
  const [ox, oy, r] = lay.orbe, x0 = ox - r - 3, y0 = oy + T - r - 3; put(`orbe${W}_vazio`, x0, y0);
  const fill = (name, part, side) => { // a metade enche de baixo para cima, com a superfície ondulando
    if (part <= 0) return; const [sx, sy, w] = ATLAS[name], hh = 2 * r - 3, top = part >= 1 ? 0 : Math.round(hh * (1 - part));
    for (let i = 0; i < w; i++) { const wave = part >= 1 || still ? 0 : Math.round(Math.sin(i * 0.8 + n / 260 + side) * 0.8), y = 5 + top + wave, h = 2 * r + 2 - y; if (h > 0) cx.drawImage(sheet, sx + i, sy + y, 1, h, x0 + i, y0 + y, 1, h); }
  };
  if (v.combat) {
    if (v.blocked) fill(`orbe${W}_preso`, 1, 0); else fill(`orbe${W}_mov`, v.max ? v.mov / v.max : 0, 0); fill(`orbe${W}_atk`, v.atkMax ? v.atk / v.atkMax : 0, 2);
    label(ox - r / 2 - 0.5, oy + T - 5, v.blocked ? '×' : String(v.mov), '#ffffff', 2); label(ox + r / 2 + 0.5, oy + T - 5, String(v.atk), '#ffffff', 2);
  }
  cx.fillStyle = '#ffffff'; for (const [a, b] of [[-9, -11], [-8, -12]]) cx.fillRect(ox + a, oy + T + b, 1, 1); // brilho do vidro
  const m = face(n), bob = still ? 0 : m === 'medo' ? 0 : m === 'festa' ? -Math.abs(Math.round(Math.sin(n / 110) * 3)) : m === 'dorme' ? Math.round(Math.sin(n / 700)) : Math.round(Math.sin(n / 420)), shake = m === 'medo' && !still ? Math.floor(n / 70) % 2 : 0;
  put('g_' + m, lay.ghost[0] - 1 + shake, lay.ghost[1] + T - 3 + bob);
  if (m === 'dorme') { const z = still ? 1 : Math.floor(n / 500) % 3; cx.fillStyle = '#b4f1ff'; for (let k = 0; k <= z; k++) { const X = lay.ghost[0] + 15 + k * 3, Y = lay.ghost[1] + T - k * 3; cx.fillRect(X, Y, 2, 1); cx.fillRect(X, Y + 1, 1, 1); cx.fillRect(X, Y + 2, 2, 1); } }
  const names = V && V.drill ? { X: 'TROCAR', Y: 'POÇÃO', B: 'CARTA', A: 'FALAR' } : V ? { X: '', Y: '', B: '', A: V.talk ? 'PASSAR' : target() ? verbOf(target().t).toUpperCase() : '' } : pick ? { X: pick === 'hp' ? 'MANA' : 'VIDA', Y: 'BEBER', B: 'CARTA', A: 'ATACAR' } : { X: 'TROCAR', Y: 'POÇÃO', B: v.allUsed ? 'USADAS' : v.cardGone ? 'SEM MP' : v.preview ? 'USAR' : 'CARTA', A: v.atkGone ? 'ATACOU' : 'ATACAR' };
  for (const k of ['X', 'Y', 'B', 'A']) {
    const [bx, by] = lay.bt[k], gone = V ? !names[k] : (k === 'B' && v.cardGone) || (k === 'A' && v.atkGone) || (k === 'X' && !pick && (!v.combat || v.cardGone)) || (k === 'Y' && !v.pots.hp && !v.pots.mp), lit = (k === 'B' && v.preview) || (k === 'Y' && pick);
    put(k + (down === k ? 1 : gone ? 2 : lit && (still || Math.floor(n / 260) % 3) ? 3 : 0), bx - 15, by + T - 14);
    label(bx, by + T + 15, names[k], gone ? '#7f789c' : lit ? '#ffffff' : '#b4f1ff');
  }
}

// ---- X e Y ----
// X: passa para a próxima carta da mão que dá para usar neste turno (nem usada, nem recarregando), já com a prévia. Com a escolha de poção aberta, alterna entre vida e mana.
export function swapCard() {
  if (!G || G.modal || G.turn !== 'p') return;
  if (pick) { const other = pick === 'hp' ? 'mp' : 'hp'; if (!G.pots[other]) { snd('ui-negado'); return toast('Poções', other === 'hp' ? 'Você não tem poção de vida.' : 'Você não tem poção de mana.'); } pick = other; return showPick(); }
  if (!G.es.length) { snd('ui-negado'); return toast('Cartas de ação', 'Só podem ser usadas em combate.'); }
  const n = skillSlots(), from = G.skillPreview ? (G.cardSel == null ? 0 : G.cardSel) : -1;
  for (let k = 1; k <= n; k++) { const i = (from + k + n) % n; if (cardReady(G.hand.skills[i])) { if (i === from) return; return tapCard(i); } }
}
const POTION = { hp: ['Poção de Vida', 'cura 40% da vida'], mp: ['Poção de Mana', `dá ${CONFIG_MANA.potion} de mana neste turno`] };
function showPick() { snd('pocao-escolhe'); const [n, d] = POTION[pick]; toast(`${n} ×${G.pots[pick]}`, `Y bebe: ${d}${G.es.length && pick === 'hp' ? ' e encerra o turno' : ''}. X troca de poção.`); sync(); }
export function potion() {
  if (!G || G.modal || G.turn !== 'p') return;
  if (pick) { const k = pick; pick = null; usePotion(k); return sync(); }
  if (!G.pots.hp && !G.pots.mp) { snd('ui-negado'); return toast('Poções', 'Você não tem nenhuma poção.'); }
  if (G.skillPreview) { G.skillPreview = false; R(); }
  pick = G.pots.hp && (G.h.hp < G.h.max || !G.pots.mp) ? 'hp' : 'mp'; showPick();
}
// Qualquer outro comando desiste da poção (input.js avisa antes de cada botão).
export function dropPick(k) { if (pick && k !== 'X' && k !== 'Y') { pick = null; sync(); } }

// ---- ligação com o jogo ----
function sync() { for (const [k, id] of [['hp', 'itemHP'], ['mp', 'itemMP']]) { const el = $(`#quickItems [data-k="${id}"]`); if (el) el.classList.toggle('pick', pick === k); } draw(); }
// O orbe é desenho: quem usa leitor de tela recebe o mesmo em palavras.
function describe() { const v = view(), text = !v.combat ? 'Fora de combate' : `Neste turno: ${v.blocked ? 'bloqueado, sem movimento' : v.mov + ' de movimento'}, ${v.atk} ataque${v.atk === 1 ? '' : 's'} e ${v.cards} carta${v.cards === 1 ? '' : 's'} de ação, com ${G.h.mp} de mana`; if (cv.getAttribute('aria-label') !== text) cv.setAttribute('aria-label', text); }
// Chamado por R(), a cada mudança do jogo.
export function paintConsole() { if (!cv) return; if (pick && (!G || G.modal || G.turn !== 'p' || !G.pots[pick])) pick = null; readMood(); describe(); sync(); }
function fit() { // 180 pixels de arte nas telas comuns; 160 nas estreitas. Cada pixel vale 2 na tela
  const W = Math.min(innerWidth, 520) < 360 ? 160 : 180; if (key === String(W)) return; key = String(W); lay = LAYOUT[W]; cv.width = lay.w; cv.height = lay.h;
  const gb = $('#gb'); gb.style.setProperty('--w', lay.w * 2 + 'px'); gb.style.setProperty('--h', lay.h * 2 + 'px');
  const at = (k, x, y, w, h) => { const b = gb.querySelector(`[data-k="${k}"]`); b.style.cssText = `left:${x * 2}px;top:${(y + lay.topo) * 2}px;width:${w * 2}px;height:${h * 2}px`; }, [px, py, s] = lay.pad;
  at('up', px + s - 4, py - 2, s + 8, s + 2); at('down', px + s - 4, py + 2 * s, s + 8, s + 5); at('left', px - 5, py + s - 4, s + 5, s + 8); at('right', px + 2 * s, py + s - 4, s + 5, s + 8); // a área do toque passa um pouco do desenho
  at('sel', 2, -4, lay.ombro + 6, 18); at('start', lay.w - 8 - lay.ombro, -4, lay.ombro + 6, 18); // terminam junto com o que aparece do botão, sem descer sobre o casco: senão quem mira no ▲ abre os itens, e no X pula o turno
  for (const k of 'XYBA') at(k, lay.bt[k][0] - 14, lay.bt[k][1] - 14, 28, 33);
  draw();
}
export function mountConsole() {
  const gb = $('#gb'); cv = $('#ctl'); cx = cv.getContext('2d');
  gb.addEventListener('pointerdown', (e) => { const b = e.target.closest('[data-k]'); if (!b) return; down = b.dataset.k; draw(); });
  for (const t of ['pointerup', 'pointercancel', 'blur']) addEventListener(t, () => { if (down) { down = null; draw(); } });
  sheet = new Image(); sheet.onload = () => { draw(); const g = $('#gira canvas'); if (g) g.getContext('2d').drawImage(sheet, ...ATLAS.g_susto, 0, 0, 18, 20); }; sheet.src = '/css/hud/console.png'; addEventListener('resize', fit); fit();
  setInterval(() => { if (!document.hidden && gb.offsetParent && !gb.classList.contains('sealOn')) draw(); }, 100);
}
