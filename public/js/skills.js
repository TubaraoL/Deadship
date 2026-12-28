// Skills das classes e cartas de ação: efeitos, prévia de alcance e uso.
import * as ArcherCards from './cards/archer.js';
import { adjTarget, dmg } from './cards/kit.js';
import * as MageCards from './cards/mage.js';
import * as WarriorCards from './cards/warrior.js';
import { afterAction, lineCells, rangedTarget, skillCells, skillHit, skillTarget, slideUnit, tgt } from './combat.js';
import { CONFIG_CARDS, CONFIG_CLASSES } from './config.js';
import { CARDS } from './data/cards.js';
import { CARD_LEAD, CARD_SOUNDS, OWN_FLIGHT } from './data/sounds.js';
import { inflict } from './effects.js';
import { CLASSES } from './data/classes.js';
import { hazardHit } from './map.js';
import { fl, fx } from './render.js';
import { toast } from './screens/deck.js';
import { R } from './screens/hud.js';
import { launch } from './shots.js';
import { snd } from './sound.js';
import { G, L, atkNow, cardReady, cmv, free } from './state.js';
import { toward } from './util.js';
import { cardRange, cardUsed, cheaper, seesThrough } from './weapons.js';

// Casas em volta de um alvo para onde o Assassino pode se teleportar: primeiro a de trás, depois as outras.
function around(e,dx,dy){const z=e.size||1;if(z==1)return[[e.x+dx,e.y+dy],[e.x,e.y-1],[e.x,e.y+1],[e.x-1,e.y],[e.x+1,e.y]];
 const cells=[],far=c=>(c[0]-G.h.x)*dx+(c[1]-G.h.y)*dy;for(let i=0;i<z;i++)cells.push([e.x+i,e.y-1],[e.x+i,e.y+z],[e.x-1,e.y+i],[e.x+z,e.y+i]);
 return cells.sort((a,b)=>far(b)-far(a))}

