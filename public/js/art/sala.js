// O cenário das salas das partidas, no estilo da vila (docs/salas-estilo-vila.md): em vez de uma pintura fixa por lugar, a sala é montada com
// as peças de um conjunto (data/sala-kits.js, gerado por tools/salas/salas.mjs), porque as salas têm tamanhos diferentes. Medidas em pontos de
// arte: 16 por casa. Quem escolhe o conjunto é `kitOf`; `planoDaSala` diz que peça vai onde; `pintaSala` desenha uma vez e aplica a luz.
// As duas primeiras são puras: o gerador e os testes usam as mesmas contas do jogo.
import { SALA_KITS } from '../data/sala-kits.js';
import { stageOf } from '../theme.js';

export const PT = 16; // pontos de arte por casa
export const TIPOS_DE_PORTA = ['plain', 'double', 'shop', 'rest', 'mini', 'boss', 'locked']; // todo conjunto traz uma porta para cada tipo de sala, em cada direção
// Pontos animados (chamas e mar): a peça que se mexe traz os outros quadros na folha, como `peça~1` e `peça~2`. `quadro` devolve o recorte do
// quadro k de uma peça; k <= 0, ou peça parada, é o desenho de sempre. As peças da lista `mare` do conjunto (o mar e a beira da Praia) seguem o
// passo do mar, todas no mesmo quadro, para a espuma não quebrar de uma peça para a outra; as demais seguem o passo das chamas.
export const QUADROS = 3;
export const quadro = (pecas, p, k) => (k > 0 && pecas[p + '~' + (k % QUADROS)]) || pecas[p];
const PULSO = [1, 0.7, 1.2]; // a força do halo em cada quadro da chama: alta, baixa, alta e inclinada
const TRECHOS = { 1: ['proa', 'meio', 'popa'], 2: ['praia', 'mata', 'santuario'] };

// Conjunto, versão e tipo de uma sala. `place`: 1 = navio, 2 = ilha; `sec`: o terço do mapa (0, 1 ou 2). A versão acompanha o nível da sala
// (room.look), nos mesmos limiares dos efeitos do tema. `tipo` é a sala especial (loja, descanso, andar seguro ou arena de miniboss), quando o
// conjunto tem algo só dela. O andar seguro do navio é um camarote: usa o conjunto da Popa. Devolve null se o conjunto não existir.
export function kitOf({ mode, place, sec, room }, kits = SALA_KITS) {
  const plan = room.plan || [], navio = (place || 1) === 1;
  const id = mode === 'treino' ? 'patio' : plan.includes('fenix') ? 'altar' : room.t === 'boss' && plan.includes('capitao') ? 'cabine' : room.t === 'safe' && navio ? 'popa' : (TRECHOS[place] || TRECHOS[1])[sec] || null;
  const K = id && kits[id]; if (!K) return null;
  const tipo = room.t === 'shop' || room.t === 'rest' || room.t === 'safe' ? room.t : room.t === 'mini' || room.t === 'boss' ? 'mini' : null; // miniboss que é chefe de andar também luta numa arena
  return { id, v: Math.min(K.v.length - 1, stageOf(room.look || 0)), tipo: tipo && K.especiais && K.especiais[tipo] ? tipo : null };
}

