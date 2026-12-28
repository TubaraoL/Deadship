// Leva ao jogo as armas aprovadas do catálogo (tools/atelie/armas.js): gera public/js/data/weapon-list.js.
// Uso: npm run atelie:armas. Só entram as faixas de NO_JOGO: as épicas esperam a segunda e a terceira ondas (docs/integracao-armas.md).
import { writeFileSync } from 'node:fs';
import { ANTIGAS, ARMAS, ATUAIS } from './armas.js';

const NO_JOGO = ['inicial', 'intermediario', 'forte'], ICONE = { warrior: '⚔️', archer: '🏹', mage: '🪄' };
const ITEM_BY_NAME = Object.fromEntries((await import('../../public/js/data/item-list.js')).BASE_ITEMS.map((i) => [i.n, i]));
const j = JSON.stringify, m = (e) => `{${Object.entries(e).map(([k, v]) => `${k}:${v}`).join(',')}}`;
const resto = (a) => `${a.elemento ? `,el:'${a.elemento}'` : ''}${a.sub ? `,sub:'${a.sub}'` : ''}${a.especial ? `,fx:[${j(a.especial.nome)},${j(a.especial.texto)}]` : ''}`;
const novas = ARMAS.filter((a) => a.aprovada && NO_JOGO.includes(a.faixa));
const antigas = Object.values(ANTIGAS).flatMap((l) => Object.entries(l).map(([id, [n, k]]) => {
  const it = ITEM_BY_NAME[n], a = NO_JOGO.includes(it.tier) ? ATUAIS[n] : null; // a épica do Vesbend só ganha efeito na onda dela
  return ` ${j(n)}:{id:'${id}',k:'${k}'${a ? `,m:${m(a.efeitos)}${resto(a)}` : ''}}`;
}));
const saida = `// GERADO por tools/atelie/exporta-armas.mjs a partir de tools/atelie/armas.js. Não edite à mão: altere o catálogo e rode "npm run atelie:armas".

// Armas do catálogo. Os campos são os de item-list.js, e mais: id = nome curto, usado pelos efeitos (weapons.js); k = tipo; el = elemento;
// sub = subclasse a que ela se destina; fx = [nome, texto] do efeito próprio, só nas fortes e épicas.
export const WEAPONS=[
${novas.map((a) => `{id:'${a.id}',n:${j(a.nome)},sl:'w',tier:'${a.faixa}',cls:'${a.classe}',k:'${a.tipo}',ic:'${ICONE[a.classe]}',m:${m(a.efeitos)},p:${a.preco}${resto(a)}}`).join(',\n')}
];
// O que muda nas armas de antes do catálogo (as de item-list.js).
export const WEAPON_PATCH={
${antigas.join(',\n')}
};
// Ícones em pixel art de 16×16 (mesmo formato dos sprites; cada letra é uma cor da paleta).
export const WEAPON_ART={
${novas.map((a) => `${j(a.nome)}:[\n${a.linhas.map((l) => ` "${l}"`).join(',\n')}\n]`).join(',\n')}
};
`;
writeFileSync(new URL('../../public/js/data/weapon-list.js', import.meta.url), saida);
console.log(`${novas.length} armas novas e ${antigas.length} de antes em public/js/data/weapon-list.js`);
