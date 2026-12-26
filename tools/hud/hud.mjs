// Desenha as peças da HUD amaldiçoada em pixel art e grava em public/css/hud/ (folha do console, molduras) e a tabela de
// posições em public/js/art/hud-atlas.js. Usa a biblioteca da skill codixel, como tools/cenas/cenas.mjs.
//   node tools/hud/hud.mjs            gera os arquivos do jogo
//   node tools/hud/hud.mjs --previa   gera também uma folha para conferir em tools/hud/previa.png (fora do git)
// Grade do console: 180×96 pixels de arte (160×96 em telas estreitas), mais 14 linhas em cima para as chamas. Cada pixel vale 2 na tela.
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const P = createRequire(import.meta.url)(process.env.CODIXEL || join(homedir(), '.claude/skills/codixel/core/pixel.js'));
const col = P.col; P.col = (c) => (typeof c === 'string' ? col([1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))) : col(c));
const raiz = fileURLToPath(new URL('../../', import.meta.url)), TOPO = 14, ALTURA = 96 + TOPO;

// ---- paleta: roxo do casco, azul fantasma, verde-água do movimento, roxo vivo do ataque ----
const R = ['#080412', '#140a2a', '#221245', '#341c68', '#4b2a94', '#6a3fc4', '#8f63ea', '#bb97ff'];
const B = ['#06142e', '#0b2f66', '#1466b8', '#1fa3f5', '#5fd4ff', '#b4f1ff', '#ffffff'];
const AGUA = ['#063431', '#0d6b61', '#1fb99c', '#62efcb', '#d2fff2'];
const ROXO = ['#2a0a4a', '#6a1fb0', '#a23bf0', '#cf7bff', '#f6d4ff'];
const RAMPAS = { X: [B[0], B[1], B[2], B[3], B[5]], Y: ['#1c1450', '#5a55a8', '#a9b4ec', '#e6f3ff', '#ffffff'], B: ['#04304a', '#0a76b0', '#1fb4f5', '#7be4ff', '#ffffff'], A: ROXO, gasto: ['#0c0916', '#211c33', '#373150', '#524b6e', '#6d668a'] };
const LAY = {
  180: { w: 180, ombro: 58, pad: [9, 28, 20], orbe: [93, 50, 19], ghost: [86, 76], grade: [107, 82], bt: { X: [132, 32], Y: [161, 29], B: [132, 65], A: [161, 62] }, fogo: [60, 121], pingos: [[65, 4], [72, 7], [89, 5], [100, 4], [107, 8]] },
  160: { w: 160, ombro: 52, pad: [6, 32, 18], orbe: [80, 50, 17], ghost: [73, 74], grade: [89, 82], bt: { X: [113, 32], Y: [142, 29], B: [113, 65], A: [142, 62] }, fogo: [54, 106], pingos: [[59, 4], [66, 7], [79, 5], [88, 4], [95, 8]] },
};
const novo = (w, h) => new P.Buf(w, h);

