// Cartas na viagem: efeitos das cartas de equipamento, sorteio, cartas e dobrões deixados na sala.
import { CONFIG_CARDS, CONFIG_LOOT } from './config.js';
import { itemIconHTML } from './art/canvas.js';
import { CARDS, cardFits, cleanDrops, equipsOf, skillPool } from './data/cards.js';
import { SUBS } from './data/subclasses.js';
import { ITEM_BY_NAME, SLN, fxHTML, mdesc } from './data/items.js';
import { rollRoomItem, rollStrongItem } from './loot.js';
import { H, W } from './map.js';
import { fl, fx } from './render.js';
import { saveRun } from './save.js';
import { toast } from './screens/deck.js';
import { app } from './screens/shop.js';
import { G, L, addMax, free, secOf, skillSlots } from './state.js';
import { snd } from './sound.js';
import { cooldownText } from './skills.js';
import { arcadeLoot, equipTier, storyLoot } from './story/loot.js';
import { mine, owned } from './party.js';
import { gearMax, now } from './util.js';

// Primeiro espaço de habilidade vazio entre os abertos (o primeiro é o da carta principal); -1 se não houver.
export function freeSkillSlot(){for(let i=1;i<skillSlots();i++)if(!G.hand.skills[i])return i;return -1}
// O que as cartas de equipamento mudam no herói. Vida máxima (`hp`, `hpPct`) mexe no herói na hora de equipar e volta ao
// tirar; o resto é somado em h.cm e lido pelo combate:
//   mov, movPct, range, atk, red, dmgMult, attacks, healKill   atributos
//   enemyDie / heroDie   somam ao dado de ataque dos inimigos / do herói
//   oneDie               o herói ataca com um dado só, sem a vantagem
//   takeMore             sofre mais dano por golpe          selfDmg   perde vida a cada ataque básico
//   potHalf              poção de vida cura metade          goldPct   mais dobrões por sala      recharge   turnos a menos na recarga das cartas
const NOW=['hp','hpPct'];
export function recalcCm(){const h=G.h,cm={mov:0,movPct:0,range:0,atk:0,red:0,enemyDie:0,heroDie:0,healKill:0,attacks:0,oneDie:0,takeMore:0,selfDmg:0,potHalf:0,goldPct:0,recharge:0,dmgMult:1};
 for(const id of G.hand.equips){if(!id)continue;const m=CARDS[id].mods;for(const k in m){if(NOW.includes(k))continue;if(k=='dmgMult')cm.dmgMult*=m[k];else cm[k]=(cm[k]||0)+m[k]}}h.cm=cm}
// `G.hand.life[slot]` guarda quanta vida máxima a carta daquele espaço deu ou tirou, para devolver exatamente isso ao sair
// (a penitência em % é calculada sobre a vida máxima do momento em que a carta entra).
export function equipCard(id,slot){const h=G.h,m=CARDS[id].mods,life=(m.hp||0)+(m.hpPct?-Math.ceil(h.max*-m.hpPct/100):0);G.hand.equips[slot]=id;
 (G.hand.life||(G.hand.life=[0,0]))[slot]=life;if(life)gearMax(h,life);recalcCm()}
export function unequipCard(slot){const h=G.h,id=G.hand.equips[slot];if(!id)return;const life=(G.hand.life||[])[slot]||0;G.hand.equips[slot]=null;
 if(G.hand.life)G.hand.life[slot]=0;if(life)gearMax(h,-life);recalcCm()}
// O movimento do herói nunca fica abaixo de 1, então uma carta que tira movimento só entra se ele ainda tiver o que pagar: senão a
// penitência sairia de graça. Pelo mesmo motivo, não dá para tirar depois a bota ou a carta que estava pagando a conta.
const rawMov=(mov,ids)=>{let add=0,pct=0;for(const id of ids)if(id){add+=CARDS[id].mods.mov||0;pct+=CARDS[id].mods.movPct||0}return Math.floor((mov+add)*(1+pct/100))};
const costsMov=id=>!!id&&(CARDS[id].mods.mov<0||CARDS[id].mods.movPct<0);
export function cantPayMov(id){if(!costsMov(id))return false;const on=G.hand.equips,next=rawMov(G.h.mov,[...on,id]);return next<1||next>=rawMov(G.h.mov,on)}
// `lost` = movimento que sai com o item; `slot` = espaço da carta que sai. Devolve o nome da carta que ficaria sem pagar, ou null.
export function movOwed(lost,slot=-1){const on=G.hand.equips.filter((id,i)=>id&&i!=slot),gives=slot<0?lost>0:CARDS[G.hand.equips[slot]].mods.mov>0,owes=on.find(costsMov);
 return gives&&owes&&rawMov(G.h.mov-lost,on)<1?CARDS[owes].n:null}
