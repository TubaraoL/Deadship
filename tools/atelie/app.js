// Ateliê do Vesbend. O catálogo é montado a partir de window.JOGO (gerado por build.mjs a partir do jogo);
// a bancada cria sprites e itens novos e guarda rascunhos em tools/atelie/rascunhos.json, pelo servidor local (servidor.mjs).
const J = window.JOGO;
const PAL = J.P; // paleta do jogo
const $ = (s, r = document) => r.querySelector(s);

function el(tag, props = {}, ...filhos) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'class') e.className = v;
    else if (k === 'text') e.textContent = v;
    else if (k in e && k !== 'style' && k !== 'role') e[k] = v;
    else e.setAttribute(k, v);
  }
  for (const f of filhos) if (f != null) e.append(f);
  return e;
}

// ---------- Valores espelhados de funções do jogo (draw e mmap), que não são dados soltos ----------
const NOME_COR = { k: 'preto', w: 'branco', s: 'pele', r: 'vermelho', b: 'azul', c: 'ciano', g: 'verde', y: 'amarelo', o: 'laranja', p: 'roxo', d: 'cinza escuro', l: 'cinza claro', n: 'marrom', m: 'rosa' , S: 'pele, sombra', R: 'vermelho, sombra', B: 'azul, sombra', G: 'verde, sombra', Y: 'amarelo, sombra', N: 'madeira, sombra', L: 'metal, sombra', D: 'cinza, sombra', P: 'roxo, sombra', T: 'madeira clara' };
const COR_SALA = { start: '#3f7a46', fight: '#a8322e', double: '#e0752a', shop: '#c9972b', rest: '#3a7fa0', boss: '#4a2a6a', mini: '#8a2f6a' };
const PAPEL = { flank: 'cerca o herói', tank: 'avança e segura a frente', ranged: 'ataca de longe' };
const RARIDADE = { 0: 'de classe', 1: 'comum', 2: 'incomum', 3: 'rara' };
const FAIXAS = { inicial: 'Inicial', intermediario: 'Intermediário', forte: 'Forte', epico: 'Épico' };
const SLOTS = { w: 'Arma', a: 'Armadura', t: 'Amuleto', b: 'Bota' };
const CATEGORIAS = { inimigo: 'Inimigo', miniboss: 'Miniboss', chefe: 'Chefe', objeto: 'Objeto de cenário', arma: 'Peça do herói: arma', armadura: 'Peça do herói: armadura', capacete: 'Peça do herói: capacete', amuleto: 'Peça do herói: amuleto', bota: 'Peça do herói: bota', icone: 'Ícone de item' };
const PECAS = ['arma', 'armadura', 'capacete', 'amuleto', 'bota'];
// Régua de poder tirada dos itens atuais: +1 ATQ = 12 dobrões, +3 vida = 12, +1 redução = 24. Os demais pesos são proposta.
const EFEITOS = [
  { id: 'atk', nome: 'Ataque', peso: 12, desde: 'inicial' },
  { id: 'max', nome: 'Vida máxima', peso: 4, desde: 'inicial' },
  { id: 'red', nome: 'Redução de dano', peso: 24, desde: 'inicial' },
  { id: 'mov', nome: 'Movimento', peso: 24, desde: 'intermediario' },
  { id: 'healKill', nome: 'Cura ao abater', peso: 10, desde: 'intermediario' },
  { id: 'range', nome: 'Alcance', peso: 30, desde: 'forte' },
];
const ORDEM_FAIXA = ['inicial', 'intermediario', 'forte', 'epico'];
const PLURAL_FAIXA = { inicial: 'iniciais', intermediario: 'intermediários', forte: 'fortes', epico: 'épicos' };
const REFERENCIA = { inicial: 'cerca de 1 ponto', intermediario: 'cerca de 2 pontos', forte: 'cerca de 3,5 pontos', epico: 'acima de 4 pontos' };

// ---------- Desenho de sprites ----------
function pinta(canvas, linhas, paleta = PAL, cor) {
  canvas.width = canvas.height = linhas.length;
  const x = canvas.getContext('2d');
  linhas.forEach((linha, j) => [...linha].forEach((ch, i) => { if (paleta[ch]) { x.fillStyle = cor || paleta[ch]; x.fillRect(i, j, 1, 1); } }));
  return canvas;
}
function tela(px, linhas, paleta, cor) {
  const c = el('canvas', { class: 'px' });
  c.style.width = c.style.height = px + 'px';
  return pinta(c, linhas, paleta, cor);
}
function copiaDe(px, origem) { // heroSprite devolve um canvas reaproveitado: copiar na hora
  const c = el('canvas', { class: 'px', width: origem.width, height: origem.height });
  c.style.width = c.style.height = px + 'px';
  c.getContext('2d').drawImage(origem, 0, 0);
  return c;
}
const heroi = (px, classId, eq = {}) => copiaDe(px, J.heroSprite({ classId, eq }));
const palco = (...filhos) => el('div', { class: 'palco' }, ...filhos);
const dl = (pares) => el('dl', {}, ...pares.flatMap(([t, d]) => [el('dt', { text: t }), el('dd', { text: String(d) })]));
function linhaTabela(celulas, tag = 'td') {
  return el('tr', {}, ...celulas.map((c) => (c instanceof Node ? c : el(tag, typeof c === 'object' ? c : { text: String(c) }))));
}

// ---------- Catálogo ----------
function montaResumo() {
  const cartas = Object.values(J.CARDS);
  const dados = [
    [J.CLASS_IDS.length, 'classes'], [Object.values(J.FOES).filter((f) => !f.boss && !f.mini).length, 'inimigos'], [J.MINI_IDS.length, 'minibosses'],
    [Object.values(J.FOES).filter((f) => f.boss).length, 'chefe'], [J.ITEMS.length, 'itens'],
    [cartas.filter((c) => !c.cls).length, 'cartas'], [Object.keys(PAL).length, 'cores'],
  ];
  $('#resumo').replaceChildren(...dados.map(([n, t]) => el('li', {}, el('b', { text: n }), ' ' + t)));
}

function montaPaleta() {
  $('#paletaLista').replaceChildren(...Object.entries(PAL).map(([letra, hex]) => {
    const amostra = el('i'); amostra.style.background = hex;
    return el('div', { class: 'cor' }, amostra, el('span', {}, el('b', { text: letra }), ' ' + (NOME_COR[letra] || ''), el('br'), el('small', { class: 'mono', text: hex })));
  }));
}

function montaClasses() {
  $('#classesLista').replaceChildren(...J.CLASS_IDS.map((id) => {
    const c = J.CLASSES[id];
    return el('article', { class: 'ficha' },
      el('div', { class: 'topo' }, palco(heroi(80, id)), el('div', {}, el('div', { class: 'nome', text: c.n }), el('small', { class: 'mono', text: id }))),
      dl([['Vida', c.hp], ['Ataque', c.atk], ['Movimento', c.mov], ['Alcance', c.range], ['Mana', c.mana]]),
      el('p', {}, el('b', { text: c.skill }), ` (${c.skillCost} MP, ${c.skillRangeText}): ${c.desc}`),
      el('p', { class: 'mu', text: 'Passiva: ' + c.passive }));
  }));
  const opcoes = (slot) => [el('option', { value: '', text: 'Nenhum' }), ...J.ITEMS.filter((i) => i.sl === slot).map((i) => el('option', { value: i.n, text: i.n }))];
  $('#provClasse').replaceChildren(...J.CLASS_IDS.map((id) => el('option', { value: id, text: J.CLASSES[id].n })));
  $('#provArma').replaceChildren(...opcoes('w'));
  $('#provArmadura').replaceChildren(...opcoes('a'));
  $('#provAmuleto').replaceChildren(...opcoes('t'));
  for (const s of ['#provClasse', '#provArma', '#provArmadura', '#provAmuleto']) $(s).addEventListener('change', desenhaProvador);
  desenhaProvador();
}
function desenhaProvador() {
  const eq = {};
  if ($('#provArma').value) eq.w = { n: $('#provArma').value };
  if ($('#provArmadura').value) eq.a = { n: $('#provArmadura').value };
  if ($('#provAmuleto').value) eq.t = { n: $('#provAmuleto').value };
  const destino = $('#provSprite');
  destino.width = destino.height = J.HERO_BODY.length;
  destino.getContext('2d').drawImage(J.heroSprite({ classId: $('#provClasse').value, eq }), 0, 0);
  const camadas = [['Corpo', J.HERO_BODY], ['Bota', J.HERO_BOOTS], ['Armadura', J.HERO_ARMOR], ['Amuleto', J.HERO_AMULET], ['Escudo (só Guerreiro)', J.HERO_SHIELD], ['Capacete', J.HERO_HELMET],
    ...Object.entries(J.HERO_WEAPONS).map(([k, v]) => ['Arma: ' + k, v]), ...Object.entries(J.HERO_GEAR).map(([k, v]) => ['Item por classe: ' + k, v])];
  $('#provCamadas').replaceChildren(...camadas.map(([nome, linhas]) => {
    const c = tela(40, linhas); c.title = nome; c.setAttribute('aria-label', 'Camada ' + nome);
    return palco(c);
  }));
}

function montaInimigos() {
  $('#inimigosLista').replaceChildren(...Object.entries(J.FOES).map(([id, f]) => el('article', { class: 'ficha' },
    el('div', { class: 'topo' },
      palco(tela(80, J.SP[f.s]), tela(30, J.SP[f.s], PAL, '#ffffff'), tela(30, J.SP[f.s], PAL, '#ff4a3a')),
      el('div', {}, el('div', { class: 'nome', text: f.n }), el('small', { class: 'mono', text: id }))),
    f.boss ? el('span', { class: 'selo chefe', text: 'Chefe' }) : f.mini ? el('span', { class: 'selo chefe', text: 'Miniboss' }) : null,
    dl([['Vida', f.mini ? J.CONFIG_MINI[id].hp.join(' → ') : f.hp], ['Ataque', f.mini ? J.CONFIG_MINI[id].atk.join(' → ') : f.atk], ['Movimento', f.mov], ['Alcance', f.rng], ['Dado', 'D' + f.die], ['Ataques por turno', f.attacks || 1], ['Recompensa', f.bounty + ' dobrões'], ['Papel', PAPEL[f.role] || f.role]]),
    el('p', { class: 'mu', text: 'Branco e vermelho são os clarões de quando o inimigo é atingido.' }))));
}

function montaCenario() {
  const itens = [
    ['barril', 'Barril', 'Obstáculo das salas.'], ['mercador', 'Lojista Espectral', 'Vende itens e poções na loja.'],
    ['rede', 'Redes', 'Descanso: recupera 60% da vida, uma vez.'], ['redeU', 'Redes usadas', 'Como as redes ficam depois do descanso.'],
    ['tarq', 'Herói base', 'Molde do herói antes das camadas de classe.'],
    ['bolaFogo', 'Bola de fogo', 'Projétil da Salamandra.'],
    ['mascate', 'Mascate da Mata', 'Loja da ilha.'], ['fogueira', 'Fogueira', 'Descanso da ilha.'], ['fogueiraU', 'Fogueira apagada', 'Depois do descanso.'], ['arvore', 'Árvore', 'Obstáculo da ilha, no lugar do barril.'], ['arvoreF1', 'Árvore começando a queimar', 'A partir de um terço da queimada.'], ['arvoreF2', 'Árvore em chamas', 'A partir de dois terços.'], ['arvoreF3', 'Árvore carbonizada', 'No fim da ilha, a partir de 90%.'],
    ['minsay', 'Feiticeira Minsay', 'A chefe da ilha antes de se transformar na Fênix. Ainda sem uso no jogo.'], ['pena', 'Pena da Fênix', 'O amuleto épico da Fênix e a pena que cai no chão. Ainda sem uso no jogo.'],
    ['fenix', 'Fênix', 'A chefe final, em 32×32: ocupa 4 casas. Ainda sem uso no jogo.'],
    ['retrato', 'Retrato do Capitão', 'O objeto mágico da sala da Fênix, sobre um cavalete. Ainda sem uso no jogo.'],
    ['pocaoVida', 'Poção de Vida', 'Ícone do painel e da loja.'], ['pocaoMana', 'Poção de Mana', 'O mesmo frasco, com o líquido azul.'],
  ];
  $('#cenarioLista').replaceChildren(...itens.map(([id, nome, desc]) => el('article', { class: 'ficha' },
    el('div', { class: 'topo' }, palco(tela(80, J.SP[id])), el('div', {}, el('div', { class: 'nome', text: nome }), el('small', { class: 'mono', text: id }))),
    el('p', { text: desc }))));
}

const efeitoTexto = (m) => Object.entries(m).map(([k, v]) => `+${v} ${J.MK[k] || k}`).join(', ');
function montaItens() {
  const ordem = ['w', 'a', 't'];
  const linhas = [];
  for (const slot of ordem) {
    J.ITEMS.filter((i) => i.sl === slot).sort((a, b) => a.p - b.p).forEach((it, pos) => {
      linhas.push(linhaTabela([{ class: 'ic', text: it.ic }, it.n, J.SLN[it.sl], efeitoTexto(it.m), { class: 'num', text: it.p },
        el('td', {}, el('span', { class: 'selo f' + (pos + 1), text: ['Inicial', 'Intermediário', 'Forte'][pos] || '' }))]));
    });
  }
  $('#itensTabela').replaceChildren(linhaTabela(['', 'Item', 'Tipo', 'Efeito', 'Preço', 'Faixa'], 'th'), ...linhas);
  $('#consumiveisTabela').replaceChildren(linhaTabela(['', 'Item', 'Efeito', 'Preço'], 'th'),
    linhaTabela([{ class: 'ic', text: J.HP_POTION.ic }, J.HP_POTION.n, `Cura ${J.HP_POTION.healPct * 100}% da vida máxima`, { class: 'num', text: J.HP_POTION.p }]),
    linhaTabela([{ class: 'ic', text: J.MP_POTION.ic }, J.MP_POTION.n, `Recupera ${J.MP_POTION.restore} MP`, { class: 'num', text: J.MP_POTION.p }]),
    linhaTabela([{ class: 'ic', text: J.RUM.ic }, J.RUM.n, 'Cura 40% da vida, usada na hora da compra', { class: 'num', text: J.RUM.p }]));
  $('#reliquiasTabela').replaceChildren(linhaTabela(['', 'Relíquia', 'Efeito'], 'th'),
    ...J.RELICS.map((r) => linhaTabela([{ class: 'ic', text: r.i }, r.n, r.d])));
}

