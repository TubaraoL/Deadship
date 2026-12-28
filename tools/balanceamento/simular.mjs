// Balanceamento por simulação. Uso e leitura das notas: docs/guias/1-balanceamento-de-classes.md.
//   npm run balancear -- classe todas | archer | cacador,patrulheiro    nota de 0 a 100 por classe ou subclasse
//   npm run balancear -- cartas patrulheiro                             quanto cada carta da classe rende
//   npm run balancear -- item "Cutelo do Capitão"                       nota de um item (do jogo ou rascunho do ateliê)
//   npm run balancear -- inimigo diabrete                               nota de um inimigo, miniboss ou chefe
//   npm run balancear -- viagem historia | arcade                       a viagem inteira: em quantas se passa cada arco, ou até que andar se chega
//                                                                       com --melhorias, o Arcade começa com o caldeirão da vila completo;
//                                                                       com --pecas inicial | intermediario | forte, com quatro peças da forja
//   npm run balancear -- ver cacador --etapa ilha --prova chefe         uma luta, turno a turno
//   npm run balancear -- referencia classes | itens | inimigos          mede a régua; só grava com --gravar. Em itens, --faixa, --espaco w e
//                                                                       --classe archer medem só uma parte (as armas são muitas)
// Opções: --etapa, --prova, --passos N (lutas por medida), --semente N, --mao a,b, --equip carta, --ajuste "CONFIG_PET.atk=6" (repetível)
import { fork } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { cpus } from 'node:os';
import { fileURLToPath } from 'node:url';

// A força multiplica a vida E o dano dos inimigos. ESCALA pontos = aguentar o dobro da força da referência; 5 pontos = 7% de força.
const ESCALA = 50;
const AQUI = fileURLToPath(import.meta.url), REF = new URL('./referencia.json', import.meta.url), ESCADAS = 6;
const media = (l) => l.reduce((a, b) => a + b, 0) / l.length;
const erroPadrao = (l) => { const m = media(l); return Math.sqrt(l.reduce((a, b) => a + (b - m) ** 2, 0) / Math.max(1, l.length - 1) / l.length); };

