# Ateliê do Vesbend

Ferramenta local para ver a arte e os dados do jogo e preparar personagens, inimigos, chefes, itens e cenários novos antes de eles entrarem no código.

Não faz parte do site: a Vercel publica só a pasta `public/`.

## Como abrir

```bash
npm run atelie
```

Depois, acesse http://127.0.0.1:3131. O servidor só aceita conexões desta máquina.

Abrir o `index.html` direto, sem o servidor, mostra o catálogo e a bancada, mas não carrega nem salva a lista de itens e os rascunhos.

## O que tem

**Catálogo**, copiado do jogo a cada abertura:
- paleta de 24 cores e a letra de cada uma (maiúscula é a sombra da cor de mesma letra minúscula);
- classes, com o provador de equipamentos e as camadas do herói;
- inimigos, chefe e objetos de cenário;
- cartas, consumíveis e relíquias;
- mapas: a grade do navio, as cores do minimapa, os pisos e as regras de tamanho.

**Projéteis:** o que cada ataque e cada carta dispara, com o voo, o rastro e o choque desenhados pelo código do jogo, nos pisos do navio e da ilha e em câmera lenta. Projétil em validação aparece no fim da lista.

**Em validação:** desenhos novos que ainda não estão no jogo, com os clarões de dano e sobre o piso do navio, ao lado de um herói e de um inimigo comum. Ficam em `validacao.js` até serem aprovados. Aprovado, o desenho vai para `public/js/art/sprites.js` e sai de `validacao.js`; foi o caminho dos minibosses Midna, Nayru e Luna, que hoje estão em "Inimigos". Sem nada à espera, a seção mostra só um aviso.

**Bonecos de 16×24** (`/bonecos`): o herói alto do plano visual (`docs/bonecos-16x24.md`). As seis classes nas três vistas, ao lado do desenho de hoje, um provador de roupa e arma, uma arma de cada tipo e os heróis na praça da vila. As camadas ficam em `public/js/art/hero-art.js` e a montagem por pose em `hero-pose.js`, já usados pelo jogo (fase 1).

**Salas no estilo da vila** (`/salas`): os conjuntos de peças das salas das partidas (`docs/salas-estilo-vila.md`), por trecho e versão. Mostra salas de quatro tamanhos montadas pelo módulo do jogo (`public/js/art/sala.js`), com botão para sortear outras, o jogo de verdade no quadro do celular e na tela do computador, e a folha de peças. As peças saem de `node tools/salas/salas.mjs --jogo`, que grava `public/salas` e `public/js/data/sala-kits.js`; sem `--jogo`, ele só gera prévias em `tools/salas/previa/`. As salas montadas se mexem como no jogo (chamas e mar); os três quadros de cada peça animada saem na prévia `<conjunto>-<versão>-quadros.png`.

**Sons:** os que esperam aprovação, com botão de tocar, uma luta de exemplo e as escolhas do autor (guardadas só no navegador), e os que já estão no jogo. Quem toca é o sintetizador do jogo (`public/js/synth.js`); os candidatos ficam em `sons.js` até serem aprovados e irem para `public/js/data/sounds.js`. `node tools/atelie/mede-sons.mjs` mede duração, volume e equilíbrio de cada um. Guia: `docs/guias/6-efeitos-sonoros.md`.

**Cenas:** as cenas de introdução e de transição, tocadas a partir das mesmas folhas de quadros que o jogo usa (`public/cenas`), sem os atores. A lista fica em `tools/cenas/cenas.json` e é gerada, junto com as folhas, por `npm run cenas:jogo` (roteiro em `tools/cenas/cenas.mjs`, que usa a skill codixel). Para ver a cena completa, com o herói e o texto, use "Telas e menus", grupo "Cenas".

**Telas e menus:** o jogo de verdade, numa moldura de celular, já colocado na tela escolhida (Nick, tela inicial, menu, equipamentos, loja, fim de viagem e as demais). Ao lado, onde a tela fica no código e os dados de exemplo usados para montá-la. Dá para trocar a classe e a largura da tela. O ranking é uma lista fictícia e nada é gravado no jogo publicado.

