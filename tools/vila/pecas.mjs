// Materiais, luz e peças dos cenários feitos com a codixel: usados pelos lugares da vila (vila.mjs) e pelas salas das partidas
// (tools/salas/salas.mjs). Tudo trabalha no tamanho do desenho que recebe.
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';

const require = createRequire(import.meta.url);
export const P = require(process.env.CODIXEL || join(homedir(), '.claude/skills/codixel/core/pixel.js'));
export const rgb = (c) => (typeof c === 'number' ? P.unpack(c) : c);
export const rampa = (hue, sat, l0, l1, n = 7, shift = 40) => P.hueRamp(n, { hue, shift, sat, light: [l0, l1] });

// ---------- materiais (cores de dia; o anoitecer e as lanternas entram depois, em ilumina()) ----------
export const MAD = rampa(26, 0.42, 0.08, 0.56), MAD_CLARA = rampa(32, 0.45, 0.14, 0.66), MAD_VELHA = rampa(210, 0.1, 0.1, 0.56);
export const PEDRA = rampa(250, 0.12, 0.1, 0.66), FERRO = rampa(215, 0.16, 0.06, 0.6), MUSGO = rampa(105, 0.4, 0.1, 0.42, 5);
export const TELHA = rampa(8, 0.55, 0.1, 0.52), TELHA_MAGA = rampa(276, 0.45, 0.1, 0.5), REBOCO = rampa(34, 0.3, 0.2, 0.76);
export const PISO = rampa(30, 0.16, 0.2, 0.72);
export const OURO = [242, 200, 70], ESCURO = [14, 10, 24];
// A maldição cresce a cada arco concluído: MAL 0 = a vila da primeira visita; 1 = depois do navio, tudo esverdeado e doente;
// 2 = depois da ilha, céu de sangue, eclipse e tentáculos. Muda antes de cada cenário ser montado (ver CENARIOS).
export let MAL = 0, CEU, NUVEM, MAR;
export const TONS = [
  { ceu: [[255, 214, 128], [255, 158, 74], [232, 96, 74], [168, 58, 104], [96, 42, 110], [52, 30, 88], [30, 22, 62]], nuvem: [[84, 36, 98], [170, 58, 98], [240, 118, 76], [255, 204, 130]], mar: [[196, 96, 92], [112, 54, 104], [54, 36, 88], [30, 24, 62]] },
  { ceu: [[214, 240, 150], [132, 200, 120], [62, 140, 116], [42, 86, 108], [36, 52, 88], [24, 30, 64], [14, 16, 42]], nuvem: [[24, 40, 62], [44, 88, 92], [104, 168, 112], [204, 238, 156]], mar: [[96, 176, 128], [34, 96, 98], [22, 50, 76], [12, 22, 46]] },
  { ceu: [[255, 132, 62], [226, 54, 40], [150, 22, 40], [92, 12, 42], [54, 8, 36], [30, 6, 28], [14, 4, 18]], nuvem: [[22, 6, 20], [74, 12, 30], [172, 32, 38], [255, 122, 62]], mar: [[186, 42, 38], [96, 16, 40], [46, 10, 32], [20, 5, 20]] },
];
export const FASE = () => ['', ', depois do navio', ', depois da ilha'][MAL];
export const maldicao = (n) => { MAL = n; ({ ceu: CEU, nuvem: NUVEM, mar: MAR } = TONS[n]); };
maldicao(0);
export const FOGO_FATUO = [120, 255, 170], LUZ_FATUA = [0.3, 1.15, 0.6]; // a chama verde do navio, que vai tomando as lanternas da vila
export const fatuo = (i) => MAL === 2 || (MAL === 1 && i % 2 === 0);
export const CARNE = [null, rampa(158, 0.4, 0.07, 0.56), rampa(338, 0.5, 0.06, 0.52)]; // os tentáculos de cada fase

