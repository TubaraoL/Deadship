// As portas das salas, desenhadas por código em pontos de arte (16 = uma casa), com as cores do tema (theme.js): a madeira do navio amaldiçoa e o
// arco de plantas da ilha queima junto com o lugar. Cada tipo de sala tem a sua. Função pura: quem chama diz como pintar um ponto.
import { mix } from '../theme.js';

const K = '#0b0b0f';
const SHIP = { plain: [16, 18], double: [28, 18], shop: [18, 21], rest: [16, 21], mini: [22, 22], boss: [24, 24], locked: [18, 18] };
const ISLE = { plain: [20, 20], double: [32, 20], shop: [22, 21], rest: [20, 20], mini: [24, 22], boss: [26, 24], locked: [20, 20] };
export const DOOR_KINDS = Object.keys(SHIP);
export const doorSize = (kind, place) => (place === 2 ? ISLE : SHIP)[kind];
// `px(x, y, w, h, cor)` pinta um retângulo. `open` = sem inimigos na sala; a trancada nunca abre. `calm` = o guardião de lá já caiu, e a caveira se apaga.
export function drawDoor(px, kind, open, th, calm = false) {
  const [w, h] = doorSize(kind, th.place), dot = (x, y, a, b, c) => { if (a > 0 && b > 0) px(x, y, a, b, c); };
  (th.place === 2 ? archway : woodwork)(dot, kind, w, h, open && kind !== 'locked', th, calm);
}

