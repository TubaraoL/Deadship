// A arma na mão do herói, feita a partir do próprio ícone: mesmos pixels, no mesmo tamanho dos pixels do herói. Quem monta o desenho é canvas.js; o
// ateliê usa o mesmo módulo em /armas. Funções puras sobre linhas de texto (as letras são as da paleta; o ponto é transparente).
//   Espada, machado, lança, martelo, besta, cajado e varinha: o ícone inteiro, empunhado na diagonal.
//   Arco: o ícone de pé, com a corda para o lado do herói.
//   Escudo, orbe, grimório e a âncora grande: o ícone de frente, um pouco menor, para não esconder o herói nem o vizinho.
const VIZ = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const em = (g, x, y) => g[y]?.[x] ?? '.';
const contorna = (g) => { const o = g.map((r) => [...r]); g.forEach((r, y) => r.forEach((c, x) => { if (c === '.' && VIZ.some(([i, j]) => !'.k'.includes(em(g, x + i, y + j)))) o[y][x] = 'k'; })); return o; };
const texto = (g) => g.map((r) => r.join(''));
// Só o corpo da arma: os brilhos soltos das épicas não giram nem encolhem com ela.
function corpo(linhas, min = 12) {
  const g = linhas.map((r) => [...r]), o = g.map((r) => r.map(() => '.')), visto = new Set();
  g.forEach((r, y) => r.forEach((c, x) => {
    if (c === '.' || visto.has(x + ',' + y)) return;
    const peca = [], fila = [[x, y]]; visto.add(x + ',' + y);
    while (fila.length) { const [a, b] = fila.pop(); peca.push([a, b]); for (const [i, j] of VIZ) { const k = (a + i) + ',' + (b + j); if (em(g, a + i, b + j) !== '.' && !visto.has(k)) { visto.add(k); fila.push([a + i, b + j]); } } }
    if (peca.length >= min) for (const [a, b] of peca) o[b][a] = g[b][a];
  }));
  return o;
}
// Amplia 2x sem borrar (EPX): três vezes seguidas, é o que deixa o giro limpo.
function amplia(g) {
  const o = Array.from({ length: g.length * 2 }, () => []);
  g.forEach((r, y) => r.forEach((p, x) => {
    const A = em(g, x, y - 1), B = em(g, x + 1, y), C = em(g, x - 1, y), D = em(g, x, y + 1);
    o[2 * y][2 * x] = C === A && C !== D && A !== B ? A : p; o[2 * y][2 * x + 1] = A === B && A !== C && B !== D ? B : p;
    o[2 * y + 1][2 * x] = D === C && D !== B && C !== A ? C : p; o[2 * y + 1][2 * x + 1] = B === D && B !== A && D !== C ? D : p;
  }));
  return o;
}
const maisVista = (m) => Object.entries(m).sort((a, b) => b[1] - a[1])[0][0];
function gira(g, ang, N) {
  let G = g; for (let i = 0; i < 3; i++) G = amplia(G);
  const c = Math.cos(ang), s = Math.sin(ang), meio = g.length / 2;
  return Array.from({ length: N }, (_, y) => Array.from({ length: N }, (_, x) => {
    const m = {};
    for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) { const X = x + (i + .5) / 5 - N / 2, Y = y + (j + .5) / 5 - N / 2, k = em(G, Math.floor((c * X + s * Y + meio) * 8), Math.floor((-s * X + c * Y + meio) * 8)); m[k] = (m[k] || 0) + 1; }
    return maisVista(m);
  }));
}
const caixa = (g) => { let a = 99, b = 99, c = -1, d = -1; g.forEach((r, y) => r.forEach((p, x) => { if (p !== '.') { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } })); return [a, b, c, d]; };
// Tira o contorno de fora, reduz pela cor que mais aparece em cada casa e contorna de novo.
function reduz(g, alvo) {
  const semBorda = g.map((r, y) => r.map((c, x) => (c === 'k' && VIZ.some(([i, j]) => em(g, x + i, y + j) === '.') ? '.' : c)));
  const [x0, y0, x1, y1] = caixa(semBorda), w = x1 - x0 + 1, h = y1 - y0 + 1, e = Math.min(1, alvo / Math.max(w, h)), W = Math.max(1, Math.round(w * e)), H = Math.max(1, Math.round(h * e));
  const o = Array.from({ length: H + 2 }, () => Array(W + 2).fill('.'));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const m = {};
    for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) { const k = em(semBorda, x0 + Math.floor((x + (i + .5) / 6) * w / W), y0 + Math.floor((y + (j + .5) / 6) * h / H)); m[k] = (m[k] || 0) + (k === 'k' ? .8 : 1); }
    o[y + 1][x + 1] = maisVista(m);
  }
  return contorna(o);
}

