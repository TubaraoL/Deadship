// Painel do topo e o redesenho geral da tela (R).
import { autoEnd } from '../combat.js';
import { CONFIG_CLASSES } from '../config.js';
import { CLASSES } from '../data/classes.js';
import { RN, SECN } from '../data/map.js';
import { draw, mmap } from '../render.js';
import { renderDeck } from './deck.js';
import { cardCost } from '../skills.js';
import { G, attacksPerTurn, secOf } from '../state.js';
import { $ } from '../util.js';

function mpBar(){const h=G.h,cost=cardCost(G.hand.skills[G.cardSel==null?0:G.cardSel]||G.hand.skills[0]),pv=G.skillPreview&&G.es.length>0;let s='';
for(let i=0;i<h.maxMp;i++){let c=i<h.mp?'on':'';if(pv){if(h.mp>=cost){if(i<h.mp&&i>=h.mp-cost)c+=' use'}else c+=' bad'}s+=`<i class="${c}"></i>`}
const el=$('#mpb');if(el.dataset.s!==s){el.innerHTML=s;el.dataset.s=s}el.setAttribute('aria-label',`Mana ${h.mp} de ${h.maxMp}`)}
export function R(){if(!G)return;if(!G.skillPreview)G.cardSel=null;
autoEnd();if(G.h.classId=='assassin'&&G.h.hp>G.h.max*CONFIG_CLASSES.assassin.stealthHpPct/100)G.stealthArmed=true;draw();mmap();const h=G.h,r=G.rooms[G.cur],cls=CLASSES[h.classId||'warrior'];
$('#hpf').style.width=Math.max(0,h.hp/h.max*100)+'%';$('#hpb').classList.toggle('low',h.hp/h.max<.35);$('#hpt').textContent=`PV ${Math.max(0,h.hp)}/${h.max}`;
mpBar();
$('#lvlt').textContent=`NV ${h.level}`;$('#xpf').style.width=Math.min(100,h.xp/h.xpNext*100)+'%';
$('#hpPotCount').textContent=G.pots.hp;$('#mpPotCount').textContent=G.pots.mp;$('#quickItems [data-k="itemHP"]').setAttribute('aria-label',`Usar poção de vida: ${G.pots.hp}`);$('#quickItems [data-k="itemMP"]').setAttribute('aria-label',`Usar poção de mana: ${G.pots.mp}`);
$('#gold').textContent=G.gold;$('#cyc').textContent=G.mode=='historia'?'A'+G.arc:'C'+(G.cy+1);
$('#skillButton').classList.toggle('skill-ready',!!G.skillPreview);renderDeck();$('#atkb').textContent=(G.es.length&&attacksPerTurn()>1)?'⚔'+G.attacksLeft:'';
$('#mml').textContent=`${SECN[secOf()]} · ${RN[r.t]}${r.t=='shop'?' · LOJA':''}`;
$('#m').innerHTML=G.modal?`<div class="card">${G.modal}</div>`:'';$('#m').hidden=!G.modal}
