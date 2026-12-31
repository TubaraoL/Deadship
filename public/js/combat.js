// Combate: alvos, o duelo de dados dos ataques básicos, contra-ataque, skills, Bloqueio/Esquiva, movimento, poções, vitória e derrota.
// G.turn: 'p' = vez do jogador; 'e' = fase inimiga; 'r' = resolução (rolagem e animação em andamento, sem aceitar comandos).
import { enemyTurn } from './ai.js';
import { alliesTurn, allyAt } from './allies.js';
import { aim, cannonReady, shapeCells } from './attack-shape.js';
import { addZone, bonusVs, fullCounter, furyHeal, inflict, parryChance } from './effects.js';
import { petFollow, petRoomHeal, petSwap, petTurn } from './pet.js';
import { checkPickup, expireEquips, spawnDrops } from './cards.js';
import { heroAttackKind, itemIconHTML } from './art/canvas.js';
import { animOff, attackTiming } from './art/hero-anim.js';
import { blockOf, isSafeFloor } from './arcade-floors.js';
import { bringHome } from './forge.js';
import { crewDied, crewReset, settleCrew } from './crew.js';
import { hidden, isleHurt } from './isle.js';
import { CONFIG_ARCADE, CONFIG_CLASSES, CONFIG_COMBAT, CONFIG_CREW, CONFIG_FENIX, CONFIG_LEVEL, CONFIG_LOOT, CONFIG_MANA, CONFIG_STATES } from './config.js';
import { CARDS } from './data/cards.js';
import { CLASSES } from './data/classes.js';
import { FOES } from './data/foes.js';
import { basicDamage, counterDamage, dodgeMode, nextDie, rollAttack, rollDefense, rollDodge, skillDamage } from './dice.js';
import { fenixFinale, fenixGate } from './fenix.js';
import { awardXP, levelThen } from './level.js';
import { bossLootHTML, grantBossReward } from './loot.js';
import { H, W, enter, genMap, hasVesbend, hazardHit, useDoor, updateHeat } from './map.js';
import { submitRunScore } from './ranking.js';
import { fl, fx } from './render.js';
import { result, resultDodge, resultHit, resultMiss, showRoll } from './rolls.js';
import { change, clearRun, saveRun } from './save.js';
import { R } from './screens/hud.js';
import { toast } from './screens/deck.js';
import { interact } from './screens/shop.js';
import { payDream, pearlText } from './screens/vila.js';
import { endTraining } from './training.js';
import { testDone } from './screens/builds.js';
import { actAs, allHeroes, anyHero, asHero, fall, mateAt, mateUnitAt, partyWin, passTurn, trip, waiting } from './party.js';
import { cardUsable, moveAim } from './skills.js';
import { storyArcDone, storyLose } from './story/run.js';
import { bothWatch, strolled, want } from './trip.js';
import { routed } from './wire.js';
import { fly, hitAt, launch, shotOf, throwBack } from './shots.js';
import { foeSnd, footstep, snd } from './sound.js';
import { G, L, M, atkNow, leap, attacksPerTurn, cmv, free, heroMov, heroRange, heroRanged, minisDown, missingSteps, foeAt, minisTotal, objAt, pb, petUp, placeOf, placeText, save, turnMana } from './state.js';
import { armed, basicBonus, basicDone, basicHit, basicMult, basicOver, blocked, cantCounter, cardBonus, cardHit, cardRange, chilledHit, counterBonus, critHit, echoed, extraTurn, finish, fireCannon, foeReach, hangArrow, healHero, healsWhenFull, ignoresDefense, killed, lastStand, newFloor, pairCrit, roomCleared, roomOver, secondShot, seesThrough, sentenced, shareHurt, shareWithWolf, stored, struckBy, sureCard, threeDice, trapBonus, turnEnd, undying, vaultDoor, wounded } from './weapons.js';
import { covers, man, mid, now, rnd, sizeOf, sleep, toward } from './util.js';

export const foesAdj=()=>G.es.filter(e=>man(G.h,e)==1);
function rangedTargets(range,thru){const h=G.h,found=[];for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]])for(let n=1;n<=range;n++){const x=h.x+dx*n,y=h.y+dy*n,k=x+','+y;if(x<0||y<0||x>=W||y>=H||!thru&&G.obs.has(k))break;const e=foeAt(x,y);if(e&&!hidden(e)){found.push({e,d:n,dx,dy});break}}return found}
// `thru`: a mira passa por cima de obstáculos (cartas com o Orbe do Olho que Tudo Vê).
export function rangedTarget(range,thru=false){if(G.echo&&G.echo.target)return G.echo.target; // o eco de uma carta vai no alvo dela, onde ele estiver
const list=rangedTargets(range,thru),aimed=list.find(t=>t.dx==G.face[0]&&t.dy==G.face[1]);if(aimed)return aimed.e;list.sort((a,b)=>a.d-b.d||a.e.hp-b.e.hp);return list.length?list[0].e:null}
export function lineCells(range,thru=false){const h=G.h,cells=new Set();for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]])for(let n=1;n<=range;n++){const x=h.x+dx*n,y=h.y+dy*n,k=x+','+y;if(x<0||y<0||x>=W||y>=H||!thru&&G.obs.has(k))break;cells.add(k);if(foeAt(x,y))break}return cells}
export function attackCells(){const cells=lineCells(heroRange());for(const k of shapeCells())cells.add(k);return cells}
// Quem o ataque básico acertaria agora, com o alvo principal primeiro.
export function basicTargets(){const t=tgt(),a=t&&aim(t);return a?a.list:t?[t]:[]}
export function skillCells(){const id=G.h.classId||'warrior',c=CLASSES[id],cells=new Set();
 if(c.skillKind=='global'){cells.add(G.h.x+','+G.h.y);for(const e of G.es)cells.add(e.x+','+e.y);return cells}
 return lineCells(cardRange('skill_'+id)||1,seesThrough())}
