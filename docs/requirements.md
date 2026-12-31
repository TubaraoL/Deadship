# Requisitos do jogo publicado

## Objetivo e experiência
Manter uma versão jogável em português brasileiro de *O Navio Amaldiçoado do CAPITÃO!! Vesbend*, acessível pelo navegador e instalável no celular como app em tela cheia. O jogo é feito de `public/index.html` (marcação), `public/css/` (estilo) e `public/js/` (regras, em módulos).

## Jogo
O jogador explora um navio pirata fantasma por salas conectadas, com portas, minimapa, obstáculos, encontros e uma sala de chefe. Preservar as regras e a geração definidas em `CONFIG_MAP`, as seis classes, combate, cartas, níveis, mana, poções, itens, loja e efeitos existentes. Aumentar moderadamente a dificuldade com PV base dos inimigos 10% maiores e escalonamento por calor de 10% por ponto, sem alterar mapa nem quantidade de salas.

As portas ficam na moldura, uma casa para fora do tabuleiro. Abertas, fechadas pela luta ou trancadas, nunca ocupam uma casa de jogo.

Cada porta mostra a que sala leva: comum; dupla, com duas portas juntas (o herói passa pelo meio); loja, com toldo e moeda; descanso, com lampião e lua; guardião, de ferro e com caveira, que se apaga depois da vitória; chefe, com a caveira coroada; e trancada, com cadeado. No navio são de madeira e, na ilha, arcos de plantas (com espinheiro e caveira de boi no guardião). Elas amaldiçoam ou queimam com o lugar.

## Nick e ranking
- Antes de jogar, é preciso confirmar um Nick de 2 a 16 caracteres. Ele fica lembrado neste navegador: com um Nick válido salvo, o jogo abre direto na tela inicial, e "Trocar Nick" (na tela inicial e no menu da vila) permite mudá-lo.
- O Nick aparece publicamente no placar; não solicitar nome real, e-mail ou outros dados pessoais.
- O ranking fica num mural na casa da Setealém, ao lado do caldeirão, no menu da vila e no menu de uma viagem. Mostra a lista geral (não separada por classe): sprite da classe, Nick, andar, salas limpas e nível. Sem resultados, a lista fica vazia, sem mensagem ou linha artificial.
- Abaixo do Top 10, uma comparação visual por classe mostra apenas classes com partidas: barra do melhor andar alcançado, marca da média de andares e quantidade de partidas. Não é um ranking separado por classe; sem partidas, o comparativo fica vazio.
- Cada Nick normalizado mantém apenas seu melhor resultado. Critério de ordenação: andar mais alto (campo `cycle` no sistema); em empate, mais salas limpas; depois, nível mais alto. O resultado da viagem é enviado ao final da partida.
- Cada partida tem um identificador único para deduplicar reenvios e manter corretas as estatísticas agregadas por classe.
- É um placar por Nick, sem conta/autenticação. Como o jogo roda no navegador, dados de score enviados pelo cliente podem ser manipulados; validar formato e limites reduz erros, mas não torna o ranking antitrapaça. Um limite de envios por IP (firewall da Vercel) reduz abuso.

## Tela inicial e vila (Fase 8)
- A tela inicial mostra o nome do jogo e "Jogar", que abre a viagem em andamento se ela foi a última coisa jogada, ou a vila. Na primeira vez, o jogador escolhe o herói num carrossel (as classes bloqueadas aparecem com cadeado).
- **A vila é a base do jogo e não dá para pular.** Sem turnos nem inimigos, o herói anda livre; encostar numa pessoa ou objeto só mostra o botão do que dá para fazer ali (Falar, Ver, Olhar, Dormir, Subir…); a ação começa com um toque nele ou com o A. Vida, mana e cartas ficam escondidas.
- **Lugares:** casa do herói (cama e baú), praça (as passagens, com as placas suspensas por hastes, e o Fantasma), Rua do Mercado (loja do Seu Oscar e a forja do Tião Bigorna), Pátio de Treino (o General Lisado, o boneco e os outros heróis), casa da Setealém (caldeirão e mural do ranking) e porto (navio ou barquinho). A Floresta de Xarompson só é atravessada na primeira ida ao porto.
- **Arcade:** começa na cama, como um pesadelo. Ao cair, o herói acorda em casa com dobrões negros, conforme salas limpas, andares e blocos concluídos.
- **História:** o Arco 1 sai do navio, no porto; concluído, o navio some e o Arco 2 sai do barquinho. Ao cair, o amuleto da Setealém traz o herói de volta à casa dela.
- **Personagens:** um por classe aberta. Cada um tem a própria história, a própria viagem do Arcade, os próprios dobrões negros e melhorias. Falar com outro herói no pátio, ou escolher na tabela do General, troca de personagem, sem apagar nada.
- **Caldeirão da Setealém:** melhorias permanentes do personagem, compradas com dobrões negros (vida, ATQ, mana, poções, dobrões, cartas de ação e um Último Fôlego). **Valem só no Arcade.** O Seu Oscar troca dobrões negros por poções para o próximo pesadelo.
- **Primeira visita,** uma vez por jogador, de morador em morador, com uma seta e um texto no alto mostrando o próximo: os sonhos, acordar em casa, o **Fantasma** da praça (controles), o Seu Oscar (comprar as duas poções), o Tião Bigorna (vestir duas armas de faixas diferentes), o General Lisado (resumo e luta de treino) e a Setealém (os dois caminhos e o amuleto). Os modos abrem depois da conversa com ela. Na primeira ida ao porto, os amigos (Bardo, Assassino e Ladino) acompanham o herói e somem na névoa.
- **O Fantasma** é o do console. Ele fala com quem está do outro lado da tela, pergunta "computador ou celular?" (com o palpite do jogo) e pede um botão por vez, com uma frase para o acerto e outra para o erro; no terceiro erro no mesmo botão, uma luz aponta o certo. "Já sei jogar" pula tudo e entrega o amuleto. Depois ele fica na praça, soltando alfinetadas em balão a cada 12 segundos, nunca durante uma conversa. A resposta sobre o aparelho decide se as dicas falam em teclas ou em botões (`usesKeys`, em `device.js`).
- **Pão do Seu Oscar:** mesmo preço e mesma bolsa da poção de vida; conta como uma.
- **Explicações:** Seu Oscar, Tião Bigorna e o General respondem perguntas num menu que dá para rever (`TOPICS`, em `data/vila.js`), com a tecla ou o botão do aparelho em uso. O General compara as classes abertas (`CLASS_GUIDE`).
- **Forja do Tião:** por 20 dobrões negros, uma peça ao acaso da classe, para pegar ou vender por 10. A forja pode ser melhorada três vezes e passa a entregar peças fortes e épicas.
- **Baú de peças:** 8 por personagem. Antes de dormir, o jogador escolhe até uma por lugar do corpo. Morrer, ou abandonar o pesadelo, perde o que foi junto.
- **Andar seguro:** a cada 4 andares do pesadelo, depois do chefe grande, uma sala sem inimigos com uma cama (acordar: o pesadelo acaba, o que está vestido vai para o baú e o resultado vai para o ranking) e uma escada (continuar).
- **Teste de builds:** o General monta uma luta com classe, subclasse, cartas, equipamento e fase à escolha, contra um boneco, uma sala comum ou um miniboss, e mostra o resultado. Não rende nada.
- **Treino:** o boneco do pátio abre uma luta de mentira com as regras de verdade, em seis passos. Não é salva, não rende dobrões negros e não vai para o ranking. É opcional; a cama e o navio lembram dela a quem ainda não treinou.
- "Voltar à vila", no menu de uma viagem, a deixa salva. Começar outro pesadelo com um em andamento pede confirmação; o abandonado envia o resultado ao ranking e rende os dobrões negros dele.

