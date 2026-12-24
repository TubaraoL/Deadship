// Cenas de introdução e de transição do jogo, feitas com a biblioteca da skill codixel
// (https://github.com/mankidev/codixel, instalada em ~/.claude/skills/codixel).
//
//   node tools/cenas/cenas.mjs            gera as PRÉVIAS (GIF e folha de quadros) em tools/cenas/previa/, que não vai para o git
//   node tools/cenas/cenas.mjs --jogo     gera também os arquivos do jogo: as folhas de quadros em public/cenas/
//                                         e a lista em public/js/data/scene-list.js
//   node tools/cenas/cenas.mjs entrada-midna   só uma cena, ou todas as que começam com o texto, como "ilha" (vale com ou sem --jogo)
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
function cabine(buf, quadro, G, CHAO, BX, BY, tons, noLugarDoChefe) {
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
  if (noLugarDoChefe) noLugarDoChefe();
  else ampliado(buf, boss, BX, BY, 4, (c, x, y) => (SP.capitao[y][x] === 'c' && y === 7 ? c : P.mix(sombra, c, tons)));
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

// ---- Transição do Arco 1 para o Arco 2: o Vesbend some no portal, o navio atraca, o herói desembarca e o fogo aparece na mata ----
// Portal no chão, com as cores do portal dos minibosses no jogo (render.js). `a` = quanto está aberto, de 0 a 1.
function portal(buf, cx, cy, a, f) {
  if (a <= 0) return;
  const rx = 38 * a, ry = 8 * a;
  for (let y = 20; y < H; y++) for (let x = Math.floor(cx - 60); x < W; x++) P.blend(buf, x, y, [120, 72, 210], Math.round(5 * 0.6 * a * brilho(cx, cy - 4, 34, 24)(x, y)) / 5);   // clarão em faixas, junto do chão
  for (let y = Math.floor(cy - ry - 2); y <= cy + ry + 2; y++) for (let x = Math.floor(cx - rx - 2); x <= cx + rx + 2; x++) {
    const d = Math.hypot((x - cx) / rx, (y - cy) / ry), giro = Math.atan2((y - cy) / ry, (x - cx) / rx) + (f / LOOP) * TAU;
    if (d < 0.86) buf.pset(x, y, Math.sin(giro * 2 + d * 9) > 0.55 ? [70, 40, 130] : [18, 6, 31]);
    else if (d < 1.06) buf.pset(x, y, Math.sin(giro * 3) > 0.3 ? [90, 210, 234] : [178, 122, 255]);
  }
}
// Sprite encolhido para `w` pixels de largura, com os pés em `base` (o que é puxado pelo portal).
function encolhido(buf, spr, cx, base, w, h, tom) {
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const c = spr.px[Math.floor((y / h) * spr.h) * spr.w + Math.floor((x / w) * spr.w)];
    if (c >>> 24) buf.pset(Math.round(cx - w / 2) + x, Math.round(base - h) + y, tom(P.unpack(c)));
  }
}
const FOGO = [[60, 14, 8], [132, 34, 14], [214, 84, 22], [242, 150, 40], [252, 214, 96], [255, 246, 206]];
const folhaVerde = P.hueRamp(6, { hue: 108, shift: 50, sat: 0.38, light: [0.07, 0.42] }).map(P.unpack);
const cascaArvore = [[36, 26, 22], [74, 52, 38], [116, 84, 58]];
const areia = P.hueRamp(6, { hue: 40, shift: 30, sat: 0.34, light: [0.24, 0.74] });
const AMANHECER = [[250, 214, 150], [232, 168, 126], [150, 128, 150], [84, 100, 148], [52, 66, 116]];
const MAR_CLARO = [[96, 128, 146], [52, 88, 118], [24, 50, 82]];
const ceuDaManha = (buf, f, HZ, seed) => {
  P.sky(buf, { cols: AMANHECER, y0: 0, y1: HZ });
  P.clouds(buf, { base: 30, h: 15, cols: [[120, 96, 124], [186, 132, 132], [238, 184, 146], [255, 228, 184]], t: f, T: LOOP, amount: 0.75, seed, sun: [-0.3, 0.9] });
};
const marAberto = (buf, y0, y1) => P.sky(buf, { cols: [MAR_CLARO[1], MAR_CLARO[0], [176, 158, 146]], y0, y1 });   // do horizonte até onde o reflexo começa
const umaVez = (o, nome, faz) => (o[nome] ??= (() => { const b = new P.Buf(W, H); faz(b); return b; })());   // camada parada, desenhada só no primeiro quadro
const TRANSICAO = [
  {
    nome: 'o portal', quadros: 36, voltaEm: 24, nota: 'O Vesbend, derrotado, é puxado para dentro de um portal, e a cabine fica vazia.',
    atores: [{ quem: 'heroi', x: 4, y: 28, s: 4, luz: (f) => 0.62 + 0.2 * Math.sin(Math.PI * P.clamp(f / 23)) }],
    desenha(buf, f) {
      const CHAO = 88, BX = 80, BY = CHAO - 62, cx = BX + 32, abre = P.ease.sine(P.clamp((f - 2) / 5)) * (1 - P.ease.sine(P.clamp((f - 18) / 4)));
      const puxa = P.clamp((f - 7) / 11) ** 2, boss = sprite('capitao'), treme = f < 8 ? (f % 2 ? 1 : -1) : 0;
      cabine(buf, f, 0.35 + 0.4 * abre, CHAO, BX, BY, 1, () => {
        portal(buf, cx, CHAO, abre, f);
        const w = Math.round(64 * (1 - puxa));
        if (w > 3) encolhido(buf, boss, cx + treme + Math.sin(f * 1.3) * 5 * puxa, CHAO + 2, w, Math.round(64 * (1 - puxa) ** 0.7), (c) => P.mix(c, [150, 96, 230], 0.55 * puxa));
        for (let i = 0; i < 22 && abre > 0; i++) {                                                  // faíscas que giram para dentro
          const k = (f / LOOP + P.hash(i, 1, 9)) % 1, g = P.hash(i, 2, 9) * TAU + k * 5, r = (1 - k) * 46 * abre;
          buf.pset(Math.round(cx + Math.cos(g) * r), Math.round(CHAO - 4 - (1 - k) * 34 * P.hash(i, 3, 9) + Math.sin(g) * r * 0.2), i % 3 ? [200, 160, 255] : [150, 236, 246]);
        }
      });
    },
  },
  {
    nome: 'a ilha', quadros: 36, voltaEm: 24, nota: 'O navio, sem capitão, encalha na praia de uma ilha coberta de mata, ao amanhecer.',
    desenha(buf, f) {
      const HZ = 62, chega = P.ease.sine(P.clamp(f / 23) * 0.5 + 0.5) * 2 - 1, sobe = Math.round(Math.sin((f / LOOP) * TAU));
      ceuDaManha(buf, f, HZ, 21);
      buf.blob(26, HZ - 5, 7, [255, 244, 206], 1);
      marAberto(buf, HZ, HZ + 14);
      buf.sprite(umaVez(this, 'ilha', (b) => {
        b.poly([[74, HZ + 8], [86, 46], [104, 32], [124, 24], [146, 28], [160, 22], [160, HZ + 8]], [44, 74, 66]);                        // morro ao fundo
        for (let i = 0; i < 26; i++) P.branchTree(b, { x: 88 + (i * 37) % 76, base: 46 + Math.floor(i / 5) * 5, trunk: 7, width: 1.4, depth: 3, spread: 0.6, up: 0.2, clumpR: [3, 5], cols: folhaVerde, bark: cascaArvore, seed: i + 2, haze: 0.42 - Math.floor(i / 5) * 0.08, hazeCol: [120, 124, 140], light: [-0.55, -0.65, 0.52] });
        P.surface(b, { height: (x, y) => P.fbm(x * 0.05, y * 0.2, 2, 4), cols: areia, x0: 66, x1: W, y0: HZ + 6, y1: HZ + 16, relief: 2, dither: 0.2, shade: () => 0.95 });
        for (let y = HZ + 6; y < HZ + 16; y++) for (let x = 60; x < 96; x++) if (x < 96 - (y - HZ - 6) * 2.2 - P.fbm(x * 0.1, y, 2, 3) * 8) b.px[y * W + x] = 0;   // ponta da praia
      }), 0, 0);
      navio(buf, -30 + 82 * chega, HZ + 10 + sobe, { s: 0.95, vela: [58, 76, 88], borda: [92, 74, 130] });
      P.reflect(buf, { y0: HZ + 14, y1: H, t: f % LOOP, T: LOOP, cols: MAR_CLARO, keep: 0.5, falloff: 0.014, squash: 1.1, sp: -0.2 });
    },
  },
  {
    nome: 'o desembarque', quadros: LOOP, voltaEm: 0, nota: 'O herói na areia, com o navio encalhado atrás e a mata verde à frente.',
    atores: [{ quem: 'heroi', x: 52, y: 27, s: 4, luz: () => 0.95 }],
    desenha(buf, f) {
      const HZ = 54;
      ceuDaManha(buf, f, HZ, 33);
      marAberto(buf, HZ, HZ + 12);
      navio(buf, 26, HZ + 12, { s: 1.05, vela: [58, 76, 88], borda: [92, 74, 130] });
      P.reflect(buf, { y0: HZ + 12, y1: 82, t: f, T: LOOP, cols: MAR_CLARO, keep: 0.5, falloff: 0.014, squash: 1.1, sp: -0.2 });
      const margem = (x) => 72 + (x < 70 ? (70 - x) * 0.13 : (70 - x) * 0.16), onda = 1.6 * Math.sin((f / LOOP) * TAU);
      buf.sprite(umaVez(this, 'praia', (b) => {
        P.surface(b, { height: (x, y) => P.fbm(x * 0.045, y * 0.1, 2, 12), cols: areia, y0: 50, y1: H, relief: 1.6, dither: 0.2, light: [-0.4, -0.7, 0.5], shade: (x, y) => 1.02 + 0.16 * ((y - 60) / 50) });
        for (let y = 50; y < H; y++) for (let x = 0; x < W; x++) if (y < margem(x)) b.px[y * W + x] = 0;
        for (let i = 0; i < 9; i++) P.branchTree(b, { x: 116 + (i * 23) % 52, base: 60 + i * 2.4, trunk: 20 + (i % 3) * 5, width: 2.4, depth: 4, spread: 0.55, up: 0.2, clumpR: [5, 7], cols: folhaVerde, bark: cascaArvore, seed: i + 11, haze: 0.28 - i * 0.035, hazeCol: [120, 124, 140], light: [-0.55, -0.65, 0.52] });
      }), 0, 0);
      for (let x = 0; x < 112; x++) { const y = Math.round(margem(x) + onda + Math.sin(x * 0.21) * 1.1); if (y > 50) { P.blend(buf, x, y, [250, 250, 244], 0.9); P.blend(buf, x, y - 1, [230, 240, 240], 0.55); P.blend(buf, x, y + 1, [150, 140, 116], 0.4); } }   // espuma
      P.grass(buf, { x0: 104, x1: W, count: 60, ground: (x) => 78 + ((x * 13) % 34), hmin: 3, hmax: 7, cols: folhaVerde, t: f, T: LOOP, sway: 1, seed: 8 });
      for (let y = 88; y < 93; y++) for (let x = 60; x < 110; x++) if (((x - 85) / 25) ** 2 + ((y - 90) / 2.6) ** 2 < 1) P.blend(buf, x, y, [70, 54, 50], 0.45);   // sombra do herói
    },
  },
  {
    nome: 'o fogo na mata', quadros: 40, voltaEm: 28, nota: 'A mata escura. Um clarão acende ao fundo, cresce e se abre como duas asas de fogo atrás das árvores.',
    atores: [{ quem: 'heroi', x: 4, y: 27, s: 4, luz: (f) => 0.3 + 0.5 * P.ease.sine(P.clamp((f - 5) / 20)) }],
    desenha(buf, f) {
      const cx = 106, cy = 54, t = f % LOOP, a = P.ease.sine(P.clamp((f - 4) / 12)), asa = P.ease.sine(P.clamp((f - 13) / 12)), pulso = 1 + 0.07 * Math.sin((f / LOOP) * TAU);
      const fundo = P.palette([[5, 10, 16], [30, 16, 18], [92, 34, 18], [190, 82, 26], [246, 170, 70]], 8);
      buf.field((x, y) => 0.04 + a * pulso * (0.5 * brilho(cx, cy, 30 + 34 * asa, 30 + 10 * asa)(x, y) + 0.3 * brilho(cx, cy + 10, 80, 50)(x, y)), fundo);
      // o fogo: um corpo no meio e duas asas que se abrem para os lados
      for (let y = 4; y < 92; y++) for (let x = 20; x < W; x++) {
        const dx = Math.abs(x - cx), k = dx / (8 + 36 * asa), corpo = 1 - Math.hypot(dx / 9, (y - cy - 4) / 24);
        const eixo = cy + 6 - 34 * Math.sin(Math.min(1, k) * 1.9), grossura = (13 * (1 - k) + 3) * asa, pena = y > eixo ? 1.9 - 0.5 * Math.sin(dx * 0.7) : 0.7;
        const asas = k < 1 && asa > 0.05 ? 1 - Math.abs(y - eixo) / (grossura * pena) : -1;
        const v = Math.max(corpo * a, asas * 0.95) * 0.95 + (P.loopNoise(x * 0.13, y * 0.1, t, LOOP, 0.3, 3, 7) - 0.5) * 0.75;
        if (v > 0.12 && a > 0.05) buf.pset(x, y, FOGO[P.band(P.clamp(v * 1.15 * pulso), FOGO.length, x, y, 0.2)]);
      }
      const arvores = (b, n, seed, h, w, base, cor) => { for (let i = 0; i < n; i++) if (Math.abs(6 + (i * 160) / n + P.hash(i, 1, seed) * 12 - cx) > 12) P.branchTree(b, { x: 6 + (i * 160) / n + P.hash(i, 1, seed) * 12, base: base + P.hash(i, 2, seed) * 5, trunk: h, width: w, depth: 4, spread: 0.5, up: 0.25, clumpR: [4, 7], cols: cor, bark: cor, seed: seed + i, light: [0, -0.5, 0.6] }); };
      buf.sprite(umaVez(this, 'longe', (b) => arvores(b, 7, 40, 34, 2.4, 84, [[14, 12, 14], [22, 18, 18], [34, 24, 20]])), 0, 0);
      buf.sprite(umaVez(this, 'chao', (b) => P.surface(b, { height: (x, y) => P.fbm(x * 0.06, y * 0.14, 3, 22) * 1.2, cols: P.hueRamp(6, { hue: 60, shift: 60, sat: 0.24, light: [0.03, 0.2] }), y0: 82, y1: H, relief: 3, dither: 0.2, shade: () => 0.6 })), 0, 0);
      for (let y = 82; y < H; y++) for (let x = 0; x < W; x++) P.blend(buf, x, y, [226, 100, 30], Math.round(4 * 0.42 * a * brilho(cx, 82, 54, 14)(x, y) * pulso) / 4);
      buf.sprite(umaVez(this, 'perto', (b) => { for (const [x, s] of [[70, 3], [152, 8]]) P.branchTree(b, { x, base: 94, trunk: 50, width: 4.5, depth: 4, spread: 0.6, up: 0.2, clumpR: [6, 9], cols: [[6, 8, 10], [10, 13, 14], [16, 18, 16]], bark: [[6, 6, 8], [10, 10, 12], [18, 14, 14]], seed: s, light: [0, -0.5, 0.6] }); }), 0, 0);
      for (let i = 0; i < 26; i++) {                                                                // brasas levadas pelo ar quente
        const k = (f / LOOP + P.hash(i, 4, 3)) % 1, x = cx + (P.hash(i, 5, 3) - 0.5) * 120 + Math.sin(k * TAU + i) * 3, y = 88 - k * 60 - P.hash(i, 6, 3) * 20;
        P.blend(buf, Math.round(x), Math.round(y), k < 0.5 ? FOGO[4] : FOGO[2], 0.95 * a * (1 - k));
      }
    },
  },
];
const transicao = (i) => ({ fala: true, atores: [], ...TRANSICAO[i], id: `ilha-${i + 1}`, nome: `Transição para a ilha, quadro ${i + 1}: ${TRANSICAO[i].nome}` });

