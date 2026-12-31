# Plano: salas das partidas no estilo da vila

## Contexto

Nas partidas (História e Arcade), a sala é um retângulo de tábuas ou de terra com grade riscada e moldura reta,
visto de cima, solto num fundo escuro: parece um quadro com figurinhas. A câmera prende o herói no centro, então
a sala inteira desliza a cada passo. Na vila, cada lugar é um cenário pintado (parede ou horizonte em cima, chão
embaixo, luz e sombra), parado, que preenche o quadro; só o herói anda. Com os bonecos de 16×24 no jogo
(`docs/bonecos-16x24.md`, decisão Q12), a diferença ficou maior.

Resultado esperado: a sala da partida passa a ser um lugar, parado e enquadrado, pintado como a vila, e o
cenário muda conforme o jogador avança pelo navio e pela ilha. Regras, tamanhos de sala e balanceamento não mudam.

O que o levantamento mostrou (31/12/2026):

- A vila não tem câmera nem ocupa mais tela que o board: usa o mesmo quadro 4:3. A sensação vem da pintura, gerada
  antes por `tools/vila/vila.mjs` (com a codixel) e carregada como imagem.
- As salas variam de 6×4 a 14×11 (até 20×15 na dupla). Uma pintura fixa de 16×12 não serve.
- O cenário de hoje é feito de retângulos em `render.js`, repintados a cada quadro; obstáculos ficam chapados no
  chão, fora da ordem por fileira.
- Proa/Meio/Popa e Praia/Mata/Santuário já existem (`secOf()`, `state.js`), mas só em texto.
- As regras vivem em casas (`G.obs`, `G.spk`, `free()`), separadas do desenho.

## Decisões fechadas (rodadas de 31/12/2026)

| # | Decisão |
|---|---|
| Q1 | **Sala parada e enquadrada**, como na vila. A câmera só segue o herói quando a sala não cabe. |
| Q2 | **Cenário por peças.** As salas mantêm os tamanhos de hoje; o cenário é montado com peças pintadas no estilo da vila. |
| Q3 | No celular, **o quadro continua do mesmo tamanho**; o cenário passa a preenchê-lo inteiro. Controle e cartas não mudam. |
| Q4 | **Vista da vila:** parede alta no fundo, laterais finas, beirada na frente; obstáculos altos, com o herói passando atrás; luz e sombra. |
| Q5 | **A sala cresce até um limite** para preencher o quadro (o teto do "sala inteira" de hoje, 1,6); a sobra mostra o resto do navio ou da ilha. |
| Q6 | **3 trechos por lugar + salas especiais** (chefe, miniboss, loja, descanso, andar seguro). Dentro do trecho, cada sala sorteia enfeites diferentes. |
| Q7 | **Roteiro.** Navio: Proa = convés aberto à noite; Meio = porão de carga; Popa = corredor dos camarotes; chefe = Cabine do Capitão. Ilha: Praia; Mata; Santuário (ruínas); chefe = altar da Fênix. |
| Q8 | **Grade em marcas discretas** (cantos das casas). Alcance de movimento, de ataque e áreas de carta continuam destacados. |
| Q9 | **Poucos pontos animados** (lanterna, braseiro, mar, névoa), **numa fase final**; desligam com "reduzir movimento". |
| Q10 | **Três versões pintadas** de cada trecho (sã, amaldiçoando, amaldiçoada; na ilha: verde, pegando fogo, queimada), com o estrago desenhado, como na vila. |
| Q11 | **Um botão de câmera só:** um toque mostra a sala toda, outro foca no jogador. Saem centralizar, afastar, aproximar e o arrasto. |
| Q12 | **Ordem:** motor com a Proa como piloto; depois Meio, Popa e Cabine; salas especiais; ilha; pontos animados. Cada fase passa pelo ateliê. |
| Q13 | **Toda sala começa inteira.** Só as salas gigantes da dupla, em que os bonecos ficariam pequenos demais, começam focadas no jogador. |
| Q14 | **Troca de sala escurece e clareia**, como na vila (cerca de 0,2 s). |
| Q15 | **Miniboss usa o cenário do trecho**, com cara de arena (porta pesada, tochas, símbolo no chão). |
| Q16 | **Treino e laboratório de builds: pátio de pedra da vila**, uma versão só. A Prova em dupla não existe no jogo e fica de fora. |

