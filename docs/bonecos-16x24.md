# Plano: bonecos de 16×24 e animações do herói

## Contexto

Hoje todo boneco do Deadship é um desenho de 16×16 em cor chapada: o herói é uma cabeça com pés, a arma tem o
tamanho dele, não existe vista de lado nem de costas e o único movimento é um avanço de 0,2 s no golpe. Ao lado
da vila, que tem luz e sombra, os bonecos destoam.

Os estudos de 31/12/2026 (em `docs-local/visual/`, fora do git) mostraram que subir o herói para **16 de largura
por 24 de altura, com o mesmo tamanho de pixel**, dá corpo, braços e pernas sem obrigar a refazer a vila, o board,
os itens e as 240 armas. A opção de 32×48 foi vista e descartada pelo custo.

Resultado esperado: herói alto, com luz e sombra, cabeça própria por classe, três vistas, andando, respirando e
atacando com um movimento próprio para cada tipo de arma; moradores, monstros que andam em pé e o Capitão
acompanhando a escala.

## Decisões fechadas (rodadas de 31/12/2026)

| # | Decisão |
|---|---|
| Q1 | Cresce para 16×24 quem anda em pé: Marujo, Atirador, Canhoneiro, Naufragado, Sereia, Curupira, Saci, Mãe do Ouro, Diabrete e os minichefes (Midna, Nayru, Luna e as XABLAU!!). Bicho e objeto ficam em 16×16. Lista final aprovada no ateliê. |
| Q2 | Pintura com luz e sombra leve: três tons por cor, luz de cima e da esquerda, contorno escuro mantido. |
| Q3 | Cabeça própria por classe. A armadura equipada continua mudando as cores, como hoje. |
| Q4 | Só o herói tem três vistas (frente, lado espelhado, costas). Monstro: de frente, espelhado para a esquerda ou direita. Morador: só de frente. |
| Q5 | Movimentos novos do herói: parado (respiração), andar e atacar. Apanhar e cair ficam com os efeitos de hoje. |
| Q6 | Um ataque próprio para cada um dos 12 tipos de arma (tabela abaixo). |
| Q7 | Ataque completo, perto de 1 s. |
| Q8 | Animação por poses em código: corpo em camadas, braços e arma movidos por pose, arma tirada do próprio ícone. |
| Q9 + Q13 | Barra de vida acima da cabeça, só no inimigo mirado e em quem levou dano há menos de 1,5 s. Lobo, aliados e parceiro da dupla mantêm a barra azul sempre, também acima da cabeça. |
| Q10 | CAPITÃO!! Vesbend em 24×32, ocupando uma casa. Minichefes em 16×24. Fênix não muda. |
| Q11 | Herói primeiro; cada fase passa pelo ateliê antes de entrar no jogo. A `feat/beta0.1` pode ficar com tamanhos misturados entre fases; a `main` só recebe quando o autor decidir. |
| Q12 | Repintar o board no estilo da vila fica para um plano próprio. |
| Q14 | Opção nova "Animações: completas / rápidas". Completas ≈ 1 s (padrão), rápidas ≈ 0,4 s. O dano sai no quadro do impacto e os botões esperam o movimento acabar. |
| Q15 | O herói vira para o último passo; ao mirar ou atacar, vira para o alvo (na diagonal vale o eixo de maior distância; no empate, de lado). Na vila, vira para onde anda e para o morador com quem fala. |
| Q16 | Carta que ataca usa o movimento da arma equipada; carta que não ataca usa um gesto único de conjurar. |
| Q17 | As seis classes entram completas (cabeça própria, três vistas, ataques), inclusive Bardo, Assassino e Ladino. |
| Q18 | Monstro alto ganha só o desenho novo; o ataque continua com avanço, tremor e clarão. |
| Q19 | Cenários da vila: repintar só o que destoar ao lado dos bonecos altos, com aprovação. |
| Q20 | As 28 cenas de história passam a usar o herói alto já na fase 1, revisadas no ateliê. |

### Ataque de cada tipo de arma

