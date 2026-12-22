// Combate do herói: alvos, ataque, dano recebido, movimento, poções, vitória e derrota.
import { enemyTurn } from './ai.js';
import { checkPickup, expireEquips, spawnDrops } from './cards.js';
import { CONFIG_CARDS, CONFIG_CLASSES, CONFIG_LEVEL } from './config.js';
import { CLASSES } from './data/classes.js';
import { awardXP, levelThen } from './level.js';
import { bossLootHTML, grantBossReward } from './loot.js';
import { H, W, enter, genMap, hazardHit, moved, updateHeat } from './map.js';
import { submitRunScore } from './ranking.js';
import { fl, fx } from './render.js';
import { clearRun, saveRun } from './save.js';
import { R } from './screens/hud.js';
import { toast } from './screens/deck.js';
import { interact } from './screens/shop.js';
import { storyArcDone, storyLose } from './story/run.js';
import { G, L, M, atkNow, attacksPerTurn, cmv, free, heroMov, heroRange, minisDown, minisTotal, objAt, save } from './state.js';
import { clamp, man, now, rnd } from './util.js';

export const foesAdj=()=>G.es.filter(e=>man(G.h,e)==1);
function rangedTargets(range){const h=G.h,found=[];for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]])for(let n=1;n<=range;n++){const x=h.x+dx*n,y=h.y+dy*n,k=x+','+y;if(x<0||y<0||x>=W||y>=H||G.obs.has(k)||G.doors.some(d=>d.x==x&&d.y==y))break;const e=G.es.find(u=>u.x==x&&u.y==y);if(e){found.push({e,d:n,dx,dy});break}}return found}
export function rangedTarget(range){const list=rangedTargets(range),aimed=list.find(t=>t.dx==G.face[0]&&t.dy==G.face[1]);if(aimed)return aimed.e;list.sort((a,b)=>a.d-b.d||a.e.hp-b.e.hp);return list.length?list[0].e:null}
function lineCells(range){const h=G.h,cells=new Set();for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]])for(let n=1;n<=range;n++){const x=h.x+dx*n,y=h.y+dy*n,k=x+','+y;if(x<0||y<0||x>=W||y>=H||G.obs.has(k)||G.doors.some(d=>d.x==x&&d.y==y))break;cells.add(k);if(G.es.some(e=>e.x==x&&e.y==y))break}return cells}
export function attackCells(){return lineCells(heroRange())}
export function skillCells(){const id=G.h.classId||'warrior',c=CLASSES[id],cells=new Set();
 if(c.skillKind=='global'){cells.add(G.h.x+','+G.h.y);for(const e of G.es)cells.add(e.x+','+e.y);return cells}
 return lineCells(c.skillRange||1)}
