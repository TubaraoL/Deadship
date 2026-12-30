// O Fantasma do controle, tutor da praça: o que ele pede, o que diz quando o jogador acerta ou erra e as alfinetadas em balão.
// Ele sabe que isto é um jogo e fala com quem está do outro lado da tela. As falas são rascunhos: o autor revisa.
// {nick} é o Nick; {k}, o botão ou a tecla pedida; {x}, o que foi apertado; {coisa}, «teclado» ou «celular».

// Cada passo aceita os botões do console (`btns`) e as ações do teclado (`acts`, de keys.js). `pc` ou `cel` ausente = o passo não existe ali.
const DIR=['up','down','left','right'];
export const STEPS=[
 {id:'anda',btns:DIR,acts:DIR,pc:'O básico do básico: andar. {k}, ou as setas. Aperte qualquer uma, não sou exigente.',cel:'O básico do básico: andar. É essa cruz aí, perto do seu dedão esquerdo. Qualquer lado serve.'},
 {id:'usa',btns:['A'],acts:['use'],pc:'Agora {k}. Serve para falar com gente, abrir coisas e me incomodar. Clicar também vale.'},
 {id:'usaA',btns:['A'],acts:['use','atk'],cel:'Agora o A. Ele fala com gente, abre coisas e, na hora da briga, ataca. Um botão, três jeitos de se arrepender.'},
 {id:'ataca',btns:['A'],acts:['atk'],pc:'Na briga, {k} ataca. É a maior tecla que existe. Se errar essa, eu me demito.'},
 {id:'carta',btns:['B'],acts:['c1'],pc:'{k} mostra a sua primeira carta. Aperte de novo e ela sai. As outras moram ao lado. Por enquanto, uma vez basta.',cel:'B mostra a sua carta. B de novo, e ela sai. Por enquanto, uma vez basta.'},
 {id:'troca',btns:['X'],acts:['swap'],pc:'{k} troca de alvo. Para quando você quiser bater no outro. Eles vêm em grupo, os covardes.',cel:'X troca de alvo. Para quando você quiser bater no outro. Eles vêm em grupo, os covardes.'},
 {id:'pocao',btns:['Y'],acts:['hp'],pc:'{k} bebe a poção de vida. Na luta ela gasta o turno, então não beba por sede.',cel:'Y é a poção: um toque escolhe, outro bebe. Na luta ela gasta o turno, então não beba por sede.'},
 {id:'mochila',btns:['sel'],acts:['eq'],pc:'{k} abre a mochila. É onde os seus itens ficam enquanto você esquece que eles existem.',cel:'L, lá em cima, à esquerda: a mochila. É onde os seus itens ficam enquanto você esquece que eles existem.'},
 {id:'turno',btns:['start'],acts:['wait'],pc:'Último: {k} pula o turno. Use quando não tiver mais nada para fazer. Como agora.',cel:'Último: R, lá em cima, à direita. Pula o turno. Use quando não tiver mais nada para fazer. Como agora.'}
];
export const RIGHT=['Olha só, tem coordenação! Pouca, mas tem.','Acertou. Já pode pôr no currículo.','Isso. Até relógio parado acerta duas vezes por dia.','Muito bem. Estou quase emocionado. Quase.','Certo. Anotei aqui: «sabe apertar botão».','Boa. Conta para alguém, vai.','Acertou! Finge costume.','Aí sim. Fez até cócegas.'];
// Acertou depois de ter errado o mesmo botão.
export const AT_LAST=['Aleluia. Eu já estava envelhecendo, e eu sou um fantasma.','Aí! O famoso método de apertar tudo.','Acertou. Vamos combinar que foi de primeira.','Viu? Não doeu. Em você, não.'];
export const WRONG=['Ah, pronto. Já notei que o seu dedo é torto. Eu pedi {k}.','{x}? Eu falei {k}. Quer que eu soletre?','Isso foi {x}. Bonito, mas não. {k}.','Quase. Você só errou o botão, que era a única parte. {k}.','Eu moro aqui há anos e nunca vi alguém errar com tanta confiança. {k}.','Vou fingir que o gato subiu no seu {coisa}. {k}, por favor.','Respira. Olha para a sua mão. Olha para {k}. Agora junta os dois.'];
// Terceiro erro no mesmo botão: ele aponta o certo na tela.
export const POINT=['Desisto de ser sutil. Está piscando. {k}. PIS-CAN-DO.','Pronto, acendi uma luz em cima. É {k}. Mais que isso, só indo aí apertar.','Está piscando para você. Aproveita, que não é todo dia. {k}.'];