// ---------- luz ----------
// Escurece o desenho para o anoitecer e soma a luz quente das lanternas, em faixas. `luzes`: { x, y, r, cor, forca, sy }.
export const QUENTE = [1.15, 0.74, 0.32];
export function ilumina(buf, ambiente, luzes, mascara) {
  const N = 9;
  for (let y = 0; y < buf.h; y++) for (let x = 0; x < buf.w; x++) {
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
export const cresce = (buf, x, y, r, cor, a, sy = 1) => { // clarão translúcido em faixas em volta de uma chama
  for (let j = Math.floor(y - r); j <= y + r; j++) for (let i = Math.floor(x - r); i <= x + r; i++) {
    const d = Math.hypot(i - x, (j - y) / sy) / r; if (d < 1) P.blend(buf, i, j, cor, a * P.band((1 - d) ** 1.3, 5, i, j, 0.4) / 4);
  }
};

// ---------- peças ----------
export const tabuas = (larg, seed, deitada) => (x, y) => { // tábuas em pé (ou deitadas), com veio e pregos
  const a = deitada ? y : x, b = deitada ? x : y, i = Math.floor(a / larg), f = ((a % larg) + larg) % larg;
  return 0.5 + P.hash(i, 3, seed) * 0.25 - (f < 1 ? 0.8 : 0) + (P.fbm(a * 0.6 + i * 7, b * 0.07, 2, seed) - 0.5) * 0.5 - (Math.floor(b + P.hash(i, 5, seed) * 40) % 29 === 0 ? 0.4 : 0);
};
export const telhas = (w, h, seed) => (x, y) => { // fileiras de telhas arredondadas, uma por cima da outra
  const j = Math.floor(y / h), fy = (y - j * h) / h, u = x / w + (j % 2) * 0.5, i = Math.floor(u), fx = u - i - 0.5;
  return P.hash(i, j, seed) * 0.35 + fy * 0.8 - (Math.abs(fx) > 0.5 - 0.5 / w ? 0.6 : 0) - (fy < 0.8 / h ? 0.9 : 0);
};
export function chapa(buf, pts, altura, cols, o = {}) { // polígono com relevo e contorno escuro
  const W = buf.w, H = buf.h, m = new P.Buf(W, H); m.poly(pts, [255, 255, 255]);
  P.surface(buf, { height: altura, cols, relief: 1.6, dither: 0.15, ...o, mask: (x, y) => !!m.get(x, y) });
  if (o.contorno !== false) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!m.get(x, y) && (m.get(x + 1, y) || m.get(x - 1, y) || m.get(x, y + 1) || m.get(x, y - 1))) buf.pset(x, y, ESCURO);
}
export function janela(buf, x, y, w, h, cor = [255, 206, 96]) { // vidro aceso, com cruzeta e peitoril
  buf.rect(x - 2, y - 2, x + w + 2, y + h + 2, ESCURO); buf.rect(x - 1, y - 1, x + w + 1, y + h + 1, rgb(MAD[4]));
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) buf.pset(x + i, y + j, P.mix(cor, [255, 246, 206], P.clamp(1 - Math.hypot(i - w / 2, j - h * 0.6) / (w * 0.7))));
  buf.rect(x + (w >> 1), y, x + (w >> 1) + 1, y + h, rgb(MAD[1])); buf.rect(x, y + (h >> 1), x + w, y + (h >> 1) + 1, rgb(MAD[1]));
  buf.rect(x - 3, y + h + 1, x + w + 3, y + h + 3, rgb(MAD[5])); buf.rect(x - 3, y + h + 3, x + w + 3, y + h + 4, ESCURO);
}
export function porta(buf, x, base, w, h, cols = MAD) { // porta em arco, com ferragens e soleira
  const dentro = (i, j) => { const r = w / 2, cy = base - h + r; return j >= cy ? true : Math.hypot(i + 0.5 - (x + r), j + 0.5 - cy) <= r; };
  for (let j = base - h - 2; j < base; j++) for (let i = x - 2; i < x + w + 2; i++) { const r = w / 2 + 2, cy = base - h + w / 2; if (j >= cy || Math.hypot(i + 0.5 - (x + w / 2), j + 0.5 - cy) <= r) buf.pset(i, j, i === x - 2 || i === x + w + 1 || j < cy - r + 1 ? ESCURO : rgb(PEDRA[(i + j * 3) % 5 === 0 ? 2 : 4])); }
  P.surface(buf, { height: tabuas(4, 5), cols, relief: 1.6, x0: x, x1: x + w, y0: base - h, y1: base, mask: dentro });
  for (const j of [base - h + 7, base - 5]) buf.rect(x, j, x + w - 3, j + 1, rgb(FERRO[1]));
  buf.rect(x + w - 4, base - (h >> 1), x + w - 2, base - (h >> 1) + 2, OURO);
  buf.rect(x - 3, base, x + w + 3, base + 2, rgb(PEDRA[5])); buf.rect(x - 3, base + 2, x + w + 3, base + 3, rgb(PEDRA[1]));
}
export const LANTERNA = (buf, x, y) => { // corpo da lanterna; a chama e o clarão são desenhados a cada quadro
  buf.rect(x - 2, y - 3, x + 3, y - 2, ESCURO); buf.rect(x - 1, y - 4, x + 2, y - 3, rgb(FERRO[3]));
  buf.rect(x - 3, y - 2, x + 4, y + 3, ESCURO); buf.rect(x - 2, y - 2, x + 3, y + 3, fatuo(x >> 3) ? FOGO_FATUO : [255, 190, 80]); buf.rect(x - 2, y + 3, x + 3, y + 4, rgb(FERRO[3]));
};
export function poste(buf, x, base, alt, lado = 1) { // poste de madeira com braço e lanterna pendurada; devolve onde está a luz
  buf.rect(x - 2, base - alt, x + 2, base, ESCURO); buf.rect(x - 1, base - alt, x + 1, base, rgb(MAD[4])); buf.rect(x - 1, base - alt, x, base, rgb(MAD[5]));
  buf.rect(x - 3, base - 2, x + 3, base + 1, rgb(PEDRA[3])); buf.rect(x - 3, base + 1, x + 3, base + 2, ESCURO);
  buf.line(x, base - alt, x + 8 * lado, base - alt, ESCURO, 3); buf.line(x, base - alt, x + 8 * lado, base - alt, rgb(MAD[5])); buf.line(x, base - alt + 6, x + 4 * lado, base - alt + 2, rgb(MAD[3]));
  LANTERNA(buf, x + 7 * lado, base - alt + 6); return { x: x + 7 * lado, y: base - alt + 6 };
}
export function barrilP(buf, x, base) { // barril visto um pouco de cima
  chapa(buf, [[x + 1, base - 14], [x + 12, base - 14], [x + 14, base - 7], [x + 12, base], [x + 1, base], [x - 1, base - 7]], tabuas(3, 9), MAD);
  for (const j of [base - 11, base - 4]) buf.rect(x, j, x + 13, j + 1, rgb(FERRO[4]));
  for (let i = 0; i < 12; i++) for (let j = 0; j < 4; j++) if (((i - 5.5) / 6) ** 2 + ((j - 1.5) / 2.2) ** 2 < 1) buf.pset(x + 1 + i, base - 16 + j, rgb(MAD[j < 2 ? 2 : 3]));
}
export function caixote(buf, x, base, w = 14, h = 11) {
  chapa(buf, [[x, base - h], [x + w - 1, base - h], [x + w - 1, base], [x, base]], tabuas(4, 12, true), MAD_CLARA);
  buf.rect(x, base - h, x + 2, base, rgb(MAD_CLARA[3])); buf.rect(x + w - 2, base - h, x + w, base, rgb(MAD_CLARA[2])); buf.line(x + 2, base - 1, x + w - 3, base - h + 1, rgb(MAD_CLARA[4]));
  buf.rect(x, base - h - 3, x + w, base - h, rgb(MAD_CLARA[5])); buf.rect(x, base - h - 4, x + w, base - h - 3, ESCURO);
}
// Tentáculo por uma linha de pontos, grosso na base e fino na ponta, com ventosas do lado de dentro da curva.
export function tentaculo(buf, pts, r0, r1 = 0.8, cols = CARNE[MAL]) {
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
export function rachadura(buf, x, y, comp, ang, seed, ramo = 0) {
  const l = []; let a = ang;
  for (let i = 0; i < comp; i++) { a += (P.hash(i, 1, seed) - 0.5) * 0.8; if (Math.abs(a - ang) > 0.7) a = ang; x += Math.cos(a); y += Math.sin(a) * 0.7; const g = i < comp * 0.6 ? 1 : 0; buf.rect(x - 1, y - 1, x + 2 + g, y + 2, ESCURO); l.push([Math.round(x), Math.round(y)]); if (!ramo && (i === (comp >> 2) || i === (comp >> 1) + 2)) l.push(...rachadura(buf, x, y, comp * 0.4, a + (i === (comp >> 2) ? 1.1 : -1.1), seed + i, 1)); }
  return l;
}
export const BRASA = () => (MAL === 2 ? [255, 86, 40] : [130, 255, 150]);
export const sombra = (buf, cx, cy, rx, ry, a = 0.45) => { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1) P.blend(buf, x, y, [18, 12, 34], a); };