const SKILLS={
 warrior(c,cf){G.h.mp-=c.skillCost;G.prov={armor:cf.provArmor,t:cf.provTurns};G.armorTmp=cf.provArmor; // provocados, os inimigos atacam com desvantagem; a armadura (G.armorTmp) zera no fim da fase inimiga
  fx({k:'guard',d:500});for(const e of G.es)fl(e,'!','#ff9a4a');L(`${c.skill}: monstros atacam com desvantagem e você ganha +${cf.provArmor} de armadura · −${c.skillCost} MP.`);return true},
 mage(c,cf){const e=rangedTarget(cardRange('skill_'+G.h.classId),seesThrough());if(!e){L(`${c.skill}: nenhum alvo na linha e alcance.`);return false}
  G.h.mp-=c.skillCost;skillHit(e,dmg(cf.iceMult),c.skill,true);return true},
 archer(c,cf){const e=rangedTarget(cardRange('skill_'+G.h.classId),seesThrough());if(!e){L(`${c.skill}: nenhum alvo na linha e alcance.`);return false}
  const[dx,dy]=toward(G.h,e);G.h.mp-=c.skillCost;skillHit(e,Math.max(1,Math.ceil(atkNow()*cf.pushMult)),c.skill,true);
  if(G.es.includes(e)&&!(e.size>1)&&slideUnit(e,dx,dy,cf.pushDist)){fl(e,'EMPURRÃO','#ffe0a0');hazardHit(e)}
  if(slideUnit(G.h,-dx,-dy,cf.recoilDist)){fl(G.h,'RECUO','#ffe0a0');hazardHit(G.h)} // o recuo acontece mesmo se o alvo morrer
  return true},
 assassin(c,cf){const e=rangedTarget(cf.tpRange);if(!e){L(`${c.skill}: nenhum alvo na linha e alcance.`);return false}
  const[dx,dy]=toward(G.h,e),opts=around(e,dx,dy);
  const cell=opts.find(o=>(o[0]!=G.h.x||o[1]!=G.h.y)&&free(o[0],o[1]));if(!cell){L(`${c.skill}: sem espaço livre ao redor do alvo.`);return false}
  G.h.mp-=c.skillCost;fx({k:'poof',x:G.h.x,y:G.h.y,d:320});G.h.x=G.h.vx=cell[0];G.h.y=G.h.vy=cell[1];G.face=toward({x:cell[0],y:cell[1]},e);fx({k:'poof',x:cell[0],y:cell[1],d:320});
  skillHit(e,Math.max(1,Math.ceil(atkNow()*cf.backMult)),c.skill,false);
  if(!G.es.includes(e)){const back=Math.ceil(c.skillCost*cf.manaBackPct/100);G.h.mp=Math.min(G.h.maxMp,G.h.mp+back);L(`Abate! Devolve ${back} MP.`);fl(G.h,'+'+back+' MP','#7fd8ff')} // arredonda para cima
  hazardHit(G.h);
  return true},
 bard(c,cf){const imune=e=>((e.boss||e.mini)&&cf.bossImmune)||e.under||e.noStun>0, // chefe e minibosses não dançam; quem acabou de perder um turno, também não
  alvos=G.es.filter(e=>!imune(e));if(!alvos.length){L(`${c.skill}: os inimigos restantes são imunes.`);return false}
  G.h.mp-=c.skillCost;for(const e of G.es){if(imune(e)){if(!e.under)fl(e,'IMUNE','#bbb');continue}e.stun=Math.max(e.stun||0,cf.stunTurns);delete e.stunK;fl(e,'♪','#ffd2ff')}
  fx({k:'guard',d:500});L(`${c.skill}: ${alvos.length} monstro${alvos.length>1?'s':''} dançando por ${cf.stunTurns} turno${cf.stunTurns>1?'s':''} · −${c.skillCost} MP.`);return true},
 ladino(c,cf){const e=tgt();if(!e){L(`${c.skill}: inimigo adjacente necessário.`);return false}
  G.h.mp-=c.skillCost;const rest=Math.max(0,(e.bounty||0)-(e.stolen||0)),s=rest>0?Math.min(rest,Math.max(1,Math.floor(e.bounty*cf.stealPct/100))):0;
  if(s){e.stolen=(e.stolen||0)+s;G.gold+=s;fl(e,'+'+s+' $','#f2d230');L(`${c.skill}: roubou ${s} dobrão${s>1?'s':''}.`)} // rouba ANTES do golpe: se o monstro morrer, só o bounty restante é pago
  skillHit(e,Math.max(1,Math.floor(atkNow()/cf.stealDmgDiv)),c.skill,false);return true}
};
// ---- Cartas de ação (incluindo a skill da classe): não encerram o turno; cada uma da mão pode ser usada uma vez por turno, enquanto houver mana ----
// Os efeitos de cada carta ficam em cards/warrior.js, cards/archer.js e cards/mage.js; `CAN` diz se a carta pode ser usada agora
// quando o alvo padrão de `kind` não basta para saber.
const CARD_FX={...WarriorCards.FX,...ArcherCards.FX,...MageCards.FX};
const CAN={...WarriorCards.CAN,...ArcherCards.CAN,...MageCards.CAN};
// Prévia: casas que a carta acende (AREA) e inimigo que ela destaca (AIM), quando não são os de `kind`. AREA devolve null se não há alvo: vale a de `kind`.
const AREA={...WarriorCards.AREA,...ArcherCards.AREA,...MageCards.AREA},AIM={...WarriorCards.AIM,...ArcherCards.AIM,...MageCards.AIM};
// Cartas da mão que ainda cabem neste turno: não usadas e com mana para pagar. `nextCard` é a que o botão B abre: a primeira delas que pode
// ser usada agora; sem nenhuma, a primeira não usada.
export const cardsLeft=()=>G.hand.skills.filter(id=>cardReady(id)&&G.h.mp>=cardCost(id)).length;
export function nextCard(){const l=G.hand.skills,a=l.findIndex(id=>id&&cardUsable(id)),b=l.findIndex(cardReady);return Math.max(0,a>=0?a:b)}
// Turnos que a carta fica fora depois de usada. A principal (de classe ou da subclasse) volta todo turno; as outras esperam pelo menos 1,
// mesmo com as cartas de equipamento que apressam a recarga.
export const cardCooldown=id=>{const c=CARDS[id];return c.cls||c.main?0:Math.max(1,(c.cd||CONFIG_CARDS.cooldown[c.rar])-cmv('recharge'))};
export const cooldownText=id=>{const n=cardCooldown(id);return n?`recarga de ${n} turno${n>1?'s':''}`:'volta todo turno'};
export const cardCost=id=>{const c=CARDS[id],v=c.cls?CLASSES[c.cls].skillCost:c.cost;return v>1?v-cheaper(id):v}; // a arma pode baratear, mas nunca abaixo de 1
const selId=()=>G.hand.skills[G.cardSel==null?0:G.cardSel]||G.hand.skills[0];
const selCard=()=>CARDS[selId()];
const lineOf=cardRange; // alcance da carta em linha reta, com o da arma; 0 se ela não é de linha
export function previewCells(){const c=selCard();if(c.cls)return skillCells();const area=AREA[selId()]?AREA[selId()]():null;if(area)return new Set(area.map(([x,y])=>x+','+y));if(lineOf(selId()))return lineCells(lineOf(selId()),seesThrough());if(c.kind=='adj'){const s=new Set();for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]])s.add((G.h.x+dx)+','+(G.h.y+dy));return s}return new Set([G.h.x+','+G.h.y])}
export function previewTarget(){const c=selCard();if(c.cls)return skillTarget();if(AIM[selId()])return AIM[selId()]();return lineOf(selId())?rangedTarget(lineOf(selId()),seesThrough()):c.kind=='adj'?adjTarget():null}
// A carta pode ser usada agora? Precisa não ter sido usada neste turno, de mana e, se pede alvo, de um alvo válido. Serve para o fim automático do turno.
export function cardUsable(id){const c=CARDS[id];if(!c||!cardReady(id)||G.h.mp<cardCost(id)||(!c.cls&&!CARD_FX[id]))return false;
 if(c.cls){const k=CLASSES[c.cls];if(k.skillKind=='target')return !!skillTarget();return c.cls!='bard'||G.es.some(e=>!((e.boss||e.mini)&&CONFIG_CLASSES.bard.bossImmune)&&!e.under&&!(e.noStun>0))}
 if(c.kind=='adj'&&!adjTarget())return false;if(lineOf(id)&&!rangedTarget(lineOf(id),seesThrough()))return false;return CAN[id]?!!CAN[id]():true}
