// Turno dos inimigos: movimento em grupo por papel (tanque, cerco, à distância), ataques, Bloqueio/Esquiva e as mecânicas dos minibosses.
import { alliesTick, charmed, foeHitsAlly } from './allies.js';
import { gustCells, tideCells, tremorCells } from './areas.js';
import { burnTick, curseTick, enemyBasic, foeSkillHit, lose, slideUnit, win } from './combat.js';
import { CONFIG_COMBAT, CONFIG_FENIX, CONFIG_MINI, CONFIG_XABLAU } from './config.js';
import { crewAct, crewHit, crewWarn, cursed, fuse, hexTurn, kegsTick, mateOf, settleCrew, shout, song } from './crew.js';
import { isleBlow, isleStart, run, snakeTurn, wake } from './isle.js';
import { dodgeMode, rollDodge } from './dice.js';
import { crossFire, endOfEnemyPhase, fireAt, springTrap, thornAt } from './effects.js';
import { clearFootprint, fenixGate } from './fenix.js';
import { H, W, hazardHit, mk, spikeAt } from './map.js';
import { actAs, aimAt, allDown, asHero, eachHero, gapTo, living, sheet, unseen } from './party.js';
import { foeHitsPet, petArea, petReturn, petTargetFor } from './pet.js';
import { fl, fx } from './render.js';
import { resultDodge, showRoll } from './rolls.js';
import { R } from './screens/hud.js';
import { fly } from './shots.js';
import { foeSnd, snd } from './sound.js';
import { G, L, attacksPerTurn, free, heroMov, heroRanged, objAt, petUp, reach, turnMana } from './state.js';
import { firstTrap, pathCells } from './status.js';
import { covers, man, mid, rnd, sleep } from './util.js';
import { courted, foeReach, foggy, leavesTrail, turnStart, walkMatters } from './weapons.js';

async function shoot(e){const h=G.h;L(e.kind=='saci'?`${e.n} sopra fagulhas do cachimbo!`:e.shot?`${e.n} cospe uma bola de fogo!`:`${e.n} mira e dispara!`);if(!e.shot)foeSnd(e,'mira');fx({k:'aim',a:e,d:320});await sleep(320);
fx({k:'muzzle',x:e.x,y:e.y,d:220});fx({k:'lunge',u:e,dx:-Math.sign(h.x-e.x),dy:-Math.sign(h.y-e.y),d:200});
await fly(e,h)}
// ---- IA: movimento com orçamento por inimigo (antes e depois do ataque) ----
// Alvo do movimento do inimigo da vez: o lobo do Caçador, quando ele está mais perto, ou o herói.
let TG=null;const tg=()=>TG||G.h;
const rngOf=e=>tg()===G.h?foeReach(e):e.rng; // alcance contra o alvo da vez: a névoa da arma só esconde o herói
function hasLine(c){let x0=c[0],y0=c[1];const x1=tg().x,y1=tg().y,dx=Math.abs(x1-x0),dy=Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;let err=dx-dy;
 while(x0!=x1||y0!=y1){const e2=2*err;if(e2>-dy){err-=dy;x0+=sx}if(e2<dx){err+=dx;y0+=sy}if((x0!=x1||y0!=y1)&&G.obs.has(x0+','+y0))return false}return true} // linha livre = sem obstáculo no caminho
