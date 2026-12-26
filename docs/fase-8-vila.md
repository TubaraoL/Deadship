# Fase 8 — A vila, base do jogo

**Implementada em 25/12/2026, à espera dos ajustes do autor.** O que está em "Decidido" foi aprovado por ele em rodadas de perguntas. Depois ele pediu "faça todas as fases e os ajustes a gente deixa pra fazer no final": o que não tinha sido definido foi feito com a recomendação de quem implementou e está em "Escolhido sem o autor", para ele rever.

A fase começou como "prólogo jogável" e mudou de tamanho: a vila é a base permanente do jogo, como em *Hades*. O jogador sai dela para jogar, volta a ela ao morrer e é nela que melhora o personagem. O prólogo é a primeira visita.

O resto da Fase 7 (conferência curta, documentação e lista de testes no celular) está pausado, porque o autor prevê muitas mudanças de mecânica que refariam os testes e o balanceamento.

## Decidido

### A vila
- Não dá para pular a vila. Os modos do jogo são acessados andando por ela.
- Usa o tabuleiro e os botões do jogo. Sem inimigos, o herói anda livre, sem turnos.
- **História:** começa pelo caminho da floresta até o porto.
- **Arcade:** começa dormindo na cama do herói. É o pesadelo do navio de que a lore já fala, o que explica os andares sem fim.
- **Ranking:** num mural na praça.
- **Planta:** quatro lugares ligados por portas, com a praça no centro, a uma porta de tudo.
  - *Casa do herói:* a cama (Arcade).
  - *Praça:* o mural, os outros heróis e a barraca do mercador.
  - *Casa da maga:* as conversas e, depois, os upgrades.
  - *Porto:* o navio ou o barquinho (História). A floresta só é atravessada na primeira ida.
- **Visual:** vila de pescadores ao anoitecer, com cores fortes: céu laranja e roxo, lanternas acesas, casas tortas de madeira e névoa subindo do mar. A praça e o porto são aprovados no ateliê antes de qualquer código do jogo.
- **A vila muda com a história do personagem,** em três estágios: antes do Arco 1, depois dele e depois do Arco 2. A névoa e a maldição avançam. Os três estão no jogo desde 25/12/2026.
- **Tela:** vida, mana e cartas ficam escondidas; aparecem o nome do lugar e o personagem. O A fala e usa. Andar contra uma pessoa ou objeto também funciona.

### Personagens
- Um personagem por classe. Cada um tem os próprios upgrades, a própria história e a própria viagem do Arcade.
- Os outros heróis moram na vila. Falar com um deles troca de personagem, sem apagar nada.
- O carrossel de classes aparece só na primeira vez.
- A história que cada jogador já tem vai para o personagem daquela classe.
- **Os amigos do herói** são o Assassino, o Bardo e o Ladino, as classes com cadeado. Acompanham o herói na primeira ida ao porto, sem lutar, e a névoa os separa. Podem voltar à vila quando as classes forem liberadas.

### Morrer e voltar
- **No Arcade,** o herói acorda na cama.
- **Na História,** ele também volta à vila, com a regra atual: recomeça o arco com o nível e as melhorias que ganhou.
- **Acesso por arco:** o Arco 1 sai do porto. Para o Arco 2, um barquinho no porto, liberado quando o Arco 1 é concluído, leva até a ilha (ideia do autor).
- **O porto depois do Arco 1:** o navio some do cais, porque encalhou na ilha, e o barquinho aparece no lugar. Aquele personagem não rejoga o Arco 1; para isso, outro personagem ou recomeçar a história dele.
- **Fim do Arco 1:** o jogador escolhe entre "Seguir para a ilha", com a cena do navio encalhando, e "Voltar à vila".
- **Como ele volta ao cair na História:** a maga dá um amuleto na primeira visita, e é ele que traz o herói, com uma cena curta. É só história: não ocupa o espaço de amuleto nem dá bônus.

### Upgrades
- Valem só no Arcade. Na História, o personagem começa com o básico e precisa chegar ao final assim.
- A lista, os preços e as pérolas foram escolhidos sem o autor (ver adiante).

