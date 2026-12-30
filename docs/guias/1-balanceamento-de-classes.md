# Guia 1: balanceamento de classe

Leia antes `0-contexto-base.md` e, em `docs/regras-de-combate.md`, "Classes, subclasses e cartas". O autor pede: "faça uma rodada de balanceamento do Bárbaro". Este guia diz como medir, dar a nota e propor ajustes.

**Nada muda no jogo sem a aprovação dele.** A rodada termina numa proposta; os números só entram no código depois do sim.

## A ferramenta

`tools/balanceamento/` roda **o jogo de verdade** no Node, sem navegador, com um jogador automático que anda, ataca, usa cartas e bebe poção pelas mesmas funções dos botões. São milhares de lutas por minuto. Não grava nada, não usa rede nem banco.

| Arquivo | Papel |
|---|---|
| `simular.mjs` | os comandos e as notas |
| `cenarios.mjs` | as etapas da viagem: nível, itens, ponto do arco |
| `jogador.mjs` | o jogador automático |
| `cartas.mjs` | quanto ele acha que cada carta vale naquele momento |
| `viagem.mjs` | a viagem inteira: mapa, loja, itens, descanso, subclasse e chefes |
| `prova.mjs` | as lutas da Prova em dupla, com as builds sugeridas |
| `dupla.mjs` | uma sala jogada por uma pessoa e por uma dupla, com a vida e o ataque dos inimigos que você pedir |
| `jogo.mjs` | carrega o jogo sem tela, com relógio próprio e sorteio repetível |
| `referencia.json` | a régua: quanto vale a nota 50 |

```bash
npm run balancear -- classe todas
```

```bash
npm run balancear -- classe barbaro
```

```bash
npm run balancear -- cartas barbaro
```

```bash
npm run balancear -- viagem historia --passos 75
```

```bash
npm run balancear -- ver barbaro --etapa ilha --prova chefe
```

Identificadores: `warrior`, `archer`, `mage`, `barbaro`, `templario`, `cacador`, `patrulheiro`, `fogo`, `gelo`.

Opções úteis: `--passos 150` (mais precisão; o padrão é 60 para classes, 120 para cartas), `--semente 2` (outras lutas), `--etapa`, `--prova salas` ou `chefe`, `--mao id,id` (mão fixa), `--equip id` (carta de equipamento) e `--ajuste`, que testa um número **sem mexer em arquivo**:

```bash
npm run balancear -- classe barbaro --ajuste "CONFIG_STATES.furyMax=4" --ajuste "CARDS.rompante.cost=0"
```

O ajuste alcança `CONFIG_...` (de `config.js`), `CARDS`, `FOES`, `SUBS`, `CLASSES` e `ITENS`. Multiplicador escrito dentro do efeito (o `2` de `strike(e, 2, ...)`, em `public/js/cards/`) não é alcançado: nesse caso, mude o arquivo, meça e **desfaça** se não for aprovado, avisando.

Cada comando de classe leva de 5 a 40 segundos. Rode um de cada vez: ele já usa vários núcleos.

## O que é medido

Cada classe joga em duas etapas (a base no Arco 1, a subclasse no Arco 2) e em duas provas:
- **salas:** quatro salas comuns seguidas, com a cura normal entre elas;
- **chefe:** uma miniboss.

A mão é sorteada a cada viagem com os pesos de raridade do jogo, para a nota valer para a classe e não para a melhor mão. Todos têm o mesmo nível, os mesmos itens e uma poção de cada.

O simulador procura **a força de inimigo em que a classe vence metade das viagens**. Força ×1,5 quer dizer inimigos com 50% a mais de vida *e* de dano. É a coluna "Aguenta".

## A dificuldade: a viagem inteira

`viagem historia` e `viagem arcade` jogam do primeiro passo ao fim, com loja, itens fortes, poções, Selo e Pena. Com `--melhorias`, a viagem do Arcade começa com o caldeirão da vila completo. É por aí que se mede se o jogo está fácil ou difícil. A luta isolada engana: nela a Fênix parecia dura, com 7% a 20% de vitórias, e na viagem ela perdia quase sempre.

**Alvos do autor (24/12/2026)**
- História: passar cada arco de primeira em 50% a 65% das vezes, e nenhuma subclasse abaixo de 40%.
- Salas comuns do Arco 2: 15% a 20% da vida por sala.
- Arcade: a maioria das viagens acaba entre os andares 5 e 20.

- `--passos` é o número de viagens por subclasse. Com 75 a margem é de ±5 no total e ±11 por subclasse: diferença menor que isso é sorte. Confirme com outra `--semente`.
- O História com 75 leva cerca de 50 segundos. O Arcade é lento, porque uma viagem longa passa de 2.000 turnos: use `--ate 4` para olhar só o começo e deixe a medida completa em segundo plano.
- O jogador automático limpa o mapa todo, resolve 70% dos Selos e não planeja. Uma pessoa atenta deve ir melhor do que ele.

