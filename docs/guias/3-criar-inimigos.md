# Guia 3: criar mobs, minibosses e chefes

Leia antes `0-contexto-base.md` e, em `docs/regras-de-combate.md`, "Turno dos inimigos", "Minibosses" e "A Fênix".

## Os três tamanhos de inimigo

| | Mob | Miniboss | Chefe |
|---|---|---|---|
| Papel | dar volume e variedade à sala | uma mecânica que obriga a mudar de jeito | fechar o arco com várias mecânicas |
| Luta medida hoje (nº de turnos) | sala inteira em 3 a 5 | 4 a 9 | 7 a 18 |
| Mecânica própria | no máximo uma, simples | uma, com aviso | duas ou três, com fases |
| Dado | D4 ou D6 | D8 | D12 |
| Dobrões (`bounty`) | 1 ou 2 | 5 | 8 |
| Desenho | 16×16 | 16×16 | 16×16 ou 32×32 (4 casas) |
| Cena de entrada | não | sim | sim, com fala |

## Princípios

1. **Ideia antes de número.** Um inimigo é uma pergunta para o jogador: "você sai da linha?", "quem você mata primeiro?". Se ele só tem mais vida, não é inimigo novo.
2. **Golpe forte avisa um turno antes** e deixa saída a dois passos, porque o herói tem 2 de movimento. É a regra das XABLAU!!, com teste.
3. **O jogador precisa ler na tela** o que vem: marca no chão, ícone sobre o inimigo ou texto curto.
4. **Funciona nas três classes.** Imaginar a luta com Guerreiro (encosta), Arqueiro (foge) e Mago (pouca vida).
5. **Turno curto.** Sala com muitos inimigos de turno longo cansa no celular.
6. **Convive com o que existe:** estados, armadilhas, chão marcado, empurrão, invisibilidade e o lobo. Minibosses e chefes (`mini`, `boss`) já são imunes a atordoamento e a cego, e ficam lentos no lugar de presos ou congelados.
7. **Dentro da lore.** Navio amaldiçoado do CAPITÃO!! Vesbend, ilha em chamas da Feiticeira Minsay. Nomes em português, com humor pirata.

## Ficha de um inimigo

Dados em `public/js/data/foes.js` (`FOES`) e números em `public/js/config.js` (`CONFIG_FOES`, que é aplicado por cima):

| Campo | Significado |
|---|---|
| `n`, `s` | nome e chave do desenho em `SP` |
| `hp`, `atk` | vida e ataque do começo; crescem com o ponto do arco ou o andar |
| `mov`, `rng`, `die` | movimento, alcance (1 = corpo a corpo) e dado de ataque e defesa |
| `attacks`, `red` | ataques por turno (padrão 1) e redução de dano |
| `role` | `tank` avança primeiro; `flank` cerca pelo outro lado; `ranged` fica no alcance máximo |
| `bounty` | dobrões ao limpar a sala |
| `mini:1`, `kind` | é miniboss, e qual mecânica usa |
| `boss:1`, `size:2` | é chefe; ocupa 2×2 |
| `shot` | desenho do projétil, para quem atira |

**Como a força cresce:** mob do História usa `CONFIG_STORY` e `CONFIG_ARCS` (`hpAdd`, `atkAdd`); miniboss tem tabela própria em `CONFIG_MINI`, com `[começo, fim]` do arco; no Arcade, tudo sobe por andar ou por bloco (`CONFIG_ARCADE`).

## Onde encosta no código

**Mob simples, com um dos três papéis e sem mecânica nova**
1. `data/foes.js` e `CONFIG_FOES`.
2. Desenho em `art/sprites.js`.
3. Sorteio: no navio, `CONFIG_CREW` diz o peso, a chance e a partir de que ponto do arco cada um aparece (`crew-plan.js`). A ilha ainda tem três, com pesos 40/30/30, em `enemyPlan` (`map.js`) e `ISLE_FOE`, até a rodada dos monstros de lá.
   Habilidade própria: `kind` na ficha e o código em `crew.js`. O que tira movimento do herói entra no fôlego (`hex`).
4. `tools/atelie/build.mjs`, se o desenho for declarado fora de `const SP=` (acrescentar em `TRECHOS`).

**Miniboss**
1. Tudo acima, mais a tabela em `CONFIG_MINI`. `MINI_IDS` e `XABLAU_IDS` se montam sozinhos a partir de `mini` e `xablau`.
2. A mecânica em `ai.js`: siga o jato da Midna (golpe em linha), o mergulho da Luna (some e volta) ou os ataques em área (`areas.js` escolhe as casas em função pura; `ai.js` executa).
3. Aviso: `setWarn` em `ai.js` e o desenho dele em `render.js`.
4. O História usa **exatamente três** minibosses por arco, e há testes para isso. Uma quarta pede decisão sobre sorteio.
5. Cena de entrada: `data/cutscenes.js` (`mini-<id>`) e guia 5.

