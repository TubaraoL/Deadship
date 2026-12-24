// Painel do topo e o redesenho geral da tela (R).
import { autoEnd } from '../combat.js';
import { spriteURL } from '../art/canvas.js';
import { CONFIG_CLASSES } from '../config.js';
import { CLASSES } from '../data/classes.js';
import { heroEffects } from '../effects.js';
import { roomName } from '../map.js';
import { draw, mmap } from '../render.js';
import { renderDeck } from './deck.js';
import { cardCost } from '../skills.js';
import { G, attacksPerTurn, heroMov, minisDown, minisTotal, placeText, secOf } from '../state.js';
import { $ } from '../util.js';

function mpBar(){const h=G.h,cost=cardCost(G.hand.skills[G.cardSel==null?0:G.cardSel]||G.hand.skills[0]),pv=G.skillPreview&&G.es.length>0;let s='';
for(let i=0;i<h.maxMp;i++){let c=i<h.mp?'on':'';if(pv){if(h.mp>=cost){if(i<h.mp&&i>=h.mp-cost)c+=' use'}else c+=' bad'}s+=`<i class="${c}"></i>`}
const el=$('#mpb');if(el.dataset.s!==s){el.innerHTML=s;el.dataset.s=s}el.setAttribute('aria-label',`Mana ${h.mp} de ${h.maxMp}`)}
// Console: o orbe mostra o que resta do turno (movimento à esquerda, ataques à direita) e apaga fora de combate.
// Os botões A e B ficam cinza, com aviso, quando o ataque ou a carta de ação do turno já foram usados.
$('#potHp').src=spriteURL('pocaoVida');$('#potMp').src=spriteURL('pocaoMana');
function turnOrb(){const combat=G.es.length>0,movMax=heroMov(),mov=G.blocked?0:Math.max(0,Math.min(movMax,G.mvLeft)),atk=Math.max(0,G.attacksLeft),atkMax=Math.max(attacksPerTurn(),atk),card=Math.max(0,G.cardLeft);
 const art=$('#art'),key=[combat,movMax,mov,atkMax,atk,card,!!G.blocked].join();if(art.dataset.s===key)return;art.dataset.s=key;
 const half=(el,total,left,text)=>{el.style.setProperty('--n',total);el.classList.toggle('one',total<=1);el.querySelector('.fill').style.height=(combat&&total?100*left/total:0)+'%';el.querySelector('b').textContent=text};
 art.classList.toggle('off',!combat);$('#artMov').classList.toggle('blk',combat&&!!G.blocked);half($('#artMov'),movMax,mov,G.blocked?'×':mov);half($('#artAtk'),atkMax,atk,atk);
 art.setAttribute('aria-label',combat?`Neste turno: ${G.blocked?'bloqueado, sem movimento':mov+' de movimento'}, ${atk} ataque e ${card} carta de ação`:'Fora de combate');
 const spent=(box,on,gone,ready)=>{box.classList.toggle('spent',on);box.querySelector('button').classList.toggle('spent',on);box.querySelector('.lbl').textContent=on?gone:ready};
 spent($('#atkBox'),combat&&atk<=0,'JÁ ATACOU','ATACAR');spent($('#cardBox'),combat&&card<=0,'JÁ USOU','CARTA')}
export function R(){if(!G)return;if(!G.skillPreview)G.cardSel=null;
autoEnd();if(G.h.classId=='assassin'&&G.h.hp>G.h.max*CONFIG_CLASSES.assassin.stealthHpPct/100)G.stealthArmed=true;draw();mmap();const h=G.h,r=G.rooms[G.cur],cls=CLASSES[h.classId||'warrior'];
$('#hpf').style.width=Math.max(0,h.hp/h.max*100)+'%';$('#hpb').classList.toggle('low',h.hp/h.max<.35);$('#hpt').textContent=`PV ${Math.max(0,h.hp)}/${h.max}`;
mpBar();
$('#lvlt').textContent=`NV ${h.level} · D${h.die}`;$('#xpf').style.width=Math.min(100,h.xp/h.xpNext*100)+'%';
$('#hpPotCount').textContent=G.pots.hp;$('#mpPotCount').textContent=G.pots.mp;$('#quickItems [data-k="itemHP"]').setAttribute('aria-label',`Usar poção de vida: ${G.pots.hp}`);$('#quickItems [data-k="itemMP"]').setAttribute('aria-label',`Usar poção de mana: ${G.pots.mp}`);
$('#gold').textContent=G.gold;{const cyc=G.mode=='historia'?'A'+G.arc+(minisTotal()?` <b title="Guardiões derrotados">☠${minisDown()}/${minisTotal()}</b>`:''):'AND '+(G.cy+1),el=$('#cyc');if(el.dataset.s!==cyc){el.innerHTML=cyc;el.dataset.s=cyc}} // no História, o contador de minibosses derrotados
$('#skillButton').classList.toggle('skill-ready',!!G.skillPreview);renderDeck();turnOrb();
{const fxs=heroEffects().map(([t,c])=>`<span style="color:${c}">${t}</span>`).join(''),el=$('#fxs');if(el.dataset.s!==fxs){el.innerHTML=fxs;el.dataset.s=fxs}} // efeitos de carta e passivas valendo agora, sobre o tabuleiro

$('#mml').textContent=`${placeText().sec[secOf()]} · ${roomName(r)}${r.t=='shop'?' · LOJA':''}`;
$('#m').innerHTML=G.modal?`<div class="card">${G.modal}</div>`:'';$('#m').hidden=!G.modal}
