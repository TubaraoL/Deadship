// Monta o herói de 16×24 a partir das camadas (hero-art.js), da vista e da pose (docs/bonecos-16x24.md).
// Funções puras: devolvem os pixels; quem põe na tela é canvas.js (e a página /bonecos do ateliê).
//
//   montaHeroi(h, dep) -> { w, h, x, y, px, fora }     px[y * w + x] = '#rrggbb' ou null; o corpo de 16×24 fica em (x, y) dentro do quadro
//   h   = { cls, cores: [roupa, enfeite, cabeça] do item (cada uma pode faltar), robe, botas, amuleto, vista: 'f' | 'l' | 'c',
//           pose: { resp: 0 | 1 } (parado, respirando), { passo: 0 a 3 } (andando) ou { ataque: tipo, q: quadro } (hero-anim.js); sem pose, parado,
//           arma: { icone, tipo, id } (item equipado) ou { fixa: linhas, pal } (a arma de sempre, no formato antigo de 16×16, com as cores dela) }
//   dep = { paleta: as cores do jogo (P de sprites.js), naMao: inHand e gira: giraNaMao, de public/js/art/hand.js }
import { ALJAVA, ALTURA, AMULETO, ARMADURA, BOTAS, BOTAS_JUNTAS, CABECA, CINTURA, CORES, CORPO, ESCUDO, LARGURA, PERNAS_JUNTAS, ROBE } from './hero-art.js';
import { ATAQUES } from './hero-anim.js';

export const QUADRO = { w: 56, h: 46, x: 20, y: 14 }; // sobra em volta: a arma e o chapéu passam do corpo
const CONTORNO = '#0b0b0f', NA_FRENTE = new Set(['escudo', 'orbe', 'grimorio']); // nomes só deste arquivo: o ateliê junta os módulos num só
const deHex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const paraHex = (c) => '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
export const sombra = (h) => paraHex(deHex(h).map((v) => v * .7));                 // a mesma conta de canvas.js
export const luz = (h) => paraHex(deHex(h).map((v) => v + (255 - v) * .3));        // o terceiro tom
const COM_LUZ = new Set(['b', 'l', 'd', 'n']); // cores que clareiam na borda de cima e da esquerda
// Onde a mão pega cada tipo de arma, medido do fim do cabo até a ponta (0 = no fim do cabo, 1 = na ponta). Arma comprida é segurada mais acima.
const PEGADA = { lanca: .38, cajado: .38, besta: .35, alaude: .62 }, PEGADA_COMUM = .2;
// Arcos: a coluna da corda no desenho que hand.js devolve e a que distância dela fica a pega.
const CORDA_ARCO = 10, PEGA_ARCO = 5;
// O ponto do cabo onde a mão fecha. No ícone a arma vai do canto de baixo, à esquerda (o cabo), ao de cima, à direita (a ponta):
// vale o pedaço maior do desenho (os brilhos soltos das épicas ficam de fora) e, dele, só o que está perto dessa diagonal.
function pegada(linhas, tipo) {
  const cheio = (x, y) => (linhas[y]?.[x] ?? '.') !== '.', visto = new Set(); let maior = [];
  linhas.forEach((r, y) => [...r].forEach((_, x) => {
    if (!cheio(x, y) || visto.has(x + ',' + y)) return;
    const peca = [], fila = [[x, y]]; visto.add(x + ',' + y);
    while (fila.length) { const [a, b] = fila.pop(); peca.push([a, b]); for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const k = (a + i) + ',' + (b + j); if (cheio(a + i, b + j) && !visto.has(k)) { visto.add(k); fila.push([a + i, b + j]); } } }
    if (peca.length > maior.length) maior = peca;
  }));
  const eixo = maior.filter(([x, y]) => linhas[y][x] !== 'k' && Math.abs(x + y - 15) <= 2);
  if (!eixo.length) return null;
  const t = eixo.map(([x, y]) => x - y), t0 = Math.min(...t), t1 = Math.max(...t), alvo = t0 + Math.max(4, (t1 - t0) * (PEGADA[tipo] ?? PEGADA_COMUM));
  return eixo.reduce((a, b) => (Math.abs(b[0] - b[1] - alvo) < Math.abs(a[0] - a[1] - alvo) ? b : a));
}