**Chefe**
1. O turno inteiro numa função própria em `ai.js`, como `fenixTurn`.
2. Fases e eventos fora do turno num arquivo próprio, como `fenix.js`.
3. Quem é o chefe do arco: `storyPlan` (`story/run.js`). No Arcade: `arcade-floors.js` e `CONFIG_ARCADE.bigBosses`.
4. O item épico que ele entrega: guia 2 e `loot.js`.

Parte pura (que casas, que números) vai em arquivo sem tela, com teste em `test/`.

## Passo a passo

1. **Entender o pedido:** tamanho, arco, lugar da viagem, tema.
2. **Propor de duas a três ideias**, cada uma com nome, a pergunta que faz ao jogador, a mecânica em uma frase, como avisa e como cada classe responde. Rodada de perguntas até fechar.
3. **Números de partida:** copiar a ficha do parente mais próximo da mesma etapa e mudar um eixo de cada vez.
4. **Desenho no ateliê**, em "Em validação" (guia 5). Esperar a aprovação.
5. **Código** da mecânica e do aviso, com teste da parte pura.
6. **Medir** e ajustar até a faixa combinada.
7. **Conferir no navegador:** uma cena em `tools/atelie/cena.js` que coloque o inimigo na frente do herói e uma linha em `TELAS` (`app.js`). Ver o aviso, o golpe e a morte, em 375 px de largura.
8. **Documentar:** `regras-de-combate.md` e a decisão no plano.

## A nota do inimigo

```bash
npm run balancear -- inimigo diabrete
```

O simulador põe **quatro** mobs iguais numa sala, ou a miniboss ou o chefe sozinhos, contra todas as classes daquele ponto da viagem. A nota compara com os inimigos do **mesmo tamanho e etapa**.

| Nota | Leitura |
|---|---|
| abaixo de 45 | mais fácil que os parentes |
| 45 a 55 | **ideal**: mesma ameaça |
| acima de 55 | mais perigoso que os parentes |

- Entre os mobs, 45 a 55 é a média dos três papéis: o Marujo e o Diabrete, frágeis, ficam perto de 41; a Craca, de 56. Compare o seu com o de mesmo papel.
- Vesbend e Fênix são os únicos chefes da etapa deles, então medem 50 por definição. Para um chefe novo, 50 quer dizer "tão duro quanto eles".

Olhe também as colunas de cada classe:
- **Vitórias** muito diferentes entre classes mostram um inimigo injusto com uma delas.
- **Turnos** fora da tabela do começo do guia: luta arrastada ou curta demais. O autor já achou curta uma luta de poucos turnos contra miniboss.
- **"sem fim"** significa que a sala passou de 60 turnos: o inimigo foge, é imune demais ou ficou preso.

Testar números sem mexer em arquivo:

```bash
npm run balancear -- inimigo nayru --ajuste "CONFIG_MINI.nayru.hp=[30,48]"
```

```bash
npm run balancear -- ver archer --etapa meio --prova chefe
```

**Limites que precisam ir no relatório**
- O jogador automático sai de casas marcadas, mas não entende mecânica nova: não quebra combo, não usa obstáculo para se esconder e não prevê o segundo golpe. Um inimigo cheio de truques sai mais perigoso na nota do que é para gente.
- O Selo da Fênix fica desligado na simulação.
- Mob é medido em grupo de iguais. No jogo, eles vêm misturados.
- Se a mecânica nova precisar que o herói faça algo para se salvar, ensine isso em `tools/balanceamento/jogador.mjs` (`casaBoa`) antes de confiar na nota.
- Um chefe ou miniboss que entra na régua não a muda sozinho: ver "A referência", no guia 1.

## O peso de um mob ao lado dos outros

`inimigo` mede quatro iguais. Para um mob com habilidade, compare salas: some-o a uma sala conhecida e veja quanto a mais ela custa. Um Marujo a mais custa 14 pontos de vida no fim do Arco 1; quem custa o dobro disso vale peso 2.

```bash
node tools/balanceamento/salas.mjs chefeNavio 100 marujo,craca,atirador marujo,craca,atirador,marujo marujo,craca,atirador,barril
```

## Entrega

Ficha completa, a mecânica em uma frase, nota com margem, tabela por classe, a tela no ateliê, o que não foi testado e os comandos de commit.
