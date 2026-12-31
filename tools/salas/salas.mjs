// Cenários das salas das partidas (docs/salas-estilo-vila.md), feitos com a biblioteca da skill codixel, como os da vila.
// A sala muda de tamanho, então aqui não sai uma pintura por lugar: sai um conjunto de peças por trecho e versão, que o jogo monta
// (public/js/art/sala.js). As peças já vêm com a luz ambiente da versão; a luz das lanternas entra na montagem.
//
//   node tools/salas/salas.mjs          gera as prévias em tools/salas/previa/ (não vai para o git): a folha de peças e salas montadas
//   node tools/salas/salas.mjs proa     só os conjuntos que começam com o texto
//   ... --jogo                          grava os arquivos do jogo: public/salas/*.png e public/js/data/sala-kits.js
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { P, pngPaleta, rgb, rampa, MAD, MAD_CLARA, FERRO, ESCURO, tabuas, chapa, barrilP, caixote, tentaculo } from '../vila/pecas.mjs';

const aqui = fileURLToPath(new URL('./', import.meta.url)), PT = 16;
const mod = (a, n) => ((a % n) + n) % n;
// Repete uma função de altura sem emenda nas duas direções.
const semEmenda = (fn, pw, ph, m = 16) => (x, y) => P.tileX((yy) => P.tileX((xx) => fn(xx, yy), x, pw, m), y, ph, m);
// Escurece para a luz ambiente da versão. O que é aceso (chama, vidro, brasa) é pintado depois.
const noite = (b, amb) => { for (let i = 0; i < b.px.length; i++) { const c = b.px[i]; if (c >>> 24) { const [r, g, bl] = P.unpack(c); b.px[i] = P.rgb(Math.min(255, r * amb[0]) | 0, Math.min(255, g * amb[1]) | 0, Math.min(255, bl * amb[2]) | 0); } } return b; };
const elipse = (b, cx, cy, rx, ry, cor) => { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) b.pset(x, y, cor); };
const QUENTE = [1.15, 0.74, 0.32], FATUA = [0.3, 1.15, 0.7];
const CHAMA = { q: { vidro: [255, 190, 80], miolo: [255, 236, 150], ponta: [255, 255, 230] }, f: { vidro: [120, 255, 190], miolo: [190, 255, 220], ponta: [240, 255, 240] } };
function lanterna(b, x, y, tipo) { // a mesma lanterna da vila, já acesa
  const c = CHAMA[tipo];
  b.rect(x - 2, y - 3, x + 3, y - 2, ESCURO); b.rect(x - 1, y - 4, x + 2, y - 3, rgb(FERRO[3])); b.rect(x - 3, y - 2, x + 4, y + 3, ESCURO); b.rect(x - 2, y - 2, x + 3, y + 3, c.vidro); b.rect(x - 2, y + 3, x + 3, y + 4, rgb(FERRO[3]));
  b.rect(x - 1, y - 1, x + 2, y + 3, c.miolo); b.pset(x, y - 2, c.ponta);
}
// Limo da maldição escorrendo por cima de um objeto: manchas no alto, com gotas.
function limo(b, cols, corte, seed) {
  const m = b.px.slice(), cheio = (x, y) => x >= 0 && y >= 0 && x < b.w && y < b.h && m[y * b.w + x] >>> 24 && m[y * b.w + x] !== P.col(ESCURO);
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) if (cheio(x, y) && P.fbm(x * 0.3, y * 0.22, 2, seed) > corte + y * 0.012) b.pset(x, y, cols[P.band(0.45 + P.hash(x, y, seed) * 0.3 - (cheio(x, y + 1) ? 0 : 0.2), 7, x, y, 0.3)]);
}