Regra que já valia e continua: enfeite não ocupa o meio do caminho. Dentro da sala só existe o que a regra já põe
(obstáculo, espinho, loja, rede, cama); enfeite vai nas paredes e na sobra do quadro.

## Como fica o código

### Arte: conjuntos de peças gerados (como a vila)

- **`tools/salas/salas.mjs`** (novo), no molde de `tools/vila/vila.mjs`: mesma biblioteca (codixel), mesmas opções
  (`--atelie` para a seção "Em validação", `--jogo` para gravar os arquivos do jogo).
- **Peças comuns:** materiais e peças do gerador da vila (`MAD`, `PEDRA`, `tabuas`, `assoalho`, `calcada`, `janela`,
  `porta`, `poste`, `barrilP`, `caixote`, `tentaculo`, `rachadura`, `navioPerto`, `maldicao`) saem para
  `tools/vila/pecas.mjs`, importado pelos dois. Conferência: regerar a vila e ver `public/vila` sem diferença no git.
- **Um conjunto por trecho e versão**, em 16 pontos por casa (a mesma escala dos bonecos):
  - piso em bloco sem emenda (não casa a casa, para não repetir);
  - parede do fundo com 2 casas de altura: pontas, trechos repetíveis (liso, janela, lanterna, prateleira) e o vão da porta;
  - laterais, cantos e beirada da frente;
  - obstáculos altos (3 ou 4 variações por trecho), presos pelos pés;
  - enchimento da sobra (mar e amurada na Proa, cavername escuro no Meio e na Popa, copas na Mata);
  - peças de frente (o que passa por cima dos bonecos) e posição das fontes de luz;
  - enfeites de sala especial: balcão e prateleiras da loja, canto de descanso, marcas de arena, cama e escada.
- **Saída:** `public/salas/<trecho>-<versão>.png` (uma folha por conjunto, PNG com paleta, como `pngPaleta`) e
  `public/js/data/sala-kits.js` (gerado: onde está cada peça na folha, margens, luzes).
- **Conjuntos:** `proa`, `meio`, `popa`, `praia`, `mata`, `santuario` (3 versões cada); `cabine`, `altar` e `patio`
  (1 versão cada: a Cabine sempre amaldiçoada, o altar sempre em chamas; conferir no ateliê).

### Montagem da sala em jogo

- **`public/js/art/sala.js`** (novo), em duas partes:
  - `kitOf(G, sala)` (pura): escolhe conjunto e versão. Treino e teste de build → `patio`; sala da Fênix → `altar`;
    chefe com Vesbend → `cabine`; o resto por `placeOf()` e `secOf()` (`state.js`). Versão = `stageOf(sala.look)`
    (`theme.js`), o mesmo limiar dos efeitos de hoje. Loja, descanso, miniboss e andar seguro = conjunto do trecho
    mais os enfeites próprios.
  - `planoDaSala(kit, W, H, portas, semente)` (pura): devolve a lista de peças e posições. A semente sai de
    `runId + cy + cur`: igual nos dois aparelhos da dupla, sem campo novo no save nem no protocolo (`duo-sync.js`).
  - `pintaSala(plano)`: desenha uma vez num canvas fora da tela, em 16 pontos por casa, aplica a luz (ambiente da
    versão + lanternas, a mesma receita do `ilumina` do gerador) e guarda por sala. Devolve fundo, frente e luzes.
- Enquanto a folha não carrega, ou em sala sem conjunto (fases intermediárias), vale o desenho antigo.

### `public/js/render.js`

- **Fundo e paredes:** `drawBackdrop`, `drawHull` e o laço do piso dão lugar ao canvas da sala; a sobra é o
  enchimento do conjunto, desenhado em coordenadas da sala (anda junto quando a câmera segue).
- **Grade:** marcas nos cantos, já pintadas no canvas da sala. Destaques de alcance e de área não mudam.
- **Profundidade:** obstáculos, barris acesos, estátuas, cauda do Boitatá e objetos da sala (mercador, rede,
  retrato, cama, escada) entram na ordem por fileira que hoje só vale para os bonecos (`row`). A camada de frente
  vem depois dos bonecos.
