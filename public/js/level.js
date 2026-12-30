// Experiência e melhorias ao subir de nível.
import { CONFIG_LEVEL, CONFIG_PET } from './config.js';
import { levelMana } from './mana.js';
import { petStats, petSync } from './pet.js';
import { fl } from './render.js';
import { saveRun } from './save.js';
import { R } from './screens/hud.js';
import { openSubChoice, subDue } from './screens/subclass.js';
import { snd } from './sound.js';
import { G, L, addMax, syncMana } from './state.js';
import { routed } from './wire.js';

export function awardXP(n,source){const h=G.h,C=CONFIG_LEVEL;h.xp+=n;
 while(h.xp>=h.xpNext){h.xp-=h.xpNext;h.level++;h.xpNext=C.xpBase+(h.level-1)*C.xpStep;G.pendingUps++;G.pendingLv.push(h.level);fl(h,'NÍVEL '+h.level+'!','#ffe45a');if(G.es.length)snd('nivel',{delay:.35});L(`Nível ${h.level}! Você escolhe a melhoria ao fim da sala.`);if(syncMana()>0){fl(h,'+1 MANA','#7fd8ff',300);L(`Mana máxima: ${h.maxMp}.`)}}
 L(`+${n} XP (${source}) · Nv ${h.level}.`)}
const half=v=>Number.isInteger(v)?String(v):(Math.floor(v)?Math.floor(v):'')+'½';
// Caçador: quatro melhorias, cada uma dá a maior parte ao herói ou ao lobo e um pouco ao outro (CONFIG_PET.ups).
const WOLF_UPS=[['atk','Caçador','ATQ','lobo','ATQ'],['hp','Caçador','PV','lobo','PV'],['petAtk','Lobo','ATQ','Caçador','ATQ'],['petHp','Lobo','PV','Caçador','PV']];
export function showLevelUp(){const h=G.h,lv=G.pendingLv[0]||h.level,C=CONFIG_LEVEL,mile=lv%C.milestone==0,wolf=h.sub=='cacador',U=CONFIG_PET.ups;
 const normal=wolf?WOLF_UPS.map(([k,who,what,other,what2])=>{const[hero,pet]=U[k],lead=k.startsWith('pet')?pet:hero,rest=k.startsWith('pet')?hero:pet;return `<button data-sound="melhoria" onclick="applyUpgrade('${k}')">${who} +${half(lead)} ${what} · ${other} +${half(rest)} ${what2}</button>`}).join('')
  :`<button data-sound="melhoria" onclick="applyUpgrade('atk')">+${C.dmg} de dano (ATQ)</button><button data-sound="melhoria" onclick="applyUpgrade('hp')">+${C.hp} PV máximos</button>`;
 const st=wolf?petStats(h):null;
 G.modal=`<h2>Nível ${lv}!</h2><p><small>${G.mode=='historia'?'Escolha uma melhoria permanente para esta história.':'Escolha uma melhoria permanente para esta viagem.'}</small></p>`
 +(levelMana(lv)>levelMana(lv-1)?'<p><small>◆ Sua mana máxima subiu 1.</small></p>':'')
 +(wolf?`<p><small>Você: ATQ ${Math.floor(h.atk)} · ${h.max} PV. Lobo: ATQ ${st.atk} · ${st.max} PV.</small></p>`:'')+normal
 +(mile?`<p><small>Marco do nível ${lv}: melhorias especiais!</small></p><button data-sound="melhoria" onclick="applyUpgrade('attacks')">+${C.attacksUp} ataque por turno</button><button data-sound="melhoria" onclick="applyUpgrade('mov')">+${C.movUp} movimento por turno</button>`:'');R()}
export function applyUpgrade(kind){if(!G||G.pendingUps<=0)return;if(routed('melhoria',kind)){G.modal=null;return R()}const h=G.h,C=CONFIG_LEVEL,mile=(G.pendingLv[0]||h.level)%C.milestone==0,wolf=h.sub=='cacador';
 if((kind=='attacks'||kind=='mov')&&!mile)return;
 if((kind=='petAtk'||kind=='petHp')&&!wolf)return;
 const ups=h.ups||(h.ups={atk:0,max:0,attacks:0,mov:0}); // soma do que veio de melhorias de nível: é o que o História leva de uma tentativa para a outra
 if(kind=='attacks'){ups.attacks+=C.attacksUp;h.attacks=(h.attacks||1)+C.attacksUp;G.attacksLeft+=C.attacksUp;L(`Marco: +${C.attacksUp} ataque por turno (agora ${h.attacks}).`)}
 else if(kind=='mov'){ups.mov+=C.movUp;h.mov+=C.movUp;G.mvLeft+=C.movUp;L(`Marco: +${C.movUp} movimento por turno (agora ${h.mov}).`)}
 else if(wolf){const[hero,pet]=CONFIG_PET.ups[kind]||CONFIG_PET.ups.atk,life=kind=='hp'||kind=='petHp'; // cada melhoria do Caçador mexe nos dois
  if(life){ups.max+=hero;addMax(h,hero);ups.petHp=(ups.petHp||0)+pet}else{ups.atk+=hero;h.atk+=hero;ups.petAtk=(ups.petAtk||0)+pet}
  petSync();const st=petStats(h);L(`Nível ${h.level}: você +${half(hero)} ${life?'PV':'ATQ'}, lobo +${half(pet)} ${life?'PV':'ATQ'} (lobo: ATQ ${st.atk} · ${st.max} PV).`)}
 else if(kind=='hp'){ups.max+=C.hp;addMax(h,C.hp);L(`Nível ${h.level}: +${C.hp} PV máximos.`)}
 else{ups.atk+=C.dmg;h.atk+=C.dmg;L(`Nível ${h.level}: +${C.dmg} ATQ.`)}
 G.pendingUps--;G.pendingLv.shift();G.modal=null;saveRun();if(G.party)return R();if(G.pendingUps>0){showLevelUp();return}const cb=G.afterLevel;G.afterLevel=null;if(subDue())openSubChoice(cb);else if(cb)cb();else R()}
// Janelas do fim da sala, em ordem: melhorias de nível, escolha da subclasse (no nível CONFIG_LEVEL.subLevel) e, por fim, `cb`.
export function levelThen(cb){G.afterLevel=cb||null;if(G.pendingUps>0)showLevelUp();else{G.afterLevel=null;if(subDue())openSubChoice(cb);else if(cb)cb()}}
