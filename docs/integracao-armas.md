# Integração das armas: levantamento

Levantamento feito em 28/12/2026, sobre o commit `30f06a4` e o catálogo `tools/atelie/armas.js`. **As ondas 1 e 2 estão no jogo** (ver o fim do documento); a onda 3, não. As seções 1 a 5 descrevem o jogo de antes dela.

São 240 armas: 120 comuns e intermediárias, que só têm atributos, e 120 fortes e épicas, que têm efeito próprio (108 novas e 12 que já estão no jogo).

## Ponto de retomada (28/12/2026, fim da onda 2)

**Quem continuar começa por aqui.** Leia esta seção, "Decisões" e "Onda 2"; o resto é consulta.

### Onde paramos
- **Feito:** catálogo de 240 armas aprovado; onda 1 (150 armas) no commit `2915032`; onda 2 no jogo, com as 42 épicas que não pedem sistema próprio. São 224 armas no jogo.
- **Conferido:** testes sem banco passando, um caso para cada arma com efeito; as formas novas de ataque vistas no navegador em 390 de largura.
- **Sem commit:** a onda 2. O commit é do autor: confira com `git status`.
- **Não conferido:** celular de verdade, uma viagem inteira jogada por gente, e o retorno do autor sobre as duas ondas.

### Como continuar: onda 3 (18 épicas)
Rodada de perguntas antes do código. A lista está na seção 4, por sistema. Quem entra no jogo é decidido por `ONDA_3`, em `tools/atelie/exporta-armas.mjs`: tirar o nome curto dali leva a arma ao jogo, e o teste passa a exigir um caso para ela. O Sabre e o Cajado Fantasma já estão no jogo, sem o efeito.

### Ajustes pendentes nos itens

| Ajuste | Situação |
|---|---|
| Som próprio de veneno e de raio | Usam os de sangramento e de dano. Som novo passa pelo ouvido do autor (guia 6). O sino, o canhão e a onda do Tridente também saem com sons que já existiam |
| Projétil das bestas | Ainda disparam flecha. O virote é desenho novo: passa pelo ateliê |
| Projétil do Remo do Barqueiro | Sai com o corte comum. As outras armas de alcance do Guerreiro já usam arpão, machado, bala de canhão ou flecha dourada, desenhos que já estavam no jogo |
| Armas de dobrões e de movimento | O simulador não as avalia: julgar jogando (Vara de Pescar, Esfregão, Cardápio, Escudo do Agiota, Gancho de Amarração) |
| Épicas que o jogador automático não sabe usar | Grimório Proibido, Orbe do Inferno Líquido, Varinha do Frio Absoluto e Besta do Caça-Leviatãs dependem de montar a jogada; a nota delas é um piso |
| Comuns do Guerreiro | Ainda abaixo das outras classes (1,4 contra 2,0 e 2,2). Rever depois de jogar |
| Estados em todo golpe | Vigiar Emboscada e Frio Cortante, que ficam quase sempre ligados com essas armas |
| Régua do simulador | `referencia.json` é de 24/12/2026, anterior às armas. Regravar (`--gravar`) só com o ok do autor |
| Arma cobrindo o inimigo à direita | Aceito por enquanto. Alternativa: desenhar o inimigo por cima. Esperando o autor ver em jogo |
| Machado do Saqueador | Na mão, a bolsinha fica perto do ombro. Dá para tirá-la só na mão, se incomodar |
| Desenhos que sobraram | `HERO_GEAR.arco0` a `arco2`, `cajado0` e `cajado1`, `HERO_WEAPONS.heavy` e as cores de arcos e cajados em `ITEM_LOOK` não aparecem mais no jogo. Limpeza opcional; mexe no ateliê e nos testes |
| Armaduras | São só 2 por faixa e por classe, contra 20 armas, e repetem cedo. O autor não pediu mais: só anotado |

## 1. Regras de hoje que não aguentam as armas

