// Cenas de introdução e de transição do jogo, feitas com a biblioteca da skill codixel
// (https://github.com/mankidev/codixel, instalada em ~/.claude/skills/codixel).
//
//   node tools/cenas/cenas.mjs            gera as PRÉVIAS (GIF e folha de quadros) em tools/cenas/previa/, que não vai para o git
//   node tools/cenas/cenas.mjs --jogo     gera também os arquivos do jogo: as folhas de quadros em public/cenas/
//                                         e a lista em public/js/data/scene-list.js
//   node tools/cenas/cenas.mjs entrada-midna   só uma cena (vale com ou sem --jogo)
//
// Nas prévias aparecem atores de exemplo (o Guerreiro e amigos). Nas folhas do jogo eles não entram: quem desenha
// o herói da classe do jogador por cima da cena é o próprio jogo (public/js/screens/cutscene.js).
// Os textos das cenas não ficam aqui: estão em public/js/data/cutscenes.js.
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const P = require(process.env.CODIXEL || join(homedir(), '.claude/skills/codixel/core/pixel.js'));
const raiz = fileURLToPath(new URL('../../', import.meta.url));
const { P: PAL, SP, HERO_BODY, HERO_ARMOR, HERO_SHIELD, HERO_HELMET, HERO_WEAPONS } = await import(new URL('../../public/js/art/sprites.js', import.meta.url));

// ---- Medidas. 1 pixel da cena vira 4 pixels do tabuleiro (160×120 → 640×480). ----
const W = 160, H = 120, DELAY = 100;   // 10 quadros por segundo
const LOOP = 12;                        // todo movimento que se repete fecha o ciclo em 12 quadros (1,2 s)
const TEXTO = 92;                       // nas cenas com fala, a caixa de texto cobre daqui para baixo
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const ESCURO = [5, 7, 13];
const TAU = Math.PI * 2;

// ---- Sprites do jogo, do texto para pixels ----
function fromRows(rows, colorOf) {
  const b = new P.Buf(rows[0].length, rows.length);
  rows.forEach((row, y) => [...row].forEach((ch, x) => { const c = colorOf(ch, x, y); if (c) b.pset(x, y, c); }));
  return b;
}
const sprite = (id) => fromRows(SP[id], (ch) => (PAL[ch] ? hex(PAL[ch]) : null));
// Herói de cada classe, sem equipamento, com as camadas e as cores de public/js/art/canvas.js. Só para as prévias.
const CLASSES = {
  warrior: ['#3a6fd8', '#f2d230', '#b9bfcc', '#d2d8df', 'default'], mage: ['#7044a0', '#5ad2ea', '#d3c5ed', '#8be8ee', 'staff'],
  archer: ['#477c4a', '#d8bb74', '#b9bfcc', '#d2d8df', 'bow'], assassin: ['#51445c', '#b369d4', '#9ba0ae', '#d2d8df', 'knife'],
  bard: ['#a64147', '#f2d230', '#e6c47d', '#e6c47d', 'lute'], ladino: ['#2f6f5f', '#d6b14a', '#9aa3ad', '#d2d8df', 'knife'],
};
const shadeOf = (h) => hex(h).map((v) => Math.round(v * 0.7));
function heroi(classe) {
  const [base, trim, helm, blade, weapon] = CLASSES[classe], b = new P.Buf(16, 16);
  const swap = (map) => (ch) => (map[ch] ? map[ch] : PAL[ch] ? hex(PAL[ch]) : null), yy = { y: hex(trim), Y: shadeOf(trim) };
  const layers = [[HERO_BODY, {}], [HERO_ARMOR, { b: hex(base), B: shadeOf(base), ...yy }]];
  if (classe === 'warrior') layers.push([HERO_SHIELD, yy]);
  layers.push([HERO_HELMET, { ...yy, l: hex(helm), L: shadeOf(helm) }], [HERO_WEAPONS[weapon], { l: hex(blade), L: shadeOf(blade) }]);
  for (const [rows, colors] of layers) b.sprite(fromRows(rows, swap(colors)), 0, 0);
  return b;
}
const ATORES_PREVIA = { heroi: heroi('warrior'), amigo1: heroi('archer'), amigo2: heroi('bard'), maga: heroi('mage') };
// Desenha um sprite de 16×16 ampliado. `tom(cor, x, y)` devolve a cor de cada ponto (ou nada, para pular).
function ampliado(buf, spr, X, Y, s, tom = (c) => c) {
  spr.px.forEach((c, i) => {
    if (!(c >>> 24)) return;
    const x = i % spr.w, y = (i / spr.w) | 0, col = tom(P.unpack(c), x, y);
    if (col) buf.rect(X + x * s, Y + y * s, X + (x + 1) * s, Y + (y + 1) * s, col);
  });
}
// O ator como o jogo desenha: as cores do sprite misturadas com o escuro. luz = 1 é a cor cheia.
const ator = (buf, spr, a, luz) => ampliado(buf, spr, a.x, a.y, a.s, (c) => P.mix(ESCURO, c, luz));

