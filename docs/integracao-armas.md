# Integração das armas: levantamento

Levantamento feito em 28/12/2026, sobre o commit `30f06a4` e o catálogo `tools/atelie/armas.js`. **A onda 1 está no jogo** (ver "Onda 1", no fim); as ondas 2 e 3, não. As seções 1 a 5 descrevem o jogo de antes dela.

São 240 armas: 120 comuns e intermediárias, que só têm atributos, e 120 fortes e épicas, que têm efeito próprio (108 novas e 12 que já estão no jogo).

## Ponto de retomada (28/12/2026, fim da onda 1)

**Quem continuar começa por aqui.** Leia esta seção, "Decisões" e "Onda 1"; o resto é consulta.

### Onde paramos
- **Feito:** catálogo de 240 armas aprovado pelo autor (nomes, atributos, efeitos, ícones e desenho na mão); onda 1 no jogo, com 150 armas novas e efeito nas 60 fortes; medição, ajuste de números e documentos.
- **Conferido:** 97 testes sem banco passando, tipos sem erro, telas vistas no navegador em 320, 390, 1280 e 1440 de largura.
- **Sem commit:** toda a onda 1, sobre o `30f06a4`. O commit é do autor. Antes de começar a onda 2, confira com `git status` se ele já commitou.
- **Não conferido:** celular de verdade, uma viagem inteira jogada por gente, e o retorno do autor sobre a onda 1.

### Como continuar: onda 2 (42 épicas)
1. **Separar as ondas no exportador.** Hoje `NO_JOGO`, em `tools/atelie/exporta-armas.mjs`, filtra por faixa, e as épicas se dividem em duas ondas: precisa filtrar por arma. O Arco Fantasma do CAPITÃO!! ganha efeito nesta onda; o Sabre e o Cajado Fantasma, na terceira.
2. **Programar por mecanismo**, na ordem abaixo, em `public/js/weapons.js`, cada arma com um caso em `test/armas-em-jogo.mjs` (o teste passa a exigir as épicas da onda).
3. **Telas:** mira e prévia do ataque básico novo (`attackCells`, `tgt`), etiquetas dos contadores (`weaponEffects`).
4. **Medir** (`--faixa epico --espaco w --classe ...`), com alvo de até uma vez e meia a média das épicas de hoje (régua: 19,9 pontos). Depois, a viagem inteira.
5. **Atualizar** testes de contagem, `regras-de-combate.md`, `requirements.md`, guia 2 e a `VERSION` do `sw.js`.

| Mecanismo | Armas (id) |
|---|---|
| Forma do ataque básico (11) | volta, faroleterno, ancoranavio, canhao, pararaios, chuvadeferro, arcofantasma, dragaomarinho, avalanche, siamesa, furacao |
| Estado que acumula ou não acaba (6) | lampreia, hemorragia, proibido, rainhagelo, infernoliquido, setemares |
| Contador na sala ou no turno (7) | sino, megalodonte, obcecado, tita, fimdomundo, frioabsoluto, tempestadeorbe |
| Contador salvo por andar (2) | ultimaonda, cacadareal. Guardar em `G.h`, que já vai para a viagem salva, como o `reef` da Espada de Coral Vivo |
| Dados (2) | apostador, juizo |
| Mover inimigos (4) | leviata, reidosmares, krakengelo, buraconegro |
| Explosão na morte (2) | vulcao, inverno |
| Defesa e cura (5) | maresanta, ultimovoto, cofre, semfim, santoafogado |
| Regra própria (3) | lobisomem, aranha, medusa |

**Perguntar ao autor antes:** quando o ataque básico acerta vários, quem contra-ataca? ➡️ Só o alvo principal.

### Como continuar: onda 3 (18 épicas)
Rodada de perguntas antes do código. A lista está na seção 4, por sistema.

### Ajustes pendentes nos itens

| Ajuste | Situação |
|---|---|
| Som próprio de veneno e de raio | Usam os de sangramento e de dano. Som novo passa pelo ouvido do autor (guia 6) |
| Projétil das bestas | Ainda disparam flecha. O virote é desenho novo: passa pelo ateliê |
| Projétil do Guerreiro com alcance | `basicShot` só conhece o Arpão de Baleeiro, pelo nome. Remo do Barqueiro, Arpão do Obcecado e Tridente do Rei dos Mares saem com o corte comum |
| Épicas do jogo | Continua uma por classe, a do Vesbend, até a onda 2. Por isso o sorteio do épico ainda não se nota, nem no Vesbend nem na forja |
| Força das épicas | Nunca medida. Os números do catálogo são ponto de partida |
| Armas de dobrões e de movimento | O simulador não as avalia: julgar jogando (Vara de Pescar, Esfregão, Cardápio, Escudo do Agiota, Gancho de Amarração) |
| Comuns do Guerreiro | Ainda abaixo das outras classes (1,4 contra 2,0 e 2,2). Rever depois de jogar |
| Arqueiro no Arco 2 | Passa em 43% das vezes, perto do piso de 40%. Já era assim antes das armas |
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