| Regra de hoje | Onde | O problema |
|---|---|---|
| Crítico só com 20 num D20 | `dice.js`, `rollAttack` | O D20 só vem no terceiro Vesbend vencido, no andar 16 do Arcade, e no História nunca. O Cutelo do Capitão e o Martelo do Apostador não funcionariam em quase nenhuma viagem |
| O lento de 1 turno acaba no fim da fase inimiga | `ai.js`, fim de `enemyTurn` | Até o nível 10 há um ataque básico por turno. "Se já estava lento" quase nunca acontece: atinge Arco de Rede de Pesca, Machado de Iceberg, Machado do Inverno Eterno e, sem carta de gelo, Varinha de Pingente de Gelo |
| Alcance maior que 1 faz o herói ser "à distância" | `combat.js`, `isRanged` | Um Guerreiro com +1 de alcance passa a rolar um dado só, com −1, contra quem está encostado, e foge pior. Já acontece com o Arpão de Baleeiro, o Sabre Fantasma e o Olho da Tempestade; pegaria também Remo do Barqueiro, Arpão do Obcecado e Tridente do Rei dos Mares |
| Queimadura e sangramento não acumulam | `status.js`, `applyState` | Arco da Hemorragia, Grimório Proibido e todo veneno precisam somar |
| O Escudo Arcano zera todo o escudo no fim da fase inimiga | `ai.js`, `G.pb.ward` | Apagaria também o escudo que veio da arma |
| O item só soma números no herói (`app`) | `screens/shop.js` | Não há lugar para um efeito, nem para os oito atributos novos |
| O ataque básico acerta um alvo só | `combat.js`, `tgt`, `heroBasic`, `attackCells` | 11 épicas mudam a forma do ataque: linha, leque, três casas, área, corrente ou segundo alvo. A mira, a prévia e o contra-ataque precisam acompanhar |
| O alcance das cartas está escrito em vários lugares | `cards/*.js` (`lineTarget(4)`, `charge(4)`, `onTarget(4, …)`) | "+1 de alcance nas cartas" (Tubarão-Martelo, Cajado de Narval, Mapa Estelar) falharia na prévia ou no uso |
| A cura é feita em oito pontos separados | `combat.js`, `effects.js`, `cards/kit.js` | "Toda cura fere", "a cura que sobra vira escudo" e "a cura vale para o lobo" pedem um ponto só |
| O Vesbend entrega o primeiro épico da lista | `loot.js`, `grantBossReward` | Com 20 épicas, sairia sempre a mesma |
| O sorteio escolhe entre todos os itens da faixa | `story/loot.js`, `rollItem`; `loot.js`, `rollStrongItem` | As armas passariam de 27% para 71% dos iniciais e fortes, e quase não viriam armaduras, amuletos e botas. A forja já sorteia primeiro o espaço do corpo |
| O único aliado possível é o lobo (`G.pet`) | `pet.js`, `state.js`, `ai.js` | Fantasma, lobos espectrais, gêmeo de gelo e sol precisam de uma lista de aliados |
| O inimigo só ataca o herói ou o lobo | `ai.js`, `petTargetFor` | O Arco da Sereia faz um inimigo atacar outro |
| O fim automático do turno olha a mana | `combat.js`, `turnOpen` | Com a Adaga do Pacto, sempre sobraria carta para pagar com vida, e o turno nunca acabaria sozinho |
| O desenho da arma do Guerreiro é escolhido pelo nome | `art/canvas.js` | Qualquer nome com "Faca" ou "Cutelo" pega o desenho antigo: o Cutelo de Peixaria sairia errado |
| O item salvo leva uma cópia dos números | `save.js`, `story/run.js` | Cutelo do Capitão, Espada de Coral Vivo, Arco de Costela, Cajado do Trovão e Cajado do Abismo mudam de número: viagens salvas precisam ser acertadas, como em `dropManaGear` |

## 2. Regras novas

