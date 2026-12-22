// Loja, redes de descanso e a janela de equipamentos.
import { HP_POTION, ITEMS, MP_POTION, RUM, SLN, mdesc } from '../data/items.js';
import { saveRun } from '../save.js';
import { R } from './hud.js';
import { G, L } from '../state.js';

export function interact(o){const r=G.rooms[G.cur];
if(o.k=='mer'){if(!r.stock)r.stock=[...ITEMS].sort(()=>Math.random()-.5).slice(0,4).concat([HP_POTION,MP_POTION,RUM]);G.stock=r.stock;shop()}
else if(!r.used){r.used=1;G.h.hp=Math.min(G.h.max,G.h.hp+Math.ceil(G.h.max*.6));L('Você descansa nas redes: +60% de vida.');saveRun();R()}
else{const m='As redes já foram usadas.';if(G.log[G.log.length-1]!==m)L(m);R()}}
export function shop(){G.modal=`<h2>Loja da Lojista Espectral<br>Dobrões: ${G.gold}</h2><p><small>Poções de vida e mana, armas, armaduras e amuletos.</small></p>`+G.stock.map((it,i)=>it?`<button onclick="buy(${i})" ${G.gold<it.p?'disabled':''}>${it.ic} ${it.n} · ${it.p} dobrões<br><small>${it.potion=='hp'?'Poção de PV · cura 40% da vida máxima':it.potion=='mp'?'Poção de MP · recupera 3 MP':it.heal?'Consumível · cura 40% da vida':SLN[it.sl]+' · '+mdesc(it)}</small></button>`:'').join('')+`<button onclick="G.back=shop;eq()">Equipamentos</button><button onclick="G.modal=null;R()">Seguir viagem</button>`;R()}
export function buy(i){const it=G.stock[i];if(!it||G.gold<it.p)return;G.gold-=it.p;if(it.potion)G.pots[it.potion]++;else if(it.heal)G.h.hp=Math.min(G.h.max,G.h.hp+Math.ceil(G.h.max*.4));else G.inv.push(it);G.stock[i]=null;saveRun();shop()}
export function app(u,m,s){for(const k in m){u[k]=(u[k]||0)+m[k]*s;if(k=='max')u.hp=s>0?u.hp+m[k]:Math.max(1,Math.min(u.hp,u.max))}}
export function eq(){const h=G.h;G.modal=`<h2>Equipamentos</h2><div class="eqh"><b>${h.n}</b> · ATQ ${h.atk} · Vida ${h.max} · RED ${h.red}<br>`+['w','a','t'].map(sl=>h.eq[sl]?`<button onclick="unq('${sl}')">${h.eq[sl].ic} ${h.eq[sl].n} ✕</button>`:`<small>${SLN[sl]}: vazio</small> `).join(' ')+`</div><h2>Mochila</h2>`+
(G.inv.length?G.inv.map((it,j)=>`<div class="eqh">${it.ic} <b>${it.n}</b> <small>${SLN[it.sl]} · ${mdesc(it)}</small><br><button onclick="eqp(${j})">Equipar</button></div>`).join(''):'<small>Vazia.</small>')+`<button onclick="G.back()">Voltar</button>`;R()}
export function eqp(j){const h=G.h,it=G.inv.splice(j,1)[0],old=h.eq[it.sl];if(old){app(h,old.m,-1);G.inv.push(old)}app(h,it.m,1);h.eq[it.sl]=it;saveRun();eq()}
export function unq(sl){const h=G.h,it=h.eq[sl];app(h,it.m,-1);delete h.eq[sl];G.inv.push(it);saveRun();eq()}
