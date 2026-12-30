// O painel dos dados, no canto de cima do tabuleiro: o rosto de cada um e o dado na forma real (D4 a D20). O dado gira, cai e mostra o
// resultado; o duelo anterior encolhe, desce e some. O que ele mostra vem de rolls.js.
import { ROLL_MS, SPIN_MS } from '../rolls.js';

const K = '#0b0b0f', WIDE = 94, TALL = 30, LAND_MS = 160; // tamanho de um duelo, em pontos de arte
const SHAPE = { 4: [[10, 0], [20, 18], [0, 18]], 6: [[1, 1], [19, 1], [19, 19], [1, 19]], 8: [[10, 0], [20, 10], [10, 20], [0, 10]], 12: [[10, 0], [20, 7], [16, 19], [4, 19], [0, 7]], 20: [[10, 0], [19, 5], [19, 15], [10, 20], [1, 15], [1, 5]] };
const TONE = { atk: ['#f4f4f4', '#b9c6dc', '#12161c'], def: ['#9cc8ff', '#5a8ad0', '#0d1a30'], gold: ['#ffe45a', '#d6901a', '#3a1e00'], bad: ['#ff5a4a', '#9a1e1a', '#ffffff'], off: ['#5c6070', '#3c4050', '#a4a8b4'] };
const TAG = { hit: '#ffe45a', hurt: '#ff8a74', gold: '#ffb52a', held: '#9cc8ff', miss: '#c8d0d8', free: '#7ae88a' };
const inside = (p, x, y) => { let ok = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [c, d] = p[j]; if ((b > y) !== (d > y) && x < ((c - a) * (y - b)) / (d - b) + a) ok = !ok; } return ok; };
const made = {};
// Um dado de `side` pontos: contorno preto, luz em cima à esquerda e sombra embaixo à direita.
function shape(faces, tone, side) {
  const key = [faces, tone, side].join(); if (made[key]) return made[key];
  const c = document.createElement('canvas'); c.width = c.height = side + 2;
  const g = c.getContext('2d'), p = SHAPE[faces].map(([x, y]) => [x * side / 20, y * side / 20]), [light, dark] = TONE[tone], on = (x, y) => inside(p, x + 0.5, y + 0.5);
  g.fillStyle = K; for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) if (on(x, y)) g.fillRect(x, y, 3, 3);
  for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) if (on(x, y)) { g.fillStyle = !on(x - 1, y) || !on(x, y - 1) ? (tone === 'off' ? '#70758a' : '#ffffff') : x + y > side * 1.25 ? dark : light; g.fillRect(x + 1, y + 1, 1, 1); }
  return (made[key] = c);
}
const ease = (p) => 1 - (1 - p) ** 3;
function write(cx, v, x, y, size, color) { cx.font = `${size}px 'Press Start 2P',monospace`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillStyle = color; cx.fillText(v, x, y); cx.textBaseline = 'alphabetic'; }
// `d` = { faces, rolls, pick, tone, first }: o dado que vale fica grande; os outros, pequenos e apagados, atrás. `first` = a cor enquanto gira.
function die(cx, x, y, d, t, lag) {
  const spin = t < SPIN_MS + lag, land = (t - SPIN_MS - lag) / LAND_MS, jump = spin ? Math.abs(Math.sin(t / 45)) * 4 : land < 1 ? Math.sin(land * Math.PI) * 3 : 0, face = (o, i) => (spin ? 1 + Math.floor(t / 40 + i * 3) % d.faces : o);
  let n = 0; d.rolls.forEach((o, i) => { if (i === d.pick) return; const ox = x + 11 + n * 5, oy = y + 9 - n++ * 8; cx.drawImage(shape(d.faces, 'off', 12), ox, oy, 14, 14); write(cx, face(o, i), ox + 7, oy + (d.faces === 4 ? 9.4 : 7.6), 3.6, TONE.off[2]); });
  const tone = spin ? d.first : d.tone; cx.save(); cx.translate(x + 11, y + 11 - jump); if (spin) cx.rotate(Math.sin(t / 50 + lag) * 0.22); cx.drawImage(shape(d.faces, tone, 20), -11, -11, 22, 22); cx.restore();
  write(cx, face(d.rolls[d.pick], d.pick), x + 11, y + (d.faces === 4 ? 14 : 11.4) - jump, 6.6, TONE[tone][2]);
  const p = (t - SPIN_MS - lag) / 500; if (tone === 'gold' && p < 1) for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, q = 11 + ease(p) * 8; cx.fillStyle = `rgba(255,228,90,${1 - p})`; cx.fillRect(x + 10 + Math.cos(a) * q, y + 10 + Math.sin(a) * q, 2, 2); }
}
// Golpe que não rola ataque (carta, jato, golpe em área): o símbolo dele no lugar do dado.
function badge(cx, x, y, ic) { cx.fillStyle = K; cx.fillRect(x + 3, y + 1, 16, 21); cx.fillStyle = '#ffd36b'; cx.fillRect(x + 4, y + 2, 14, 19); cx.fillStyle = '#1a1522'; cx.fillRect(x + 5, y + 3, 12, 17); cx.font = 'bold 10px monospace'; cx.textAlign = 'center'; cx.fillStyle = '#ffe9a0'; cx.fillText(ic, x + 11, y + 15); }
function portrait(cx, img, x, y, color) { cx.fillStyle = K; cx.fillRect(x, y, 20, 22); cx.fillStyle = color; cx.fillRect(x + 1, y + 1, 18, 20); cx.fillStyle = '#171225'; cx.fillRect(x + 2, y + 2, 16, 18); if (img) cx.drawImage(img, x + 2, y + 3, 16, 16); }
function duel(cx, r, t, face) {
  const side = (u, foe) => (foe ? '#b8322a' : '#2aa89a'), a = r.atk, d = r.def, done = SPIN_MS + 90;
  cx.fillStyle = K; cx.fillRect(1, 0, WIDE - 2, TALL); cx.fillRect(0, 1, WIDE, TALL - 2); cx.fillStyle = '#5a3aa8'; cx.fillRect(1, 1, WIDE - 2, TALL - 2); cx.fillStyle = '#140e26'; cx.fillRect(2, 2, WIDE - 4, TALL - 4);
  portrait(cx, face(r.a), 3, 4, side(r.a, r.foe));
  if (a) die(cx, 23, 2, { faces: a.die, rolls: a.rolls, pick: a.pick, first: 'atk', tone: a.crit ? 'gold' : a.miss || a.ok === false ? 'bad' : 'atk' }, t, 0); else badge(cx, 23, 4, r.ic);
  if (r.b) { portrait(cx, face(r.b), WIDE - 23, 4, side(r.b, !r.foe)); if (d && d.v) die(cx, WIDE - 45, 2, { faces: d.die, rolls: [d.v], pick: 0, first: 'def', tone: d.none ? 'bad' : 'def' }, t, 60); }
  if (t < done || !r.text) return; // o resultado cai numa etiqueta, embaixo do duelo
  const w = r.text.length * 5 + 8, x = (WIDE - w) / 2; cx.globalAlpha *= Math.min(1, (t - done) / 100); cx.fillStyle = K; cx.fillRect(x, TALL - 5, w, 12); cx.fillStyle = TAG[r.tone]; cx.fillRect(x + 1, TALL - 4, w - 2, 10); write(cx, r.text, WIDE / 2 + 0.5, TALL + 1.5, 5, K);
}
// Desenha os duelos de `list` (o último por cima) com o canto em (x, y) e `u` pixels por ponto. `face(unidade)` dá o rosto; `still` = sem movimento.
export function drawRolls(cx, list, x, y, u, n, face, still) {
  const last = list.at(-1); if (!last) return; const age = (r) => (still ? 9999 : n - r.t), out = (r) => Math.max(0, Math.min(1, (ROLL_MS - (n - r.t)) / 250)), old = list.length > 1 ? list[0] : null;
  const layer = (r, dx, dy, k, alpha) => { cx.save(); cx.imageSmoothingEnabled = false; cx.translate(x + dx * u, y + dy * u); cx.scale(u * k, u * k); cx.globalAlpha = alpha; duel(cx, r, age(r), face); cx.restore(); };
  if (old) { const q = ease(Math.min(1, age(last) / 160)); layer(old, 0, (TALL + 10) * q, 1 - 0.45 * q, 0.6 * out(old)); }
  const p = ease(Math.min(1, age(last) / 140)); layer(last, (p - 1) * 30, 0, 1, p * out(last));
}