### Abertura do jogo
- Uma tela simples com o nome do jogo e "Jogar". Leva à vila ou direto à viagem em andamento, se houver uma. Substitui as abas de modo.
- **Viagens em andamento:** "Jogar" abre a última viagem jogada. As outras esperam na cama ou no porto, com "Continuar" ou "Começar outra". O menu da viagem ganha "Voltar à vila", que a deixa salva. Abandonar uma viagem do Arcade continua mandando o resultado para o ranking.
- **Primeira visita,** guiada, com cerca de dois minutos: o sonho, acordar em casa, a praça e a maga. Os dois modos abrem depois da conversa com ela. A floresta e o porto aparecem na primeira ida ao navio. Depois disso a vila fica livre, sem conversa obrigatória.
- As duas primeiras cenas da abertura atual (os sonhos e o pirata) continuam. A da maga toca na casa dela e a do porto, no fim.
- As poções iniciais de hoje passam a ser entregues pelo mercador, que ensina a comprar.
- Os textos são rascunhos escritos na implementação e revisados pelo autor antes de entrar no jogo.

### Onde o progresso fica
- No aparelho, separado por personagem. O código de recuperação, com banco, foi para `feats-pendentes.md`.

## Ordem de entrega (as quatro feitas em 25/12/2026)
1. **8A — Vila como base:** andar, trocar de personagem, entrar nos modos e ver o ranking.
2. **8B — Primeira visita:** conversas, maga, floresta e porto.
3. **8C — Mecânicas novas e upgrades,** com uma rodada só delas.
4. **8D — Tutorial de combate e novo balanceamento.**

## Escolhido sem o autor, para ele rever
**Melhorias (8C),** no caldeirão da maga, por personagem e só no Arcade. Números em `CONFIG_VILA` (`config.js`):

| Melhoria | Cada nível dá | Preço dos níveis, em pérolas |
|---|---|---|
| Casco Grosso | +4 de vida máxima | 25, 45, 70, 105, 150 |
| Braço de Remo | +1 de ATQ | 110, 240 |
| Olho da Tormenta | +1 de mana máxima | 200 |
| Bolsos Fundos | +1 poção de vida no começo | 35, 80 |
| Bolsa Pesada | +6 dobrões no começo | 15, 30, 50 |
| Cartas na Manga | começa com 1 carta de ação da classe | 70, 150 |
| Último Fôlego | uma vez por pesadelo, levanta com 30% da vida | 260 |

- **Moeda:** pérolas negras. Cada pesadelo rende 1 por sala limpa, 4 por andar concluído e mais 12 a cada 4 andares. Cair no andar 9 com 70 salas rende 126.
- **Mercador:** vende poções para o próximo pesadelo (vida 10, mana 6; até 3 de cada).
- **Treino:** no boneco da praça, opcional, em seis passos. A cama e o navio lembram dele a quem ainda não treinou.
- **Ordem da primeira visita:** o mercador vem antes da maga, porque a porta dela está trancada até lá.
- **Todos os textos** da vila (`data/vila.js`) e das cenas novas (`data/cutscenes.js`).
- **Arte sem aprovação:** as casas por dentro, a floresta, a maga, o mercador e a cena do amuleto. A praça e o porto foram mostrados, mas ele ainda não disse se aprova.
- **Arqueiro:** a Flecha Empurrão recua 1 casa em vez de 2 (ver "Balanceamento").

## Rodada de ajustes (25/12/2026)
**Pedidos do autor, todos feitos**
- **Interação:** encostar não abre mais nada. Aparece um botão sobre a pessoa ou o objeto, com o verbo certo (`VERBS`, em `data/vila.js`; gente é "Falar"), e o A do console mostra a mesma palavra. As passagens continuam por andar.
- **Mural:** placa "RANKING", no estilo da do porto, com o botão "Ver".
- **Gato da maga:** saiu do desenho do chão e virou um morador, com corpo, sombra, colisão, piscada e três frases ("Olhar").
- **Casa do herói:** refeita na escala dele: um cômodo de 8×5 casas, cama de solteiro, lareira e baú do tamanho certo.
- **Missão das poções:** depois da conversa, o objetivo passa a ser "Compre as 2 poções do mercador: 0 de 2", e conta.
- **Recarga das cartas, mana sem itens e Canhoneiro que cansa:** regras em `docs/regras-de-combate.md`.
- **Vila amaldiçoada:** depois do Arco 1, tudo esverdeado, metade das lanternas em fogo verde, limo, rachaduras e os primeiros tentáculos. Depois do Arco 2, céu de sangue, eclipse, cinzas, olhos nas janelas e tentáculos por toda parte. Muda praça, casa, maga e porto; os mapas são os mesmos. Segue a História do personagem em uso (`curse()`, em `vila.js`).