// ---------- Proa: o convés aberto, à noite ----------
// O navio corre da esquerda (proa) para a direita (popa): a sala é um trecho do convés entre as duas amuradas. Em cima, a amurada de lá,
// com o mar por entre os balaústres; embaixo, o corrimão de cá e o costado descendo até a água; dos lados, uma trave que separa do resto do
// convés. As versões seguem a maldição do navio (theme.js): a madeira esfria para o roxo, o mar vira violeta e as lanternas, fogo-fátuo.
const PROA = [
  { mad: rampa(28, 0.42, 0.1, 0.6), casco: rampa(22, 0.3, 0.05, 0.36), mar: P.hueRamp(6, { hue: 206, shift: 30, sat: 0.5, light: [0.05, 0.3] }), amb: [0.74, 0.72, 0.94],
    lanternas: ['poste'], lanternasLado: ['posteLado'], enfeites: [['rede', 2, 0.22], ['rolo', 1, 0.2]], fenda: 0, marca: ['rgba(255,236,190,.34)', 'rgba(20,10,8,.4)'] },
  { mad: rampa(338, 0.16, 0.1, 0.58), casco: rampa(292, 0.2, 0.05, 0.34), mar: P.hueRamp(6, { hue: 238, shift: 34, sat: 0.46, light: [0.05, 0.3] }), amb: [0.72, 0.66, 0.94],
    carne: rampa(296, 0.42, 0.12, 0.66), brasa: [92, 206, 178], limo: 0.72,
    lanternas: ['poste', 'posteF'], lanternasLado: ['posteLadoF', 'posteLado'], enfeites: [['tentaculoA', 2, 0.25, 1], ['rede', 2, 0.14], ['rolo', 1, 0.16]], fenda: 0.016, marca: ['rgba(240,226,255,.34)', 'rgba(16,8,24,.42)'] },
  { mad: rampa(258, 0.28, 0.1, 0.56), casco: rampa(264, 0.26, 0.05, 0.34), mar: P.hueRamp(6, { hue: 272, shift: 36, sat: 0.5, light: [0.04, 0.3] }), amb: [0.7, 0.62, 0.96],
    carne: rampa(318, 0.5, 0.12, 0.66), brasa: [110, 224, 212], limo: 0.6,
    lanternas: ['posteF'], lanternasLado: ['posteLadoF'], enfeites: [['tentaculoB', 2, 0.4, 1], ['tentaculoA', 2, 0.35], ['rede', 2, 0.08]], fenda: 0.035, marca: ['rgba(226,220,255,.36)', 'rgba(12,6,24,.44)'] },
];
const PISO_W = 256, PISO_H = 96;
// Tábuas do convés, deitadas ao longo do navio: duas por casa, com emendas desencontradas e pregos junto delas.
const conves = (seed) => (x, y) => {
  const yy = mod(y, PISO_H), i = Math.floor(yy / 8), f = yy - i * 8, j = mod(x + i * 24 + Math.floor(P.hash(i, 7, seed) * 4) * 16, PISO_W) % 64;
  const veio = P.tileX((u) => P.fbm(u * 0.07, f * 0.6 + i * 7, 2, seed), mod(x, PISO_W), PISO_W, 24);
  return 0.5 + P.hash(i, 3, seed) * 0.25 - (f < 1 ? 0.8 : 0) - (j < 1 ? 0.45 : 0) + (veio - 0.5) * 0.2 - ((j === 3 || j === 61) && f === 4 ? 0.3 : 0);
};
function proa(v) {
  const T = PROA[v], m = T.mad, pc = {}, luzes = {}, nova = (w, h) => new P.Buf(w, h);
  // piso
  pc.piso = nova(PISO_W, PISO_H); P.surface(pc.piso, { height: conves(41), cols: m, relief: 1.6, dither: 0.15 }); noite(pc.piso, T.amb);
  // mar: a sobra do quadro e o que se vê por entre os balaústres
  { const b = pc.mar = nova(128, 64), n = semEmenda((x, y) => P.fbm(x * 0.05, y * 0.17, 3, 5), 128, 64), k = T.mar.length - 1;
    for (let y = 0; y < 64; y++) for (let x = 0; x < 128; x++) { const a = n(x, y), crista = a > 0.57 && n(x, y - 1) <= 0.57 && P.hash(x >> 2, y, 3) > 0.35; b.pset(x, y, T.mar[crista ? k : P.band(P.clamp((a - 0.32) * 1.5) * 0.8, k + 1, x, y, 0.3)]); } }
  // amurada de lá (a parede do fundo), vista de frente: corrimão, balaústres, rodapé e um esteio a cada quatro casas
  { const b = pc.fundo = nova(64, 32);
    for (let x = 3; x < 64; x += 8) { b.rect(x, 16, x + 2, 27, m[3]); b.rect(x, 16, x + 1, 27, m[5]); b.rect(x + 2, 16, x + 3, 27, ESCURO); }
    b.rect(0, 11, 64, 12, ESCURO); b.rect(0, 12, 64, 13, m[6]); b.rect(0, 13, 64, 15, m[4]); b.rect(0, 15, 64, 16, ESCURO);
    b.rect(0, 26, 64, 27, ESCURO); b.rect(0, 27, 64, 28, m[5]); b.rect(0, 28, 64, 31, m[3]); b.rect(0, 31, 64, 32, ESCURO);
    b.rect(29, 15, 35, 27, ESCURO); b.rect(30, 16, 34, 26, m[4]); b.rect(30, 16, 31, 26, m[6]); b.rect(33, 16, 34, 26, m[2]);
    noite(b, T.amb); }
  // beirada de cá: o corrimão visto de cima e o costado descendo até a água
  { const b = pc.borda = nova(64, 16), c = T.casco;
    P.surface(b, { height: P.tile(tabuas(4, 23, true), 64, 16), cols: c, relief: 1.9, y0: 5, y1: 13 });
    b.rect(0, 0, 64, 1, ESCURO); b.rect(0, 1, 64, 2, m[6]); b.rect(0, 2, 64, 4, m[4]); b.rect(0, 4, 64, 5, ESCURO); b.rect(0, 6, 64, 7, c[6]); b.rect(0, 13, 64, 14, ESCURO);
    noite(b, T.amb);
    for (let x = 0; x < 64; x++) { const q = P.hash(x >> 1, 1, 9); if (q > 0.5) b.pset(x, 14, T.mar[5]); if (q > 0.78) b.pset(x, 15, T.mar[4]); } }
  // lateral: a trave que separa do resto do convés, vista de cima, com uma cinta de ferro por casa
  { const b = pc.lado = nova(16, 16);
    b.rect(4, 0, 12, 16, ESCURO); b.rect(5, 0, 11, 16, m[4]); b.rect(5, 0, 6, 16, m[6]); b.rect(10, 0, 11, 16, m[2]);
    for (let y = 0; y < 16; y++) if (P.hash(y, 2, 5) > 0.55) b.pset(7 + (y % 3), y, m[3]);
    b.rect(4, 7, 12, 9, rgb(FERRO[3])); b.rect(5, 7, 7, 8, rgb(FERRO[5])); b.rect(4, 9, 12, 10, ESCURO);
    noite(b, T.amb); }
  // postes de lanterna: na amurada (16×32, com a base no pé da parede) e na trave lateral
  const poste = (tipo, x0, base, alt, lx, ly) => { const b = nova(16, 32);
    b.rect(x0 - 1, base - alt, x0 + 4, base, ESCURO); b.rect(x0, base - alt + 1, x0 + 3, base - 1, m[4]); b.rect(x0, base - alt + 1, x0 + 1, base - 1, m[6]); b.rect(x0 + 2, base - alt + 1, x0 + 3, base - 1, m[2]);
    b.rect(x0 - 2, base - alt - 1, x0 + 5, base - alt + 1, ESCURO); b.rect(x0 - 1, base - alt - 1, x0 + 4, base - alt, m[5]);
    b.rect(x0 + 3, base - alt + 2, lx + 2, base - alt + 4, ESCURO); b.rect(x0 + 3, base - alt + 2, lx + 1, base - alt + 3, m[5]); b.rect(lx, base - alt + 4, lx + 1, ly - 4, ESCURO);
    noite(b, T.amb); lanterna(b, lx, ly, tipo); return b; };
  const luz = (tipo, x, y, r) => ({ x, y, r, cor: (tipo === 'f' ? FATUA : QUENTE).map((c, i) => +(c / T.amb[i]).toFixed(2)) });
  for (const [nome, tipo] of [['poste', 'q'], ['posteF', 'f']]) { pc[nome] = poste(tipo, 4, 32, 28, 11, 13); luzes[nome] = luz(tipo, 11, 13, 54); }
  for (const [nome, tipo] of [['posteLado', 'q'], ['posteLadoF', 'f']]) { pc[nome] = poste(tipo, 6, 30, 22, 12, 15); luzes[nome] = luz(tipo, 12, 15, 46); }
  // rede de pesca estendida na amurada, com boias de cortiça
  { const b = pc.rede = nova(32, 32), fio = [150, 132, 104];
    for (let x = 1; x < 31; x++) { const cai = Math.round(13 + 12 * Math.sin((x / 31) * Math.PI)); for (let y = 12; y <= cai; y++) if ((x + y) % 4 === 0 || (x - y + 64) % 4 === 0) b.pset(x, y, fio); b.pset(x, cai, [96, 82, 70]); }
    for (const [x, y] of [[6, 19], [16, 25], [25, 20]]) { b.rect(x - 1, y - 1, x + 2, y + 2, ESCURO); b.pset(x, y, [214, 150, 88]); b.pset(x, y - 1, [240, 190, 120]); }
    noite(b, T.amb); }
  // rolo de corda pendurado no corrimão
  { const b = pc.rolo = nova(16, 32), c = rampa(38, 0.4, 0.2, 0.7, 5);
    elipse(b, 8, 19, 5, 6.5, ESCURO); elipse(b, 8, 19, 4, 5.5, c[2]); elipse(b, 8, 19, 2, 3.5, ESCURO); for (let y = 14; y < 25; y += 2) { b.pset(4 + (y % 4 ? 0 : 1), y, c[4]); b.pset(11, y + 1, c[1]); }
    b.rect(7, 11, 10, 14, ESCURO); b.rect(8, 11, 9, 14, c[3]);
    noite(b, T.amb); }
  // tentáculos que sobem do mar por cima da amurada
  if (T.carne) {
    pc.tentaculoA = nova(32, 32); tentaculo(pc.tentaculoA, [[11, 31], [8, 21], [16, 13], [12, 5]], 3.2, 0.8, T.carne); noite(pc.tentaculoA, T.amb);
    if (v === 2) { pc.tentaculoB = nova(32, 32); tentaculo(pc.tentaculoB, [[20, 31], [25, 20], [13, 12], [19, 6]], 5, 1.2, T.carne); noite(pc.tentaculoB, T.amb); }
    // rachaduras no convés: a fresta entre duas tábuas se abre, de um canto de casa ao outro, com a luz de baixo aparecendo onde ela é mais
    // larga. Cada peça cobre um lado de casa (deitada: 16×5, com a fresta na linha do meio; em pé: 5×16). As de ponta afinam até sumir.
    const fresta = (nome, emPe, ponta, seed) => { const b = pc[nome] = emPe ? nova(5, 16) : nova(16, 5), pt = (i, j, c) => (emPe ? b.pset(j, i, c) : b.pset(i, j, c));
      for (let i = 0; i < 16; i++) { const k = ponta === 'fim' ? 15 - i : i, cheio = ponta ? (k - 3) / 9 : 1, junta = k === (ponta ? 15 : 0) || (!ponta && k === 15); if (cheio <= 0) continue;
        const cima = cheio > 0.55 && (junta || P.hash(i, 1, seed) > 0.15), baixo = cheio > 0.3 && (junta || P.hash(i, 2, seed) > 0.15);
        pt(i, 2, cima && baixo && P.hash(i >> 1, 3, seed) > 0.5 ? T.brasa : ESCURO); if (cima) pt(i, 1, ESCURO); if (baixo) pt(i, 3, ESCURO); } };
    fresta('fendaH', false, null, 3); fresta('fendaHp', false, 'comeco', 5); fresta('fendaV', true, null, 7); fresta('fendaVc', true, 'comeco', 9); fresta('fendaVb', true, 'fim', 11);
  }
  // divisórias: onde a sala não está na borda do navio, o que a separa da vizinha é uma trave, como as dos lados. A de cima (64×32) fica no pé
  // da faixa do fundo, vista de frente e de cima; a de baixo (64×16) encosta na última fileira. O resto das duas faixas é o convés no escuro.
  for (const [nome, h, y] of [['divisa', 32, 22], ['divisaB', 16, 0]]) { const b = pc[nome] = nova(64, h);
    b.rect(0, y, 64, y + 1, ESCURO); b.rect(0, y + 1, 64, y + 2, m[5]); b.rect(0, y + 2, 64, y + 4, m[4]); b.rect(0, y + 4, 64, y + 5, m[1]); b.rect(0, y + 5, 64, y + 9, m[2]); b.rect(0, y + 9, 64, y + 10, ESCURO);
    for (let x = 6; x < 64; x += 16) { b.rect(x, y + 1, x + 3, y + 9, rgb(FERRO[3])); b.rect(x, y + 1, x + 1, y + 9, rgb(FERRO[5])); }
    noite(b, T.amb); }
  portasDaProa(T, pc);
  // obstáculos: uma casa de largura, presos pelos pés (a base fica dois pontos acima do pé da casa)
  { const feito = (nome, pinta) => { const b = pc[nome] = nova(16, 24); pinta(b); if (T.limo) limo(b, T.carne, T.limo, nome.length * 7); noite(b, T.amb.map((a) => a + (1 - a) * 0.7)); };
    feito('barril', (b) => barrilP(b, 1, 22));
    feito('caixote', (b) => caixote(b, 1, 22, 14, 11));
    feito('pilha', (b) => { caixote(b, 1, 22, 14, 9); caixote(b, 3, 10, 11, 7); });
    feito('corda', (b) => { const c = rampa(38, 0.4, 0.2, 0.7, 5); for (let k = 0; k < 4; k++) { const cy = 20 - k * 3, rx = 6.6 - k * 0.5; elipse(b, 8, cy, rx + 1, 3.4, ESCURO); elipse(b, 8, cy, rx, 2.4, c[k % 2 ? 3 : 2]); for (let x = 3; x < 14; x += 2) b.pset(x, cy + 1, c[1]); } elipse(b, 8, 11, 2.6, 1.2, ESCURO); b.rect(3, 9, 13, 10, c[4]); }); }
  return { topo: 2, lado: 1, base: 1, sobra: { fundo: 'mar', corre: true, escuro: 0.5 }, pecas: pc, luzes, lanternas: T.lanternas, lanternasLado: T.lanternasLado,
    portas: PORTAS, enfeites: T.enfeites, fendas: T.carne ? ['fendaH', 'fendaHp', 'fendaV', 'fendaVc', 'fendaVb'] : [], fenda: T.fenda, obst: ['barril', 'caixote', 'pilha', 'corda'], marca: T.marca };
}