## Modo História
- A história pertence ao personagem. "Recomeçar esta história do zero", no porto, pede confirmação e apaga só o progresso da história dele.
- A história é dividida em arcos. Por enquanto existe o Arco 1 (o navio); ao concluir o último arco que existe, o porto mostra o próximo como "em breve".
- O mapa do arco é um navio comprido, numa grade de 12×3 com 20 a 28 salas: entrada na proa, chefe na popa e, em cada metade, uma loja, um descanso e uma sala dupla. O mapa é sorteado a cada tentativa e revelado conforme o jogador explora.
- A popa é fixa e em linha: porta trancada, Loja final e chefe. A Loja final e a sala do chefe aparecem no mapa desde o início.
- O minimapa mostra 6 colunas e acompanha o jogador. Tocar nele abre o mapa completo, nos dois modos; o mesmo mapa fica na aba "Mapa" do menu. O mapa completo tem casas grandes com o símbolo de cada sala, legenda, e pode ser arrastado para os lados. A sala vizinha de uma já visitada aparece com o tipo dela, escurecida até a visita, porque a porta já o mostra.
- A dificuldade sobe um nível ("tier") a cada sala de combate nova, incluindo as salas de miniboss. Entrada, lojas (também a Loja final), descansos e salas revisitadas não contam. O chefe usa sempre o tier máximo. A vida e o dano dos inimigos sobem em linha reta da primeira à última sala (`CONFIG_STORY` e `CONFIG_ARCS`); no terço final do Arco 1 e em toda a ilha eles andam uma casa a mais e têm um degrau de dado a mais. A sala dupla tem 1,6 vez os inimigos de uma comum. A dificuldade que reage ao desempenho ("calor") não vale no História.
- Morrer não encerra a história e não envia nada ao ranking: o herói volta ao início do arco com vida e mana cheias, num mapa novo. Ficam o nível, a experiência e as melhorias de nível; perdem-se as cartas, os itens, os dobrões e as poções ganhos no arco.
- Ao concluir um arco, o jogo grava um checkpoint com as cartas de habilidade, os itens, os dobrões e as poções. As cartas de equipamento não entram.

## Combate
As regras completas estão em [regras-de-combate.md](regras-de-combate.md). Em resumo:
- O turno do jogador tem três recursos independentes: movimento, ataques básicos e mana para as cartas de ação (cada carta da mão, uma vez por turno, e depois ela recarrega por 1 a 4 turnos; a principal volta todo turno). A mana volta cheia a cada turno, e o máximo sobe com o nível, de 3 a 5, igual para todas as classes. Atacar não encerra o turno; o jogador encerra com PULAR TURNO, e o turno só termina sozinho quando não sobra nada utilizável.
- Cada combatente tem um dado (D4 a D20). O ataque básico é um duelo: o atacante rola dois dados e usa o maior, o defensor rola um, e o dano é ATQ + ataque − defesa − armadura. Tirar 1 no dado principal é erro; defensor que tira 1 fica sem defesa. Não existe mais chance de acerto em porcentagem.
- Crítico só com 20 num D20; contra chefe ou miniboss, o golpe crítico não passa de 40% da vida máxima do alvo. O dado do herói começa em D6 e sobe um degrau a cada vitória sobre o Vesbend.
- Depois de um ataque básico, o defensor contra-ataca com metade do dano se tiver alcance, dos dois lados. O Guerreiro cercado por 2 ou mais inimigos contra-ataca com dano inteiro. Skills acertam sempre, são reduzidas pela defesa e não provocam contra-ataque.
- Quem está encostado num oponente e tenta se afastar testa a Esquiva, uma vez por turno; se falhar, fica Bloqueado.
- Durante a rolagem e a animação o jogo não aceita comandos. Os dados rolados e o dano sobem sobre os combatentes, e a aba Mensagens guarda a conta de cada golpe.

