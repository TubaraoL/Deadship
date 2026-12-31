// Skills das classes e cartas de ação: efeitos, prévia de alcance e uso.
import * as ArcherCards from './cards/archer.js';
import { adjTarget, dmg } from './cards/kit.js';
import * as MageCards from './cards/mage.js';
import * as WarriorCards from './cards/warrior.js';
import { afterAction, lineCells, lookAt, rangedTarget, skillCells, skillHit, skillTarget, slideUnit, tgt } from './combat.js';
import { CONFIG_CARDS, CONFIG_CLASSES } from './config.js';
import { heroAttackKind } from './art/canvas.js';
import { animOff, attackTiming } from './art/hero-anim.js';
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
import { G, L, atkNow, cardReady, cmv, foeAt, free, objAt } from './state.js';
import { toward } from './util.js';
import { bloodPrice, cardRange, cardUsed, cheaper, mirrors, rewrites, seesThrough, shatter, statueAhead, throwsTraps, twinShot } from './weapons.js';
import { H, W } from './map.js';
import { routed } from './wire.js';
import { man } from './util.js';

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
export const cardsLeft=()=>G.hand.skills.filter(id=>cardReady(id)&&bloodPrice(cardCost(id))>=0).length;
export function nextCard(){const l=G.hand.skills,a=l.findIndex(id=>id&&cardUsable(id)),b=l.findIndex(cardReady);return Math.max(0,a>=0?a:b)}
// Turnos que a carta fica fora depois de usada. A principal (de classe ou da subclasse) volta todo turno; as outras esperam pelo menos 1,
// mesmo com as cartas de equipamento que apressam a recarga.
export const cardCooldown=id=>{const c=CARDS[id];return c.cls||c.main?0:Math.max(1,(c.cd||CONFIG_CARDS.cooldown[c.rar])-cmv('recharge'))};
export const cooldownText=id=>{const n=cardCooldown(id);return n?`recarga de ${n} turno${n>1?'s':''}`:'volta todo turno'};
export const cardCost=id=>{const c=CARDS[id],v=c.cls?CLASSES[c.cls].skillCost:c.cost;return v>1?v-cheaper(id):v}; // a arma pode baratear, mas nunca abaixo de 1
// Repete uma carta sem gastar nada, com metade do dano, da cura e do escudo (Espelho da Setealém, Cajado Fantasma e Gêmeo de Gelo). `at` = de onde ela
// sai; `target` = em quem ela vai, esteja onde estiver. Sem alvo possível, a repetição se perde.
export function replay(id,{at=null,target=null}={}){const cd=CARDS[id],h=G.h,was=[h.x,h.y],mp=h.mp,uses={...G.uses},by=G.byCard;if(uses[id])G.uses={...uses,[id]:uses[id]-1};
 if(at){h.x=at.x;h.y=at.y}G.echo={target};G.byCard=id;h.mp=99;const ok=cd.cls?SKILLS[cd.cls](CLASSES[cd.cls],CONFIG_CLASSES[cd.cls]):CARD_FX[id]({...cd,cost:0,range:cardRange(id)||cd.range});
 if(at)[h.x,h.y]=was;h.mp=mp;G.uses=uses;G.echo=null;G.byCard=by;return!!ok}
// ---- A mira livre das armadilhas (Besta Lança-Armadilhas) ----
const AIM_RANGE=4,TRAPS=new Set(['armadilha_caca','armadilha_fumaca','armadilha_espinhos','rede','campo_minado']);
export const aiming=()=>!!(G&&G.skillPreview&&G.aim);
export const canAim=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&!G.obs.has(x+','+y)&&!objAt(x,y)&&man(G.h,{x,y})>0&&man(G.h,{x,y})<=AIM_RANGE;
function startAim(id){G.aim=null;if(!throwsTraps()||!TRAPS.has(id))return;const e=G.es.filter(o=>!o.under&&man(G.h,o)<=AIM_RANGE).sort((a,b)=>man(G.h,a)-man(G.h,b))[0],f=[G.h.x+G.face[0],G.h.y+G.face[1]];
 G.aim=e&&canAim(e.x,e.y)?[e.x,e.y]:canAim(...f)?f:[[1,0],[-1,0],[0,1],[0,-1]].map(d=>[G.h.x+d[0],G.h.y+d[1]]).find(c=>canAim(...c))||null}
