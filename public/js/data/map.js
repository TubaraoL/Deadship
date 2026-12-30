// Constantes do mapa: grade de salas, direções e nomes das seções. As cores do tabuleiro ficam em theme.js.

export const TPL=[[0,1,1,1,1,0],[1,1,1,1,1,1],[0,1,1,1,1,0]];
export const DIRS=[[-1,0,0,5,'◀'],[1,0,15,5,'▶'],[0,-1,7,0,'▲'],[0,1,7,11,'▼']];
export const ANC={w:[1,5],e:[14,5],n:[7,1],s:[7,10]};
export const SIDE={'1,0':'w','-1,0':'e','0,-1':'s','0,1':'n'};
export const SECN=['Proa','Meio','Popa'];
export const RN={start:'Entrada',fight:'Combate',double:'Sala dupla',shop:'Loja',rest:'Redes',boss:'Cabine do Capitão',mini:'Guardião',safe:'Andar seguro'};
// Nomes e falas que mudam com o lugar: 1 = o navio, 2 = a ilha.
export const PLACE_TEXT={
 1:{sec:SECN,rooms:RN,gate:'A porta da popa se destrancou!',goal:'o caminho até o CAPITÃO!! Vesbend está aberto',shop:'Loja da Lojista Espectral',seller:'A lojista',rest:'Redes',rested:'Você descansa nas redes: +60% de vida.',restUsed:'As redes já foram usadas.',fall:'foi arrastado para o fundo do mar',fallBoth:'foram arrastados para o fundo do mar',whole:'o navio inteiro',renew:'o navio se refaz'},
 2:{sec:['Praia','Mata','Santuário'],rooms:{...RN,rest:'Fogueira',boss:'Santuário'},gate:'O caminho do santuário se abriu!',goal:'o caminho até o santuário está aberto',shop:'Loja do Mascate da Mata',seller:'O mascate',rest:'Fogueira',rested:'Você descansa junto à fogueira: +60% de vida.',restUsed:'A fogueira já se apagou.',fall:'caiu entre as chamas da ilha',fallBoth:'caíram entre as chamas da ilha',whole:'a ilha inteira',renew:'a mata volta a arder'}
};
