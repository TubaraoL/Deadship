# Regras de combate

Regras do combate de *O Navio Amaldiçoado do CAPITÃO!! Vesbend*, como estão no jogo desde a Fase 3C. Valem para o Arcade e para o História. Os números ficam em `public/js/config.js` (`CONFIG_COMBAT`, `CONFIG_FOES`, `CONFIG_MINI`) e são ponto de partida: só se confirmam jogando.

## Turno do jogador

Cada turno tem três recursos independentes, mostrados no console durante a luta:

| Onde aparece | Recurso | Quanto |
|---|---|---|
| Metade esquerda do orbe (MOV, verde-água) | Movimento | o movimento do herói (2 ou 3, mais itens e cartas) |
| Metade direita do orbe (ATQ, roxo) | Ataques básicos | 1, mais os extras (Arqueiro no primeiro turno da sala, melhoria de nível, carta Ação Dupla) |
| Barra de mana e botão B (ou um toque na carta) | Cartas de ação | quantas a mana pagar, entre as que não estão recarregando |

- O orbe enche e esvazia conforme o que resta, com o número em cima; bloqueado, o lado do movimento fica vermelho com um ×. Fora de combate ele apaga.
- Ataque gasto: o botão A fica cinza, com "ATACOU". A carta usada apaga na barra de baixo; a que está recarregando mostra o número de turnos que faltam. O botão B fica cinza com "USADAS" quando não sobra carta, ou "SEM MP" quando sobra carta e falta mana.

- Um recurso não gasta o outro. O jogador pode andar, atacar e usar as cartas em qualquer ordem.
- Atacar não encerra o turno. Quem encerra é o botão **PULAR TURNO** (R).
- O turno só termina sozinho quando não sobra nada utilizável: nem movimento, nem ataque com alvo, nem carta que possa ser usada (com mana e, se pedir alvo, com alvo).
- Ação sem alvo válido ou sem mana fica indisponível e não gasta mana nem a ação.
- A poção de vida, em combate, encerra o turno; a de mana, não. Pelo console, é o botão Y, em dois toques.

## Mana

Regra do autor, de 24/12/2026, igual para todas as classes. Os números ficam em `CONFIG_MANA` e as contas, em `public/js/mana.js`.

- A mana volta **cheia no começo de cada turno** do herói. O que sobra se perde.
- **Máximo pelo nível:** 3 no começo, 4 no nível 8 e 5 no nível 16. Nem item nem carta de equipamento mexem na mana; só a melhoria Olho da Tormenta, do caldeirão, soma 1, e só no Arcade.
- **Cada carta da mão pode ser usada uma vez por turno.** O combo é entre cartas diferentes.
- **Recarga (25/12/2026):** depois de usada, a carta fica fora por alguns turnos: comum 1, incomum 2, rara 3 (`CONFIG_CARDS.cooldown`), ou o número da própria carta (`cd`, em `data/cards.js`). Efeito que dura N rodadas pede recarga de pelo menos N, para não ficar ligado o tempo todo: o Olho de Águia dura 3 e espera 4. **A carta principal não recarrega:** volta todo turno. Sala nova zera as recargas.
- **Mana extra:** Poção de Mana (+3), Meditar (+2) e Sacrifício (+2) podem passar do máximo, só naquele turno. O Meditar também adianta em 1 turno a recarga das outras cartas, e desde 29/12/2026 não tira mais o ataque básico. Na barra, o que passa aparece em lilás. Fora de combate a poção de mana não é gasta.
- Garrafa de Tempestade e Pérola Negra tiram 1 turno da recarga das cartas, e a Coroa do Afogado, 2. Nenhuma carta que recarrega espera menos de 1 turno.
- Limpar uma sala não dá mais mana.

## Dados

Os dados são D4, D6, D8, D12 e D20. Cada combatente tem o seu e usa o mesmo dado para atacar, defender e testar a Esquiva. As rolagens são automáticas.

| Combatente | Dado |
|---|---|
| Herói, no início | D6 |
| Marujo Esqueleto, Atirador Caolho, Rato, Sereia de Proa, Papagaio Espectral | D4 |
| Craca Viva, Barril Amaldiçoado, Naufragado, Enxame de Ratos, Praga Amaldiçoada | D6 |
| Midna, Nayru, Luna | D8 |
| CAPITÃO!! Vesbend | D12 |

- O dado do herói aparece no painel, ao lado do nível, e no menu de status.
- Ele sobe um degrau a cada chefe vencido: D6, D8, D12, D20.
- No Arcade, o dado se perde com a viagem. No História, ele entra no checkpoint: morrer devolve o dado do último arco concluído.
- No terço final do arco do História, os inimigos comuns sobem um degrau de dado.

## Ataque básico

É um duelo de dados.