function montaCartas() {
  const FAIXA = { inicial: 'inicial', intermediario: 'intermediário', forte: 'forte', epico: 'épico' };
  const ficha = ([id, c]) => el('article', { class: 'ficha' },
    el('div', { class: 'topo' }, el('span', { class: 'mono', text: c.ic, style: 'font-size:26px;color:var(--ac)' }),
      el('div', {}, el('div', { class: 'nome', text: c.n }), el('small', { class: 'mono', text: id }))),
    c.t === 'equip' ? el('span', { class: 'selo faixa-' + c.tier, text: FAIXA[c.tier] })
      : el('span', { class: 'selo f' + (c.rar || 1), text: (c.main ? 'principal' : RARIDADE[c.rar]) + (c.cost != null ? ` · ${c.cost} MP` : '') + (c.cls ? ` · ${J.CLASSES[c.cls].n}` : '') }),
    c.t === 'equip' ? el('p', {}, el('b', { text: 'Bônus: ' }), c.pro, el('br'), el('b', { text: 'Penitência: ' }), c.con) : el('p', { text: c.desc }));
  // Um título que ocupa a largura toda da grade, com uma linha de explicação opcional.
  const titulo = (texto, nota) => el('div', { style: 'grid-column:1/-1;margin-top:10px' }, el('h4', { text: texto, style: 'margin:0 0 2px;color:var(--ac)' }), nota ? el('small', { class: 'mu', text: nota }) : '');
  const todas = Object.entries(J.CARDS), blocos = [];
  // Habilidades: por classe aberta, as cartas base (a principal é a carta de classe) e depois cada subclasse.
  for (const cls of J.OPEN_CLASSES) {
    const C = J.CLASSES[cls];
    blocos.push(titulo(`${C.n} · base`, `Principal: ${C.skill} (${C.skillCost} MP), sempre na mão. As outras são achadas no chão.`));
    blocos.push(...todas.filter(([, c]) => c.of === cls).map(ficha));
    for (const [sid, sub] of Object.entries(J.SUBS).filter(([, x]) => x.cls === cls)) {
      blocos.push(titulo(`${C.n} · ${sub.n}`, `${sub.style} Passiva, ${sub.passive.n}: ${sub.passive.desc}`));
      const dela = todas.filter(([, c]) => c.sub === sid);
      blocos.push(...dela.filter(([, c]) => c.main).map(ficha), ...dela.filter(([, c]) => !c.main).sort((a, b) => a[1].rar - b[1].rar).map(ficha));
    }
  }
  $('#cartasHabilidade').replaceChildren(...blocos);
  // Equipamentos: por faixa.
  const eq = [];
  for (const [faixa, nome] of Object.entries(FAIXA)) {
    const dela = todas.filter(([, c]) => c.t === 'equip' && c.tier === faixa);
    eq.push(titulo(`Faixa ${nome} (${dela.length})`), ...dela.map(ficha));
  }
  $('#cartasEquip').replaceChildren(...eq);
  $('#cartasClasse').replaceChildren(...todas.filter(([, c]) => c.cls).map(ficha));
}