// ---- Peças de cenário usadas por mais de uma cena ----
const madeira = P.hueRamp(7, { hue: 24, shift: 50, sat: 0.34, light: [0.03, 0.3] });
const TABUA = 12;
// Parede do porão: tábuas na horizontal, com as cavernas (as costelas do navio) em relevo.
function alturaParede(x, y) {
  const row = Math.floor(y / TABUA), fy = (y % TABUA) / TABUA;
  let h = 0.5 + 0.25 * Math.sin(Math.PI * fy);
  if (y % TABUA === 0) h -= 0.7;
  if ((x + row * 53) % 149 === 0) h -= 0.5;
  h += (P.fbm(x * 0.035, y * 0.45 + row * 9, 3, 5) - 0.5) * 0.28;
  const rib = Math.abs(((x + 20) % 64) - 3);
  if (rib < 4) h += 0.7 * (1 - (rib / 4) ** 2);
  return h;
}
// Assoalho: as tábuas correm na direção de quem vê e abrem em leque; junto da parede fica a sombra do rodapé.
function alturaAssoalho(y0) {
  return (x, y) => {
    const d = y - y0, k = 0.6 + d / 34, u = (x - 80) / k, fresta = Math.abs(((u % 15) + 15) % 15) < 0.75 / k;
    let h = 0.5 + (P.fbm(u * 0.5, y * 0.07, 2, 9) - 0.5) * 0.3;
    if (fresta) h -= 0.7;
    if (d < 2) h -= 0.8;
    if ((d + Math.floor(u / 15) * 11) % 23 === 0) h -= 0.4;   // emendas das tábuas
    return h;
  };
}
const brilho = (cx, cy, rx, ry) => (x, y) => Math.exp(-(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2));
function lua(buf, x, y, r) {
  buf.blob(x, y, r + 5, [60, 70, 110], 0.35, 0.6);
  buf.blob(x, y, r, [226, 232, 214], 1);
  buf.blob(x - r * 0.3, y - r * 0.25, r * 0.2, [206, 212, 198], 1);
  buf.blob(x + r * 0.35, y + r * 0.3, r * 0.14, [206, 212, 198], 1);
}
const noite = [[34, 42, 80], [20, 26, 56], [11, 15, 36], [6, 8, 20]]; // do horizonte para o alto
function estrelas(buf, y1, seed) {
  for (let i = 0; i < 26; i++) {
    const x = Math.floor(P.hash(i, 1, seed) * W), y = Math.floor(P.hash(i, 2, seed) * y1);
    buf.pset(x, y, P.hash(i, 3, seed) > 0.7 ? [220, 226, 240] : [120, 130, 170]);
  }
}
// Navio fantasma visto de longe, de lado: casco, castelo de popa, três mastros e velas rasgadas. (cx, wl) = meio do casco na linha d'água.
function navio(buf, cx, wl, o = {}) {
  const casco = [8, 9, 16], vela = o.vela || [26, 40, 54], borda = o.borda || [70, 52, 120], s = o.s || 1, X = (v) => cx + v * s, Y = (v) => wl - v * s;
  buf.poly([[X(-34), Y(9)], [X(-30), wl], [X(24), wl], [X(38), Y(10)], [X(30), Y(7)], [X(-22), Y(6)], [X(-24), Y(14)], [X(-34), Y(14)]], casco);
  buf.line(X(-34), Y(14), X(-24), Y(14), borda, Math.round(s));
  buf.line(X(-22), Y(7), X(30), Y(8), borda, Math.round(s));
  buf.line(X(30), Y(8), X(44), Y(14), casco, Math.round(s));                                   // gurupés
  for (const [mx, top, larg] of [[-16, 40, 13], [2, 48, 16], [19, 36, 11]]) {
    buf.line(X(mx), Y(7), X(mx), Y(top), casco, Math.round(s));
    for (const [y0, hh, ww] of [[top - 3, top * 0.33, larg], [top - 6 - top * 0.33, top * 0.3, larg + 3]]) {
      const ya = Math.round(Y(y0)), yb = Math.round(Y(y0 - hh));
      for (let y = ya; y < yb; y++) for (let x = Math.round(X(mx - ww / 2)); x < X(mx + ww / 2); x++) {
        const k = (y - ya) / Math.max(1, yb - ya), rasgo = P.fbm((x / s) * 0.35, (y / s) * 0.3, 2, 31 + mx) < 0.34 + 0.25 * k;   // rasgos maiores na barra da vela
        if (!rasgo) buf.pset(x, y, P.mix(vela, [60, 84, 96], 0.3 * (1 - k)));
      }
      buf.line(X(mx - ww / 2), ya, X(mx + ww / 2) - 1, ya, casco, Math.round(s));                // verga
    }
  }
  for (const [lx, ly] of [[-28, 17], [6, 11], [31, 13]]) {                                       // lanternas fantasmas
    buf.blob(X(lx), Y(ly), 3.2 * s, [70, 150, 130], 0.4, 0.8);
    buf.rect(Math.round(X(lx)), Math.round(Y(ly)), Math.round(X(lx)) + Math.round(s), Math.round(Y(ly)) + Math.round(s), [170, 255, 220]);
  }
}