1. **O atacante rola dois dados, com vantagem,** e usa o maior. O primeiro é o dado principal: se ele der 1, o ataque erra, mesmo que o outro seja maior.
2. **O defensor rola um dado de defesa.**
3. **Dano = ATQ + dado de ataque − dado de defesa − armadura**, com mínimo 0.

- **Defensor tira 1:** fica sem defesa e o atacante ganha +2 de dano.
- **Crítico:** só com 20 num D20 (o Cutelo do Capitão abre uma exceção: dois números iguais também são). Dobra o dano. Contra chefe ou miniboss, o golpe crítico não passa de 40% da vida máxima do alvo.
- **Desvantagem:** dois dados, vale o menor; se o usado for 1, erra. Acontece com os inimigos provocados pelo Guerreiro.
- **Unidade à distância atacando um alvo encostado:** rola um dado só, com −1 no resultado. Vale para o herói e para os inimigos. Quem luta à distância é a classe (Arqueiro e Mago), não o alcance: o Guerreiro com +1 de alcance continua corpo a corpo.
- **Barril de Rum:** os inimigos somam +1 ao dado de ataque.
- **Armadura do herói:** redução dos itens e cartas, mais a armadura temporária de Provocar e do Escudo de Madeira. O escudo de pontos absorve o que sobrar. São dois: o do turno (Escudo Arcano), gasto primeiro e perdido no fim da fase inimiga, e o da sala (Escudo da Fé e armas). Os inimigos não têm armadura.
- A chance de acerto em porcentagem deixou de existir. O erro é o 1 no dado.

## Contra-ataque

- Depois de um ataque básico, acertando ou errando, o defensor contra-ataca se sobreviver e tiver o atacante no alcance.
- O contra-ataque usa um dado só, erra com 1 e causa metade do dano, arredondado para baixo. O atacante original rola a defesa.
- Vale para os dois lados: o herói também contra-ataca.
- **Guerreiro cercado** (passiva dele, do Bárbaro e do Templário): com 2 ou mais inimigos encostados, sem contar diagonais, o contra-ataque dele causa dano inteiro. A etiqueta "CERCADO" aparece no tabuleiro.
- Não há contra-ataque em cadeia.
- Skills nunca provocam contra-ataque.
- Inimigo dançando (Dança Coletiva do Bardo) não contra-ataca. O Vesbend e os minibosses são imunes à dança.

## Skills e cartas de ação

- Uma skill válida acerta sempre e não rola ataque.
- Se causa dano, o defensor rola o dado e reduz metade do que tirar, arredondado para baixo, mais a armadura. O dano não fica abaixo de 0.
- Skills sem dano não pedem rolagem.
- **Provocar (Guerreiro):** os inimigos atacam com desvantagem e o Guerreiro ganha 1 de armadura, por um turno.
- **Encadear (passiva do Mago, das duas subclasses também):** da segunda carta do turno em diante, as cartas de dano causam +0,75× ATQ. Qualquer carta conta como a primeira, até Meditar. A etiqueta "ENCADEAR" aparece no tabuleiro.
- As cartas de cada classe e subclasse, os estados, as armadilhas e o lobo estão em "Classes, subclasses e cartas (Fase 6.5)", mais abaixo.

## Bloqueio e Esquiva

- Uma unidade encostada num oponente que tenta ir para uma casa sem nenhum oponente ao lado faz um teste de Esquiva. Ir para uma casa que continua ao lado de um oponente não pede teste.
- O teste usa o dado da unidade e passa com 3 ou mais.
- Cada unidade testa no máximo uma vez por turno. Quem passa segue livre até o fim do turno.
- **Herói que falha:** fica Bloqueado até o fim do turno e perde o movimento que restava. Ainda pode atacar, usar carta ou esperar.
- **Inimigo que falha:** não se move naquele turno.
- **Quem rola como:** unidade à distância fugindo de alguém corpo a corpo rola dois dados e usa o menor; unidade corpo a corpo fugindo só de unidades à distância rola dois e usa o maior; nos outros casos, um dado.
- Empurrões, recuos e teleportes não testam.
- Inimigo dançando não bloqueia, e ninguém bloqueia o herói invisível.

## Turno dos inimigos

- Cada inimigo tem um orçamento de movimento. Pode andar antes de atacar e gastar o que sobrou depois.
- Cada inimigo faz um ataque básico por turno. A Nayru faz dois.
- Corpo a corpo: aproxima e cerca. À distância: procura o alcance máximo com linha livre.
- Dança impede movimento e ataque. Lentidão reduz o movimento. Invisibilidade impede que os inimigos localizem ou ataquem o herói.

## Monstros do navio

No Arco 1 e nos andares do Arcade que se passam no navio. Regras em `public/js/crew.js`, presença na sala em `crew-plan.js` e números em `CONFIG_CREW`. O Marujo Esqueleto, a Craca Viva e o Atirador Caolho só têm o ataque básico. O Atirador ficou no lugar do Canhoneiro, que só existe em viagens salvas antes de 29/12/2026.