## Classes, subclasses e cartas

- Três classes podem ser escolhidas: Guerreiro, Arqueiro e Mago. As outras três aparecem com cadeado, com o texto "Em breve", e não podem ser escolhidas.
- Cada classe tem uma habilidade principal, sempre na mão, e quatro cartas base, que se acham no chão.
- No nível 9, ao fim da sala, o jogador escolhe uma de duas subclasses: Bárbaro ou Templário (Guerreiro), Caçador ou Patrulheiro (Arqueiro), Fogo ou Gelo (Mago). A escolha vale até o fim da viagem ou da história. Confirmada a escolha, toca uma cena curta da subclasse, com o herói do jogador, que segue sozinha.
- A subclasse dá uma passiva, troca a habilidade principal e abre o quarto espaço da mão. Antes dela, o quarto espaço aparece com cadeado e o texto "SUB".
- Cada subclasse tem dez cartas próprias, que só caem para quem a escolheu.
- O Caçador luta ao lado de um lobo, que age sozinho. O Patrulheiro arma armadilhas na casa à frente dele. O Mago de Fogo põe fogo nos inimigos e no chão. O Mago de Gelo deixa os inimigos lentos e bate mais forte neles.
- As cartas de equipamento são 30, em quatro faixas, cada uma com um bônus e uma penitência. As mais fortes aparecem perto do chefe.
- Uma partida salva antes desta versão continua jogável: as cartas que deixaram de existir saem da mão e da coleção.
- As regras completas estão em [regras-de-combate.md](regras-de-combate.md).

## Arcade por andares
- A viagem do Arcade é contada em andares. Cada andar é um mapa novo de 6×3, com entrada, loja, descanso, sala dupla e a sala do chefe do andar.
- O lugar muda a cada 20 andares: do 1 ao 20 a viagem é no navio; do 21 ao 40, na ilha, com os inimigos e o cenário dela, as minibosses XABLAU!! como chefes de andar e a Fênix no lugar do Vesbend (sozinha no 24, com uma XABLAU!! no 28, o trio no 32, com duas no 36 e as quatro no 40); do 41 em diante volta ao navio, mais forte, e segue alternando. A chegada ao andar 21 toca a cena de transição.
- Os andares vêm em blocos de quatro. Nos três primeiros de cada bloco, o chefe do andar é um miniboss, em rodízio sorteado sem repetir dentro do bloco. O quarto é o do chefe grande:

  | Andar | Chefe |
  |---|---|
  | 4 | Vesbend sozinho |
  | 8 | Vesbend e um miniboss |
  | 12 | Os três minibosses, sem o Vesbend |
  | 16 | Vesbend e dois minibosses |
  | 20 em diante, a cada quatro | Vesbend e os três minibosses |

- Os inimigos comuns ficam mais fortes a cada andar: mais um por sala (até 12), mais vida e mais dano. O ritmo é leve até o andar 4 e bem maior do 5 em diante (`CONFIG_ARCADE.foes`). Os minibosses ganham vida e ATQ a cada andar, e o Vesbend (95 de vida base), vida a cada bloco (`CONFIG_MINI`, `CONFIG_ARCADE`).
- Modo História, Arco 2 (a ilha): concluído o Arco 1, a janela de vitória oferece "Seguir para a ilha", que toca a cena de transição e começa o arco com o que o herói guardou, e "Voltar à vila", de onde se vai à ilha no barquinho. A ilha tem praia, mata e santuário, inimigos próprios, o Mascate da Mata no lugar da lojista, a fogueira no lugar das redes e as minibosses XABLAU!!, com ataque em área avisado. O cenário queima conforme o jogador avança. A porta do santuário abre com as três derrotadas e leva à chefe: Minsay, a Fênix, que ocupa 4 casas, voa em vez de andar e, na metade da vida, fecha-se no Selo, um enigma de dados. Quem rompe o primeiro Selo ganha a Pena da Fênix. Aos 25% da vida dela vem o final da história, com a pergunta de Dorma, e a tela inicial passa a mostrar o Arco 2 como concluído. Na sala há um retrato do Capitão que responde ao ataque com uma mensagem.
- Recompensa do chefe do andar, direto na mochila: o miniboss dá um item forte (sem item forte novo, 12 dobrões); o trio do andar 12 dá um item forte e uma pilha de dobrões; o Vesbend dá o item épico e, se o jogador já o tem, uma pilha de dobrões.
- O dado do herói sobe a cada vitória sobre o Vesbend: D8 no andar 4, D12 no andar 8 e D20 no andar 16.
- Entre um andar e outro: cura de 50% da vida, e as cartas de equipamento expiram.
- Viagens salvas antes dos andares continuam de onde estão: a volta em que estavam conta como o andar de mesmo número, o mapa salvo ainda termina no Vesbend, e as regras novas valem do andar seguinte em diante.
- O ranking ordena por andar, depois salas limpas e nível. Registros anteriores aos andares não são comparáveis e ficam como estão.