- **Câmera:** o enquadramento de sala inteira (`FIT`, `fitBox`, `fitZoom`) vira o padrão no celular, com as
  paredes dentro da caixa. Abaixo de um zoom mínimo (cerca de 0,8; só as salas gigantes da dupla), a sala começa
  focada. O foco segue o herói sem passar da borda da sala, com a mesma conta do `pcCamera`. No PC nada muda além
  da caixa com paredes.
- **Botão:** `#zoomFit` alterna sala toda e foco. Saem `#zoomCenter`, `#zoomOut`, `#zoomIn` (`index.html`, CSS da
  barra `#tools`) e o arrasto do board.
- **Portas:** o desenho de `art/doors.js` (um por tipo de sala) continua; `doorBox` passa a encaixar a porta de
  cima na parede do fundo, as laterais nas paredes de lado e a de baixo na beirada. Continuam fora da grade
  (`test/portas.test.ts` não muda). Repintar só se destoar, com aprovação.
- **Efeitos de tema** (névoa, luzes, cinzas, chamas da borda) continuam; as chamas passam a seguir as paredes.
- **Troca de sala:** escurecer antes de entrar (espera curta com `sleep`, pulada por `animOff()`, como o
  `windUp` de `combat.js`) e clarear depois (efeito no próprio `draw`, ao notar que a sala mudou).
- **Cuidados:** não mexer no texto `export function draw(){` nem em `draw();mmap();const h=G.h` (`hud.js`), que
  `tools/balanceamento/jogo.mjs` corta por texto exato; `boardCam()` continua devolvendo `{z,x,y}` certo para o
  clique do PC (`screens/pc.js`, `cellAt`).

### Ateliê (`tools/atelie`)

- Página nova `/salas`: cada conjunto e versão em salas de 6×4, 9×7, 14×11 e 20×15, com portas nos quatro lados,
  obstáculos, bonecos altos e monstros, no quadro do celular e no do PC.
- Cenas de `cena.js` ganham `&trecho=` e `&versao=`; a cópia do piso antigo em `app.js` (`desenhaSala`) passa a
  usar o módulo novo. `build.mjs` (`MODULOS`, `TRECHOS`) recebe os módulos novos.

### Testes, PWA e documentos

- `test/salas.test.ts` (novo, sem tela): `kitOf` responde para todo modo, lugar, trecho e tipo de sala; todo
  conjunto tem as peças obrigatórias; `planoDaSala` cobre todas as casas e paredes em todos os tamanhos de 6×4 a
  20×15, nunca põe enfeite dentro da grade e dá o mesmo plano para a mesma semente.
- `test/game-files.test.ts`: as folhas de `public/salas` entram na lista do `sw.js`, como `VILA_FILES`.
- `public/sw.js` e `public/js/duo.js`: arquivos novos na lista e `VERSION` sobe a cada fase.
- `docs/salas-estilo-vila.md` (novo, com este plano e o ponto de parada), `docs/architecture.md`,
  `docs/requirements.md`, `docs/plano-desenvolvimento.md` e o `README.md` do ateliê.

## Fases

Cada fase: ateliê → aprovação do autor → jogo → verificação → comandos de commit para o autor. Entre as fases, a
`feat/beta0.1` fica com salas novas e antigas misturadas.

1. **Motor com a Proa.** Peças comuns e gerador; conjunto `proa` nas três versões; página `/salas`; montagem em
   jogo; sala parada, botão único e foco; profundidade dos obstáculos; grade discreta; portas nas paredes; sobra
   preenchida; passagem entre salas.
2. **Meio, Popa e Cabine do Capitão.**
3. **Salas especiais do navio e pátio:** loja, descanso, arena de miniboss, andar seguro; `patio` para treino e
   laboratório de builds.
4. **Ilha:** Praia, Mata e Santuário nas três versões, altar da Fênix, loja, descanso e arena da ilha, obstáculos
   com os graus de queima.
5. **Pontos animados** e retirada do desenho antigo (`drawHull`, piso por retângulos), com os documentos finais.

As cinco fases estão feitas (31/12/2026); o que cada uma pôs no jogo está no "Ponto de parada".

## Verificação

- Testes sem banco, em duas metades em paralelo: `node --import tsx --test $(ls test/*.test.ts | grep -v integration)`;
  tipos com `npm run -s typecheck`. `npm test` não roda (grava no banco remoto).