| Classe | Tipo (armas) | Movimento |
|---|---|---|
| Guerreiro | Espada (20) | Corte em arco: arma atrás, giro, braço estendido |
| | Machado (14) | Golpe de cima para baixo, com pausa no alto |
| | Martelo (17) | Ergue com as duas mãos e bate no chão |
| | Lança (18) | Recua e estoca reto para a frente |
| | Escudo (11) | Investida curta com o escudo à frente |
| Arqueiro | Arco longo (37) | Ergue, puxa a corda até o rosto, solta |
| | Arco curto (20) | O mesmo, mais rápido e puxando menos |
| | Besta (23) | Apoia com as duas mãos, dispara e leva o coice |
| Mago | Cajado (33) | Ergue o cajado, a ponta acende, aponta |
| | Varinha (16) | Floreio curto de pulso e aponta |
| | Orbe (17) | O orbe flutua à frente das mãos, pulsa e lança |
| | Grimório (14) | Abre o livro, páginas viram, a mão livre estende |
| Bardo | Alaúde (arma de sempre) | Dedilha e lança a nota |
| Assassino, Ladino | Faca (arma de sempre) | Passo curto e estocada rápida |
| Todas | Conjurar (cartas sem ataque) | Braço erguido e brilho |

Cabeças propostas, a aprovar no ateliê: Guerreiro de elmo com crista, Arqueiro de capuz (com aljava nas costas),
Mago de chapéu pontudo, Bardo de chapéu com pena, Assassino de capuz e máscara, Ladino de lenço.

## Como fica o código

### Arte e montagem do herói

- **`public/js/art/sprites.js`** segue sendo só dados. Entra um arquivo novo, `public/js/art/hero-art.js`, com as
  camadas de 16×24 por vista (corpo, botas, armadura, robe, amuleto, escudo, cabeça de cada classe) e as âncoras
  de cada vista (ombros e mão). Mesmo formato de letras da paleta; o terceiro tom (claro) é calculado como hoje é
  a sombra (`shade` em `art/canvas.js`).
- **`public/js/art/hero-pose.js`** (novo, funções puras): recebe classe, equipamento, vista e pose, devolve o
  quadro. Os braços são dois traços de 2 px (ombro, cotovelo, mão) com contorno só fora da silhueta, como no
  estudo `docs-local/visual/arqueiro.mjs`.
- **`public/js/art/hand.js`**: `inHand` hoje prende a arma a uma mão fixa (`MAO`) e a um ângulo fixo. Passa a
  receber a âncora e o ângulo da pose, reaproveitando `gira`, `amplia` e `corpo` que já existem ali. A arma girada
  é guardada por passo de ângulo. `FRAME` cresce para caber o corpo alto e a arma em qualquer ângulo.
- **Arcos:** `arco()` já localiza a corda no ícone. Passa a devolver o arco sem a corda, e a corda é desenhada por
  código (reta, ou em V quando puxada). Os 57 arcos são conferidos no ateliê.
- **`public/js/art/hero-anim.js`** (novo, só dados): as poses-chave de cada movimento nas três vistas, o tempo de
  cada uma e qual é o quadro do impacto. Um fator de duração serve às opções completa e rápida.
- **`public/js/art/canvas.js`**: `heroFrame`, `drawHero` e `heroSprite` passam a aceitar vista e pose; a chave do
  cache ganha esses dois campos e o limite de 5 heróis guardados sobe. `sprCanvas` deixa de supor desenho
  quadrado (hoje usa `SP[k].length` para largura e altura).

### Board (`public/js/render.js`)

- `drawU` desenha qualquer boneco preso pelos pés: altura do desenho acima de 16 sobe para a casa de cima.
- Os bonecos passam a ser desenhados por fileira, de cima para baixo. No empate vale a regra de hoje (aliados e
  herói antes dos inimigos, para a arma não cobrir o vizinho).
- Barras de vida saem do laço de cada boneco e vão para um passe final: acima da cabeça, só para o alvo (`aimed`)
  e para quem tem dano recente. O instante do dano é marcado onde o inimigo perde vida (`hurtFoe`, em
  `combat.js`). `lifeBar`, a barra do lobo e a de `drawAlly` sobem para cima da cabeça.