## Maldição do navio
- O tabuleiro muda conforme o jogador avança. Cada sala guarda um nível de maldição, de 0% a 100%, no momento em que é descoberta, e mantém esse visual quando o jogador volta a ela.
- No Modo História o nível segue as salas de combate enfrentadas; loja, redes e entrada ficam com o nível do momento da primeira visita, e a sala do chefe é sempre 100%. No Arcade o nível segue o andar dentro do bloco de quatro: 0%, 33%, 67% e 100%.
- Cores: a madeira do piso e da moldura vai do marrom para um roxo azulado; o mar, do azul escuro para um violeta quase preto; portas e espinhos acompanham. O brilho em volta do tabuleiro passa do ciano para o roxo.
- Efeitos: a partir de 33%, névoa rasteira dentro da sala e luzes fantasma em ciano sobre o mar; de 67% em diante, mais fortes. Eles se mexem a uns 8 quadros por segundo e ficam parados para quem pediu "reduzir movimento".
- No História, de 67% em diante, os inimigos comuns têm uma aura lilás nos pés: é onde eles ganham movimento e um degrau de dado.
- Não mudam: herói, inimigos, barris, itens, cartas, minimapa, as marcações de alcance e de ameaça, o painel e o console.

## Minibosses
- São três: Midna (água), Nayru (ar) e Luna (terra). No História cada um luta sozinho, numa sala própria; no Arcade eles são chefes de andar e, nos andares de chefe grande, lutam em grupo. Cada um tem uma mecânica própria: a Midna lança um jato em linha que empurra o herói, a Nayru ataca duas vezes por turno e a Luna entra na terra, fica um turno sem poder ser atingida e emerge atacando. O jogo avisa o jato e o mergulho um turno antes.
- Vida e dano seguem uma tabela própria, do começo ao fim do caminho: Midna de 60 a 96 de vida e de 3 a 4 de dano, com 2 de movimento; Nayru de 36 a 60 e de 2 a 3, com 4 de movimento; Luna de 48 a 78 e de 3 a 4, com 2 de movimento.
- No História, há um miniboss em cada terço do navio (proa, meio e popa), em ordem sorteada. A sala só ganha o símbolo no mapa depois de descoberta, e o símbolo fica apagado quando ele é derrotado.
- No História, a entrada da Loja final fica trancada até os três caírem. Tentar passar antes mostra "A porta só abre com os três guardiões derrotados (1/3)". O painel mostra o contador "☠ 1/3" ao lado do arco.
- No Arcade não há sala de miniboss: o miniboss é o chefe do andar (ver "Arcade por andares"). Não há contador nem porta trancada.
- No Arcade, a força segue o bloco de quatro andares: bloco 1 com os números iniciais, bloco 2 com os do meio, bloco 3 com os finais e, depois disso, crescendo a cada bloco. A dificuldade que reage ao desempenho não muda o miniboss.
- Ao ser derrotado, o miniboss é puxado por um portal que se abre no chão. No História ele deixa no chão um item forte que o jogador ainda não tem; se o jogador já tem todos, deixa dobrões.
- No História, o Vesbend também some pelo portal no fim do arco. No Arcade, ele continua se desfazendo em névoa.

## Cenas de introdução e de transição
- A abertura foi dividida pela primeira visita à vila: os sonhos (o navio e o pirata chamando o Nick) tocam antes de o herói acordar; a da Setealém, na casa dela; a do porto, na primeira chegada. Cair na História toca a cena do amuleto.
- A entrada na sala de um miniboss mostra uma cena curta, com o nome e o título dele, e segue sozinha. A entrada na sala do Vesbend tem dois quadros com fala. As duas tocam sempre que a luta começa, nos dois modos.
- A cena ocupa o lugar do tabuleiro. As falas aparecem numa caixa de texto, letra por letra; um toque completa a fala e o seguinte avança. O botão "Pular" encerra a sequência.
- O herói que aparece nas cenas é o do jogador, com a classe e o equipamento dele.
- Durante a cena o jogo não aceita comandos. Com "reduzir movimento" ligado no aparelho, a cena fica parada e o texto aparece de uma vez.