function enemyBudget(e){if(!e.slow)return e.mov;e.mvCarry=(e.mvCarry||0)+e.mov*(1-e.slow.pct/100);const s=Math.floor(e.mvCarry+1e-9);e.mvCarry-=s;return s} // slow acumula frações: nunca trava para sempre
// ---- IA em grupo: cada inimigo tem um PAPEL (e.role) ----
//  tank   (Craca/Capitão): avança primeiro e ocupa o lado mais próximo do herói
//  flank  (Marujo): CERCA o herói, escolhendo o lado oposto ao dos aliados
//  ranged (Atirador): tenta ficar sempre NO ALCANCE MÁXIMO (recua se o herói se aproxima), preferindo linha livre; depois de recuar
//           CONFIG_COMBAT.retreats vezes, cansa e não se afasta mais: sem isso, um herói de 1 de movimento nunca o alcançava
const ROLEP={tank:0,flank:1,ranged:2};
const D4=[[1,0],[-1,0],[0,1],[0,-1]];
function staticBlocked(x,y){return x<0||y<0||x>=W||y>=H||G.obs.has(x+','+y)||!!objAt(x,y)}
function distMap(tx,ty){const m={[tx+','+ty]:0},q=[[tx,ty]];while(q.length){const[x,y]=q.shift(),d=m[x+','+y];for(const s of D4){const nx=x+s[0],ny=y+s[1],k=nx+','+ny;if(m[k]!=null||staticBlocked(nx,ny))continue;m[k]=d+1;q.push([nx,ny])}}return m}
function pickSlot(e){const slots=D4.map(s=>[tg().x+s[0],tg().y+s[1]]).filter(c=>!staticBlocked(c[0],c[1]));if(!slots.length)return null;
 const dm=distMap(e.x,e.y),taken=G.taken||new Set();let ax=0,ay=0;for(const o of G.es)if(o!==e&&!o.under){ax+=Math.sign(o.x-tg().x);ay+=Math.sign(o.y-tg().y)}
 let best=null,bs=1e9;for(const c of slots){const k=c[0]+','+c[1];if(taken.has(k)&&!(c[0]==e.x&&c[1]==e.y))continue;const d=dm[k];if(d==null)continue;
  let s=d;if(e.role=='flank')s+=((c[0]-tg().x)*ax+(c[1]-tg().y)*ay)*1.2; // lado oposto aos aliados = cerco
  if(spikeAt(c[0],c[1]))s+=4;if(s<bs){bs=s;best=c}}return best}
function chooseMove(e,budget,after){const tired=e.role=='ranged'&&(e.fled||0)>=CONFIG_COMBAT.retreats||courted(e),rng=e.keep||rngOf(e),near=man(e,tg()),cells=Object.values(reach(e,budget)).filter(c=>(!after||c[2]>0)&&!(tired&&man({x:c[0],y:c[1]},tg())>near));if(!cells.length)return null;
 const dmH=distMap(tg().x,tg().y);G.taken=G.taken||new Set();let slot=null,dmS=null;
 if(!after&&e.role!='ranged'){slot=pickSlot(e);if(slot){dmS=distMap(slot[0],slot[1]);G.taken.add(slot[0]+','+slot[1])}}
 let best=null,bs=-1e9;
 for(const c of cells){const k=c[0]+','+c[1],d=Math.abs(c[0]-tg().x)+Math.abs(c[1]-tg().y);let s=0;
  if(e.kind=='papagaio'&&G.es.some(o=>o!==e&&man({x:c[0],y:c[1]},o)<=2))s+=30; // fica por perto de quem vai receber o Grito
  if(e.role=='ranged'){if(d>=1&&d<=rng){s+=100-(rng-d)*18;if(hasLine(c))s+=15}else if(d>rng)s-=(dmH[k]==null?d:dmH[k])*3;else s=-500}
  else{if(d==1){s=100;if(slot&&c[0]==slot[0]&&c[1]==slot[1])s+=30}else s-=((dmS&&dmS[k]!=null)?dmS[k]:(dmH[k]==null?d:dmH[k]))*4}
  if(spikeAt(c[0],c[1]))s-=80; // evita terminar em espinhos
  s+=after?c[2]*.5:-c[2]*.1;s+=Math.random()*.3;if(s>bs){bs=s;best=c}}
 if(!best||(best[0]==e.x&&best[1]==e.y))return null;
 if(e.role=='ranged'&&near<=rng&&man({x:best[0],y:best[1]},tg())>near)e.fled=(e.fled||0)+1;
 return best}
