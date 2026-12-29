// Baralho (gaveta de baixo) e avisos rápidos.
import { spriteURL } from '../art/canvas.js';
import { cantPayMov, equipCard, freeSkillSlot, movOwed, unequipCard } from '../cards.js';
import { CONFIG_LEVEL } from '../config.js';
import { CARDS, ELEMENTS } from '../data/cards.js';
import { SUBS } from '../data/subclasses.js';
import { saveRun } from '../save.js';
import { R } from './hud.js';
import { cardCooldown, cardCost, tapCard } from '../skills.js';
import { G, skillSlots } from '../state.js';
import { hushed, snd } from '../sound.js';
import { $ } from '../util.js';

// ---- baralho (gaveta na parte de baixo) ----
let toastT=null;
export function toast(title,text,ms=3200){const el=$('#toast');if(!el)return;if(hushed())snd('ui-aviso',{delay:.03});el.innerHTML=`<b>${title}</b><br><small>${text}</small>`;el.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>{el.hidden=true},ms)}
// A gaveta abre e fecha por toque na barra, arrasto, X, toque fora (na sombra) ou tecla C.
const deckEl=$('#deck'),handle=$('#deckHandle'),shade=$('#deckShade');
let peek=false; // corpo desenhado durante o arrasto, antes de a gaveta estar aberta
const isOpen=()=>deckEl.classList.contains('open');
export function setDeck(open){if(open!==isOpen()&&hushed())snd(open?'gaveta-abre':'gaveta-fecha');deckEl.classList.toggle('open',open);handle.setAttribute('aria-expanded',open);shade.hidden=!open;deckCache='';if(G)renderDeck()}
export function toggleDeck(){setDeck(!isOpen())}
function deckEquip(id){if(G.es.length)return toast('Baralho','Edite o baralho fora de combate.');const c=CARDS[id];
 if(c.t=='skill'){const i=freeSkillSlot();if(i<1)return toast('Baralho','Sem espaço na mão: devolva uma carta de ação antes.');G.hand.skills[i]=id}
 else{const i=G.hand.equips.indexOf(null);if(i<0)return toast('Baralho','Sem espaço: devolva um equipamento antes.');
  if(cantPayMov(id))return toast(c.n,`Esta carta tira movimento, e você não tem mais nenhum para pagar. ${c.con}.`);equipCard(id,i)}snd('carta-encaixa');saveRun();R()}
function deckRemove(kind,i){if(G.es.length)return toast('Baralho','Edite o baralho fora de combate.');if(kind=='s'){if(i<1)return toast('Baralho','A carta principal não pode ser removida.');G.hand.skills[i]=null}
 else{const owes=movOwed(0,i);if(owes)return toast(CARDS[G.hand.equips[i]].n,`É o movimento dela que paga a carta ${owes}. Devolva ${owes} antes.`);unequipCard(i)}snd('carta-solta');saveRun();R()}
