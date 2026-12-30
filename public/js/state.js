// Estado da viagem (G), melhor andar (M), consultas rápidas ao estado e início/continuação de uma viagem.
import { allyAt } from './allies.js';
import { placeOfFloor } from './arcade-floors.js';
import { cleanCards, recalcCm, refreshGear } from './cards.js';
import { cycleDone } from './combat.js';
import { CONFIG_ARCADE, CONFIG_COMBAT, CONFIG_LEVEL, CONFIG_STATES, CONFIG_STORY } from './config.js';
import { CARDS, skillPool } from './data/cards.js';
import { CLASSES } from './data/classes.js';
import { ANC, PLACE_TEXT } from './data/map.js';
import { levelThen } from './level.js';
import { H, W, enter, genMap } from './map.js';
import { coolDown, maxMana } from './mana.js';
import { makeRunId } from './ranking.js';
import { setFL, setFX } from './render.js';
import { SAVE_LOST, change, clearRun, readStore, savedRun, setSaveNotice, useChar } from './save.js';
import { nickConfirmed, showNickPrompt } from './screens/nick.js';
import { showTitle } from './screens/title.js';
import { snd } from './sound.js';
import { storyArcDone } from './story/run.js';
import { applyUps } from './upgrades.js';
import { packUp } from './forge.js';
import { mateAt, mateUnitAt, voice } from './party.js';
import { tapped } from './wire.js';
import { app } from './screens/shop.js';
import { covers, rnd } from './util.js';
import { moonUp, reefWith, rewrites, weaponAtk } from './weapons.js';