// Armadilhas do Patrulheiro: os inimigos não as enxergam. Se o caminho até a casa escolhida passa por uma, o inimigo para nela
// e não anda mais neste turno (ela dispara no hazardHit que vem depois do movimento). Devolve a casa em que ele de fato para.
// O caminho também diz se ele passou por cima de chão em chamas sem parar nele (`e.crossed`): crossFire queima depois do movimento.
function trapStop(e,c){e.crossed=false;e.pricked=0;if(!G.traps.length&&!G.zones.length&&!walkMatters(e))return c;const path=pathCells([e.x,e.y],[c[0],c[1]],(x,y)=>!free(x,y),W,H),i=firstTrap(path,G.traps),walked=i<0?path:path.slice(0,i+1);
 e.crossed=walked.some(c=>fireAt(...c))&&!fireAt(...walked.at(-1));e.pricked=walked.slice(0,-1).filter(c=>thornAt(...c)).length;leavesTrail(e,walked);
 return i<0?c:[path[i][0],path[i][1],e.mvLeft]} // pisou: gasta todo o movimento do turno, mesmo que a armadilha esteja na casa de chegada
// ---- Bloqueio/Esquiva dos inimigos: encostado no herói e indo para uma casa longe dele, o inimigo testa (uma vez por turno).
// Falhou: não se move neste turno. O herói invisível não bloqueia.
export function dodgeAway(e,c){const near=[];eachHero(()=>{if(!(G.stealth>0))near.push([G.h,heroRanged()]);if(petUp())near.push([G.pet,false])});const hold=near.filter(([u])=>man(e,u)==1),to={x:c[0],y:c[1]}; // quem segura o inimigo: o herói (se visível) e o lobo
 if(e.dodged||!hold.length||near.some(([u])=>man(to,u)==1))return true;
 const mode=dodgeMode(e.rng>1,hold.map(([,ranged])=>ranged)),r=rollDodge(e.die||4,mode,rnd,CONFIG_COMBAT);e.dodged=true;
 resultDodge(showRoll({a:e,atk:r}),r.ok);
 const dice=`dado${r.rolls.length>1?'s':''} ${r.rolls.join(' e ')}`;
 snd(r.ok?'esquivou':'bloqueado',{vol:.7});if(r.ok){L(`${e.n} tenta se afastar: ${dice}. Esquivou.`);return true}
 e.mvLeft=0;L(`${e.n} tenta se afastar: ${dice}. BLOQUEADO: não se move.`);return false}
// ---- Mecânicas dos minibosses (Fase 3B) ----
// Midna: a cada jetEvery turnos, com o herói em linha reta e sem nada no caminho, lança um jato que causa dano de skill e o empurra.
export function lineDir(e,range){const h=G.h,d=man(e,h);if((e.x!=h.x&&e.y!=h.y)||d<1||d>range||(foggy()&&d>1))return null;
 const dx=Math.sign(h.x-e.x),dy=Math.sign(h.y-e.y);for(let i=1;i<d;i++){const x=e.x+dx*i,y=e.y+dy*i;if(G.obs.has(x+','+y)||G.es.some(o=>covers(o,x,y)))return null}return[dx,dy]}
// Em dupla: a linha até quem ela já mira ou, sem ela, até o outro, que passa a ser o alvo.
const lineTo=(e,range)=>{const was=G.who;let dir=lineDir(e,range);for(const i of living())if(!dir){actAs(i);dir=G.stealth>0?null:lineDir(e,range)}if(!dir)actAs(was);return dir};
async function jet(e,dir){const h=G.h,M=CONFIG_MINI.midna;L(`${e.n} lança um jato d'água!`);snd('midna-jato');fx({k:'jet',x0:e.x,y0:e.y,x1:h.x,y1:h.y,d:420});await sleep(220);
 foeSkillHit(e,e.atk*M.jetMult,"Jato d'água");e.jetCd=0;
 if(h.hp>0&&slideUnit(h,dir[0],dir[1],M.jetPush)){fl(h,'EMPURRADO','#9fe8ff',200);L('O jato empurra você.');hazardHit(h)}}
