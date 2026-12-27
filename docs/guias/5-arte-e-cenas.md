# Guia 5: arte e cenas

Leia antes `0-contexto-base.md`. Vale para sprite de inimigo, ícone de item, emblema, objeto de cenário e cena animada. **Nada entra no jogo sem aprovação do autor no ateliê.**

## O formato

Um desenho é uma lista de 16 textos de 16 letras (32 de 32 para quem ocupa 4 casas). Cada letra é uma cor; o ponto é transparente. A maiúscula é a sombra da minúscula.

| Letra | Cor | Letra | Cor | Letra | Cor |
|---|---|---|---|---|---|
| `k` | contorno, quase preto | `w` | branco | `s`/`S` | pele |
| `r`/`R` | vermelho | `b`/`B` | azul | `c` | ciano |
| `g`/`G` | verde | `y`/`Y` | amarelo, ouro | `o` | laranja |
| `p`/`P` | roxo | `d`/`D` | cinza escuro | `l`/`L` | cinza claro |
| `n`/`N` | marrom | `T` | madeira clara | `m` | rosa |

A lista oficial é `P`, no começo de `public/js/art/sprites.js`. Não inventar letra.

## O estilo

- Contorno `k` fechado, luz de cima e da esquerda, sombra com a maiúscula à direita e embaixo.
- Silhueta que se reconhece em tamanho real (cerca de 40 px na tela). Olhar sempre em 1× antes de mostrar.
- Inimigo de frente, ocupando quase a casa toda. **O que fica no chão é visto de cima.**
- Poucas cores por desenho e uma que manda.
- Precisa se destacar do piso do navio **e** do da ilha.

**O que o autor já recusou, para não repetir**
- Armadilha vista de lado, quando as outras eram de cima; depois, quadrada, quando as outras eram ovais. Peça nova segue a família.
- Detalhe que conta algo que ainda não aconteceu: ponta vermelha de sangue numa armadilha que ninguém pisou.
- A Fênix em 16×16, duas vezes ("pintinho", "galinha"). Criatura grande pede 32×32.
- As minibosses XABLAU!! com pouco fogo. **Propor efeito já com intensidade**; é mais fácil tirar.

## O caminho de um desenho

1. Referência: abrir no ateliê os parentes já aprovados. Sem referência para algo complexo, pedir uma imagem ao autor ou perguntar se pode desenhar do zero.
2. Pôr em `tools/atelie/validacao.js`:

```js
window.VALIDACAO = {
  titulo: 'Mobs do porão',
  desenhos: [{ id: 'rato', nome: 'Rato de Porão', nota: 'o rabo aparece no piso escuro?', linhas: ['................', /* 16 */ ] }],
};
```

   **Projétil:** aponta sempre para a direita e vai no campo `projetil` (o comentário de `validacao.js` explica). Ele aparece no fim da seção "Projéteis", voando nas quatro direções. Aprovado, entra em `public/js/art/projectiles.js`.
3. Olhar em "Em validação": o ateliê mostra ao lado do herói, sobre o piso e com os clarões de dano. Conferir você mesmo antes de chamar o autor.
4. Mostrar, dizendo o que ele deve observar. Ajustar **só** o que ele apontar.
5. Aprovado: mover para `public/js/art/sprites.js`, esvaziar `validacao.js` e deixar uma linha no histórico do comentário. Desenho declarado como `SP.nome=` fora do bloco principal também entra em `TRECHOS`, no `tools/atelie/build.mjs`.
6. Ícone de item não passa por `sprites.js`: fica em `rascunhos.json` (guia 2).

O catálogo do ateliê é uma cópia gerada quando o servidor liga. Se ele já estava ligado:

```bash
node tools/atelie/build.mjs
```

## Telas no ateliê

Tela ou estado novo ganha uma cena em `tools/atelie/cena.js` (`CENAS`) e uma linha em `TELAS`, no `app.js`. Conferir em 375 e em 320 px de largura, sem rolagem lateral. Campo de texto com letra menor que 16 px faz o iPhone dar zoom.

Se for conferir pelo navegador, abra **uma aba sua**: o autor pode estar usando a dele.

## Cenas animadas

São de 160×120, a 10 quadros por segundo, com ciclo de 12 quadros. O roteiro está em `tools/cenas/cenas.mjs` e usa a skill `codixel`, instalada em `~/.claude/skills/codixel`.

```bash
npm run cenas
```

Gera só as prévias, em `tools/cenas/previa/`. Mostrar ao autor o GIF e a folha de quadros. Depois da aprovação:

```bash
npm run cenas:jogo
```

- Os textos ficam em `public/js/data/cutscenes.js`, e quem escreve os finais é o autor.
- Cena com fala: a caixa cobre da linha 92 para baixo.
- O herói não entra na folha: o jogo desenha por cima o da classe do jogador.
- Arquivo novo em `public/cenas` entra em `public/sw.js`, e a `VERSION` sobe.

## Cenários da vila

A praça, o porto, as casas e a floresta saem de `tools/vila/vila.mjs`, com a skill `codixel`: 16×12 casas de 16 pixels (o tabuleiro inteiro, a 40 px por casa), 24 quadros de 120 ms. O anoitecer e a luz das lanternas são somados por cima das cores de dia, em `ilumina()`.

```bash
node tools/vila/vila.mjs praca --atelie
```

Gera as prévias em `tools/vila/previa/`. Com um nome, `--atelie` põe esses cenários em "Em validação", animados e com o mapa de casas (`#` não passa, `.` é livre, letra é interação); sem nome, esvazia a seção, depois de aprovados.

```bash
node tools/vila/vila.mjs --jogo
```

Gera os arquivos do jogo: `public/vila/*.png` e `public/js/data/vila-places.js`. Imagem nova entra em `VILA_FILES`, no `public/sw.js`. As falas ficam em `public/js/data/vila.js`.

## HUD: console, molduras e janelas

A HUD é um portátil fantasma: roxo, azul claro forte, branco. O autor escolheu verde-água para o movimento e recusou o azul, que já é da mana.

- Os desenhos saem de `tools/hud/hud.mjs`, que usa a biblioteca da skill `codixel`. A paleta está no começo do arquivo. Mudou algo, rode `node tools/hud/hud.mjs --previa` e olhe `tools/hud/previa.png`.
- Console: 180×96 pixels de arte (160×96 em telas estreitas), cada um com 2 na tela. O que se mexe é montado em `public/js/screens/console.js`.
- Janela, botão ou carta nova usa uma das molduras de `public/css/hud/` com `border-image` (há exemplos em `hud.css`), nunca borda arredondada nem degradê liso.
- Nada pode cobrir os botões do console: avisos ficam sobre o tabuleiro.

## Entrega

Prévia aprovada, onde o desenho ficou no código, telas conferidas, o que não foi visto num celular de verdade e os comandos de commit.
