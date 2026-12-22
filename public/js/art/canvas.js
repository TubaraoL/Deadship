// Transforma os desenhos em imagens: sprites de inimigos e cenário, e o herói montado em camadas pelo equipamento.
import { HERO_AMULET, HERO_ARMOR, HERO_BODY, HERO_HELMET, HERO_WEAPONS, P, SP } from './sprites.js';

const IMG={};
export const CV={};
export const WH={};
export const RD={};
function sprCanvas(k,col){const c=document.createElement('canvas');c.width=c.height=10;const x=c.getContext('2d');
SP[k].forEach((row,j)=>[...row].forEach((ch,i)=>{if(P[ch]){x.fillStyle=col||P[ch];x.fillRect(i,j,1,1)}}));return c}
for(const k in SP){CV[k]=sprCanvas(k);WH[k]=sprCanvas(k,'#ffffff');RD[k]=sprCanvas(k,'#ff4a3a');IMG[k]=CV[k].toDataURL()}
let heroCache={key:'',base:null,white:null,red:null};
export function heroSprite(h,tint=''){
 const eq=h.eq||{},armor=eq.a?.n||'',weapon=eq.w?.n||'',amulet=eq.t?.n||'',cls=h.classId||'warrior';
 const key=[cls,armor,weapon,amulet].join('|');
 if(heroCache.key!==key){
  const palette={warrior:['#3a6fd8','#f2d230','#b9bfcc'],mage:['#7044a0','#5ad2ea','#d3c5ed'],archer:['#477c4a','#d8bb74','#b9bfcc'],assassin:['#51445c','#b369d4','#9ba0ae'],bard:['#a64147','#f2d230','#e6c47d'],ladino:['#2f6f5f','#d6b14a','#9aa3ad']}[cls]||['#3a6fd8','#f2d230','#b9bfcc'];
  const armorBase=armor.includes('Oficial')?'#913b42':armor.includes('Névoa')?'#667c9b':armor?'#77808c':palette[0];
  const armorTrim=armor.includes('Névoa')?'#8ee0dc':armor?'#d6ba75':palette[1];
  const helm=armor.includes('Névoa')?'#86c9cf':armor?'#aeb6c1':palette[2];
  const blade=cls=='mage'?'#8be8ee':cls=='bard'?'#e6c47d':weapon.includes('Cutelo')?'#d6c5a4':weapon.includes('Faca')?'#c5d8dd':'#d2d8df';
  const defaultWeapon={warrior:'default',mage:'staff',archer:'bow',assassin:'knife',bard:'lute',ladino:'knife'}[cls]||'default';
  const weaponRows=weapon.includes('Faca')?HERO_WEAPONS.knife:weapon.includes('Cutelo')?HERO_WEAPONS.heavy:weapon?HERO_WEAPONS.default:HERO_WEAPONS[defaultWeapon];
  const build=color=>{
   const c=document.createElement('canvas');c.width=c.height=10;const x=c.getContext('2d');x.imageSmoothingEnabled=false;
   const paint=(rows,pal)=>rows.forEach((row,y)=>[...row].forEach((ch,xx)=>{if(ch!=='.'&&pal[ch]){x.fillStyle=color||pal[ch];x.fillRect(xx,y,1,1)}}));
   paint(HERO_BODY,P);
   paint(HERO_ARMOR,{...P,b:armorBase,y:armorTrim,l:armor?'#e4d6b5':P.l});
   paint(HERO_HELMET,{...P,y:armorTrim,l:helm});
   paint(weaponRows,{...P,l:blade,y:armor?'#d6ba75':P.y});
   if(amulet)paint(HERO_AMULET,{...P,k:P.k,y:'#f4ca55'});
   return c;
  };
  heroCache={key,base:build(''),white:build('#fff'),red:build('#ff4a3a')};
 }
 return tint==='r'?heroCache.red:tint==='w'?heroCache.white:heroCache.base;
}