| Monstro | Habilidade |
|---|---|
| Barril Amaldiçoado | **Agarrão:** o golpe que tira vida prende o herói no turno seguinte: ele não anda, mas ataca e usa cartas. Solta na hora se o Barril cair, for atordoado ou ficar longe (empurrão, teleporte), e o movimento volta. Agarra de novo 3 turnos depois. **Explosão:** ao cair, vira um barril aceso, que ocupa a casa e marca as 8 em volta. O herói tem um turno inteiro para sair; no fim da fase inimiga seguinte ele causa ATQ × 3, como skill, em **todos** que estiverem ali. Se for o último da sala, apaga. |
| Naufragado | **Puxão:** a cada 3 turnos, com o herói em linha reta a até 4 casas e nada no caminho, puxa 2 casas, no lugar do ataque. Avisa um turno antes (⚓ e as linhas claras); o chão de espinhos em que o puxão termina fere. **Peixe:** longe do herói, a até 3 casas, atira com metade do dano; se ferir, tira 1 de movimento no turno seguinte (mínimo 1). |
| Rato, Enxame e Praga | Os Ratos se procuram. Dois que terminam a fase inimiga encostados ganham um **+** verde e, na fase seguinte, viram um Enxame, se ninguém os separar; Enxame com mais um Rato vira a Praga. A fusão gasta o turno dos dois e soma a vida que restava, os dobrões e o XP. **Maldição da Praga:** o golpe que tira vida faz o herói perder 3 por rodada até ela cair. A armadura não reduz, o escudo absorve e não acumula. |
| Sereia de Proa | **Canto:** a cada 3 turnos marca a casa do herói e as 4 vizinhas. Na fase inimiga seguinte ela canta no lugar do ataque, e quem ficou começa o turno andando até ela com todo o movimento, sem pisar em espinhos; depois ainda ataca e usa cartas. Atordoada, congelada ou encantada, ela perde o canto. |
| Papagaio Espectral | **Grito:** uma vez por turno, depois dos ataques, o aliado de maior ATQ a até 2 casas dele que alcança o herói ataca de novo. Ele não ataca nem contra-ataca, mantém distância e, sozinho na sala, para de fugir. |

- **Fôlego:** Agarrão, Puxão, peixe e Canto tiram movimento e nunca se somam. Só um pega o herói por fase inimiga e, depois dele, a fase seguinte é livre dos quatro ("RESISTIU").
- **Presença:** a sala tem o mesmo peso total de quando cada inimigo valia 1. Rato vale 0,5; Barril e Naufragado, 1,5; os outros, 1. No máximo um especial (Sereia ou Papagaio), ou dois em sala dupla e do andar 9 em diante; um grupo de 2 ou 3 Ratos.
- **Quando aparecem:** no primeiro terço do Arco 1, Marujo, Craca, Atirador e até 2 Ratos; no segundo, Barril e Naufragado; no último, Sereia, Papagaio e o terceiro Rato, que traz a Praga. No Arcade: andar 1, andares 2 e 3, e do 4 em diante.
- Na primeira vez de cada um, um aviso no alto da tela diz o truque dele (guardado em `vila.vistos`).

## Monstros da ilha

No Arco 2 e nos andares do Arcade que se passam na ilha, do folclore brasileiro em chamas. Regras em `public/js/isle.js` e números em `CONFIG_ISLE`. O Diabrete de Brasa, a Casca-Viva e a Salamandra só têm o ataque básico.

**Chão em brasa:** o herói que pisa nela, ou termina o turno em cima, queima por 2 rodadas (3 de vida cada, a mesma queimadura da Labareda da Fênix, sem acumular). Dura 2 turnos, não fere os inimigos e é escura, com fendas vermelhas; o fogo das cartas continua laranja e não fere o herói.