- `statusIcons`, `stateRow`, `stateOverlay`, `tagName` e `drawFallen` passam a medir pela altura do desenho.
- Conferir a fileira de cima do board: a cabeça entra na área do casco (`fitBox`, `drawHull`).
- Monstro alto vira para o herói por espelho, com `drawTurned`, como a Mula já faz.

### Direção e animação em jogo

- Cada herói ganha `face` (frente, costas, esquerda, direita), atualizado no passo (`combat.js`, onde o herói
  anda) e ao mirar ou atacar. Na dupla, a direção do parceiro é deduzida no próprio aparelho, pela mudança de
  posição e pelos efeitos recebidos; conferir o que `duo-sync.js` leva.
- O movimento entra na fila de efeitos que já existe (`fx` e `FX` em `render.js`) como um efeito novo ligado ao
  boneco; `drawU` escolhe a pose por ele. O `lunge` continua para os monstros.
- O ataque básico já é assíncrono (`combat.js`, trecho que usa `strikeFrom` e `await sleep`). Entra uma espera
  única antes do dano: toca o movimento, solta o projétil no quadro certo (`launch` e `fly` em `shots.js`) e
  aplica o dano no impacto. O uso de carta ganha a mesma espera, com o movimento da arma ou o de conjurar.
- Os sons de golpe que já existem passam a tocar no quadro do impacto. Nenhum som novo.
- A espera usa o mesmo `sleep` de `util.js`, para o simulador de balanceamento não ficar mais lento.
- Opção "Animações" no menu (`screens/menu.js`), guardada no aparelho como a escolha do som (`sound.js`).
  `calm()` (menos movimento do sistema) desliga respiração, passo e ataque; a direção continua valendo.

### Vila, telas e cenas

- **`public/js/vila.js`**: `SIZE = 16` vira tamanho por ator; `faceOf` devolve desenhos altos; o herói usa direção
  e passo no lugar do `bob`. Os amigos (`bard`, `assassin`, `ladino`) usam a arte nova.
- **Telas** que mostram o herói: `screens/title.js`, `ranking.js`, `equip.js`, `pc.js`, `duo.js`. Ajustar o
  tamanho das telas de desenho e o CSS de cada uma.
- **Cenas:** `screens/cutscene.js` (`cast`) e os roteiros de `tools/cenas`. Rever as 28 no ateliê e ajustar a
  posição de quem encaixar mal.

### Ateliê (`tools/atelie`)

- Página nova de bonecos: classe × vista × arma × movimento, tocando na velocidade do jogo e em câmera lenta, no
  piso do navio, no da ilha e no chão da vila, ao lado de um monstro.
- "Em validação" (`validacao.js`) e a bancada "Criar sprite" passam a aceitar 16×24 e 24×32.
- Cenas novas em `cena.js` para ver o board e a vila com bonecos altos no celular.

### Testes, PWA e documentos

- `test/game-data.test.ts`: hoje exige 16×16 para todos menos a Fênix; passa a ter a lista dos altos e o Capitão.
- Testes novos, sem tela: toda classe tem as camadas das três vistas no tamanho certo; todo tipo de arma tem
  ataque nas três vistas, com quadro de impacto; as 240 armas montam na mão em todas as vistas; os 57 arcos
  ficam sem corda no desenho.
- `public/sw.js`: arquivos novos na lista e `VERSION` sobe a cada fase.
- Documentos: `docs/requirements.md`, `docs/architecture.md`, `docs/plano-desenvolvimento.md` e o
  `README.md` do ateliê.

## Fases

Cada fase termina com: aprovação no ateliê, entrada no jogo, verificação e os comandos de commit para o autor.

1. **Herói parado.** Corpo base nas três vistas com luz e sombra, cabeça das seis classes, camadas de
   equipamento, arma parada na mão para cada tipo e vista. No jogo: bonecos presos pelos pés, ordem por fileira,
   barras novas, direção do herói, vila, telas e cenas.
2. **Andar e respirar**, nas três vistas, no board e na vila.
3. **Ataques do Arqueiro** (arco longo, arco curto, besta). Entram junto a espera do ataque, a opção de
   velocidade e o gesto de conjurar.
