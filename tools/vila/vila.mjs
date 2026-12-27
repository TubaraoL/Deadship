// Cenários da vila (Fase 8, docs/fase-8-vila.md), feitos com a biblioteca da skill codixel
// (https://github.com/mankidev/codixel, instalada em ~/.claude/skills/codixel).
//
//   node tools/vila/vila.mjs           gera as prévias (folha de quadros e GIF) em tools/vila/previa/, que não vai para o git
//   node tools/vila/vila.mjs praca     só um cenário, ou todos os que começam com o texto
//   ... --jogo                         gera os arquivos do jogo: public/vila/*.png e public/js/data/vila-places.js
//   ... praca --atelie                 põe os cenários com esse começo na seção "Em validação" do ateliê; sem nome, esvazia a seção
//
// Cada cenário tem 16×12 casas de 16 pixels: na escala de 40 px por casa, ocupa exatamente o tabuleiro de 640×480.
// Heróis e moradores não entram no desenho: quem os põe por cima é o jogo (ou o ateliê), a partir de `atores`.
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateSync } from 'node:zlib';

const require = createRequire(import.meta.url);
const P = require(process.env.CODIXEL || join(homedir(), '.claude/skills/codixel/core/pixel.js'));
const aqui = fileURLToPath(new URL('./', import.meta.url));

const C = 16, W = 16 * C, H = 12 * C, LOOP = 24, DELAY = 120, TAU = Math.PI * 2;
const rgb = (c) => (typeof c === 'number' ? P.unpack(c) : c);
const rampa = (hue, sat, l0, l1, n = 7, shift = 40) => P.hueRamp(n, { hue, shift, sat, light: [l0, l1] });

// ---------- materiais (cores de dia; o anoitecer e as lanternas entram depois, em ilumina()) ----------
const MAD = rampa(26, 0.42, 0.08, 0.56), MAD_CLARA = rampa(32, 0.45, 0.14, 0.66), MAD_VELHA = rampa(210, 0.1, 0.1, 0.56);
const PEDRA = rampa(250, 0.12, 0.1, 0.66), FERRO = rampa(215, 0.16, 0.06, 0.6), MUSGO = rampa(105, 0.4, 0.1, 0.42, 5);
const TELHA = rampa(8, 0.55, 0.1, 0.52), TELHA_MAGA = rampa(276, 0.45, 0.1, 0.5), REBOCO = rampa(34, 0.3, 0.2, 0.76);
const PISO = rampa(30, 0.16, 0.2, 0.72);
const OURO = [242, 200, 70], ESCURO = [14, 10, 24];
// A maldição cresce a cada arco concluído: MAL 0 = a vila da primeira visita; 1 = depois do navio, tudo esverdeado e doente;
// 2 = depois da ilha, céu de sangue, eclipse e tentáculos. Muda antes de cada cenário ser montado (ver CENARIOS).
let MAL = 0, CEU, NUVEM, MAR;
const TONS = [
  { ceu: [[255, 214, 128], [255, 158, 74], [232, 96, 74], [168, 58, 104], [96, 42, 110], [52, 30, 88], [30, 22, 62]], nuvem: [[84, 36, 98], [170, 58, 98], [240, 118, 76], [255, 204, 130]], mar: [[196, 96, 92], [112, 54, 104], [54, 36, 88], [30, 24, 62]] },
  { ceu: [[214, 240, 150], [132, 200, 120], [62, 140, 116], [42, 86, 108], [36, 52, 88], [24, 30, 64], [14, 16, 42]], nuvem: [[24, 40, 62], [44, 88, 92], [104, 168, 112], [204, 238, 156]], mar: [[96, 176, 128], [34, 96, 98], [22, 50, 76], [12, 22, 46]] },
  { ceu: [[255, 132, 62], [226, 54, 40], [150, 22, 40], [92, 12, 42], [54, 8, 36], [30, 6, 28], [14, 4, 18]], nuvem: [[22, 6, 20], [74, 12, 30], [172, 32, 38], [255, 122, 62]], mar: [[186, 42, 38], [96, 16, 40], [46, 10, 32], [20, 5, 20]] },
];
const FASE = () => ['', ', depois do navio', ', depois da ilha'][MAL];
const maldicao = (n) => { MAL = n; ({ ceu: CEU, nuvem: NUVEM, mar: MAR } = TONS[n]); };
maldicao(0);
const FOGO_FATUO = [120, 255, 170], LUZ_FATUA = [0.3, 1.15, 0.6]; // a chama verde do navio, que vai tomando as lanternas da vila
const fatuo = (i) => MAL === 2 || (MAL === 1 && i % 2 === 0);
const CARNE = [null, rampa(158, 0.4, 0.07, 0.56), rampa(338, 0.5, 0.06, 0.52)]; // os tentáculos de cada fase

// ---------- luz ----------
// Escurece o desenho para o anoitecer e soma a luz quente das lanternas, em faixas. `luzes`: { x, y, r, cor, forca, sy }.
const QUENTE = [1.15, 0.74, 0.32];
function ilumina(buf, ambiente, luzes, mascara) {
  const N = 9;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (mascara && !mascara(x, y)) continue;
    const amb = ambiente(x, y); let r = amb[0], g = amb[1], b = amb[2];
    for (const l of luzes) {
      const d = Math.hypot(x - l.x, (y - l.y) / (l.sy ?? 0.75)) / l.r; if (d >= 1) continue;
      const v = P.band((1 - d) ** 1.4, N, x, y, 0.4) / (N - 1) * (l.forca ?? 1), c = l.cor || QUENTE;
      r += c[0] * v; g += c[1] * v; b += c[2] * v;
    }
    const c = P.unpack(buf.get(x, y));
    buf.pset(x, y, [Math.min(255, c[0] * r), Math.min(255, c[1] * g), Math.min(255, c[2] * b)]);
  }
}
const cresce = (buf, x, y, r, cor, a, sy = 1) => { // clarão translúcido em faixas em volta de uma chama
  for (let j = Math.floor(y - r); j <= y + r; j++) for (let i = Math.floor(x - r); i <= x + r; i++) {
    const d = Math.hypot(i - x, (j - y) / sy) / r; if (d < 1) P.blend(buf, i, j, cor, a * P.band((1 - d) ** 1.3, 5, i, j, 0.4) / 4);
  }
};

// ---------- peças ----------
const tabuas = (larg, seed, deitada) => (x, y) => { // tábuas em pé (ou deitadas), com veio e pregos
  const a = deitada ? y : x, b = deitada ? x : y, i = Math.floor(a / larg), f = ((a % larg) + larg) % larg;
  return 0.5 + P.hash(i, 3, seed) * 0.25 - (f < 1 ? 0.8 : 0) + (P.fbm(a * 0.6 + i * 7, b * 0.07, 2, seed) - 0.5) * 0.5 - (Math.floor(b + P.hash(i, 5, seed) * 40) % 29 === 0 ? 0.4 : 0);
};
const telhas = (w, h, seed) => (x, y) => { // fileiras de telhas arredondadas, uma por cima da outra
  const j = Math.floor(y / h), fy = (y - j * h) / h, u = x / w + (j % 2) * 0.5, i = Math.floor(u), fx = u - i - 0.5;
  return P.hash(i, j, seed) * 0.35 + fy * 0.8 - (Math.abs(fx) > 0.5 - 0.5 / w ? 0.6 : 0) - (fy < 0.8 / h ? 0.9 : 0);
};
function chapa(buf, pts, altura, cols, o = {}) { // polígono com relevo e contorno escuro
  const m = new P.Buf(W, H); m.poly(pts, [255, 255, 255]);
  P.surface(buf, { height: altura, cols, relief: 1.6, dither: 0.15, ...o, mask: (x, y) => !!m.get(x, y) });
  if (o.contorno !== false) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!m.get(x, y) && (m.get(x + 1, y) || m.get(x - 1, y) || m.get(x, y + 1) || m.get(x, y - 1))) buf.pset(x, y, ESCURO);
}
function janela(buf, x, y, w, h, cor = [255, 206, 96]) { // vidro aceso, com cruzeta e peitoril
  buf.rect(x - 2, y - 2, x + w + 2, y + h + 2, ESCURO); buf.rect(x - 1, y - 1, x + w + 1, y + h + 1, rgb(MAD[4]));
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) buf.pset(x + i, y + j, P.mix(cor, [255, 246, 206], P.clamp(1 - Math.hypot(i - w / 2, j - h * 0.6) / (w * 0.7))));
  buf.rect(x + (w >> 1), y, x + (w >> 1) + 1, y + h, rgb(MAD[1])); buf.rect(x, y + (h >> 1), x + w, y + (h >> 1) + 1, rgb(MAD[1]));
  buf.rect(x - 3, y + h + 1, x + w + 3, y + h + 3, rgb(MAD[5])); buf.rect(x - 3, y + h + 3, x + w + 3, y + h + 4, ESCURO);
}
function porta(buf, x, base, w, h, cols = MAD) { // porta em arco, com ferragens e soleira
  const dentro = (i, j) => { const r = w / 2, cy = base - h + r; return j >= cy ? true : Math.hypot(i + 0.5 - (x + r), j + 0.5 - cy) <= r; };
  for (let j = base - h - 2; j < base; j++) for (let i = x - 2; i < x + w + 2; i++) { const r = w / 2 + 2, cy = base - h + w / 2; if (j >= cy || Math.hypot(i + 0.5 - (x + w / 2), j + 0.5 - cy) <= r) buf.pset(i, j, i === x - 2 || i === x + w + 1 || j < cy - r + 1 ? ESCURO : rgb(PEDRA[(i + j * 3) % 5 === 0 ? 2 : 4])); }
  P.surface(buf, { height: tabuas(4, 5), cols, relief: 1.6, x0: x, x1: x + w, y0: base - h, y1: base, mask: dentro });
  for (const j of [base - h + 7, base - 5]) buf.rect(x, j, x + w - 3, j + 1, rgb(FERRO[1]));
  buf.rect(x + w - 4, base - (h >> 1), x + w - 2, base - (h >> 1) + 2, OURO);
  buf.rect(x - 3, base, x + w + 3, base + 2, rgb(PEDRA[5])); buf.rect(x - 3, base + 2, x + w + 3, base + 3, rgb(PEDRA[1]));
}
const LANTERNA = (buf, x, y) => { // corpo da lanterna; a chama e o clarão são desenhados a cada quadro
  buf.rect(x - 2, y - 3, x + 3, y - 2, ESCURO); buf.rect(x - 1, y - 4, x + 2, y - 3, rgb(FERRO[3]));
  buf.rect(x - 3, y - 2, x + 4, y + 3, ESCURO); buf.rect(x - 2, y - 2, x + 3, y + 3, fatuo(x >> 3) ? FOGO_FATUO : [255, 190, 80]); buf.rect(x - 2, y + 3, x + 3, y + 4, rgb(FERRO[3]));
};
function poste(buf, x, base, alt, lado = 1) { // poste de madeira com braço e lanterna pendurada; devolve onde está a luz
  buf.rect(x - 2, base - alt, x + 2, base, ESCURO); buf.rect(x - 1, base - alt, x + 1, base, rgb(MAD[4])); buf.rect(x - 1, base - alt, x, base, rgb(MAD[5]));
  buf.rect(x - 3, base - 2, x + 3, base + 1, rgb(PEDRA[3])); buf.rect(x - 3, base + 1, x + 3, base + 2, ESCURO);
  buf.line(x, base - alt, x + 8 * lado, base - alt, ESCURO, 3); buf.line(x, base - alt, x + 8 * lado, base - alt, rgb(MAD[5])); buf.line(x, base - alt + 6, x + 4 * lado, base - alt + 2, rgb(MAD[3]));
  LANTERNA(buf, x + 7 * lado, base - alt + 6); return { x: x + 7 * lado, y: base - alt + 6 };
}
function barrilP(buf, x, base) { // barril visto um pouco de cima
  chapa(buf, [[x + 1, base - 14], [x + 12, base - 14], [x + 14, base - 7], [x + 12, base], [x + 1, base], [x - 1, base - 7]], tabuas(3, 9), MAD);
  for (const j of [base - 11, base - 4]) buf.rect(x, j, x + 13, j + 1, rgb(FERRO[4]));
  for (let i = 0; i < 12; i++) for (let j = 0; j < 4; j++) if (((i - 5.5) / 6) ** 2 + ((j - 1.5) / 2.2) ** 2 < 1) buf.pset(x + 1 + i, base - 16 + j, rgb(MAD[j < 2 ? 2 : 3]));
}
function caixote(buf, x, base, w = 14, h = 11) {
  chapa(buf, [[x, base - h], [x + w - 1, base - h], [x + w - 1, base], [x, base]], tabuas(4, 12, true), MAD_CLARA);
  buf.rect(x, base - h, x + 2, base, rgb(MAD_CLARA[3])); buf.rect(x + w - 2, base - h, x + w, base, rgb(MAD_CLARA[2])); buf.line(x + 2, base - 1, x + w - 3, base - h + 1, rgb(MAD_CLARA[4]));
  buf.rect(x, base - h - 3, x + w, base - h, rgb(MAD_CLARA[5])); buf.rect(x, base - h - 4, x + w, base - h - 3, ESCURO);
}
// Tentáculo por uma linha de pontos, grosso na base e fino na ponta, com ventosas do lado de dentro da curva.
function tentaculo(buf, pts, r0, r1 = 0.8, cols = CARNE[MAL]) {
  const n = pts.length - 1, passos = n * 16, em = (t) => { const k = Math.min(n - 1, Math.floor(t * n)), u = t * n - k, q = (i) => pts[P.clamp(i, 0, n)], c = (a) => { const [p0, p1, p2, p3] = [q(k - 1)[a], q(k)[a], q(k + 1)[a], q(k + 2)[a]]; return 0.5 * (2 * p1 + (p2 - p0) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (3 * p1 - p0 - 3 * p2 + p3) * u * u * u); }; return [c(0), c(1)]; };
  const raio = (t) => r0 + (r1 - r0) * t ** 0.8;
  for (let i = 0; i <= passos; i++) { const [x, y] = em(i / passos); buf.blob(x, y, raio(i / passos) + 1, ESCURO, 1); }
  for (let i = 0; i <= passos; i++) {
    const t = i / passos, [x, y] = em(t), q = raio(t);
    for (let b = -Math.ceil(q); b <= q; b++) for (let a = -Math.ceil(q); a <= q; a++) { const d = Math.hypot(a, b); if (d > q) continue; const v = P.clamp(0.58 - (a + b) / (q * 3.2) - (P.hash(Math.floor(i / 5), 1, 7) > 0.6 ? 0.12 : 0)); buf.pset(x + a, y + b, rgb(cols[P.band(v, 7, x + a, y + b, 0.3)])); }
  }
  for (let i = 6; i < passos * 0.86; i += 5) { const t = i / passos, [x, y] = em(t), [x2, y2] = em(t + 0.01), d = Math.hypot(x2 - x, y2 - y) || 1, q = raio(t); if (q < 1.6) break; const px = x - (y2 - y) / d * q * 0.55, py = y + (x2 - x) / d * q * 0.55; buf.pset(px, py, [250, 206, 196]); if (q > 3) { buf.pset(px + 1, py, [226, 150, 150]); buf.pset(px, py + 1, [226, 150, 150]); } }
}
// Rachadura no chão, acesa por dentro. Devolve os pontos dela, para o clarão que pulsa.
function rachadura(buf, x, y, comp, ang, seed, ramo = 0) {
  const l = []; let a = ang;
  for (let i = 0; i < comp; i++) { a += (P.hash(i, 1, seed) - 0.5) * 0.8; if (Math.abs(a - ang) > 0.7) a = ang; x += Math.cos(a); y += Math.sin(a) * 0.7; const g = i < comp * 0.6 ? 1 : 0; buf.rect(x - 1, y - 1, x + 2 + g, y + 2, ESCURO); l.push([Math.round(x), Math.round(y)]); if (!ramo && (i === (comp >> 2) || i === (comp >> 1) + 2)) l.push(...rachadura(buf, x, y, comp * 0.4, a + (i === (comp >> 2) ? 1.1 : -1.1), seed + i, 1)); }
  return l;
}
const BRASA = () => (MAL === 2 ? [255, 86, 40] : [130, 255, 150]);
const pulsa = (buf, l, f) => l.forEach(([x, y], i) => { const v = 0.55 + 0.45 * Math.sin((f / LOOP) * TAU + i * 0.13); P.blend(buf, x, y, BRASA(), 0.45 + 0.55 * v); if (i % 7 === 0) cresce(buf, x, y, 6, BRASA(), 0.2 + 0.2 * v); });
const corvo = (buf, x, y, f = 0, q = 0) => { buf.rect(x, y - 3, x + 5, y, [10, 8, 18]); buf.rect(x + 4, y - 5, x + 7, y - 2, [10, 8, 18]); buf.rect(x - 2, y - 2, x, y - 1, [10, 8, 18]); buf.pset(x + 7, y - 4, [210, 160, 60]); buf.pset(x + 1, y, [150, 110, 60]); buf.pset(x + 3, y, [150, 110, 60]); if ((f + q) % LOOP < 20) buf.pset(x + 5, y - 4, MAL === 2 ? [255, 60, 40] : [160, 255, 120]); };
// Olho que espia por uma janela; pisca uma vez por volta.
const olho = (buf, x, y, f, q = 0) => { const k = (f + q) % LOOP, h = k === 9 ? 0 : k === 8 || k === 10 ? 1 : 2; for (let b = -h; b <= h; b++) for (let a = -4; a <= 4; a++) if ((a / 4.4) ** 2 + (b / (h + 0.4)) ** 2 < 1) buf.pset(x + a, y + b, MAL === 2 ? [255, 210, 70] : [206, 255, 170]); if (h) { const o = Math.round(Math.sin((f / LOOP) * TAU) * 1.6); buf.rect(x + o, y - h, x + o + 1, y + h + 1, [10, 6, 16]); } };
const cinzas = (buf, f, n = 34, ate = H) => { for (let i = 0; i < n; i++) { const v = 1 + (i % 2), y = (i * 53 + (f / LOOP) * ate * v) % ate, x = (i * 97 + Math.sin((f / LOOP) * TAU + i) * 5 + 260) % W; buf.pset(x, y, i % 3 ? [255, 150, 60] : [255, 220, 130]); if (i % 4 === 0) buf.pset(x, y - 1, [190, 50, 40]); } };
const sombra = (buf, cx, cy, rx, ry, a = 0.45) => { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1) P.blend(buf, x, y, [18, 12, 34], a); };

// Navio fantasma ao longe: o mesmo das cenas da abertura (tools/cenas/cenas.mjs), em silhueta contra o céu.
function navioLonge(buf, cx, wl, s) {
  const casco = [34, 20, 58], vela = [66, 34, 84], X = (v) => cx + v * s, Y = (v) => wl - v * s;
  buf.poly([[X(-34), Y(10)], [X(-30), wl], [X(24), wl], [X(38), Y(11)], [X(30), Y(7)], [X(-22), Y(6)], [X(-24), Y(15)], [X(-34), Y(15)]], casco);
  buf.line(X(30), Y(8), X(44), Y(14), casco);
  for (const [mx, top, larg] of [[-16, 40, 13], [2, 48, 16], [19, 36, 11]]) {
    buf.line(X(mx), Y(7), X(mx), Y(top), casco);
    for (const [y0, hh, ww] of [[top - 3, top * 0.33, larg], [top - 6 - top * 0.33, top * 0.3, larg + 3]]) for (let y = Math.round(Y(y0)); y < Y(y0 - hh); y++) for (let x = Math.round(X(mx - ww / 2)); x < X(mx + ww / 2); x++) if (P.hash(x, y, 3) > 0.12) buf.pset(x, y, vela);
  }
}