// ---------------------------------------------------------------- processo filho: joga as viagens de uma tarefa
let viajante = null, jogador = null, jogo = null; // carregado uma vez por processo; os ajustes são os mesmos em todas as tarefas de uma execução
async function trabalha(t) {
  const { carrega, semear, limpaFila } = await import('./jogo.mjs');
  const { criaJogador, semValor } = await import('./jogador.mjs');
  const { monta, entra, SALAS_POR_VIAGEM } = await import('./cenarios.mjs');
  const depois = [], M = jogo ||= await carrega((config) => { for (const a of t.ajustes || []) if (!aplica({ ...config }, a)) depois.push(a); });
  const raizes = { CARDS: M.Cartas.CARDS, FOES: M.Foes.FOES, SUBS: M.Subs.SUBS, CLASSES: M.Classes.CLASSES, ITENS: M.Itens.ITEM_BY_NAME };
  for (const it of t.novosItens || []) M.Itens.ITEM_BY_NAME[it.n] = it;
  if (depois.length) for (const a of depois) if (!aplica(raizes, a)) throw new Error(`ajuste não reconhecido: ${a}`);
  const J = (t.tipo === 'viagem' && jogador) || (jogador = criaJogador(M, { ver: t.ver }));
  async function viagem(semente, forca) {
    semear(semente); limpaFila(); monta(M, t.id, t.etapa, t.o);
    const n = t.prova === 'chefe' || (t.o && t.o.umaSala) ? 1 : SALAS_POR_VIAGEM, r = { venceu: true, sofrido: 0, turnos: 0, pv: 0, empate: false };
    for (let i = 0; i < n && r.venceu; i++) {
      const g = entra(M, t.prova, i, forca, t.o || {}); if (t.ver) console.log(`${g.h.n}${g.h.sub ? ' (' + g.h.sub + ')' : ''} · PV ${g.h.max} · ATQ ${M.S.atkNow()} · mão: ${g.hand.skills.filter(Boolean).join(', ')} · contra ${g.es.map((e) => `${e.n} (PV ${e.hp}, ATQ ${e.atk})`).join(', ')}`);
      const s = await J.sala(); r.venceu = s.venceu; r.empate ||= s.empate; r.sofrido += s.sofrido / s.pvMax; r.turnos += s.turnos; r.pv = s.venceu ? s.pv / s.pvMax : 0;
    }
    return r;
  }
  if (t.tipo === 'viagem') { const joga = viajante ||= await (await import('./viagem.mjs')).criaViajante(M, J), l = []; for (const f in J.mana) delete J.mana[f]; for (let k = 0; k < t.passos; k++) l.push(await joga(t.semente * 1009 + t.parte * 101 + k, t.modo, t.id, { ate: t.ate, melhorias: t.melhorias, pecas: t.pecas })); return { l, mana: J.mana, semValor: [...semValor] }; }
  if (t.tipo === 'forca') { // escada: venceu, os inimigos ficam mais fortes; perdeu, mais fracos. Converge para a força em que metade das viagens dá certo
    let x = t.x0 ?? 0.8; const pontos = [];
    for (let k = 0; k < t.passos; k++) { const r = await viagem(t.semente * 100003 + k, 2 ** x); x += ((r.venceu ? 1 : -1) * 0.9) / (k + 3) ** 0.7; x = Math.max(-4, Math.min(5, x)); if (k >= t.passos / 3) pontos.push(x); }
    return { x: media(pontos), usos: J.usos, semValor: [...semValor] };
  }
  const l = []; for (let k = 0; k < t.passos; k++) l.push(await viagem(t.semente * 100003 + k, t.forca || 1));
  return { vitorias: media(l.map((r) => +r.venceu)), sofrido: media(l.map((r) => r.sofrido)), turnos: media(l.map((r) => r.turnos)), pv: media(l.map((r) => r.pv)), empates: l.filter((r) => r.empate).length, usos: J.usos, semValor: [...semValor] };
}
// "CONFIG_PET.atk=6", "CARDS.rede.cost=1", "FOES.marujo.hp=7", "ITENS.Cutelo do Capitão.m.atk=4"
function aplica(raizes, texto) {
  const i = texto.indexOf('='), partes = texto.slice(0, i).trim().split('.'); let alvo = raizes[partes[0]]; if (i < 0 || !alvo) return false;
  for (const p of partes.slice(1, -1)) { alvo = alvo[p]; if (!alvo) throw new Error(`ajuste: não achei ${p} em ${texto}`); }
  const chave = partes.at(-1); if (!(chave in alvo) && !partes.includes('m') && !partes.includes('mods')) throw new Error(`ajuste: não existe ${chave} em ${texto}`);
  alvo[chave] = JSON.parse(texto.slice(i + 1)); return true;
}