// Luna: a cada burrowEvery turnos entra na terra e some do tabuleiro (ninguém a atinge); no turno seguinte emerge ao lado do herói e ataca com bônus.
function burrow(e){snd('luna-mergulha');fx({k:'dust',x:e.x,y:e.y,d:420});fl(e,'SUBMERGIU','#d8b48a');L(`${e.n} entra na terra: não pode ser atingida.`);e.ux=e.x;e.uy=e.y;if(e.xablau)markArea(e,'tremor',tremorCells(G.h,W,H,CONFIG_XABLAU.side));e.x=e.y=e.vx=e.vy=-99;e.under=true;e.tick=0;e.warn=null}
function emergeCell(e){const h=G.h,near=D4.map(s=>[h.x+s[0],h.y+s[1]]).filter(c=>free(c[0],c[1]));
 if(near.length)return near.sort((a,b)=>(spikeAt(a[0],a[1])?9:0)-(spikeAt(b[0],b[1])?9:0)||(Math.abs(a[0]-e.ux)+Math.abs(a[1]-e.uy))-(Math.abs(b[0]-e.ux)+Math.abs(b[1]-e.uy)))[0];
 const far=Object.values(reach(h,6)).filter(c=>c[2]>0).sort((a,b)=>a[2]-b[2])[0];return far?[far[0],far[1]]:free(e.ux,e.uy)?[e.ux,e.uy]:null}
async function emerge(e){const c=emergeCell(e);if(!c)return; // sem casa livre: continua debaixo da terra
 e.x=e.vx=c[0];e.y=e.vy=c[1];e.under=false;snd('luna-emerge');fx({k:'dust',x:e.x,y:e.y,d:420});fl(e,'EMERGIU','#d8b48a');L(`${e.n} emerge ao seu lado!`);await sleep(260);
 if(hazardHit(e)&&!G.es.includes(e))return;
 if(man(e,G.h)<=e.rng)await enemyBasic(e,{bonus:CONFIG_MINI.luna.emergeBonus})}
// ---- Ataques em área das minibosses XABLAU!! (Fase 5A). As casas (areas.js) ficam marcadas um turno antes e não seguem o herói; quem
// ainda estiver nelas quando o golpe vem toma dano de skill, sem contra-ataque. É um golpe no chão: vale mesmo com o herói invisível,
// que só não deixa marcar uma área nova. Usar o golpe gasta o turno inteiro da miniboss.
const AREA_TEXT={tide:'puxa a maré: saia das fileiras marcadas!',gust:'mira um rasante: saia da linha marcada!',tremor:'cava por baixo de você: saia das casas marcadas!'};
const areaCd=e=>e.areaCd==null?CONFIG_XABLAU.every-CONFIG_XABLAU.first:e.areaCd; // a primeira área vem no turno `first`
function markArea(e,k,cells){e.area={k,cells};e.warn=null;snd('perigo-area',{delay:.45});L(`${e.n} ${AREA_TEXT[k]}`)}
function setArea(e){if(!e.xablau||e.kind=='luna'||G.stealth>0||e.area||areaCd(e)+1<CONFIG_XABLAU.every)return;
 if(e.kind=='midna')markArea(e,'tide',tideCells(G.h,W,H,CONFIG_XABLAU.side));else markArea(e,'gust',gustCells(e,G.h,W,H))}
const inArea=cells=>cells.includes(G.h.x+','+G.h.y);
const areaHit=(e,label)=>{fx({k:'screen',d:320});return foeSkillHit(e,e.atk*CONFIG_XABLAU.mult,label)};
async function tide(e,cells){const push=()=>Math.sign(G.h.x-e.x)||(G.h.x<W/2?1:-1);L(`${e.n}: a maré cobre o chão!`);snd('midna-mare');fx({k:'tide',cells,dir:push(),d:900});await sleep(380);
 eachHero(()=>{const h=G.h,dir=push();petArea(e,cells,e.atk*CONFIG_XABLAU.mult,'Maré');if(!inArea(cells))return;areaHit(e,'Maré');
 if(h.hp>0&&slideUnit(h,dir,0,CONFIG_XABLAU.tidePush)){fl(h,'ARRASTADO','#9fe8ff',200);L('A maré arrasta você.');hazardHit(h)}})}