export function skillTarget(){const c=CLASSES[G.h.classId||'warrior'];if(c.skillKind=='global')return null;return c.skillRange?rangedTarget(cardRange('skill_'+G.h.classId),seesThrough()):tgt()}
export function tgt(){const a=aim();if(a)return a.list[0];const range=heroRange();if(range>1)return rangedTarget(range);const l=foesAdj();if(!l.length)return null;return l.find(e=>covers(e,G.h.x+G.face[0],G.h.y+G.face[1]))||l.sort((a,b)=>a.hp-b.hp)[0]}
// Minibosses (e o Vesbend, no História) não viram névoa: um portal se abre no chão e os puxa. A sala só é dada como limpa quando ele fecha.
const PORTAL_MS=1100;
export function die(e){G.es=G.es.filter(x=>x!==e);G.k++;if(G.tb&&G.tb.frenzy&&G.turn!='e'){G.attacksLeft++;fl(G.h,'+1 ATQ','#ffe45a')} // Frenesi do Bárbaro: cada abate devolve um ataque básico
G.roomGold=(G.roomGold||0)+Math.max(0,(e.bounty||0)-(e.stolen||0)); // ouro roubado já foi pago: só o bounty restante vai para a sala
if(e.xp!==0)allHeroes(()=>awardXP(Math.round(CONFIG_LEVEL.xpPerKill*(e.xp||1)),e.n));const hk=cmv('healKill')+(G.h.healKill||0)+furyHeal();if(hk){const hl=healHero(hk);if(hl>0)fl(G.h,'+'+hl,'#5aff7a')}
crewDied(e);killed(e,{byWolf:!!G.byPet,burning:!!e.burn||e.lastHurt=='burn'});
const portal=e.mini||(e.boss&&G.mode=='historia'),at={s:e.s,z:sizeOf(e),x:e.vx==null?e.x:e.vx,y:e.vy==null?e.y:e.vy};
if(portal){fx({k:'portal',...at,d:PORTAL_MS});G.portalEnd=now()+PORTAL_MS;L(`Um portal se abre e arrasta ${e.n}!`)}else fx({k:'ghost',...at,d:450});foeSnd(e,'morte',{delay:.12})}
const lunge=(a,b)=>{const[dx,dy]=toward(a,b);fx({k:'lunge',u:a,dx,dy,d:220})};
const cry=e=>{if(e.hp>0)foeSnd(e,'ferido',{delay:.2})}; // quem continua de pé reclama do golpe
// Dano num inimigo. No História a Fênix não cai: fica com 1 de vida e o final da história assume (ver fenix.js).
// Só o desenho: para onde o herói `a` olha ao mirar ou atacar `b`. Na diagonal vale o eixo de maior distância; no empate, de lado. Não mexe em G.face, que é regra.
export function lookAt(a,b){const[dx,dy]=toward(a,b),far=Math.abs(mid(b,'y')-mid(a,'y'))>Math.abs(mid(b,'x')-mid(a,'x'));if(dx||dy)a.look=dy&&(far||!dx)?[0,dy]:[dx,0]}
function hurtFoe(e,v){if(e.vuln>0&&v>0)v=Math.ceil(v*(1+CONFIG_STATES.vulnPct/100));if(undying())v*=2;if(G.party){const p=G.party[G.who];e.by=G.who;p.dmg=(p.dmg||0)+Math.min(v,Math.max(0,e.hp))}e.hp-=v;if(e.kind=='fenix'&&G.mode=='historia')e.hp=Math.max(1,e.hp);shareHurt(e,v);return v} // vulnerável (Cristalizar) leva mais dano de tudo
// ---- Dados (Fase 3C). As contas são funções puras, em dice.js; aqui elas encontram o estado e a tela. ----
const COUNTER_MS=380,RESOLVE_MS=160;
const dieOf=u=>u===G.h?(G.h.die||CONFIG_COMBAT.heroDie):(u.die||4);
const isRanged=u=>u===G.h?heroRanged():u.rng>1;
// O golpe vai pelo ar? Todo ataque de quem não está encostado, inclusive o do Guerreiro com alcance a mais.
const fromAfar=(a,b)=>(a===G.h||a.rng>1)&&man(a,b)>1;
export const heroArmor=()=>G.h.red+cmv('red')+(G.armorTmp||0)+(G.cardArmor||0);
// Dano no herói: o escudo absorve primeiro. Devolve o que passou e o que o escudo segurou.
// `hit` = é um golpe (não a queimadura): soma o "sofre +N de dano por golpe" das cartas e desconta a Pele Grossa do Bárbaro.
function hurtHero(v,hit=true){const h=G.h;if(undying()){fl(h,'NADA','#ffe45a');return{v:0,absorbed:0}}if(hit){v+=pb('takeMore')+cmv('takeMore');if(pb('thick'))v=Math.max(0,v-missingSteps())}
 const warded=Math.min(G.ward||0,v);G.ward=(G.ward||0)-warded;v-=warded;const held=Math.min(G.shield||0,v);G.shield=(G.shield||0)-held;v-=held;const absorbed=warded+held;stored(absorbed); // o escudo do turno é gasto antes do da sala
 if(G.def&&v>0)v=Math.max(1,Math.ceil(v/2));v=shareWithWolf(v);if(v>=h.hp&&lastStand())v=h.hp-1;
 h.hp-=v;G.roomDmg=(G.roomDmg||0)+v;fl(h,absorbed?(v?'-'+v:'ESCUDO -'+absorbed):(v?'-'+v:'0'),absorbed?'#5ad2ea':v?'#ff6a5a':'#c8d0d8');
 if(v>0&&hit)wounded();
 if(v>0){fx({k:'flash',u:h,c:'r',d:240});fx({k:'shake',u:h,d:280});fx({k:'screen',d:260});snd(hit?'heroi-ferido':'queima-heroi',{delay:.09});if(h.hp>0&&h.hp/h.max<.35&&(h.hp+v)/h.max>=.35)snd('vida-baixa',{delay:.45})}else if(absorbed)snd('escudo-segura',{delay:.09});return{v,absorbed}}
