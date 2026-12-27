// Treino da vila (Fase 8): uma luta de mentira com as regras de verdade, em que cada passo ensina um comando.
// Usa o modo 'treino', que não é salvo, não dá dobrões negros e não vai para o ranking. O Marujo de palha só pode cair no último passo.
import { tgt } from './combat.js';
import { CONFIG_CLASSES } from './config.js';
import { CLASSES } from './data/classes.js';
import { hint, isPC, usesKeys } from './device.js';
import { keyLabel } from './keys.js';
import { enter } from './map.js';
import { setFL, setFX } from './render.js';
import { R } from './screens/hud.js';
import { testCoach } from './screens/builds.js';
import { trainingDone } from './screens/vila.js';
import { G, freshState, setG } from './state.js';
import { snd } from './sound.js';
import { $ } from './util.js';

const HP=40;
// Cada passo: o que está escrito, quando ele termina (comparando com o começo do passo) e, se preciso, um preparo.
const STEPS=[
 {t:()=>CLASSES[G.h.classId].range>1?'Ande até ter o Marujo em linha reta.':'Ande até encostar no Marujo.',d:()=>'As casas verdes são até onde você vai.',done:()=>!!tgt()},
 {t:()=>`${hint('atk','A')} ataca.`,d:()=>`São os seus dados contra os dele.${isPC()?' Clicar nele também ataca.':''}`,done:s=>G.attacksLeft<s.atk||G.t>s.t},
 {t:()=>`${hint('c1','B')} mostra a carta. ${hint('c1','B')} de novo usa.`,d:()=>`Custa ${CONFIG_CLASSES[G.h.classId].skillCost} de mana, que volta cheia a cada turno.`,done:s=>s.hit},
 {t:()=>`${hint('wait','R')} pula o turno.`,d:()=>'Aí é a vez dele. Quem fica encostado apanha.',done:s=>G.t>s.t},
 {t:()=>usesKeys()?`${keyLabel('hp')} bebe a poção de vida.`:'Y escolhe a poção. Y de novo bebe.',d:()=>usesKeys()?`Ela cura e gasta o turno. A de mana é ${keyLabel('mp')}, e não gasta.`:'A de vida cura e gasta o turno. X troca de poção.',prep:()=>{G.pots.hp=Math.max(1,G.pots.hp);G.h.hp=Math.min(G.h.hp,Math.ceil(G.h.max/2))},done:s=>G.pots.hp<s.hp},
 {t:()=>'Agora acabe com ele!',d:()=>'Vazia a sala, as portas abrem.',prep:()=>{const e=G.es[0];if(e)e.hp=6},done:()=>false}
];
let step=0,from=null;
const used=()=>Object.keys(G.used).length;
const snap=()=>({atk:G.attacksLeft,t:G.t,cards:used(),hit:false,hp:G.pots.hp});
export const training=()=>!!G&&G.mode=='treino';
export const trainingStep=()=>step; // em que passo está (0 é o primeiro)

export function startTraining(classId){setFL([]);setFX([]);const g=freshState(classId);g.mode='treino';
 g.rooms={'0,0':{t:'fight',plan:['marujo'],dim:[8,6],obs:['6,1','1,4'],spikes:[],cleared:false,look:0}};g.cur='0,0';setG(g);enter('0,0','w');
 const e=G.es[0];Object.assign(e,{n:'Marujo de palha',hp:HP,max:HP,atk:1,x:5,y:3,vx:5,vy:3});step=0;from=null;R()}
// Chamado por R(), a cada mudança: mantém o Marujo de pé, confere o passo e escreve a instrução.
export function coach(){const el=$('#coach');if(!el)return;if(training()&&G.test)return testCoach(el);if(!training()||G.over||!G.es.length){el.hidden=true;return}
 const e=G.es[0],last=step==STEPS.length-1;if(!last&&e.hp<25)e.hp=25;if(G.h.hp<6)G.h.hp=6;
 if(from){if(used()<from.cards)from.cards=0;if(used()>from.cards)from.hit=true} // as cartas usadas zeram a cada turno
 if(!from)from=snap();else if(G.turn=='p'&&STEPS[step].done(from)&&!last){step++;snd('vila-treino',{delay:.3});if(STEPS[step].prep)STEPS[step].prep();from=snap()}
 const s=STEPS[step],html=`${step+1}/${STEPS.length} · ${s.t()}<small>${s.d()}</small>`;if(el.dataset.s!==html){el.innerHTML=html;el.dataset.s=html}el.hidden=false}
export function endTraining(won){const el=$('#coach');if(el)el.hidden=true;setG(null);trainingDone(won)}
