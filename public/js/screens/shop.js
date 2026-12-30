// Loja, redes de descanso e o que muda no herói ao vestir ou tirar um item.
import { itemIconHTML } from '../art/canvas.js';
import { CONFIG_ARCADE, CONFIG_LOOT } from '../config.js';
import { CLASSES } from '../data/classes.js';
import { HP_POTION, ITEM_BY_NAME, MP_POTION, RUM, itemFits } from '../data/items.js';
import { isPC } from '../device.js';
import { rollShopItems } from '../loot.js';
import { saveRun } from '../save.js';
import { R } from './hud.js';
import { petRest } from '../pet.js';
import { snd } from '../sound.js';
import { G, L, placeOf, placeText, syncMana } from '../state.js';
import { movOwed } from '../cards.js';
import { $, gearMax } from '../util.js';
import { page } from './carousel.js';
import { toast } from './deck.js';
import { eq } from './equip.js';
import { COIN, diffHTML, pieceHTML, sheetHTML } from './shelf.js';
import { restUsed } from '../party.js';
import { want } from '../trip.js';
import { newFloor, reefWith } from '../weapons.js';
import { routed, tapped } from '../wire.js';

// A loja sorteia 4 itens iniciais ou intermediários que o jogador ainda não tem, mais as poções e o rum.
export function interact(o){const r=G.rooms[G.cur],far=G.party&&G.who!==G.me; // `far`: quem encostou é o parceiro, e a janela é no aparelho dele
if(G.party){if(o.k=='mer'&&!(r.stocks||=[null,null])[G.who])r.stocks[G.who]=goodsFor(r);if(o.k=='escada')return want('sobe');if(far&&o.k!='rede'){tapped('abre',o.k);return R()}}
if(o.k=='retrato'){snd('retrato');G.modal='<div class="gbBox"><p>Uma imagem do CAPITÃO!! Preso em um objeto mágico</p></div><button onclick="G.modal=null;R()">Fechar</button>';return R()} // texto do autor
if(o.k=='cama'){const on=Object.values(G.h.eq).filter(Boolean);snd('vila-cama');G.modal=`<h2>Uma cama no meio do pesadelo</h2><p>${G.party?'Se vocês deitarem aqui, os dois acordam, cada um na sua casa.':'Se você deitar aqui, acorda em casa.'} O pesadelo acaba, e o que você está vestindo vai junto para o baú.</p>${on.length?`<p>${on.map(it=>itemIconHTML(it)+it.n).join('<br>')}</p>`:'<p><small>Você não está vestindo nada.</small></p>'}<p><small>O que está na mochila fica. Dá para trocar o equipamento antes de deitar.</small></p><button onclick="wake()">${G.party?'Acordar os dois':'Acordar'}</button><button onclick="G.modal=null;R()">Ainda não</button>`;return R()}
if(o.k=='escada'){snd('ui-confirma');G.modal=`<h2>A escada continua</h2><p>O andar ${G.cy+2} é mais fundo que tudo até aqui. O próximo lugar seguro fica ${CONFIG_ARCADE.safeEvery} andares adiante.</p><button onclick="loop()">Subir para o andar ${G.cy+2}</button><button onclick="G.modal=null;R()">Ainda não</button>`;return R()}
if(o.k=='mer'){if(!G.party){if(!r.stock)r.stock=goodsFor(r);G.stock=r.stock}snd(placeOf()==2?'loja-ilha':'loja-navio');shop()}
else if(!restUsed(r)){if(G.party)(r.rested||=[0,0])[G.who]=1;else r.used=1;G.penaSpent=false;newFloor(true);petRest();snd(placeOf()==2?'descansa-fogueira':'descansa-rede');snd('cura',{delay:.35});G.h.hp=Math.min(G.h.max,G.h.hp+Math.ceil(G.h.max*.6));L(placeText().rested);saveRun();R()}
else{snd('ui-negado');const m=placeText().restUsed;if(G.log[G.log.length-1]!==m)L(m);R()}}
const goodsFor=r=>rollShopItems(r,4).concat([HP_POTION,MP_POTION,RUM]);
// Item de outra classe só existe em viagens começadas antes da regra: dá para vender, não para equipar nem comprar.
export const onlyFor=it=>it.sl&&!itemFits(it,G.h)?`só para ${CLASSES[ITEM_BY_NAME[it.n].cls].n}`:'';