// ---------- portas da Proa, por direção ----------
// A porta fica numa divisória, nunca na amurada. De cima e de baixo ela é vista de frente (a de baixo, baixinha); de lado é só o vão na
// trave, por onde o piso passa, com um pilar de madeira de cada lado. O que diz de quem é a sala continua (os mesmos sinais de art/doors.js):
// duas folhas na sala dupla, toldo e moeda na loja, lanterna e lua no descanso, portão de ferro e caveira de olhos acesos no guardião (coroada
// no chefe), correntes e cadeado na trancada, e a cor da luz no vão aberto. Nas de lado e de baixo o sinal vai numa tabuleta.
// Peças: porta-<c|l|b>-<tipo>-<a|f>, mais -ac e -fc (caveira apagada) para o guardião; a trancada só tem a fechada. A de lado serve para a
// esquerda; a direita é o espelho.
const PORTAS = ['plain', 'double', 'shop', 'rest', 'mini', 'boss', 'locked'];
const TIPO_PORTA = { plain: { luz: [136, 255, 255] }, double: { luz: [255, 160, 74], sinal: 'double', dupla: true }, shop: { luz: [255, 207, 90], sinal: 'shop', toldo: true },
  rest: { luz: [106, 184, 255], sinal: 'rest', lanterna: true }, mini: { luz: [255, 74, 58], sinal: 'mini', pesada: true }, boss: { luz: [255, 74, 58], sinal: 'boss', pesada: true, rei: true },
  locked: { luz: [0, 0, 0], sinal: 'locked', trancada: true } };
