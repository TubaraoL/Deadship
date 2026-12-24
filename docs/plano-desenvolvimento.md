# Plano de desenvolvimento — progresso salvo, novo nome e Modo História

Status: fases 1 e 0 implementadas e jogo reorganizado em módulos, tudo na branch `feat/beta0.1`; arte em 16×16 no jogo; fases 2A (Modo História) e 2B (recompensas e itens) implementadas; Fase 3 revisada e dividida em 3A, 3C e 3B, todas com as regras fechadas, e desenhos dos minibosses aprovados; a próxima é implementar a 3A; fases 4 a 7 em rascunho. **Para retomar, leia "Ponto de retomada", logo abaixo.**

Cada fase é uma entrega jogável, numa branch e num PR próprios, testada no preview da Vercel antes do merge. As "Decisões em aberto" de cada fase são o que precisamos fechar na revisão; em cada uma há uma recomendação (➡️).

## Ponto de retomada

**Atualizado em 23/12/2026.** Quem retomar o trabalho começa por aqui.

### Onde estamos
- **A versão Beta 0.1 está no ar** em https://deadship.vercel.app desde 22/12/2026, para os testers. Ela entrou pelo PR #3 (`feat/beta0.1` para a `main`), e o deploy de produção funcionou.
- O que essa versão tem: novo nome, progresso salvo, jogo em módulos, arte em 16×16, Modo História (Arco 1), 41 itens, os três minibosses com mecânica própria, combate com dados e as cenas de introdução. São as fases **1, 0, 2A, 2B, 3A, 3C, 3B e 3D**.
- As regras do combate estão em `docs/regras-de-combate.md` e a lore, na seção "História do jogo (lore)" deste arquivo.
- A **Fase 4** (maldição do navio) foi revisada e implementada em 22/12/2026. A **Fase 5** (a ilha) foi revisada e está em andamento, na 5A. A **Fase 6** foi absorvida pela 5B; a **6.5** (cartas por classe) e a **7** ainda não foram revisadas.
- O **Ateliê do Vesbend** (`tools/atelie/`) roda só na máquina de quem desenvolve. Tem os 41 itens, a seção "Cenas" e a seção "Telas e menus", com o jogo de verdade em 41 telas.

### O que foi feito em 22/12/2026, em ordem
1. Fase 1 (novo nome) e Fase 0 (progresso salvo, Nick lembrado, abas de modo).
2. Divisão do jogo em módulos ES, sem framework e sem build.
3. Arte em 16×16, com lote piloto aprovado no ateliê.
4. Fase 2A (Modo História) e Fase 2B (itens e recompensas).
5. Revisão da Fase 3, dividida em 3A, 3C e 3B; a 3C nasceu do documento de regras de combate do autor.
6. Ateliê: seção "Telas e menus" e os desenhos dos minibosses, aprovados depois de três rodadas de ajuste.
7. Fase 3A (minibosses nos dois modos, porta trancada, portal, item forte).
8. Fase 3C (combate com dados, nas quatro etapas) e Fase 3B (mecânica de cada miniboss), feitas em sequência.
9. Fase 3D (cenas com a skill codixel): piloto aprovado, depois as cinco cenas ligadas ao jogo.
10. PR #3 mesclado na `main` e deploy de produção conferido pelo dono do repositório.

### Próximo passo
**Branch:** todo o trabalho segue na `feat/beta0.1`, com um commit por assunto. Ela só vai para a `main`, num PR, no fim de todas as fases do plano (decisão do autor em 22/12/2026). Não abrir branch nova por fase.

**Já feito nesta branch depois do PR #3:**
- Ajustes da Beta 0.1 (retorno dos testers), nas três levas: usabilidade, balanceamento com Arcade por andares, e console novo com o orbe do turno.
- Fase 4, a maldição do navio: implementada e commitada.
- Fase 5, revisada em duas rodadas e dividida em 5A e 5B (ver a seção da Fase 5).

**Onde paramos (23/12/2026): a Fase 5 inteira (5A e 5B) está implementada; falta o autor jogar.** A próxima é a Fase 6.5 (cartas por classe), que ainda não foi revisada e começa por rodada de perguntas. *Histórico da 5B:* A Feiticeira Minsay, a Pena da Fênix e o retrato do Capitão foram aprovados e estão em `sprites.js`, ainda sem uso. O autor decidiu que a Fênix é maior que os outros (32×32, 4 casas, voando em vez de andar; ver "A luta da Fênix"). O desenho dela foi aprovado e está em `sprites.js` (`SP.fenix`). As regras e os números da luta estão fechados (ver "A luta da Fênix"). O Selo (com dados D12 e rolagem) e as quatro cenas da Fênix foram aprovados. **A luta da Fênix no História está implementada (23/12/2026) e espera o autor jogar.** Falta, da 5B, só a ilha no Arcade (andares 21 a 40), que ainda tem decisões em aberto.
- **Passos 1, 2 e 3:** aprovados. A árvore e as chamas da borda foram aprovadas em 23/12/2026, e a cena de transição também, com os textos.
- **Passo 4, o código do Arco 2: feito em 23/12/2026.** O arco é jogável da praia até a porta do santuário:
  - "Seguir para a ilha" na janela "Arco 1 concluído" e na tela inicial; a cena de transição toca só na primeira chegada (`arrived` na gaveta do História).
  - Inimigos da ilha em `data/foes.js` (`ISLE_FOE`), números do arco em `CONFIG_ARCS` e nomes e falas do lugar em `PLACE_TEXT` (`data/map.js`).
  - Minibosses XABLAU!! (`XABLAU_IDS`): mecânica da original, 1 de redução e o ataque em área (`areas.js`, `ai.js`, `CONFIG_XABLAU`).
  - Porta do santuário: abre com as três derrotadas e mostra "em preparo"; a viagem continua salva.