// PNG com paleta (até 255 cores e uma transparente): bem menor que o RGBA.
export function pngPaleta(buf) {
  const cores = [...new Set(buf.px)].filter((c) => c >>> 24), onde = new Map(cores.map((c, i) => [c, i + 1])), cru = Buffer.alloc((buf.w + 1) * buf.h);
  if (cores.length > 255) throw new Error('cores demais: ' + cores.length);
  buf.px.forEach((c, i) => { cru[Math.floor(i / buf.w) * (buf.w + 1) + 1 + (i % buf.w)] = onde.get(c) || 0; });
  const bloco = (tipo, dados) => { const t = Buffer.concat([Buffer.from(tipo), dados]), n = Buffer.alloc(4), k = Buffer.alloc(4); n.writeUInt32BE(dados.length); k.writeUInt32BE(P.crc(t)); return Buffer.concat([n, t, k]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(buf.w, 0); ihdr.writeUInt32BE(buf.h, 4); ihdr[8] = 8; ihdr[9] = 3;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), bloco('IHDR', ihdr), bloco('PLTE', Buffer.from([0, 0, 0, ...cores.flatMap(P.unpack)])), bloco('tRNS', Buffer.from([0])), bloco('IDAT', deflateSync(cru, { level: 9 })), bloco('IEND', Buffer.alloc(0))]);
}