## A nota

A nota compara essa força com a régua, que é a média das classes na mesma etapa e prova.

| Nota | Classificação |
|---|---|
| 0 a 29 | fraco demais |
| 30 a 44 | fraco |
| **45 a 55** | **ideal** |
| 56 a 70 | forte |
| 71 a 100 | forte demais |

- 5 pontos equivalem a aguentar inimigos 7% mais fortes; 50 pontos, ao dobro.
- A nota final é a média das quatro medidas. **Olhe as quatro:** 40 em salas e 60 no chefe dá 50 na média e ainda é um problema, ou uma identidade. Diga qual dos dois.
- O **±** é a margem de erro. Se a faixa cruza 45 ou 55, rode com `--passos 150` e outra `--semente` antes de classificar.
- As colunas da direita são o jogo de hoje, sem reforço: vitórias, vida perdida (100% é uma barra inteira, somando a viagem) e turnos.

### O que a nota não diz
1. **Se o jogo está fácil ou difícil.** Ela compara classes entre si. Para dificuldade, use "Aguenta": perto de ×1 é duro; perto de ×2 sobra.
2. **Se a classe é divertida.** Nota 50 com uma carta só respondendo por 70% do uso é uma classe chata. Olhe "cartas mais usadas".
3. **O que uma pessoa faria.** O jogador automático joga razoavelmente, sem planejar dois turnos à frente. Ele rende menos do que gente com armadilha, empurrão, Piscar, combinação de cartas e posição do lobo. Desconfie de nota baixa em classe que depende disso, e confirme com `ver`.
4. **O que não está nas provas:** o Selo da Fênix, o Vesbend, salas duplas, economia, achados e cartas de equipamento.

**Retorno dos testers vale mais que a nota.** Se eles e o simulador discordarem, descubra por quê antes de propor.

## A rodada, passo a passo

1. **Contexto.** Ler a passiva (`data/subclasses.js`), as cartas (`data/cards.js`), os efeitos (`cards/<classe>.js`), as decisões do autor sobre ela no plano e as rodadas anteriores, no fim deste arquivo.
2. **Medida inicial.** `classe todas`, depois `classe <id> --passos 150`. Anotar tudo.
3. **Conferir o jogador automático.** `ver` em duas ou três sementes, em salas e no chefe. Ele usa a classe como ela foi pensada? Se uma carta boa nunca sai, o erro pode estar em `cartas.mjs`: corrija lá, diga que corrigiu e meça de novo **todas** as classes.
4. **Cartas.** `cartas <id>`. Procurar a que rende muito mais ou muito menos que as do mesmo custo e raridade, a comum que supera as raras e a principal que ninguém usa.
5. **Diagnóstico em uma frase**, com a causa. "Fraco em salas porque só acerta um alvo e apanha dos outros", não "nota 39".
6. **Hipóteses.** Duas ou três, cada uma testada com `--ajuste`, uma mudança por vez. Preferir, nesta ordem:
   - o número que ataca a causa (a passiva, a principal, o custo de uma carta);
   - vida ou mana da classe;
   - ATQ da classe por último, porque mexe em tudo.
7. **Efeito colateral.** Mexer na classe base muda as duas subclasses; mexer em `CONFIG_COMBAT` ou `CONFIG_STATES` muda todas. Rodar `classe todas` com o ajuste.
8. **Nota e proposta** ao autor, no formato abaixo. Parar e esperar.
9. **Aprovado:** mudar `config.js` ou `data/cards.js`, corrigir o texto da carta (`desc`), as tabelas em `regras-de-combate.md`, rodar testes e tipos, medir a classe mais uma vez e registrar a rodada.

### Limites de uma boa proposta
- Preservar a identidade. O Bárbaro pode apanhar mais; o Mago pode ter pouca vida. Balancear não é igualar.
- Passo pequeno: mirar 50 e aceitar 45 a 55. Mudança de mais de 10 pontos de uma vez pede duas etapas.
- Preferir melhorar o fraco a piorar o forte, a não ser que o forte esteja acima de 70 ou deixe o jogo sem graça.
- Carta com bônus e penitência: a penitência tem de doer.
- Dano e vida são números pequenos. +1 de ATQ no nível 1 é 25% de dano.

## Formato do relatório

> **Bárbaro: nota 43 ±1 (fraco)**
> | | Salas | Chefe |
> |---|---|---|
> | Começo do Arco 2 | 39 | 47 |
> | Fim do Arco 2 | 38 | 46 |
>
> **Por quê:** uma ou duas frases com a causa.
> **O que está bom:** o que não deve mudar.
> **Proposta:** tabela com número de hoje, número novo e nota medida com ele.
> **Não verificado:** o que o simulador não enxerga neste caso.

Depois, as decisões em rodada de perguntas, com recomendação.