4. **Ataques do Guerreiro** (espada, machado, martelo, lança, escudo).
5. **Ataques do Mago** (cajado, varinha, orbe, grimório).
6. **Bardo, Assassino e Ladino** (alaúde e faca).
7. **Moradores da vila em 16×24** (Seu Oscar, Tião Bigorna, General Lisado, Setealém, mascate, mercador) e os
   pontos dos cenários que destoarem.
8. **Monstros que andam em pé e minichefes em 16×24.**
9. **CAPITÃO!! Vesbend em 24×32.**

## Verificação

- Testes sem banco, em duas metades em paralelo: `node --import tsx --test $(ls test/*.test.ts | grep -v integration)`;
  tipos com `npm run -s typecheck`. `npm test` não roda (grava no banco remoto).
- Simulador de balanceamento em amostra curta de Arcade e de História, para confirmar que a espera do ataque não
  mudou resultado nem tempo: `node tools/balanceamento/simular.mjs viagem arcade --passos N`.
- Ateliê em `PORT=3132 node tools/atelie/servidor.mjs`, telas em `http://127.0.0.1:3132/cena?...`. Nunca em
  `localhost:4173`.
- Navegador, de 375×553 a 2560×1440, com toque, mouse e teclado: luta com alvo ao norte do herói (sobreposição e
  barra), herói na fileira de cima, troca de alvo no X, carta em área (barras de quem apanhou), dupla, queda do
  herói, furtividade, gêmeo, lobo, vila (andar, falar, cama, baú), título, ranking, EQUIP e as 28 cenas.
- Simulador de iPhone: ligar só para o teste e desligar em seguida. Ver legibilidade do herói, das barras e a
  duração dos turnos com animação completa e rápida.

## Riscos

- **Turnos longos:** com várias cartas, 1 s por ação pesa. A opção rápida existe para isso; medir no celular na fase 3.
- **Dupla:** os dois aparelhos precisam tocar o mesmo movimento e esperar o mesmo tempo.
- **Custo no celular:** mais quadros por herói; depende do cache por vista e pose.
- **Leitura da barra:** inimigo sem barra até ser mirado é mudança de hábito; conferir jogando na fase 1.

## Fora deste plano

Repintura do board, ataque animado de monstro, sons novos, armaduras novas, resolução de 32 pixels e o
Encerramento.

## Ponto de parada

### Resumo para retomar (31/12/2026)

**Estado.** O plano está concluído e aprovado pelo autor. As nove fases estão no jogo, na branch `feat/beta0.1`, **sem commit**: quem
commita é o autor, com os comandos do fim deste resumo. PWA em `v49` (`public/sw.js` e `public/js/duo.js`). Os 119 testes sem banco e
a checagem de tipos passam. O ateliê (`PORT=3132 node tools/atelie/servidor.mjs`) mostra tudo em `/bonecos`.

**Por que foi feito.** O autor queria o herói com animações, segurando a arma, com vistas de lado e de costas, e os bonecos mais perto
da pintura da vila. Antes de começar ele pediu para avaliar ferramentas e tamanhos:

- **PixelLab e Pixel Engine (MCP):** descartados. Geram o boneco inteiro numa imagem só, e o herói do jogo é montado em camadas, com
  240 armas; o plano gratuito rende poucas animações por mês. O Pixel Engine gratuito serviria só como referência de movimento.
- **32×48 (casa de 32 pixels):** visto e descartado. De perto é mais bonito, mas obriga a refazer vila, board, monstros e armas, e no
  celular cada casa tem cerca de 4 mm.
- **Escolhido:** 16 de largura por 24 de altura, com o mesmo tamanho de pixel; a cabeça entra na casa de cima.

**Decisões do autor depois do plano** (valem como gosto dele nas próximas mudanças):