export function skillTarget(){const c=CLASSES[G.h.classId||'warrior'];if(c.skillKind=='global')return null;return c.skillRange?rangedTarget(c.skillRange):tgt()}
export function tgt(){const range=heroRange();if(range>1)return rangedTarget(range);const l=foesAdj();if(!l.length)return null;return l.find(e=>e.x==G.h.x+G.face[0]&&e.y==G.h.y+G.face[1])||l.sort((a,b)=>a.hp-b.hp)[0]}
// Minibosses (e o Vesbend, no História) não viram névoa: um portal se abre no chão e os puxa. A sala só é dada como limpa quando ele fecha.
const PORTAL_MS=1100;
export function die(e){G.es=G.es.filter(x=>x!==e);G.k++;G.roomGold=(G.roomGold||0)+Math.max(0,(e.bounty||0)-(e.stolen||0)); // ouro roubado já foi pago: só o bounty restante vai para a sala
awardXP(CONFIG_LEVEL.xpPerKill,e.n);const hk=cmv('healKill')+(G.h.healKill||0);if(hk){const hl=Math.min(G.h.max-G.h.hp,hk);if(hl>0){G.h.hp+=hl;fl(G.h,'+'+hl,'#5aff7a')}}
const portal=e.mini||(e.boss&&G.mode=='historia'),at={s:e.s,x:e.vx==null?e.x:e.vx,y:e.vy==null?e.y:e.vy};
if(portal){fx({k:'portal',...at,d:PORTAL_MS});G.portalEnd=now()+PORTAL_MS;L(`Um portal se abre e arrasta ${e.n}!`)}else fx({k:'ghost',...at,d:450})}
const lunge=(a,b)=>fx({k:'lunge',u:a,dx:Math.sign(b.x-a.x),dy:Math.sign(b.y-a.y),d:220});
function strike(e){breakStealth();G.hit=1;const v=atkNow(),ranged=heroRange()>1;if(ranged)fx({k:'proj',x0:G.h.x,y0:G.h.y,x1:e.x,y1:e.y,d:300});else lunge(G.h,e);e.hp-=v;fl(e,'-'+v,'#ffe45a');
fx({k:'slash',x:e.x,y:e.y,d:260});fx({k:'flash',u:e,c:'w',d:240});fx({k:'shake',u:e,d:280});L(`${G.h.n} → ${e.n}: ${v}`);if(e.hp<=0)die(e)}
function missRoll(e){const acc=clamp((e.acc==null?100:e.acc)-(G.prov?G.prov.miss:0)+cmv('enemyAcc'),5,100);if(rnd(100)<acc)return false;
 L(`${e.n} errou o ataque!`);fl(G.h,'ERROU','#c8d0d8');if(e.rng<=1)lunge(e,G.h);return true}
export function eHit(e){const h=G.h;if(missRoll(e))return;let v=Math.max(1,e.atk-h.red-cmv('red')-(G.armorTmp||0)-(G.cardArmor||0)),absorbed=Math.min(G.shield||0,v);G.shield=Math.max(0,(G.shield||0)-absorbed);v-=absorbed;if(G.def&&v>0)v=Math.max(1,Math.ceil(v/2));
if(e.rng<=1)lunge(e,h);else fx({k:'boom',x:h.x,y:h.y,d:380});h.hp-=v;G.roomDmg=(G.roomDmg||0)+v;fl(h,absorbed?(v?'-'+v:'ESCUDO -'+absorbed):'-'+v,absorbed?'#5ad2ea':'#ff6a5a');fx({k:'flash',u:h,c:'r',d:240});fx({k:'shake',u:h,d:280});fx({k:'screen',d:260});
L(`${e.n} → ${G.h.n}: ${v}${absorbed?` (${absorbed} absorvido pelo escudo)`:''}${G.def?' (guarda)':''}`);stealthCheck()}
function endP(){G.skillPreview=false;if(G.h.hp<=0)return;if(!G.es.length)return win();enemyTurn()}
export function afterAction(){if(G.h.hp<=0)return;if(!G.es.length)return endP();R()} // ação extra: o turno continua
export function atkA(){if(!G||G.turn!='p'||G.modal)return;G.skillPreview=false;if(!G.es.length)return;const t=tgt();if(!t){L('Nada ao alcance.');return R()}strike(t);afterBasic()}
function areaStrike(e,v){G.hit=1;lunge(G.h,e);e.hp-=v;fl(e,'-'+v,'#5ad2ea');fx({k:'slash',x:e.x,y:e.y,d:260});fx({k:'flash',u:e,c:'w',d:240});fx({k:'shake',u:e,d:280});L(`Skill → ${e.n}: ${v}`);if(e.hp<=0)die(e)}
export function skillHit(e,v,label,ranged=false){breakStealth();G.hit=1;if(ranged)fx({k:'proj',x0:G.h.x,y0:G.h.y,x1:e.x,y1:e.y,d:340});else lunge(G.h,e);e.hp-=v;fl(e,'-'+v,ranged?'#5ad2ea':'#d897ff');fx({k:'slash',x:e.x,y:e.y,d:260});fx({k:'flash',u:e,c:'w',d:240});fx({k:'shake',u:e,d:280});L(`${label} → ${e.n}: ${v} dano`);if(e.hp<=0)die(e)}
// Passiva do Arqueiro: cada ataque básico gasta 1 tiro; com tiros sobrando (1º turno da sala) o turno não passa.
// Cada ataque básico gasta 1 ataque do turno (h.attacks; o Arqueiro ganha extras no 1º turno). Sem ataques restantes, o turno passa.
function afterBasic(){G.attacksLeft=(G.attacksLeft||1)-1;
 if(G.attacksLeft>0&&G.es.length&&G.h.hp>0){L(`Ataque restante: ${G.attacksLeft}.`);R();return}
 G.attacksLeft=attacksPerTurn();endP()}
