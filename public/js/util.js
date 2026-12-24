// Utilidades sem estado: seletor de elementos, sorteio, espera, limites e distância.

export const $=s=>document.querySelector(s);
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const rnd=n=>Math.floor(Math.random()*n);
export const sleep=t=>new Promise(r=>setTimeout(r,t));
// Uma unidade ocupa um quadrado de `size` casas de lado (a Fênix, 2; todo o resto, 1); (x, y) é a casa de cima à esquerda.
export const sizeOf=u=>u.size||1;
const gap=(a,sa,b,sb)=>a>b+sb-1?a-(b+sb-1):b>a+sa-1?b-(a+sa-1):0;
// Distância em casas entre duas unidades, contando a partir da casa mais próxima de cada uma (0 = sobrepostas, 1 = encostadas).
export const man=(a,b)=>gap(a.x,sizeOf(a),b.x,sizeOf(b))+gap(a.y,sizeOf(a),b.y,sizeOf(b));
// A unidade ocupa a casa (x, y)?
export const covers=(u,x,y)=>x>=u.x&&x<u.x+sizeOf(u)&&y>=u.y&&y<u.y+sizeOf(u);
// Direção de `a` para a casa mais próxima de `b`: cada eixo vale −1, 0 ou 1.
export const toward=(a,b)=>{const d=(p,sp,q,sq)=>p+sp-1<q?1:p>q+sq-1?-1:0;return[d(a.x,sizeOf(a),b.x,sizeOf(b)),d(a.y,sizeOf(a),b.y,sizeOf(b))]};
// Meio da unidade num eixo ('x' ou 'y'), em casas: é para onde vão os projéteis e os efeitos.
export const mid=(u,k)=>u[k]+(sizeOf(u)-1)/2;
export const now=()=>performance.now();
// Vida (`hp`, `max`) ou mana (`mp`, `maxMp`) que um item ou carta de equipamento dá ou tira. O valor atual acompanha o máximo nos dois
// sentidos, para pôr e tirar não curar nem gastar nada. A vida nunca cai abaixo de 1: o que não deu para tirar fica anotado em
// h.owe e é descontado na próxima vez que o máximo subir (com a vida ou a mana cheia, a dívida some).
export function gearMax(h,cur,max,v){const low=cur=='hp'?1:0,owe=h.owe||(h.owe={hp:0,mp:0});if(h[cur]>=h[max])owe[cur]=0;h[max]=Math.max(1,h[max]+v);
 if(v>0){const pay=Math.min(owe[cur],v);owe[cur]-=pay;h[cur]+=v-pay}else{const can=Math.max(0,Math.min(-v,h[cur]-low));h[cur]-=can;owe[cur]+=-v-can}
 h[cur]=Math.max(low,Math.min(h[cur],h[max]))}