// ---- Entrada na sala de uma miniboss XABLAU!! (Arco 2): uma clareira da mata, de noite. Os olhos em brasa acendem no escuro,
// o fogo sobe dos dois lados e ela aparece. Mesma estrutura das entradas do navio; muda o elemento de cada uma.
const XABLAUS = {
  midnaX: { nome: 'Midna XABLAU!!', titulo: 'Guardiã da água em chamas', olhos: ['ry', 4, 5], nota: 'A clareira alagada: os olhos em brasa acendem e a Midna aparece entre o vapor da água que ferve.' },
  nayruX: { nome: 'Nayru XABLAU!!', titulo: 'Guardiã do ar em chamas', olhos: ['r', 3, 3], nota: 'A clareira varrida pelo vento quente: os olhos acendem e a Nayru aparece entre rajadas de fagulhas.' },
  lunaX: { nome: 'Luna XABLAU!!', titulo: 'Guardiã da terra em chamas', olhos: ['ry', 4, 5], nota: 'A clareira de pedra rachada: os olhos acendem e a lava sobe pelas frestas em volta da Luna.' },
};
const terraQueimada = P.hueRamp(6, { hue: 22, shift: 50, sat: 0.3, light: [0.03, 0.26] });
const BRASA = [226, 100, 30];
function entradaXablau(id) {
  const M = XABLAUS[id], boss = sprite(id), CHAO = 86, S = 4, BX = 80, BY = CHAO + 2 - 16 * S, cx = BX + 8 * S, cy = BY + 7 * S;
  const olhosAcesos = (f) => f >= 4, revela = (f) => P.clamp((f - 7) / 6), g = (f) => (olhosAcesos(f) ? 0.14 : 0) + 0.86 * P.ease.sine(revela(f));
  const chamas = [new P.Flame({ height: 30, width: 7, cols: FOGO, bits: 0.3, seed: 3 }), new P.Flame({ height: 30, width: 7, cols: FOGO, bits: 0.3, seed: 8 })];
  const camadas = {};
  const mata = (b, lista, cor) => { for (const [x, base, h, w, seed] of lista) P.branchTree(b, { x, base, trunk: h, width: w, depth: 4, spread: 0.55, up: 0.22, clumpR: [5, 8], cols: cor, bark: cor, seed, light: [0, -0.5, 0.6] }); };
  return {
    id: `entrada-${id.replace('X', '-xablau')}`, nome: `Entrada na sala da ${M.nome}`, quadros: 26, voltaEm: 14, nota: M.nota,
    atores: [{ quem: 'heroi', x: 4, y: 56, s: S, luz: (f) => 0.14 + 0.5 * g(f) }],
    titulo: { nome: M.nome.toUpperCase(), sub: M.titulo, cor: [255, 150, 60], aPartirDe: 15 },
    desenha(buf, f) {
      const G = g(f), r = revela(f), t = f % LOOP, pulso = 1 + 0.06 * Math.sin((f / LOOP) * TAU);
      const fundo = P.palette([[5, 9, 14], [26, 14, 16], [84, 32, 18], [170, 72, 26]], 7);
      buf.field((x, y) => 0.04 + 0.62 * G * pulso * brilho(cx, cy + 6, 74, 48)(x, y), fundo);
      buf.sprite(umaVez(camadas, 'longe', (b) => mata(b, [[18, 84, 34, 2.4, 41], [44, 82, 30, 2.2, 42], [128, 82, 32, 2.2, 44], [152, 84, 36, 2.6, 45]], [[12, 11, 13], [20, 16, 16], [30, 22, 18]])), 0, 0);
      if (id === 'lunaX') {
        buf.sprite(umaVez(camadas, 'chao', (b) => P.surface(b, { height: rocha, cols: pedra, y0: CHAO, y1: H, relief: 5, dither: 0.2, shade: () => 0.5 })), 0, 0);
        for (let y = CHAO + 1; y < H; y++) for (let x = 0; x < W; x++) {                               // lava nas frestas, a partir dos pés dela
          const fundura = (rocha(x - 2, y) + rocha(x + 2, y) + rocha(x, y - 2) + rocha(x, y + 2)) / 4 - rocha(x, y);
          const v = P.clamp(fundura * 2.2) * brilho(cx, CHAO + 4, 70, 32)(x, y) * r * (0.75 + 0.25 * Math.sin((f / LOOP) * TAU + x * 0.2));
          if (fundura > 0.1 && v > 0.08) buf.pset(x, y, P.ramp(LAVA, v));
        }
      } else buf.sprite(umaVez(camadas, 'chao', (b) => P.surface(b, { height: (x, y) => P.fbm(x * 0.06, y * 0.14, 3, 22) * 1.2, cols: terraQueimada, y0: CHAO, y1: H, relief: 3, dither: 0.2, shade: () => 0.6 })), 0, 0);
      for (let y = CHAO; y < H; y++) for (let x = 0; x < W; x++) P.blend(buf, x, y, BRASA, Math.round(4 * 0.4 * G * brilho(cx, CHAO + 4, 66, 20)(x, y) * pulso) / 4);   // clarão do fogo no chão
      if (r > 0) for (const [i, x] of [[0, cx - 35], [1, cx + 36]]) { chamas[i].o.height = 6 + 24 * P.ease.quad(r); chamas[i].draw(buf, x, CHAO + 3, t); }
      const u = Math.round(r * 4) / 4, sombra = [7, 8, 12], [letras, l0, l1] = M.olhos;
      ampliado(buf, boss, BX, BY, S, (c, x, y) => (letras.includes(SP[id][y][x]) && y >= l0 && y <= l1 ? (olhosAcesos(f) ? c : sombra) : P.mix(sombra, c, u)));
      if (id === 'midnaX') {
        P.reflect(buf, { y0: CHAO, y1: H, t, T: LOOP, cols: [[70, 40, 34], [34, 22, 28], [12, 10, 16]], keep: 0.5, falloff: 0.012, squash: 1.2, sp: -0.22 });
        if (G > 0.14) P.mist(buf, { x: cx, y: CHAO + 2, w: 54, h: 36, below: 12, t, T: LOOP, col: [232, 226, 220], strength: 0.9 * P.ease.sine(r), rise: 0.09 });   // vapor
      }
      if (id === 'nayruX' && r > 0) for (let i = 0; i < 10; i++) {                                   // rajadas de fagulhas, da direita para a esquerda
        const y = 12 + Math.floor(P.hash(i, 7, 5) * 96), len = 16 + Math.floor(P.hash(i, 8, 5) * 22), x0 = 216 - ((f * 18 + Math.floor(P.hash(i, 9, 5) * 216)) % 216) - 28;
        for (let k = 0; k < len; k++) P.blend(buf, x0 + k, y + Math.round(Math.sin((x0 + k) * 0.05 + i) * 1.5), k < 3 ? FOGO[5] : i % 2 ? FOGO[3] : FOGO[4], 0.6 * r * (1 - k / len));
      }
      buf.sprite(umaVez(camadas, 'perto', (b) => mata(b, [[66, 96, 54, 4.5, 3], [158, 96, 52, 4.5, 8]], [[6, 7, 9], [9, 11, 12], [14, 15, 14]])), 0, 0);
      for (let i = 0; i < 18 && r > 0; i++) {                                                         // brasas subindo
        const k = (f / LOOP + P.hash(i, 4, 3)) % 1, x = cx + (P.hash(i, 5, 3) - 0.5) * 110 + Math.sin(k * TAU + i) * 3, y = CHAO + 6 - k * 62 - P.hash(i, 6, 3) * 14;
        P.blend(buf, Math.round(x), Math.round(y), k < 0.5 ? FOGO[4] : FOGO[2], 0.95 * r * (1 - k));
      }
    },
  };
}

