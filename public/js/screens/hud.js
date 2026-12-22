// Painel do topo e o redesenho geral da tela (R).
import { autoEnd } from '../combat.js';
import { CONFIG_CLASSES } from '../config.js';
import { CLASSES } from '../data/classes.js';
import { SECN } from '../data/map.js';
import { roomName } from '../map.js';
import { draw, mmap } from '../render.js';
import { renderDeck } from './deck.js';
import { cardCost } from '../skills.js';
import { G, minisDown, minisTotal, secOf } from '../state.js';
import { $ } from '../util.js';

function mpBar(){const h=G.h,cost=cardCost(G.hand.skills[G.cardSel==null?0:G.cardSel]||G.hand.skills[0]),pv=G.skillPreview&&G.es.length>0;let s='';
for(let i=0;i<h.maxMp;i++){let c=i<h.mp?'on':'';if(pv){if(h.mp>=cost){if(i<h.mp&&i>=h.mp-cost)c+=' use'}else c+=' bad'}s+=`<i class="${c}"></i>`}
const el=$('#mpb');if(el.dataset.s!==s){el.innerHTML=s;el.dataset.s=s}el.setAttribute('aria-label',`Mana ${h.mp} de ${h.maxMp}`)}
export function R(){if(!G)return;if(!G.skillPreview)G.cardSel=null;
autoEnd();if(G.h.classId=='assassin'&&G.h.hp>G.h.max*CONFIG_CLASSES.assassin.stealthHpPct/100)G.stealthArmed=true;draw();mmap();const h=G.h,r=G.rooms[G.cur],cls=CLASSES[h.classId||'warrior'];
$('#hpf').style.width=Math.max(0,h.hp/h.max*100)+'%';$('#hpb').classList.toggle('low',h.hp/h.max<.35);$('#hpt').textContent=`PV ${Math.max(0,h.hp)}/${h.max}`;
mpBar();
$('#lvlt').textContent=`NV ${h.level} · D${h.die}`;$('#xpf').style.width=Math.min(100,h.xp/h.xpNext*100)+'%';
$('#hpPotCount').textContent=G.pots.hp;$('#mpPotCount').textContent=G.pots.mp;$('#quickItems [data-k="itemHP"]').setAttribute('aria-label',`Usar poção de vida: ${G.pots.hp}`);$('#quickItems [data-k="itemMP"]').setAttribute('aria-label',`Usar poção de mana: ${G.pots.mp}`);
$('#gold').textContent=G.gold;{const cyc=G.mode=='historia'?'A'+G.arc+(minisTotal()?` <b title="Guardiões derrotados">☠${minisDown()}/${minisTotal()}</b>`:''):'AND '+(G.cy+1),el=$('#cyc');if(el.dataset.s!==cyc){el.innerHTML=cyc;el.dataset.s=cyc}} // no História, o contador de minibosses derrotados
$('#skillButton').classList.toggle('skill-ready',!!G.skillPreview);renderDeck();{const el=$('#atkb'),t=G.es.length?`»${G.blocked?'×':Math.max(0,G.mvLeft)} ⚔${Math.max(0,G.attacksLeft)} ★${Math.max(0,G.cardLeft)}`:'';el.textContent=t; // recursos do turno: movimento, ataques e carta de ação
 el.setAttribute('aria-label',t?`Neste turno: ${G.blocked?'bloqueado, sem movimento':Math.max(0,G.mvLeft)+' de movimento'}, ${Math.max(0,G.attacksLeft)} ataque, ${Math.max(0,G.cardLeft)} carta de ação`:'')}
$('#mml').textContent=`${SECN[secOf()]} · ${roomName(r)}${r.t=='shop'?' · LOJA':''}`;
$('#m').innerHTML=G.modal?`<div class="card">${G.modal}</div>`:'';$('#m').hidden=!G.modal}