## Itens e recompensas
- O herói tem quatro espaços de equipamento: arma, armadura, amuleto e bota. A bota aparece no personagem quando equipada.
- São 279 itens, em quatro faixas: 72 iniciais, 74 intermediários, 72 fortes e 61 épicos; 240 são armas, 80 por classe. Itens só dão bônus, sem desvantagem: ataque, vida e redução em qualquer faixa; movimento e cura ao abater a partir de intermediário (item não dá mana); alcance só em fortes e épicos. As armas têm ainda oito atributos só delas (dano das cartas, do contra-ataque, do primeiro golpe da sala, em inimigo ferido ou encostado, escudo no começo da sala, vida e dobrões ao limpar a sala). Inicial tem 1 atributo; intermediário e forte, até 2; épico, até 3.
- Cada arma forte ou épica tem também um efeito próprio (as épicas mudam o jeito de jogar), escrito junto dos números dela na loja, na mochila, na forja e no aviso de item (regras em `regras-de-combate.md`, "Armas").
- Armas e armaduras são de uma classe: o Guerreiro usa espadas, machados, lanças, martelos, escudos e armadura pesada; o Arqueiro, arcos, bestas e armadura leve; o Mago, cajados, varinhas, orbes, grimórios e robes. Amuletos e botas servem para todos. Sorteio, loja e recompensas só mostram o que a classe pode usar.
- Depois da escolha da subclasse, as armas feitas para a outra deixam de aparecer nas recompensas e na loja; quem já tem uma pode usá-la. A forja da vila sorteia entre todas.
- A arma equipada aparece na mão do herói com o desenho do próprio ícone, passando da casa dele. O robe e a armadura aparecem com a cor do item.
- Numa viagem começada antes dessa regra, o item de outra classe continua equipado até ser tirado; depois disso só serve para vender.
- Cada item tem um ícone em pixel art, com um brilho na cor da faixa: branco, verde, roxo ou dourado. Poções e a garrafa de rum mantêm os símbolos.
- A loja vende 4 itens, só iniciais e intermediários que o jogador ainda não tem, mais as poções e o rum. A chance de intermediário cresce com o avanço: 20%, 50% e 80% (por terço do arco no História; nos três primeiros andares, no Arcade).
- Itens fortes e o épico nunca são sorteados para a loja nem para sala comum. O item forte só vem de miniboss e o épico, do Vesbend, direto na mochila e anunciado na tela de vitória. No Arcade, o Vesbend que não tem mais o épico para dar entrega uma pilha de dobrões que cresce a cada bloco.
- No História, as salas de combate comuns seguem um ciclo de quatro: nada, carta, item, nada. A sala dupla dá sempre uma carta e um item e não entra na contagem. O item cai no chão, como as cartas, e vai para a mochila ao ser pego. Toda sala continua dando dobrões e vida.
- O sorteio escolhe primeiro o espaço do corpo e depois a peça, para as armas, que são a maioria, não tomarem o lugar do resto. O épico do Vesbend é sorteado entre os que o jogador não tem.
- O sorteio nunca repete um item que o jogador já tem, que está no chão de alguma sala ou numa loja. Sem carta ou item novo para entregar, a sala dá dobrões.
- No Arcade, as salas só deixam cartas: uma a cada duas salas comuns limpas (a primeira não dá, a segunda dá). A sala dupla dá sempre uma carta e não entra na contagem.
- Dobrões: cada sala limpa dá 2 fixos mais o valor de cada inimigo (Marujo e Craca 1; Atirador, Barril, Naufragado, Sereia e Papagaio 2; Rato 0,5; Onça 1; Mula, Colmeia, Boitatá, Saci, Curupira e Mãe-do-Ouro 2, e ela ainda deixa 8 no chão; miniboss 5). No Arcade, o fixo e o valor de cada inimigo sobem 1 a cada bloco de andares. A pilha que substitui uma carta vale 5.
- A loja compra os itens da mochila (não os equipados) por 40% do preço, inclusive fortes e o épico. O item vendido vai para a prateleira daquela loja, pelo preço cheio: dá para recomprar, e enquanto estiver lá ele não volta a ser sorteado. Cartas não são vendidas.

## Progresso salvo
- A viagem em andamento fica salva no aparelho, uma por modo, sem sincronizar entre aparelhos. A classe da viagem salva não muda ao continuar.
- O jogo salva fora de combate: ao entrar numa sala, ao limpá-la e ao comprar, equipar, descansar, pegar carta ou dobrões, usar poção e escolher a melhoria de nível.
- Durante o combate nada é salvo. Quem fecha o jogo no meio de uma luta volta ao momento em que entrou na sala; os inimigos nascem de novo.
- Ao continuar, as janelas obrigatórias reabrem (melhoria de nível, "Andar concluído" e "Arco concluído"); as opcionais (loja, menu, equipamentos) voltam fechadas.
- No Arcade, morrer apaga a viagem salva e envia o resultado ao ranking; vencer o chefe do andar mantém a viagem e segue para o próximo andar.
- Uma viagem salva ilegível ou de versão incompatível é descartada com o aviso "Sua viagem anterior não pôde ser recuperada após a atualização", sem travar a abertura.

## Resultados sem conexão
- Se o envio do resultado falhar, o jogo tenta mais uma vez após cerca de 2 segundos.
- Persistindo a falha, ou sem conexão, a partida fica guardada no aparelho (até 20) e é enviada automaticamente, uma por vez, ao abrir o jogo, ao voltar a conexão e após cada envio bem-sucedido. Cada partida usa o Nick com que foi jogada.
- Resultado recusado por dado inválido sai da fila; falha de rede, erro do servidor ou limite de envios o mantém na fila.
- A tela inicial mostra quantos resultados aguardam conexão e um aviso curto quando a fila é enviada.
- O horário do recorde é o do servidor no momento do envio.

## App instalável (PWA)
- O jogo pode ser instalado na tela inicial e abre em tela cheia, sem barras do navegador, travado em retrato.
- No Android/Chrome, a tela do Nick (abaixo do cartão) e a tela inicial mostram um botão "Instalar app" quando o navegador permite; no iPhone, uma dica de "Adicionar à Tela de Início", que no iOS 26 fica em ⋯ → Compartilhar → Mais. Nada disso aparece com o jogo já instalado.
- No iPhone, o app instalado guarda Nick e progresso separados dos do Safari: quem instala começa do zero.
- Depois da primeira visita, o jogo abre sem internet; só o ranking depende de rede.
- Ícones em pixel art nítida (192, 512 e versão maskable para Android).