- Vila intacta depois de extrair as peças: regerar com `node tools/vila/vila.mjs --jogo` e conferir `rtk git status`
  sem mudança em `public/vila`.
- Simulador de balanceamento, uma luta por classe (`node tools/balanceamento/simular.mjs ver <classe>`), para
  confirmar que a passagem entre salas não atrasa nem muda resultado.
- Ateliê em `PORT=3132 node tools/atelie/servidor.mjs`; telas em `http://127.0.0.1:3132/cena?...`. Nunca em
  `localhost:4173`.
- Navegador, em 390×760 e 1280×800: sala 6×4, 9×7 e 14×11 enquadradas e paradas; herói passando atrás de
  obstáculo; porta em cada lado; alvo na fileira de cima (barra e parede); botão alternando sala toda e foco;
  sala gigante da dupla começando focada; clique na casa no PC; loja, descanso, miniboss, chefe e andar seguro;
  as três versões de cada trecho; Arcade nos andares 1, 4 (seguro), 20 e 21 (ilha); efeitos de névoa, cinzas e
  chamas por cima da arte nova.
- Simulador de iPhone: ligar só para o teste e desligar em seguida. Ver tamanho dos bonecos na sala 14×11
  inteira e a leitura das marcas da grade.

## Riscos

- **Bonecos pequenos na sala grande inteira:** 14×11 com paredes cabe a cerca de 0,83 de zoom no celular. Se ficar
  ilegível, sobe o zoom mínimo e mais salas começam focadas.
- **Volume de arte:** 6 trechos × 3 versões, mais 3 conjuntos únicos. As versões saem de parâmetros do gerador
  (tom, rachadura, tentáculo, queima), como na vila, não de redesenho à mão.
- **Obstáculo alto cobrindo a casa de trás:** conferir a leitura de inimigo atrás de barril ou árvore.
- **Gerador depende da codixel**, que fica fora do repositório (como já acontece com a vila). O jogo só usa os
  arquivos gerados.

## Fora deste plano

Tamanho e formato das salas, regras e balanceamento; HUD, controle e cartas; minimapa; ataque animado de monstro;
sons novos; Prova em dupla; Encerramento; armaduras.

## Ponto de parada

### Plano concluído (31/12/2026)

**Estado:** as cinco fases estão feitas. As Fases 1 a 4 foram commitadas pelo autor na `feat/beta0.1`: `a83a572` (Proa, câmera,
botão, portas), `1b38f87` (Meio, Popa, Cabine), `88ed4e2` (salas especiais e pátio) e `dd3405f` (ilha). A Fase 5 (pontos animados
e retirada do desenho antigo) também (`cb8ba87`). Depois dela ele pediu a água e a espuma da Praia animadas: feito, à espera do
commit. PWA em `v55`; 21 folhas em `public/salas` (188 KB).

**Como trabalhar:**

- Gerar as peças: `node tools/salas/salas.mjs` (só prévias, em `tools/salas/previa/`, incluindo `<conjunto>-<versão>-quadros.png`
  com os três quadros de cada peça animada) ou `... --jogo` (grava `public/salas` e `public/js/data/sala-kits.js`). O gerador
  mostra quanto de cada peça animada muda de um quadro para o outro. A vila usa as mesmas peças comuns (`tools/vila/pecas.mjs`):
  depois de mexer nelas, regerar com `node tools/vila/vila.mjs --jogo` e conferir que `public/vila` não mudou.
- Ver: ateliê em `PORT=3132 node tools/atelie/servidor.mjs`, página `/salas` (conjunto, versão, fileira do mapa, tipo de sala,
  portas; as salas montadas se mexem como no jogo) e cenas `/cena?cena=<id>&classe=<classe>&tema=<0..1>`: `sala-proa`, `sala-meio`,
  `sala-popa`, `tema-chefe` (Cabine), `sala-praia`, `sala-mata`, `sala-santuario`, `fenix-luta` (altar), `treino`, `andar-seguro`,
  `miniboss`, `portas-navio`.
- Testar: `node --import tsx --test $(ls test/*.test.ts | grep -v integration)` em duas metades (122 testes passando) e
  `npm run -s typecheck`. `npm test` não roda (grava no banco remoto).