// Cartas com projétil: ele voa primeiro, e a carta só acontece quando chega. O caminho padrão vai do herói ao alvo da prévia; as que
// disparam várias flechas ou atravessam a linha dizem o delas em FLIGHT (cards/archer.js). Devolve a duração, ou 0 se não há disparo.
const cardSound=id=>{for(const[s,rate,delay,vol]of CARD_SOUNDS[id]||[])snd(s,{rate,delay,vol})};
function cardFlight(idx,id,cd){const shot=cd.shot||(cd.cls&&CLASSES[cd.cls].shot);if(!shot)return 0;G.cardSel=idx;const to=ArcherCards.FLIGHT[id]?null:previewTarget();G.cardSel=null;
 const list=ArcherCards.FLIGHT[id]?ArcherCards.FLIGHT[id]():to?[{to}]:null;if(!list||!list.length)return 0;if(OWN_FLIGHT.has(id))cardSound(id);return launch(shot,G.h,list,id)}
function useCard(idx){const id=G.hand.skills[idx];G.skillPreview=false;G.cardSel=null;if(!id)return R();const cd=CARDS[id],cost=cardCost(id),no=()=>snd('ui-negado');
 if(G.used[id]){no();L(`${cd.n}: já usada neste turno.`);fl(G.h,'JÁ USADA','#ff9a9a');return R()}
 if(G.cd[id]>0){no();L(`${cd.n}: recarregando, volta em ${G.cd[id]} turno${G.cd[id]>1?'s':''}.`);fl(G.h,'RECARGA '+G.cd[id],'#b4f1ff');return R()}
 if(G.h.mp<cost){no();L(`Mana insuficiente: ${cost} MP necessários; você tem ${G.h.mp}.`);fl(G.h,'SEM MANA','#ff9a9a');return R()}
 if(!cd.cls&&!CARD_FX[id]){no();L(`${cd.n}: esta carta ainda não tem efeito nesta versão.`);return R()}
 if(!cd.cls&&CAN[id]&&!CAN[id]()){no();L(`${cd.n}: não pode ser usada agora.`);fl(G.h,'AGORA NÃO','#ff9a9a');return R()}
 if(!CARD_SOUNDS[id])snd('ui-toque');
 const fly=cardFlight(idx,id,cd),lead=!fly&&cardUsable(id)&&CARD_LEAD[id]||0;if(!fly&&!lead)return resolve(id,cd);if(lead)cardSound(id); // o som toma impulso, e o golpe cai junto com a pancada dele
 const g=G;G.turn='r';R();setTimeout(()=>{if(G!==g||G.over||G.turn!='r')return;G.turn='p';G.byShot=!!fly;resolve(id,cd,true);G.byShot=false},fly||lead)} // enquanto o projétil voa, o jogo não aceita comandos
function resolve(id,cd,heard){const paid=cardCost(id);G.byCard=id;const ok=cd.cls?SKILLS[cd.cls](CLASSES[cd.cls],CONFIG_CLASSES[cd.cls]):CARD_FX[id]({...cd,cost:cardCost(id),range:cardRange(id)||cd.range});if(!ok&&cd.cls)snd('ui-negado');if(!ok)G.byCard=null;if(ok){if(!(heard&&(CARD_LEAD[id]||OWN_FLIGHT.has(id))))cardSound(id);G.used[id]=1;cardUsed(id,paid);const wait=cardCooldown(id);G.byCard=null;if(wait)G.cd[id]=wait+1; // +1: o próximo começo de turno já desconta um
  if(ok==='wait')R();else afterAction()}else R()} // 'wait': a carta ainda está acontecendo (Atacar!) e ela mesma devolve o turno
function previewCard(idx){const id=G.hand.skills[idx];if(!id)return R();snd('carta-previa');G.cardSel=idx;G.skillPreview=true;const c=CARDS[id];L(`${c.n}: custo ${cardCost(id)} MP · ${cooldownText(id)} · toque de novo para usar.`);R()}
export function skill(){if(!G||G.turn!='p'||G.modal)return;if(!G.es.length){snd('ui-negado');G.skillPreview=false;toast('Cartas de ação','Só podem ser usadas em combate.');return R()}
 const idx=G.cardSel==null?nextCard():G.cardSel;if(!G.hand.skills[idx])return R();
 if(!G.skillPreview||G.cardSel!=idx)previewCard(idx);else useCard(idx)}
export function tapCard(i){if(!G||G.turn!='p'||G.modal)return;if(!G.es.length){snd('ui-negado');toast('Cartas de ação','Só podem ser usadas em combate.');return}
 if(G.skillPreview&&G.cardSel==i)useCard(i);else previewCard(i)}