const SINAL = { shop: ['.kkk.', 'kyYyk', 'kYyyk', 'kyyyk', '.kkk.'], mini: ['.ooo.', 'ooooo', 'ovovo', '.ooo.', '.o.o.'], boss: ['y.y.y', 'yyyyy', 'ooooo', 'ovovo', '.ooo.'],
  rest: ['.LLL.', 'LL...', 'LL...', 'LL..L', '.LLL.'], locked: ['.ggg.', '.g.g.', 'yyyyy', 'yykyy', 'yyyyy'], double: ['.r.r.', '.r.r.', '.r.r.', '.....', '.r.r.'] };
const CAVEIRA = ['..kkkkkk..', '.koooooosk', 'koooooooSk', 'kokkookkSk', 'kokvookvSk', 'kooookooSk', '.kkooooSk.', '..kokoSk..', '...kkkk...']; // as mesmas das portas de antes
const REI = ['...kk.kk.kk.', '..kckkckkck.', '..kccccccck.', '.kkCCCCCCCkk', '.koooooooosk', 'koooooooooSk', 'kokkkookkkSk', 'kokvvookvvSk', 'kokvkookvkSk', 'kooookkoooSk', '.kkooooooSk.', '..kokokoSk..', '..kokokoSk..', '...kkkkkk...'];
const BREU = [16, 10, 22], APAGADA = [74, 78, 92];
CHAMA.a = { vidro: [106, 184, 255], miolo: [200, 230, 255], ponta: [255, 255, 255] }; // a lanterna azul do descanso
const carimbo = (b, linhas, x0, y0, cores) => linhas.forEach((l, y) => [...l].forEach((ch, x) => { if (cores[ch]) b.pset(x0 + x, y0 + y, cores[ch]); }));
function portasDaProa(T, pc) {
  const m = T.mad, osso = { k: ESCURO, o: [239, 232, 212], s: [202, 191, 159], S: [162, 151, 122], y: [214, 160, 32], Y: [255, 224, 112], c: [242, 194, 48], C: [184, 130, 28], L: [244, 240, 200], g: [200, 208, 220], r: [255, 160, 74] };
  const folha = (t) => (t.pesada ? { c: rgb(FERRO[4]), l: rgb(FERRO[6]), e: rgb(FERRO[2]) } : { c: rgb(m[5]), l: rgb(m[6]), e: rgb(m[3]) });
  const mourao = (b, x, base, alt, t) => { const k = t.pesada ? [FERRO[3], FERRO[5], FERRO[1]] : [m[4], m[6], m[2]];
    b.rect(x - 1, base - alt, x + 4, base, ESCURO); b.rect(x, base - alt + 1, x + 3, base - 1, k[0]); b.rect(x, base - alt + 1, x + 1, base - 1, k[1]); b.rect(x + 2, base - alt + 1, x + 3, base - 1, k[2]);
    b.rect(x - 2, base - alt - 1, x + 5, base - alt + 1, ESCURO); b.rect(x - 1, base - alt - 1, x + 4, base - alt, k[1]);
    if (t.pesada) { b.rect(x, base - alt - 3, x + 3, base - alt - 1, ESCURO); b.pset(x + 1, base - alt - 2, k[1]); } }; // ponta de lança
  const toldo = (b, x0, x1, y) => { b.rect(x0, y, x1, y + 5, ESCURO); for (let x = x0 + 1; x < x1 - 1; x++) { const v = ((x - x0 - 1) >> 1) % 2 === 0; b.rect(x, y + 1, x + 1, y + 4, v ? [217, 58, 50] : [244, 230, 200]); b.pset(x, y + 1, v ? [255, 106, 90] : [255, 255, 255]); b.pset(x, y + 3, v ? [154, 36, 32] : [203, 184, 144]); } };
  const tabuleta = (b, x, y, t) => { b.rect(x, y, x + 7, y + 7, ESCURO); b.rect(x + 1, y + 1, x + 6, y + 6, t.pesada ? [44, 32, 48] : t.sinal === 'rest' ? [42, 63, 122] : m[1]); carimbo(b, SINAL[t.sinal], x + 1, y + 1, osso); };
  const acende = (b, x, y, t, luz) => carimbo(b, SINAL[t.sinal] || [], x + 1, y + 1, { v: luz }); // os olhos da caveira, depois da noite
  const tabuas = (b, x0, y0, x1, y1, f) => { b.rect(x0, y0, x1, y1, f.c); for (let x = x0 + 2; x < x1; x += 3) b.rect(x, y0, x + 1, y1, f.e); b.rect(x0, y0, x1, y0 + 1, f.l); };
  const correntes = (b, x, y, w, h) => { for (let i = 0; i < w; i++) { const j = Math.round(i * (h - 5) / (w - 1)) + 2; for (const yy of [y + j, y + h - 1 - j]) { b.rect(x + i, yy, x + i + 1, yy + 2, ESCURO); b.pset(x + i, yy, i % 2 ? [138, 146, 164] : [200, 208, 220]); } } };
  const cadeado = (b, x, y) => { const r = (a, c, w, h, cor) => b.rect(a, c, a + w, c + h, cor); r(x - 3, y - 3, 6, 4, ESCURO); r(x - 4, y, 8, 7, ESCURO); r(x - 2, y - 2, 4, 1, [217, 180, 89]); r(x - 2, y - 2, 1, 3, [217, 180, 89]); r(x + 1, y - 2, 1, 3, [168, 122, 32]); r(x - 3, y + 1, 6, 5, [242, 194, 48]); r(x - 3, y + 1, 6, 1, [255, 232, 128]); r(x + 2, y + 2, 1, 4, [184, 130, 28]); r(x - 1, y + 2, 2, 2, ESCURO); r(x, y + 4, 1, 1, ESCURO); };
  const clarao = (b, linhas, base, luz) => linhas.forEach(([x0, x1, y, forca]) => b.rect(x0, y, x1, y + 1, P.mix(base, luz, forca))); // a luz da sala de lá no chão do vão
  const vaos = (t, w) => (t.dupla ? [[6, 15], [20, 30]] : [[6, w - 6]]); // os vãos entre os mourões: um, ou dois na sala dupla
  const feita = (nome, pinta) => { for (const id of PORTAS) { const t = TIPO_PORTA[id]; for (const [est, aberta, apagada] of t.trancada ? [['f', false, false]] : [['a', true, false], ['f', false, false], ...(t.pesada ? [['ac', true, true], ['fc', false, true]] : [])]) pc[`porta-${nome}-${id}-${est}`] = pinta(t, aberta, apagada ? APAGADA : t.luz); } };
  // de cima: 24×28 (36 de largura na dupla, 28×34 no chefe), com o pé no pé da parede do fundo
  feita('c', (t, aberta, luz) => { const w = t.dupla ? 36 : t.rei ? 28 : 24, topo = t.rei ? 6 : 0, pe = 28 + topo, y0 = pe - 15, meio = w >> 1, b = new P.Buf(w, pe), f = folha(t), cranio = t.rei ? REI : CAVEIRA;
    for (const [a, z] of vaos(t, w)) { b.rect(a - 1, y0 - 1, z + 1, pe, ESCURO); b.rect(a, y0, z, pe - 1, BREU);
      if (aberta) tabuas(b, a, y0, a + 2, pe - 1, f);
      else { tabuas(b, a, y0, z, pe - 1, f); for (const y of [y0 + 3, y0 + 10]) { b.rect(a, y, z, y + 2, rgb(FERRO[3])); b.rect(a, y, z, y + 1, rgb(FERRO[5])); } b.rect(z - 3, y0 + 6, z - 1, y0 + 8, t.pesada ? [217, 58, 50] : [224, 176, 64]); if (t.trancada) correntes(b, a, y0, z - a, pe - 1 - y0); } }
    if (!aberta && (t.sinal === 'shop' || t.sinal === 'rest')) carimbo(b, SINAL[t.sinal], meio - 2, y0 + 4, osso);
    if (t.trancada) cadeado(b, meio, y0 + 5);
    mourao(b, 2, pe, 17, t); mourao(b, w - 5, pe, 17, t); if (t.dupla) mourao(b, 16, pe, 17, t);
    if (t.toldo) toldo(b, 0, w, 5);
    if (t.lanterna) { b.rect(1, 9, w - 1, 12, ESCURO); b.rect(2, 10, w - 2, 11, m[5]); }
    if (t.pesada) { b.rect(1, topo + 9, w - 1, topo + 12, ESCURO); b.rect(2, topo + 10, w - 2, topo + 11, rgb(FERRO[5])); carimbo(b, cranio, meio - (t.rei ? 6 : 5), 0, { ...osso, v: BREU }); }
    noite(b, T.amb);
    if (aberta) for (const [a, z] of vaos(t, w)) clarao(b, [[a + 2, z, pe - 4, 0.18], [a + 3, z, pe - 3, 0.38], [a + 4, z - 1, pe - 2, 0.62]], BREU, luz);
    if (t.pesada) carimbo(b, cranio, meio - (t.rei ? 6 : 5), 0, { v: luz });
    if (t.lanterna) lanterna(b, meio, 5, 'a');
    return b; });
  // de baixo: 24×16 (36 na dupla), quatro pontos acima do pé da última fileira. Baixinha, para não cobrir quem está na casa da frente.
  feita('b', (t, aberta, luz) => { const w = t.dupla ? 36 : 24, b = new P.Buf(w, 16), f = folha(t), chao = rgb(m[4]);
    for (const [a, z] of vaos(t, w)) { b.rect(a - 1, 4, z + 1, 14, ESCURO); b.rect(a, 4, z, 13, chao); b.rect(a, 12, z, 13, m[2]);
      if (!aberta) { b.rect(a - 1, 5, z + 1, 14, ESCURO); tabuas(b, a, 6, z, 13, f); b.rect(a, 9, z, 10, rgb(FERRO[4])); if (t.trancada) for (let x = a; x < z; x++) b.pset(x, 7 + (x % 2), x % 2 ? [138, 146, 164] : [200, 208, 220]); } }
    mourao(b, 2, 14, 11, t); mourao(b, w - 5, 14, 11, t); if (t.dupla) mourao(b, 16, 14, 11, t);
    if (t.toldo) toldo(b, 5, w - 5, 0);
    if (t.sinal) tabuleta(b, w - 8, 7, t);
    noite(b, T.amb);
    if (aberta) for (const [a, z] of vaos(t, w)) clarao(b, [[a + 1, z - 1, 9, 0.25], [a + 1, z - 1, 10, 0.45], [a + 1, z - 1, 11, 0.7]], P.unpack(b.get(a + 1, 7)), luz);
    acende(b, w - 8, 7, t, luz);
    return b; });
  // de lado: 16×40, na casa da margem; a casa da porta vai do ponto 22 ao 38 e a trave passa do ponto 4 ao 11. O sinal do tipo de sala fica
  // acima do pilar de lá. Fechada, uma corrente atravessa o vão.
  feita('l', (t, aberta, luz) => { const b = new P.Buf(16, 40), chao = rgb(m[4]);
    b.rect(3, 22, 13, 38, chao); b.rect(3, 22, 13, 23, m[2]); b.rect(3, 30, 13, 31, m[2]); // o piso passa pela trave
    if (!aberta) for (let y = 25; y < 33; y++) { b.rect(6, y, 10, y + 1, ESCURO); b.pset(7 + (y % 2), y, rgb(FERRO[y % 2 ? 6 : 4])); }
    const pilar = (base, alt) => { b.rect(4, base - alt, 11, base, ESCURO); b.rect(5, base - alt + 1, 10, base - 1, m[5]); b.rect(5, base - alt + 1, 6, base - 1, m[6]); b.rect(9, base - alt + 1, 10, base - 1, m[3]); b.rect(3, base - alt - 1, 12, base - alt + 1, ESCURO); b.rect(4, base - alt - 1, 11, base - alt, m[6]); }; // mais grosso e mais claro que a trave
    pilar(25, 9); pilar(39, 6);
    if (t.sinal) tabuleta(b, 4, 8, t);
    if (t.toldo) toldo(b, 3, 12, 3);
    noite(b, T.amb);
    if (aberta) clarao(b, [[4, 12, 26, 0.3], [4, 12, 27, 0.5], [4, 12, 28, 0.5], [4, 12, 29, 0.5], [4, 12, 30, 0.5], [4, 12, 31, 0.3]], P.unpack(b.get(4, 27)), luz);
    acende(b, 4, 8, t, luz);
    return b; });
}