// ---- navio: batente de madeira com o canto cortado, folhas de tábua e ferragens ----
function gap(px, x, y, w, h, dark, glow) { // o corredor atrás da porta: escuro em cima, com a luz do chão embaixo
  px(x, y, w, h, dark); px(x + 1, y + h - 5, w - 2, 5, mix(dark, glow, 0.18)); px(x + 2, y + h - 3, w - 4, 3, mix(dark, glow, 0.38)); px(x + 3, y + h - 1, w - 6, 1, mix(dark, glow, 0.62));
}
function leaf(px, x, y, w, h, c, hinge) { // tábuas em pé, duas cintas de ferro e a argola do lado de abrir
  px(x, y, w, h, c.m); for (let i = 0; i < w; i += 3) { px(x + i, y, 1, h, c.l); if (i) px(x + i - 1, y, 1, h, c.e); }
  px(x, y, w, 1, c.e); for (const f of [y + 3, y + h - 5]) { px(x, f, w, 2, c.f); px(x, f, w, 1, c.fl); px(hinge < 0 ? x + 1 : x + w - 2, f, 1, 1, c.stud); }
  const a = hinge < 0 ? x + w - 3 : x + 1; px(a, y + (h >> 1), 2, 2, c.ring); px(a, y + (h >> 1), 1, 1, '#fff2b0');
}
function woodwork(px, kind, w, h, open, th, calm) {
  const heavy = kind === 'mini' || kind === 'boss', wood = th.doorWood, iron = th.doorIron;
  const c = heavy ? { m: mix(iron, '#5a6070', 0.35), l: mix(iron, '#8a92a4', 0.5), e: mix(iron, K, 0.45), f: mix(iron, K, 0.25), fl: mix(iron, '#aab2c4', 0.45), stud: '#c8d0dc', ring: '#d93a32' }
    : { m: wood, l: mix(wood, '#e0a868', 0.28), e: mix(wood, K, 0.5), f: iron, fl: mix(iron, '#aab2c4', 0.3), stud: '#c8d0dc', ring: '#e0b040' };
  const top = kind === 'shop' ? 3 : kind === 'rest' ? 3 : kind === 'mini' ? 3 : kind === 'boss' ? 5 : 0, b = heavy ? 4 : 3; // b = grossura do batente, com o contorno
  const jamb = heavy ? { m: mix(iron, '#4a4e5c', 0.4), l: mix(iron, '#9aa2b4', 0.5), e: mix(iron, K, 0.5) } : { m: th.hull[1], l: mix(th.hull[1], '#f0d0a0', 0.35), e: mix(th.hull[1], K, 0.45) }, H = h - top;
  // batente
  px(2, top, w - 4, H, K); px(1, top + 1, w - 2, H - 1, K); px(0, top + 2, w, H - 2, K);
  px(2, top + 1, w - 4, H - 1, jamb.m); px(1, top + 2, w - 2, H - 2, jamb.m); px(2, top + 1, w - 4, 1, jamb.l); px(1, top + 2, 1, H - 2, jamb.l); px(w - 2, top + 2, 1, H - 2, jamb.e);
  px(1, top + H - 2, b - 1, 2, jamb.e); px(w - b, top + H - 2, b - 1, 2, jamb.e); // sapatas
  const ix = b, iy = top + b, iw = w - 2 * b, ih = H - b; px(ix - 1, iy - 1, iw + 2, ih + 1, K);
  const glow = kind === 'shop' ? '#ffcf5a' : kind === 'rest' ? '#6ab8ff' : heavy ? (calm ? '#4a4e5c' : '#ff4a3a') : kind === 'double' ? '#ffa04a' : th.doorArrow, hole = th.doorOpen;
  const leaves = kind === 'double' ? [[ix, (iw - 2) / 2, -1], [ix + (iw - 2) / 2 + 2, (iw - 2) / 2, 1]] : heavy ? [[ix, iw / 2, -1], [ix + iw / 2, iw / 2, 1]] : [[ix, iw, -1]];
  if (kind === 'double') { // duas portas juntas, com um mourão no meio
    for (const [x, n, d] of leaves) if (open) { gap(px, x, iy, n, ih, hole, glow); px(d < 0 ? x : x + n - 1, iy, 1, ih, c.l); px(d < 0 ? x + 1 : x + n - 2, iy + 1, 1, ih - 1, c.e); } else leaf(px, x, iy, n, ih, c, d);
    const mx = ix + (iw - 2) / 2; px(mx - 1, top + 2, 4, H - 2, K); px(mx, top + 1, 2, H - 1, jamb.m); px(mx, top + 1, 1, H - 1, jamb.l); px(mx, top + H - 2, 2, 2, jamb.e);
  } else if (open) { gap(px, ix, iy, iw, ih, hole, glow); for (const [x, n, d] of leaves) { const lx = d < 0 ? x : x + n - 2; px(lx, iy, 2, ih, c.m); px(lx, iy, 1, ih, d < 0 ? c.l : c.e); px(d < 0 ? lx + 1 : lx, iy + 1, 1, ih - 1, c.e); px(lx, iy + 3, 2, 1, c.fl); px(lx, iy + ih - 5, 2, 1, c.fl); } }
  else for (const [x, n, d] of leaves) { leaf(px, x, iy, n, ih, c, d); if (heavy && d > 0) px(x, iy, 1, ih, K); }
  // o que diz de quem é a sala
  if (kind === 'shop') { awning(px, w); if (!open) coin(px, w, 10); }
  if (kind === 'rest') { lantern(px, w >> 1, 0, glow); if (!open) moon(px, w, 11); }
  if (heavy) { for (let y = top + 5; y < h - 3; y += 4) { px(2, y, 1, 1, '#c8d0dc'); px(w - 3, y, 1, 1, '#c8d0dc'); } spikes(px, w, top, jamb); skull(px, w >> 1, 0, kind === 'boss', glow); }
  if (kind === 'locked') { chains(px, ix, iy, iw, ih); padlock(px, w >> 1, iy + (ih >> 1) - 1); }
}
function awning(px, w) { // toldo listrado da loja, com a barra em bicos
  px(0, 0, w, 7, K); px(1, 0, w - 2, 1, K); for (let x = 1; x < w - 1; x++) { const v = ((x - 1) >> 1) % 2 === 0; px(x, 1, 1, 4, v ? '#d93a32' : '#f4e6c8'); px(x, 1, 1, 1, v ? '#ff6a5a' : '#ffffff'); px(x, 4, 1, 1, v ? '#9a2420' : '#cbb890'); if ((x - 1) % 4 < 2) px(x, 5, 1, 1, '#9a2420'); else px(x, 5, 1, 1, '#cbb890'); }
}
function coin(px, w, y) { const x = (w >> 1) - 3; px(x, y, 6, 6, K); px(x + 1, y, 4, 6, K); px(x + 1, y + 1, 4, 4, '#d6a020'); px(x + 1, y + 1, 3, 1, '#ffe070'); px(x + 1, y + 1, 1, 3, '#ffe070'); px(x + 2, y + 2, 2, 2, '#8a5a10'); px(x + 2, y + 2, 1, 1, '#f2d230'); } // moeda
function lantern(px, x, y, glow) { px(x - 1, y, 2, 1, '#8a92a4'); px(x - 3, y + 1, 6, 6, K); px(x - 2, y + 1, 4, 1, '#6a7284'); px(x - 2, y + 2, 4, 4, glow); px(x - 1, y + 3, 2, 2, '#ffffff'); px(x - 2, y + 5, 4, 1, mix(glow, K, 0.35)); }
function spikes(px, w, y, c) { for (const x of [2, 5, w - 8, w - 5]) { px(x, y - 1, 3, 2, K); px(x + 1, y - 2, 1, 1, K); px(x + 1, y - 1, 1, 2, c.l); } }
const stamp = (px, rows, x0, y0, pal) => rows.forEach((l, y) => [...l].forEach((ch, x) => { if (pal[ch]) px(x0 + x, y0 + y, 1, 1, pal[ch]); }));
const SKULL = ['..kkkkkk..', '.koooooosk', 'koooooooSk', 'kokkookkSk', 'kokvookvSk', 'kooookooSk', '.kkooooSk.', '..kokoSk..', '...kkkk...'];
const KING = ['...kk.kk.kk.', '..kykkykkyk.', '..kyyyyyyyk.', '.kkYYYYYYYkk', '.koooooooosk', 'koooooooooSk', 'kokkkookkkSk', 'kokvvookvvSk', 'kokvkookvkSk', 'kooookkoooSk', '.kkooooooSk.', '..kokokoSk..', '..kokokoSk..', '...kkkkkk...'];
const OX = ['kk..........kk', 'kck........kck', 'kcck.kkkk.kcCk', '.kccksookccCk.', '..kkcoooosCkk.', '...kooooosk...', '...kvkooksk...', '...kvkoovsk...', '....kooosk....', '....kokoSk....', '.....kook.....', '......kk......'];
function skull(px, x, y, big, glow) { const c = { k: K, o: '#efe8d4', s: '#cabf9f', S: '#a2977a', v: glow, y: '#f2c230', Y: '#b8821c' }; if (big) stamp(px, KING, x - 6, y, c); else stamp(px, SKULL, x - 5, y, c); }
function ox(px, x, y, glow) { stamp(px, OX, x - 7, y, { k: K, o: '#efe8d4', s: '#cabf9f', S: '#a2977a', c: '#c9a878', C: '#8a6a44', v: glow }); }
function moon(px, w, y) { stamp(px, ['.kkkk.', 'kbbLLk', 'kbLLbk', 'kbLLbk', 'kbbLLk', '.kkkk.'], (w >> 1) - 3, y, { k: K, b: '#2a3f7a', L: '#f4f0c8' }); }
function chains(px, x, y, w, h) { for (let i = 0; i < w; i++) { const j = Math.round(i * (h - 5) / (w - 1)) + 2; for (const yy of [y + j, y + h - 1 - j]) { px(x + i, yy, 1, 2, K); px(x + i, yy, 1, 1, i % 2 ? '#8a92a4' : '#c8d0dc'); } } }
function padlock(px, x, y) { px(x - 3, y - 3, 6, 4, K); px(x - 4, y, 8, 7, K); px(x - 2, y - 2, 4, 1, '#d9b459'); px(x - 2, y - 2, 1, 3, '#d9b459'); px(x + 1, y - 2, 1, 3, '#a87a20'); px(x - 3, y + 1, 6, 5, '#f2c230'); px(x - 3, y + 1, 6, 1, '#ffe880'); px(x + 2, y + 2, 1, 4, '#b8821c'); px(x - 1, y + 2, 2, 2, K); px(x, y + 4, 1, 1, K); }