// ---- Entrada na sala de um miniboss: mesma estrutura, mudando a fera, o chão e o elemento ----
const MINIS = {
  midna: { nome: 'Midna', titulo: 'Guardiã da água', luz: [90, 210, 234], nevoa: [150, 205, 228], olhos: ['bc', 4, 5], piso: 'agua' },
  nayru: { nome: 'Nayru', titulo: 'Guardiã do ar', luz: [190, 236, 240], nevoa: [200, 226, 236], olhos: ['c', 3, 3], piso: 'conves' },
  luna: { nome: 'Luna', titulo: 'Guardiã da terra', luz: [238, 138, 34], nevoa: [170, 126, 88], olhos: ['yo', 4, 5], piso: 'pedra' },
};
const AGUA = [[20, 46, 66], [10, 26, 44], [5, 13, 26]];
const pedra = P.hueRamp(6, { hue: 28, shift: 40, sat: 0.14, light: [0.04, 0.3] });
const rocha = P.rockHeight({ sx: 24, sy: 9, seed: 3, crack: 0.14 });
const LAVA = [[120, 30, 10], [210, 80, 16], [250, 160, 40], [255, 226, 120]];

function entradaMini(id) {
  const M = MINIS[id], boss = sprite(id), CHAO = 86, S = 4, BX = 80, BY = CHAO + 2 - 16 * S, cx = BX + 8 * S, cy = BY + 7 * S;
  const olhosAcesos = (f) => f >= 4, revela = (f) => P.clamp((f - 7) / 6);
  const g = (f) => (olhosAcesos(f) ? 0.14 : 0) + 0.86 * P.ease.sine(revela(f));
  return {
    id: `entrada-${id}`, nome: `Entrada na sala da ${M.nome}`, quadros: 26, voltaEm: 14,
    nota: { midna: 'O porão alagado: os olhos acendem no escuro e a Midna aparece com a névoa da água e o reflexo.', nayru: 'O convés varrido pelo vento: os olhos acendem e a Nayru aparece entre as rajadas.', luna: 'O fundo do navio, sobre a pedra rachada: os olhos em brasa acendem e a lava sobe pelas frestas.' }[id],
    atores: [{ quem: 'heroi', x: 4, y: 56, s: S, luz: (f) => 0.14 + 0.38 * g(f) }],
    titulo: { nome: M.nome.toUpperCase(), sub: M.titulo, cor: M.luz, aPartirDe: 15 },
    desenha(buf, f) {
      const G = g(f), r = revela(f), luz = brilho(cx, cy, 62, 48);
      P.surface(buf, { height: alturaParede, cols: madeira, y0: 0, y1: CHAO, relief: 3, dither: 0.2, shade: (x, y) => 0.3 + 1.05 * G * luz(x, y) });
      if (M.piso === 'conves') {
        P.surface(buf, { height: alturaAssoalho(CHAO), cols: madeira, y0: CHAO, y1: H, relief: 3, dither: 0.2, shade: (x, y) => 0.22 + 0.9 * G * brilho(cx, CHAO + 6, 70, 30)(x, y) });
        for (let y = CHAO + 1; y < CHAO + 9; y++) for (let x = cx - 26; x < cx + 26; x++) if (((x - cx) / 26) ** 2 + ((y - CHAO - 5) / 4) ** 2 < 1) P.blend(buf, x, y, ESCURO, 0.5); // sombra no chão
      }
      if (M.piso === 'pedra') {
        P.surface(buf, { height: rocha, cols: pedra, y0: CHAO, y1: H, relief: 5, dither: 0.2, shade: (x, y) => 0.3 + 0.9 * G * brilho(cx, CHAO + 8, 76, 34)(x, y) });
        // lava nas frestas da pedra: acende a partir dos pés da Luna e pulsa devagar
        for (let y = CHAO + 1; y < H; y++) for (let x = 0; x < W; x++) {
          const fundo = (rocha(x - 2, y) + rocha(x + 2, y) + rocha(x, y - 2) + rocha(x, y + 2)) / 4 - rocha(x, y);
          if (fundo < 0.1) continue;
          const perto = brilho(cx, CHAO + 4, 64, 30)(x, y) * r, pulso = 0.75 + 0.25 * Math.sin((f / LOOP) * TAU + x * 0.2);
          const v = P.clamp(fundo * 2.2) * perto * pulso;
          if (v > 0.08) buf.pset(x, y, P.ramp(LAVA, v));
        }
      }
      const u = Math.round(r * 4) / 4, sombra = [7, 9, 16], [letras, l0, l1] = M.olhos;
      ampliado(buf, boss, BX, BY, S, (c, x, y) => (letras.includes(SP[id][y][x]) && y >= l0 && y <= l1 ? (olhosAcesos(f) ? c : sombra) : P.mix(sombra, c, u)));
      if (M.piso === 'agua') P.reflect(buf, { y0: CHAO, y1: H, t: f % LOOP, T: LOOP, cols: AGUA, keep: 0.5, falloff: 0.012, squash: 1.2, sp: -0.22 });
      if (G > 0.14) P.mist(buf, { x: cx, y: CHAO + 2, w: 46, h: M.piso === 'agua' ? 30 : 20, below: 12, t: f % LOOP, T: LOOP, col: M.nevoa, strength: (M.piso === 'agua' ? 0.85 : 0.5) * P.ease.sine(r), rise: 0.07 });
      if (M.piso === 'conves' && r > 0) {
        // rajadas de vento: riscos finos e translúcidos que cruzam a cena da direita para a esquerda, um ciclo a cada 12 quadros
        for (let i = 0; i < 9; i++) {
          const y = 14 + Math.floor(P.hash(i, 7, 5) * 96), len = 16 + Math.floor(P.hash(i, 8, 5) * 22), x0 = 216 - ((f * 18 + Math.floor(P.hash(i, 9, 5) * 216)) % 216) - 28;
          for (let k = 0; k < len; k++) P.blend(buf, x0 + k, y + Math.round(Math.sin((x0 + k) * 0.05 + i) * 1.5), M.luz, 0.42 * r * (1 - k / len));
        }
      }
      if (M.piso === 'pedra' && r > 0) {
        // brasas subindo das frestas
        for (let i = 0; i < 10; i++) {
          const fase = (f + Math.floor(P.hash(i, 4, 3) * LOOP)) % LOOP, x = cx - 44 + P.hash(i, 5, 3) * 88 + Math.sin(fase * 0.6 + i) * 1.5, y = CHAO + 10 - fase * 3.2 - P.hash(i, 6, 3) * 8;
          if (fase < LOOP - 2) P.blend(buf, Math.round(x), Math.round(y), fase < 5 ? LAVA[3] : LAVA[1], 0.9 * r * (1 - fase / LOOP));
        }
      }
    },
  };
}