// Um ataque básico: o duelo. O atacante rola com vantagem (dois dados, vale o maior; 1 no dado principal é erro) e o defensor rola a defesa.
// Variações: provocado pelo Guerreiro, o inimigo rola com desvantagem; contra-ataque usa um dado só e causa metade do dano;
// quem luta à distância e ataca um alvo encostado rola um dado só, com −1. `o.bonus` soma ao ATQ.
// Não decide contra-ataque nem derrota: quem chama cuida disso, e também do voo do projétil, com strikeFrom. Devolve o dano causado.
// Espera o projétil de quem ataca de longe chegar ao alvo. Devolve false se a viagem mudou no caminho. Encostado, é na hora.
async function strikeFrom(a,d){if(!fromAfar(a,d))return true;R();return fly(a,d)}
let swing=null; // a rolagem do último ataque básico do herói: quem acerta vários rola uma vez só, e cada inimigo rola a sua defesa
// `o.extra` = outro alvo do mesmo ataque básico; `o.roll` = a rolagem que ele divide com o primeiro; `o.mult` = parte do dano; `o.near` = golpe sem projétil, mesmo na diagonal.
function duel(a,d,o={}){const h=G.h,hero=a===h,C=CONFIG_COMBAT;if(a.classId)lookAt(a,d);const close=!o.sky&&isRanged(a)&&man(a,d)==1;
 const mode=!hero&&(G.prov||a.blind>0||a.cow>0)?'dis':o.counter||close||(hero&&cmv('oneDie'))?'one':hero&&threeDice()?'three':'adv',mod=(close?C.rangedMeleeMod:0)+(hero?cmv('heroDie'):cmv('enemyDie'));
 const first=hero&&!o.counter&&!o.extra,pierce=first&&(!!G.tb.pierce||ignoresDefense(d)); // Rompante: o próximo ataque básico ignora o dado de defesa
 const base=(hero?atkNow()+bonusVs(d,false)+basicBonus(d,!!o.counter):a.atk-(a.slow&&a.frost?1:0)-chilledHit(a))+(o.bonus||0),armor=hero?d.red||0:heroArmor(),atk=o.roll?{...o.roll,used:Math.max(0,o.roll.raw+mod)}:rollAttack(dieOf(a),mode,rnd,mod);if(first&&pairCrit(atk))atk.crit=true;if(first&&sentenced(d)){atk.miss=false;atk.crit=true;atk.pick=atk.rolls.indexOf(atk.raw)}if(first)swing=atk;const def=pierce?{die:dieOf(d),v:0,none:false}:rollDefense(dieOf(d),rnd);
 let v=basicDamage(base,atk,def,armor,C,d);const full=hero&&o.counter&&fullCounter();if(o.counter&&!full)v=counterDamage(v,C);if(o.mult)v=Math.ceil(v*o.mult);if(!hero&&armor&&!atk.miss){const raw=basicDamage(base,atk,def,0,C,d);stored((o.counter?counterDamage(raw,C):raw)-v)} // Guerreiro cercado ou Represália: contra-ataque com dano inteiro
 const more=hero&&o.counter?counterBonus():0;if(!atk.miss){v+=more;if(hero)v=finish(d,v)} // o que a arma soma ao contra-ataque entra depois da divisão
 const seen=showRoll({a,atk,b:d,def});
 const far=o.sky||!o.near&&fromAfar(a,d);if(!hero&&!far)foeSnd(a,'ataque');if(!far)lunge(a,d);else if(!atk.miss)hitAt(shotOf(a),d); // de longe, o projétil já voou (fly): aqui é a chegada
 const who=`${a.n} → ${d.n}${o.counter?' (contra-ataque)':''}`,dice=`dado${atk.rolls.length>1?'s':''} ${atk.rolls.join(' e ')}${mode=='dis'?' (desvantagem)':''}${atk.mod?` (${atk.mod>0?'+':''}${atk.mod})`:''}`;
 if(atk.miss){snd('golpe-erra',{delay:.03});resultMiss(seen);L(`${who}: ${dice} · defesa ${def.v} · ERROU.`);if(first)basicDone(true);return 0}
 if(!hero&&v>0&&(vaultDoor(a)||rnd(100)<parryChance())){stored(v);snd('aparou',{delay:.09});result(seen,'APAROU','held');fx({k:'guard',d:400});L(`${who}: ${dice} · APAROU: o golpe não causa dano.`);blocked(a);return 0} // passiva do Templário, ou a Porta do Cofre Real
 const sum=`${base}+${atk.used}${def.none?`+${C.noDefBonus}`:`−${def.v}`}${armor?`−${armor}`:''}`,extra=`${atk.crit?' · CRÍTICO, dano em dobro':''}${o.counter?full?' · dano inteiro no contra-ataque':' · metade no contra-ataque':''}${more?` · +${more} da arma`:''}${o.mult==.5?' · metade do dano':o.mult==1.5?' · emboscada, metade a mais':o.mult>1?' · dano em dobro':''}`;
 let absorbed=0;
 if(hero){v=hurtFoe(d,v);isleHurt(d,v);fl(d,v?'-'+v:'0',v?'#ffe45a':'#c8d0d8');if(v>0){if(!far)fx({k:'slash',x:mid(d,'x'),y:mid(d,'y'),d:260,crit:!!atk.crit});if(atk.crit)snd('golpe-critico',{delay:.06});cry(d);fx({k:'flash',u:d,c:'w',d:240});fx({k:'shake',u:d,d:280})}else snd('golpe-zero',{delay:.09})}
 else{const r=hurtHero(v);if(!r.v&&!r.absorbed)snd('golpe-zero',{delay:.09});v=r.v;absorbed=r.absorbed;if(!v)blocked(a)}
 resultHit(seen,v,{crit:atk.crit,none:def.none,absorbed});if(def.none)snd('sem-defesa',{delay:.28,vol:.8});
 L(`${who}: ${dice} · defesa ${def.v}${def.none?' (sem defesa)':''} · ${sum}${extra} = ${v} de dano${absorbed?` (${absorbed} absorvido pelo escudo)`:''}.`);
 if(first){const t=G.tb; // efeitos do "próximo ataque básico": Sede de Sangue, Toque Gélido e Rompante valem para um golpe só
  if(t.leech&&v>0&&h.hp<h.max){const heal=healHero(Math.ceil(v*t.leech));fl(h,'+'+heal,'#5aff7a');snd('cura',{delay:.2});L(`Sede de Sangue: +${heal} de vida.`)}
  if(t.chillHit&&d.hp>0)inflict(d,'slow',{turns:t.chillHit});
  delete t.leech;delete t.chillHit;delete t.pierce}
 if(hero){if(first&&atk.crit)critHit();basicHit(d,!!o.counter,v,!!o.extra);if(first)basicDone(false);if(d.hp<=0&&G.es.includes(d))die(d)}else stealthCheck();
 return v}
