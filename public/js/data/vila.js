// Vila (Fase 8): por onde se entra em cada lugar, onde fica cada morador e as falas. Os mapas e as imagens estão em vila-places.js (gerado).
// {nick} vira o Nick do jogador. Cada fala é [quem, texto]; sem `quem`, é a narração.
// As falas são rascunhos: o autor revisa e o texto dele entra exatamente como escrever.

// Casa em que o herói aparece, conforme de onde ele vem.
export const SPAWN={
 casa:{cama:[6,7],porta:[7,10]},
 praca:{casa:[3,5],maga:[12,5],porto:[7,5],mercado:[1,8],patio:[14,8]},
 mercado:{praca:[14,8]},
 patio:{praca:[1,8]},
 maga:{porta:[7,10],amuleto:[7,8]},
 floresta:{praca:[1,8],porto:[14,8]},
 porto:{praca:[7,10],navio:[7,7]}
};
// O canto de cada herói no pátio de treino. O personagem em uso não aparece no dele.
export const CORNER={warrior:[5,9],archer:[10,6],mage:[11,10]};
// Quem só está na praça até a primeira ida ao porto: os amigos, das classes ainda com cadeado.
export const FRIENDS=[{id:'bard',at:[9,9]},{id:'assassin',at:[1,10]},{id:'ladino',at:[14,10]}];
// Seu Oscar fica dentro da casa, atrás do balcão: `dy` o desenha um pouco acima da casa dele.
export const GHOST_AT=[5,9],MERCHANT_AT=[11,4],SMITH_AT=[4,6],GENERAL_AT=[8,5],MAGE_AT=[7,5],CAT_AT=[3,7];
// O que o botão de interação diz em cada coisa. O que não está aqui é gente: «Falar».
export const VERBS={'maga:R':'Ver','patio:T':'Treinar','mercado:B':'Olhar','casa:B':'Dormir','casa:D':'Abrir','maga:C':'Olhar','porto:N':'Subir',gato:'Olhar'};

// Passos da primeira visita: para onde a seta aponta em cada lugar e o objetivo escrito no alto.
//   fantasma, mercador, ferreiro, general e maga = com quem falta falar, nesta ordem (STEP_ORDER); porto = os modos já abriram, falta a primeira ida ao porto.
export const GOALS={
 fantasma:{text:'Troque uma ideia com o fantasma',casa:[7,11],praca:[5,8],mercado:[15,8],patio:[0,8],maga:[7,11]},
 mercador:{text:'Fale com o Seu Oscar',casa:[7,11],praca:[0,8],mercado:[11,3],patio:[0,8],maga:[7,11]},
 ferreiro:{text:'Fale com o Tião Bigorna, o ferreiro',casa:[7,11],praca:[0,8],mercado:[4,5],patio:[0,8],maga:[7,11]},
 general:{text:'Fale com o General Lisado, no pátio de treino',casa:[7,11],praca:[15,8],mercado:[15,8],patio:[8,4],maga:[7,11]},
 maga:{text:'Procure a Setealém',casa:[7,11],praca:[12,4],mercado:[15,8],patio:[0,8],maga:[7,5]},
 porto:{text:'Vá até o porto ou durma na sua cama',casa:[4,6],praca:[7,4],mercado:[15,8],patio:[0,8],maga:[7,11]}
};

export const STEP_ORDER=['fantasma','mercador','ferreiro','general','maga','livre'];