// Passiva do Assassino: invisível ao cruzar o limiar de vida (re-arma ao voltar acima dele). Atacar revela.
function breakStealth(){if(G.stealth>0){G.stealth=0;L('Você reaparece ao atacar.');fl(G.h,'REVELADO','#d8b4ff')}}
export function stealthCheck(){const h=G.h;if(h.classId!='assassin'||h.hp<=0)return;const cf=CONFIG_CLASSES.assassin,thr=h.max*cf.stealthHpPct/100;
 if(h.hp>thr){G.stealthArmed=true;return}
 if(G.stealthArmed&&!(G.stealth>0)){G.stealthArmed=false;G.stealth=cf.stealthTurns+1; // +1: o restante da fase inimiga atual não conta
  L('As sombras te envolvem: invisível!');fl(h,'INVISÍVEL','#d8b4ff')}}
export function slideUnit(u,dx,dy,n){let m=0;for(let i=0;i<n;i++){const x=u.x+dx,y=u.y+dy;if(!free(x,y)||G.doors.some(d=>d.x==x&&d.y==y))break;u.x=x;u.y=y;m++}return m} // portas sempre bloqueiam empurrão/recuo, mesmo com a sala já limpa // anda até onde for legal (parede/obstáculo/unidade/porta/limite)
export function wait(){if(!G||G.turn!='p'||G.modal||!G.es.length)return;G.skillPreview=false;L('Você espera.');endP()}
export function step(dx,dy){if(!G||G.turn!='p'||G.modal)return;G.skillPreview=false;const h=G.h;G.face=[dx,dy];const x=h.x+dx,y=h.y+dy,o=objAt(x,y);if(o)return interact(o);
const en=G.es.find(u=>u.x==x&&u.y==y);if(en){strike(en);return afterBasic()}
if(!free(x,y))return R();
if(G.es.length&&G.mvLeft<=0){const m='Sem movimento neste turno: ataque, use a skill ou ESPERAR.';if(G.log[G.log.length-1]!==m)L(m);return R()}
const before=G.cur,ox=h.x,oy=h.y;h.x=x;h.y=y;if(moved()=='locked'){h.x=ox;h.y=oy;fx({k:'lunge',u:h,dx,dy,d:220});return R()}if(G.cur!==before)return;if(G.es.length)G.mvLeft=Math.max(0,G.mvLeft-1);if(hazardHit(h)&&h.hp<=0)return;checkPickup();R()}
export function lose(){if(G.mode=='historia')return storyLose(); // no História a derrota não encerra a história nem vai para o ranking
G.turn='e';G.over=1;clearRun(G.mode);M.best=Math.max(M.best,G.cy+1);save();
G.modal=`<h2>Fim da viagem</h2><p>${G.h.n} foi arrastado para o fundo do mar no ciclo ${G.cy+1}.</p><p><small>Salas limpas: ${G.cleared}</small></p><p><small id="scoreStatus">Enviando resultado ao ranking…</small></p><button onclick="showTitle()">Nova viagem</button>`;R();submitRunScore()}
export function win(){const wait=(G.portalEnd||0)-now();
 if(wait>0){const g=G;G.turn='e';setTimeout(()=>{if(G===g&&!G.over&&!G.es.length){G.portalEnd=0;win()}},wait);return R()} // espera o portal fechar
 const r=G.rooms[G.cur];r.cleared=true;G.cleared++;G.turn='p';G.def=0;G.armorTmp=0;G.cardArmor=0;G.prov=null;G.stealth=0;G.skillPreview=false;G.attacksLeft=attacksPerTurn();G.mvLeft=heroMov();
 const story=G.mode=='historia';
 if(!story)updateHeat();
 if(r.t=='boss'){G.h.mp=G.h.maxMp;if(!story){M.best=Math.max(M.best,G.cy+1);save()}
  G.bossLoot=grantBossReward();G.bossDone=1;saveRun();levelThen(story?storyArcDone:cycleDone);return R()}
 const g=8+2*G.cy+(G.roomGold||0),mpg=Math.min(G.h.maxMp-G.h.mp,CONFIG_CARDS.manaPerRoom);G.gold+=g;G.h.hp=Math.min(G.h.max,G.h.hp+8);G.h.mp+=mpg;L(`Sala livre! +${g} dobrões, +8 vida, +${mpg} MP.`);
 if(r.t=='mini'){const all=minisDown()>=minisTotal();
  if(story){L(`Guardiões derrotados: ${minisDown()}/${minisTotal()}.${all?' A porta da popa se destrancou!':''}`);if(all)toast('🔓 Porta destrancada','Os três guardiões caíram: o caminho até o CAPITÃO!! Vesbend está aberto.')}}
 spawnDrops(r);saveRun();R();levelThen(null)}