// Semente da sala: a mesma nos dois aparelhos da dupla, sem nada novo no save (viagem, andar e posição no mapa).
export function sementeDaSala(runId, cy, cur) {
  let h = 2166136261; for (const ch of `${runId || ''}|${cy || 0}|${cur || ''}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}
const sorteio = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

// O plano de uma sala de W×H casas: tamanho do desenho, onde fica a casa (0,0) e a lista de peças, na ordem de pintura. Cada item é
// { p, sx, sy, sw, sh, x, y, flip }: o recorte da peça `p` e onde ele cai. `luzes`: { x, y, r, sy, forca, cor, chama }, para `iluminaSala`.
// Enfeite só nas paredes e na margem: dentro da grade entram o piso e as marcas rasas do estrago (rachaduras), que não ocupam casa.
// `bordas`: de que lados a sala está na beira do lugar (no navio, a amurada de cima e o costado de baixo). Nos outros lados ela encosta numa
// sala vizinha, e o que aparece é uma divisória, se o conjunto tiver. `tipo`: a sala especial (`K.especiais`), que pode trocar as lanternas,
// pôr enfeites dela na parede (com prioridade sobre os comuns) e um símbolo no meio do chão.
export const BORDAS = { cima: true, baixo: true };
export function planoDaSala(K, v, W, H, seed = 0, bordas = BORDAS, tipo = null) {
  const V = K.v[v], E = (tipo && K.especiais && K.especiais[tipo]) || {}, lanternas = E.lanternas || V.lanternas, lanternasLado = E.lanternasLado || V.lanternasLado, cima = bordas.cima || !V.pecas.divisa, baixo = bordas.baixo || !V.pecas.divisaB, rnd = sorteio(seed), lado = K.lado * PT, topo = K.topo * PT, w = W * PT + 2 * lado, h = (H + K.topo + K.base) * PT;
  const pecas = [], luzes = [], midX = Math.floor(W / 2), midY = Math.floor(H / 2);
  const tam = (p) => V.pecas[p], poe = (p, x, y, flip) => { const [, , pw, ph] = tam(p); pecas.push({ p, sx: 0, sy: 0, sw: pw, sh: ph, x, y, flip: !!flip }); };
  const ladrilha = (p, x0, y0, bw, bh, ox = 0, oy = 0, flip = false) => { // preenche um retângulo repetindo a peça, a partir de um ponto dela
    const [, , pw, ph] = tam(p), m = (a, n) => ((a % n) + n) % n;
    for (let y = y0, sy = m(oy, ph); y < y0 + bh; y += ph - sy, sy = 0) for (let x = x0, sx = m(ox, pw); x < x0 + bw; x += pw - sx, sx = 0) pecas.push({ p, sx, sy, sw: Math.min(pw - sx, x0 + bw - x), sh: Math.min(ph - sy, y0 + bh - y), x, y, flip });
  };
  const acende = (p, x, y, flip, poca) => { const L = V.luzes[p]; if (!L) return; const lx = x + (flip ? tam(p)[2] - 1 - L.x : L.x), ly = y + L.y; luzes.push({ x: lx, y: ly + poca, r: L.r, sy: 0.75, forca: 1, cor: L.cor }, { x: lx, y: ly, r: 14, sy: 1, forca: 0.5, cor: L.cor, chama: pecas.length - 1 }); }; // a poça no chão e o halo em volta da chama; `chama`: a peça da lanterna, com quem o halo pulsa
  // piso: começa num ponto sorteado do bloco, para as salas não repetirem as mesmas tábuas
  ladrilha('piso', 0, topo, w, H * PT, Math.floor(rnd() * 16) * PT, Math.floor(rnd() * 6) * PT);
  // símbolo da sala especial, no meio do chão
  if (E.chao) { const [, , cw, ch] = tam(E.chao); poe(E.chao, lado + ((W * PT - cw) >> 1), topo + ((H * PT - ch) >> 1)); }
  // rachaduras: a fresta entre as tábuas se abre de um canto de casa ao outro, quase sempre deitada (ao longo das tábuas) e, no máximo uma vez,
  // descendo ou subindo uma casa. Só pelos lados de dentro da sala, e nunca encostada na coluna nem na fileira do meio, que ligam as portas.
  if (V.fenda) { const usados = new Set(), deitada = (c, k) => k >= 1 && k < H && c >= 0 && c < W && c !== midX && k !== midY && k - 1 !== midY && !usados.has('h' + c + ',' + k),
      emPe = (k, r) => k >= 1 && k < W && r >= 0 && r < H && r !== midY && k !== midX && k - 1 !== midX && !usados.has('v' + k + ',' + r);
    for (let n = Math.max(1, Math.round(W * H * V.fenda)), t = 0; n > 0 && t < 40; t++) {
      let cx = 1 + Math.floor(rnd() * (W - 1)), cy = 1 + Math.floor(rnd() * (H - 1)); const dx = rnd() < 0.5 ? -1 : 1, alvo = 2 + Math.floor(rnd() * 3), l = [];
      while (l.length < alvo) { const c = dx > 0 ? cx : cx - 1, dy = rnd() < 0.5 ? -1 : 1, r = dy > 0 ? cy : cy - 1;
        if (rnd() < 0.78 && deitada(c, cy)) { l.push(['h', c, cy, dx]); cx += dx; } else if (l.length && l.every((q) => q[0] === 'h') && emPe(cx, r)) { l.push(['v', cx, r, dy]); cy += dy; } else if (deitada(c, cy)) { l.push(['h', c, cy, dx]); cx += dx; } else break; }
      if (l.length < 2) continue; n--;
      l.forEach(([tipo, a, b2, d], i) => { usados.add(tipo + a + ',' + b2); const solta = i === 0 ? -d : i === l.length - 1 ? d : 0; // de que lado a fresta acaba: -1 no começo da casa, 1 no fim
        if (tipo === 'h') poe(solta ? 'fendaHp' : 'fendaH', lado + a * PT, topo + b2 * PT - 2, solta > 0); else poe(solta < 0 ? 'fendaVc' : solta > 0 ? 'fendaVb' : 'fendaV', lado + a * PT - 2, topo + b2 * PT); }); } }
  // laterais
  if (lado) { ladrilha('lado', 0, topo, lado, H * PT); ladrilha('lado', w - lado, topo, lado, H * PT, 0, 0, true); } // a da direita é o espelho
  // parede do fundo e beirada da frente, de ponta a ponta
  ladrilha(cima ? 'fundo' : 'divisa', 0, 0, w, topo); if (K.base) ladrilha(baixo ? 'borda' : 'divisaB', 0, topo + H * PT, w, K.base * PT);
  // lanternas na parede do fundo: bem espaçadas e longe da porta do meio
  const livre = Array.from({ length: W }, (_, x) => Math.abs(x - midX) > 1), n = Math.max(2, Math.round(W / 4)), lant = (i) => lanternas[i % lanternas.length];
  for (let k = 0; k < n; k++) { let x = Math.min(W - 1, Math.floor((k + 0.5) * W / n)); while (x < W && !livre[x]) x += x < midX ? -1 : 1; if (x < 0 || x >= W || !livre[x]) continue; livre[x] = false; const p = lant(k), px = lado + x * PT; poe(p, px, topo - tam(p)[3]); acende(p, px, topo - tam(p)[3], false, 20); }
  // outros enfeites da parede (os da beira do lugar ou, se o conjunto tiver, os da divisória), onde sobrar lugar: [peça, largura em casas, chance, mínimo]. O mínimo garante que o estrago da versão apareça.
  for (const [p, cw, chance, min = 0] of [...(E.enfeites || []), ...((cima ? V.enfeites : V.enfeitesDivisa) || [])]) { let n = 0; const cabe = (x) => livre.slice(x, x + cw).every(Boolean), poeEm = (x) => { for (let i = 0; i < cw; i++) livre[x + i] = false; poe(p, lado + x * PT, topo - tam(p)[3]); n++; };
    for (let x = 0; x + cw <= W; x++) if (cabe(x) && rnd() < chance) poeEm(x);
    if (n < min) { const vagas = Array.from({ length: W - cw + 1 }, (_, x) => x).filter(cabe); if (vagas.length) poeEm(vagas[Math.floor(rnd() * vagas.length)]); } }
  // lanternas nas laterais, fora da altura das portas de lado
  if (lado && lanternasLado) { const linhas = [midY - 2, Math.min(H - 1, midY + 3)].filter((r, i) => r >= 1 && r < H && (i ? r - 1 > midY : true)); let k = 0;
    for (const r of linhas) for (const dir of [0, 1]) { const p = lanternasLado[k++ % lanternasLado.length], x = dir ? w - lado : 0, y = topo + (r + 1) * PT - tam(p)[3]; poe(p, x, y, dir); acende(p, x, y, dir, 10); } }
  return { w, h, ox: lado, oy: topo, W, H, pecas, luzes, marca: V.marca, bordas: { cima, baixo } };
}

// A luz das lanternas, em faixas com pontilhado só na emenda (a mesma receita do `ilumina` do gerador da vila). As peças já vêm com a
// luz ambiente da versão; aqui cada lanterna só soma a sua. `dados`: RGBA do desenho inteiro. Pontos transparentes ficam como estão.
const BT = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((b) => (b + 0.5) / 16), FAIXAS = 9;
export function iluminaSala(dados, w, h, luzes) {
  for (const l of luzes) {
    const sy = l.sy ?? 0.75, x0 = Math.max(0, Math.floor(l.x - l.r)), x1 = Math.min(w - 1, Math.ceil(l.x + l.r)), y0 = Math.max(0, Math.floor(l.y - l.r * sy)), y1 = Math.min(h - 1, Math.ceil(l.y + l.r * sy));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = (y * w + x) * 4; if (!dados[i + 3]) continue;
      const d = Math.hypot(x - l.x, (y - l.y) / sy) / l.r; if (d >= 1) continue;
      const f = Math.min(1, (1 - d) ** 1.4) * (FAIXAS - 1), k = Math.floor(f), fr = f - k, t = Math.min(1, Math.max(0, (fr - 0.5) / 0.4 + 0.5));
      const u = Math.min(FAIXAS - 1, k + (BT[((y & 3) << 2) | (x & 3)] < t ? 1 : 0)) / (FAIXAS - 1) * (l.forca ?? 1);
      for (let c = 0; c < 3; c++) dados[i + c] = Math.min(255, dados[i + c] * (1 + l.cor[c] * u));
    }
  }
}

// Marcas da grade: uma cruzinha clara em cada canto de casa, com um ponto de sombra embaixo. Devolve [x, y, claro] em pontos do desenho.
export function marcasDaGrade(plano) {
  const l = [];
  for (let y = 0; y <= plano.H; y++) for (let x = 0; x <= plano.W; x++) { const px = plano.ox + x * PT, py = plano.oy + y * PT;
    for (let d = -2; d <= 2; d++) { if (x + (d < 0 ? -1 : 0) >= 0 && x + (d > 0 ? 1 : 0) <= plano.W) l.push([px + d, py, 1]); if (d && y + (d < 0 ? -1 : 0) >= 0 && y + (d > 0 ? 1 : 0) <= plano.H) l.push([px, py + d, 1]); }
    l.push([px + 1, py + 1, 0]); }
  return l;
}

// ---- no navegador ----
const folhas = {}, pintadas = new Map();
// A folha de um conjunto e versão. Enquanto não carrega devolve null; `pronto` é chamado quando chegar.
export function folhaDaSala(id, v, pronto) {
  const k = id + '-' + v, f = folhas[k] || (folhas[k] = { img: Object.assign(new Image(), { src: `/salas/${k}.png` }), ok: false });
  if (!f.ok && !f.ouve) { f.ouve = true; f.img.addEventListener('load', () => { f.ok = true; if (pronto) pronto(); }); }
  return f.ok ? f.img : null;
}
// Desenha a sala num canvas fora da tela e guarda (as últimas 6). Devolve { fundo, quadro, plano, … } ou null, se a folha ainda não chegou.
// `fundo` é a sala parada; `quadro(k, m)` é a sala no passo k das chamas e no quadro m do mar (cada combinação pintada só quando é pedida):
// as chamas trocam de quadro, cada uma a partir de um ponto diferente, para não baterem juntas, e o halo de cada lanterna pulsa com a chama
// dela; as peças do mar vão todas para o quadro m. Com k < 0, ou em sala sem peça animada, devolve `fundo`.
export function pintaSala(id, v, W, H, seed, pronto, bordas = BORDAS, tipo = null) {
  const key = [id, v, W, H, seed, +bordas.cima, +bordas.baixo, tipo].join(), tem = pintadas.get(key); if (tem) return tem;
  const img = folhaDaSala(id, v, pronto); if (!img) return null;
  const K = SALA_KITS[id], pecas = K.v[v].pecas, plano = planoDaSala(K, v, W, H, seed, bordas, tipo), vivos = {}, mare = K.mare || [];
  const pinta = (k, m = 0) => { const c = document.createElement('canvas'); c.width = plano.w; c.height = plano.h;
    const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false;
    plano.pecas.forEach((o, j) => { const [rx, ry] = k < 0 ? pecas[o.p] : mare.includes(o.p) ? quadro(pecas, o.p, m) : quadro(pecas, o.p, QUADROS + k + j);
      if (o.flip) { g.save(); g.translate(o.x + o.sw, o.y); g.scale(-1, 1); g.drawImage(img, rx + o.sx, ry + o.sy, o.sw, o.sh, 0, 0, o.sw, o.sh); g.restore(); }
      else g.drawImage(img, rx + o.sx, ry + o.sy, o.sw, o.sh, o.x, o.y, o.sw, o.sh); });
    const [claro, sombra] = plano.marca; for (const [x, y, m] of marcasDaGrade(plano)) { g.fillStyle = m ? claro : sombra; g.fillRect(x, y, 1, 1); }
    const luzes = k < 0 ? plano.luzes : plano.luzes.map((l) => (l.chama == null ? l : { ...l, forca: l.forca * PULSO[(k + l.chama) % QUADROS] })); // o halo acompanha o quadro da sua lanterna; a poça no chão não muda
    const d = g.getImageData(0, 0, c.width, c.height); iluminaSala(d.data, c.width, c.height, luzes); g.putImageData(d, 0, 0); return c; };
  const sala = { fundo: pinta(-1), plano, img, pecas, kit: K, v: K.v[v], vivo: plano.pecas.some((o) => pecas[o.p + '~1']),
    quadro: (k, m = 0) => { if (k < 0 || !sala.vivo) return sala.fundo; const q = k % QUADROS, n = plano.pecas.some((o) => mare.includes(o.p)) ? m % QUADROS : 0; return vivos[q + ',' + n] || (vivos[q + ',' + n] = pinta(q, n)); } };
  pintadas.set(key, sala); if (pintadas.size > 6) pintadas.delete(pintadas.keys().next().value);
  return sala;
}
// A sobra do quadro, em volta da sala: do ponto (x0, y0) ao (x1, y1) do desenho dela, pintada no canvas `c`. O fundo do conjunto cobre tudo;
// se a sala é um trecho de algo comprido (`corre`), o piso e as paredes seguem de ponta a ponta, no escuro. Do lado em que a sala está na
// beira aparece o fundo (o mar); dos outros, o piso continua até o fim do quadro. `k`: o quadro do mar, para as peças que o seguem (`mare`).
export function pintaSobra(sala, c, x0, y0, x1, y1, k = 0) {
  const { kit: K, plano: P, img, pecas } = sala, w = x1 - x0, h = y1 - y0; c.width = w; c.height = h;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  const repete = (ctx, p, ya, yb) => { const [rx, ry, pw, ph] = quadro(pecas, p, (K.mare || []).includes(p) ? k : 0), a = Math.max(ya, y0), b = Math.min(yb, y1); if (b <= a) return;
    ctx.save(); ctx.beginPath(); ctx.rect(0, a - y0, w, b - a); ctx.clip();
    for (let y = ya; y < b; y += ph) for (let x = Math.floor(x0 / pw) * pw; x < x1; x += pw) ctx.drawImage(img, rx, ry, pw, ph, x - x0, y - y0, pw, ph);
    ctx.restore(); };
  const fh = pecas[K.sobra.fundo][3]; repete(g, K.sobra.fundo, Math.floor(y0 / fh) * fh, y1);
  if (K.sobra.corre) { const s = document.createElement('canvas'); s.width = w; s.height = h; const sg = s.getContext('2d'); sg.imageSmoothingEnabled = false;
    const { cima, baixo } = P.bordas, ph = pecas.piso[3], chao = P.oy + P.H * PT;
    repete(sg, 'piso', cima ? P.oy : P.oy - Math.ceil((P.oy - y0) / ph) * ph, baixo ? chao : y1);
    repete(sg, cima ? 'fundo' : 'divisa', 0, P.oy); if (K.base) repete(sg, baixo ? 'borda' : 'divisaB', chao, P.h);
    sg.globalCompositeOperation = 'source-atop'; sg.fillStyle = `rgba(8,5,14,${K.sobra.escuro})`; sg.fillRect(0, 0, w, h); g.drawImage(s, 0, 0); }
}