## A referência

`referencia.json` é a régua. Foi regravada em 29/12/2026, com as 240 armas e a vida nova dos chefes; antes, em 24/12/2026, na Fase 7, com cada classe vestindo os itens dela e com os inimigos novos: **50 é a média das classes naquele dia, não um ideal escolhido pelo autor.** Notas anteriores a essa data não são comparáveis. Se a média estiver fácil demais, todas podem ter 50 e o jogo continuar fácil.

- **Não regravar a cada ajuste.** A régua parada é o que permite comparar uma rodada com a outra.
- Regravar só com a aprovação do autor, quando mudar algo que vale para todos: regra de combate, etapa em `cenarios.mjs`, jeito do jogador automático ou números dos inimigos. Avisar que as notas antigas deixam de ser comparáveis.

```bash
npm run balancear -- referencia classes
```

Sem `--gravar` ele só mede. As partes são `classes`, `itens` (com `--faixa`, uma faixa por vez) e `inimigos`.

## Considerações sobre o jogo de hoje

- **A mana volta cheia a cada turno** (regra de 24/12/2026), e cada carta da mão sai uma vez por turno. O que limita é o que cabe na mana: 3 no começo, 5 no nível 9, 7 no 16. Carta barata vale mais do que parece, porque completa o combo.
- **Defesa e cura que se repetem todo turno são muito mais fortes do que o número mostra.** Foi o que pôs Guerreiro e Templário acima de todos. Ao criar uma, meça primeiro a vida perdida por sala.
- **Valor fixo de vida em inimigo cresceu 50%:** queimadura, sangramento e o lobo precisam acompanhar.
- **Área e controle valem em salas; dano num alvo, no chefe.** Atordoar, cegar, prender e congelar não pegam em chefe e miniboss.
- **Vida recuperada é forte**, porque as salas são seguidas e a cura entre elas é fixa (8). O valor fixo pesa menos conforme o nível sobe.
- **Bônus fixo some com o nível.** +2 de dano é metade do ATQ no nível 1 e pouco no nível 13. Se a nota cai da primeira para a segunda etapa, procure valor fixo.
- **O lobo segura golpes.** A força do Caçador vem mais da vida que ele não perde do que do dano.

## Histórico de rodadas

Uma linha por rodada. É a memória entre sessões.

| Data | Quem | Antes | Depois | O que mudou |
|---|---|---|---|---|
| 24/12/2026 | todas (medida inicial) | — | Guerreiro 47, Arqueiro 45, Mago 57, Bárbaro 42, Templário 48, Caçador 55, Patrulheiro 50, Fogo 53, Gelo 52 | nada: é a régua. Fora da faixa: Mago (forte no Arco 1) e Bárbaro (fraco em salas, 38 e 39) |
| 24/12/2026 | Mago, Fogo e Gelo | 57, 53, 52 | 54, 52, 51 | vida inicial 26 → 24; Meditar só antes de atacar; Estilhaço, Estilhaçar, Lança Glacial, Chama Viva, Atiçar e Frio Profundo; chão em chamas queima quem atravessa |
| 24/12/2026 | Guerreiro, Bárbaro e Templário | 48, 43, 49 | 51, 48, 51 | contra-ataque inteiro quando cercado por 2 ou mais (as três fichas); Fúria recupera 2 de vida por abate; Ação Dupla 2 → 1 MP. Salas: 43/40 → 48/45, 38/37 → 51/48, 52/50 → 56/54; chefe igual |
| 24/12/2026 | todas (régua nova, Fase 7) | — | Guerreiro 50, Arqueiro 45, Mago 54, Bárbaro 50, Templário 52, Caçador 53, Patrulheiro 47, Fogo 50, Gelo 49 | nenhuma classe mudou: inimigos novos nos dois modos e cada classe com os itens dela. Notas de antes não são comparáveis |
| 24/12/2026 | todas (mana nova, régua nova) | — | Guerreiro 50, Arqueiro 50, Mago 50, Bárbaro 48, Templário 56, Caçador 49, Patrulheiro 47, Fogo 47, Gelo 53 | mana cheia a cada turno e várias cartas; Encadear; Provocar 3 → 1 de armadura; Mago 24 → 30 de vida; queimadura 2 → 3; Fúria recupera 1; Aparar 15%; Emboscada +3; lobo 8 de ATQ, 40 de vida e volta com 75%; Muralha 2 MP; Oração e Punição Divina 3 MP, e a Punição cura um quarto. Notas de antes não são comparáveis |
| 29/12/2026 | todas (régua nova: 240 armas e chefes com mais vida) | — | Guerreiro 48, Arqueiro 52, Mago 50, Bárbaro 47, Templário 53, Caçador 53, Patrulheiro 47, Fogo 48, Gelo 51 | só a régua; os números das armas estão em docs/integracao-armas.md |