- **Números das minibosses, mudados duas vezes em 23/12/2026.** Valem hoje: Midna 150 a 200 de vida e ATQ 6 a 7; Nayru 120 a 165 e 5 a 6; Luna 130 a 175 e 6 a 7; golpe em área com ATQ × 3. *Histórico:* Com 64 a 88 de vida e ATQ 4 a 5, a simulação deu 100% de vitória em dois ou três turnos, antes de o golpe em área aparecer. Ficou: Midna 104 a 144 de vida e ATQ 7 a 8; Nayru 80 a 110 e 6 a 7; Luna 86 a 118 e 7 a 8; golpe em área com ATQ × 3 (era × 2), no 2º turno e depois a cada 4. Na simulação, o herói bem equipado ainda vence quase sempre; o mal equipado e o Mago ficam entre 35% e 95%, e bem abaixo disso se não saírem das áreas. A confirmar jogando.
- **Inimigos comuns:** com os valores aprovados (+10 de vida, +2 de ATQ, 5 por sala), sem mudança.
- **Cenas de entrada das minibosses na mata: aprovadas em 23/12/2026 e ligadas ao jogo** (`entrada-midna-xablau`, `entrada-nayru-xablau` e `entrada-luna-xablau` em `public/cenas/`; sequências `mini-midnaX`, `mini-nayruX` e `mini-lunaX` em `cutscenes.js`). Tocam ao entrar na sala de cada miniboss da ilha.
- **Conferido:** 37 testes sem banco, o arco no navegador (passagem, sala comum, os três golpes parado e saindo, santuário, derrota, loja, fogueira e mapa) e uma sala de miniboss no simulador de iPhone.

**Ao retomar, nesta ordem:**
1. O autor joga o Arco 2 e a Fênix e diz se a dificuldade está certa.
2. Fase 6.5 (dez cartas de habilidade por classe e trinta cartas de equipamento por faixa): revisar com rodada de perguntas antes de qualquer código. Depois a Fase 7 e o prólogo jogável.

**Pendências do autor:** jogar o Arco 2 inteiro e a luta da Fênix e dizer se a dificuldade está certa (XABLAU!! e Fênix têm números tirados só da simulação). O nome "Minsay, a Fênix" e a leitura de "primeira vez" do Selo foram confirmados em 23/12/2026. Os textos das cenas (`public/js/data/cutscenes.js`) continuam rascunho.

**Ainda não conferido por ninguém do desenvolvimento:** o jogo num celular de verdade, a instalação como aplicativo e a preferência "reduzir movimento".

A arte em 16×16 está em `public/js/art/sprites.js`. Os 41 itens e seus ícones são editados no ateliê (`tools/atelie/rascunhos.json`) e levados ao jogo com `npm run atelie:itens`. As cenas são geradas com `npm run cenas:jogo`, que precisa da skill codixel instalada.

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
| 6.5 | Cartas de habilidade por classe (10 por classe) e 30 cartas de equipamento por faixa | G | 5B |
| 7 | Fechamento: balanceamento, ranking do História, documentação e regressão | M | 6.5 |
| 8 | Prólogo jogável: vila, lojas, tutorial e Floresta de Xarompson (futura) | G | 7 |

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
- Os números ficam em `CONFIG_STORY`, marcados `// BALANCE`, e são revistos na Fase 7.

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
- **Pesos dos efeitos novos:** movimento 24, mana máxima 12, cura ao abater 10 e alcance 30. Ajuste fino na Fase 7.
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

## Fase 6.5 — Cartas por classe e equipamentos por faixa

**Pedida pelo autor em 22/12/2026. Ainda não revisada:** passa por rodada de perguntas quando chegar a vez dela, depois da 5B.

**Objetivo:** um sistema novo de cartas de habilidade e de equipamento.

**O que o autor definiu**
- **Cartas de habilidade por classe.** Cada classe ganha 10 cartas de habilidade diferentes e próprias, compatíveis com o seu estilo de jogo. Não faz sentido, por exemplo, um Assassino que cura. São seis classes, logo 60 cartas.
- **Cartas de equipamento para todas as classes.** Seguem as faixas dos itens: inicial, intermediário, forte e épico. Pelo menos 30 opções, diversificando os bônus e as penitências. Quanto maior a faixa, maior o bônus e menor a penitência.

**Ponto de partida no código:** hoje são 6 cartas de habilidade genéricas, a carta de classe de cada herói e 8 cartas de equipamento com pró e contra, em três raridades.

---

## Fase 7 — Fechamento

**O que entra**
- **Balanceamento** do História com partidas reais, ajustando os valores `// BALANCE`.
- **Ranking do História**, se decidirmos ter: coluna de modo no banco, validação e API, e uma aba no ranking.
- **Documentação:** `docs/requirements.md` e `docs/architecture.md` com os modos, o save e o História.
- **Regressão completa:** Arcade, instalação, abertura offline, fila de resultados, save antigo após atualização.

**Decisões em aberto**
1. **O História entra no ranking?** (a) não; (b) ranking separado por modo (ex.: quem concluiu, com menos turnos ou mais vida). ➡️ (a) no lançamento; (b) quando houver jogadores pedindo.

---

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
