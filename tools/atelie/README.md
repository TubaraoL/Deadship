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
- paleta de 14 cores e a letra de cada uma, mais os tons novos da arte em 16×16;
- classes, com o provador de equipamentos e as camadas do herói;
- inimigos, chefe e objetos de cenário;
- cartas, consumíveis e relíquias;
- mapas: a grade do navio, as cores do minimapa, os pisos e as regras de tamanho.

**Arte em 16×16:** a arte nova (as seis classes com as camadas do herói, os inimigos e o cenário), ao lado da versão de hoje e sobre o piso do navio, no tamanho em que aparece no jogo. Faltam os ícones dos itens. Os desenhos e os tons novos ficam em `arte16.js` até serem aprovados e irem para o jogo.

**Lista de itens:** os itens planejados para o jogo, com ícone em pixel art, faixa, efeitos e preço. O brilho do ícone mostra a faixa: branco para inicial, verde para intermediário, roxo para forte e dourado para épico.

**Bancada:**
- **Criar sprite:** grade de 10×10 (arte atual) ou de 16×16 (arte nova), com a paleta do jogo e os tons novos. O código gerado é o formato que o jogo lê. Os desenhos do lote piloto podem ser abertos em "Começar de um sprite do jogo".
- **Criar item:** nome, tipo, faixa e efeitos. A página calcula o poder e sugere o preço.

## Arquivos

| Arquivo | Papel |
|---|---|
| `index.html`, `app.js` | A página |
| `servidor.mjs` | Servidor local: serve a página e grava `rascunhos.json` |
| `build.mjs` | Copia dos módulos do jogo (`public/js`) as declarações de arte e de dados e gera `jogo.js` |
| `arte16.js` | Arte nova em 16×16: tons novos da paleta e os desenhos em validação |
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