// ---- A chefe da ilha (Fase 5B): o santuário em chamas. Quatro cenas: a Feiticeira Minsay, a transformação em Fênix,
// o selo rompido (a pena cai perto do herói) e o selo que resiste (a pena queima antes de tocar o chão).
const fenixSpr = sprite('fenix'), minsaySpr = sprite('minsay'), penaSpr = sprite('pena');
const BRANCO = [255, 246, 206];
function arvoresEscuras(b, lista, cor) { for (const [x, base, h, w, seed] of lista) P.branchTree(b, { x, base, trunk: h, width: w, depth: 4, spread: 0.55, up: 0.22, clumpR: [5, 8], cols: cor, bark: cor, seed, light: [0, -0.5, 0.6] }); }
// Fundo comum: o clarão do fogo no céu, a mata queimada ao longe, duas colunas de pedra e o chão rachado com lava. G = força da luz (0 a 1).
function santuario(buf, f, G, cam, cx = 96) {
  const CHAO = 88, pulso = 1 + 0.06 * Math.sin((f / LOOP) * TAU);
  buf.field((x, y) => 0.07 + 0.62 * G * pulso * brilho(cx, 48, 86, 54)(x, y), P.palette([[8, 6, 10], [40, 14, 12], [110, 36, 16], [200, 84, 26]], 7));
  buf.sprite(umaVez(cam, 'longe', (b) => {
    arvoresEscuras(b, [[20, 84, 30, 2.2, 61], [58, 82, 26, 2, 62], [120, 82, 28, 2, 64], [146, 84, 32, 2.4, 65]], [[12, 10, 12], [20, 15, 15], [30, 20, 17]]);
    for (const x of [6, 146]) { b.rect(x, 30, x + 9, CHAO, [34, 30, 34]); b.rect(x, 30, x + 2, CHAO, [58, 50, 52]); b.rect(x - 2, 26, x + 11, 31, [46, 40, 44]); b.rect(x - 2, 26, x + 11, 27, [74, 64, 64]); }   // colunas do santuário
  }), 0, 0);
  buf.sprite(umaVez(cam, 'chao', (b) => P.surface(b, { height: rocha, cols: pedra, y0: CHAO, y1: H, relief: 5, dither: 0.2, shade: () => 0.5 })), 0, 0);
  for (let y = CHAO + 1; y < H; y++) for (let x = 0; x < W; x++) {
    const fundura = (rocha(x - 2, y) + rocha(x + 2, y) + rocha(x, y - 2) + rocha(x, y + 2)) / 4 - rocha(x, y);
    const v = P.clamp(fundura * 2.2) * brilho(cx, CHAO + 4, 80, 34)(x, y) * G * (0.75 + 0.25 * Math.sin((f / LOOP) * TAU + x * 0.2));
    if (fundura > 0.1 && v > 0.08) buf.pset(x, y, P.ramp(LAVA, v));
  }
  for (let y = CHAO - 6; y < CHAO + 8; y++) for (let x = 0; x < W; x++) P.blend(buf, x, y, BRASA, Math.round(4 * 0.3 * G * brilho(cx, CHAO, 70, 9)(x, y) * pulso) / 4);
}
function brasas(buf, f, cx, forca, n = 20, seed = 3) {
  for (let i = 0; i < n; i++) { const k = (f / LOOP + P.hash(i, 4, seed)) % 1, x = cx + (P.hash(i, 5, seed) - 0.5) * 130 + Math.sin(k * TAU + i) * 3, y = 92 - k * 70 - P.hash(i, 6, seed) * 16;
    P.blend(buf, Math.round(x), Math.round(y), k < 0.5 ? FOGO[4] : FOGO[2], 0.95 * forca * (1 - k)); }
}
// Anel do selo em volta da Fênix: dois aros dourados e doze marcas que giram. `a` = quanto dele existe (0 a 1).
function anelDoSelo(buf, cx, cy, R, f, a, cor = [242, 210, 48]) {
  if (a <= 0) return;
  buf.ring(cx, cy, R, 2, cor, a, 0.3); buf.ring(cx, cy, R - 6, 1, cor, 0.8 * a, 0.3);
  for (let i = 0; i < 12; i++) { const g = (f / LOOP) * TAU / 3 + i * TAU / 12, x = Math.round(cx + Math.cos(g) * (R - 3)), y = Math.round(cy + Math.sin(g) * (R - 3));
    if (P.hash(i, 1, 77) < a) buf.rect(x - 1, y - 1, x + (i % 3 ? 1 : 2), y + (i % 3 ? 1 : 2), [255, 240, 170]); }
}
const FENIX = [
  {
    nome: 'a Feiticeira', quadros: LOOP, voltaEm: 0, nota: 'O santuário em chamas. A Feiticeira Minsay espera entre as colunas, com o orbe de fogo nas mãos.',
    atores: [{ quem: 'heroi', x: 4, y: 28, s: 4, luz: () => 0.8 }],
    desenha(buf, f) {
      santuario(buf, f, 0.75, this.cam ??= {}, 112);
      for (const [i, x] of [[0, 78], [1, 148]]) (this.chamas ??= [new P.Flame({ height: 22, width: 6, cols: FOGO, bits: 0.3, seed: 3 }), new P.Flame({ height: 22, width: 6, cols: FOGO, bits: 0.3, seed: 8 })])[i].draw(buf, x, 90, f);
      ampliado(buf, minsaySpr, 80, 26, 4);
      buf.blob(112, 68, 9 + Math.sin((f / LOOP) * TAU) * 1.5, [255, 200, 90], 0.35, 0.8);   // o orbe pulsa
      brasas(buf, f, 112, 0.9);
    },
  },
  {
    nome: 'a transformação', quadros: 44, voltaEm: 32, nota: 'Uma coluna de fogo engole a Feiticeira, abre-se em asas e dela sai a Fênix.',
    desenha(buf, f) {
      const cx = 80, sobe = P.ease.sine(P.clamp(f / 9)), abre = P.ease.sine(P.clamp((f - 12) / 9)), some = P.ease.sine(P.clamp((f - 22) / 8)), t = f % LOOP;
      const fogo = sobe * (1 - some), revela = P.clamp((f - 20) / 10);
      santuario(buf, f, 0.55 + 0.45 * Math.max(fogo, revela), this.cam ??= {}, cx);
      if (f < 16) ampliado(buf, minsaySpr, cx - 32, 26, 4, (c) => P.mix(c, BRANCO, P.clamp((f - 4) / 8)));                 // a Feiticeira some na luz
      if (f >= 12) ampliado(buf, fenixSpr, cx - 48, -6 + Math.round(Math.sin((f / LOOP) * TAU) * 1.5), 3, (c) => P.mix(BRANCO, c, Math.round(revela * 4) / 4));
      if (fogo > 0.02) for (let y = 0; y < 92; y++) for (let x = 8; x < 152; x++) {                                          // a coluna de fogo, que se abre em asas
        const dx = Math.abs(x - cx), larg = 9 + 4 * sobe + 46 * abre * Math.max(0, 1 - Math.abs(y - 34) / 44), topo = 92 - 96 * sobe;
        const v = (1 - dx / larg) * (y > topo ? 1 : 0) * fogo + (P.loopNoise(x * 0.12, y * 0.1, t, LOOP, 0.35, 3, 9) - 0.5) * 0.7;
        if (v > 0.16) buf.pset(x, y, FOGO[P.band(P.clamp(v * 1.2), FOGO.length, x, y, 0.2)]);
      }
      if (f >= 20 && f < 24) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) P.blend(buf, x, y, BRANCO, 0.5 * (1 - (f - 20) / 4));   // clarão
      brasas(buf, f, cx, 0.4 + 0.6 * Math.max(fogo, revela), 26, 5);
    },
  },
  {
    nome: 'o selo rompido', quadros: 40, voltaEm: 28, nota: 'O anel do selo racha e se desfaz em faíscas. Uma pena se solta da Fênix e cai aos pés do herói.',
    atores: [{ quem: 'heroi', x: 4, y: 28, s: 4, luz: () => 0.85 }],
    desenha(buf, f) {
      const cx = 116, cy = 44, racha = P.clamp((f - 5) / 7), cai = P.ease.sine(P.clamp((f - 10) / 16));
      santuario(buf, f, 0.8, this.cam ??= {}, cx);
      anelDoSelo(buf, cx, cy, 40, f, 1 - racha);
      ampliado(buf, fenixSpr, cx - 32, cy - 34, 2);
      for (let i = 0; i < 26 && racha > 0 && f < 22; i++) { const g = P.hash(i, 1, 4) * TAU, r = 40 + (f - 5) * (1.5 + P.hash(i, 2, 4) * 3); P.blend(buf, Math.round(cx + Math.cos(g) * r), Math.round(cy + Math.sin(g) * r), [255, 240, 170], P.clamp(1.3 - (f - 5) / 14)); }
      if (f >= 10) {                                                                                                        // a pena: balança no ar e pousa
        const x = 96 - 26 * cai + Math.sin(cai * 9) * 6 * (1 - cai), y = 34 + 26 * cai;
        buf.blob(x + 16, y + 16, 15 + Math.sin((f / LOOP) * TAU) * 2, [255, 200, 90], 0.22 + 0.1 * cai, 0.9);
        ampliado(buf, penaSpr, Math.round(x), Math.round(y), 2);
      }
      brasas(buf, f, cx, 0.8);
    },
  },
  {
    nome: 'o selo resiste', quadros: 40, voltaEm: 28, nota: 'O anel do selo arde mais forte. Uma pena se solta da Fênix, pega fogo no ar e vira cinza antes de tocar o chão.',
    atores: [{ quem: 'heroi', x: 4, y: 28, s: 4, luz: () => 0.85 }],
    desenha(buf, f) {
      const cx = 116, cy = 44, cai = P.clamp((f - 6) / 18), queima = P.clamp((f - 12) / 10);
      santuario(buf, f, 0.8, this.cam ??= {}, cx);
      anelDoSelo(buf, cx, cy, 40, f, 1, P.mix([242, 210, 48], [255, 110, 40], 0.5 + 0.5 * Math.sin((f / LOOP) * TAU)));
      buf.ring(cx, cy, 43, 2, [255, 110, 40], 0.5, 0.6);
      ampliado(buf, fenixSpr, cx - 32, cy - 34, 2);
      if (f >= 6 && queima < 1) {                                                                                           // a pena cai e é comida pelo fogo, de baixo para cima
        const x = 96 - 18 * cai + Math.sin(cai * 9) * 6, y = 34 + 18 * cai;
        ampliado(buf, penaSpr, Math.round(x), Math.round(y), 2, (c, px, py) => (P.hash(px, py, 21) < queima * 1.15 ? null : P.mix(c, [40, 20, 16], queima * 0.6)));
        if (queima > 0) (this.fogo ??= new P.Flame({ height: 20, width: 7, cols: FOGO, bits: 0.5, seed: 6 })).draw(buf, Math.round(x) + 14, Math.round(y) + 30, f);
      }
      for (let i = 0; i < 16 && f >= 14; i++) { const k = P.clamp((f - 14 - P.hash(i, 1, 8) * 6) / 18), x = 84 + P.hash(i, 2, 8) * 30 + Math.sin(k * 5 + i) * 3, y = 60 + k * 30; if (k > 0 && k < 1) P.blend(buf, Math.round(x), Math.round(y), [150, 140, 136], 0.8 * (1 - k)); }   // cinzas
      brasas(buf, f, cx, 0.8);
    },
  },
];
const fenixCena = (i) => ({ fala: true, atores: [], ...FENIX[i], id: ['fenix-1', 'fenix-2', 'selo-rompido', 'selo-resiste'][i], nome: `Fênix: ${FENIX[i].nome}` });