// Quem pode contra-atacar: o inimigo, se o herói estiver no alcance dele e ele não estiver dançando; o herói, se o inimigo estiver na linha de ataque.
const FUSE_MS=150; // o pavio do Canhão de Abordagem: o estrondo de `abordagem-solta` começa aos 0,15 s
// Flecha no Ar: cai do céu com o dobro do dano, sem contra-ataque.
export function dropArrow(e){launch('flecha',G.h,[{to:e,fall:true}]);duel(G.h,e,{extra:true,sky:true,mult:2})}
const foeCanCounter=e=>G.es.includes(e)&&!(e.stun>0)&&!e.frog&&!cantCounter(e)&&!(G.stealth>0)&&man(e,G.h)<=foeReach(e);
const heroCanCounter=e=>G.h.hp>0&&G.es.includes(e)&&rangedTargets(heroRange()).some(t=>t.e===e);
// O movimento de ataque do herói `a` contra `b` (docs/bonecos-16x24.md): toca e espera o quadro em que o golpe sai. Sem movimento para a arma,
// com menos movimento ligado ou fora do navegador, não espera nada. Devolve false se a viagem mudou no meio.
export async function windUp(a,b,kind=heroAttackKind(a)){lookAt(a,b);if(!kind||animOff())return true;const g=G,m=attackTiming(kind);fx({k:'golpe',u:a,tipo:kind,d:m.total});R();await sleep(m.impacto);return G===g&&!G.over}
// Ataque básico do herói e o contra-ataque do alvo. Gasta um ataque do turno; não gasta movimento nem a carta de ação.
async function heroBasic(e){const g=G,h=G.h;G.turn='r';G.skillPreview=false;breakStealth();G.hit=1;G.attacksLeft--;const plan=aim(e),list=plan?plan.list:[e],near=armed('ancoranavio');G.face=plan?plan.dir:toward(h,e); // as épicas que mudam a forma do ataque acertam `list`; as outras, só o alvo
 if(hangArrow(e)){R();await sleep(RESOLVE_MS);if(G===g&&!G.over&&G.turn=='r'){G.turn='p';R()}return}
 const quiet=!!G.tb.pierce,last=list.reduce((a,b)=>man(h,b)>man(h,a)?b:a),alive=()=>G===g&&!G.over;
 if(cannonReady()){snd('abordagem-solta');R();await sleep(FUSE_MS);if(!alive())return} // o pavio queima antes do tiro
 if(!await windUp(h,last)||(!near&&!await strikeFrom(h,last)))return;
 if(plan&&!near&&armed('dragaomarinho'))fx({k:'gust',cells:plan.cells.map(c=>c.join()),d:500});
 if(cannonReady())fireCannon(list);else for(const o of list){if(G.es.includes(o))duel(h,o,{extra:o!==e,roll:o!==e&&swing,mult:basicMult(o),near});if(swing.miss)break}
 if(armed('volta')&&!swing.miss){R();if(!await throwBack(last))return;for(const o of [...list].reverse())if(G.es.includes(o))duel(h,o,{extra:true,roll:swing,mult:.5})} // o machado volta para a mão
 const more=secondShot(e);if(more){R();await sleep(120);if(!alive()||!await strikeFrom(h,more.e))return;if(G.es.includes(more.e))duel(h,more.e,{extra:true,mult:more.mult})}
 basicOver();
 if(cmv('selfDmg')&&h.hp>1){const d=Math.min(h.hp-1,cmv('selfDmg'));h.hp-=d;fl(h,'-'+d,'#ff9a4a');snd('polvora-coice');L(`O coice da pólvora custa ${d} de vida.`)}
 if(!quiet&&foeCanCounter(e)){R();snd('contra-ataque',{delay:.2});await sleep(COUNTER_MS);if(G!==g||G.over||!await strikeFrom(e,h))return;duel(e,h,{counter:true});
  if(h.hp<=0){R();await sleep(300);if(G===g&&!G.over)lose();return}}
 if(!G.es.length)return win();
 R();await sleep(RESOLVE_MS);if(G!==g||G.over||G.turn!='r')return;if(fenixGate())return;settleCrew();G.turn='p';R()}
// Ataque básico de um inimigo e o contra-ataque do herói (usado pela fase inimiga, em ai.js). `o.bonus` soma ao ATQ.
export async function enemyBasic(e,o={}){const g=G;e.dealt=duel(e,G.h,o);
 if(G.es.includes(e)&&man(e,G.h)==1){if(pb('thorn')){foeLoses(e,2,'Manto de Chamas');inflict(e,'burn',{turns:2})}if(pb('chill'))inflict(e,'slow',{turns:2});struckBy(e)}
 R();if(G.h.hp<=0||!G.es.includes(e))return;
 if(heroCanCounter(e)){snd('contra-ataque',{delay:.2});await sleep(COUNTER_MS);if(G!==g||G.over||!G.es.includes(e)||!await strikeFrom(G.h,e))return;duel(G.h,e,{counter:true});R()}}
// Skill de inimigo com dano (o jato da Midna e os ataques em área): acerta sempre; o herói rola o dado para reduzir. Não provoca contra-ataque.
export function foeSkillHit(e,base,label){const def=rollDefense(dieOf(G.h),rnd),armor=heroArmor(),v0=skillDamage(base-chilledHit(e),def,armor,CONFIG_COMBAT);
 const seen=showRoll({a:e,b:G.h,def});stored(skillDamage(base-chilledHit(e),def,0,CONFIG_COMBAT)-v0);const r=hurtHero(v0);resultHit(seen,r.v,{none:def.none,absorbed:r.absorbed});
 L(`${label} → ${G.h.n}: ${base} − metade da defesa ${def.v}${armor?` − ${armor} de armadura`:''} = ${r.v} de dano${r.absorbed?` (${r.absorbed} absorvido pelo escudo)`:''}.`);stealthCheck();return r.v}