// ---------- Sons: os que esperam aprovação (sons.js) e os que já estão no jogo, tocados pelo sintetizador do jogo ----------
async function montaSons() {
  if (location.protocol === 'file:') { $('#sonsLista').replaceChildren(el('p', { class: 'mu', text: 'Para ouvir os sons, abra o ateliê pelo servidor: npm run atelie.' })); return; }
  const [{ SR, render, soundOf }, { SOUNDS }] = await Promise.all([import('/js/synth.js'), import('/js/data/sounds.js')]), { CANDIDATOS, APROVADOS, LUTA } = window.SONS, GUARDA = 'atelie.sons2';
  let ctx = null, saida = null, celular = false, varia = true, tocando = []; const prontos = {}, onda = {}, achado = (id) => CANDIDATOS.find((s) => s.id === id);
  let escolhas = {}; try { escolhas = JSON.parse(localStorage.getItem(GUARDA) || '{}') || {}; } catch {}
  const junta = (partes) => { const x = new Float32Array(Math.max(...partes.map(([t, b]) => Math.round(t * SR) + b.length))); for (const [t, b, v] of partes) { const D = Math.round(t * SR); for (let i = 0; i < b.length; i++) x[D + i] += b[i] * v; } return x; };
  // Laço sem estalo: o fim passa por cima do começo.
  const emenda = (x, seg) => { const D = Math.round(seg * SR), F = x.length - D, y = x.slice(0, D); for (let i = 0; i < F; i++) { const k = i / F; y[i] = x[i] * Math.sqrt(k) + x[D + i] * Math.sqrt(1 - k); } return y; };
  // Um candidato em partes (disparo e choque, quatro passos) ou um trecho de luta vira um som só.
  const amostras = (id, e = '') => onda[id + e] ||= (() => {
    const s = e && achado(id); if (s && s.trecho) return junta(s.trecho[e].map(([t, som, v = 1]) => [t, amostras(som), v]));
    const r = s ? s.r[e] : SOUNDS[id]; const x = Array.isArray(r) ? junta(r.map((o, i) => [i * (s.passo || 0.26), render(o), 1])) : s ? render(r) : soundOf(r); return s && s.laco ? emenda(x, s.laco) : x;
  })();
  function liga() {
    if (!ctx) {
      ctx = new AudioContext(); saida = ctx.createGain();
      const corta = ctx.createBiquadFilter(), tampa = ctx.createBiquadFilter(); corta.type = 'highpass'; tampa.type = 'lowpass';
      const limite = ctx.createDynamicsCompressor(); limite.threshold.value = -4; limite.knee.value = 4; limite.ratio.value = 12; limite.attack.value = 0.002; limite.release.value = 0.12; // o mesmo limitador do jogo (sound.js): um som alto abaixa os outros
      saida.connect(limite).connect(corta).connect(tampa).connect(ctx.destination);
      saida.filtros = [corta, tampa];
    }
    if (ctx.state !== 'running') ctx.resume();
    saida.gain.value = ($('#sonsVolume').value / 100) ** 2 * 1.6; saida.filtros[0].frequency.value = celular ? 420 : 10; saida.filtros[1].frequency.value = celular ? 9000 : 20000; // o alto-falante do celular quase não tem grave
  }
  function toca(id, e = '', quando = 0, laco = e ? !!achado(id)?.laco : !!SOUNDS[id]?.loop) {
    liga(); const x = amostras(id, e), b = prontos[id + e] ||= (() => { const n = ctx.createBuffer(1, x.length, SR); n.copyToChannel(x, 0); return n; })();
    const f = ctx.createBufferSource(); f.buffer = b; if (varia) f.playbackRate.value = 1 + (Math.random() - 0.5) * 0.12; if (laco) { f.loop = true; f.playbackRate.value = 1; } f.connect(saida); f.start(ctx.currentTime + 0.02 + quando); tocando.push(f); $('#sonsPara').hidden = false; f.onended = () => { tocando = tocando.filter((o) => o !== f); if (!tocando.length) $('#sonsPara').hidden = true; };
  }
  let vez = 0; // muda a cada parada: a sequência do grupo desiste
  const para = () => { vez++; for (const f of tocando) try { f.stop(); } catch {} tocando = []; $('#sonsPara').hidden = true; document.querySelectorAll('#sonsLista article.toca').forEach((a) => a.classList.remove('toca')); };
  function desenha(cv, id, e = '') {
    const x = amostras(id, e), L = cv.width = 240, A = cv.height = 34, cx = cv.getContext('2d'), seg = Math.max(1.8, x.length / SR), passo = SR * seg / L; cx.fillStyle = e && escolhas[id] === e ? '#f2d230' : '#5ae6dc';
    for (let i = 0; i < L; i += 2) { let p = 0; for (let k = Math.floor(i * passo); k < (i + 2) * passo && k < x.length; k += 4) p = Math.max(p, Math.abs(x[k])); const h = Math.round(p * A); if (h) cx.fillRect(i, (A - h) >> 1, 1, h); } // até 1,8 s, todos na mesma escala de tempo; os mais longos ocupam a largura toda
  }
  const botao = (texto, faz, props = {}) => { const b = el('button', { class: 'bt', type: 'button', text: texto, ...props }); b.addEventListener('click', faz); return b; };
  const luta = () => { para(); for (const [t, id] of LUTA) { const e = escolhas[id] || 'A'; if (SOUNDS[id]) toca(id, '', t); else if (achado(id) && e !== 'x') toca(id, e, t); } };
  const GRUPOS = [...new Set(CANDIDATOS.map((s) => s.grupo))], doGrupo = (g) => CANDIDATOS.filter((s) => s.grupo === g), falta = (l) => l.filter((s) => !escolhas[s.id]).length;
  const guarda = () => { try { localStorage.setItem(GUARDA, JSON.stringify(escolhas)); } catch {} };
  const resumo = () => {
    const n = falta(CANDIDATOS); $('#sonsFalta').textContent = n ? `Faltam ${n} de ${CANDIDATOS.length}.` : 'Tudo marcado.';
    $('#sonsResumo').textContent = CANDIDATOS.map((s) => `${s.id}: ${escolhas[s.id] === 'x' ? 'nenhum, refazer' + (escolhas['nota:' + s.id] ? ` (${escolhas['nota:' + s.id]})` : '') : escolhas[s.id] || '—'}`).join('\n'); $('#sonsCopiar').disabled = n === CANDIDATOS.length;
    document.querySelectorAll('[data-falta]').forEach((b) => { const l = doGrupo(b.dataset.falta), k = falta(l); b.textContent = `${b.dataset.nome || ''}${k ? `faltam ${k} de ${l.length}` : 'pronto'}`; });
  };
  // Passa pelas fichas do grupo, uma depois da outra: o que foi marcado ou, sem marca, o A. Dos laços, seis segundos de cada.
  async function tocaGrupo(g) {
    para(); const minha = vez;
    for (const s of doGrupo(g)) {
      const e = escolhas[s.id] || 'A'; if (e === 'x') continue; const cartao = document.getElementById('som-' + s.id); cartao.classList.add('toca'); cartao.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      await new Promise((ok) => setTimeout(ok, 30)); if (minha !== vez) return;
      toca(s.id, e); await new Promise((ok) => setTimeout(ok, s.laco ? 6000 : (amostras(s.id, e).length / SR) * 1000 + 450)); if (minha !== vez) return;
      if (s.laco) { for (const f of tocando) try { f.stop(); } catch {} } cartao.classList.remove('toca');
    }
  }
  $('#sonsLuta').replaceChildren(botao('▶ Ouvir uma luta', luta, { class: 'bt pri' }), botao('■ Parar', para));
  $('#sons').append(botao('■ Parar', para, { id: 'sonsPara', hidden: true }));
  $('#sonsGrupos').replaceChildren(...GRUPOS.filter(Boolean).map((g) => botao('', () => document.getElementById('grupo-' + GRUPOS.indexOf(g)).scrollIntoView({ behavior: 'smooth' }), { 'data-falta': g, 'data-nome': g.replace(/ \(.*/, '') + ': ' })));
  // As ondas são calculadas só quando a ficha chega perto da tela, uma por vez: são centenas de sons.
  const fila = []; let desenhando = false; const proxima = () => { const t = fila.shift(); if (!t) { desenhando = false; return; } desenha(...t); setTimeout(proxima, 8); };
  const vigia = new IntersectionObserver((l) => { for (const { isIntersecting, target } of l) if (isIntersecting) { vigia.unobserve(target); fila.push(target.som); if (!desenhando) { desenhando = true; setTimeout(proxima, 8); } } }, { rootMargin: '300px' });
  $('#sonsLista').replaceChildren(...CANDIDATOS.flatMap((s, i) => {
    const telas = {}, marca = (v) => { escolhas[s.id] = v; guarda(); for (const e in telas) if (onda[s.id + e]) desenha(telas[e], s.id, e); nota.hidden = v !== 'x'; resumo(); };
    const nota = el('input', { type: 'text', placeholder: 'O que incomodou? (opcional)', 'aria-label': 'O que incomodou em ' + s.nome }); nota.value = escolhas['nota:' + s.id] || ''; nota.hidden = escolhas[s.id] !== 'x'; nota.addEventListener('change', () => { escolhas['nota:' + s.id] = nota.value.trim(); guarda(); resumo(); });
    const opcao = (v, texto) => { const i = el('input', { type: 'radio', name: 'som-' + s.id, value: v }); i.checked = escolhas[s.id] === v; i.addEventListener('change', () => marca(v)); return el('label', {}, i, texto); };
    const linha = (e) => { telas[e] = el('canvas', { 'aria-hidden': 'true' }); if (!s.laco) { telas[e].som = [telas[e], s.id, e]; vigia.observe(telas[e]); } return el('div', {}, el('small', { text: s.ideias[e] }), el('div', { class: 'somLinha' }, botao('▶ ' + e, () => { para(); toca(s.id, e); }, { 'aria-label': `Tocar ${s.nome}, ${e}` }), telas[e], opcao(e, 'gostei'))); };
    const novo = s.grupo && s.grupo !== CANDIDATOS[i - 1]?.grupo ? [el('div', { class: 'sonsGrupo', id: 'grupo-' + GRUPOS.indexOf(s.grupo) }, el('h4', { text: s.grupo }), el('small', { 'data-falta': s.grupo }), botao('▶ Tocar o grupo', () => tocaGrupo(s.grupo)), botao('Ficar com o A no que falta', () => { for (const o of doGrupo(s.grupo)) if (!escolhas[o.id]) { const i = document.querySelector(`input[name="som-${o.id}"][value=A]`); i.checked = true; i.dispatchEvent(new Event('change')); } }))] : [];
    return [...novo, el('article', { class: 'ficha', id: 'som-' + s.id }, el('div', {}, el('div', { class: 'nome', text: s.nome }), el('small', { class: 'mono', text: (s.ids || [s.id]).join(' · ') })), el('p', { text: s.quando }), ...Object.keys(s.ideias).map(linha), el('div', { class: 'somLinha' }, el('span'), el('span'), opcao('x', 'nenhum')), nota)];
  }));
  $('#sonsAprovados').replaceChildren(...APROVADOS.filter(([id]) => SOUNDS[id]).map(([id, nome, onde]) => {
    const cv = el('canvas', { 'aria-hidden': 'true' }); if (!SOUNDS[id].loop) { cv.som = [cv, id]; vigia.observe(cv); }
    return el('article', { class: 'ficha' }, el('div', {}, el('div', { class: 'nome', text: nome }), el('small', { text: onde || '' }), el('small', { class: 'mono', text: id })), el('div', { class: 'somLinha' }, botao('▶', () => { para(); toca(id); }, { 'aria-label': `Tocar ${nome} (${id})` }), cv, el('span')));
  }));
  const alterna = (q, faz) => $(q).addEventListener('click', (ev) => { const on = ev.currentTarget.getAttribute('aria-pressed') !== 'true'; ev.currentTarget.setAttribute('aria-pressed', String(on)); faz(on); if (ctx) liga(); });
  alterna('#sonsCelular', (on) => { celular = on; }); alterna('#sonsVaria', (on) => { varia = on; });
  $('#sonsVolume').addEventListener('input', () => { if (ctx) liga(); });
  $('#sonsCopiar').addEventListener('click', async () => { let ok = true; try { await navigator.clipboard.writeText('Sons\n' + $('#sonsResumo').textContent); } catch { ok = false; } $('#sonsCopiado').textContent = ok ? 'Copiado.' : 'Não deu para copiar: selecione o texto acima.'; });
  resumo(); $('#sonsEscolha').hidden = !CANDIDATOS.length; $('#sonsDica').hidden = !CANDIDATOS.length; if (!CANDIDATOS.length) $('#sonsLista').replaceChildren(el('p', { class: 'mu', text: 'Nenhum som à espera agora.' }));
}

// ---------- Em validação: desenhos novos, ainda fora do jogo ----------
const V = window.VALIDACAO;
// Cenário em validação (16×12 casas): animado, com os personagens nos lugares, em tamanho grande e no do celular.
function cartaoCenario(c) {
  const novos = Object.fromEntries(V.desenhos.filter((d) => d.linhas).map((d) => [d.id, d.linhas])); // morador ainda em validação vale mais que o do jogo
  const LARG = 256, ALT = 192, imagem = (src) => { if (!src) return null; const i = new Image(); i.src = src; return i; }, fundo = imagem(c.fundo), mov = imagem(c.mov), frente = imagem(c.frente);
  const atores = c.atores.map((a) => [a, novos[a.quem] ? pinta(document.createElement('canvas'), novos[a.quem]) : J.SP[a.quem] ? pinta(document.createElement('canvas'), J.SP[a.quem]) : copiaDe(16, J.heroSprite({ classId: a.quem, eq: {} }))]);
  const cv = el('canvas', { class: 'px grande', width: LARG * 3, height: ALT * 3, 'aria-label': c.nome }), mini = el('canvas', { class: 'px celular', width: LARG * 3, height: ALT * 3, 'aria-label': c.nome + ', no tamanho do celular' });
  const casas = el('button', { class: 'bt', type: 'button', text: 'Mostrar por onde anda', 'aria-pressed': 'false' });
  casas.addEventListener('click', () => { casas.setAttribute('aria-pressed', String(casas.getAttribute('aria-pressed') !== 'true')); desenha(); });
  const legenda = el('ul', { class: 'legenda' }, ...Object.entries(c.legenda).map(([k, t]) => el('li', { text: `${k}: ${t}` })));
  let f = 0;
  function desenha() {
    if (!fundo.complete || !mov.complete || (frente && !frente.complete)) return;
    const cx = cv.getContext('2d'); cx.setTransform(3, 0, 0, 3, 0, 0); cx.imageSmoothingEnabled = false; cx.drawImage(fundo, 0, 0);
    if (f) cx.drawImage(mov, ((f - 1) % c.colunas) * LARG, Math.floor((f - 1) / c.colunas) * ALT, LARG, ALT, 0, 0, LARG, ALT);
    for (const [a, img] of atores) { if (!a.flat) { cx.fillStyle = 'rgba(18,12,34,.5)'; cx.beginPath(); cx.ellipse(a.x + 8, a.y + 15, 7, 2.6, 0, 0, 7); cx.fill(); } cx.drawImage(img, a.x, a.y, 16, 16); }
    if (frente) cx.drawImage(frente, 0, 0);
    mini.getContext('2d').drawImage(cv, 0, 0);
    if (casas.getAttribute('aria-pressed') === 'true') c.mapa.forEach((linha, y) => [...linha].forEach((ch, x) => { if (ch === '#') return; const letra = ch !== '.';
      cx.fillStyle = letra ? 'rgba(242,210,48,.4)' : 'rgba(90,240,180,.22)'; cx.fillRect(x * 16 + 1, y * 16 + 1, 14, 14); if (letra) { cx.fillStyle = '#0b0b0f'; cx.font = 'bold 10px monospace'; cx.textAlign = 'center'; cx.fillText(ch, x * 16 + 8, y * 16 + 12); } }));
  }
  const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
  for (const i of [fundo, mov, frente]) if (i) i.addEventListener('load', desenha);
  if (!parado) setInterval(() => { f = (f + 1) % c.quadros; desenha(); }, c.ms);
  desenha();
  return el('article', { class: 'cenario' }, el('h3', { text: c.nome }), el('p', { text: c.nota }), cv, el('div', { class: 'linha' }, casas), legenda, el('small', { text: 'No tamanho de um celular:' }), mini);
}
function montaValidacao() {
  $('#validacaoCenarios').replaceChildren(...(V.cenarios || []).map(cartaoCenario));
  const desenhos = V.desenhos.filter((d) => !d.projetil); // projétil em validação aparece na seção Projéteis
  // Sem desenho à espera de aprovação, a seção fica só com o aviso.
  if (!desenhos.length) {
    $('#validacaoTitulo').textContent = 'Em validação' + ((V.cenarios || []).length ? ': ' + V.titulo : '');
    $('#validacaoLista').replaceChildren((V.cenarios || []).length ? '' : el('p', { class: 'mu', text: 'Nada aguardando aprovação. Desenhos novos entram em tools/atelie/validacao.js.' }));
    $('#validacaoPalco').hidden = true;
    return;
  }
  $('#validacaoTitulo').textContent = 'Em validação: ' + V.titulo;
  const claroes = (linhas) => [tela(48, linhas, PAL, '#ffffff'), tela(48, linhas, PAL, '#ff4a3a')];
  $('#validacaoLista').replaceChildren(...desenhos.map((d) => el('article', { class: 'ficha' },
    el('div', {}, el('div', { class: 'nome', text: d.nome }), el('small', { class: 'mono', text: d.id })),
    palco(tela(144, d.linhas), ...claroes(d.linhas)),
    el('p', { text: d.nota }))));
  // Palco: o Guerreiro, um Marujo e os desenhos em validação, sobre o piso, em fileiras de 7.
  const cv = $('#validacaoCena'), cx = cv.getContext('2d'), C = 48, POR_FILEIRA = 7, [m1, m2] = J.SANE.floor;
  const fila = [copiaDe(48, J.heroSprite({ classId: 'warrior', eq: {} })), pinta(document.createElement('canvas'), J.SP.marujo), ...desenhos.map((d) => pinta(document.createElement('canvas'), d.linhas))];
  const fileiras = Math.ceil(fila.length / POR_FILEIRA);
  cv.width = (POR_FILEIRA + 1) * C; cv.height = fileiras * 2 * C;
  cx.imageSmoothingEnabled = false;
  for (let y = 0; y < fileiras * 2; y++) for (let x = 0; x < POR_FILEIRA + 1; x++) for (let r = 0; r < 2; r++) {
    cx.fillStyle = (x * 7 + y * 3 + r) % 2 ? m1 : m2; cx.fillRect(x * C, y * C + r * 24, C, 24);
    cx.fillStyle = 'rgba(0,0,0,.35)'; cx.fillRect(x * C, y * C + r * 24 + 22, C, 2);
  }
  fila.forEach((img, i) => { const x = (i % POR_FILEIRA) * C + C / 2, y = Math.floor(i / POR_FILEIRA) * 2 * C + 24; const s = 48 * img.width / 16; // desenho maior que 16×16 (a Fênix de 32×32) ocupa mais de uma casa
    cx.fillStyle = 'rgba(0,0,0,.35)'; cx.fillRect(x + 10, y + 41, s - 20, 5); cx.drawImage(img, x, s > 48 ? y - 24 : y, s, s); });
}

// ---------- Projéteis: cada ficha mostra o desenho e o voo dele, do atirador ao alvo, com as funções de desenho do jogo ----------
const CASA = 40, TOQUE_MS = 280, CICLO_MS = 1000; // casa e choque no tamanho e no tempo do jogo
const PISOS = { navio: J.SANE.floor, ilha: ['#4f7a3a', '#456c33'] };
// Quem usa além das cartas, que dizem o projétil delas no campo `shot`: [grupo, quem atira, texto].
const BASICO = {
  flecha: ['Arqueiro', 'archer', 'ataque básico'], arpao: ['Guerreiro', 'warrior', 'ataque básico a distância com o Arpão de Baleeiro'], corte: ['Guerreiro', 'warrior', 'ataque básico a distância com outro item ou carta que dê alcance'],
  virote: ['Arqueiro', 'archer', 'ataque básico das bestas'], ondaRemo: ['Guerreiro', 'warrior', 'ataque básico do Remo do Barqueiro'],
  arcano: ['Mago', 'mage', 'ataque básico'], brasa: ['Mago de Fogo', 'mage', 'ataque básico'], cristal: ['Mago de Gelo', 'mage', 'ataque básico'], balaCanhao: ['Inimigos', 'atirador', 'Atirador Caolho'], peixe: ['Inimigos', 'naufragado', 'Naufragado, de longe'], bolaFogo: ['Inimigos', 'salamandra', 'Salamandra'],
};
function projeteis() {
  for (const d of V.desenhos) if (d.projetil) J.SHOTS[d.id] = { n: d.nome, ...d.projetil };
  return Object.entries(J.SHOTS).map(([id, s]) => {
    const novo = V.desenhos.find((d) => d.id === id && d.projetil), cartas = Object.values(J.CARDS).filter((c) => (c.shot || (c.cls && J.CLASSES[c.cls].shot)) === id), c = cartas[0], cls = c && (c.cls || c.of || J.SUBS[c.sub].cls);
    const [grupo, quem] = novo ? ['Em validação', novo.quem || 'archer'] : BASICO[id] || [cls === 'mage' && c.sub ? J.SUBS[c.sub].n : J.CLASSES[cls].n, cls];
    return { id, s, grupo, quem, usa: novo ? novo.nota : [BASICO[id] && BASICO[id][2], ...cartas.map((o) => o.n)].filter(Boolean).join(', ') };
  }).sort((a, b) => ORDEM_TIRO.indexOf(a.grupo) - ORDEM_TIRO.indexOf(b.grupo));
}
const ORDEM_TIRO = ['Arqueiro', 'Guerreiro', 'Mago', 'Mago de Fogo', 'Mago de Gelo', 'Inimigos', 'Em validação'];
function piso(cx, cores) {
  const { width: w, height: h } = cx.canvas, [m1, m2] = cores;
  for (let y = -1; y < h / CASA; y++) for (let x = 0; x < w / CASA; x++) for (let r = 0; r < 2; r++) {
    const Y = h - (y + 1) * CASA + r * 20; cx.fillStyle = (x * 7 + y * 3 + r) % 2 ? m1 : m2; cx.fillRect(x * CASA, Y, CASA, 20); cx.fillStyle = 'rgba(0,0,0,.35)'; cx.fillRect(x * CASA, Y + 18, CASA, 2);
  }
}
function montaProjeteis() {
  const imagem = (linhas) => pinta(document.createElement('canvas'), linhas), corpo = (quem) => (J.CLASSES[quem] ? copiaDe(40, J.heroSprite({ classId: quem, eq: {} })) : imagem(J.SP[quem]));
  const parado = matchMedia('(prefers-reduced-motion: reduce)').matches, vivos = [], marujo = corpo('marujo'), guerreiro = corpo('warrior'), visto = new Set(), olho = new IntersectionObserver((l) => l.forEach((e) => (e.isIntersecting ? visto.add(e.target) : visto.delete(e.target))));
  // Um disparo de `a` a `b`, `ms` depois do começo: o alvo treme quando o projétil chega.
  function cena(cx, d, a, b, ms, alvos) {
    const dur = J.flightMs(Math.hypot(b[0] - a[0], b[1] - a[1]) / CASA, d.s.fall), t = ms - dur;
    piso(cx, PISOS[$('#vooPiso').value]); cx.drawImage(d.atirador, a[0] - 20, a[1] - 20, 40, 40);
    for (const o of alvos) cx.drawImage(d.alvo, o[0] - 20 + (o === b && t > 0 && t < 220 ? Math.sin(t / 12) * 3 * (1 - t / 220) : 0), o[1] - 20, 40, 40);
    J.drawShot(cx, d.id, a, b, ms / dur, ms); J.drawHit(cx, d.id, b, t / TOQUE_MS);
  }
  const lista = projeteis(), fichas = []; let grupo = '';
  for (const d of lista) {
    d.imgs = d.s.frames.map(imagem); d.atirador = corpo(d.quem); d.alvo = J.CLASSES[d.quem] ? marujo : guerreiro;
    if (d.grupo !== grupo) { grupo = d.grupo; fichas.push(el('h3', { text: grupo })); }
    const voo = el('canvas', { class: 'px cena-voo', width: 240, height: 100 }), lado = d.s.frames[0].length, grande = el('canvas', { class: 'px', width: lado, height: lado }); grande.style.width = grande.style.height = '128px';
    const ver = el('button', { class: 'bt', text: 'Ver no tabuleiro' }); ver.addEventListener('click', () => { $('#vooQual').value = d.id; $('#projeteis').scrollIntoView({ behavior: parado ? 'auto' : 'smooth' }); });
    fichas.push(el('article', { class: 'ficha' }, el('div', {}, el('div', { class: 'nome', text: d.s.n }), el('small', { class: 'mono', text: `${d.id} · ${lado}×${lado}${d.imgs.length > 1 ? ` · ${d.imgs.length} quadros` : ''}` })),
      palco(grande, tela(CASA * lado / 16 * (d.s.size || 1), d.s.frames[0])), palco(voo), el('p', { text: d.usa }), ver));
    olho.observe(voo);
    vivos.push([voo, (cx, ms) => { const a = [CASA / 2 + 5, 78], b = [CASA * 5 + 15, 78]; cena(cx, d, a, b, ms, [b]); const g = grande.getContext('2d'); g.clearRect(0, 0, lado, lado); g.drawImage(d.imgs[Math.floor(relogio / 110) % d.imgs.length], 0, 0); }]);
  }
  $('#projeteisLista').replaceChildren(...fichas);
  // Palco grande: o atirador no meio e um alvo de cada lado; atira nos quatro, um por vez.
  $('#vooQual').replaceChildren(...lista.map((d) => el('option', { value: d.id, text: `${d.grupo}: ${d.s.n}` })));
  const alvos = [[260, 140], [140, 260], [20, 140], [140, 20]]; olho.observe($('#vooCena'));
  vivos.push([$('#vooCena'), (cx, ms, volta) => cena(cx, lista.find((d) => d.id === $('#vooQual').value), [140, 140], alvos[volta % 4], ms, alvos)]);
  let relogio = 0, antes = 0;
  const passo = (n) => { relogio += Math.min(60, n - antes) * Number($('#vooRitmo').value); antes = n;
    for (const [c, f] of vivos) if (visto.has(c) || parado) { const cx = c.getContext('2d'); cx.imageSmoothingEnabled = false; f(cx, parado ? 190 : (relogio % CICLO_MS) - 100, Math.floor(relogio / CICLO_MS)); }
    if (!parado) requestAnimationFrame(passo); };
  requestAnimationFrame(passo);
}

// ---------- Maldição do navio (Fase 4) e queimada da ilha (Fase 5A): a mesma sala em cinco pontos do arco, e uma prévia ao vivo ----------
// O tema fica em public/js/theme.js; a moldura expõe setTema(nível, lugar) e capturaTema(nível, lugar) (ver tools/atelie/cena.js).
const TEMAS = [
  { id: 'tema', lugar: 1, pontos: [[0, '0% · navio são'], [0.25, '25%'], [0.5, '50% · névoa leve'], [0.75, '75% · névoa forte e aura'], [1, '100% · sala do chefe']] },
  { id: 'ilha', lugar: 2, pontos: [[0, '0% · ilha sã'], [0.25, '25%'], [0.5, '50% · fumaça e brasas'], [0.75, '75% · fogo forte e cinzas'], [1, '100% · santuário']] },
];
function montaTemas() { TEMAS.forEach(montaTema); }
function montaTema({ id, lugar, pontos }) {
  const q = (nome) => $('#' + id + nome);
  q('Classe').replaceChildren(...J.CLASS_IDS.map((c) => el('option', { value: c, text: J.CLASSES[c].n })));
  q('Classe').value = 'warrior';
  const endereco = () => `cena?cena=${encodeURIComponent(q('Cena').value)}&classe=${encodeURIComponent(q('Classe').value)}&t=${Date.now()}`;
  const nivel = () => Number(q('Nivel').value) / 100;
  // Comparação: uma moldura escondida monta a sala uma vez e é fotografada nos cinco níveis (assim a sala é a mesma).
  function comparacao() {
    const faixa = q('Faixa'), f = el('iframe', { title: 'Sala usada na comparação', style: 'position:fixed;left:-3000px;top:0;width:375px;height:700px;border:0' });
    faixa.replaceChildren(el('p', { class: 'mu', text: 'Montando a comparação…' }));
    const pronto = (e) => {
      if (e.source !== f.contentWindow || !e.data || e.data.tipo !== 'atelie-cena') return;
      removeEventListener('message', pronto);
      faixa.replaceChildren(...pontos.map(([n, nome]) => el('figure', {}, el('figcaption', { text: nome }), el('img', { src: f.contentWindow.capturaTema(n, lugar), alt: 'Tabuleiro em ' + nome }))));
      f.remove();
    };
    addEventListener('message', pronto);
    f.src = endereco();
    document.body.appendChild(f);
  }
  const quadro = q('Quadro');
  const aplica = () => { q('Valor').textContent = Math.round(nivel() * 100) + '%'; if (quadro.contentWindow && quadro.contentWindow.setTema) quadro.contentWindow.setTema(nivel(), lugar); };
  const abre = () => { quadro.src = endereco() + '&tema=' + nivel() + '&lugar=' + lugar; comparacao(); };
  q('Nivel').addEventListener('input', aplica);
  for (const nome of ['Classe', 'Cena']) q(nome).addEventListener('change', abre);
  abre();
}

// ---------- Cenas: as cenas de introdução e de transição, tocadas a partir das folhas de quadros do jogo ----------
// A lista vem de tools/cenas/cenas.json e os quadros, de public/cenas e public/js/data/scene-list.js (os mesmos que o jogo usa).
// Aqui a cena toca sem os atores: o herói e o texto entram no jogo, e dá para ver em "Telas e menus".
async function montaCenas() {
  const lista = $('#cenasLista');
  let cenas = [], dados = null;
  try { cenas = await (await fetch('cenas/cenas.json')).json(); dados = await import('/js/data/scene-list.js'); } catch { /* sem lista: mostra o aviso abaixo */ }
  if (!cenas.length || !dados) return lista.replaceChildren(el('p', { class: 'mu', text: 'Nenhuma cena ainda. Gere com "npm run cenas:jogo".' }));
  const { SCENES, SCENE_W, SCENE_H, SCENE_DELAY } = dados, v = Date.now(); // v evita mostrar uma folha antiga depois de gerar de novo
  lista.replaceChildren(...cenas.filter((c) => SCENES[c.id]).map((c) => {
    const sc = SCENES[c.id], cv = el('canvas', { class: 'anim', width: SCENE_W, height: SCENE_H, 'aria-label': 'Animação da cena: ' + c.nome });
    const cx = cv.getContext('2d'), folha = new Image();
    let f = 0;
    folha.src = `/cenas/${c.id}.png?v=${v}`;
    setInterval(() => {
      if (!folha.complete || !folha.naturalWidth) return;
      cx.drawImage(folha, (f % sc.cols) * SCENE_W, Math.floor(f / sc.cols) * SCENE_H, SCENE_W, SCENE_H, 0, 0, SCENE_W, SCENE_H);
      f = f < sc.n - 1 ? f + 1 : sc.loop;
    }, SCENE_DELAY);
    return el('article', { class: 'cena' },
      el('div', {}, el('div', { class: 'nome', text: c.nome }), el('small', { class: 'mono', text: c.id })),
      cv, el('p', { text: c.nota }), el('p', { class: 'mu', text: c.quadros }),
      el('details', {}, el('summary', { text: 'Folha de quadros' }), el('img', { class: 'folha', src: folha.src, alt: 'Folha de quadros da cena: ' + c.nome, loading: 'lazy' })));
  }));
}

// ---------- Telas e menus: o jogo de verdade numa moldura, colocado na tela escolhida por tools/atelie/cena.js ----------
const TELAS = [
  ['Abertura', 'nick', 'Nick', 'screens/nick.js', 'showNickPrompt'],
  ['Abertura', 'titulo', 'Tela inicial', 'screens/title.js', 'showTitle'],
  ['Abertura', 'titulo-viagem', 'Tela inicial · com viagem', 'screens/title.js', 'showTitle'],
  ['A vila', 'vila-casa', 'Casa do herói', 'vila.js', 'paint'],
  ['A vila', 'vila-praca', 'Praça', 'vila.js', 'paint e actors'],
  ['A vila', 'vila-praca-primeira', 'Praça · primeira visita', 'vila.js', 'goal'],
  ['A vila', 'vila-fantasma', 'Fantasma · qual é o aparelho', 'screens/ghost.js', 'askDevice'],
  ['A vila', 'vila-controles', 'Fantasma · os controles', 'screens/ghost.js', 'startDrill'],
  ['A vila', 'vila-mercado', 'Rua do Mercado', 'vila.js', 'paint e actors'],
  ['A vila', 'vila-bancada', 'Tião Bigorna · a lição', 'screens/vila.js', 'bench'],
  ['A vila', 'vila-patio', 'Pátio de Treino', 'vila.js', 'paint e actors'],
  ['A vila', 'vila-mercado-2', 'Rua do Mercado · depois da ilha', 'vila.js', 'curse'],
  ['A vila', 'vila-patio-2', 'Pátio de Treino · depois da ilha', 'vila.js', 'curse'],
  ['A vila', 'vila-builds', 'General Lisado · montar a build', 'screens/builds.js', 'openBuilds'],
  ['A vila', 'teste-boneco', 'Teste de build · o boneco', 'screens/builds.js', 'testCoach'],
  ['A vila', 'vila-forja', 'Forja do Tião', 'screens/vila.js', 'forge'],
  ['A vila', 'vila-forja-peca', 'Forja · a peça que saiu', 'screens/vila.js', 'bench2'],
  ['A vila', 'vila-cama-pecas', 'Cama · levar peças do baú', 'screens/vila.js', 'packHTML'],
  ['A vila', 'vila-bau-cheio', 'Baú acima do limite', 'screens/vila.js', 'chestHTML'],
  ['Em jogo', 'andar-seguro', 'Andar seguro', 'combat.js', 'safeFloor'],
  ['Em jogo', 'andar-seguro-cama', 'Andar seguro · a cama', 'screens/shop.js', 'interact'],
  ['Em jogo', 'andar-seguro-acordou', 'Acordar por escolha', 'combat.js', 'wake'],
  ['A vila', 'vila-ferreiro', 'Tião Bigorna · perguntas', 'screens/vila.js', 'topics'],
  ['A vila', 'vila-general', 'General Lisado · perguntas', 'screens/vila.js', 'topics'],
  ['A vila', 'vila-classes', 'General Lisado · as classes', 'screens/vila.js', 'classTable'],
  ['A vila', 'vila-maga', 'Casa da Setealém', 'vila.js', 'paint'],
  ['A vila', 'vila-floresta', 'Floresta de Xarompson', 'vila.js', 'escort'],
  ['A vila', 'vila-porto', 'Porto', 'vila.js', 'paint'],
  ['A vila', 'vila-porto-barquinho', 'Porto · depois do Arco 1', 'vila.js', 'mapId'],
  ['A vila', 'vila-praca-1', 'Praça · depois do navio', 'vila.js', 'curse'],
  ['A vila', 'vila-praca-2', 'Praça · depois da ilha', 'vila.js', 'curse'],
  ['A vila', 'vila-casa-2', 'Casa do herói · depois da ilha', 'vila.js', 'curse'],
  ['A vila', 'vila-maga-2', 'Casa da Setealém · depois da ilha', 'vila.js', 'curse'],
  ['A vila', 'vila-porto-2', 'Porto · depois da ilha', 'vila.js', 'curse'],
  ['A vila', 'vila-fala', 'Conversa', 'vila.js', 'talk'],
  ['A vila', 'vila-licao', 'Seu Oscar · primeira compra', 'screens/vila.js', 'lesson'],
  ['A vila', 'vila-provisoes', 'Seu Oscar · provisões', 'screens/vila.js', 'provisions'],
  ['A vila', 'vila-caldeirao', 'Caldeirão da Setealém', 'screens/vila.js', 'cauldron'],
  ['A vila', 'vila-cama', 'Cama · dormir', 'screens/vila.js', 'bed'],
  ['A vila', 'vila-cama-viagem', 'Cama · pesadelo em andamento', 'screens/vila.js', 'bed'],
  ['A vila', 'vila-navio', 'Navio', 'screens/vila.js', 'ship'],
  ['A vila', 'vila-barquinho', 'Barquinho', 'screens/vila.js', 'ship'],
  ['A vila', 'vila-troca', 'Trocar de personagem', 'screens/vila.js', 'heroWindow'],
  ['A vila', 'vila-bau', 'Baú do personagem', 'screens/vila.js', 'chest'],
  ['A vila', 'vila-menu', 'Menu da vila', 'screens/vila.js', 'vilaMenu'],
  ['A vila', 'som', 'Som e volume', 'screens/sound.js', 'openSound'],
  ['A vila', 'ranking', 'Mural do ranking', 'screens/ranking.js', 'openRanking'],
  ['A vila', 'treino', 'Treino', 'training.js', 'coach'],
  ['Em jogo', 'tabuleiro', 'Painel e tabuleiro', 'screens/hud.js e render.js', 'R e draw'],
  ['Em jogo', 'miniboss', 'Sala de miniboss', 'map.js e render.js', 'mk e draw'],
  ['Em jogo', 'miniboss-arcade', 'Arcade · chefe do andar (miniboss)', 'arcade-floors.js e map.js', 'floorBoss e genMap'],
  ['Em jogo', 'chefe-andar-8', 'Arcade · andar 8 (Vesbend + 1)', 'arcade-floors.js e map.js', 'floorBoss e genMap'],
  ['Em jogo', 'chefe-andar-12', 'Arcade · andar 12 (os três guardiões)', 'arcade-floors.js e map.js', 'floorBoss e genMap'],
  ['Em jogo', 'chefe-andar-20', 'Arcade · andar 20 (os quatro)', 'arcade-floors.js e map.js', 'floorBoss e genMap'],
  ['Arcade · a ilha', 'andar-21', 'Andar 21 · sala de combate', 'arcade-floors.js e state.js', 'placeOfFloor e placeOf'],
  ['Arcade · a ilha', 'chefe-andar-21', 'Andar 21 · chefe do andar (XABLAU!!)', 'arcade-floors.js e map.js', 'floorBoss e nextMini'],
  ['Arcade · a ilha', 'chefe-andar-24', 'Andar 24 · a Fênix', 'arcade-floors.js e map.js', 'fenixGrowth e mk'],
  ['Arcade · a ilha', 'chefe-andar-28', 'Andar 28 · a Fênix + 1', 'arcade-floors.js e map.js', 'floorBoss e floorPlan'],
  ['Arcade · a ilha', 'chefe-andar-40', 'Andar 40 · as quatro', 'arcade-floors.js e map.js', 'floorBoss e floorPlan'],
  ['Arcade · a ilha', 'ciclo-fenix', 'Andar concluído · a Fênix', 'combat.js e loot.js', 'cycleDone e grantBossReward'],
  ['Subclasses (Fase 6.5)', 'carrossel', 'Carrossel · classe aberta', 'screens/title.js', 'chooseHero e classInfo'],
  ['Subclasses (Fase 6.5)', 'carrossel-bloqueada', 'Carrossel · classe bloqueada', 'screens/title.js', 'chooseHero e classInfo'],
  ['Subclasses (Fase 6.5)', 'mao-sub', 'Mão · quarto espaço com cadeado', 'screens/deck.js', 'cardsPage'],
  ['Subclasses (Fase 6.5)', 'subclasse', 'Escolha da subclasse', 'screens/subclass.js', 'openSubChoice'],
  ['Subclasses (Fase 6.5)', 'subclasse-escolhida', 'Escolha · uma marcada', 'screens/subclass.js', 'pickSub'],
  ['Subclasses (Fase 6.5)', 'mao-sub-aberta', 'Mão · com a subclasse', 'screens/deck.js', 'cardsPage'],
  ['Subclasses (Fase 6.5)', 'baralho-sub', 'Baralho · com a subclasse', 'screens/deck.js', 'cardsPage'],
  ['Portas', 'portas-navio', 'No navio · dupla, loja, guardião e comum', 'art/doors.js e render.js', 'drawDoor e drawDoors'],
  ['Portas', 'portas-navio-luta', 'No navio · fechadas, durante a luta', 'art/doors.js e render.js', 'drawDoor e drawDoors'],
  ['Portas', 'portas-ilha', 'Na ilha · dupla, loja, guardião e comum', 'art/doors.js e render.js', 'drawDoor e drawDoors'],
  ['Portas', 'portas-ilha-luta', 'Na ilha · fechadas, durante a luta', 'art/doors.js e render.js', 'drawDoor e drawDoors'],
  ['Portas', 'portas-raras', 'Descanso, chefe, trancada e guardião já derrotado', 'art/doors.js e render.js', 'drawDoor e drawDoors'],
  ['Pesadelos unidos', 'sono-cama', '1 · O botão, na janela da cama', 'screens/vila.js', 'bed'],
  ['Pesadelos unidos', 'sono-entrada', '2 · Criar ou entrar na sala', 'screens/dream.js', 'dreamEntry'],
  ['Pesadelos unidos', 'sono-guardado', '3 · A mesma, com um pesadelo guardado', 'screens/dream.js', 'dreamEntry'],
  ['Pesadelos unidos', 'sono-dupla', '4 · Os dois antes de dormir', 'screens/dream.js', 'dreamLobby'],
  ['Pesadelos unidos', 'sono-convidado', '5 · Quem entrou, continuando um guardado', 'screens/dream.js', 'dreamLobby'],
  ['Pesadelos unidos', 'sono-pedido', '6 · O parceiro quer abrir uma porta', 'screens/dream.js', 'askHTML'],
  ['Pesadelos unidos', 'sono-pedi', '7 · Você pediu e espera', 'screens/dream.js', 'askHTML'],
  ['Pesadelos unidos', 'sono-chao', '8 · No chão: o que é do parceiro tem cantos azuis, e o prêmio dele fica apagado', 'render.js', 'corner'],
  ['Pesadelos unidos', 'sono-andar', '9 · Fim do andar, com o parceiro pronto', 'trip.js', 'due'],
  ['Pesadelos unidos', 'sono-sair', '10 · Voltar à vila: chamar para sair', 'screens/menu.js', 'exitRun'],
  ['Pesadelos unidos', 'sono-sair-pedido', '11 · O parceiro quer parar por hoje', 'screens/dream.js', 'askHTML'],
  ['Pesadelos unidos', 'sono-cama-segura', '12 · A cama do andar seguro', 'screens/shop.js', 'interact'],
  ['Pesadelos unidos', 'sono-selo', '13 · Selo da Fênix a dois', 'screens/seal.js', 'syncSeal'],
  ['Pesadelos unidos', 'sono-queda', '14 · A conexão parou', 'screens/duo.js', 'paused'],
  ['Pesadelos unidos', 'sono-encerrar', '15 · Encerrar sem o parceiro', 'screens/dream.js', 'endText'],
  ['Pesadelos unidos', 'sono-guardou', '16 · Pesadelo guardado', 'screens/dream.js', 'dreamOver'],
  ['Pesadelos unidos', 'sono-acordou', '17 · Vocês acordaram', 'screens/dream.js', 'dreamOver'],
  ['Pesadelos unidos', 'sono-caiu', '18 · Os dois caíram', 'screens/dream.js', 'dreamOver'],
  ['Prova em dupla (página de teste)', 'dupla-entrada', '1 · Criar ou entrar na sala', 'screens/duo.js', 'entry'],
  ['Prova em dupla (página de teste)', 'dupla-codigo', '2 · O código para o amigo', 'screens/duo.js', 'create'],
  ['Prova em dupla (página de teste)', 'dupla-sala', '3 · A dupla · quem criou escolhe a luta', 'screens/duo.js', 'lobby'],
  ['Prova em dupla (página de teste)', 'dupla-sala-convidado', '4 · A dupla · quem entrou', 'screens/duo.js', 'lobby'],
  ['Prova em dupla (página de teste)', 'dupla-luta', '5 · Luta · só o parceiro e o aviso da vez', 'screens/duo.js e render.js', 'paintDuo e tagName'],
  ['Prova em dupla (página de teste)', 'dupla-encerrei', '6 · Você encerrou e o parceiro ainda joga', 'screens/duo.js', 'paintDuo'],
  ['Prova em dupla (página de teste)', 'dupla-caido', '7 · O parceiro caiu', 'render.js', 'drawFallen'],
  ['Prova em dupla (página de teste)', 'dupla-espera', '8 · A conexão parou', 'screens/duo.js', 'paused'],
  ['Prova em dupla (página de teste)', 'dupla-fim', '9 · Resultado', 'screens/duo.js', 'result'],
  ['Tabuleiro', 'dados', 'Painel dos dados · uma luta de exemplo em laço', 'rolls.js e art/dice-panel.js', 'showRoll e drawRolls'],
  ['Monstros do navio', 'monstros', 'Habilidades · preso no Barril, Maldição, Puxão avisado, Ratos prestes a se juntar e barril aceso', 'crew.js e render.js', 'crewWarn, drawArea, drawKeg e drawU'],
  ['Monstros do navio', 'monstros-canto', 'Canto da Sereia marcado e o Papagaio por perto', 'crew.js', 'crewWarn e song'],
  ['Monstros da ilha', 'ilha', 'Boitatá e brasas, árvore acordada, Onça de perto e na fumaça, Saci e Curupira', 'isle.js e render.js', 'isleWarn, snakeTurn, drawTail e drawU'],
  ['Monstros da ilha', 'ilha-investida', 'Investida da Mula marcada até a árvore, Colmeia com Vespas e Mãe-do-Ouro, na ilha em chamas', 'isle.js e render.js', 'isleWarn, run e drawArea'],
  ['Monstros do navio', 'monstros-aviso', 'Aviso na primeira vez de cada um', 'crew.js', 'meet'],
  ['Subclasses (Fase 6.5)', 'estados', 'Tabuleiro · lobo, armadilhas, chão marcado e estados', 'render.js', 'drawGroundMarks, stateRow e stateOverlay'],
  ['Subclasses (Fase 6.5)', 'luta-sub', 'Luta · com a subclasse e as cartas dela', 'cards/*.js e pet.js', 'FX e petEnter'],
  ['Subclasses (Fase 6.5)', 'baralho-cheio', 'Baralho · todas as cartas da subclasse', 'screens/deck.js', 'cardsPage'],
  ['Subclasses (Fase 6.5)', 'efeitos-ativos', 'Luta · etiquetas dos efeitos ativos', 'effects.js e screens/hud.js', 'heroEffects e R'],
  ['Subclasses (Fase 6.5)', 'previa-area', 'Luta · prévia de carta em área (Guerreiro)', 'cards/warrior.js e skills.js', 'AREA e previewCells'],
  ['Subclasses (Fase 6.5)', 'previa-area-arqueiro', 'Luta · prévia de carta em área (Arqueiro)', 'cards/archer.js e skills.js', 'AREA e previewCells'],
  ['Subclasses (Fase 6.5)', 'previa-area-mago', 'Luta · prévia de carta em área (Mago)', 'cards/mage.js e skills.js', 'AREA e previewCells'],
  ['Subclasses (Fase 6.5)', 'baralho-epico', 'Baralho · equipamentos épico e forte', 'screens/deck.js e cards.js', 'cardsPage e equipCard'],
  ['Subclasses (Fase 6.5)', 'menu-status-sub', 'Menu · status com a subclasse', 'screens/menu.js', 'menu'],
  ['Em jogo', 'porta-trancada', 'Porta trancada', 'map.js e render.js', 'useDoor e draw'],
  ['Em jogo', 'midna-jato', 'Midna · aviso do jato', 'ai.js e render.js', 'setWarn e draw'],
  ['Em jogo', 'luna-terra', 'Luna · debaixo da terra', 'ai.js e render.js', 'burrow e drawBurrow'],
  ['Em jogo', 'bloqueado', 'Herói bloqueado', 'combat.js e screens/hud.js', 'dodgeOut e R'],
  ['Em jogo', 'console-atacou', 'Console · já atacou e já usou a carta', 'screens/console.js', 'draw'],
  ['Em jogo', 'menu-status', 'Menu · Status', 'screens/menu.js', 'menu'],
  ['Em jogo', 'menu-mensagens', 'Menu · Mensagens', 'screens/menu.js', 'menu'],
  ['Em jogo', 'menu-mapa', 'Menu · Mapa', 'screens/menu.js e render.js', 'menu e fullMapHTML'],
  ['Em jogo', 'mapa', 'Mapa pelo minimapa · História', 'screens/menu.js e render.js', 'openMap e fullMapHTML'],
  ['Em jogo', 'mapa-arcade', 'Mapa pelo minimapa · Arcade', 'screens/menu.js e render.js', 'openMap e fullMapHTML'],
  ['Em jogo', 'equipamentos', 'Equipamentos', 'screens/equip.js', 'eq'],
  ['Em jogo', 'equipamentos-cheio', 'Equipamentos · mochila cheia', 'screens/equip.js', 'equipPage'],
  ['Em jogo', 'equipamentos-luta', 'Equipamentos · em combate', 'screens/equip.js', 'equipPage'],
  ['Em jogo', 'loja', 'Loja', 'screens/shop.js', 'shop'],
  ['Em jogo', 'loja-venda', 'Loja · vender itens', 'screens/shop.js', 'shopPage e sell'],
  ['Em jogo', 'loja-venda-cheia', 'Loja · vender com a mochila cheia', 'screens/shop.js', 'shopPage'],
  ['Em jogo', 'mao-cartas', 'Cartas abaixo do controle', 'screens/hand.js', 'paintHand'],
  ['Em jogo', 'baralho-equip', 'Cartas · equipamentos', 'screens/deck.js', 'cardsPage'],
  ['Em jogo', 'baralho', 'Baralho', 'screens/deck.js', 'cardsPage'],
  ['Em jogo', 'sair', 'Voltar à vila no meio da luta', 'screens/menu.js', 'exitRun'],
  ['Cenas', 'cena-abertura', 'Abertura · os sonhos', 'screens/vila.js e data/cutscenes.js', 'enterVila'],
  ['Cenas', 'cena-maga', 'A Setealém conta do navio', 'screens/vila.js e data/cutscenes.js', 'meetMage'],
  ['Cenas', 'cena-porto', 'Chegada ao porto', 'screens/vila.js e data/cutscenes.js', 'firstPort'],
  ['Cenas', 'cena-amuleto', 'O amuleto traz o herói', 'screens/vila.js e data/cutscenes.js', 'amuletHome'],
  ['Cenas', 'cena-barquinho', 'A ida à ilha no barquinho', 'screens/vila.js e data/cutscenes.js', 'startArc'],
  ['Cenas', 'cena-midna', 'Entrada da Midna', 'screens/cutscene.js', 'playCutscene'],
  ['Cenas', 'cena-nayru', 'Entrada da Nayru', 'screens/cutscene.js', 'playCutscene'],
  ['Cenas', 'cena-luna', 'Entrada da Luna', 'screens/cutscene.js', 'playCutscene'],
  ['Cenas', 'cena-vesbend', 'Entrada do Vesbend', 'screens/cutscene.js e data/cutscenes.js', 'playCutscene'],
  ['Cenas', 'cena-fenix', 'Entrada da Fênix', 'screens/cutscene.js e data/cutscenes.js', 'playCutscene'],
  ['Cenas', 'cena-sub-barbaro', 'Subclasse · Bárbaro', 'screens/subclass.js', 'confirmSub'],
  ['Cenas', 'cena-sub-templario', 'Subclasse · Templário', 'screens/subclass.js', 'confirmSub'],
  ['Cenas', 'cena-sub-cacador', 'Subclasse · Caçador', 'screens/subclass.js', 'confirmSub'],
  ['Cenas', 'cena-sub-patrulheiro', 'Subclasse · Patrulheiro', 'screens/subclass.js', 'confirmSub'],
  ['Cenas', 'cena-sub-fogo', 'Subclasse · Mago de Fogo', 'screens/subclass.js', 'confirmSub'],
  ['Cenas', 'cena-sub-gelo', 'Subclasse · Mago de Gelo', 'screens/subclass.js', 'confirmSub'],
  ['Cenas', 'cena-ilha', 'Transição para a ilha', 'screens/cutscene.js e data/cutscenes.js', 'playCutscene'],
  ['Cenas', 'cena-midna-xablau', 'Entrada da Midna XABLAU!!', 'screens/cutscene.js', 'playCutscene'],
  ['Cenas', 'cena-nayru-xablau', 'Entrada da Nayru XABLAU!!', 'screens/cutscene.js', 'playCutscene'],
  ['Cenas', 'cena-luna-xablau', 'Entrada da Luna XABLAU!!', 'screens/cutscene.js', 'playCutscene'],
  ['Arco 2 · a ilha', 'ilha-combate', 'Sala de combate', 'map.js e story/difficulty.js', 'mk e arcConf'],
  ['Arco 2 · a ilha', 'xablau-mare', 'Midna XABLAU!! · Maré', 'ai.js e areas.js', 'setArea e tideCells'],
  ['Arco 2 · a ilha', 'xablau-rajada', 'Nayru XABLAU!! · Rajada', 'ai.js e areas.js', 'setArea e gustCells'],
  ['Arco 2 · a ilha', 'xablau-tremor', 'Luna XABLAU!! · Tremor', 'ai.js e areas.js', 'burrow e tremorCells'],
  ['Arco 2 · a ilha', 'ilha-loja-aberta', 'Loja do Mascate', 'screens/shop.js', 'shop'],
  ['Arco 2 · a ilha', 'ilha-descanso', 'Fogueira', 'screens/shop.js', 'interact'],
  ['Arco 2 · a ilha', 'ilha-mapa', 'Mapa da ilha', 'render.js', 'fullMapHTML'],
  ['Arco 2 · a ilha', 'fenix-luta', 'Sala da Fênix', 'map.js e ai.js', 'spawn e fenixTurn'],
  ['Arco 2 · a ilha', 'fenix-voo', 'Fênix · voo e sombra do pouso', 'ai.js', 'takeoff e touchdown'],
  ['Arco 2 · a ilha', 'fenix-selo', 'Fênix · Selo', 'fenix.js e screens/seal.js', 'fenixGate e openSealPanel'],
  ['Arco 2 · a ilha', 'fenix-final', 'Fênix · final da história', 'screens/finale.js', 'openFinale'],
  ['Arco 2 · a ilha', 'retrato', 'Retrato do Capitão', 'screens/shop.js', 'interact'],
  ['Arco 2 · a ilha', 'ilha-caiu', 'Você caiu', 'story/run.js', 'storyLose'],
  ['Fim de sala e de viagem', 'nivel', 'Subir de nível', 'level.js', 'showLevelUp'],
  ['Fim de sala e de viagem', 'fim-viagem', 'Fim da viagem', 'combat.js', 'lose'],
  ['Fim de sala e de viagem', 'ciclo', 'Andar concluído · miniboss', 'combat.js e loot.js', 'cycleDone e grantBossReward'],
  ['Fim de sala e de viagem', 'ciclo-vesbend', 'Andar concluído · Vesbend', 'combat.js e loot.js', 'cycleDone e grantBossReward'],
  ['Fim de sala e de viagem', 'ciclo-dobroes', 'Andar concluído · dobrões', 'combat.js e loot.js', 'cycleDone e grantBossReward'],
  ['Fim de sala e de viagem', 'caiu', 'Você caiu', 'story/run.js', 'storyLose'],
  ['Fim de sala e de viagem', 'arco', 'Arco concluído', 'story/run.js', 'storyArcDone'],
].map(([grupo, id, nome, arquivo, funcao]) => ({ grupo, id, nome, arquivo, funcao }));
let telaAtual = 'titulo';
function abreTela(id) {
  telaAtual = id;
  const t = TELAS.find((x) => x.id === id), largura = Number($('#telaLargura').value);
  for (const b of document.querySelectorAll('#telaLista button')) b.setAttribute('aria-pressed', String(b.dataset.tela === id));
  $('#telaNome').textContent = t.nome;
  $('#telaOnde').replaceChildren('Onde fica no código: ', el('span', { class: 'mono', text: `public/js/${t.arquivo}` }), ' · ', el('span', { class: 'mono', text: t.funcao }));
  $('#telaDados').replaceChildren(); $('#telaEstado').textContent = 'Abrindo o jogo…';
  const quadro = $('#telaQuadro');
  quadro.style.width = largura + 'px';
  quadro.src = `cena?cena=${encodeURIComponent(id)}&classe=${encodeURIComponent($('#telaClasse').value)}&t=${Date.now()}`;
}
function montaTelas() {
  $('#telaClasse').replaceChildren(...J.CLASS_IDS.map((id) => el('option', { value: id, text: J.CLASSES[id].n })));
  $('#telaClasse').value = 'warrior';
  const grupos = [...new Set(TELAS.map((t) => t.grupo))];
  $('#telaLista').replaceChildren(...grupos.map((g) => el('div', { class: 'grupo' }, el('small', { text: g }),
    ...TELAS.filter((t) => t.grupo === g).map((t) => { const b = el('button', { class: 'bt', type: 'button', text: t.nome, 'aria-pressed': 'false' }); b.dataset.tela = t.id; b.addEventListener('click', () => abreTela(t.id)); return b; }))));
  for (const s of ['#telaClasse', '#telaLargura']) $(s).addEventListener('change', () => abreTela(telaAtual));
  // O jogo dentro da moldura avisa quando a cena ficou pronta e com que dados ela foi montada.
  addEventListener('message', (e) => {
    if (e.origin !== location.origin || !e.data || e.data.tipo !== 'atelie-cena' || e.data.cena !== telaAtual) return;
    $('#telaEstado').textContent = e.data.erro ? 'A cena deu erro: ' + e.data.erro : 'Dados de exemplo usados nesta tela:';
    $('#telaDados').replaceChildren(...Object.entries(e.data.dados || {}).flatMap(([k, v]) => [el('dt', { text: k }), el('dd', { text: String(v) })]));
  });
  abreTela(telaAtual);
}

// ---------- Mapas ----------
function sorteiaMapa() {
  const { rooms } = J.mapaDeExemplo();
  const cv = $('#mapaCanvas'), cx = cv.getContext('2d'), C = 46, G = 4, M = 6;
  cx.clearRect(0, 0, cv.width, cv.height);
  const pos = (c, r) => [M + c * (C + G), M + r * (C + G)];
  J.TPL.forEach((linha, r) => linha.forEach((existe, c) => {
    if (!existe) return;
    const [x, y] = pos(c, r), sala = rooms[c + ',' + r];
    if (!sala) { cx.strokeStyle = '#3d6670'; cx.setLineDash([4, 4]); cx.strokeRect(x + .5, y + .5, C - 1, C - 1); cx.setLineDash([]); return; }
    cx.fillStyle = '#bfa874';
    for (const [dc, dr] of [[1, 0], [0, 1]]) if (rooms[(c + dc) + ',' + (r + dr)]) cx.fillRect(x + (dc ? C : C / 2 - 4), y + (dr ? C : C / 2 - 4), dc ? G : 8, dr ? G : 8);
    cx.fillStyle = COR_SALA[sala.t]; cx.fillRect(x, y, C, C);
    cx.strokeStyle = '#000'; cx.strokeRect(x + .5, y + .5, C - 1, C - 1);
    if (sala.t === 'boss' || sala.t === 'mini') { cx.fillStyle = '#fff'; cx.font = '22px monospace'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(sala.t === 'boss' ? '☠' : '◆', x + C / 2, y + C / 2 + 1); }
  }));
  const conta = {};
  for (const s of Object.values(rooms)) conta[s.t] = (conta[s.t] || 0) + 1;
  $('#mapaResumo').textContent = `${Object.keys(rooms).length} salas neste sorteio: ` + Object.entries(conta).map(([t, n]) => `${n} ${J.RN[t].toLowerCase()}`).join(', ') + '. O jogo sorteia de 10 a 14.';
}

const hs = (x, y, k) => { let h = (x * 73856093) ^ (y * 19349663) ^ (k * 83492791); h ^= h >>> 13; return h >>> 0; };
function desenhaSala(cv, piso, atores, barris, espinho) {
  const T = 40, W = 7, H = 4, M = 18;
  cv.width = W * T + M * 2; cv.height = H * T + M * 2;
  const cx = cv.getContext('2d'); cx.imageSmoothingEnabled = false;
  cx.fillStyle = '#07121b'; cx.fillRect(0, 0, cv.width, cv.height); cx.translate(M, M);
  for (const [m, cor] of [[18, '#21160f'], [14, '#805b35'], [8, '#2b1b11'], [4, '#0b1218']]) { cx.fillStyle = cor; cx.fillRect(-m, -m, W * T + m * 2, H * T + m * 2); }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const X = x * T, Y = y * T;
    for (let r = 0; r < 2; r++) { cx.fillStyle = hs(x, y, r) % 2 ? piso[0] : piso[1]; cx.fillRect(X, Y + r * 20, T, 20); cx.fillStyle = 'rgba(0,0,0,.35)'; cx.fillRect(X, Y + r * 20 + 18, T, 2); }
    for (let i = 0; i < 4; i++) { const q = hs(x, y, i + 3); cx.fillStyle = 'rgba(0,0,0,.18)'; cx.fillRect(X + (q % 9) * 4, Y + ((q >> 4) % 9) * 4, 8, 2); }
    cx.fillStyle = '#0008'; cx.fillRect(X + 2, Y + 8, 3, 3); cx.fillRect(X + 35, Y + 28, 3, 3);
    cx.fillStyle = 'rgba(0,0,0,.22)'; cx.fillRect(X, Y, T, 1); cx.fillRect(X, Y, 1, T);
  }
  if (espinho) {
    const X = espinho[0] * T, Y = espinho[1] * T;
    cx.fillStyle = 'rgba(0,0,0,.5)'; cx.fillRect(X + 4, Y + 4, T - 8, T - 8); cx.fillStyle = '#a9b3be';
    for (const [px, py] of [[12, 27], [28, 27], [20, 15]]) { cx.beginPath(); cx.moveTo(X + px - 6, Y + py + 7); cx.lineTo(X + px, Y + py - 8); cx.lineTo(X + px + 6, Y + py + 7); cx.closePath(); cx.fill(); }
    cx.strokeStyle = 'rgba(255,70,50,.85)'; cx.lineWidth = 2; cx.strokeRect(X + 3, Y + 3, T - 6, T - 6);
  }
  const barril = pinta(document.createElement('canvas'), J.SP.barril);
  for (const [x, y] of barris) { cx.fillStyle = 'rgba(0,0,0,.3)'; cx.fillRect(x * T + 6, y * T + 34, 28, 4); cx.drawImage(barril, x * T, y * T, T, T); }
  for (const [sprite, x, y] of atores) { cx.fillStyle = 'rgba(0,0,0,.35)'; cx.fillRect(x * T + 8, y * T + 34, 24, 4); cx.drawImage(sprite, x * T, y * T, T, T); }
}
function montaMapas() {
  $('#mapaLegenda').replaceChildren(...Object.entries(COR_SALA).map(([t, cor]) => { const i = el('i'); i.style.background = cor; return el('li', {}, i, J.RN[t]); }));
  $('#mapaSortear').addEventListener('click', sorteiaMapa);
  sorteiaMapa();
  const sp = (k) => pinta(document.createElement('canvas'), J.SP[k]);
  const h = (id) => copiaDe(10, J.heroSprite({ classId: id, eq: {} }));
  const cenas = [
    ['Navio são (começo do arco)', J.SANE.floor, [[h('warrior'), 1, 2], [sp('marujo'), 4, 1], [sp('craca'), 5, 3]], [[3, 0], [2, 3]], [3, 2]],
    ['Meio do caminho', J.SANE.floor.map((c, i) => J.mix(c, J.CURSED.floor[i], 0.5)), [[h('mage'), 1, 1], [sp('canh'), 5, 0], [sp('marujo'), 4, 2]], [[2, 2], [6, 3]], [3, 1]],
    ['Maldição no máximo (' + J.RN.boss + ')', J.CURSED.floor, [[h('assassin'), 1, 2], [sp('capitao'), 4, 1], [sp('marujo'), 5, 3]], [[3, 3]], [2, 0]],
  ];
  $('#salasLista').replaceChildren(...cenas.map(([nome, piso, atores, barris, espinho]) => {
    const cv = el('canvas', { 'aria-label': 'Amostra de sala: ' + nome });
    desenhaSala(cv, piso, atores, barris, espinho);
    return el('figure', {}, cv, el('figcaption', { text: `${nome} · piso ${piso[0]} e ${piso[1]}` }));
  }));
  const C = J.CONFIG_MAP, pct = (v) => (v * 100).toFixed(1).replace('.', ',') + '%';
  $('#regrasTabela').replaceChildren(linhaTabela(['Regra', 'Valor'], 'th'),
    linhaTabela(['Sala de combate', `de ${C.MIN_W}×${C.MIN_H} a ${C.MAX_W}×${C.MAX_H} casas`]),
    linhaTabela(['Sala dupla', `até ${C.DOUBLE_MAX_W}×${C.DOUBLE_MAX_H} casas, ${C.DOUBLE_ROOMS} por mapa, inimigos ×${C.DOUBLE_MULT}`]),
    linhaTabela([J.RN.boss, `de ${C.BOSS_MIN_W}×${C.BOSS_MIN_H} a ${C.BOSS_MAX_W}×${C.BOSS_MAX_H} casas`]),
    linhaTabela(['Entrada', C.QUIET.start.join('×') + ' casas']),
    linhaTabela(['Loja e redes', C.QUIET.shop.join('×') + ' casas']),
    linhaTabela(['Área da sala', `${C.CELLS_PER_ENEMY} casas por inimigo`]),
    linhaTabela(['Inimigos por sala', `a partir de ${C.ENEMY_BASE}, até ${C.ENEMY_MAX} sem a dificuldade dinâmica`]),
    linhaTabela(['Barris', `${pct(C.OBS_PER_CELL[0])} a ${pct(C.OBS_PER_CELL[1])} das casas`]),
    linhaTabela(['Espinhos', `${pct(C.SPIKE_PER_CELL[0])} a ${pct(C.SPIKE_PER_CELL[1])} das casas, ${J.CONFIG_HAZARD.spikeDmg} de dano`]));
}