export function cycleDone(){G.modal=`<h2>Ciclo ${G.cy+1} concluído!</h2><p>O CAPITÃO!! Vesbend se desfaz em névoa. Sua mana foi restaurada, mas as cartas de equipamento do andar se desfazem; o navio renascerá mais forte.</p>${bossLootHTML()}<button onclick="loop()">Recomeçar o navio</button>`;R()}
export function loop(){G.bossDone=0;G.bossLoot=null;expireEquips();G.cy++;G.h.hp=Math.min(G.h.max,G.h.hp+Math.ceil(G.h.max*.5));G.h.mp=G.h.maxMp;L(`Ciclo ${G.cy+1}: o navio renasce; mana restaurada.`);genMap();enter(G.cur,'w')}
export function usePotion(type){if(!G||G.modal||G.turn!='p')return;const h=G.h;if(!G.pots[type]){L(type=='hp'?'Sem poção de vida.':'Sem poção de mana.');return R()}if(type=='hp'){if(h.hp>=h.max){L('Vida já está cheia; poção preservada.');return R()}const heal=Math.min(h.max-h.hp,Math.ceil(h.max*.4));h.hp+=heal;G.pots.hp--;L(`Poção de Vida: +${heal} PV.`)}else{if(h.mp>=h.maxMp){L('Mana já está cheia; poção preservada.');return R()}const restore=Math.min(h.maxMp-h.mp,3);h.mp+=restore;G.pots.mp--;L(`Poção de Mana: +${restore} MP.`)}if(G.es.length)endP();else{saveRun();R()}}
function canMove(){return G.mvLeft>0&&[[1,0],[-1,0],[0,1],[0,-1]].some(d=>free(G.h.x+d[0],G.h.y+d[1]))}
function canAttack(){if(tgt())return true;const c=CLASSES[G.h.classId||'warrior'];if(c.skillKind!='target'||G.h.mp<c.skillCost)return false;return !!skillTarget()} // skills sem alvo (Provocar/Dança) não impedem o fim automático
export function autoEnd(){if(G.turn!='p'||G.modal||!G.es.length||G.pend||canMove()||canAttack())return;G.pend=1;
setTimeout(()=>{if(!G)return;G.pend=0;if(G.turn=='p'&&!G.modal&&G.es.length&&!canMove()&&!canAttack()){L('Sem movimento nem alvo no alcance: fim do turno.');fl(G.h,'FIM','#c8d0d8');G.skillPreview=false;endP()}},450)}