export const GHOST_LINES={
 oi:['Ei. Psiu. Você aí.','Não, não. O bonequinho não. Esse só anda quando mandam.','VOCÊ. Aí do outro lado da tela. Com essa cara de quem pula tutorial.','Eu vejo você, sim. Eu moro no controle. Cada botão que você aperta faz cócegas.','Tenho umas dicas para você começar. Mas, antes, me diga: o que é isso na sua mão?'],
 pc:['Computador. Chique. Cadeira boa, postura péssima.'],
 cel:['Celular. Deixa eu adivinhar: deitado, ou no banheiro. Não responda.'],
 pcNao:['Computador? Eu estou vendo as suas digitais na tela.','Vou ensinar pelos botões, e a gente finge que você acertou a primeira pergunta.'],
 celNao:['Celular? Desse tamanho? Você carrega onde, num carrinho?','Vou ensinar pelas teclas, e a gente finge que você acertou a primeira pergunta.'],
 comeca:['Funciona assim: eu peço um botão, você aperta. Eu elogio ou rio. Vamos.'],
 fim0:['Zero erros. Ou você é bom, ou já jogou isto e está me enganando.'],
 fim1:['{erros}. Dentro do esperado para quem só tem dez dedos.'],
 fim2:['{erros}. Eu parei de contar por pena. O jogo, não.'],
 segue:['Agora siga o roteiro: saia pela ESQUERDA da praça e fale com o Seu Oscar. Esquerda é o lado da sua casa.','Eu fico por aqui, de olho. Não é ameaça. É vigilância.'],
 segueLivre:['É isso. Agora vá, que tem um navio inteiro querendo te conhecer.'],
 pula:['Ah. Já sabe jogar. Claro. E eu aqui, ensaiado.'],
 pulou:['Está bem. Tome: é o amuleto da Setealém. Ela ia entregar com um discurso lindo.','Se você cair no navio, ele traz você de volta. Se cair no pesadelo, você acorda na cama.','A cama fica em casa. O navio, no porto. Se morrer na primeira sala, não venha chorar aqui.'],
 pulouLivre:['Está bem. Mas eu vou ficar de olho nesse dedo.'],
 volta:['De novo você? Digo: que bom que voltou.','Fala. Mas fala baixo, que o narrador está dormindo.','Eu estava falando de você agora mesmo. Mal.'],
 // «O que eu faço agora?», conforme o passo.
 mercador:['Seu Oscar. Saia pela esquerda, é a casa com o nome dele. Está escrito. Em letras grandes.'],
 ferreiro:['Tião Bigorna, na Rua do Mercado. É o que segura o martelo. O outro é o do bigode.'],
 general:['General Lisado, no pátio à direita. Conte quantas vezes ele fala «geral». Eu desisti no doze.'],
 maga:['Setealém, a casa do telhado roxo, aqui na praça. Bata antes de entrar. Ou não: ela já sabe.'],
 livre:['Na cama começa o pesadelo: não tem fim e paga em dobrões negros.','No porto começa a história: tem começo, meio e surra.']
};
// As alfinetadas em balão, com até uns 55 caracteres. Os grupos entram conforme o que o jogador fez (ver ghost.js).
export const BUBBLES={
 chama:['Psiu! Aqui!','Ei, você da tela!','É comigo mesmo que você quer falar.','Não finja que não me viu.'],
 geral:['O seu reflexo na tela está rindo de você.','Pisque. Você esqueceu de piscar.','Já bebeu água hoje?','Endireite essa coluna.','O desenvolvedor pediu para eu ser simpático. Recusei.','Se eu tivesse pernas, já teria ido embora.','Não olhe agora. Olhou. Sempre olham.','Eu leio os seus toques como quem lê fofoca.','Esta praça tem 192 linhas de altura. Eu contei.'],
 parado:['Travou o jogo ou travou você?','Vai olhar a âncora até quando?','Pode ir ao banheiro. Eu seguro a praça.','Dormiu? Eu canto, se quiser. Ninguém quer.'],
 derrota:['Voltou cedo.','Morreu, né? Eu ouvi daqui.','O Vesbend mandou um abraço.','Da próxima vez, tente não ficar na frente do golpe.'],
 torto:['Como vai esse dedo torto?','Lembra do botão que eu pedi? Eu lembro.'],
 perfeito:['Zero erros no meu tutorial. Suspeito.'],
 pulou:['Quem pulou o tutorial, levante a mão. Pode baixar.'],
 madrugada:['São {hora}h. Vá dormir.','Nem fantasma fica acordado a esta hora.'],
 manha:['Bom dia. Já jogando? Que exemplo.'],
 mercador:['Seu Oscar fica à esquerda. A outra esquerda.'],
 ferreiro:['O Tião está esperando. E o martelo dele também.'],
 general:['Pátio, à direita. Em geral, é para lá.'],
 maga:['Telhado roxo. Porta roxa. Não tem erro. Ou tem.']
};