export function expireEquips(){for(let i=0;i<G.hand.equips.length;i++)unequipCard(i);G.own=G.own.filter(id=>CARDS[id].t!='equip');recalcCm()} // equipamentos especiais duram só o andar
// Sorteio por raridade entre as cartas que o herói ainda não tem. Habilidade e equipamento têm sorteios separados.
function rollFrom(pool){const w=CONFIG_CARDS.rarity;pool=pool.filter(id=>!G.own.includes(id)&&!G.hand.skills.includes(id));if(!pool.length)return null;
 const tot=pool.reduce((s,id)=>s+(w[CARDS[id].rar]||10),0);let r=Math.random()*tot;for(const id of pool){r-=(w[CARDS[id].rar]||10);if(r<=0)return id}return pool[0]}
// Carta de habilidade: antes da subclasse, uma carta base da classe; depois, as base que faltam e as da subclasse, juntas.
const rollSkill=()=>rollFrom(skillPool(G.h));
// Carta de equipamento: a faixa é sorteada pelo trecho do andar ou do arco (as mais fortes aparecem perto do chefe, que é onde
// rendem, já que somem no fim do andar ou do arco). Sem carta nova na faixa sorteada, desce para a faixa de baixo.
const TIERS=['inicial','intermediario','forte','epico'];
function rollEquip(){const third=G.mode=='historia'?Math.min(2,Math.floor(3*(G.maxTier?G.tier/G.maxTier:0))):secOf(),tier=equipTier(third,Math.random()*100,CONFIG_CARDS.equipTiers);
 const have=id=>G.own.includes(id)||G.hand.equips.includes(id);
 for(let i=TIERS.indexOf(tier);i>=0;i--){const pool=equipsOf(TIERS[i]).filter(id=>!have(id));if(pool.length)return pool[Math.floor(Math.random()*pool.length)]}
 const any=Object.keys(CARDS).filter(id=>CARDS[id].t=='equip'&&!have(id));return any.length?any[Math.floor(Math.random()*any.length)]:null}
// Cartas de equipamento de antes das faixas (partida salva antiga): os números mudaram, então elas saem da mão devolvendo
// exatamente o que tinham dado ou tirado de vida máxima.
const LEGACY={pirata:{hp:-4},chapeu:{hp:8},bussola:{hp:-3},perola:{hp:-4}};
function dropLegacy(g){const h=g.h;if(g.hand.life)return;g.hand.life=[0,0];
 g.hand.equips.forEach((id,i)=>{if(!id)return;const m=LEGACY[id]||{};if(m.hp)addMax(h,-m.hp);g.hand.equips[i]=null});
 g.own=(g.own||[]).filter(id=>!CARDS[id]||CARDS[id].t!='equip')}
// Partida salva com itens de antes: a viagem guarda uma cópia dos números, e cada item fica com os de hoje (o que dava mana, as armas que ganharam
// efeito e perderam força). O herói acompanha a troca.
export const gearNow=it=>{const cur=it&&it.m&&ITEM_BY_NAME[it.n];return cur&&JSON.stringify(cur.m)!=JSON.stringify(it.m)?{...it,m:cur.m}:it};
export function refreshGear(g){const now=gearNow;
 for(const k in g.h.eq||{}){const old=g.h.eq[k],it=now(old);if(it!==old){app(g.h,old.m,-1);app(g.h,it.m,1);g.h.eq[k]=it}}
 g.inv=(g.inv||[]).map(now);g.stock=(g.stock||[]).map(now)}
// Partida salva antes das subclasses (ou com carta que deixou de existir): tira da coleção e da mão o que não serve mais
// para este herói. A primeira posição é sempre a carta principal: a da subclasse, se houver, ou a de classe.
export function cleanCards(g){dropLegacy(g);const h=g.h,fits=id=>cardFits(id,h),main=SUBS[h.sub]&&SUBS[h.sub].cls==h.classId?SUBS[h.sub].main:'skill_'+h.classId;
 if(!SUBS[h.sub]||SUBS[h.sub].cls!=h.classId)h.sub=null;
 g.own=(g.own||[]).filter(fits);while(g.hand.skills.length<4)g.hand.skills.push(null);
 g.hand.skills=g.hand.skills.slice(0,4).map((id,i)=>i==0?main:i<(h.sub?4:3)&&id&&fits(id)&&CARDS[id].t=='skill'&&!CARDS[id].cls&&!CARDS[id].main&&g.own.includes(id)?id:null);
 g.hand.equips=g.hand.equips.map(id=>id&&CARDS[id]&&CARDS[id].t=='equip'?id:null);
 for(const r of Object.values(g.rooms))if(r.drops)r.drops=cleanDrops(r.drops,h)} // carta antiga no chão de uma sala travava o jogo ao ser pega
