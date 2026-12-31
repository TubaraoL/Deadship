# Arquitetura e direção visual

## Produto
*O Navio Amaldiçoado do CAPITÃO!! Vesbend*: jogo tático de exploração pirata numa página HTML com renderização em Canvas, lógica de jogo em módulos JavaScript (sem framework e sem etapa de build) e pixel art modular. A marcação fica em `public/index.html`, o estilo em `public/css/` e as regras em `public/js/`. O jogo tem identificação obrigatória por Nick, ranking compartilhado e pode ser instalado como app (PWA), em tela cheia e jogável offline.

## Direção visual aplicada

- **Movimento de design:** pixel art de aventura pirata com a interface de um portátil fantasma, amaldiçoado e retrô.
- **Princípios:** preservar a identidade da HUD original; manter pixels nítidos; priorizar legibilidade em telas móveis; comunicar alcance, risco e recursos por cor e forma.
- **Cores:** casco e janelas em roxo escuro, magia em azul claro forte e branco; mana em azul, vida em lilás (rosa quando está baixa), movimento em verde-água, ataque em roxo vivo e vermelho para ameaças. Dourado só em dobrões e raridade.
- **Composição:** Canvas central para o tabuleiro, HUD compacta no topo e console de controles/cartas ancorado embaixo, adaptados a toque e teclado. O placar abre pelo menu e pelo mural da vila. O layout é pensado para celular em pé (retrato). No PC, a mesma página vira a Tela cheia (`screens/pc.js`).
- **Elementos de assinatura:** console em pixel art com chamas fantasmas, rachaduras de energia e o fantasminha pirata; molduras de 9 partes nas janelas e cartas; fantasma escorrendo na borda da gaveta; sprites modulares. Cada entrada no ranking reutiliza o sprite da classe escolhida.
- **Interação e animação:** entradas diretas por toque/teclado, gestos para câmera/carrossel e animações curtas em passos discretos para manter a leitura pixelada.
- **Tipografia:** Press Start 2P para títulos/controles e fonte monoespaçada de sistema para texto funcional, com fallback local.
- **Essência da marca:** uma incursão tática, compacta e assombrada por um navio pirata; personalidade aventureira, áspera e lúdica.
- **Voz:** microtextos curtos e temáticos, por exemplo “Zarpar” e “CAPITÃO!! Vesbend”.

## Visão geral

```
Navegador / app instalado (PWA)
  ├── public/  ── site estático, servido pelo CDN da Vercel
  │     index.html · css/ · js/ (módulos do jogo) · manifest.webmanifest · sw.js · icons/
  └── /api/*  ── uma função Vercel (Node.js, região gru1 — São Paulo)
                 api/index.ts → app Hono (src/api.ts) → Neon Postgres (São Paulo)
```

- **Hospedagem:** Vercel (plano Hobby). O `vercel.json` define o projeto como site estático (`"framework": null`, `"outputDirectory": "public"`), reescreve `/api/*` para a função `api/index.ts` e fixa a região das funções em `gru1`, a mesma do banco.
- **Banco:** Neon Postgres, ligado ao projeto pela integração Neon ↔ Vercel, que cria o `DATABASE_URL` (com pooler) e o `DATABASE_URL_UNPOOLED` (conexão direta). A produção usa a branch `production` da Neon; os previews e o desenvolvimento usam branches próprias.

## Estrutura do repositório

