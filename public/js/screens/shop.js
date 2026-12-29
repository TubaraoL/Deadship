// Loja, redes de descanso e a janela de equipamentos.
import { itemIconHTML, spriteURL } from '../art/canvas.js';
import { CONFIG_ARCADE, CONFIG_LOOT } from '../config.js';
import { CLASSES } from '../data/classes.js';
import { HP_POTION, ITEM_BY_NAME, MP_POTION, RUM, SLN, SLN_PLURAL, SLOTS, fxHTML, itemFits, mdesc } from '../data/items.js';
import { rollShopItems } from '../loot.js';
import { saveRun } from '../save.js';
import { R } from './hud.js';
import { petRest } from '../pet.js';
import { snd } from '../sound.js';
import { G, L, placeOf, placeText, syncMana } from '../state.js';
import { movOwed } from '../cards.js';
import { gearMax } from '../util.js';
import { toast } from './deck.js';
import { newFloor, reefWith } from '../weapons.js';

// A loja sorteia 4 itens iniciais ou intermediários que o jogador ainda não tem, mais as poções e o rum.
export function interact(o){const r=G.rooms[G.cur];
if(o.k=='retrato'){snd('retrato');G.modal='<div class="gbBox"><p>Uma imagem do CAPITÃO!! Preso em um objeto mágico</p></div><button onclick="G.modal=null;R()">Fechar</button>';return R()} // texto do autor
if(o.k=='cama'){const on=Object.values(G.h.eq).filter(Boolean);snd('vila-cama');G.modal=`<h2>Uma cama no meio do pesadelo</h2><p>Se você deitar aqui, acorda em casa. O pesadelo acaba, e o que você está vestindo vai junto para o baú.</p>${on.length?`<p>${on.map(it=>itemIconHTML(it)+it.n).join('<br>')}</p>`:'<p><small>Você não está vestindo nada.</small></p>'}<p><small>O que está na mochila fica. Dá para trocar o equipamento antes de deitar.</small></p><button onclick="wake()">Acordar</button><button onclick="G.modal=null;R()">Ainda não</button>`;return R()}
if(o.k=='escada'){snd('ui-confirma');G.modal=`<h2>A escada continua</h2><p>O andar ${G.cy+2} é mais fundo que tudo até aqui. O próximo lugar seguro fica ${CONFIG_ARCADE.safeEvery} andares adiante.</p><button onclick="loop()">Subir para o andar ${G.cy+2}</button><button onclick="G.modal=null;R()">Ainda não</button>`;return R()}
if(o.k=='mer'){if(!r.stock)r.stock=rollShopItems(r,4).concat([HP_POTION,MP_POTION,RUM]);G.stock=r.stock;snd(placeOf()==2?'loja-ilha':'loja-navio');shop()}
else if(!r.used){r.used=1;G.penaSpent=false;newFloor(true);petRest();snd(placeOf()==2?'descansa-fogueira':'descansa-rede');snd('cura',{delay:.35});G.h.hp=Math.min(G.h.max,G.h.hp+Math.ceil(G.h.max*.6));L(placeText().rested);saveRun();R()}
else{snd('ui-negado');const m=placeText().restUsed;if(G.log[G.log.length-1]!==m)L(m);R()}}
const fullDesc=it=>mdesc(it)+(it.sl?fxHTML(it):'');
// Item de outra classe só existe em viagens começadas antes da regra: dá para vender, não para equipar nem comprar.
const onlyFor=it=>it.sl&&!itemFits(it,G.h)?`só para ${CLASSES[ITEM_BY_NAME[it.n].cls].n}`:'';
export function shop(){G.modal=`<h2>${placeText().shop}<br>Dobrões: ${G.gold}</h2><p><small>Poções de vida e mana, armas, armaduras, amuletos e botas.</small></p>`+G.stock.map((it,i)=>it?`<button onclick="buy(${i})" ${G.gold<it.p||onlyFor(it)?'disabled':''}>${it.sl?itemIconHTML(it):it.sp?`<img class="ico" src="${spriteURL(it.sp)}" alt="">`:it.ic+' '}${it.n} · ${it.p} dobrões<br><small>${it.potion=='hp'?'Poção de PV · cura 40% da vida máxima':it.potion=='mp'?`Poção de MP · +${it.restore} MP num turno, sem encerrá-lo`:it.heal?'Consumível · cura 40% da vida':SLN[it.sl]+' · '+fullDesc(it)+(onlyFor(it)?' · '+onlyFor(it):'')}</small></button>`:'').join('')+`<button onclick="sellList()">Vender itens</button><button onclick="G.back=shop;eq()">Equipamentos</button><button onclick="G.modal=null;R()">Seguir viagem</button>`;R()}
export function buy(i){const it=G.stock[i];if(!it||G.gold<it.p||onlyFor(it))return;snd('compra');G.gold-=it.p;if(it.potion)G.pots[it.potion]++;else if(it.heal)G.h.hp=Math.min(G.h.max,G.h.hp+Math.ceil(G.h.max*.4));else G.inv.push(it);G.stock[i]=null;saveRun();shop()}
// Venda: a loja paga uma parte do preço pelos itens da mochila (os equipados não entram). O item vendido vai para a
// prateleira desta loja pelo preço cheio: dá para recomprar, e por estar na loja ele não volta a cair no chão.
const sellPrice=it=>Math.max(1,Math.floor((it.p||0)*CONFIG_LOOT.sellPct/100));
export function sellList(){G.modal=`<h2>Vender itens<br>Dobrões: ${G.gold}</h2><p><small>${placeText().seller} paga ${CONFIG_LOOT.sellPct}% do preço. O item vendido fica na prateleira desta loja, pelo preço cheio. Itens equipados não aparecem aqui.</small></p>`+(G.inv.length?G.inv.map((it,j)=>`<button onclick="sell(${j})">${itemIconHTML(it)}${it.n} · +${sellPrice(it)} dobrões<br><small>${SLN[it.sl]} · ${fullDesc(it)}</small></button>`).join(''):'<p><small>A mochila está vazia.</small></p>')+`<button onclick="shop()">Voltar à loja</button>`;R()}
export function sell(j){const it=G.inv[j];if(!it)return;snd('vende');G.inv.splice(j,1);G.gold+=sellPrice(it);G.stock.push(it);L(`Vendido: ${it.n} por ${sellPrice(it)} dobrões.`);saveRun();sellList()}
// Aplica (s=1) ou retira (s=-1) os efeitos de um item no herói. A vida máxima leva junto a vida atual (gearMax).
export function app(u,m,s){for(const k in m){if(k=='max')gearMax(u,m[k]*s);else u[k]=(u[k]||0)+m[k]*s}}
// Equipamentos: quatro espaços (arma, armadura, amuleto e bota) e a mochila agrupada por tipo. Tocar num espaço ocupado desequipa.
export function eq(){const h=G.h,fight=G.es.length>0,off=fight?' disabled':'';
 const slot=sl=>{const it=h.eq[sl];return it?`<button class="slot"${off} onclick="unq('${sl}')"><small>${SLN[sl]}</small>${itemIconHTML(it)}<b>${it.n}</b><small>${fullDesc(it)}</small>${fight?'':`<small>${onlyFor(it)?'se tirar, não volta':'toque para tirar'}</small>`}</button>`:`<div class="slot empty"><small>${SLN[sl]}</small><span>vazio</span></div>`};
 const bag=SLOTS.map(sl=>{const list=G.inv.map((it,j)=>[it,j]).filter(([it])=>it.sl==sl);return list.length?`<h3>${SLN_PLURAL[sl]}</h3>`+list.map(([it,j])=>`<div class="eqh">${itemIconHTML(it)}<b>${it.n}</b> <small>${fullDesc(it)}</small><br><button${onlyFor(it)?' disabled':off} onclick="eqp(${j})">${onlyFor(it)?onlyFor(it)[0].toUpperCase()+onlyFor(it).slice(1):'Equipar'}</button></div>`).join(''):''}).join('');
 G.modal=`<h2>Equipamentos</h2>${fight?'<p><small>Em combate você só pode olhar. Troque depois de limpar a sala.</small></p>':''}<div class="eqh"><b>${h.n}</b> · ATQ ${Math.floor(h.atk)} · Vida ${h.max} · RED ${h.red} · MOV ${h.mov} · MP ${h.maxMp}</div><div class="slots">${SLOTS.map(slot).join('')}</div><h2>Mochila</h2>${bag||'<small>Vazia.</small>'}<button onclick="G.back()">Voltar</button>`;R()}