// ---------- Praça ----------
// Mapa de casas, de 16×12: `#` não passa, `.` é livre e letra é algo com que o herói interage (ver `legenda`). Porta e passagem ficam na borda.
const PRACA = ['################', '################', '################', '################', '###H###PP###M###',
  '#..............#', '#....#....#....#', '#......##......#', 'E......##......D', 'E..............D', '#..............#', '#.....#..#....##'];
const PORTO = ['################', '################', '################', '################', '################', '################', '#######NN#######',
  '######....######', '####.......##.#.', '####.#....#...#.', '######....##.#.#', '#######SS#######'];
const RUA = 80; // onde o chão começa: as casas ficam da linha 0 à 4 e o herói anda da 5 à 11
const MONUMENTO = { x: 128, y: 136 };
function calcada(x, y) { // paralelepípedos: em roda em volta do monumento e em fileiras no resto da praça
  const dx = x - MONUMENTO.x, dy = (y - MONUMENTO.y) / 0.72, r = Math.hypot(dx, dy);
  let a, b, i, j;
  if (r < 58) { j = Math.floor(r / 8); b = (r / 8) % 1; const n = Math.max(6, Math.round(j * 5.2)), u = (Math.atan2(dy, dx) / TAU + 0.5) * n + (j % 2) * 0.5; i = Math.floor(u); a = u - i; }
  else { j = Math.floor(y / 6); b = (y / 6) % 1; const u = x / 10 + (j % 2) * 0.5 + P.hash(j, 1, 4) * 0.2; i = Math.floor(u); a = u - i; }
  const borda = Math.min(a * 9, (1 - a) * 9, b * 6, (1 - b) * 6), alto = P.hash(i + 50, j, 8);
  return alto * 0.3 + Math.min(1, borda / 1.6) * 0.42 + (P.fbm(x * 0.2, y * 0.25, 2, 6) - 0.5) * 0.35;
}
function casaHeroi(buf) {
  // corpo de tábuas, com o andar de cima avançado e tudo pendendo para a direita
  chapa(buf, [[12, RUA], [15, 44], [79, 42], [78, RUA]], tabuas(6, 2), MAD);
  chapa(buf, [[8, 46], [11, 25], [84, 21], [82, 44]], tabuas(5, 7, true), REBOCO);
  for (const [a, b, c, d] of [[9, 45, 82, 43], [11, 26, 84, 22], [28, 25, 27, 45], [62, 23, 61, 44], [12, 44, 27, 26], [82, 42, 63, 24]]) buf.line(a, b, c, d, rgb(MAD[2]), 2);
  chapa(buf, [[1, 31], [25, 10], [66, 6], [93, 26], [88, 28], [5, 34]], telhas(6, 5, 3), TELHA, { shade: (x, y) => 0.8 + 0.45 * P.clamp((y - 4) / 26) });
  buf.line(2, 33, 91, 27, rgb(TELHA[1]), 2); buf.line(25, 10, 66, 6, rgb(TELHA[6]));
  janela(buf, 36, 29, 11, 10); janela(buf, 66, 28, 9, 9);
  porta(buf, 50, RUA, 12, 22);
  buf.rect(34, 43, 51, 46, rgb(MAD[3])); buf.rect(34, 46, 51, 47, ESCURO); for (let i = 0; i < 16; i++) { buf.rect(35 + i, 41 + (i % 3 === 0 ? 0 : 1), 36 + i, 43, rgb(MUSGO[3])); if (i % 4 === 1) buf.rect(35 + i, 40, 37 + i, 42, [240, 92, 104]); } // floreira
  chapa(buf, [[73, 13], [73, 5], [82, 4], [82, 20]], tabuas(4, 6, true), PEDRA); buf.rect(71, 3, 85, 5, rgb(PEDRA[5])); buf.rect(71, 5, 85, 6, ESCURO); buf.rect(71, 2, 85, 3, ESCURO);
}
function casaMaga(buf) {
  // torre torta de pedra, com telhado de bruxa caído para o lado
  chapa(buf, [[182, RUA], [185, 30], [231, 27], [236, RUA]], P.rockHeight({ sx: 9, sy: 6, seed: 5, crack: 0.2 }), PEDRA, { relief: 2, moss: MUSGO, mossCut: 0.6 });
  chapa(buf, [[226, RUA], [228, 52], [252, 54], [254, RUA]], tabuas(5, 4), MAD);
  chapa(buf, [[220, 56], [230, 43], [254, 46], [258, 58]], telhas(5, 4, 8), TELHA_MAGA);
  chapa(buf, [[174, 36], [190, 22], [201, 12], [211, 2], [221, 1], [214, 8], [222, 19], [241, 32], [208, 38]], telhas(6, 5, 11), TELHA_MAGA, { shade: (x, y) => 0.85 + 0.45 * P.clamp((y - 4) / 30) });
  buf.line(175, 36, 208, 37, rgb(TELHA_MAGA[1]), 2); buf.line(208, 37, 240, 32, rgb(TELHA_MAGA[1]), 2);
  janela(buf, 203, 40, 10, 11, [214, 120, 255]);
  porta(buf, 194, RUA, 12, 22, rampa(280, 0.35, 0.08, 0.46));
  // ervas penduradas
  for (const x of [186, 189]) { buf.line(x, 46, x, 52, rgb(MUSGO[2])); buf.rect(x - 1, 50, x + 2, 55, rgb(MUSGO[3])); }
}
function arco(buf) { // passagem para o porto: dois pilares de pedra, viga e placa com a âncora
  const pil = P.rockHeight({ sx: 8, sy: 6, seed: 12, crack: 0.2 });
  for (const x of [102, 145]) { chapa(buf, [[x, RUA + 3], [x, 36], [x + 9, 36], [x + 9, RUA + 3]], pil, PEDRA, { relief: 2, moss: MUSGO, mossCut: 0.5 }); buf.rect(x - 2, 33, x + 12, 37, rgb(PEDRA[5])); buf.rect(x - 2, 37, x + 12, 38, ESCURO); buf.rect(x - 2, 32, x + 12, 33, ESCURO); }
  chapa(buf, [[99, 27], [128, 22], [157, 26], [157, 31], [128, 27], [99, 32]], tabuas(4, 3, true), MAD);
  chapa(buf, [[113, 28], [143, 28], [142, 40], [114, 40]], tabuas(5, 13, true), MAD_CLARA);
  P.text(buf, 119, 32, 'PORTO', ESCURO); P.text(buf, 118, 31, 'PORTO', [255, 240, 200]); buf.rect(117, 25, 118, 29, ESCURO); buf.rect(138, 25, 139, 29, ESCURO);
}
function ancora(buf) { // monumento: âncora do tamanho de um homem sobre um degrau redondo de pedra
  const { x, y } = MONUMENTO;
  sombra(buf, x + 3, y + 5, 28, 11, 0.5);
  for (const [rx, ry, dy, k] of [[23, 9, 3, 2], [22, 8.4, 0, 5], [15, 5.6, -3, 2], [14.4, 5, -6, 6]]) for (let j = -10; j <= 10; j++) for (let i = -26; i <= 26; i++) if ((i / rx) ** 2 + (j / ry) ** 2 < 1) buf.pset(x + i, y + dy + j, rgb(PEDRA[P.clamp(k + (P.hash(Math.floor((i + 30) / 6), Math.floor((j + 12) / 4), 3) > 0.6 ? -1 : 0) + (i < -rx * 0.4 ? 1 : 0), 0, 6)]));
  const a = new P.Buf(40, 46), c = (k) => rgb(FERRO[k]);
  a.ring(20, 5, 2.6, 2.2, c(4)); a.rect(18, 9, 23, 38, c(4)); a.rect(18, 9, 20, 38, c(5)); a.rect(10, 11, 31, 14, c(4)); a.rect(10, 11, 31, 12, c(6)); a.rect(9, 10, 11, 15, c(3)); a.rect(30, 10, 32, 15, c(3));
  for (let k = 0; k <= 40; k++) { const t = Math.PI * (0.1 + 0.8 * k / 40), px = 20.5 - Math.cos(t) * 15, py = 25 + Math.sin(t) * 14; a.rect(px - 1.5, py - 2, px + 2, py + 2, c(k < 14 ? 5 : k < 28 ? 4 : 3)); }
  a.poly([[1, 27], [7, 19], [12, 28], [7, 30]], c(5)); a.poly([[39, 27], [34, 19], [29, 28], [34, 30]], c(3));
  for (let j = 0; j < 46; j++) for (let i = 0; i < 40; i++) if (a.get(i, j) && P.fbm(i * 0.25, j * 0.25, 2, 4) > 0.56) a.pset(i, j, P.mix(P.unpack(a.get(i, j)), [150, 74, 40], 0.6)); // ferrugem
  buf.sprite(P.outline(a, ESCURO), x - 21, y - 48);
  for (let k = 0; k < 13; k++) { const t = k / 12, px = x + 10 - t * 26, py = y - 34 + t * 28 + Math.sin(t * 6) * 3; buf.rect(px, py, px + 3, py + 2, k % 2 ? c(5) : c(2)); } // corrente enrolada
  for (const [vx, vy] of VELAS) { buf.rect(vx - 1, vy, vx + 2, vy + 4, [236, 224, 196]); buf.rect(vx - 1, vy + 3, vx + 3, vy + 5, [206, 180, 150]); }
}
const VELAS = [[111, 133], [117, 138], [140, 138], [146, 133], [128, 141]];
function mural(alvo, dx, dy) { // quadro do ranking, preso na parede
  const buf = new P.Buf(W, H);
  chapa(buf, [[5, 68], [43, 67], [44, 91], [6, 92]], tabuas(5, 15, true), MAD_CLARA);
  chapa(buf, [[1, 66], [24, 56], [48, 65], [48, 68], [24, 60], [1, 69]], telhas(5, 4, 5), TELHA);
  for (const [x, y, w, h, t] of [[9, 74, 8, 10, 0], [19, 72, 11, 15, 1], [32, 74, 8, 11, 0]]) { buf.rect(x, y + 1, x + w + 1, y + h + 1, rgb(MAD[1])); buf.rect(x, y, x + w, y + h, t ? [246, 226, 172] : [224, 206, 168]); for (let k = 3; k < h - 1; k += 2) buf.rect(x + 1, y + k, x + w - 1 - (k % 3), y + k + 1, [128, 92, 78]); buf.pset(x + (w >> 1), y, [220, 50, 44]); }
  buf.rect(22, 73, 27, 76, [228, 172, 40]); // selo de ouro do primeiro lugar
  // placa com o nome, como a do porto, pendurada na frente do telhado
  chapa(buf, [[4, 53], [45, 52], [44, 65], [5, 66]], tabuas(5, 13, true), MAD_CLARA); buf.rect(7, 66, 8, 70, ESCURO); buf.rect(40, 65, 41, 69, ESCURO);
  P.text(buf, 11, 57, 'RANKING', ESCURO); P.text(buf, 10, 56, 'RANKING', [255, 240, 200]);
  buf.blob(24, 49, 3.6, [240, 232, 214], 1); buf.rect(22, 51, 27, 53, [240, 232, 214]); buf.rect(22, 48, 24, 50, ESCURO); buf.rect(25, 48, 27, 50, ESCURO); // caveira
  alvo.sprite(buf, dx, dy);
}
const alvo = (buf, x, base) => { // alvo de palha: o canto do Arqueiro
  sombra(buf, x + 8, base, 10, 3); buf.line(x + 2, base, x + 6, base - 12, ESCURO, 3); buf.line(x + 14, base, x + 10, base - 12, ESCURO, 3); buf.line(x + 2, base, x + 6, base - 12, rgb(MAD[4])); buf.line(x + 14, base, x + 10, base - 12, rgb(MAD[4]));
  for (const [r, c] of [[9, ESCURO], [8, [222, 186, 110]], [6, [214, 56, 50]], [4, [242, 228, 196]], [2, [214, 56, 50]]]) buf.blob(x + 8, base - 13, r, c, 1);
  buf.line(x + 9, base - 14, x + 15, base - 19, [236, 226, 200]); buf.rect(x + 14, base - 21, x + 17, base - 18, [88, 190, 110]);
};
const livros = (buf, x, base) => { // pilha de livros e bola de cristal: o canto do Mago
  sombra(buf, x + 7, base, 9, 3); let y = base; for (const [w, dx, c] of [[14, 0, [128, 44, 60]], [12, 2, [48, 76, 142]], [13, 0, [70, 120, 74]]]) { buf.rect(x + dx - 1, y - 5, x + dx + w + 1, y + 0, ESCURO); buf.rect(x + dx, y - 4, x + dx + w, y - 1, c); buf.rect(x + dx + w - 2, y - 3, x + dx + w, y - 1, [240, 226, 190]); y -= 4; }
  buf.rect(x + 3, y - 2, x + 11, y, rgb(MAD[3])); buf.blob(x + 7, y - 6, 5, ESCURO, 1); buf.blob(x + 7, y - 6, 4, [110, 70, 190], 1); buf.blob(x + 6, y - 7, 2, [196, 160, 255], 1); buf.pset(x + 5, y - 8, [255, 255, 255]);
};
const boneco = (buf, x, base) => { // boneco de treino: o canto do Guerreiro
  sombra(buf, x + 8, base, 8, 3); buf.rect(x + 6, base - 8, x + 10, base, ESCURO); buf.rect(x + 7, base - 8, x + 9, base, rgb(MAD[4]));
  buf.rect(x - 1, base - 16, x + 17, base - 12, ESCURO); buf.rect(x, base - 15, x + 16, base - 13, rgb(MAD[4]));
  buf.rect(x + 3, base - 19, x + 13, base - 6, ESCURO); buf.rect(x + 4, base - 18, x + 12, base - 7, [204, 160, 88]); buf.rect(x + 4, base - 13, x + 12, base - 12, rgb(MAD[2])); buf.line(x + 5, base - 17, x + 10, base - 9, [150, 108, 58]);
  buf.blob(x + 8, base - 22, 5, ESCURO, 1); buf.blob(x + 8, base - 22, 4, [222, 186, 110], 1); buf.rect(x + 5, base - 23, x + 11, base - 22, [214, 56, 50]);
};
// Lado de um lugar ao ar livre (`lado` -1 esquerda, 1 direita): mureta de pedra e, no vão das linhas 8 e 9, a passagem entre dois pilares. Fechada, é só a mureta.
const VAO = [128, 160];
function lateral(buf, lado, y0 = RUA + 4, fechada = false) {
  const x0 = lado < 0 ? 0 : W - 9, x1 = x0 + 9, pedra = P.rockHeight({ sx: 8, sy: 6, seed: 31, crack: 0.2 });
  for (const [a, b] of fechada ? [[y0, H]] : [[y0, VAO[0] - 8], [VAO[1] + 10, H]]) {
    P.surface(buf, { height: pedra, cols: PEDRA, relief: 2, x0, x1, y0: a, y1: b, moss: MUSGO, mossCut: 0.5 });
    const q = lado < 0 ? x1 : x0 - 1; buf.rect(q, a, q + 1, b, ESCURO); buf.rect(lado < 0 ? x1 - 2 : x0, a, lado < 0 ? x1 : x0 + 2, b, rgb(PEDRA[6]));
  }
  if (fechada) return;
  for (const base of [VAO[0], VAO[1] + 14]) { const x = lado < 0 ? 0 : W - 12; sombra(buf, x + 6, base, 9, 3); chapa(buf, [[x, base], [x, base - 17], [x + 11, base - 17], [x + 11, base]], pedra, PEDRA, { relief: 2, moss: MUSGO, mossCut: 0.6 }); buf.rect(x - 1, base - 20, x + 13, base - 17, rgb(PEDRA[6])); buf.rect(x - 1, base - 21, x + 13, base - 20, ESCURO); buf.rect(x - 1, base - 17, x + 13, base - 16, ESCURO); }
  for (let y = VAO[0]; y < VAO[1] - 3; y++) for (let k = 0; k < 14; k++) P.blend(buf, lado < 0 ? k : W - 1 - k, y, [255, 178, 104], 0.42 * (1 - k / 14)); // a luz da rua ao lado entra pelo vão
}
const lanternasDoVao = (lado) => [VAO[0] - 25, VAO[1] - 11].map((y) => ({ x: lado < 0 ? 5 : W - 6, y }));
// As duas tábuas de uma placa, no estilo das do porto e do ranking: letras claras e uma seta para o lado da passagem. `x0` e `y` são o canto de cima.
const largura = (texto) => texto.length * 4 + 15;
function tabuasDaPlaca(buf, x0, y, texto, lado) {
  const x1 = x0 + largura(texto);
  for (const [a, b, c, d, q] of [[x0, x1 - 2, y, y + 6, 61], [x0 + 2, x1, y + 7, y + 13, 67]]) chapa(buf, [[a, c], [b, c], [b, d], [a, d]], tabuas(8, q, true), MAD_CLARA); // tábuas desencontradas
  for (const [a, b] of [[x0 + 1, y + 2], [x1 - 4, y + 2], [x0 + 3, y + 10], [x1 - 2, y + 10]]) buf.pset(a, b, rgb(FERRO[1])); // pregos
  const tx = x0 + (lado < 0 ? 12 : 4), sx = lado < 0 ? x0 + 4 : x1 - 6, limpo = texto.replace('Ç', 'C'), ced = texto.indexOf('Ç');
  for (const [d, c] of [[1, ESCURO], [0, [255, 240, 200]]]) {
    P.text(buf, tx + d, y + 4 + d, limpo, c); if (ced >= 0) buf.rect(tx + d + 1 + ced * 4, y + 9 + d, tx + d + 2 + ced * 4, y + 11 + d, c);
    for (let k = 0; k < 3; k++) buf.rect((lado < 0 ? sx + k : sx + 2 - k) + d, y + 6 - k + d, (lado < 0 ? sx + k : sx + 2 - k) + d + 1, y + 7 + k + d, c);
  }
}
function placa(buf, cx, base, texto, lado) { // num poste central
  const y = base - 24;
  sombra(buf, cx, base, 7, 2.4); buf.rect(cx - 2, y - 4, cx + 2, base, ESCURO); buf.rect(cx - 1, y - 3, cx + 1, base - 1, rgb(MAD[5])); buf.rect(cx, y - 3, cx + 1, base - 1, rgb(MAD[3])); buf.rect(cx - 3, y - 4, cx + 3, y - 2, ESCURO); buf.rect(cx - 2, y - 4, cx + 2, y - 3, rgb(MAD_CLARA[5]));
  tabuasDaPlaca(buf, cx - (largura(texto) >> 1), y, texto, lado);
}
// A mesma placa, suspensa por correntes numa haste alta que sai do pilar da passagem: fica acima da rua (linha 80) e ninguém esbarra nela.
function placaAlta(buf, lado, texto, y = 62) {
  const w = largura(texto), x0 = lado < 0 ? 5 : W - 5 - w, px = lado < 0 ? 3 : W - 4, braco = y - 6, pe = VAO[0] - 21, [a, b] = lado < 0 ? [px, x0 + w - 2] : [x0 + 2, px];
  buf.rect(px - 3, braco - 4, px + 3, pe, ESCURO); buf.rect(px - 2, braco - 3, px + 2, pe, rgb(MAD[5])); buf.rect(px, braco - 3, px + 2, pe, rgb(MAD[3])); buf.rect(px - 3, braco - 5, px + 3, braco - 3, rgb(MAD_CLARA[5])); // haste
  buf.rect(a, braco - 2, b + 1, braco + 2, ESCURO); buf.rect(a, braco - 1, b, braco + 1, rgb(MAD_CLARA[4])); buf.rect(a, braco - 1, b, braco, rgb(MAD_CLARA[6])); // braço
  buf.line(px, braco + 11, px - lado * 10, braco + 1, ESCURO, 3); buf.line(px, braco + 11, px - lado * 10, braco + 1, rgb(MAD[5])); // escora
  for (const x of [x0 + 7, x0 + w - 8]) for (let j = braco + 1; j < y; j++) buf.rect(x - (j % 2), j, x + 1 + (j % 2), j + 1, rgb(FERRO[j % 2 ? 5 : 2])); // correntes
  tabuasDaPlaca(buf, x0, y, texto, lado);
}
// Varal de lanternas entre dois pontos: devolve onde fica cada uma.
const varal = (x0, y0, x1, y1, flecha, n) => Array.from({ length: n }, (_, i) => { const t = (i + 0.5) / n; return [Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t + flecha * 4 * t * (1 - t))]; });
const VARAIS = [[82, 40, 102, 36, 14, 3], [155, 36, 184, 42, 15, 4]], NAVIO = [127, 61, 0.36];

