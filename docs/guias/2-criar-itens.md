# Guia 2: criar itens

Leia antes `0-contexto-base.md`. Este guia ensina a criar um item, validar no ateliê, medir a força e levar ao jogo.

## O que é um item

Equipamento de um de quatro espaços, que dá só bônus. Não confundir com **carta de equipamento** (Âncora de Ferro, Carta do Pirata), que tem bônus e penitência, fica na mão e é assunto do guia 4.

| Campo no jogo (`item-list.js`) | No ateliê (`rascunhos.json`) | Valores |
|---|---|---|
| `n` | `nome` | único entre itens **e** cartas (há teste) |
| `sl` | `slot` | `w` arma, `a` armadura, `t` amuleto, `b` bota |
| `tier` | `faixa` | `inicial`, `intermediario`, `forte`, `epico` |
| `m` | `efeitos` | ver a tabela abaixo |
| `p` | `preco` | dobrões na loja |
| `ITEM_ART[nome]` | `linhas` | ícone 16×16: 16 textos de 16 letras |

| Efeito | O que faz | Peso no preço |
|---|---|---|
| `atk` | +ATQ | 12 por ponto |
| `max` | +vida máxima | 4 por ponto |
| `red` | redução de dano por golpe | 24 por ponto |
| `mov` | +movimento | 24 por ponto |
| `maxMp` | +mana máxima | 12 por ponto |
| `healKill` | cura ao abater | 10 por ponto |
| `range` | +alcance | 30 por ponto |
| `revive` | renasce com essa % da vida (só a Pena da Fênix) | caso à parte |

**Regras de faixa**
- Inicial: 1 efeito, entre `atk`, `max` e `red`.
- Intermediário: até 2; pode ter `mov`, `maxMp` e `healKill`.
- Forte: até 2; pode ter `range`.
- Épico: até 3.

**De onde cada faixa sai:** iniciais e intermediários caem em salas e aparecem na loja; fortes vêm de minibosses; épicos, de chefes. Efeito novo, fora da tabela, é mudança de regra: abre rodada de perguntas e mexe em `exporta-itens.mjs`, `data/items.js` (`MK`), no ateliê e no combate.

## Itens por classe (direção decidida, ainda não implementada)

Decisão do autor em 24/12/2026: no futuro, cada item será de uma classe. O **Arqueiro** só equipa arcos e armadura leve; o **Mago**, só cajados e robes. Hoje qualquer classe equipa tudo, e o Arqueiro perde o arco no desenho quando equipa um sabre; o autor pediu para deixar assim até essa mudança.

O que já dá para fazer ao criar um item:
- **Pensar em uma classe.** Dê ao item nome, desenho e efeitos com a cara dela, e anote no campo `nota` do rascunho, no formato `Classe: Arqueiro. ...`.
- **Escolher efeitos que a classe usa.** Alcance para o Guerreiro muda o jeito de jogar; mana para o Mago vale mais que para os outros, porque ele a recupera por turno.
- **Cobrir as faixas.** Uma classe precisa de armas nas quatro faixas para não ficar sem opção num trecho da viagem.

Proposta para o Guerreiro, a confirmar: espadas, machados e escudos, com armadura pesada. Amuletos e botas podem continuar de todos.

**A primeira sessão que for ligar a restrição** precisa abrir uma rodada de perguntas sobre: o destino dos 42 itens atuais, se o sorteio e a loja só mostram itens da classe, o que acontece com viagens salvas e se amuleto e bota ficam livres. No código, ela encosta em:
- `tools/atelie/exporta-itens.mjs` e `app.js`: o campo novo (sugestão: `classes: ['archer']`; vazio vale para todas);
- `public/js/story/loot.js` (`rollItem`) e `public/js/loot.js`: sorteio, loja e recompensa de chefe;
- `public/js/screens/shop.js`: `eqp` e a janela de equipamentos;
- `public/js/art/canvas.js` (`heroSprite`): hoje o desenho da arma e a cor da armadura vêm de pedaços do **nome** (`Faca`, `Cutelo`, `Oficial`, `Névoa`); com itens por classe, convém um campo próprio;
- `test/game-data.test.ts`.

## Passo a passo