**Escolhido sem o autor, para ele rever**
- Os turnos de recarga de cada carta e a curva da mana (3, 4 no nível 8 e 5 no nível 16).
- O que os 13 itens de mana dão no lugar dela (vida, ATQ, redução ou cura ao abater, pelo mesmo preço).
- As cinco cartas de equipamento que mexiam na mana: o Cantil cura ao abater, a Bota troca vida por movimento, e Garrafa, Pérola e Coroa apressam a recarga.
- A Poção de Mana e a melhoria Olho da Tormenta ficaram.
- As frases do gato, da maga em cada fase e os dois avisos da praça (`maldicao1` e `maldicao2`).

**Como a maldição é desenhada:** `MAL` (0, 1 ou 2), em `tools/vila/vila.mjs`, troca as paletas do céu e do mar (`TONS`), a cor das lanternas (`fatuo`) e liga as peças (`tentaculo`, `rachadura`, `olho`, `corvo`, `cinzas`).

## Em aberto
- **O ranking** passa a premiar também quem jogou mais tempo, porque as melhorias valem no Arcade. **Decidido pelo autor em 25/12/2026:** os recordes antigos ficam junto com os novos. Zerar no lançamento foi só sugestão, ainda sem decisão.
- **Não conferido:** celular de verdade, Android, e uma partida inteira jogada por uma pessoa.

## Balanceamento
### Depois da recarga e da mana nova (25/12/2026)
**A mana não limitava nada.** Na regra antiga ela pagava a mão inteira em cerca de 82% dos turnos com duas cartas ou mais. Agora a mão inteira sai em 24% deles nos níveis 4 a 7 e em 3% a 17% do nível 8 em diante. No começo (níveis 1 a 3, mão de duas cartas) ainda sai em 75%.

História, 60 viagens por subclasse (±12; total ±5); alvo de 50% a 65%, ninguém abaixo de 40%:

| Passar de primeira | Bárbaro | Templário | Caçador | Patrulheiro | Fogo | Gelo | Todas |
|---|---|---|---|---|---|---|---|
| Arco 1 | 63% | 62% | 63% | 65% | 60% | 60% | 62% |
| Arco 2 | 65% | 52% | 57% | 57% | 58% | 73% | 60% |

Arcade sem melhorias (5 viagens por subclasse, amostra pequena, até o andar 24): mediana 13; 91% acabam entre os andares 5 e 20.

Para compensar: minibosses do navio com 10% menos vida; Guerreiro com 38 de vida (era 36); lobo do Caçador com ATQ 9, vida 48 e 12 de cura por sala (eram 8, 40 e 8); Armadilha de Caça com 1,5× ATQ (era 1×); Cravar o Machado e Decapitar com 1 turno a mais de recarga. O simulador passou a mostrar em quantos turnos a mana paga as cartas.

### Na entrega da vila (8D)
Medido pelo jogador automático. História, 45 viagens por subclasse (±14; total ±6); alvo de 50% a 65%, ninguém abaixo de 40%:

| Passar de primeira | Bárbaro | Templário | Caçador | Patrulheiro | Fogo | Gelo | Todas |
|---|---|---|---|---|---|---|---|
| Arco 1 | 67% | 67% | 67% | 64% | 53% | 53% | 62% |
| Arco 2 | 71% | 80% | 47% | 67% | 60% | 69% | 66% |

A única mudança foi o recuo do Arqueiro: com as portas fora do tabuleiro ele chegava a 87% no Arco 1. O Templário continua sobrando no Arco 2.

Arcade sem melhorias (5 viagens por subclasse, amostra pequena, até o andar 24): 90% acabam entre os andares 5 e 20, mediana 13. Com o caldeirão completo: mediana 15, com 20% das viagens passando do andar 20.

## Ajuste no jogo pedido junto (feito em 25/12/2026)
As portas das salas saíram do tabuleiro: ficam uma casa para fora, na moldura, que contorna cada uma. Antes, fechadas ou trancadas, ocupavam até quatro casas e bloqueavam o movimento, os tiros e os empurrões. A vila usa as mesmas portas.

**Efeito medido:** passar o Arco 1 de primeira foi de 59% para 70%, puxado pelo Arqueiro. Corrigido na 8D.