async function gust(e,cells){const list=cells.map(c=>c.split(',').map(Number)),own=c=>c[0]==e.x&&c[1]==e.y;
 L(`${e.n} atravessa a sala num rasante!`);snd('nayru-rajada');fx({k:'gust',cells,d:620});
 const back=[...list].reverse(),end=back.find(c=>(free(c[0],c[1])||own(c))&&!spikeAt(c[0],c[1]))||back.find(c=>free(c[0],c[1])||own(c)); // para na última casa livre da linha
 if(end){[e.vx,e.vy]=list[0];[e.x,e.y]=end}
 await sleep(260);eachHero(()=>{petArea(e,cells,e.atk*CONFIG_XABLAU.mult,'Rajada');if(inArea(cells))areaHit(e,'Rajada')})}
async function tremor(e,cells){const c=cells[0].split(',').map(Number),to=free(c[0],c[1])?c:emergeCell(e);
 L(`${e.n} racha o chão!`);snd('luna-tremor');fx({k:'quake',cells,d:900});if(to){e.x=e.vx=to[0];e.y=e.vy=to[1];e.under=false;e.tick=0;fl(e,'EMERGIU','#d8b48a')}
 await sleep(300);eachHero(()=>{petArea(e,cells,e.atk*CONFIG_XABLAU.mult,'Tremor');if(inArea(cells))areaHit(e,'Tremor')});if(to)hazardHit(e)}
// ---- A Fênix (Fase 5B): ocupa 4 casas e não anda. Com o herói encostado, ataca: Bicada (ataque básico) e, a cada flameEvery
// Bicadas, uma Labareda, que quase não fere no contato mas deixa o herói queimando. Com o herói fora de alcance, ou a cada
// flyEvery turnos, levanta voo: some do tabuleiro por um turno (ninguém a atinge) e a sombra do pouso fica marcada no chão,
// cobrindo a casa em que o herói estava. No turno seguinte ela pousa ali; quem ficou toma o golpe e é arremessado para fora.
function landSpot(e){const h=G.h,z=e.size,clear=(x,y)=>{for(let j=0;j<z;j++)for(let i=0;i<z;i++){const a=x+i,b=y+j;
   if(a<0||b<0||a>=W||b>=H||G.obs.has(a+','+b)||objAt(a,b)||G.es.some(o=>o!==e&&covers(o,a,b)))return false}return true};
 const over=[];for(let j=0;j<z;j++)for(let i=0;i<z;i++)if(clear(h.x-i,h.y-j))over.push([h.x-i,h.y-j]);
 if(over.length)return over[rnd(over.length)];
 let best=null,bd=1e9;for(let y=0;y<=H-z;y++)for(let x=0;x<=W-z;x++)if(clear(x,y)){const d=man({x,y,size:z},h);if(d<bd){bd=d;best=[x,y]}}return best} // sem espaço em cima do herói: o lugar livre mais perto
const blockCells=(x,y,z)=>{const cells=[];for(let j=0;j<z;j++)for(let i=0;i<z;i++)cells.push((x+i)+','+(y+j));return cells};
function takeoff(e){const spot=landSpot(e);if(!spot)return false;
 fx({k:'dust',x:mid(e,'x'),y:mid(e,'y'),d:420});fl(e,'VOOU','#ffd27a');L(`${e.n} levanta voo: saia da sombra!`);
 snd('fenix-voa');snd('perigo-area',{delay:.95});e.land=spot;e.area={k:'land',cells:blockCells(spot[0],spot[1],e.size)};e.x=e.y=e.vx=e.vy=-99;e.under=true;e.air=true;return true}
async function touchdown(e){const[x,y]=e.land,cells=e.area?e.area.cells:blockCells(x,y,e.size);
 e.area=null;e.under=false;e.air=false;e.x=e.vx=x;e.y=e.vy=y;e.sinceLand=0;L(`${e.n} pousa!`);snd('fenix-pousa');fx({k:'quake',cells,d:700});fx({k:'screen',d:320});await sleep(260);
 eachHero(()=>{petArea(e,cells,e.atk*CONFIG_FENIX.landMult,'Pouso');if(covers(e,G.h.x,G.h.y))foeSkillHit(e,e.atk*CONFIG_FENIX.landMult,'Pouso')});
 clearFootprint(e,'ARREMESSADO');springTrap(e)} // quem ficou na sombra sai de baixo dela; só o herói toma o golpe
