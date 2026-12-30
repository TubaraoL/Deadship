// Geração do mapa, inimigos de cada sala, entrada nas salas e espinhos.
import { blockOf, bossGrowth, fenixGrowth, foeGrowth, floorBoss, floorLook, miniGrowth, miniStrength, packShare } from './arcade-floors.js';
import { genArcadeMap } from './arcade-map.js';
import { die, lose, stealthCheck } from './combat.js';
import { crewReset, meet } from './crew.js';
import { crewPoint, roomCrew } from './crew-plan.js';
import { groundHit } from './effects.js';
import { emberStep, isleEnter } from './isle.js';
import { petEnter } from './pet.js';
import { CONFIG_ARCADE, CONFIG_ARCS, CONFIG_CLASSES, CONFIG_CREW, CONFIG_DIFF, CONFIG_DUO, CONFIG_FENIX, CONFIG_HAZARD, CONFIG_ISLE, CONFIG_LOOT, CONFIG_MAP, CONFIG_MINI, CONFIG_STORY } from './config.js';
import { FOES, MINI_IDS, XABLAU_IDS } from './data/foes.js';
import { DIRS, SIDE } from './data/map.js';
import { stopHold } from './input.js';
import { allHeroes, eachHero, spotFor, trip } from './party.js';
import { fl, fx, setFX } from './render.js';
import { saveRun } from './save.js';
import { toast } from './screens/deck.js';
import { snd } from './sound.js';
import { R } from './screens/hud.js';
import { G, L, attacksPerTurn, doorLocked, free, heroMov, minisDown, minisTotal, objAt, placeOf, placeText, secOf, turnMana } from './state.js';
import { arcConf, miniFoe, storyFoe, tierFraction } from './story/difficulty.js';
import { openCells } from './status.js';
import { storyPlan } from './story/run.js';
import { bothWatch, want } from './trip.js';
import { clamp, rnd } from './util.js';
import { roomStart, undying } from './weapons.js';

export let W=16;
export let H=12;
export let T=40;
export const setRoom=([w,h])=>{W=w;H=h;T=40}; // o convidado de uma dupla recebe a sala pronta (duo.js)
// Miniboss do andar no Arcade, em rodízio: um diferente a cada andar, até os três terem aparecido; então a ordem recomeça.
function nextMini(){const ids=placeOf()==2?XABLAU_IDS:MINI_IDS;let seen=(G.miniSeq||[]).filter(id=>ids.includes(id));if(seen.length>=ids.length)seen=[];
 const pool=ids.filter(id=>!seen.includes(id)),id=pool[rnd(pool.length)];G.miniSeq=[...seen,id];return id} // na ilha, as XABLAU!!
// Quem espera na sala do chefe do andar (ver arcade-floors.js): um miniboss do rodízio nos andares comuns;
// no último andar do bloco, o Vesbend e/ou um grupo de minibosses sorteados sem repetir.
function floorPlan(){const b=floorBoss(G.cy+1,CONFIG_ARCADE);if(!b.vesbend&&b.minis==1)return[nextMini()];
 const ids=[...(b.place==2?XABLAU_IDS:MINI_IDS)];for(let i=ids.length-1;i>0;i--){const j=rnd(i+1);[ids[i],ids[j]]=[ids[j],ids[i]]}
 return[...(b.vesbend?[b.place==2?'fenix':'capitao']:[]),...ids.slice(0,b.minis)]} // o chefe do lugar: o Vesbend no navio, a Fênix na ilha