## Interface e controles
- A página não dá zoom (pinça, dois toques ou foco em campo de texto) nem atualiza ao ser puxada para baixo. Campos de texto usam letra de 16px ou mais, porque abaixo disso o Safari do iPhone dá zoom ao focar. A rolagem vertical continua.
- O console é um portátil fantasma em pixel art: direcional em cruz à esquerda, o orbe do turno no meio (MOV em verde-água, ATQ em roxo) e quatro botões à direita, com X e Y acima do B e do A. EQUIP e PULAR TURNO ficam nas pontas de cima, como L e R. Entre o L e o ▲ há pelo menos 24 px sem nenhum botão. Janela aberta por um botão do console ignora o clique do mesmo dedo e os toques dos primeiros 0,4 s, para nada ser tirado ou comprado sem querer. A ataca; B mostra a prévia da carta e, no segundo toque, usa.
- X troca de alvo sem andar: vira o herói para o próximo inimigo que o ataque, ou a carta em prévia, alcança; com menos de dois alvos ele fica cinza. Outra carta se escolhe tocando nela. Y é a poção: o primeiro toque mostra qual e o segundo bebe; com a escolha aberta, X alterna entre vida e mana, e qualquer outro botão desiste. As teclas estão em "Tela cheia do PC".
- Botão que não pode ser usado fica cinza, com aviso na legenda (ATACOU, USADA). O fantasminha do console reage ao jogo: pisca, se assusta ao levar dano, treme com menos de 35% da vida, dorme na vez dos inimigos e comemora a sala limpa. Com "reduzir movimento", as animações param.
- O console tem 180×96 pixels de arte, cada um com 2 pixels na tela; abaixo de 360 px de largura ele usa um desenho de 160. Em telas com até 600 px de altura, o topo e a barra encolhem para o console caber inteiro. Os avisos aparecem sobre o tabuleiro, para não cobrir os botões.
- As poções têm ícone próprio em pixel art, no painel e na loja: frasco vermelho para a vida e azul para a mana.
- **Som:** efeitos sonoros feitos por código, ligados de fábrica. Volume de Efeitos, volume de Ambiente e mudo na janela "Som", no menu da viagem, no da vila e na tela inicial; a escolha fica guardada no aparelho. No iPhone, o jogo respeita a chave do silencioso e não interrompe a música do jogador. Tudo que o som avisa também aparece na tela.
- Poções e dobrões ficam na linha do MENU, entre o MENU e o botão de câmera. O contador de andar (Arcade, `AND 3`) ou de arco e guardiões (História) fica na linha do nível.
- **Cartas abaixo do controle:** quando sobram pelo menos 104 px entre o console e a barra, as cartas de ação aparecem grandes (ícone, nome, custo e recarga), com uma faixa que mostra o texto da carta escolhida ou da próxima que o B usa; a barra CARTAS vira uma aba fina, com as duas cartas de equipamento. Sem esse espaço, como em qualquer iPhone no Safari, fica só a barra com as cartas pequenas. O jogo mede a tela, não o modelo do aparelho. Em combate, o primeiro toque mostra o alcance e o segundo usa; segurar o dedo mostra a carta inteira.
- **Menu de cartas:** abre com um toque ou um puxão para cima na barra, ou tocando numa carta fora de combate. Ocupa a tela toda, com a mão em cima, a coleção num carrossel e as abas Ações e Equipamentos. Arrastar para os lados folheia; puxar a carta para cima até um espaço a põe na mão, e a que estava lá volta para a coleção. Também dá para tocar na carta e depois no espaço. Carta da mão arrastada sobre outra troca as duas de lugar; arrastada para baixo, sai. A principal fica sempre no primeiro espaço. Em combate, o menu é só para olhar.
- **EQUIP:** o herói com os quatro espaços em volta e a mochila num carrossel, um tipo de item por vez, com os mesmos gestos. Cada item mostra o que muda em relação ao que está em uso. Tocar num espaço mostra o item em uso, com o botão de tirar.
- **Lojas, baú e peças da cama:** uma prateleira em grade; tocar numa peça mostra a ficha dela. A ficha e os botões ficam sempre à vista, e só a prateleira (ou o miolo da janela) rola. Provisões e caldeirão são listas, também com os botões fixos.

### Bonecos de 16×24 (31/12/2026)

Plano e decisões em `docs/bonecos-16x24.md`. Em jogo desde a fase 1:

- O herói tem 16 de largura por 24 de altura e a cabeça dele entra na casa de cima. Cada classe tem a cabeça própria (elmo, capuz, chapéu, lenço); a roupa equipada pinta o corpo, o enfeite e a cabeça.
- O herói aparece de frente, de lado e de costas: vira para o último passo e, ao trocar de alvo ou atacar, para o alvo (na diagonal vale o eixo de maior distância; no empate, de lado). Na vila, vira para onde anda.
- Os bonecos são desenhados por fileira: quem está mais abaixo fica na frente.
- A barra de vida fica acima da cabeça. Dos inimigos, só aparece a do alvo e a de quem perdeu vida há menos de 1,5 s. O lobo, os aliados e o parceiro da dupla mostram a barra azul sempre.
- Parado, o herói respira (o tronco desce 1 pixel a cada 0,8 s); andando, as pernas se alternam em quatro quadros. Vale no board e na vila. Com "menos movimento" ligado no aparelho, ele fica imóvel.
- O Arqueiro tem movimento de ataque para arco longo, arco curto e besta: o tiro só sai no quadro em que ele solta a corda, e até lá os botões esperam. As cartas esperam do mesmo jeito: a que ataca usa o movimento da arma, as outras um gesto de conjurar. No menu da viagem, "Animações" escolhe entre completas (até 1 s) e rápidas.
- O Guerreiro tem um golpe para cada tipo de arma: corte em arco com a espada, golpe de cima para baixo com o machado, pancada com as duas mãos com o martelo, estocada com a lança e investida com o escudo.
- O Mago também tem um ataque por tipo de arma: o cajado é erguido e aponta com a ponta acesa, a varinha faz um floreio curto, o orbe flutua, pulsa e avança, e o grimório vira as páginas enquanto a mão livre sobe.
- As classes com cadeado também já têm ataque: o Bardo dedilha o alaúde e a nota sai na direção do alvo; o Assassino e o Ladino estocam com a faca.
- Quem anda em pé acompanha o herói: os moradores da vila, os monstros de corpo humano e os minichefes têm 16×24, e o CAPITÃO!! Vesbend, 24×32 numa casa só. Bichos e objetos continuam em 16×16. No tabuleiro o monstro alto vira para o lado do herói. O desenho de 16×16 de cada um continua sendo o retrato nas janelas e nas falas.