// ---- console ----
function casco(b, L) {
  const x0 = 2, x1 = L.w - 3, y0 = TOPO + 13, y1 = TOPO + 94, rad = [9, 9, 34, 13];
  const dentro = (x, y, g = 0) => {
    const X0 = x0 + g, X1 = x1 - g, Y0 = y0 + g, Y1 = y1 - g; if (x < X0 || x > X1 || y < Y0 || y > Y1) return false;
    const c = (cx, cy, r) => Math.hypot(x - cx, y - cy) <= r + 0.3, r = rad.map((v) => Math.max(1, v - g));
    if (x < X0 + r[0] && y < Y0 + r[0]) return c(X0 + r[0], Y0 + r[0], r[0]); if (x > X1 - r[1] && y < Y0 + r[1]) return c(X1 - r[1], Y0 + r[1], r[1]);
    if (x > X1 - r[2] && y > Y1 - r[2]) return c(X1 - r[2], Y1 - r[2], r[2]); if (x < X0 + r[3] && y > Y1 - r[3]) return c(X0 + r[3], Y1 - r[3], r[3]); return true;
  };
  for (let y = y0 - 1; y <= y1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) {
    if (!dentro(x, y)) continue; let c;
    if (!dentro(x, y, 1)) c = R[0]; else if (!dentro(x, y, 3)) c = !dentro(x - 3, y - 3) || !dentro(x, y - 3) ? R[6] : R[3]; else if (!dentro(x, y, 4)) c = R[0];
    else { const v = 0.62 - (0.5 * (y - y0)) / (y1 - y0) - (0.1 * (x - x0)) / (x1 - x0) + 0.16 * (P.fbm(x * 0.045, y * 0.07, 3) - 0.5); c = R[2 + P.band(P.clamp(v), 3, x, y, 0.1)]; }
    b.pset(x, y, c);
  }
  return dentro;
}
function rachadura(b, pts, dentro) {
  const cells = []; for (let i = 0; i < pts.length - 1; i++) { const [a, c] = pts[i], [d, e] = pts[i + 1], n = Math.max(Math.abs(d - a), Math.abs(e - c)); for (let k = 0; k <= n; k++) cells.push([Math.round(a + ((d - a) * k) / n), Math.round(c + ((e - c) * k) / n) + TOPO]); }
  for (const [x, y] of cells) for (const [p, q] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (dentro(x + p, y + q, 4)) b.pset(x + p, y + q, B[2]);
  cells.forEach(([x, y], i) => { if (dentro(x, y)) b.pset(x, y, i < cells.length * 0.4 ? B[6] : i < cells.length * 0.75 ? B[5] : B[4]); });
}
const contorno = (b, x, y, t, c, s = 1) => { for (const [p, q] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) P.text(b, x + p, y + q, t, R[0], s); P.text(b, x, y, t, c, s); };
function corpo(L) {
  const b = novo(L.w, ALTURA), d = casco(b, L), W = L.w, [ox, oy] = L.orbe;
  rachadura(b, [[2, 80], [9, 84], [13, 83], [19, 89], [26, 87], [33, 91]], d); rachadura(b, [[13, 83], [16, 79]], d); rachadura(b, [[W - 2, 48], [W - 7, 52], [W - 5, 57], [W - 10, 61]], d);
  rachadura(b, [[W - 22, 93], [W - 28, 88], [W - 33, 90], [W - 39, 85]], d); rachadura(b, [[3, 30], [7, 27], [8, 22], [13, 19]], d); rachadura(b, [[W - 61, 14], [W - 64, 19], [W - 61, 23], [W - 65, 28], [W - 63, 33]].map(([x, y]) => [W === 160 ? x + 2 : x, y]), d);
  for (let x = L.fogo[0] + 3; x < L.fogo[1] - 2; x++) { b.pset(x, TOPO + 13, B[5]); b.pset(x, TOPO + 14, P.noise(x * 0.4, 2, 1) > 0.45 ? B[4] : B[3]); }
  for (const [x, l] of L.pingos) { for (let k = 0; k < l; k++) { b.pset(x, TOPO + 14 + k, k < l - 2 ? B[4] : B[5]); if (k < l * 0.5) b.pset(x + 1, TOPO + 14 + k, B[3]); } b.pset(x, TOPO + 14 + l, B[6]); b.pset(x + 1, TOPO + 13 + l, B[4]); }
  for (let k = 0; k < 4; k++) for (let m = 0; m < 7; m++) { const x = L.grade[0] + k * 4 - Math.floor(m / 2) + 3; b.pset(x, L.grade[1] + TOPO + m, R[0]); b.pset(x + 1, L.grade[1] + TOPO + m, R[4]); }
  const r = L.orbe[2]; b.blob(ox, oy + TOPO + 2, r + 2, R[0]); contorno(b, ox - r, oy + TOPO - 27 + (19 - r), 'MOV', AGUA[3]); contorno(b, ox + 8, oy + TOPO - 27 + (19 - r), 'ATQ', '#f0a8ff');
  return b;
}
function ombro(L, esq, baixo) {
  const w = L.ombro, h = 20, b = novo(w, h + 1), y0 = baixo ? 3 : 0;
  const d = (X, Y, g = 0) => { const a = g, c = w - 1 - g, t = y0 + g; if (X < a || X > c || Y < t || Y > h) return false; const ro = Math.max(1, 12 - g), ri = Math.max(1, 4 - g), l = esq ? ro : ri, q = esq ? ri : ro; if (X < a + l && Y < t + l) return Math.hypot(X - a - l, Y - t - l) <= l + 0.3; if (X > c - q && Y < t + q) return Math.hypot(X - c + q, Y - t - q) <= q + 0.3; return true; };
  for (let Y = y0; Y <= h; Y++) for (let X = 0; X < w; X++) { if (!d(X, Y)) continue; let c; if (!d(X, Y, 1)) c = R[0]; else if (!d(X, Y, 2)) c = Y < y0 + 7 ? (baixo ? B[3] : B[5]) : B[3]; else c = [B[1], B[2], B[3]][P.band(P.clamp((baixo ? 0.7 : 1) - (Y - y0) / 14), 3, X, Y, 0.2)]; b.pset(X, Y, c); }
  // «PULAR TURNO» com espaços normais não cabe: os vãos entre as palavras encolhem. Só as 13 linhas de cima aparecem; o casco cobre o resto.
  const partes = esq ? ['L', 'EQUIP'] : ['PULAR', 'TURNO', 'R'], vaos = esq ? [8] : w > 55 ? [3, 5] : [2, 3], larg = partes.map((t) => P.textWidth(t)); let x = Math.round((w - larg.reduce((a, c) => a + c, 0) - vaos.reduce((a, c) => a + c, 0)) / 2) - (esq ? 0 : 1);
  partes.forEach((t, k) => { P.text(b, x, y0 + 6, t, B[0]); P.text(b, x, y0 + 5, t, B[6]); x += larg[k] + (vaos[k] || 0); });
  return b;
}
function direcional(L, aperta) {
  const s = L.pad[2], n = 3 * s, b = novo(n + 2, n + 4), x = 1, y = 0;
  const d = (X, Y, g = 0) => { const q = (a, t, c, e) => X >= a + g && X < c - g && Y >= t + g && Y < e - g && !((X === a + g || X === c - g - 1) && (Y === t + g || Y === e - g - 1)); return q(x + s, y, x + 2 * s, y + n) || q(x, y + s, x + n, y + 2 * s); };
  for (let Y = 0; Y < n + 4; Y++) for (let X = 0; X < n + 2; X++) if (d(X, Y - 3) && !d(X, Y)) b.pset(X, Y, R[0]);
  const zona = (X, Y) => (aperta === 'up' ? Y < y + s : aperta === 'down' ? Y >= y + 2 * s : aperta === 'left' ? X < x + s : aperta === 'right' ? X >= x + 2 * s : false);
  for (let Y = y; Y < y + n; Y++) for (let X = x; X < x + n; X++) { if (!d(X, Y)) continue; const z = zona(X, Y); let c; if (!d(X, Y, 1)) c = R[0]; else if (!d(X - 1, Y - 1, 1) || !d(X, Y - 1, 1)) c = z ? R[4] : R[7]; else if (!d(X + 1, Y + 1, 1) || !d(X, Y + 1, 1)) c = z ? R[5] : R[3]; else { const v = 0.75 - (0.45 * (X - x + Y - y)) / (2 * n); c = (z ? [R[2], R[3], R[4]] : [R[4], R[5], R[6]])[P.band(P.clamp(v), 3, X, Y, 0.2)]; } b.pset(X, Y, c); }
  const m = n / 2, cx = x + m, cy = y + m; b.blob(cx, cy, 7, R[3]); b.ring(cx, cy, 6, 1, R[2]); b.blob(cx, cy, 4, R[4]); b.blob(cx, cy, 2, B[3]); b.pset(cx - 1, cy - 1, B[6]);
  const seta = (ax, ay, dx, dy, on) => { for (const sombra of [1, 0]) for (let k = 0; k < 6; k++) for (let q = -k; q <= k; q++) { const X = ax + (dx ? -dx * k : q), Y = ay + (dy ? -dy * k : q); b.pset(X, Y + sombra, sombra ? R[1] : on ? B[6] : k < 2 ? B[6] : k < 4 ? B[5] : B[4]); } };
  seta(x + m, y + 6, 0, -1, aperta === 'up'); seta(x + m, y + n - 8, 0, 1, aperta === 'down'); seta(x + 6, y + m, -1, 0, aperta === 'left'); seta(x + n - 7, y + m, 1, 0, aperta === 'right'); return b;
}
const LETRA = { X: ['1000001', '1100011', '0110110', '0011100', '0110110', '1100011', '1000001'], Y: ['1100011', '1100011', '0110110', '0011100', '0011100', '0011100', '0011100'], B: ['1111110', '1100011', '1100011', '1111110', '1100011', '1100011', '1111110'], A: ['0011100', '0110110', '1100011', '1100011', '1111111', '1100011', '1100011'] };
// estado: 0 solto, 1 apertado, 2 gasto, 3 aceso (prévia aberta). Quadro de 30×31, com o centro em (15, 14).
function botao(ch, estado) {
  const b = novo(30, 31), r = 11, cx = 15, cy = 14, d = estado === 1 ? 2 : 0, rampa = estado === 2 ? RAMPAS.gasto : RAMPAS[ch];
  b.blob(cx, cy + 3, r + 0.4, R[0]); if (estado === 3) { b.ring(cx, cy, r + 0.6, 1, B[5]); b.ring(cx, cy, r + 1.6, 1, B[3], 0.5); }
  b.blob(cx, cy + d, r + 0.2, R[0]);
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const q = Math.hypot(x + 0.5, y + 0.5); if (q > r - 0.8) continue; b.pset(cx + x, cy + y + d, q > r - 1.6 ? (x + y < 0 ? rampa[4] : rampa[1]) : rampa[1 + P.band(P.clamp((estado === 1 ? 0.85 : 1) - Math.hypot(x + 4.5, y + 5) / 17), 3, cx + x, cy + y, 0.22)]); }
  if (estado !== 2) { b.pset(cx - 5, cy - 6 + d, B[6]); b.pset(cx - 4, cy - 7 + d, B[6]); b.pset(cx - 6, cy - 5 + d, rampa[4]); }
  for (const s of [1, 0]) LETRA[ch].forEach((l, j) => [...l].forEach((v, i) => { if (v === '1') b.pset(cx - 3 + i, cy - 3 + j + d + s, s ? rampa[0] : estado === 2 ? rampa[4] : B[6]); })); return b;
}
// tipo: 'vazio' (a moldura e o vidro apagado), 'mov', 'atk' ou 'preso' (só o líquido da metade, para o jogo cortar pela altura)
function orbe(r, tipo) {
  const b = novo(2 * r + 6, 2 * r + 6), cx = r + 3, cy = r + 3, rampa = { mov: AGUA.slice(1), atk: ROXO.slice(1), preso: ['#4a0f2a', '#a01f4a', '#ff4f78', '#ffc0cc'] }[tipo];
  if (!rampa) { b.blob(cx, cy, r + 1.4, R[0]); for (let y = -r - 1; y <= r + 1; y++) for (let x = -r - 1; x <= r + 1; x++) { const q = Math.hypot(x + 0.5, y + 0.5); if (q > r - 1.4 && q < r + 0.7) b.pset(cx + x, cy + y, x + y < -6 ? B[5] : x + y < 8 ? R[6] : R[4]); } }
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const q = Math.hypot(x + 0.5, y + 0.5); if (q > r - 2) continue; if (x === 0 || x === -1) { if (!rampa) b.pset(cx + x, cy + y, R[0]); continue; } const esq = x < 0; if (rampa && esq !== (tipo !== 'atk')) continue; b.pset(cx + x, cy + y, rampa ? rampa[P.band(P.clamp(0.72 - Math.hypot(x + (esq ? 11 : -9), y + 3) / 26), 4, cx + x, cy + y, 0.2)] : P.bt(cx + x, cy + y) < 0.12 && q > 10 ? R[2] : R[1]); }
  return b;
}
// ---- fantasminha pirata: 16×16, um quadro por humor ----
const CORPO = ['....pppppp......', '...pprppppp.....', '..pppwwpwppp....', '.pppppppppppp...', 'aawwwwwwwwwwaa..', '.awwwwwwwwwwa...', '..wwwwwwwwwwa...', '.awwwwwwwwwwa...', '.awwwwwwwwwwa...', 'aawwwwwwwwwwaa..', 'awwwwwwwwwwwwa..', '.awwwwwwwwwba...', '.awwawwwawwba...', '.aba.aba.aba....', '................', '................'];
const ROSTO = { // [linha, coluna, letra] por cima do corpo; o tapa-olho fica sempre
  calmo: ['5kkkwwkkw', '6kkkwwbkw', '7wkkwwkkw', '9wwwkkkkw'], pisca: ['5kkkwwwww', '6kkkwwwww', '7wkkwwkkk', '9wwwkkkkw'], dorme: ['5kkkwwwww', '6kkkwwwww', '7wkkwwkkk', '9wwwwkkww'],
  medo: ['5kkkwkkkw', '6kkkwkbkw', '7wkkwkkkw', '9wwkkkkww', 'awwkrrkww'], susto: ['5kkkwkkkw', '6kkkwkbkw', '7wkkwkkkw', '9wwwkkwww', 'awwwkkwww'], festa: ['5kkkwwkww', '6kkkwkwkw', '7wkkwwwww', '8wwkkkkkw', '9wwwkrkww'],
};
function fantasma(humor, dy = 0) {
  const b = novo(18, 20), g = CORPO.map((l) => [...l]); for (const f of ROSTO[humor]) { const y = parseInt(f[0], 16); [...f.slice(1)].forEach((c, i) => { if (g[y][3 + i] !== '.') g[y][3 + i] = c; }); }
  const cor = { a: B[3], w: B[6], k: R[0], b: B[5], p: R[5], r: humor === 'medo' || humor === 'festa' ? '#ff5d8f' : R[7] }, ink = (i, j) => (g[j] || [])[i] && g[j][i] !== '.';
  for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) if (ink(i, j)) for (const [p, q] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!ink(i + p, j + q)) b.pset(i + p + 1, j + q + 3 + dy, R[0]);
  g.forEach((l, j) => l.forEach((c, i) => { if (cor[c]) b.pset(i + 1, j + 3 + dy, j < 4 && c === 'r' ? R[7] : cor[c]); })); return b;
}
const QUADROS = 12;
function fogo(L, f) {
  const [a, z] = L.fogo, w = z - a, b = novo(w, 28), t = (f / QUADROS) * Math.PI * 2, k = w / 61, C = [[6, 7, 4], [13, 11, 4.5], [21, 8, 4], [29, 15, 6], [38, 10, 4.5], [46, 13, 5], [54, 7, 4]].map(([x, h, l]) => [x * k, h, Math.max(3.4, l * k)]);
  for (let x = 0; x < w; x++) for (let y = 0; y < 27; y++) { let m = 0; for (const [cx, h, l] of C) { const q = y / (h * (0.86 + 0.22 * Math.sin(t + cx * 7))); if (q > 1) continue; const bal = Math.sin(q * 3.2 + t + cx) * 2.4 * q, d = Math.abs(x + 0.5 - cx - bal) / (l * (1 - q) ** 0.75 + 0.4); if (d < 1) m = Math.max(m, (1 - d * 0.75) * (1 - q * 0.8)); } if (m > 0) b.pset(x, 27 - y, m > 0.68 ? B[6] : m > 0.5 ? B[5] : m > 0.34 ? B[4] : m > 0.2 ? B[3] : R[5]); }
  return b;
}