// Sol poente; com a maldição, lua doente; no fim, eclipse.
function astro(buf, x, y, r, halo) {
  cresce(buf, x, y, halo + MAL * 6, [[255, 196, 104], [170, 255, 170], [255, 70, 40]][MAL], 0.75);
  buf.blob(x, y, r, [[255, 238, 176], [226, 255, 206], [255, 190, 96]][MAL], 1);
  if (MAL === 1) for (const [a, b, q] of [[-5, -6, 3], [4, -3, 2], [-1, 2, 2.4]]) buf.blob(x + a, y + b, q, [176, 222, 160], 1);
  if (MAL === 2) buf.blob(x, y - 1, r - 2, [18, 4, 16], 1);
}
const BRILHO = () => [[255, 206, 120], [206, 255, 170], [255, 120, 60]][MAL], NEVOA = () => [[186, 130, 180], [120, 210, 150], [170, 50, 70]][MAL];
const luzDosPostes = (l, dy, forca) => [...l.map((p) => ({ x: p.x, y: p.y + dy, r: 62, forca, ...(fatuo(p.x >> 3) ? { cor: LUZ_FATUA } : {}) })), ...l.map((p) => ({ ...p, r: 16, sy: 1, forca: 0.5, ...(fatuo(p.x >> 3) ? { cor: LUZ_FATUA } : {}) }))];
// Rachaduras acesas no calçamento, sempre rentes ao chão: o herói anda por cima delas.
function estragoNoChao(buf) {
  const l = [[96, 128, 34, 2.7, 3], [158, 146, 30, 0.5, 8]]; if (MAL === 2) l.push([128, 156, 34, 1.9, 5], [60, 104, 36, 0.2, 11], [196, 176, 34, 2.9, 14], [30, 150, 26, 0.7, 17], [172, 100, 24, 0.1, 21]);
  return l.flatMap((a) => rachadura(buf, ...a));
}
// Tentáculos que sobem pelas casas. Vêm antes das placas, que continuam legíveis.
function estragoNasCasas(buf) {
  if (MAL === 1) {
    tentaculo(buf, [[238, 78], [228, 64], [236, 52], [230, 42]], 2.8); tentaculo(buf, [[14, 79], [8, 60], [15, 48], [9, 36], [15, 27]], 3);
    for (const [a, b] of [[20, 27], [52, 22], [76, 24], [196, 30], [226, 30]]) for (let k = 0; k < 7; k++) buf.pset(a + (k % 3 === 2 ? 1 : 0), b + k, rgb(CARNE[1][k > 4 ? 5 : 3])); // limo que escorre dos telhados
    return;
  }
  tentaculo(buf, [[2, 80], [6, 62], [20, 54], [12, 40], [24, 28], [14, 18]], 5); tentaculo(buf, [[90, 82], [86, 66], [90, 50], [80, 38], [86, 26]], 4.2);
  tentaculo(buf, [[178, 82], [184, 66], [178, 52], [190, 40], [182, 30]], 4.4); tentaculo(buf, [[254, 80], [246, 66], [252, 48], [240, 36], [246, 22]], 5);
}
// O que brota nos cantos onde ninguém pisa: em volta da âncora, nas casas, no mural e na borda da praça.
function estragoNaPraca(buf) {
  const { x, y } = MONUMENTO;
  if (MAL === 1) {
    tentaculo(buf, [[x - 20, y + 2], [x - 8, y - 6], [x + 7, y - 14], [x - 4, y - 24], [x + 6, y - 33]], 3.4);
    return;
  }
  tentaculo(buf, [[x + 24, y + 4], [x + 10, y - 4], [x - 9, y - 12], [x + 8, y - 22], [x - 7, y - 32], [x + 5, y - 44]], 5);
  tentaculo(buf, [[x - 22, y + 4], [x - 27, y - 10], [x - 20, y - 20], [x - 26, y - 29]], 3.4);
  tentaculo(buf, [[6, 190], [2, 176], [10, 166], [4, 154]], 4); tentaculo(buf, [[252, 190], [246, 176], [252, 164], [244, 154]], 4);
}

function praca() {
  const HZ = 50, fixo = new P.Buf(W, H), acima = new P.Buf(W, H);
  P.sky(fixo, { cols: CEU, y0: 0, y1: HZ });
  P.clouds(fixo, { base: 26, h: 18, cols: NUVEM, t: 0, T: LOOP, amount: 0.95, seed: 21, sun: [0, 0.9] });
  astro(fixo, 128, HZ - 1, 15, 34);
  for (let y = HZ; y < RUA; y++) for (let x = 80; x < 186; x++) fixo.pset(x, y, P.ramp(MAR, P.clamp((y - HZ) / 26)));
  if (!MAL) navioLonge(fixo, ...NAVIO); // depois do Arco 1 o navio já se foi
  for (const [a, b] of [[0, 20], [230, W]]) P.surface(fixo, { height: (x, y) => P.fbm(x * 0.25, y * 0.25, 2, 17) * 1.6, cols: MUSGO, relief: 2.4, x0: a, x1: b, y0: 40, y1: RUA, mask: (x, y) => y > 46 + P.fbm(x * 0.2, 1, 2, 5) * 12 });
  // muro baixo e a descida para o porto, com degraus
  P.surface(fixo, { height: P.rockHeight({ sx: 10, sy: 6, seed: 9, crack: 0.2 }), cols: PEDRA, relief: 2, x0: 78, x1: 188, y0: 66, y1: RUA + 1, moss: MUSGO, mossCut: 0.5, mask: (x) => x < 104 || x > 152 });
  for (const [a, b] of [[78, 104], [152, 188]]) { fixo.rect(a, 64, b, 67, rgb(PEDRA[6])); fixo.rect(a, 63, b, 64, ESCURO); }
  for (let k = 0; k < 4; k++) { fixo.rect(111, 67 + k * 4, 146, 70 + k * 4, rgb(PEDRA[4 + (k > 1 ? 1 : 0)])); fixo.rect(111, 70 + k * 4, 146, 71 + k * 4, rgb(PEDRA[1])); }
  P.surface(fixo, { height: calcada, cols: PISO, relief: 1.7, dither: 0.12, gain: 1.12, y0: RUA, y1: H, moss: MUSGO, mossCut: 0.7, mossUp: 0.34 });
  for (let y = RUA; y < RUA + 5; y++) for (let x = 0; x < W; x++) if (x < 100 || x > 156) P.blend(fixo, x, y, [18, 12, 34], 0.55 * (1 - (y - RUA) / 5));
  if (MAL === 2) { tentaculo(fixo, [[112, 74], [106, 56], [114, 42], [108, 30], [116, 20]], 5); tentaculo(fixo, [[146, 74], [150, 58], [142, 46], [148, 34], [140, 26]], 4.5); tentaculo(fixo, [[128, 72], [131, 60], [126, 50], [130, 42]], 3); } else if (MAL) tentaculo(fixo, [[134, 70], [138, 60], [131, 52], [135, 45]], 2.6);
  casaHeroi(fixo); casaMaga(fixo); arco(fixo);
  const fendas = MAL ? estragoNoChao(fixo) : [];
  // árvore e mato nas pontas de baixo, fechando a praça
  lateral(fixo, -1); lateral(fixo, 1); barrilP(fixo, 228, 188);
  if (MAL) estragoNasCasas(fixo); ancora(fixo); if (MAL) estragoNaPraca(fixo); placaAlta(fixo, -1, 'MERCADO'); placaAlta(fixo, 1, 'TREINO');
  const postes = [poste(fixo, 92, 112, 30, -1), poste(fixo, 164, 112, 30, 1), poste(fixo, 104, 184, 30, -1), poste(fixo, 152, 184, 30, 1)];
  const parede = [{ x: 69, y: 62 }, { x: 188, y: 64 }, ...lanternasDoVao(-1), ...lanternasDoVao(1)]; // lanternas junto das portas e das saídas
  for (const l of parede) LANTERNA(fixo, l.x, l.y);
  const lampadas = VARAIS.flatMap((v) => varal(...v));
  const luzes = [...luzDosPostes(postes, 24, 1.2), { x: 62, y: 74, r: 36, forca: 0.95 }, { x: 188, y: 68, r: 30, forca: 0.5 }, ...[28, 228].map((x) => ({ x, y: 68, r: 30, forca: 0.7 })),
    { x: 206, y: 78, r: 44, forca: 0.8, cor: [0.8, 0.4, 1.1] }, { x: 24, y: 66, r: 32, forca: 1 }, { x: 41, y: 34, r: 24, forca: 0.7 }, { x: 128, y: 140, r: 36, forca: 0.9 }, ...[4, 252].map((x) => ({ x, y: 142, r: 46, forca: 1.1 })), { x: 128, y: 74, r: 34, forca: 0.8, cor: [1.2, 0.6, 0.3] }, ...lampadas.map(([x, y]) => ({ x, y: y + 6, r: 20, forca: 0.35 }))];
  const amb = (x, y) => [y < RUA ? [0.62, 0.48, 0.74] : [0.58, 0.47, 0.8], [0.42, 0.58, 0.64], [0.6, 0.34, 0.46]][MAL];
  // o céu e o mar não recebem o anoitecer: já nascem com as cores dele
  const eCeu = mascaraDoFundo((b) => { casaHeroi(b); casaMaga(b); arco(b); if (!MAL) navioLonge(b, ...NAVIO); for (const [a, c] of [[0, 20], [230, W]]) for (let y = 40; y < RUA; y++) for (let x = a; x < c; x++) if (y > 46 + P.fbm(x * 0.2, 1, 2, 5) * 12) b.pset(x, y, ESCURO); for (const [a, c] of [[78, 104], [152, 188]]) b.rect(a, 63, c, RUA, ESCURO); b.rect(111, 67, 146, RUA, ESCURO); b.rect(0, RUA, W, H, ESCURO); for (const l of [[92, -1], [164, 1]]) poste(b, l[0], 112, 30, l[1]); });
  const vidros = acesos(fixo);
  ilumina(fixo, amb, luzes, (x, y) => !eCeu.has(y * W + x));
  for (const [k, c] of vidros) fixo.px[k] = c;
  const mAcima = acima.px.slice(); ilumina(acima, amb, luzes, (x, y) => !!(mAcima[y * W + x] >>> 24));
  // Quem está atrás do monumento aparece atrás dele: a parte alta da âncora vai também na camada da frente. Dali para baixo é o lado de quem passa.
  const alto = new P.Buf(W, H); ancora(alto); if (MAL) estragoNaPraca(alto);
  for (let y = 0; y < MONUMENTO.y - 9; y++) for (let x = MONUMENTO.x - 28; x < MONUMENTO.x + 28; x++) if (alto.px[y * W + x] >>> 24 === 255) acima.px[y * W + x] = fixo.px[y * W + x];
  const fumaca = new P.Smoke({ height: 26, width: 2, cols: [[120, 70, 120], [206, 130, 130]], swayAmp: 4, warp: 14, seed: 4 });
  const quadro = (buf, f) => {
    buf.px.set(fixo.px);
    // brilho do sol na água
    for (let y = HZ + 1; y < 66; y++) for (let x = 84; x < 182; x++) { if (!eCeu.has(y * W + x)) continue; const larg = 6 + (y - HZ) * 1.6, n = P.loopNoise(x * 0.16, y * 0.9, f, LOOP, 0.12, 2, 5); if (n > 0.5 + Math.abs(x - 128) / larg * 0.12) buf.pset(x, y, Math.abs(x - 128) < larg ? BRILHO() : rgb(MAR[0])); }
    if (!MAL) navioLuz(buf, ...NAVIO, f);
    for (const l of [...postes, ...parede]) chama(buf, l.x, l.y, f, l.x);
    for (const [x, y] of VELAS) { const k = (f + x) % 4; buf.pset(x, y - 1, [255, 240, 170]); buf.pset(x, y - 2, k === 1 ? [255, 160, 60] : [255, 214, 110]); if (k > 1) buf.pset(x, y - 3, [255, 140, 50]); cresce(buf, x, y - 1, 6, [255, 170, 80], 0.28 + 0.06 * (k % 2)); }
    for (const v of VARAIS) { let a = [v[0], v[1]]; for (const b of [...varal(v[0], v[1], v[2], v[3], v[4], 24), [v[2], v[3]]]) { buf.line(a[0], a[1], b[0], b[1], [40, 22, 44]); a = b; } }
    lampadas.forEach(([x, y], i) => { if (MAL === 2 && i % 3 === 1) return; const c = fatuo(i) ? FOGO_FATUO : [[255, 190, 80], [255, 120, 70], [255, 226, 130]][i % 3], v = (f + i * 5) % LOOP; buf.rect(x - 1, y, x + 2, y + 1, ESCURO); buf.rect(x - 2, y + 1, x + 3, y + 5, c); buf.rect(x - 1, y + 2, x + 2, y + 4, [255, 246, 206]); buf.rect(x - 1, y + 5, x + 2, y + 6, ESCURO); cresce(buf, x, y + 3, 9, c, v < 6 ? 0.36 : 0.3); });
    fumacaEm(buf, fumaca, 78, 3, f);
    for (const [x, w, y] of [[34, 60, 182], [214, 58, 186], [128, 70, 192]]) P.mist(buf, { x, y, w, h: 15 + MAL * 5, below: 9, t: f, T: LOOP, col: NEVOA(), strength: 0.62 + MAL * 0.06, rise: 0.04 });
    P.mist(buf, { x: 128, y: 82, w: 34, h: 13 + MAL * 5, below: 7, t: f, T: LOOP, col: MAL ? NEVOA() : [226, 150, 150], strength: 0.75, rise: 0.05 }); // névoa que sobe do porto pelo arco
    if (MAL) {
      pulsa(buf, fendas, f); olho(buf, 41, 34, f); olho(buf, 208, 45, f, 11);
      for (const [x, y, q] of [[58, 7, 0], [160, 26, 9], [100, 26, 15], ...(MAL === 2 ? [[30, 10, 5], [236, 44, 12], [48, 52, 18], [228, 93, 3]] : [])]) corvo(buf, x, y, f, q);
      if (MAL === 2) cinzas(buf, f);
    }
  };
  return { quadro, frente: acima, nome: 'Praça' + FASE(), mapa: PRACA, legenda: { H: 'Casa do herói (Arcade)', P: 'Caminho do porto', M: 'Casa da Setealém', E: 'Rua do Mercado', D: 'Pátio de Treino' },
    nota: 'O centro da vila, só com a âncora e as passagens: casas e porto ao fundo, a Rua do Mercado à esquerda e o Pátio de Treino à direita, com as placas suspensas.', atores: [{ quem: 'warrior', x: 112, y: 160 }] };
}

// ---------- Rua do Mercado e Pátio de Treino ----------
// Monta um lugar ao ar livre: `ceu` é pintado com as cores do poente (não recebe o anoitecer) e `pecas` devolve { postes, parede, fendas }.
function arLivre({ ceu, pecas, frente, luzes, anima, nome, ...resto }) {
  const fundo = new P.Buf(W, H), fixo = new P.Buf(W, H), acima = frente && new P.Buf(W, H);
  P.sky(fundo, { cols: CEU, y0: 0, y1: 62 }); ceu(fundo);
  const { postes = [], parede = [], fendas = [] } = pecas(fixo); for (const l of parede) LANTERNA(fixo, l.x, l.y);
  const amb = (x, y) => [y < RUA ? [0.62, 0.48, 0.74] : [0.58, 0.47, 0.8], [0.42, 0.58, 0.64], [0.6, 0.34, 0.46]][MAL], todas = [...luzDosPostes(postes, 24, 1.2), ...luzDosPostes(parede, 12, 0.8), ...luzes];
  const escurece = (b) => { const m = b.px.slice(), v = acesos(b); ilumina(b, amb, todas, (x, y) => !!(m[y * W + x] >>> 24)); for (const [k, c] of v) b.px[k] = c; };
  escurece(fixo); if (frente) { frente(acima); escurece(acima); }
  return { ...resto, nome: nome + FASE(), frente: acima || null, quadro(buf, f) {
    buf.px.set(fundo.px); buf.sprite(fixo, 0, 0);
    for (const l of [...postes, ...parede]) chama(buf, l.x, l.y, f, l.x);
    anima(buf, f);
    for (const [x, w, y] of [[34, 60, 184], [214, 58, 188], [128, 70, 194]]) P.mist(buf, { x, y, w, h: 13 + MAL * 5, below: 8, t: f, T: LOOP, col: NEVOA(), strength: 0.55 + MAL * 0.08, rise: 0.04 });
    pulsa(buf, fendas, f); if (MAL === 2) cinzas(buf, f);
  } };
}
const beiral = (buf) => { for (let y = RUA; y < RUA + 5; y++) for (let x = 0; x < W; x++) P.blend(buf, x, y, [18, 12, 34], 0.55 * (1 - (y - RUA) / 5)); }; // sombra das casas no chão
const casasLonge = (buf, lista) => { const c = [[52, 28, 78], [28, 50, 74], [44, 10, 32]][MAL]; for (const [x, w, h] of lista) { buf.rect(x, 80 - h, x + w, 80, c); buf.poly([[x - 3, 80 - h], [x + w / 2, 70 - h], [x + w + 3, 80 - h]], P.mix(c, ESCURO, 0.3)); if (w > 12) buf.rect(x + (w >> 1) - 1, 86 - h, x + (w >> 1) + 2, 90 - h, fatuo(x >> 3) ? FOGO_FATUO : [255, 196, 96]); } };
const calcadaReta = (x, y) => { const j = Math.floor(y / 7), b = (y / 7) % 1, u = x / 12 + (j % 2) * 0.5 + P.hash(j, 1, 9) * 0.3, i = Math.floor(u), a = u - i, borda = Math.min(a * 11, (1 - a) * 11, b * 7, (1 - b) * 7); return P.hash(i + 50, j, 14) * 0.3 + Math.min(1, borda / 1.6) * 0.42 + (P.fbm(x * 0.2, y * 0.25, 2, 16) - 0.5) * 0.35; };