const CENAS = [entradaMini('midna'), entradaMini('nayru'), entradaMini('luna'), vesbend(1), vesbend(2), ...ABERTURA.map((_, i) => abertura(i)), ...TRANSICAO.map((_, i) => transicao(i)), ...Object.keys(XABLAUS).map(entradaXablau), ...FENIX.map((_, i) => fenixCena(i))];

// Nas prévias, a caixa de texto do jogo é desenhada no lugar dela (ela cobre a cena de TEXTO para baixo), com riscos no lugar
// das letras: os textos de verdade ficam em public/js/data/cutscenes.js. Nas folhas do jogo ela não entra.
function caixaDeTexto(o) {
  const x0 = 3, y0 = TEXTO + 1, x1 = W - 3, y1 = H - 3;
  o.rect(x0 - 1, y0 - 1, x1 + 1, y1 + 1, [0, 0, 0]); o.rect(x0, y0, x1, y1, [244, 244, 244]); o.rect(x0 + 1, y0 + 1, x1 - 1, y1 - 1, [11, 18, 24]);
  for (const [y, w] of [[y0 + 7, 118], [y0 + 14, 84]]) for (let x = x0 + 6; x < x0 + 6 + w; x += 6) o.rect(x, y, x + 4, y + 2, [150, 160, 170]);
  o.rect(x1 - 8, y1 - 6, x1 - 5, y1 - 4, [242, 210, 48]);
}
// ---- Geração ----
const args = process.argv.slice(2), paraJogo = args.includes('--jogo'), so = args.find((a) => !a.startsWith('--'));
const previa = join(raiz, 'tools/cenas/previa'), jogo = join(raiz, 'public/cenas'), COLS = 6;
mkdirSync(previa, { recursive: true });
if (paraJogo) mkdirSync(jogo, { recursive: true });
const changed = (a, b, y0, y1) => { let n = 0; for (let i = y0 * W; i < y1 * W; i++) if (a.px[i] !== b.px[i]) n++; return n / ((y1 - y0) * W); };
const lista = [], resumo = [], sequencia = [], chefe = [];   // sequencia = a transição para a ilha inteira, num GIF só