| Caminho | Papel |
|---|---|
| `public/index.html` | Só a marcação da página: painel, tabuleiro, console de controles as cartas grandes e a barra CARTAS |
| `public/css/game.css` | Estilo do jogo |
| `public/css/hud.css`, `public/css/hud/` | A aparência da HUD, que entra depois de `game.css`, e as peças dela em PNG, geradas por `tools/hud/hud.mjs` |
| `public/css/telas.css` | As cartas abaixo do controle, as telas cheias (cartas, EQUIP e loja), a prateleira e as janelas com botões fixos |
| `public/js/` | O jogo, em módulos ES carregados direto pelo navegador (ver "Módulos do jogo") |
| `public/manifest.webmanifest`, `public/icons/` | Manifesto do PWA (tela cheia, retrato, cores e ícones 192/512/maskable) |
| `public/sw.js` | Service worker: guarda o jogo e a fonte para abrir offline; `/api` sempre vai à rede |
| `api/index.ts` | Entrada da função Vercel; restaura o caminho original da API e repassa ao Hono |
| `src/api.ts` | App Hono com as rotas `/api/health`, `GET /api/leaderboard`, `POST /api/scores` e as do coop em `/api/rooms` (regras em `src/rooms.ts`) |
| `src/score.ts` | Schema Zod do envio, normalização do Nick, chave do Nick e cálculo do `rank_score` |
| `src/db.ts` | Acesso à Neon (driver HTTP `@neondatabase/serverless`) por trás da interface `RankingRepository` |
| `src/dev.ts` | Servidor local (`npm run dev`): a mesma API mais os arquivos de `public/` |
| `db/schema.sql`, `scripts/db-setup.ts` | Tabelas e índices; o script aplica o schema (idempotente) |
| `test/` | Testes da API (unitários, de rotas, da entrada da Vercel e de integração com o banco) e do jogo (dados, lista de arquivos do service worker e ligação entre módulos) |
| `tools/atelie/` | Ateliê do Vesbend: ferramenta local com o catálogo de arte do jogo e a bancada de sprites e itens. Não vai para o site |
| `docs/plano-desenvolvimento.md` | Plano em fases das próximas entregas, com o ponto de retomada |

## Módulos do jogo

O jogo é carregado por `<script type="module" src="/js/main.js">`. Não há empacotador: cada arquivo é servido como está.