const MERCADO = ['################', '################', '################', '################', '##########VVV###',
  '##...........###', '#..B...........#', '#..............#', '...............S', '#..............S', '###............#', '####..#..#.....#'].map((l) => l.replace(/^\./, '#'));
const ARDOSIA = rampa(222, 0.22, 0.08, 0.46), TELHA_VERDE = rampa(150, 0.36, 0.08, 0.44), CARVAO = rampa(250, 0.1, 0.05, 0.34, 5);
const FORNO = { x: 34, y: 80, w: 44, h: 34 };
function forja(buf) {
  chapa(buf, [[12, RUA], [14, 36], [104, 34], [106, RUA]], P.rockHeight({ sx: 10, sy: 7, seed: 41, crack: 0.2 }), PEDRA, { relief: 2, moss: MUSGO, mossCut: 0.65 });
  chapa(buf, [[82, 26], [83, 2], [98, 2], [99, 26]], P.rockHeight({ sx: 7, sy: 5, seed: 43, crack: 0.2 }), PEDRA, { relief: 2 }); buf.rect(80, 0, 101, 3, rgb(PEDRA[5])); buf.rect(80, 3, 101, 4, ESCURO); // chaminé
  chapa(buf, [[4, 39], [22, 16], [90, 13], [114, 36], [108, 39], [8, 42]], telhas(7, 5, 23), ARDOSIA, { shade: (x, y) => 0.8 + 0.45 * P.clamp((y - 12) / 26) }); buf.line(5, 41, 112, 38, rgb(ARDOSIA[1]), 2); buf.line(22, 16, 90, 13, rgb(ARDOSIA[6]));
  // boca da oficina: escura, com o forno aceso no fundo
  const { x, y, w, h } = FORNO; buf.rect(x - 4, y - h - 4, x + w + 4, y, ESCURO); buf.rect(x - 3, y - h - 3, x + w + 3, y - h + 1, rgb(MAD[4])); buf.rect(x - 3, y - h, x, y, rgb(MAD[3])); buf.rect(x + w, y - h, x + w + 3, y, rgb(MAD[3])); buf.rect(x, y - h + 1, x + w, y, [38, 22, 30]);
  chapa(buf, [[x + 8, y], [x + 8, y - 22], [x + 14, y - 28], [x + 30, y - 28], [x + 36, y - 22], [x + 36, y]], P.rockHeight({ sx: 6, sy: 4, seed: 47, crack: 0.22 }), TELHA, { relief: 1.8, shade: () => 0.62 });
  for (let j = 0; j < 14; j++) for (let i = -9; i < 9; i++) if (j < 8 || Math.hypot(i + 0.5, j - 8) < 9) buf.pset(x + 22 + i, y - 4 - j, [60, 14, 12]); buf.rect(x + 12, y - 4, x + 32, y - 2, rgb(PEDRA[5]));
  // ferramentas na parede e placa com a bigorna
  const ferramenta = (px, t) => { buf.rect(px, 50, px + 1, 64, rgb(MAD_CLARA[5])); if (t) buf.rect(px - 2, 49, px + 4, 53, rgb(FERRO[5])); else { buf.line(px - 1, 50, px - 2, 56, rgb(FERRO[5])); buf.line(px + 2, 50, px + 3, 56, rgb(FERRO[4])); } };
  buf.rect(15, 47, 30, 49, rgb(MAD[4])); ferramenta(18, 1); ferramenta(25, 0);
  chapa(buf, [[84, 46], [101, 46], [101, 60], [84, 60]], tabuas(5, 33, true), MAD_CLARA); buf.rect(88, 50, 98, 53, ESCURO); buf.rect(86, 50, 88, 52, ESCURO); buf.rect(91, 53, 95, 55, ESCURO); buf.rect(89, 55, 97, 57, ESCURO);
}
const bigorna = (buf, x, base) => { sombra(buf, x + 8, base, 9, 3); chapa(buf, [[x + 3, base - 6], [x + 13, base - 6], [x + 14, base], [x + 2, base]], tabuas(3, 51), MAD); // cepo e bigorna
  buf.poly([[x - 2, base - 13], [x + 1, base - 15], [x + 16, base - 15], [x + 16, base - 11], [x + 11, base - 10], [x + 12, base - 6], [x + 4, base - 6], [x + 5, base - 10], [x + 1, base - 11]], ESCURO); buf.rect(x + 1, base - 14, x + 15, base - 12, rgb(FERRO[5])); buf.rect(x - 1, base - 13, x + 2, base - 12, rgb(FERRO[4])); buf.rect(x + 6, base - 12, x + 11, base - 7, rgb(FERRO[3])); buf.rect(x + 1, base - 14, x + 15, base - 13, rgb(FERRO[6])); buf.rect(x + 7, base - 16, x + 14, base - 14, [255, 150, 60]); buf.rect(x + 8, base - 16, x + 12, base - 15, [255, 236, 150]); };
function lojaOscar(buf) {
  chapa(buf, [[150, RUA], [152, 42], [238, 40], [240, RUA]], tabuas(6, 27), MAD);
  chapa(buf, [[147, 44], [150, 24], [240, 22], [244, 43]], tabuas(5, 29, true), REBOCO); for (const [a, b, c, d] of [[148, 43, 243, 42], [168, 24, 167, 43], [222, 23, 223, 42]]) buf.line(a, b, c, d, rgb(MAD[2]), 2);
  chapa(buf, [[140, 28], [160, 8], [230, 5], [252, 26], [246, 28], [145, 31]], telhas(6, 5, 37), TELHA_VERDE, { shade: (x, y) => 0.8 + 0.45 * P.clamp((y - 4) / 26) }); buf.line(142, 30, 250, 27, rgb(TELHA_VERDE[1]), 2); buf.line(160, 8, 230, 5, rgb(TELHA_VERDE[6]));
  // vão da loja, com a prateleira no fundo; o balcão vem depois, por cima do Seu Oscar (ver balcao)
  const { x, y, w, h } = LOJA; buf.rect(x - 4, y - 3, x + w + 4, y + h, ESCURO); buf.rect(x - 3, y - 2, x + w + 3, y + h, rgb(MAD_CLARA[3])); buf.rect(x, y, x + w, y + h, [58, 34, 44]);
  for (const k of [13]) { buf.rect(x, y + k, x + w, y + k + 1, rgb(MAD_CLARA[4])); buf.rect(x, y + k + 1, x + w, y + k + 2, ESCURO); for (let i = 0; i < 10; i++) { const c = [[216, 50, 48], [58, 111, 216], [58, 170, 90], [226, 170, 60], [150, 80, 200]][(i * 3 + k) % 5], a = x + 2 + i * 4, q = 4 + (i * 7 + k) % 3; if (a > x + 9 && a < x + 31) continue; buf.rect(a, y + k - q, a + 2, y + k, P.mix(c, ESCURO, 0.25)); buf.pset(a, y + k - q, P.mix(c, [255, 255, 255], 0.4)); } }
  for (let j = 0; j < 7; j++) for (let i = -4; i < w + 4; i++) { const f = Math.floor((i + 4) / 5.2), borda = Math.abs((((i + 4) / 5.2) % 1) - 0.5); if (j > 5 && borda > 0.3) continue; buf.pset(x + i, y - 3 + j, j === 0 ? ESCURO : P.mix(f % 2 ? [240, 222, 186] : [206, 48, 52], ESCURO, j > 4 ? 0.3 : 0.1)); } // toldo curto
  chapa(buf, [[162, 30], [206, 29], [206, 41], [162, 42]], tabuas(5, 39, true), MAD_CLARA); P.text(buf, 167, 34, 'SEU OSCAR', ESCURO); P.text(buf, 166, 33, 'SEU OSCAR', [255, 240, 200]);
}
const LOJA = { x: 163, y: 48, w: 42, h: 32 };
function balcao(buf) { // na própria casa, embaixo da placa: cobre o Seu Oscar da cintura para baixo
  const { x, w } = LOJA, y = 70; buf.rect(x - 6, y - 1, x + w + 6, RUA + 1, ESCURO); P.surface(buf, { height: tabuas(6, 19), cols: MAD, relief: 1.6, x0: x - 5, x1: x + w + 5, y0: y + 2, y1: RUA }); buf.rect(x - 5, y, x + w + 5, y + 2, rgb(MAD_CLARA[6]));
  for (const [i, c, d] of [[1, [216, 50, 48], [255, 150, 130]], [7, [58, 111, 216], [150, 200, 255]], ]) { buf.rect(x + i, y - 7, x + i + 5, y, ESCURO); buf.rect(x + i + 1, y - 6, x + i + 4, y - 1, c); buf.rect(x + i + 1, y - 6, x + i + 2, y - 3, d); buf.rect(x + i + 1, y - 9, x + i + 4, y - 7, rgb(MAD_CLARA[5])); }
  // cesto de pães, do outro lado
  for (const [i, j] of [[31, 6], [36, 7], [33, 9]]) { buf.blob(x + i + 1.5, y - j, 3.6, ESCURO, 1, 0, 0.72); buf.blob(x + i + 1.5, y - j, 2.8, [214, 148, 78], 1, 0, 0.72); buf.pset(x + i, y - j - 1, [250, 206, 140]); buf.pset(x + i + 2, y - j - 1, [250, 206, 140]); }
  buf.rect(x + 27, y - 6, x + 43, y, ESCURO); for (let i = 0; i < 14; i++) for (let j = 0; j < 4; j++) buf.pset(x + 28 + i, y - 5 + j, rgb(MAD_CLARA[(i + j * 2) % 4 < 2 ? 5 : 3]));
}
const b2 = (buf, x, y, c, g) => { buf.poly([[x - 2 - g, y - 9 - g], [x + 2 + g, y - 9 - g], [x, y - 4]], c); for (let j = -6 - g; j <= 6 + g; j++) for (let i = -2 - g; i <= 2 + g; i++) if ((i / (2.3 + g)) ** 2 + (j / (6.2 + g)) ** 2 < 1) buf.pset(x + i, y + j, c); }; // corpo e rabo de um peixe
const peixes = (buf, x, base) => { // varal de peixe secando
  sombra(buf, x + 17, base, 20, 3); for (const i of [x, x + 32]) { buf.rect(i - 1, base - 25, i + 3, base, ESCURO); buf.rect(i, base - 24, i + 2, base - 1, rgb(MAD[5])); } buf.rect(x - 2, base - 25, x + 37, base - 22, ESCURO); buf.rect(x - 1, base - 24, x + 36, base - 23, rgb(MAD_CLARA[5]));
  for (let k = 0; k < 4; k++) { const a = x + 7 + k * 7, c = k % 2 ? [150, 186, 206] : [224, 160, 130], y = base - 13; // pendurados pelo rabo
    b2(buf, a, y, ESCURO, 1); b2(buf, a, y, c, 0); buf.rect(a - 1, y - 4, a, y + 3, P.mix(c, [255, 255, 255], 0.5)); buf.pset(a + 1, y + 3, ESCURO); } };
function mercado() {
  return arLivre({ nome: 'Rua do Mercado', mapa: MERCADO, legenda: { S: 'Voltar à praça', B: 'Bigorna: aqui fica a forja', V: 'Balcão do Seu Oscar' },
    nota: 'À esquerda da praça: a forja do Tião Bigorna e a loja do Seu Oscar, que atende no balcão da própria casa.', atores: [{ quem: 'oscar', x: 176, y: 57, flat: true }, { quem: 'ferreiro', x: 64, y: 96 }, { quem: 'warrior', x: 128, y: 128 }],
    ceu(b) { P.clouds(b, { base: 24, h: 16, cols: NUVEM, t: 0, T: LOOP, amount: 0.9, seed: 33, sun: [0, 0.9] }); b.rect(0, 58, W, 82, MAR[0]); for (const [a, c] of [[0, 20], [236, W]]) P.surface(b, { height: (x, y) => P.fbm(x * 0.25, y * 0.25, 2, 17) * 1.6, cols: MUSGO.map((c) => P.mix(rgb(c), [52, 34, 82], 0.45)), relief: 2.4, x0: a, x1: c, y0: 40, y1: 82, mask: (x, y) => y > 46 + P.fbm(x * 0.2, 1, 2, 5) * 12 }); casasLonge(b, [[104, 14, 26], [121, 10, 34], [134, 16, 22]]); },
    pecas(b) {
      P.surface(b, { height: calcadaReta, cols: PISO, relief: 1.7, dither: 0.12, gain: 1.12, y0: RUA, y1: H, moss: MUSGO, mossCut: 0.7, mossUp: 0.34 });
      P.surface(b, { height: P.rockHeight({ sx: 10, sy: 6, seed: 9, crack: 0.2 }), cols: PEDRA, relief: 2, x0: 100, x1: 154, y0: 66, y1: RUA + 1, moss: MUSGO, mossCut: 0.5 }); b.rect(100, 64, 154, 67, rgb(PEDRA[6])); b.rect(100, 63, 154, 64, ESCURO);
      beiral(b); forja(b); lojaOscar(b);
      if (MAL === 1) { tentaculo(b, [[8, 80], [4, 62], [12, 50], [6, 40]], 3); tentaculo(b, [[246, 80], [238, 66], [246, 52], [240, 42]], 3); }
      if (MAL === 2) { tentaculo(b, [[4, 82], [12, 64], [4, 50], [14, 34], [8, 20]], 5); tentaculo(b, [[118, 82], [124, 66], [114, 52], [122, 38], [116, 26]], 4.6); tentaculo(b, [[250, 82], [240, 66], [250, 50], [240, 34], [246, 18]], 5); }
      const fendas = MAL ? [[110, 130, 32, 2.8, 3], [150, 150, 30, 0.4, 8], ...(MAL === 2 ? [[80, 160, 34, 0.2, 11], [180, 170, 30, 2.6, 14]] : [])].flatMap((a) => rachadura(b, ...a)) : [];
      lateral(b, -1, RUA + 4, true); lateral(b, 1); placaAlta(b, 1, 'PRAÇA');
      P.surface(b, { height: (x, y) => P.fbm(x * 0.4, y * 0.4, 2, 53) * 2, cols: CARVAO, relief: 2.6, x0: 0, x1: 26, y0: 84, y1: 104, mask: (x, y) => ((x - 8) / 17) ** 2 + ((y - 100) / 14) ** 2 < 1 && y < 102 }); // monte de carvão
      bigorna(b, 48, 111); barrilP(b, 1, 124); caixote(b, 0, 142, 13, 10); if (MAL < 2) peixes(b, 8, 184); else tentaculo(b, [[10, 190], [4, 174], [18, 164], [10, 152]], 4.4); barrilP(b, 228, 95); caixote(b, 210, 94, 14, 11);
      return { fendas, postes: [poste(b, 104, 186, 30, -1), poste(b, 152, 186, 30, 1)], parede: [{ x: 110, y: 56 }, { x: 146, y: 56 }, ...lanternasDoVao(1)] };
    },
    frente(b) { balcao(b); },
    luzes: [{ x: 56, y: 78, r: 58, forca: 1.5, cor: MAL === 2 ? [1.5, 0.5, 0.2] : [1.4, 0.66, 0.22] }, { x: 184, y: 82, r: 50, forca: 1.15 }, { x: 184, y: 40, r: 38, forca: 0.6 }, { x: 230, y: 68, r: 30, forca: 0.7 }, { x: 24, y: 168, r: 34, forca: 0.45 }, { x: 252, y: 142, r: 46, forca: 1.1 }],
    anima(b, f) {
      const { x, y } = FORNO; for (let j = 0; j < 14; j++) for (let i = -8; i < 8; i++) { const n = P.loopNoise(i * 0.28, j * 0.24 + 40, f, LOOP, 0.5, 2, 7), v = n + 0.62 - j / 15 - Math.abs(i) / 22; if (v > 0.42) b.pset(x + 22 + i, y - 5 - j, v > 0.92 ? [255, 244, 180] : v > 0.74 ? [255, 190, 70] : v > 0.56 ? [246, 112, 40] : [170, 42, 26]); }
      cresce(b, x + 22, y - 8, 24 + (f % 4 === 2 ? 1 : 0), [255, 130, 50], 0.4);
      for (let k = 0; k < 7; k++) { const q = (f + k * 7) % LOOP; if (q < 7) b.pset(57 + (P.hash(k, 1, 3) - 0.3) * q * 3.4, 95 - q * (1.6 + P.hash(k, 2, 3)) + q * q * 0.32, q < 3 ? [255, 246, 190] : [255, 160, 60]); } // faíscas da peça quente
      fumacaEm(b, FUMACA_FORJA, 90, 1, f); if (MAL) { corvo(b, 178, 7, f, 4); if (MAL === 2) corvo(b, 44, 15, f, 13); }
    } });
}
const FUMACA_FORJA = new P.Smoke({ height: 24, width: 3, cols: [[96, 62, 96], [180, 120, 120]], swayAmp: 4, warp: 12, seed: 9 });

const PATIO = ['################', '################', '################', '################', '################',
  '#..............#', '#..........#..##', '#..............#', 'E..............#', 'E..T...........#', '#...........#..#', '#......#.#....##'];