| Monstro | Habilidade |
|---|---|
| Onça de Cinza | **Emboscada:** a 3 casas ou mais do herói vira fumaça: só os olhos aparecem, sem barra de vida, e ela não pode ser alvo. Golpes em área acertam, e o lobo a encontra. Ferida ou marcada, fica visível até o fim do turno seguinte. O primeiro golpe saindo da fumaça causa metade a mais. |
| Mula sem Cabeça | **Investida:** a cada 3 turnos, alinhada com o herói e sem nada no meio, marca a linha até a parede ou a primeira árvore. No turno seguinte corre por ela e para no herói: ATQ × 2, como skill, e empurra 1 casa. Se bater numa **árvore**, derruba-a de vez e fica atordoada. |
| Colmeia Andante | **Enxamear:** cada golpe que a fere sem matar solta uma **Vespa**, até 3 por luta. Queimadura, sangramento e veneno não contam. As Vespas quase não têm vida e não dão XP nem dobrões. |
| Filhote de Boitatá | Ocupa 4 casas em fila: a cabeça e 3 de cauda, que segue o caminho dela. Só a **cabeça** sofre dano; a cauda bloqueia a passagem e os tiros. A casa que a ponta deixa fica em brasa. Anda 4 casas: vai até o herói, morde uma vez e gasta o resto serpenteando em volta. **Sem saída, morde a própria cauda:** perde a ponta, que volta a crescer quando ele anda, e fica atordoado. A sala dele tem no mínimo 11×8. |
| Saci Fagulha | Atira fagulhas do cachimbo a até 3 casas. **Travessura:** o tiro que fere esconde uma carta da mão por 2 turnos, nunca a principal, e ele foge num redemoinho. Cair devolve a carta na hora. |
| Curupira | **Acorda a mata:** a cada 3 turnos marca uma árvore encostada no herói, com as 8 casas em volta; no turno seguinte ela bate em quem ficou (ATQ × 2, como skill). Sem árvore ali, planta uma, até 2 por sala, sem fechar o caminho das portas. |
| Mãe-do-Ouro | A cada turno cura 20% da vida máxima do aliado mais ferido a até 3 casas (não a si mesma). Ao cair, deixa 8 dobrões no chão. |

- Atordoados, congelados ou encantados, a Mula e o Curupira perdem o golpe que tinham marcado.
- **Presença:** as mesmas regras do navio. Mula vale 1,5 e Colmeia, 2; os outros, 1. No máximo um entre Saci, Curupira e Mãe-do-Ouro, ou dois em sala dupla e em andar alto, e um Boitatá.
- **Quando aparecem:** no primeiro terço do Arco 2, a Onça; no segundo, a Mula, a Colmeia e o Boitatá; no último, o Saci, o Curupira e a Mãe-do-Ouro. No Arcade, todos desde o andar 21.

## Minibosses

| Miniboss | Mecânica |
|---|---|
| Midna (água) | A cada 2 turnos, com o herói em linha reta a até 3 casas e sem nada no caminho, troca o ataque por um jato. O jato é uma skill: causa ATQ × 2, reduzido pela defesa, e empurra o herói 1 casa. |
| Nayru (ar) | 4 de movimento e 2 ataques básicos por turno. Cada um pode receber contra-ataque. |
| Luna (terra) | A cada 3 turnos entra na terra e some do tabuleiro: não pode ser atingida, alvejada nem posta para dançar. No turno seguinte emerge ao lado do herói e ataca com +1 de ATQ. |

**Vida (29/12/2026):** no História, Midna 64 a 106, Nayru 52 a 86 e Luna 54 a 90, do começo ao fim do Arco 1. A conta mira lutas de 4 a 6 turnos com miniboss e de 6 a 9 com chefe grande. **No Arcade, cada andar soma 45 de vida e 0,8 de ATQ ao miniboss**, por cima da tabela (`CONFIG_MINI.hpPerFloor` e `atkPerFloor`); a Fênix ganha a mesma vida por andar, e o Vesbend, 100 por bloco.

### Minibosses XABLAU!! (Arco 2, a ilha)

As três voltam na ilha com o nome "XABLAU!!", o dado D8, **1 de redução de dano** e a mesma mecânica de antes, mais um **ataque em área**:

| Miniboss | Vida e ATQ, do começo ao fim do arco | Ataque em área |
|---|---|---|
| Midna XABLAU!! | 300 a 390 · 6 a 7 | **Maré:** alaga a fileira do herói e as duas vizinhas, na largura toda da sala. Quem fica toma o dano e é arrastado 2 casas para longe dela. |
| Nayru XABLAU!! | 260 a 345 · 5 a 6 | **Rajada:** marca a fileira ou a coluna do herói (a mais perto dela) e a atravessa inteira, por cima das árvores, parando na outra ponta. |
| Luna XABLAU!! | 270 a 350 · 6 a 7 | **Tremor:** ao mergulhar, marca as nove casas em volta de onde o herói está; no turno seguinte emerge ali e racha todas. Troca o ataque com +1 que ela fazia ao emergir. |

- As casas ficam marcadas com listras um turno antes e **não seguem o herói**: dois passos sempre bastam para sair.
- O golpe causa **ATQ × 3** como skill (o herói reduz metade do dado e a armadura) e não recebe contra-ataque. No turno do golpe a miniboss não se move nem ataca.
- A Midna e a Nayru usam o golpe no 2º turno da luta e depois a cada 4. O da Luna vem a cada mergulho.
- É um golpe no chão: acontece mesmo com o herói invisível. A invisibilidade só impede que uma área nova seja marcada.
- Os inimigos comuns da ilha (Diabrete de Brasa, Casca-Viva e Salamandra) têm as regras do Marujo, da Craca e do Atirador. Atirador e Salamandra recuam no máximo 3 vezes por luta (`CONFIG_COMBAT.retreats`); depois, ficam e enfrentam. O Arco 2 começa com o dano, o movimento e o dado do fim do Arco 1 e com bem mais vida, e sobe só vida e dano; são sempre 5 por sala (8 na dupla).