// Queimadura (a Labareda da Fênix): tira vida no fim de cada fase inimiga. A armadura não reduz; o escudo absorve.
export function burnTick(){const r=hurtHero(CONFIG_FENIX.burn,false);G.burn--;
 L(`Queimadura: −${r.v} de vida${r.absorbed?` (${r.absorbed} absorvido pelo escudo)`:''}${G.burn>0?` · ainda ${G.burn} rodada${G.burn>1?'s':''}`:' · o fogo apagou'}.`);stealthCheck()}
// Maldição da Praga (crew.js): tira vida no fim de cada fase inimiga enquanto ela viver. A armadura não reduz; o escudo absorve.
export function curseTick(){const r=hurtHero(CONFIG_CREW.curse,false);L(`Maldição: −${r.v} de vida${r.absorbed?` (${r.absorbed} absorvido pelo escudo)`:''}.`);stealthCheck()}
// Pena da Fênix: equipada e carregada, faz o herói renascer uma vez em vez de cair. O turno volta para ele na hora.
function revive(){const h=G.h;if(G.over)return false;const pena=h.revive>0&&!G.penaSpent;if(!pena&&!(G.breath>0))return false;
 h.hp=Math.max(1,Math.ceil(h.max*(pena?h.revive:G.breath)/100));G.burn=0;fx({k:'cardpop',x:h.x,y:h.y,d:700});fl(h,'RENASCEU','#ffd27a');snd('renasceu',{delay:.2});
 if(pena){G.penaSpent=true;toast('🪶 Pena da Fênix',`Você renasce com ${h.hp} de vida. A pena só volta a arder depois de um descanso ou de um andar novo.`);L(`A Pena da Fênix arde: você renasce com ${h.hp} de vida.`)}
 else{G.breath=0;toast('☠ Último Fôlego',`Você se levanta com ${h.hp} de vida. Não haverá outra vez neste pesadelo.`);L(`Último Fôlego: você se levanta com ${h.hp} de vida.`)} // melhoria da vila

 if(G.party&&G.turn=='e')return true; // em dupla, a fase inimiga continua
 G.turn='p';G.attacksLeft=attacksPerTurn();turnMana();G.dodged=false;G.blocked=false;G.mvLeft=heroMov();R();return true}
// Trava curta de comandos enquanto uma skill se resolve na tela.
function settle(ms){const g=G;G.turn='r';R();setTimeout(()=>{if(G===g&&!G.over&&G.turn=='r'){G.turn='p';R()}},ms)}
async function endP(){G.skillPreview=false;if(G.h.hp<=0)return;if(!G.es.length)return win();turnEnd();if(!G.es.length)return win();if(fenixFinale())return;if(extraTurn()){G.tb={};G.attacksLeft=attacksPerTurn();turnMana();G.mvLeft=heroMov();G.dodged=false;G.blocked=false;snd('turno-heroi',{delay:.1});return R()}
 snd('turno-inimigo');const g=G;G.tb={};
 if(petUp()||G.allies.length){G.turn='r';await petTurn();if(G===g&&!G.over)await alliesTurn();if(G!==g||G.over)return;if(!G.es.length)return win();if(fenixFinale())return}
 if(!passTurn())enemyTurn()}
export function afterAction(){settleCrew();if(G.h.hp<=0)return;if(!G.es.length)return win();if(fenixGate())return;settle(220)} // carta de ação usada: o turno continua
const note=m=>{if(G.log[G.log.length-1]!==m)L(m)};
const NO_ATTACK='Sem ataque neste turno: mova-se, use uma carta de ação ou PULAR TURNO.';
export function atkA(){if(routed('atk')||!G||G.turn!='p'||G.modal)return;G.skillPreview=false;
 {const o=objAt(G.h.x+G.face[0],G.h.y+G.face[1]);if(o&&o.k=='retrato'&&!tgt())return interact(o)} // atacar o retrato do Capitão
 if(!G.es.length)return;
 if(G.attacksLeft<=0){snd('ui-negado');note(NO_ATTACK);return R()}
 const t=tgt();if(!t){snd('ui-negado');L('Nada ao alcance.');return R()}heroBasic(t)}
// Skill do herói com dano: acerta sempre; o alvo rola o dado e reduz metade do que tirar. Não provoca contra-ataque.
function skillDmg(e,v,label,color,card=G.byCard){lookAt(G.h,e);const def=sureCard(card)?{die:dieOf(e),v:0,none:false}:rollDefense(dieOf(e),rnd),armor=e.red||0;let dmg=finish(e,skillDamage(v,def,armor,CONFIG_COMBAT));if(G.echo)dmg=Math.ceil(dmg/2);
 const seen=showRoll({a:G.h,ic:CARDS[card]?.ic,b:e,def});
 dmg=hurtFoe(e,dmg);resultHit(seen,dmg,{none:def.none});isleHurt(e,dmg);fl(e,dmg?'-'+dmg:'0',color);if(!dmg)snd('golpe-zero',{delay:.09});if(dmg>0){cry(e);if(!G.byShot)fx({k:'slash',x:mid(e,'x'),y:mid(e,'y'),d:260,card});fx({k:'flash',u:e,c:'w',d:240});fx({k:'shake',u:e,d:280})}
 L(`${label} → ${e.n}: ${v} − metade da defesa ${def.v}${armor?` − ${armor}`:''} = ${dmg} de dano.`);cardHit(e,card,dmg);if(e.hp<=0&&G.es.includes(e))die(e);return dmg}
export function skillHit(e,v,label,ranged=false){breakStealth();G.hit=1;
 if(!ranged)lunge(G.h,e); // de longe, o projétil da carta já chegou (useCard, em skills.js)
 return skillDmg(e,v+bonusVs(e,true)+cardBonus(e,G.byCard),label,ranged?'#5ad2ea':'#d897ff')}