// ---- Entrada do Vesbend: a cabine do capitão, com a janela de popa aberta para a noite ----
const FOGO_FANTASMA = [[40, 20, 92], [86, 40, 168], [136, 84, 222], [150, 172, 255], [204, 232, 255], [242, 250, 255]];
function cabine(buf, quadro, G, CHAO, BX, BY, tons) {
  const f = quadro % LOOP; // o ruído em ciclo só fecha se o tempo ficar dentro do ciclo
  const cx = BX + 32, cy = BY + 30, J = { x0: 70, x1: 154, y0: 8, y1: 58 };
  P.surface(buf, { height: alturaParede, cols: madeira, y0: 0, y1: CHAO, relief: 3, dither: 0.2, shade: (x, y) => 0.26 + 0.14 * brilho(112, 34, 80, 50)(x, y) + 0.95 * G * brilho(cx, cy, 66, 50)(x, y) });
  // janela de popa: o céu, a lua e o mar lá fora
  const fora = new P.Buf(W, H);
  P.sky(fora, { cols: noite, y0: J.y0, y1: 46 });
  estrelas(fora, 40, 7);
  lua(fora, 96, 22, 7);
  P.clouds(fora, { base: 40, h: 14, cols: [[14, 18, 40], [26, 32, 62], [44, 52, 88], [70, 80, 120]], t: f, T: LOOP, amount: 0.9, seed: 12 });
  fora.rect(J.x0, 46, J.x1, J.y1, [8, 12, 28]);
  for (let x = 84; x < 110; x++) if (P.loopNoise(x * 0.4, 3, f, LOOP, 0.2, 2, 4) > 0.5) fora.pset(x, 48 + ((x * 7) % 9), [90, 104, 150]); // brilho da lua na água
  for (let y = J.y0; y < J.y1; y++) for (let x = J.x0; x < J.x1; x++) buf.pset(x, y, fora.get(x, y));
  const moldura = P.unpack(madeira[1]), viga = P.unpack(madeira[3]);
  for (const x of [J.x0, 98, 126, J.x1 - 1]) buf.rect(x - 1, J.y0 - 2, x + 2, J.y1 + 2, moldura);        // montantes
  for (const y of [J.y0, 32, J.y1 - 1]) buf.rect(J.x0 - 2, y - 1, J.x1 + 2, y + 1, moldura);              // travessas
  buf.rect(J.x0 - 3, J.y1 + 1, J.x1 + 3, J.y1 + 4, viga);                                                 // peitoril
  P.surface(buf, { height: alturaAssoalho(CHAO), cols: madeira, y0: CHAO, y1: H, relief: 3, dither: 0.2, shade: (x, y) => 0.22 + 0.9 * G * brilho(cx, CHAO + 6, 72, 30)(x, y) });
  const boss = sprite('capitao'), sombra = [7, 9, 16];
  ampliado(buf, boss, BX, BY, 4, (c, x, y) => (SP.capitao[y][x] === 'c' && y === 7 ? c : P.mix(sombra, c, tons)));
  P.mist(buf, { x: cx, y: CHAO + 2, w: 60, h: 14, below: 8, t: f, T: LOOP, col: [120, 90, 190], strength: 0.45 + 0.3 * G, rise: 0.06 });
}
function vesbend(parte) {
  const CHAO = 88, BX = 80, BY = CHAO - 62;
  if (parte === 1) return {
    id: 'vesbend-1', nome: 'Entrada do Vesbend, quadro 1', quadros: LOOP, voltaEm: 0, fala: true,
    nota: 'A cabine do capitão no escuro, com a janela de popa aberta para a lua. O Vesbend é só uma silhueta de olhos acesos.',
    atores: [{ quem: 'heroi', x: 4, y: 28, s: 4, luz: () => 0.3 }],
    desenha(buf, f) { cabine(buf, f, 0.12, CHAO, BX, BY, 0); },
  };
  const chamas = [new P.Flame({ height: 34, width: 6, cols: FOGO_FANTASMA, bits: 0.3, seed: 3 }), new P.Flame({ height: 34, width: 6, cols: FOGO_FANTASMA, bits: 0.3, seed: 8 })];
  const acende = (f) => P.clamp((f - 2) / 6);
  return {
    id: 'vesbend-2', nome: 'Entrada do Vesbend, quadro 2', quadros: 22, voltaEm: 10, fala: true,
    nota: 'As chamas fantasmas acendem dos dois lados e o capitão aparece em cores.',
    atores: [{ quem: 'heroi', x: 4, y: 28, s: 4, luz: (f) => 0.3 + 0.45 * P.ease.sine(acende(f)) }],
    desenha(buf, f) {
      const a = acende(f), G = 0.12 + 0.88 * P.ease.sine(a);
      cabine(buf, f, G, CHAO, BX, BY, Math.round(a * 4) / 4);
      if (a > 0) for (const [i, x] of [[0, 72], [1, 152]]) { chamas[i].o.height = 8 + 26 * P.ease.quad(a); chamas[i].draw(buf, x, CHAO + 1, f); }
    },
  };
}