// ---------------------------------------------------------------- processo principal: distribui as tarefas e monta as notas
const LARGURA = Math.max(1, Math.min(Number(process.env.LARGURA) || 6, Math.floor(cpus().length / 2)));
const avisos = new Set();
async function roda(tarefas) {
  const out = new Array(tarefas.length); let prox = 0;
  const operario = () => new Promise((ok, no) => {
    const p = fork(AQUI, ['--filho'], { stdio: ['ignore', 'inherit', 'inherit', 'ipc'] }); let i = -1, fim = false;
    const manda = () => { if (prox >= tarefas.length) { fim = true; p.disconnect(); return ok(); } i = prox++; p.send(tarefas[i]); };
    p.on('message', (m) => { if (m.erro) { fim = true; prox = tarefas.length; p.kill(); return no(new Error(m.erro)); } (m.ok.semValor || []).forEach((c) => avisos.add(c)); out[i] = m.ok; manda(); });
    p.on('exit', () => { if (!fim) no(new Error('uma simulação parou no meio')); }); manda();
  });
  await Promise.all(Array.from({ length: Math.min(LARGURA, tarefas.length) }, operario)); return out;
}
// Força suportada (em log2) de várias situações de uma vez. Cada situação vira ESCADAS tarefas independentes, para saber a margem de erro.
async function forcas(lista, op) {
  const r = await roda(lista.flatMap((t) => Array.from({ length: ESCADAS }, (_, i) => ({ tipo: 'forca', passos: op.passos, semente: op.semente + i, ajustes: op.ajustes, ...t }))));
  return lista.map((_, i) => { const l = r.slice(i * ESCADAS, (i + 1) * ESCADAS); return { x: media(l.map((a) => a.x)), erro: erroPadrao(l.map((a) => a.x)), usos: l.reduce((a, b) => { for (const k in b.usos) a[k] = (a[k] || 0) + b.usos[k]; return a; }, {}) }; });
}
const nota = (x, ref) => Math.max(0, Math.min(100, 50 + ESCALA * (x - ref)));
const faixa = (n) => (n < 30 ? 'fraco demais' : n < 45 ? 'fraco' : n <= 55 ? 'ideal' : n <= 70 ? 'forte' : 'forte demais');
const pct = (v) => Math.round(v * 100) + '%', f1 = (v) => v.toFixed(1), casa = (s, n) => String(s).padEnd(n);
const referencia = () => { if (!existsSync(REF)) throw new Error('falta tools/balanceamento/referencia.json: rode "npm run balancear -- referencia --gravar"'); return JSON.parse(readFileSync(REF, 'utf8')); };

async function leDados() { // só os dados, sem ligar o jogo
  const js = (f) => import(new URL(`../../public/js/data/${f}.js`, import.meta.url).href);
  return { ...(await js('subclasses')), ...(await js('classes')), ...(await js('cards')), ...(await js('foes')), ...(await js('items')) };
}
const ETAPA_DO_CHEFE = 'chefeNavio', tipoDe = (F) => (F.boss ? 'chefe' : F.mini ? 'mini' : 'comum');

