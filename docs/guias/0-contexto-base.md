# Contexto base para sessões de tarefa

Leitura obrigatória antes de qualquer guia desta pasta. Vale para uma sessão nova, sem nenhum contexto da conversa em que o jogo foi feito.

## O jogo em um minuto

*O Navio Amaldiçoado do CAPITÃO!! Vesbend* é um roguelike tático por turnos, em pixel art 16×16, jogado no navegador do celular em pé. O herói entra em salas, limpa os inimigos, ganha nível, itens e cartas, e enfrenta minibosses e chefes. Tem dois modos:

- **História:** Arco 1 (o navio, chefe Vesbend) e Arco 2 (a ilha, chefe Minsay, a Fênix). A dificuldade sobe com o ponto do arco.
- **Arcade:** andares sem fim, 1 a 20 no navio, 21 a 40 na ilha, e assim por diante.

**Um turno do herói:** movimento, ataques básicos (duelo de dados, com contra-ataque) e cartas de ação pagas com mana: cada uma da mão, uma vez por turno, com a mana cheia a cada turno. A ordem é livre. As cartas acertam sempre; o alvo só reduz metade do dado dele.

**Classes abertas:** Guerreiro, Arqueiro e Mago. No nível 9 o herói escolhe uma subclasse: Bárbaro ou Templário, Caçador ou Patrulheiro, Fogo ou Gelo. Assassino, Bardo e Ladino existem no código, mas estão bloqueados.

**Controles:** só os botões do console (direcional, A ataca, B usa a carta, X troca de carta, Y é a poção, L abre os equipamentos e R espera). O jogador não toca em casas do tabuleiro, então toda mecânica nova precisa escolher o alvo sozinha, pelo lado para onde o herói está virado. No PC há teclado e mouse ("Tela cheia do PC", em `docs/requirements.md`), mas o clique só vira o herói para o alvo: a regra continua valendo.

## Onde está cada coisa

| Preciso de | Arquivo |
|---|---|
| Regras de combate, estados, cartas, lobo | `docs/regras-de-combate.md` |
| O que o jogo faz, por assunto | `docs/requirements.md` |
| Módulos, PWA e como rodar | `docs/architecture.md` |
| Decisões, listas aprovadas e o que falta | `docs/plano-desenvolvimento.md` (comece por "Ponto de retomada") |
| **Todos os números de balanceamento** | `public/js/config.js`, marcados com `// BALANCE` |
| Classes, subclasses, cartas, inimigos, itens | `public/js/data/` |
| Efeito de cada carta | `public/js/cards/` (um arquivo por classe) |
| Desenhos | `public/js/art/sprites.js` |
| Ateliê (catálogo, validação de arte, telas) | `tools/atelie/`, com `README.md` próprio |
| Simulador de balanceamento | `tools/balanceamento/` |

O jogo são módulos ES carregados direto pelo navegador, sem framework e sem build. Arquivo novo em `public/js` ou `public/cenas` precisa entrar na lista de `public/sw.js`, e a `VERSION` sobe junto; há teste que acusa.

## Regras de trabalho do autor

1. **Responder sempre em português do Brasil**, com acentuação correta. Código e comandos em inglês, como já estão.
2. **Commits e pushs são do autor.** Entregar os comandos em blocos separados (`git add -A`, `git commit -m '...'`, `git push`) e não executar. Mensagem curta, em português, com prefixo (`feat(escopo):`, `fix(escopo):`, `docs:`), **sem linha de assinatura ou crédito**. Aspas simples na mensagem, por causa do `!!`.
3. **Branch:** tudo segue na `feat/beta0.1`, que só vai para a `main` no fim do plano. Não sugerir branch nova nem PR.
4. **Decisão vira rodada de perguntas antes do código**, no formato `❓ **Qn** - **título**: pergunta` e `➡️ recomendação`, escrita para que "sim" aceite a recomendação. Pedido pontual e já definido: executar direto.
5. **Dois pedidos em ordem** ("antes de X, me diga Y"): responder Y e esperar.
6. **Arte nova passa pelo ateliê** e só entra no jogo depois de aprovada.
7. **Penitência tem de doer.** Em carta ou item com bônus e desvantagem, desvantagem leve é recusada.
8. Quando ele pede avaliação, quer o custo e o problema reais, ditos com clareza, e o que não foi verificado.
9. **Menor mudança possível.** Não melhorar o que não foi pedido; anotar e perguntar.

### Segurança
- Nunca ler nem mostrar `.env*`. O `.env.local` existe e aponta para um banco de verdade.
- **`npm test` grava no banco de desenvolvimento: não rodar sem autorização.** Use os testes sem banco, abaixo.
- Não instalar dependências, não fazer deploy, não mexer em produção.

## Comandos do dia a dia

```bash
node --import tsx --test "test/**/*.test.ts"
```

```bash
npm run typecheck
```

```bash
npm run atelie
```

```bash
npm run balancear -- classe todas
```

O ateliê abre em http://127.0.0.1:3131. Se a porta já estiver ocupada, ele provavelmente está ligado em outra sessão: use-o, e não derrube o processo.

## Várias sessões ao mesmo tempo

Sessões na mesma pasta dividem os arquivos. Antes de editar, rode `git status`; o trabalho sem commit de outra sessão não deve ser desfeito nem "arrumado". Duas sessões não devem editar juntas `config.js`, `data/cards.js`, `tools/atelie/rascunhos.json` nem `tools/balanceamento/referencia.json`: se precisar de um deles, avise o autor. Medir com o simulador é sempre seguro, porque os ajustes de teste (`--ajuste`) não tocam em arquivo nenhum.

## Como terminar uma tarefa

1. Testes sem banco e `npm run typecheck` sem erros.
2. O que muda na tela, conferido no navegador (ateliê ou jogo).
3. Documentação do assunto atualizada: `regras-de-combate.md` para regra, `plano-desenvolvimento.md` para decisão.
4. Resumo para o autor: o que mudou, o que foi conferido, **o que não foi**, e os comandos de commit.

## Os guias

| Guia | Para quê |
|---|---|
| `1-balanceamento-de-classes.md` | Medir uma classe, dar a nota de 0 a 100 e propor ajustes |
| `2-criar-itens.md` | Criar itens, validar no ateliê e dar nota |
| `3-criar-inimigos.md` | Criar mobs, minibosses e chefes |
| `4-cartas-e-subclasses.md` | Criar carta, subclasse ou abrir uma classe bloqueada |
| `5-arte-e-cenas.md` | Desenhar sprites, ícones e cenas no padrão do jogo |
| `6-efeitos-sonoros.md` | O que precisa de som, onde ligar e em que ordem (nada feito ainda) |

**Para abrir uma sessão filha**, basta dizer, por exemplo: "Leia `docs/guias/0-contexto-base.md` e `docs/guias/1-balanceamento-de-classes.md` e faça uma rodada de balanceamento do Patrulheiro".