const AREIA = rampa(36, 0.3, 0.16, 0.66), LONA = rampa(220, 0.46, 0.1, 0.52), LONA_CLARA = rampa(40, 0.3, 0.2, 0.8);
function muralha(buf) { // muro do forte, com ameias, e as bandeiras
  const p = P.rockHeight({ sx: 13, sy: 8, seed: 71, crack: 0.18 });
  P.surface(buf, { height: p, cols: PEDRA, relief: 2.2, x0: 0, x1: W, y0: 42, y1: RUA, moss: MUSGO, mossCut: 0.6 });
  for (let x = -4; x < W; x += 20) { chapa(buf, [[x, 43], [x, 32], [x + 11, 32], [x + 11, 43]], p, PEDRA, { relief: 2 }); buf.rect(x, 31, x + 12, 33, rgb(PEDRA[6])); buf.rect(x, 30, x + 12, 31, ESCURO); } buf.rect(0, 42, W, 44, rgb(PEDRA[6])); buf.rect(0, 44, W, 45, ESCURO);
  for (const x of [72, 172]) { buf.rect(x - 1, 44, x + 15, 45, ESCURO); chapa(buf, [[x, 46], [x + 14, 46], [x + 14, 72], [x + 7, 67], [x, 72]], (a, b) => Math.sin(a * 0.8) * 0.3, LONA, { relief: 1.4 }); buf.rect(x - 2, 44, x + 17, 46, OURO); buf.rect(x + 7, 51, x + 8, 62, OURO); buf.rect(x + 4, 53, x + 11, 54, OURO); buf.rect(x + 6, 49, x + 9, 51, OURO); for (const [a, b] of [[3, 58], [4, 60], [5, 61], [9, 61], [10, 60], [11, 58]]) buf.rect(x + a, b, x + a + 1, b + 2, OURO); }
}
function tenda(buf) { // tenda de comando do General
  sombra(buf, 136, 82, 40, 5); const listra = (x, y) => Math.sin(x * 0.5 + y * 0.05) * 0.25;
  chapa(buf, [[104, RUA + 1], [106, 46], [166, 46], [168, RUA + 1]], listra, LONA_CLARA, { relief: 1.4 });
  for (let k = 0; k < 6; k += 2) buf.poly([[104 + k * 10.7, RUA + 1], [106 + k * 10, 46], [116 + k * 10, 46], [114.7 + k * 10.7, RUA + 1]], rgb(LONA[4]));
  chapa(buf, [[98, 48], [136, 12], [174, 48], [168, 52], [104, 52]], (x, y) => Math.sin(Math.atan2(x - 136, y - 4) * 14) * 0.4, LONA, { relief: 1.8, shade: (x) => 1.15 - 0.3 * P.clamp((x - 100) / 72) });
  for (let i = 100; i < 172; i += 8) buf.poly([[i, 51], [i + 8, 51], [i + 4, 56]], (i >> 3) % 2 ? OURO : rgb(LONA_CLARA[6]));
  buf.poly([[136, 50], [122, RUA + 1], [150, RUA + 1]], ESCURO); buf.poly([[136, 53], [125, RUA + 1], [147, RUA + 1]], [44, 26, 40]); buf.line(136, 51, 123, RUA, rgb(LONA_CLARA[6])); buf.line(136, 51, 149, RUA, rgb(LONA_CLARA[4]));
  buf.rect(135, 2, 137, 14, rgb(MAD_CLARA[5]));
}
function armas(buf, x, base) { // cavalete com espadas, lanças e arco
  sombra(buf, x + 20, base, 24, 3); for (const i of [x, x + 38]) { buf.rect(i - 1, base - 26, i + 4, base, ESCURO); buf.rect(i, base - 25, i + 3, base - 1, rgb(MAD[5])); }
  for (const j of [base - 20, base - 8]) { buf.rect(x - 2, j - 1, x + 44, j + 3, ESCURO); buf.rect(x - 1, j, x + 43, j + 2, rgb(MAD_CLARA[4])); }
  for (const i of [x + 6, x + 12, x + 18]) { buf.rect(i - 1, base - 28, i + 3, base - 9, ESCURO); buf.rect(i, base - 27, i + 2, base - 13, rgb(FERRO[6])); buf.rect(i + 1, base - 27, i + 2, base - 13, rgb(FERRO[4])); buf.rect(i - 2, base - 13, i + 4, base - 11, OURO); buf.rect(i, base - 11, i + 2, base - 7, rgb(MAD[3])); }
  for (const i of [x + 25]) { buf.rect(i, base - 34, i + 2, base - 3, rgb(MAD_CLARA[5])); buf.poly([[i - 2, base - 32], [i + 1, base - 40], [i + 4, base - 32]], ESCURO); buf.poly([[i - 1, base - 33], [i + 1, base - 38], [i + 3, base - 33]], rgb(FERRO[6])); }
  for (let k = 0; k <= 24; k++) { const a = (k / 24 - 0.5) * 2.5; buf.rect(x + 29 + Math.cos(a) * 7, base - 17 + Math.sin(a) * 12, x + 31 + Math.cos(a) * 7, base - 15 + Math.sin(a) * 12, rgb(MAD_CLARA[5])); } buf.line(x + 32, base - 28, x + 32, base - 5, [236, 226, 200]);
}
const feno = (buf, x, base) => { sombra(buf, x + 9, base, 11, 3); chapa(buf, [[x, base - 11], [x + 18, base - 11], [x + 18, base], [x, base]], (a, b) => P.fbm(a * 0.25, b * 0.9, 2, 5) * 1.4, rampa(42, 0.5, 0.2, 0.68)); for (const i of [x + 5, x + 13]) buf.rect(i, base - 11, i + 1, base, rgb(MAD[2])); };
const RINGUE = { x: 68, y: 152, rx: 37, ry: 22 };
function patio() {
  return arLivre({ nome: 'Pátio de Treino', mapa: PATIO, legenda: { E: 'Voltar à praça', T: 'Boneco de treino' },
    nota: 'À direita da praça: a tenda do General Lisado, o ringue com o boneco e o canto de cada herói que não está em uso.', atores: [{ quem: 'general', x: 128, y: 80 }, { quem: 'warrior', x: 80, y: 144 }, { quem: 'archer', x: 160, y: 96 }, { quem: 'mage', x: 176, y: 160 }],
    ceu(b) { P.clouds(b, { base: 22, h: 16, cols: NUVEM, t: 0, T: LOOP, amount: 0.9, seed: 57, sun: [0, 0.9] }); astro(b, 212, 22, 10, 24); },
    pecas(b) {
      P.surface(b, { height: (x, y) => P.fbm(x * 0.05, y * 0.1, 3, 81) * 1.5 + (P.voronoi(x / 21, y / 13, 6).f1 < 0.1 ? 0.4 : 0), cols: AREIA, relief: 2, dither: 0.15, y0: RUA, y1: H, moss: MUSGO, mossCut: 0.8 });
      const { x, y, rx, ry } = RINGUE; for (let k = 0; k < 34; k++) { const a = k / 34 * TAU, px = x + Math.cos(a) * rx, py = y + Math.sin(a) * ry; b.blob(px, py, 3.2, ESCURO, 1, 0, 0.7); b.blob(px, py - 0.6, 2.4, rgb(PEDRA[P.hash(k, 1, 6) > 0.5 ? 5 : 4]), 1, 0, 0.7); } // ringue de pedras rentes ao chão
      muralha(b); beiral(b); tenda(b); armas(b, 206, 82);
      if (MAL === 1) { tentaculo(b, [[8, 80], [14, 64], [6, 52], [12, 40]], 3); tentaculo(b, [[226, 80], [234, 66], [226, 54], [232, 42]], 3); }
      if (MAL === 2) { tentaculo(b, [[6, 82], [14, 64], [4, 48], [14, 32], [8, 18]], 5); tentaculo(b, [[92, 82], [98, 66], [90, 52], [98, 38]], 4); tentaculo(b, [[206, 82], [198, 64], [208, 50], [200, 34], [206, 20]], 4.6); tentaculo(b, [[250, 82], [242, 64], [252, 46], [242, 30]], 5); }
      const fendas = MAL ? [[126, 118, 32, 0.5, 3], [190, 140, 30, 2.7, 8], ...(MAL === 2 ? [[60, 116, 30, 0.1, 11], [140, 172, 34, 0.2, 14]] : [])].flatMap((a) => rachadura(b, ...a)) : [];
      lateral(b, -1); lateral(b, 1, RUA + 4, true);
      placaAlta(b, -1, 'PRAÇA');
      alvo(b, 176, 111); alvo(b, 224, 111); feno(b, 236, 188); livros(b, 193, 174); boneco(b, 48, 160);
      return { fendas, postes: [poste(b, 120, 186, 30, -1), poste(b, 152, 186, 30, 1)], parede: [{ x: 92, y: 60 }, { x: 195, y: 60 }, ...lanternasDoVao(-1)] };
    },
    luzes: [{ x: 136, y: 78, r: 44, forca: 1.1 }, { x: 228, y: 70, r: 40, forca: 0.7 }, { x: 24, y: 68, r: 30, forca: 0.7 }, { x: 206, y: 100, r: 48, forca: 0.9 }, { x: 4, y: 142, r: 46, forca: 1.1 }, { x: 72, y: 150, r: 44, forca: 0.5 }],
    anima(b, f) {
      for (let i = 0; i < 20; i++) { const o = Math.round(Math.sin((f / LOOP) * TAU - i * 0.4) * (i / 9)), h = 9 - Math.floor(i / 5); for (let j = 0; j < h; j++) b.pset(137 + i, 2 + o + j + (9 - h) / 2, j === 0 || j === h - 1 || i === 19 ? ESCURO : j === 4 ? OURO : rgb(LONA[4])); } // bandeira ao vento
      cresce(b, 200, 155, 12 + Math.round(Math.sin((f / LOOP) * TAU)), [170, 110, 255], 0.42); // a bola de cristal pulsa
      if (MAL) { corvo(b, 60, 30, f, 4); corvo(b, 224, 30, f, 15); olho(b, 136, 64, f, 9); }
    } });
}
// ---------- Porto ----------
// O navio do Vesbend atracado, de lado e de perto: casco de tábuas, castelo de popa com janelas acesas, velas rasgadas e caveira na proa.
const FANTASMA = [120, 255, 205], CASCO = rampa(262, 0.24, 0.05, 0.34), VELA = rampa(196, 0.26, 0.1, 0.56);
const NV = { x: 72, wl: 104 }; // popa (esquerda) e linha d'água
function cascoY(u) { return 26 + 20 * (1 - u) ** 5 * 0.4 + 15 * P.clamp((u - 0.6) / 0.4) ** 2; } // altura da borda acima d'água, da popa (0) à proa (1)
function navioPerto(buf, desce) {
  const { x, wl } = NV, L = 150, Y = (h) => wl - h + desce, X = (u) => x + u * L, linha = (a, b, c, d, cor, w) => buf.line(a, b + desce, c, d + desce, cor, w);
  const cabo = [38, 24, 50], pau = rgb(CASCO[5]);
  // mastros, vergas e velas (atrás do casco)
  const mastros = [[0.24, 82, 34], [0.5, 100, 42], [0.76, 80, 32]];
  for (const [u, alt, larg] of mastros) {
    const mx = X(u); buf.rect(mx - 2, Y(alt), mx + 3, Y(20), ESCURO); buf.rect(mx - 1, Y(alt), mx + 2, Y(20), pau); buf.rect(mx - 1, Y(alt), mx, Y(20), rgb(CASCO[6]));
    for (const [topo, hh, ww] of [[alt - 6, alt * 0.25, larg * 0.66], [alt - 10 - alt * 0.25, alt * 0.33, larg]]) {
      const y0 = Math.round(Y(topo)), y1 = Math.round(Y(topo - hh));
      for (let y = y0; y < y1; y++) { const k = (y - y0) / (y1 - y0), meia = ww / 2 * (0.9 + 0.12 * Math.sin(k * Math.PI)), barra = 1 - 0.16 * Math.sin(k * Math.PI);
        for (let i = -Math.ceil(meia); i <= meia; i++) { const v = i / meia, px = Math.round(mx + i + 2 * Math.sin(k * Math.PI));
          const furo = P.fbm(px * 0.16 + 3, y * 0.13, 3, 31 + alt) < 0.25 + 0.17 * k * k, franja = k > 0.95 - 0.2 * P.hash(Math.floor((i + 60) / 3), alt, 2); if (furo || franja) continue;
          const luz = barra * (0.42 + 0.3 * (1 - Math.abs(v + 0.25)) + 0.16 * P.fbm(px * 0.12, y * 0.3, 2, 7)) - (Math.abs(((i + 60) % 11) - 5) < 0.6 ? 0.1 : 0);
          buf.pset(px, y, VELA[P.band(P.clamp(luz), 7, px, y, 0.4)]); } }
      buf.rect(mx - ww / 2 - 2, y0 - 2, mx + ww / 2 + 3, y0 + 1, ESCURO); buf.rect(mx - ww / 2 - 1, y0 - 1, mx + ww / 2 + 2, y0, pau);
    }
  }
  for (const [a, b, c, d] of [[X(0.24), Y(82), X(0.02), Y(40)], [X(0.24), Y(82), X(0.5), Y(34)], [X(0.5), Y(100), X(0.24), Y(34)], [X(0.5), Y(100), X(0.76), Y(34)], [X(0.76), Y(80), X(1.16), Y(56)], [X(0.76), Y(80), X(0.5), Y(34)], [X(0.76), Y(58), X(1.1), Y(52)]]) buf.line(a, b, c, d, cabo);
  // bandeira preta
  const [bx, by] = [X(0.5) + 2, Y(100)]; buf.rect(bx, by, bx + 15, by + 9, ESCURO); buf.rect(bx + 5, by + 2, bx + 10, by + 5, [226, 222, 230]); buf.pset(bx + 6, by + 3, ESCURO); buf.pset(bx + 8, by + 3, ESCURO); buf.rect(bx + 6, by + 5, bx + 9, by + 7, [226, 222, 230]);
  // gurupés
  linha(X(0.96), wl - 40, X(1.17), wl - 57, ESCURO, 4); linha(X(0.96), wl - 40, X(1.17), wl - 57, pau, 2);
  // casco
  const topo = Array.from({ length: 31 }, (_, i) => [X(i / 30), Y(cascoY(i / 30))]);
  chapa(buf, [[X(0) - 4, Y(48)], [X(0.2), Y(45)], [X(0.2), Y(27)], ...topo.slice(7), [X(1.0), Y(38)], [X(0.93), Y(12)], [X(0.88), Y(-3)], [X(0.05), Y(-3)], [X(0.0), Y(14)]], (a, b) => tabuas(5, 23, true)(a * 0.6, b - cascoY(P.clamp((a - x) / L)) * -0.35 - desce), CASCO, { relief: 1.9, shade: (a, b) => 0.72 + 0.5 * P.clamp((wl + desce - b) / 40) });
  // frisos, castelo de popa e portinholas
  for (const [h, c] of [[0, [150, 92, 60]], [1, [96, 56, 58]], [9, rgb(CASCO[6])]]) for (let u = 0.2; u <= 0.99; u += 0.004) buf.pset(X(u), Y(cascoY(u) - h), c);
  buf.rect(X(0) - 6, Y(50), X(0.21), Y(47), ESCURO); buf.rect(X(0) - 5, Y(49), X(0.2), Y(48), [168, 104, 62]); for (let i = 0; i < 6; i++) buf.rect(X(0) - 3 + i * 6, Y(55), X(0) - 1 + i * 6, Y(50), pau); buf.rect(X(0) - 5, Y(56), X(0.2), Y(55), pau);
  buf.rect(X(0) - 1, Y(64), X(0) + 2, Y(50), ESCURO); buf.rect(X(0), Y(64), X(0) + 1, Y(50), pau); buf.line(x + 164, Y(51), x + 164, Y(46), ESCURO); // apoio das lanternas da popa e da proa
  for (const [a, h] of [[3, 41], [13, 41], [23, 41]]) { const i = X(0) + a, j = Y(h); buf.rect(i - 1, j - 1, i + 7, j + 9, ESCURO); buf.rect(i, j, i + 6, j + 8, FANTASMA); buf.rect(i, j, i + 6, j + 2, [214, 255, 238]); buf.rect(i + 3, j, i + 4, j + 8, rgb(CASCO[1])); buf.rect(i, j + 4, i + 6, j + 5, rgb(CASCO[1])); }
  for (let k = 0; k < 6; k++) { const u = 0.27 + k * 0.105, i = X(u), j = Y(cascoY(u) - 14); buf.rect(i - 1, j - 1, i + 8, j + 7, ESCURO); buf.rect(i, j, i + 7, j + 6, k % 3 === 1 ? [70, 160, 140] : [26, 18, 36]); buf.rect(i + 1, j + 2, i + 6, j + 5, rgb(FERRO[k % 3 === 1 ? 2 : 3])); buf.rect(i + 2, j + 3, i + 5, j + 4, ESCURO); }
  // cracas e limo na linha d'água
  for (let a = X(0.03); a < X(0.9); a++) for (let h = -2; h < 5; h++) if (P.fbm(a * 0.2, h * 0.4, 2, 9) > 0.44 + h * 0.03) buf.pset(a, Y(h), rgb(MUSGO[P.hash(a | 0, h, 2) > 0.5 ? 2 : 1]));
  // caveira de proa
  const cx = Math.round(X(1.015)), cy = Math.round(Y(39)); buf.blob(cx, cy, 7, ESCURO, 1); buf.blob(cx, cy, 6, [214, 204, 206], 1); buf.blob(cx - 2, cy - 2, 3, [244, 236, 230], 1); buf.rect(cx - 3, cy + 4, cx + 4, cy + 8, ESCURO); buf.rect(cx - 2, cy + 4, cx + 3, cy + 7, [196, 184, 190]); for (const i of [-1, 1]) buf.pset(cx + i, cy + 6, ESCURO);
  buf.rect(cx - 4, cy - 1, cx - 1, cy + 2, ESCURO); buf.rect(cx + 1, cy - 1, cx + 4, cy + 2, ESCURO); buf.pset(cx - 3, cy, FANTASMA); buf.pset(cx + 2, cy, FANTASMA);
}
const LUZES_NAVIO = [[0, 66], [75, 44], [114, 44], [164, 43]]; // no mastro da popa, nos dois mastros da frente e no gurupés
// Bote de pesca com um mastro só: é ele que leva à ilha depois do Arco 1.
function barquinho(buf, x, wl, desce) {
  const y = wl + desce;
  buf.line(x + 19, y - 8, x + 19, y - 42, ESCURO, 3); buf.line(x + 19, y - 8, x + 19, y - 42, rgb(MAD_CLARA[4]));
  for (let j = 0; j < 28; j++) for (let i = 0; i < 4 + j * 0.62; i++) buf.pset(x + 22 + i, y - 40 + j, VELA_BOTE[P.band(P.clamp(0.95 - i / 34 - (j % 9 === 0 ? 0.25 : 0)), 5, i, j, 0.4)]);
  buf.line(x + 21, y - 12, x + 41, y - 12, rgb(MAD[4])); buf.line(x + 19, y - 42, x + 44, y - 9, [60, 38, 60]); buf.rect(x + 27, y - 22, x + 32, y - 17, [206, 60, 52]); // remendo
  chapa(buf, [[x, y - 11], [x + 5, y - 8], [x + 36, y - 8], [x + 46, y - 13], [x + 40, y + 2], [x + 7, y + 2]], tabuas(4, 31, true), MAD_CLARA);
  buf.line(x, y - 11, x + 5, y - 8, [206, 60, 52]); buf.line(x + 5, y - 8, x + 36, y - 8, [206, 60, 52]); buf.line(x + 36, y - 8, x + 46, y - 13, [206, 60, 52]);
  buf.line(x + 4, y - 9, x + 4, y - 20, ESCURO, 2); LANTERNA(buf, x + 4, y - 22);
}
const VELA_BOTE = P.hueRamp(5, { hue: 36, shift: 40, sat: 0.4, light: [0.34, 0.86] });
const CAIS = 128, PIER = { x0: 96, x1: 160, y0: 104 }; // o cais começa na linha 8; o píer sobe dele até o costado
const noPier = (x, y) => y >= CAIS || (y >= PIER.y0 && x >= PIER.x0 && x < PIER.x1);
function assoalho(x, y) { // tábuas largas do cais, com pregos; as do píer correm para o navio
  if (y < CAIS + 2) return tabuas(8, 41)(x, y);
  return tabuas(8, 43, true)(x + Math.floor(y / 8) * 37, y);
}
// No cais, os tentáculos sobem da água pela beirada, fora de onde se anda.
function estragoNoCais(buf) {
  tentaculo(buf, [[44, 126], [40, 112], [50, 100], [42, 90]], 3.6); tentaculo(buf, [[214, 128], [222, 114], [212, 102], [220, 92]], 3.6);
  if (MAL === 2) { tentaculo(buf, [[10, 132], [16, 112], [4, 96], [14, 78]], 6); tentaculo(buf, [[250, 134], [240, 112], [252, 94], [242, 74]], 6.5); tentaculo(buf, [[250, 190], [244, 172], [252, 156], [242, 146]], 4); tentaculo(buf, [[4, 190], [10, 172], [2, 158]], 4); }
  const l = [[112, 150, 28, 0.8, 4], [70, 150, 22, 2.4, 9]]; if (MAL === 2) l.push([140, 132, 34, 1.4, 12], [186, 146, 30, 0.25, 15], [90, 176, 24, 0.2, 19]);
  return l.flatMap((a) => rachadura(buf, ...a));
}
function porto(comNavio) {
  const HZ = 62, SOL = 34, fixo = new P.Buf(W, H);
  P.sky(fixo, { cols: CEU, y0: 0, y1: HZ });
  P.clouds(fixo, { base: 36, h: 22, cols: NUVEM, t: 0, T: LOOP, amount: 0.9, seed: 8, sun: [-0.4, 0.9] });
  astro(fixo, SOL, HZ - 3, 18, 44);
  for (let y = HZ; y < H; y++) for (let x = 0; x < W; x++) fixo.pset(x, y, P.ramp(MAR, P.clamp((y - HZ) / 60)));
  const fundoFixo = fixo.px.slice();
  // ---- o cais (parado): tudo o que não balança com a água
  const cais = new P.Buf(W, H);
  for (const x of [100, 124, 152]) { cais.rect(x, PIER.y0 + 6, x + 6, CAIS + 8, ESCURO); cais.rect(x + 1, PIER.y0 + 6, x + 5, CAIS + 8, rgb(MAD[2])); }
  P.surface(cais, { height: assoalho, cols: MAD_CLARA, relief: 1.7, dither: 0.12, y0: PIER.y0, y1: H, mask: noPier });
  for (let x = 0; x < W; x++) if (x < PIER.x0 || x >= PIER.x1) { cais.pset(x, CAIS - 1, ESCURO); cais.rect(x, CAIS, x + 1, CAIS + 3, rgb(MAD_CLARA[x % 23 === 0 ? 2 : 5])); cais.pset(x, CAIS + 3, rgb(MAD[1])); }
  for (const x of [PIER.x0 - 1, PIER.x1]) cais.rect(x, PIER.y0, x + 1, CAIS, ESCURO); cais.rect(PIER.x0 - 1, PIER.y0 - 1, PIER.x1 + 1, PIER.y0, ESCURO);
  const frades = [[PIER.x0 + 6, 112], [PIER.x1 - 6, 112], [20, 136], [236, 136]];
  for (const [x, y] of frades) { sombra(cais, x, y + 1, 7, 3); cais.rect(x - 4, y - 9, x + 4, y + 1, ESCURO); cais.rect(x - 3, y - 8, x + 3, y, rgb(FERRO[4])); cais.rect(x - 3, y - 8, x - 1, y, rgb(FERRO[6])); cais.rect(x - 5, y - 11, x + 5, y - 7, ESCURO); cais.rect(x - 4, y - 10, x + 4, y - 8, rgb(FERRO[5])); }
  for (const [cx, cy] of [[72, 170], [194, 142]]) {
    sombra(cais, cx + 1, cy + 3, 11, 5);
    const fio = (x, y, k) => { cais.rect(x, y + 1, x + 2, y + 2, ESCURO); cais.rect(x, y, x + 2, y + 1, k % 3 ? [226, 184, 116] : [160, 112, 66]); };
    for (let k = 0; k < 14; k++) fio(cx + 8 + k * 0.9, cy + 2 + Math.sin(k * 0.55) * 2.6, k); // a ponta solta, em onda
    for (let volta = 0; volta < 3; volta++) for (let k = 0; k < 46; k++) { const t = k / 46 * TAU, rx = 10 - volta * 1.1; fio(cx + Math.cos(t) * rx, cy - volta * 2 + Math.sin(t) * rx * 0.5, k); }
    for (let j = -2; j <= 2; j++) for (let i = -6; i <= 6; i++) if ((i / 6) ** 2 + (j / 2.6) ** 2 < 1) cais.pset(cx + 1 + i, cy - 4 + j, [58, 34, 40]);
  } // cordas enroladas
  // rede secando, caixas de peixe, barris e armadilhas de lagosta
  for (const x of [8, 56]) { cais.rect(x - 1, 134, x + 3, 170, ESCURO); cais.rect(x, 134, x + 2, 169, rgb(MAD[4])); } cais.line(8, 137, 57, 137, rgb(MAD[5]), 2);
  for (let j = 0; j < 22; j++) for (let i = 10; i < 57; i++) { const q = Math.round(4 * Math.sin((i - 10) / 47 * Math.PI)); if (((i + j) % 6 === 0 || (i - j + 60) % 6 === 0) && j < 18 + q) cais.pset(i, 139 + j, [186, 196, 176]); }
  for (const [i, j] of [[18, 144], [33, 151], [47, 146]]) { cais.blob(i, j, 2.6, [232, 120, 60], 1); cais.pset(i - 1, j - 1, [255, 200, 140]); }
  barrilP(cais, 226, 162); barrilP(cais, 240, 177); caixote(cais, 208, 176, 18, 12);
  for (let k = 0; k < 4; k++) { const i = 210 + k * 4; cais.rect(i, 159, i + 3, 164, [150, 196, 222]); cais.rect(i + 1, 160, i + 2, 161, ESCURO); cais.pset(i, 158, [92, 132, 176]); cais.pset(i + 2, 158, [92, 132, 176]); cais.rect(i, 163, i + 3, 164, [236, 246, 255]); }
  // mureta de baixo com a passagem para a praça
  P.surface(cais, { height: P.rockHeight({ sx: 10, sy: 6, seed: 19, crack: 0.2 }), cols: PEDRA, relief: 2, y0: 182, y1: H, moss: MUSGO, mossCut: 0.5, mask: (x) => x < 108 || x >= 148 });
  for (const [a, b] of [[0, 108], [148, W]]) { cais.rect(a, 179, b, 182, rgb(PEDRA[6])); cais.rect(a, 178, b, 179, ESCURO); }
  for (let k = 0; k < 3; k++) { cais.rect(110, 180 + k * 4, 146, 183 + k * 4, rgb(PEDRA[5 - k])); cais.rect(110, 183 + k * 4, 146, 184 + k * 4, rgb(PEDRA[1])); }
  const postes = [poste(cais, 86, 150, 32, -1), poste(cais, 170, 150, 32, 1), poste(cais, 106, 186, 30, -1), poste(cais, 150, 186, 30, 1)];
  cais.rect(172, 174, 176, 190, ESCURO); cais.rect(173, 174, 175, 189, rgb(MAD[4])); cais.rect(161, 165, 187, 177, ESCURO); cais.rect(162, 166, 186, 176, rgb(MAD_CLARA[4])); cais.rect(162, 166, 186, 167, rgb(MAD_CLARA[6])); P.text(cais, 167, 169, 'VILA', [70, 36, 30]);
  const fendas = MAL ? estragoNoCais(cais) : []; const mCais = cais.px.slice(), vidros = acesos(cais);
  const luzes = [...luzDosPostes(postes, 26, 1.15), comNavio ? { x: 128, y: 100, r: 60, forca: 0.8, cor: [0.3, 1.05, 0.82] } : { x: 128, y: 104, r: 34, forca: 0.8 }, { x: 0, y: 128, r: 90, forca: 0.4, cor: [1.1, 0.5, 0.25] }];
  ilumina(cais, () => [[0.6, 0.46, 0.74], [0.44, 0.58, 0.64], [0.62, 0.36, 0.46]][MAL], luzes, (x, y) => !!(mCais[y * W + x] >>> 24));
  for (const [k, c] of vidros) cais.px[k] = c;
  // ---- longe: a ilha, que só aparece quando o navio já foi
  const longe = (b) => {
    if (comNavio) return;
    if (MAL === 2) { tentaculo(b, [[150, HZ + 8], [156, HZ - 10], [146, HZ - 26], [156, HZ - 40]], 4.5); tentaculo(b, [[244, HZ + 8], [238, HZ - 14], [250, HZ - 30], [240, HZ - 46]], 5); }
    b.poly([[168, HZ + 1], [176, HZ - 5], [188, HZ - 13], [198, HZ - 11], [208, HZ - 19], [218, HZ - 9], [232, HZ - 6], [240, HZ + 1]], [92, 40, 96]); b.line(188, HZ - 13, 198, HZ - 11, [150, 66, 104]); b.line(208, HZ - 19, 218, HZ - 9, [150, 66, 104]);
  };
  const balanco = (f) => (f < LOOP / 2 ? 0 : 1);
  const quadro = (buf, f) => {
    buf.px.set(fundoFixo); longe(buf); const d = balanco(f);
    if (!comNavio) cresce(buf, 208, HZ - 17, 9 + MAL * MAL * 4 + (f % 6 < 3 ? 1 : 0), [255, 110, 60], 0.55); // a ilha já dá sinal de fogo
    if (comNavio) { navioPerto(buf, d); iluminaNavio(buf, fundoFixo); }
    else barquinho(buf, 104, 100, d);
    const antes = buf.px.slice();
    P.reflect(buf, { y0: comNavio ? NV.wl + 2 : HZ, y1: CAIS, t: f, T: LOOP, cols: comNavio ? MAR.slice(1) : MAR, keep: comNavio ? 0.62 : 0.5, falloff: 0.012, squash: 1.1, sp: -0.16, mask: (x, y) => comNavio || y > 101 || !(antes[y * W + x] !== fundoFixo[y * W + x]) });
    // caminho do sol na água
    for (let y = HZ + 1; y < CAIS; y++) for (let x = 0; x < W; x++) { if (antes[y * W + x] !== fundoFixo[y * W + x]) continue; const larg = 14 + (y - HZ) * 0.5, n = P.loopNoise(x * 0.13, y * 0.8, f, LOOP, 0.1, 2, 5), k = Math.abs(x - SOL) / larg; if (n > 0.47 + k * 0.1) P.blend(buf, x, y, k < 0.7 ? BRILHO() : MAL ? rgb(MAR[0]) : [236, 122, 92], k < 1 ? 0.9 : 0.45); }
    if (comNavio) for (const [x, w] of [[96, 60], [186, 66]]) P.mist(buf, { x, y: NV.wl + 6, w, h: 18, below: 14, t: f, T: LOOP, col: [130, 220, 200], strength: 0.62, rise: 0.05 });
    if (comNavio) prancha(buf, d);
    buf.sprite(cais, 0, 0);
    // cabos de amarração até os frades
    const cabo = (x0, y0, x1, y1, q) => { let a = [x0, y0]; for (let k = 1; k <= 14; k++) { const t = k / 14, b = [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + q * 4 * t * (1 - t)]; buf.line(a[0], a[1], b[0], b[1], [70, 44, 52], 2); buf.line(a[0], a[1], b[0], b[1], [206, 160, 104]); a = b; } };
    if (comNavio) { cabo(NV.x + 6, NV.wl - 24 + d, PIER.x0 + 6, 103, 5); cabo(NV.x + 138, NV.wl - 32 + d, PIER.x1 - 6, 103, 8); } else cabo(147, 88 + d, PIER.x1 - 6, 103, 4);
    for (const l of postes) chama(buf, l.x, l.y, f, l.x);
    if (comNavio) for (const [i, h] of LUZES_NAVIO) { const x = NV.x + i, y = NV.wl - h + d, k = (f + i * 3) % LOOP; buf.rect(x - 2, y - 3, x + 3, y + 4, ESCURO); buf.rect(x - 1, y - 2, x + 2, y + 3, [226, 255, 242]); cresce(buf, x, y, 14 + (k < 6 ? 1 : 0), FANTASMA, 0.55); }
    else chama(buf, 108, 78 + d, f, 1);
    for (const [x, w, y] of [[30, 60, 186], [226, 58, 188]]) P.mist(buf, { x, y, w, h: 14, below: 8, t: f, T: LOOP, col: NEVOA(), strength: 0.6 + MAL * 0.06, rise: 0.04 });
    if (MAL) { pulsa(buf, fendas, f); for (const [x, y, q] of [[232, 126, 3], [30, 134, 12], ...(MAL === 2 ? [[100, 101, 7], [214, 162, 16]] : [])]) corvo(buf, x, y, f, q); if (MAL === 2) cinzas(buf, f, 40); }
    if (comNavio) P.mist(buf, { x: 128, y: 118, w: 40, h: 12, below: 8, t: f, T: LOOP, col: [130, 220, 200], strength: 0.5, rise: 0.05 });
  };
  const prancha = (buf, d) => { chapa(buf, [[120, NV.wl - 24 + d], [134, NV.wl - 24 + d], [138, PIER.y0 + 5], [118, PIER.y0 + 5]], (x, y) => 0.5 - (Math.floor(y) % 4 === 0 ? 0.8 : 0) + P.hash(Math.floor(y / 4), 2, 3) * 0.3, MAD_CLARA, { gain: 0.8 }); };
  return { quadro, frente: null, nome: comNavio ? 'Porto, com o navio' : 'Porto' + FASE(), mapa: PORTO, legenda: { N: comNavio ? 'Subir no navio (História, Arco 1)' : 'Entrar no barquinho (História, Arco 2)', S: 'Voltar à praça' },
    nota: comNavio ? 'O navio do Vesbend atracado, com a prancha descida. É por ela que a História começa.' : 'O navio se foi. No lugar dele, o barquinho; no horizonte, a ilha já dá sinal de fogo.', atores: [{ quem: 'warrior', x: 112, y: 144 }] };
}
function iluminaNavio(buf, fundo) { // o contraluz do poente escurece o navio, e as lanternas verdes o acendem por baixo
  for (let y = 0; y < NV.wl + 6; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x; if (buf.px[i] === fundo[i]) continue; const [r, g, b] = P.unpack(buf.px[i]); if (g > 235 && r < 240) continue;
    let v = 0; for (const [a, h] of LUZES_NAVIO) v = Math.max(v, 1 - Math.hypot(x - NV.x - a, y - NV.wl + h) / 34); v = P.band(P.clamp(v), 6, x, y, 0.4) / 5;
    const sol = P.clamp(1 - (x - 60) / 110) * 0.3;
    buf.px[i] = P.col([Math.min(255, r * (0.72 + sol) + 10 * v), Math.min(255, g * (0.62 + sol * 0.4 + 0.9 * v) + 26 * v), Math.min(255, b * (0.86 + 0.6 * v) + 18 * v)]);
  }
}
// ---------- Interiores e floresta ----------
const LADRILHO = rampa(262, 0.14, 0.12, 0.6);
// Monta um lugar fechado: `parede` até a linha RUA, `chao` dali para baixo, a passagem de saída embaixo e a luz.
function comodo({ parede, chao, colsParede, colsChao, pecas, luzes, amb, anima, saida = [112, 144], ...resto }) {
  const fixo = new P.Buf(W, H);
  P.surface(fixo, { height: parede, cols: colsParede, relief: 2, dither: 0.12, y0: 0, y1: RUA });
  P.surface(fixo, { height: chao, cols: colsChao, relief: 1.7, dither: 0.12, y0: RUA, y1: H });
  for (let y = RUA; y < RUA + 7; y++) for (let x = 0; x < W; x++) P.blend(fixo, x, y, [14, 8, 26], 0.6 * (1 - (y - RUA) / 7));
  fixo.rect(0, RUA - 4, W, RUA - 1, rgb(MAD[4])); fixo.rect(0, RUA - 5, W, RUA - 4, ESCURO); fixo.rect(0, RUA - 1, W, RUA, ESCURO); // rodapé
  // parede da frente, vista de cima, com o vão da porta
  for (const [a, b] of [[0, saida[0]], [saida[1], W]]) { fixo.rect(a, H - 9, b, H, ESCURO); fixo.rect(a, H - 11, b, H - 8, rgb(MAD[5])); fixo.rect(a, H - 12, b, H - 11, ESCURO); }
  for (let y = H - 10; y < H; y++) for (let x = saida[0]; x < saida[1]; x++) P.blend(fixo, x, y, [255, 150, 84], 0.12 + 0.5 * (y - H + 10) / 10); // a tarde entra pela porta
  pecas(fixo); const vidros = acesos(fixo);
  ilumina(fixo, () => amb, [...luzes, { x: 128, y: 192, r: 46, forca: 0.8 }]); for (const [k, c] of vidros) fixo.px[k] = c;
  return { quadro: (buf, f) => { buf.px.set(fixo.px); anima(buf, f); }, frente: null, atores: [], ...resto };
}
const estante = (buf, x, y, w, itens) => { buf.rect(x - 1, y - 1, x + w + 1, y + 4, ESCURO); buf.rect(x, y, x + w, y + 3, rgb(MAD_CLARA[4])); buf.rect(x, y, x + w, y + 1, rgb(MAD_CLARA[6])); itens(x, y); };
const pote = (buf, x, y, c, h = 7) => { buf.rect(x, y - h, x + 5, y, ESCURO); buf.rect(x + 1, y - h + 1, x + 4, y - 1, c); buf.rect(x + 1, y - h + 1, x + 2, y - 2, P.mix(c, [255, 255, 255], 0.5)); buf.rect(x + 1, y - h - 2, x + 4, y - h, rgb(MAD_CLARA[5])); };
const livro = (buf, x, y, c, h) => { buf.rect(x, y - h, x + 3, y, c); buf.rect(x, y - h, x + 1, y, P.mix(c, [255, 255, 255], 0.25)); buf.rect(x, y - h + 2, x + 3, y - h + 3, [226, 190, 96]); };
function tapete(buf, cx, cy, rx, ry, cores) { for (let j = -ry; j <= ry; j++) for (let i = -rx; i <= rx; i++) { const d = Math.max(Math.abs(i) / rx, Math.abs(j) / ry); if (d > 1) continue; const k = d > 0.93 ? 0 : d > 0.8 ? 1 : d > 0.72 ? 0 : (Math.abs(i) + Math.abs(j) * 1.6) % 14 < 3 ? 2 : 3; buf.pset(cx + i, cy + j, P.mix(cores[k], ESCURO, (i + j) % 2 ? 0.06 : 0)); } }
// A casa é um cômodo só, na escala do herói (16 px): 8 casas de largura e 5 de fundo. Em volta, o telhado aberto, no escuro.
const CASA = ['################', '################', '################', '################', '################', '################',
  '####BB..##.D####', '####BB......####', '####........####', '####.......#####', '######.....#####', '#######SS#######'];