| Arquivo em `public/js/` | Papel |
|---|---|
| `main.js` | Entrada: carrega os módulos, expõe em `window` as funções usadas pelos botões das janelas e abre a tela inicial |
| `config.js` | Números de balanceamento (`CONFIG_*`, marcados com `// BALANCE`) |
| `data/` | Dados puros: `classes.js`, `foes.js`, `items.js`, `cards.js` e as constantes do mapa (`map.js`). A lista de itens e seus ícones ficam em `item-list.js` e, para as armas do catálogo, em `weapon-list.js`, os dois **gerados** a partir do Ateliê; `items.js` junta tudo. `cards.js` tem os marcadores das cartas (`el`, o elemento, e `dano`). As sequências de cenas e os textos ficam em `cutscenes.js`; os quadros de cada cena, em `scene-list.js`, **gerado** por `npm run cenas:jogo` junto com as folhas de quadros de `public/cenas/` |
| `art/sprites.js`, `art/canvas.js`, `art/hand.js` | Paleta e desenhos de 16×16 em texto; e a conversão deles em imagens (inclui o herói em camadas: corpo, bota, armadura, amuleto, escudo, capacete e arma; o escudo é só do Guerreiro). `hand.js` faz a arma na mão a partir do ícone: por ela, o herói é desenhado num quadro maior que a casa (`drawHero`) |
| `art/altos.js` | O corpo inteiro de quem anda em pé (moradores, monstros, minichefes e o Capitão), mais alto que a casa. `canvas.js` monta `TALL`; `render.js` (`drawTall`), `vila.js` e as cenas usam; o retrato de 16×16 segue em `sprites.js` |
| `art/hero-anim.js` | Os movimentos de ataque do herói: quadros, duração, quadro do impacto e a opção de animações rápidas. `combat.js` (`windUp`) e `skills.js` (`useCard`) esperam o impacto; `render.js` escolhe o quadro pelo efeito `golpe` |
| `art/hero-art.js`, `art/hero-pose.js` | O herói de 16×24 (`docs/bonecos-16x24.md`): as camadas por vista (frente, lado, costas), a cabeça de cada classe e a montagem por pose, com os braços e a arma do ícone presa à mão. Funções puras; `canvas.js` transforma em imagem (`heroFrame`, `drawHero`) e escolhe a vista por `look`, o último passo ou o alvo do herói. `heroSprite` é o retrato de 16×16 |
| `state.js`, `save.js`, `chars.js` | Estado da viagem (`G`), início e continuação; progresso salvo no aparelho, por personagem. `chars.js` tem o formato e a conversão do progresso antigo, sem tela nem armazenamento |
| `vila.js`, `screens/vila.js`, `data/vila.js` | A vila (Fase 8). `vila.js` é o motor: estado `V`, andar, conversar e desenhar no canvas `#vl`; enquanto ela está aberta, `G` é nulo. `screens/vila.js` diz o que cada coisa faz e monta as janelas. `data/vila.js` tem as entradas de cada lugar, os cantos dos moradores e as falas. Os mapas ficam em `data/vila-places.js`, **gerado** por `node tools/vila/vila.mjs --jogo` junto com as imagens de `public/vila/` |
| `forge.js` | Forja do Tião e baú de peças: sorteio, venda, o que vai para o pesadelo e o que volta. Só contas; os números estão em `CONFIG_VILA.forge` |
| `screens/builds.js`, `data/builds.js` | Teste de builds do General: montar, lutar (modo `treino` com `G.test`) e resultado; as fases e as builds sugeridas são só dados |
| `screens/ghost.js` | O Fantasma da praça: pergunta o aparelho, ensina os controles (`V.drill`; `input.js` manda para `drillPress` tudo o que for apertado) e solta as alfinetadas. As falas e os passos estão em `data/ghost.js` |
| `upgrades.js` | Melhorias do Arcade: preços, compra, dobrões negros de cada pesadelo (no código, `pearls`) e como entram numa viagem nova. Só contas; os números estão em `CONFIG_VILA` |
| `training.js` | O treino: modo `treino`, os seis passos e a instrução sobre o tabuleiro |
| `map.js`, `arcade-map.js`, `arcade-floors.js` | Inimigos de cada sala, entrada nas salas e portas (inclui a porta trancada); o sorteio do mapa de um andar do Arcade fica em `arcade-map.js` e a regra de quem é o chefe de cada andar e com que força ele vem, em `arcade-floors.js`, os dois como funções puras |
| `theme.js` | Tema do tabuleiro: as cores e os efeitos do cenário para um nível de maldição de 0 a 1 (funções puras). `render.js` aplica o tema da sala atual |
| `areas.js` | Ataques em área das minibosses XABLAU!!: que casas cada um marca no chão (funções puras). |
| `seal.js` | Regra do Selo da Fênix: sorteio do enigma dos dados e conferência da resposta (funções puras). |
| `fenix.js` | A luta da Fênix fora dos turnos: abre o Selo na metade da vida dela e o final da história aos 25%. Os turnos dela ficam em `ai.js`. |
| `screens/seal.js` | Painel do Selo, que ocupa o lugar do console: os seis dados D12, a rolagem da entrada e as tentativas. |
| `screens/finale.js` | Final da história: a tela preta, a pergunta de Dorma e o "Continua marujo....". |
| `dice.js` | Regras de dados do combate, como funções puras: rolagem de ataque, defesa, dano, contra-ataque, redução de skill e Esquiva |
| `combat.js`, `level.js`, `skills.js`, `ai.js`, `cards.js`, `loot.js` | Regras: combate (duelo de dados, contra-ataque, Esquiva, turno do jogador), níveis, skills e cartas de ação, turno dos inimigos e mecânicas dos minibosses, cartas de equipamento e drops, itens de sala, de loja, de miniboss e de chefe |
| `status.js`, `effects.js` | Estados das cartas nos inimigos, armadilhas e chão marcado (Fase 6.5). `status.js` tem as regras puras, com testes; `effects.js` as aplica ao estado, à tela e ao registro. |
| `weapons.js` | Os efeitos das armas, por momento do combate: quanto somam ao golpe, o que acontece ao acertar, errar, abater, usar carta, curar, entrar na sala. Também concentra a cura e os dois escudos do herói. |
| `crew.js`, `isle.js`, `crew-plan.js` | As habilidades dos monstros do navio e da ilha, chamadas por `ai.js` em cada momento do turno (`crew.js` repassa a `isle.js`), e quem aparece em cada sala (função pura). |
| `allies.js` | Os aliados que as armas trazem, além do lobo: entrada, turno, quem o inimigo escolhe atacar e o inimigo encantado. |
| `party.js` | Dois heróis na mesma viagem (coop): a ficha de cada um, quem está agindo, em quem o inimigo mira, o turno dos dois, a queda e a volta. Sem `G.party`, o jogo é de uma pessoa e nada disso muda. |
| `duo.js`, `duo-sync.js`, `screens/duo.js` | A partida em dupla: sessão (anfitrião e convidado, comandos, queda e volta), o estado que viaja (foto, diferença e cópia) e as telas. |
| `wire.js` | O desvio de comandos, efeitos e sons que a dupla usa. Vazio, o jogo segue como sempre. |
| `net.js` | A conexão direta entre dois aparelhos (WebRTC) do coop: criar a sala, entrar pelo código, enviar mensagens e perceber a queda. |
| `attack-shape.js` | A forma do ataque básico das épicas que acertam vários: que casas e que inimigos, e quem é o alvo principal. |
| `pet.js` | O lobo do Caçador: entrada na sala, turno próprio, mordida, dano que ele sofre, queda e volta. |
| `cards/` | Efeitos das cartas de ação, um arquivo por classe (`warrior.js`, `archer.js`, `mage.js`), e `kit.js`, com as ferramentas comuns (alvo, dano, cura, empurrão). Os dados das cartas ficam em `data/cards.js`. |
| `screens/subclass.js`, `data/subclasses.js` | A janela de escolha da subclasse e os dados das seis subclasses. |
| `rolls.js`, `art/dice-panel.js` | O painel dos dados: o que ele mostra (o último duelo e o anterior; quem ataca chama `showRoll` e depois o resultado) e o desenho |
| `render.js`, `input.js` | Desenho do tabuleiro, câmera e efeitos; controles por toque e teclado. A sala fica enquadrada inteira (`fitBox`, `fitZoom`) e o botão `#zoomFit` alterna com o foco no jogador; a troca de sala escurece e clareia só no desenho (`newRoom`, `drawFade`) |
| `art/sala.js`, `data/sala-kits.js`, `/salas/*.png` | O cenário das salas no estilo da vila (`docs/salas-estilo-vila.md`). `kitOf` escolhe o conjunto de peças pelo trecho e a versão pelo nível da sala; `planoDaSala` diz que peça vai onde (funções puras, com semente da viagem, do andar e da posição); `pintaSala` desenha uma vez num canvas em 16 pontos por casa e soma a luz das lanternas (`iluminaSala`); `pintaSobra` pinta o que aparece em volta. Peça animada (chama, mar) traz os outros quadros na folha, como `peça~1` e `peça~2`; `quadro` devolve o recorte e `pintaSala(...).quadro(k, m)` a sala no passo `k` das chamas e no quadro `m` do mar (as peças da lista `mare` do conjunto seguem o mar, todas no mesmo quadro). `render.js` usa em `useRoom`, `drawSobra`, `drawObstacle` e nas portas (`doorKind` escolhe o tipo, `kitDoor` a peça do conjunto para o tipo, o lado e o estado, `doorBox` onde ela fica); as chamas trocam de quadro a cada 250 ms (`flick`) e o mar a cada 750 ms (`tide`), parados com "reduzir movimento". Enquanto a folha não chega, aparece só o chão liso com a grade. Os dados e as folhas são gerados por `tools/salas/salas.mjs --jogo` |
| `device.js`, `keys.js`, `screens/controls.js` | É um PC? (`isPC`, `onPC`, e `hint`, que escolhe entre a tecla e o botão num texto); o mapa de teclas, sem tela e com testes; e a janela Controles. Ação nova no teclado: uma linha em `ACTIONS` e o que ela faz em `input.js` |
| `screens/pc.js`, `css/pc.css` | A Tela cheia do PC: leva as peças da tela do celular para os painéis (e as devolve), calcula o bloco central, desenha as cartas e cuida do mouse. A câmera dela é `pcCamera`, em `render.js`. Todo o CSS vale só com `body[data-pc]`. Só é montada na primeira vez que a janela é de PC |
| `story/` | Modo História: sorteio do mapa do arco, com os minibosses e a popa fixa (`map.js`), dificuldade por tier e força dos minibosses (`difficulty.js`), cadência de recompensas e sorteio de itens (`loot.js`) e começo de arco, derrota, checkpoint e status (`run.js`) |
| `screens/` | Telas e janelas: `nick.js`, `title.js`, `ranking.js`, `menu.js`, `hud.js` e `cutscene.js` (cenas de introdução e de transição, com a caixa de texto) |
| `screens/console.js`, `art/hud-atlas.js` | O console: monta o desenho num canvas a partir da folha `css/hud/console.png`, com os botões transparentes por cima, e cuida do X, do Y e do fantasminha. O atlas é gerado e diz onde está cada peça |
| `screens/hand.js` | A mão no celular: mede o espaço que sobra e mostra as cartas grandes ou só a barra. `cardFace` é o desenho de uma carta |
| `screens/deck.js`, `screens/equip.js`, `screens/shop.js` | As telas cheias: menu de cartas (e os avisos, `toast`), EQUIP e loja. Uma tela cheia é uma **função** em `G.modal`, que `R()` chama a cada mudança; as outras janelas continuam sendo texto |
| `screens/carousel.js`, `screens/shelf.js` | As peças delas: página, carrossel e arrasto; a prateleira, a ficha e a diferença para o item em uso. A prateleira também é usada no baú e na cama (`screens/vila.js`) |
| `ranking.js`, `pwa.js` | Envio do resultado com fila offline; instalação do app e registro do service worker |
| `art/projectiles.js`, `art/shot-draw.js`, `shots.js` | Projéteis: os desenhos e os tempos; o desenho do voo e do choque num canvas, sem estado (o ateliê usa o mesmo); e o disparo em jogo. O dano só acontece quando o projétil chega |
| `mana.js` | Contas da mana, sem estado: máximo por nível, desconto da recarga das cartas (`coolDown`) e o enfraquecimento de Oração e Escudo da Fé. Quem aplica é `state.js` (`syncMana`, `turnMana`). O máximo é sempre recalculado, então partidas salvas antigas se acertam ao entrar na sala |
| `sound.js`, `synth.js`, `sound-worker.js`, `ambience.js`, `data/sounds.js`, `data/sound-bank.js`, `screens/sound.js` | O som. `sound-worker.js` calcula os sons fora da tela; `ambience.js` escolhe o ambiente do lugar. `synth.js` transforma uma receita de números em amostras (só contas); `data/sounds.js` tem as receitas aprovadas e o som de cada projétil; `sound.js` abre o áudio no primeiro toque, guarda o volume (`shipdeadSound`) e toca pelo nome, com `snd()`; `fx()`, em `render.js`, chama `fxSound()` para os efeitos visuais. Sem Web Audio, nada acontece. `screens/sound.js` é a janela de volume. Guia: `docs/guias/6-efeitos-sonoros.md` |
| `util.js` | Utilidades sem estado |