**Gosto do autor, dito nestas rodadas:** a rachadura é a fresta entre as tábuas, ligando os cantos das casas; amurada só na borda do
navio, porque porta na amurada não faz sentido; porta de lado é só o vão na barreira, com um pilar de madeira de cada lado e o
sinal acima do pilar de cima (cancela de lado, não); os sinais que dizem o tipo de sala têm de continuar em todas as direções.

**À espera dele:** commitar a beira da Praia, olhar a ilha, as salas especiais e os pontos animados no ateliê, jogar no celular e
enviar os commits. O que eu não conferi está em "O que não foi conferido", mais abaixo.

### O que a Fase 5 pôs no jogo

- **Pontos animados** (decisão Q9). O gerador desenha cada conjunto três vezes (`QUADRO` 0, 1 e 2) e grava na folha, como
  `peça~1` e `peça~2`, o que mudou de um quadro para o outro; o quadro 0 é o desenho de sempre. Mexem-se: a chama das lanternas,
  das tochas e do braseiro; as velas da mesinha e do candelabro; a lanterna azul da porta do descanso; as labaredas da queimada
  (na linha de árvores da Mata, no mato em fogo das paredes, no coqueiro, nas árvores, palmeiras e arbustos que ardem, na pira do
  altar e na fogueira do descanso); e o mar (Proa e Praia).
- **No jogo:** `quadro(pecas, peça, k)` (`art/sala.js`) devolve o recorte do quadro; `pintaSala` passou a guardar a sala parada
  (`fundo`) e a pintar, só quando pedido, a sala em cada passo da animação (`quadro(k)`), com cada peça começando num quadro
  diferente e o halo de cada lanterna pulsando com a chama dela (a poça de luz no chão não muda). `render.js`: as chamas trocam de
  quadro quatro vezes por segundo (`flick`) e o mar sobe e desce um passo a cada 3/4 de segundo, indo e voltando (`tide`); a sobra
  tem um canvas por quadro do mar. O pulso de 125 ms passou a valer em toda sala (a cada 250 ms quando só chamas e mar se mexem).
- **Reduzir movimento:** tudo fica no quadro 0, sem redesenho por tempo. Conferido: com a opção ligada, nenhum ponto muda.
- **O mar** muda devagar: 9% dos pontos da peça a cada passo (as faixas e as cristas andam um pouco, sem trocar de lugar).
- **Saiu o desenho antigo da sala:** `drawBackdrop`, `drawHull` e o piso por retângulos (`render.js`). Enquanto a folha do conjunto
  não chega, aparecem o chão liso com a grade e os objetos antigos (obstáculo e descanso de `theme.js`); as portas esperam a folha.
- **Saíram as portas antigas:** `public/js/art/doors.js` e `test/desenho-das-portas.test.ts`. Todo conjunto tem os sete tipos de
  porta; a lista ficou em `TIPOS_DE_PORTA` (`art/sala.js`).
- **`theme.js`** perdeu as cores do piso, da moldura, do fundo e das portas (`sea`, `waves`, `hull`, `floor`, `floorDetail`,
  `door*`, `bg`, `ground`). Ficaram os espinhos, o brilho do tabuleiro, os efeitos (névoa, luzes, cinzas, chamas da borda, aura)
  e os objetos de reserva.
- **Ateliê:** saiu a cópia do piso antigo (`desenhaSala`) e a amostra "Pisos por seção", que agora aponta para `/salas`; as
  amostras de sprites usam um piso liso fixo; os textos de "Maldição do navio" e "Queimada da ilha" falam das versões do
  conjunto; em `/salas`, as salas montadas se mexem.
- **Decisões minhas, que o autor pode mudar:** as brasas do chão e das paredes não piscam; as portas não esperam o desenho antigo enquanto a folha carrega; os
  desenhos antigos de árvore e de barril continuam em `art/sprites.js`, como reserva e no catálogo do ateliê.

### Depois da Fase 5, a pedido do autor (31/12/2026)

- **Água e espuma da Praia animadas.** Na Fase 5 a beira tinha ficado parada (só o mar aberto se mexia) e ele pediu para animar. A
  onda avança um ponto por quadro sobre a areia e volta, no passo do mar (3/4 de segundo por passo, cerca de 3 segundos a ida e a
  volta); a faixa de areia molhada não sai do lugar e aparece quando a água recua; a espuma em volta da pedra na arrebentação anda
  junto. Vale na beira de cima (`fundo`), na de baixo (`borda`) e na continuação delas no escuro, fora da sala.