### A Fênix (chefe do Arco 2)

Minsay, a Fênix, é a única unidade que ocupa **4 casas** (2×2). Tem 620 de vida, ATQ 5, dado D12 e 1 de redução de dano. Luta sozinha, numa sala de 12×10 sem espinhos.

- **As 4 casas:** qualquer uma vale como alvo, e ela alcança quem estiver encostado em qualquer uma. Não pode ser empurrada (a Flecha Empurrão causa o dano, sem o empurrão). O Assassino se teleporta para uma casa em volta dela.
- **Ela não anda: voa.** Voa sempre que o herói está fora do alcance no turno dela e, de qualquer forma, a cada 4 turnos. Ao levantar, sai do tabuleiro por um turno e ninguém a atinge. A sombra do pouso fica marcada cobrindo a casa em que o herói estava. No turno seguinte ela pousa ali: quem ficou toma ATQ × 3 como skill e é arremessado para a casa livre mais próxima.
- **Bicada:** ataque básico, com contra-ataque normal.
- **Labareda:** uma a cada 2 Bicadas. Acerta sempre e não recebe contra-ataque. Causa metade do ATQ no contato e deixa o herói **queimando**: 3 de vida por rodada, por 3 rodadas, no fim da fase inimiga. A armadura não reduz (o escudo absorve) e a queimadura não acumula: uma Labareda nova só renova as 3 rodadas.
- **Selo da Fênix:** quando ela chega à metade da vida, vai para o centro da sala e o console dá lugar ao enigma: seis dados de doze faces e um número. São três tentativas, sem relógio. Selo rompido: ela perde 5% da vida. Selo que resiste: ela recupera 25% do dano já sofrido, e o enigma volta se a vida cair de novo à metade (no máximo três por luta).
- **Pena da Fênix:** só é entregue a quem rompe o primeiro Selo da luta. É um amuleto épico: equipado, faz o herói renascer uma vez com 30% da vida em vez de cair, e recarrega no descanso ou num andar novo.
- **No História ela não cai:** aos 25% da vida a tela fica preta e começa o final da história.
- **No Arcade** ela é a chefe grande dos andares da ilha (24, 28, 36 e 40; no 32 vêm só as três XABLAU!!) e precisa cair até 0. Tem 1.655 de vida no andar 24 (620 mais 45 por andar) e ganha mais 90 por bloco e +1 de ATQ a cada dois blocos. Com minibosses na sala, quem estiver nas casas dela quando ela pousa ou vai para o centro é só afastado, e durante o Selo ninguém age.

- O jogo avisa o que vem: um ≈ azul sobre a Midna e as casas da linha do jato marcadas, um ▼ laranja sobre a Luna no turno antes do mergulho, e o buraco no chão enquanto ela está debaixo da terra.
- As mecânicas valem nos dois modos.

## Classes, subclasses e cartas (Fase 6.5)

Os números ficam em `public/js/config.js` (`CONFIG_STATES`, `CONFIG_TRAPS`, `CONFIG_PET`, `CONFIG_CARDS`) e os textos das cartas, em `public/js/data/cards.js`. Todos são ponto de partida: nenhum foi confirmado em partida.

### Classes e subclasses

- Só **Guerreiro, Arqueiro e Mago** podem ser escolhidos. Assassino, Bardo e Ladino aparecem com cadeado; o desbloqueio ainda será definido. Viagem já em andamento com uma classe bloqueada segue até acabar.
- A classe base tem **5 habilidades**: a principal, sempre na mão, e 4 cartas que se acham no chão.
- No **nível 9**, ao fim da sala, o jogador escolhe uma de duas subclasses. A escolha vale até o fim da viagem (Arcade) ou da história (História).
- A subclasse dá uma **passiva**, uma **habilidade principal** nova (que toma o lugar da principal da classe) e abre o **quarto espaço da mão**. As 10 cartas da subclasse só vêm por achado.

| Classe | Subclasse | Passiva | Principal |
|---|---|---|---|
| Guerreiro | Bárbaro | Fúria: +1 de ATQ para cada 25% de vida que falta, até +3; cada abate recupera 1 de vida | Arremesso de Machado |
| Guerreiro | Templário | Aparar: 15% de chance de aparar um ataque básico inimigo e não sofrer dano | Golpe de Escudo |
| Arqueiro | Caçador | Companheiro: ganha o lobo | Marcar a Presa |
| Arqueiro | Patrulheiro | Emboscada: +3 de dano em inimigo com estado negativo | Armadilha de Caça |
| Mago | Fogo | Combustão: inimigo que termina o turno ao lado de um queimando leva 1 de dano | Bola de Fogo |
| Mago | Gelo | Frio Cortante: as cartas causam +3 de dano em alvo lento | Lança de Gelo |

