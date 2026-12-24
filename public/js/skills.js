// Skills das classes e cartas de ação: efeitos, prévia de alcance e uso.
import { afterAction, foesAdj, rangedTarget, skillCells, skillHit, skillTarget, slideUnit, tgt } from './combat.js';
import { CONFIG_CLASSES } from './config.js';
import { CARDS } from './data/cards.js';
import { CLASSES } from './data/classes.js';
import { hazardHit } from './map.js';
import { fl, fx } from './render.js';
import { toast } from './screens/deck.js';
import { R } from './screens/hud.js';
import { G, L, atkNow, free } from './state.js';
import { covers, toward } from './util.js';

// Casas em volta de um alvo para onde o Assassino pode se teleportar: primeiro a de trás, depois as outras.
function around(e,dx,dy){const z=e.size||1;if(z==1)return[[e.x+dx,e.y+dy],[e.x,e.y-1],[e.x,e.y+1],[e.x-1,e.y],[e.x+1,e.y]];
 const cells=[],far=c=>(c[0]-G.h.x)*dx+(c[1]-G.h.y)*dy;for(let i=0;i<z;i++)cells.push([e.x+i,e.y-1],[e.x+i,e.y+z],[e.x-1,e.y+i],[e.x+z,e.y+i]);
 return cells.sort((a,b)=>far(b)-far(a))}

const SKILLS={
 warrior(c,cf){G.h.mp-=c.skillCost;G.prov={armor:cf.provArmor,t:cf.provTurns};G.armorTmp=cf.provArmor; // provocados, os inimigos atacam com desvantagem; a armadura (G.armorTmp) zera no fim da fase inimiga
  fx({k:'guard',d:500});for(const e of G.es)fl(e,'!','#ff9a4a');L(`${c.skill}: monstros atacam com desvantagem e você ganha +${cf.provArmor} de armadura · −${c.skillCost} MP.`);return true},
 mage(c,cf){const e=rangedTarget(cf.skillRange);if(!e){L(`${c.skill}: nenhum alvo na linha e alcance.`);return false}
  G.h.mp-=c.skillCost;skillHit(e,Math.max(1,Math.ceil(atkNow()*cf.iceMult)),c.skill,true);
  if(G.es.includes(e)){e.slow={pct:cf.slowPct,turns:cf.slowTurns};e.mvCarry=0;fl(e,'LENTO','#9fe8ff');L(`${e.n} ficou lento (${cf.slowPct}% por ${cf.slowTurns} turnos).`)}return true},
 archer(c,cf){const e=rangedTarget(cf.skillRange);if(!e){L(`${c.skill}: nenhum alvo na linha e alcance.`);return false}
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
 bard(c,cf){const imune=e=>((e.boss||e.mini)&&cf.bossImmune)||e.under, // chefe e minibosses não dançam
  alvos=G.es.filter(e=>!imune(e));if(!alvos.length){L(`${c.skill}: os inimigos restantes são imunes.`);return false}
  G.h.mp-=c.skillCost;for(const e of G.es){if(imune(e)){if(!e.under)fl(e,'IMUNE','#bbb');continue}e.stun=Math.max(e.stun||0,cf.stunTurns);fl(e,'♪','#ffd2ff')}
  fx({k:'guard',d:500});L(`${c.skill}: ${alvos.length} monstro${alvos.length>1?'s':''} dançando por ${cf.stunTurns} turno${cf.stunTurns>1?'s':''} · −${c.skillCost} MP.`);return true},
 ladino(c,cf){const e=tgt();if(!e){L(`${c.skill}: inimigo adjacente necessário.`);return false}
  G.h.mp-=c.skillCost;const rest=Math.max(0,(e.bounty||0)-(e.stolen||0)),s=rest>0?Math.min(rest,Math.max(1,Math.floor(e.bounty*cf.stealPct/100))):0;
  if(s){e.stolen=(e.stolen||0)+s;G.gold+=s;fl(e,'+'+s+' $','#f2d230');L(`${c.skill}: roubou ${s} dobrão${s>1?'s':''}.`)} // rouba ANTES do golpe: se o monstro morrer, só o bounty restante é pago
  skillHit(e,Math.max(1,Math.floor(atkNow()/cf.stealDmgDiv)),c.skill,false);return true}
};
// ---- Cartas de ação (incluindo a skill da classe): não encerram o turno, mas só uma pode ser usada por turno ----
const CARD_FX={
 golpe_pesado(c){const e=adjTarget();if(!e){L('Golpe Pesado: nenhum inimigo adjacente.');return false}G.h.mp-=c.cost;skillHit(e,Math.max(1,atkNow()*2),c.n,false);return true},
 passo_rapido(c){if(G.blocked){L('Passo Rápido: você está Bloqueado até o fim do turno.');return false}G.h.mp-=c.cost;G.mvLeft+=2;fl(G.h,'+2 MOV','#9cf');L('Passo Rápido: +2 de movimento neste turno.');return true},
 escudo_madeira(c){G.h.mp-=c.cost;G.cardArmor=(G.cardArmor||0)+2;fx({k:'guard',d:500});L('Escudo de Madeira: +2 de armadura até o fim da fase inimiga.');return true},
 curativo(c){if(G.h.hp>=G.h.max){L('Curativo: a vida já está cheia.');return false}G.h.mp-=c.cost;const hl=Math.min(G.h.max-G.h.hp,Math.ceil(G.h.max*.4));G.h.hp+=hl;fl(G.h,'+'+hl,'#5aff7a');L(`Curativo: +${hl} PV.`);return true},
 acao_dupla(c){G.h.mp-=c.cost;G.attacksLeft=(G.attacksLeft||0)+1;fl(G.h,'+1 ATQ','#ffe45a');L('Ação Dupla: +1 ataque neste turno.');return true}
};
export const cardCost=id=>{const c=CARDS[id];return c.cls?CLASSES[c.cls].skillCost:c.cost};
function adjTarget(){const l=foesAdj();if(!l.length)return null;return l.find(e=>covers(e,G.h.x+G.face[0],G.h.y+G.face[1]))||l.sort((a,b)=>a.hp-b.hp)[0]}
function selCard(){const id=G.hand.skills[G.cardSel==null?0:G.cardSel]||G.hand.skills[0];return CARDS[id]}
export function previewCells(){const c=selCard();if(c.cls)return skillCells();if(c.kind=='adj'){const s=new Set();for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]])s.add((G.h.x+dx)+','+(G.h.y+dy));return s}return new Set([G.h.x+','+G.h.y])}
export function previewTarget(){const c=selCard();if(c.cls)return skillTarget();return c.kind=='adj'?adjTarget():null}
// A carta pode ser usada agora? Precisa de mana e, se pede alvo, de um alvo válido. Serve para o fim automático do turno.
export function cardUsable(id){const c=CARDS[id];if(!c||G.h.mp<cardCost(id))return false;
 if(c.cls){const k=CLASSES[c.cls];if(k.skillKind=='target')return !!skillTarget();return c.cls!='bard'||G.es.some(e=>!((e.boss||e.mini)&&CONFIG_CLASSES.bard.bossImmune)&&!e.under)}
 if(c.kind=='adj')return !!adjTarget();if(id=='curativo')return G.h.hp<G.h.max;if(id=='passo_rapido')return !G.blocked;return true}