// As setas movem a mira em vez do herói. Uma casa que não serve é pulada, se a seguinte servir. Devolve true se cuidou do comando.
export function moveAim(dx,dy){if(!aiming())return false;for(let n=1;n<=3;n++){const x=G.aim[0]+dx*n,y=G.aim[1]+dy*n;if(canAim(x,y)){G.aim=[x,y];break}}R();return true}
const selId=()=>G.hand.skills[G.cardSel==null?0:G.cardSel]||G.hand.skills[0];
const selCard=()=>CARDS[selId()];
const lineOf=cardRange; // alcance da carta em linha reta, com o da arma; 0 se ela não é de linha
export function previewCells(){const c=selCard(),st=statueAhead(selId());if(st)return new Set([st.x+','+st.y]);if(c.cls)return skillCells();const area=AREA[selId()]?AREA[selId()]():null;if(area)return new Set(area.map(([x,y])=>x+','+y));if(lineOf(selId()))return lineCells(lineOf(selId()),seesThrough());if(c.kind=='adj'){const s=new Set();for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]])s.add((G.h.x+dx)+','+(G.h.y+dy));return s}return new Set([G.h.x+','+G.h.y])}
export function previewTarget(){const c=selCard();if(statueAhead(selId()))return null;if(c.cls)return skillTarget();if(AIM[selId()])return AIM[selId()]();return lineOf(selId())?rangedTarget(lineOf(selId()),seesThrough()):c.kind=='adj'?adjTarget():null}
// ---- Trocar de alvo (X) ----
// O alvo sai do lado para onde o herói está virado. Aqui estão os lados que mudam em quem o ataque (ou a carta em prévia) pega: um por alvo; carta
// sem alvo único, como a Parede de Fogo, conta um lado para cada grupo de casas que ela acende.
export function targetSides(){const h=G.h,was=G.face,own=h.x+','+h.y,list=[],pickOf=()=>{if(!G.skillPreview)return tgt();const e=previewTarget();if(e)return e;const s=[...previewCells()].join(' ');return s==own?null:s};
 for(const d of[[0,-1],[1,0],[0,1],[-1,0]]){G.face=d;const to=pickOf();if(!to||list.some(t=>t.to===to))continue;let dir=d;if(to.x!=null){const s=toward(h,to);G.face=s;if(Math.abs(s[0])+Math.abs(s[1])==1&&pickOf()===to)dir=s}list.push({to,dir})} // sem ninguém de um lado, vale o alvo de outro: o herói vira para ele
 G.face=was;const now=pickOf();return{list,at:list.findIndex(t=>t.to===now)}}
// Vira o herói para o próximo alvo, sem andar e sem gastar nada. Na mira livre das armadilhas, pula de inimigo em inimigo.
export function nextTarget(){if(routed('alvo')||!G||G.turn!='p'||G.modal)return;const no=why=>{snd('ui-negado');toast('Trocar de alvo',why)};if(!G.es.length)return no('Só em combate.');
 if(aiming()){const l=G.es.filter(e=>!e.under&&canAim(e.x,e.y));if(!l.length)return no('Nenhum inimigo ao alcance.');const e=l[(l.indexOf(foeAt(...G.aim))+1)%l.length];snd('ui-toque');G.aim=[e.x,e.y];lookAt(G.h,e);return R()}
 const{list,at}=targetSides();if(list.length<2)return no(list.length?'Só há um alvo ao alcance.':G.skillPreview?'Esta carta não tem outro alvo.':'Nenhum inimigo ao alcance.');
 snd('ui-toque');G.face=list[(at+1)%list.length].dir;G.h.look=[...G.face];R()}
