// Vila (Fase 8): por onde se entra em cada lugar, onde fica cada morador e as falas. Os mapas e as imagens estão em vila-places.js (gerado).
// {nick} vira o Nick do jogador. Cada fala é [quem, texto]; sem `quem`, é a narração.
// As falas são rascunhos: o autor revisa e o texto dele entra exatamente como escrever.

// Casa em que o herói aparece, conforme de onde ele vem.
export const SPAWN={
 casa:{cama:[6,7],porta:[7,10]},
 praca:{casa:[3,5],maga:[12,5],porto:[7,5]},
 maga:{porta:[7,10],amuleto:[7,8]},
 floresta:{praca:[1,8],porto:[14,8]},
 porto:{praca:[7,10],navio:[7,7]}
};
// O canto de cada herói na praça. O personagem em uso não aparece no dele.
export const CORNER={warrior:[4,10],archer:[3,7],mage:[10,10]};
// Quem só está na praça até a primeira ida ao porto: os amigos, das classes ainda com cadeado.
export const FRIENDS=[{id:'bard',at:[9,9]},{id:'assassin',at:[1,10]},{id:'ladino',at:[14,10]}];
export const MERCHANT_AT=[13,7],MAGE_AT=[7,5],CAT_AT=[3,7];
// O que o botão de interação diz em cada coisa. O que não está aqui é gente: «Falar».
export const VERBS={'praca:R':'Ver','praca:T':'Treinar','casa:B':'Dormir','casa:D':'Abrir','maga:C':'Olhar','porto:N':'Subir',gato:'Olhar'};

// Passos da primeira visita: para onde a seta aponta em cada lugar e o objetivo escrito no alto.
//   mercador = falta falar com o mercador; maga = falta procurar a maga; porto = os modos já abriram, falta a primeira ida ao porto.
export const GOALS={
 mercador:{text:'Fale com o mercador',casa:[7,11],praca:[13,6],maga:[7,11]},
 maga:{text:'Procure a maga',casa:[7,11],praca:[12,4],maga:[7,5]},
 porto:{text:'Vá até o porto ou durma na sua cama',casa:[4,6],praca:[7,4],maga:[7,11]}
};

export const LINES={
 acordou:[['','Você acorda em casa, suando frio.'],['','O navio. O pirata. O seu nome. Não foi só um sonho.'],['','Alguém na vila há de saber o que isso quer dizer.']],
 cedo:[['','Você ainda está agitado demais para dormir.']],
 bard:[['Bardo','{nick}! Dormiu mal de novo? Ouvi os gritos lá da taverna.'],['Bardo','Se for atrás desse navio, vou junto. Preciso de uma música nova.']],
 assassin:[['Assassino','Você não me viu aqui.'],['Assassino','Mas eu vi o navio. Três noites seguidas, na névoa do porto.']],
 ladino:[['Ladino','Navio fantasma, é? Fantasma não precisa de ouro.'],['Ladino','Estou dentro.']],
 mercadorOi:[['Mercador','Ora, se não é {nick}! Que cara é essa? Viu assombração?'],['Mercador','Um navio que chama o seu nome... Isso é assunto para a maga. A casa dela é a do telhado roxo.'],['Mercador','Mas não vá de mãos vazias. Tome uns dobrões e veja o que tenho.']],
 mercadorTchau:[['Mercador','É assim que se compra. No navio há outros como eu, e os preços deles são piores.'],['Mercador','A poção de vida gasta o seu turno. A de mana, não. Lembre disso quando apertar.'],['Mercador','Agora vá ver a maga.']],
 mercadorFalta:[['Mercador','Leve as duas. Confie em mim: você vai precisar.']],
 magaTrancada:[['','A porta está trancada. Um bilhete: «Volto já. Fale com o mercador.»']],
 magaOi:[['Maga','Eu esperava por você, {nick}. O navio também.']],
 magaConta:[['Maga','Há dois caminhos até ele.'],['Maga','Dormindo: deite na sua cama e enfrente o pesadelo. Ele muda a cada noite e não tem fim.'],['Maga','Acordado: siga pelo arco até o porto e suba a bordo de verdade.'],['Maga','Leve este amuleto. Se você cair no navio, ele traz você de volta.'],['Maga','O pesadelo deixa pérolas negras na mão de quem acorda. Traga as suas: meu caldeirão sabe o que fazer com elas.'],['Maga','E treine antes. O boneco da praça não revida... muito.']],
 magaDepois:[[['Maga','O caldeirão está quente. Traga pérolas.']],[['Maga','Aqui o que o pesadelo ensina só vale no pesadelo. No navio de verdade, é você e mais ninguém.']],[['Maga','O gato? Ele estava aqui antes de mim.']]],
 gato:[[['','O gato abre um olho, confere quem é e volta a fechar.']],[['','Ele ronrona. O som vem um pouco depois do gato.']],[['','O gato olha para a porta. Não tem ninguém na porta.']]],
 // A cada arco concluído a vila piora: o que se ouve na primeira volta à praça e o que a maga diz dali em diante.
 maldicao1:[['','O navio sumiu do porto. O que veio com ele, não.'],['','As lanternas queimam verde. Tem alguma coisa crescendo em volta da âncora.']],
 maldicao2:[['','O sol não nasce mais direito. Chove cinza sobre a vila.'],['','A praça rachou. Lá embaixo, alguma coisa respira.']],
 magaDepois1:[[['Maga','Você venceu o navio, e a vila ficou com a conta.']],[['Maga','Não encoste nos tentáculos. Eles ainda estão decidindo de quem gostam.']],[['Maga','O caldeirão continua quente. É a única coisa aqui que não mudou.']]],
 magaDepois2:[[['Maga','O círculo segura a casa. A praça, já não garanto.']],[['Maga','Cada coisa que você derruba no mar cai aqui, {nick}.']],[['Maga','O gato parou de dormir. Quando ele não dorme, eu também não.']]],
 magaVolta:[[['Maga','Respire. O amuleto segurou você por um fio.']],[['Maga','De novo? O navio está começando a gostar de você.']],[['Maga','Água salgada no meu tapete outra vez. Sente-se. Conte o que viu.']]],
 pesadelo:[['','Você acorda com o punho fechado.'],['','Dentro dele, {n}.']],
 pesadeloVazio:[['','Você acorda com o punho fechado.'],['','Dentro dele, nada. Só o frio.']],
 primeirasPerolas:[['','A maga há de saber o que fazer com isso.']],
 mata1:[['Bardo','Floresta de Xarompson. Dizem que as árvores mudam de lugar.'],['Assassino','Não mudam. Eu contei.'],['Ladino','Então por que já passamos por esta pedra duas vezes?']],
 mata2:[['Bardo','Olhem! As luzes do porto.']],
 porto1:[['Bardo','É ele. É o navio da sua visão.'],['Ladino','Que névoa é essa? {nick}? Onde você está?']],
 porto2:[['','A névoa engole os seus amigos.'],['','A prancha desce sozinha. O navio espera só por você.']],
 barco:[['','O cais está vazio. No lugar do navio, um barquinho que ninguém viu chegar.'],['','No horizonte, uma ilha que não está em mapa nenhum.']],
 warrior:[['Guerreiro','O boneco apanha bem. Já o Vesbend, dizem que não.']],
 archer:[['Arqueiro','No alvo, sempre no centro. No navio, o alvo se mexe.']],
 mage:[['Mago','A maga diz que a bola de cristal é de vidro. Eu prefiro não perguntar.']]
};