- A principal do Mago base é o **Míssil Arcano**; a Lança de Gelo, com o lento, passou a ser a principal do Mago de Gelo.
- O **Aparar** é a única rolagem em porcentagem do jogo. O nome evita confusão com "Bloqueado", o estado de quem falha a Esquiva.

### Cartas de habilidade

- A mão tem 3 espaços (a principal e dois livres) e, com a subclasse, 4. Cada carta pode ser usada **uma vez por turno**, enquanto houver mana, e depois recarrega (ver "Mana").
- As cartas genéricas deixaram de existir. Cada carta pertence a uma classe ou a uma subclasse e só cai para o herói certo.
- **Sorteio:** antes da subclasse, cai uma carta base que o herói ainda não tem; depois, as base que faltam e as da subclasse, juntas, com peso por raridade (comum 60, incomum 30, rara 10). Sem carta nova, cai uma pilha de dobrões.
- **Cadência:** carta de habilidade e carta de equipamento saem de sorteios separados. No História, o ciclo de 4 salas comuns é nada, habilidade, item, equipamento; a sala dupla dá habilidade e item. No Arcade, cai uma carta a cada duas salas comuns, alternando habilidade e equipamento.
- **Como a carta acha o alvo:** o jogo é comandado só pelos botões do console. A carta escolhe sozinha o inimigo encostado, ou o que está em linha reta, a começar pelo lado para onde o herói está virado.
- **Dano das cartas:** "N× ATQ" é o ATQ atual do herói multiplicado por N, com a regra das skills: acerta sempre, e o alvo reduz metade do dado de defesa.
- Efeitos "neste turno" acabam quando o turno do herói termina. Efeitos "até o fim da fase inimiga" (armadura das cartas, Represália, Pele Grossa, Manto de Chamas, Escudo Arcano) acabam quando os inimigos terminam de agir.

### Estados nos inimigos

| Estado | O que faz | Chefes e minibosses |
|---|---|---|
| Queimadura | Perde 3 de vida no fim de cada fase inimiga | Vale (ninguém é imune, nem a Fênix) |
| Sangramento | Perde 2 de vida no fim de cada fase inimiga | Vale |
| Veneno | Perde vida no fim de cada fase inimiga. Só vem de armas. Cada aplicação soma 1 ao dano, até o limite da arma | Vale |
| Lento | Movimento reduzido (metade) | Vale |
| Cego | Ataca com desvantagem; quem luta à distância só alcança a casa ao lado | Imunes |
| Preso | Ataca, mas não anda | Ficam lentos |
| Atordoado | Perde o turno | Imunes (levam só o dano da carta) |
| Congelado | Perde o turno, como o atordoado | Ficam lentos |
| Marcado | Os ataques do Caçador e do lobo contra ele causam +2 de dano; o lobo o persegue | Vale |
| Vulnerável | Leva +50% de dano de tudo | Vale |
| Acuado | Ataca com desvantagem (Uivo do lobo) | Vale |

- **Imune no turno seguinte:** quem perdeu um turno atordoado, congelado ou dançando não pode perder outro logo em seguida. Volta a valer um turno depois.
- Repetir um estado **renova a duração**, sem somar o dano; só o veneno acumula. Uma carta mais forte sobe o dano (a Chama Viva leva a queimadura a 4).
- O dano da queimadura e do sangramento acontece no fim da fase inimiga, sem dado e sem armadura. Quem cai assim é abatido normalmente: dá XP e, se era o último, a sala é dada como limpa.
- Estado posto durante a fase inimiga (por uma armadilha) começa a contar na rodada seguinte: "lento por 2 turnos" vale dois turnos do inimigo.

### Armadilhas e chão marcado

- A **armadilha** arma na casa à frente do Patrulheiro, e a prévia mostra onde. Com essa casa ocupada, ela fica na casa dele e só pega alguém depois que ele sai. Cabem **3 por sala**; a quarta apaga a mais antiga. Todas somem ao sair da sala.
- Dispara o primeiro inimigo que entrar na casa, andando ou empurrado. Os inimigos não enxergam as armadilhas e não desviam. Quem pisa não anda mais naquele turno. O herói e o lobo não disparam.

| Armadilha | Efeito em quem pisa |
|---|---|
| De Caça | 1× ATQ e lento por 2 turnos |
| De Espinhos | 2× ATQ e sangramento por 3 rodadas |
| De Fumaça | Cego por 2 turnos; os inimigos ao lado também |
| Rede | Preso por 2 turnos |

