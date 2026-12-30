// Transforma os desenhos em imagens: sprites de inimigos e cenário, e o herói montado em camadas pelo equipamento.
import { ITEM_LOOK } from '../data/item-list.js';
import { ITEM_ART, ITEM_BY_NAME } from '../data/items.js';
import { FRAME, inHand } from './hand.js';
import { HERO_AMULET, HERO_ARMOR, HERO_BODY, HERO_BOOTS, HERO_GEAR, HERO_HELMET, HERO_SHIELD, HERO_WEAPONS, P, SP } from './sprites.js';

const IMG={};
// Cópia de um desenho banhada numa cor, guardada por desenho: fantasmas, lobos espectrais, o gêmeo e as estátuas (allies.js).
const washed=new WeakMap();
export function wash(img,color){let m=washed.get(img);if(!m)washed.set(img,m={});if(!m[color]){const c=document.createElement('canvas'),x=c.getContext('2d');c.width=img.width;c.height=img.height;x.drawImage(img,0,0);x.globalCompositeOperation='source-atop';x.fillStyle=color;x.fillRect(0,0,c.width,c.height);m[color]=c}return m[color]}
export const CV={};
export const WH={};
export const RD={};
function sprCanvas(k,col){const c=document.createElement('canvas');c.width=c.height=SP[k].length;const x=c.getContext('2d');
SP[k].forEach((row,j)=>[...row].forEach((ch,i)=>{if(P[ch]){x.fillStyle=col||P[ch];x.fillRect(i,j,1,1)}}));return c}
for(const k in SP){CV[k]=sprCanvas(k);WH[k]=sprCanvas(k,'#ffffff');RD[k]=sprCanvas(k,'#ff4a3a');IMG[k]=CV[k].toDataURL()}
// Endereço da imagem de um sprite, para usar em <img> (as poções do painel e da loja).
export const spriteURL=k=>IMG[k];
// Ícone de um item, desenhado uma vez e guardado: `c` é a imagem para o tabuleiro e `url` serve para as janelas em HTML.
const iconCache={};
export function itemIcon(name){if(!iconCache[name]){const rows=ITEM_ART[name];if(!rows)return null;const c=document.createElement('canvas');c.width=c.height=rows.length;const x=c.getContext('2d');
 rows.forEach((row,j)=>[...row].forEach((ch,i)=>{if(P[ch]){x.fillStyle=P[ch];x.fillRect(i,j,1,1)}}));iconCache[name]={c,url:c.toDataURL()}}return iconCache[name]}
// Ícone para usar no HTML das janelas, com o brilho da faixa do item. Sem desenho, cai para o símbolo antigo.
export const itemIconHTML=it=>{const ic=itemIcon(it.n);return ic?`<img class="ico t-${it.tier||'inicial'}" src="${ic.url}" alt="">`:(it.ic||'')+' '};
// Sombra de uma cor: é o que as letras maiúsculas das camadas recebem quando a cor vem da classe ou do equipamento.
const shade=hex=>'#'+[1,3,5].map(i=>Math.round(parseInt(hex.slice(i,i+2),16)*.7).toString(16).padStart(2,'0')).join('');
const heroCache=new Map(); // os últimos heróis montados: em dupla são dois na mesma tela
// O herói com a arma sai num quadro de FRAME.w × FRAME.h, maior que os 16×16 dele: a arma passa da casa. `drawHero` desenha esse quadro de modo que
// o corpo ocupe o quadrado de lado `s` com o canto em (X, Y). `heroSprite` é só a casa de 16×16, para os retratos sem arma equipada.
export function drawHero(x,h,X,Y,s,tint=''){const u=s/16;x.drawImage(heroFrame(h,tint),X-FRAME.x*u,Y-FRAME.y*u,FRAME.w*u,FRAME.h*u)}
export function heroSprite(h){const c=document.createElement('canvas');c.width=c.height=16;c.getContext('2d').drawImage(heroFrame(h),-FRAME.x,-FRAME.y);return c}
export function heroFrame(h,tint=''){
 const eq=h.eq||{},armor=eq.a?.n||'',weapon=eq.w?.n||'',amulet=eq.t?.n||'',boots=eq.b?.n||'',cls=h.classId||'warrior';
 const key=[cls,armor,weapon,amulet,boots].join('|');
 if(!heroCache.has(key)){
  const palette={warrior:['#3a6fd8','#f2d230','#b9bfcc'],mage:['#7044a0','#5ad2ea','#d3c5ed'],archer:['#477c4a','#d8bb74','#b9bfcc'],assassin:['#51445c','#b369d4','#9ba0ae'],bard:['#a64147','#f2d230','#e6c47d'],ladino:['#2f6f5f','#d6b14a','#9aa3ad']}[cls]||['#3a6fd8','#f2d230','#b9bfcc'];
  const la=ITEM_LOOK[armor],art=ITEM_ART[weapon],held=art&&inHand(art,ITEM_BY_NAME[weapon].k,ITEM_BY_NAME[weapon].id),[armorBase,armorTrim,helm]=palette.map((c,i)=>la&&la.c[i]||c); // cores do item; a que faltar fica a da classe
  const blade=cls=='mage'?'#8be8ee':cls=='bard'?'#e6c47d':'#d2d8df';
  const defaultWeapon={warrior:'default',mage:'staff',archer:'bow',assassin:'knife',bard:'lute',ladino:'knife'}[cls]||'default';
  const weaponRows=HERO_WEAPONS[defaultWeapon]; // sem arma equipada: a de sempre da classe
  const build=color=>{
   const c=document.createElement('canvas');c.width=FRAME.w;c.height=FRAME.h;const x=c.getContext('2d');x.imageSmoothingEnabled=false;
   const paint=(rows,pal,dx=0,dy=0)=>rows.forEach((row,y)=>[...row].forEach((ch,xx)=>{if(ch!=='.'&&pal[ch]){x.fillStyle=color||pal[ch];x.fillRect(FRAME.x+dx+xx,FRAME.y+dy+y,1,1)}}));
   const weaponTrim=armor?'#d6ba75':P.y;
   paint(HERO_BODY,P);
   if(boots)paint(HERO_BOOTS,P);
   paint(la&&la.f=='robe'?HERO_GEAR.robe:HERO_ARMOR,{...P,b:armorBase,B:shade(armorBase),y:armorTrim,Y:shade(armorTrim)});
   if(amulet)paint(HERO_AMULET,{...P,y:'#f4ca55',Y:shade('#f4ca55')});
   if(cls=='warrior')paint(HERO_SHIELD,{...P,y:armorTrim,Y:shade(armorTrim)}); // o escudo faz parte da aparência só do Guerreiro
   paint(HERO_HELMET,{...P,y:armorTrim,Y:shade(armorTrim),l:helm,L:shade(helm)});
   if(held){paint(held.linhas,P,held.x,held.y);for(const[px,py,ch]of held.punho)paint([ch],P,px,py)}
   else paint(weaponRows,{...P,l:blade,L:shade(blade),y:weaponTrim,Y:shade(weaponTrim)});
   return c;
  };
  if(heroCache.size>5)heroCache.delete(heroCache.keys().next().value);heroCache.set(key,{base:build(''),white:build('#fff'),red:build('#ff4a3a')});
 }
 const c=heroCache.get(key);return tint==='r'?c.red:tint==='w'?c.white:c.base;
}