export const LINES={
 acordou:[['','Você acorda em casa, suando frio.'],['','O navio. O pirata. O seu nome. Não foi só um sonho.'],['','Tem um fantasma do lado de fora da sua janela. Ele está acenando.'],['','Ele parece saber que você está aí.']],
 cedo:[['','Você ainda está agitado demais para dormir.']],
 bard:[['Bardo','{nick}! Dormiu mal de novo? Ouvi os gritos lá da taverna.'],['Bardo','Se for atrás desse navio, vou junto. Preciso de uma música nova.']],
 assassin:[['Assassino','Você não me viu aqui.'],['Assassino','Mas eu vi o navio. Três noites seguidas, na névoa do porto.']],
 ladino:[['Ladino','Navio fantasma, é? Fantasma não precisa de ouro.'],['Ladino','Estou dentro.']],
 mercadorCedo:[['Seu Oscar','Tem um fantasma lá na praça gritando «ei, você da tela». Vá ver o que ele quer, que está espantando a freguesia.']],
 mercadorOi:[['Seu Oscar','Ora, se não é {nick}! Que cara é essa? Viu assombração?'],['Seu Oscar','Um navio que chama o seu nome... Isso é assunto para a Setealém, a bruxa. Mas primeiro você precisa saber se virar.'],['Seu Oscar','Ninguém viaja de mãos vazias. Tome uns dobrões e veja o que tenho.']],
 mercadorTchau:[['Seu Oscar','É assim que se compra. No navio há outros como eu, e os preços deles são piores.'],['Seu Oscar','A poção de vida gasta o seu turno. A de mana, não. Lembre disso quando apertar.'],['Seu Oscar','Se um dia faltar poção, leve um pão. Em outro momento da vida eu tive uma padaria. A mão não esquece.'],['Seu Oscar','Agora atravesse a rua e fale com o Tião, o ferreiro.']],
 mercadorEspera:[['Seu Oscar','Termine a sua volta pela vila. O pão não foge.']],
 mercadorFalta:[['Seu Oscar','Leve as duas. Confie em mim: você vai precisar.']],
 magaTrancada:[['','A porta está trancada. Um bilhete: «Volto já. Antes de mim, fale com {quem}.»']],
 magaOi:[['Setealém','Eu esperava por você, {nick}. O navio também.']],
 magaConta:[['Setealém','Há dois caminhos até ele.'],['Setealém','Dormindo: deite na sua cama e enfrente o pesadelo. Ele muda a cada noite e não tem fim.'],['Setealém','Acordado: siga pelo arco até o porto e suba a bordo de verdade.'],['Setealém','Leve este amuleto. Se você cair no navio, ele traz você de volta.'],['Setealém','O pesadelo deixa dobrões negros na mão de quem acorda. Traga os seus: meu caldeirão sabe o que fazer com elas.'],['Setealém','Você já falou com todos. Agora é com você: a cama ou o navio. Escolha o seu susto.']],
 magaDepois:[[['Setealém','O caldeirão está quente. Traga dobrões negros.']],[['Setealém','Aqui o que o pesadelo ensina só vale no pesadelo. No navio de verdade, é você e mais ninguém.']],[['Setealém','O gato? Ele estava aqui antes de mim.']]],
 gato:[[['','O gato abre um olho, confere quem é e volta a fechar.']],[['','Ele ronrona. O som vem um pouco depois do gato.']],[['','O gato olha para a porta. Não tem ninguém na porta.']]],
 // A cada arco concluído a vila piora: o que se ouve na primeira volta à praça e o que a Setealém diz dali em diante.
 maldicao1:[['','O navio sumiu do porto. O que veio com ele, não.'],['','As lanternas queimam verde. Tem alguma coisa crescendo em volta da âncora.']],
 maldicao2:[['','O sol não nasce mais direito. Chove cinza sobre a vila.'],['','A praça rachou. Lá embaixo, alguma coisa respira.']],
 magaDepois1:[[['Setealém','Você venceu o navio, e a vila ficou com a conta.']],[['Setealém','Não encoste nos tentáculos. Eles ainda estão decidindo de quem gostam.']],[['Setealém','O caldeirão continua quente. É a única coisa aqui que não mudou.']]],
 magaDepois2:[[['Setealém','O círculo segura a casa. A praça, já não garanto.']],[['Setealém','Cada coisa que você derruba no mar cai aqui, {nick}.']],[['Setealém','O gato parou de dormir. Quando ele não dorme, eu também não.']]],
 magaVolta:[[['Setealém','Respire. O amuleto segurou você por um fio.']],[['Setealém','De novo? O navio está começando a gostar de você.']],[['Setealém','Água salgada no meu tapete outra vez. Sente-se. Conte o que viu.']]],
 pesadelo:[['','Você acorda com o punho fechado.'],['','Dentro dele, {n}.']],
 pesadeloVazio:[['','Você acorda com o punho fechado.'],['','Dentro dele, nada. Só o frio.']],
 primeirasPerolas:[['','A Setealém há de saber o que fazer com isso.']],
 mata1:[['Bardo','Floresta de Xarompson. Dizem que as árvores mudam de lugar.'],['Assassino','Não mudam. Eu contei.'],['Ladino','Então por que já passamos por esta pedra duas vezes?']],
 mata2:[['Bardo','Olhem! As luzes do porto.']],
 porto1:[['Bardo','É ele. É o navio da sua visão.'],['Ladino','Que névoa é essa? {nick}? Onde você está?']],
 porto2:[['','A névoa engole os seus amigos.'],['','A prancha desce sozinha. O navio espera só por você.']],
 barco:[['','O cais está vazio. No lugar do navio, um barquinho que ninguém viu chegar.'],['','No horizonte, uma ilha que não está em mapa nenhum.']],
 bigorna:[['','O ferro ainda está quente. Melhor não encostar.']],
 ferreiroCedo:[['Tião Bigorna','Agora não, que o ferro está no ponto. Cada um na sua vez.']],
 ferreiroLicao:[['Tião Bigorna','Quer entender equipamento? Então vista. Tenho duas armas aqui na bancada. Emprestadas, hein.']],
 ferreiroFim:[['Tião Bigorna','Viu? Mesma arma, faixas diferentes: inicial, intermediário, forte e épico. Quanto mais alta, mais ela dá.'],['Tião Bigorna','Arma, armadura, amuleto e bota: um de cada. {equip}'],['Tião Bigorna','Agora devolva. Devolva. Obrigado.'],['Tião Bigorna','Falta aprender a brigar. Procure o General, no pátio do outro lado da praça. Leve paciência.']],
 ferreiroOi:[['Tião Bigorna','Fale alto, que o martelo me levou metade do ouvido.'],['Tião Bigorna','Eu entendo de ferro. Pergunte, que eu respondo.']],
 ferreiro:[[['Tião Bigorna','De novo por aqui? Pergunte logo, que o ferro esfria.']],[['Tião Bigorna','Bota sem sola, espada sem fio... O que foi dessa vez?']],[['Tião Bigorna','Se quebrou, não fui eu que fiz.']]],
 // Toda fala do General Lisado tem uma variação de «geral» (pedido do autor).
 generalCedo:[['General Lisado','Geralmente eu atendo por ordem de chegada. Você ainda não chegou.']],
 generalResumo:[['General Lisado','Em geral, o turno é assim: ande, ataque e use cartas, na ordem que quiser.'],['General Lisado','No geral, a mana volta cheia todo turno. Guardar não adianta.'],['General Lisado','Chega de teoria em geral. Bata naquele boneco.']],
 generalFim:[['General Lisado','Nada mal. Geralmente, na primeira vez, o boneco ganha.'],['General Lisado','O resto, em geral, se aprende no navio. Se tiver dúvida, é só perguntar.'],['General Lisado','Agora procure a Setealém, a do telhado roxo. No geral, ela já sabe que você vai.']],
 generalOi:[['General Lisado','General Lisado. No geral, me chamam de senhor.'],['General Lisado','Vou dar uma visão geral. O resto se aprende apanhando.']],
 general:[[['General Lisado','Geralmente eu começo o dia às cinco. Você se atrasou.']],[['General Lisado','Sem generalizar, mas todo pirata que conheci era mau.']],[['General Lisado','Em geral, quem treina volta. Quem não treina vira história do Bardo.']]],
 generalTchau:[['General Lisado','Dispensado. E, de modo geral, tente não morrer.']],
 warrior:[['Guerreiro','O boneco apanha bem. Já o Vesbend, dizem que não.']],
 archer:[['Arqueiro','No alvo, sempre no centro. No navio, o alvo se mexe.']],
 mage:[['Mago','A Setealém diz que a bola de cristal é de vidro. Eu prefiro não perguntar.']]
};
// O que cada morador explica, em perguntas que dá para rever quando quiser. As chaves entre {} viram a tecla (PC) ou o botão (celular): ver hints() em screens/vila.js.
const O='Seu Oscar',F='Tião Bigorna',N='General Lisado';
export const TOPICS={
 mercador:[
  {q:'Para que serve cada poção?',l:[[O,'A vermelha cura 40% da sua vida. Numa luta, ela gasta o turno inteiro.'],[O,'A azul dá 3 de mana a mais, só naquele turno. Essa não gasta o turno.']]},
  {q:'Pão? Numa loja de poções?',l:[[O,'Em outro momento da vida, eu fui dono de padaria. Acordava às três da manhã, e feliz.'],[O,'A padaria ficou para trás. O pão, não. Este aqui levanta até defunto: vale por uma poção de vida.'],[O,'É a mesma coisa na bolsa e na hora de usar. Só que cheira melhor.']]},
  {q:'Como eu bebo?',l:[[O,'{pocao}'],[O,'Beba antes de precisar. Depois de cair, a rolha não sai sozinha.']]},
  {q:'O que são dobrões negros?',l:[[O,'É o que o pesadelo deixa na sua mão quando você acorda. Aqui eu só aceito desses.'],[O,'Os dobrões comuns, de ouro, você acha durante a viagem e gasta com os mercadores de lá.']]}
 ],
 ferreiro:[
  {q:'Como funcionam os equipamentos?',l:[[F,'São quatro lugares no corpo: arma, armadura, amuleto e bota. Um de cada.'],[F,'O que você acha vai para a mochila. {equip}']]},
  {q:'O que é raridade?',l:[[F,'São quatro faixas: inicial, intermediário, forte e épico.'],[F,'As duas primeiras aparecem nas salas e nas lojas. Quanto mais longe, melhor o que cai.'],[F,'Item forte sai da mão de guardião, ou da minha forja, quando ela melhora. O épico é do Capitão, e ele não empresta.']]},
  {q:'O que um item me dá?',l:[[F,'Ataque, vida, redução de dano, movimento, alcance ou cura a cada abate. Alguns dão dois de uma vez.'],[F,'Item só soma. Quem cobra um preço são as cartas de equipamento.']]},
  {q:'Qualquer um usa qualquer item?',l:[[F,'Arma, cada classe tem a sua. Arco na mão de mago é lenha.'],[F,'Fique tranquilo: só cai o que serve para você.']]},
  {q:'Como funciona a forja?',l:[[F,'Vinte dobrões negros, uma peça. O que sai, quem decide é o ferro.'],[F,'Não gostou? Eu compro de volta pela metade e bato outra.'],[F,'A peça dura até você morrer com ela no pesadelo. Se acordar num andar seguro, ela volta com você.']]},
  {q:'Como a peça fica melhor?',l:[[F,'Forno melhor, ferro melhor. Pague a melhoria e eu passo a tirar peça forte daqui. Com sorte, até épica.']]}
 ],
 general:[
  {q:'Como é um turno?',l:[[N,'Em geral, o turno é assim: ande, ataque e use cartas, na ordem que quiser.'],[N,'Atacar não encerra o turno. Geralmente quem esquece disso perde metade dele. {fim}']]},
  {q:'Movimento',l:[[N,'Regra geral: as casas verdes são até onde você chega.'],[N,'Geralmente vale guardar um passo para sair de perto depois do golpe.']]},
  {q:'Ataque e dados',l:[[N,'De modo geral, é um ataque por turno: o seu dado contra o dele. {ataque}'],[N,'Tirou 1 no dado? Em geral, isso se chama errar.'],[N,'Quem apanha geralmente devolve, se você estiver no alcance dele.']]},
  {q:'Alcance',l:[[N,'Em geral, só se acerta em linha reta.'],[N,'No geral, o Guerreiro bate encostado, o Mago a 2 casas e o Arqueiro a 3.'],[N,'Atirar em quem está encostado geralmente sai pior: um dado só, e com menos 1.']]},
  {q:'Mana e cartas',l:[[N,'No geral, mana não se guarda: ela volta cheia todo turno, e a sobra se perde. {carta}'],[N,'Carta usada geralmente leva uns turnos para voltar. A principal volta sempre.']]},
  {q:'Estados',l:[[N,'Em geral, um inimigo queimando ou sangrando perde vida sozinho.'],[N,'De modo geral: lento anda metade, preso não anda, atordoado e congelado perdem o turno.'],[N,'Com chefe não dá para generalizar: alguns nem sentem.']]}
 ]
};
// A tabela de classes do General: só as abertas, na ordem em que ele recomenda.
export const CLASS_GUIDE={
 warrior:{fala:'Regra geral para quem está começando: Guerreiro. Aguenta erro e gosta de estar cercado.',estilo:'Briga encostado',forte:'Tem mais vida. Com 2 ou mais inimigos encostados, devolve o golpe com dano inteiro.',fraco:'Precisa chegar perto de todo mundo.'},
 archer:{fala:'O Arqueiro geralmente resolve de longe. Se encostarem nele, complica.',estilo:'Atira a 3 casas',forte:'Ataca duas vezes no primeiro turno de cada sala e empurra quem se aproxima.',fraco:'Encostado, atira pior.'},
 mage:{fala:'O Mago, em geral, vence pela ordem das cartas. Cai rápido, mas leva muita gente junto.',estilo:'Magia a 2 casas',forte:'A partir da segunda carta do turno, cada uma causa mais dano.',fraco:'Tem pouca vida e depende das cartas.'}
};
