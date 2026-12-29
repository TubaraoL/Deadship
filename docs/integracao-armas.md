# Integração das armas: levantamento

Levantamento feito em 28/12/2026, sobre o commit `30f06a4` e o catálogo `tools/atelie/armas.js`. **As três ondas estão no jogo** (ver o fim do documento). As seções 1 a 5 descrevem o jogo de antes dela.

São 240 armas: 120 comuns e intermediárias, que só têm atributos, e 120 fortes e épicas, que têm efeito próprio (108 novas e 12 que já estão no jogo).

## Ponto de retomada (29/12/2026, armas concluídas)

**Quem continuar começa por aqui.** Esta seção basta para seguir; "Onda 2", "Onda 3" e "Ajustes de números", no fim, explicam as decisões e as medidas.

### Onde paramos
- **Feito:** as 240 armas estão no jogo, 80 por classe, e as 120 fortes e épicas têm efeito e teste. Números ajustados, simulador ensinado, régua regravada e a rodada de seis perguntas toda aplicada. **Não há ajuste de arma pendente que dê para fazer sem o autor.**
- **Commits do autor:** tudo, até `a7115c1`. Eram 7 commits à frente do remoto, sem push: confira com `git status`.
- **Conferido:** 97 testes sem banco, tipos sem erro e os testes de cada arma; no navegador, em luta, a onda do Remo, o canhão e o inimigo por cima da arma.
- **Não conferido:** celular de verdade, os sons ouvidos numa luta, e uma viagem inteira jogada por gente com as épicas. O sino e a onda do Tridente só passaram pelos testes automáticos.
- **Outra sessão** trabalha nos monstros novos: `tools/atelie/validacao.js` é dela. Não mexer nem incluir em commit.

### Próximo passo: o autor joga e diz o que achou
**1. O que perguntar ou vigiar quando ele jogar**
- **Som:** se o do raio cansa com o Para-Raios e o Arco do Olho do Furacão, que o tocam quase todo golpe; se o sino e o canhão ficam altos demais no meio da luta; se o jato emprestado da Midna serve para a onda do Remo.
- **Armas que o simulador não avalia,** de dobrões e de movimento: Vara de Pescar, Esfregão, Cardápio, Escudo do Agiota, Gancho de Amarração.
- **Emboscada e Frio Cortante,** que ficam quase sempre ligados com armas que põem estado em todo golpe.
- **Chefes em grupo do Arcade:** nos andares 16 e 20 a medida é grosseira (3 ou 4 viagens), e os 32, 36 e 40, na ilha, não foram medidos.
- **Sabre Fantasma do CAPITÃO!!** sem bônus de ATQ: se ainda parece épico.

**2. De olho, se for mexer em dificuldade:** o Patrulheiro passa o Arco 2 em 43% (±11), o mais perto do piso de 40%; Porta do Cofre Real, Arco do Lobisomem e Arco do Nevoeiro Sem Fim encostam no teto de 30 pontos.

**3. Limpeza opcional, só se ele quiser:** `HERO_GEAR.arco0` a `arco2`, `cajado0` e `cajado1`, `HERO_WEAPONS.heavy` e as cores de arcos e cajados em `ITEM_LOOK` não aparecem mais no jogo. Mexe no ateliê e nos testes.

### Rodada de seis perguntas, respondida em 29/12/2026

| Pergunta | Resposta | Situação |
|---|---|---|
| Regravar a régua do simulador? | Sim | Feito: `referencia.json` de 29/12/2026 |
| Inimigo por cima da arma na mão? | Sim | Feito: `render.js` desenha aliados e herói antes dos inimigos |
| Tirar a bolsinha do Machado do Saqueador só na mão? | Sim | Feito: `SOLTA`, em `art/hand.js` |
| Projétil próprio para o Remo do Barqueiro? | Sim, com aprovação | Feito: ele escolheu a onda (`ondaRemo`, em `art/projectiles.js`). O som é emprestado: o jato da Midna, mais agudo e baixo |
| Sons próprios para o sino, o canhão e a onda do Tridente? | Sim, três ideias de cada | Feito: sino A (`sino-dobra`), canhão C (`abordagem-solta` e `abordagem-choca`) e onda A (`tridente-onda`) |
| Mais armaduras? | **Não agora: ele quer fazer mais para a frente** | Não propor de novo; ele puxa o assunto |

### Como mexer numa arma
1. Mudar em `tools/atelie/armas.js`; conferir com `node tools/atelie/confere-armas.mjs`; levar ao jogo com `npm run atelie:armas`.
2. Efeito em `public/js/weapons.js` (forma do ataque em `attack-shape.js`, aliados em `allies.js`), com um caso em `test/armas-em-jogo.mjs`.
3. Medir uma arma: `npm run balancear -- item "Nome da Arma" --passos 40` (uns 10 segundos). Medir a viagem: `npm run balancear -- viagem historia --classe fogo,gelo --passos 100`. Uma medição por vez: cada uma usa quase todos os núcleos.
4. Desenho novo entra em `DESENHOS`, no fim de `armas.js`, e som novo em `CANDIDATOS`, em `tools/atelie/sons.js`: só vão ao jogo depois do sim do autor.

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