- A mão fecha no **cabo** da arma, não no meio do ícone; arma comprida é segurada mais acima.
- Todo **arco** é segurado no mesmo ponto, com o braço sempre igual e a **corda na frente do braço**; o enfeite do arco passa da mão.
- De **costas**, o golpe gira por fora do corpo; a arma não pode cruzar as costas.
- Personagem **humano** deve parecer com o herói (braços, pernas, proporção de tronco e pernas parecida), não um desenho antigo
  esticado. Por isso o Capitão, o Atirador Caolho e a Setealém foram redesenhados à mão, e General, Nayru, Luna e Midna tiveram a
  proporção refeita. A Setealém seguiu uma referência dele: chapéu de bruxa, cabelo ruivo, pele parda.
- Ataque na duração **completa** (até cerca de 1 s), com a opção de animações rápidas; barra de vida **só no alvo** e em quem acabou
  de apanhar, acima da cabeça; as **seis classes** completas, mesmo as três com cadeado.

**Onde está cada coisa** (tudo em `public/js`):

| Arquivo | O que tem |
|---|---|
| `art/hero-art.js` | Camadas do herói por vista, cabeça das seis classes, alaúde e faca como ícones |
| `art/hero-pose.js` | `montaHeroi`: monta o quadro pela vista e pela pose; `pegada` (cabo), `atira` (arcos e besta), `golpeia` (giro da arma) |
| `art/hero-anim.js` | `ATAQUES` (quadros, duração, impacto), `attackTiming`, `attackFrame`, opção de animações rápidas, `animOff` |
| `art/altos.js` | `ALTOS`: moradores, monstros de pé, minichefes (16×24) e Capitão (24×32); `ALTO_OLHA` |
| `art/canvas.js` | `heroFrame`, `drawHero`, `heroSprite` (retrato), `heroMove`, `heroAttackKind`, `TALL` |
| `art/hand.js` | `FRAME` (56×46, casa do herói em 20,22), `inHand`, `giraNaMao` |
| `render.js` | Ordem por fileira, `drawTall`, `headY`, barras de vida, efeito `golpe`, respiração por temporizador |
| `combat.js`, `skills.js` | `look` do herói, `lookAt`, `windUp` (espera do ataque), `useCard` (espera da carta) |
| `vila.js`, `screens/*` | Herói e moradores altos na vila e nas cenas; telas com o herói inteiro ou o retrato |

Fora do git, em `docs-local/visual/`: os estudos e `gera-altos.mjs`, que gera `art/altos.js` (planos de linhas e os três redesenhados).

**O que não foi conferido.** iPhone (nem simulado); dupla pela rede; uma carta jogada no navegador; 27 das 28 cenas; os lugares da
vila além do mercado e da casa da Setealém; as três classes com cadeado em jogo.

**O que ficou de fora ou em aberto** (só fazer se o autor pedir):

- Repintar o board no estilo da vila: plano próprio (decisão Q12).
- Ataque animado de monstro; sons novos; movimento para a arma de sempre de Guerreiro, Arqueiro e Mago; segundo tiro e contra-ataque.
- A opção de animações só existe no menu da viagem, não no da vila.
- Os outros desenhos altos continuam os de 16×16 esticados (o Canhoneiro é um canhão alto). Morte e aliados fantasmas usam o de 16×16.
- `docs/plano-desenvolvimento.md` não menciona este plano: estava com mudanças de outra sessão por commitar e não foi tocado.

**Commit pendente** (sem `docs/coop-p2p.md` nem `docs/plano-desenvolvimento.md`, que são de outra sessão):

```bash
git add docs/bonecos-16x24.md docs/architecture.md docs/requirements.md public/css/telas.css public/js/art/altos.js public/js/art/canvas.js public/js/art/hand.js public/js/art/hero-anim.js public/js/art/hero-art.js public/js/art/hero-pose.js public/js/art/sprites.js public/js/combat.js public/js/duo.js public/js/main.js public/js/render.js public/js/skills.js public/js/vila.js public/js/screens/cutscene.js public/js/screens/duo.js public/js/screens/equip.js public/js/screens/menu.js public/js/screens/pc.js public/js/screens/title.js public/js/screens/vila.js public/sw.js test/heroi.test.ts tools/atelie/bonecos.html tools/atelie/build.mjs tools/atelie/index.html tools/atelie/servidor.mjs tools/atelie/README.md
```

```bash
git commit -m 'feat(bonecos): herói de 16×24 animado, moradores e monstros altos'
```