### Salas no estilo da vila (31/12/2026)

Plano e decisões em `docs/salas-estilo-vila.md`. Em jogo desde a fase 1:

- A sala fica parada e enquadrada inteira no quadro, com as paredes; só os bonecos se movem. Sala pequena cresce até 4 pixels por ponto do desenho; a sobra do quadro mostra o resto do lugar.
- Um botão de câmera só: um toque foca no jogador (aproxima e segue o herói sem passar da borda da sala), outro volta à sala toda. Toda sala começa inteira; só as que deixariam os bonecos pequenos demais (as maiores da dupla) começam focadas. Numa sala que já aparece inteira no zoom do foco, o botão fica apagado. Arrastar o board e os botões de centralizar, aproximar e afastar saíram.
- O cenário é montado com peças pintadas como a vila, conforme o trecho da viagem. O navio, a ilha, o treino e o laboratório têm conjunto, e o desenho antigo da sala (piso por retângulos, moldura, fundo e portas por código) saiu do jogo.
- Poucos pontos animados: a chama das lanternas, das tochas, das velas e da fogueira e as labaredas da queimada trocam de quadro quatro vezes por segundo; o mar da Proa e da Praia sobe e desce devagar, e na Praia a onda avança sobre a areia e volta, com a espuma. Com "reduzir movimento" ligado no aparelho, tudo fica parado.
  - **Proa** (primeiro terço): convés aberto à noite, com lanternas e o resto do convés no escuro em volta. A amurada com o mar (em cima) e o costado (embaixo) só aparecem nas salas da borda do navio, que são a fileira de cima e a de baixo do mapa; nos outros lados a sala é fechada por uma divisória, como as travas laterais.
  - **Meio** (segundo terço): porão de carga, fechado por paredes, com o breu do lado de fora. Na beira do navio a parede do fundo é o costado por dentro, com as cavernas do casco; nos outros lados, um anteparo de tábuas. Prateleiras e argolas na parede; barris, caixotes e sacos como obstáculos.
  - **Popa** (último terço): corredor dos camarotes, com papel de parede, friso dourado e lambri. Janelas só na beira do navio; quadros nos anteparos. Poltrona, mesinha com vela, estante e vaso como obstáculos.
  - **Cabine do Capitão** (a sala do chefe com o Vesbend): uma versão só, já amaldiçoada, com janelões de popa e cortinas, globo e candelabro.
  - **Pátio de treino** (treino e laboratório de builds): o pátio de pedra da vila, com calçamento, muro com musgo, a bandeira do General e um alvo; bonecos de palha, barris e caixotes como obstáculos. Uma versão só.
  - **Praia** (primeiro terço da ilha): faixa de areia com tochas de bambu. Como na Proa, o mar só aparece nas salas da borda do mapa (em cima e embaixo); nos outros lados há uma linha de pedras, e a areia segue no escuro. Coqueiro, pedra, tronco trazido pelo mar e arbusto como obstáculos.
  - **Mata** (segundo terço): clareira fechada por uma linha de árvores no fundo e moitas dos lados, com as copas escuras do lado de fora. Árvore, toco, pedra e arbusto como obstáculos.
  - **Santuário** (último terço): ruínas de pedra, com piso de lajes, muro entalhado, braseiros, ídolos e um sol entalhado na parede. Coluna quebrada, pedra, ídolo e vaso como obstáculos.
  - **Altar da Fênix** (a sala da Fênix): uma versão só, em chamas, com a Fênix de asas abertas em brasa na parede e piras acesas.
  - Na ilha as três versões seguem a queimada: verde, pegando fogo (folhagem amarelada, mato em chamas, luz avermelhada) e queimada (tudo carbonizado, com brasas). No Santuário e no altar, as frestas entre as lajes aparecem em brasa.
  - As portas da ilha são trilhas: os mourões são troncos, a folha é de cipós trançados (galhos secos no guardião) e há folhagem por cima. Os sinais de cada tipo de sala são os mesmos do navio.
- Salas especiais usam o conjunto do trecho com o que é só delas (na ilha, o descanso é uma fogueira, acesa ou já em cinzas, e o andar seguro tem uma esteira com manta e degraus de pedra):
  - **Loja:** o mercador fica numa barraca (toldo sobre a cabeça, balcão com mercadorias na frente); por dentro do navio, a parede ganha prateleiras de frascos.
  - **Descanso:** a rede entre dois paus, com travesseiro (vazia e desarrumada depois de usada); por dentro do navio, flâmulas azuis com a lua.
  - **Arena de miniboss** (sala de miniboss, ou o chefe de andar do Arcade que é um miniboss): tochas de chama aberta no lugar das lanternas e um símbolo de caveira em traço fino no meio do chão.
  - **Andar seguro:** um camarote (conjunto da Popa, sempre na versão sã), com a cama e a escada novas.