function useCard(idx){const id=G.hand.skills[idx];G.skillPreview=false;G.cardSel=null;if(!id)return R();const cd=CARDS[id],cost=cardCost(id);
 if(G.cardLeft<=0){L('Você já usou uma carta de ação neste turno.');fl(G.h,'1 POR TURNO','#ff9a9a');return R()}
 if(G.h.mp<cost){L(`Mana insuficiente: ${cost} MP necessários; você tem ${G.h.mp}.`);fl(G.h,'SEM MANA','#ff9a9a');return R()}
 const ok=cd.cls?SKILLS[cd.cls](CLASSES[cd.cls],CONFIG_CLASSES[cd.cls]):CARD_FX[id](cd);if(ok){G.cardLeft=Math.max(0,G.cardLeft-1);afterAction()}else R()}
function previewCard(idx){const id=G.hand.skills[idx];if(!id)return R();G.cardSel=idx;G.skillPreview=true;const c=CARDS[id];L(`${c.n}: custo ${cardCost(id)} MP · uma carta de ação por turno (não encerra o turno) · toque de novo para usar.`);R()}
export function skill(){if(!G||G.turn!='p'||G.modal)return;if(!G.es.length){G.skillPreview=false;toast('Cartas de ação','Só podem ser usadas em combate.');return R()}
 const idx=G.cardSel==null?0:G.cardSel;if(!G.hand.skills[idx])return R();
 if(!G.skillPreview||G.cardSel!=idx)previewCard(idx);else useCard(idx)}
export function tapCard(i){if(!G||G.turn!='p'||G.modal)return;if(!G.es.length){toast('Cartas de ação','Só podem ser usadas em combate.');return}
 if(G.skillPreview&&G.cardSel==i)useCard(i);else previewCard(i)}