### Fase a fase

**31/12/2026 — as nove fases estão feitas, no jogo e aprovadas pelo autor (as fases 7, 8 e 9 em lote, depois de uma revisão das artes). O plano está concluído; falta o autor jogar no celular.**

Fases 7, 8 e 9, o que entrou:

- **Desenhos:** `public/js/art/altos.js` (`ALTOS`): 6 moradores, 9 monstros que andam em pé e 6 minichefes em 16×24, e o CAPITÃO!!
  Vesbend em 24×32. Foram **gerados a partir dos desenhos de 16×16**, sem redesenho à mão: a cabeça ficou como era e o corpo ganhou
  linhas; o Capitão foi ampliado. O gerador está em `docs-local/visual/gera-altos.mjs` (fora do git). Retoque, só onde o autor pedir.
- **Revisão do autor (31/12/2026):** redesenhados à mão, no padrão do herói, o CAPITÃO!! Vesbend (humano, com braços e pernas, chapéu
  e casaca refeitos), o Atirador Caolho (cabeça inteira, tapa-olho, lenço e pistola de pirata) e a Setealém (chapéu de bruxa com faixa
  laranja, pele parda, cabelo ruivo, vestido roxo; referência enviada por ele). Proporções acertadas no General Lisado (pernas mais
  longas), na Nayru (pernas mais curtas, tronco e braço maiores) e na Luna e na Midna (pernas mais longas, braços mais curtos), com as
  versões XABLAU!! junto. O retrato de 16×16 dos três redesenhados (`SP.capitao`, `SP.atirador`, `SP.maga`, em `sprites.js`) passou a
  ser o busto do desenho novo.
- **O desenho de 16×16 continua em `sprites.js`** e segue sendo o retrato: janelas, falas, listas, painel dos dados, "Na mira".
- **Board** (`render.js`): `drawTall` desenha o corpo preso pelos pés e centrado na casa; o monstro vira para o lado do herói
  (`ALTO_OLHA` diz para que lado cada desenho olha); a barra de vida, os avisos e os estados sobem com a cabeça. O mercador da loja
  do navio também é alto. Sapo, fumaça da onça, fantasmas e estátuas continuam com o desenho de 16×16.
- **Vila** (`vila.js`): os moradores aparecem altos no cenário. **Cenas:** a Setealém aparece alta.
- **Ateliê:** cada um como era, como ficou e ao lado do herói; a praça com os moradores altos. **Teste:** tamanhos e letras de `ALTOS`.
- Não feito ou não conferido: iPhone; os cenários da vila não foram repintados (Q19: só o que destoar, com aprovação — olhei o
  mercado, onde o Seu Oscar e o Tião encaixaram bem; os outros lugares não foram vistos um a um); o Capitão passa 10 pixels para cada
  lado da casa dele e cobre parte de quem está encostado; a morte e os aliados fantasmas ainda usam o desenho de 16×16.

Fase 6, o que entrou:

- **Alaúde do Bardo** (0,84 s): segura o instrumento com as duas mãos, a mão de cima dedilha (`dedo`) e a nota sai na direção do alvo,
  subindo (`nota`). **Faca do Assassino e do Ladino** (0,48 s): recua e estoca rápido. Os dois usam o giro dos golpes (`golpeia`).
- `heroAttackKind` (em `canvas.js`): sem arma equipada, essas três classes usam o movimento da arma de sempre delas.
- **Ateliê:** "Bardo, Assassino e Ladino: ataques" em `/bonecos`. **Teste:** os três atacam nas três vistas sem sair do quadro.
- Não conferido em jogo: as três classes têm cadeado e não dá para escolhê-las; só foram vistas no ateliê.

Fase 5, o que entrou:

- **Ataques do Mago** em `ATAQUES`: cajado 0,94 s, varinha 0,63 s, orbe 0,9 s, grimório 0,9 s. Com isso as 240 armas do catálogo
  têm movimento de ataque.
- **Cajado e varinha** usam o mesmo giro dos golpes (`golpeia`): erguem, e ao apontar para o alvo acende um brilho na ponta
  (`ponta`), que é o ponto da arma mais distante da mão. A varinha é mais curta e mais rápida.