async function main() {
  const args = process.argv.slice(2), op = { ajustes: [], semente: 1 }, soltos = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i]; if (!a.startsWith('--')) { soltos.push(a); continue; }
    if (a === '--gravar' || a === '--melhorias') op[a.slice(2)] = true; else if (a === '--ajuste') op.ajustes.push(args[++i]); else if (['--passos', '--semente', '--forca', '--ate'].includes(a)) op[a.slice(2)] = Number(args[++i]); else if (['--etapa', '--prova', '--mao', '--equip', '--classe', '--faixa', '--pecas', '--espaco'].includes(a)) op[a.slice(2)] = args[++i]; else throw new Error(`opção desconhecida: ${a}`);
  }
  op.passos ||= soltos[0] === 'item' ? (op.classe && !op.classe.includes(',') ? 300 : 120) : soltos[0] === 'cartas' ? 120 : 60; // diferença pequena pede mais lutas
  const [cmd, alvo] = soltos, D = await leDados(), { ETAPAS, etapasDe, PROVAS } = await import('./cenarios.mjs'), M = { Subs: { SUBS: D.SUBS } };
  const subs = Object.keys(D.SUBS).filter((s) => D.OPEN_CLASSES.includes(D.SUBS[s].cls)), todas = [...D.OPEN_CLASSES, ...subs];
  for (const a of op.ajustes) aplica({ ITENS: D.ITEM_BY_NAME, CARDS: D.CARDS }, a); // para o texto da tela mostrar o número testado
  const nome = (id) => (D.SUBS[id] ? D.SUBS[id].n : D.CLASSES[id].n), o = { mao: op.mao ? op.mao.split(',') : [], equip: op.equip ? op.equip.split(',') : [] };
  const ids = (txt) => { const l = !txt || txt === 'todas' ? todas : txt.split(','); for (const id of l) if (!D.SUBS[id] && !D.CLASSES[id]) throw new Error(`não conheço "${id}". Opções: ${todas.join(', ')}`); return l; };
  const provas = op.prova ? [op.prova] : Object.keys(PROVAS); if (op.ajustes.length) console.log(`Ajustes só deste teste: ${op.ajustes.join(' · ')}\n`);
  const situacoes = (l) => l.flatMap((id) => (op.etapa ? [op.etapa] : etapasDe(M, id)).flatMap((etapa) => provas.map((prova) => ({ id, etapa, prova, o }))));

  if (cmd === 'classe') {
    const R = referencia(), lista = situacoes(ids(alvo)), [F, N] = [await forcas(lista, op), await roda(lista.map((t) => ({ tipo: 'normal', passos: op.passos, semente: op.semente, ajustes: op.ajustes, ...t })))];
    console.log(`${casa('Quem', 14)}${casa('Etapa', 20)}${casa('Prova', 7)}${casa('Nota', 12)}${casa('Aguenta', 10)}No jogo de hoje (força 1): vitórias, vida perdida por viagem, turnos`);
    const geral = {};
    lista.forEach((t, i) => { const ref = R.classes[`${t.etapa}:${t.prova}`]; if (ref == null) throw new Error(`a referência não tem a etapa ${t.etapa}`); const n = nota(F[i].x, ref), n0 = N[i]; (geral[t.id] ||= []).push({ n, e: ESCALA * F[i].erro, t, usos: F[i].usos });
      console.log(`${casa(nome(t.id), 14)}${casa(ETAPAS[t.etapa].nome, 20)}${casa(t.prova, 7)}${casa(`${Math.round(n)} ±${Math.ceil(2 * ESCALA * F[i].erro)}`, 12)}${casa('×' + (2 ** F[i].x).toFixed(2), 10)}${casa(pct(n0.vitorias), 6)}${casa(pct(n0.sofrido), 7)}${f1(n0.turnos)}${n0.empates ? ` · ${n0.empates} sem fim` : ''}`); });
    console.log('\nNota final (média das provas)');
    for (const [id, l] of Object.entries(geral)) { const n = media(l.map((a) => a.n)), e = 2 * Math.sqrt(l.reduce((a, b) => a + b.e ** 2, 0)) / l.length; const usos = {}; for (const a of l) for (const k in a.usos) usos[k] = (usos[k] || 0) + a.usos[k]; const tot = Object.values(usos).reduce((a, b) => a + b, 0);
      console.log(`  ${casa(nome(id), 14)}${casa(`${Math.round(n)} ±${Math.ceil(e)}`, 9)}${casa(faixa(Math.round(n)), 14)}cartas mais usadas: ${Object.entries(usos).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, v]) => `${D.CARDS[k].n} ${pct(v / tot)}`).join(', ')}`); }
  } else if (cmd === 'cartas') {
    const [id] = ids(alvo || ''), etapa = op.etapa || (D.SUBS[id] ? 'ilha' : 'meio'), cls = D.SUBS[id] ? D.SUBS[id].cls : id;
    const cartas = Object.keys(D.CARDS).filter((c) => { const k = D.CARDS[c]; return k.t === 'skill' && !k.cls && !k.main && (k.of === cls || k.sub === id) && (!D.SUBS[id] || k.sub === id); });
    // a carta medida fica sozinha na mão, ao lado da principal; a base é a mão só com a principal
    const vazio = { ...o, mao: [], soPrincipal: true }, lista = [null, ...cartas].flatMap((c) => provas.map((prova) => ({ id, etapa, prova, o: { ...vazio, soEsta: c } }))), F = await forcas(lista, op), P = provas.length, base = F.slice(0, P);
    console.log(`${nome(id)} · ${ETAPAS[etapa].nome}. Ganho = pontos de nota que a carta dá, sozinha na mão ao lado da principal.\n${casa('Carta', 26)}${casa('MP', 4)}${casa('Raridade', 10)}${provas.map((p) => casa(p, 12)).join('')}média`);
    cartas.map((c, i) => { const f = F.slice((i + 1) * P, (i + 2) * P), g = f.map((a, j) => ESCALA * (a.x - base[j].x)), e = f.map((a, j) => 2 * ESCALA * Math.hypot(a.erro, base[j].erro)); return { c, g, e, m: media(g) }; }).sort((a, b) => b.m - a.m)
      .forEach(({ c, g, e, m }) => console.log(`${casa(D.CARDS[c].n, 26)}${casa(D.CARDS[c].cost, 4)}${casa(['', 'comum', 'incomum', 'rara'][D.CARDS[c].rar], 10)}${g.map((v, j) => casa(`${v >= 0 ? '+' : ''}${f1(v)} ±${Math.ceil(e[j])}`, 12)).join('')}${m >= 0 ? '+' : ''}${f1(m)}`));
  } else if (cmd === 'item') {
    const R = referencia(), it = achaItem(D, alvo), quem = op.classe ? ids(op.classe) : it.tier === 'inicial' || it.tier === 'intermediario' ? D.OPEN_CLASSES : subs, g = await ganhoItens(D, [it], quem, op), ref = R.itens[it.tier], n = Math.max(0, Math.min(100, (50 * g[0].m) / ref));
    if (!g[0].quem.length) throw new Error(`${it.n} é de outra classe (${it.cls})`);
    console.log(`${it.n} · ${it.tier} · ${D.SLN[it.sl]} · ${JSON.stringify(it.m)}${D.ITEM_BY_NAME[it.n] ? '' : ' · rascunho do ateliê, ainda fora do jogo'}`);
    g[0].quem.forEach((id, i) => console.log(`  ${casa(nome(id), 14)}ganho ${f1(g[0].g[i])} ±${Math.ceil(g[0].e[i])} pontos de nota de classe`));
    console.log(`  Ganho médio ${f1(g[0].m)}; o dos itens da mesma faixa é ${f1(ref)}.\n  Nota do item: ${Math.round(n)} ±${Math.ceil((50 * g[0].me) / ref)} (${faixa(Math.round(n))})`);
  } else if (cmd === 'inimigo') {
    const R = referencia(), F0 = D.FOES[alvo]; if (!F0) throw new Error(`não conheço "${alvo}". Opções: ${Object.keys(D.FOES).join(', ')}`);
    const tipo = tipoDe(F0), etapa = op.etapa || etapaDoInimigo(D, alvo), l = sondaInimigo(D, alvo, etapa, op), [F, N] = [await forcas(l, op), await roda(l.map((t) => ({ tipo: 'normal', passos: op.passos, semente: op.semente, ajustes: op.ajustes, ...t })))];
    const ref = R.inimigos[`${etapa}:${tipo}`]; console.log(`${F0.n} · ${tipo} · ${ETAPAS[etapa].nome} · ${l[0].o.inimigos.length} na sala`);
    l.forEach((t, i) => console.log(`  contra ${casa(nome(t.id), 14)}herói aguenta ×${(2 ** F[i].x).toFixed(2)} · hoje: vence ${pct(N[i].vitorias)}, perde ${pct(N[i].sofrido)} da vida, ${f1(N[i].turnos)} turnos${N[i].empates ? ` · ${N[i].empates} sem fim` : ''}`));
    const x = media(F.map((a) => a.x)), e = 2 * ESCALA * Math.sqrt(F.reduce((a, b) => a + b.erro ** 2, 0)) / F.length;
    if (ref == null) console.log(`  Sem referência para ${tipo} nesta etapa: use os números acima.`); else { const n = Math.max(0, Math.min(100, 50 - ESCALA * (x - ref))); console.log(`  Nota do inimigo: ${Math.round(n)} ±${Math.ceil(e)} (${faixa(Math.round(n))} para um ${tipo} desta etapa)`); }
  } else if (cmd === 'viagem') { await relataViagens(alvo || 'historia', op.classe ? ids(op.classe) : subs, nome, op);
  } else if (cmd === 'ver') {
    const [id] = ids(alvo || ''); await roda([{ tipo: 'normal', ver: true, passos: 1, semente: op.semente, ajustes: op.ajustes, id, etapa: op.etapa || etapasDe(M, id)[0], prova: op.prova || 'chefe', forca: op.forca, o }]);
  } else if (cmd === 'referencia') { // em partes, para cada uma levar pouco tempo: classes, itens ou inimigos
    const parte = alvo || 'classes', R = existsSync(REF) ? referencia() : { classes: {}, itens: {}, inimigos: {}, detalhe: {} }, junta = (m, k, v) => (m[k] ||= []).push(v), g = {}; R.medidaEm = new Date().toISOString().slice(0, 10);
    if (parte === 'classes') {
      const l = todas.flatMap((id) => etapasDe(M, id).flatMap((etapa) => Object.keys(PROVAS).map((prova) => ({ id, etapa, prova, o: {} })))), F = await forcas(l, op);
      l.forEach((t, i) => { junta(g, `${t.etapa}:${t.prova}`, F[i].x); R.detalhe[`${t.id}:${t.etapa}:${t.prova}`] = +F[i].x.toFixed(3); }); for (const k in g) R.classes[k] = +media(g[k]).toFixed(3);
    } else if (parte === 'itens') {
      const l = D.ITEMS.filter((it) => !it.m.revive && (!op.faixa || it.tier === op.faixa) && (!op.espaco || it.sl === op.espaco) && (!op.classe || !it.cls || it.cls === op.classe)); // a Pena da Fênix só renasce: não serve de régua
      for (const fraca of [true, false]) { const x = l.filter((it) => ['inicial', 'intermediario'].includes(it.tier) === fraca); if (!x.length) continue; (await ganhoItens(D, x, fraca ? D.OPEN_CLASSES : subs, op)).forEach((a, i) => { junta(g, x[i].tier, a.m); R.detalhe[`item:${x[i].n}`] = +a.m.toFixed(1); }); }
      for (const k in g) R.itens[k] = +media(g[k]).toFixed(2);
    } else if (parte === 'inimigos') {
      const l = Object.keys(D.FOES).flatMap((f) => sondaInimigo(D, f, etapaDoInimigo(D, f), op).map((t) => ({ ...t, f }))), F = await forcas(l, op), por = {}; l.forEach((t, i) => junta(por, t.f, F[i].x));
      for (const f in por) { const x = media(por[f]); R.detalhe[`inimigo:${f}`] = +x.toFixed(3); junta(g, `${etapaDoInimigo(D, f)}:${tipoDe(D.FOES[f])}`, x); } for (const k in g) R.inimigos[k] = +media(g[k]).toFixed(3);
    } else throw new Error('partes da referência: classes, itens ou inimigos');
    console.log(JSON.stringify({ ...R, detalhe: Object.fromEntries(Object.entries(R.detalhe).filter(([k]) => (parte === 'itens') === k.startsWith('item:') && (parte === 'inimigos') === k.startsWith('inimigo:'))) }, null, 1));
    if (op.gravar) { writeFileSync(REF, JSON.stringify(R, null, 1) + '\n'); console.log(`Parte "${parte}" gravada em tools/balanceamento/referencia.json`); } else console.log('Só medi. Para trocar a régua, com a aprovação do autor: --gravar');
  } else console.log(readFileSync(AQUI, 'utf8').split('\n').filter((l) => l.startsWith('//')).slice(0, 10).map((l) => l.slice(3)).join('\n'));
  if (avisos.size) console.log(`\nAVISO: sem linha em tools/balanceamento/cartas.mjs, estas cartas nunca foram usadas: ${[...avisos].join(', ')}`);
}