for (const c of CENAS) {
  const base = Array.from({ length: c.quadros }, (_, f) => { const b = new P.Buf(W, H); c.desenha(b, f); return b; });
  const luz = c.atores.map((a) => base.map((_, f) => Math.round(a.luz(f) * 100) / 100));
  lista.push({ id: c.id, n: c.quadros, cols: COLS, loop: c.voltaEm, atores: c.atores.map((a, i) => ({ quem: a.quem, x: a.x, y: a.y, s: a.s, luz: luz[i] })),
    titulo: c.titulo ? { nome: c.titulo.nome, sub: c.titulo.sub, cor: '#' + c.titulo.cor.map((v) => v.toString(16).padStart(2, '0')).join(''), de: c.titulo.aPartirDe } : null });
  if (so && !c.id.startsWith(so)) continue;
  // prévia: os quadros com os atores de exemplo por cima, como o jogo vai desenhar
  const comAtores = base.map((b, f) => { const o = new P.Buf(W, H); o.px.set(b.px); c.atores.forEach((a, i) => ator(o, ATORES_PREVIA[a.quem], a, luz[i][f])); if (c.fala) caixaDeTexto(o); return o; });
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
  if (c.id.startsWith('ilha-')) sequencia.push(...comAtores, ...comAtores.slice(c.voltaEm));
  if (c.id.startsWith('fenix-')) chefe.push(...comAtores, ...comAtores.slice(c.voltaEm), ...comAtores.slice(c.voltaEm));
  if (paraJogo) P.save(P.pack(base, { cols: COLS }), join(jogo, `${c.id}.png`));
}

if (sequencia.length) writeFileSync(join(previa, 'transicao-ilha.gif'), P.gif(sequencia, { delay: DELAY, scale: 3 }));
if (chefe.length) writeFileSync(join(previa, 'entrada-fenix.gif'), P.gif(chefe, { delay: DELAY, scale: 3 }));
if (!so) P.save(P.sheet(resumo, { cols: 3, gap: 8 }), join(previa, 'todas.png')); // o último quadro de cada cena, lado a lado
// lista do ateliê (seção "Cenas")
writeFileSync(join(raiz, 'tools/cenas/cenas.json'), JSON.stringify(CENAS.map((c) => ({ id: c.id, nome: c.nome, nota: c.nota,
  quadros: `${c.quadros} quadros de ${W}×${H}, ${DELAY} ms cada${c.voltaEm ? `; depois repete a partir do quadro ${c.voltaEm}` : '; repete enquanto o texto está na tela'}.${c.fala ? ' Embaixo fica a caixa de texto.' : ''}` })), null, 2) + '\n');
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
