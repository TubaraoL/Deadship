// Turno dos inimigos: movimento em grupo por papel (tanque, cerco, à distância) e ataques.
import { eHit, lose, win } from './combat.js';
import { CONFIG_CLASSES } from './config.js';
import { H, W, hazardHit, mk, spikeAt } from './map.js';
import { fl, fx } from './render.js';
import { R } from './screens/hud.js';
import { G, L, attacksPerTurn, free, heroMov, objAt, reach } from './state.js';
import { man, sleep } from './util.js';

async function shoot(e){const h=G.h;L(`${e.n} mira e dispara!`);fx({k:'aim',a:e,d:320});await sleep(320);
fx({k:'muzzle',x:e.x,y:e.y,d:220});fx({k:'lunge',u:e,dx:-Math.sign(h.x-e.x),dy:-Math.sign(h.y-e.y),d:200});
fx({k:'proj',x0:e.x,y0:e.y,x1:h.x,y1:h.y,d:340});await sleep(340)}
// ---- IA: movimento com orçamento por inimigo (antes e depois do ataque) ----
function hasLine(c){let x0=c[0],y0=c[1];const x1=G.h.x,y1=G.h.y,dx=Math.abs(x1-x0),dy=Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;let err=dx-dy;
 while(x0!=x1||y0!=y1){const e2=2*err;if(e2>-dy){err-=dy;x0+=sx}if(e2<dx){err+=dx;y0+=sy}if((x0!=x1||y0!=y1)&&G.obs.has(x0+','+y0))return false}return true} // linha livre = sem obstáculo no caminho
function enemyBudget(e){if(!e.slow)return e.mov;e.mvCarry=(e.mvCarry||0)+e.mov*(1-e.slow.pct/100);const s=Math.floor(e.mvCarry+1e-9);e.mvCarry-=s;return s} // slow acumula frações: nunca trava para sempre
// ---- IA em grupo: cada inimigo tem um PAPEL (e.role) ----
//  tank   (Craca/Capitão): avança primeiro e ocupa o lado mais próximo do herói
//  flank  (Marujo): CERCA o herói, escolhendo o lado oposto ao dos aliados
//  ranged (Canhoneiro): tenta ficar sempre NO ALCANCE MÁXIMO (recua se o herói se aproxima), preferindo linha livre
const ROLEP={tank:0,flank:1,ranged:2};
const D4=[[1,0],[-1,0],[0,1],[0,-1]];
function staticBlocked(x,y){return x<0||y<0||x>=W||y>=H||G.obs.has(x+','+y)||!!objAt(x,y)||G.doors.some(d=>d.x==x&&d.y==y)}
function distMap(tx,ty){const m={[tx+','+ty]:0},q=[[tx,ty]];while(q.length){const[x,y]=q.shift(),d=m[x+','+y];for(const s of D4){const nx=x+s[0],ny=y+s[1],k=nx+','+ny;if(m[k]!=null||staticBlocked(nx,ny))continue;m[k]=d+1;q.push([nx,ny])}}return m}
function pickSlot(e){const slots=D4.map(s=>[G.h.x+s[0],G.h.y+s[1]]).filter(c=>!staticBlocked(c[0],c[1]));if(!slots.length)return null;
 const dm=distMap(e.x,e.y),taken=G.taken||new Set();let ax=0,ay=0;for(const o of G.es)if(o!==e){ax+=Math.sign(o.x-G.h.x);ay+=Math.sign(o.y-G.h.y)}
 let best=null,bs=1e9;for(const c of slots){const k=c[0]+','+c[1];if(taken.has(k)&&!(c[0]==e.x&&c[1]==e.y))continue;const d=dm[k];if(d==null)continue;
  let s=d;if(e.role=='flank')s+=((c[0]-G.h.x)*ax+(c[1]-G.h.y)*ay)*1.2; // lado oposto aos aliados = cerco
  if(spikeAt(c[0],c[1]))s+=4;if(s<bs){bs=s;best=c}}return best}