// ---------- Estado da bancada (o trabalho em andamento fica no localStorage do navegador) ----------
const VAZIO = (n = 16) => Array(n).fill('.'.repeat(n));
const lado = () => estado.sprite.length; // 16 (tamanho do jogo) ou 10 (rascunhos antigos)
const ITEM_VAZIO = () => ({ classe: '', visual: null, nome: '', icone: '', slot: 'w', faixa: 'inicial', efeitos: {}, preco: '', nota: '', linhas: null });
let estado = { sprite: VAZIO(), cor: 'k', ferr: 'lapis', nome: '', categoria: 'inimigo', sobre: 'warrior', idSprite: null, item: ITEM_VAZIO(), idItem: null };
let historico = [];
const spriteValido = (v) => Array.isArray(v) && (v.length === 10 || v.length === 16) && v.every((l) => typeof l === 'string' && l.length === v.length && /^[.a-zA-Z]+$/.test(l));
const nomeCodigo = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[^a-z0-9_]/g, '').slice(0, 24);

// ---------- Bancada: sprite ----------
function desenhaGrade() {
  const cv = $('#grade'), cx = cv.getContext('2d'), N = lado(), C = 320 / N;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const ch = estado.sprite[y][x];
    cx.fillStyle = PAL[ch] || ((x + y) % 2 ? '#111c25' : '#0b1218');
    cx.fillRect(x * C, y * C, C, C);
  }
  cx.strokeStyle = 'rgba(255,255,255,.14)'; cx.lineWidth = 1; cx.beginPath();
  for (let i = 1; i < N; i++) { cx.moveTo(i * C + .5, 0); cx.lineTo(i * C + .5, 320); cx.moveTo(0, i * C + .5); cx.lineTo(320, i * C + .5); }
  cx.stroke();
}
function atualizaSprite() {
  desenhaGrade();
  const s = estado.sprite, peca = PECAS.includes(estado.categoria);
  const novo = lado() === 16, px = novo ? 48 : 40; // 48 px é o tamanho da arte nova no jogo
  const previas = [tela(px, s), tela(px * 2, s), tela(px, s, PAL, '#ffffff'), tela(px, s, PAL, '#ff4a3a')];
  if (peca) {
    if (novo) { // a peça só encaixa no herói do jogo quando tem o tamanho dele
      const c = heroi(96, estado.sobre), x = c.getContext('2d');
      x.drawImage(pinta(document.createElement('canvas'), s), 0, 0);
      previas.push(c);
    }
  }
  $('#spTamanho').value = String(lado());
  $('#spPrevia').replaceChildren(...previas);
  $('#spPreviaLegenda').textContent = 'Tamanho no jogo, ampliado e os dois clarões de dano' + (peca ? '; por último, a peça sobre o herói (só em 16×16).' : '.');
  $('#spSobre').closest('label').hidden = !peca || !novo;
  $('#spCodigo').textContent = `// ${CATEGORIAS[estado.categoria]}\n${nomeCodigo(estado.nome) || 'novo'}:[\n` + s.map((l) => ` "${l}"`).join(',\n') + '\n]';
  guardaEstado();
}
function guardaHistorico() { historico.push(estado.sprite.slice()); if (historico.length > 40) historico.shift(); }
function poePixel(x, y, ch) { const l = estado.sprite[y]; estado.sprite[y] = l.slice(0, x) + ch + l.slice(x + 1); }
function balde(x, y, ch) {
  const alvo = estado.sprite[y][x]; if (alvo === ch) return;
  const fila = [[x, y]];
  while (fila.length) { const [a, b] = fila.pop(); if (a < 0 || b < 0 || a >= lado() || b >= lado() || estado.sprite[b][a] !== alvo) continue; poePixel(a, b, ch); fila.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]); }
}
function ligaGrade() {
  const cv = $('#grade'); let pintando = false;
  const celula = (e) => { const r = cv.getBoundingClientRect(), n = lado(); return [Math.min(n - 1, Math.max(0, Math.floor((e.clientX - r.left) / r.width * n))), Math.min(n - 1, Math.max(0, Math.floor((e.clientY - r.top) / r.height * n)))]; };
  const aplica = (e, primeiro) => {
    const [x, y] = celula(e);
    if (estado.ferr === 'pega') { if (primeiro) { estado.cor = estado.sprite[y][x]; marcaTinta(); defineFerr('lapis'); } return; }
    if (estado.ferr === 'balde') { if (primeiro) balde(x, y, estado.cor); } else poePixel(x, y, estado.cor);
    atualizaSprite();
  };
  cv.addEventListener('pointerdown', (e) => { e.preventDefault(); if (estado.ferr !== 'pega') guardaHistorico(); pintando = true; try { cv.setPointerCapture(e.pointerId); } catch {} aplica(e, true); });
  cv.addEventListener('pointermove', (e) => { if (pintando) aplica(e, false); });
  for (const ev of ['pointerup', 'pointercancel']) cv.addEventListener(ev, () => { pintando = false; });
}
function marcaTinta() { for (const b of $('#tintas').children) b.setAttribute('aria-pressed', String(b.dataset.cor === estado.cor)); }
function defineFerr(f) { estado.ferr = f; for (const b of document.querySelectorAll('[data-ferr]')) b.setAttribute('aria-pressed', String(b.dataset.ferr === f)); }
function carregaSprite(linhas) { guardaHistorico(); estado.sprite = linhas.slice(); atualizaSprite(); }

