// Sequências de cenas e os textos delas. As imagens e os quadros de cada cena estão em scene-list.js (gerado).
// Cada passo mostra uma cena. Com `text`, as falas aparecem na caixa de texto, uma por toque; {nick} vira o Nick do jogador.
// `who` é o nome de quem fala, mostrado numa etiqueta sobre a caixa.
// Sem `text`, a cena toca uma vez, espera SCENE_HOLD e segue sozinha.
export const SEQUENCES={
 // Primeira visita à vila (Fase 8): os sonhos, a conversa com a Setealém e a chegada ao porto com os amigos.
 abertura:[
  {scene:'abertura-1',text:['Cem anos se passaram.','Então vieram os sonhos: um navio na névoa, noite após noite...']},
  {scene:'abertura-2',text:['...e um pirata chamando o seu nome.','«{nick}...»']}
 ],
 maga:[{scene:'abertura-4',who:'Setealém',text:['«Um navio fantasma foi visto perto do porto. O mesmo dos seus sonhos.»','«Há cem anos ele procura quem responda ao chamado.»']}],
 porto:[{scene:'abertura-5',text:['Vocês cruzam a Floresta de Xarompson e chegam ao porto.','O navio está lá. Esperando por você.']}],
 // Caiu na História: o amuleto da Setealém traz o herói de volta.
 amuleto:[{scene:'amuleto',text:['O escuro se fecha...','...e o amuleto da Setealém acende.']}],
 'mini-midna':[{scene:'entrada-midna'}],
 'mini-nayru':[{scene:'entrada-nayru'}],
 'mini-luna':[{scene:'entrada-luna'}],
 // As minibosses XABLAU!! do Arco 2, na mata.
 'mini-midnaX':[{scene:'entrada-midna-xablau'}],
 'mini-nayruX':[{scene:'entrada-nayru-xablau'}],
 'mini-lunaX':[{scene:'entrada-luna-xablau'}],
 chefe:[
  {scene:'vesbend-1',who:'???',text:['«Cem anos... e enfim alguém atende ao meu chamado.»']},
  {scene:'vesbend-2',who:'CAPITÃO!! Vesbend',text:['«Bem-vindo a bordo, {nick}. Do meu navio, ninguém sai.»']}
 ],
 // A chefe da ilha (Fase 5B): a entrada, com a transformação, e as duas cenas do primeiro Selo da luta.
 fenix:[
  {scene:'fenix-1',who:'Feiticeira Minsay',text:['«Então foi você quem feriu o meu CAPITÃO!!.»','«Ele ainda respira. E você não vai terminar o que começou.»']},
  {scene:'fenix-2',who:'Minsay, a Fênix',text:['«Queime comigo, {nick}.»']}
 ],
 'selo-rompido':[{scene:'selo-rompido',text:['O selo se rompe, e uma pena cai aos seus pés.','Ainda quente. Ainda viva.']}],
 'selo-resiste':[{scene:'selo-resiste',text:['Uma pena se solta... e vira cinza antes de tocar o chão.']}],
 // Escolha da subclasse, no nível 9: uma cena curta e sem fala para cada uma.
 'sub-barbaro':[{scene:'sub-barbaro'}],
 'sub-templario':[{scene:'sub-templario'}],
 'sub-cacador':[{scene:'sub-cacador'}],
 'sub-patrulheiro':[{scene:'sub-patrulheiro'}],
 'sub-fogo':[{scene:'sub-fogo'}],
 'sub-gelo':[{scene:'sub-gelo'}],
 // Do Arco 1 para o Arco 2: vai tocar no botão "Seguir para a ilha" (Fase 5A).
 ilha:[
  {scene:'ilha-1',text:['Um portal se abre sob o CAPITÃO!! e o leva antes do golpe final.']},
  {scene:'ilha-2',text:['Sem ninguém no leme, o navio encalha numa ilha que não está em mapa nenhum.']},
  {scene:'ilha-3',text:['Você desce à praia. A mata está verde, e quieta demais.']},
  {scene:'ilha-4',text:['Então, lá no fundo, alguma coisa acende.']}
 ],
 // Quem escolhe voltar à vila no fim do Arco 1, e depois a primeira ida à ilha no barquinho.
 volta:[
  {scene:'ilha-1',text:['Um portal se abre sob o CAPITÃO!! e o leva antes do golpe final.']},
  {scene:'ilha-2',text:['Sem ninguém no leme, o navio encalha numa ilha que não está em mapa nenhum.']},
  {scene:'amuleto',text:['O amuleto acende: a vila chama.']}
 ],
 barquinho:[
  {scene:'ilha-3',text:['O barquinho rema sozinho, contra a maré.','Você desce à praia. A mata está verde, e quieta demais.']},
  {scene:'ilha-4',text:['Então, lá no fundo, alguma coisa acende.']}
 ]
};
export const SCENE_HOLD=900;   // quanto uma cena sem fala fica no último quadro antes de seguir sozinha, em milissegundos
export const TYPE_SPEED=28;    // velocidade do texto, em milissegundos por letra