// Trocar item só fora de combate, como as cartas. Também não sai a bota cujo movimento paga a penitência de uma carta.
function stuck(lost){if(G.es.length){toast('Equipamentos','Só dá para trocar itens fora de combate.');return true}
 const owes=movOwed(lost);if(owes)toast('Equipamentos',`É o movimento deste item que paga a carta ${owes}. Devolva ${owes} antes.`);return !!owes}
export function eqp(j){const h=G.h,now=G.inv[j];if(!now||onlyFor(now)||stuck(((h.eq[now.sl]||{m:{}}).m.mov||0)-(now.m.mov||0)))return;const it=G.inv.splice(j,1)[0],old=h.eq[it.sl];if(old){app(h,old.m,-1);reefWith(old,-1);G.inv.push(old)}app(h,it.m,1);reefWith(it,1);h.eq[it.sl]=it;snd({w:'equipa-arma',a:'equipa-armadura',t:'equipa-amuleto',b:'equipa-bota'}[it.sl]);syncMana();saveRun();eq()}
export function unq(sl){const h=G.h,it=h.eq[sl];if(!it||stuck(it.m.mov||0))return;app(h,it.m,-1);reefWith(it,-1);delete h.eq[sl];snd('desequipa');G.inv.push(it);syncMana();saveRun();eq()}