Regras de convivência entre os módulos:

- **Variável de outro módulo é só leitura.** Quem precisa alterá-la chama a função do módulo dono (`setG`, `setFX`, `setFL`, `setTitleMode`, `setSaveNotice`).
- **Os módulos se importam em círculo** (combate chama a tela, a tela chama o combate). Isso funciona porque as funções só rodam depois de tudo carregado. No nível superior de um módulo, use só o que vem de módulos sem dependências (`util.js`, `config.js`, `data/`, `art/sprites.js`).
- **Botões das janelas:** as janelas são montadas como texto HTML com `onclick="..."`. Função nova chamada assim precisa entrar na lista de `main.js`.
- **Arquivo novo em `public/js` ou `public/css`** precisa entrar em `GAME_FILES`, em `public/sw.js`. O teste `test/game-files.test.ts` acusa o que faltar, e também acusa nome usado sem `import`.
- **Abrir o `index.html` com duplo clique não funciona mais:** módulos precisam de um servidor (`npm run dev`).

## API

| Rota | Comportamento |
|---|---|
| `GET /api/health` | `{"ok":true}` |
| `GET /api/leaderboard` | Top 10 (`?all=1` traz até 5.000), total de Nicks e estatísticas por classe |
| `POST /api/scores` | Recebe `{ nickname, classId, cycle, rooms, level, runId }`; valida com Zod e grava |
| `POST /api/rooms` | Coop: abre uma sala com a oferta de conexão e devolve `{ code, key }`; com `again: { code, key }`, reabre a mesma depois de uma queda |
| `GET /api/rooms/:code` | A oferta de uma sala que ainda espera alguém |
| `POST /api/rooms/:code/answer` | Quem entra deixa a resposta; 404 se a sala não existe ou já está cheia |
| `GET /api/rooms/:code/answer` | Quem criou (cabeçalho `x-room-key`) pergunta pela resposta; ao entregá-la, a sala é apagada |