// Carta que acerta vários de uma vez: o mesmo dano de skill, sem o herói investir em cada alvo.
export function areaHit(e,v,label){breakStealth();G.hit=1;return skillDmg(e,v+bonusVs(e,true)+cardBonus(e,G.byCard),label,'#d897ff')}
// Armadilha que dispara: dano com a regra das skills (o alvo reduz metade do dado), sem o herói se mexer nem se revelar.
export function trapHit(e,v,label){return skillDmg(e,v+trapBonus(),label,'#ffd36b','armadilha')}
// Dano já calculado num inimigo, com o número na tela e o abate, sem registro: quem chama escreve a conta (a mordida do lobo).
export function dealFoe(e,v,color='#ffe45a'){v=hurtFoe(e,v);isleHurt(e,v);if(v>0)cry(e);else snd('golpe-zero',{delay:.09});fl(e,v?'-'+v:'0',v?color:'#c8d0d8');if(v>0){fx({k:'slash',x:mid(e,'x'),y:mid(e,'y'),d:260});fx({k:'flash',u:e,c:'w',d:240});fx({k:'shake',u:e,d:280})}if(e.hp<=0)die(e);return v}
// Dano direto num inimigo, sem dado nem armadura: queimadura, sangramento e chão consagrado.
// `heard`: quem chama já tocou o som dele (o raio das armas).
export function foeLoses(e,v,label,color='#ff9a4a',heard=false){v=hurtFoe(e,echoed(v));fl(e,'-'+v,color);fx({k:'flash',u:e,c:'r',d:200});if(!G.byCard&&!heard)snd('est-dano');L(`${label}: ${e.n} perde ${v} de vida.`);if(e.hp<=0)die(e)}
// Passiva do Assassino: invisível ao cruzar o limiar de vida (re-arma ao voltar acima dele). Atacar revela.
function breakStealth(){if(G.stealth>0){G.stealth=0;L('Você reaparece ao atacar.');fl(G.h,'REVELADO','#d8b4ff')}}
export function stealthCheck(){const h=G.h;if(h.classId!='assassin'||h.hp<=0)return;const cf=CONFIG_CLASSES.assassin,thr=h.max*cf.stealthHpPct/100;
 if(h.hp>thr){G.stealthArmed=true;return}
 if(G.stealthArmed&&!(G.stealth>0)){G.stealthArmed=false;G.stealth=cf.stealthTurns+1; // +1: o restante da fase inimiga atual não conta
  L('As sombras te envolvem: invisível!');fl(h,'INVISÍVEL','#d8b4ff')}}
export function slideUnit(u,dx,dy,n){if(u===G.h&&G.wt.planted){fl(u,'FIRME','#5ad2ea');return 0}let m=0;for(let i=0;i<n;i++){const x=u.x+dx,y=u.y+dy;if(!free(x,y))break;u.x=x;u.y=y;m++;if(u!==G.h&&G.traps.some(t=>t.x==x&&t.y==y))break}if(m)snd('empurrao',{delay:.12});return m} // o inimigo empurrado para em cima da primeira armadilha, que dispara no hazardHit de quem chamou; // portas sempre bloqueiam empurrão/recuo, mesmo com a sala já limpa // anda até onde for legal (parede/obstáculo/unidade/porta/limite)
export function wait(){if(routed('fim')||!G||G.turn!='p'||G.modal||!G.es.length)return;G.skillPreview=false;L('Você encerra o turno.');endP()}
// Bloqueio/Esquiva do herói: encostado num inimigo e indo para uma casa sem nenhum inimigo ao lado, ele testa a Esquiva
// (uma vez por turno). Passou: segue livre até o fim do turno. Falhou: fica Bloqueado e perde o movimento que restava.
// Inimigo dançando não bloqueia, e ninguém bloqueia o herói invisível. Devolve true se o passo pode acontecer.
function dodgeOut(x,y){const h=G.h;if(G.dodged||G.stealth>0)return true;
 const near=e=>!(e.stun>0)&&!e.frog,bl=G.es.filter(e=>near(e)&&man(e,h)==1);if(!bl.length||G.es.some(e=>near(e)&&man(e,{x,y})==1))return true;
 const mode=dodgeMode(isRanged(h),bl.map(isRanged)),r=rollDodge(dieOf(h),mode,rnd,CONFIG_COMBAT);G.dodged=true;resultDodge(showRoll({a:h,atk:r}),r.ok);
 const dice=`dado${r.rolls.length>1?'s':''} ${r.rolls.join(' e ')}${mode=='adv'?' (vantagem)':mode=='dis'?' (desvantagem)':''}`;
 if(r.ok){snd('esquivou');L(`Esquiva: ${dice}, precisava de ${CONFIG_COMBAT.dodgeNeed} ou mais. Você se solta.`);return true}
 G.blocked=true;G.mvLeft=0;snd('bloqueado');fx({k:'shake',u:h,d:280});L(`Esquiva: ${dice}, precisava de ${CONFIG_COMBAT.dodgeNeed} ou mais. BLOQUEADO: sem movimento até o fim do turno.`);return false}