const LAR = { x0: 64, x1: 192, y0: 50, piso: 96, y1: 178 };
function casa() {
  const { x0, x1, y0, piso, y1 } = LAR, fogo = new P.Flame({ height: 10, width: 6, bits: 0.2, seed: 5 }), fixo = new P.Buf(W, H), velho = (c) => (MAL ? P.mix(c, MAL === 2 ? [70, 20, 34] : [44, 74, 62], 0.35) : c);
  P.surface(fixo, { height: telhas(9, 7, 3), cols: TELHA, relief: 1.6, x0: 0, x1: W, y0: 0, y1: H });
  for (let k = 0; k < fixo.px.length; k++) { const x = k % W, y = (k / W) | 0, d = Math.max(x0 - 8 - x, x - x1 - 7, y0 - 8 - y, y - y1 - 7, 0); fixo.px[k] = P.col(P.mix(P.unpack(fixo.px[k]), [10, 6, 20], P.clamp(0.42 + d / 70))); }
  // paredes cortadas, parede do fundo e piso
  fixo.rect(x0 - 8, y0 - 8, x1 + 8, y1 + 8, ESCURO); fixo.rect(x0 - 7, y0 - 7, x1 + 7, y1 + 7, P.mix(rgb(MAD[3]), ESCURO, 0.3)); fixo.rect(x0 - 7, y0 - 7, x1 + 7, y0 - 5, P.mix(rgb(MAD[4]), ESCURO, 0.25)); fixo.rect(x0 - 2, y0 - 2, x1 + 2, y1 + 2, ESCURO);
  P.surface(fixo, { height: tabuas(6, 21), cols: MAD, relief: 1.8, dither: 0.12, x0, x1, y0, y1: piso });
  P.surface(fixo, { height: tabuas(6, 22, true), cols: MAD_CLARA, relief: 1.5, dither: 0.12, x0, x1, y0: piso, y1 });
  fixo.rect(x0, piso - 3, x1, piso - 1, rgb(MAD[4])); fixo.rect(x0, piso - 1, x1, piso, ESCURO); for (let y = piso; y < piso + 5; y++) for (let x = x0; x < x1; x++) P.blend(fixo, x, y, [14, 8, 26], 0.55 * (1 - (y - piso) / 5));
  for (const x of [x0, 94, 158, x1 - 4]) { fixo.rect(x - 1, y0, x + 5, piso - 3, ESCURO); fixo.rect(x, y0, x + 4, piso - 3, rgb(MAD[5])); fixo.rect(x, y0, x + 1, piso - 3, rgb(MAD[6])); } fixo.rect(x0, y0 + 2, x1, y0 + 7, ESCURO); fixo.rect(x0, y0 + 3, x1, y0 + 6, rgb(MAD[5]));
  fixo.rect(112, y1, 144, H, ESCURO); P.surface(fixo, { height: tabuas(6, 22, true), cols: MAD_CLARA, relief: 1.5, x0: 113, x1: 143, y0: y1, y1: H }); for (let y = y1 - 4; y < H; y++) for (let x = 113; x < 143; x++) P.blend(fixo, x, y, MAL ? NEVOA() : [255, 150, 84], 0.1 + 0.45 * (y - y1 + 4) / (H - y1 + 4)); // a rua entra pela porta
  const b = fixo;
  // janela para o mar
  b.rect(101, 62, 119, 81, ESCURO); b.rect(102, 63, 118, 80, rgb(MAD_CLARA[5])); const v = new P.Buf(W, H); P.sky(v, { cols: CEU, y0: 62, y1: 73 }); v.blob(112, 72, 3, [[255, 240, 180], [226, 255, 206], [20, 4, 16]][MAL], 1); for (let y = 73; y < 80; y++) for (let x = 100; x < 120; x++) v.pset(x, y, (x * 7 + y * 5) % 11 < 3 ? BRILHO() : P.ramp(MAR, (y - 73) / 7));
  for (let y = 65; y < 78; y++) for (let x = 104; x < 116; x++) b.pset(x, y, v.get(x, y)); b.rect(109, 65, 110, 78, rgb(MAD[2])); b.rect(104, 71, 116, 72, rgb(MAD[2])); b.rect(100, 80, 120, 82, rgb(MAD_CLARA[6])); b.rect(100, 82, 120, 83, ESCURO);
  for (const [x, l] of [[100, 1], [117, -1]]) for (let j = 0; j < 19; j++) for (let i = 0; i < 3; i++) if (!MAL || P.hash(x + i, j, 4) > 0.12 * MAL) b.pset(x + (l > 0 ? i : 2 - i), 62 + j, P.mix(velho([176, 48, 54]), ESCURO, i === 1 ? 0.35 : 0.1));
  // cama de solteiro, com a coberta remendada
  sombra(b, 80, 125, 14, 3); b.rect(68, 90, 92, 98, ESCURO); b.rect(69, 91, 91, 98, rgb(MAD_CLARA[5])); b.rect(69, 91, 91, 92, rgb(MAD_CLARA[6]));
  b.rect(68, 97, 92, 124, ESCURO); b.rect(69, 97, 91, 123, velho([236, 224, 206])); b.rect(72, 98, 88, 105, ESCURO); b.rect(73, 98, 87, 104, velho([250, 244, 230])); b.rect(73, 102, 87, 104, velho([214, 200, 190]));
  for (let j = 107; j < 122; j++) for (let i = 69; i < 91; i++) b.pset(i, j, velho((Math.floor((i - 69) / 5.5) + Math.floor((j - 107) / 5)) % 2 ? [58, 92, 168] : [82, 122, 200])); b.rect(69, 107, 91, 109, velho([120, 160, 226])); b.rect(74, 112, 79, 117, velho([206, 76, 66])); b.rect(69, 121, 91, 123, velho([40, 62, 122])); for (const i of [68, 90]) b.rect(i, 119, i + 2, 126, rgb(MAD[4]));
  // lareira
  const pedra = P.rockHeight({ sx: 7, sy: 5, seed: 31, crack: 0.2 }); chapa(b, [[133, y0], [133, 68], [151, 68], [151, y0]], pedra, PEDRA, { relief: 2 }); chapa(b, [[129, 98], [129, 70], [155, 70], [155, 98]], pedra, PEDRA, { relief: 2 }); b.rect(127, 68, 157, 72, ESCURO); b.rect(128, 69, 156, 71, rgb(MAD_CLARA[5]));
  for (let j = 78; j < 98; j++) for (let i = 135; i < 149; i++) if (j > 84 || Math.hypot(i - 141.5, j - 84) < 7.5) b.pset(i, j, [26, 12, 20]); b.line(137, 96, 147, 94, rgb(MAD[3]), 2); b.line(138, 94, 146, 96, rgb(MAD[4]), 2); b.rect(127, 98, 157, 105, ESCURO); b.rect(128, 98, 156, 104, rgb(PEDRA[3])); b.rect(128, 98, 156, 99, rgb(PEDRA[5]));
  pote(b, 130, 68, velho([200, 80, 70]), 6); b.rect(149, 64, 153, 68, velho([236, 226, 200]));
  // prateleira e baú
  estante(b, 165, 76, 20, (x, y) => { livro(b, x + 1, y, velho([128, 44, 60]), 7); livro(b, x + 4, y, velho([48, 76, 142]), 8); livro(b, x + 7, y, velho([70, 120, 74]), 6); b.blob(x + 15, y - 3, 3, velho([222, 160, 120]), 1); });
  sombra(b, 182, 111, 10, 3); chapa(b, [[174, 101], [190, 101], [190, 110], [174, 110]], tabuas(4, 51, true), MAD); chapa(b, [[173, 98], [176, 95], [188, 95], [191, 98], [191, 102], [173, 102]], tabuas(3, 52, true), MAD_CLARA); b.rect(173, 101, 191, 102, OURO); b.rect(180, 100, 184, 105, ESCURO); b.rect(181, 101, 183, 104, OURO);
  // tapete, mesinha com o mapa e barril
  tapete(b, 128, 142, 22, 12, [[232, 190, 90], [150, 40, 52], [226, 120, 70], [116, 30, 58]].map(velho));
  sombra(b, 78, 173, 14, 3); b.rect(65, 154, 91, 166, ESCURO); b.rect(66, 155, 90, 165, rgb(MAD_CLARA[5])); b.rect(66, 165, 90, 168, rgb(MAD[3])); for (const i of [67, 86]) b.rect(i, 168, i + 3, 174, rgb(MAD[3])); b.rect(68, 157, 80, 163, velho([232, 212, 160])); b.line(70, 159, 74, 161, [180, 60, 50]); b.line(74, 161, 78, 158, [180, 60, 50]); b.rect(84, 153, 87, 159, [240, 230, 206]);
  barrilP(b, 177, 158); caixote(b, 176, 174, 14, 9);
  let fendas = [];
  if (MAL) {
    fendas = [[108, 122, 24, 0.6, 6], ...(MAL === 2 ? [[150, 128, 30, 2.2, 9], [100, 166, 26, 5.9, 13], [160, 160, 18, 4.4, 18]] : [])].flatMap((a) => rachadura(b, ...a)); // o piso se abre
    for (let k = 0; k < (MAL === 2 ? 3 : 2); k++) for (let c = 0; c < 3; c++) b.line(160 + c * 3 + k * 1, 84 + k * 0 - 0, 163 + c * 3, 91, ESCURO); // arranhões na parede
    tentaculo(b, [[x0 + 1, 98], [x0 + 7, 84], [x0 + 2, 72], [x0 + 9, 60]], MAL === 2 ? 4 : 2.6);
    if (MAL === 2) { tentaculo(b, [[118, 76], [110, 72], [100, 78], [104, 88]], 3); tentaculo(b, [[190, 128], [184, 122], [189, 114]], 3.4); tentaculo(b, [[68, 176], [74, 168], [67, 160], [73, 152]], 3); tentaculo(b, [[x1 - 2, 96], [x1 - 8, 84], [x1 - 1, 70], [x1 - 9, 58]], 3.6); }
  }
  const vidros = acesos(fixo), dentro = (x, y) => (x >= x0 && x < x1 && y >= y0 && y < y1) || (x >= 112 && x < 144 && y >= y1), brasa = MAL ? LUZ_FATUA : QUENTE;
  ilumina(fixo, () => [[0.5, 0.42, 0.62], [0.42, 0.52, 0.56], [0.56, 0.34, 0.44]][MAL], [{ x: 142, y: 98, r: 78, forca: 1.35, sy: 0.9, cor: brasa }, { x: 86, y: 152, r: 34, forca: 0.8 }, { x: 110, y: 78, r: 36, forca: 0.6, cor: [[1.1, 0.55, 0.34], [0.5, 1, 0.6], [1.3, 0.3, 0.24]][MAL], sy: 1 }, { x: 128, y: 190, r: 34, forca: 0.7, cor: MAL ? NEVOA().map((c) => c / 190) : QUENTE }], dentro); for (const [k, c] of vidros) fixo.px[k] = c;
  return { nome: 'Casa do herói' + FASE(), mapa: CASA, legenda: { B: 'Dormir (Arcade, o pesadelo)', D: 'Baú do personagem', S: 'Sair para a praça' }, nota: 'Onde o herói acorda. A cama leva ao pesadelo do navio.', frente: null, atores: [{ quem: 'warrior', x: 96, y: 112 }],
    quadro(buf, f) {
      buf.px.set(fixo.px); if (MAL) { const t = new P.Buf(W, H); fogo.draw(t, 142, 96, f % LOOP); t.px.forEach((c, i) => { if (c >>> 24) { const [r, g, a] = P.unpack(c); buf.px[i] = P.col([a, r, g * 0.8]); } }); } else fogo.draw(buf, 142, 96, f % LOOP);
      cresce(buf, 142, 92, 17 + (f % 4 < 2 ? 1 : 0), MAL ? FOGO_FATUO : [255, 150, 60], 0.3, 0.8); buf.pset(85, 151 + (f % 3 === 0 ? 1 : 0), [255, 220, 120]); buf.pset(85, 152, [255, 170, 70]); cresce(buf, 85, 151, 7, [255, 176, 84], 0.35);
      if (MAL) { pulsa(buf, fendas, f); olho(buf, 110, 70, f, 4); P.mist(buf, { x: 128, y: 178, w: 54, h: 12 + MAL * 4, below: 6, t: f, T: LOOP, col: NEVOA(), strength: 0.6, rise: 0.04 }); }
    } };
}
const MAGA = ['################', '################', '################', '################', '##RRR###########',
  '##.....M....####', '##..........CCC#', '............CCC.', '................', '##.............#', '##............##', '#######SS#######'];
