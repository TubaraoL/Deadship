// Painel do topo e o redesenho geral da tela (R).
import { autoEnd } from '../combat.js';
import { spriteURL } from '../art/canvas.js';
import { CONFIG_CLASSES } from '../config.js';
import { CLASSES } from '../data/classes.js';
import { heroEffects } from '../effects.js';
import { roomName } from '../map.js';
import { draw, mmap } from '../render.js';
import { paintConsole } from './console.js';
import { paintHand } from './hand.js';
import { cardCost } from '../skills.js';
import { coach } from '../training.js';
import { G, minisDown, minisTotal, placeText, secOf } from '../state.js';
import { $ } from '../util.js';
import { outside, view } from '../party.js';
import { paintDuo } from './duo.js';
import { tapped } from '../wire.js';

function mpBar(){const h=G.h,cost=cardCost(G.hand.skills[G.cardSel==null?0:G.cardSel]||G.hand.skills[0]),pv=G.skillPreview&&G.es.length>0;let s='';
for(let i=0;i<Math.max(h.maxMp,h.mp);i++){let c=i<h.mp?'on':'';if(i>=h.maxMp)c+=' ex';if(pv){if(h.mp>=cost){if(i<h.mp&&i>=h.mp-cost)c+=' use'}else c+=' bad'}s+=`<i class="${c}"></i>`}
const el=$('#mpb');if(el.dataset.s!==s){el.innerHTML=s;el.dataset.s=s}el.setAttribute('aria-label',`Mana ${h.mp} de ${h.maxMp}`)}
$('#potHp').src=spriteURL('pocaoVida');$('#potMp').src=spriteURL('pocaoMana');
export function R(){if(!G)return;if(!G.skillPreview)G.cardSel=null;
if(!G.guest)autoEnd();tapped('R');if(G.h.classId=='assassin'&&G.h.hp>G.h.max*CONFIG_CLASSES.assassin.stealthHpPct/100)G.stealthArmed=true;paint()}
// Em dupla, a tela é sempre a do herói deste aparelho.
function paint(){if(outside())return view(paint);draw();mmap();const h=G.h,r=G.rooms[G.cur],cls=CLASSES[h.classId||'warrior'];
$('#hpf').style.width=Math.max(0,h.hp/h.max*100)+'%';$('#hpb').classList.toggle('low',h.hp/h.max<.35);$('#hpt').textContent=`PV ${Math.max(0,h.hp)}/${h.max}`;
mpBar();
$('#lvlt').textContent=`NV ${h.level} · D${h.die}`;$('#xpf').style.width=Math.min(100,h.xp/h.xpNext*100)+'%';
$('#hpPotCount').textContent=G.pots.hp;$('#mpPotCount').textContent=G.pots.mp;$('#quickItems [data-k="itemHP"]').setAttribute('aria-label',`Usar poção de vida: ${G.pots.hp}`);$('#quickItems [data-k="itemMP"]').setAttribute('aria-label',`Usar poção de mana: ${G.pots.mp}`);
$('#gold').textContent=G.gold;{const cyc=G.mode=='historia'?'A'+G.arc+(minisTotal()?` <b title="Guardiões derrotados">☠${minisDown()}/${minisTotal()}</b>`:''):G.mode=='treino'?'TREINO':'AND '+(G.cy+1),el=$('#cyc');if(el.dataset.s!==cyc){el.innerHTML=cyc;el.dataset.s=cyc}} // no História, o contador de minibosses derrotados
paintHand();paintConsole();coach();paintDuo();
{const fxs=heroEffects().map(([t,c])=>`<span style="color:${c}">${t}</span>`).join(''),el=$('#fxs');if(el.dataset.s!==fxs){el.innerHTML=fxs;el.dataset.s=fxs}} // efeitos de carta e passivas valendo agora, sobre o tabuleiro

$('#mml').textContent=G.mode=='treino'?(G.test?'Teste de build':'Boneco de treino'):`${placeText().sec[secOf()]} · ${roomName(r)}${r.t=='shop'?' · LOJA':''}`;
const m=$('#m'),full=typeof G.modal=='function';m.classList.toggle('full',full);m.hidden=!G.modal;if(full)G.modal();else m.innerHTML=G.modal?`<div class="card">${G.modal}</div>`:''} // tela cheia: a função se desenha (screens/carousel.js)