// A viagem inteira, com lojas, itens fortes, poções e chefes. Os alvos do autor estão no plano (Fase 7, rodada 2).
async function relataViagens(modo, quem, nome, op) {
  if (!['historia', 'arcade'].includes(modo)) throw new Error('viagem historia ou viagem arcade');
  const PARTES = 5, passos = Math.ceil(op.passos / PARTES), ate = op.ate || 40, r = await roda(quem.flatMap((id) => Array.from({ length: PARTES }, (_, parte) => ({ tipo: 'viagem', modo, id, parte, passos, ate, semente: op.semente, ajustes: op.ajustes, melhorias: op.melhorias, pecas: op.pecas }))));
  const de = (i) => (i < 0 ? r : r.slice(i * PARTES, (i + 1) * PARTES)).flatMap((a) => a.l), presas = de(-1).filter((v) => v.travou), linhas = [...quem.map((id, i) => [nome(id), de(i)]), ['TODAS', de(-1)]];
  const pv = (l, onde, tipo) => { const x = l.flatMap((v) => v.salas).filter((s) => onde(s[0]) && s[1] === tipo).map((s) => s[2]); return x.length ? pct(media(x)) : '-'; };
  if (modo === 'historia') {
    console.log(`${casa('', 15)}Passa de primeira      Vida perdida por sala: comum, dupla, miniboss, chefe      Quedas: comum, dupla, miniboss, chefe`);
    for (const [n, l] of linhas) for (const a of [1, 2]) { const chegou = l.filter((v) => a === 1 || v.arcos.some((x) => x.arco === 1)), ok = chegou.filter((v) => v.arcos.some((x) => x.arco === a && x.tentativa === 1)).length / Math.max(1, chegou.length), m = l.flatMap((v) => v.mortes).filter((x) => x.onde === a), k = (t) => m.filter((x) => x.sala === t).length;
      console.log(`${casa(n, 15)}Arco ${a}: ${casa(pct(ok) + ' ±' + Math.round(200 * Math.sqrt((ok * (1 - ok)) / Math.max(1, chegou.length))), 14)} ${['fight', 'double', 'mini', 'boss'].map((t) => casa(pv(l, (x) => x === a, t), 5)).join(' ')}   ${casa('', 28)}${['fight', 'double', 'mini', 'boss'].map((t) => casa(k(t), 4)).join(' ')}`); }
  } else {
    console.log(`${casa('', 15)}Fim da viagem por andar: ${casa('1', 6)}${casa('2-4', 6)}${casa('5-8', 6)}${casa('9-12', 6)}${casa('13-20', 7)}${casa('21-40', 7)}mediana   Quedas: comum, dupla, miniboss, chefe`);
    for (const [n, l] of linhas) { const a = l.map((v) => (v.venceu ? ate + 1 : v.andar)).sort((x, y) => x - y), q = (x, y) => casa(pct(a.filter((v) => v >= x && v <= y).length / a.length), y > 12 ? 7 : 6); console.log(`${casa(n, 15)}${casa('', 25)}${q(1, 1)}${q(2, 4)}${q(5, 8)}${q(9, 12)}${q(13, 20)}${q(21, 99)}${casa(a[a.length >> 1], 10)}${['fight', 'double', 'mini', 'boss'].map((t) => casa(l.flatMap((v) => v.mortes).filter((x) => x.sala === t).length, 5)).join('')}`); }
  }
  const mana = {}; for (const a of r) for (const f in a.mana) { const m = mana[f] ||= [0, 0, 0]; a.mana[f].forEach((v, i) => { m[i] += v; }); }
  console.log('Turnos em que a mana paga as cartas prontas (e em que sai a mão inteira), por nível: ' + ['1-3', '4-7', '8-11', '12-15', '16+'].filter((f) => mana[f]).map((f) => `${f}: ${pct(mana[f][1] / mana[f][0])} (${pct(mana[f][2] / mana[f][0])})`).join(' · '));
  if (presas.length) console.log(`AVISO: ${presas.length} viagens travaram: ${[...new Set(presas.map((v) => v.travou))].join(', ')}`);
}

