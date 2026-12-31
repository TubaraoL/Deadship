# Plano de desenvolvimento — progresso salvo, novo nome e Modo História

Status em 30/12/2026: o jogo está completo até a **Fase 8 (a vila)**, com a versão de PC, os efeitos sonoros, 240 armas, monstros com habilidades nos dois arcos e o arcade em dupla. A `main` tem tudo, até o PR #9. **Para retomar, leia "Ponto de retomada", logo abaixo.**

Cada fase é uma entrega jogável. Até a Beta 0.1, cada uma teve o seu PR; desde então tudo segue na `feat/beta0.1`, e o autor decide quando ela vai para a `main` (a primeira vez foi em 24/12/2026). As "Decisões em aberto" de cada fase são o que precisamos fechar na revisão; em cada uma há uma recomendação (➡️).

## Ponto de retomada

**Atualizado em 30/12/2026, depois do merge do PR #9 (`339dd94`), com os Pesadelos unidos, a troca de alvo, o painel dos dados, as portas e as telas novas.** A `main` e a `feat/beta0.1` estão iguais. Quem retomar o trabalho começa por aqui.

**Em andamento desde 31/12/2026, na `feat/beta0.1`:** o plano visual. Os bonecos de 16×24 estão feitos (`docs/bonecos-16x24.md`) e as salas no estilo da vila estão com as cinco fases feitas, a última à espera do commit do autor (`docs/salas-estilo-vila.md`); cada documento tem o seu ponto de parada.

**Fora isso, nenhum trabalho em andamento.** O autor disse que até agora está tudo funcional e que relata aqui qualquer problema. O próximo passo é dele: ouvir o relato e separar em defeito (corrigir), número (medir e ajustar) ou decisão (rodada de perguntas).

### Pesadelos unidos, o arcade em dupla (29/12/2026): na `main`
O autor pediu o Arcade em dupla, por P2P. Ele se chama **Pesadelos unidos** e está no jogo, pela cama, com as telas aprovadas. **A vigiar nos relatos dele:** o ritmo de esperar o outro, quedas em outras operadoras e as duplas com Templário, que nas viagens automáticas passam do alvo (andares 16 a 25). Leia "Ponto de parada", no topo de `docs/coop-p2p.md`.

### Telas de cartas e itens (29/12/2026): na `main`
O autor pediu para redesenhar o menu de cartas, o EQUIP e as lojas, porque a coleção se empilhava e as listas empurravam os botões para fora da tela. Aprovou as 12 perguntas da rodada como recomendadas e, entre três formatos de carta abaixo do controle, escolheu o C (cartas limpas com uma faixa de texto). As regras estão em `docs/requirements.md`, "Interface e controles".
- **Espaço medido:** em nenhum iPhone no Safari as cartas grandes cabem (sobram de 0 a 41 px); instalado, cabem do iPhone mini em diante (17 Pro conferido no simulador; os outros, pelo tamanho da tela no navegador). Decidido: no Safari fica só a barra, sem encolher o tabuleiro.
- **Conserto que apareceu no caminho:** no iOS 26, o jogo instalado abria com uma faixa vazia de 62 px embaixo da barra CARTAS. Resolvido com o `min-height` do `html`, em `css/telas.css`.
- **Conferido:** navegador (toque, mouse e teclado; de 375×553 a 2560×1440) e simulador do iPhone 17 Pro, no Safari e instalado. Falta celular de verdade.
- **Ateliê:** `&app=1` no endereço de uma cena tira o manifesto, para instalar aquela cena na Tela de Início do simulador.

### Três ajustes pedidos depois dos testes (29/12/2026): na `main`
1. **Botão X (R no teclado) troca de alvo,** sem andar (`targetSides` e `nextTarget`, em `skills.js`). Outra carta se escolhe tocando nela.
2. **Painel dos dados** no canto de cima à esquerda, no lugar dos quadradinhos e das palavras sobre a cabeça (`rolls.js`, `art/dice-panel.js`).
3. **Portas das salas,** com um desenho por tipo, de madeira no navio e em arco de plantas na ilha (em 31/12/2026 viraram peças do conjunto de cada sala, `docs/salas-estilo-vila.md`). O mapa passou a mostrar o tipo das salas vizinhas.

O autor aprovou as oito perguntas da rodada como recomendadas. No ateliê: "Telas e menus", grupos "Portas" e "Tabuleiro".

### Do jogo de uma pessoa, falta ouvir o que o autor achou
O autor disse que faria uma rodada de testes antes de continuar, e em seguida fez o merge. Em 30/12/2026, só disse que está tudo funcional; não comentou os pontos abaixo.

**O que foi pedido para ele observar:** onde morreu e se achou justo; golpes que pegam sem dar para entender o porquê; se os chefes ainda caem antes de atacar; se a vez dos inimigos demora em sala cheia (cerca de 3 segundos com 5 ou 6); armas fortes demais, inúteis ou com som cansativo; se a fumaça da Onça incomoda o Arqueiro e o Mago; e se dá para perceber que só a cabeça do Boitatá se machuca.

**Depois disso, já combinado ou em aberto:**
- **Sons próprios dos monstros novos.** Os 16 desenhos usam vozes já aprovadas em outro tom (`BORROWED`, em `sound.js`). Som novo passa pelo ouvido dele no ateliê.
- **Medir a ilha do Arcade,** do andar 21 em diante: o jogador automático quase não chega lá. Só foi conferido que as salas funcionam.

### O que entrou por último
**Armas (29/12/2026): concluídas, à espera de o autor jogar.** São 240 armas, 80 por classe, e as 120 fortes e épicas têm efeito próprio. Números, sons, projéteis e régua do simulador estão ajustados, e tudo está commitado até `a7115c1`. O que vigiar quando ele jogar está em `docs/integracao-armas.md`, "Ponto de retomada". Armaduras novas ficaram para mais tarde, por decisão dele: não propor.

**Chefes e Meditar (29/12/2026): respondida e no jogo.** O autor jogou e mata minibosses e chefes com uma rotação de cartas, antes de eles atacarem; e o Meditar ficou sem uso com a mana nova. O que a medição mostrou e o que foi recomendado:

| Nº | Pergunta | Recomendação | Resposta do autor |
|---|---|---|---|
| Q1 | Quanto cada luta deve durar? | Miniboss de 4 a 6 turnos, chefe grande de 6 a 9. Hoje: no Arcade, 2 turnos do andar 2 em diante, com 0% de vida perdida do 5 em diante; no História, a Nayru dura 2,7 | Sim, 29/12/2026 |
| Q2 | No Arcade, chefe de andar cresce por andar, em vida e também em ATQ? | Sim: +45 de vida e +0,8 de ATQ por andar (`CONFIG_MINI`), e o Vesbend com 95 de vida e +100 por bloco. Só vida não basta: com 300 de vida o miniboss ainda tirava 3% do herói | Sim, 29/12/2026 |
| Q3 | No História, aliviar os inimigos comuns do Arco 1 para compensar? | Sim: `hpAdd` de [7,19] para [5,14]. Sem isso o Arco 1 cai de 52% para 42% de passagem; com isso fica em 57% | Sim, 29/12/2026 |
| Q4 | Meditar | Custo 0 e recarga 2, como hoje: +2 MP no turno e as outras cartas em recarga voltam 1 turno antes. Sem perder o ataque básico, antes ou depois de atacar | Sim, 29/12/2026 |

  Como ficou: os números da tabela, com duas diferenças. O Vesbend tem 95 de vida base e `bossHpAdd` 40, que dão os mesmos 149 no Arco 1; e no Arcade o ganho por andar conta todos os andares, porque recomeçar a conta na ilha deixaria a miniboss do andar 21 com um terço da vida da do 20. Os comuns do Arco 2 também perderam um pouco de vida (`hpAdd` de [31,49] para [28,45]), para o Mago e o Patrulheiro não caírem do piso de 40%.
  Medido depois, com as armas novas (História, 80 viagens por subclasse, ±11), passar de primeira: Arco 1 de 54% a 70%; Arco 2 Bárbaro 51%, Templário 65%, Caçador 60%, Patrulheiro 48%, Mago de Fogo 41%, Mago de Gelo 38%. **Os dois magos estão no limite do piso no Arco 2: vigiar.** Miniboss: 4 a 6 turnos no Arco 1 e no Arcade, 6 a 8 no Arco 2.

**Monstros do navio (29/12/2026): 6 no jogo, à espera de o autor jogar.** Ele pediu 6 por arco, com interação em vez de só andar e bater. Aprovou os desenhos de primeira e as 12 regras da rodada, todas como recomendadas; elas estão em `docs/regras-de-combate.md`, "Monstros do navio". O que mudou ao programar e medir:
  - **Fusão dos Ratos:** eles avisam (+) no fim da fase em que se encostam e só se fundem na seguinte, para dar o turno de separá-los.
  - **Pesos:** Sereia e Papagaio ficaram em 1, não 1,5: medidos, custam menos que um Marujo a mais.
  - **Medição:** salas do mesmo peso custam o mesmo com ou sem eles (peso 5, no fim do Arco 1: 49% da vida só com os simples, 47% a 51% com os novos). História, passar o Arco 1 de primeira: 62% e 54% em duas amostras, contra 68% e 60% antes (alvo 50% a 65%). Arcade (90 viagens): 87% acabam entre os andares 5 e 20, com mediana 8; antes, 96% e 10. Ficou um pouco mais difícil nos dois, dentro dos alvos.
  - **Conserto que apareceu na medição:** com a Espada do Último Voto, a poção que derrubava o último inimigo não encerrava a sala, e a porta do chefe não abria.
  - **Falta:** sons próprios (usam vozes aprovadas em outro tom) e ele jogar.

**Monstros da ilha (29/12/2026): 7 no jogo, à espera de o autor jogar.** Tema decidido por ele: folclore brasileiro em chamas. Trocou o Javali que propus pela **Mula sem Cabeça**, pediu o **Boitatá comprido**, com só a cabeça frágil, e um curandeiro, que virou a **Mãe-do-Ouro**; "Saci Tição" virou **Saci Fagulha**. Regras em `docs/regras-de-combate.md`, "Monstros da ilha".
  - **Alvo novo, decidido por ele:** o Arco 2 é mais difícil que o 1: 45% a 55% de passar de primeira (o Arco 1 segue em 50% a 65%), e nenhuma subclasse abaixo de 35%. Se alguma cair, ajustam-se os monstros, não a classe.
  - **Medição (540 viagens):** Arco 1, 59%; Arco 2, 52%: Bárbaro 56%, Templário 62%, Caçador 51%, Patrulheiro 42%, Fogo 48%, Gelo 56% (±10). Nenhuma luta travou.
  - **O que mudou ao medir:** a Colmeia pesa 2 e o Boitatá, 1. O Boitatá podia se enrolar em volta da própria cabeça e ninguém mais a alcançava; agora a mordida arranca a ponta da cauda e abre passagem.
  - **Falta:** sons próprios (usam vozes aprovadas em outro tom), medir a ilha do Arcade (andar 21 em diante, aonde o jogador automático quase não chega) e ele jogar.

**As alterações que o autor pedir.** Em 27/12/2026 ele disse que ainda há muitas antes de fechar o jogo. Moradores, lugares novos, forja e teste de builds (`docs/fase-8-vila.md`) estão prontos; falta ele revisar as falas e dizer o que achou dos preços da forja.

**Encerramento (a antiga Fase 7): parado até o autor pedir.** Não começar nem propor antes disso. Quando ele pedir, inclui um balanceamento novo.

**Efeitos sonoros: concluídos.** Em 27/12/2026 o autor disse que está bom assim. Falta só ouvir em celular de verdade. O guia é `docs/guias/6-efeitos-sonoros.md`.

1. **O que está no jogo:** 285 receitas: luta, cartas, monstros, mapa, loja, vila, cenas, falas, final e ambientes, com volumes de Efeitos e de Ambiente.
2. **O gosto dele até aqui:** grave, pesado e com eco de porão na luta; som frequente não pode cobrir os golpes nem chegar atrasado; ambiente tem de combinar com o que o mapa mostra.

### Também em aberto
- **O que ele achou** dos ajustes da vila, da recarga e da mana.
- **Ouvir num celular de verdade,** principalmente num iPhone com a chave no silencioso (deve ficar mudo).
- **Guardado para o Encerramento:** balanceamento novo, conferência com lutas jogadas e a lista de passos para testar num celular. Da documentação, falta conferir a HUD.
- **Ranking, decidido em 25/12/2026:** os recordes antigos ficam junto com os novos.

O documento da fase, `docs/fase-8-vila.md`, tem o que foi decidido, o que foi escolhido sem o autor, como foi construído e o que falta. O que ficou para depois está em `docs/feats-pendentes.md`.

**Tela baixa, encerrado em 27/12/2026: o autor decidiu deixar como está.** Só no iPhone SE pelo Safari (375×553) a gaveta CARTAS cobre o ▼ e parte do A e do B nas lutas; rolar a página ou instalar o jogo resolve. Em 390×664 e 375×667 fica tudo livre; em 360×616, só o ▼ perde um pedaço.

### O que está sem commit
Só este ponto de parada (29/12/2026). Nenhuma outra sessão tinha arquivos abertos. Confira o `git status` ao retomar.