// A carta pode ser usada agora? Precisa não ter sido usada neste turno, de mana e, se pede alvo, de um alvo válido. Serve para o fim automático do turno.
export function cardUsable(id,manaOnly=false){const c=CARDS[id],price=c?bloodPrice(cardCost(id)):-1;if(!c||!cardReady(id)||price<0||(manaOnly&&price)||(!c.cls&&!CARD_FX[id]))return false;if(statueAhead(id))return true;
 if(c.cls){const k=CLASSES[c.cls];if(k.skillKind=='target')return !!skillTarget();return c.cls!='bard'||G.es.some(e=>!((e.boss||e.mini)&&CONFIG_CLASSES.bard.bossImmune)&&!e.under&&!(e.noStun>0))}
 if(c.kind=='adj'&&!adjTarget())return false;if(lineOf(id)&&!rangedTarget(lineOf(id),seesThrough()))return false;return CAN[id]?!!CAN[id]():true}
// Cartas com projétil: ele voa primeiro, e a carta só acontece quando chega. O caminho padrão vai do herói ao alvo da prévia; as que
// disparam várias flechas ou atravessam a linha dizem o delas em FLIGHT (cards/archer.js). Devolve a duração, ou 0 se não há disparo.
const cardSound=id=>{for(const[s,rate,delay,vol]of CARD_SOUNDS[id]||[])snd(s,{rate,delay,vol})};
function cardFlight(idx,id,cd){const shot=cd.shot||(cd.cls&&CLASSES[cd.cls].shot);if(!shot)return 0;G.cardSel=idx;const to=ArcherCards.FLIGHT[id]?null:previewTarget();G.cardSel=null;
 const list=ArcherCards.FLIGHT[id]?ArcherCards.FLIGHT[id]():to?[{to}]:null;if(!list||!list.length)return 0;if(OWN_FLIGHT.has(id))cardSound(id);return launch(shot,G.h,list,id)}
// O movimento antes da carta (docs/bonecos-16x24.md): a que ataca usa o da arma equipada; as outras, o gesto de conjurar. O efeito sai no
// quadro do impacto, e até lá o turno fica em resolução (nenhum botão responde).
function useCard(idx){const id=G.hand.skills[idx],cd=id&&CARDS[id],kind=!cd||animOff()||!cardUsable(id)?null:cd.shot||/ATQ/.test(cd.desc||'')?heroAttackKind(G.h):'conjurar';
 if(!kind)return runCard(idx);const g=G,m=attackTiming(kind);G.turn='r';fx({k:'golpe',u:G.h,tipo:kind,d:m.total});R();setTimeout(()=>{if(G!==g||G.over||G.turn!='r')return;G.turn='p';runCard(idx)},m.impacto)}
function runCard(idx){const id=G.hand.skills[idx],again=rewrites(id);G.skillPreview=false;G.cardSel=null;if(!id)return R();const cd=CARDS[id],cost=cardCost(id),no=()=>snd('ui-negado');
 if(G.used[id]&&!again){no();L(`${cd.n}: já usada neste turno.`);fl(G.h,'JÁ USADA','#ff9a9a');return R()}
 if(G.cd[id]>0&&!again){no();L(`${cd.n}: recarregando, volta em ${G.cd[id]} turno${G.cd[id]>1?'s':''}.`);fl(G.h,'RECARGA '+G.cd[id],'#b4f1ff');return R()}
 if(bloodPrice(cost)<0){no();L(`Mana insuficiente: ${cost} MP necessários; você tem ${G.h.mp}.`);fl(G.h,'SEM MANA','#ff9a9a');return R()}
 if(!cd.cls&&!CARD_FX[id]){no();L(`${cd.n}: esta carta ainda não tem efeito nesta versão.`);return R()}
 const st=statueAhead(id);if(st){pay(cost);G.used[id]=1;if(cardCooldown(id))G.cd[id]=cardCooldown(id)+1;cardSound(id);G.byCard=id;shatter(st);G.byCard=null;G.blood=0;return afterAction()} // Grimório da Era Glacial: a carta quebra a estátua
 if(!cd.cls&&CAN[id]&&!CAN[id]()){no();L(`${cd.n}: não pode ser usada agora.`);fl(G.h,'AGORA NÃO','#ff9a9a');return R()}
 if(!CARD_SOUNDS[id])snd('ui-toque');
 const fly=cardFlight(idx,id,cd),lead=!fly&&cardUsable(id)&&CARD_LEAD[id]||0;if(!fly&&!lead)return resolve(id,cd);if(lead)cardSound(id); // o som toma impulso, e o golpe cai junto com a pancada dele
 const g=G;G.turn='r';R();setTimeout(()=>{if(G!==g||G.over||G.turn!='r')return;G.turn='p';G.byShot=!!fly;resolve(id,cd,true);G.byShot=false},fly||lead)} // enquanto o projétil voa, o jogo não aceita comandos