1. **Atributos novos (8).** Somados ao herói como os de hoje, por `m`:
   - `carta`: entra no dano da carta, por alvo.
   - `contra`: entra depois de o contra-ataque ser dividido por dois, para não valer metade.
   - `abre`: no primeiro golpe da sala que acerta (básico ou carta), só no primeiro alvo.
   - `ferido`: a vida do alvo é olhada antes do golpe. `perto`: distância 1.
   - `escudo`: ao entrar numa sala com inimigos. `limpa`: depois da cura de sala, dentro do máximo.
   - `ouro`: somado antes do bônus em porcentagem da carta de equipamento.
2. **Efeito da arma por eventos.** Um módulo só (`weapons.js`), com funções ligadas a momentos do combate: entrou na sala, começou o turno, vai atacar, acertou, contra-atacou, usou carta, pôs estado, curou, ganhou escudo, levou golpe, abateu, fim do turno, fim da fase inimiga, limpou a sala. O jogo procura o efeito pelo nome da arma, e não pela cópia salva.
3. **Efeito não puxa efeito.** Dano causado por efeito de arma (raio, explosão, estilhaço, espinho) é direto, sem dado nem armadura, e não conta como golpe. A exceção é a morte: ela sempre avisa a arma, para a Reação em Cadeia funcionar.
4. **Veneno:** dano por rodada que soma a cada aplicação, até o limite da arma. Ignora armadura, vale em chefes e conta como estado negativo.
5. **Raio:** salta para outro inimigo a até 2 casas; nunca volta para quem já levou.
6. **Dois escudos:** o do turno (Escudo Arcano) e o da sala (armas e Escudo da Fé). O do turno é gasto primeiro.
7. **Contadores.** Por turno, por sala e por andar. Os por andar e os que atravessam salas vão para a viagem salva: Recife (Espada de Coral Vivo), Troféus (Arco da Caçada Real) e Recusa a Morrer (Machado da Última Onda). Tirar a arma perde o bônus.
8. **Chefes e guardiões:** seguem a regra de hoje (`tough`): não ficam cegos, atordoados, presos nem congelados. Também não são empurrados, puxados, transformados nem executados. A Fênix e a Luna fora do tabuleiro não são alvo de nada.
9. **"Por andar" no História:** recarrega como a Pena da Fênix, no descanso e no andar (ou arco) novo.

## 3. Marcadores das cartas

Hoje nenhuma carta diz o elemento nem o tipo. Entram dois campos em `data/cards.js`: `el` (elemento) e `dano` (`um` ou `area`).

| Elemento | Cartas |
|---|---|
| Fogo (11) | Todas as do Mago de Fogo: Bola de Fogo, Faísca, Rastro de Chamas, Atiçar, Explosão de Chamas, Propagar, Parede de Fogo, Chama Viva, Manto de Chamas, Detonar, Meteoro |
| Gelo (11) | Todas as do Mago de Gelo: Lança de Gelo, Estilhaço de Gelo, Toque Gélido, Armadura de Gelo, Frio Profundo, Prisão de Gelo, Lança Glacial, Nevasca, Estilhaçar, Cristalizar, Zero Absoluto |
| Sagrado (7) | Oração, Punição Divina, Escudo da Fé, Onda Sagrada, Fé Inabalável, Consagrar o Chão, Martelo da Justiça |
| Arcano (5) | Míssil Arcano, Escudo Arcano, Piscar, Meditar, Explosão Arcana |
| Sangue (5) | Sede de Sangue, Sacrifício, Cravar o Machado, Flecha Sangrenta, Armadilha de Espinhos |
| Sem elemento (42) | As outras. Veneno e raio não têm carta: só armas |