// ---- Abertura do Modo História: cinco quadros, cada um um ciclo de 12 quadros que se repete enquanto o texto está na tela ----
const MAR = [[16, 24, 48], [9, 13, 30], [4, 6, 16]];
const NUVENS_NOITE = [[14, 18, 40], [26, 32, 62], [44, 52, 88], [70, 80, 120]];
function ceuDaNoite(buf, f, horizonte, luaEm, seed) {
  P.sky(buf, { cols: noite, y0: 0, y1: horizonte });
  estrelas(buf, horizonte - 14, seed);
  if (luaEm) lua(buf, luaEm[0], luaEm[1], luaEm[2]);
  P.clouds(buf, { base: horizonte - 22, h: 18, cols: NUVENS_NOITE, t: f, T: LOOP, amount: 0.85, seed });
}
const ABERTURA = [
  {
    nota: 'A visão: o navio fantasma no mar, de noite, entre a névoa.',
    desenha(buf, f) {
      const HZ = 66;
      ceuDaNoite(buf, f, HZ, [34, 22, 9], 3);
      navio(buf, 102, HZ + Math.round(Math.sin((f / LOOP) * TAU)), {});
      P.reflect(buf, { y0: HZ, y1: H, t: f, T: LOOP, cols: MAR, keep: 0.6, falloff: 0.014, squash: 1.1, sp: -0.2 });
      for (const [x, w] of [[30, 44], [104, 60], [150, 30]]) P.mist(buf, { x, y: HZ + 2, w, h: 12, below: 9, t: f, T: LOOP, col: [120, 140, 176], strength: 0.6, rise: 0.04 });
    },
  },
  {
    nota: 'O pirata chamando o nome do jogador: o Vesbend em silhueta, na névoa, com os olhos acesos.',
    desenha(buf, f) {
      const cx = 80, cy = 48, fundo = P.palette([[4, 4, 12], [16, 10, 40], [40, 24, 86]], 5);
      buf.field((x, y) => 0.05 + 0.8 * brilho(cx, cy + 4, 70, 52)(x, y) * (0.75 + 0.25 * P.loopNoise(x * 0.04, y * 0.05, f, LOOP, 0.05, 3, 6)), fundo);
      // o chamado: anéis que nascem no pirata e se abrem, um a cada ciclo
      for (const fase of [f / LOOP, (f / LOOP + 0.5) % 1]) buf.ring(cx, cy, 22 + fase * 62, 2, [96, 64, 170], 0.5 * (1 - fase), 0.8);
      const sombra = [5, 5, 12], boss = sprite('capitao');
      ampliado(buf, boss, cx - 32, 14, 4, (c, x, y) => (SP.capitao[y][x] === 'c' && y === 7 ? c : sombra));
      buf.blob(cx - 6, 44, 4 + Math.sin((f / LOOP) * TAU), [90, 210, 234], 0.3, 0.9);
      buf.blob(cx + 6, 44, 4 + Math.sin((f / LOOP) * TAU), [90, 210, 234], 0.3, 0.9);
      P.mist(buf, { x: cx, y: 82, w: 74, h: 22, below: 14, t: f, T: LOOP, col: [110, 86, 180], strength: 0.75, rise: 0.05 });
    },
  },
  {
    nota: 'O despertar: a vila ao amanhecer, com o herói em primeiro plano.',
    atores: [{ quem: 'heroi', x: 92, y: 28, s: 4, luz: () => 0.92 }],
    desenha(buf, f) {
      const HZ = 66;
      P.sky(buf, { cols: [[248, 200, 124], [230, 146, 100], [156, 96, 116], [76, 68, 116], [40, 46, 90]], y0: 0, y1: HZ });
      buf.blob(52, HZ - 2, 9, [255, 236, 180], 1);
      buf.blob(52, HZ - 2, 15, [250, 200, 130], 0.3, 0.6);
      P.clouds(buf, { base: 34, h: 16, cols: [[110, 70, 104], [176, 104, 110], [236, 160, 120], [255, 216, 160]], t: f, T: LOOP, amount: 0.8, seed: 21, sun: [-0.3, 0.9] });
      buf.poly([[0, HZ], [0, 58], [28, 52], [62, 60], [96, 50], [132, 58], [160, 52], [160, HZ]], [96, 78, 120]);   // morros ao longe
      const grama = P.hueRamp(6, { hue: 104, shift: 45, sat: 0.36, light: [0.1, 0.42] });
      P.surface(buf, { height: (x, y) => P.fbm(x * 0.03, y * 0.08, 3, 14) * 1.4, cols: grama, y0: HZ, y1: H, relief: 3, dither: 0.25, light: [0.3, -0.7, 0.5], shade: (x, y) => 0.75 + 0.3 * ((y - HZ) / (H - HZ)) });
      // casas da vila, ao longe: parede, telhado, porta e janela acesa
      for (const [x, y, w, h, tel] of [[10, 74, 17, 10, [124, 52, 44]], [32, 71, 20, 12, [104, 60, 48]], [58, 75, 15, 9, [124, 52, 44]]]) {
        buf.rect(x, y - h, x + w, y, [150, 118, 92]);
        buf.rect(x, y - h, x + 4, y, [118, 90, 76]);                               // lado na sombra (o sol nasce à direita)
        buf.poly([[x - 2, y - h], [x + w / 2, y - h - 7], [x + w + 2, y - h]], tel);
        buf.line(x + w / 2, y - h - 7, x + w + 2, y - h, P.mix(tel, [255, 220, 160], 0.35));
        buf.rect(x + 3, y - 5, x + 6, y, [58, 38, 30]);
        buf.rect(x + w - 6, y - 7, x + w - 3, y - 4, [255, 226, 130]);
      }
      const fumaca = new P.Smoke({ height: 22, width: 1.2, cols: [[190, 170, 170], [236, 220, 210]], swayAmp: 3, warp: 14, seed: 4 });
      fumaca.draw(buf, 47, 53, f * 0.5);
      P.branchTree(buf, { x: 144, base: 84, trunk: 22, width: 2.6, depth: 4, spread: 0.55, up: 0.15, clumpR: [4, 6], cols: grama.map(P.unpack), bark: [[40, 28, 26], [78, 54, 40], [120, 86, 60]], seed: 6, light: [0.55, -0.65, 0.52] });
      P.grass(buf, { x0: 0, x1: W, count: 120, ground: (x) => 88 + ((x * 13) % 30), hmin: 2, hmax: 5, cols: grama.map(P.unpack), t: f, T: LOOP, sway: 1, seed: 5 });
    },
  },
  {
    nota: 'A maga da vila, junto à fogueira, falando do navio visto perto do porto.',
    atores: [{ quem: 'heroi', x: 2, y: 26, s: 4, luz: () => 0.8 }, { quem: 'maga', x: 94, y: 26, s: 4, luz: () => 0.85 }],
    desenha(buf, f) {
      const HZ = 60, CHAO = 90;
      ceuDaNoite(buf, f, HZ + 6, null, 9);
      const mata = [[10, 20, 26], [18, 36, 38], [30, 54, 50]], casca = [[14, 14, 18], [28, 24, 26]];
      for (let i = 0; i < 9; i++) P.conifer(buf, { x: 6 + i * 19 + (P.hash(i, 1, 2) - 0.5) * 8, base: HZ + 12 + (i % 3) * 3, h: 30 + P.hash(i, 2, 2) * 20, rx: 9 + P.hash(i, 3, 2) * 4, cols: mata, bark: casca, seed: i + 1, haze: 0.25, hazeCol: [14, 18, 40] });
      const terra = P.hueRamp(6, { hue: 30, shift: 50, sat: 0.3, light: [0.03, 0.34] });
      P.surface(buf, { height: (x, y) => P.fbm(x * 0.06, y * 0.14, 3, 22) * 1.2, cols: terra, y0: HZ + 10, y1: H, relief: 3, dither: 0.25, shade: (x, y) => 0.2 + 1.1 * brilho(80, CHAO, 58, 22)(x, y) });
      buf.line(71, CHAO + 1, 89, CHAO - 2, [70, 44, 28], 2);                         // lenha
      buf.line(72, CHAO - 2, 88, CHAO + 1, [92, 60, 36], 2);
      if (!this.fogo) this.fogo = new P.Flame({ height: 26, width: 8, bits: 0.4, seed: 5 });
      this.fogo.draw(buf, 80, CHAO, f);
    },
  },
  {
    nota: 'O porto: o herói e os amigos no cais, diante do navio fantasma atracado.',
    atores: [{ quem: 'amigo1', x: 20, y: 50, s: 2, luz: () => 0.75 }, { quem: 'amigo2', x: 40, y: 50, s: 2, luz: () => 0.75 }, { quem: 'heroi', x: 0, y: 50, s: 2, luz: () => 0.85 }],
    desenha(buf, f) {
      const HZ = 58, CAIS = 82, WL = 74, sobe = Math.round(Math.sin((f / LOOP) * TAU));
      ceuDaNoite(buf, f, HZ, [22, 16, 6], 15);
      P.reflect(buf, { y0: HZ, y1: H, t: f, T: LOOP, cols: MAR, keep: 0.5, falloff: 0.014, squash: 1.1, sp: -0.2 });
      // o navio atracado na ponta do cais: o mesmo da visão, agora de perto, com a sombra dele na água
      for (let y = WL; y < WL + 9; y++) for (let x = 72; x < W; x++) P.blend(buf, x, y, [4, 5, 12], 0.7 * (1 - (y - WL) / 9));
      navio(buf, 116, WL + sobe, { s: 1.3, vela: [34, 52, 66] });
      buf.line(80, CAIS, 92, WL - 9 + sobe, [70, 52, 36], 2);                                   // a prancha para subir a bordo
      // o cais: tábuas, estacas e a névoa na água
      P.surface(buf, { height: (x, y) => 0.5 - (x % 10 === 0 ? 0.7 : 0) + (P.fbm(x * 0.5, y * 0.06, 2, 8) - 0.5) * 0.3, cols: madeira, x0: 0, x1: 86, y0: CAIS, y1: CAIS + 8, relief: 3, dither: 0.2, shade: () => 0.85 });
      for (const x of [8, 40, 72]) buf.rect(x, CAIS + 8, x + 4, H, P.unpack(madeira[1]));
      P.mist(buf, { x: 118, y: WL + 6, w: 60, h: 10, below: 12, t: f, T: LOOP, col: [120, 140, 176], strength: 0.6, rise: 0.04 });
    },
  },
];
const abertura = (i) => ({ id: `abertura-${i + 1}`, nome: `Abertura do História, quadro ${i + 1}`, quadros: LOOP, voltaEm: 0, fala: true, atores: [], ...ABERTURA[i] });

