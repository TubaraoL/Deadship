// Baralho (gaveta de baixo) e avisos rápidos.
import { equipCard, unequipCard } from '../cards.js';
import { CONFIG_CARDS } from '../config.js';
import { CARDS } from '../data/cards.js';
import { saveRun } from '../save.js';
import { R } from './hud.js';
import { cardCost, tapCard } from '../skills.js';
import { G } from '../state.js';
import { $ } from '../util.js';

// ---- baralho (gaveta na parte de baixo) ----
let toastT=null;
export function toast(title,text){const el=$('#toast');if(!el)return;el.innerHTML=`<b>${title}</b><br><small>${text}</small>`;el.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>{el.hidden=true},3200)}
export function toggleDeck(){const d=$('#deck');d.classList.toggle('open');$('#deckHandle').setAttribute('aria-expanded',d.classList.contains('open'));deckCache='';renderDeck()}
function deckEquip(id){if(G.es.length)return toast('Baralho','Edite o baralho fora de combate.');const c=CARDS[id];
 if(c.t=='skill'){const i=G.hand.skills.indexOf(null);if(i<1)return toast('Baralho','Sem espaço na mão: devolva uma carta de ação antes.');G.hand.skills[i]=id}
 else{const i=G.hand.equips.indexOf(null);if(i<0)return toast('Baralho','Sem espaço: devolva um equipamento antes.');equipCard(id,i)}saveRun();R()}
function deckRemove(kind,i){if(G.es.length)return toast('Baralho','Edite o baralho fora de combate.');if(kind=='s'){if(i<1)return toast('Baralho','A carta de classe não pode ser removida.');G.hand.skills[i]=null}else unequipCard(i);saveRun();R()}
let deckCache='';
function cardHTML(id,attrs,extra=''){const c=CARDS[id];return `<div class="cd r${c.rar||0} ${c.t}${extra}" ${attrs}><b class="cn">${c.n}</b>${c.t=='skill'?`<i class="cc">${cardCost(id)}</i>`:''}<span class="ci">${c.ic}</span>`+(c.t=='skill'?`<small class="cx">${c.desc}</small>`:`<small class="pr">+ ${c.pro}</small><small class="cv">− ${c.con}</small>`)+`</div>`}
export function renderDeck(){const el=$('#deckMini'),body=$('#deckBody');if(!el)return;const combat=G.es.length>0,h=G.h;
 let mini='';for(let i=0;i<3;i++){const id=G.hand.skills[i];mini+=id?`<button class="mc${G.cardSel==i&&G.skillPreview?' sel':''}${h.mp<cardCost(id)||(combat&&G.cardLeft<=0)?' bad':''}" data-act="tap" data-i="${i}" aria-label="${CARDS[id].n}, custo ${cardCost(id)}"><em>${CARDS[id].ic}</em><b>${cardCost(id)}</b></button>`:'<span class="mc empty"></span>'}
 for(let i=0;i<2;i++){const id=G.hand.equips[i];mini+=id?`<span class="mc eqm" title="${CARDS[id].n}"><em>${CARDS[id].ic}</em></span>`:'<span class="mc empty eq"></span>'}
 const coll=G.own.filter(id=>!G.hand.skills.includes(id)&&!G.hand.equips.includes(id));
 const html=mini+'|'+(document.querySelector('#deck').classList.contains('open')?`<div class="dkh"><b>Baralho</b><small>MP ${h.mp}/${h.maxMp} · +${CONFIG_CARDS.manaPerRoom} MP por sala</small></div><div class="dks">Mão · ações (uma por turno, gastam mana)</div><div class="row">${[0,1,2].map(i=>G.hand.skills[i]?cardHTML(G.hand.skills[i],`data-act="${combat?'tap':'rm'}" data-k="s" data-i="${i}"`,G.cardSel==i&&G.skillPreview?' sel':''):'<div class="cd empty">vazio</div>').join('')}</div><div class="dks">Mão · equipamentos (duram até o fim do andar)</div><div class="row">${[0,1].map(i=>G.hand.equips[i]?cardHTML(G.hand.equips[i],`data-act="rm" data-k="e" data-i="${i}"`):'<div class="cd empty">vazio</div>').join('')}</div><div class="dks">Coleção</div><div class="row">${coll.length?coll.map(id=>cardHTML(id,`data-act="eq" data-id="${id}"`)).join(''):'<small class="dkn">Nenhuma carta guardada.</small>'}</div><small class="dkn">${combat?'Em combate: toque numa carta de ação para ver o alcance e de novo para usar.':'Toque numa carta da mão para devolvê-la, ou na coleção para equipar.'}</small>`:'');
 if(html===deckCache)return;deckCache=html;const parts=html.split('|');el.innerHTML=parts[0];body.innerHTML=parts.slice(1).join('|')}
$('#deck').addEventListener('click',e=>{const a=e.target.closest('[data-act]');if(!a||!G)return;const act=a.dataset.act,i=+a.dataset.i;
 if(act=='tog')toggleDeck();else if(act=='tap')tapCard(i);else if(act=='rm')deckRemove(a.dataset.k,i);else if(act=='eq')deckEquip(a.dataset.id)});