### Onde estamos
- **Na `main`:** tudo, até o commit `56ed3a1` (PR #4, #5, #7 e #8, o último em 29/12/2026, `d6a1e20`). A `main` publica sozinha em https://deadship.vercel.app; a publicação não foi conferida por nós.
- **Só na branch `feat/beta0.1`:** nada, além deste ponto de parada.
- **Branch:** o trabalho segue na `feat/beta0.1`, com um commit por assunto. A regra era ir para a `main` só no fim de todas as fases; em 24/12/2026 o autor decidiu antecipar o merge do que estava pronto. Não abrir branch nova por fase; quando juntar de novo é decisão dele.
- **Testers:** só voltam a testar quando tudo estiver finalizado. O retorno antigo deles já foi usado.
- Documentos: as regras do combate estão em `docs/regras-de-combate.md`; o que o jogo faz, em `docs/requirements.md`; os módulos, em `docs/architecture.md`; a lore, na seção "História do jogo (lore)" deste arquivo.

### O que foi feito depois da Beta 0.1
**Em 22/12/2026**
1. Ajustes da Beta 0.1 (retorno dos testers), em três levas: usabilidade no iPhone, balanceamento com o Arcade por andares, e o console novo com o orbe do turno.
2. Fase 4, a maldição do navio: o tabuleiro muda de cor e ganha efeitos conforme o jogador avança (`theme.js`).
3. Fase 5 revisada em duas rodadas e dividida em 5A e 5B; desenhos da ilha e o cenário com a queimada aprovados.

**Em 23/12/2026**
1. Ajustes do cenário da ilha: a árvore que queima no lugar do toco e as chamas da borda maiores.
2. Cena de transição para a ilha (quatro quadros), aprovada com os textos.
3. **Fase 5A, o Arco 2 jogável:** "Seguir para a ilha", os três inimigos da ilha, o Mascate da Mata, a fogueira e as minibosses XABLAU!! com o golpe em área avisado (Maré, Rajada e Tremor). Cenas de entrada das três na mata.
4. **Fase 5B, a chefe:**
   - Desenhos: a Feiticeira Minsay, a Pena e o retrato aprovados; a Fênix em 16×16 foi recusada duas vezes e passou a ser em **32×32, ocupando 4 casas**.
   - A luta: ela voa em vez de andar, pousa com dano em área avisado, ataca com Bicada e com a Labareda (que deixa o herói queimando).
   - O Selo: enigma de seis dados D12 que rolam na entrada, sem nenhuma dica direta de como resolver. Protótipo aprovado no ateliê e depois levado ao jogo.
   - A Pena da Fênix (épico que revive), o final da história com os textos do autor e o retrato do Capitão.
   - Quatro cenas novas: a Feiticeira, a transformação, o selo rompido e o selo que resiste.
5. **A ilha no Arcade:** andares 21 a 40, alternando com o navio a cada 20 andares.

Os detalhes de cada decisão estão na seção "Fase 5 — Arco 2: a ilha", inclusive as duas ordens de trabalho (5A e 5B).

**Em 24/12/2026**
1. Fase 6.5, com a revisão conjunta de Guerreiro, Arqueiro, Mago e cartas de equipamento.
2. Encerramento, primeira parte: conferência geral, com a correção das partidas salvas antigas que travavam; 72 itens por classe, com visual no herói; seis cenas de subclasse; balanceamento do História e do Arcade; régua nova e a viagem inteira no simulador.
3. HUD amaldiçoada (ver a seção dela).
4. Mana nova, com rebalanceamento das classes e dos inimigos (ver a seção dela, no Encerramento).

**Em 25/12/2026**
1. Projéteis: 28 desenhos novos, com voo, rastro e choque (ver a seção deles, no Encerramento).
2. Portas das salas fora do tabuleiro, na moldura, a pedido do autor.
3. **Fase 8, a vila como base do jogo:** seis cenários e uma cena novos, um personagem por classe com o próprio progresso, primeira visita, melhorias do Arcade com pérolas negras, treino e tela inicial nova. O recuo do Arqueiro caiu de 2 para 1 casa (ver `fase-8-vila.md`).

### Números que valem hoje (todos marcados com BALANCE em `public/js/config.js`)
- **Arco 2, inimigos comuns** (`CONFIG_ARCS`): de +31 a +49 de vida e de +4 a +7 de ATQ; sempre 5 por sala (números da mana nova).
- **XABLAU!!** (`CONFIG_MINI`, `CONFIG_XABLAU`): Midna 225 a 300 de vida e ATQ 6 a 7; Nayru 180 a 248 e 5 a 6; Luna 195 a 262 e 6 a 7; 1 de redução; golpe em área com ATQ × 3, no 2º turno e depois a cada 4.
- **Fênix** (`data/foes.js`, `CONFIG_FENIX`): 620 de vida, ATQ 5, D12, 1 de redução; voa a cada 4 turnos; pouso com ATQ × 3; uma Labareda a cada 2 Bicadas; queimadura de 3 por rodada, por 3 rodadas. No História a luta acaba aos 25% da vida dela.
- **Selo** (`CONFIG_SEAL`): seis D12, três tentativas, aos 50% da vida; rompido tira 5%, resistindo devolve 25% do dano; no máximo três por luta.
- **Arcade** (`CONFIG_ARCADE`): lugar muda a cada 20 andares; a Fênix ganha 90 de vida por bloco e +1 de ATQ a cada dois.
- **Vila** (`CONFIG_VILA`): pérolas, melhorias e provisões, na tabela de `fase-8-vila.md`. Dificuldade medida com a vila: passar de primeira em 62% no Arco 1 e 66% no Arco 2; Arcade com mediana no andar 13, ou 15 com todas as melhorias.
- **Inimigos comuns do Arco 1 e do Arcade:** ver a tabela em "Mana nova", no Encerramento.
- Os números dos inimigos comuns e da Fênix saíram da viagem inteira no simulador (`npm run balancear -- viagem historia`). Os das XABLAU!! e do Selo ainda são os das simulações de duelo da Fase 5. Nenhum foi confirmado por uma pessoa jogando.

### Pendências do autor
- Jogar os dois arcos com os números novos e dizer se a dificuldade está certa.
- Testar num celular de verdade, com a lista de passos que será entregue no fim do Encerramento.
- Dizer se aprova os desenhos da vila e as melhorias escolhidas sem ele.
- Revisar com o amigo os textos das cenas (`public/js/data/cutscenes.js`) e as falas da vila (`public/js/data/vila.js`), que continuam rascunho. Os textos do final da história são os dele, sem mudança.

### O que não foi conferido
- Nenhuma partida inteira jogada por uma pessoa desde a Fase 5: subclasses, itens por classe e dificuldade nova só foram jogados pelo jogador automático.
- A HUD nova junto com os itens por classe em lutas inteiras (é a conferência curta). A vila foi conferida pelos botões, mas com as lutas encerradas por atalho.
- O jogo num celular de verdade, no Android e instalado como aplicativo.
- Os testes com banco (`npm test`): só rodam os testes sem banco. Hoje 77 passam.

### Como rodar
- Testes sem banco: `node --import tsx --test "test/**/*.test.ts"`. O `npm test` grava na branch de desenvolvimento da Neon e só roda com autorização do autor.
- Balanceamento: `npm run balancear -- classe todas` para comparar classes e `npm run balancear -- viagem historia` para a dificuldade (guia em `docs/guias/1-balanceamento-de-classes.md`).
- Ateliê: `npm run atelie` (porta 3131). "Em validação" mostra os seis cenários da vila, até o autor aprovar. As telas da vila ficam em "Telas e menus", grupo "A vila"; um ateliê ligado antes de 25/12/2026 precisa ser reiniciado para mostrar as imagens delas. As telas da ilha ficam em "Telas e menus", nos grupos "Arco 2 · a ilha" e "Arcade · a ilha".
- Itens: editados no ateliê (`tools/atelie/rascunhos.json`) e levados ao jogo com `npm run atelie:itens`. Hoje são 72, contando a Pena da Fênix.
- Cenas: `npm run cenas` gera só as prévias; `npm run cenas:jogo` gera os arquivos do jogo e precisa da skill codixel instalada. Prévia sempre antes, com aprovação.
- Vila: `node tools/vila/vila.mjs` gera só as prévias; com `--jogo`, os arquivos do jogo; com `--atelie`, a seção "Em validação". Também precisa da skill codixel.
- HUD: os desenhos saem de `tools/hud/hud.mjs` (`node tools/hud/hud.mjs --previa` gera também a folha para conferir), que precisa da skill codixel instalada.
- Arquivo novo em `public/js`, `public/css`, `public/cenas` ou `public/vila` precisa entrar na lista de `public/sw.js` (o teste acusa), e a versão do cache sobe junto (hoje `v28`).

### Ordem de implementação decidida
As fases 0, 1, 2A e 2B podem ser implementadas antes da Fase 3 e não dependem das fases 3 a 7.

| Ordem | Fase | Branch sugerida | Depende de |
|---|---|---|---|
| 1 | Fase 1 — Novo nome (implementada) | `feat/beta0.1` | — |
| 2 | Fase 0 — Progresso salvo, Nick lembrado, abas de modo, instalar (implementada) | `feat/beta0.1` | — |
| 3 | Fase 2A — Modo História ativado (implementada) | `feat/beta0.1` | Fase 0 |
| 4 | Fase 2B — Recompensas e itens (implementada) | `feat/beta0.1` | Fase 2A |
| 5 | Fase 3A — Estrutura dos minibosses (implementada) | `feat/beta0.1` | Fases 2A e 2B |
| 6 | Fase 3C — Regras de combate com dados (implementada) | `feat/beta0.1` | Fase 3A |
| 7 | Fase 3B — Mecânica de cada miniboss (implementada) | `feat/beta0.1` | Fase 3C |
| 8 | Fase 3D — Cenas de introdução e de transição (implementada) | `feat/beta0.1` | Fase 3A |
| 9 | Ajustes da Beta 0.1 (implementados) | `feat/beta0.1` | Beta 0.1 no ar |
| 10 | Fase 4 — Maldição do navio (implementada) | `feat/beta0.1` | Fase 2A |
| 11 | Fase 5A — Arco 2, a ilha (implementada) | `feat/beta0.1` | Fases 3 e 4 |
| 12 | Fase 5B — A Fênix, o Selo, o final e a ilha no Arcade (implementada) | `feat/beta0.1` | Fase 5A |
| 13 | Fase 6.5 — Subclasses e cartas por classe (implementada e revisada em 24/12/2026) | `feat/beta0.1` | Fase 5B |
| 14 | Encerramento, a antiga Fase 7 (primeira parte feita; o resto espera o autor pedir) | `feat/beta0.1` | Fase 6.5 |
| — | Controle do jogo: veio com a HUD amaldiçoada, em 24/12/2026. Falta medir o encaixe em telas baixas e confirmar com o autor se ainda quer mudar algo no controle | `feat/beta0.1` | — |

### Estrutura em módulos (feita em 22/12/2026)
- O arquivo único foi dividido em 29 módulos ES em `public/js/` (hoje são 40, com os do Modo História, o sorteio do mapa do Arcade, as regras de dados e as cenas), com o estilo em `public/css/game.css`. Não há framework nem etapa de build; o deploy continua estático.
- Foi uma mudança mecânica: cada função foi movida como estava. A descrição dos módulos e as regras de convivência estão em `docs/architecture.md`.
- Passos seguintes possíveis, ainda não decididos: Vite e TypeScript, se os módulos sem build ficarem pequenos para o projeto; trocar os `onclick` das janelas por eventos ligados no código; reduzir o estado global `G`.
- Um motor de jogo (Phaser e parecidos) foi avaliado e descartado por ora: o jogo é por turnos, em grade, com muita interface em HTML.

### Arte em 16×16 (decidido em 22/12/2026)
- **Escopo:** tudo é redesenhado em 16×16: herói e suas camadas, inimigos, cenário e os 41 ícones de item. São 58 desenhos, mais a camada de bota.
- **Tamanho na tela:** a casa do tabuleiro continua com 40 px e o zoom inicial passa de 1,25 para 1,2. Cada ponto do sprite vira exatamente 3 pixels e o personagem fica com 48 px (hoje, 50).
- **Paleta:** pode ganhar poucos tons novos de sombra e luz (até uns 8), registrados no ateliê. A arte nova usa 10: sombra de pele, vermelho, azul, verde, amarelo, madeira, metal, cinza e roxo, mais uma madeira clara. Letra maiúscula é a sombra da cor de mesma letra minúscula.
- **Estilo:** mantém a identidade de hoje (mesmas cores e mesma leitura de cada personagem), com mais detalhe.
- **Herói em camadas:** o sistema continua (corpo, armadura, elmo, arma, amuleto) e já ganha a camada de bota da Fase 2B. Como hoje, todas as classes usam as mesmas camadas com as cores da classe; cabeça e escudo próprios por classe ficam como melhoria possível, não decidida.
- **Validação:** primeiro um lote piloto de três desenhos (Guerreiro, Marujo e barril), mostrado no ateliê ao lado da versão atual. Os outros só são desenhados depois da aprovação do estilo.
- **Ordem seguida:** ateliê e lote piloto → restante da arte → arte nova no jogo → Fase 2A → Fase 2B (ícones e bota).

### Limites do jogo até as próximas fases
- **Fim do arco:** a tela "Arco 1 concluído" é provisória.
- **Lista de itens:** é implementada como está em `tools/atelie/rascunhos.json`. A revisão do autor pode ajustar nomes e números depois, sem mudar a estrutura.
- **Números do combate com dados:** vida, ataque e armadura são os de antes dos dados, como decidido. Ainda não foram ajustados.

### O que ainda está em aberto
- **Fases 4 a 7:** todas as "Decisões em aberto" listadas em cada fase. Ainda não foram revisadas.
- **Lista de itens:** aguarda a revisão do autor do jogo (nomes, efeitos e preços). Mudou algo no ateliê, é só rodar `npm run atelie:itens`.
- **Números de balanceamento** (curva do História, força dos minibosses, dobrões do Vesbend no Arcade, pesos dos efeitos de item, valores da 3C): são ponto de partida e só se confirmam jogando.
- **Dança do Bardo contra miniboss:** resolvido em 22/12/2026: os minibosses passaram a ser imunes, como o Vesbend.
- **Pontos de atenção do combate com dados**, para conferir jogando:
  - O Vesbend com D12 bate forte: em média 9 de dano por golpe num herói de D6, contra 4 antes dos dados. É a conta mais arriscada da 3C. Numa simulação de duelo simples (sem cartas, poções, lacaios nem posicionamento), um Guerreiro de nível 7 vence o Vesbend do ciclo 1 do Arcade em 35% das vezes, ou 63% com 2 de armadura; no História, um Guerreiro de nível 11 vence em 50%, ou 92% com 3 de armadura. Um herói de nível baixo praticamente não vence.
  - Os minibosses no começo: o Guerreiro de nível 1 vence a Midna inicial em 89% dos duelos simulados; o Mago de nível 1, em 51%.
  - A Nayru com dois ataques causa perto de 9 de dano por turno num herói sem armadura.
  - Armadura vale mais do que antes, porque o dano mínimo passou de 1 para 0.
  - O jogador agora encerra quase todo turno com ESPERAR. Se ficar cansativo no celular, dá para o turno terminar sozinho mais cedo.
  - O dado do herói só sobe depois do chefe, então no Arco 1 do História ele é sempre D6.
- **Não testado em aparelho de verdade:** nada desta leva foi conferido no preview da Vercel nem num celular.
- **Não jogado de ponta a ponta por uma pessoa:** a Fase 3 foi conferida por cenários montados no navegador e por partidas automáticas com as seis classes, não por um arco ou ciclo jogado de verdade.

### Como o trabalho é feito
- **Uma branch só até o lançamento: `feat/beta0.1`** (mesclada na `main` pelo PR #3 em 22/12/2026; a próxima leva pede uma branch nova). Ela reúne todo o conteúdo da primeira versão para os jogadores (decisão de 22/12/2026) e substitui as branches anteriores (`chore/plano-e-atelie`, `feat/novo-nome`, `refactor/modulos`), cujo trabalho está contido nela. Cada commit diz no título do que se trata. O PR para a `main` sai dela, e o preview da Vercel é conferido antes do merge.
- **Commits e pushs são feitos pelo dono do repositório local.** Quem implementa entrega o comando e a mensagem de commit e para.
- **Decisões novas** são alinhadas em rodadas de perguntas antes de mexer no código.
- **Validação local:** `npm run typecheck`, `npm test` e `npm run dev`. O `.env.local` aponta para a branch de desenvolvimento da Neon, nunca para a `production`. O `npm test` grava nessa branch pelo teste de integração; para rodar só os testes sem banco: `node --import tsx --test "test/**/*.test.ts"`.
- **Arte e itens novos** são preparados no Ateliê (`npm run atelie`) antes de entrar no código.

## Registro do que já foi feito

### Migração e publicação (concluída e no ar)
- O projeto saiu da Manus e foi para a **Vercel**, com o banco **Neon Postgres**, os dois em São Paulo. PR #2, já mesclado na `main`.
- A API do ranking foi reescrita em **Hono, Zod e TypeScript**, numa função em `/api`, com os testes em `test/`.
- O jogo virou **PWA**: instalável, em tela cheia e retrato, jogável offline, com fila de resultados que são enviados quando a conexão volta.
- Domínio de produção: `deadship.vercel.app`. Regra de limite de envios configurada no firewall da Vercel.
- A descrição técnica está em `docs/architecture.md` e `docs/requirements.md`.

### Planejamento (este documento)
- Plano em fases escrito a partir da especificação do Modo História.
- Revisão das fases 0, 1, 2A e 2B concluída, com as decisões registradas em cada fase.
- A Fase 2 original foi dividida em 2A (mapa, dificuldade, morte) e 2B (recompensas e itens).

### Ateliê do Vesbend (pronto)
- Ferramenta local em `tools/atelie/`, aberta com `npm run atelie`. Ver `tools/atelie/README.md`.
- Catálogo da arte e dos dados atuais do jogo, lidos direto do código.
- Bancada para desenhar sprites de 10×10 e montar itens, com a régua de poder e preço.
- Lista dos **41 itens** (40 mais o épico do Vesbend), cada um com ícone em pixel art e o brilho da faixa.
- Seção "Em validação" para desenhos novos (por onde passaram os minibosses) e seção "Telas e menus", com o jogo de verdade em 33 telas.

## Visão geral

| Fase | Entrega | Tamanho | Depende de |
|---|---|---|---|
| 0 | Progresso salvo, Nick lembrado, abas de modo e botão de instalar na primeira tela | M | — |
| 1 | Novo nome: *O Navio Amaldiçoado do CAPITÃO!! Vesbend* | P | — |
| 2A | Modo História ativado: mapa 12×3, dificuldade por salas, morte e checkpoint de arco | G | 0 |
| 2B | Recompensas e itens: cadência de cartas e itens, botas, 40 itens, épico de chefe | G | 2A |
| 3A | Minibosses (Midna, Nayru, Luna): salas, porta trancada → Loja → Boss, contador, portal, item forte; opcionais no Arcade | G | 2A, 2B |
| 3C | Regras de combate com dados: turno com recursos independentes, rolagens, contra-ataque e Bloqueio/Esquiva | G | 3A |
| 3B | Mecânica própria de cada miniboss | M | 3C |
| 4 | Estética progressiva do Arco 1 (normal → cursed) | M | 2A |
| 5A | Arco 2, a ilha: transição, cenário, estética de fogo, inimigos e minibosses "xablau" | G | 3, 4 |
| 5B | Minsay, a Fênix: o Selo (enigma), a Pena da Fênix, o final da história, o retrato e a ilha no Arcade (absorve a antiga Fase 6) | G | 5A |
| 6.5 | Subclasses (3 classes, 2 subclasses cada), cartas de habilidade por classe e 30 cartas de equipamento por faixa | G | 5B |
| 8 | A vila como base do jogo, com o prólogo como primeira visita (ver `fase-8-vila.md`) | G | 6.5 |
| — | Encerramento (a antiga Fase 7): balanceamento, documentação e conferência final. Só começa quando o autor pedir | M | todas |

Tamanho: P = pequeno, M = médio, G = grande. As fases 0 e 1 são independentes; a ordem decidida é **Fase 1 primeiro**, depois a Fase 0. A fase 4 pode ser feita em paralelo com a 3.

## Como o jogo funciona hoje (o que o plano precisa respeitar)

- **Código em módulos** (`public/js/`), desde 22/12/2026; antes era tudo em `public/index.html`. As regras ficam em objetos `CONFIG_*` e os números de balanceamento são marcados com `// BALANCE`. O restante desta lista descreve o jogo como era antes das fases 0 e 1.
- **Estado da partida** no objeto `G` (herói, salas, inimigos, cartas, ouro). Nada dele é salvo: fechar o jogo perde a partida. Só o Nick (`shipdeadNick`) e o melhor ciclo (`cp5`) ficam no `localStorage`.
- **Nick**: fica salvo, mas a variável `nickConfirmed` começa falsa a cada abertura, então o jogo pede o Nick de novo toda vez (isso está escrito como requisito em `docs/requirements.md`).
- **Mapa** (`genMap`): gerado inteiro no início, numa grade fixa de 6×3 com 10 a 14 salas; entrada à esquerda, chefe à direita. O minimapa desenha essa grade num canvas de 108×54.
- **Dificuldade** (`mk`, `enemyPlan`): depende do ciclo (`G.cy`), da seção do navio (Proa/Meio/Popa, pela coluna da sala) e do "calor" (`G.heat`, que sobe quando a sala é limpa sem dano e desce quando o jogador sofre).
- **Inimigos**: três comuns (Marujo, Craca Viva, Canhoneiro) e o chefe Capitão Vesbend, que convoca Marujos. Sprites são desenhos de 10×10 feitos em código.
- **Fim de sala de chefe** (`win`): mostra "Ciclo concluído" e `loop()` recomeça o navio mais forte. **Morte** (`lose`): envia o resultado ao ranking.
- **Visual**: desde a Fase 4, as cores do cenário vêm de `theme.js`, conforme o nível de maldição de cada sala.
- **Ranking**: uma tabela só, com andar, salas e nível. Não existe o conceito de "modo".

---

## Fase 0 — Progresso salvo, Nick lembrado e instalar na primeira tela

**Status:** implementada em 22/12/2026. Validada localmente, sem a API; falta conferir no preview da Vercel e o botão de instalar num aparelho.

**Objetivo:** quem fecha o jogo volta de onde parou, sem digitar o Nick de novo, e o convite para instalar o app aparece logo na primeira tela. A fase já nasce preparada para dois modos de jogo.

### Regras decididas

**Abertura e tela inicial**
- Com um Nick válido salvo, o jogo abre direto na tela inicial. Ao lado de "Nick: Fulano" há um "Trocar Nick".
- A tela inicial tem **um bloco só, com uma aba por modo** em cima: **[HISTÓRIA] [ARCADE]**. Trocar de aba troca o conteúdo do bloco e a viagem salva daquele modo.
- A aba História já aparece nesta fase e mostra **"EM BREVE"** até a Fase 2.
- Ao abrir, fica selecionada a aba do último modo jogado (Arcade no primeiro acesso).

```text
Nick: Fulano · [Trocar Nick]
┌─ [HISTÓRIA] ─ [ARCADE] ────────────┐
│ [Continuar viagem]                 │
│  Assassino · andar 2 · 5 salas     │
│ [Nova viagem]                      │
└────────────────────────────────────┘
[📲 Instalar app]
TOP 10 GERAL …
```

- **Com viagem salva:** "Continuar viagem" com o resumo (classe, andar, salas limpas) e "Nova viagem".
- **Sem viagem salva:** o carrossel de classes e o "Zarpar", como hoje.
- **"Nova viagem" com viagem salva:** pede confirmação ("Abandonar a viagem atual?"). Ao confirmar, a viagem abandonada envia o resultado ao ranking, como se tivesse terminado ali, e é apagada. Em seguida aparece o carrossel.
- A classe da viagem salva não pode ser trocada ao continuar.

**Quando o jogo salva: "fora de combate"**
- Ao entrar numa sala.
- Ao limpar a sala.
- Ao comprar, equipar, descansar, pegar uma carta ou dobrões, usar poção fora de combate, mexer no baralho ou escolher a melhoria de nível.
- **Durante o combate, nada é salvo.** Quem fechar o app no meio de uma luta volta ao momento em que entrou na sala, com a vida, a mana e os equipamentos que tinha ali. Uma troca de equipamento feita durante a luta só fica valendo se a sala for limpa.
- Limitação aceita por enquanto: fechar o app permite refazer um combate que ia mal.

**Janelas abertas ao fechar o app**
- As obrigatórias reabrem ao continuar: escolha de melhoria ao subir de nível e "Ciclo concluído".
- As opcionais (loja, menu, equipamentos) voltam fechadas; o que já foi comprado ou equipado fica valendo.

**Fim de viagem (Arcade)**
- Ao morrer, a viagem salva é apagada e o resultado vai para o ranking, como hoje.
- Ao vencer o chefe, o save continua e segue para o próximo ciclo.
- A regra de morte do História é diferente e está na Fase 2.

**Nick**
- A viagem em andamento conta para o Nick que estiver ativo quando ela terminar (comportamento de hoje).

**Instalar o app**
- O botão "📲 Instalar app" (e a dica do iPhone) aparece abaixo do cartão do Nick, na primeira tela, e continua na tela inicial enquanto o app não estiver instalado.

**Atualizações do jogo**
- Mudança compatível (campo novo): a viagem salva continua valendo, com valores padrão.
- Mudança incompatível: a viagem é descartada com o aviso "Sua viagem anterior não pôde ser recuperada após a atualização". Nunca travar a abertura.

**Estrutura do save**: três gavetas por modo; só a primeira é usada nesta fase.

```text
save (com número de versão)
├── arcade
│   └── viagem em andamento        ← Fase 0
└── historia                       ← Fase 2
    ├── viagem em andamento
    ├── checkpoint do arco
    └── status acumulados (sobrevivem à morte)
```

- O save fica só no aparelho, sem sincronizar entre dispositivos.
- O `runId` da viagem é salvo junto, para o ranking não contar a mesma viagem duas vezes.

### Onde mexe
- `showNickPrompt` e `showTitle` (abas, bloco do modo, instalar), `newGame`, `lose`.
- Pontos de gravação: `enter` (entrada na sala), `win` (sala limpa), `buy`, as funções de equipar e desequipar, `interact` (descanso), a coleta de cartas e `applyUpgrade`.
- **Carregar** é restaurar o estado e chamar `enter` na sala salva, pelo mesmo lado de entrada: se a sala não estava limpa, os inimigos nascem de novo.
- Fica fora do save, por ser derivado ou não serializável: os `Set` (`G.obs`, `G.spk`), `G.modal`, os retornos de função (`G.afterLevel`, `G.back`) e os efeitos visuais (`FX`, `FL`). `enter` já recria os `Set` e religa `G.drops` e `G.stock` à sala.
- `docs/requirements.md`: o requisito "Nick solicitado a cada sessão" muda.

### Como validar
- Fechar e reabrir: explorando, no meio de um combate (deve voltar à entrada da sala), logo após limpar a sala, na loja depois de comprar, com melhoria de nível pendente, na tela "Ciclo concluído" e logo após morrer.
- "Nova viagem" com viagem salva: confirmação, resultado no ranking e save apagado.
- Trocar de aba: Arcade mostra a viagem salva; História mostra "EM BREVE".
- Abrir o jogo com um save de versão incompatível e com um save corrompido.
- Instalar pelo botão da primeira tela e pelo da tela inicial.
- Arcade com as mesmas regras de hoje.

### Riscos
- Save corrompido travar a abertura: carregar sempre com proteção e cair para "Nova viagem".
- Salvar com alguma janela obrigatória aberta e não reabri-la ao continuar, deixando o jogador preso (por exemplo, na sala do chefe já vencida).

---

## Fase 1 — Novo nome

**Status:** implementada em 22/12/2026. Falta conferir no preview da Vercel e o nome embaixo do ícone num aparelho.

**Objetivo:** o jogo passa a se chamar **O Navio Amaldiçoado do CAPITÃO!! Vesbend** em todos os lugares que o jogador vê.

### Regras decididas

**Nome do jogo**
- Título da aba do navegador e nome completo no manifesto do app: "O Navio Amaldiçoado do CAPITÃO!! Vesbend".
- **Cabeçalho do jogo em duas linhas**, com a quebra fixa (o nome tem 40 caracteres e não cabe numa linha na fonte pixelada):

```text
O Navio Amaldiçoado
do CAPITÃO!! Vesbend
```

- **Nome curto do app** (embaixo do ícone e no título para iPhone): **"Vesbend"**.

**Nome do chefe**
- O personagem passa a ser **"CAPITÃO!! Vesbend"** onde é citado pelo nome: o nome do inimigo, a mensagem de vitória e o rótulo do console ("☠ CAPITÃO!! VESBEND ☠", no lugar de "☠ CAPTAIN VESBEND ☠").
- O que cita só "o Capitão" fica como está: "Cabine do Capitão", "Cutelo do Capitão", "Bandana do Capitão" e "O Capitão convoca um Marujo!".

**Descrição da página**
- A etiqueta atual (`claude:search`, desatualizada) dá lugar a uma descrição padrão:
  > Dungeon crawler tático por turnos num navio pirata amaldiçoado. Escolha entre seis classes, explore sala a sala, monte seu baralho e enfrente o CAPITÃO!! Vesbend. Pixel art, jogável offline.
- O manifesto recebe o mesmo texto em versão curta. O Modo História entra na descrição quando for lançado.

**O que não muda**
- O endereço `deadship.vercel.app` e o `id` do PWA (trocar obrigaria todo mundo a reinstalar).
- O nome do repositório, do projeto na Vercel e do pacote (`ship-of-the-dead`).
- As tabelas do banco e as chaves salvas no aparelho (`shipdead…`).

### Onde mexe
- `public/index.html`: `<title>`, a etiqueta de descrição, o título para iPhone, o `<h1>`, o rótulo do console (`#gbt`), o nome do inimigo em `FOES` e a mensagem de vitória em `win`.
- `public/manifest.webmanifest`: `name`, `short_name` e `description`.
- `public/sw.js`: comentário do topo e `VERSION` de `v1` para `v2`, porque o manifesto muda.
- `docs/requirements.md` e `docs/architecture.md`: nome do jogo.

### Como validar
- Busca por "Ship", "Dead" e "CAPTAIN" sem resultados visíveis ao jogador.
- Cabeçalho em duas linhas, sem cortar, em 320, 360 e 390 px de largura; conferir que a segunda linha não empurra os controles para fora da tela.
- Nome do chefe no combate e na mensagem de vitória.
- Instalar o app e conferir o nome "Vesbend" embaixo do ícone.

### Avisos
- **Quem já instalou:** no Android, o nome embaixo do ícone é atualizado sozinho, mas pode levar um dia ou mais. No iPhone, o nome antigo fica até a pessoa remover e adicionar de novo.

---

## Fase 2A — Modo História ativado: mapa, dificuldade, morte e checkpoint

**Status:** implementada em 22/12/2026. Validada localmente, sem a API. Falta jogar o arco inteiro de verdade para sentir a curva de dificuldade, e conferir no preview da Vercel. A restauração do checkpoint ao começar um arco está escrita, mas só passa a ser usada quando o Arco 2 existir.

**Objetivo:** a aba **História** passa a funcionar ao lado do **Arcade**. O História fica jogável do início ao chefe do Arco 1, com mapa maior, dificuldade crescendo a cada sala e a regra própria de morte. Minibosses, estética e Arco 2 vêm nas fases seguintes; recompensas e itens, na Fase 2B.

### Regras decididas

**Mapa**
- O mapa inteiro é sorteado quando o jogador entra no arco e é revelado conforme ele explora. A cada nova tentativa, depois de morrer, o mapa é sorteado de novo.
- Formato "navio comprido": grade de **12×3** (dois mapas do Arcade emendados), com **20 a 28 salas**. Entrada na proa (esquerda), chefe na popa (direita).
- Salas de apoio no meio do mapa: **2 lojas, 2 descansos e 2 salas duplas**, um de cada em cada metade. A Loja antes do chefe (Fase 3) é uma terceira.
- **Minimapa:** janela de 6 colunas que acompanha o jogador, no tamanho de hoje. O mapa completo fica no menu.

**Dificuldade**
- O **tier** sobe 1 a cada **sala de combate nova**. Entrada, lojas e descansos são neutras. Revisitar uma sala não conta.
- O chefe usa sempre o tier máximo do arco.
- Curva inicial, com o Arcade como régua:
  - tier 0 = começo do Arcade (3 inimigos por sala, vida e dano base);
  - último tier do Arco 1 = fim do 2º ciclo do Arcade (5 inimigos por sala, cerca de +5 de vida e +1 de dano);
  - crescimento dividido igualmente entre as salas.
- "Mais agressivos": a chance de acerto dos inimigos sobe até 100% e, no terço final do arco, eles ganham +1 de movimento.
- O "calor" (dificuldade que reage ao desempenho) fica **desligado** no História.
- Os números ficam em `CONFIG_STORY`, marcados `// BALANCE`, e são revistos no Encerramento.

**Morte e checkpoint (modelo híbrido)**
- Fechar o app, nos dois modos, continua da sala em que o jogador estava (regra de salvamento da Fase 0).
- Ao concluir um arco, o jogo grava um **checkpoint**: cartas de habilidade, itens, ouro e poções. As cartas de equipamento se desfazem na troca de arco e não entram.
- Morrer no História volta ao início do arco atual:
  - cartas, itens, ouro e poções voltam ao que eram no checkpoint (só se perde o que foi ganho no arco);
  - os **status acumulados** ficam: nível, experiência e melhorias escolhidas ao subir de nível (dano, vida, ataques por turno, movimento);
  - o herói volta com vida e mana cheias.
- Morrer no Arco 1, que ainda não tem checkpoint, volta ao início só com a carta da classe, mantendo os status.
- A tela de derrota oferece "Tentar de novo". Nada é enviado ao ranking.

**Classe e recomeço**
- A classe é escolhida ao começar a história e vale até o fim. Os status acumulados pertencem àquela história.
- "Recomeçar a história do zero" pede confirmação, apaga checkpoint e status e deixa escolher outra classe.

**Fim do Arco 1 nesta fase**
- Ao vencer o Vesbend: tela "Arco 1 concluído", com o checkpoint gravado.
- Enquanto o Arco 2 não existir, a aba História mostra "Arco 2 em breve" e "Recomeçar a história do zero".

**Código**
- O código novo do História vai para módulos próprios em `public/js/story/`. O Arcade continua onde está.
- O service worker já busca os módulos na rede primeiro; cada arquivo novo entra na lista `GAME_FILES` de `public/sw.js`.

### Onde mexe
- `public/js/story/` (novo): `map.js` (gerador do mapa 12×3), `difficulty.js` (tier) e `run.js` (começo de arco, derrota, checkpoint e status).
- `CONFIG_STORY` em `config.js`; aba História em `screens/title.js`; desvios para o História em `mk`, `enemyPlan`, `secOf`, `mmap`, `win` e `lose`; aba "Mapa" no menu; lista de arquivos em `public/sw.js`.

### Como validar
- Arcade idêntico: mesmas salas, dificuldade e ranking.
- Vários mapas do História sorteados, sempre com caminho da entrada ao chefe e com as salas de apoio nas duas metades.
- Tier subindo só em sala de combate nova; loja, descanso e revisita não contam.
- Morrer no Arco 1: volta ao início com os status e sem cartas além da de classe.
- Salvar e continuar no meio do arco; "Recomeçar a história do zero".

### Riscos
- Balanceamento: a curva é um ponto de partida e precisa de partidas reais.
- Regressão no Arcade, que compartilha `mk` e `enemyPlan`.

---

## Fase 2B — Recompensas e itens

**Status:** implementada em 22/12/2026. Validada localmente, sem a API. A lista de itens entrou como está no ateliê e ainda aguarda a revisão do autor; os pesos dos efeitos novos só se confirmam jogando.

**Objetivo:** o História ganha uma cadência própria de cartas e itens, e o jogo passa de 9 para 40 itens, criados no **Ateliê do Vesbend**, a ferramenta local em `tools/atelie/` (ver "Assuntos que atravessam as fases").

### Regras decididas

**Cadência no História** (contando só salas de combate limpas; repete a cada 4)

| Sala limpa | 1ª | 2ª | 3ª | 4ª |
|---|---|---|---|---|
| Recompensa | — | carta | item | carta |

- Uma carta a cada 2 salas e um item a cada 4, sempre numa sala sem carta. Toda sala continua dando ouro, vida e mana.
- **Sala dupla:** dá sempre uma carta e um item, fora da cadência.
- **Cartas de equipamento:** valem pelo arco inteiro e se desfazem ao passar para o arco seguinte.

**Faixas de item**
- Três faixas: **iniciais**, **intermediários** e **fortes**. Os 9 itens de hoje ficam, distribuídos 3 por faixa.
- **Fortes só caem de chefe e miniboss.** Lojas vendem iniciais e intermediários.
- Iniciais e intermediários caem por sorte, e a chance muda com o avanço no arco:

| Ponto do arco | Inicial | Intermediário |
|---|---|---|
| Começo | 80% | 20% |
| Meio | 50% | 50% |
| Fim | 20% | 80% |

- O sorteio nunca entrega um item que o jogador já tem. O item vai para o inventário e é equipado pelo menu.
- **Minibosses:** cada um dá 1 item forte (isso resolve a recompensa de miniboss da Fase 3).
- **Chefe do arco:** tem um **item épico de drop fixo** (por exemplo, a arma do Capitão), melhor que os fortes dos minibosses.

**Efeitos**
- Itens são **bônus puros, sem desvantagem**; é o que os diferencia das cartas de equipamento.
- Efeitos possíveis: ataque, vida máxima e redução de dano em qualquer faixa; movimento, mana máxima e cura ao abater a partir de intermediário; alcance só em fortes e épicos.
- Intermediários e fortes podem combinar **dois efeitos** (alcance e mana, dano e mana, vida e redução, e assim por diante).
- **Botas:** novo tipo de item, voltado a movimento. O herói passa a ter 4 espaços: arma, armadura, amuleto e bota.

**Arcade**
- O Arcade **também recebe os itens novos**. O ranking ainda não tem jogadores, então mudar o equilíbrio agora não afeta ninguém.

**Quantidade e faixas (decidido)**
- **40 itens:** 12 iniciais, 16 intermediários e 12 fortes (3, 4 e 3 por tipo), mais **1 épico por chefe**.
- **Efeitos por faixa:** inicial com 1; intermediário e forte com até 2; épico com até 3.
- **Chefe:** dá só o épico, fixo. Os fortes ficam com os minibosses.
- **Arcade:** a loja vende iniciais e intermediários; o Vesbend dá um forte sorteado a cada ciclo e o épico na primeira vitória. (Mudou na revisão da Fase 3: o forte passa a vir do miniboss opcional e o Vesbend, depois do épico, dá dobrões.)
- **Bota no herói:** camada visual própria, nos pés, desenhada no Ateliê. A tela de equipamentos ganha o 4º espaço.

### Lista dos itens
- A lista dos **41 itens** (40 mais o épico do Vesbend) está em `tools/atelie/rascunhos.json` e aparece na seção Itens do Ateliê, com nome, tipo, faixa, efeitos, preço e anotação.
- Cada item tem um **ícone em pixel art de 16×16**, na paleta do jogo, guardado junto com o item e usado no jogo no lugar do emoji.
- **Cor de cada faixa**, usada como um brilho leve em volta do ícone: branco para inicial, verde para intermediário, roxo para forte e dourado para épico.
- Os preços dos itens novos seguem a régua tirada dos itens atuais: +1 de ataque = 12 dobrões, +3 de vida = 12, +1 de redução = 24. Para os efeitos novos, a proposta é: movimento 24, mana máxima 12, cura ao abater 10 e alcance 30.
- Os 9 itens atuais mantêm o preço de hoje. Três deles ficam um pouco acima da régua, o que é aceitável.

### Decisões fechadas na implementação (22/12/2026)
- **Dobrão Amaldiçoado:** passou a +2 de ataque e +4 de vida, por 42 dobrões, na faixa forte.
- **Pesos dos efeitos novos:** movimento 24, mana máxima 12, cura ao abater 10 e alcance 30. Ajuste fino no Encerramento.
- **Épico da Minsay:** não há, por enquanto.
- **Ícones:** substituem os emojis de todos os itens equipáveis, com o brilho da faixa. Poções, rum e cartas não mudam.
- **Tela de equipamentos:** grade 2×2 (arma, armadura, amuleto e bota) e a mochila agrupada por tipo.
- **Item de sala:** cai no chão, como as cartas, e vai para a mochila ao ser pego.
- **Item do chefe:** vai direto para a mochila e é anunciado na tela de vitória. No Arcade, a primeira vitória dá só o épico; as seguintes, um forte por ciclo.
- **Loja:** 4 itens iniciais ou intermediários que o jogador ainda não tem, com a chance de intermediário em 20%, 50% e 80% conforme o avanço.
- **Sala dupla:** fica fora da contagem das quatro salas.

### Ainda em aberto
- **Revisão da lista** com o autor: nomes, efeitos e preços. Mudou algo no ateliê, é só rodar `npm run atelie:itens`.
- **Itens fortes no História:** só caem de miniboss, então só aparecem a partir da Fase 3.

### Como validar
- Cadência: 8 salas de combate limpas dão 4 cartas e 2 itens, nas posições da tabela.
- Nenhum item forte na loja nem em sala comum; nenhum item repetido.
- Itens com dois efeitos aplicam e removem os dois ao equipar e desequipar.
- Bota equipada soma movimento e aparece no herói.

---

## Fase 3 — Minibosses, portal e porta do chefe

**Status:** revisada em 22/12/2026 e dividida em três, todas com as regras fechadas. A ordem é 3A, 3C e 3B. As três estão implementadas.

**Objetivo:** o Arco 1 ganha a estrutura completa: achar e derrotar os três minibosses abre a porta para a Loja e o chefe. No Arcade, o miniboss é um desafio opcional para quem quer uma build melhor.

### Fase 3A — Estrutura dos minibosses

**Status:** implementada em 22/12/2026.

**Os três**
- **Direção de arte (22/12/2026):** são minibosses e precisam parecer chefes, dar medo. Não precisam ser fiéis ao animal: são feras quase humanoides, de pé, com o elemento de cada uma nos detalhes.
- **Midna (água):** fera branca de ombros enormes, olhos azuis acesos, dentes à mostra, ombreiras em onda e o símbolo da água no peito. A mais forte.
- **Nayru (ar):** figura branca alta e muito fina, de braços normais, empunhando uma rapieira erguida; olhos em fenda com brilho ciano, lenço ao vento e faixa na cor do ar. A mais ágil.
- **Luna (terra):** fera **preta** e corpulenta, olhos em brasa, presas, ombreiras e manoplas de pedra rachada com brilho de lava e uma runa no peito.
- Desenhados em 16×16 no ateliê, aprovados em 22/12/2026 e levados para `public/js/art/sprites.js`.
- Na 3A eles entram como inimigos fortes com o comportamento comum; a mecânica própria é a 3B.

**Força** (do primeiro ao último tier do arco; os números estão em `CONFIG_MINI`, em `config.js`)

| Miniboss | Vida | Dano | Movimento |
|---|---|---|---|
| Midna | 20 → 32 | 3 → 4 | 2 |
| Nayru | 12 → 20 | 2 → 3 (duas vezes, a partir da 3B) | 4 |
| Luna | 16 → 26 | 3 → 4 | 2 |

- Lutam sozinhos na sala. Para comparar: um Marujo vai de 6 a 11 de vida e o Vesbend tem 64.

**No História**
- Um miniboss em cada terço do navio (proa, meio e popa), com a ordem sorteada, cada um na sua sala, no lugar de uma sala de combate.
- A sala conta para a dificuldade como qualquer sala de combate e só aparece no mapa depois de descoberta.
- **Porta trancada:** é a própria entrada da Loja final, sem sala extra. A popa fica fixa: porta trancada → Loja → Chefe, numa linha só. As duas salas aparecem no mapa desde o início, e a porta mostra um cadeado até os três caírem. Tentar passar antes mostra "A porta só abre com os três guardiões derrotados (1/3)".
- A Loja final é neutra: não sobe a dificuldade.
- **Contador:** o painel mostra "☠ 1/3" ao lado do arco. No mapa, a sala de miniboss ganha um símbolo próprio depois de descoberta, que fica apagado quando ele é derrotado.

**No Arcade** (opcional)
- Um miniboss por ciclo, sorteado entre os três. A cada ciclo sai um diferente, até os três terem aparecido; então a ordem recomeça.
- A sala nunca fica no único caminho até o chefe. O sorteio do mapa escolhe uma sala lateral; se o mapa não tiver nenhuma, ele é sorteado de novo.
- A sala aparece no mapa desde o começo do ciclo, com o símbolo próprio, para o jogador decidir se vale o risco.
- A força acompanha o ciclo, pela mesma tabela: ciclo 1 com os números iniciais, ciclo 2 com os do meio, ciclo 3 com os finais; daí em diante cresce a cada ciclo, como os outros inimigos.
- Sem contador e sem porta trancada.

**Recompensa**
- Ao cair, o miniboss deixa no chão um item forte sorteado, que o jogador ainda não tem, fora da cadência das quatro salas.
- **Mudança na regra da Fase 2B:** no Arcade, o item forte passa a vir só do miniboss. O Vesbend dá o épico na primeira vitória e, nas seguintes, uma pilha de dobrões.

**Portal na derrota**
- É uma animação, no lugar do "fantasma" branco: um portal se abre no chão e puxa o miniboss. Vale nos dois modos.
- O Vesbend também some pelo portal no fim do Arco 1, só no História. No Arcade ele continua se desfazendo em névoa.

**Decisões fechadas na implementação (22/12/2026)**
- **Tabela de força:** os números da tabela já são os que aparecem no jogo; o miniboss não recebe o acréscimo geral de 10% de vida dos outros inimigos. O acerto vai de 95% a 100%, como o dos demais, e o movimento não muda ao longo do arco.
- **Papel em grupo:** Midna e Luna avançam de frente (como a Craca); a Nayru cerca (como o Marujo).
- **Sala:** tem o tamanho de uma sala de quatro inimigos (8×6), com barris e espinhos, e rende 12 dobrões de recompensa além do prêmio da sala.
- **Posição no História:** os minibosses são colocados antes das salas de apoio, para nunca faltar sala. Na proa, ficam fora das duas primeiras colunas quando há escolha. Na segunda metade do navio, a loja comum fica longe da Loja final.
- **Popa:** a coluna da Loja final só tem a própria loja; a sala antes dela é a única entrada. Com a porta trancada, o herói não sai do lugar e aparece o aviso; no tabuleiro a porta mostra um cadeado dourado e, no mapa, a Loja final mostra um cadeado.
- **Mapa:** sala de miniboss em cor vinho com o símbolo ◆; derrotado, a sala fica na cor de sala limpa e o símbolo, apagado.
- **Arcade, sala lateral:** a regra adotada é mais forte que "fora do único caminho até o chefe": sem a sala do miniboss, todas as outras salas continuam alcançáveis, então a loja e o descanso também nunca ficam atrás dele.
- **Arcade, força além do ciclo 3:** +6 de vida por ciclo e +1 de dano a cada dois ciclos. O "calor" não muda o miniboss.
- **Recompensa:** só o item forte, sem carta junto, nos dois modos. Com todos os fortes já em mãos, caem 30 dobrões.
- **Vesbend no Arcade:** depois da primeira vitória, dá 50 dobrões mais 10 por ciclo (60 no ciclo 2, 70 no ciclo 3).
- **Portal:** dura cerca de 1 segundo. A sala só é dada como limpa, e as janelas de nível ou de fim de arco só abrem, depois que ele fecha.
- **Dança do Bardo:** funcionava contra miniboss na Fase 3B; desde os ajustes da Beta 0.1 os minibosses são imunes.

**Onde ficou:** `data/foes.js`, `CONFIG_FOES`, `CONFIG_MINI` e `CONFIG_LOOT` (dados e números); `art/sprites.js` (desenhos); `story/map.js` (minibosses por terço e popa fixa); `arcade-map.js` (sorteio do mapa do Arcade, agora função pura, com a sala lateral); `map.js` (força, tamanho da sala, porta trancada); `story/difficulty.js` (`miniFoe`); `combat.js` (portal e espera); `loot.js` e `cards.js` (item forte e dobrões do Vesbend); `render.js` (portal, cadeado e símbolos no mapa); `screens/hud.js` e `screens/menu.js` (contador).

**Validado em 22/12/2026**
- Testes automáticos: o mapa do História em 300 sorteios (um miniboss por terço, todos alcançáveis sem a porta, chefe só pela Loja final), o mapa do Arcade em 300 sorteios (sala do miniboss nunca obrigatória) e a tabela de força.
- No navegador, sem banco: força pelo tier e pelo ciclo; portal e espera antes de limpar a sala; item forte no chão; contador 0/3 a 3/3; porta fechada com 1/3 e aberta com 3/3; Loja final sem subir a dificuldade; Vesbend pelo portal no fim do arco; salvar e continuar com 1 derrotado; no Arcade, sala visível desde o início, rodízio dos três em quatro ciclos, épico no ciclo 1 e dobrões nos seguintes.
- Não validado: um arco ou ciclo jogado de ponta a ponta, celular de verdade e preview da Vercel.

### Fase 3B — Mecânica própria de cada miniboss

**Status:** implementada em 22/12/2026, depois da 3C.

- **Midna (água):** corpo a corpo pesado. A cada 2 turnos lança um jato em linha reta, de até 3 casas, que causa dano e empurra o herói 1 casa.
- **Nayru (ar):** pouca vida, 4 de movimento e 2 ataques por turno.
- **Luna (terra):** a cada 3 turnos entra na terra e fica 1 turno sem poder ser atingida; depois emerge ao lado do herói e ataca com +1 de dano.

As mesmas mecânicas valem no Arcade.

**Decisões fechadas na implementação (22/12/2026)**
- **Jato da Midna:** é uma skill, pelas regras da 3C: acerta sempre, causa ATQ × 2 reduzido pela defesa do herói e não recebe contra-ataque. Só sai com o herói em linha reta, a até 3 casas e sem barril nem inimigo no caminho. Sem linha, ela ataca normalmente e o jato fica guardado para o turno seguinte.
- **Ataques da Nayru:** são dois ataques básicos, cada um com a sua rolagem e sujeito ao contra-ataque do herói.
- **Luna debaixo da terra:** some do tabuleiro e deixa um buraco no chão. Não pode ser atacada, alvejada por skill nem posta para dançar, e a sala continua fechada. Emerge na casa livre ao lado do herói mais próxima do buraco, evitando espinhos, e ataca com +1 de ATQ; o herói pode contra-atacar. O ciclo dela é de quatro turnos: dois normais, o mergulho e a emersão.
- **Aviso ao jogador:** um turno antes, aparece um ≈ azul sobre a Midna, com as casas da linha do jato marcadas, e um ▼ laranja sobre a Luna.
- **Dança e invisibilidade:** miniboss dançando ou sem ver o herói não avança a contagem da mecânica.

**Onde ficou:** `ai.js` (fase inimiga), `combat.js` (`enemyBasic`, `foeSkillHit`), `render.js` (jato, poeira, buraco e avisos) e `CONFIG_MINI`.

**Validado em 22/12/2026, no navegador:** jato no segundo turno com dano de skill e empurrão; dois ataques da Nayru com dois contra-ataques; Luna normal, normal, mergulha, emerge com +1; sem alvo enquanto ela está debaixo da terra, e a carta sem alvo não é gasta.

**Riscos:** minibosses fáceis ou impossíveis conforme o ponto em que são achados.

### Fase 3C — Regras de combate com dados

**Status:** implementada em 22/12/2026, nas quatro etapas, depois da 3A e antes da 3B. As regras como ficaram no jogo estão em `docs/regras-de-combate.md`.

**Fonte:** `docs-local/regras_de_combate.txt`. Essa pasta fica fora do git, então este resumo é a única cópia versionada das regras.

**Objetivo:** avaliar o documento de regras de combate e levar para o jogo o que for aprovado.

**O que o documento propõe**
- **Turno do jogador com recursos independentes:** pontos de movimento, uma ação de ataque básico e uma ação de skill. Uma não consome a outra, o jogador se move antes ou depois de agir, e o turno só acaba quando faltam recursos ou alvos.
- **Dados:** D4, D6, D8, D12 e D20. Cada combatente tem o seu. O jogador começa com um D6, visível no painel e no menu; mantém o dado entre andares, perde ao morrer, e um chefe pode dar um dado melhor. As rolagens são automáticas.
- **Ataque básico como duelo:** o atacante rola dois dados com vantagem e usa o maior; se o dado principal der 1, erra. O defensor rola defesa. Dano = ATQ + dado de ataque − dado de defesa − armadura, com mínimo 0. Defensor que tira 1 não se defende e concede bônus de dano.
- **Crítico:** só com 20 num D20; dobra o dano, limitado a 40% da vida máxima do chefe por golpe.
- **Contra-ataque:** depois de um ataque básico, o defensor que sobreviver e tiver alcance contra-ataca, com um dado sem vantagem e dano reduzido. Sem contra-ataques em cadeia. Skills nunca provocam contra-ataque.
- **Skills:** acertam sempre e não rolam ataque; se causam dano, o defensor rola para reduzi-lo.
- **Bloqueio/Esquiva:** quem está ao lado de um oponente e tenta se afastar de todos faz um teste automático, uma vez por turno. Se falha, fica Bloqueado e perde o movimento restante. Unidades à distância e corpo a corpo rolam de formas diferentes. Empurrões, recuos e teleportes não testam. Inimigos também testam.
- **Turno inimigo e estados:** orçamento de movimento, um ataque por turno, cerco, linha livre, stun, slow e invisibilidade.
- **Apresentação:** dados mostrados durante o ataque, 1 em vermelho e crítico em dourado, avisos de erro, defesa ausente e crítico, comandos bloqueados durante a resolução. Um dado em pixel art rola no canto superior esquerdo sem mostrar o resultado; os valores sobem sobre os combatentes.
- **Testes:** o documento lista os casos a cobrir.

**Comparação com o jogo de hoje**

| Regra do documento | Hoje |
|---|---|
| Turno inimigo, orçamento de movimento, um ataque por turno, cerco, linha livre | Já funciona assim |
| Stun, slow, invisibilidade | Já existem |
| Fim do combate sem nova fase inimiga, comandos bloqueados na fase inimiga | Já funciona assim |
| Turno não acaba enquanto houver movimento ou ação | Diferente: quando os ataques do turno acabam, o turno passa, mesmo com movimento sobrando |
| Uma ação de skill por turno | Diferente: cartas de ação não têm limite por turno, só o custo de mana |
| Dano com dados, defesa rolada, erro com 1 | Não existe: o dano é fixo; só os inimigos erram, por porcentagem |
| Crítico, contra-ataque, Bloqueio/Esquiva | Não existem |
| Dado como equipamento | Não existe |

**O que o documento deixa "para definição posterior"**
- O bônus de dano quando o defensor tira 1.
- A redução de dano do contra-ataque.
- A fórmula de redução defensiva contra skills.
- O resultado necessário para passar no teste de Esquiva.

**Decisões fechadas na revisão (22/12/2026)**

*Alcance e ordem*
- **Um combate só:** as regras com dados valem para o Arcade e para o História.
- **Ordem:** 3A, depois 3C e por último 3B, para as mecânicas dos minibosses nascerem no combate definitivo.
- **Quatro etapas**, cada uma jogável: (1) turno com recursos independentes; (2) dados, dano, defesa, crítico e a apresentação das rolagens; (3) contra-ataque; (4) Bloqueio/Esquiva.
- **Números de hoje na primeira versão:** vida, ataque e armadura de heróis, inimigos e itens ficam como estão e são ajustados depois de jogar. Caso típico calculado: Guerreiro contra Marujo dá cerca de 7 de dano por golpe (hoje, 5); Marujo contra Guerreiro, perto de 2 (igual a hoje).

*Encaixe com o que o jogo já tem*
- **Ação de skill:** uma carta de ação por turno (a de classe ou outra da mão), além do ataque básico e do movimento. A mana continua sendo o custo.
- **Ataques extras:** a "ação de ataque básico" vale o número de ataques do herói, 1 por padrão. Continuam somando os dois tiros do Arqueiro no primeiro turno, a melhoria "+1 ataque por turno" e a carta Ação Dupla.
- **Chance de acerto:** deixa de existir; o erro é o 1 no dado principal. O que dependia dela muda assim:
  - Provocação do Guerreiro: inimigos atacam com desvantagem naquele turno;
  - Barril de Rum: inimigos somam +1 ao dado de ataque;
  - fim do arco no História: no terço final, os inimigos comuns sobem um degrau de dado.

*Dados*

| Combatente | Dado |
|---|---|
| Herói, no início | D6 |
| Marujo, Canhoneiro | D4 |
| Craca Viva | D6 |
| Midna, Nayru, Luna | D8 |
| Vesbend | D12 |

- **Evolução do dado do herói:** é um status do herói, sem ocupar espaço de equipamento, e sobe um degrau a cada chefe vencido (D6, D8, D12, D20). No Arcade, morrer encerra a viagem e o dado se perde com ela. No História, o dado entra no checkpoint: morrer devolve o dado do último arco concluído.

*Valores que o documento deixava em aberto* (para rever depois de jogar)
- **Defensor tira 1:** o atacante ganha +2 de dano.
- **Contra-ataque:** causa metade do dano, arredondado para baixo.
- **Skill com dano:** o defensor reduz metade do que tirar no dado, arredondado para baixo, mais a armadura.
- **Esquiva:** passa quem tirar 3 ou mais.

*Contra-ataque e apresentação*
- **Contra-ataque para os dois lados:** o herói também contra-ataca quando é atacado e tem alcance. Se o turno inimigo ficar lento no celular, a animação é encurtada antes de mexer na regra.
- **Rolagens na tela:** um dado em pixel art rola no canto superior esquerdo, só como sinal de que houve rolagem; sobre cada combatente sobem os valores tirados e o dano; 1 em vermelho e crítico em dourado, com os avisos "ERROU", "SEM DEFESA", "CRÍTICO", "ESQUIVOU" e "BLOQUEADO"; o registro de mensagens guarda as contas completas.
- **Documento:** as regras fechadas estão em `docs/regras-de-combate.md`, já com os valores acima, para o autor do jogo também ter acesso.

**Decisões fechadas na implementação (22/12/2026)**
- **Fim automático do turno:** segue o documento à risca. O turno só termina sozinho quando não há movimento, nem ataque com alvo, nem carta utilizável. Uma carta sem alvo que possa ser usada (Provocar com mana, por exemplo) mantém o turno aberto; antes, ela não segurava o turno.
- **Painel:** durante a luta mostra os recursos do turno (» movimento, ⚔ ataques, ★ carta) e, ao lado do nível, o dado do herói.
- **Poção em combate:** continua encerrando o turno, como antes. O documento não trata dela.
- **Dano mínimo:** passou de 1 para 0, como manda a fórmula.
- **Ajustes no dado:** o +1 do Barril de Rum e o −1 de quem ataca encostado entram depois de decidir o erro. Nunca criam erro nem crítico.
- **Unidade à distância atacando encostada:** um dado só, com −1. Vale para o Mago, o Arqueiro, o herói com item de alcance e o Canhoneiro.
- **Contra-ataque:** acontece mesmo quando o ataque erra. Inimigo dançando não contra-ataca. O contra-ataque do herói não gasta o ataque do turno seguinte.
- **Provocar:** inimigo provocado rola com desvantagem também no contra-ataque.
- **Esquiva, quando testa:** a regra usa as quatro casas vizinhas. Testa quem está encostado num oponente e vai para uma casa sem nenhum oponente ao lado. Como o herói anda uma casa por vez, contornar um inimigo passa por uma casa afastada e pede o teste.
- **Esquiva com bloqueadores mistos:** unidade à distância rola com desvantagem se pelo menos um bloqueador luta corpo a corpo; unidade corpo a corpo rola com vantagem só se todos os bloqueadores lutam à distância.
- **Bloqueado:** vale até o fim do turno, mesmo que o herói ganhe movimento depois. O Passo Rápido fica indisponível.
- **Dado do herói:** sobe ao vencer o chefe, antes da tela de fim de ciclo ou de arco, que anuncia o dado novo. No Arcade vai até o D20 no quarto ciclo.
- **Dado dos inimigos no Arcade:** não muda com o ciclo. Só o terço final do História sobe o dado dos inimigos comuns.
- **Apresentação:** os dados rolados aparecem em quadradinhos acima do combatente e o dano, embaixo. Avisos longos usam letra menor. Os dados ficam sempre acima da cabeça; o caso "sem espaço acima" do documento não foi tratado.

**Onde ficou:** `dice.js` (regras puras, com teste em `test/dice.test.ts`), `combat.js` (duelo, contra-ataque, Esquiva e turno), `ai.js` (fase inimiga), `skills.js` (uma carta por turno), `render.js` (dados, avisos e o dado do canto), `screens/hud.js`, `screens/menu.js`, `story/run.js` (dado no checkpoint) e `CONFIG_COMBAT`.

**Validado em 22/12/2026**
- Testes automáticos das regras puras: vantagem, desvantagem, erro com 1, defesa, sem defesa, crítico de D20, teto contra chefe, contra-ataque, redução de skill, Esquiva e a média do caso típico da revisão.
- No navegador, sem banco, com os dados forçados: ataque e movimento em qualquer ordem; ataque sem encerrar o turno; uma carta por turno; comandos ignorados durante a resolução; sem defesa (+2); erro com 1 no dado principal; crítico e teto contra chefe; skill sem contra-ataque; contra-ataque dos dois lados e ausente fora do alcance; desvantagem com Provocar; Esquiva falha, passa, sem teste ao lado de outro inimigo, sem bloqueio de inimigo dançando, vantagem e inimigo bloqueado; fim automático do turno; morte por contra-ataque; dado subindo de D6 a D20 e entrando no checkpoint.
- Partidas automáticas com as seis classes, sem erro de script.
- Não validado: partida jogada por uma pessoa, celular de verdade e preview da Vercel.

**Riscos:** é a mudança que mais afeta a sensação do jogo e o equilíbrio; o Arcade deixa de ser comparável com partidas antigas; mais animação por ataque pode deixar o combate lento no celular.

### Fase 3D — Cenas de introdução e de transição

**Status:** implementada em 22/12/2026. A cena piloto foi aprovada e as cinco cenas estão no jogo. Os textos são rascunho e aguardam a revisão do autor.

**Objetivo:** dar ao jogo cenas curtas em pixel art: a abertura do Modo História e a entrada nas salas dos minibosses e do chefe. A base é a seção "História do jogo (lore)".

**Ferramenta:** a skill codixel (https://github.com/mankidev/codixel, licença MIT), instalada em `~/.claude/skills/codixel`. Ela traz uma biblioteca que roda com Node e gera imagens. O método dela: cenário e efeito saem do código; personagem complexo pede imagem de referência; e a prévia vem antes dos arquivos do jogo.

**Decisões fechadas (22/12/2026)**
- **Cinco cenas nesta leva:** a abertura do História, uma entrada para cada miniboss (mesma estrutura, mudando a fera e o elemento) e a entrada do Vesbend.
- **Como aparece:** um quadro animado no lugar do tabuleiro, com uma caixa de texto embaixo no estilo Game Boy. Um toque avança e há sempre um botão "Pular". A caixa de texto nasce reutilizável, porque a Fase 6 precisa dela.
- **Tamanho:** abertura com cinco quadros (a visão do navio no mar, o pirata chamando o nome, o despertar na vila, a maga falando do navio no porto e a subida a bordo). Entrada de miniboss com um quadro de 2 a 3 segundos, com nome e elemento. Entrada do Vesbend com dois quadros.
- **Quando aparecem:** a abertura só na primeira vez que a história começa, e de novo depois de "Recomeçar a história do zero". As entradas de miniboss e de chefe, toda vez que a luta começa, nos dois modos, puláveis com um toque.
- **Imagens:** sem imagem externa nesta leva. Mar, céu, névoa, silhueta do navio, portal e fogo saem do código; os personagens são os sprites do próprio jogo, ampliados. Referências entram depois, se o autor quiser retratos mais detalhados.
- **Protagonista e textos:** o pirata chama o Nick do jogador e o herói da cena é o da classe escolhida. Os textos saem como rascunho curto e são revisados pelo autor antes de entrar no jogo.
- **Prólogo:** a vila, as lojas, o tutorial e a Floresta de Xarompson aparecem só narrados, na abertura. O prólogo jogável fica como fase futura, a revisar com as fases 4 a 7.
- **Formato:** cenas geradas antes e guardadas como folhas de quadros em PNG numa pasta do jogo, tocadas por um módulo pequeno. A biblioteca da skill não entra no jogo. Os roteiros que geram as cenas ficam em `tools/cenas/`. Resolução de 160×120, ampliada 4 vezes no tabuleiro de 640×480.
- **Ordem e aprovação:** piloto primeiro (a entrada de um miniboss), mostrado no ateliê. Com o estilo aprovado, vêm as outras quatro cenas e a ligação com o jogo.

**As cenas**

| Cena | O que mostra |
|---|---|
| Abertura, quadro 1 | A visão: o navio fantasma no mar, de noite, entre a névoa |
| Abertura, quadro 2 | O pirata chamando o Nick do jogador: o Vesbend em silhueta, de olhos acesos |
| Abertura, quadro 3 | O despertar: a vila ao amanhecer, com o herói em primeiro plano |
| Abertura, quadro 4 | A maga da vila junto à fogueira, falando do navio visto perto do porto |
| Abertura, quadro 5 | O porto: o herói e dois amigos no cais, diante do navio atracado |
| Entrada da Midna | O porão alagado; os olhos acendem e ela aparece com a névoa e o reflexo na água |
| Entrada da Nayru | O convés varrido pelo vento; ela aparece entre as rajadas |
| Entrada da Luna | A pedra rachada do fundo do navio; a lava sobe pelas frestas, com brasas |
| Entrada do Vesbend, quadros 1 e 2 | A cabine com a janela de popa aberta para a lua: primeiro a silhueta, depois as chamas fantasmas e o capitão em cores |

**Decisões fechadas na implementação (22/12/2026)**
- **Estilo aprovado no piloto:** cena de 160×120 com os sprites do jogo ampliados 4 vezes. No quadro do porto os três heróis entram ampliados 2 vezes, para caberem diante do navio.
- **Atores desenhados pelo jogo:** as folhas de quadros não têm personagens jogáveis. O jogo desenha por cima o herói do jogador, com a classe e o equipamento dele; os dois amigos do porto são de duas outras classes; a maga usa o desenho do Mago.
- **Texto:** é escrito pela tela, com a fonte do jogo. A caixa cresce para cima quando a fala é comprida. `{nick}` vira o Nick do jogador.
- **Vesbend:** em vez de título, o nome aparece numa etiqueta sobre a caixa de texto: "???" no primeiro quadro e "CAPITÃO!! Vesbend" no segundo. O título no canto ficou só para os minibosses.
- **Avanço:** em cena com fala, um toque completa a fala que está sendo escrita e o seguinte avança. Cena sem fala (miniboss) toca uma vez, fica 0,9 segundo no fim e segue sozinha; um toque pula. "Pular" encerra a sequência inteira. No teclado: Enter, espaço, Z ou X avançam e Esc pula.
- **Quando toca:** a entrada de miniboss e a do chefe tocam sempre que a luta começa, inclusive ao continuar uma viagem salva dentro da sala. A abertura toca ao começar a história pela primeira vez e depois de "Recomeçar a história do zero"; não toca ao tentar de novo depois de cair.
- **Durante a cena** o jogo não aceita comandos.
- **Ciclo das animações:** todo movimento que se repete fecha em 12 quadros (1,2 s), sem salto na emenda. O fogo é a exceção: ele não fecha o ciclo, mas a troca não aparece.
- **"Reduzir movimento":** com essa preferência ligada no aparelho, a cena fica parada no quadro final e o texto aparece inteiro de uma vez.
- **Aplicativo instalado:** as dez folhas de quadros (432 KB no total) entram na lista de arquivos guardados para abrir sem internet.

**Textos (rascunho, para o autor revisar)** em `public/js/data/cutscenes.js`:
- Abertura: "Cem anos se passaram." · "Então vieram os sonhos: um navio na névoa, noite após noite..." · "...e um pirata chamando o seu nome." · "«{nick}...»" · "Você acorda na vila, mas a visão não vai embora." · "Alguém há de saber o que ela quer dizer." · "A maga da vila sabia do que se tratava." · "«Um navio fantasma foi visto perto do porto.»" · "Você reúne os amigos, cruza a Floresta de Xarompson e chega ao porto." · "O navio está lá. Esperando por você."
- Vesbend: "«Cem anos... e enfim alguém atende ao meu chamado.»" · "«Bem-vindo a bordo, {nick}. Do meu navio, ninguém sai.»"
- Minibosses: "Guardiã da água", "Guardiã do ar" e "Guardiã da terra".

**Onde ficou**
- `tools/cenas/cenas.mjs`: o roteiro que desenha as cenas com a biblioteca da skill. `npm run cenas` gera prévias (fora do git); `npm run cenas:jogo` gera os arquivos do jogo.
- `public/cenas/*.png`: as folhas de quadros. `public/js/data/scene-list.js`: a lista gerada (quadros, ciclo, atores e título de cada cena).
- `public/js/data/cutscenes.js`: as sequências e os textos, editados à mão.
- `public/js/screens/cutscene.js`: o módulo que toca as cenas, com a caixa de texto. A marcação está em `public/index.html` e o estilo, em `public/css/game.css`.
- `map.js` (entrada nas salas), `story/run.js` (abertura) e `public/sw.js` (lista do aplicativo instalado).
- Ateliê: seção "Cenas" (cada cena tocando, sem atores) e o grupo "Cenas" em "Telas e menus" (a cena completa, no jogo de verdade).

**Validado em 22/12/2026**
- Cada cena foi conferida na folha de quadros e medida: no trecho que se repete, de 1% a 7% dos pixels mudam por quadro, e a emenda do ciclo muda o mesmo que um quadro comum.
- No navegador, sem banco: a abertura inteira, com as dez falas e o Nick; comandos travados durante a cena; a abertura não repete ao tentar de novo; entrada de miniboss seguindo sozinha depois de 3,6 s; pular com um toque e com o botão; os dois quadros do Vesbend com a etiqueta; a caixa de texto em 320 e 375 px de largura com o Nick mais comprido possível.
- Teste automático: toda cena tem a sua folha, está na lista do aplicativo instalado e as sequências só usam cenas que existem.
- Não validado: celular de verdade, preview da Vercel e a preferência "reduzir movimento".

---

## Ajustes da Beta 0.1 — retorno dos testers

**Objetivo:** corrigir o que os testers apontaram na Beta 0.1 antes de seguir para a Fase 4. Decidido em 22/12/2026, por rodada de perguntas.

### Leva A — Usabilidade

- **Tela cortada no iPhone.** Causa encontrada no simulador (iPhone 17 Pro, iOS 26): o campo do Nick tinha letra de 14px, e o Safari do iPhone dá zoom automático em campo com letra menor que 16px. O zoom ficava depois do teclado fechar. O campo passa a ter 16px.
- **Refresh e zoom.** O puxar-para-atualizar fica travado, e também o zoom de pinça e o de dois toques na página inteira. O tabuleiro tem os próprios botões de zoom. A rolagem vertical continua, porque em celular pequeno o console não cabe inteiro.
- **Gaveta de cartas.** Tocar em qualquer parte da barra abre (as cartas pequenas continuam selecionando a carta). Arrastar a barra para cima abre e para baixo fecha. Aberta, tem um X no canto superior esquerdo, com área de toque de 44px, no lugar da setinha; o resto da tela escurece e um toque fora só fecha a gaveta. Em combate, tocar numa carta de ação com a gaveta aberta fecha a gaveta, para o alcance aparecer no tabuleiro.
- **Poções e ouro.** Saem do topo e vão para a linha de baixo: `MENU · ♥ · ◆ · dobrões · ◎ − +`. O contador (`C1` no Arcade, `A1 ☠0/3` no História) sobe para a linha do nível.
- **Mapa pelo minimapa.** Tocar no minimapa abre o mapa inteiro, nos dois modos, com legenda. O mapa tem casas maiores e pode ser arrastado para os lados, para ver todas as salas.

**Implementada em 22/12/2026.** Decisões fechadas na implementação:
- O bloqueio de zoom usa `touch-action:pan-y` e `overscroll-behavior:none` na página, `maximum-scale=1` no viewport e, no Safari, o cancelamento de `gesturestart`.
- A barra da gaveta ficou acima da faixa do indicador de início do iPhone (antes ficava em cima dela no app instalado).
- O mapa completo também aparece na aba "Mapa" do menu no Arcade.
- A dica de instalação do iPhone passou a citar o caminho do iOS 26 (⋯ → Compartilhar → Mais).
- A versão do cache do app instalado subiu para `v7`.

**Validado em 22/12/2026**
- Navegador, sem banco, em 375 e 320 px: linha do MENU com poções e dobrões (com 12 poções e 888 dobrões), contador na linha do nível, gaveta por toque na barra, X, arrasto para cima e para baixo e toque fora, gaveta fechando ao escolher carta em combate, mapa pelo minimapa nos dois modos e rolagem do mapa do História.
- Simulador (iPhone 17 Pro, iOS 26), no Safari: o campo do Nick não dá mais zoom; puxar para baixo não atualiza; pinça e dois toques não dão zoom; gaveta abre por arrasto e fecha com toque fora; o mapa do História arrasta para os lados.
- Simulador, app instalado pela Tela de Início: abre sem as barras do Safari, com o jogo inteiro na tela e a barra da gaveta acima do indicador de início.
- Não validado: aparelho de verdade e Android.
- Fica para a Leva C: em telas de 320 px o console ainda passa um pouco da largura (o botão A é cortado).

### Leva B — Balanceamento e Arcade

- **Ouro, cerca de um terço, nos dois modos, sem mexer nos preços.** Fixo por sala: 8 → 2. Por inimigo: Marujo 3 → 1, Craca 4 → 1, Canhoneiro 5 → 2, minibosses 12 → 5, Vesbend 15 → 8. Pilhas: sala sem carta nova 15 → 5, miniboss 30 → 12, Vesbend no Arcade 50 → 20, com +5 por volta em vez de +10.
- **Cartas, pela metade.** Arcade: 1 carta a cada 2 salas limpas, e a sala dupla dá 1 em vez de 2. História: 1 carta a cada 4 salas (nada, carta, item, nada).
- **Venda na loja.** A loja compra itens da mochila (não os equipados) por 40% do preço. O item vendido vai para a prateleira daquela loja pelo preço cheio: dá para recomprar, e ele não volta a cair no chão. Itens fortes e épicos também podem ser vendidos. Cartas não entram.
- **Chefes mais fortes (ponto de partida, a conferir com a simulação de duelos).** Vida dos minibosses em dobro: Midna 40 a 64, Nayru 24 a 40, Luna 32 a 52. Vesbend de 40 para 60 (80 no História). O teto do golpe crítico passa a valer também para os minibosses. Um tester derrotou a Luna em um turno.
- **Arcade por andares, em blocos de 4.** Nos andares 1, 2 e 3 de cada bloco, um miniboss é o chefe do andar, em rodízio. O quarto andar de cada bloco é o do chefe grande:

  | Andar | Chefe |
  |---|---|
  | 4 | Vesbend sozinho |
  | 8 | Vesbend + 1 miniboss |
  | 12 | Os 3 minibosses juntos, sem o Vesbend |
  | 16 | Vesbend + 2 minibosses |
  | 20 em diante | Os quatro juntos, cada vez mais fortes |

- **Consequências no Arcade.** A sala opcional de miniboss deixa de existir (isto desfaz a decisão da Fase 3A de miniboss opcional no Arcade): o miniboss vira o chefe obrigatório do andar e deixa o item forte ao cair. O item épico continua vindo da primeira vitória sobre o Vesbend, agora no andar 4. O dado do herói só sobe ao vencer o Vesbend.
- **Ranking.** Passa a mostrar "Andar" no lugar de "Ciclo". Os registros antigos ficam como estão, mesmo não sendo comparáveis.
- **Segunda rodada (22/12/2026):** cada andar usa o mapa do Arcade de hoje, sem a sala opcional. Os inimigos comuns crescem a cada andar, como cresciam a cada volta (o autor recusou suavizar: os primeiros andares estavam fáceis). Os minibosses seguem o bloco: começo da tabela no bloco 1, meio no 2, fim no 3 e depois crescem. Recompensas: miniboss dá item forte; o trio do andar 12, item forte e dobrões; o Vesbend, o épico e depois dobrões. O dado sobe a cada vitória sobre o Vesbend (D8 no 4, D12 no 8, D20 no 16). Entre andares vale o que valia entre voltas. Viagens salvas continuam sem conversão.

**Implementada em 22/12/2026.** Decisões fechadas na implementação:
- A regra dos andares está em `public/js/arcade-floors.js` (funções puras) e os números, em `CONFIG_ARCADE`.
- O Vesbend cresce por bloco (+18 de vida por bloco e +1 de dano a cada dois), não por andar. No andar 4 ele vem sem marujos de escolta; a convocação de marujos durante a luta continua.
- O fixo por sala e o valor de cada inimigo sobem 1 por bloco no Arcade (antes subiam por volta).
- No andar 8, quem acompanha o Vesbend é sorteado; nos grupos, os minibosses não se repetem.
- A recompensa do chefe do andar vai direto para a mochila e aparece na janela "Andar concluído".
- Vender o épico ou um item forte o deixa na loja daquele andar; no andar seguinte ele pode voltar a ser entregue por um chefe.
- O painel mostra `AND 3` no lugar de `C3`. O ranking já falava em "andar".
- A versão do cache do app instalado subiu para `v8`.

**Validado em 22/12/2026**
- Testes automáticos: composição do chefe em cada andar, força por bloco, mapa do andar sem sala de miniboss, cadência de cartas dos dois modos e teto do crítico nos minibosses.
- Navegador, sem banco: chefes dos andares 1, 4, 8, 12, 16 e 20 com vida, recompensa, dado e janela de andar concluído; ouro por sala (5 a 8 dobrões com 3 a 5 inimigos; antes, 20 ou mais); 3 cartas num andar inteiro; venda, prateleira e recompra na loja; História com minibosses de 32, 25 e 43 de vida, Vesbend de 88 e dado subindo no fim do arco.
- Ateliê: as 40 telas abrem sem erro, com as telas novas dos chefes de andar, da venda e do andar concluído.
- Simulação de duelos (um contra um, sem cartas nem poções): Guerreiro de nível 2 vence a Luna do andar 1 em 76% das vezes, em 5 turnos (antes, 99% em 3); Guerreiro de nível 10 com itens vence o Vesbend do andar 4 em 95%; de nível 8, em 46%.
- Não validado: partida inteira jogada por uma pessoa e o equilíbrio dos andares 8 em diante, que só o teste de verdade mostra.
- **Dança Coletiva do Bardo (decidido depois, em 22/12/2026):** os minibosses ficaram imunes, como o Vesbend. Antes eles perdiam o turno, o que provavelmente permitiu derrotar a Luna tão rápido.

### Leva C — Console novo

- **Setas no desenho WASD:** ▲ em cima e ◀ ▼ ▶ numa fileira embaixo, sem a caveira do centro.
- **Artefato no meio do console:** mostra dois recursos em gomos, movimento em verde e ataque em azul, e apaga fora de combate. A carta de ação não entra nele.
- **Botões:** o A fica cinza com o aviso "já atacou" quando o ataque do turno foi usado; o B fica cinza quando a carta do turno foi usada. O texto `»2 ⚔1 ★1` do topo sai.
- **Protótipo no ateliê, antes do jogo:** três variantes para escolher (orbe dividido ao meio, losango dividido e duas telinhas), cada uma já com o encaixe resolvido, porque sobram só uns 40px entre as setas e os botões.

**Protótipo pronto no ateliê em 22/12/2026, aguardando a escolha do autor.** Seção "Console novo (protótipo)": três molduras com o jogo de verdade, cada uma com uma variante, e seletores de classe, largura (375, 430 e 320 px) e situação (turno cheio, já atacou e já usou a carta, bloqueado, fora de combate).
- O protótipo fica em `tools/atelie/console-proto.js` e `console-proto.css`, carregados por cima do jogo quando o endereço da moldura tem `console=orbe`, `losango` ou `telas`. Nada em `public/` mudou.
- Encaixe: as setas no desenho WASD ocupam duas fileiras em vez de três, o que deixa o console uns 50 px mais baixo. Teclas, botões A e B e o artefato encolhem com a largura da tela; em 320 px o console inteiro cabe sem passar da largura (o corte do botão A some).
- Avisos nos botões: "JÁ ATACOU" no A e "JÁ USOU" no B. Bloqueado, o lado do movimento fica vermelho com um ×.
- **Primeira rodada de ajustes do autor (22/12/2026), já no protótipo:** botões A e B e setas um pouco menores; console um pouco mais alto; a faixa "CAPITÃO!! VESBEND" sai do console em todas as variantes; o orbe virou dois meios círculos separados por alguns pixels, cheios de verdade (o líquido sobe conforme o que resta, com riscos finos marcando os pontos); o ataque deixou de ser azul, que é a cor da mana, e o ateliê deixa escolher entre laranja, roxo e vermelho; as poções ganharam desenho próprio em pixel art, vermelha para a vida e azul para a mana, no lugar do coração e do losango.
- Aprovada uma variante: a marcação vai para `public/index.html`, o estilo para `game.css`, a atualização para `screens/hud.js`, e os dois arquivos do protótipo saem.
- **Segunda rodada:** MOV e ATQ escritos em arco, contornando o topo de cada metade do orbe.

**Aprovado e levado ao jogo em 22/12/2026: o orbe, com o ataque em laranja.** As outras duas variantes e os arquivos do protótipo foram apagados do ateliê.
- No jogo: marcação em `public/index.html`, estilo em `game.css`, atualização em `screens/hud.js` (`turnOrb`) e os frascos das poções em `art/sprites.js` (`pocaoVida` e `pocaoMana`), usados no painel e na loja.
- O texto `»2 ⚔1 ★1` do topo, a caveira no meio das setas e a faixa do título do console saíram.
- O ateliê ganhou a tela "Console · já atacou e já usou a carta" e os frascos na seção de cenário. A versão do cache do app instalado subiu para `v9`.

**Validado em 22/12/2026**
- Navegador, sem banco, em 375 px: turno cheio, ataque e carta gastos, bloqueado e fora de combate; poções no painel e na loja. Em 320 px o console cabe na largura.
- Simulador (iPhone 17 Pro, iOS 26), no Safari: console novo fora de combate (orbe apagado, rótulos em arco, poções), entrada numa sala de luta pelas setas (orbe cheio, MOV 2 e ATQ 1) e uso da carta pelo botão B (B cinza com "JÁ USOU").
- Ateliê: as 41 telas abrem sem erro.
- Não validado: aparelho de verdade e Android.

---

## Fase 4 — Estética progressiva do Arco 1

**Objetivo:** o navio começa normal e fica mais amaldiçoado conforme o jogador avança, até o máximo na sala do chefe.

**Revisada em 22/12/2026, por rodada de perguntas.**

### Regras decididas
- **A maldição é da sala, não do navio inteiro.** Cada sala guarda o visual do ponto em que foi descoberta: voltar para a proa mostra o navio mais são, avançar para a popa mostra a maldição crescendo. Loja, redes e entrada guardam o visual do momento da primeira visita. A sala do chefe usa sempre o máximo.
- **Transição.** As cores mudam um pouco a cada sala de combate nova (seguem o tier). Os efeitos entram em três estágios: nada no primeiro terço, leves no segundo e fortes no último.
- **Paleta.** A madeira esfria do marrom para um roxo azulado; o mar vai do azul escuro para um violeta quase preto; as luzes fantasma são em ciano. São as duas cores de assombração que o jogo já usa (roxo e ciano).
- **O que muda de cor:** mar, piso, moldura da sala, portas e espinhos. **O que não muda:** herói, inimigos, barris, itens, cartas e minimapa.
- **Névoa e luzes em movimento.** Mexem-se devagar mesmo com o jogo parado, a uns 8 quadros por segundo, só a partir do segundo terço. Ficam imóveis para quem pediu "reduzir movimento".
- **Interface.** Só o tabuleiro muda. O console de madeira e o painel ficam como estão. A única exceção é o brilho em volta do tabuleiro, que passa do ciano para o roxo junto com a sala.
- **Inimigos.** Não mudam de cor. No terço final, onde ficam mais fortes de verdade (mais movimento e um degrau de dado), ganham uma aura roxa fraca nos pés, como aviso.
- **Arcade.** O visual acompanha o bloco de quatro andares: limpo no primeiro andar do bloco, máximo no andar do chefe grande. Dentro de um andar, todas as salas têm o mesmo visual.
- **Salas dos minibosses.** Só o visual da maldição, sem cor própria de elemento. A cor de cada um já aparece na cena de entrada.
- **Aprovação antes do jogo.** Primeiro, uma comparação no ateliê com cinco pontos do arco lado a lado (0%, 25%, 50%, 75% e sala do chefe). Aprovadas a paleta e os efeitos, o visual é ligado ao tier e ao andar.
- **Branch.** A mesma `feat/beta0.1`. Ela só vai para a `main` no fim de todas as fases do plano (o autor desfez, no mesmo dia, a ideia de abrir uma `feat/beta0.2`).

### Onde mexe
- `public/js/theme.js` (novo): o tema, calculado a partir de um nível de 0 a 1. Nível 0 é o visual de hoje, com o piso da proa.
- `public/js/render.js`: as cores fixas de `draw` passam a vir do tema; entram a névoa, as luzes e a aura.
- `public/js/data/map.js`: as cores de piso por seção (`FLR`) saíram.
- `public/js/map.js` e `arcade-floors.js`: o nível de cada sala (`roomLook` e `floorLook`).
- Ateliê: seção de comparação.

### Implementada em 22/12/2026
A paleta e os efeitos foram aprovados pelo autor no ateliê e ligados ao jogo. Decisões fechadas na implementação:
- **Nível da sala (`room.look`, de 0 a 1), guardado na primeira visita.** No História: o tier da sala dividido pelo tier máximo; em loja, redes e entrada, o tier em que o jogador está naquele momento; a sala do chefe é sempre 1. No Arcade: o andar dentro do bloco de quatro (0, 1/3, 2/3 e 1), igual para todas as salas do andar. Viagens salvas antes disto calculam o nível na próxima entrada em cada sala.
- **O piso por seção (`FLR`) saiu.** O piso agora vem só do tema; a proa, o meio e a popa deixaram de ter cor própria.
- **A aura** é um lilás claro (o roxo combinado sumia sobre o piso roxo), com halo atrás do corpo, base acesa e faíscas subindo, e aparece nos inimigos comuns do História quando o nível da sala é de 2/3 para cima, que é quando eles ganham movimento e um degrau de dado.
- **A névoa** fica por cima do piso e por baixo das marcações de alcance, dos inimigos e do herói. **As luzes** ficam só sobre o mar, fora da sala.
- **O redesenho contínuo** (8 quadros por segundo) só acontece com efeitos na sala, sem janela aberta e com a aba visível; para quem pediu "reduzir movimento", a névoa e as luzes ficam paradas.
- O ateliê mantém a seção "Maldição do navio" (comparação e prévia ao vivo) e a seção de mapas passou a mostrar o piso são, o do meio do caminho e o amaldiçoado. A versão do cache do app instalado subiu para `v11`.

**Validado em 22/12/2026**
- Teste automático do tema (as duas pontas, os estágios dos efeitos e a validade das cores) e do nível por andar do Arcade.
- Navegador, sem banco: no História, as 17 salas de combate de um arco foram de 0% a 94%, a sala do chefe ficou em 100%, a loja visitada no meio guardou 53%, voltar à primeira sala mostrou o navio são, e o nível sobreviveu a salvar e continuar. No Arcade, os andares 1 a 5 deram 0%, 33%, 67%, 100% e 0%. A cor do mar e o brilho do tabuleiro acompanharam.
- Ateliê: as 41 telas abrem sem erro e a comparação monta as cinco imagens.
- Simulador (iPhone 17 Pro, iOS 26), no Safari, com a sala em 80% e 85%: piso e moldura roxos, mar violeta com as luzes em ciano, névoa visível e a aura nos inimigos. A primeira versão da aura quase não aparecia atrás da barra de vida; ela ganhou um halo atrás do corpo, a base acesa e faíscas.
- Não validado: desempenho em celular simples, aparelho de verdade, Android e a preferência "reduzir movimento" (só conferida no código).

### Como validar
Comparação dos cinco pontos lado a lado; contraste de vida, alcance e ameaças legível no nível máximo; desempenho em celular simples; respeito à preferência de "reduzir movimento".

---

## Fase 5 — Arco 2: a ilha

**Objetivo:** depois do Vesbend, o navio atraca numa ilha coberta de floresta. A história continua ali, com a mesma estrutura, dificuldade maior, estética de fogo e a chefe final.

**Revisada em 22/12/2026, em duas rodadas de perguntas.**

### Regras decididas

**O lugar e a história**
- **A ilha.** O navio atraca numa ilha coberta por floresta. Três trechos, como proa, meio e popa: a praia, a mata e o santuário da chefe.
- **A chefe.** A Feiticeira Minsay e a Fênix são a mesma personagem: a Feiticeira se transforma em Fênix para tentar impedir que o herói mate o Capitão. O nome na tela é "Minsay, a Fênix", a não ser que o autor dê outro (ele chegou a dizer que trocaria o nome da Fênix; a confirmar).
- **Estética de fogo.** A ilha começa verde e sã e vai queimando conforme o jogador avança (brasas, fumaça, cinzas), até o máximo no santuário. Usa o sistema de tema da Fase 4, com outro par de cores e outros efeitos.
- **Transição entre arcos.** A janela "Arco 1 concluído" ganha o botão "Seguir para a ilha", que toca uma cena e começa o Arco 2; a tela inicial também oferece continuar dali. A cena é mais longa que as anteriores: o Vesbend some no portal, o navio atraca, o herói desembarca e, nos últimos quadros, a luz das chamas da Fênix aparece ao fundo, entre as árvores.
- **Prólogo jogável** (vila, lojas, tutorial e Floresta de Xarompson): fica fora desta fase, como fase nova depois da 7.

**O arco**
- **O que o herói leva.** A regra que já existe: nível, melhorias, cartas de habilidade, itens, dobrões, poções e o dado; as cartas de equipamento se desfazem. Morrer no Arco 2 devolve ao começo do Arco 2, com o que ele tinha ao terminar o Arco 1.
- **Inimigos comuns.** Três inimigos da ilha, com o comportamento do Marujo, da Craca e do Canhoneiro, e desenho e nome novos. O que atira à distância lança uma pequena bola de fogo no lugar da bala de canhão.
- **Dificuldade.** O Arco 2 começa onde o Arco 1 terminou e sobe a mesma quantidade de novo. Os números saem da simulação de duelos.
- **Loja e descanso na ilha.** Mesmas funções, com cara nova.
- **Minibosses "xablau".** Midna, Nayru e Luna voltam mais resistentes (mais vida e 1 ponto de redução de dano), com uma marca visual de fogo e um ataque em área a mais cada uma, avisado um turno antes com as casas marcadas no chão, para o jogador sair delas. Ponto de partida, a refinar uma a uma na montagem:
  - **Midna, Maré:** alaga uma faixa de três fileiras; quem ficar toma dano e é arrastado.
  - **Nayru, Rajada:** marca uma linha inteira e a atravessa num rasante, acertando tudo no caminho.
  - **Luna, Tremor:** ao emergir, racha as nove casas em volta do ponto de saída.

**A luta da Fênix**
- **Entrada.** A cena de entrada é maior que as outras e mostra a Feiticeira se transformando em Fênix.
- **Sem invocações:** ela luta sozinha.
- **Tamanho e movimento (decididos em 23/12/2026).** A Fênix é desenhada em 32×32 e ocupa 4 casas (2×2); só ela. A sala dela é fixa, de 12×10, sem árvores no meio. Ela não anda casa a casa: voa, levantando e pousando num espaço livre de 2×2, com o pouso avisado no chão um turno antes. Qualquer uma das 4 casas vale como alvo, e ela alcança quem estiver encostado em qualquer uma. Não pode ser empurrada (o tiro do Arqueiro causa o dano, sem o empurrão), e o Assassino se teleporta para uma casa ao lado dela. Motivo: em 16×16 ela foi recusada duas vezes, e o jogo supõe uma casa por unidade em cerca de 40 pontos do código; voar evita o cálculo de caminho para um corpo de 2×2.
- **Voo e pouso (decididos em 23/12/2026).** Ela voa sempre que o herói está fora do alcance dela no turno dela e, de qualquer forma, a cada 4 turnos. Ao levantar, sai do tabuleiro por um turno e ninguém a atinge. A sombra de 2×2 fica marcada cobrindo a casa em que o herói estava; no turno seguinte ela pousa ali, e quem ainda estiver numa das 4 casas toma ATQ × 3 e é jogado para a casa livre mais próxima.
- **Ataques (decididos em 23/12/2026).** **Bicada:** ataque básico em quem estiver encostado em qualquer uma das 4 casas, com contra-ataque normal. **Labareda** (pedido do autor): ataque corpo a corpo que causa pouco dano no contato, mas deixa o herói queimando por 3 rodadas. Ela usa 1 Labareda a cada 2 Bicadas. Sem ataque à distância: o voo cobre isso. Os detalhes da queimadura (quanto tira por rodada, se a armadura reduz, se acumula) ainda precisam ser fechados.
- **Números:** só pela simulação, mirando 8 a 10 turnos até o Selo e cerca de 75% de vitória para um herói bem equipado; ponto de partida D12 e 1 de redução.
  - **Aprovado pelo autor em 23/12/2026:** 420 de vida, ATQ 5, D12, 1 de redução; ciclo Bicada, Bicada, Labareda, voo. Labareda: metade do ATQ no contato, como skill (acerta sempre, sem contra-ataque), e queimadura de 3 por rodada, por 3 rodadas, sem redução de armadura e sem acumular. Na simulação, com duas poções: o Selo chega no turno 10 a 12 e a luta acaba no 15 a 18; o herói bem equipado vence quase sempre, o médio 87%, e o mal equipado e o Mago médio perdem na maioria das vezes (voltam mais fortes, porque o nível fica). Com ATQ 6 o médio cai para 69%.
  - **Minibosses XABLAU!!, lutas mais longas (aprovado e aplicado em 23/12/2026):** o autor achou curta a luta contra miniboss. Elas duravam 4 a 5 turnos (a Nayru, 3 a 4). Ficou: +45% de vida e 1 a menos de ATQ (Midna 150 a 200 e ATQ 6 a 7; Nayru 120 a 165 e 5 a 6; Luna 130 a 175 e 6 a 7), o que dá 6 a 7 turnos (Nayru, 5), com o herói médio vencendo cerca de 90% e o mal equipado, 10% a 20%.
- **Nome na tela (confirmado em 23/12/2026):** "Feiticeira Minsay" na cena de entrada e "Minsay, a Fênix" depois da transformação.
- **O Selo da Fênix (enigma), na metade da vida.** Ela vai para o centro do tabuleiro (com o desenho normal e o anel dourado do selo girando em volta, desenhado por código) e o console dá lugar a um painel com seis dados de doze faces, os da Fênix (pedido do autor em 23/12/2026: dados em formato de D12, que rolam na entrada; antes eram do dado do herói), e um número no selo. O painel não explica a regra: mostra só uma frase enigmática. O jogador toca nos dados para escolher os que somam exatamente o número e confirma. Sempre existe solução; são três tentativas, sem relógio.
  - **Acertou:** a Fênix perde mais 5% da vida e a luta continua.
  - **Errou:** ela recupera 25% do dano que já tomou. O enigma volta, com outros dados, cada vez que a vida dela cair de novo à metade, no máximo três vezes por luta.
- **Pena da Fênix (item épico).** Amuleto que revive o herói uma vez, com 30% da vida, e depois precisa de um descanso ou de um andar novo para recarregar. Só é entregue a quem rompe o selo na primeira vez em que a Fênix chega à metade da vida; a pena vai direto para a mochila. Quem falha nessa primeira vez perde o item.
  - **Cenas do selo.** Com acerto de primeira: o selo se rompe e uma pena cai no chão, perto do herói (com o desenho da classe escolhida). Com falha: a pena queima e some.
  - *Leitura confirmada pelo autor em 23/12/2026:* "primeira vez" é o primeiro enigma da luta, com as suas três tentativas. Numa nova luta (depois de morrer e recomeçar o arco, ou em outro andar do Arcade) a chance volta, se o herói ainda não tem a pena.
- **No História, a Fênix não cai e não vai embora por portal.** Aos 25% de vida a tela fica preta e começa o evento final (abaixo). **No Arcade ela precisa ser derrotada de verdade, até 0% de vida**; lá não há evento final.

**O final (antiga Fase 6), com os textos exatamente como o autor escreveu**
- Tela preta e caixa de texto estilo Game Boy:
  > "Porque você quis derrotar o CAPITAO!! Vesbend e Minsay a Fênix?" — de Dorma
- Opções: **RIQUEZAS!!** · **Para ser um HERÓ!!** · **Eu nem sei o que tô fazendo aqui**
- Depois da escolha: o texto "Você esta mui" aparece devagar, letra por letra, e é cortado → tela preta → surge, aos poucos, **"Continua marujo...."** → o jogador toca → volta ao menu.
- **Retrato na sala da chefe (easter egg).** Há um retrato na parede. Se o jogador atacar o retrato, aparece uma caixa de texto no mesmo estilo: "Uma imagem do CAPITÃO!! Preso em um objeto mágico".

**Arcade**
- O Arcade alterna os lugares em ciclos de 20 andares. Andares 1 a 20: o navio, como hoje. Andares 21 a 40: a ilha, com a mesma rotação de chefes de andar: minibosses "xablau" nos andares comuns; Fênix sozinha no 24, com uma miniboss no 28, o trio no 32, com duas no 36 e as quatro no 40.
- Do 41 em diante, por enquanto, volta ao navio, mais forte, e segue alternando. A ideia do autor é que, no futuro, os andares 41 a 60 sejam o Arco 3, os seguintes o Arco 4, e assim por diante.

**Arte**
- O fluxo de sempre: desenhos novos em "Em validação" no ateliê, comparação do cenário e do fogo no ateliê, protótipo do enigma no ateliê e cenas com prévia, tudo aprovado antes de entrar no jogo.

### Divisão
- **5A:** transição, cenário da ilha, fogo, inimigos comuns, loja e descanso, e minibosses "xablau". O arco fica jogável até a porta do santuário, que mostra "em breve".
- **5B:** a Fênix, o Selo, a Pena, o final da história, o retrato e a ilha no Arcade. Absorve a Fase 6.

### Ordem de trabalho da 5A
1. Desenhos no ateliê, para aprovação: os três inimigos da ilha, a bola de fogo, a loja e o descanso da ilha, os obstáculos e a marca de fogo das minibosses.
   - **Aprovados em 22/12/2026 e já em `public/js/art/sprites.js`** (ainda sem uso no jogo): Diabrete de Brasa (no lugar do Marujo), Casca-Viva (Craca Viva), Salamandra (Canhoneiro), a bola de fogo, o Mascate da Mata (loja), a fogueira acesa e apagada (descanso) e o toco (obstáculo, trocado pela árvore em 23/12/2026). Os nomes são provisórios.
   - **Minibosses "xablau": aprovadas na segunda proposta e já em `sprites.js`** (`midnaX`, `nayruX`, `lunaX`). A primeira, com a marca de fogo discreta, foi recusada ("tem que ter mais xablau"). Na aprovada, as garras da Midna são de brasa, o florete e a asa da Nayru estão em chamas e os braços e pés da Luna viraram lava, as três com orelhas de chama e olhos vermelhos.
2. Cenário e fogo: comparação no ateliê, como na maldição do navio, para aprovação.
   - **Proposta feita em 22/12/2026**, na seção "Queimada da ilha" do ateliê (a mesma sala em cinco níveis e uma prévia ao vivo, com as situações combate, loja, descanso e sala limpa).
   - O tema passou a ter **lugar**: 1 = o navio, 2 = a ilha (`PLACES` em `theme.js`; `placeOf()` em `state.js`, que no História devolve o arco). Cada lugar tem as suas duas pontas de cor, o jeito de desenhar o fundo e o piso, os seus efeitos e os desenhos do obstáculo, da loja e do descanso.
   - A ilha: fundo de mata (tufos de folhagem), chão de grama com tufos que viram brasas, borda de pedra com musgo. Queimando: terra chamuscada, mata carbonizada, fumaça dentro da sala, brasas subindo e cinzas caindo sobre a mata, chamas pequenas na borda da sala e a aura dos inimigos em amarelo de brasa.
   - Como o Arco 2 ainda não é jogável, o jogo nunca usa o lugar 2: só a prévia do ateliê.
   - **Aprovado pelo autor em 22/12/2026, com dois ajustes, feitos e aprovados em 23/12/2026:** (1) o obstáculo deixa de ser o toco e passa a ser uma árvore, que queima junto com a ilha e mostra chamas (a Casca-Viva fica como está); (2) as chamas da borda da sala ficam maiores: iguais em 50%, maiores em 75% e maiores ainda em 100%.
3. Cena de transição (codixel): prévia para aprovação.
   - **Aprovada em 23/12/2026.** Quadros e textos:
     1. O portal: o Vesbend é puxado e a cabine fica vazia. "Um portal se abre sob o CAPITÃO!! e o leva antes do golpe final."
     2. A ilha: o navio encalha na praia, ao amanhecer. "Sem ninguém no leme, o navio encalha numa ilha que não está em mapa nenhum."
     3. O desembarque: o herói na areia, com a mata à frente. "Você desce à praia. A mata está verde, e quieta demais."
     4. O fogo na mata: um clarão acende e se abre como duas asas atrás das árvores. "Então, lá no fundo, alguma coisa acende."
4. Código: o Arco 2 jogável até a porta do santuário, os números pela simulação de duelos e as habilidades novas das minibosses, alinhadas uma a uma.
   - **Feito em 23/12/2026.** Decisões da rodada: golpe em área no lugar do ataque normal, com as casas marcadas um turno antes e sem seguir o herói; Maré centrada na fileira do herói, com arrasto de 2 casas; Rajada na fileira ou coluna mais perto dela; Tremor em volta da casa do herói na hora do mergulho, no lugar do ataque com +1; o golpe já marcado acontece mesmo com o herói invisível; 5 inimigos por sala, com +10 de vida e +2 de ATQ no fim do arco; nomes "Midna XABLAU!!", "Nayru XABLAU!!" e "Luna XABLAU!!" (escolha do autor); cenas de entrada novas na mata; porta do santuário com "em preparo".
   - Os números das minibosses saíram acima da tabela da rodada, pela simulação (ver "Ponto de retomada").

### Ordem de trabalho da 5B
1. Desenhos no ateliê, para aprovação: a Feiticeira Minsay, a Fênix no tabuleiro e no Selo, a Pena da Fênix e o retrato do Capitão.
   - **Propostos em 23/12/2026**, em "Em validação". O retrato fica sobre um cavalete, para caber numa casa da sala.
   - **Aprovados em 23/12/2026:** a Feiticeira Minsay, a Pena da Fênix e o retrato do Capitão (`SP.minsay`, `SP.pena` e `SP.retrato`).
   - **A Fênix em 16×16 foi recusada duas vezes:** de frente "ficou com cara de pintinho"; de perfil, "parece mais com uma galinha". Em 16×16 não cabem as asas e a cauda que fazem uma fênix.
   - **Decidido em 23/12/2026:** a Fênix é em 32×32 e ocupa 4 casas, voando em vez de andar (regras em "A luta da Fênix"). **Desenho aprovado** e em `sprites.js` (`SP.fenix`). O passo 1 está concluído.
   - *Histórico da avaliação:* a Fênix maior que os outros (32×32), ocupando 4 casas, numa sala um pouco maior. Rascunho em "Em validação". O que foi levantado: a arte não custa nada (o jogo e o ateliê já aceitam desenhos com mais linhas); o custo está nas regras, porque o jogo supõe uma casa por unidade em cerca de 40 pontos de 7 arquivos (mira, casa vizinha, contra-ataque, Bloqueio e Esquiva, empurrão, Recuo, teleporte do Assassino e o caminho dos inimigos). Recomendação levada ao autor: aceitar, com ela voando e pousando em vez de andar casa a casa, sem poder ser empurrada, e com o anel do Selo desenhado por código em volta dela, no lugar de um desenho à parte. Desenho grande ocupando uma casa só foi desaconselhado: o jogador veria uma ave gigante e só acertaria uma casa dela.
2. Protótipo do Selo da Fênix no ateliê (o painel com os seis dados), para aprovação.
   - **Aprovado em 23/12/2026, com uma mudança pedida pelo autor:** sem dica direta de como resolver. O painel mostra só a frase «Sou feita de algumas destas brasas. Nem a mais, nem a menos.»; não mostra a soma dos dados escolhidos, o erro diz apenas "O selo não cede" e a resposta não é revelada depois da falha. O jogador precisa descobrir que o número é a soma de algumas brasas.
   - **Segundo ajuste do autor, feito em 23/12/2026:** os dados têm o formato de um D12 (desenhados em SVG, com valores de 1 a 12, seja qual for o dado do herói) e entram rolando: giram com os números trocando e param um a um; o número do selo só aparece quando o último para. Com "reduzir movimento", entram parados. `CONFIG_SEAL.die` guarda o dado.
   - Roda dentro do jogo de verdade (tela `selo-proto`, em `tools/atelie/selo-proto.js`): a sala da chefe em 12×10, a Fênix em 4 casas com o anel dourado girando (desenhado por código) e o painel no lugar do console, com o número do selo, três chamas de tentativa, os seis dados e os botões LIMPAR e ROMPER. Estados: jogando, selo rompido (o anel se desfaz em faíscas) e selo resistiu. Conferido em 375 e 320 pixels de largura.
   - A regra do enigma já está no jogo, sem uso: `public/js/seal.js` e `CONFIG_SEAL`, com teste. O número é sempre a soma de alguns dos dados e nunca igual a um dado sozinho.
3. Cenas (codixel), com prévia: a entrada da chefe, com a Feiticeira se transformando; o selo rompido, com a pena caindo; e a pena queimando.
   - **Aprovadas em 23/12/2026, com os textos, e já no jogo** (`public/cenas/` e as sequências `fenix`, `selo-rompido` e `selo-resiste` em `cutscenes.js`). Prévias (`node tools/cenas/cenas.mjs fenix-` e `selo-`). Nenhum arquivo do jogo foi gerado. Quadros e textos propostos (rascunho):
     1. `fenix-1`, a Feiticeira entre as colunas do santuário. Feiticeira Minsay: «Então foi você quem feriu o meu CAPITÃO!!.» · «Ele ainda respira. E você não vai terminar o que começou.»
     2. `fenix-2`, a transformação: uma coluna de fogo a engole, abre-se em asas e dela sai a Fênix. Minsay, a Fênix: «Queime comigo, {nick}.»
     3. `selo-rompido`: o anel racha e se desfaz, e a pena cai aos pés do herói. "O selo se rompe, e uma pena cai aos seus pés." · "Ainda quente. Ainda viva."
     4. `selo-resiste`: o anel arde mais forte, e a pena queima no ar. "Uma pena se solta... e vira cinza antes de tocar o chão."
4. Código: a luta da Fênix, o Selo, a Pena, o final da história, o retrato e a ilha no Arcade (andares 21 a 40), com os números pela simulação.
   - **Feito em 23/12/2026, no História:**
     - **Unidade de 4 casas:** `size` na ficha do inimigo; distância, ocupação e direção em `util.js` (`man`, `covers`, `toward`, `mid`), com teste. Mira, casa vizinha, contra-ataque, Bloqueio e Esquiva, projéteis e desenho passaram a considerar o tamanho. Ela não é empurrada, e o Assassino se teleporta para uma casa em volta dela.
     - **A luta** (`ai.js`, `CONFIG_FENIX`): sala fixa de 12×10 com árvores só junto das paredes e sem espinhos; voo quando o herói está fora de alcance e a cada 4 turnos, com a sombra do pouso marcada; pouso com dano e arremesso; Bicada e Labareda; queimadura no fim da fase inimiga. Só o Capitão convoca Marujos.
     - **Selo** (`fenix.js`, `screens/seal.js`): abre quando ela chega à metade da vida, nos momentos em que o controle volta ao jogador; ela vai para o centro; o primeiro Selo da luta vale a Pena e toca a cena. O protótipo do ateliê foi apagado.
     - **Pena da Fênix:** item épico (efeito `revive`), no ateliê e em `item-list.js`; revive uma vez com 30% da vida e recarrega no descanso ou num andar novo (`penaSpent` na viagem salva). Nunca é sorteada nem entregue por chefe.
     - **Final** (`screens/finale.js`): aos 25% da vida dela, com os textos do autor; grava o Arco 2 como concluído e a resposta escolhida. A tela inicial mostra "Arco 2 concluído · Arco 3 em breve".
     - **Retrato do Capitão:** objeto na sala dela; andar contra ele ou atacá-lo mostra a mensagem.
   - **Conferido:** 39 testes sem banco; a luta no navegador (voo, pouso, Bicada, Labareda, queimadura, Selo rompido e resistindo, Pena revivendo, final e retrato), as telas do ateliê sem erro e o Selo no simulador de iPhone. **Não conferido:** uma luta inteira jogada do começo ao fim por uma pessoa.
   - **A ilha no Arcade, feita em 23/12/2026** (decisões da última rodada):
     - O lugar muda a cada 20 andares (`placeOfFloor` em `arcade-floors.js`): 1 a 20 no navio, 21 a 40 na ilha, 41 a 60 de volta ao navio. A rotação dos chefes grandes recomeça a cada lugar: na ilha, a Fênix sozinha no 24, com uma XABLAU!! no 28, o trio no 32, com duas no 36 e as quatro no 40.
     - As XABLAU!! usam a tabela delas do começo ao fim entre os andares 21 e 32 e depois crescem a cada bloco. A Fênix tem 420 de vida no 24 e ganha 60 por bloco e +1 de ATQ a cada dois (660 de vida e ATQ 7 no andar 40). Lá ela cai até 0, se desfaz em chamas e deixa o tesouro do andar; a Pena continua vindo só do Selo.
     - Inimigos comuns da ilha com a força do andar, como já era. O cenário queima do primeiro ao quarto andar de cada bloco.
     - Durante o Selo as minibosses não agem (o enigma não gasta turno). Quem estiver nas casas da Fênix quando ela pousa ou vai para o centro é afastado; só o herói toma o golpe do pouso.
     - Ao chegar ao andar 21 toca a cena de transição para a ilha.
     - Conferido no navegador: andares 21, 24, 28 e 40, a vitória sobre a Fênix e a passagem do 20 para o 21. O equilíbrio desses andares não foi medido: é muito depois do ponto em que os testers chegaram.
- Antes do código, o autor confirma o nome na tela ("Minsay, a Fênix") e a leitura de "primeira vez" do Selo.

**Riscos:** é a maior fase em conteúdo (sprites, cenário, inimigos, chefe, enigma e cenas).

---

## Fase 6 — Final da história

**Absorvida pela Fase 5B em 22/12/2026.** O que vale está na seção da Fase 5, em "O final". O texto abaixo é o rascunho original e fica só como histórico; as decisões em aberto dele foram resolvidas: os textos entram exatamente como o autor escreveu.

**Objetivo:** o evento que encerra a história.

**O que entra**
- **Caixa de texto estilo Game Boy:** componente reutilizável, com texto letra por letra, opções e avanço por toque ou tecla.
- **Evento dos 25%:** quando a Minsay chega a 25% de vida, a tela fica preta e aparece:
  > "Porque você quis derrotar o CAPITAO!! Vesbend e Minsay a Fênix?" — de Dorma

  Opções: **RIQUEZAS!!** · **Para ser um HERÓ!!** · **Eu nem sei o que tô fazendo aqui**
- Depois da escolha: "Você esta mui" aparece devagar e é cortado → tela preta → surge **"Continua marujo...."** → toque → volta ao menu.
- **Retrato na parede** da sala da Minsay: se o jogador atacar, aparece "Uma imagem do CAPITÃO!! Preso em um objeto mágico".

**Decisões em aberto**
1. **Grafias do texto.** "CAPITAO!!" (sem til), "HERÓ!!", "esta mui", "Porque". ➡️ Confirmar com o autor quais são propositais; implementar exatamente como aprovado.
2. **A escolha tem consequência?** ➡️ Guardar a resposta no aparelho, sem efeito por enquanto, para uma continuação poder usá-la.
3. **Depois do final.** ➡️ Apagar a partida salva do História, marcar "História concluída" na tela inicial e permitir jogar de novo.
4. **O retrato pode ser atacado quantas vezes?** ➡️ Sempre mostra o mesmo texto, sem gastar o turno.

**Como validar:** o evento dispara exatamente ao cruzar 25% (inclusive com um golpe que tiraria mais que isso); toque rápido não pula a escolha; fechar o app no meio do evento e reabrir.

---

## Fase 6.5 — Subclasses, cartas por classe e equipamentos por faixa

**Revisada em 23/12/2026, em duas rodadas de perguntas.** O pedido original (dez cartas por classe, para as seis classes) foi trocado pelo autor por um sistema de subclasses. Falta aprovar a lista de cartas de cada classe, uma classe por vez, e as regras das mecânicas novas, que vêm junto de cada lista.

**Objetivo:** três classes jogáveis, cada uma com duas subclasses, e um conjunto próprio de cartas de habilidade; depois, as cartas de equipamento por faixa.

### Decisões

- **Classes abertas:** Guerreiro, Arqueiro e Mago. Assassino, Bardo e Ladino aparecem no carrossel com cadeado e "Em breve", sem poder ser escolhidos, e ficam sem subclasse nesta fase. O desbloqueio será definido depois. Viagem ou história já em andamento com uma delas segue até acabar; o ranking continua mostrando os resultados antigos.
- **Classe base:** 5 habilidades, a principal (fixa na mão, como hoje) e 4 que são achadas no chão. A ideia do autor é forçar o jogador a limpar o máximo de salas para montar a build inicial.
- **Subclasses:**

| Classe | Subclasse | Estilo definido pelo autor |
|---|---|---|
| Guerreiro | Bárbaro | Dano, bônus com menos vida, um alvo só, arremessa o machado |
| Guerreiro | Templário | Tanque, % de bloqueio, cura, dano em área, atordoamento |
| Arqueiro | Caçador | Lobo invocado, habilidades de um alvo só |
| Arqueiro | Patrulheiro | Dano em área, armadilhas no chão com estado negativo em quem pisa (menos movimento, cego) |
| Mago | Fogo | Queimadura com dano por turno; inimigo que termina o turno ao lado de um queimando também toma dano |
| Mago | Gelo | Dano alto, um alvo só, deixa lento |

- **Quando se escolhe:** no nível 9, ao fim da sala, entre as duas subclasses da classe. A escolha é definitiva até o fim da viagem (Arcade) ou da história (História). Medido em 4.000 mapas do Arco 1: quem limpa tudo faz 68 abates em média (56 a 80) e chega ao nível 9 (55 abates) nas últimas salas, antes do Vesbend; quem deixa umas quatro salas para trás escolhe no começo do Arco 2; quem só corre pelo caminho obrigatório (32 abates, nível 6) escolhe lá pela 5ª sala do Arco 2. No Arcade, o nível 9 chega no meio do 2º andar para quem limpa tudo.
- **O que a subclasse entrega:** uma passiva de identidade e uma habilidade principal, que entra fixa na mão no lugar da principal da classe (a antiga sai do jogo naquela viagem). As 10 cartas da subclasse só vêm por achado.
- **A mão:** antes da subclasse, a principal da classe, dois espaços livres e um quarto espaço com cadeado e o texto "SUB". Com a subclasse, o quarto espaço abre: principal da subclasse e três espaços livres. Continua valendo uma carta de ação por turno.
- **Cartas genéricas:** deixam de cair. As que combinam com uma classe viram carta dela; as que não combinam com nenhuma (a cura, por exemplo) ficam fora do jogo por enquanto e podem voltar com classes futuras.
- **Mago:** a Lança de Gelo vira carta da subclasse Gelo e o Mago base ganha uma principal neutra.
- **Cadência das cartas:** carta de habilidade e carta de equipamento deixam de sair do mesmo sorteio. No História, o ciclo de 4 salas comuns passa a ser nada, habilidade, item, carta de equipamento; a sala dupla dá habilidade e item. Quem limpa o Arco 1 acha as 4 cartas base; quem corre acha 2. No Arcade, as cartas alternam entre habilidade e equipamento.
- **O que a carta de habilidade sorteia:** antes da subclasse, uma carta base que o herói ainda não tem; depois, as base que faltam e as 10 da subclasse, juntas, com peso por raridade. Sem carta nova, cai uma pilha de dobrões.
- **Chefes e minibosses:** imunes a atordoamento e a cego; lento e queimadura valem contra eles.
- **Modos:** o sistema vale igual no Arcade e no História.
- **Visual:** o herói não ganha desenho novo por subclasse nesta fase, só o nome e um emblema na tela.
- **Equipamentos por faixa:** continuam nesta fase, depois das habilidades. Seguem as faixas dos itens (inicial, intermediário, forte e épico), com pelo menos 30 opções; quanto maior a faixa, maior o bônus e menor a penitência.
- **Dificuldade:** fica para a fase de balanceamento (o Encerramento), com o retorno dos testers. Os números das cartas são ponto de partida.

### Como a fase anda

- **Revisão passo a passo:** a lista de cartas de cada classe (nome, custo, efeito e raridade), com a passiva e a principal de cada subclasse e as regras das mecânicas novas, é aprovada pelo autor uma classe por vez: Guerreiro, Arqueiro, Mago. Depois, as cartas de equipamento.
- **Uma entrega só, no fim:** o código da fase inteira é entregue de uma vez, depois de todas as listas aprovadas.
- **Mecânicas que ainda não existem:** o lobo (primeiro aliado do jogo, o item mais caro), armadilhas e zonas no chão, queimadura e sangramento em inimigos, queimadura que se espalha, cego e a chance de aparar golpes.

**Ponto de partida no código:** 5 cartas de habilidade genéricas, a carta de classe de cada herói e 8 cartas de equipamento com pró e contra, em três raridades. A mão tem 3 espaços de habilidade (o primeiro fixo) e 2 de equipamento.

**Andamento:** todas as listas aprovadas em 24/12/2026: Guerreiro, Arqueiro, Mago e cartas de equipamento. A implementação segue as oito etapas abaixo, com revisão do autor no ateliê e um commit dele ao fim de cada uma.

| Etapa | O que entra | Situação |
|---|---|---|
| 1 | O que é visual: lobo, emblemas, cadeado, armadilhas, carrossel com cadeado, quarto espaço da mão, escolha da subclasse, marcas no tabuleiro e ícones de estado | Aprovada em 24/12/2026 (a Armadilha de Espinhos foi refeita duas vezes até ficar oval, com três triângulos e sem vermelho) |
| 2 | Estrutura: sorteio novo de cartas, cadência e o que é salvo | Aprovada em 24/12/2026 |
| 3 | Motor dos estados e do chão: sangramento, queimadura em inimigos, cego, preso, congelado, Aparar, armadilhas e zonas | Feita em 24/12/2026 |
| 4 | Guerreiro: as 25 cartas, com o Bárbaro e o Templário | Feita em 24/12/2026 |
| 5 | Arqueiro: as 25 cartas e o lobo | Feita em 24/12/2026 |
| 6 | Mago: as 25 cartas, com o Fogo e o Gelo | Feita em 24/12/2026 |
| 7 | Cartas de equipamento: as 30, com as faixas e o sorteio por trecho | Feita em 24/12/2026 |
| 8 | Fechamento: catálogo do ateliê, documentação, testes e conferência no navegador e no simulador | Feita em 24/12/2026 |

**As etapas 3 a 8 foram feitas de uma vez, a pedido do autor ("siga fazendo todas as fases até finalizar, revisaremos tudo em conjunto no final"). Falta a revisão conjunta.**

**O que a etapa 1 já deixou no código** (em `public/js`): `data/subclasses.js` (as seis subclasses, com passiva e principal), as seis cartas principais em `data/cards.js` (só os dados; os efeitos entram com cada classe), `OPEN_CLASSES` em `data/classes.js`, `screens/subclass.js` (a janela de escolha, chamada por `levelThen` no nível `CONFIG_LEVEL.subLevel`), o quarto espaço da mão (`skillSlots` em `state.js`), a subclasse no status e no checkpoint do História, e o desenho no tabuleiro de `G.traps`, `G.zones`, `G.pet` e dos estados dos inimigos (`burn`, `bleed`, `blind`, `root`, `stun` com `stunK`, `mark`). As regras desses estados ainda não existem: por enquanto só o ateliê os coloca na tela. Partida salva com cartas genéricas na mão perde essas cartas, sem compensação (decisão do autor).

**O que a etapa 2 deixou no código:**
- **Dono das cartas:** toda carta de ação tem um dono só: `cls` (a carta de classe), `of` (carta base da classe) ou `sub` (carta da subclasse, com `main:1` na principal). `cardFits` e `skillPool`, em `data/cards.js`, dizem o que serve e o que pode cair para cada herói.
- **Fim das cartas genéricas:** Golpe Pesado, Escudo de Madeira e Ação Dupla são base do Guerreiro; Passo Rápido é base do Arqueiro; o Curativo saiu do jogo e volta como a Oração do Templário.
- **Sorteios separados:** `rollSkill` e `rollEquip`, em `cards.js`. A cadência nova está em `story/loot.js`: no História, nada, habilidade, item e equipamento a cada quatro salas comuns; no Arcade, uma carta a cada duas salas, alternando habilidade e equipamento.
- **Partida salva:** ao retomar, `cleanCards` tira da coleção e da mão o que não serve mais para o herói.
- **Carta só com os dados:** as seis principais das subclasses ainda não têm efeito. Usar uma delas não quebra o jogo: o registro avisa que a carta ainda não tem efeito.
- **Enquanto as etapas 4 a 6 não chegam:** o Guerreiro acha três cartas base (falta a Investida), o Arqueiro acha uma e o Mago não acha nenhuma; no lugar da carta de habilidade cai uma pilha de dobrões.
- **Catálogo do ateliê:** lê uma cópia dos dados feita quando o servidor liga. Depois de mudar cartas, `node tools/atelie/build.mjs` atualiza sem reiniciar.

**O que a etapa 3 deixou no código:**
- **`status.js` (regras puras, com testes em `test/status.test.ts`):** `applyState` põe um estado e resolve as imunidades; `tickStates` faz o dano por rodada, a Combustão e a contagem das durações; `pathCells` e `firstTrap` dizem em qual armadilha o inimigo pisa primeiro; `hindered` diz se ele tem estado negativo.
- **`effects.js` (as regras em jogo):** `inflict` (estado com aviso na tela e no registro), `armTrap` e `springTrap`, `addZone`, `groundHit` e `endOfEnemyPhase`. Os números ficam em `CONFIG_STATES` e `CONFIG_TRAPS`.
- **Onde encosta no resto:** `hazardHit` (em `map.js`) passou a ser "o que o chão faz a quem pisou" e dispara armadilha e chão em chamas além dos espinhos; o turno dos inimigos (`ai.js`) para o inimigo na primeira armadilha do caminho, não deixa o preso andar e chama `endOfEnemyPhase` no fim; o duelo (`combat.js`) dá desvantagem ao cego e roda o Aparar do Templário; `slideUnit` para o inimigo empurrado em cima da armadilha.
- **Detalhes que saíram dos testes no navegador:** quem pisa numa armadilha não anda mais naquele turno; estado posto durante a fase inimiga ganha uma rodada a mais na conta, para a contagem do fim da mesma fase não comer uma rodada dele (queimadura, sangramento e atordoamento ficam fora desse ajuste).
- **Uso no jogo:** as cartas das etapas 4 a 6 põem os estados, armam as armadilhas e marcam o chão.

**O que as etapas 4 a 8 deixaram no código:**
- **Dados:** as 78 cartas de ação (12 base, 6 principais e 60 de subclasse) e as 30 de equipamento estão em `data/cards.js`, num literal só (o ateliê copia esse trecho).
- **Efeitos:** um arquivo por classe em `public/js/cards/` (`warrior.js`, `archer.js`, `mage.js`), mais `kit.js` com as ferramentas comuns. Cada carta é uma função que confere o alvo, paga a mana e faz o efeito; `CAN` diz se ela pode ser usada agora. `skills.js` junta os três e cuida do uso, da prévia de alcance e do fim automático do turno.
- **Efeitos passageiros:** `G.tb` vale até o fim do turno do herói (Fúria Cega, Frenesi, Rastro de Chamas, os "próximo ataque básico") e `G.pb`, até o fim da fase inimiga (Pele Grossa, Represália, Manto de Chamas, Armadura de Gelo, Escudo Arcano).
- **Lobo:** `pet.js`. O turno dos inimigos (`ai.js`) passou a ter um alvo por inimigo: o lobo, quando está mais perto, ou o herói. O lobo é salvo com a viagem (`pet` em `RUN_KEYS`).
- **Equipamentos:** `cards.js` aplica os efeitos novos (vida em %, um dado só, dano a mais por golpe, poção pela metade, vida perdida ao atacar, mais dobrões, +1 no dado, ataque extra, MP por sala, movimento em %). `G.hand.life` guarda quanta vida máxima cada carta deu ou tirou, para devolver exatamente isso. O sorteio da faixa é `equipTier`, em `story/loot.js`.
- **Partida salva antiga:** as cartas de equipamento de antes das faixas saem da mão devolvendo o que tinham dado de vida e de mana (`dropLegacy`).
- **Ateliê:** o catálogo de cartas agrupa por classe, subclasse e faixa; há três telas novas no grupo "Subclasses (Fase 6.5)" (luta com a subclasse, baralho cheio e equipamentos épicos).
- **Documentação:** `docs/regras-de-combate.md` ganhou a seção "Classes, subclasses e cartas (Fase 6.5)"; `docs/requirements.md` e `docs/architecture.md` foram atualizados.

**Onde o que foi feito difere, em detalhe, das listas aprovadas** (para a revisão conjunta):
- **Consagrar o Chão** marca também a casa do herói (9 casas), senão ele não se curaria parado ali.
- **Represália** ficou como "os contra-ataques causam dano inteiro": o herói já contra-ataca todo golpe que o alcança, então a parte "contra-ataca todo golpe corpo a corpo" não mudava nada.
- **Tiro em Leque** usa o alcance atual do herói (3, mais cartas e itens).
- **Mordida Feroz** prende por 1 turno, como diz a carta ("não se move no próximo turno").
- **O lobo fora de combate** segue o Caçador, para não ficar parado numa loja ou tapar uma porta. Ele não dispara armadilhas nem pisa em espinhos.
- **O lobo tem números próprios (ajuste do autor em 24/12/2026).** A regra aprovada antes (metade da vida do Caçador, o ATQ dele menos 2) deixava a mordida quase sem dano. Agora ele começa com ATQ 5 e 20 de vida e cresce pelas melhorias de nível do Caçador, que passaram a ser quatro, cada uma dividida entre os dois (tabela do autor): Caçador +1 ATQ e lobo +½; Caçador +8 PV e lobo +2; lobo +1 ATQ e Caçador +½; lobo +6 PV e Caçador +3. Meio ponto de ATQ só conta quando fecha um inteiro. Ao chegar, o lobo recebe a parte dele das melhorias que o herói já tinha (metade do ATQ, um quarto da vida). A cada sala limpa ele recupera 8 de vida. Números em `CONFIG_PET`; as melhoras do lobo ficam em `h.ups.petAtk` e `h.ups.petHp`, junto das do herói.

**Teste jogado do Caçador (24/12/2026).** Um jogador automático jogou pelos botões da tela (direcional, A, cartas e ESPERAR) as cinco primeiras salas de combate do Arco 2, com as esperas três vezes mais rápidas e as regras intactas. Herói: Arqueiro de nível 10 como chegaria ali (quatro melhorias de ATQ, quatro de vida e o ataque extra do nível 10; Arpão de Baleeiro, Capa de Névoa, Medalhão do Imediato e Botas de Convés; D8): 66 de vida, ATQ 10, alcance 4, dois ataques por turno. Lobo: ATQ 7 e 28 de vida. O roteiro era temporário e não ficou no repositório.

| Partida (5 salas) | Dano do herói | Dano do lobo | Dano sofrido pelo herói | Dano sofrido pelo lobo | Quedas do lobo | Poções |
|---|---|---|---|---|---|---|
| Caçador, sem cura por sala (3 partidas) | 352 a 458 | 73 a 129 | 17 a 25 | 43 a 83 | 1 a 4 | 0 |
| Caçador, com a cura por sala (3 partidas) | 349 a 503 | 120 | 3 a 7 | 59 a 79 | 1 a 3 | 0 |
| Patrulheiro, mesmo herói sem lobo (2 partidas) | 420 a 509 | — | 18 a 34 | — | — | 0 |

- O receio de a classe ficar fraca por dividir os pontos não apareceu: o herói do Caçador bate tanto quanto o mesmo Arqueiro sem lobo e sofre bem menos, porque os inimigos vão atrás do lobo. O risco é o contrário: ficar seguro demais.
- O lobo responde por cerca de um quinto do dano e acerta a maior parte das mordidas (1 ou 2 sem dano em 7 a 11).
- Depois de cair uma vez, o lobo volta com metade da vida e tende a cair de novo na sala seguinte.
- Uma luta contra miniboss de cada lado (pouca amostra): o Caçador venceu a Luna XABLAU!! em 4 turnos sem sofrer dano; o Patrulheiro venceu a Nayru XABLAU!! em 4 turnos, sofreu 53 de dano e usou uma poção.
- **Limites do teste:** o jogador automático sempre atira de longe, nunca troca as cartas da mão nem usa Cuidar do Lobo, e esse trecho do Arco 2 é fácil para um herói de nível 10 (inimigos de 10 a 17 de vida e ATQ 3; nenhuma partida usou poção nas salas comuns). Não substitui partida de gente.
- **Achado fora do lobo, já resolvido:** carta de equipamento achada no chão era equipada na hora, se houvesse espaço. Com as penitências novas, isso tirava vida máxima do herói sem ele escolher (uma partida terminou com 49 de vida máxima, em vez de 66). Por decisão do autor, ela agora vai sempre para a coleção, e o jogador equipa pelo baralho.

**Ajustes do Guerreiro (24/12/2026, a pedido do autor).** Cinco defeitos corrigidos:
- **Prévia das cartas em área:** Golpe Circular, Onda Sagrada, Martelo da Justiça, Consagrar o Chão, Salto Selvagem e Investida acendem as casas que vão atingir (ou a casa em que o herói vai parar) e destacam o alvo. Cada arquivo de classe exporta `AREA` (casas) e `AIM` (alvo).
- **Efeito ativo na tela:** etiquetas no canto do tabuleiro mostram o que está valendo (`heroEffects`, em `effects.js`): os efeitos de carta do turno, os que duram até o fim da fase inimiga e a Fúria do Bárbaro com o bônus atual. As etiquetas valem para todas as classes.
- **Investida:** não gasta mais mana quando algo barra o caminho; nesse caso a carta fica indisponível.
- **Nome repetido:** a carta de equipamento "Coração do Kraken" virou "Coração do Leviatã", porque um item forte já tinha esse nome. Há um teste que impede carta com nome de item.
- **Não mexido:** os números do Guerreiro (valores fixos que não acompanham o nível, a Fúria que rende menos com ATQ alto, multiplicadores com equipamento de dano). Ficam para o balanceamento.

**Prévia de área no Arqueiro e no Mago (24/12/2026, a pedido do autor).** Usa o mesmo mecanismo do Guerreiro:
- **Arqueiro:** Flecha Perfurante, Uivo, Trocar de Lugar, Mordida Feroz, Chuva de Flechas, Flecha Explosiva, Flecha de Impacto (com a casa em que o empurrão deixa o alvo), Tiro em Leque, Bomba de Fumaça, Campo Minado e Tempestade de Flechas.
- **Mago:** Piscar, Explosão Arcana, Atiçar, Explosão de Chamas, Propagar, Parede de Fogo, Detonar, Meteoro, Frio Profundo e Nevasca.
- **Sem alvo:** a prévia volta para a linha de tiro ou para a casa do herói (`AREA` devolve `null`). As cartas que valem em volta do herói acendem a área mesmo sem ninguém nela.
- **Conferido no navegador:** cada carta em 150 salas sorteadas, comparando as casas acesas com o que o efeito atingiu, sem diferença; a prévia não mexe em nada do jogo. Só com inimigos de uma casa. Telas novas no ateliê: `previa-area-arqueiro` e `previa-area-mago`.

**Ajustes do Arqueiro (24/12/2026, aprovados pelo autor).**
- **Defeitos corrigidos:** "Atacar!" só devolve o turno quando o lobo termina (antes, dava para vencer a sala duas vezes e ganhar tudo em dobro); no História, a Fênix levada a 25% pelo lobo não age mais; etiquetas "FERA ALFA" e "PASSO LIVRE" (Bomba de Fumaça); a prévia de Cuidar do Lobo acende a casa do lobo; várias armadilhas sob a Fênix disparam todas.
- **Armadilhas à frente do herói.** Na casa dele, 21% a 35% disparavam em 6 rodadas; à frente, 38% a 51%.
- **Números:** Espinhos 2 MP, Rede 1 MP, Mordida Feroz 3× o ATQ do lobo, Olho de Águia por 3 rodadas (`G.eagle`).
- **Não mexido, por decisão dele:** o desenho da fumaça e o Arqueiro sem arco quando equipa outra arma. No futuro, os itens serão por classe: o Arqueiro só equipa arcos e armadura leve; o Mago, só cajados e robes.

**Ajustes do Mago (24/12/2026, aprovados pelo autor).**
- **Defeitos corrigidos:** inimigo que atravessa chão em chamas também queima (antes, só quem parava nele); renovar o lento não prende mais quem tem 1 de movimento; Piscar não para em espinhos; o escudo aparece em etiqueta (`ESCUDO n`), também para o Templário.
- **Números e cartas:** vida inicial de 26 para 24; Meditar só antes de atacar; Estilhaço de Gelo 1,5× em alvo lento, Estilhaçar 3×, Lança Glacial 3×; Chama Viva também causa 1× ATQ; Atiçar causa a queimadura que falta; Frio Profundo vale para todos os inimigos lentos.

**Balanceamento do Guerreiro (24/12/2026, aprovado pelo autor).**
- **Passiva nova do Guerreiro, que vale também no Bárbaro e no Templário:** com 2 ou mais inimigos encostados, o contra-ataque causa dano inteiro (`surroundMin`, em `CONFIG_CLASSES`). Etiqueta "CERCADO" na tela. As três fichas eram fracas em salas, por apanhar de vários e acertar um só.
- **Números:** a Fúria do Bárbaro também recupera 2 de vida por abate (`furyHeal`); Ação Dupla de 2 para 1 MP.
- **Descartado, pela medição:** Arremesso de Machado a 1 MP (66% do uso) e Rompante grátis (acima das raras). Frenesi e Fúria Cega rendem pouco no simulador e não foram mexidas.

**Ajustes das cartas de equipamento (24/12/2026, aprovados pelo autor).**
- **Falhas corrigidas:** pôr e tirar carta ou item curava vida e mana sem limite (`gearMax`, em `util.js`); itens podiam ser trocados durante a luta; a segunda penitência de movimento saía de graça (`cantPayMov` e `movOwed`, em `cards.js`).
- **Números:** 22 das 30 cartas mudaram (tabelas abaixo). Antes, 17 deixavam o herói mais fraco e três rendiam demais (Âncora, Couraça e Tapa-Olho). Medido com o ganho em pontos de nota, sozinhas na mão.
- **Ainda em dúvida:** as de mana e de movimento e a Moeda Amaldiçoada. O simulador aproveita mal movimento e mana e não vê dobrões; dependem do retorno dos testers.

**Guias para sessões filhas e simulador (24/12/2026, a pedido do autor).** Em `docs/guias/`: contexto base, balanceamento de classes, itens, inimigos, cartas e subclasses, arte e cenas. O simulador (`tools/balanceamento/`, `npm run balancear`) roda o jogo de verdade sem navegador e dá notas de 0 a 100, com 45 a 55 como ideal. A nota 50 é a média das classes em 24/12/2026, não um alvo de dificuldade.
- **Achado e corrigido, com o ok do autor:** cerca de 1 sala em 750 nascia impossível para quem luta corpo a corpo, com um inimigo num canto fechado por obstáculos e portas (que não abrem durante a luta). Agora os inimigos só nascem em casas com caminho até o herói (`openCells`, em `status.js`, usada por `spawn`, em `map.js`). Medido em cerca de 60 mil salas dos dois modos: nenhuma impossível e nenhum inimigo faltando.

**O que foi conferido em 24/12/2026:**
- Testes sem banco: 49 passam, 1 pulado (o de integração). `npm run typecheck` sem erros. Há testes novos para os estados (`test/status.test.ts`) e para as cartas (`test/cards.test.ts`).
- No navegador, com o jogo de verdade: as 75 cartas de ação usadas uma a uma, sem erro; as 30 de equipamento entram e saem sem deixar resíduo; a faixa sorteada segue a tabela (300 sorteios por trecho); lutas inteiras jogadas sozinhas com as seis subclasses, contra salas comuns, miniboss, XABLAU!! e a Fênix, sem erro e sem travar.
- **Não conferido:** nenhuma partida jogada por uma pessoa; o equilíbrio de nenhum número; celular de verdade.

### Listas aprovadas

Custo em MP. Raridade: comum, incomum ou rara (pesos 60, 30 e 10 no sorteio). "× ATQ" é o multiplicador do golpe, que segue a regra das skills (acerta sempre; o defensor reduz metade do dado). Os números são ponto de partida.

**Regras aprovadas com a lista do Guerreiro**
- **Aparar** (passiva do Templário): 25% de chance, a única rolagem em porcentagem do jogo. O nome evita confusão com "Bloqueado", o estado de quem falha a Esquiva. Aviso "APAROU" na tela.
- **Sangramento:** dano por rodada, com a mesma regra da queimadura. Vale contra chefes e minibosses.
- **Atordoamento:** o inimigo perde o turno; chefes e minibosses levam só o dano da carta.

**Guerreiro base**

| Carta | Custo | Raridade | Efeito |
|---|---|---|---|
| Provocar (principal) | 2 | fixa | Como hoje: os inimigos atacam com desvantagem e ele ganha +3 de armadura por 1 turno. |
| Golpe Pesado | 2 | comum | 2× ATQ num inimigo adjacente. Já existe. |
| Escudo de Madeira | 1 | comum | +2 de armadura até o fim da fase inimiga. Já existe. |
| Investida | 1 | comum | Avança até 3 casas em linha reta até um inimigo e causa 1× ATQ. |
| Ação Dupla | 1 | rara | +1 ataque básico neste turno. Já existe. |

**Bárbaro.** Passiva, Fúria: +1 de ATQ para cada 25% de vida que falta, até +3; cada abate recupera 2 de vida. Principal, Arremesso de Machado (2 MP): 1,5× ATQ num alvo a até 3 casas em linha reta.

| Carta | Custo | Raridade | Efeito |
|---|---|---|---|
| Sede de Sangue | 1 | comum | O próximo ataque básico do turno cura metade do dano causado. |
| Fúria Cega | 1 | comum | +3 de ATQ neste turno; até o próximo turno, ele sofre +2 de dano por golpe. |
| Sacrifício | 0 | comum | Perde 5 de vida e recupera 2 MP. Não pode ser usada com 5 de vida ou menos. |
| Rompante | 1 | comum | O próximo ataque básico ignora o dado de defesa do alvo e não sofre contra-ataque. |
| Cravar o Machado | 2 | comum | 1,5× ATQ num adjacente; o alvo sangra 2 de vida por rodada, por 3 rodadas. |
| Pele Grossa | 1 | incomum | Até o fim da fase inimiga, cada golpe causa −1 de dano para cada 25% de vida que falta, até −3. |
| Salto Selvagem | 2 | incomum | Salta para uma casa livre ao lado de um inimigo a até 3 casas, passando por cima de tudo, e causa 1,5× ATQ. |
| Decapitar | 2 | incomum | 2× ATQ num adjacente; 3× se o alvo estiver com metade da vida ou menos. |
| Frenesi | 2 | rara | Neste turno, cada abate devolve 1 ataque básico. |
| Tudo ou Nada | 3 | rara | 3× ATQ num adjacente; 4× se o Bárbaro estiver com 30% da vida ou menos. |

**Templário.** Passiva, Aparar: 25% de chance de aparar um ataque básico inimigo e não sofrer dano. Principal, Golpe de Escudo (2 MP): 1× ATQ num adjacente e atordoa por 1 turno.

| Carta | Custo | Raridade | Efeito |
|---|---|---|---|
| Oração | 2 | comum | Recupera 40% da vida máxima. É o Curativo de hoje. |
| Golpe Circular | 2 | comum | 1× ATQ em todos os inimigos nas 8 casas em volta. |
| Muralha | 1 | comum | +4 de armadura até o fim da fase inimiga, mas perde o movimento que resta no turno. |
| Represália | 1 | comum | Até o próximo turno, contra-ataca todo golpe corpo a corpo com dano inteiro, não metade. |
| Punição Divina | 2 | comum | 1,5× ATQ num adjacente e cura metade do dano causado. |
| Escudo da Fé | 2 | incomum | Ganha 10 pontos de escudo, que absorvem dano até acabar ou até o fim da sala. |
| Onda Sagrada | 2 | incomum | 1,5× ATQ nas 3 casas em linha à frente e empurra cada alvo 1 casa. |
| Fé Inabalável | 2 | incomum | A chance de aparar sobe para 60% até o fim da fase inimiga. |
| Consagrar o Chão | 2 | rara | Por 3 rodadas, as 8 casas em volta de onde ele está ficam consagradas: inimigo que termina o turno nelas perde 3 de vida, e ele recupera 2 por rodada enquanto estiver ali. |
| Martelo da Justiça | 3 | rara | 1× ATQ em todos os adjacentes e atordoa por 1 turno. |

Passo Rápido fica para o Arqueiro. Curativo vira a Oração do Templário.

**Regras aprovadas com a lista do Arqueiro**
- **Controles:** o jogo é comandado só pelos botões do console, sem tocar em casas do tabuleiro; os alvos são escolhidos sozinhos, pelo lado para onde o herói está virado. As cartas foram desenhadas para funcionar assim, sem seletor de casa.
- **Lobo (passiva do Caçador):** metade da vida máxima do Caçador, o ATQ dele menos 2, 3 de movimento e o mesmo dado. Age sozinho, logo depois do Caçador e antes dos inimigos: vai até o inimigo marcado, ou o mais próximo, e ataca. Não há botão para comandá-lo. Os inimigos atacam quem estiver mais perto, o Caçador ou o lobo (no empate, o Caçador). Inimigo encostado no lobo faz teste de Esquiva para sair. O Caçador troca de lugar com o lobo ao andar para a casa dele. Dano em área (Maré, Tremor, Labareda, pouso da Fênix, espinhos) acerta o lobo. Se cair, volta na sala de combate seguinte com metade da vida; o descanso cura tudo. Abate do lobo dá XP ao Caçador. O lobo como escudo é forte: mantido assim, a ajustar no balanceamento. O desenho do lobo passa pelo ateliê.
- **Armadilhas (Patrulheiro):** armam na casa à frente do Patrulheiro (mudado em 24/12/2026; antes era na casa dele); com ela ocupada, na casa dele, e aí só pegam alguém quando ele sai. Dispara o primeiro inimigo que entrar na casa, andando ou empurrado; a armadilha some depois. O herói não dispara e os inimigos não desviam. Limite de 3 por vez (a quarta apaga a mais antiga); somem ao sair da sala.
- **Cego:** o inimigo ataca com desvantagem e, se for de ataque à distância, só alcança a casa ao lado. Dura 2 turnos. Chefes e minibosses são imunes.
- **Preso:** o inimigo ataca mas não anda. Chefes e minibosses ficam lentos no lugar de presos.

**Arqueiro base**

| Carta | Custo | Raridade | Efeito |
|---|---|---|---|
| Flecha Empurrão (principal) | 2 | fixa | Como hoje: 1× ATQ a até 5 casas em linha, empurra o alvo 1 casa e ele recua 2. |
| Passo Rápido | 1 | comum | +2 de movimento neste turno. Já existe. |
| Tiro Certeiro | 2 | comum | 2× ATQ num alvo a até 4 casas em linha reta. |
| Olho de Águia | 1 | comum | +2 de alcance nos ataques básicos por 3 rodadas. |
| Flecha Perfurante | 2 | rara | 1× ATQ em todos os inimigos numa linha reta de 5 casas. |

**Caçador.** Passiva, Companheiro: ganha o lobo. Principal, Marcar a Presa (1 MP): marca um alvo a até 5 casas em linha reta, por 3 rodadas; o lobo vai atrás dele, e os ataques do Caçador e do lobo contra o marcado causam +2 de dano.

| Carta | Custo | Raridade | Efeito |
|---|---|---|---|
| Atacar! | 1 | comum | O lobo age agora, além do turno normal dele. |
| Uivo | 1 | comum | Os inimigos ao lado do lobo atacam com desvantagem por 1 turno. |
| Trocar de Lugar | 1 | comum | O Caçador e o lobo trocam de lugar, sem teste de Esquiva. |
| Cuidar do Lobo | 1 | comum | Ajustada pelo autor: com o Caçador encostado no lobo, o lobo recupera 35% da vida. Com o lobo caído, ele volta na rodada seguinte. |
| Mordida Feroz | 2 | comum | O lobo morde o inimigo ao lado dele com 3× o ATQ do lobo e o prende: o alvo não se move no próximo turno. |
| Flecha Sangrenta | 2 | incomum | 1,5× ATQ à distância; o alvo sangra 2 por rodada, por 3 rodadas. |
| Ataque Coordenado | 2 | incomum | O Caçador atira com 1,5× ATQ e, se o lobo estiver ao lado do alvo, o lobo morde em seguida. |
| Tiro Incapacitante | 2 | incomum | 1× ATQ e deixa o alvo lento, com metade do movimento, por 2 turnos. |
| Fera Alfa | 3 | rara | Até o fim da sala, o lobo ganha +3 de ATQ e +1 ataque por turno. |
| Tiro Mortal | 3 | rara | 3× ATQ num alvo em linha reta; 4× se o alvo estiver marcado. |

**Patrulheiro.** Passiva, Emboscada: os ataques dele causam +2 de dano em inimigo com estado negativo (lento, cego, preso ou sangrando). Principal, Armadilha de Caça (1 MP): arma uma armadilha; o inimigo que pisar leva 1× ATQ e fica lento por 2 turnos.

| Carta | Custo | Raridade | Efeito |
|---|---|---|---|
| Armadilha de Fumaça | 1 | comum | Armadilha: quem pisar e os inimigos ao lado ficam cegos por 2 turnos. |
| Armadilha de Espinhos | 2 | comum | Armadilha: quem pisar leva 2× ATQ e sangra 2 por rodada, por 3 rodadas. |
| Flecha de Impacto | 1 | comum | 1× ATQ e empurra o alvo 2 casas. Empurrado para cima de uma armadilha, ele a dispara. |
| Chuva de Flechas | 2 | comum | 1× ATQ no alvo e em todos os inimigos nas 8 casas em volta dele. |
| Tiro em Leque | 2 | comum | 1× ATQ nos 3 inimigos mais próximos dentro do alcance. |
| Rede | 1 | incomum | Armadilha: quem pisar fica preso e não se move por 2 turnos. |
| Flecha Explosiva | 2 | incomum | 1,5× ATQ no alvo e 1× ATQ nos inimigos ao lado dele. |
| Bomba de Fumaça | 2 | incomum | Os inimigos a até 2 casas ficam cegos por 1 turno, e ele anda sem teste de Esquiva neste turno. |
| Campo Minado | 3 | rara | Arma 3 Armadilhas de Caça de uma vez, nas casas livres entre ele e os inimigos mais próximos. |
| Tempestade de Flechas | 3 | rara | 1× ATQ em todos os inimigos da sala; 2× nos que tiverem estado negativo. |

**Regras aprovadas com a lista do Mago**
- **Cuidar do Lobo, confirmado:** com o lobo caído, a carta pode ser usada de qualquer lugar e ele reaparece ao lado do Caçador no começo da rodada seguinte, com 35% da vida. Sem a carta, ele só volta na sala seguinte.
- **Queimadura em inimigos:** 2 de vida no fim de cada fase inimiga, pela duração que a carta disser. Queimar de novo renova a duração, sem somar o dano. Ninguém é imune, nem a Fênix nem os inimigos da ilha.
- **Combustão (passiva do Fogo):** inimigo que termina o turno ao lado de um inimigo queimando leva 1 de dano por rodada, uma vez só, e não pega fogo.
- **Chão em chamas:** inimigo que entra na casa, passa por ela ou termina o turno nela fica queimando.
- **Congelado:** é o atordoamento com nome de gelo. Chefes e minibosses ficam lentos no lugar de congelados. Contra a Fênix, o lento não muda o movimento, mas conta como estado.
- **Mana do Mago:** ele recupera 1 MP por turno, então os efeitos de defesa das cartas dele duram só até o fim da fase inimiga.

**Mago base**

| Carta | Custo | Raridade | Efeito |
|---|---|---|---|
| Míssil Arcano (principal) | 2 | fixa | 1,5× ATQ num alvo a até 4 casas em linha reta. É a Lança de Gelo de hoje, sem o lento. |
| Escudo Arcano | 1 | comum | Ganha 6 pontos de escudo até o fim da fase inimiga. |
| Piscar | 1 | comum | Teleporta até 3 casas para o lado em que está virado, sem teste de Esquiva e sem parar em espinhos. |
| Meditar | 0 | comum | Só antes de atacar: recupera 2 MP e perde os ataques básicos deste turno. |
| Explosão Arcana | 3 | rara | 1,5× ATQ em todos os inimigos a até 2 casas dele e empurra cada um 1 casa. |

**Fogo.** Passiva, Combustão. Principal, Bola de Fogo (2 MP): 1,5× ATQ num alvo a até 4 casas em linha reta e o deixa queimando por 3 rodadas.

| Carta | Custo | Raridade | Efeito |
|---|---|---|---|
| Faísca | 1 | comum | 1× ATQ a até 3 casas e queima por 2 rodadas. |
| Rastro de Chamas | 1 | comum | As casas por onde ele andar neste turno ficam em chamas por 2 rodadas. |
| Atiçar | 1 | comum | Todos os inimigos queimando levam agora todo o dano que falta da queimadura, e ela continua. |
| Explosão de Chamas | 2 | comum | 1× ATQ no alvo e nos inimigos ao lado dele; todos ficam queimando por 2 rodadas. |
| Propagar | 1 | incomum | A queimadura de um alvo passa para todos os inimigos ao lado dele. |
| Parede de Fogo | 2 | incomum | As 3 casas atravessadas à frente dele ficam em chamas por 3 rodadas. |
| Chama Viva | 2 | incomum | 1× ATQ, e a queimadura do alvo passa a 4 por rodada, por 3 rodadas. |
| Manto de Chamas | 2 | incomum | Até o fim da fase inimiga, quem o atacar corpo a corpo leva 2 de dano e fica queimando. |
| Detonar | 2 | rara | Cada inimigo queimando leva 2× ATQ, e a queimadura dele acaba. |
| Meteoro | 3 | rara | 2,5× ATQ no alvo e 1,5× nos inimigos ao lado; as 9 casas ficam em chamas por 2 rodadas. |

**Gelo.** Passiva, Frio Cortante: as cartas dele causam +3 de dano em alvo lento. Principal, Lança de Gelo (2 MP): como hoje, 1,5× ATQ a até 4 casas em linha reta e lento, com metade do movimento, por 2 turnos.

| Carta | Custo | Raridade | Efeito |
|---|---|---|---|
| Estilhaço de Gelo | 1 | comum | 1× ATQ a até 4 casas; 1,5× se o alvo estiver lento. |
| Toque Gélido | 1 | comum | O próximo ataque básico do turno deixa o alvo lento por 2 turnos. |
| Armadura de Gelo | 1 | comum | +3 de armadura até o fim da fase inimiga; quem o atacar corpo a corpo fica lento. |
| Frio Profundo | 1 | comum | Dobra a duração do lento de todos os inimigos lentos, e eles perdem 1 de ATQ enquanto isso. |
| Prisão de Gelo | 2 | comum | Congela o alvo: ele não anda nem ataca por 1 turno. |
| Lança Glacial | 3 | incomum | 3× ATQ num alvo a até 5 casas em linha reta. |
| Nevasca | 2 | incomum | Todos os inimigos a até 3 casas ficam lentos por 2 turnos. Não causa dano. |
| Estilhaçar | 2 | incomum | 3× ATQ num alvo lento; se ele morrer, os inimigos ao lado ficam lentos. |
| Cristalizar | 2 | rara | O alvo lento fica vulnerável: leva +50% de dano de tudo por 2 turnos. |
| Zero Absoluto | 4 | rara | 3× ATQ num alvo em linha reta; 4,5× se ele estiver lento. Custo subido de 3 para 4 pelo autor: gasta a mana inteira do Mago. |

### Cartas de equipamento aprovadas (30)

**Regras**
- **A penitência cresce junto com o bônus,** mas pesa um pouco menos que ele a cada faixa. No inicial os dois lados se equivalem; no épico o bônus é enorme e a penitência é cara, só que menor que o ganho. A primeira versão da lista foi recusada pelo autor porque as penitências eram leves demais (a Carta do Pirata dobrava o dano por 4 de vida).
- **Penitência tem de doer para toda classe:** vida em porcentagem da máxima (vida fixa some com as melhorias de nível) e nada de "−1 alcance, mínimo 1" em carta de dano, que não tira nada de quem já tem alcance 1.
- **Movimento é a penitência mais dura:** o herói tem 2 ou 3. "−50% do movimento" arredonda para baixo, com mínimo 1.
- **Duração e espaços, sem mudança:** dois espaços na mão; a carta dura até o fim do andar no Arcade e até o fim do arco no História. Valem para todas as classes.
- **Sorteio da faixa pelo trecho do andar ou do arco:**

| Trecho | Inicial | Intermediário | Forte | Épico |
|---|---|---|---|---|
| Primeiro terço | 70% | 30% | — | — |
| Segundo terço | 30% | 50% | 20% | — |
| Último terço | 10% | 35% | 40% | 15% |

- **Mudou em 25/12/2026:** Cantil Furado, Bota Encharcada, Garrafa de Tempestade, Pérola Negra e Coroa do Afogado não mexem mais na mana. As tabelas abaixo são as da época; valem os números de `public/js/data/cards.js`.
- **Efeitos novos, todos simples:** mais dobrões por sala, +1 no dado de ataque do herói, +1 ataque básico por turno, +1 MP por sala limpa, vida em porcentagem, ataque sem vantagem, dano a mais por golpe, poção pela metade e vida perdida ao atacar.

**Inicial (10)**

| Carta | Bônus | Penitência |
|---|---|---|
| Chapéu Furado | +9 de vida máxima | −1 ATQ |
| Bússola Torta | +1 movimento | −15% da vida máxima |
| Luneta Partida | +1 alcance | −10% da vida máxima |
| Faca Enferrujada | +1 ATQ | −10% da vida máxima |
| Casco de Tartaruga | +1 de redução de dano | −1 movimento (mínimo 1) |
| Cantil Furado | +2 MP máximo | −10% da vida máxima |
| Tapa-Olho | +1 ATQ | Ataca com um dado só, sem a vantagem |
| Moeda Amaldiçoada | +50% de dobrões das salas | Inimigos somam +1 ao dado de ataque |
| Sanguessuga | Cura 2 de vida ao abater | −1 ATQ |
| Bota Encharcada | +5 de vida máxima | −1 MP máximo |

**Intermediário (9)**

| Carta | Bônus | Penitência |
|---|---|---|
| Âncora de Ferro | +2 de redução de dano | −1 movimento (mínimo 1) |
| Barril de Rum | +2 ATQ | Inimigos somam +1 ao dado de ataque |
| Coração de Corsário | Cura 3 de vida ao abater | −1 movimento (mínimo 1) |
| Gancho de Abordagem | +1 movimento e +1 ATQ | −15% da vida máxima |
| Luneta de Latão | +2 alcance | −15% da vida máxima |
| Garrafa de Tempestade | +2 MP máximo e +1 MP por sala limpa | −15% da vida máxima |
| Casaco de Contramestre | +14 de vida máxima | −1 ATQ |
| Dado Viciado | O herói soma +2 ao dado de ataque | −20% da vida máxima |
| Bandeira Negra | +3 ATQ | Sofre +2 de dano por golpe |

**Forte (7)**

| Carta | Bônus | Penitência |
|---|---|---|
| Sabre do Imediato | +4 ATQ | −20% da vida máxima |
| Couraça de Craca | +3 de redução de dano | −1 movimento e −1 ATQ |
| Botas de Vento | +2 movimento | −20% da vida máxima |
| Pérola Negra | +3 MP máximo e +2 MP por sala limpa | −20% da vida máxima |
| Olho do Vigia | +2 alcance | −1 movimento (mínimo 1) |
| Cálice de Sangue | Cura 4 de vida ao abater | Poções de vida curam metade |
| Pólvora Seca | Dano ×1,5 | Perde 2 de vida a cada ataque básico |

**Épico (4)**

| Carta | Bônus | Penitência |
|---|---|---|
| Carta do Pirata | Dano ×2 | −50% do movimento (sugestão do autor) |
| Coração do Leviatã (aprovada como "Coração do Kraken"; renomeada porque um item forte já tem esse nome) | +20 de vida máxima e +2 de redução de dano | −2 ATQ |
| Bússola do Vesbend | +2 movimento e +1 ataque básico por turno | −25% da vida máxima |
| Coroa do Afogado | +4 MP máximo e +3 MP por sala limpa | Sofre +2 de dano por golpe |

---

## Encerramento (antiga Fase 7)

**Parado desde 27/12/2026, por decisão do autor:** ainda há muitas alterações a fazer. Só recomeça quando ele pedir. O que está abaixo foi feito em 24/12/2026; o que mudou depois pede conferência e balanceamento novos.

**Escopo decidido com o autor em 24/12/2026.**

**Ordem do trabalho**
1. **Conferência geral:** os dois arcos e o Arcade (com trechos dos andares 21 a 40), jogo sem internet, fila de resultados, partidas salvas antigas, "reduzir movimento", telas de 320 e 375 px e um bloco no simulador de iPhone. O celular de verdade fica com o autor. Defeito claro é corrigido e relatado; o que envolver escolha vira pergunta.
2. **Itens por classe:** entram nesta fase, antes do balanceamento, porque mudam a força das classes. Nenhuma das 11 armas de hoje é arco ou cajado. As regras e a lista ainda passam por rodada.
3. **Balanceamento.**
4. **Conferência curta** do que mudou nas etapas 2 e 3.
5. **Documentação:** `docs/requirements.md`, `docs/architecture.md` e as regras de combate.

**Decisões**
- **Dificuldade:** o autor acha que o jogo talvez ainda esteja fácil demais, a ponto de dispensar a estratégia, e quer diminuir um pouco as chances de vitória. Os alvos em número serão combinados com ele antes de qualquer ajuste.
- **Testers:** já jogaram, e o retorno deles já entrou nas mudanças feitas. Só voltam a testar quando tudo estiver finalizado; a fase não espera por eles.
- **Ranking:** por enquanto, só do Arcade. O História fica fora.
- **Assassino, Bardo e Ladino:** continuam com cadeado e "Em breve".

### Conferência geral (24/12/2026)

Feita com roteiros temporários, que não ficaram no repositório: um jogador automático que joga viagens inteiras com as regras do jogo e outro que aperta os botões no navegador.

**Corrigido**
- **Partida salva antiga travava** ao pegar do chão uma carta que deixou de existir na Fase 6.5 (7 de 168 partidas de teste, geradas com quatro versões anteriores). Agora essas cartas saem do chão ao continuar, sem compensação, como já saíam da mão. Tem teste.

**Conferido, sem erro**
- 120 histórias inteiras, do começo ao final da Fênix, com as seis subclasses; e o Arcade, com viagens que passaram do andar 50.
- Salvar e continuar no meio das viagens devolve o mesmo herói, a mesma mão e os mesmos itens.
- No navegador, pelos botões e com o herói reforçado: a história inteira em 375 px, com o Selo e o final; o Arcade em 320 px.
- Sem internet: abrir, continuar, tocar as cenas e guardar o resultado na fila. A fila espera com o ranking fora do ar e envia uma vez só. A versão publicada se atualiza para a nova com a viagem salva.
- "Reduzir movimento": cenas, falas e tabuleiro parados.
- Safari do iPhone 17 Pro, no simulador: uma luta e a gaveta de cartas.

**Encontrado**
- Em tela baixa (375×553, o espaço do Safari num iPhone SE), a gaveta CARTAS cobre EQUIP e ESPERAR; é preciso rolar a página a cada turno. Instalado como aplicativo, cabe. O autor preferiu só tirar o nome do topo, o que devolve 33 px mas ainda não basta; o resto fica para a fase do controle.
- História antiga com Assassino, Bardo ou Ladino: o quarto espaço diz que abre no nível 9, mas essas classes não têm subclasse. Fica como está até elas serem abertas ou o autor pedir.

**Dificuldade da viagem inteira, antes do balanceamento.** O jogador automático limpa o mapa, compra e equipa o que acha. Vitórias de primeira, sem morrer no arco (15 histórias por subclasse):

| Força dos inimigos (vida e dano) | Arco 1 | Arco 2 |
|---|---|---|
| ×1 (hoje) | 82% | 97% |
| ×1,15 | 49% | 72% |
| ×1,3 | 32% | 43% |
| ×1,45 | 18% | 18% |

- Hoje uma sala comum do Arco 2 custa 7% da vida. O perigo está só nas minibosses do Arco 1 e na Fênix.
- As medidas antigas da Fênix (7% a 20% de vitórias) usavam um herói com itens fracos e uma poção. Na viagem de verdade ele chega com itens fortes, várias poções e a Pena, e quase sempre vence.
- No Arcade, a viagem ou acaba até o andar 4 ou passa do 50: depois do primeiro bloco, o herói cresce mais rápido que os inimigos.

**Não conferido:** celular de verdade, Android, instalação como aplicativo e uma partida jogada por uma pessoa.

### Rodada 2: dificuldade e itens por classe (24/12/2026)

**Dificuldade**
- **História:** o alvo é passar cada arco de primeira em 50% a 65% das vezes, medido na viagem inteira com o jogador automático, e nenhuma subclasse abaixo de 40%. No Arco 2 o aperto vem principalmente das salas comuns (15% a 20% da vida por sala, contra 7% hoje), e não só da chefe.
- **Arcade:** andar 1 um pouco mais leve, principalmente a sala dupla, e inimigos que crescem mais depois do andar 4. A meta é a maioria das viagens acabar entre os andares 5 e 20.
- **Tela baixa:** o nome do jogo saiu do topo da tela. A proposta de encurtar o tabuleiro foi deixada de lado: o autor vai mudar o controle do jogo em breve, e o encaixe em telas baixas entra nessa fase. Num iPhone SE com as barras do Safari, a gaveta ainda cobre EQUIP e ESPERAR até lá.

**Itens por classe**
- **Armas:** as 11 atuais ficam só com o Guerreiro. Entram 11 arcos (Arqueiro) e 11 cajados (Mago), na mesma divisão: 3 iniciais, 4 intermediários, 3 fortes e 1 épico do Vesbend.
- **Armaduras:** pesada para o Guerreiro (Peitoral de Cortiça, Cota de Escamas, Armadura de Casco), leve para o Arqueiro (Colete Remendado, Gibão de Lona, Casaco de Oficial, Capa de Névoa) e robe para o Mago (Camisa Listrada, Manto de Vela, Sobretudo do Almirante), completadas com peças novas.
- **Amuletos e botas:** continuam de todos.
- **Sorteio, loja e recompensas:** só mostram itens que a classe pode usar.
- **Partidas em andamento:** o item equipado que deixou de servir fica até o jogador trocar; depois de tirado não volta, e só serve para vender. Assassino, Bardo e Ladino, em viagens antigas, continuam usando tudo.
- **Aprovados pelo autor em 24/12/2026 e já no jogo:** 11 arcos, 11 cajados e 8 armaduras (72 itens no total), com o visual no herói. A lista é a de `tools/atelie/rascunhos.json`. Cada classe tem duas armaduras em cada faixa, até a forte.
- **Onde está:** `cls` e `ITEM_LOOK` em `data/item-list.js`; `itemFits` em `data/items.js`; as peças do herói em `HERO_GEAR` (`art/sprites.js`).
- **Diferença entre itens da mesma faixa:** os intermediários de +2 ATQ e os de +1 ATQ com cura ao abater rendem bem mais que a média, e os iniciais que só dão vida, menos. Não foi mexido no balanceamento de 24/12/2026.

### Balanceamento (24/12/2026)

Aplicado em `config.js` e `data/foes.js`. **Números aceitos pelo autor em 24/12/2026.** Só mudaram números de inimigos: nenhuma classe, carta ou item foi mexido.

| Número | Antes | Agora |
|---|---|---|
| Sala dupla, nos dois modos | 2× os inimigos | 1,6× |
| Arco 1, inimigos comuns, do começo ao fim | +0 a +5 de vida, +0 a +1 de ATQ | +2 a +9 de vida, +0 a +2 de ATQ |
| Arco 2, inimigos comuns, do começo ao fim | +5 a +10 de vida, +1 a +2 de ATQ | +17 a +27 de vida, +2 a +4 de ATQ |
| Fênix | 420 de vida | 390 |
| Arcade, por andar, até o 4 | +3 de vida, +1/3 de ATQ, +1 inimigo | +2 de vida, +1/4 de ATQ, +1 inimigo a cada dois andares |
| Arcade, por andar, do 5 em diante | o mesmo | +6 de vida, +1,5 de ATQ, +1 inimigo (até 12 por sala) |

**História, passar o arco de primeira** (75 viagens por subclasse, ±11; total ±5):

| | Bárbaro | Templário | Caçador | Patrulheiro | Fogo | Gelo | Total | Alvo |
|---|---|---|---|---|---|---|---|---|
| Arco 1 | 48% | 44% | 45% | 41% | 72% | 73% | 54% | 50% a 65%, ninguém abaixo de 40% |
| Arco 2 | 85% | 88% | 61% | 53% | 48% | 51% | 64% | o mesmo |

Uma sala comum do Arco 2 custa em média 18% da vida (era 6%).

**Arcade, onde a viagem acaba** (40 viagens por subclasse): andar 1, 8%; 2 a 4, 23%; **5 a 20, 68%**; do 21 em diante, 3%. Antes, 68% acabavam até o andar 4, e quem passava dele seguia até depois do 50.

**Régua:** regravada com cada classe vestindo os itens dela. Notas: Guerreiro 50, Arqueiro 45, Mago 54, Bárbaro 50, Templário 52, Caçador 53, Patrulheiro 47, Fogo 50, Gelo 49.

**Pontos conhecidos, sem mudança pedida**
- O Guerreiro sofre no Arco 1 e sobra no Arco 2; o Mago faz o contrário. Aproximar os dois pede mexer em classe.
- No Arcade, Bárbaro e Templário vão mais longe (mediana 12 e 9) que os outros (6 e 7).
- A ilha do Arcade, do andar 21 em diante, passou a ser rara: só os Guerreiros chegaram lá na medida.
- Tudo isso é do jogador automático. Uma pessoa atenta deve ir melhor.

**Cenas da escolha de subclasse** (pedido do autor em 24/12/2026)
- Uma cena curta para cada uma das seis, sem fala, de cerca de 3 segundos, depois de confirmar a escolha: o herói do jogador à direita e o poder dele à esquerda, com o nome da subclasse.
- **Aprovadas em 24/12/2026, com os textos dos títulos, e já no jogo:** sequências `sub-*` em `data/cutscenes.js`, chamadas por `confirmSub` (`screens/subclass.js`). A escolha é gravada antes da cena; o aviso da passiva e a janela seguinte (fim de arco ou de andar) esperam ela acabar.

### HUD amaldiçoada (24/12/2026, pedida e aprovada pelo autor)

O console de madeira deu lugar a um portátil fantasma em pixel art, e o estilo foi levado à HUD inteira: barras, minimapa, barra de ferramentas, cartas, janelas, avisos, tela inicial e painel do Selo.

- **Decisões do autor:** grade de 180×96, cada pixel com 2 na tela; X e Y acima do B e do A; EQUIP e ESPERAR nas pontas, como L e R; X troca a carta e Y é a poção em dois toques; movimento em verde-água; o fantasminha reage ao jogo; tudo de uma vez.
- **Ajustes de 26/12/2026, pedidos pelo autor jogando:** o R passou de ESPERAR para PULAR TURNO, no celular e no PC; o direcional desceu 10 px e a área de toque do L e do R termina no desenho (antes, a do L cobria 4 px da do ▲). Abrir os itens pelo L tirava o amuleto em 42 de 54 toques, porque o clique do dedo caía na janela recém-aberta; corrigido em `input.js` (`ownTouch`) para toda janela aberta pelo console.
- **Ajustes pedidos depois de ver:** a chama não passa por trás da barra; botão novo que enquadra a sala inteira (`camera` e `FIT`, em `render.js`).
- **Código:** ver `docs/architecture.md` (`hud.css`, `screens/console.js`, `art/hud-atlas.js`, `tools/hud/`) e a seção de HUD do guia 5. O console antigo e o orbe em CSS saíram.
- **Conferido:** navegador em 320, 375, 390, 402 e 1000 px, com as telas principais, cenas, Selo e ranking; Safari do simulador (iPhone 17 Pro, iOS 26), com toques em X, Y, L e no botão da sala inteira.
- **Não conferido:** celular de verdade e Android.

---

### Mana nova (24/12/2026, pedida e aprovada pelo autor)

**Por que:** sem recuperar mana na luta e com uma carta por turno, não havia combo. O jogador automático usava 0,46 carta por turno.

**Decisões do autor**
1. A mana volta cheia a cada turno, como no Hearthstone, e o que sobra se perde. Quem aumenta o máximo é o nível, não o turno.
2. Acaba o limite de uma carta por turno: cada carta da mão sai uma vez por turno.
3. Todas as classes começam com 3 e ganham +1 nos níveis 4, 8, 12 e 16, até 7. Itens e cartas de equipamento passam do 7, até 10.
4. A passiva do Mago deixa de ser a regeneração e vira **Encadear**: da segunda carta do turno em diante, as cartas de dano batem mais. Aprovada com +0,5× ATQ; a medição pediu +0,75×.
5. Poção de Mana (+3), Meditar (+2) e Sacrifício (+2) dão mana só para aquele turno, mesmo acima do máximo. A poção de mana não encerra o turno.
6. As cartas que davam mana por sala limpa passam a dar essa mana no primeiro turno de cada sala.
7. **Oração e Escudo da Fé** rendem 100%, 66%, 33% e 10% a cada uso na mesma sala (regra do autor, no lugar do "uma vez por sala" proposto). Quem foi atordoado ou congelado fica imune no turno seguinte.
8. A dificuldade é compensada nos inimigos, mais em vida do que em dano, com os alvos de antes. A régua foi regravada.

**Inimigos**

| Número | Antes | Agora |
|---|---|---|
| Arco 1, inimigos comuns, do começo ao fim | +2 a +9 de vida, +0 a +2 de ATQ | +7 a +19 de vida, +1 a +4 de ATQ |
| Arco 2, inimigos comuns, do começo ao fim | +17 a +27 de vida, +2 a +4 de ATQ | +31 a +49 de vida, +4 a +7 de ATQ |
| Minibosses e XABLAU!! | — | 1,5× a vida, mesmo ATQ |
| Vesbend no História | +20 de vida | +50 |
| Fênix | 390 de vida | 620 |
| Arcade, por andar | +2 (até o 4) e +6 de vida | +3 e +8 |
| Arcade, vida a mais por bloco: chefe, Fênix, miniboss | 18, 60, 12 | 27, 90, 18 |

**Classes e cartas**

| O que | Antes | Agora |
|---|---|---|
| Provocar | +3 de armadura | +1 |
| Vida inicial do Mago | 24 | 30 |
| Queimadura | 2 por rodada | 3 |
| Fúria, vida por abate | 2 | 1 |
| Aparar | 25% | 15% |
| Emboscada | +2 de dano | +3 |
| Lobo | ATQ 5, 20 de vida, volta com 50% | ATQ 8, 40 de vida, volta com 75% |
| Muralha | 1 MP | 2 MP |
| Oração | 2 MP | 3 MP |
| Punição Divina | 2 MP, cura metade do dano | 3 MP, cura um quarto |

**História, passar o arco de primeira** (76 viagens por subclasse, ±11; total ±5)

| | Bárbaro | Templário | Caçador | Patrulheiro | Fogo | Gelo | Total | Alvo |
|---|---|---|---|---|---|---|---|---|
| Arco 1 | 68% | 67% | 64% | 64% | 47% | 47% | 59% | 50% a 65%, ninguém abaixo de 40% |
| Arco 2 | 72% | 77% | 48% | 53% | 45% | 80% | 62% | o mesmo |

**Arcade** (5 viagens por subclasse, amostra pequena): 81% acabam entre os andares 5 e 20, 3% antes e 17% depois.

**Notas:** Guerreiro 50, Arqueiro 50, Mago 50, Bárbaro 48, Templário 56, Caçador 49, Patrulheiro 47, Fogo 47, Gelo 53.

**Pontos conhecidos**
- O Templário segue 1 ponto acima da faixa: é o mais forte em salas e o normal contra chefe.
- O jogador automático pode ficar atirando e andando em círculos contra um Canhoneiro quando o herói está com 1 de movimento (1 ou 2 viagens em 450). Uma pessoa encurrala o inimigo.
- Os preços dos itens com mana não mudaram, e a mana passou a valer mais.
- Nada disso foi jogado por uma pessoa.

**No código:** `mana.js` (contas), `syncMana` e `turnMana` (`state.js`), `G.used` (cartas do turno), `G.uses` (usos na sala), `noStun` nos inimigos (`status.js`). Testes em `test/mana.test.ts`, que joga lutas de verdade por `test/mana-em-jogo.mjs`.

### Tela cheia do PC e teclas (25/12/2026, pedidas pelo autor)

No PC o jogo era a coluna do celular, com 16% da tela para o tabuleiro. O autor viu dois esboços jogáveis e escolheu a **Tela cheia** (o outro era o portátil deitado, com asas dos lados).

- **Decisões dele:** detecção por janela de 1100×620 com mouse; informações num bloco de no máximo 1600×900, que cresce em monitor grande, com o fundo do mapa de ponta a ponta; janela Controles; teclas salvas no navegador. Equipamentos no Tab, mapa no M, interagir no E e encerrar turno no Q também são dele.
- **Escolhido na implementação, para ele rever:** Espaço ataca, C abre o baralho, Esc é o menu, poções em 5 e 6 (longe do WASD, porque a de vida gasta o turno).
- **O que faz e como:** "Tela cheia do PC", em `requirements.md`, e as linhas de `device.js` e `screens/pc.js`, em `architecture.md`.
- **Conferido** no navegador: 1100×620, 1280×720, 1440×900 e 2560×1440; luta, vila, treino, cena, Selo, Controles e a troca ao vivo para a tela do celular; 375×812 igual a antes. O simulador deu resultado idêntico.
- **Não conferido:** uma viagem inteira no PC, a luta da Fênix, 4K, Firefox, Safari e Windows.
- **Para depois:** loja, equipamentos e ranking abrem centralizados, com o desenho do celular.

### Projéteis (25/12/2026, pedidos e aprovados pelo autor)

Quase todo tiro era a mesma bala de canhão: três ataques básicos e 22 cartas. Agora são 28 projéteis novos, mais a bola de fogo da Salamandra, que já existia. **Só mudou o visual:** o balanceamento medido antes e depois é idêntico.

- **Quem usa o quê** está na seção "Projéteis" do ateliê, montada a partir do próprio jogo: a carta e a classe dizem no campo `shot`; o ataque básico sai de `basicShot`, por classe e subclasse. O Guerreiro que ganha alcance atira o Arpão, com o Arpão de Baleeiro, ou o Corte Fantasma, com qualquer outra coisa.
- **O dano espera o projétil chegar**, nas cartas, no ataque básico e no contra-ataque, dos dois lados. O voo dura de 180 a 360 ms, pela distância, e o jogo não aceita comandos enquanto isso. Quem erra não mostra o choque.
- O Meteoro cai do alto; Chuva e Tempestade mostram flechas caindo; Prisão de Gelo e Cristalizar têm choque de gelo no lugar da explosão laranja; o contra-ataque do Canhoneiro e da Salamandra tem projétil.
- **No código:** `art/projectiles.js` (desenhos e tempos), `art/shot-draw.js` (desenha o voo e o choque; o ateliê usa o mesmo), `shots.js` (`launch`, `fly`, `hitAt`), `cardFlight` em `skills.js` e `FLIGHT` em `cards/archer.js`. Teste: `test/projeteis.test.ts`.
- **Conferido** no navegador: as 24 cartas com projétil, os ataques básicos e os tiros e o contra-ataque dos inimigos. Não fotografado: o tiro no lobo a distância. Não visto num celular de verdade.

## História do jogo (lore)

Resumo passado pelo dono do repositório em 22/12/2026. É a base das cenas de introdução e de transição e das fases 5 e 6.

- **Antes do jogo:** cem anos se passam. O protagonista (Joãozinho, no resumo) começa a ter visões de um navio e de um pirata chamando o seu nome.
- **Prólogo, na vila:** ele acorda em casa, incomodado com as visões, e vai atrás de respostas conversando com as pessoas do vilarejo; é onde entram as lojas e o tutorial. Uma maga conta que um navio fantasma foi visto perto do porto. Ele reúne os amigos e vai até o porto, passando pela Floresta de "Xarompson", até subir no navio.
- **Ato 1, o navio:** o jogador explora o convés e encontra três minibosses, que entram num portal antes de morrer. O chefe também some num portal antes de morrer. O barco atraca numa ilha e o jogador decide explorar.
- **Ato 2, a ilha:** os mesmos minibosses, numa versão mais forte ("xablau"). A chefe é a Feiticeira Minsay; antes de ela ser derrotada a tela fica preta e acontece um diálogo.
- **Ideia para depois:** com a ajuda da Feiticeira, o jogador "exorciza" a tripulação do Vesbend, e os membros da tripulação viram chefes.

**Diferenças para o rascunho das fases 5 e 6**, a resolver quando elas forem revisadas: o rascunho fala em "floresta" e em "Minsay a Fênix"; a lore fala em ilha e em "Feiticeira Minsay", e põe a Floresta de Xarompson no prólogo. O prólogo jogável (vila, lojas e tutorial) ainda não está em nenhuma fase.

## Assuntos que atravessam as fases

- **Telas e menus no ateliê (feito em 22/12/2026).** O ateliê mostra o jogo de verdade numa moldura de celular, já colocado em cada uma das 21 telas, com o lugar de cada tela no código e os dados de exemplo usados. Não são cópias: mudou o código, o preview muda junto. O ranking é uma lista fictícia do ateliê. Tela nova no jogo pede uma cena nova em `tools/atelie/cena.js` e uma linha na lista de telas de `tools/atelie/app.js`.
- **Ateliê do Vesbend.** Ferramenta local do projeto, em `tools/atelie/`, com o catálogo da arte e dos dados do jogo (classes, inimigos, chefe, cenário, itens, cartas e mapas) e uma bancada para desenhar sprites de 10×10 e montar itens. Abre com `npm run atelie`, em http://127.0.0.1:3131. O catálogo é copiado do jogo a cada abertura, e os rascunhos ficam em `tools/atelie/rascunhos.json`, versionados com o projeto. Não faz parte do site: a Vercel publica só `public/`. Minibosses, chefes, itens e cenários novos são preparados lá antes de entrar no código.
- **Um arquivo só.** Resolvido em 22/12/2026: o jogo foi dividido em módulos antes da Fase 2A. Falta combinar a mudança com o autor, porque ela altera o jeito de editar o jogo.
- **Testes.** A API tem testes; do jogo, há testes dos dados e da ligação entre os módulos, mas as regras ainda são validadas jogando. ➡️ Escrever o gerador de mapa do História e o salvar/carregar como funções testáveis.
- **Conflitos de edição.** Duas pessoas mexendo no mesmo arquivo de linhas longas gera conflito fácil. ➡️ PRs pequenos, uma fase por vez, e combinar quem mexe em quê.
- **Conteúdo que depende do autor:** mecânica dos minibosses, sprites, textos finais e números de balanceamento.
- **Service worker:** aumentar o `VERSION` sempre que ícones ou manifesto mudarem.
- **Ateliê online (só uma ideia, levantada em 22/12/2026; nada foi feito nem decidido).** Dá para publicar o ateliê na Vercel, mas não como rota do site do jogo: no mesmo endereço, as telas do ateliê apagariam o progresso salvo e o Nick de quem abrisse, e a tela "Fim da viagem" enviaria um resultado falso ao ranking de produção. O caminho seria um segundo projeto na Vercel, com endereço próprio, saindo do mesmo repositório. Ficaram em aberto: se é só para ver ou também para desenhar (os rascunhos teriam de ficar no navegador, com exportar e importar, porque na Vercel o disco é só de leitura); quem pode abrir (o plano Hobby não tem proteção por senha); e se ele acompanha a `main` sozinho.

## Rastreabilidade — checklist da especificação

| Item da especificação | Fase |
|---|---|
| Guardar progresso e Nick; instalar na primeira tela | 0 |
| Renomear título do jogo | 1 |
| Seletor de modo (Arcade / História) | 0 (abas) e 2A (História jogável) |
| Geração procedural com início/meio/fim | 2A |
| Mapas do História com 2× o mapa do 1º andar | 2A |
| Contador único de salas → dificuldade | 2A |
| Contador único de salas → estética | 4 (Arco 1) e 5 (Arco 2) |
| Salas individuais para Midna, Nayru e Luna | 3 |
| Portal/teleporte para os minibosses e para o Vesbend | 3 |
| Porta após os 3 minibosses → Loja neutra → Boss | 3 |
| Estética Arco 1: normal → cursed | 4 |
| Ambientação do Arco 2: floresta | 5 |
| Estética Arco 2: reset → fogo | 5 |
| Minsay a Fênix com invocação de cobras de fogo | 5 |
| Minsay sem portal: tela preta aos 25% de vida | 6 |
| Evento de texto estilo Pokémon | 6 |
| Retrato interativo na sala da Minsay | 6 |