## Rodada 2 de perguntas, onda 3 (28/12/2026): respondida em 29/12/2026

A resposta "sim" aceita a recomendação.

| Nº | Pergunta | Recomendação | Resposta do autor |
|---|---|---|---|
| Q1 | **Aliados, alvo:** os inimigos atacam fantasma, lobos espectrais, gêmeo e sol? | Só o fantasma e o gêmeo, que têm vida no texto; valem como o lobo (o inimigo vai em quem está mais perto). Lobos espectrais e sol não são atacados e somem pelo tempo | Sim, 29/12/2026 |
| Q2 | **Aliados, espaço:** eles ocupam casa? | Fantasma, lobos espectrais e gêmeo ocupam, e o herói troca de lugar com eles andando. O sol flutua: não ocupa nem bloqueia. O lobo do Caçador não conta no limite | Sim, 29/12/2026 |
| Q3 | **Gêmeo de Gelo:** ele anda? | Não. Surge ao lado do herói e fica ali; serve de isca e de segundo ponto de tiro. Se cair, só volta na próxima sala. A carta dele leva junto o lento e o congelar | Sim, 29/12/2026 |
| Q4 | **Planta carnívora:** bloqueia o caminho? | Não: é chão marcado. Cada planta morde cada inimigo uma vez por rodada. Até 3 na sala, e quem ela mata também vira planta | Sim, 29/12/2026 |
| Q5 | **Estátua:** como mirar nela? | Ela bloqueia passagem e tiro como um barril. A carta em linha a escolhe só quando o herói está virado para ela e não há inimigo antes. Chefe e guardião não viram estátua | Sim, 29/12/2026 |
| Q6 | **Cartas repetidas:** quais ficam de fora no Espelho e no Livro em Branco? | Só as que dão mana (Sacrifício e Meditar). No Espelho, o que não é dano, cura ou escudo acontece inteiro. Se o alvo morreu, a repetição procura outro; sem outro, se perde | Sim, 29/12/2026 |
| Q7 | **Cajado Fantasma, eco:** em quem ele cai? | No mesmo alvo, onde estiver, sem precisar de linha; se ele morreu, no mais próximo. Carta de área em volta do herói usa a posição nova dele | Sim, 29/12/2026 |
| Q8 | **Cajado do Tempo Perdido:** o que volta no turno extra? | Tudo, como num turno normal: mana, movimento, ataques e um turno de recarga. Os estados dos inimigos não contam esse turno. Turnos 4, 8 e 12 da sala | Sim, 29/12/2026 |
| Q9 | **Arco do Tempo Parado:** quando rola o dado e o que acontece se o alvo morrer antes? | O dado rola na queda, sem contra-ataque. Se o alvo morreu, a flecha cai no inimigo mais próximo. Alvo debaixo da terra ou no ar: ela espera ele voltar | Sim, 29/12/2026 |
| Q10 | **Besta de Doze Tiros:** os tiros guardados saem num golpe só? | Não: viram ataques básicos a mais, um por toque, com dado e contra-ataque normais. Zeram ao sair da sala | Sim, 29/12/2026 |
| Q11 | **Arco da Sereia:** e com um inimigo só na sala? | O canto não pega: senão ele nunca mais atacaria. Com outros, o encantado anda e ataca o mais próximo, sem contra-ataque, e o abate conta para o jogador | Sim, 29/12/2026 |
| Q12 | **Adaga do Pacto:** a carta paga com vida pode matar o herói? | Não: precisa sobrar 1 de vida. O primeiro toque mostra o preço em vida, e o turno acaba sozinho quando só resta carta paga assim | Sim, 29/12/2026 |
| Q13 | **Besta Lança-Armadilhas:** como escolher a casa? | Com a prévia aberta, o direcional (ou o mouse) move a mira em vez do herói, e ela já começa no inimigo mais próximo. O segundo toque dispara | Sim, 29/12/2026 |
| Q14 | **Desenhos:** o que é novo e o que reaproveita? | Fantasma, lobo espectral, gêmeo e estátua usam o desenho que já existe, com outra cor. Sol, planta, sapo e bomba são novos e passam pelo ateliê antes de entrar | Sim, 29/12/2026 |

**Vale assim, se ele não disser o contrário**
- Fantasma: age como o lobo, com o ATQ e o dado que tinha em vida, por 3 turnos. Aliado nenhum passa de uma sala para outra.
- Sapo: apanhar não desfaz o feitiço. Ele anda no máximo 1 casa, não ataca, não contra-ataca e não bloqueia o herói.
- Arco do Elo: a divisão é feita depois da armadura e do escudo, com a metade maior no herói. Com o lobo caído, o herói leva tudo. Só o dano do herói é dividido, não o do lobo.
- Besta-Relógio: se o alvo morrer antes, a bomba explode na casa onde ele caiu.
- Sabre e Cajado Fantasma: ganham o efeito e podem perder números, para caber no teto de 30 pontos.
- Repetição e eco não ativam a arma de novo.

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