// Paga o que a mana não cobre com vida (Adaga do Pacto) e devolve quanto foi. O resto a própria carta desconta.
function bleedFor(cost){const v=Math.max(0,bloodPrice(cost));if(v){G.h.hp-=v;G.h.mp=cost;G.blood=v;fl(G.h,'-'+v,'#ff6a5a');L(`Pago com Sangue: −${v} de vida.`)}return v}
function pay(cost){bleedFor(cost);G.h.mp-=cost}
function resolve(id,cd,heard){const paid=cardCost(id),was=G.h.mp,blood=bleedFor(paid),again=rewrites(id)&&(G.used[id]||G.cd[id]>0),double=mirrors(id),copy=twinShot(id);G.byCard=id;const ok=cd.cls?SKILLS[cd.cls](CLASSES[cd.cls],CONFIG_CLASSES[cd.cls]):CARD_FX[id]({...cd,cost:cardCost(id),range:cardRange(id)||cd.range});if(!ok&&cd.cls)snd('ui-negado');if(!ok){G.byCard=null;if(blood){G.h.hp+=blood;G.h.mp=was}}if(!ok)G.blood=0;if(ok){if(again)G.wt.rewrote=1;if(double&&G.es.length){fl(G.h,'REFLEXO','#c9a0ff',300);replay(id)}if(copy&&G.es.length){fx({k:'poof',x:copy.x,y:copy.y,d:260});replay(id,{at:copy})}if(!(heard&&(CARD_LEAD[id]||OWN_FLIGHT.has(id))))cardSound(id);G.used[id]=1;cardUsed(id,paid);G.blood=0;G.aim=null;const wait=cardCooldown(id);G.byCard=null;if(wait)G.cd[id]=wait+1; // +1: o próximo começo de turno já desconta um
  if(ok==='wait')R();else afterAction()}else R()} // 'wait': a carta ainda está acontecendo (Atacar!) e ela mesma devolve o turno
function previewCard(idx){const id=G.hand.skills[idx];if(!id)return R();snd('carta-previa');G.cardSel=idx;G.skillPreview=true;startAim(id);const c=CARDS[id],price=bloodPrice(cardCost(id));if(price>0){fl(G.h,`CUSTA ${price} DE VIDA`,'#ff6a5a');L(`Sem mana: ${c.n} vai custar ${price} de vida.`)}L(`${c.n}: custo ${cardCost(id)} MP · ${cooldownText(id)} · toque de novo para usar.`);R()}
export function skill(){if(routed('carta')||!G||G.turn!='p'||G.modal)return;if(!G.es.length){snd('ui-negado');G.skillPreview=false;toast('Cartas de ação','Só podem ser usadas em combate.');return R()}
 const idx=G.cardSel==null?nextCard():G.cardSel;if(!G.hand.skills[idx])return R();
 if(!G.skillPreview||G.cardSel!=idx)previewCard(idx);else useCard(idx)}
export function tapCard(i){if(routed('toque',i)||!G||G.turn!='p'||G.modal)return;if(!G.es.length){snd('ui-negado');toast('Cartas de ação','Só podem ser usadas em combate.');return}
 if(G.skillPreview&&G.cardSel==i)useCard(i);else previewCard(i)}