function montaBancadaSprite() {
  const tintas = [...Object.keys(PAL), '.'];
  const nomeDaCor = (ch) => NOME_COR[ch] || ch;
  $('#tintas').replaceChildren(...tintas.map((ch) => {
    const b = el('button', { type: 'button', text: ch === '.' ? '×' : ch, title: ch === '.' ? 'apagar' : nomeDaCor(ch), 'aria-label': ch === '.' ? 'Apagar (transparente)' : `Cor ${ch}: ${nomeDaCor(ch)}` });
    b.dataset.cor = ch; b.style.background = PAL[ch] || '#0b1218';
    b.addEventListener('click', () => { estado.cor = ch; marcaTinta(); if (estado.ferr === 'pega') defineFerr('lapis'); });
    return b;
  }));
  for (const b of document.querySelectorAll('[data-ferr]')) b.addEventListener('click', () => defineFerr(b.dataset.ferr));
  for (const b of document.querySelectorAll('[data-mover]')) b.addEventListener('click', () => {
    const [dx, dy] = b.dataset.mover.split(',').map(Number); guardaHistorico();
    const novo = VAZIO(lado()).map((_, y) => [...Array(lado())].map((__, x) => (estado.sprite[y - dy] || '')[x - dx] || '.').join(''));
    estado.sprite = novo; atualizaSprite();
  });
  $('#spDesfazer').addEventListener('click', () => { if (historico.length) { estado.sprite = historico.pop(); atualizaSprite(); } });
  $('#spEspelhar').addEventListener('click', () => { guardaHistorico(); estado.sprite = estado.sprite.map((l) => [...l].reverse().join('')); atualizaSprite(); });
  $('#spLimpar').addEventListener('click', () => { guardaHistorico(); estado.sprite = VAZIO(lado()); atualizaSprite(); });
  $('#spTamanho').addEventListener('change', (e) => { const n = Number(e.target.value); if (n !== lado()) { guardaHistorico(); estado.sprite = VAZIO(n); estado.idSprite = null; atualizaSprite(); $('#spEstado').textContent = `Grade de ${n}×${n} em branco. "Desfazer" traz o desenho anterior de volta.`; } });
  const bases = { '': null };
  for (const [k, v] of Object.entries(J.SP)) bases['sprite: ' + k] = v;
  for (const d of V.desenhos) bases['em validação: ' + d.id] = d.linhas || d.projetil.frames[0];
  bases['peça: bota'] = J.HERO_BOOTS; bases['peça: armadura'] = J.HERO_ARMOR; bases['peça: escudo'] = J.HERO_SHIELD; bases['peça: capacete'] = J.HERO_HELMET; bases['peça: amuleto'] = J.HERO_AMULET;
  for (const [k, v] of Object.entries(J.HERO_WEAPONS)) bases['arma: ' + k] = v;
  $('#spBase').replaceChildren(...Object.keys(bases).map((k) => el('option', { value: k, text: k || 'Escolha para copiar…' })));
  $('#spBase').addEventListener('change', (e) => { const v = bases[e.target.value]; if (v) carregaSprite(v); e.target.value = ''; });
  $('#spSobre').replaceChildren(...J.CLASS_IDS.map((id) => el('option', { value: id, text: J.CLASSES[id].n })));
  $('#spNome').addEventListener('input', (e) => { estado.nome = e.target.value; atualizaSprite(); });
  $('#spCategoria').addEventListener('change', (e) => { estado.categoria = e.target.value; atualizaSprite(); });
  $('#spSobre').addEventListener('change', (e) => { estado.sobre = e.target.value; atualizaSprite(); });
  $('#spCopiar').addEventListener('click', () => copia($('#spCodigo'), $('#spEstado')));
  $('#spNovo').addEventListener('click', () => { guardaHistorico(); estado.sprite = VAZIO(lado()); estado.nome = ''; estado.idSprite = null; preencheSprite(); $('#spEstado').textContent = 'Sprite novo em branco.'; });
  $('#spSalvar').addEventListener('click', salvaSprite);
  ligaGrade();
}
function preencheSprite() {
  $('#spNome').value = estado.nome; $('#spCategoria').value = estado.categoria; $('#spSobre').value = estado.sobre;
  marcaTinta(); defineFerr(estado.ferr); atualizaSprite();
}