// Mapa do Arcade: o sorteio em si está em arcade-map.js (função pura). O chefe do andar já fica decidido aqui.
export function genMap(){const m=genArcadeMap(rnd,CONFIG_MAP);m.rooms[m.boss].plan=floorPlan();G.rooms=m.rooms;G.cur=m.start}
// O Vesbend está entre os inimigos da sala do chefe? (No História e nas viagens salvas antes dos andares, sempre.)
export const hasVesbend=r=>!r.plan||r.plan.includes('capitao');
// Nome da sala para o painel e para as mensagens: a do miniboss leva o nome dele, e a do chefe do andar também.
export const roomName=r=>r.t=='mini'?FOES[r.mini].n:r.t=='boss'&&isFenixRoom(r)?FOES.fenix.n:r.t=='boss'&&!hasVesbend(r)?(r.plan.length>1?'Os três guardiões':FOES[r.plan[0]].n):placeText().rooms[r.t];
function heatCount(){return Math.trunc((G.heat||0)*CONFIG_DIFF.countPerHeat)}
// Com dois heróis, todo inimigo tem mais vida e bate mais forte.
export function mk(key,x,y){const e=foe(key,x,y);if(G.party){e.hp=e.max=Math.round(e.max*CONFIG_DUO.hpMult);e.atk=Math.round(e.atk*CONFIG_DUO.atkMult)}return e}
function foe(key,x,y){
 if(FOES[key].kind=='fenix'){const f=FOES[key],g=G.mode=='historia'?{hp:0,atk:0}:fenixGrowth(G.cy+1,CONFIG_ARCADE),hp=f.hp+g.hp+(G.mode=='historia'?0:miniGrowth(G.cy+1,CONFIG_MINI).hp); // no História, os números aprovados; no Arcade ela cresce a cada bloco
  return{...f,hp,max:hp,atk:f.atk+g.atk,x,y,stolen:0}}
 if(FOES[key].mini){const story=G.mode=='historia',r=G.rooms[G.cur],M=CONFIG_MINI; // miniboss: tabela própria; no História segue o tier da sala e no Arcade, o bloco de andares
  const s=story?{f:tierFraction(r.tier==null?G.maxTier:r.tier,G.maxTier),extra:0}:miniStrength(G.cy+1,CONFIG_ARCADE,M),m=miniFoe(key,FOES[key],s.f,M,s.extra),g=story?{hp:0,atk:0}:miniGrowth(G.cy+1,M),hp=Math.round((m.hp+g.hp)*(story?1:packShare((r.plan||[]).length,CONFIG_ARCADE)));
  return{...m,hp,max:hp,atk:m.atk+g.atk,x,y,stolen:0}}
 if(G.mode=='historia'){const r=G.rooms[G.cur],tier=r.tier==null?G.maxTier:r.tier; // no História a força vem do tier da sala, não do ciclo nem do calor
  return{...storyFoe(FOES[key],tierFraction(tier,G.maxTier),arcConf(CONFIG_STORY,CONFIG_ARCS,G.arc),CONFIG_DIFF.baseHpPct),x,y,stolen:0}}
 const f=FOES[key],cy=G.cy,sec=secOf(),b=f.boss,D=CONFIG_DIFF,heat=G.heat||0,hm=Math.max(.6,1+heat*D.hpPctPerHeat/100),baseHp=1+D.baseHpPct/100;
 const grow=b?bossGrowth(cy+1,CONFIG_ARCADE):foeGrowth(cy+1,CONFIG_ARCADE); // os inimigos comuns crescem a cada andar; o Vesbend, a cada bloco
 const[gh,ga]=f.grow||[1,1],hp=Math.max(1,Math.round((f.hp+(grow.hp+(b?0:sec))*gh)*baseHp*hm)),atk=Math.max(1,f.atk+Math.floor((grow.atk+(b?0:sec/3))*ga+1e-9)+Math.trunc(heat/D.atkHeatStep));
 return{...f,hp,max:hp,atk,x,y,bounty:(f.bounty||0)+CONFIG_LOOT.bountyPerBlock*(blockOf(cy+1,CONFIG_ARCADE)-1),stolen:0}}