let deckCache='';
const TIER_NAME={inicial:'INICIAL',intermediario:'INTERMEDIÁRIO',forte:'FORTE',epico:'ÉPICO'};
// Símbolo do elemento da carta, no canto de baixo.
export const elHTML=c=>c.el?`<i class="el" style="--el:${ELEMENTS[c.el][1]}" title="${ELEMENTS[c.el][0]}">${ELEMENTS[c.el][2]}</i>`:'';
function cardHTML(id,attrs,extra=''){const c=CARDS[id];return `<div class="cd r${c.rar||0} ${c.t}${extra}" ${attrs}><b class="cn">${c.n}</b>${c.t=='skill'?`<i class="cc">${cardCost(id)}</i>`:''}<span class="ci">${c.ic}</span>${elHTML(c)}`+(c.t=='skill'?`<small class="cx">${c.desc}</small><small class="cr">${cardCooldown(id)?'↻ '+cardCooldown(id)+' turno'+(cardCooldown(id)>1?'s':''):'todo turno'}</small>`:`<small class="tier">${TIER_NAME[c.tier]||''}</small><small class="pr">+ ${c.pro}</small><small class="cv">− ${c.con}</small>`)+`</div>`}
export function renderDeck(){const el=$('#deckMini'),body=$('#deckBody');if(!el)return;const combat=G.es.length>0,h=G.h;
 const slots=skillSlots(),sub=SUBS[h.sub],lock=spriteURL('cadeado');
 let mini='';for(let i=0;i<4;i++){if(i>=slots){mini+=`<span class="mc lock" title="Abre com a subclasse"><img src="${lock}" alt=""><b>SUB</b></span>`;continue}const id=G.hand.skills[i];mini+=id?`<button class="mc${G.cardSel==i&&G.skillPreview?' sel':''}${combat&&(G.used[id]||G.cd[id]>0)?' used':h.mp<cardCost(id)?' bad':''}" data-act="tap" data-i="${i}" aria-label="${CARDS[id].n}, custo ${cardCost(id)}${combat&&G.used[id]?', já usada neste turno':combat&&G.cd[id]>0?`, volta em ${G.cd[id]} turno${G.cd[id]>1?'s':''}`:''}"><em>${CARDS[id].ic}</em>${combat&&!G.used[id]&&G.cd[id]>0?`<b class="cdn">${G.cd[id]}</b>`:`<b>${cardCost(id)}</b>`}</button>`:'<span class="mc empty"></span>'}
 for(let i=0;i<2;i++){const id=G.hand.equips[i];mini+=id?`<span class="mc eqm" title="${CARDS[id].n}"><em>${CARDS[id].ic}</em></span>`:'<span class="mc empty eq"></span>'}
 const coll=G.own.filter(id=>!G.hand.skills.includes(id)&&!G.hand.equips.includes(id));
 const html=mini+'|'+(isOpen()||peek?`<div class="dkh"><b>Baralho</b><small>MP ${h.mp}/${h.maxMp} · cheia a cada turno</small></div>${sub?`<div class="dksub"><img src="${spriteURL(sub.emb)}" alt=""><span><b>${sub.n}</b> · ${sub.passive.n}: ${sub.passive.desc}</span></div>`:''}<div class="dks">Mão · ações (↻ = turnos até poder usar de novo)</div><div class="row${slots>3?' four':''}">${[0,1,2,3].map(i=>i>=slots?`<div class="cd empty lock"><img src="${lock}" alt=""><b>SUB</b><small>Abre com a subclasse, no nível ${CONFIG_LEVEL.subLevel}.</small></div>`:G.hand.skills[i]?cardHTML(G.hand.skills[i],`data-act="${combat?'tap':'rm'}" data-k="s" data-i="${i}"`,G.cardSel==i&&G.skillPreview?' sel':''):'<div class="cd empty">vazio</div>').join('')}</div><div class="dks">Mão · equipamentos (duram até o fim do ${G.mode=='historia'?'arco':'andar'})</div><div class="row">${[0,1].map(i=>G.hand.equips[i]?cardHTML(G.hand.equips[i],`data-act="rm" data-k="e" data-i="${i}"`):'<div class="cd empty">vazio</div>').join('')}</div><div class="dks">Coleção</div><div class="row">${coll.length?coll.map(id=>cardHTML(id,`data-act="eq" data-id="${id}"`)).join(''):'<small class="dkn">Nenhuma carta guardada.</small>'}</div><small class="dkn">${combat?'Em combate: toque numa carta de ação para ver o alcance e de novo para usar.':'Toque numa carta da mão para devolvê-la, ou na coleção para equipar.'}</small>`:'');
 if(html===deckCache)return;deckCache=html;const parts=html.split('|');el.innerHTML=parts[0];body.innerHTML=parts.slice(1).join('|')}
// Arrasto pela barra: a gaveta acompanha o dedo; ao soltar, abre se foi puxada para cima e fecha se foi para baixo.
let drag=null,dragged=0;
handle.addEventListener('pointerdown',e=>{if(!G||e.button)return;drag={id:e.pointerId,y:e.clientY,open:isOpen(),on:false,off:0,dy:0}});
addEventListener('pointermove',e=>{if(!drag||e.pointerId!=drag.id)return;const dy=e.clientY-drag.y;
 if(!drag.on){if(Math.abs(dy)<8)return;drag.on=true;if(!drag.open){peek=true;deckCache='';renderDeck()}
  drag.off=Math.max(0,deckEl.offsetHeight-handle.offsetHeight-(parseFloat(getComputedStyle(deckEl).paddingBottom)||0));deckEl.style.transition='none'}
 drag.dy=dy;deckEl.style.transform=`translateY(${Math.max(0,Math.min(drag.off,(drag.open?0:drag.off)+dy))}px)`});
function endDrag(e){if(!drag||e.pointerId!=drag.id)return;const d=drag;drag=null;if(!d.on)return;
 dragged=Date.now();deckEl.style.transition='';deckEl.style.transform='';peek=false;setDeck(d.dy<-24?true:d.dy>24?false:d.open)}
addEventListener('pointerup',endDrag);addEventListener('pointercancel',endDrag);
// Toque: carta pequena ou carta da gaveta age; o resto da barra (e o X) abre e fecha. Em combate, escolher uma carta
// de ação com a gaveta aberta fecha a gaveta, para o alcance aparecer no tabuleiro.
deckEl.addEventListener('click',e=>{if(!G||Date.now()-dragged<350)return;const a=e.target.closest('[data-act]');
 if(a){const act=a.dataset.act,i=+a.dataset.i;
  if(act=='tap'){tapCard(i);if(isOpen()&&G.es.length)setDeck(false)}else if(act=='rm')deckRemove(a.dataset.k,i);else if(act=='eq')deckEquip(a.dataset.id);return}
 if(e.target.closest('#deckHandle'))toggleDeck()});
shade.addEventListener('click',()=>setDeck(false));