- Cada trecho tem três versões, que acompanham a maldição da sala nos mesmos limiares dos efeitos do tema: sã, amaldiçoando (madeira esfriando, parte das lanternas em fogo-fátuo, tentáculo na amurada, frestas abertas entre as tábuas, de um canto de casa ao outro) e amaldiçoada.
- Os obstáculos são altos e entram na ordem por fileira, junto com os objetos da sala (mercador, rede, cama, escada, retrato): o herói passa atrás e na frente deles. A regra não muda: o obstáculo ocupa a mesma casa.
- As portas do navio são desenhadas para o lado em que estão e ficam sempre numa divisória ou num anteparo, nunca na amurada nem no costado: em cima e embaixo, de frente (dois mourões e a folha; a de baixo é baixinha); dos lados, só o vão na trave, com um pilar de madeira de cada lado e o sinal da sala acima do pilar de cima. Cada tipo de sala mantém o seu sinal: duas folhas na sala dupla, toldo e moeda na loja, lanterna e lua no descanso, portão de ferro e caveira no miniboss, caveira coroada no chefe, correntes e cadeado na trancada; aberta, o vão mostra a luz da cor do tipo. Fechada, a de lado tem uma corrente atravessando o vão.
- A grade virou uma cruzinha clara em cada canto de casa. Alcance de movimento, de ataque e áreas de carta continuam destacados como antes.
- Ao trocar de sala, a de antes escurece e a nova clareia (cerca de 0,3 s); com "menos movimento" ligado no aparelho, a troca é direta.
- Duas salas do mesmo trecho não ficam iguais: lanternas, enfeites da parede e rachaduras são sorteados a partir da viagem, do andar e da posição no mapa, igual nos dois aparelhos da dupla.

### Tela cheia do PC
- **Celular deitado:** o console não cabe; um aviso do Fantasma pede para desvirar (`#gira`).
- **Quando aparece:** janela com pelo menos 1100×540 px e mouse como apontador principal (`PC_QUERY`, em `device.js`). A troca é na hora, nos dois sentidos, sem recarregar nem perder a luta. Celular, tablet e janela menor seguem com a tela do celular.
- **O mapa vai sempre de ponta a ponta** da janela. As informações ficam num bloco central de no máximo 1600×900, que cresce inteiro para 1,5× e 2× quando cabe (2560×1440 e 4K).
- **Lutas:** herói, vida, mana e poções à esquerda; minimapa, inimigo na mira e diário de bordo à direita; cartas com o texto inteiro, a recarga e os comandos embaixo. A sala aparece inteira; se não couber com casas de 48 px, a câmera segue o herói.
- **Vila:** o desenho no centro, em escala inteira, e ele mesmo, desfocado, até as bordas.
- **Mouse:** clicar numa casa anda até ela, num inimigo ataca ou usa a carta escolhida, numa porta passa. O botão direito desiste da carta. Na vila, clicar numa pessoa ou coisa vai até ela e usa. Passar o mouse mostra os dados do inimigo, menos o de quem está debaixo da terra ou no ar. É sempre uma opção: tudo se faz pelo teclado.
- **Teclas de fábrica** (valem também numa janela estreita com teclado):

| Ação | Tecla | Ação | Tecla |
|---|---|---|---|
| Andar | W A S D | Poção de vida e de mana | 5 e 6 |
| Atacar | Espaço | Equipamentos | Tab |
| Interagir | E | Baralho | C |
| Pular turno | Q | Mapa | M |
| Cartas | 1 a 4 | Trocar de alvo | R |

- **Fixas:** as setas também andam, Esc volta ou abre o menu, Enter confirma nas janelas. Tab e M também fecham a janela que abriram. No Selo, 1 a 6 escolhem as brasas e Enter tenta. Segurar uma tecla só repete o andar.
- **Controles:** janela no menu da viagem, no da vila e na tela inicial, só no PC. Clicar na ação e apertar a tecla troca; se ela já tinha dono, as duas ações trocam entre si. "Voltar ao padrão" desfaz. A escolha fica neste navegador e vale para todos os personagens. Os botões e o treino mostram as teclas escolhidas.

Preservar pixel art modular, HUD temática, contraste de estados, controles adaptados a toque e teclado, um botão de câmera só (um toque mostra a sala toda, outro foca no jogador) e sala parada na tela. Manter alcances distintos de ataque e movimento. O ranking deve seguir a moldura e a paleta atuais e usar a pixel art do personagem da partida.

## Plataforma e persistência
- Hospedagem na Vercel: `public/` como site estático no CDN e a API do ranking como uma função Node.js em `/api`, na região de São Paulo.
- Banco Neon Postgres na mesma região, com branches separadas para produção, previews e desenvolvimento.
- Nick, viagem em andamento e fila de resultados ficam no navegador; o ranking compartilhado fica no banco.

## Critérios de validação
Verificar tipos (`npm run typecheck`) e testes (`npm test`), carregamento sem erros, Nick obrigatório e persistente, salvar e continuar a viagem (explorando, no meio de um combate, com janela obrigatória aberta e após morrer), acesso ao ranking pelo menu, sprite da classe por entrada, validação da API, melhor score por Nick e deduplicação por partida em banco de desenvolvimento, saúde da API (`/api/health`), entrega dos arquivos estáticos, instalação do PWA, abertura offline e envio da fila ao voltar a conexão. Não relatar como testado qualquer fluxo não exercitado no navegador ou em ambiente isolado.