- Respostas da API levam `Cache-Control: no-store`. Erros de validação devolvem 400 com mensagem em português; corpo acima de 4 KB devolve 413; banco indisponível devolve 503 ("Ranking temporariamente indisponível.").
- O limite de envios por IP fica numa regra de rate limit do firewall da Vercel para `POST /api/scores`, porque memória de processo não é compartilhada entre instâncias serverless.

## Dados

- `shipdead_leaderboard`: um melhor recorde por Nick normalizado (`nick_key`, sem diferenciar maiúsculas/minúsculas). A classificação usa `rank_score = cycle × 1.000.000 + rooms × 1.000 + level`, ou seja, andar, depois salas limpas, depois nível. O recorde só é trocado quando o novo é estritamente maior.
- `shipdead_runs`: histórico deduplicado pelo UUID da partida (`run_id`), usado para partidas, andar médio, melhor andar e média de salas limpas por classe.
- `shipdead_coop_rooms`: encontro de dois aparelhos do coop. Cada sala vale 10 minutos e some quando os dois se acham, porque guarda os dados de conexão, com o IP de cada um.
- O Nick fica no armazenamento local do navegador (`shipdeadNick`) e, se válido, dispensa a pergunta nas aberturas seguintes; é público no placar.
- A viagem em andamento fica em `shipdeadSave` (`localStorage`), com número de versão (`SAVE_VERSION`), por personagem (`chars.<classe>`, com `ups`, `pearls`, `kit` e `best`), e em cada um uma gaveta por modo: `arcade.run` e, para o Modo História, `historia.run` (viagem em andamento), `historia.status` (classe, nível, experiência e melhorias de nível, que sobrevivem à morte) e `historia.checkpoint` (o que se leva de um arco concluído para o próximo). Só os campos de `RUN_KEYS` são gravados; inimigos, portas e efeitos são recriados por `enter()` ao continuar. A gravação acontece fora de combate (`saveRun`). Mudança incompatível no formato pede aumentar `SAVE_VERSION`; campo novo recebe o padrão de `freshState()`. Não há conta, e-mail nem verificação de identidade. Como a partida roda no cliente, os resultados enviados não são prova antitrapaça.
- `last` diz onde o jogador estava (`vila`, `arcade` ou `historia`), `char` é o personagem em uso e `vila` guarda os passos da primeira visita. Progresso gravado antes da vila é convertido ao ler: cada viagem vai para o personagem da classe dela.