function maga() {
  const roxo = MAL === 2 ? [255, 90, 90] : [196, 120, 255], verde = [120, 255, 160], parede = P.rockHeight({ sx: 16, sy: 9, seed: 41, crack: 0.16 });
  let fendas = [];
  return comodo({ nome: 'Casa da Setealém' + FASE(), mapa: MAGA, atores: [{ quem: 'maga', x: 112, y: 80 }, { quem: 'gato', x: 48, y: 112 }], legenda: { M: 'Setealém', C: 'Caldeirão (melhorias do Arcade)', R: 'Ranking do pesadelo', S: 'Sair para a praça' }, nota: 'O caldeirão, onde os dobrões negros do pesadelo viram força, e o ranking do pesadelo, na parede do fundo.',
    parede, chao: P.rockHeight({ sx: 22, sy: 14, seed: 44, crack: 0.1, tilt: 0.4 }), colsParede: LADRILHO, colsChao: LADRILHO, amb: [[0.46, 0.38, 0.66], [0.38, 0.5, 0.6], [0.56, 0.32, 0.46]][MAL],
    luzes: [{ x: 216, y: 100, r: 80, forca: 1.1, cor: [0.4, 1.1, 0.6] }, { x: 120, y: 112, r: 74, forca: 0.8, cor: [0.85, 0.45, 1.1] }, { x: 34, y: 70, r: 60, forca: 0.95 }, { x: 160, y: 50, r: 46, forca: 0.8 }],
    pecas(b) {
      for (const x of [2, 86, 170, 248]) { b.rect(x - 1, 0, x + 7, RUA - 5, ESCURO); b.rect(x, 0, x + 6, RUA - 5, rgb(MAD[4])); b.rect(x, 0, x + 2, RUA - 5, rgb(MAD[5])); } b.rect(0, 4, W, 11, ESCURO); b.rect(0, 5, W, 10, rgb(MAD[4]));
      // estantes cheias
      const cores = [[128, 44, 60], [48, 76, 142], [70, 120, 74], [150, 96, 40], [104, 60, 150]], frascos = [[214, 70, 80], [90, 180, 230], [120, 220, 130], [220, 150, 60], [190, 110, 250]];
      for (const [x0, y0, s] of [[178, 30, 3]]) estante(b, x0, y0, 70, (x, y) => { let i = x + 2; for (let k = 0; i < x + 64; k++) { if (P.hash(k, s, 3) > 0.45) { livro(b, i, y, cores[Math.floor(P.hash(k, s, 5) * 5)], 9 + Math.floor(P.hash(k, s, 7) * 5)); i += 3; } else { pote(b, i + 1, y, frascos[Math.floor(P.hash(k, s, 9) * 5)], 6 + Math.floor(P.hash(k, s, 4) * 3)); i += 7; } } });
      mural(b, 22, -21);
      // janela redonda com a lua
      b.blob(128, 36, 19, ESCURO, 1); b.blob(128, 36, 17, rgb(MAD_CLARA[5]), 1); for (let j = -14; j <= 14; j++) for (let i = -14; i <= 14; i++) if (Math.hypot(i, j) < 14) b.pset(128 + i, 36 + j, j < -5 ? [52, 30, 88] : j < 2 ? [110, 48, 116] : [180, 70, 110]); b.blob(131, 33, 7, [255, 246, 214], 1); b.blob(134, 31, 6, [80, 40, 102], 1); b.rect(127, 22, 129, 50, rgb(MAD[3])); b.rect(114, 35, 142, 37, rgb(MAD[3]));
      // ervas e ossos pendurados
      for (const [x, k] of [[96, 0], [104, 1], [152, 2], [160, 0]]) { b.line(x, 11, x, 18, [196, 170, 120]); if (k === 1) { b.blob(x, 21, 3.4, [236, 228, 210], 1); b.pset(x - 1, 21, ESCURO); b.pset(x + 1, 21, ESCURO); } else for (let j = 0; j < 9; j++) b.rect(x - 2 + (j % 2), 18 + j, x + 3 - (j % 3 === 0 ? 1 : 0), 19 + j, k ? [150, 90, 180] : rgb(MUSGO[3])); }
      // círculo mágico no chão
      for (let a = 0; a < 720; a++) { const t = a / 720 * TAU; for (const q of [1, 0.84]) b.pset(120 + Math.cos(t) * 44 * q, 140 + Math.sin(t) * 24 * q, P.mix(roxo, [255, 255, 255], 0.2)); } for (let k = 0; k < 5; k++) { const t = -TAU / 4 + k * TAU / 5, u = t + 2 * TAU / 5; b.line(120 + Math.cos(t) * 37, 140 + Math.sin(t) * 20, 120 + Math.cos(u) * 37, 140 + Math.sin(u) * 20, P.mix(roxo, ESCURO, 0.12)); }
      // caldeirão sobre a pedra
      sombra(b, 216, 126, 30, 7); for (let j = -9; j <= 9; j++) for (let i = -28; i <= 28; i++) if ((i / 28) ** 2 + (j / 8) ** 2 < 1) b.pset(216 + i, 118 + j, rgb(PEDRA[P.hash((i + 40) >> 3, (j + 12) >> 2, 6) > 0.5 ? 4 : 3]));
      for (let j = 0; j < 27; j++) { const m = 14 + 9 * Math.sin((j + 5) / 32 * Math.PI); for (let i = -m; i <= m; i++) b.pset(216 + i, 90 + j, rgb(FERRO[Math.abs(i) > m - 1.2 ? 0 : i < -m * 0.45 ? 4 : i > m * 0.5 ? 1 : 2])); } b.blob(216, 91, 21, ESCURO, 1, 0, 0.32); b.blob(216, 90, 20, rgb(FERRO[5]), 1, 0, 0.3); b.blob(216, 90, 17, [30, 120, 70], 1, 0, 0.28); for (const i of [-23, 21]) { b.rect(216 + i, 97, 219 + i, 103, ESCURO); }
      // bancada com a bola de cristal, velas e baú de ervas
      sombra(b, 16, 176, 22, 5); b.rect(0, 146, 32, 162, ESCURO); b.rect(0, 147, 31, 161, rgb(MAD_CLARA[4])); b.rect(0, 161, 31, 174, rgb(MAD[2])); b.rect(4, 144, 15, 148, rgb(MAD[4])); b.blob(10, 139, 7, ESCURO, 1); b.blob(10, 139, 6, [120, 80, 200], 1); b.blob(8, 137, 3, [206, 176, 255], 1); pote(b, 20, 154, [220, 90, 80], 8);
      barrilP(b, 240, 166); for (const [x, y] of [[226, 172], [234, 176]]) { b.blob(x, y, 5, ESCURO, 1); b.blob(x, y - 1, 4, [224, 130, 50], 1); b.rect(x - 1, y - 7, x + 1, y - 4, rgb(MUSGO[2])); }
      for (const [x, y] of VELAS_MAGA) { b.rect(x - 1, y, x + 2, y + 6, [236, 224, 196]); b.rect(x - 2, y + 5, x + 3, y + 7, rgb(FERRO[3])); } LANTERNA(b, 160, 44); b.line(160, 27, 160, 40, ESCURO);
      if (MAL) { // o que ela tenta segurar do lado de fora
        fendas = [[110, 150, 26, 2.4, 6], ...(MAL === 2 ? [[134, 150, 30, 0.6, 9], [96, 126, 24, 3.4, 12], [176, 150, 26, 0.9, 15]] : [])].flatMap((a) => rachadura(b, ...a));
        tentaculo(b, [[250, 78], [240, 62], [250, 46], [238, 30], [248, 12]], 3 + MAL); tentaculo(b, [[2, 128], [10, 114], [3, 100], [12, 86]], 2.4 + MAL);
        if (MAL === 2) { tentaculo(b, [[92, 78], [98, 62], [90, 48], [100, 34], [92, 14]], 4); tentaculo(b, [[112, 40], [124, 46], [134, 34], [146, 42], [152, 56]], 3); tentaculo(b, [[250, 178], [242, 164], [250, 148], [242, 136]], 4.4); }
      }
    },
    anima(buf, f) {
      for (let i = 0; i < 7; i++) { const k = (f + i * 5) % LOOP, x = 204 + (i * 11) % 25, sobe = k * 1.5; if (k < 6) buf.blob(x, 90 - (i % 3), 1 + k * 0.4, k > 4 ? [210, 255, 220] : verde, 1); else if (k < 20) P.blend(buf, x + Math.round(Math.sin(k * 0.5 + i) * 2), Math.round(94 - sobe), verde, 0.8 * (1 - k / 22)); }
      cresce(buf, 216, 88, 30 + (f % 6 < 3 ? 1 : 0), verde, 0.34, 0.7); P.mist(buf, { x: 216, y: 84, w: 18, h: 34, below: 5, t: f, T: LOOP, col: [130, 240, 170], strength: 0.55, rise: 0.14 });
      for (const [x, y] of VELAS_MAGA) { const k = (f + x) % 4; buf.pset(x, y - 1, [255, 240, 170]); buf.pset(x, y - 2, k === 1 ? [255, 160, 60] : [255, 214, 110]); cresce(buf, x, y - 1, 9, [255, 170, 80], 0.34 + 0.05 * (k % 2)); }
      if (MAL) { pulsa(buf, fendas, f); olho(buf, 128, 36, f, 6); P.mist(buf, { x: 60, y: 186, w: 70, h: 14 + MAL * 4, below: 8, t: f, T: LOOP, col: NEVOA(), strength: 0.62, rise: 0.04 }); }
      chama(buf, 160, 44, f, 2); const p = 0.5 + 0.5 * Math.sin((f / LOOP) * TAU); cresce(buf, 10, 139, 13, roxo, 0.3 + 0.2 * p); for (let k = 0; k < 5; k++) { const t = -TAU / 4 + k * TAU / 5; cresce(buf, 120 + Math.cos(t) * 40, 140 + Math.sin(t) * 22, 6, roxo, 0.35 + 0.35 * (((f >> 2) + k) % 5 === 0 ? 1 : 0)); }
    } });
}
const VELAS_MAGA = [[84, 72], [92, 74], [170, 73], [38, 148]];
const FLORESTA = ['################', '################', '################', '################', '################',
  '################', '#######.########', 'E..............X', 'E..............X', 'E..............X', '####......######', '################'];