- **Chão em chamas** (Mago de Fogo): o inimigo que entra na casa, passa por ela ou termina o turno nela fica queimando por 2 rodadas.
- **Chão consagrado** (Templário): o inimigo que termina o turno nele perde 3 de vida; o herói recupera 2 por rodada enquanto estiver ali.

### Oração e Escudo da Fé

As duas rendem menos a cada uso **na mesma sala**: 100%, 66%, 33% e, do quarto uso em diante, 10%. Cada uma conta os seus usos, e a conta recomeça na sala seguinte.

### O lobo do Caçador

- **Números:** o lobo tem ATQ e vida próprios. Começa com ATQ 8 e 40 de vida, tem 3 de movimento e usa o dado do Caçador. Ao chegar, recebe a parte dele das melhorias que o Caçador já tinha escolhido (metade do ATQ e um quarto da vida).
- **Melhorias de nível do Caçador:** em vez de duas opções, são quatro, e cada uma dá a maior parte a um dos dois e um pouco ao outro, para a classe não ficar para trás por dividir os pontos. Meio ponto de ATQ só conta quando fecha um inteiro. Nos níveis múltiplos de 10 aparecem também as duas melhorias especiais do herói.

| Opção | Caçador | Lobo |
|---|---|---|
| Caçador +1 ATQ | +1 ATQ | +½ ATQ |
| Caçador +8 PV | +8 de vida | +2 de vida |
| Lobo +1 ATQ | +½ ATQ | +1 ATQ |
| Lobo +6 PV | +3 de vida | +6 de vida |

- **Turno:** age sozinho, logo depois do Caçador e antes dos inimigos. Vai até o inimigo marcado, ou o mais próximo, e morde. Não há botão para comandá-lo; o jogador o dirige com Marcar a Presa e com as cartas.
- **Inimigos:** vão atrás de quem estiver mais perto, o Caçador ou o lobo. No empate, o Caçador.
- **Prende:** inimigo encostado no lobo faz teste de Esquiva para sair, como faz com o herói.
- **Passagem:** andar para a casa do lobo troca os dois de lugar. Fora de combate, o lobo segue o Caçador.
- **Dano em área:** Maré, Rajada, Tremor e o pouso da Fênix acertam o lobo. Ele não pisa em espinhos nem dispara armadilhas.
- **Sala limpa:** o lobo de pé recupera 8 de vida, como o herói.
- **Queda:** se cair, volta na sala de combate seguinte com 75% da vida. O descanso cura tudo. Com a carta Cuidar do Lobo, ele volta na rodada seguinte, com 35% da vida.
- Abate do lobo dá XP ao Caçador.

### Cartas de equipamento

- São 30, em quatro faixas: inicial (10), intermediário (9), forte (7) e épico (4). Valem para todas as classes.
- Cada uma tem um bônus e uma penitência. **A penitência cresce junto com o bônus**, pesando um pouco menos que ele a cada faixa: no inicial os dois lados se equivalem; no épico o bônus é enorme e a penitência é cara.
- A penitência de vida é sempre em porcentagem da vida máxima, e nenhuma carta usa "−1 alcance" como penitência, porque isso não tira nada de quem já tem alcance 1.
- "−50% do movimento" arredonda para baixo, com mínimo 1.
- **A penitência de movimento tem de ser paga:** com o movimento já em 1, outra carta que tira movimento não pode ser equipada, e a bota ou a carta que dá o movimento não sai enquanto a outra estiver na mão.
- **Pôr e tirar não cura nem gasta:** a vida atual sobe e desce junto com o máximo. Vale para cartas e itens, que só podem ser trocados fora de combate.
- A mão tem 2 espaços de equipamento. A carta dura até o fim do andar (Arcade) ou do arco (História).
- **Faixa sorteada pelo trecho do andar ou do arco:**

| Trecho | Inicial | Intermediário | Forte | Épico |
|---|---|---|---|---|
| Primeiro terço | 70% | 30% | — | — |
| Segundo terço | 30% | 50% | 20% | — |
| Último terço | 10% | 35% | 40% | 15% |

## Armas (28/12/2026)

São 240 no jogo, 80 por classe: 20 iniciais, 20 intermediárias, 20 fortes e 20 épicas.

**Atributos**, além de ATQ, vida, redução, movimento, alcance e cura ao abater:

| Atributo | Como conta |
|---|---|
| Dano das cartas | Cheio em carta de um alvo; metade, arredondada para cima, por alvo nas de área. Armadilhas, lobo, Atiçar e chão marcado não ganham |
| Dano no contra-ataque | Soma depois da divisão por dois |
| Dano no primeiro golpe da sala | O primeiro ataque básico que acerta ou a primeira carta de dano; contra-ataque não conta |
| Dano em inimigo ferido | O alvo está com metade da vida ou menos antes do golpe. Vale em ataque básico, contra-ataque e carta |
| Dano em inimigo encostado | O alvo está na casa ao lado. Vale nos mesmos golpes |
| Escudo no começo da sala | Só em sala com inimigos; dura até o fim dela |
| Vida ao limpar a sala | Junto com os 8 de sempre, sem passar do máximo; sala de chefe não conta |
| Dobrões por sala | Somados antes do bônus em porcentagem das cartas de equipamento |