function chooseMove(e,budget,after){const cells=Object.values(reach(e,budget)).filter(c=>after?c[2]>0:true);if(!cells.length)return null;
 const dmH=distMap(G.h.x,G.h.y);G.taken=G.taken||new Set();let slot=null,dmS=null;
 if(!after&&e.role!='ranged'){slot=pickSlot(e);if(slot){dmS=distMap(slot[0],slot[1]);G.taken.add(slot[0]+','+slot[1])}}
 let best=null,bs=-1e9;
 for(const c of cells){const k=c[0]+','+c[1],d=Math.abs(c[0]-G.h.x)+Math.abs(c[1]-G.h.y);let s=0;
  if(e.role=='ranged'){if(d>=1&&d<=e.rng){s=100-(e.rng-d)*18;if(hasLine(c))s+=15}else if(d>e.rng)s=-(dmH[k]==null?d:dmH[k])*3;else s=-500}
  else{if(d==1){s=100;if(slot&&c[0]==slot[0]&&c[1]==slot[1])s+=30}else s-=((dmS&&dmS[k]!=null)?dmS[k]:(dmH[k]==null?d:dmH[k]))*4}
  if(spikeAt(c[0],c[1]))s-=80; // evita terminar em espinhos
  s+=after?c[2]*.5:-c[2]*.1;s+=Math.random()*.3;if(s>bs){bs=s;best=c}}
 return best&&(best[0]!=e.x||best[1]!=e.y)?best:null}
export async function enemyTurn(){G.turn='e';G.t++;R();await sleep(G.hit?220:90);G.hit=0;
 const b=G.es.find(e=>e.boss);
 if(b&&G.t%4==0&&G.es.filter(e=>e.s=='marujo').length<2)for(const[dx,dy]of[[0,1],[0,-1],[-1,0],[1,0]])if(free(b.x+dx,b.y+dy)){const m=mk('marujo',b.x+dx,b.y+dy);m.vx=b.x;m.vy=b.y;G.es.push(m);L('O Capitão convoca um Marujo!');break}
 const act=[...G.es].sort((a,b)=>ROLEP[a.role||'tank']-ROLEP[b.role||'tank']),invis=G.stealth>0;
 for(const e of act){e.skip=false;e.mvLeft=0;e.moved=false;if(e.stun>0){e.skip=true;e.stun--;fl(e,'♪','#ffd2ff')}else if(invis)e.skip=true;else e.mvLeft=enemyBudget(e)} // dança/invisível: pula o turno inteiro
 const endNow=()=>{G.attacksLeft=attacksPerTurn();G.def=0;G.turn='p';G.mvLeft=heroMov()};
 // fase 1: aproximação / reposicionamento (corpo a corpo: cercar; à distância: ir ao alcance máximo)
 G.taken=new Set(G.es.filter(e=>man(e,G.h)==1).map(e=>e.x+','+e.y));let mv=false;
 for(const e of act){if(!G.es.includes(e)||e.skip||e.mvLeft<=0)continue;const d=man(e,G.h);if(e.role=='ranged'?d==e.rng:d<=e.rng)continue;const c=chooseMove(e,e.mvLeft,false);if(c){e.x=c[0];e.y=c[1];e.mvLeft-=c[2];e.moved=true;mv=true}}
 if(mv)await sleep(240);
 for(const e of act)if(e.moved&&G.es.includes(e)){e.moved=false;hazardHit(e)}
 if(!G.es.length){endNow();return win()}
 // fase 2: no máximo 1 ataque por inimigo
 for(const e of act){if(!G.es.includes(e)||e.skip||G.stealth>0||man(e,G.h)>e.rng)continue;
  if(e.rng>1)await shoot(e);else await sleep(120);
  eHit(e);R();if(G.h.hp<=0){await sleep(300);return lose()}await sleep(e.rng>1?220:80)}
 // fase 3: o movimento que sobrou é gasto depois do ataque (nunca ataca/invoca de novo)
 G.taken=new Set(G.es.filter(e=>man(e,G.h)==1).map(e=>e.x+','+e.y));let mv2=false;
 for(const e of act){if(!G.es.includes(e)||e.skip||G.stealth>0||e.mvLeft<=0)continue;const c=chooseMove(e,e.mvLeft,true);if(c){e.x=c[0];e.y=c[1];e.mvLeft-=c[2];e.moved=true;mv2=true}}
 if(mv2)await sleep(240);
 for(const e of act)if(e.moved&&G.es.includes(e)){e.moved=false;hazardHit(e)}
 // fim da fase inimiga: status expiram, armadura/provocação zeram, regeneração do Mago
 for(const e of G.es)if(e.slow&&--e.slow.turns<=0){delete e.slow;e.mvCarry=0}
 if(G.prov&&--G.prov.t<=0){G.prov=null;G.armorTmp=0}
 G.cardArmor=0;if(G.stealth>0)G.stealth--;
 if(G.h.classId=='mage'&&G.h.mp<G.h.maxMp){const add=Math.min(CONFIG_CLASSES.mage.manaRegen,G.h.maxMp-G.h.mp);G.h.mp+=add;fl(G.h,'+'+add+' MP','#7fd8ff')}
 endNow();if(!G.es.length)return win();R()}