export function step(dx,dy){if(routed('anda',dx,dy)||!G||G.turn!='p'||G.modal)return;if(moveAim(dx,dy))return;G.skillPreview=false;const h=G.h;G.face=[dx,dy];h.look=[dx,dy];let x=h.x+dx,y=h.y+dy,cost=1;const o=objAt(x,y);if(o)return interact(o);
const en=foeAt(x,y);if(en){if(G.attacksLeft<=0){note(NO_ATTACK);return R()}return heroBasic(en)}
const door=!G.es.length&&G.doors.find(d=>d.x==x&&d.y==y); // as portas ficam na moldura, fora do tabuleiro: só abrem sem inimigos
if(door){if(useDoor(door)=='locked'){fx({k:'lunge',u:h,dx,dy,d:220});R()}return}
if(mateAt(x,y)){const c=leap(x,y,dx,dy);if(!c||G.es.length&&!G.blocked&&G.mvLeft==1){note(c?'Passar pelo parceiro gasta 2 de movimento.':'Seu parceiro está no caminho.');return R()}[x,y]=c;cost=2} // passa por cima dele
const ally=allyAt(x,y)||mateUnitAt(x,y),wolf=petUp()&&G.pet.x==x&&G.pet.y==y; // andar para a casa do lobo troca os dois de lugar
if(!wolf&&!ally&&!free(x,y))return R();
if(G.es.length){
 if(G.blocked){note('Bloqueado: sem movimento até o fim do turno. Ataque, use uma carta de ação ou PULAR TURNO.');return R()}
 if(G.mvLeft<=0){note('Sem movimento neste turno: ataque, use uma carta de ação ou PULAR TURNO.');return R()}
 if(!dodgeOut(x,y))return settle(260)}
const ox=h.x,oy=h.y;h.x=x;h.y=y;strolled();footstep(placeOf()==2?'mata':'madeira',G.es.length>0);if(wolf)petSwap(ox,oy);else if(ally){ally.x=ox;ally.y=oy}else petFollow(ox,oy);if(G.es.length){G.mvLeft=Math.max(0,G.mvLeft-cost);G.wt.steps=(G.wt.steps||0)+1}
if(G.es.length&&G.tb.trail)snd('carta-rastro-casa'),addZone('fire',[[ox,oy]],G.tb.trail); // Rastro de Chamas: a casa que ele deixa pega fogo
if(hazardHit(h)&&h.hp<=0)return;checkPickup();R()}
export function lose(){if(G.party){if(!revive())fall();return}if(G.test){if(!revive())testDone('caiu');return}if(G.mode=='treino'){G.h.hp=Math.ceil(G.h.max/2);return}if(revive())return;snd('derrota',{delay:.35});if(G.mode=='historia')return storyLose(); // no História a derrota não encerra a história nem vai para o ranking
G.turn='e';G.over=1;clearRun(G.mode);M.best=Math.max(M.best,G.cy+1);save();const pearls=payDream(G),lost=[...Object.values(G.h.eq),...G.inv].filter(it=>it&&it.b);
G.modal=`<h2>Fim do pesadelo</h2><p>${G.h.n} ${placeText().fall} no andar ${G.cy+1}.</p><p><small>Salas limpas: ${G.cleared}</small></p><p><i class="pearl"></i> ${pearlText(pearls)}</p>${lost.length?`<p><small>Ficou no pesadelo: ${lost.map(it=>it.n).join(', ')}.</small></p>`:''}<p><small id="scoreStatus">Enviando resultado ao ranking…</small></p><button onclick="wakeUp(${pearls})">Acordar</button>`;R();submitRunScore()}
// O prêmio do chefe, para o herói da vez: o degrau do dado (só contra o Vesbend) e o item ou os dobrões.
export function bossPrize(r){G.dieUp=0;if(hasVesbend(r)){const up=nextDie(dieOf(G.h));G.dieUp=up!=dieOf(G.h)?up:0;G.h.die=up;if(G.dieUp)snd('dado-sobe',{delay:G.pendingUps>0?3.2:2.2})} // cada vitória sobre o Vesbend sobe um degrau no dado do herói
 G.bossLoot=grantBossReward(r.plan);G.bossDone=1}
export function win(){const wait=(G.portalEnd||0)-now();
 if(wait>0){const g=G;G.turn='e';setTimeout(()=>{if(G===g&&!G.over&&!G.es.length){G.portalEnd=0;win()}},wait);return R()} // espera o portal fechar
 const r=G.rooms[G.cur],big=r.t=='boss';snd(big?G.mode=='historia'?'arco-concluido':'andar-concluido':'sala-limpa',{delay:.45}); // depois do último inimigo cair
 allHeroes(roomOver);crewReset();r.cleared=true;G.cleared++;G.turn='p';G.traps=[];G.zones=[];if(G.party)G.done=[];
 allHeroes(()=>{G.def=0;G.armorTmp=0;G.cardArmor=0;G.prov=null;G.stealth=0;G.tb={};G.pb={};G.shield=0;G.ward=0;G.parryUp=0;G.eagle=0;G.skillPreview=false;G.attacksLeft=attacksPerTurn();turnMana();G.dodged=false;G.blocked=false;G.mvLeft=heroMov()});
 if(G.test)return testDone('venceu');
 if(G.mode=='treino')return endTraining(true);
 if(G.party){updateHeat();if(anyHero(()=>G.pendingUps>0))snd('nivel',{delay:big?2.2:1.5});return partyWin(CONFIG_LOOT.roomGold+CONFIG_LOOT.roomGoldPerBlock*(blockOf(G.cy+1,CONFIG_ARCADE)-1)+(G.roomGold||0))}
 if(G.pendingUps>0)snd('nivel',{delay:big?2.2:1.5}); // com a janela de nível, depois da frase de vitória
 const story=G.mode=='historia';
 if(!story)updateHeat();
 if(r.t=='boss'){if(!story){M.best=Math.max(M.best,G.cy+1);save()}
  bossPrize(r);saveRun();levelThen(story?storyArcDone:cycleDone);return R()}
 const g=Math.round((CONFIG_LOOT.roomGold+(story?0:CONFIG_LOOT.roomGoldPerBlock*(blockOf(G.cy+1,CONFIG_ARCADE)-1))+(G.roomGold||0)+(G.h.ouro||0))*(1+cmv('goldPct')/100));G.gold+=g;G.h.hp=Math.min(G.h.max,G.h.hp+8);roomCleared();const wolf=petRoomHeal();L(`Sala livre! +${g} dobrões, +8 vida.${wolf?` O lobo recupera ${wolf} de vida.`:''}`);
 if(r.t=='mini'){const all=minisDown()>=minisTotal();
  if(story){if(all)snd('porta-destranca',{delay:1.7});L(`Guardiões derrotados: ${minisDown()}/${minisTotal()}.${all?' '+placeText().gate:''}`);if(all)toast('🔓 Porta destrancada',`Os três guardiões caíram: ${placeText().goal}.`)}}
 spawnDrops(r);saveRun();R();levelThen(null)}
// Fim de um andar do Arcade: o chefe do andar caiu (um miniboss, um grupo deles ou o Vesbend com ou sem guardiões).
export function floorText(){const r=G.rooms[G.cur],plan=r.plan||['capitao'],group=plan.length>1;
 return plan.includes('fenix')?(group?'Minsay, a Fênix se desfaz em chamas e as guardiãs somem com ela.':'Minsay, a Fênix se desfaz em chamas.'):hasVesbend(r)?(group?'O CAPITÃO!! Vesbend se desfaz em névoa e os guardiões somem com ele.':'O CAPITÃO!! Vesbend se desfaz em névoa.'):group?'Os três guardiões são arrastados pelos portais.':`${FOES[plan[0]].n} é arrastada pelo portal.`}