**Lista de itens:** os itens do jogo, com ícone em pixel art de 16×16, faixa, efeitos e preço. A lista é editada aqui e levada ao jogo com `npm run atelie:itens`, que confere as regras de faixa e gera `public/js/data/item-list.js`. O brilho do ícone mostra a faixa: branco para inicial, verde para intermediário, roxo para forte e dourado para épico.

**Bancada:**
- **Criar sprite:** grade de 16×16, o tamanho do jogo, com a paleta do jogo. O código gerado é o formato que o jogo lê. Qualquer desenho do jogo pode ser aberto em "Começar de um sprite do jogo" para retoque; depois, o código vai para `public/js/art/sprites.js`.
- **Criar item:** nome, tipo, faixa e efeitos. A página calcula o poder e sugere o preço.

## Arquivos

| Arquivo | Papel |
|---|---|
| `index.html`, `app.js` | A página |
| `servidor.mjs` | Servidor local: serve a página, grava `rascunhos.json` e entrega o jogo (`public/`, com as cenas e a vila) e um ranking de exemplo para o preview das telas |
| `build.mjs` | Copia dos módulos do jogo (`public/js`) as declarações de arte e de dados e gera `jogo.js` |
| `validacao.js` | Desenhos em validação, ainda fora do jogo |
| `sons.js`, `mede-sons.mjs` | Sons em validação, a lista dos aprovados e a medição de todos |
| `armas.html`, `armas.js`, `confere-armas.mjs` | Catálogo de armas novas (`/armas`), ainda fora do jogo, e o comando que confere as regras dele |
| `exporta-armas.mjs` | Leva ao jogo as faixas já integradas do catálogo (`npm run atelie:armas`) |
| `armas-revisao.json` | O que o autor marcou em `/armas`: aprovada ou mudar, com a descrição. A página grava sozinha |
| `cena.js` | Roda dentro do jogo, no preview "Telas e menus": monta um estado de exemplo e abre a tela pedida. Com `&app=1` no endereço, a cena pode ser instalada na Tela de Início do simulador |
| `exporta-itens.mjs` | Gera a lista de itens do jogo a partir de `rascunhos.json` (`npm run atelie:itens`) |
| `jogo.js` | Gerado a cada abertura. Fica fora do git |
| `rascunhos.json` | A lista de itens e os sprites em rascunho. Vai para o git |

## Formato de `rascunhos.json`

Um objeto em que cada chave é o identificador de um registro.

Item:

```json
{
  "tipo": "item",
  "nome": "Botas de Convés",
  "icone": "👢",
  "slot": "b",
  "faixa": "intermediario",
  "efeitos": { "mov": 1 },
  "preco": 24,
  "nota": "",
  "linhas": ["..kkkk....", "..kddk....", "…"],
  "atualizadoEm": "2026-12-22T14:27:00.000Z"
}
```

- `slot`: `w` arma, `a` armadura, `t` amuleto, `b` bota.
- `faixa`: `inicial`, `intermediario`, `forte` ou `epico`.
- `efeitos`: `atk` ataque, `max` vida máxima, `red` redução de dano, `mov` movimento, `maxMp` mana máxima, `healKill` cura ao abater, `range` alcance.
- `icone`: o emoji que o jogo mostra hoje. `linhas`: o ícone em pixel art, 10 linhas de 10 letras da paleta, com `.` para transparente.

Sprite em rascunho:

```json
{ "tipo": "sprite", "nome": "midna", "categoria": "miniboss", "linhas": ["…10 linhas…"], "atualizadoEm": "…" }
```

## Régua de poder e preço

Tirada dos itens que o jogo já tinha: +1 de ataque vale 12 dobrões, +3 de vida vale 12 e +1 de redução vale 24. Para os efeitos novos, os pesos são uma proposta: movimento 24, mana máxima 12, cura ao abater 10 por ponto e alcance 30.

Regras por faixa que a bancada confere:
- inicial: 1 efeito, entre ataque, vida e redução;
- intermediário e forte: até 2 efeitos; movimento, mana e cura ao abater entram a partir de intermediário;
- alcance só em forte e épico; épico pode ter até 3 efeitos.

## Depois de mudar a arte do jogo

Nada a fazer: o servidor roda o `build.mjs` ao iniciar. Se uma declaração do jogo for renomeada, o `build.mjs` avisa qual não encontrou; a lista do que ele copia está no topo do arquivo.