## PWA e modo offline

- **Instalação:** no Android/Chrome, a tela inicial mostra o botão "Instalar app" quando o navegador oferece a instalação; no iPhone, uma dica para usar "Adicionar à Tela de Início". Instalado, o jogo abre em tela cheia e travado em retrato.
- **Offline:** o service worker guarda a página, o CSS e todos os módulos na instalação. Esses arquivos são buscados na rede primeiro (para pegar versões novas) e caem para o cache após 4 s ou sem conexão. Ícones e manifesto vêm do cache; a fonte Press Start 2P é guardada na primeira visita.
- **Atualização:** mudanças na página, no CSS e nos módulos chegam sozinhas quando o jogador está online. Ao trocar ícones ou o manifesto, aumente `VERSION` em `public/sw.js` para os aparelhos baixarem a versão nova. Com conexão muito lenta, uma abertura pode misturar módulos novos e antigos; recarregar resolve.
- **Fila de resultados:** se o envio do resultado falhar, o jogo tenta de novo após cerca de 2 s; se ainda falhar (ou se estiver offline), guarda a partida no `localStorage` (até 20). A fila é reenviada, uma partida por vez, ao abrir o jogo, ao voltar a conexão e após cada envio bem-sucedido. Erro 400 (dado inválido) descarta a partida; 5xx, 429 ou falta de rede a mantém. Reenviar é seguro porque o servidor ignora `runId` repetido. O horário registrado é o do envio.
- O endereço (domínio) define a instalação e os dados locais: trocar de domínio exige reinstalar e perde Nick, viagem salva e fila guardados no aparelho (o ranking fica no banco).