export function cycleDone(){
 G.modal=`<h2>Andar ${G.cy+1} concluído!</h2><p>${floorText()} As cartas de equipamento do andar se desfazem; o próximo andar é mais perigoso.</p>${bossLootHTML()}${isSafeFloor(G.cy+1,CONFIG_ARCADE)?'<button onclick="safeFloor()">Subir para o andar seguro</button>':`<button onclick="loop()">Subir para o andar ${G.cy+2}</button>`}`;R()}
// Andar seguro, depois do chefe grande: uma sala sem inimigos com uma cama (acordar) e uma escada (o próximo andar). Não cura: quem sobe a escada recebe a metade da vida de sempre.
export function safeFloor(){snd('andar-sobe');allHeroes(()=>{G.penaSpent=false;G.bossDone=0;G.bossLoot=null;G.dieUp=0;expireEquips()});
 G.rooms={'0,0':{t:'safe',cleared:true,plan:[],obs:[],spikes:[],dim:[7,5],look:0,o:{k:'cama',x:1,y:1},o2:{k:'escada',x:5,y:1}}};enter('0,0','s')}
// Acordar por escolha: o pesadelo acaba bem. O que está vestido vai para o baú, os dobrões negros são os que ele juntou e o resultado vai para o ranking.
export function wake(){if(trip()){G.modal=null;return want('cama')}const room=G.rooms[G.cur];if(room.t!='safe'||G.over)return;G.turn='e';G.over=1;clearRun(G.mode);M.best=Math.max(M.best,G.cy+1);save();const pearls=payDream(G);let kept=[];change(s=>{kept=bringHome(s.me,G.h.eq)});snd('vila-acorda');
 G.modal=`<h2>Você acordou</h2><p>${G.h.n} saiu do pesadelo com ${G.cy+1} andares vencidos.</p><p><small>Salas limpas: ${G.cleared}</small></p><p><i class="pearl"></i> ${pearlText(pearls)}</p>${kept.length?`<p>${kept.map(it=>itemIconHTML(it)+it.n).join('<br>')}<br><small>no seu baú</small></p>`:''}<p><small id="scoreStatus">Enviando resultado ao ranking…</small></p><button onclick="wakeUp(${pearls},true)">Abrir os olhos</button>`;R();submitRunScore()}
export function loop(){snd('andar-sobe');const was=placeOf();allHeroes(()=>{G.penaSpent=false;newFloor();G.bossDone=0;G.bossLoot=null;G.dieUp=0;expireEquips();G.h.hp=Math.min(G.h.max,G.h.hp+Math.ceil(G.h.max*.5))});G.cy++;const arrived=placeOf()!=was;L(`Andar ${G.cy+1}: ${placeText().renew}.`);genMap();enter(G.cur,'w');
 if(arrived&&placeOf()==2)bothWatch('ilha')} // chegada à ilha: a mesma cena de transição do História
// A poção de vida gasta o turno; a de mana, não: ela dá mana extra para usar já, e pode passar do máximo.
export function gainMana(n,label){G.h.mp+=n;if(G.byCard&&G.h.mp>G.h.maxMp)snd('mana-sobra',{delay:.4,vol:.8}); // a poção já tem o som dela
 fl(G.h,'+'+n+' MP','#7fd8ff');L(`${label}: +${n} MP neste turno.`)}
export function usePotion(type){if(routed('pocao',type)||!G||G.modal||G.turn!='p')return;const h=G.h,fight=G.es.length>0; // com o Último Voto, a cura pode derrubar o último inimigo
if(!G.pots[type]){snd('ui-negado');L(type=='hp'?'Sem poção de vida.':'Sem poção de mana.');return R()}if(type=='hp'){if(h.hp>=h.max&&!healsWhenFull()){snd('ui-negado');L('Vida já está cheia; poção preservada.');return R()}const heal=healHero(Math.ceil(h.max*.4*(cmv('potHalf')?.5:1)));G.pots.hp--;snd('pocao-vida');L(`Poção de Vida: +${heal} PV.`)}else{if(!G.es.length){snd('ui-negado');L('A mana volta cheia a cada turno: guarde a poção para uma luta.');toast('Poção de Mana','Só serve em combate: dá mana extra para um turno.');return R()}G.pots.mp--;snd('pocao-mana');gainMana(CONFIG_MANA.potion,'Poção de Mana');return R()}if(fight)endP();else{saveRun();R()}}
// Fim automático do turno: só quando não sobra nada utilizável. Movimento, um ataque com alvo ou uma carta de ação
// que possa ser usada agora (com mana e, se pedir alvo, com alvo) mantêm o turno aberto; aí quem encerra é o PULAR TURNO.
function canMove(){return !G.blocked&&G.mvLeft>0&&[[1,0],[-1,0],[0,1],[0,-1]].some(d=>free(G.h.x+d[0],G.h.y+d[1]))}
function canAttack(){return G.attacksLeft>0&&!!tgt()}
function canCard(){return G.hand.skills.some(id=>id&&cardUsable(id,true))} // carta que só sai paga com vida não segura o turno
const turnOpen=()=>canMove()||canAttack()||canCard();
// Com dois heróis, vale para cada um que ainda não encerrou.
const stuck=()=>waiting().find(i=>asHero(i,()=>!turnOpen()));
export function autoEnd(){if(G.turn!='p'||G.modal||!G.es.length||G.pend||(G.party?stuck()==null:turnOpen()))return;G.pend=1;if(G.party){const g=G;setTimeout(()=>{if(G!==g||G.over)return;G.pend=0;const i=G.turn=='p'&&!G.modal&&G.es.length?stuck():null;if(i==null)return;actAs(i);fl(G.h,'FIM','#c8d0d8');G.skillPreview=false;endP()},450);return}
setTimeout(()=>{if(!G)return;G.pend=0;if(G.turn=='p'&&!G.modal&&G.es.length&&!turnOpen()){L('Sem movimento nem ação disponível: fim do turno.');fl(G.h,'FIM','#c8d0d8');G.skillPreview=false;endP()}},450)}