| Tipo | Cartas |
|---|---|
| Dano num alvo (25) | Golpe Pesado, Investida, Arremesso de Machado, Cravar o Machado, Salto Selvagem, Decapitar, Tudo ou Nada, Golpe de Escudo, Punição Divina, Flecha Empurrão, Tiro Certeiro, Flecha Sangrenta, Ataque Coordenado, Tiro Incapacitante, Tiro Mortal, Flecha de Impacto, Míssil Arcano, Bola de Fogo, Faísca, Chama Viva, Lança de Gelo, Estilhaço de Gelo, Lança Glacial, Estilhaçar, Zero Absoluto |
| Dano em área (12) | Golpe Circular, Onda Sagrada, Martelo da Justiça, Flecha Perfurante, Chuva de Flechas, Tiro em Leque, Flecha Explosiva, Tempestade de Flechas, Explosão Arcana, Explosão de Chamas, Detonar, Meteoro |
| Dano indireto | Atiçar, as armadilhas, o chão em chamas ou consagrado e as cartas do lobo |

**Só quatro armas leem o elemento da carta:** Cajado de Brasa e Varinha de Pavio (fogo), Orbe do Mar Congelado (gelo) e Martelo da Capela Afundada (sagrado). Arcano e sangue ficam marcados, mas nenhuma arma os usa ainda.

## 4. O que cada grupo exige

**Base (120 armas):** os oito atributos novos. Comuns e intermediárias.

**Fortes (60):** marcadores das cartas, eventos, veneno, raio e escudo da sala. Nenhuma exige sistema novo além desses.

**Épicas sobre a mesma base (42):** acúmulo de estados, forma do ataque básico, contadores salvos e execução.
- Mudam a forma do ataque básico (11): Machado que Sempre Volta, Lança do Farol Eterno, Âncora do Navio Amaldiçoado, Canhão de Abordagem, Para-Raios, Arco da Chuva de Ferro, Arco Fantasma do CAPITÃO!!, Varinha do Dragão Marinho, Orbe da Avalanche, Besta Siamesa, Arco do Olho do Furacão.

**Épicas que pedem um sistema próprio (18)**

| Sistema | Armas |
|---|---|
| Aliados além do lobo | Sabre Fantasma do CAPITÃO!!, Arco da Alcateia, Orbe do Gêmeo de Gelo, Cajado do Sol Poente |
| Objetos vivos no chão | Arco da Planta Carnívora, Grimório da Era Glacial |
| Repetir uma carta | Espelho da Setealém, Livro em Branco, Cajado Fantasma do CAPITÃO!! |
| Tempo e golpes guardados | Cajado do Tempo Perdido, Arco do Tempo Parado, Besta de Doze Tiros, Besta-Relógio |
| Comportamento do inimigo | Arco da Sereia, Varinha da Setealém |
| Recurso, mira e vida dividida | Adaga do Pacto, Besta Lança-Armadilhas, Arco do Elo |

## 5. O que mais muda junto

- **Telas:** o efeito e os atributos novos em loja, venda, equipamentos, aviso de item, recompensa do chefe, forja, baú e teste de builds (`mdesc`). Nos seletores do teste de builds, a lista de armas passa de 11 para 80. Etiquetas para veneno, contadores e bônus ativos (`heroEffects`).
- **Arte:** a arma na mão sai do ícone (`public/js/art/hand.js`), então a escolha por nome deixa de existir. O desenho do herói passa de 16×16 para um quadro de 32×24, porque a arma sai da casa: mudam `heroSprite` e quem o desenha (`render.js`, `vila.js`, `screens/pc.js`, `screens/vila.js`, `screens/cutscene.js`, `screens/title.js` e `screens/ranking.js`). Projétil do ataque básico conforme a arma (`basicShot`), ao menos virote para a besta.
- **Som:** veneno, raio, explosão e os avisos das épicas, pela regra do guia 6.
- **Dados:** exportação própria do catálogo para o jogo, cerca de 39 KB comprimidos, com entrada no `sw.js`.
- **Simulador:** o jogador automático usa as funções do jogo, então a maioria dos efeitos passa a contar sozinha. Precisa aprender a escolher com forma de ataque nova, golpe guardado e carta paga com vida. As notas de referência são refeitas.
- **Balanceamento a vigiar:** a Emboscada do Patrulheiro (+3 em quem tem estado negativo) fica quase sempre ligada com armas que põem estado em todo golpe; o mesmo com o Frio Cortante.
- **Testes e documentos:** contagem de armas por faixa, regras de faixa, `regras-de-combate.md`, `requirements.md` e o guia 2.