// Carta pega do chão. A de habilidade vai para um espaço livre da mão, se houver. A de equipamento vai sempre para a coleção:
// ela tem penitência (pode tirar vida máxima ou movimento), então é o jogador que decide se equipa, pelo baralho.
function gainCard(id){if(!G.own.includes(id))G.own.push(id);const c=CARDS[id];let placed=false;
 if(c.t=='skill'){const i=freeSkillSlot();if(i>0){G.hand.skills[i]=id;placed=true}}
 snd('pega-carta');toast(`${c.ic} ${c.n}`,c.t=='skill'?`${c.desc} Custo ${c.cost} MP · ${cooldownText(id)}.`:`${c.pro} · ${c.con}. Está na coleção: abra CARTAS para equipar. Dura até o fim do ${G.mode=='historia'?'arco':'andar'}.`);L(`Carta obtida: ${c.n}${placed?' (na mão)':' (na coleção)'}.`)}
// O que a sala limpa deixa no chão, pela cadência de cada modo (ver story/loot.js): carta de habilidade, item e carta de equipamento.
// Miniboss, nos dois modos: um item forte, fora da cadência. Sem carta ou item novo para sortear, cai uma pilha de dobrões.
export function spawnDrops(r){const kinds=[],cx0=Math.floor(W/2),cy0=Math.floor(H/2),cells=[];r.drops=r.drops||[];
 if(r.t=='mini')kinds.push('strong');
 else{const lt=G.mode=='historia'?storyLoot(r.t,G.loot||0):arcadeLoot(r.t,G.loot||0,CONFIG_CARDS.cardEvery);
  if(lt.skill)kinds.push('skill');if(lt.item)kinds.push('item');if(lt.equip)kinds.push('equip');if(lt.counts)G.loot=(G.loot||0)+1}
 for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++)cells.push([x,y,Math.abs(x-cx0)+Math.abs(y-cy0)+Math.random()*.5]);cells.sort((a,b)=>a[2]-b[2]);
 for(const kind of kinds){const c=cells.find(c=>free(c[0],c[1])&&!r.drops.some(d=>d.x==c[0]&&d.y==c[1]));if(!c)break;
  let drop={gold:CONFIG_LOOT.pileGold};
  if(kind=='skill'||kind=='equip'){const id=kind=='skill'?rollSkill():rollEquip();if(id)drop={id}}
  else if(kind=='strong'){const it=rollStrongItem();drop=it?{item:it.n}:{gold:CONFIG_LOOT.miniGold}}
  else{const it=rollRoomItem(r);if(it)drop={item:it.n}}
  r.drops.push(owned({...drop,x:c[0],y:c[1],t0:now()}));fx({k:'cardpop',x:c[0],y:c[1],d:700})}
 if(kinds.length)snd('premio-aparece',{delay:.1,vol:.9});G.drops=r.drops}
// Item pego do chão: vai para a mochila; equipar é pelo botão EQUIP.
function gainItem(name){const it=ITEM_BY_NAME[name];if(!it)return;G.inv.push(it);snd(it.tier=='forte'||it.tier=='epico'?'pega-item-forte':'pega-item');
 toast(`${itemIconHTML(it)}${it.n}`,`${SLN[it.sl]} · ${mdesc(it)}. Está na mochila: equipe pelo botão EQUIP.${fxHTML(it)}`);L(`Item obtido: ${it.n} (na mochila).`)}
export function checkPickup(){const h=G.h,i=G.drops.findIndex(d=>d.x==h.x&&d.y==h.y&&(!G.party||mine(d)));if(i<0)return;const d=G.drops.splice(i,1)[0];
 if(d.gold){snd('pega-dobrao');G.gold+=d.gold;fl(h,'+'+d.gold+' $','#f2d230');L(`Pilha de ${d.gold} dobrões coletada.`)}else{if(d.item)gainItem(d.item);else gainCard(d.id);fx({k:'poof',x:h.x,y:h.y,d:320})}saveRun()}