const CENAS = [entradaMini('midna'), entradaMini('nayru'), entradaMini('luna'), vesbend(1), vesbend(2), ...ABERTURA.map((_, i) => abertura(i))];

// ---- Geração ----
const args = process.argv.slice(2), paraJogo = args.includes('--jogo'), so = args.find((a) => !a.startsWith('--'));
const previa = join(raiz, 'tools/cenas/previa'), jogo = join(raiz, 'public/cenas'), COLS = 6;
mkdirSync(previa, { recursive: true });
if (paraJogo) mkdirSync(jogo, { recursive: true });
const changed = (a, b, y0, y1) => { let n = 0; for (let i = y0 * W; i < y1 * W; i++) if (a.px[i] !== b.px[i]) n++; return n / ((y1 - y0) * W); };
const lista = [], resumo = [];

for (const c of CENAS) {
  const base = Array.from({ length: c.quadros }, (_, f) => { const b = new P.Buf(W, H); c.desenha(b, f); return b; });
  const luz = c.atores.map((a) => base.map((_, f) => Math.round(a.luz(f) * 100) / 100));
  lista.push({ id: c.id, n: c.quadros, cols: COLS, loop: c.voltaEm, atores: c.atores.map((a, i) => ({ quem: a.quem, x: a.x, y: a.y, s: a.s, luz: luz[i] })),
    titulo: c.titulo ? { nome: c.titulo.nome, sub: c.titulo.sub, cor: '#' + c.titulo.cor.map((v) => v.toString(16).padStart(2, '0')).join(''), de: c.titulo.aPartirDe } : null });
  if (so && so !== c.id) continue;
  // prévia: os quadros com os atores de exemplo por cima, como o jogo vai desenhar
  const comAtores = base.map((b, f) => { const o = new P.Buf(W, H); o.px.set(b.px); c.atores.forEach((a, i) => ator(o, ATORES_PREVIA[a.quem], a, luz[i][f])); if (c.fala) o.rect(0, TEXTO, W, TEXTO + 1, [240, 240, 240]); return o; });
  resumo.push({ buf: comAtores[c.quadros - 1], label: c.id.toUpperCase(), scale: 2 });
  // conferência em números: quanto muda de um quadro para o outro no trecho que se repete, e na emenda do ciclo
  const ini = c.voltaEm, fim = c.quadros - 1, medias = [];
  for (let f = ini + 1; f <= fim; f++) medias.push(changed(base[f - 1], base[f], 0, H));
  const emenda = changed(base[fim], base[ini], 0, H), media = medias.reduce((a, v) => a + v, 0) / Math.max(1, medias.length);
  console.log(`${c.id.padEnd(15)} ${String(c.quadros).padStart(2)} quadros · muda por quadro no ciclo: média ${(media * 100).toFixed(1)}%, máximo ${(Math.max(0, ...medias) * 100).toFixed(1)}% · na emenda: ${(emenda * 100).toFixed(1)}%`);
  const passo = Math.max(1, Math.round(c.quadros / 7)), pick = [...new Set([...Array.from({ length: c.quadros }, (_, f) => f).filter((f) => f % passo === 0), fim])];
  const sheet = P.sheet([
    ...pick.map((f) => ({ buf: comAtores[f], label: 'Q' + f, scale: 1 })),
    ...[0, 1, 2, 3].map((k) => ({ buf: comAtores[Math.min(fim, ini + k)], label: 'SEGUIDOS ' + Math.min(fim, ini + k), scale: 2 })),
    { buf: comAtores[fim], label: 'ULTIMO 3X', scale: 3 },
    { buf: comAtores[ini], label: 'VOLTA DO CICLO 3X', scale: 3 },
  ], { cols: 4, gap: 8 });
  P.save(sheet, join(previa, `${c.id}.png`));
  const tempos = Array(c.quadros).fill(DELAY);
  writeFileSync(join(previa, `${c.id}.gif`), P.gif([...comAtores, ...comAtores.slice(c.voltaEm), ...comAtores.slice(c.voltaEm)], { delay: [...tempos, ...tempos.slice(c.voltaEm), ...tempos.slice(c.voltaEm)], scale: 3 }));
  if (paraJogo) P.save(P.pack(base, { cols: COLS }), join(jogo, `${c.id}.png`));
}