// ---------- conjuntos ----------
const CONJUNTOS = { proa: { nome: 'Proa', versoes: ['sã', 'amaldiçoando', 'amaldiçoada'], cria: proa } };

// Junta as peças numa folha de 256 de largura, em fileiras, e reduz a 220 cores. Devolve a folha e onde ficou cada peça.
function folha(pecas) {
  const ordem = Object.entries(pecas).sort((a, b) => b[1].h - a[1].h || b[1].w - a[1].w), onde = {}; let x = 0, y = 0, alt = 0;
  for (const [nome, b] of ordem) { if (x + b.w > 256) { x = 0; y += alt; alt = 0; } onde[nome] = [x, y, b.w, b.h]; x += b.w; alt = Math.max(alt, b.h); }
  const f = new P.Buf(256, y + alt); for (const [nome, b] of ordem) f.sprite(b, onde[nome][0], onde[nome][1]);
  return { buf: P.quantize(f, 220).buf, onde };
}

// ---------- prévia: salas montadas com as mesmas contas do jogo ----------
const SALA = existsSync(aqui + '../../public/js/data/sala-kits.js') ? await import(new URL('../../public/js/art/sala.js', import.meta.url)) : null;
function previa(K, v, W, H, seed) {
  const V = K.v[v], plano = SALA.planoDaSala(K, v, W, H, seed), b = new P.Buf(plano.w, plano.h), fonte = V.buf;
  for (const o of plano.pecas) { const [rx, ry] = V.pecas[o.p]; for (let j = 0; j < o.sh; j++) for (let i = 0; i < o.sw; i++) { const c = fonte.get(rx + o.sx + (o.flip ? o.sw - 1 - i : i), ry + o.sy + j); if (c >>> 24) b.pset(o.x + i, o.y + j, c); } }
  const cor = (t) => { const [r, g, bl, a] = t.match(/[\d.]+/g).map(Number); return [[r, g, bl], a]; };
  for (const [x, y, k] of SALA.marcasDaGrade(plano)) { const [c, a] = cor(plano.marca[k ? 0 : 1]); P.blend(b, x, y, c, a); }
  SALA.iluminaSala(new Uint8ClampedArray(b.px.buffer), b.w, b.h, plano.luzes);
  // a sobra: o mar em volta e, de ponta a ponta, o convés e as amuradas no escuro
  const mg = 40, t = new P.Buf(plano.w + 2 * mg, plano.h + mg), peca = (p, x, y) => { const [rx, ry] = V.pecas[p]; return fonte.get(rx + mod(x, V.pecas[p][2]), ry + mod(y, V.pecas[p][3])); };
  for (let y = 0; y < t.h; y++) for (let x = 0; x < t.w; x++) { const wx = x - mg, wy = y - mg / 2; let c = peca(K.sobra.fundo, wx, wy);
    if (K.sobra.corre) { const p = wy < plano.oy ? (wy >= 0 ? 'fundo' : null) : wy < plano.oy + H * PT ? 'piso' : wy < plano.h ? 'borda' : null, q = p && peca(p, wx, p === 'fundo' ? wy : p === 'piso' ? wy - plano.oy : wy - plano.oy - H * PT); if (q >>> 24) c = P.col(P.mix(P.unpack(q), [8, 5, 14], K.sobra.escuro)); }
    t.pset(x, y, c); }
  t.sprite(b, mg, mg / 2);
  // obstáculos de amostra
  const rnd = P.rng(seed + 3); for (let k = 0; k < Math.max(2, Math.round(W * H * 0.06)); k++) { const x = 1 + Math.floor(rnd() * (W - 2)), y = 1 + Math.floor(rnd() * (H - 2)), p = K.obst[Math.floor(rnd() * K.obst.length)], [rx, ry, pw, ph] = V.pecas[p]; for (let j = 0; j < ph; j++) for (let i = 0; i < pw; i++) { const c = fonte.get(rx + i, ry + j); if (c >>> 24) t.pset(mg + plano.ox + x * PT + i, mg / 2 + plano.oy + (y + 1) * PT - ph + j, c); } }
  return t;
}