## Rodada 1 de perguntas (28/12/2026): respondida

A resposta "sim" aceita a recomendação.

| Nº | Pergunta | Recomendação | Resposta do autor |
|---|---|---|---|
| Q1 | **Revisão das armas:** integrar tudo ou só o que ele aprovar? | Só o aprovado, por onda. A base não depende da revisão; as armas de cada onda são revistas antes de ela entrar | Resolvida: ele aprovou todas em 28/12/2026 |
| Q2 | **Ondas:** em que ordem entram as 240? | Três entregas jogáveis: (1) base, 120 comuns e intermediárias e 60 fortes; (2) 42 épicas que usam a mesma base; (3) 18 épicas com sistema próprio | Sim, 28/12/2026 |
| Q3 | **Crítico:** como essas armas funcionam sem o D20? | A regra geral não muda. No Cutelo do Capitão e no Martelo do Apostador, tirar dois números iguais também é crítico, com qualquer dado (cerca de 14% por golpe do Cutelo no D6). A Besta do Juízo Final força o crítico e já funciona | Sim, 28/12/2026 |
| Q4 | **Lento das armas:** aumentar a duração? | Sim, para 2 turnos em toda arma cujo ataque básico deixa lento | Sim, 28/12/2026 |
| Q5 | **Alcance do Guerreiro:** com +1 de alcance ele continua corpo a corpo? | Sim. Perde a punição de atirador e ganha só a casa a mais. Fortalece também as armas de alcance que ele já tem | Sim, 28/12/2026 |
| Q6 | **"+N de dano das cartas":** como conta em área e em dano indireto? | Cheio nas cartas de um alvo; metade, arredondada para cima, por alvo nas de área. Armadilhas, lobo e Atiçar não ganham, a menos que a arma diga | Sim, 28/12/2026 |
| Q7 | **Marcadores:** a divisão por elemento vale, e aparece para o jogador? | Sim, com um símbolo pequeno do elemento na carta. A Flecha Explosiva fica sem elemento, porque não queima | Sim, 28/12/2026 |
| Q8 | **Sorteio:** mudar como os itens caem? | Sim. Primeiro o espaço do corpo, depois a peça, como a forja já faz. O épico do Vesbend é sorteado entre os que o jogador não tem | Sim, 28/12/2026 |
| Q9 | **Subclasse:** pode cair arma feita para a outra subclasse? | Depois da escolha da subclasse, não: só as dela e as de qualquer uma. Antes disso, e na forja, tudo pode sair | Sim, 28/12/2026 |
| Q10 | **Força:** quanto dá para ajustar sem perguntar ao medir? | Números, sem perguntar; efeitos, só com o ok dele. Alvo: comuns, intermediárias e fortes na média de hoje da faixa; épicas até uma vez e meia a média atual | Sim, 28/12/2026 |

**Vale assim, se ele não disser o contrário**
- Só o veneno, o Arco da Hemorragia e o Grimório Proibido acumulam; o resto só renova a duração.
- Efeito não puxa efeito: raio, explosão e espinho causam dano direto e não ativam a arma de novo. A Reação em Cadeia é a exceção.
- Dois escudos, o do turno e o da sala.
- "Uma vez por andar", no História, recarrega no descanso ou no arco novo.
- Viagens salvas com armas que mudam de número são acertadas sozinhas.

**Fica para uma rodada antes da onda 3:** as dúvidas das 18 épicas com sistema próprio, como quantos aliados cabem na sala.

## Decisões