export let G=null;
export let M={best:0};
try{M={...M,...JSON.parse(localStorage.getItem('cp5')||'null')}}catch(e){}
export const save=()=>{try{localStorage.setItem('cp5',JSON.stringify(M))}catch(e){}};
// Colunas do mapa: 6 no Arcade, o navio comprido no História. Proa, meio e popa são os terços dessas colunas.
export const mapCols=()=>G&&G.mode=='historia'?CONFIG_STORY.COLS:6;
// Lugar em que a viagem está: 1 = o navio, 2 = a ilha. No História é o arco; no Arcade muda a cada 20 andares (ver arcade-floors.js).
export const placeOf=()=>!G?1:G.mode=='historia'?(G.arc||1):placeOfFloor(G.cy+1,CONFIG_ARCADE);
export const placeText=()=>PLACE_TEXT[placeOf()]||PLACE_TEXT[1]; // nomes e falas do lugar
export const secOf=k=>{const c=+(k||G.cur).split(',')[0],n=mapCols()/3;return c<n?0:c<2*n?1:2};
export const L=t=>{tapped('log',t,G.who);G.log.push(G.party?voice(t):t);if(G.log.length>30)G.log.shift()};
export const objAt=(x,y)=>{const r=G&&G.rooms[G.cur];return r?[r.o,r.o2].find(o=>o&&o.x==x&&o.y==y)||null:null}; // `o2`: só o andar seguro tem dois objetos
// O lobo do Caçador, se estiver de pé nesta sala.
export const petUp=()=>G&&G.pet&&!G.pet.down?G.pet:null;
const at=(x,y)=>[G.h,...G.es,...(petUp()?[G.pet]:[])].find(u=>covers(u,x,y))||allyAt(x,y)||mateAt(x,y)||mateUnitAt(x,y);
// Inimigo que ocupa a casa (a Fênix ocupa quatro).
export const foeAt=(x,y)=>G.es.find(u=>covers(u,x,y));
export const free=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&!G.obs.has(x+','+y)&&!at(x,y)&&!objAt(x,y);
export const ex=()=>!G.es.length&&!G.modal;
// Minibosses do mapa atual: quantos existem e quantos já caíram. A porta trancada (sala com `lock`) abre quando todos caem.
const miniRooms=()=>Object.values(G.rooms).filter(r=>r.t=='mini');
export const minisTotal=()=>miniRooms().length;
export const minisDown=()=>miniRooms().filter(r=>r.cleared).length;
export const doorLocked=k=>{const r=G.rooms[k];return!!(r&&r.lock)&&minisDown()<minisTotal()};
export const cmv=k=>(G.h.cm&&G.h.cm[k])||0;
// Efeitos passageiros das cartas de ação. G.tb vale até o fim do turno do herói; G.pb, até o fim da fase inimiga seguinte.
export const tb=k=>(G.tb&&G.tb[k])||0;
export const pb=k=>(G.pb&&G.pb[k])||0;
// Quartos de vida que faltam ao herói, de 0 a `max`: é a conta da Fúria do Bárbaro e da Pele Grossa.
export const missingSteps=(max=CONFIG_STATES.furyMax)=>Math.min(max,Math.max(0,Math.floor((1-G.h.hp/G.h.max)*100/CONFIG_STATES.furyStep)));
export const atkNow=()=>Math.max(1,Math.round((Math.floor(G.h.atk)+cmv('atk')+tb('atk')+weaponAtk()+(G.h.sub=='barbaro'?missingSteps():0))*(G.h.cm?G.h.cm.dmgMult:1))); // classe e nível + cartas + efeito da arma + Fúria do Bárbaro
export const heroRange=()=>Math.max(1,CLASSES[G.h.classId||'warrior'].range+cmv('range')+(G.h.range||0)+(G.eagle>0?CONFIG_STATES.eagleRange:0)); // classe + cartas + itens + Olho de Águia (G.eagle = rodadas que faltam)
// Luta à distância? É da classe, não do alcance: o Guerreiro com uma lança longa continua corpo a corpo, sem a punição de quem atira.
export const heroRanged=()=>CLASSES[G.h.classId||'warrior'].range>1;
export const heroMov=()=>Math.max(1,Math.floor((G.h.mov+cmv('mov'))*(1+cmv('movPct')/100)));
export const attacksPerTurn=()=>Math.max(1,(G.h.attacks||1)+cmv('attacks')+(moonUp()?1:0));
// Mana (ver mana.js). `syncMana` refaz o máximo quando muda o nível; `turnMana` começa um turno do herói: mana cheia, as cartas em recarga
// (G.cd) um turno mais perto e as outras liberadas (G.used = as que ele já usou neste turno). G.wt são os contadores da arma no turno (weapons.js).
export function syncMana(){const h=G.h,was=h.maxMp;h.maxMp=maxMana(h);h.mp=G.es.length?h.mp+Math.max(0,h.maxMp-was):h.maxMp;return h.maxMp-was}
export function turnMana(){if(Object.values(G.cd).includes(1)&&G.es.length)snd('carta-pronta',{delay:.35});syncMana();G.h.mp=G.h.maxMp;G.used={};G.cd=coolDown(G.cd);G.wt={}}
export const cardReady=id=>!!id&&(!G.used[id]&&!(G.cd[id]>0)||rewrites(id)); // não foi usada neste turno nem está recarregando (ou o Livro em Branco a reescreve)
export function addMax(h,v){h.max=Math.max(1,h.max+v);h.hp=v>0?h.hp+v:Math.min(h.hp,h.max);h.hp=Math.max(1,Math.min(h.hp,h.max))}
// Com um parceiro, o herói passa por cima dele em linha reta: custa as duas casas e só vale se a de trás estiver livre.
export const leap=(x,y,dx,dy)=>mateAt(x,y)&&free(x+dx,y+dy)?[x+dx,y+dy]:null;
export function reach(u,lim){const r={[u.x+','+u.y]:[u.x,u.y,0]},q=[[u.x,u.y,0]];
while(q.length){const[x,y,d]=q.shift();if(d>=lim)continue;
for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy,k=nx+','+ny;if(!r[k]&&free(nx,ny)){r[k]=[nx,ny,d+1];q.push([nx,ny,d+1])}
 else if(G.party&&u===G.h&&d+2<=lim){const c=leap(nx,ny,dx,dy),j=c&&c.join();if(c&&(!r[j]||r[j][2]>d+2)){r[j]=[...c,d+2];q.push(r[j])}}}}return r}