// ---- molduras de 9 partes (24×24; as bordas têm 8) e outras peças do resto da HUD ----
function moldura({ fora = R[0], luz = R[6], sombra = R[3], dentro = R[0], fundo = R[1], canto = 3, cravo = null, topo = null }) {
  const n = 24, b = novo(n, n), d = (x, y, g) => { const a = Math.max(0, canto - g), X = Math.min(x - g, n - 1 - g - x), Y = Math.min(y - g, n - 1 - g - y); return X >= 0 && Y >= 0 && X + Y >= a; };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { if (!d(x, y, 0)) continue; b.pset(x, y, !d(x, y, 1) ? fora : !d(x, y, 3) ? (x + y < n - 1 ? luz : sombra) : !d(x, y, 4) ? dentro : topo && y < 12 ? topo : fundo); }
  if (cravo) for (const [x, y] of [[4, 4], [18, 4], [4, 18], [18, 18]]) { b.rect(x, y, x + 2, y + 2, cravo); b.pset(x, y, B[6]); } return b;
}
const PECAS = {
  painel: moldura({ cravo: B[4], fundo: '#120a26' }), escuro: moldura({ luz: R[4], sombra: R[3], fundo: '#0c0719', canto: 2 }), campo: moldura({ fora: R[0], luz: R[3], sombra: R[5], fundo: '#0a0516', canto: 1 }),
  tecla: moldura({ luz: R[7], sombra: R[3], fundo: R[4], topo: R[5], dentro: R[4] }), teclaBaixa: moldura({ luz: R[3], sombra: R[5], fundo: R[3], dentro: R[2] }),
  magia: moldura({ luz: B[5], sombra: B[2], fundo: B[1], topo: B[2], dentro: B[2] }), vaga: moldura({ luz: R[3], sombra: R[3], fundo: '#0c0719', dentro: '#0c0719' }),
  carta1: moldura({ luz: '#c8d6e6', sombra: '#6f8199', fundo: '#1a1033', cravo: '#9fb4c8' }), carta2: moldura({ luz: '#d3a8ff', sombra: '#7a3fd0', fundo: '#1d0f3a', cravo: '#b27aff' }), carta3: moldura({ luz: '#ffe98a', sombra: '#c29a1c', fundo: '#22123a', cravo: '#f2d230' }), carta4: moldura({ luz: '#ff9db8', sombra: '#c0305a', fundo: '#2a0d2e', cravo: '#ff5d8f' }), carta0: moldura({ luz: B[5], sombra: B[2], fundo: '#0d1838', cravo: B[4] }),
};
function borda() { // borda da gaveta de cartas: o fantasma escorre por cima; repete na horizontal
  const w = 60, b = novo(w, 12); for (let x = 0; x < w; x++) { b.pset(x, 0, R[0]); b.pset(x, 1, B[5]); b.pset(x, 2, x % 7 < 4 ? B[4] : B[3]); b.pset(x, 3, R[6]); b.pset(x, 4, R[0]); }
  for (const [x, l] of [[5, 6], [13, 3], [24, 7], [33, 4], [41, 5], [53, 3]]) { for (let k = 0; k < l; k++) { b.pset(x, 3 + k, B[4]); if (k < l - 2) b.pset(x + 1, 3 + k, B[3]); } b.pset(x, 3 + l, B[6]); } return b;
}
function moeda() { const b = novo(11, 11); b.blob(5.5, 5.5, 5.4, R[0]); b.blob(5.5, 5.5, 4.4, '#c29a1c'); b.blob(5, 5, 3.6, '#f2d230'); b.pset(3, 3, B[6]); b.pset(4, 2, B[6]); for (const [x, y] of [[4, 4], [6, 4], [5, 5], [4, 6], [5, 6], [6, 6], [5, 7]]) b.pset(x, y, '#7a5518'); return b; }