// O quadro em que o herói é montado (hero-pose.js): a casa dele, de 16×16, fica em (x, y). O corpo tem 16×24 e sobe 8 pixels acima da casa;
// o que sobra em volta é o espaço da arma e do chapéu.
export const FRAME = { w: 56, h: 46, x: 20, y: 22 };
const MAO = { x: 13, y: 9 }; // a mão direita, nas casas do herói
const DE_FRENTE = new Set(['escudo', 'orbe', 'grimorio']), GRANDES = new Set(['ancoranavio']); // GRANDES: pelo id, armas de outro tipo que também ficam de frente
// No ícone, a lâmina do machado, o fio curvo do alfanje e os ganchos ficam em cima, à esquerda: na mão, isso é virado para o rosto. Estas armas são espelhadas no eixo do cabo.
const VIRA = new Set(['machado']), VIRA_ID = new Set(['croque', 'aticador', 'alfanje', 'amarracao']);
// Enfeite que no ícone fica bem e na mão encosta no ombro: { id: { linha: a partir de que coluna some } }. A bolsinha do Machado do Saqueador.
const SOLTA = { saqueador: { 7: 11, 8: 10, 9: 9, 10: 9, 11: 9, 12: 9, 13: 9 } };
const espelha = (g) => g.map((r, y) => r.map((_, x) => g[15 - x][15 - y]));

// Arco de pé: no ícone a corda vai de (13,4) a (4,13), ou de (12,5) a (5,12) nos curtos. Depois do giro ela fica na coluna 10 do quadro de 24.
const CORDA = 10;
function arco(linhas, curto) {
  const g = contorna(gira(corpo(linhas), 3 * Math.PI / 4, 24)).map((r) => r.map((c, x) => (x < CORDA - 2 ? '.' : c))), [a, b] = curto ? [7, 16] : [6, 17];
  const fio = {}; for (let x = 5; x <= 12; x++) { const c = em(linhas, x, 17 - x); if (!'.k'.includes(c)) fio[c] = (fio[c] || 0) + 1; }
  const cor = Object.keys(fio).length ? maisVista(fio) : 'w'; for (let y = a; y <= b; y++) if ('.k'.includes(g[y][CORDA])) g[y][CORDA] = cor;
  return { linhas: texto(g), x: MAO.x + 1 - CORDA, y: -4 };
}
// A arma girada em volta do meio do ícone, num quadro de 24×24 (ang em radianos, no sentido do relógio): para apontar a besta no disparo.
export function giraNaMao(icone, ang) { return texto(contorna(gira(corpo(icone), ang, 24))); }
// Devolve { linhas, x, y, punho }: o desenho, onde ele entra em pixels do herói (0,0 = canto de cima do herói) e os pixels da mão por cima do cabo.
export function inHand(icone, tipo, id = '') {
  if (SOLTA[id]) icone = icone.map((r, y) => r.slice(0, SOLTA[id][y] ?? 16).padEnd(16, '.'));
  const deFrente = GRANDES.has(id), linhas = VIRA.has(tipo) || VIRA_ID.has(id) ? texto(espelha(icone.map((r) => [...r]))) : icone;
  if (tipo.startsWith('arco')) return { ...arco(linhas, tipo === 'arcoCurto'), punho: [] };
  if (deFrente || DE_FRENTE.has(tipo)) { const g = reduz(corpo(linhas), tipo === 'escudo' || deFrente ? 11 : 10), h = g.length; return { linhas: texto(g), x: MAO.x - 3, y: Math.min(16 - h, Math.round(MAO.y - h / 2)), punho: [] }; }
  // O cabo cruza a mão, e a arma chega para o lado até não cobrir o rosto.
  const g = corpo(linhas), cobre = (x) => g.some((r, y) => y >= 1 && y <= 6 && r.some((c, i) => c !== '.' && i + x >= 4 && i + x <= 11));
  let x = 6; while (x < 9 && cobre(x)) x++;
  // O punho só aparece onde o cabo é fino: em cima de uma lâmina larga pareceria que ele segura o fio.
  const y = 2 + x, fino = linhas[y].split('').filter((c) => !'.k'.includes(c)).length <= 2 && em(linhas, MAO.x - x, y) !== '.';
  return { linhas, x, y: 0, punho: fino ? [[MAO.x, y, 's'], [MAO.x + 1, y, 'S']] : [] };
}