// Pose parada de cada vista. Cada braço é [ombro, cotovelo, mão]: o canto de cima de um quadradinho de 2×2, em casas do corpo.
// De frente e de costas: `e` é o braço da esquerda de quem olha, `d` o da direita. De lado: `longe` fica atrás do corpo, `perto` na frente.
const PARADO = {
  f: { e: [[2, 9], [2, 12], [2, 14]], d: [[12, 9], [12, 12], [12, 14]] },
  l: { longe: [[8, 9], [11, 11], [13, 13]], perto: [[6, 9], [6, 12], [6, 14]] },
};

function tela() { const px = new Array(QUADRO.w * QUADRO.h).fill(null), t = { px, fora: 0, em: (x, y) => (x < 0 || y < 0 || x >= QUADRO.w || y >= QUADRO.h ? null : px[y * QUADRO.w + x]), poe: (x, y, c) => { if (x >= 0 && y >= 0 && x < QUADRO.w && y < QUADRO.h) px[y * QUADRO.w + x] = c; else t.fora++; } }; return t; }

export function montaHeroi(h, dep) {
  const t = tela(), X = QUADRO.x, Y = QUADRO.y, v = h.vista || 'f', espelha = v === 'c';
  const [base, enf, elmo] = CORES[h.cls].map((c, i) => (h.cores && h.cores[i]) || c);
  const pal = { ...dep.paleta, b: base, B: sombra(base), y: enf, Y: sombra(enf), l: elmo, L: sombra(elmo) };
  // Movimento (fase 2). `cai`: o tronco, a cabeça, os braços e a arma descem 1 pixel (ao respirar, e no passo com o peso nos dois pés).
  // `ergue`: de frente e de costas, a perna desse lado sobe 1 pixel. `juntas`: de lado, as pernas passam uma pela outra.
  const mov = h.pose || {}, passo = mov.passo ?? null;
  const golpe = mov.ataque ? ATAQUES[mov.ataque] : null, at = golpe ? golpe.quadros[Math.min(mov.q || 0, golpe.quadros.length - 1)] : null; // o quadro do ataque
  const cai = at ? (at.coice ? 1 : 0) : passo === null ? (mov.resp ? 1 : 0) : v === 'l' ? 1 - passo % 2 : passo % 2;
  const ergue = v === 'l' || passo === null || passo % 2 ? null : passo === 0 ? 'e' : 'd', juntas = v === 'l' && passo !== null && passo % 2 === 1;
  // Uma camada: letras -> cores. A borda de cima e da esquerda de cada mancha clareia (só nas cores de COM_LUZ).
  // `partes` = camada do corpo inteiro: da cintura para baixo são pernas, que não descem com o tronco e podem subir no passo.
  const camada = (linhas, x, y, vira = false, partes = false) => {
    const perna = (j) => partes && y + j >= CINTURA;
    const linha = (r, j) => [...r].forEach((ch, i0) => {
      if (ch === '.' || !pal[ch]) return;
      const i = vira ? r.length - 1 - i0 : i0, viz = (a, b) => linhas[j + b]?.[i0 + a] ?? '.';
      const clara = COM_LUZ.has(ch) && ('.k'.includes(viz(vira ? 1 : -1, 0)) || '.k'.includes(viz(0, -1)));
      const sobe = perna(j) && ergue && (ergue === 'e' ? x + i <= 7 : x + i >= 8);
      if (sobe && y + j === CINTURA) return;
      t.poe(X + x + i, Y + y + j + (perna(j) ? (sobe ? -1 : 0) : cai), clara ? luz(pal[ch]) : pal[ch]);
    });
    linhas.forEach((r, j) => { if (perna(j)) linha(r, j); });   // as pernas primeiro: quando o tronco desce, é ele que cobre a cintura
    linhas.forEach((r, j) => { if (!perna(j)) linha(r, j); });
  };
  const peca = (p, vira, partes) => p && camada(p.linhas, p.x || 0, p.y || 0, vira, partes);
  // Braço: quadradinhos de 2×2 do ombro à mão. `porCima` = o contorno só aparece onde o braço sai da silhueta.
  const manga = h.robe ? [base, base, enf] : [enf, pal.s, elmo]; // ombro, braço, punho
  const braco = (pts, porCima = true) => {
    pts = pts.map(([x, y]) => [x, y + cai]);
    const passos = [];
    for (let k = 0; k + 1 < pts.length; k++) { const [x0, y0] = pts[k], [x1, y1] = pts[k + 1], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = k ? 1 : 0; i <= n; i++) passos.push([Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n)]); }
    const A = new Map(), n = passos.length;
    passos.forEach(([x, y], i) => { const c = i < 2 ? manga[0] : i >= n - 2 ? pal.s : i >= n - 4 ? manga[2] : manga[1]; for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) A.set((x + a) + ',' + (y + b), c); });
    const tem = (x, y) => A.has(x + ',' + y);
    for (const [k] of A) { const [x, y] = k.split(',').map(Number); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!tem(x + a, y + b) && !(porCima && t.em(X + x + a, Y + y + b))) t.poe(X + x + a, Y + y + b, CONTORNO); }
    for (const [k, c] of A) { const [x, y] = k.split(',').map(Number); t.poe(X + x, Y + y, tem(x + 1, y) && tem(x, y + 1) ? c : sombra(c)); }
    return passos[n - 1];
  };
  const vira = (pts) => pts.map(([x, y]) => [14 - x, y]);

  // ---- a arma: o desenho de hoje (ícone na mão), só que presa à mão nova ----
  let arma = null;
  if (h.arma && h.arma.fixa) arma = { linhas: h.arma.fixa, x: 0, y: 0, punho: [], tipo: 'fixa', pal: h.arma.pal };
  else if (h.arma) arma = { ...dep.naMao(h.arma.icone, h.arma.tipo, h.arma.id), tipo: h.arma.tipo };
  const arco = arma && arma.tipo.startsWith('arco'), frente = arma && NA_FRENTE.has(arma.tipo);
  // Onde fica a mão que segura a arma e quanto o desenho da arma anda para encostar nela.
  const pose = { f: { e: PARADO.f.e, d: PARADO.f.d }, l: { longe: PARADO.l.longe, perto: PARADO.l.perto } }[v === 'l' ? 'l' : 'f'];
  let dx = 0, dy = 0, bracoArma = v === 'l' ? pose.longe : pose.d;
  if (arco) {
    // Todo arco é segurado no mesmo ponto, qualquer que seja o enfeite dele: a corda fica rente ao corpo (coluna 13) e a mão fecha
    // PEGA_ARCO pixels à frente dela, nas duas linhas do meio. Assim o braço é sempre o mesmo, e o que o arco tem a mais passa da mão.
    const meio = Math.floor(arma.linhas.length / 2), ax = arma.x, ay = arma.y, pega = CORDA_ARCO + PEGA_ARCO, om = bracoArma[0];
    dx = 13 - (ax + CORDA_ARCO); dy = 13 - (ay + meio) + 1;
    bracoArma = [om, [Math.round((om[0] + 18) / 2), 11], [18, 13]];
    arma.punho = [[ax + pega, ay + meio - 1, 's'], [ax + pega + 1, ay + meio - 1, 'S'], [ax + pega, ay + meio, 'S'], [ax + pega + 1, ay + meio, 'S']];
  } else if (arma) {
    const mao = bracoArma[2];
    if (arma.tipo === 'fixa' || frente) { dx = mao[0] - 13 + (frente ? 1 : 0); dy = mao[1] - 9 + (frente ? 1 : 0); }
    else {
      // A mão fecha no cabo: o ponto da pegada vai para o canto de baixo da mão, e o cabo cruza a mão na diagonal.
      const g = pegada(arma.linhas, arma.tipo);
      if (g) { dx = mao[0] - (arma.x + g[0]); dy = mao[1] + 1 - g[1]; arma.punho = [[arma.x + g[0], g[1], 's'], [arma.x + g[0] + 1, g[1], 'S']]; }
      else { dx = mao[0] - 13; dy = mao[1] - (2 + arma.x); }
    }
  }
  // Escudo no ataque: ele e a mão avançam (ou recuam) na direção do alvo.
  if (at && at.empurra && arma) { const e = at.empurra, d = v === 'l' ? [1, 0] : v === 'f' ? [0, 1] : [0, -1], m = bracoArma[2]; dx += d[0] * e; dy += d[1] * e; bracoArma = [bracoArma[0], bracoArma[1], [m[0] + d[0] * e, m[1] + d[1] * e]]; }
  if (at && at.flutua && arma) dy -= at.flutua; // orbe e grimório: a arma sobe da mão
  dy += cai; // a arma acompanha a mão
  const poeArma = () => {
    if (!arma) return;
    const cores = arma.pal || dep.paleta;
    arma.linhas.forEach((r, j) => [...r].forEach((ch, i) => { if (ch === '.' || !cores[ch]) return; const x = arma.x + dx + i; t.poe(X + (espelha ? 15 - x : x), Y + arma.y + dy + j, cores[ch]); }));
  };
  const poePunho = () => { if (arma) for (const [px, py, ch] of arma.punho) { const x = px + dx; t.poe(X + (espelha ? 15 - x : x), Y + py + dy, dep.paleta[ch]); } };
  const roupa = h.robe ? ROBE : ARMADURA, cabeca = CABECA[h.cls] || CABECA.warrior, guerreiro = h.cls === 'warrior', arqueiro = h.cls === 'archer';
  const pernas = juntas ? [...CORPO.l.slice(0, CINTURA), ...PERNAS_JUNTAS.l] : CORPO[v];
  const corpo = () => { camada(pernas, 0, 0, false, true); if (h.botas && !h.robe) peca(juntas ? BOTAS_JUNTAS.l : BOTAS[v], false, true); peca(roupa[v], false, true); if (h.amuleto) peca(AMULETO[v]); peca(cabeca[v]); };

  // ---- conjurar (cartas sem ataque): o braço livre sobe e um brilho acende na mão ----
  const ergueBraco = at && at.braco ? at.braco : 0; // conjurar, e o grimório, que estende a mão livre
  const livreF = ergueBraco ? [[[2, 9], [1, 8], [0, 6]], [[2, 9], [1, 6], [1, 3]]][ergueBraco - 1] : pose.e, livreL = ergueBraco ? [[[6, 9], [9, 9], [11, 8]], [[6, 9], [10, 7], [12, 5]]][ergueBraco - 1] : pose.perto;
  const brilha = (mao) => { if (!at || !at.brilho) return; const [mx, my] = mao, raio = at.brilho;
    for (let k = -raio; k <= raio; k++) for (const [a, b] of [[k, 0], [0, k]]) t.poe(X + mx + a, Y + my - 2 - raio + b, k ? '#f2d230' : '#f4f4f4'); };
  // ---- disparo (arcos e besta): a arma aponta para onde o herói olha; de frente, para baixo; de costas, para cima ----
  const tiro = at && arma && ((arco && mov.ataque.startsWith('arco')) || (arma.tipo === 'besta' && mov.ataque === 'besta'));
  const mira = v === 'l' ? 0 : v === 'f' ? 1 : 2, DIR = [[1, 0], [0, 1], [0, -1]][mira];
  const solto = (x, y, c) => { if (X + x >= 0 && Y + y >= 0 && X + x < QUADRO.w && Y + y < QUADRO.h) t.poe(X + x, Y + y, c); }; // o que já saiu da mão pode passar do quadro
  const seta = (ox, oy, n = 12) => { for (let k = 0; k < n; k++) { const x = ox + DIR[0] * k, y = oy + DIR[1] * k;
    for (const s of [-1, 1]) { const a = x + DIR[1] * s, b = y + DIR[0] * s; if (!t.em(X + a, Y + b)) solto(a, b, CONTORNO); }
    solto(x, y, k < 2 ? '#f4f4f4' : k >= n - 2 ? '#b9bfcc' : '#a8733f'); } };
  const fecha = ([x, y]) => { for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) t.poe(X + x + a, Y + y + b + cai, a || b ? sombra(pal.s) : pal.s); }; // a mão fechada, por cima da arma
  function atira() {
    if (arco) {
      // O arco de hand.js está de pé, com a corda na coluna CORDA_ARCO e a pega em (15, 11). `tr` leva cada ponto dele para o corpo.
      const Hm = [[18, 10], [7, 17], [7, 4]][mira], L = arma.linhas, fio = L[11][CORDA_ARCO], pux = Math.min(at.puxa || 0, mira ? 4 : 9);
      const tr = (i, j) => (mira === 0 ? [Hm[0] + i - 15, Hm[1] + j - 11] : mira === 1 ? [Hm[0] + 12 - j, Hm[1] + i - 15] : [Hm[0] + j - 11, Hm[1] + 16 - i]);
      let topo = 11, base = 11; while (L[topo - 1]?.[CORDA_ARCO] === fio) topo--; while (L[base + 1]?.[CORDA_ARCO] === fio) base++;
      const N = tr(CORDA_ARCO - pux, 11); // onde a corda está presa aos dedos
      const poeArco = () => {
        L.forEach((r, j) => [...r].forEach((ch, i) => { if (ch === '.' || !dep.paleta[ch] || (i === CORDA_ARCO && j >= topo && j <= base)) return; const [x, y] = tr(i, j); t.poe(X + x, Y + y + cai, dep.paleta[ch]); }));
        const corda = (a, b) => { const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1); for (let k = 0; k <= n; k++) t.poe(X + Math.round(a[0] + (b[0] - a[0]) * k / n), Y + Math.round(a[1] + (b[1] - a[1]) * k / n) + cai, dep.paleta[fio] || '#f4f4f4'); };
        corda(tr(CORDA_ARCO, topo), N); corda(N, tr(CORDA_ARCO, base));
        if (at.flecha) seta(N[0], N[1] + cai); else if (at.voa != null) seta(N[0] + DIR[0] * at.voa, N[1] + DIR[1] * at.voa + cai);
      };
      if (mira === 0) { braco([[8, 9], [13, 10], Hm], false); if (arqueiro) peca(ALJAVA.l); corpo(); poeArco(); fecha(Hm); const hx = N[0] - 1; braco([[6, 9], [Math.max(2, hx - 3), 12], [hx, N[1]]]); }
      else if (mira === 1) { if (arqueiro) peca(ALJAVA.f); corpo(); braco([[12, 9], [10, 13], Hm]); braco([[2, 9], [3, 12], [N[0] - 1, N[1] - 1]]); poeArco(); fecha(Hm); fecha([N[0] - 1, N[1] - 1]); }
      else { poeArco(); braco([[2, 9], [3, 7], [4, 5]], false); braco([[12, 9], [11, 7], [10, 5]], false); corpo(); if (arqueiro) peca(ALJAVA.c); }
    } else {
      // Besta: o ícone, que aponta para cima e para a direita, gira até apontar para o alvo; a pega dele vai para a mão.
      const ANG = [Math.PI / 4, 3 * Math.PI / 4, -Math.PI / 4][mira], Hm = [[13, 11], [7, 15], [7, 9]][mira], G = dep.gira(h.arma.icone, ANG), g = pegada(arma.linhas, 'besta') || [8, 8];
      const c = Math.cos(ANG), s = Math.sin(ANG), rx = Math.round(12 + c * (g[0] - 8) - s * (g[1] - 8)), ry = Math.round(12 + s * (g[0] - 8) + c * (g[1] - 8)), rec = at.coice ? 1 : 0;
      const poeBesta = () => { G.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== '.' && dep.paleta[ch]) t.poe(X + Hm[0] + i - rx - DIR[0] * rec, Y + Hm[1] + j - ry - DIR[1] * rec + cai, dep.paleta[ch]); }));
        if (at.voa != null) seta(Hm[0] + DIR[0] * (9 + at.voa), Hm[1] + DIR[1] * (9 + at.voa) + cai, 7); };
      if (mira === 0) { braco([[8, 9], [11, 10], Hm], false); if (arqueiro) peca(ALJAVA.l); corpo(); poeBesta(); fecha(Hm); braco([[6, 9], [8, 11], [10, 12]]); }
      else if (mira === 1) { if (arqueiro) peca(ALJAVA.f); corpo(); braco([[12, 9], [10, 12], [8, 15]]); braco([[2, 9], [4, 12], [6, 15]]); poeBesta(); fecha(Hm); }
      else { poeBesta(); braco([[2, 9], [3, 8], [4, 7]], false); braco([[12, 9], [11, 8], [10, 7]], false); corpo(); if (arqueiro) peca(ALJAVA.c); }
    }
  }

  // ---- golpe (espada, machado, martelo, lança): o braço e a arma giram em volta do ombro; a arma é o ícone girado, preso à mão pela pega ----
  const corte = at && arma && at.w !== undefined && dep.gira && arma.tipo !== 'fixa' && !arco && !frente;
  function golpeia() {
    // De costas o braço da arma é o da esquerda de quem olha e o giro vai por fora do corpo: começa para a esquerda e para baixo, sobe e
    // termina para cima. Assim a arma nunca cruza as costas; no fim, o que passa do ombro fica atrás do corpo.
    const base = [0, 90, -90][mira], rad = (g) => g * Math.PI / 180, ombro = [[7, 9], [12, 9], [2, 9]][mira];
    const passa = [180, 45, 0][mira]; // de lado o golpe desce até o chão; de frente para um pouco depois do alvo; de costas para apontando para cima, ao lado da cabeça
    const fa = rad(base + (at.a > 90 ? at.a : Math.min(at.a, passa))), fw = rad(base + Math.min(at.w, passa)) + Math.PI / 4, r = at.r ?? 5; // acima de 90 o braço está recuado (lança) // o ícone aponta para cima e para a direita: 45 graus a mais
    const mao = [Math.round(ombro[0] + r * Math.cos(fa)), Math.round(ombro[1] + 1 + r * Math.sin(fa))], cot = [Math.round((ombro[0] + mao[0]) / 2), Math.round((ombro[1] + mao[1]) / 2)];
    const G = dep.gira(arma.linhas, fw), g = pegada(arma.linhas, arma.tipo) || [8, 8], c = Math.cos(fw), s = Math.sin(fw);
    const rx = Math.round(12 + c * (g[0] - 8) - s * (g[1] - 8)), ry = Math.round(12 + s * (g[0] - 8) + c * (g[1] - 8));
    const poe = () => G.forEach((linha, j) => [...linha].forEach((ch, i) => { if (ch !== '.' && dep.paleta[ch]) t.poe(X + mao[0] + i - rx, Y + mao[1] + j - ry + cai, dep.paleta[ch]); }));
    // Cajado e varinha: um brilho na ponta, o ponto da arma mais distante da mão na direção em que ela aponta.
    const acende = () => { if (!at.ponta) return; const fi = fw - Math.PI / 4, ux = Math.cos(fi), uy = Math.sin(fi); let longe = -99, px = 0, py = 0;
      G.forEach((linha, j) => [...linha].forEach((ch, i) => { const d = (i - rx) * ux + (j - ry) * uy; if (ch !== '.' && ch !== 'k' && d > longe) { longe = d; px = i; py = j; } }));
      const cx = mao[0] + px - rx, cy = mao[1] + py - ry + cai; for (let k = -at.ponta; k <= at.ponta; k++) for (const [a, b] of [[k, 0], [0, k]]) solto(cx + a, cy + b, k ? '#5ad2ea' : '#f4f4f4'); };
    const outro = [[2, 9], [6, 9], [12, 9]][mira === 1 ? 0 : mira === 0 ? 1 : 2], dedo = at.dedo ? 1 : 0, apoio = () => { if (at.duas) braco([outro, [Math.round((outro[0] + mao[0]) / 2), Math.round((outro[1] + mao[1]) / 2) + 1], [mao[0] + dedo, mao[1] + dedo]]); };
    if (mira === 0) { corpo(); if (guerreiro) peca(ESCUDO.l); apoio(); braco([ombro, cot, mao]); poe(); fecha(mao); }
    else if (mira === 1) { corpo(); if (at.duas) apoio(); else braco(pose.e); if (guerreiro) peca(ESCUDO.f); braco([ombro, cot, mao]); poe(); fecha(mao); }
    else { poe(); if (guerreiro) peca(ESCUDO.c); corpo(); braco([ombro, cot, mao]); if (at.duas) apoio(); else braco(pose.d); }
    acende();
    // Alaúde: a nota sai do instrumento na direção do alvo e sobe.
    if (at.nota) { const n = at.nota, nx = mao[0] + DIR[0] * (6 + 3 * n) + (DIR[0] ? 0 : 4), ny = mao[1] + DIR[1] * (6 + 3 * n) - (DIR[1] ? 0 : 2 + n);
      for (const [a, b] of [[1, 0], [2, 0], [1, 1], [0, 2], [1, 2], [0, 3], [1, 3]]) solto(nx + a, ny + b, a === 2 || b === 1 ? '#f4f4f4' : '#ff9ad0'); }
  }

  if (tiro) atira();
  else if (corte) golpeia();
  else if (v === 'f') {
    if (arqueiro) peca(ALJAVA.f);
    corpo(); brilha(braco(livreF)); if (guerreiro) peca(ESCUDO.f);
    braco(bracoArma); poeArma(); poePunho(); // a arma por cima do braço: no arco, a corda passa na frente dele
  } else if (v === 'l') {
    braco(bracoArma, false); poeArma(); poePunho();
    if (arqueiro) peca(ALJAVA.l);
    corpo(); brilha(braco(livreL)); if (guerreiro) peca(ESCUDO.l);
  } else {
    if (!arco) poeArma(); if (guerreiro) peca(ESCUDO.c);
    corpo(); braco(vira(bracoArma)); if (arco) { poeArma(); poePunho(); } brilha(braco(vira(livreF)));
    if (arqueiro) peca(ALJAVA.c);
  }
  // Orbe e grimório: o brilho em volta do orbe e as páginas do livro virando, por cima de tudo.
  if (at && arma && frente && (at.pulsa || at.paginas)) {
    const larg = arma.linhas[0].length, alt = arma.linhas.length, x0 = arma.x + dx + Math.floor(larg / 2), cx = espelha ? 15 - x0 : x0, topo = arma.y + dy, cy = topo + Math.floor(alt / 2);
    if (at.pulsa) { const d = Math.ceil(Math.max(larg, alt) / 2) + at.pulsa; for (const [a, b] of [[d, 0], [-d, 0], [0, d], [0, -d]]) solto(cx + a, cy + b, '#f4f4f4'); if (at.pulsa > 1) for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) solto(cx + a * (d - 1), cy + b * (d - 1), '#5ad2ea'); }
    if (at.paginas) for (const [a, b] of at.paginas === 1 ? [[-2, -1], [1, -2]] : [[-1, -2], [2, -1]]) solto(cx + a, topo + b, '#f4f4f4');
  }
  return { w: QUADRO.w, h: QUADRO.h, x: X, y: Y, px: t.px, fora: t.fora, corpo: { w: LARGURA, h: ALTURA } }; // fora = pixels que não couberam no quadro
}