if (!so) P.save(P.sheet(resumo, { cols: 3, gap: 8 }), join(previa, 'todas.png')); // o último quadro de cada cena, lado a lado
// lista do ateliê (seção "Cenas")
writeFileSync(join(raiz, 'tools/cenas/cenas.json'), JSON.stringify(CENAS.map((c) => ({ id: c.id, nome: c.nome, nota: c.nota,
  quadros: `${c.quadros} quadros de ${W}×${H}, ${DELAY} ms cada${c.voltaEm ? `; depois repete a partir do quadro ${c.voltaEm}` : '; repete enquanto o texto está na tela'}.${c.fala ? ' A linha branca marca onde começa a caixa de texto.' : ''}` })), null, 2) + '\n');
if (paraJogo && !so) {
  const js = `// GERADO por tools/cenas/cenas.mjs (npm run cenas:jogo). Não edite à mão: mude o roteiro e gere de novo.
// Cada cena é uma folha de quadros em /cenas/<id>.png, com \`cols\` quadros por linha. \`n\` = total de quadros;
// \`loop\` = quadro para onde a animação volta depois do último; \`atores\` = quem o jogo desenha por cima
// (posição e escala em pixels da cena, e a luz de cada quadro: 1 = cor cheia); \`titulo\` = nome que entra a partir do quadro \`de\`.
export const SCENE_W=${W};
export const SCENE_H=${H};
export const SCENE_DELAY=${DELAY};
export const SCENES={
${lista.map((c) => ` ${JSON.stringify(c.id)}:${JSON.stringify({ n: c.n, cols: c.cols, loop: c.loop, atores: c.atores, titulo: c.titulo })}`).join(',\n')}
};
`;
  writeFileSync(join(raiz, 'public/js/data/scene-list.js'), js);
  console.log(`arquivos do jogo: ${lista.length} folhas em public/cenas/ e a lista em public/js/data/scene-list.js`);
}
console.log(`prévias em ${previa}`);