- **Como:** o conjunto ganhou a lista `mare` (as peças que seguem o passo do mar: `mar` na Proa; `mar`, `fundo`, `borda` e
  `rochaMar` na Praia). `pintaSala(...).quadro(k, m)` pinta a sala no passo `k` das chamas e no quadro `m` do mar: as peças de
  `mare` vão todas para o mesmo quadro, para a espuma não quebrar de uma peça para a outra. `pintaSobra` faz o mesmo. Na Praia
  isso dá até nove pinturas por sala (três das chamas vezes três do mar), feitas só quando são pedidas. PWA em `v55`.
- **Conferido:** fileira de cima no jogo e fileira de baixo na página `/salas`, quadro a quadro. De um passo para o outro mudam
  cerca de 7% dos pontos da faixa de cima e 9% da de baixo.

### O que a Fase 4 pôs no jogo

- **Conjuntos novos:** `praia`, `mata` e `santuario` (três versões: verde, pegando fogo e queimada) e `altar` (uma versão, em chamas).
  No gerador, `ilha(base, estilo, v)` faz os quatro a partir de `ILHA[v]`.
- **Praia como a Proa:** `sobra.corre` ligado; `fundo` e `borda` são a beira do mar (só nas fileiras da borda do mapa), `divisa` e
  `divisaB` são linhas de pedras. **Mata e Santuário como as salas internas:** fechados, com as copas escuras do lado de fora.
- **Queimada desenhada:** a folhagem, a grama, a casca, a areia, a água e a pedra mudam de cor por versão; labaredas e brasas são
  pintadas depois da luz ambiente, para ficarem acesas. As chamas do tema (`drawFlames`) continuam por cima, em cima e embaixo.
- **Portas de trilha:** as mesmas peças de `portas()`, com `T.mata`: troncos no lugar dos mourões, cipós no lugar das tábuas e
  das ferragens, folhagem por cima. Os sinais de tipo de sala são os do navio (a caveira de boi das portas antigas não voltou).
- **Móveis da ilha** (`moveis(…, naIlha)`): a `rede` vira fogueira (e `redeU`, as cinzas), a `cama` vira esteira com manta e a
  `escada`, degraus de pedra. A barraca do mercador é a mesma, em volta do Mascate.
- **Obstáculos:** um conjunto por trecho, pintado por versão. Os obstáculos próprios das lutas (árvore viva do Curupira, cauda do
  Boitatá, estátuas, barris) continuam com o desenho deles. A animação das árvores em chamas do desenho antigo não existe nos
  obstáculos novos; fica para a Fase 5.
- **Ateliê:** `/salas` lista os nove conjuntos; cenas `sala-praia`, `sala-mata` e `sala-santuario`. PWA em `v53`; 21 folhas, 212 KB.

### O que a Fase 3 pôs no jogo

- **Tipo de sala:** `kitOf` devolve também `tipo` (`shop`, `rest`, `safe` ou `mini`), e `planoDaSala` lê `K.especiais[tipo]`: troca
  de lanternas, enfeites próprios na parede (com prioridade) e um símbolo no meio do chão. `mini` vale para a sala de miniboss e
  para o chefe de andar do Arcade que é um miniboss; a Cabine e o altar não são arena.
- **Arena:** tochas (`posteT`, `posteLadoT`, luz mais vermelha) e o símbolo `arena`, em todos os conjuntos do navio.
- **Móveis** (`moveis`, no gerador), desenhados pelo `render.js` no lugar dos objetos da sala (`piece`): `barraca` em volta do
  mercador (sai a placa "LOJA" e o balcão de retângulos), `rede` e `redeU`, `cama` e `escada`. Por dentro do navio, a loja ganha
  `prateleiraLoja` e o descanso e o andar seguro, `flamula`.
- **Andar seguro do navio:** passa a usar o conjunto da Popa (um camarote), sempre na versão sã. Decisão minha: cama no convés
  aberto não fazia sentido. A do Arcade na ilha segue com o desenho antigo até a Fase 4.
- **Pátio de treino:** conjunto `patio` (uma versão), feito pelo mesmo `dentro()` do gerador, com calçamento, muro de pedra, grama
  escura do lado de fora, bandeira do General, alvo e boneco de palha. Vale para o treino e para o laboratório de builds.