// Dificuldade dinâmica: avalia o dano sofrido na sala. Pouco/nenhum dano -> inimigos mais fortes/numerosos; muito dano -> alivia.
export function updateHeat(){const D=CONFIG_DIFF,h={hp:0,max:0};allHeroes(()=>{h.hp+=G.h.hp;h.max+=G.h.max});const loss=(G.roomDmg||0)/h.max*100,low=h.hp/h.max*100<=D.hardHpPct;let d=0;
 if(loss<=D.easyLossPct)d=D.step;else if(loss>=D.hardLossPct||low)d=-D.step;
 const nh=clamp((G.heat||0)+d,D.min,D.max);if(nh!=G.heat){L(d>0?'Sala limpa sem esforço: a tripulação inimiga se reforça! (dificuldade +)':'Você sofreu bastante: os inimigos hesitam. (dificuldade −)');G.heat=nh}}
// Plano de inimigos da sala: definido na 1ª visita (antes do tamanho), para dimensionar a sala pela quantidade.
function enemyPlan(r){const sec=secOf(),cy=G.cy,C=CONFIG_MAP;let list=[];
 const crew=(n,f,big)=>roomCrew(n,f,placeOf()==2?CONFIG_ISLE:CONFIG_CREW,rnd,big);
 if(G.mode=='historia')return storyPlan(r,crew);
 if(r.t=='mini')return[r.mini];
 if(r.t=='boss')list=['capitao']; // só para viagens salvas antes dos andares: hoje o chefe do andar já vem decidido em genMap
 else if(r.t=='fight'||r.t=='double'){let n=clamp(C.ENEMY_BASE+(sec>1?1:0)+foeGrowth(cy+1,CONFIG_ARCADE).n+heatCount(),2,C.ENEMY_MAX+4);if(r.t=='double')n=clamp(Math.round(n*C.DOUBLE_MULT),4,(C.ENEMY_MAX+4)*C.DOUBLE_MULT);list=crew(n,placeOf()==2?1:crewPoint(cy+1,CONFIG_CREW),r.t=='double'||cy>=8)}
 return list}
// Tamanho da sala: area = inimigos x CELLS_PER_ENEMY (proporção 4:3), com limites; chefe e sala dupla têm faixas próprias.
export const isFenixRoom=r=>!!r.plan&&r.plan.includes('fenix');
function roomDims(r){const C=CONFIG_MAP;
 if(isFenixRoom(r))return[...CONFIG_FENIX.room];
 if(r.t=='boss'){const area=(C.BOSS_WEIGHT+Math.max(0,r.plan.length-1))*C.CELLS_PER_ENEMY,w=clamp(Math.round(Math.sqrt(area*4/3)),C.BOSS_MIN_W,C.BOSS_MAX_W);return[w,clamp(Math.round(w*.75),C.BOSS_MIN_H,C.BOSS_MAX_H)]}
 if(r.t=='fight'||r.t=='double'||r.t=='mini'){const mxw=r.t=='double'?C.DOUBLE_MAX_W:C.MAX_W,mxh=r.t=='double'?C.DOUBLE_MAX_H:C.MAX_H,area=(r.t=='mini'?CONFIG_MINI.roomWeight:Math.max(1,r.plan.length))*C.CELLS_PER_ENEMY,w=clamp(Math.round(Math.sqrt(area*4/3)),C.MIN_W,mxw);const big=(r.plan||[]).includes('boitata')?CONFIG_ISLE.room:[0,0];return[Math.max(w,big[0]),Math.max(big[1],clamp(Math.round(w*.75),C.MIN_H,mxh))]} // o Boitatá é comprido: a sala dele cresce
 return C.QUIET[r.t]||C.QUIET.start}
// Os inimigos só nascem em casas com caminho até o herói: um canto cercado por obstáculos deixaria um inimigo fora do alcance
// de quem luta corpo a corpo, e a sala não acabaria.
function spawn(r,a){const minSp=Math.max(2,Math.min(8,Math.floor((W+H)/2)-3)),open=openCells(a,(x,y)=>G.obs.has(x+','+y)||!!objAt(x,y),W,H);
 for(const k of r.plan){const z=FOES[k].size||1;if(z>1){G.es.push(mk(k,Math.floor((W-z)/2),Math.floor((H-z)/2)));continue} // a Fênix começa no centro
  let placed=false;for(let ms=minSp;ms>=0&&!placed;ms--)for(let c=0;c<120&&!placed;c++){const x=1+rnd(W-2),y=1+rnd(H-2);if(free(x,y)&&open.has(x+','+y)&&!G.spk.has(x+','+y)&&Math.abs(x-a[0])+Math.abs(y-a[1])>=ms){G.es.push(mk(k,x,y));placed=true}}}}