## Onda 3: o que entrou (29/12/2026)

- **Armas:** as 18 épicas. Aliados em `public/js/allies.js`; repetição de carta (`replay`) e mira livre em `public/js/skills.js`; o resto em `weapons.js`.
- **Regras:** as respostas da Rodada 2. Detalhes que apareceram ao programar:
  - A planta morde no fim da fase inimiga: quem está ao lado dela ou passou ao lado no caminho.
  - Se o inimigo com bombas cai antes da hora, elas explodem na mesma hora, na casa dele.
  - Inimigo encantado que perdeu os companheiros antes de agir só perde o turno.
  - Livro em Branco: "a última carta" vale também para a do turno anterior, em recarga.
- **Números ajustados:** Sabre Fantasma (ATQ 3 para 2, cura 2 para 1) e Cajado Fantasma (ATQ 4 para 2), porque o efeito novo os levava a 31 e 35 pontos; subiram Adaga do Pacto, Espelho, Alcateia, Elo, Doze Tiros, Era Glacial, Livro em Branco e Varinha da Setealém.

| Força, em pontos | |
|---|---|
| Guerreiro | Sabre Fantasma 35 com o Bárbaro e 18 com o Templário; Espelho 12 e 16; Adaga do Pacto 13 |
| Arqueiro | Planta Carnívora 28; Lança-Armadilhas 26; Doze Tiros 15 e 21; Sereia 14 e 21; Tempo Parado 10 e 19; Besta-Relógio 17; Alcateia 17; Elo 13 |
| Mago | Cajado Fantasma 27 com Fogo e 31 com Gelo; Tempo Perdido 23 e 21; Sol Poente 21; Era Glacial 20; Gêmeo de Gelo 17; Livro em Branco 14 |

  Margem de uns ±4. Só o Sabre com o Bárbaro passa do teto de 30, e o Cajado com o Gelo encosta nele; na média das duas subclasses os dois cabem.

## Ajustes de números (29/12/2026)

Medidos antes e depois, sem mudar efeito nenhum.

- **Simulador:** com as três armas bem usadas, o Livro em Branco passou de 14 para 22 pontos e o Espelho com o Templário de 15 para 18. A Adaga do Pacto não mudou (14): pagar com vida só compensa em um turno a cada dez.
- **Magos:** 13 épicas ganharam ATQ (+1; +2 no Lampião do Fim do Mundo e no Orbe do Gêmeo de Gelo). A média foi de 19,5 para 21,4 pontos, e a mais forte é o Vulcão Engarrafado, com 27.
- **Épicas fracas:** Adaga do Pacto, Lança do Farol Eterno, Machado do Inverno Eterno, Espada do Último Voto e Martelo do Apostador ganharam +1 de ATQ; o Arco da Hemorragia e o Arco do Elo, +3. Todas ficaram entre 14 e 18.
- **Sabre Fantasma do CAPITÃO!!:** perdeu o ATQ (2 para 0) e ficou com cura 1, alcance e o fantasma. Com o Bárbaro foi de 35 para 29; com o Templário, de 18 para 14.
- **Comuns do Guerreiro:** medidas de novo, já estavam em 1,9, no alvo. Nada mudou. As de dobrões aparecem com 0, porque o simulador não vê ouro.
- **Chefes em grupo no Arcade:** cada miniboss traz 70% da vida quando são três chefes na sala e 45% quando são quatro (`CONFIG_ARCADE.packHpPct`). O Vesbend e a Fênix não mudam. Os andares 12, 16 e 20 foram de 12 turnos para 7 a 9. Vale também para os andares 32, 36 e 40, na ilha, que não foram medidos. Só 3 ou 4 viagens chegaram aos andares 16 e 20: a medida deles é grosseira.

História, passar de primeira (magos com 160 viagens por subclasse, ±8; os outros com 80, ±11; "antes" dos magos com 200, já com o Livro em Branco bem usado):

| | Bárbaro | Templário | Caçador | Patrulheiro | Mago de Fogo | Mago de Gelo |
|---|---|---|---|---|---|---|
| Arco 1 | 64% | 61% | 64% | 65% | 61% | 62% |
| Arco 2 | 48% | 54% | 64% | 43% | 48% (antes 37%) | 56% (antes 47%) |

Três épicas encostam no teto de 30, dentro da margem: Porta do Cofre Real (31), Arco do Lobisomem (30) e Arco do Nevoeiro Sem Fim (30). **O Patrulheiro, com 43%, é agora o mais perto do piso de 40%.**
