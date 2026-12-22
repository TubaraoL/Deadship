// Utilidades sem estado: seletor de elementos, sorteio, espera, limites e distância.

export const $=s=>document.querySelector(s);
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const rnd=n=>Math.floor(Math.random()*n);
export const sleep=t=>new Promise(r=>setTimeout(r,t));
export const man=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
export const now=()=>performance.now();
