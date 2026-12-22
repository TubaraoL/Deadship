// Cartas na viagem: efeitos das cartas de equipamento, sorteio, cartas e dobrões deixados na sala.
import { CONFIG_CARDS, CONFIG_LOOT } from './config.js';
import { itemIconHTML } from './art/canvas.js';
import { CARDS } from './data/cards.js';
import { ITEM_BY_NAME, SLN, mdesc } from './data/items.js';
import { rollRoomItem, rollStrongItem } from './loot.js';
import { H, W } from './map.js';
import { fl, fx } from './render.js';
import { saveRun } from './save.js';
import { toast } from './screens/deck.js';
import { G, L, addMax, free } from './state.js';
import { arcadeLoot, storyLoot } from './story/loot.js';
import { now } from './util.js';

export function recalcCm(){const h=G.h,cm={mov:0,range:0,atk:0,red:0,enemyDie:0,healKill:0,dmgMult:1};
 for(const id of G.hand.equips){if(!id)continue;const m=CARDS[id].mods;for(const k in m){if(k=='hp'||k=='maxMp')continue;if(k=='dmgMult')cm.dmgMult*=m[k];else cm[k]=(cm[k]||0)+m[k]}}h.cm=cm}
export function equipCard(id,slot){const h=G.h,m=CARDS[id].mods;G.hand.equips[slot]=id;if(m.hp)addMax(h,m.hp);if(m.maxMp){h.maxMp=Math.max(1,h.maxMp+m.maxMp);h.mp=Math.min(h.maxMp,h.mp+Math.max(0,m.maxMp))}recalcCm()}
export function unequipCard(slot){const h=G.h,id=G.hand.equips[slot];if(!id)return;const m=CARDS[id].mods;G.hand.equips[slot]=null;if(m.hp)addMax(h,-m.hp);if(m.maxMp){h.maxMp=Math.max(1,h.maxMp-m.maxMp);h.mp=Math.min(h.mp,h.maxMp)}recalcCm()}
export function expireEquips(){for(let i=0;i<G.hand.equips.length;i++)unequipCard(i);G.own=G.own.filter(id=>CARDS[id].t!='equip');recalcCm()} // equipamentos especiais duram só o andar
function rollCard(){const w=CONFIG_CARDS.rarity,pool=Object.keys(CARDS).filter(id=>!CARDS[id].cls&&!G.own.includes(id));if(!pool.length)return null;
 const tot=pool.reduce((s,id)=>s+(w[CARDS[id].rar]||10),0);let r=Math.random()*tot;for(const id of pool){r-=(w[CARDS[id].rar]||10);if(r<=0)return id}return pool[0]}
function gainCard(id){if(!G.own.includes(id))G.own.push(id);const c=CARDS[id];let placed=false;
 if(c.t=='skill'){const i=G.hand.skills.indexOf(null);if(i>0){G.hand.skills[i]=id;placed=true}}else{const i=G.hand.equips.indexOf(null);if(i>=0){equipCard(id,i);placed=true}}
 toast(`${c.ic} ${c.n}`,c.t=='skill'?`${c.desc} Custo ${c.cost} MP · uma carta de ação por turno.`:`${c.pro} · ${c.con}. Dura até o fim do andar.`);L(`Carta obtida: ${c.n}${placed?' (equipada)':' (na coleção)'}.`)}
// O que a sala limpa deixa no chão. Arcade: uma carta a cada CONFIG_CARDS.cardEvery salas comuns. História: a cadência de cartas e itens (ver story/loot.js).
// Miniboss, nos dois modos: um item forte, fora da cadência. Sem carta ou item novo para sortear, cai uma pilha de dobrões.
export function spawnDrops(r){const kinds=[],cx0=Math.floor(W/2),cy0=Math.floor(H/2),cells=[];r.drops=r.drops||[];
 if(r.t=='mini')kinds.push('strong');
 else if(G.mode=='historia'){const lt=storyLoot(r.t,G.loot||0);if(lt.card)kinds.push('card');if(lt.item)kinds.push('item');if(lt.counts)G.loot=(G.loot||0)+1}
 else{const lt=arcadeLoot(r.t,G.loot||0,CONFIG_CARDS.cardEvery);if(lt.card)kinds.push('card');if(lt.counts)G.loot=(G.loot||0)+1}
 for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++)cells.push([x,y,Math.abs(x-cx0)+Math.abs(y-cy0)+Math.random()*.5]);cells.sort((a,b)=>a[2]-b[2]);
 for(const kind of kinds){const c=cells.find(c=>free(c[0],c[1])&&!r.drops.some(d=>d.x==c[0]&&d.y==c[1]));if(!c)break;
  let drop={gold:CONFIG_LOOT.pileGold};
  if(kind=='card'){const id=rollCard();if(id)drop={id}}
  else if(kind=='strong'){const it=rollStrongItem();drop=it?{item:it.n}:{gold:CONFIG_LOOT.miniGold}}
  else{const it=rollRoomItem(r);if(it)drop={item:it.n}}
  r.drops.push({...drop,x:c[0],y:c[1],t0:now()});fx({k:'cardpop',x:c[0],y:c[1],d:700})}
 G.drops=r.drops}
// Item pego do chão: vai para a mochila; equipar é pelo botão EQUIP.
function gainItem(name){const it=ITEM_BY_NAME[name];if(!it)return;G.inv.push(it);
 toast(`${itemIconHTML(it)}${it.n}`,`${SLN[it.sl]} · ${mdesc(it)}. Está na mochila: equipe pelo botão EQUIP.`);L(`Item obtido: ${it.n} (na mochila).`)}
export function checkPickup(){const h=G.h,i=G.drops.findIndex(d=>d.x==h.x&&d.y==h.y);if(i<0)return;const d=G.drops.splice(i,1)[0];
 if(d.gold){G.gold+=d.gold;fl(h,'+'+d.gold+' $','#f2d230');L(`Pilha de ${d.gold} dobrões coletada.`)}else{if(d.item)gainItem(d.item);else gainCard(d.id);fx({k:'poof',x:h.x,y:h.y,d:320})}saveRun()}
