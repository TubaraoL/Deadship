// Transforma os desenhos em imagens: sprites de inimigos e cenário, e o herói de 16×24 montado em camadas pelo equipamento (hero-pose.js).
import { ITEM_LOOK } from '../data/item-list.js';
import { ITEM_ART, ITEM_BY_NAME } from '../data/items.js';
import { ALTOS } from './altos.js';
import { FRAME, giraNaMao, inHand } from './hand.js';
import { ATAQUES } from './hero-anim.js';
import { ARMA_DA_CLASSE, ARMA_DE_SEMPRE, CORES } from './hero-art.js';
import { montaHeroi } from './hero-pose.js';
import { HERO_WEAPONS, P, SP } from './sprites.js';

const IMG={};
// Cópia de um desenho banhada numa cor, guardada por desenho: fantasmas, lobos espectrais, o gêmeo e as estátuas (allies.js).
const washed=new WeakMap();
export function wash(img,color){let m=washed.get(img);if(!m)washed.set(img,m={});if(!m[color]){const c=document.createElement('canvas'),x=c.getContext('2d');c.width=img.width;c.height=img.height;x.drawImage(img,0,0);x.globalCompositeOperation='source-atop';x.fillStyle=color;x.fillRect(0,0,c.width,c.height);m[color]=c}return m[color]}
export const CV={};
export const WH={};
export const RD={};
function gridCanvas(g,col){const c=document.createElement('canvas');c.width=g[0].length;c.height=g.length;const x=c.getContext('2d');
g.forEach((row,j)=>[...row].forEach((ch,i)=>{if(P[ch]){x.fillStyle=col||P[ch];x.fillRect(i,j,1,1)}}));return c}
const sprCanvas=(k,col)=>gridCanvas(SP[k],col);
// O corpo inteiro de quem anda em pé (altos.js): no tabuleiro, na vila e nas cenas. `CV` continua sendo o retrato de 16×16 de cada um.
export const TALL={},TALL_W={},TALL_R={};
for(const k in ALTOS){TALL[k]=gridCanvas(ALTOS[k]);TALL_W[k]=gridCanvas(ALTOS[k],'#ffffff');TALL_R[k]=gridCanvas(ALTOS[k],'#ff4a3a')}
for(const k in SP){CV[k]=sprCanvas(k);WH[k]=sprCanvas(k,'#ffffff');RD[k]=sprCanvas(k,'#ff4a3a');IMG[k]=CV[k].toDataURL()}
// Endereço da imagem de um sprite, para usar em <img> (as poções do painel e da loja).
export const spriteURL=k=>IMG[k];
// Ícone de um item, desenhado uma vez e guardado: `c` é a imagem para o tabuleiro e `url` serve para as janelas em HTML.
const iconCache={};
export function itemIcon(name){if(!iconCache[name]){const rows=ITEM_ART[name];if(!rows)return null;const c=document.createElement('canvas');c.width=c.height=rows.length;const x=c.getContext('2d');
 rows.forEach((row,j)=>[...row].forEach((ch,i)=>{if(P[ch]){x.fillStyle=P[ch];x.fillRect(i,j,1,1)}}));iconCache[name]={c,url:c.toDataURL()}}return iconCache[name]}
// Ícone para usar no HTML das janelas, com o brilho da faixa do item. Sem desenho, cai para o símbolo antigo.
export const itemIconHTML=it=>{const ic=itemIcon(it.n);return ic?`<img class="ico t-${it.tier||'inicial'}" src="${ic.url}" alt="">`:(it.ic||'')+' '};
// Sombra de uma cor: a mesma conta de hero-pose.js, para a arma de sempre da classe.
const shade=hex=>'#'+[1,3,5].map(i=>Math.round(parseInt(hex.slice(i,i+2),16)*.7).toString(16).padStart(2,'0')).join('');
const heroCache=new Map(); // os últimos heróis montados, por classe, equipamento, vista e quadro do movimento (em dupla são dois na tela; na vila, os amigos também)
// Para onde o herói olha: `look` é o último passo ou o alvo, [dx, dy]. Vista: f = de frente, c = de costas, l = de lado (para a esquerda, o desenho é espelhado).
export const heroView=h=>{const[dx,dy]=h.look||[0,1];return dy<0?'c':dx?'l':'f'};
const flipped=h=>heroView(h)=='l'&&h.look[0]<0;
// O herói sai num quadro de FRAME.w × FRAME.h: tem 16×24 e a arma passa do corpo. `drawHero` desenha esse quadro de modo que a casa dele
// (os 16×16 de baixo) ocupe o quadrado de lado `s` com o canto em (X, Y); a cabeça entra na casa de cima.
export function drawFrame(x,img,X,Y,s,flip=false){const u=s/16;if(!flip)return x.drawImage(img,X-FRAME.x*u,Y-FRAME.y*u,FRAME.w*u,FRAME.h*u);
 x.save();x.translate(X+s,Y);x.scale(-1,1);x.drawImage(img,-FRAME.x*u,-FRAME.y*u,FRAME.w*u,FRAME.h*u);x.restore()}
