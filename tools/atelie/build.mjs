// Gera tools/atelie/jogo.js copiando, sem alterar, as declarações de arte e de dados
// de public/index.html. Assim o ateliê mostra exatamente o que o jogo usa.
// Uso: node tools/atelie/build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const raiz = new URL('../../', import.meta.url);
const html = readFileSync(new URL('public/index.html', raiz), 'utf8');
const codigo = html.slice(html.indexOf('<script>') + 8, html.lastIndexOf('</script>'));

// Declarações copiadas, na ordem em que aparecem no jogo.
// modo ';' = vai até o ponto e vírgula que fecha a declaração; modo '}' = até fechar o bloco.
const TRECHOS = [
  ['const CONFIG_CLASSES=', ';'], ['const CONFIG_MAP=', ';'], ['const CONFIG_HAZARD=', ';'],
  ['const CONFIG_LEVEL=', ';'], ['const CONFIG_DIFF=', ';'], ['const CONFIG_CARDS=', ';'], ['const CONFIG_FOES=', ';'],
  ['const P=', ';'], ['const SP=', ';'], ['SP.redeU=', ';'],
  ['const HERO_BODY=', ';'], ['const HERO_ARMOR=', ';'], ['const HERO_HELMET=', ';'], ['const HERO_AMULET=', ';'], ['const HERO_WEAPONS=', ';'],
  ['let heroCache=', ';'], ['function heroSprite(', '}'],
  ['const FOES=', ';'], ['for(const k in CONFIG_FOES)', ';'],
  ['const RELICS=', ';'], ['const SLN=', ';'], ['const ITEMS=', ';'], ['const RUM=', ';'], ['const HP_POTION=', ';'], ['const MP_POTION=', ';'],
  ['const TPL=', ';'], ['const SECN=', ';'], ['const FLR=', ';'],
  ['const rnd=', ';'],
  ['const CC=', ';'], ['const CLASSES=', ';'], ['const CLASS_IDS=', ';'],
  ['const CARDS=', ';'], ['for(const id of CLASS_IDS){', '}'],
  ['function genMap(', '}'],
];

// Anda pelo código a partir de `inicio` e devolve onde a declaração termina,
// pulando textos entre aspas, crases (com ${...}) e comentários de linha.
function fimDaDeclaracao(src, inicio, modo) {
  let prof = 0, abriuBloco = false;
  const pilha = []; // profundidades em que um ${ foi aberto dentro de crases
  for (let i = inicio; i < src.length; i++) {
    const c = src[i];
    if (c === '/' && src[i + 1] === '/') { i = src.indexOf('\n', i); if (i < 0) break; continue; }
    if (c === "'" || c === '"') { for (i++; src[i] !== c; i++) if (src[i] === '\\') i++; continue; }
    if (c === '`') { i = pulaCrase(src, i); continue; }
    if (c === '(' || c === '[' || c === '{') { prof++; if (c === '{') abriuBloco = true; continue; }
    if (c === ')' || c === ']' || c === '}') {
      prof--;
      if (modo === '}' && c === '}' && prof === 0 && abriuBloco) return i + 1;
      continue;
    }
    if (modo === ';' && c === ';' && prof === 0) return i + 1;
  }
  throw new Error('declaração sem fim a partir de ' + src.slice(inicio, inicio + 40));

  function pulaCrase(s, i) {
    for (i++; s[i] !== '`'; i++) {
      if (s[i] === '\\') { i++; continue; }
      if (s[i] === '$' && s[i + 1] === '{') {
        let p = 1; i += 2;
        for (; p > 0; i++) {
          const d = s[i];
          if (d === "'" || d === '"') { for (i++; s[i] !== d; i++) if (s[i] === '\\') i++; }
          else if (d === '`') i = pulaCrase(s, i);
          else if (d === '{') p++;
          else if (d === '}') p--;
        }
        i--;
      }
    }
    return i;
  }
}

const partes = TRECHOS.map(([marca, modo]) => {
  const inicio = codigo.indexOf(marca);
  if (inicio < 0) throw new Error('não achei no jogo: ' + marca);
  if (codigo.indexOf(marca, inicio + 1) >= 0 && marca.startsWith('const ')) throw new Error('marca repetida: ' + marca);
  return codigo.slice(inicio, fimDaDeclaracao(codigo, inicio, modo));
});

const saida = `// GERADO por tools/atelie/build.mjs a partir de public/index.html. Não edite à mão:
// altere o jogo e rode "node tools/atelie/build.mjs" de novo.
(function(){
let G={};
${partes.join('\n')}
window.JOGO={CONFIG_CLASSES,CONFIG_MAP,CONFIG_HAZARD,CONFIG_LEVEL,CONFIG_DIFF,CONFIG_CARDS,CONFIG_FOES,
 P,SP,HERO_BODY,HERO_ARMOR,HERO_HELMET,HERO_AMULET,HERO_WEAPONS,heroSprite,
 FOES,RELICS,SLN,MK,ITEMS,RUM,HP_POTION,MP_POTION,TPL,DIRS,SECN,RN,FLR,CLASSES,CLASS_IDS,CARDS,
 mapaDeExemplo(){G={rooms:{}};genMap();return{rooms:G.rooms,inicio:G.cur}}};
})();
`;
const destino = new URL('tools/atelie/jogo.js', raiz);
writeFileSync(destino, saida);
console.log(`jogo.js gerado: ${partes.length} declarações, ${saida.length} bytes em ${fileURLToPath(destino)}`);
