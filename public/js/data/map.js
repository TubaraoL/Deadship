// Constantes do mapa: grade de salas, direções, nomes das seções e cores do piso.

export const TPL=[[0,1,1,1,1,0],[1,1,1,1,1,1],[0,1,1,1,1,0]];
export const DIRS=[[-1,0,0,5,'◀'],[1,0,15,5,'▶'],[0,-1,7,0,'▲'],[0,1,7,11,'▼']];
export const ANC={w:[1,5],e:[14,5],n:[7,1],s:[7,10]};
export const SIDE={'1,0':'w','-1,0':'e','0,-1':'s','0,1':'n'};
export const SECN=['Proa','Meio','Popa'];
export const RN={start:'Entrada',fight:'Combate',double:'Sala dupla',shop:'Loja',rest:'Redes',boss:'Cabine do Capitão',mini:'Guardião'};
export const FLR=[['#7d5a36','#6f4f2f'],['#6a4c3a','#5e4232'],['#7a2f3a','#6a2630']];