const isCombatRoom=r=>r.t=='fight'||r.t=='double'||r.t=='boss'||r.t=='mini';
// Nível de maldição da sala (Fase 4), de 0 a 1, guardado na primeira visita: é ele que escolhe as cores e os efeitos do tabuleiro.
// História: o ponto do arco em que a sala foi descoberta (o tier dela; em loja, redes e entrada, o tier em que o jogador está).
// Arcade: o andar dentro do bloco, igual para todas as salas do andar.
function roomLook(r){if(G.mode!='historia')return floorLook(G.cy+1,CONFIG_ARCADE);
 return tierFraction(r.t=='boss'?G.maxTier:r.tier!=null?r.tier:G.tier,G.maxTier)}
export function enter(k,side){stopHold();G.cur=k;G.side=side;const r=G.rooms[k];if(!r.plan)r.plan=enemyPlan(r);if(!r.dim)r.dim=roomDims(r);if(r.look==null)r.look=roomLook(r);
W=r.dim[0];H=r.dim[1];T=40;r.visited=1;G.es=[];G.t=0;G.k=0;G.roomGold=0;G.roomDmg=0;G.turn='p';G.modal=null;G.seal=null;G.traps=[];G.zones=[];G.statues=[];G.kegs=[];if(G.party){G.done=[];G.want=null;allHeroes(()=>{G.modal=null})}setFX([]);
allHeroes(()=>{G.mvLeft=heroMov();G.skillPreview=false;G.cardSel=null;G.uses={};G.cd={};G.dodged=false;G.blocked=false;G.def=0;G.armorTmp=0;G.cardArmor=0;G.prov=null;G.stealth=0;G.attacksLeft=attacksPerTurn();G.burn=0;G.allies=[];G.parryUp=0;G.eagle=0;G.tb={};G.pb={};G.shield=0;G.ward=0;G.wp={}});
const midX=Math.floor(W/2),midY=Math.floor(H/2);
const big=isFenixRoom(r); // sala da Fênix: árvores só junto das paredes, sem espinhos e com o retrato do Capitão
if(!r.obs){r.obs=[];const dn=CONFIG_MAP.OBS_PER_CELL,n=r.t=='boss'?Math.round(W*H*.035):Math.max(2,Math.round(W*H*(dn[0]+Math.random()*(dn[1]-dn[0]))));let g=0;const ox=Math.min(10,W-3),oy=Math.min(3,Math.max(1,midY-1));
 while(r.obs.length<n&&g++<400){const x=1+rnd(W-2),y=1+rnd(H-2),q=x+','+y;if(x!=midX&&y!=midY&&q!=ox+','+oy&&!r.obs.includes(q)&&(!big||((x<=2||x>=W-3||y<=2||y>=H-3)&&q!=(W-3)+',1')))r.obs.push(q)}
 if(big){r.spikes=[];r.o={k:'retrato',x:W-3,y:1}}
 else if(isCombatRoom(r)){r.spikes=[];const sp=CONFIG_MAP.SPIKE_PER_CELL,ns=Math.max(1,Math.round(W*H*(sp[0]+Math.random()*(sp[1]-sp[0]))));g=0;
  while(r.spikes.length<ns&&g++<400){const x=1+rnd(W-2),y=1+rnd(H-2),q=x+','+y;if(x!=midX&&y!=midY&&!r.obs.includes(q)&&!r.spikes.includes(q))r.spikes.push(q)}}
 if(r.t=='shop')r.o={k:'mer',x:ox,y:oy};if(r.t=='rest')r.o={k:'rede',x:ox,y:oy}}
G.obs=new Set(r.obs);G.spk=new Set(r.spikes||[]);G.drops=r.drops||(r.drops=[]);const[c,rw]=k.split(',').map(Number);G.doors=[];
// A porta fica uma casa para fora do tabuleiro, na moldura: aberta, fechada ou trancada, nunca ocupa uma casa de jogo.
for(const d of DIRS){const to=(c+d[0])+','+(rw+d[1]);if(G.rooms[to])G.doors.push({x:d[0]<0?-1:d[0]>0?W:midX,y:d[1]<0?-1:d[1]>0?H:midY,dx:d[0],dy:d[1],g:d[4],to})}
const ANCH={w:[1,midY],e:[W-2,midY],n:[midX,1],s:[midX,H-2]},a=ANCH[side];spotFor(a);
crewReset();if(!r.cleared){spawn(r,a);isleEnter()}if(G.es.length)snd('porta-tranca',{delay:.4});
G.es.forEach(e=>{e.vx=e.x;e.vy=e.y});
allHeroes(()=>{turnMana(); // sala nova: mana cheia e nenhuma carta recarregando
petEnter(); // o lobo do Caçador entra junto
if(G.es.length&&G.h.classId=='archer')G.attacksLeft+=CONFIG_CLASSES.archer.firstTurnShots-1}); // passiva do Arqueiro: 2 tiros no 1º turno da sala
if(G.es.length){eachHero(roomStart);meet(G.es.map(e=>e.kind||e.s))} // escudo e outros efeitos da arma no começo da sala
L(`— ${placeText().sec[secOf()]}: ${roomName(r)} —`);saveRun(true);R();
if(G.es.length&&(r.t=='mini'||r.t=='boss'))bothWatch(r.t=='mini'?'mini-'+r.mini:isFenixRoom(r)?'fenix':hasVesbend(r)?'chefe':'mini-'+r.plan[0])} // a cena de entrada toca toda vez que a luta começa // grava a entrada na sala: é para cá que o jogador volta se fechar o jogo durante a luta
// Espinhos: ativos só com inimigos vivos (recolhem ao limpar a sala). Dano fixo, ignora armadura.
export function spikeAt(x,y){return G.es.length>0&&!!G.spk&&G.spk.has(x+','+y)}
// O que o chão faz a quem acabou de pisar: armadilha e chão em chamas (só inimigos) e espinhos. Devolve true se algo aconteceu.
export function hazardHit(u){if(u===G.pet)return false;if(u===G.h)emberStep(); // o lobo não dispara armadilhas nem pisa em espinhos
 const ground=u!==G.h&&groundHit(u);if(ground&&!G.es.includes(u))return true;if(!spikeAt(u.x,u.y))return ground;snd('espinhos');const hero=u===G.h,d=hero&&undying()?0:CONFIG_HAZARD.spikeDmg;fx({k:'flash',u,c:'r',d:240});
 if(hero){G.h.hp-=d;G.roomDmg=(G.roomDmg||0)+d;fl(G.h,'-'+d,'#ff6a5a');L(`Espinhos! −${d} PV.`);fx({k:'shake',u:G.h,d:280});if(G.h.hp<=0){lose();return true}stealthCheck()}
 else{u.hp-=d;fl(u,'-'+d,'#ff9a4a');L(`${u.n} pisa nos espinhos: −${d}.`);if(u.hp<=0)die(u)}return true}
// Porta: leva à sala vizinha. A porta trancada do História só abre com todos os minibosses derrotados;
// nesse caso devolve 'locked' e o herói fica onde está.
export function useDoor(d){
 if(doorLocked(d.to)){snd('porta-trancada');const m=`A porta só abre com os três guardiões derrotados (${minisDown()}/${minisTotal()}).`;toast('🔒 Porta trancada',m);if(G.log[G.log.length-1]!==m)L(m);return'locked'}
 if(trip())return want('porta:'+d.to); // em dupla, os dois precisam querer
 snd(placeOf()==2?'porta-ilha':'porta-navio');enter(d.to,SIDE[d.dx+','+d.dy])}
