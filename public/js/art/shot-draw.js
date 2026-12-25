// Desenho de um projétil em voo e do choque no alvo, num canvas. Sem estado do jogo: o tabuleiro (render.js) e o ateliê usam os dois.
// As posições são o centro da casa, em pixels, com a casa de 40; cada pixel de arte vale 2,5.
import { SHOTS } from './projectiles.js';
import { P } from './sprites.js';

const SHOT_CELL = 40, SHOT_PX = 2.5, shotImages = {};
function shotFrames(id) {
  return shotImages[id] ||= SHOTS[id].frames.map((rows) => {
    const c = document.createElement('canvas'); c.width = c.height = rows.length; const x = c.getContext('2d');
    rows.forEach((row, j) => [...row].forEach((ch, i) => { if (P[ch]) { x.fillStyle = P[ch]; x.fillRect(i, j, 1, 1); } }));
    return c;
  });
}
function shotDot(cx, x, y, s, color) { cx.fillStyle = color; cx.fillRect(Math.round(x / SHOT_PX) * SHOT_PX - s / 2, Math.round(y / SHOT_PX) * SHOT_PX - s / 2, s, s); }
// O projétil `id` indo de `a` até `b`, na fração `p` do caminho. `ms` = tempo desde o disparo (troca os quadros); `fall` = cai do alto.
export function drawShot(cx, id, a, b, p, ms, fall = false) {
  if (p < 0 || p > 1) return;
  const S = SHOTS[id], g = S.big || 0, drop = fall || S.fall, from = drop ? [b[0] - (S.fall ? 70 : 24), b[1] - 120] : a, dx = b[0] - from[0], dy = b[1] - from[1], len = Math.hypot(dx, dy) || 1, arc = drop ? 0 : S.arc || 0;
  const at = (q) => [from[0] + dx * q, from[1] + dy * q - Math.sin(Math.PI * q) * arc];
  for (let n = 7 + g * 3, i = n; i >= 1; i--) { // rastro: quadradinhos que abrem e somem
    const q = p - 0.05 - i * 0.045; if (q < 0) continue;
    const o = at(q), k = i / n, open = Math.sin(i * 2.4 + Math.floor(q * 40)) * (2 + k * (5 + g * 4));
    cx.globalAlpha = 1 - k * 0.75; shotDot(cx, o[0] - (dy / len) * open, o[1] + (dx / len) * open, SHOT_PX * (k > 0.6 ? 1 : 2), P[S.trail[Math.min(S.trail.length - 1, Math.floor(k * S.trail.length))]]);
  }
  cx.globalAlpha = 1;
  const list = shotFrames(id), img = list[Math.floor(ms / 70) % list.length], s = SHOT_CELL * (img.width / 16) * (S.size || 1), o = at(p);
  const angle = S.spin ? (Math.floor(p * 9) * Math.PI) / 2 : arc ? 0 : Math.atan2(dy, dx);
  cx.save(); cx.translate(o[0], o[1]); cx.rotate(angle); if (!S.spin && Math.abs(angle) > Math.PI / 2 + 0.01) cx.scale(1, -1); // para a esquerda, vira sem ficar de cabeça para baixo
  cx.drawImage(img, -s / 2, -s / 2, s, s); cx.restore();
}
// O choque em `b`, na fração `t` da duração dele.
export function drawHit(cx, id, b, t) {
  if (t < 0 || t > 1) return;
  const S = SHOTS[id], g = S.big || 0, n = 8 + g * 5, r = 13 + g * 10, col = (i) => P[S.hit[i % S.hit.length]];
  if (t < 0.35) { cx.globalAlpha = 0.85; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const m = Math.abs(i) + Math.abs(j); if (m <= 2) shotDot(cx, b[0] + i * (4 + g * 2), b[1] + j * (4 + g * 2), 5 + g * 3, col(m > 1 ? 1 : 0)); } }
  for (let i = 0; i < n; i++) { const an = (i * 6.283) / n + (i % 2) * 0.3, d = r * (0.35 + Math.sqrt(t) * (i % 3 ? 1 : 0.7)); cx.globalAlpha = 1 - t * t; shotDot(cx, b[0] + Math.cos(an) * d, b[1] + Math.sin(an) * d, SHOT_PX * (t < 0.5 ? 2 : 1), col(i)); }
  cx.globalAlpha = 1;
}