- **28/12/2026, desenhos:** o autor analisou as armas e aprovou os ícones. As armas na mão do herói foram recusadas por não se parecerem com eles (o exemplo dele foi o Espadão Cego de Raiva, largo no ícone e fino no herói). Podem mudar a quantidade de pixels e a posição na mão. Refeitas no mesmo dia em `public/js/art/hand.js`: a arma na mão é o próprio ícone, na diagonal; o arco fica de pé; escudo, orbe e grimório ficam de frente, um pouco menores. A lâmina do machado, o fio do alfanje e os ganchos ficam virados para fora, não para a cabeça do herói (correção dele).
- **28/12/2026, aprovação:** todas as armas aprovadas: nomes, atributos, efeitos, ícones e o desenho na mão. Os números ainda podem mudar na medição (Q10).
- **28/12/2026, herói:** continua como está, em 16×16. Redesenhar as classes, com mais silhueta e os mesmos pixels, fica para depois de ver as armas no jogo.

## Onda 1: o que entrou (28/12/2026)

- **Armas:** as 150 comuns, intermediárias e fortes novas, e o efeito das 9 fortes que já existiam. `npm run atelie:armas` gera `public/js/data/weapon-list.js`; as épicas ficam de fora enquanto a faixa não estiver em `NO_JOGO`, no `exporta-armas.mjs`.
- **Efeitos:** todos em `public/js/weapons.js`, por momento do combate. `test/armas-em-jogo.mjs` joga cada uma das 60 fortes com os dados travados e acusa a que não tiver teste.
- **Regras:** as da seção 2, menos o acúmulo de sangramento e queimadura, a execução em área e os contadores por andar, que só as épicas usam.
- **Saves:** duas armas de antes mudaram de número e são acertadas ao abrir a viagem: Espada de Coral Vivo e Cajado do Abismo (cura ao abater de 2 para 1). O Cutelo do Capitão, o Arco de Costela e o Cajado do Trovão iam perder 1 de ATQ no catálogo; a medição mostrou que ficariam fracos, e eles mantiveram o +3 e ganharam o efeito.
- **Números ajustados depois de medir (Q10):** 34 comuns e intermediárias e 38 fortes, sempre para cima, menos o Arco de Gelo Fino (ATQ de +2 para +1). O catálogo já está com os valores novos.

| Ganho médio, em pontos de nota de classe | Guerreiro | Arqueiro | Mago | Régua de hoje (todos os itens) |
|---|---|---|---|---|
| Comuns | 1,4 | 2,0 | 2,2 | 2,3 |
| Intermediárias | 5,4 | 6,7 | 6,9 | 5,8 |
| Fortes | 7,7 | 8,4 | 8,9 | 9,1 |

  Medido com `npm run balancear -- referencia itens --faixa forte --espaco w --classe warrior --passos 40`. Margem de uns ±4 por arma. As armas do Guerreiro já rendiam menos antes: as três fortes dele tinham média 8,0, contra 9,5 do Arqueiro e 12,3 do Mago.
- **A viagem inteira não mudou de dificuldade** (História, 40 viagens por subclasse, passar de primeira, ±6): Arco 1 em 52% (46% antes) e Arco 2 em 54% (67% antes). A diferença do Arco 2 se concentrou no Arqueiro, e com mais 240 viagens dele por versão as duas empataram: 43% agora e 46% antes. O Arqueiro já era o mais fraco no Arco 2, perto do piso de 40% que o autor definiu.
- **O que o simulador não vê:** dobrões (Vara de Pescar, Esfregão, Cardápio, Escudo do Agiota...) e movimento (Gancho de Amarração). A nota delas é um piso.
- **Fica para a onda 2:** som próprio de veneno e de raio (hoje usam os de sangramento e de dano), que precisa do ouvido do autor; e o projétil de virote para as bestas, que ainda disparam flecha.

## Onda 2: o que entrou (28/12/2026)

