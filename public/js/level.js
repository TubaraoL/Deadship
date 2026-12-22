// Experiência e melhorias ao subir de nível.
import { CONFIG_LEVEL } from './config.js';
import { fl } from './render.js';
import { saveRun } from './save.js';
import { R } from './screens/hud.js';
import { G, L, addMax } from './state.js';

export function awardXP(n,source){const h=G.h,C=CONFIG_LEVEL;h.xp+=n;
 while(h.xp>=h.xpNext){h.xp-=h.xpNext;h.level++;h.xpNext=C.xpBase+(h.level-1)*C.xpStep;G.pendingUps++;G.pendingLv.push(h.level);fl(h,'NÍVEL '+h.level+'!','#ffe45a');L(`Nível ${h.level}! Você escolhe a melhoria ao fim da sala.`)}
 L(`+${n} XP (${source}) · Nv ${h.level}.`)}
function showLevelUp(){const h=G.h,lv=G.pendingLv[0]||h.level,C=CONFIG_LEVEL,mile=lv%C.milestone==0;
 G.modal=`<h2>Nível ${lv}!</h2><p><small>${G.mode=='historia'?'Escolha uma melhoria permanente para esta história.':'Escolha uma melhoria permanente para esta viagem.'}</small></p><button onclick="applyUpgrade('atk')">+${C.dmg} de dano (ATQ)</button><button onclick="applyUpgrade('hp')">+${C.hp} PV máximos</button>`
 +(mile?`<p><small>Marco do nível ${lv}: melhorias especiais!</small></p><button onclick="applyUpgrade('attacks')">+${C.attacksUp} ataque por turno</button><button onclick="applyUpgrade('mov')">+${C.movUp} movimento por turno</button>`:'');R()}
export function applyUpgrade(kind){if(!G||G.pendingUps<=0)return;const h=G.h,C=CONFIG_LEVEL,mile=(G.pendingLv[0]||h.level)%C.milestone==0;
 if((kind=='attacks'||kind=='mov')&&!mile)return;
 const ups=h.ups||(h.ups={atk:0,max:0,attacks:0,mov:0}); // soma do que veio de melhorias de nível: é o que o História leva de uma tentativa para a outra
 if(kind=='hp'){ups.max+=C.hp;addMax(h,C.hp);L(`Nível ${h.level}: +${C.hp} PV máximos.`)}
 else if(kind=='attacks'){ups.attacks+=C.attacksUp;h.attacks=(h.attacks||1)+C.attacksUp;G.attacksLeft+=C.attacksUp;L(`Marco: +${C.attacksUp} ataque por turno (agora ${h.attacks}).`)}
 else if(kind=='mov'){ups.mov+=C.movUp;h.mov+=C.movUp;G.mvLeft+=C.movUp;L(`Marco: +${C.movUp} movimento por turno (agora ${h.mov}).`)}
 else{ups.atk+=C.dmg;h.atk+=C.dmg;L(`Nível ${h.level}: +${C.dmg} ATQ.`)}
 G.pendingUps--;G.pendingLv.shift();G.modal=null;saveRun();if(G.pendingUps>0){showLevelUp();return}const cb=G.afterLevel;G.afterLevel=null;if(cb)cb();else R()}
export function levelThen(cb){G.afterLevel=cb||null;if(G.pendingUps>0)showLevelUp();else if(cb){G.afterLevel=null;cb()}}