1. **Entender o pedido.** Quantos itens, para qual classe, qual faixa e qual espaço. O que faltar vira pergunta com recomendação.
2. **Olhar o que existe.** `public/js/data/item-list.js`. Item novo não pode ser igual ou pior em tudo que outro da mesma faixa e do mesmo espaço.
3. **Propor a lista** numa tabela: nome, espaço, faixa, efeitos, preço, classe e uma linha de por que ele é interessante. Esperar a aprovação.
4. **Desenhar o ícone** de 16×16 com a paleta do jogo (guia 5). Fundo transparente, contorno `k`, leitura boa em tamanho real.
5. **Gravar no ateliê.** Pela página (`npm run atelie`, "Bancada", "Criar item" e "Criar sprite") ou direto em `tools/atelie/rascunhos.json`, com uma chave nova e nesta forma:

```json
"itemw12": {
  "tipo": "item", "nome": "Arco de Osso", "icone": "🏹", "slot": "w", "faixa": "intermediario",
  "efeitos": { "atk": 1, "healKill": 1 }, "preco": 22,
  "nota": "Classe: Arqueiro.", "linhas": ["................", "…16 linhas de 16 letras…"],
  "atualizadoEm": "2026-12-24T12:00:00.000Z"
}
```

   Se a página estiver aberta em outra sessão, recarregue-a antes de salvar por ela: salvar grava a lista que está na tela.

6. **Medir antes de levar ao jogo.** O simulador lê o rascunho pelo nome:

```bash
npm run balancear -- item "Arco de Osso" --classe archer
```

7. **Mostrar ao autor** no ateliê ("Lista de itens" e "Telas e menus", grupo da loja e dos equipamentos) com a nota. Esperar a aprovação.
8. **Levar ao jogo**, só depois do sim:

```bash
npm run atelie:itens
```

   Ele confere as regras e gera `public/js/data/item-list.js`, que nunca se edita à mão. **Atenção:** ele exporta *todos* os rascunhos do tipo item, inclusive os não aprovados. Remova os recusados antes.

9. Rodar os testes sem banco. `test/game-data.test.ts` pode ter contagens de itens para atualizar.

## A nota do item

O simulador mede quanto a classe melhora com o item em relação ao espaço vazio e compara com o ganho médio dos itens **da mesma faixa**.

| Nota | Leitura |
|---|---|
| 0 | não ajuda em nada |
| 45 a 55 | **ideal**: rende como a média da faixa |
| 100 | rende o dobro da média, ou mais |

- A margem (±) importa: com ±9, 58 e 50 são a mesma coisa. Para decidir, aumente com `--passos 600`. Item inicial tem ganho pequeno e margem maior.
- Iniciais e intermediários são medidos no meio do Arco 1, com as classes base; fortes e épicos, no começo do Arco 2, com as subclasses. `--classe` escolhe quem testa e `--etapa`, o momento.
- **Item de uma classe só é julgado nela**, mas rode também sem `--classe`: a diferença mostra se ele é específico de verdade.
- O jogador automático **não aproveita bem movimento** e não dá valor a dobrões. Nesses casos, diga que a nota é um piso.
- A faixa épica só tem um item na régua (o Sabre Fantasma): ali, 50 quer dizer "tão forte quanto ele".
- Nota fora da faixa pede outro número, não outro preço. O preço segue os pesos da tabela.

**O que a medida dos itens de hoje mostrou** (24/12/2026), para calibrar os novos:
- `healKill` rende bem mais do que o peso no preço sugere: a Machadinha de Abordagem e o Peitoral de Cortiça são os intermediários que mais ajudam, e a Espada de Coral Vivo, o forte. Vai com calma: em sala cheia ela cura muito.
- `maxMp` rende pouco para quem não recupera mana por turno: a Pérola Turva (+2) é o intermediário mais fraco.
- Os ganhos de todos estão em `detalhe`, no `tools/balanceamento/referencia.json`.

Ajuste rápido, sem mexer em arquivo (só para item que já está no jogo):

```bash
npm run balancear -- item "Cutelo do Capitão" --ajuste "ITENS.Cutelo do Capitão.m.atk=4"
```

## Entrega

Tabela com nome, classe, faixa, efeitos, preço, nota com margem e situação (aprovado ou não), mais o que não foi testado e os comandos de commit.