- **Armas:** 41 épicas novas e o efeito do Arco Fantasma do CAPITÃO!!. Efeitos em `public/js/weapons.js`; a forma do ataque (linha, leque, três casas) em `public/js/attack-shape.js`.
- **Ataque que acerta vários:** uma rolagem de ataque vale para todos, e cada inimigo rola a própria defesa. Só o alvo principal contra-ataca. A mira vermelha marca todos os que serão atingidos.
- **Interpretações do texto**, para o autor corrigir se quiser:
  - "Metade do dano" em volta (Chuva de Ferro, Olho do Furacão, Teia) e o salto do Para-Raios partem do dano que o alvo principal levou, sem dado novo. Se o golpe erra, não acontecem.
  - "1× ATQ" de explosão, sino, estilhaço e batida na parede é direto, sem dado nem armadura.
  - Canhão: só nos turnos 2, 5, 8...; se o turno passar sem ataque, espera o próximo.
  - Leque do Dragão Marinho: 1, 3 e 5 casas de largura.
  - Besta do Caça-Leviatãs: o inimigo puxado não contra-ataca naquele golpe.
  - Cajado do Kraken: o tentáculo age sozinho no começo do turno.
  - Tridente: a onda não move chefes nem guardiões, e eles não levam a batida.
  - Troféus e a Recusa a Morrer ficam na viagem salva (`G.h.trophy` e `G.h.wave`) e zeram no andar ou arco novo; a Recusa volta também no descanso.
- **Números ajustados depois de medir (Q10):** 28 das 42 mudaram; o catálogo já está com os valores novos, e nenhum texto de efeito mudou. Desceram cinco, para caber no teto: Porta do Cofre Real, Sino dos Afogados, Machado que Sempre Volta, Arco do Lobisomem e Arco do Olho do Furacão. As outras 23 subiram, quase sempre em ATQ. Varinha do Frio Absoluto, Varinha do Dragão Marinho, Grimório Proibido e Grimório do Santo Afogado não tinham ATQ e ganharam, porque só com dano de carta ficavam no nível das intermediárias.
- **Força medida**, em pontos de nota de classe (régua das épicas de antes: 19,9; teto combinado: 30):

| Classe | Média | Mais fortes | Mais fracas |
|---|---|---|---|
| Guerreiro | 18,7 | Porta do Cofre Real 30,0; Machado que Sempre Volta 27,8; Sino dos Afogados 26,4 | Lança do Farol Eterno 13,4; Machado do Inverno Eterno 13,5 |
| Arqueiro | 19,1 | Arco do Lobisomem 29,6; Arco do Olho do Furacão 28,0; Arco do Nevoeiro Sem Fim 25,1 | Arco da Hemorragia 11,0; Besta do Caça-Leviatãs 14,0 |
| Mago | 19,5 | Cajado da Medusa 23,6; Cajado do Kraken Congelado 22,9; Vulcão Engarrafado 22,6 | Orbe do Inferno Líquido 15,4; Grimório Proibido 15,7 |

  Medido com `npm run balancear -- referencia itens --faixa epico --espaco w --classe warrior --passos 40`. Margem de uns ±4 por arma. Desde esta onda, arma de subclasse é medida só na subclasse dela. O Arco Fantasma não entra nas médias: vale 21 com o Caçador e 27 com o Patrulheiro.
- **A viagem inteira** (História, 100 viagens por subclasse, passar de primeira, ±10 por subclasse):

| | Bárbaro | Templário | Caçador | Patrulheiro | Mago de Fogo | Mago de Gelo |
|---|---|---|---|---|---|---|
| Arco 1 | 53% | 50% | 67% | 65% | 50% | 52% |
| Arco 2 | 56% | 58% | 56% | 46% | 46% | 44% |

  Todas acima do piso de 40%, e o Arco 2 fica em 51% na média. **O Mago é quem mais mudou:** antes da onda 2 passava o Arco 2 em 69% das vezes, porque o Vesbend sempre lhe dava o Cajado Fantasma (25,7 pontos); agora recebe uma épica sorteada. Se ele parecer fraco no Arco 2 ao jogar, o caminho é subir as épicas dele.