// Prévia das portas: uma sala do meio do navio, com um tipo de porta em cada lado.
function previaPortas(K, v, est, lados) {
  const W = 7, H = 5, V = K.v[v], plano = SALA.planoDaSala(K, v, W, H, 5, { cima: false, baixo: false }), b = new P.Buf(plano.w, plano.h + 8), fonte = V.buf, midX = W >> 1, midY = H >> 1;
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) b.pset(x, y, P.mix(P.unpack(fonte.get(V.pecas.piso[0] + x % 256, V.pecas.piso[1] + y % 96)), [8, 5, 14], K.sobra.escuro));
  const poe = (p, x0, y0, vira) => { const [rx, ry, pw, ph] = V.pecas[p]; for (let j = 0; j < ph; j++) for (let i = 0; i < pw; i++) { const c = fonte.get(rx + (vira ? pw - 1 - i : i), ry + j); if (c >>> 24) b.pset(x0 + i, y0 + j, c); } };
  for (const o of plano.pecas) { const [rx, ry] = V.pecas[o.p]; for (let j = 0; j < o.sh; j++) for (let i = 0; i < o.sw; i++) { const c = fonte.get(rx + o.sx + (o.flip ? o.sw - 1 - i : i), ry + o.sy + j); if (c >>> 24) b.pset(o.x + i, o.y + j, c); } }
  SALA.iluminaSala(new Uint8ClampedArray(b.px.buffer), b.w, b.h, plano.luzes);
  const nome = (d, t) => `porta-${d}-${t}-${est}`, tam = (p) => V.pecas[p];
  poe(nome('c', lados.c), plano.ox + midX * PT + 8 - tam(nome('c', lados.c))[2] / 2, plano.oy - tam(nome('c', lados.c))[3]);
  poe(nome('l', lados.l), plano.ox - PT, plano.oy + midY * PT - 22); poe(nome('l', lados.r), plano.ox + W * PT, plano.oy + midY * PT - 22, true);
  poe(nome('b', lados.b), plano.ox + midX * PT + 8 - tam(nome('b', lados.b))[2] / 2, plano.oy + H * PT - 4);
  return b;
}

