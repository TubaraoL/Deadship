// Transforma os desenhos em imagens: sprites de inimigos e cenário, e o herói montado em camadas pelo equipamento.
import { ITEM_ART, ITEM_LOOK } from '../data/item-list.js';
import { HERO_AMULET, HERO_ARMOR, HERO_BODY, HERO_BOOTS, HERO_GEAR, HERO_HELMET, HERO_SHIELD, HERO_WEAPONS, P, SP } from './sprites.js';

const IMG={};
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
let heroCache={key:'',base:null,white:null,red:null};
export function heroSprite(h,tint=''){
 const eq=h.eq||{},armor=eq.a?.n||'',weapon=eq.w?.n||'',amulet=eq.t?.n||'',boots=eq.b?.n||'',cls=h.classId||'warrior';
 const key=[cls,armor,weapon,amulet,boots].join('|');
 if(heroCache.key!==key){
  const palette={warrior:['#3a6fd8','#f2d230','#b9bfcc'],mage:['#7044a0','#5ad2ea','#d3c5ed'],archer:['#477c4a','#d8bb74','#b9bfcc'],assassin:['#51445c','#b369d4','#9ba0ae'],bard:['#a64147','#f2d230','#e6c47d'],ladino:['#2f6f5f','#d6b14a','#9aa3ad']}[cls]||['#3a6fd8','#f2d230','#b9bfcc'];
  const la=ITEM_LOOK[armor],lw=ITEM_LOOK[weapon],[armorBase,armorTrim,helm]=palette.map((c,i)=>la&&la.c[i]||c); // cores do item; a que faltar fica a da classe
  const blade=cls=='mage'?'#8be8ee':cls=='bard'?'#e6c47d':weapon.includes('Cutelo')?'#d6c5a4':weapon.includes('Faca')?'#c5d8dd':'#d2d8df';
  const defaultWeapon={warrior:'default',mage:'staff',archer:'bow',assassin:'knife',bard:'lute',ladino:'knife'}[cls]||'default';
  const weaponRows=weapon.includes('Faca')?HERO_WEAPONS.knife:weapon.includes('Cutelo')?HERO_WEAPONS.heavy:weapon?HERO_WEAPONS.default:HERO_WEAPONS[defaultWeapon];
  const wear=(rows,letters)=>[rows,{...P,...Object.fromEntries(letters.map((ch,i)=>[ch,lw.c[i]]))}]; // arco ou cajado com as cores do item
  const build=color=>{
   const c=document.createElement('canvas');c.width=c.height=HERO_BODY.length;const x=c.getContext('2d');x.imageSmoothingEnabled=false;
   const paint=(rows,pal)=>rows.forEach((row,y)=>[...row].forEach((ch,xx)=>{if(ch!=='.'&&pal[ch]){x.fillStyle=color||pal[ch];x.fillRect(xx,y,1,1)}}));
   const weaponTrim=armor?'#d6ba75':P.y;
   paint(HERO_BODY,P);
   if(boots)paint(HERO_BOOTS,P);
   paint(la&&la.f=='robe'?HERO_GEAR.robe:HERO_ARMOR,{...P,b:armorBase,B:shade(armorBase),y:armorTrim,Y:shade(armorTrim)});
   if(amulet)paint(HERO_AMULET,{...P,y:'#f4ca55',Y:shade('#f4ca55')});
   if(cls=='warrior')paint(HERO_SHIELD,{...P,y:armorTrim,Y:shade(armorTrim)}); // o escudo faz parte da aparência só do Guerreiro
   paint(HERO_HELMET,{...P,y:armorTrim,Y:shade(armorTrim),l:helm,L:shade(helm)});
   if(lw)paint(...wear(HERO_GEAR[lw.f],lw.f.startsWith('arco')?['n','N','y','l']:['n','p','w','y']));
   else paint(weaponRows,{...P,l:blade,L:shade(blade),y:weaponTrim,Y:shade(weaponTrim)});
   return c;
  };
  heroCache={key,base:build(''),white:build('#fff'),red:build('#ff4a3a')};
 }
 return tint==='r'?heroCache.red:tint==='w'?heroCache.white:heroCache.base;
}