// Espaços de habilidade em uso: três, e o quarto abre com a subclasse.
export const skillSlots=()=>G&&G.h.sub?4:3;
export function freshState(classId){const c=CLASSES[classId]||CLASSES.warrior;return{h:{n:c.n,classId,s:'tarq',x:1,y:2,hp:c.hp,max:c.hp,atk:c.atk,mp:c.mana,maxMp:c.mana,level:1,xp:0,xpNext:CONFIG_LEVEL.xpBase,die:CONFIG_COMBAT.heroDie,red:0,range:0,healKill:0,eq:{},mov:c.mov,attacks:1,ups:{atk:0,max:0,attacks:0,mov:0},cm:{mov:0,range:0,atk:0,red:0,enemyDie:0,healKill:0,dmgMult:1}},es:[],obs:new Set(),doors:[],rooms:{},cur:'0,1',cy:0,gold:0,inv:[],pots:{hp:1,mp:1},rel:[],k:0,t:0,turn:'p',mvLeft:c.mov,face:[1,0],pendingUps:0,skillPreview:false,def:0,shield:0,ward:0,wt:{},wp:{},armorTmp:0,prov:null,stealth:0,stealthArmed:true,attacksLeft:1,used:{},cd:{},uses:{},dodged:false,blocked:false,roomGold:0,roomDmg:0,heat:0,pendingLv:[],afterLevel:null,cardSel:null,cardArmor:0,hand:{skills:['skill_'+classId,null,null,null],equips:[null,null],life:[0,0]},own:[],drops:[],spk:new Set(),modal:null,log:[],cleared:0,stock:[],back:null,mode:'arcade',side:'w',bossDone:0,over:0,arc:1,tier:0,maxTier:0,loot:0,bossLoot:null,dieUp:0,miniSeq:[],penaSpent:false,breath:0,burn:0,seal:null,traps:[],zones:[],allies:[],statues:[],pet:null,tb:{},pb:{},runId:makeRunId()}}
export function newGame(classId='warrior'){if(!nickConfirmed)return showNickPrompt();setFL([]);setFX([]);const cls=CLASSES[classId]?classId:'warrior';useChar(cls);G=freshState(cls);
 const me=readStore().me;applyUps(G,me.ups,me.kit,skillPool(G.h),rnd);if(me.kit.hp||me.kit.mp||me.chest.some(e=>e.on))change(s=>{s.me.kit={hp:0,mp:0};for(const it of packUp(s.me)){app(G.h,it.m,1);reefWith(it,1);G.h.eq[it.sl]=it}});G.h.hp=G.h.max; // melhorias, provisões e peças do baú: só no Arcade
 genMap();enter(G.cur,'w')}
// Continuar: restaura a viagem e entra de novo na sala salva, pelo mesmo lado. Sala ainda não limpa: os inimigos nascem de novo.
// Janelas obrigatórias (melhoria de nível, "Andar concluído" ou "Arco concluído") reabrem; as opcionais voltam fechadas.
export function continueRun(mode='arcade'){if(!nickConfirmed)return showNickPrompt();const run=savedRun(mode);if(!run)return showTitle();
 try{if(!run.h||!CLASSES[run.h.classId]||!run.rooms||!run.rooms[run.cur])throw new Error('viagem salva inválida');
  const base=freshState(run.h.classId);setFL([]);setFX([]);G={...base,...run,h:{...base.h,...run.h},mode,over:0};
  refreshGear(G);cleanCards(G); // viagens salvas antes das subclasses: três espaços na mão e cartas genéricas, que deixaram de existir
  for(const k in G.rooms)for(const d of G.rooms[k].drops||[])d.t0=0; // o relógio das animações recomeça a cada abertura
  recalcCm();enter(G.cur,ANC[G.side]?G.side:'w');
  if(G.bossDone)levelThen(G.mode=='historia'?storyArcDone:cycleDone);else if(G.pendingUps>0)levelThen(null)}
 catch(e){G=null;clearRun(mode);setSaveNotice(SAVE_LOST);showTitle()}}
export const setG=v=>{G=v};