- **Ateliê:** `/salas` ganhou o filtro de tipo de sala e mostra os móveis nas salas montadas. PWA em `v52`.

### O que a Fase 2 pôs no jogo

- **Conjuntos novos:** `meio` e `popa` (três versões cada) e `cabine` (uma versão, já amaldiçoada). No gerador, `dentro(T, estilo, v)`
  faz os três; as frestas e as portas viraram funções comuns (`frestas`, `portas`), usadas também pela Proa.
- **Salas internas:** a parede do fundo é vista de frente (`fundo` na beira do navio, `divisa` nos outros lados), as laterais e a de
  baixo só por cima, e fora delas fica o breu (`sobra.corre` desligado). A lateral da direita é o espelho da esquerda (`ladrilha`
  com `flip`). As janelas são enfeite de parede, para não caírem atrás de uma lanterna; `enfeitesDivisa` lista o que pode ir no
  anteparo (quadros sim, janelas não).
- **Cabine:** não tem `divisa`, então usa sempre a parede dos janelões, em qualquer fileira do mapa.
- **Ateliê:** `/salas` lista os quatro conjuntos; as cenas `sala-proa`, `sala-meio` e `sala-popa` (em `cena.js`) abrem uma sala de
  combate de cada terço, e `tema-chefe` abre a Cabine.
- **Arquivos:** sete folhas novas em `public/salas` (80 KB no total, com as da Proa). PWA em `v51`.

### O que a Fase 1 pôs no jogo

- **Gerador:** `tools/salas/salas.mjs` (conjunto `proa`, três versões). As peças e a luz que ele divide com a vila saíram de
  `tools/vila/vila.mjs` para `tools/vila/pecas.mjs`; a vila regerada ficou idêntica (nenhuma mudança em `public/vila`).
- **Arquivos gerados:** `public/salas/proa-0.png`, `-1` e `-2` (uma folha de peças por versão) e `public/js/data/sala-kits.js`.
- **Montagem:** `public/js/art/sala.js` (`kitOf`, `planoDaSala`, `iluminaSala`, `marcasDaGrade`, `pintaSala`, `pintaSobra`).
- **`render.js`:** `useRoom` (conjunto da sala), `drawSobra` (o que aparece em volta), `drawObstacle` (obstáculo na ordem por
  fileira, alto quando há conjunto), câmera nova (`fitBox` com as paredes, `axis`, `camera`), botão único (`setFit`) e passagem
  entre salas (`newRoom`, `drawFade`). Saíram a câmera livre, o arrasto e os botões de centralizar, aproximar e afastar.
- **Ateliê:** página `/salas` (`tools/atelie/salas.html`); o servidor passou a entregar `/salas/*.png`.
- **Testes:** `test/salas.test.ts` (4 testes). PWA em `v50`.

### Onde a Fase 1 ficou diferente do plano

- **Sem a opção `--atelie` no gerador.** A página `/salas` usa os arquivos do jogo, montados pelo módulo do jogo. Como nada vai
  para a `main` sem o autor, a aprovação acontece com a Proa já na `feat/beta0.1`.
- **A passagem entre salas é só desenho.** A regra não espera: o quadro da sala antiga é guardado e escurece por cima da nova, que
  depois clareia. Assim a dupla, os testes e o simulador não mudam.
- **As peças já vêm com a luz ambiente da versão;** na montagem entra só a luz das lanternas. Os obstáculos recebem menos da noite,
  para se destacarem do piso como os bonecos.
- **A sobra é pintada num canvas à parte,** em pontos de arte, e só de novo quando a câmera mostra algo fora dele.
- **A cópia do piso antigo no ateliê** (`desenhaSala`, em `tools/atelie/app.js`) continua lá: sai na fase 5, com o desenho antigo.
- **Salas fora da Proa** já usam a câmera nova e a passagem, mas seguem com o desenho antigo (tábuas, moldura e grade riscada).

### Depois da Fase 1, a pedido do autor (31/12/2026)

- **Rachaduras refeitas:** a fresta entre duas tábuas se abre de um canto de casa ao outro (peças `fendaH`, `fendaHp`, `fendaV`,
  `fendaVc`, `fendaVb`; o traçado está em `planoDaSala`).