// Item do jogo ou rascunho do ateliê (tools/atelie/rascunhos.json), pelo nome.
function achaItem(D, n) {
  if (D.ITEM_BY_NAME[n]) return D.ITEM_BY_NAME[n];
  const d = Object.values(JSON.parse(readFileSync(new URL('../atelie/rascunhos.json', import.meta.url), 'utf8'))).find((a) => a.tipo === 'item' && a.nome === n);
  if (!d) throw new Error(`não achei o item "${n}" no jogo nem nos rascunhos do ateliê`);
  return { n: d.nome, sl: d.slot, tier: d.faixa, cls: d.classe, m: Object.fromEntries(Object.entries(d.efeitos).filter(([, v]) => Number(v) > 0).map(([k, v]) => [k, Number(v)])), p: d.preco };
}
// Ganho de cada item, em pontos de nota de classe: a força com ele menos a força com o espaço vazio.
async function ganhoItens(D, itens, quem, op) { // item com dono é medido só na classe dele, e arma de subclasse só nela, que é onde ela cai
  const etapa = (it) => op.etapa || (it.tier === 'inicial' || it.tier === 'intermediario' ? 'meio' : 'ilha'), serve = (it) => quem.filter((id) => !it.cls || (D.SUBS[id] ? D.SUBS[id].cls : id) === it.cls).filter((id) => !it.sub || !D.SUBS[id] || it.sub === id), novosItens = itens.filter((it) => !D.ITEM_BY_NAME[it.n]), lista = [], onde = {};
  const pede = (id, e, o) => { const k = [id, e, JSON.stringify(o)].join('|'); if (!(k in onde)) { onde[k] = lista.length; lista.push({ id, etapa: e, prova: 'salas', o, novosItens }); } return onde[k]; };
  const pares = itens.map((it) => serve(it).map((id) => [pede(id, etapa(it), { itens: [it.n] }), pede(id, etapa(it), { semItem: it.sl })])), F = await forcas(lista, op);
  return pares.map((l, i) => { const g = l.map(([c, b]) => ESCALA * (F[c].x - F[b].x)), e = l.map(([c, b]) => 2 * ESCALA * Math.hypot(F[c].erro, F[b].erro)); return { quem: serve(itens[i]), g, e, m: media(g), me: Math.hypot(...e) / l.length }; });
}
const daIlha = (D, id) => ['diabrete', 'casca', 'salamandra', 'fenix'].includes(id) || !!D.FOES[id].xablau || D.FOES[id].arco === 2;
const etapaDoInimigo = (D, id) => (daIlha(D, id) ? (D.FOES[id].boss ? 'fim' : 'ilha') : D.FOES[id].boss ? ETAPA_DO_CHEFE : 'meio');
// Inimigo comum: uma sala com quatro iguais. Miniboss e chefe: sozinhos. Contra todas as classes abertas daquele ponto da viagem.
function sondaInimigo(D, id, etapa, op) {
  const F = D.FOES[id], base = ['inicio', 'meio', ETAPA_DO_CHEFE].includes(etapa), quem = op.classe ? op.classe.split(',') : base ? D.OPEN_CLASSES : Object.keys(D.SUBS).filter((s) => D.OPEN_CLASSES.includes(D.SUBS[s].cls));
  return quem.map((q) => ({ id: q, etapa, prova: F.mini || F.boss ? 'chefe' : 'salas', o: { umaSala: true, inimigos: Array.from({ length: F.mini || F.boss ? 1 : 4 }, () => id) } }));
}

if (process.argv.includes('--filho')) { process.on('message', (t) => trabalha(t).then((ok) => process.send({ ok }, () => {}), (e) => process.send({ erro: e.message }, () => {}))); process.on('disconnect', () => process.exit(0)); }
else main().catch((e) => { console.error('Erro: ' + e.message); process.exit(1); });
