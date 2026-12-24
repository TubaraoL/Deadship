// Leva a lista de itens do Ateliê para o jogo: lê tools/atelie/rascunhos.json e gera public/js/data/item-list.js.
// Uso: npm run atelie:itens   (rode sempre que mudar um item ou um ícone no Ateliê)
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const raiz = new URL('../../', import.meta.url);
const rascunhos = JSON.parse(readFileSync(new URL('tools/atelie/rascunhos.json', raiz), 'utf8'));

const TIPOS = ['w', 'a', 't', 'b'];
const FAIXAS = ['inicial', 'intermediario', 'forte', 'epico'];
const EFEITOS = ['atk', 'max', 'red', 'mov', 'maxMp', 'healKill', 'range', 'revive'];
const LIMITE = { inicial: 1, intermediario: 2, forte: 2, epico: 3 }; // quantos efeitos cada faixa pode ter
const LETRAS = /^[.a-zA-Z]{16}$/;

const itens = Object.values(rascunhos).filter((d) => d.tipo === 'item');
const erros = [];
for (const d of itens) {
  const efeitos = Object.entries(d.efeitos || {}).filter(([, v]) => Number(v) > 0);
  if (!d.nome || !d.nome.trim()) erros.push('item sem nome');
  if (!TIPOS.includes(d.slot)) erros.push(`${d.nome}: tipo desconhecido (${d.slot})`);
  if (!FAIXAS.includes(d.faixa)) erros.push(`${d.nome}: faixa desconhecida (${d.faixa})`);
  if (!efeitos.length) erros.push(`${d.nome}: sem efeito`);
  if (efeitos.length > (LIMITE[d.faixa] || 0)) erros.push(`${d.nome}: efeitos demais para a faixa ${d.faixa}`);
  for (const [k] of efeitos) if (!EFEITOS.includes(k)) erros.push(`${d.nome}: efeito desconhecido (${k})`);
  if (!(Number(d.preco) > 0)) erros.push(`${d.nome}: sem preço`);
  if (!Array.isArray(d.linhas) || d.linhas.length !== 16 || !d.linhas.every((l) => LETRAS.test(l))) erros.push(`${d.nome}: ícone precisa ter 16 linhas de 16 letras`);
}
const repetidos = itens.map((d) => d.nome).filter((n, i, todos) => todos.indexOf(n) !== i);
if (repetidos.length) erros.push('nomes repetidos: ' + repetidos.join(', '));
if (erros.length) { console.error('Não exportei. Corrija no Ateliê:\n- ' + erros.join('\n- ')); process.exit(1); }

itens.sort((a, b) => TIPOS.indexOf(a.slot) - TIPOS.indexOf(b.slot) || FAIXAS.indexOf(a.faixa) - FAIXAS.indexOf(b.faixa) || 0);
const texto = (s) => JSON.stringify(String(s));
const efeitosDe = (d) => EFEITOS.filter((k) => Number(d.efeitos[k]) > 0).map((k) => `${k}:${Number(d.efeitos[k])}`).join(',');
const linhaItem = (d) => `{n:${texto(d.nome.trim())},sl:'${d.slot}',tier:'${d.faixa}',ic:${texto(d.icone || '')},m:{${efeitosDe(d)}},p:${Number(d.preco)}}`;
const linhaArte = (d) => `${texto(d.nome.trim())}:[\n${d.linhas.map((l) => ` "${l}"`).join(',\n')}\n]`;

const saida = `// GERADO por tools/atelie/exporta-itens.mjs a partir de tools/atelie/rascunhos.json. Não edite à mão:
// altere o item no Ateliê e rode "npm run atelie:itens".

// Itens equipáveis. sl = tipo (w arma, a armadura, t amuleto, b bota); tier = faixa (inicial, intermediario, forte, epico);
// m = efeitos, sempre bônus (atk, max, red, mov, maxMp, healKill, range; revive = % da vida com que o herói renasce); p = preço na loja.
export const ITEMS=[
${itens.map(linhaItem).join(',\n')}
];
// Ícone de cada item, em pixel art de 16×16 (mesma paleta dos sprites).
export const ITEM_ART={
${itens.map(linhaArte).join(',\n')}
};
`;
const destino = new URL('public/js/data/item-list.js', raiz);
writeFileSync(destino, saida);
const porFaixa = FAIXAS.map((f) => `${itens.filter((d) => d.faixa === f).length} ${f}`).join(', ');
console.log(`item-list.js gerado: ${itens.length} itens (${porFaixa}) em ${fileURLToPath(destino)}`);