async function flame(e){const h=G.h,F=CONFIG_FENIX;L(`${e.n} sopra uma labareda!`);snd('fenix-labareda');fx({k:'boom',x:h.x,y:h.y,d:420});await sleep(200);
 foeSkillHit(e,Math.ceil(e.atk/F.flameDiv),'Labareda');
 if(h.hp>0){G.burn=F.burnRounds;snd('est-queima',{delay:.3});fl(h,'QUEIMANDO','#ff9a4a',260);L(`Você está queimando: −${F.burn} de vida por rodada, por ${F.burnRounds} rodadas.`)}}
async function fenixTurn(e){const F=CONFIG_FENIX;e.skip=true; // o turno dela se resolve todo aqui
 if(e.air)return touchdown(e); // a sombra já estava marcada: o pouso acontece mesmo com o herói invisível
 e.sinceLand=(e.sinceLand||0)+1;if(G.stealth>0)return;
 const far=man(e,G.h)>e.rng;
 if((far||e.sinceLand>=F.flyEvery)&&takeoff(e)){await sleep(300);return}
 if(far)return;
 if((e.pecks||0)>=F.flameEvery){e.pecks=0;await flame(e)}else{e.pecks=(e.pecks||0)+1;await sleep(120);await enemyBasic(e)}}
// Aviso para o jogador do que o miniboss fará no próximo turno: o jato da Midna e o mergulho da Luna.
function setWarn(e){if(crewWarn(e))return;const had=e.warn;setArea(e);if(e.area)return;if(e.kind=='midna')e.warn=(e.jetCd||0)+1>=CONFIG_MINI.midna.jetEvery?'jet':null;
 else if(e.kind=='luna')e.warn=!e.under&&(e.tick||0)+1>=CONFIG_MINI.luna.burrowEvery?'dig':null;if(e.warn&&!had)snd('perigo-golpe',{delay:.45})}
// Varinha da Setealém: o sapo só pula, no máximo uma casa, e nem sempre.
function hop(e){fl(e,'COAX','#7ddc6a');const c=D4.map(s=>[e.x+s[0],e.y+s[1]]).filter(c=>free(c[0],c[1])&&!spikeAt(c[0],c[1]));if(!c.length||e.root>0||rnd(2))return;[e.x,e.y]=c[rnd(c.length)];e.moved=true}
const heroDown=async()=>{if(G.party)return partyDown();if(G.h.hp>0)return false;if(!G.over){await sleep(300);if(!G.over)lose()}return true};
// Em dupla: tira da luta quem acabou de cair. A fase só para quando não sobra ninguém de pé.
async function partyDown(){for(const i of[0,1])if(sheet(i,'h').hp<=0&&!G.party[i].down){await sleep(300);asHero(i,lose)}if(G.over||allDown())return true;if(G.h.hp<=0)actAs(living()[0]);return false}
// Um ataque básico de um inimigo, no lobo, num aliado ou no herói. Devolve false se ele não alcança ninguém.
async function strike(e){if(G.es.includes(e))aimAt(e);if(!G.es.includes(e)||G.stealth>0)return false;
 const t=petTargetFor(e),wolf=t!==G.h&&man(e,t)<=e.rng; // ataca quem está mais perto; sem alcance no lobo, tenta o herói
 if(!wolf&&man(e,G.h)>foeReach(e))return false;
 if(wolf){await sleep(120);if(t===G.pet)await foeHitsPet(e);else await foeHitsAlly(e,t);await sleep(120);return true}
 if(e.rng>1)await shoot(e);else await sleep(120);
 await enemyBasic(e,isleBlow(e));crewHit(e);R();if(G.h.hp>0)await sleep(e.rng>1?220:80);return true}