// ---- ilha: um arco de plantas, com dois troncos e a folhagem por cima ----
const seeded = (n) => { let s = n * 7919 + 13; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
function archway(px, kind, w, h, open, th, calm) {
  const q = th.level, heavy = kind === 'mini' || kind === 'boss', twin = kind === 'double', r = seeded(w * 31 + h + kind.length);
  const dry = heavy ? 1 : 0, green = (a, b) => mix(mix(a, dry ? '#5a4a34' : a, dry * 0.75), b, q * 0.85), F = [green('#16401f', '#24120c'), green('#2c6a30', '#48261a'), green('#4f9a40', '#6e3c24'), green('#8fd05a', '#a85a2c')], T = [mix('#2e1c10', '#160a06', q), mix('#6a4524', '#40241a', q), mix('#a8763f', '#7a4a30', q)];
  const top = kind === 'boss' ? 5 : kind === 'mini' ? 3 : 1, glow = kind === 'shop' ? '#ffcf5a' : kind === 'rest' ? '#ffb04a' : heavy ? (calm ? '#4a4e5c' : '#ff4a3a') : twin ? '#ffa04a' : th.doorArrow, dark = th.doorOpen;
  const gaps = twin ? [[5, 9], [18, 9]] : [[5, w - 10]], y0 = top + 5, soil = th.floor[0];
  for (const [x, n] of gaps) { px(x - 1, y0 - 1, n + 2, h - y0 + 1, K); px(x, y0 - 2, n, h - y0 + 2, mix(dark, K, 0.3)); // a trilha some no escuro da mata
    if (open) { px(x, h - 8, n, 8, mix(dark, soil, 0.3)); px(x + 1, h - 6, n - 2, 6, mix(dark, soil, 0.6)); px(x + 1, h - 3, n - 2, 3, mix(soil, glow, 0.18)); px(x + 2, h - 1, n - 4, 1, mix(soil, glow, 0.5)); } }
  for (const x of twin ? [2, 15, w - 5] : [2, w - 5]) { px(x - 1, top + 3, 5, h - top - 3, K); px(x, top + 3, 3, h - top - 3, T[1]); px(x, top + 3, 1, h - top - 3, T[2]); px(x + 2, top + 3, 1, h - top - 3, T[0]); for (let y = top + 6; y < h - 2; y += 4) px(x + 1, y, 1, 2, T[0]); px(x - 2, h - 2, 7, 2, K); px(x - 1, h - 2, 5, 1, T[1]); }
  if (!open) for (const [x, n] of gaps) { // fechada: cipós trançados; nas salas perigosas, espinheiro
    const v = heavy ? [T[2], T[0]] : [F[2], F[1]], H = h - y0 - 1;
    for (let k = -n; k < H; k += 5) for (const d of [1, -1]) for (let i = 0; i < n; i++) { const y = y0 + k + (d > 0 ? i : n - 1 - i); if (y >= y0 - 1 && y < h - 1) { px(x + i, y - 1, 1, 4, K); } }
    for (let k = -n; k < H; k += 5) for (const d of [-1, 1]) for (let i = 0; i < n; i++) { const y = y0 + k + (d > 0 ? i : n - 1 - i); if (y >= y0 - 1 && y < h - 1) { px(x + i, y, 1, 1, v[0]); px(x + i, y + 1, 1, 1, v[1]); if (heavy && (i + k + n) % 4 === 1) px(x + i, y - 1, 1, 1, '#efe8d4'); else if (!heavy && (i * 3 + k + n) % 7 === 2) px(x + i, y - 1, 1, 1, F[3]); } }
  }
  // folhagem: moitas sobre o arco e descendo um pouco pelos troncos, claras do lado da luz
  const bush = (cx, cy, rx, ry) => { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) { const d = (x * x) / (rx * rx + 0.6) + (y * y) / (ry * ry + 0.6); if (d > 1) continue; const l = (-x / rx - 1.4 * y / ry) + (r() - 0.5) * 0.9, i = d > 0.72 && l < 0.3 ? 0 : l > 1.2 ? 3 : l > 0.1 ? 2 : 1; px(cx + x, cy + y, 1, 1, F[i]); } };
  const back = (cx, cy, rx, ry) => { for (let y = -ry; y <= ry; y++) { const n = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry + 1)))); px(cx - n, cy + y, 2 * n + 1, 1, K); } };
  const m = []; for (let x = 3; x < w - 2; x += 4) m.push([x, top + 4 - Math.round(2 * Math.sin(Math.PI * x / w)), 3, 2]); m.push([2, top + 7, 2, 2], [w - 3, top + 6, 2, 2], [2, top + 10, 1, 1]); if (twin) m.push([16, top + 5, 2, 2]);
  if (!heavy) { for (const a of m) back(a[0], a[1], a[2] + 1, a[3] + 1); for (const a of m) bush(...a); } else boughs(px, w, top, T, r);
  if (!heavy && kind !== 'locked') for (let i = 0; i < 4 + (twin ? 3 : 0); i++) { const x = 3 + Math.floor((i + 0.2 + r() * 0.6) * (w - 6) / (4 + (twin ? 3 : 0))), y = top + 2 + Math.floor(r() * 3), f = q > 0.5 ? ['#ffb04a', '#ff5a2a'] : ['#ffd0e8', '#f07ab0']; px(x, y, 1, 1, f[0]); px(x + 1, y, 1, 1, f[1]); } // flores, ou brasas na queimada
  if (kind === 'shop') { px(4, top + 6, w - 8, 5, K); for (let x = 4; x < w - 4; x++) { const v = ((x - 4) >> 1) % 2 === 0; px(x, top + 6, 1, 3, v ? '#d93a32' : '#f4e6c8'); px(x, top + 9, 1, 1, v ? '#9a2420' : '#cbb890'); } if (!open) coin(px, w, top + 12); }
  if (kind === 'rest') { lantern(px, w >> 1, top + 5, glow); if (!open) moon(px, w, top + 12); }
  if (kind === 'mini') ox(px, w >> 1, 0, glow); if (kind === 'boss') skull(px, w >> 1, 0, true, glow);
  if (kind === 'locked') padlock(px, w >> 1, top + 10);
}
function boughs(px, w, y, T, r) { // sala perigosa: galhada seca e espinhos no lugar das folhas
  for (let x = 1; x < w - 1; x++) { const j = y + 3 - Math.round(2 * Math.sin(Math.PI * x / w)); px(x, j - 1, 1, 5, K); px(x, j, 1, 3, T[1]); px(x, j, 1, 1, T[2]); px(x, j + 2, 1, 1, T[0]); }
  for (let x = 2; x < w - 1; x += 3) { const j = y + 3 - Math.round(2 * Math.sin(Math.PI * x / w)), n = 1 + Math.floor(r() * 2); px(x - 1, j - n - 1, 3, n + 2, K); px(x, j - n, 1, n + 1, T[2]); px(x, j + 3, 1, 2, K); px(x, j + 3, 1, 1, T[2]); }
}