// ---------- Bancada: item ----------
function calculaItem() {
  const it = estado.item, usados = EFEITOS.filter((e) => Number(it.efeitos[e.id]) > 0);
  const sugerido = usados.reduce((s, e) => s + Number(it.efeitos[e.id]) * e.peso, 0);
  const avisos = [];
  for (const e of usados) if (ORDEM_FAIXA.indexOf(it.faixa) < ORDEM_FAIXA.indexOf(e.desde)) avisos.push(`${e.nome} só entra a partir da faixa ${FAIXAS[e.desde].toLowerCase()}.`);
  const limite = it.faixa === 'inicial' ? 1 : it.faixa === 'epico' ? 3 : 2;
  if (usados.length > limite) avisos.push(`Itens da faixa ${FAIXAS[it.faixa].toLowerCase()} usam até ${limite} efeito${limite > 1 ? 's' : ''}.`);
  return { usados, sugerido, avisos, preco: it.preco === '' ? sugerido : Number(it.preco) };
}
function atualizaItem() {
  const it = estado.item, c = calculaItem();
  const efeitos = c.usados.map((e) => `+${it.efeitos[e.id]} ${e.nome.toLowerCase()}`).join(', ') || 'nenhum ainda';
  $('#itResumo').replaceChildren(...[['Tipo', SLOTS[it.slot]], ['Faixa', FAIXAS[it.faixa]], ['Efeitos', efeitos],
    ['Poder', (c.sugerido / 12).toFixed(1).replace('.', ',') + ' pontos (referência da faixa: ' + REFERENCIA[it.faixa] + ')'],
    ['Preço sugerido', c.sugerido + ' dobrões']].flatMap(([t, d]) => [el('dt', { text: t }), el('dd', { text: d })]));
  $('#itAvisos').textContent = c.avisos.join(' ');
  $('#itPreco').placeholder = String(c.sugerido);
  const m = c.usados.map((e) => `${e.id}:${Number(it.efeitos[e.id])}`).join(',');
  const txt = (s) => String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
  $('#itCodigo').textContent = `{n:'${txt(it.nome || 'Novo item')}',sl:'${it.slot}',ic:'${txt(it.icone || '?')}',m:{${m}},p:${c.preco}} // ${FAIXAS[it.faixa].toLowerCase()}` + (it.nota ? `\n// ${it.nota}` : '');
  if (spriteValido(it.linhas)) $('#itCodigo').textContent += '\n// ícone 10×10: ' + JSON.stringify(it.linhas);
  $('#itIconePrevia').replaceWith(Object.assign(iconeItem(it, 60), { id: 'itIconePrevia' }));
  guardaEstado();
}
function montaBancadaItem() {
  $('#itEfeitos').replaceChildren(...EFEITOS.map((e) => el('label', {}, e.nome, el('input', { id: 'itEf_' + e.id, type: 'number', min: '0', max: '20', step: '1', placeholder: '0' }))));
  const liga = (sel, campo) => $(sel).addEventListener('input', (e) => { estado.item[campo] = e.target.value; atualizaItem(); });
  liga('#itNome', 'nome'); liga('#itIcone', 'icone'); liga('#itSlot', 'slot'); liga('#itFaixa', 'faixa'); liga('#itClasse', 'classe'); liga('#itPreco', 'preco'); liga('#itNota', 'nota');
  for (const e of EFEITOS) $('#itEf_' + e.id).addEventListener('input', (ev) => { const v = Math.max(0, Math.min(20, Math.floor(Number(ev.target.value) || 0))); if (v) estado.item.efeitos[e.id] = v; else delete estado.item.efeitos[e.id]; atualizaItem(); });
  $('#itCopiar').addEventListener('click', () => copia($('#itCodigo'), $('#itEstado')));
  $('#itNovo').addEventListener('click', () => { estado.item = ITEM_VAZIO(); estado.idItem = null; preencheItem(); $('#itEstado').textContent = 'Item novo em branco.'; });
  $('#itSalvar').addEventListener('click', salvaItem);
  $('#itIconeTrazer').addEventListener('click', () => { estado.item.linhas = estado.sprite.slice(); atualizaItem(); $('#itEstado').textContent = 'Ícone trazido da bancada de sprite. Salve o item para guardar.'; });
  $('#itIconeEditar').addEventListener('click', () => {
    if (spriteValido(estado.item.linhas)) { guardaHistorico(); estado.sprite = estado.item.linhas.slice(); estado.categoria = 'icone'; estado.nome = nomeCodigo(estado.item.nome); estado.idSprite = null; preencheSprite(); }
    $('#bancada-sprite').scrollIntoView();
  });
}
function preencheItem() {
  const it = estado.item;
  $('#itNome').value = it.nome; $('#itIcone').value = it.icone; $('#itSlot').value = it.slot; $('#itFaixa').value = it.faixa; $('#itClasse').value = it.classe || ''; $('#itPreco').value = it.preco; $('#itNota').value = it.nota;
  for (const e of EFEITOS) $('#itEf_' + e.id).value = it.efeitos[e.id] || '';
  atualizaItem();
}