**Efeito próprio:** cada arma forte e épica tem um, escrito abaixo dos números dela. As regras comuns:
- **Efeito não puxa efeito.** Raio, estilhaço e espinho causam dano direto, sem dado nem armadura, e não contam como golpe.
- **Raio** salta para o inimigo mais próximo a até 2 casas do alvo.
- **Chefes e guardiões** não são empurrados, executados, cegados nem presos por armas.
- **Contadores** (a cada 3 cartas, a cada 3 acertos) valem na sala, e as etiquetas do tabuleiro mostram quanto falta.
- O bônus de vida máxima da Espada de Coral Vivo entra e sai junto com ela.
- **Ataque básico que acerta vários** (linha, leque, três casas à frente): uma rolagem de ataque vale para todos, e cada inimigo rola a própria defesa. Só o alvo principal contra-ataca. A mira marca todos.
- **"1× ATQ" e "metade do dano"** de explosão, sino, corrente e teia são dano direto. A explosão de quem morre queimando ou congelado pode puxar outra: é a única exceção à regra de cima.
- **Estados que acumulam** só com duas armas: Arco da Hemorragia (sangramento, até 8) e Grimório Proibido (queimadura, até 9).
- **Aliados das armas** (fantasma, lobos espectrais, gêmeo, sol) existem só na sala e agem depois do lobo, antes dos inimigos. Fantasma e gêmeo podem ser atacados: o inimigo vai em quem está mais perto, como com o lobo. Lobos espectrais e sol, não. O herói troca de lugar com um aliado andando até ele. O sol não ocupa casa.
- **Carta repetida** (Espelho, Cajado Fantasma, Gêmeo de Gelo): sai de graça, com metade do dano, da cura e do escudo; os estados saem inteiros. Sacrifício e Meditar não se repetem, e a repetição não ativa a arma.
- **Pagar com vida** (Adaga do Pacto): 4 de vida por MP que faltar, e tem de sobrar 1. O turno acaba sozinho quando só resta carta paga assim.
- **Mira livre** (Besta Lança-Armadilhas): com a prévia da armadilha aberta, as setas movem a mira em vez do herói; no PC, um clique na casa dispara.
- **"Por andar"** (Recusa a Morrer, Troféus) zera no andar ou arco novo; a Recusa volta também no descanso.

**Elemento das cartas:** fogo, gelo, sagrado, arcano e sangue, com um símbolo no canto da carta. Hoje quatro armas olham para ele: Cajado de Brasa e Varinha de Pavio (fogo), Orbe do Mar Congelado (gelo) e Martelo da Capela Afundada (sagrado).

## Resolução e apresentação

- Durante a rolagem e a animação, o jogo não aceita comandos.
- Ataque ou carta a distância dispara um projétil próprio, e o dano só acontece quando ele chega.
- **Painel dos dados,** no canto de cima à esquerda do tabuleiro: o rosto de cada um e o dado na forma real (D4 a D20), que gira, cai e mostra o resultado numa etiqueta. O dado que vale fica grande e o descartado, pequeno e apagado. O 1 que custou caro é vermelho e o crítico, dourado. Fica 1,9 s; com um duelo novo, o anterior encolhe e desce. O golpe não espera pelo painel.
- Carta ou golpe que não rola ataque mostra o símbolo dele no lugar do dado. Golpe em vários alvos vira um duelo só, com o total ("3 ALVOS: 24").
- Etiquetas: o dano, ERROU, DEFENDEU, NO ESCUDO, APAROU, SEM DEFESA, CRÍTICO, ESQUIVOU e BLOQUEADO.
- Sobre a cabeça sobem só o dano, a cura e os efeitos (PRESO, EMPURRÃO, INVISÍVEL). Os efeitos ativos ficam no canto direito do tabuleiro.
- A aba Mensagens do menu guarda a conta completa de cada golpe.
- A morte do último inimigo encerra o combate sem nova fase inimiga. Morte e experiência são aplicadas uma vez só.

## Valores definidos na revisão de 22/12/2026

O documento original deixava quatro valores em aberto. Ficaram assim, para rever depois de jogar:

| Regra | Valor |
|---|---|
| Bônus quando o defensor tira 1 | +2 de dano |
| Contra-ataque | metade do dano, arredondado para baixo; inteiro para o Guerreiro cercado |
| Redução de skill | metade do dado de defesa, arredondado para baixo, mais a armadura |
| Esquiva | passa com 3 ou mais |