- **Orbe e grimório** ficam de frente, na mão: sobem (`flutua`); o orbe pulsa (`pulsa`) e avança (`empurra`); o grimório vira as
  páginas (`paginas`) enquanto a mão livre sobe com um brilho (`braco` e `brilho`, os mesmos do conjurar).
- **No jogo** nada mais mudou: `windUp` e `useCard` já esperam o impacto para qualquer tipo com movimento.
- **Ateliê:** "Mago: ataques" em `/bonecos`. **Teste:** as 240 armas atacam nas três vistas sem sair do quadro.
- Não feito ou não conferido: iPhone; carta em jogo; dupla pela rede; Mago sem arma equipada ataca como antes.

Fase 4, o que entrou:

- **Golpes do Guerreiro** em `ATAQUES` (`hero-anim.js`): espada 0,81 s, machado 0,92 s, martelo 1,06 s, lança 0,91 s, escudo 0,8 s.
  Cada quadro diz o ângulo do braço (`a`) e da arma (`w`) a partir da direção do alvo; a lança usa `r` (quanto o braço estica) e o
  martelo, `duas` (as duas mãos no cabo). O escudo só avança e recua (`empurra`).
- **Desenho** (`golpeia`, em `hero-pose.js`): o braço gira em volta do ombro e a arma é o ícone girado (`giraNaMao`), preso à mão
  pela pega. De lado o golpe pode descer até o chão; de frente ele para um pouco depois do alvo. De costas,
  o braço da arma é o da esquerda de quem olha e o giro vai por fora do corpo: começa para a esquerda e para baixo, sobe e termina
  apontando para cima, ao lado da cabeça (ajuste do autor: antes a arma cruzava as costas). O quadro do herói subiu para 56×46.
- **No jogo** nada mais mudou: `windUp` e `useCard` já esperam o impacto para qualquer tipo que tenha movimento. As cartas de ataque
  do Guerreiro passam a usar o golpe da arma equipada. O avanço de 0,2 s no acerto continua, somado ao golpe.
- **Ateliê:** "Guerreiro: ataques" em `/bonecos`. **Teste:** as 160 armas com movimento atacam nas três vistas sem sair do quadro.
- Não feito ou não conferido: iPhone; carta em jogo; dupla pela rede; Guerreiro sem arma equipada ataca como antes (a espada de
  sempre não é um ícone); de lado, o braço que golpeia é o mesmo que carrega o escudo.

Fase 3, o que entrou:

- **Dados dos ataques:** `public/js/art/hero-anim.js` (`ATAQUES`: quadros, duração e o quadro do impacto; `attackTiming`, `attackFrame`).
  Arco longo 1,0 s, arco curto 0,6 s, besta 0,8 s, conjurar 0,75 s na velocidade completa.
- **Desenho** (`hero-pose.js`, `pose: { ataque, q }`): a arma aponta para onde o herói olha. De lado, o arco fica de pé à frente; de
  frente, deitado, apontando para baixo; de costas, atrás do corpo, apontando para cima. A corda sai do desenho do arco e é traçada
  por código, em V quando puxada. A besta gira o próprio ícone (`giraNaMao`, em `hand.js`) e recua no disparo. Conjurar ergue o braço
  livre e acende um brilho. O quadro do herói subiu para 48×46 para a besta apontada para baixo caber.
- **Espera no combate:** `windUp` (em `combat.js`) toca o movimento pelo efeito `golpe` e espera o quadro do impacto antes do
  projétil sair; `useCard` (em `skills.js`) faz o mesmo antes do efeito da carta, com o turno em resolução. Carta que ataca (tem
  `shot` ou fala em ATQ) usa o movimento da arma; as outras, conjurar. Classe ainda sem movimento de arma ataca como antes.