async function copia(pre, aviso) {
  try { await navigator.clipboard.writeText(pre.textContent); aviso.textContent = 'Código copiado.'; }
  catch { const r = document.createRange(); r.selectNodeContents(pre); const s = getSelection(); s.removeAllRanges(); s.addRange(r); aviso.textContent = 'Não foi possível copiar sozinho: o código está selecionado, use copiar do teclado.'; }
}

// ---------- Lista de itens e rascunhos (arquivo tools/atelie/rascunhos.json, gravado pelo servidor local) ----------
const API = 'api/rascunhos';
let temServidor = false, salvando = false;
const novoId = () => 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
function podeSalvar(sim) { for (const s of ['#spSalvar', '#itSalvar']) $(s).disabled = !sim; }
async function grava(id, dados, aviso, onde) {
  if (!temServidor || salvando) return null;
  salvando = true; podeSalvar(false); aviso.textContent = 'Salvando…';
  const destino = id || novoId();
  try {
    const r = await fetch(`${API}/${destino}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...dados, atualizadoEm: new Date().toISOString() }) });
    if (!r.ok) throw new Error('falha ' + r.status);
    aviso.textContent = `Salvo ${onde}, em tools/atelie/rascunhos.json.`;
    await carregaRascunhos();
    return destino;
  } catch {
    aviso.textContent = 'Não foi possível salvar. Confira se o ateliê foi aberto com "npm run atelie".';
    return null;
  } finally { salvando = false; podeSalvar(true); }
}
async function salvaSprite() {
  if (!nomeCodigo(estado.nome)) { $('#spEstado').textContent = 'Dê um nome ao sprite antes de salvar.'; $('#spNome').focus(); return; }
  const id = await grava(estado.idSprite, { tipo: 'sprite', nome: nomeCodigo(estado.nome), categoria: estado.categoria, linhas: estado.sprite.slice() }, $('#spEstado'), 'nos rascunhos');
  if (id) { estado.idSprite = id; guardaEstado(); }
}
async function salvaItem() {
  const it = estado.item;
  if (!it.nome.trim()) { $('#itEstado').textContent = 'Dê um nome ao item antes de salvar.'; $('#itNome').focus(); return; }
  const c = calculaItem();
  const id = await grava(estado.idItem, { tipo: 'item', nome: it.nome.trim(), icone: it.icone, slot: it.slot, faixa: it.faixa, ...(it.classe ? { classe: it.classe } : {}), ...(it.visual ? { visual: it.visual } : {}), efeitos: { ...it.efeitos }, preco: c.preco, nota: it.nota, linhas: spriteValido(it.linhas) ? it.linhas.slice() : null }, $('#itEstado'), 'na lista de itens');
  if (id) { estado.idItem = id; guardaEstado(); }
}
const efeitosDoRascunho = (d) => EFEITOS.filter((e) => d.efeitos && Number(d.efeitos[e.id]) > 0).map((e) => `+${Number(d.efeitos[e.id])} ${e.nome.toLowerCase()}`).join(', ') || 'sem efeitos';
// Ícone do item: o desenho em pixel art com o brilho da faixa; sem desenho, cai para o emoji.
function iconeItem(d, px) {
  const faixa = FAIXAS[d.faixa] ? d.faixa : 'inicial';
  return el('div', { class: 'palco brilho-' + faixa }, spriteValido(d.linhas) ? tela(px, d.linhas) : el('span', { class: 'semicone', text: String(d.icone || '?').slice(0, 4) }));
}
function botoesRascunho(id, d, aviso) {
  const sprite = d.tipo === 'sprite' && spriteValido(d.linhas);
  const abrir = el('button', { class: 'bt', type: 'button', text: 'Abrir' });
  const excluir = el('button', { class: 'bt', type: 'button', text: 'Excluir' });
  abrir.addEventListener('click', () => {
    if (sprite) {
      guardaHistorico(); estado.sprite = d.linhas.slice(); estado.nome = String(d.nome || ''); estado.categoria = CATEGORIAS[d.categoria] ? d.categoria : 'inimigo'; estado.idSprite = id;
      preencheSprite(); $('#bancada-sprite').scrollIntoView();
    } else if (d.tipo === 'item') {
      const ef = {}; for (const e of EFEITOS) { const v = Math.floor(Number(d.efeitos && d.efeitos[e.id])); if (v > 0) ef[e.id] = Math.min(20, v); }
      estado.item = { classe: J.OPEN_CLASSES.includes(d.classe) ? d.classe : '', visual: d.visual || null, nome: String(d.nome || ''), icone: String(d.icone || '').slice(0, 4), slot: SLOTS[d.slot] ? d.slot : 'w', faixa: FAIXAS[d.faixa] ? d.faixa : 'inicial', efeitos: ef,
        preco: Number.isFinite(Number(d.preco)) ? String(Number(d.preco)) : '', nota: String(d.nota || ''), linhas: spriteValido(d.linhas) ? d.linhas.slice() : null };
      estado.idItem = id; preencheItem(); $('#bancada-item').scrollIntoView();
    }
  });
  let armado = 0;
  excluir.addEventListener('click', async () => {
    if (Date.now() - armado > 4000) { armado = Date.now(); excluir.textContent = 'Confirmar exclusão'; setTimeout(() => { excluir.textContent = 'Excluir'; }, 4000); return; }
    excluir.disabled = true;
    try {
      const r = await fetch(`${API}/${id}`, { method: 'DELETE' });
      if (!r.ok) throw new Error('falha ' + r.status);
      if (estado.idSprite === id) estado.idSprite = null;
      if (estado.idItem === id) estado.idItem = null;
      await carregaRascunhos();
    } catch { excluir.disabled = false; aviso.textContent = 'Não foi possível excluir agora.'; }
  });
  return el('div', { class: 'linha' }, abrir, excluir);
}
function fichaItem(id, d) {
  const noJogo = J.ITEMS.some((i) => i.n === d.nome);
  return el('article', { class: 'ficha' },
    el('div', { class: 'topo' }, iconeItem(d, 60),
      el('div', {}, el('div', { class: 'nome', text: String(d.nome || 'sem nome').slice(0, 40) }),
        el('span', { class: 'selo faixa-' + (FAIXAS[d.faixa] ? d.faixa : 'inicial'), text: FAIXAS[d.faixa] || 'Inicial' }), noJogo ? el('span', { class: 'selo', text: 'já no jogo' }) : null)),
    el('p', {}, el('b', { text: efeitosDoRascunho(d) }), ` · ${Number(d.preco) || 0} dobrões · ${d.classe ? J.CLASSES[d.classe].n : 'todas as classes'}`),
    d.nota ? el('p', { class: 'mu', text: String(d.nota).slice(0, 200) }) : null,
    botoesRascunho(id, d, $('#itensEstado')));
}
function fichaSprite(id, d) {
  const valido = spriteValido(d.linhas);
  return el('article', { class: 'ficha' },
    el('div', { class: 'topo' }, valido ? palco(tela(60, d.linhas)) : null,
      el('div', {}, el('div', { class: 'nome', text: String(d.nome || 'sem nome').slice(0, 40) }), el('small', { text: CATEGORIAS[d.categoria] || 'Sprite' }))),
    botoesRascunho(id, d, $('#rascEstado')));
}
function montaListaItens(itens) {
  const ordem = (d) => ORDEM_FAIXA.indexOf(FAIXAS[d.faixa] ? d.faixa : 'inicial') * 1000 + (Number(d.preco) || 0);
  const grupos = Object.keys(SLOTS).map((slot) => [slot, itens.filter(([, d]) => (SLOTS[d.slot] ? d.slot : 'w') === slot).sort(([, a], [, b]) => ordem(a) - ordem(b))]).filter(([, g]) => g.length);
  $('#itensLista').replaceChildren(...grupos.map(([slot, g]) => el('div', { class: 'sub' },
    el('h3', { text: `${SLOTS[slot]}s (${g.length})` }), el('div', { class: 'grade' }, ...g.map(([id, d]) => fichaItem(id, d))))));
  const porFaixa = ORDEM_FAIXA.map((f) => [f, itens.filter(([, d]) => d.faixa === f).length]).filter(([, n]) => n);
  $('#itensEstado').textContent = itens.length
    ? `${itens.length} itens na lista: ` + porFaixa.map(([f, n]) => `${n} ${n > 1 ? PLURAL_FAIXA[f] : FAIXAS[f].toLowerCase()}`).join(', ') + '.'
    : 'A lista está vazia. Monte um item na bancada e salve para ele aparecer aqui.';
}
async function carregaRascunhos() {
  const r = await fetch(API, { cache: 'no-store' });
  if (!r.ok) throw new Error('falha ' + r.status);
  const todos = Object.entries(await r.json()).filter(([, d]) => d && typeof d === 'object');
  montaListaItens(todos.filter(([, d]) => d.tipo === 'item'));
  const sprites = todos.filter(([, d]) => d.tipo === 'sprite').sort(([, a], [, b]) => String(b.atualizadoEm || '').localeCompare(String(a.atualizadoEm || '')));
  $('#rascLista').replaceChildren(...sprites.map(([id, d]) => fichaSprite(id, d)));
  $('#rascEstado').textContent = sprites.length ? `${sprites.length} sprite${sprites.length > 1 ? 's' : ''} em rascunho.` : 'Nenhum sprite em rascunho ainda. Desenhe um na bancada e salve para ele aparecer aqui.';
}
async function ligaRascunhos() {
  podeSalvar(false);
  const semServidor = 'Para ver e salvar a lista, abra o ateliê pelo servidor local: rode "npm run atelie" na pasta do projeto. Sem ele, dá para desenhar e copiar o código.';
  const falha = () => { $('#rascEstado').textContent = semServidor; $('#itensEstado').textContent = semServidor; };
  if (location.protocol === 'file:') return falha();
  try { await carregaRascunhos(); temServidor = true; podeSalvar(true); } catch { falha(); }
}

// ---------- Início ----------
function guardaEstado() { try { localStorage.setItem('atelie.estado', JSON.stringify(estado)); } catch {} }
function inicia() {
  let salvo = null;
  try { salvo = JSON.parse(localStorage.getItem('atelie.estado') || 'null'); } catch {}
  if (salvo && typeof salvo === 'object') {
    if (spriteValido(salvo.sprite)) estado.sprite = salvo.sprite.slice();
    for (const k of ['cor', 'ferr', 'nome', 'categoria', 'sobre', 'idSprite', 'idItem']) if (typeof salvo[k] === 'string') estado[k] = salvo[k];
    if (salvo.item && typeof salvo.item === 'object') estado.item = { ...ITEM_VAZIO(), ...salvo.item, efeitos: { ...(salvo.item.efeitos || {}) } };
    if (!spriteValido(estado.item.linhas)) estado.item.linhas = null;
    if (!CATEGORIAS[estado.categoria]) estado.categoria = 'inimigo';
    if (!J.CLASSES[estado.sobre]) estado.sobre = 'warrior';
    if (!(estado.cor in PAL) && estado.cor !== '.') estado.cor = 'k';
    if (!['lapis', 'balde', 'pega'].includes(estado.ferr)) estado.ferr = 'lapis';
  }
  montaResumo(); montaSons(); montaPaleta(); montaValidacao(); montaTemas(); montaCenas(); montaTelas(); montaClasses(); montaInimigos(); montaCenario(); montaProjeteis(); montaItens(); montaCartas(); montaMapas();
  montaBancadaSprite(); montaBancadaItem(); preencheSprite(); preencheItem();
  ligaRascunhos();
}
inicia();
