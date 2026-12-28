// Confere as regras do catálogo de armas (tools/atelie/armas.js). Uso: node tools/atelie/confere-armas.mjs
import { ARMAS, ATRIBUTOS, ATUAIS, CLASSES, DONA, ELEMENTOS, FAIXAS, LIMITE, TIPOS, TOTAL } from './armas.js';
import { inHand } from '../../public/js/art/hand.js';
import { P } from '../../public/js/art/sprites.js';
import { BASE_ITEMS as ITEMS } from '../../public/js/data/item-list.js';
import { CARDS } from '../../public/js/data/cards.js';

const erros = [], erro = (a, m) => erros.push(`${a.nome || a}: ${m}`);
const desenho = (dono, l) => { if (l?.length !== 16 || l.some((r) => r.length !== 16)) return erro(dono, 'o desenho precisa de 16 linhas de 16 letras'); for (const ch of new Set(l.join(''))) if (ch !== '.' && !P[ch]) erro(dono, `letra ${ch} fora da paleta`); };
const nomes = new Set([...ITEMS.map((i) => i.n), ...Object.values(CARDS).map((c) => c.n)]), ids = new Set(), icones = new Map(), numeros = new Map();
for (const i of ITEMS) if (i.sl === 'w' && ['inicial', 'intermediario'].includes(i.tier)) numeros.set([i.cls, i.tier, JSON.stringify(Object.entries(i.m).sort())].join(), i.n);
for (const a of ARMAS) {
  if (nomes.has(a.nome)) erro(a, 'nome repetido (no catálogo, nos itens ou nas cartas)'); nomes.add(a.nome);
  if (ids.has(a.id)) erro(a, 'id repetido'); ids.add(a.id);
  if (a.linhas) { // sem desenho, a arma ainda é só proposta da tabela
    desenho(a, a.linhas); const arte = a.linhas.join(); if (icones.has(arte)) erro(a, 'mesmo ícone de ' + icones.get(arte)); icones.set(arte, a.nome);
    if (!inHand(a.linhas, a.tipo, a.id).linhas.some((l) => /[^.k]/.test(l))) erro(a, 'some na mão do herói');
  }
  if (!CLASSES[a.classe] || !FAIXAS[a.faixa] || !TIPOS[a.classe]?.[a.tipo]) erro(a, 'classe, faixa ou tipo desconhecido');
  if (a.elemento && !ELEMENTOS[a.elemento]) erro(a, 'elemento desconhecido');
  if (a.sub && DONA[a.sub] !== a.classe) erro(a, 'subclasse de outra classe');
  const ef = Object.entries(a.efeitos), alta = a.faixa === 'forte' || a.faixa === 'epico';
  if (!ef.length || ef.length > LIMITE[a.faixa] || ef.some(([k, v]) => !ATRIBUTOS[k] || !(v > 0))) erro(a, 'atributos fora da regra da faixa');
  if (alta !== !!(a.especial?.nome && a.especial?.texto)) erro(a, 'efeito próprio é só das fortes e épicas, e nelas é obrigatório');
  if (!alta) { const k = [a.classe, a.faixa, JSON.stringify([...ef].sort())].join(); if (numeros.has(k)) erro(a, 'mesmos números de ' + numeros.get(k)); numeros.set(k, a.nome); }
  if (!(a.preco > 0)) erro(a, 'sem preço');
}
for (const n of Object.keys(ATUAIS)) if (!ITEMS.some((i) => i.n === n && ['forte', 'epico'].includes(i.tier))) erros.push(`${n}: não é arma forte ou épica do jogo`);
for (const [c, nome] of Object.entries(CLASSES)) {
  const conta = Object.keys(FAIXAS).map((f) => ARMAS.filter((a) => a.classe === c && a.faixa === f).length + ITEMS.filter((i) => i.sl === 'w' && i.cls === c && i.tier === f).length);
  if (conta.some((n) => n > TOTAL.faixa)) erros.push(`${nome}: faixa com mais de ${TOTAL.faixa}`);
  for (const f of ['forte', 'epico']) { // 6 de cada subclasse e 8 para qualquer uma, com as do jogo
    const l = [...ARMAS.filter((a) => a.classe === c && a.faixa === f), ...ITEMS.filter((i) => i.sl === 'w' && i.cls === c && i.tier === f).map((i) => ATUAIS[i.n] || {})];
    if (l.length === TOTAL.faixa) for (const x of [...Object.keys(DONA).filter((k) => DONA[k] === c), null]) { const n = l.filter((a) => (a.sub || null) === x).length; if (n !== (x ? 6 : 8)) erros.push(`${nome}, ${f}: ${n} para ${x || 'qualquer subclasse'}`); }
  }
  const tipos = Object.entries(TIPOS[c]).map(([t, n]) => `${n} ${ARMAS.filter((a) => a.classe === c && a.tipo === t).length}`).join(', ');
  console.log(`${nome}, novas por tipo: ${tipos}`);
  console.log(`${nome}: ${conta.map((n, i) => `${Object.values(FAIXAS)[i]} ${n}/${TOTAL.faixa}`).join(' · ')}`);
}
if (erros.length) { console.error('Corrigir:\n- ' + erros.join('\n- ')); process.exit(1); }
console.log(`${ARMAS.length} armas novas, sem erro de regra.`);