// ---- gravação ----
const folha = {}, pos = {};
for (const [n, L] of Object.entries(LAY)) {
  folha['corpo' + n] = corpo(L); for (const a of [0, 1]) { folha[`L${n}_${a}`] = ombro(L, true, a); folha[`R${n}_${a}`] = ombro(L, false, a); }
  for (const a of ['', 'up', 'down', 'left', 'right']) folha[`pad${n}_${a}`] = direcional(L, a); for (const t of ['vazio', 'mov', 'atk', 'preso']) folha[`orbe${n}_${t}`] = orbe(L.orbe[2], t);
  for (let f = 0; f < QUADROS; f++) folha[`fogo${n}_${f}`] = fogo(L, f);
}
for (const c of 'XYBA') for (let e = 0; e < 4; e++) folha[c + e] = botao(c, e);
for (const h of Object.keys(ROSTO)) folha['g_' + h] = fantasma(h);
const W = 372; let x = 0, y = 0, alto = 0; const itens = Object.entries(folha).sort((a, b) => b[1].h - a[1].h);
for (const [k, b] of itens) { if (x + b.w > W) { x = 0; y += alto + 1; alto = 0; } pos[k] = [x, y, b.w, b.h]; x += b.w + 1; alto = Math.max(alto, b.h); }
const atlas = novo(W, y + alto); for (const [k, b] of itens) { const [px, py] = pos[k]; for (let j = 0; j < b.h; j++) for (let i = 0; i < b.w; i++) atlas.px[(py + j) * W + px + i] = b.px[j * b.w + i]; }
const pasta = join(raiz, 'public/css/hud/'); mkdirSync(pasta, { recursive: true });
P.save(atlas, pasta + 'console.png'); for (const [k, b] of Object.entries(PECAS)) P.save(b, pasta + k + '.png'); P.save(borda(), pasta + 'borda.png'); P.save(moeda(), pasta + 'moeda.png');
const lay = Object.fromEntries(Object.entries(LAY).map(([n, L]) => [n, { w: L.w, h: ALTURA, topo: TOPO, ombro: L.ombro, pad: L.pad, orbe: L.orbe, ghost: L.ghost, bt: L.bt, fogo: L.fogo }]));
writeFileSync(join(raiz, 'public/js/art/hud-atlas.js'), `// GERADO por tools/hud/hud.mjs. Não edite à mão: mude o desenho lá e rode "node tools/hud/hud.mjs".
// Onde está cada peça na folha public/css/hud/console.png, como [x, y, largura, altura], e o lugar delas no console (LAYOUT), em
// pixels de arte: 180 de largura nas telas comuns e 160 nas estreitas. \`topo\` são as linhas acima do casco, por onde sobem as chamas.
export const FIRE_FRAMES=${QUADROS};
export const LAYOUT=${JSON.stringify(lay)};
export const ATLAS=${JSON.stringify(pos)};
`);
console.log(`console.png ${W}×${y + alto}, ${itens.length} peças; ${Object.keys(PECAS).length + 2} molduras`);
if (process.argv.includes('--previa')) {
  const cena = (n) => { const L = LAY[n], b = novo(L.w, ALTURA), cola = (k, X, Y) => { const s = folha[k]; for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) if (s.px[j * s.w + i]) b.pset(X + i, Y + j, [s.px[j * s.w + i] & 255, (s.px[j * s.w + i] >> 8) & 255, (s.px[j * s.w + i] >> 16) & 255]); }; cola(`fogo${n}_0`, L.fogo[0], TOPO - 14); cola(`L${n}_0`, 5, TOPO); cola(`R${n}_0`, L.w - 5 - L.ombro, TOPO); cola('corpo' + n, 0, 0); cola(`pad${n}_right`, L.pad[0] - 1, L.pad[1] + TOPO); const r = L.orbe[2]; for (const t of ['vazio', 'mov', 'atk']) cola(`orbe${n}_${t}`, L.orbe[0] - r - 3, L.orbe[1] + TOPO - r - 3); cola('g_calmo', L.ghost[0] - 1, L.ghost[1] + TOPO - 3); for (const c of 'XYBA') cola(c + (c === 'B' ? 3 : 0), L.bt[c][0] - 15, L.bt[c][1] + TOPO - 14); return b; };
  P.save(P.sheet([{ buf: cena(180), label: '180', scale: 3 }, { buf: cena(160), label: '160', scale: 3 }, ...Object.keys(ROSTO).map((h) => ({ buf: folha['g_' + h], label: h.toUpperCase(), scale: 5 })), ...Object.entries(PECAS).map(([k, b]) => ({ buf: b, label: k.toUpperCase(), scale: 4 })), { buf: borda(), label: 'BORDA', scale: 4 }, { buf: moeda(), label: 'MOEDA', scale: 6 }, ...[0, 1, 2, 3].map((e) => ({ buf: folha['A' + e], label: 'A' + e, scale: 4 }))], { cols: 4 }), join(raiz, 'tools/hud/previa.png'));
}