function floresta() {
  const fixo = new P.Buf(W, H), acima = new P.Buf(W, H), CH = 100;
  const longe = [[34, 26, 66], [52, 38, 86], [78, 50, 104]], meio = [[20, 26, 44], [30, 46, 58], [46, 70, 66], [70, 98, 72]], casca = [[22, 14, 30], [44, 28, 44], [70, 46, 56]], terra = rampa(24, 0.3, 0.1, 0.52), mato = rampa(130, 0.34, 0.06, 0.4);
  P.sky(fixo, { cols: [[226, 104, 84], [150, 56, 104], [80, 38, 100], [40, 26, 76]], y0: 0, y1: 92 }); cresce(fixo, 150, 60, 34, [255, 176, 112], 0.8); fixo.blob(150, 60, 11, [255, 224, 160], 1);
  for (let i = 0; i < 13; i++) P.conifer(fixo, { x: i * 21 + (P.hash(i, 1, 3) - 0.5) * 12, base: 92, h: 52 + P.hash(i, 2, 3) * 30, rx: 11 + P.hash(i, 3, 3) * 5, cols: longe, bark: [[30, 22, 52], [40, 28, 62]], seed: i + 3 });
  P.surface(fixo, { height: (x, y) => P.fbm(x * 0.05, y * 0.1, 3, 14) * 1.4, cols: mato, relief: 3, dither: 0.2, y0: 88, y1: H });
  const margem = (x) => [CH + 5 + Math.sin(x * 0.045) * 4 + P.fbm(x * 0.1, 2, 2, 3) * 5, 164 + Math.sin(x * 0.04 + 2) * 4 - P.fbm(x * 0.1, 5, 2, 3) * 5];
  P.surface(fixo, { height: (x, y) => P.fbm(x * 0.045, y * 0.14, 3, 24) * 1.3 + (P.voronoi(x / 19, y / 11, 5).f1 < 0.14 ? 0.45 : 0), cols: terra, relief: 2.2, dither: 0.15, y0: CH, y1: 172, mask: (x, y) => { const [a, b] = margem(x); return y > a && y < b; } });
  for (const [x, h, s] of [[18, 92, 2], [62, 86, 9], [204, 94, 5], [244, 88, 12]]) P.branchTree(fixo, { x, base: CH + 4, trunk: 34, width: 5.5, depth: 5, spread: 0.6, up: 0.2, clumpR: [7, 11], cols: meio, bark: casca, seed: s, light: [0.3, -0.7, 0.5] });
  for (const [x, y, s] of [[104, 100, 4], [180, 98, 8], [36, 104, 6]]) P.conifer(fixo, { x, base: y, h: 74, rx: 17, cols: meio, bark: casca, seed: s });
  const pedra = P.rockHeight({ sx: 9, sy: 7, seed: 61, crack: 0.16 });
  for (const [x, y, r] of [[88, 104, 8], [232, 108, 9], [140, 100, 7], [6, 168, 9]]) { sombra(fixo, x, y + r * 0.55, r + 3, 3); chapa(fixo, Array.from({ length: 11 }, (_, k) => { const t = k / 11 * TAU, q = r * (0.78 + 0.34 * P.hash(k, x, 4)); return [x + Math.cos(t) * q * 1.15, Math.min(y + r * 0.5, y + Math.sin(t) * q * 0.75)]; }), pedra, PEDRA, { relief: 2.6, moss: MUSGO, mossCut: 0.5 }); }
  // cogumelos que brilham e a placa do porto
  for (const [x, y, c] of COGUMELOS) { fixo.rect(x - 1, y - 3, x + 1, y + 1, [226, 232, 220]); fixo.blob(x, y - 4, 3.4, ESCURO, 1, 0, 0.8); fixo.blob(x, y - 4, 2.7, c, 1, 0, 0.8); fixo.pset(x - 1, y - 5, [255, 255, 255]); }
  placa(fixo, 212, 116, 'PORTO', 1);
  ilumina(fixo, (x, y) => { const k = P.clamp((y - 60) / 50); return [0.95 - 0.3 * k, 0.86 - 0.3 * k, 1 - 0.12 * k]; }, [{ x: 150, y: 128, r: 96, forca: 0.45, cor: [1, 0.55, 0.4] }, ...COGUMELOS.map(([x, y, c]) => ({ x, y: y + 2, r: 22, forca: 0.8, cor: c.map((v) => v / 230) }))]);
  // copas em primeiro plano, embaixo
  for (const [x, s] of [[14, 3], [74, 7], [200, 11], [250, 5]]) P.branchTree(acima, { x, base: H + 26, trunk: 18, width: 4, depth: 4, spread: 0.7, up: 0.1, clumpR: [8, 12], cols: [[12, 14, 32], [18, 26, 46], [28, 42, 58]], bark: casca, seed: s });
  const olhos = [[52, 70, 0], [124, 78, 7], [190, 66, 13], [228, 76, 18]];
  return { nome: 'Floresta de Xarompson', frente: acima, mapa: FLORESTA, legenda: { E: 'Voltar à praça', X: 'Seguir para o porto' }, nota: 'Só é atravessada na primeira ida ao porto, com os amigos.', atores: [],
    quadro(buf, f) {
      buf.px.set(fixo.px);
      for (const [x, y, q] of olhos) { const k = (f + q) % LOOP; if (k < 15) { const h = k === 7 ? 0 : 1; buf.rect(x, y, x + 2, y + 1 + h, [255, 220, 90]); buf.rect(x + 5, y, x + 7, y + 1 + h, [255, 220, 90]); } } // olhos no escuro, que piscam
      COGUMELOS.forEach(([x, y, c], i) => cresce(buf, x, y - 4, 9 + ((f >> 2) + i) % 2, c, 0.4));
      for (let i = 0; i < 12; i++) { const a = (f / LOOP) * TAU + i * 1.7, x = 20 + i * 20 + Math.cos(a) * 6, y = 96 + (i * 37) % 60 + Math.sin(a * 2) * 4; if (((f >> 1) + i) % 6 < 4) { buf.pset(x, y, [220, 255, 150]); cresce(buf, Math.round(x), Math.round(y), 4, [190, 255, 120], 0.4); } } // vaga-lumes
      for (const [x, w, y] of [[40, 60, 116], [200, 64, 122], [120, 80, 170]]) P.mist(buf, { x, y, w, h: 16, below: 10, t: f, T: LOOP, col: [150, 170, 190], strength: 0.6, rise: 0.04 });
    } };
}
const COGUMELOS = [[70, 106, [120, 220, 255]], [77, 108, [120, 220, 255]], [166, 102, [255, 130, 200]], [28, 170, [150, 255, 170]], [34, 173, [150, 255, 170]], [112, 104, [150, 255, 170]]];
// Casas de tinta que nada cobre: desenha as peças num quadro vazio e devolve os pontos que ficaram livres (céu e mar).
function mascaraDoFundo(pecas) { const b = new P.Buf(W, H), s = new Set(); pecas(b); b.px.forEach((c, i) => { if (!(c >>> 24)) s.add(i); }); return s; }
// Vidros e lanternas acesos não escurecem com o anoitecer.
const acesos = (buf) => { const l = []; buf.px.forEach((c, i) => { const [r, g, b] = P.unpack(c); if ((r > 235 && g > 180 && b < 215 && r - b > 45) || (b > 240 && r > 205 && g < 240 && r - g > 12) || (MAL && g > 240 && r < 215 && g - r > 40)) l.push([i, c]); }); return l; };
const chama = (buf, x, y, f, fase) => { const k = (f + fase) % 4; if (fatuo(x >> 3)) { buf.rect(x - 1, y - 1, x + 2, y + 3, [170, 255, 190]); buf.pset(x, y - 2 + (k & 1), [240, 255, 240]); return cresce(buf, x, y, 14 + (k === 2 ? 1 : 0), FOGO_FATUO, 0.46 + 0.08 * (k & 1)); } buf.rect(x - 1, y - 1, x + 2, y + 3, [255, 236, 150]); buf.pset(x, y - 2 + (k & 1), [255, 255, 230]); cresce(buf, x, y, 13 + (k === 2 ? 1 : 0), [255, 176, 84], 0.42 + 0.06 * (k & 1)); };
const navioLuz = (buf, cx, wl, s, f) => { for (const [lx, ly] of [[-28, 18], [6, 12], [33, 14]]) { const x = Math.round(cx + lx * s), y = Math.round(wl - ly * s); cresce(buf, x, y, 4 + ((f >> 2) & 1), [90, 220, 180], 0.6); buf.pset(x, y, [200, 255, 230]); } };
const fumacaEm = (buf, s, x, y, f) => { const t = new P.Buf(W, H + 40); t.oy = -40; s.draw(t, x, y + 0.01, (f / LOOP) * TAU); t.px.forEach((c, i) => { const a = c >>> 24; if (a) { const px = i % W, py = ((i / W) | 0) - 40; if (py >= 0) P.blend(buf, px, py, P.unpack(c), 0.4); } }); };

// O porto com o barquinho só existe depois do Arco 1, então já nasce com a primeira maldição.
const CENARIOS = { praca, mercado, patio, casa, maga, floresta, 'porto-navio': () => porto(true), 'porto-barquinho': [1, () => porto(false)],
  'praca-1': [1, praca], 'mercado-1': [1, mercado], 'patio-1': [1, patio], 'casa-1': [1, casa], 'maga-1': [1, maga], 'praca-2': [2, praca], 'mercado-2': [2, mercado], 'patio-2': [2, patio], 'casa-2': [2, casa], 'maga-2': [2, maga], 'porto-barquinho-2': [2, () => porto(false)] };

// ---------- personagens de exemplo, só nas prévias ----------
const { P: PAL, SP, HERO_BODY, HERO_ARMOR, HERO_SHIELD, HERO_HELMET, HERO_WEAPONS } = await import(new URL('../../public/js/art/sprites.js', import.meta.url));
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), escura = (h) => hex(h).map((v) => Math.round(v * 0.7));
const linhas = (rows, troca = {}) => { const b = new P.Buf(rows[0].length, rows.length); rows.forEach((l, y) => [...l].forEach((ch, x) => { const c = troca[ch] || (PAL[ch] && hex(PAL[ch])); if (c) b.pset(x, y, c); })); return b; };
const CORES = { warrior: ['#3a6fd8', '#f2d230', '#b9bfcc', '#d2d8df', 'default'], mage: ['#7044a0', '#5ad2ea', '#d3c5ed', '#8be8ee', 'staff'], archer: ['#477c4a', '#d8bb74', '#b9bfcc', '#d2d8df', 'bow'] };
function heroi(classe) {
  const [base, friso, elmo, lamina, arma] = CORES[classe], b = new P.Buf(16, 16), yy = { y: hex(friso), Y: escura(friso) };
  for (const [l, t] of [[HERO_BODY, {}], [HERO_ARMOR, { b: hex(base), B: escura(base), ...yy }], ...(classe === 'warrior' ? [[HERO_SHIELD, yy]] : []), [HERO_HELMET, { ...yy, l: hex(elmo), L: escura(elmo) }], [HERO_WEAPONS[arma], { l: hex(lamina), L: escura(lamina) }]]) b.sprite(linhas(l, t), 0, 0);
  return b;
}
const VALIDACAO = aqui + '../atelie/validacao.js';
const SPRITES = { warrior: heroi('warrior'), mage: heroi('mage'), archer: heroi('archer'), ...Object.fromEntries(['oscar', 'ferreiro', 'general', 'maga', 'gato'].map((id) => [id, linhas(SP[id])])) };

// ---------- saída ----------
const args = process.argv.slice(2), filtro = args.find((a) => !a.startsWith('--')) || '';
mkdirSync(aqui + 'previa', { recursive: true });
// PNG com paleta (até 255 cores e uma transparente): bem menor que o RGBA.
function pngPaleta(buf) {
  const cores = [...new Set(buf.px)].filter((c) => c >>> 24), onde = new Map(cores.map((c, i) => [c, i + 1])), cru = Buffer.alloc((buf.w + 1) * buf.h);
  if (cores.length > 255) throw new Error('cores demais: ' + cores.length);
  buf.px.forEach((c, i) => { cru[Math.floor(i / buf.w) * (buf.w + 1) + 1 + (i % buf.w)] = onde.get(c) || 0; });
  const bloco = (tipo, dados) => { const t = Buffer.concat([Buffer.from(tipo), dados]), n = Buffer.alloc(4), k = Buffer.alloc(4); n.writeUInt32BE(dados.length); k.writeUInt32BE(P.crc(t)); return Buffer.concat([n, t, k]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(buf.w, 0); ihdr.writeUInt32BE(buf.h, 4); ihdr[8] = 8; ihdr[9] = 3;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), bloco('IHDR', ihdr), bloco('PLTE', Buffer.from([0, 0, 0, ...cores.flatMap(P.unpack)])), bloco('tRNS', Buffer.from([0])), bloco('IDAT', deflateSync(cru, { level: 9 })), bloco('IEND', Buffer.alloc(0))]);
}
// Todos os quadros com as mesmas 160 cores. O primeiro vai inteiro; os outros, só com os pontos que mudaram em relação a ele.
function folhas(c) {
  const N = 160, quadros = Array.from({ length: LOOP }, (_, f) => { const b = new P.Buf(W, H); c.quadro(b, f); return b; });
  const paleta = P.quantize(P.pack([quadros[0], quadros[LOOP / 2]], { cols: 1 }), N).palette, reduz = (b) => P.quantize(b, N, { palette: paleta }).buf, q = quadros.map(reduz);
  const mov = P.pack(q.slice(1).map((b) => { const d = new P.Buf(W, H); b.px.forEach((v, i) => { if (v !== q[0].px[i]) d.px[i] = v; }); return d; }), { cols: 6 });
  return { fundo: q[0], mov, frente: c.frente && reduz(c.frente) };
}
const noAtelie = [], noJogo = {};
for (const [id, cria] of Object.entries(CENARIOS)) {
  if (!id.startsWith(filtro)) continue;
  maldicao(cria[0] || 0); const c = (cria[1] || cria)(), quadros = Array.from({ length: LOOP }, (_, f) => { const b = new P.Buf(W, H); c.quadro(b, f); for (const a of c.atores) { if (!a.flat) sombra(b, a.x + 8, a.y + 15, 7, 2.6, 0.5); b.sprite(SPRITES[a.quem], a.x, a.y); } if (c.frente) b.sprite(c.frente, 0, 0); return b; });
  P.save(quadros[0].scaled(4), aqui + `previa/${id}.png`);
  const muda = quadros.map((q, f) => { const n = quadros[(f + 1) % LOOP]; let k = 0; for (let i = 0; i < q.px.length; i++) if (q.px[i] !== n.px[i]) k++; return Math.round(100 * k / q.px.length); });
  P.save(P.sheet([0, 8, 16, 23].map((f) => ({ buf: quadros[f], label: `${id} ${f}` })), { cols: 2, scale: 2 }), aqui + `previa/${id}-quadros.png`);
  const cores = new Set(quadros.flatMap((q) => [...new Set(q.px)]));
  if (args.includes('--jogo')) {
    const f = folhas(c), pasta = aqui + '../../public/vila/'; mkdirSync(pasta, { recursive: true });
    for (const [parte, b] of [['', f.fundo], ['-mov', f.mov], ['-frente', f.frente]]) if (b) writeFileSync(`${pasta}${id}${parte}.png`, pngPaleta(b));
    noJogo[id] = { nome: c.nome.split(',')[0], mapa: c.mapa, frente: !!f.frente };
  }
  if (args.includes('--atelie')) {
    const f = folhas(c), png = (b) => b && 'data:image/png;base64,' + pngPaleta(b).toString('base64');
    noAtelie.push({ id, nome: c.nome, nota: c.nota, quadros: LOOP, ms: DELAY, colunas: 6, mapa: c.mapa, legenda: c.legenda, atores: c.atores, fundo: png(f.fundo), mov: png(f.mov), frente: png(f.frente) });
    P.save(f.fundo.scaled(4), aqui + `previa/${id}-160-cores.png`);
  }
  console.log(id, cores.size, 'cores; pontos que mudam por quadro (%):', muda.join(' '));
}
if (args.includes('--atelie')) { // com nome, põe só esses "Em validação"; sem nome, esvazia: o que já foi aprovado está no jogo
  const MARCA = '// Cenários em validação, gerados por "node tools/vila/vila.mjs <nome> --atelie". Não editar à mão.\n', texto = readFileSync(VALIDACAO, 'utf8').split(MARCA)[0];
  writeFileSync(VALIDACAO, filtro ? `${texto}${MARCA}window.VALIDACAO.cenarios = [\n${noAtelie.map((c) => '  ' + JSON.stringify(c)).join(',\n')},\n];\n` : texto);
  console.log('validacao.js:', filtro ? noAtelie.map((c) => c.id).join(', ') : 'nenhum cenário em validação');
}
if (args.includes('--jogo') && !filtro) {
  const linhas = Object.entries(noJogo).map(([id, c]) => ` '${id}':{nome:'${c.nome}',frente:${c.frente},mapa:[\n${c.mapa.map((l) => `  '${l}',\n`).join('')} ]},\n`).join('');
  writeFileSync(aqui + '../../public/js/data/vila-places.js', `// GERADO por "node tools/vila/vila.mjs --jogo". Não edite à mão.\n// Lugares da vila: 16×12 casas. \`#\` não passa, \`.\` é livre e letra é algo com que o herói interage (ver screens/vila.js).\n// As imagens ficam em /vila: o fundo, os quadros do que se mexe e, quando existe, o que passa por cima dos personagens.\nexport const PLACE_W=${W},PLACE_H=${H},PLACE_CELL=${C},PLACE_FRAMES=${LOOP},PLACE_DELAY=${DELAY},PLACE_COLS=6;\nexport const PLACES={\n${linhas}};\n`);
  console.log('public/vila e vila-places.js gerados');
}