## Como foi construída (25/12/2026)
**A ordem.** Três rodadas de perguntas com o autor; a praça e o porto desenhados e mostrados no ateliê; depois, a pedido dele, o resto de uma vez: arte que faltava, salvamento por personagem, motor da vila, primeira visita, melhorias, treino, balanceamento, ateliê e documentos. Está no commit `a65d593`; as portas fora do tabuleiro, no `6db8f1a`.

**A vila é um modo à parte, não uma sala.**
- `vila.js` guarda o estado em `V`. Enquanto a vila está aberta, `G` (a viagem) é nulo, e vice-versa: por isso nada das regras de combate precisou saber que ela existe. `input.js`, `console.js`, `cutscene.js` e `menu.js` perguntam primeiro por `V`.
- Ela tem canvas próprio (`#vl`, 256×192), por cima do tabuleiro, ampliado pelo CSS. A classe `vila` no `body` esconde vida, mana, cartas e câmera.
- Cada lugar é um mapa de 16×12 letras: `#` não passa, `.` é livre, letra é algo que se usa. `screens/vila.js` diz o que cada uma faz, em `useThing()` (`praca:M` = porta da maga, `casa:B` = cama).
- A imagem depende do arco: `porto-navio` até concluir o Arco 1 e `porto-barquinho` depois; os outros lugares ganham `-1` e `-2` com a maldição.
- A primeira visita é um passo guardado por jogador em `vila.step`: vazio, `mercador`, `maga`, `livre`. A seta e o texto do alto saem de `GOALS`.

**Os cenários saem de código,** em `tools/vila/vila.mjs`, com a skill codixel. As peças são desenhadas com cores de dia, e `ilumina()` soma por cima o anoitecer e a luz das lanternas: para mudar o clima, mexe-se ali e nos números de `luzes` e `amb` de cada cenário. São 24 quadros de 120 ms; a folha `-mov` só tem os pontos que mudam em relação ao primeiro, com 160 cores, o que deixa cada lugar entre 23 e 76 KB.

**O progresso** passou a ser por personagem (`chars.js`, só contas). O formato antigo é convertido ao ler, sem perder viagem nem história. `readStore()` continua devolvendo `arcade` e `historia`, agora as do personagem em uso, e por isso o resto do jogo quase não mudou.

**As melhorias** (`upgrades.js`, só contas) entram em `newGame()`, então nunca tocam a História. Os números ficam em `CONFIG_VILA`.

**O treino** usa o combate de verdade no modo `treino`, que o salvamento ignora. `coach()`, chamado por `R()`, confere o passo e não deixa o Marujo de palha cair antes do último.

**Achados no caminho, para não repetir**
- A fonte do console só tem as letras usadas: faltam K, Q, W, X, Y e Z (`FONT`, em `console.js`).
- Partida antiga de classe hoje com cadeado (apareceu uma de Bardo) precisa continuar acessível: o personagem aparece na praça para quem já o tinha.
- O simulador corta o `R()`; teste do treino chama `coach()` direto.
- Com as portas fora do tabuleiro, o recuo de 2 casas do Arqueiro ficou forte demais.

**Como foi conferida**
- 77 testes sem banco e tipos. Novos: `personagens`, `melhorias`, `treino` (as três classes, até o fim), `portas` e o dos mapas da vila (todo lugar tem imagem e dá para chegar a tudo).
- Pelos botões, no navegador: a primeira visita inteira, o treino, cair e voltar nos dois modos, fim do Arco 1, barquinho, caldeirão, provisões, troca de herói, ranking e partida no formato antigo. As lutas foram encerradas por atalho, não jogadas. Telas de 320×568, 375×553 e 390×844.
- Sem conexão, com o servidor desligado; no Safari do simulador de iPhone; e as 106 telas do ateliê, sem erro.

## Onde está no código
- `public/js/vila.js` (motor), `screens/vila.js` (o que cada coisa faz e as janelas), `data/vila.js` (falas, entradas, cantos), `upgrades.js`, `training.js`, `chars.js` (progresso por personagem), `public/css/vila.css`.
- Cenários: `tools/vila/vila.mjs`. `--jogo` gera `public/vila/` e `data/vila-places.js`; `--atelie` atualiza "Em validação". A cena do amuleto está em `tools/cenas/cenas.mjs`.
- Ateliê: grupo "A vila", em "Telas e menus". Se ele já estava ligado, precisa ser reiniciado uma vez para mostrar as imagens da vila.