- **Opção "Animações: completas / rápidas"** no menu da viagem; rápidas = 0,4 da duração. Guardada no aparelho.
- **Sem espera** com menos movimento ligado e fora do navegador (testes e simulador), para nada ficar mais lento.
- **Ateliê:** os ataques tocando em `/bonecos`. **Teste:** os 80 arcos e bestas disparam nas três vistas sem sair do quadro.
- Não feito ou não conferido: iPhone; carta em jogo (só o ataque básico foi visto no navegador); dupla pela rede; o segundo tiro e o
  contra-ataque não têm movimento; o menu da vila não tem a opção; na vista de frente o arco deitado cobre o tronco.

Fase 2, o que entrou:

- **Respirar:** parado, o tronco, a cabeça, os braços e a arma descem 1 pixel e voltam, a cada 0,8 s (`BREATH_MS`).
- **Andar:** quatro quadros de 0,11 s (`STEP_MS`). De frente e de costas, as pernas sobem uma de cada vez; de lado, alternam
  abertas e juntas (`PERNAS_JUNTAS`, em `hero-art.js`). O tronco desce quando o peso está nos dois pés.
- **Onde fica:** `montaHeroi` recebe `pose: { resp }` ou `{ passo }`; `heroMove` (em `canvas.js`) escolhe o quadro pela hora.
  O board anda enquanto o herói desliza de uma casa para a outra e respira nas viradas de fôlego (um redesenho a cada 0,8 s,
  sem laço contínuo). Na vila, o passo substituiu o pulinho; os amigos respiram fora de compasso.
- **Menos movimento** (`prefers-reduced-motion`): sem respiração e sem passo.
- **Ateliê:** seção "Movimentos" em `/bonecos`, com câmera lenta. **Teste:** os quadros em `test/heroi.test.ts`.
- Não conferido: iPhone; em luta o deslize entre casas é curto, então aparecem só um ou dois quadros do passo.

Fase 1:

O que entrou no jogo:

- **Arte e montagem:** `public/js/art/hero-art.js` (camadas, cabeça das seis classes, alaúde e faca como ícones) e
  `hero-pose.js` (montagem por pose). `canvas.js` monta o herói por eles; `FRAME` (em `hand.js`) passou a 48×42, com a
  casa do herói em (16, 22). Sem arma equipada, Guerreiro, Arqueiro e Mago seguram a arma de sempre de antes.
- **Pegada (ajustes do autor, 31/12/2026):** a mão fecha no cabo, que o código acha no próprio ícone (`pegada`, em
  `hero-pose.js`); arma comprida é segurada mais acima. Todo arco é segurado no mesmo ponto, 5 pixels à frente da corda,
  com o braço sempre igual e a corda passando na frente dele; o enfeite de cada arco passa da mão.
- **Direção:** `look` no herói, gravado no passo (`step`), no ataque (`duel`), na carta com dano (`skillDmg`) e na troca de
  alvo (`nextTarget`). É só desenho: `G.face`, que é regra, não mudou. Na vila vale `V.face`.
- **Board:** bonecos desenhados por fileira; barra de vida acima da cabeça, só no alvo e em quem perdeu vida há menos de
  1,5 s (medido em `render.js`, por aparelho); lobo, aliados e parceiro com a barra azul sempre.
- **Vila, telas e cenas:** herói e amigos altos na vila e nas cenas; EQUIP e a bancada com o herói inteiro; título com o
  herói inteiro no carrossel; retrato de 16×16 (`heroSprite`) no ranking, no painel dos dados, nas falas, no PC e na dupla.
- **Ateliê:** página `/bonecos`; `build.mjs` leva os arquivos novos para o pacote do catálogo.
- **Testes:** `test/heroi.test.ts` (camadas, quadro e as 240 armas cabendo nas três vistas).

O que não foi feito ou conferido nesta fase:

- Não foi visto no iPhone (nem simulado nem de verdade).
- Dupla em dois aparelhos: a direção viaja com a unidade, mas a barra de quem apanhou é medida em cada aparelho e não
  foi testada pela rede.
- As 28 cenas: conferi a do porto; as outras usam a mesma âncora (os pés), mas não foram vistas uma a uma.
- Os inimigos e os moradores continuam em 16×16 (fases 7 a 9). O catálogo do ateliê ainda mostra as camadas antigas do herói.
- `docs/plano-desenvolvimento.md` não foi atualizado: estava com mudanças de outra sessão por commitar.