export function drawHero(x,h,X,Y,s,tint='',move=null){drawFrame(x,heroFrame(h,tint,move),X,Y,s,flipped(h))}
// O quadro do movimento na hora `n` (ms): andando, os quatro quadros do passo; parado, a respiração. `phase` tira dois heróis do mesmo compasso.
export const STEP_MS=110,BREATH_MS=800;
export const heroMove=(walking,n,phase=0)=>walking?{passo:Math.floor(n/STEP_MS)%4}:{resp:Math.floor((n+phase)/BREATH_MS)%2};
// Retrato: a cabeça e o peito, em 16×16, de frente (telas de ranking, o painel dos dados e as falas da vila).
export function heroSprite(h){const c=document.createElement('canvas');c.width=c.height=16;c.getContext('2d').drawImage(heroFrame({...h,look:null}),-FRAME.x,-(FRAME.y-10));return c}
// O movimento de ataque do herói: o do tipo da arma equipada (hero-anim.js). Sem arma equipada, Bardo, Assassino e Ladino usam a arma de sempre
// deles (alaúde e faca); Guerreiro, Arqueiro e Mago atacam sem movimento, porque a arma de sempre deles não é um ícone.
export function heroAttackKind(h){const w=h.eq?.w?.n,k=w&&ITEM_BY_NAME[w]?ITEM_BY_NAME[w].k:ARMA_DA_CLASSE[h.classId]||null;return k&&ATAQUES[k]?k:null}
const DEFAULT_WEAPON={warrior:'default',mage:'staff',archer:'bow'}; // quem não tem arma equipada segura a de sempre da classe
export function heroFrame(h,tint='',move=null){
 const eq=h.eq||{},armor=eq.a?.n||'',weapon=eq.w?.n||'',amulet=eq.t?.n||'',boots=eq.b?.n||'',cls=CORES[h.classId]?h.classId:'warrior',view=heroView(h);
 const key=[cls,armor,weapon,amulet,boots,view,move?(move.ataque?move.ataque+move.q:move.passo??'r'+(move.resp?1:0)):''].join('|');
 if(!heroCache.has(key)){
  const la=ITEM_LOOK[armor],art=ITEM_ART[weapon],it=art&&ITEM_BY_NAME[weapon];
  const blade=cls=='mage'?'#8be8ee':'#d2d8df',trim=armor?'#d6ba75':P.y;
  const arma=it?{icone:art,tipo:it.k,id:it.id}:ARMA_DA_CLASSE[cls]?{icone:ARMA_DE_SEMPRE[ARMA_DA_CLASSE[cls]],tipo:ARMA_DA_CLASSE[cls],id:''}
   :{fixa:HERO_WEAPONS[DEFAULT_WEAPON[cls]],pal:{...P,l:blade,L:shade(blade),y:trim,Y:shade(trim)}};
  const q=montaHeroi({pose:move,cls,vista:view,cores:la?la.c:null,robe:!!la&&la.f=='robe',botas:!!boots,amuleto:!!amulet,arma},{paleta:P,naMao:inHand,gira:giraNaMao});
  const build=color=>{const c=document.createElement('canvas');c.width=q.w;c.height=q.h;const x=c.getContext('2d');x.imageSmoothingEnabled=false;
   q.px.forEach((p,i)=>{if(p){x.fillStyle=color||p;x.fillRect(i%q.w,Math.floor(i/q.w),1,1)}});return c};
  if(heroCache.size>95)heroCache.delete(heroCache.keys().next().value);heroCache.set(key,{base:build(''),white:build('#fff'),red:build('#ff4a3a')});
 }
 const c=heroCache.get(key);return tint==='r'?c.red:tint==='w'?c.white:c.base;
}