// ---- a loja: uma prateleira para comprar e outra para vender, com a ficha e os botões sempre à vista ----
let mode='compra',sel=null;
const stock=()=>G.party?G.rooms[G.cur].stocks[G.who]:G.stock; // em dupla, cada um tem a sua prateleira
const goods=()=>mode=='compra'?stock():G.inv,cant=it=>mode=='compra'&&(G.gold<it.p||onlyFor(it));
export function shop(){mode='compra';sel=null;shelf()}
function shelf(){G.modal=shopPage;R()}
const about=it=>it.potion=='hp'?'Cura 40% da vida máxima.':it.potion=='mp'?`Dá ${it.restore} de mana num turno, sem encerrá-lo.`:it.heal?'Cura 40% da vida, na hora da compra.':'';
function shopPage(){const list=goods(),it=sel==null?null:list[sel],price=x=>mode=='compra'?x.p:sellPrice(x),old=$('#m .shelf'),top=old&&old.dataset.mode==mode?old.scrollTop:0;
 const el=page('shopPage',`<header><h2>${placeText().shop}</h2><small class="purse">${COIN} ${G.gold}</small></header><nav><button type="button" data-tab="compra" data-sound="ui-aba" class="${mode=='compra'?'on':''}">Comprar</button><button type="button" data-tab="venda" data-sound="ui-aba" class="${mode=='venda'?'on':''}">Vender <i>${G.inv.length}</i></button></nav>
<div class="shelf" data-mode="${mode}">${list.map((x,i)=>x?pieceHTML(x,i,{on:i===sel,dim:cant(x),tag:COIN+(mode=='venda'?'+':'')+price(x)}):'<span class="piece gone">vendido</span>').join('')||'<p class="none">A mochila está vazia.</p>'}</div>
<section>${it?sheetHTML(it,about(it),it.sl?onlyFor(it)?`<small class="diff dn">${onlyFor(it)}</small>`:diffHTML(it):''):`<p class="none">${mode=='compra'?`${isPC()?'Clique':'Toque'} num item para ver o que ele faz.`:`${placeText().seller} paga ${CONFIG_LOOT.sellPct}% do preço. O item vendido fica na prateleira, pelo preço cheio. O que você está usando não aparece aqui.`}</p>`}</section>
<footer><button type="button" class="prim" data-a="deal" data-quiet${!it||cant(it)?' disabled':''}>${mode=='compra'?'Comprar':'Vender'}${it?` ${COIN}${price(it)}`:''}</button><button type="button" data-a="equip">Equip</button><button type="button" data-a="close">Sair</button></footer>`);
 el.querySelector('.shelf').scrollTop=top;
 el.onclick=e=>{const a=e.target.closest('[data-a]'),t=e.target.closest('[data-tab]'),p=e.target.closest('[data-i]');
  if(t){mode=t.dataset.tab;sel=null;return R()}if(p){sel=+p.dataset.i;return R()}if(!a)return;const k=a.dataset.a;
  if(k=='close'){G.modal=null;return R()}if(k=='equip'){G.back=shelf;return eq()}(mode=='compra'?buy:sell)(sel)}}
const unpick=()=>{if(!G.party||G.who===G.me)sel=null};
export function buy(i){const it=stock()[i];if(!it||G.gold<it.p||onlyFor(it))return;if(routed('compra',i)){unpick();return R()}snd('compra');G.gold-=it.p;if(it.potion)G.pots[it.potion]++;else if(it.heal)G.h.hp=Math.min(G.h.max,G.h.hp+Math.ceil(G.h.max*.4));else G.inv.push(it);stock()[i]=null;unpick();saveRun();R()}
// Venda: a loja paga uma parte do preço pelos itens da mochila (os equipados não entram). O item vendido vai para a
// prateleira desta loja pelo preço cheio: dá para recomprar, e por estar na loja ele não volta a cair no chão.
const sellPrice=it=>Math.max(1,Math.floor((it.p||0)*CONFIG_LOOT.sellPct/100));
export function sell(j){const it=G.inv[j];if(!it)return;if(routed('vende',j)){unpick();return R()}snd('vende');G.inv.splice(j,1);G.gold+=sellPrice(it);stock().push(it);L(`Vendido: ${it.n} por ${sellPrice(it)} dobrões.`);unpick();saveRun();R()}

// ---- vestir e tirar (a tela é screens/equip.js) ----
// Aplica (s=1) ou retira (s=-1) os efeitos de um item no herói. A vida máxima leva junto a vida atual (gearMax).
export function app(u,m,s){for(const k in m){if(k=='max')gearMax(u,m[k]*s);else u[k]=(u[k]||0)+m[k]*s}}
// Trocar item só fora de combate, como as cartas. Também não sai a bota cujo movimento paga a penitência de uma carta.
function stuck(lost){if(G.es.length){toast('Equipamentos','Só dá para trocar itens fora de combate.');return true}
 const owes=movOwed(lost);if(owes)toast('Equipamentos',`É o movimento deste item que paga a carta ${owes}. Devolva ${owes} antes.`);return !!owes}
export function eqp(j){const h=G.h,now=G.inv[j];if(!now||onlyFor(now)||stuck(((h.eq[now.sl]||{m:{}}).m.mov||0)-(now.m.mov||0))||routed('veste',j))return;const it=G.inv.splice(j,1)[0],old=h.eq[it.sl];if(old){app(h,old.m,-1);reefWith(old,-1);G.inv.push(old)}app(h,it.m,1);reefWith(it,1);h.eq[it.sl]=it;snd({w:'equipa-arma',a:'equipa-armadura',t:'equipa-amuleto',b:'equipa-bota'}[it.sl]);syncMana();saveRun();R()}
export function unq(sl){const h=G.h,it=h.eq[sl];if(!it||stuck(it.m.mov||0)||routed('tira',sl))return;app(h,it.m,-1);reefWith(it,-1);delete h.eq[sl];snd('desequipa');G.inv.push(it);syncMana();saveRun();R()}