## Desenvolvimento local

Requisitos: Node.js 22 ou mais recente e um `.env.local` na raiz (fora do git) apontando para uma branch de **desenvolvimento** da Neon — nunca a `production`:

```
DATABASE_URL=postgresql://...(com -pooler)
DATABASE_URL_UNPOOLED=postgresql://...(sem -pooler)
```

| Comando | O que faz |
|---|---|
| `npm install` | Instala as dependências |
| `npm run db:setup` | Cria tabelas e índices no banco do `.env.local` (usa a conexão direta) |
| `npm run dev` | Jogo e API em http://localhost:3000 (sem `DATABASE_URL`, o ranking responde 503). Os arquivos saem sem cache, para toda edição aparecer ao recarregar |
| `npm test` | Testes; o de integração só roda com `DATABASE_URL` e grava Nicks de teste nesse banco |
| `npm run typecheck` | Verificação de tipos |
| `npm run balancear -- classe todas` | Notas de balanceamento, jogando o jogo de verdade sem navegador (`tools/balanceamento/`, guias em `docs/guias/`) |
| `npm run atelie` | Abre o Ateliê do Vesbend em http://127.0.0.1:3131 (ver `tools/atelie/README.md`) |
| `npm run atelie:itens` | Leva a lista de itens do Ateliê para o jogo: gera `public/js/data/item-list.js` |
| `npm run atelie:armas` | Leva as armas aprovadas do catálogo para o jogo: gera `public/js/data/weapon-list.js` |

O service worker não registra no navegador embutido de alguns editores; use Chrome ou Edge para testar o PWA.

## Deploy

- Cada push gera um deploy de **preview** na Vercel (protegido por login por padrão); a branch `main` vai para **produção**.
- Antes do primeiro uso de um banco novo (produção ou branch de preview), rode `npm run db:setup` apontando para ele.
- Variáveis de ambiente de produção e preview vêm da integração com a Neon; não cadastre URLs de banco à mão.
- Dependências remotas do front: apenas a fonte tipográfica do Google Fonts.