export async function enemyTurn(){G.turn='e';G.t++;R();await sleep(G.hit?220:90);G.hit=0;
 const b=G.es.find(e=>e.boss&&e.kind!='fenix'); // só o Capitão convoca Marujos: a Fênix luta sozinha
 if(b&&G.t%4==0&&G.es.filter(e=>e.s=='marujo').length<2)for(const[dx,dy]of[[0,1],[0,-1],[-1,0],[1,0]])if(free(b.x+dx,b.y+dy)){const m=mk('marujo',b.x+dx,b.y+dy);m.vx=b.x;m.vy=b.y;G.es.push(m);L('O Capitão convoca um Marujo!');snd('capitao-convoca');break}
 const act=[...G.es].sort((a,b)=>ROLEP[a.role||'tank']-ROLEP[b.role||'tank']),invis=unseen();
 for(const e of act){e.skip=false;e.mvLeft=0;e.moved=false;e.dodged=false;if(e.stun>0){e.skip=true;if(--e.stun<=0)e.noStun=2;fl(e,e.stunK=='ice'?'CONGELADO':e.stunK?'ATORDOADO':'♪',e.stunK=='ice'?'#9fe8ff':e.stunK?'#ffe45a':'#ffd2ff')}else if(e.frog){e.skip=true;hop(e)}else if(invis)e.skip=true;else e.mvLeft=e.root>0||e.kind=='papagaio'&&G.es.length==1?0:enemyBudget(e)} // dança/invisível: pula o turno inteiro. O Papagaio sozinho não tem a quem mandar: para e espera
 const endNow=()=>{if(G.party)G.done=[];eachHero(()=>{G.attacksLeft=attacksPerTurn();G.dodged=false;G.blocked=false;G.def=0;G.turn='p';G.mvLeft=heroMov();turnMana();if(G.es.length){turnStart();snd('turno-heroi',{delay:.1})}})};
 // fase 0: mecânicas dos minibosses. A Luna debaixo da terra emerge e ataca; na vez de mergulhar, mergulha. Nos dois casos, o turno dela acaba aí.
 // A Fênix resolve o turno inteiro dela aqui (pouso, voo, Bicada ou Labareda).
 for(const e of act){if(e.kind!='fenix'||!G.es.includes(e))continue;aimAt(e);await fenixTurn(e);R();if(await heroDown())return;await sleep(160)}
 // Depois, os ataques em área já marcados das minibosses: acontecem mesmo com o herói invisível e gastam o turno delas.
 for(const e of act){if(!e.area||e.kind=='fenix'||!G.es.includes(e))continue;const area=e.area,{k,cells}=area,lost=['song','run','tree'].includes(k)&&e.skip;e.area=null;e.areaCd=0;e.skip=true;if(lost)continue;aimAt(e); // a Sereia, a Mula e o Curupira que perderam o turno não fazem o que avisaram
  if(e.kind=='midna')e.jetCd=(e.jetCd||0)+1;await(k=='tide'?tide:k=='gust'?gust:k=='song'?song:k=='run'?run:k=='tree'?wake:tremor)(e,cells,area);R();if(await heroDown())return;await sleep(200)}
 isleStart(act);
 for(const e of act)if(e.kind=='boitata'&&!e.skip&&G.es.includes(e)){await snakeTurn(e,strike);e.skip=true;R();if(await heroDown())return;await sleep(120)} // o Boitatá resolve o turno inteiro dele aqui
 await fuse(act); // Ratos que terminaram o turno passado encostados
 for(const e of act)if(e.charm&&!e.skip&&G.es.includes(e)){e.skip=true;await charmed(e)} // Arco da Sereia: o encantado gasta o turno num companheiro
 for(const e of act){if(e.skip||!G.es.includes(e))continue;
  if(e.xablau)e.areaCd=areaCd(e)+1;
  if(e.kind=='midna')e.jetCd=(e.jetCd||0)+1;
  if(e.kind=='naufragado')e.pullCd=(e.pullCd==null?1:e.pullCd)+1;
  if(e.kind!='luna')continue;
  aimAt(e);if(e.under){e.skip=true;await emerge(e);R();if(await heroDown())return}
  else if((e.tick=(e.tick||0)+1)>=CONFIG_MINI.luna.burrowEvery){e.skip=true;burrow(e);R();await sleep(260)}}
 if(!G.es.length){endNow();return win()}
 // fase 1: aproximação / reposicionamento (corpo a corpo: cercar; à distância: ir ao alcance máximo)
 G.taken=new Set(G.es.filter(e=>gapTo(e)==1).map(e=>e.x+','+e.y));let mv=false;
 for(const e of act){if(!G.es.includes(e)||e.skip||e.mvLeft<=0)continue;aimAt(e);TG=mateOf(e)||petTargetFor(e);const d=man(e,tg());if(e.role=='ranged'?d==(e.keep||rngOf(e)):d<=rngOf(e))continue;let c=chooseMove(e,e.mvLeft,false);if(c&&dodgeAway(e,c)){c=trapStop(e,c);e.x=c[0];e.y=c[1];e.mvLeft-=c[2];e.moved=true;mv=true}}
 TG=null;if(mv)await sleep(240);
 for(const e of act)if(e.moved&&G.es.includes(e)){e.moved=false;hazardHit(e);crossFire(e)}
 if(!G.es.length){endNow();return win()}
 // fase 2: ataques. Um ataque básico por inimigo (a Nayru faz dois); cada um pode receber o contra-ataque do herói.
 // A Midna troca o ataque pelo jato quando ele está pronto e o herói está na linha.
 for(const e of act){if(!G.es.includes(e)||e.skip)continue;aimAt(e);if(G.stealth>0)continue;
  const dir=e.kind=='midna'&&(e.jetCd||0)>=CONFIG_MINI.midna.jetEvery?lineTo(e,CONFIG_MINI.midna.jetRange):null;
  if(dir){await jet(e,dir);R();if(await heroDown())return;await sleep(160);continue}
  if(await crewAct(e)){R();if(await heroDown())return;if(e.kind!='papagaio')await sleep(160);continue}
  for(let i=0;i<(e.attacks||1);i++){if(!await strike(e))break;if(await heroDown())return}}
 for(const e of act){await shout(e,strike);if(await heroDown())return}
 if(!G.es.length){endNow();return win()}
 // fase 3: o movimento que sobrou é gasto depois do ataque (nunca ataca/invoca de novo)
 G.taken=new Set(G.es.filter(e=>gapTo(e)==1).map(e=>e.x+','+e.y));let mv2=false;
 for(const e of act){if(!G.es.includes(e)||e.skip||e.mvLeft<=0)continue;aimAt(e);if(G.stealth>0)continue;TG=mateOf(e)||petTargetFor(e);let c=chooseMove(e,e.mvLeft,true);if(c&&dodgeAway(e,c)){c=trapStop(e,c);e.x=c[0];e.y=c[1];e.mvLeft-=c[2];e.moved=true;mv2=true}}
 TG=null;if(mv2)await sleep(240);
 for(const e of act)if(e.moved&&G.es.includes(e)){e.moved=false;hazardHit(e);crossFire(e)}
 // fim da fase inimiga: status expiram, armadura/provocação zeram
 for(const e of G.es){if(e.slow&&!courted(e)&&--e.slow.turns<=0){delete e.slow;delete e.frost;e.mvCarry=0}aimAt(e);setWarn(e)}
 for(const e of G.es)if(e.frog&&--e.frog<=0){delete e.frog;fl(e,'VOLTOU','#c8d0d8')}
 await kegsTick();if(await heroDown())return; // barris acesos
 endOfEnemyPhase();eachHero(()=>{alliesTick();petReturn()});settleCrew();R(); // chão marcado, queimadura e sangramento dos inimigos, e a contagem dos estados
 if(!G.es.length){endNow();return win()}
 eachHero(()=>{if(G.prov&&--G.prov.t<=0){G.prov=null;G.armorTmp=0}
 G.cardArmor=0;G.parryUp=0;G.ward=0;G.pb={};if(G.eagle>0)G.eagle--;if(G.stealth>0)G.stealth--}); // efeitos de carta que duram até aqui (Escudo Arcano, Represália, Pele Grossa...) acabam
 for(const i of living()){actAs(i);if(G.burn>0&&G.h.hp>0){burnTick();R();if(await heroDown())return}} // queimadura da Labareda: tira vida no fim da fase inimiga
 for(const i of living()){actAs(i);if(cursed()&&G.h.hp>0){curseTick();R();if(await heroDown())return}} // Maldição da Praga
 endNow();if(!G.es.length)return win();if(fenixGate())return;for(const i of living()){actAs(i);await hexTurn();if(G.over)return}actAs(living()[0]);R()}