// ---------- saída ----------
const args = process.argv.slice(2), filtro = args.find((a) => !a.startsWith('--')) || '', noJogo = {};
mkdirSync(aqui + 'previa', { recursive: true });
for (const [id, C] of Object.entries(CONJUNTOS)) {
  if (!id.startsWith(filtro)) continue;
  const versoes = C.versoes.map((_, v) => { const k = C.cria(v), f = folha(k.pecas); return { ...k, buf: f.buf, pecas: f.onde }; });
  const K = { topo: versoes[0].topo, lado: versoes[0].lado, base: versoes[0].base, sobra: versoes[0].sobra, obst: versoes[0].obst, portas: versoes[0].portas, v: versoes };
  versoes.forEach((V, v) => {
    P.save(V.buf.scaled(3), aqui + `previa/${id}-${v}-pecas.png`);
    if (SALA) P.save(P.sheet([[6, 4, 11], [9, 7, 23], [14, 11, 37]].map(([W, H, s]) => ({ buf: previa(K, v, W, H, s), label: `${id} ${C.versoes[v]} ${W}x${H}`, scale: 2 })), { cols: 1 }), aqui + `previa/${id}-${v}.png`);
    if (SALA && K.portas && v === 0) [[{ c: 'shop', l: 'plain', r: 'mini', b: 'plain' }, 'a', '1a'], [{ c: 'rest', l: 'double', r: 'rest', b: 'double' }, 'a', '2a'], [{ c: 'double', l: 'shop', r: 'boss', b: 'mini' }, 'f', '3f'], [{ c: 'boss', l: 'locked', r: 'locked', b: 'locked' }, 'f', '4f']].forEach(([lados, est, nome]) => P.save(previaPortas(K, v, est, lados).scaled(4), aqui + `previa/${id}-portas-${nome}.png`));
    if (args.includes('--jogo')) { mkdirSync(aqui + '../../public/salas', { recursive: true }); writeFileSync(aqui + `../../public/salas/${id}-${v}.png`, pngPaleta(V.buf)); }
    console.log(id, v, C.versoes[v], `${V.buf.w}×${V.buf.h}`, new Set(V.buf.px).size, 'cores');
  });
  noJogo[id] = { nome: C.nome, topo: K.topo, lado: K.lado, base: K.base, sobra: K.sobra, obst: K.obst, portas: K.portas, v: versoes.map((V) => ({ pecas: V.pecas, luzes: V.luzes, lanternas: V.lanternas, lanternasLado: V.lanternasLado, enfeites: V.enfeites, fendas: V.fendas, fenda: V.fenda, marca: V.marca })) };
}
if (args.includes('--jogo') && !filtro) {
  const linhas = Object.entries(noJogo).map(([id, k]) => ` ${id}: ${JSON.stringify(k)},\n`).join('');
  writeFileSync(aqui + '../../public/js/data/sala-kits.js', `// GERADO por "node tools/salas/salas.mjs --jogo". Não edite à mão.\n// Conjuntos de peças das salas das partidas (art/sala.js): por trecho, as margens em casas (topo, lado, base), a sobra do quadro, os\n// obstáculos e, por versão, onde está cada peça na folha de /salas ([x, y, largura, altura]), as luzes e os enfeites.\nexport const SALA_KITS = {\n${linhas}};\n`);
  console.log('public/salas e sala-kits.js gerados');
}
if (!SALA) console.log('salas de prévia: rode de novo (sala-kits.js ainda não existia)');
