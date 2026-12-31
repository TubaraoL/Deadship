// Gera tools/atelie/jogo.js copiando, sem alterar, as declarações de arte e de dados
// dos módulos do jogo (public/js). Assim o ateliê mostra exatamente o que o jogo usa.
// Uso: node tools/atelie/build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const raiz = new URL('../../', import.meta.url);
// Módulos de onde as declarações saem. Os "import" e "export" são retirados: aqui tudo vira um arquivo só.
const MODULOS = ['config.js', 'util.js', 'art/sprites.js', 'art/projectiles.js', 'art/shot-draw.js', 'art/hand.js', 'art/hero-anim.js', 'art/hero-art.js', 'art/hero-pose.js', 'art/canvas.js', 'data/foes.js', 'data/item-list.js', 'data/weapon-list.js', 'data/items.js', 'data/map.js', 'data/classes.js', 'data/subclasses.js', 'data/cards.js', 'arcade-map.js', 'theme.js'];
const codigo = MODULOS.map((m) => readFileSync(new URL('public/js/' + m, raiz), 'utf8')
  .replace(/^import .*$/gm, '').replace(/^export /gm, '')).join('\n');

// Declarações copiadas, na ordem em que aparecem no jogo.
// modo ';' = vai até o ponto e vírgula que fecha a declaração; modo '}' = até fechar o bloco.
const TRECHOS = [
  ['const CONFIG_CLASSES=', ';'], ['const CONFIG_MANA=', ';'], ['const CONFIG_MAP=', ';'], ['const CONFIG_HAZARD=', ';'],
  ['const CONFIG_LEVEL=', ';'], ['const CONFIG_DIFF=', ';'], ['const CONFIG_CARDS=', ';'], ['const CONFIG_FOES=', ';'], ['const CONFIG_STORY=', ';'], ['const CONFIG_MINI=', ';'], ['const CONFIG_ARCADE=', ';'], ['const CONFIG_LOOT=', ';'], ['const CONFIG_COMBAT=', ';'],
  ['const P=', ';'], ['const SP=', ';'], ['SP.redeU=', ';'], ['SP.pocaoVida=', ';'], ['SP.pocaoMana=', ';'], ['SP.diabrete=', ';'], ['SP.casca=', ';'], ['SP.salamandra=', ';'], ['SP.bolaFogo=', ';'], ['SP.mercador=', ';'], ['SP.maga=', ';'], ['SP.gato=', ';'], ['SP.cama=', ';'], ['SP.escada=', ';'], ['SP.oscar=', ';'], ['SP.ferreiro=', ';'], ['SP.general=', ';'], ['SP.mascate=', ';'], ['SP.fogueira=', ';'], ['SP.fogueiraU=', ';'], ['SP.arvore=', ';'], ['SP.arvoreF1=', ';'], ['SP.arvoreF1b=', ';'], ['SP.arvoreF2=', ';'], ['SP.arvoreF2b=', ';'], ['SP.arvoreF3=', ';'], ['SP.arvoreF3b=', ';'], ['SP.minsay=', ';'], ['SP.pena=', ';'], ['SP.retrato=', ';'], ['SP.fenix=', ';'], ['SP.midnaX=', ';'], ['SP.nayruX=', ';'], ['SP.lunaX=', ';'],
  ['const SHOTS =', ';'], ['const flightMs =', ';'], ['const SHOT_CELL =', ';'], ['function shotFrames(', '}'], ['function shotDot(', '}'], ['function drawShot(', '}'], ['function drawHit(', '}'],
  ['const HERO_BODY=', ';'], ['const HERO_BOOTS=', ';'], ['const HERO_ARMOR=', ';'], ['const HERO_SHIELD=', ';'], ['const HERO_HELMET=', ';'], ['const HERO_AMULET=', ';'], ['const HERO_WEAPONS=', ';'], ['const HERO_GEAR=', ';'], ['const ITEM_LOOK=', ';'],
  ['const shade=', ';'], ['const heroCache=', ';'],
  ['const VIZ =', ';'], ['const em =', ';'], ['const contorna =', ';'], ['const texto =', ';'], ['function corpo(', '}'], ['function amplia(', '}'], ['const maisVista =', ';'], ['function gira(', '}'], ['const caixa =', ';'], ['function reduz(', '}'], ['const FRAME =', ';'], ['const MAO =', ';'], ['const DE_FRENTE =', ';'], ['const VIRA =', ';'], ['const SOLTA =', ';'], ['const espelha =', ';'], ['const CORDA =', ';'], ['function arco(', '}'], ['function giraNaMao(', '}'], ['function inHand(', '}'],
  ['const ATAQUES =', ';'],
  ['const LARGURA =', ';'], ['const CINTURA =', ';'], ['const PERNAS_JUNTAS =', ';'], ['const BOTAS_JUNTAS =', ';'], ['const CORPO =', ';'], ['const BOTAS =', ';'], ['const ARMADURA =', ';'], ['const ROBE =', ';'], ['const AMULETO =', ';'], ['const ESCUDO =', ';'], ['const CABECA =', ';'], ['const ALJAVA =', ';'], ['const CORES =', ';'], ['const ARMA_DE_SEMPRE =', ';'], ['const ARMA_DA_CLASSE =', ';'],
  ['const QUADRO =', ';'], ['const CONTORNO =', ';'], ['const deHex =', ';'], ['const paraHex =', ';'], ['const sombra =', ';'], ['const luz =', ';'], ['const COM_LUZ =', ';'], ['const PEGADA =', ';'], ['const CORDA_ARCO =', ';'], ['function pegada(', '}'], ['const PARADO =', ';'], ['function tela(', '}'], ['function montaHeroi(', '}'],
  ['const heroView=', ';'], ['const flipped=', ';'], ['function drawFrame(', '}'], ['function drawHero(', '}'], ['const STEP_MS=', ';'], ['const heroMove=', ';'], ['function heroSprite(', '}'], ['const DEFAULT_WEAPON=', ';'], ['function heroFrame(', '}'],
  ['const FOES=', ';'], ['for(const k in CONFIG_FOES)', ';'], ['const MINI_IDS=', ';'],
  ['const RELICS=', ';'], ['const SLN=', ';'], ['const MK=', ';'], ['const BASE_ITEMS=', ';'], ['const BASE_ART=', ';'], ['const WEAPONS=', ';'], ['const WEAPON_PATCH=', ';'], ['const WEAPON_ART=', ';'], ['const ITEMS=', ';'], ['const ITEM_ART=', ';'], ['const ITEM_BY_NAME=', ';'], ['const RUM=', ';'], ['const HP_POTION=', ';'], ['const MP_POTION=', ';'],
  ['const TPL=', ';'], ['const DIRS=', ';'], ['const SECN=', ';'], ['const RN=', ';'], ['function mix(', '}'], ['const SANE =', ';'], ['const CURSED =', ';'],
  ['const rnd=', ';'],
  ['const CC=', ';'], ['const CLASSES=', ';'], ['const CLASS_IDS=', ';'],
  ['const OPEN_CLASSES=', ';'], ['const SUBS=', ';'],
  ['const CARDS=', ';'], ['for(const id of CLASS_IDS){', '}'],
  ['function reachesAll(', '}'], ['function genArcadeMap(', '}'],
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

const saida = `// GERADO por tools/atelie/build.mjs a partir dos módulos em public/js. Não edite à mão:
// altere o jogo e rode "node tools/atelie/build.mjs" de novo.
(function(){
${partes.join('\n')}
window.JOGO={SHOTS,flightMs,drawShot,drawHit,CONFIG_CLASSES,CONFIG_MAP,CONFIG_HAZARD,CONFIG_LEVEL,CONFIG_DIFF,CONFIG_CARDS,CONFIG_FOES,CONFIG_STORY,CONFIG_MINI,CONFIG_ARCADE,CONFIG_LOOT,CONFIG_COMBAT,
 P,SP,HERO_BODY,HERO_BOOTS,HERO_ARMOR,HERO_SHIELD,HERO_HELMET,HERO_AMULET,HERO_WEAPONS,HERO_GEAR,heroSprite,
 FOES,MINI_IDS,RELICS,SLN,MK,ITEMS,ITEM_ART,RUM,HP_POTION,MP_POTION,TPL,DIRS,SECN,RN,mix,SANE,CURSED,CLASSES,CLASS_IDS,OPEN_CLASSES,SUBS,CARDS,
 mapaDeExemplo(){const m=genArcadeMap(rnd,CONFIG_MAP);return{rooms:m.rooms,inicio:m.start}}};
})();
`;
const destino = new URL('tools/atelie/jogo.js', raiz);
writeFileSync(destino, saida);
console.log(`jogo.js gerado: ${partes.length} declarações, ${saida.length} bytes em ${fileURLToPath(destino)}`);
