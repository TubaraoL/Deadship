# Guia 4: criar cartas e subclasses

Leia antes `0-contexto-base.md` e, em `docs/regras-de-combate.md`, "Classes, subclasses e cartas". Serve para carta de ação nova, carta de equipamento, subclasse nova e para abrir uma classe bloqueada.

## Carta de ação

| Campo (`public/js/data/cards.js`) | Valores |
|---|---|
| `t:'skill'` | carta de ação |
| `of` ou `sub` | dona: classe base ou subclasse. `main:1` marca a principal da subclasse |
| `cost`, `rar` | mana; raridade 1 comum, 2 incomum, 3 rara (pesos 60, 30, 10); principal usa 0 |
| `kind` | `adj` alvo encostado; `line` + `range` alvo em linha reta; `self` o resto |
| `shot` | projétil da carta (`art/projectiles.js`). Obrigatório em golpe a distância: a carta só faz efeito quando ele chega |
| `n`, `ic`, `desc` | nome único entre cartas **e** itens, símbolo de um caractere, texto |

**O orçamento.** A mana volta cheia a cada turno (3 no nível 1, 5 no 9, 7 no 16) e **cada carta da mão sai uma vez por turno**. Uma carta divide a mana do turno com as outras da mão. Pergunte sempre: e se ela for usada em todos os turnos da luta?
- 1 MP rende perto de 1× ATQ, ou um estado com um golpe fraco;
- 2 MP rendem perto de 2× ATQ num alvo, 1,5× com estado, ou 1× em área;
- 3 MP rendem 3× num alvo ou um efeito que muda a sala.

Duas cartas do mesmo custo em que uma é melhor em tudo é erro, principalmente se a pior for a principal.

**Escrever o efeito** em `public/js/cards/<classe>.js`, com as ferramentas de `kit.js`:
- `FX[id](c)`: confere o alvo **antes** de `pay(c)`, faz o efeito e devolve `true`. Sem alvo, `return none(c, 'motivo')`, que não gasta nada. Efeito que leva tempo devolve `'wait'` e devolve o turno sozinho, como `atacar`.
- `CAN[id]()`: quando o alvo de `kind` não basta para saber se a carta pode ser usada.
- `AREA[id]()` e `AIM[id]()`: casas e alvo que a prévia mostra. **Toda carta em área ou com alvo próprio precisa deles.** `AREA` devolve `null` sem alvo.

Efeito que dura: `G.tb` até o fim do turno, `G.pb` até o fim da fase inimiga. Se for por rodadas, crie um contador zerado em `enter` (`map.js`) e `win` (`combat.js`) e descontado no fim da fase inimiga (`ai.js`), como `G.eagle`. Todo efeito ativo ganha etiqueta em `heroEffects` (`effects.js`).

**Ensinar ao simulador:** uma linha em `tools/balanceamento/cartas.mjs`, dizendo quanto a carta vale naquele momento. Sem ela, o jogador automático nunca usa a carta; há teste que acusa.

**Medir:**

```bash
npm run balancear -- cartas patrulheiro
```

A tabela mostra quantos pontos de nota cada carta dá sozinha, ao lado da principal. Compare com as do mesmo custo e raridade. Rara pode render mais; comum que rende mais que as raras da classe é sinal de erro. Valor perto de zero: ou a carta é fraca, ou o jogador automático não sabe usá-la (veja com o comando `ver`).

## Carta de equipamento

Fica na mão, vale por um andar ou arco e tem **bônus e penitência**. Regra do autor: a penitência tem de doer. A primeira lista dele foi recusada por penitência leve, como vida fixa que o nível cobre logo e "−1 alcance, mínimo 1", que é de graça para quem luta corpo a corpo. Use perda em porcentagem, movimento, dano a mais por golpe. O oposto também é erro: em 24/12/2026, 17 das 30 cartas deixavam o herói mais fraco, e ninguém teria motivo para equipá-las.

Força de partida, em pontos de nota: inicial de 0 a +3, intermediária de +2 a +7, forte de +4 a +8, épica de +6 a +18. O simulador aproveita mal movimento e mana e não vê dobrões.

Campos: `t:'equip'`, `tier`, `rar` de 1 a 4 conforme a faixa, `mods`, `pro` e `con`. As chaves de `mods` estão em `recalcCm` (`cards.js`). Medir:

```bash
npm run balancear -- classe cacador --equip pirata
```

## Subclasse nova

Uma subclasse é: passiva, principal, 10 cartas (6 comuns ou incomuns de uso geral e o resto de identidade), emblema e estilo em uma frase.

1. Rodada de perguntas: a fantasia em uma frase, o que ela faz **melhor** e **pior** que a irmã, passiva, principal.
2. Lista das 10 cartas em tabela, para aprovação, antes de qualquer código.
3. `SUBS` (`data/subclasses.js`), cartas, passiva no ponto do combate em que ela age, emblema (guia 5).
4. A tela de escolha mostra **duas** opções; uma terceira pede mudança de tela.
5. `tools/balanceamento/cartas.mjs`, `test/cards.test.ts` (contagens) e o ateliê.
6. Rodada do guia 1.

## Abrir uma classe bloqueada

Assassino, Bardo e Ladino têm só a carta de classe. Para abrir: 4 cartas base, duas subclasses completas, entrar em `OPEN_CLASSES` (`data/classes.js`) e a **regra de desbloqueio, que o autor ainda não definiu**. Perguntar antes de começar.

## Entrega

Tabela de cartas, notas antes e depois, telas no ateliê (`previa-area` e parecidas), o que não foi testado e os comandos de commit.