- **Amurada só na borda do navio.** O autor apontou que porta na amurada não faz sentido. Agora a amurada com o mar (em cima) e o
  costado (embaixo) só aparecem na fileira de cima e na de baixo do mapa; nos outros lados entra uma divisória (`divisa`,
  `divisaB`), com o convés seguindo no escuro. `planoDaSala` e `pintaSala` recebem `bordas`; `render.js` passa a fileira (`useRoom`).
  Assim a porta fica sempre numa divisória.
- **Portas por direção, no jogo.** Decisões dele: em cima e embaixo, de frente, na divisória (a de baixo, baixinha); de lado, só o
  vão na trave, com um pilar de madeira de cada lado e o sinal do tipo de sala acima do pilar de cima (a cancela de lado ele
  recusou); os sinais de cada tipo continuam (duas folhas, toldo e moeda, lanterna e lua, caveira, caveira coroada, correntes e
  cadeado, e a cor da luz do vão), em tabuleta nas de lado e de baixo; as portas são peças do conjunto de cada trecho. O estudo
  com três tipos foi aprovado e viraram os sete, nas três versões: peças `porta-<c|l|b>-<tipo>-<a|f>`, mais `-ac` e `-fc` para o
  guardião caído (`portasDaProa`, no gerador). No jogo, `kitDoor`, `doorBox` e `drawDoors` (`render.js`) usam a peça quando a sala
  tem conjunto; as outras salas seguem com `art/doors.js`. Fechada, a porta de lado tem uma corrente no vão (escolha minha, que ele
  viu no estudo e não contestou).

### A conferir com o autor

- A arte da Proa nas três versões: piso, amurada, trave lateral, costado, lanternas, rede, rolo de corda, tentáculos, rachaduras e
  os quatro obstáculos (barril, caixote, pilha de caixotes e rolo de corda).
- As rachaduras das versões amaldiçoadas, refeitas a pedido do autor (31/12/2026): a fresta entre duas tábuas se abre de um canto
  de casa ao outro, escura, com pouca luz por dentro, e no máximo um degrau de uma casa. Falta ele dizer se ficou como queria.
- As portas dos quatro tipos que ele não viu no estudo (sala dupla, descanso, chefe e trancada), em `/salas`.
- O tamanho dos bonecos na sala 14×11 inteira no celular (cerca de 70% do de antes).
- Cabine do Capitão e altar da Fênix com uma versão só (fases 2 e 4).

### O que não foi conferido

- Da Fase 5: o movimento ao vivo, a olho (a aba do navegador estava em segundo plano; conferi quadro a quadro, por captura); a
  árvore e o arbusto em chamas dentro do jogo (vi os quadros na prévia e a página `/salas` se mexendo); a fogueira do descanso da
  ilha e a lanterna da porta do descanso se mexendo no jogo; o peso do redesenho a cada 250 ms num celular de verdade.
- Da Fase 4: a Praia nas fileiras da borda (vi a do meio); as versões em chamas e queimada da Praia; a arena, o andar seguro e as
  portas trancada e de chefe na ilha; o Arcade na ilha (andares 21 a 40) e a Fênix do andar 24.
- Da Fase 3: a loja e o descanso na Proa e na Popa (vi os dois no Meio); a rede depois de usada; a arena na Popa e no chefe de andar
  do Arcade; o laboratório de builds (vi o treino).
- Da Fase 2: a Cabine no Arcade (andares 4, 8, 16 e 20) e a sala do chefe com o trio de minibosses (usa a Popa, como arena).
- iPhone (nem simulado) e dupla pela rede. Na dupla, só a cena do ateliê.
- O Arcade além do primeiro andar.

### Números do levantamento

- Canvas do celular: 640×480, casa de 40 px, 16 pontos de arte por casa. Em 390×760 o quadro tem cerca de 370×278.
- Sala com paredes (2 casas em cima, 1 de cada lado, 1 embaixo): 6×4 cabe com zoom 1,6 (teto); 9×7 com cerca de 1,2; 14×11 com
  cerca de 0,83; 20×15 da dupla com cerca de 0,54 (começa focada, porque fica abaixo de 0,8).
- Tamanhos de sala: `roomDims` (`public/js/map.js`) e `CONFIG_MAP` (`public/js/config.js`).
