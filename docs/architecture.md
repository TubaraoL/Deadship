# Arquitetura e direção visual

## Produto
*O Navio Amaldiçoado do CAPITÃO!! Vesbend*: jogo tático de exploração pirata em uma página HTML com renderização em Canvas, lógica de jogo em JavaScript e pixel art modular. A fonte visual e as regras canônicas permanecem em `public/index.html`. O jogo tem identificação obrigatória por Nick, ranking compartilhado e pode ser instalado como app (PWA), em tela cheia e jogável offline.

## Direção visual aplicada

- **Movimento de design:** pixel art de aventura pirata com interface de console retrô.
- **Princípios:** preservar a identidade da HUD original; manter pixels nítidos; priorizar legibilidade em telas móveis; comunicar alcance, risco e recursos por cor e forma.
- **Cores:** azul-marinho e carvão para o mar e fundos; madeira e dourado para controles e molduras; ciano para mana/alcance; verde para movimento e vida; vermelho para ameaças.
- **Composição:** Canvas central para o tabuleiro, HUD compacta no topo e console de controles/cartas ancorado embaixo, adaptados a toque e teclado. O placar abre pelo menu e pela tela inicial. O layout é pensado para celular em pé (retrato).
- **Elementos de assinatura:** molduras de madeira e metal, brilho ciano de interface assombrada e sprites modulares em pixel art; cada entrada no ranking reutiliza o sprite da classe escolhida.
- **Interação e animação:** entradas diretas por toque/teclado, gestos para câmera/carrossel e animações curtas em passos discretos para manter a leitura pixelada.
- **Tipografia:** Press Start 2P para títulos/controles e fonte monoespaçada de sistema para texto funcional, com fallback local.
- **Essência da marca:** uma incursão tática, compacta e assombrada por um navio pirata; personalidade aventureira, áspera e lúdica.
- **Voz:** microtextos curtos e temáticos, por exemplo “Zarpar” e “CAPITÃO!! Vesbend”.

## Visão geral

```
Navegador / app instalado (PWA)
  ├── public/  ── site estático, servido pelo CDN da Vercel
  │     index.html (jogo) · manifest.webmanifest · sw.js · icons/
  └── /api/*  ── uma função Vercel (Node.js, região gru1 — São Paulo)
                 api/index.ts → app Hono (src/api.ts) → Neon Postgres (São Paulo)
```

- **Hospedagem:** Vercel (plano Hobby). O `vercel.json` define o projeto como site estático (`"framework": null`, `"outputDirectory": "public"`), reescreve `/api/*` para a função `api/index.ts` e fixa a região das funções em `gru1`, a mesma do banco.
- **Banco:** Neon Postgres, ligado ao projeto pela integração Neon ↔ Vercel, que cria o `DATABASE_URL` (com pooler) e o `DATABASE_URL_UNPOOLED` (conexão direta). A produção usa a branch `production` da Neon; os previews e o desenvolvimento usam branches próprias.

## Estrutura do repositório

| Caminho | Papel |
|---|---|
| `public/index.html` | O jogo: Canvas, tela de Nick, ranking, sprites, fila offline de resultados e botão de instalar |
| `public/manifest.webmanifest`, `public/icons/` | Manifesto do PWA (tela cheia, retrato, cores e ícones 192/512/maskable) |
| `public/sw.js` | Service worker: guarda o jogo e a fonte para abrir offline; `/api` sempre vai à rede |
| `api/index.ts` | Entrada da função Vercel; restaura o caminho original da API e repassa ao Hono |
| `src/api.ts` | App Hono com as rotas `/api/health`, `GET /api/leaderboard` e `POST /api/scores` |
| `src/score.ts` | Schema Zod do envio, normalização do Nick, chave do Nick e cálculo do `rank_score` |
| `src/db.ts` | Acesso à Neon (driver HTTP `@neondatabase/serverless`) por trás da interface `RankingRepository` |
| `src/dev.ts` | Servidor local (`npm run dev`): a mesma API mais os arquivos de `public/` |
| `db/schema.sql`, `scripts/db-setup.ts` | Tabelas e índices; o script aplica o schema (idempotente) |
| `test/` | Testes unitários, de rotas (com repositório falso), da entrada da Vercel e de integração com o banco |
| `tools/atelie/` | Ateliê do Vesbend: ferramenta local com o catálogo de arte do jogo e a bancada de sprites e itens. Não vai para o site |
| `docs/plano-desenvolvimento.md` | Plano em fases das próximas entregas, com o ponto de retomada |

## API

| Rota | Comportamento |
|---|---|
| `GET /api/health` | `{"ok":true}` |
| `GET /api/leaderboard` | Top 10 (`?all=1` traz até 5.000), total de Nicks e estatísticas por classe |
| `POST /api/scores` | Recebe `{ nickname, classId, cycle, rooms, level, runId }`; valida com Zod e grava |

- Respostas da API levam `Cache-Control: no-store`. Erros de validação devolvem 400 com mensagem em português; corpo acima de 4 KB devolve 413; banco indisponível devolve 503 ("Ranking temporariamente indisponível.").
- O limite de envios por IP fica numa regra de rate limit do firewall da Vercel para `POST /api/scores`, porque memória de processo não é compartilhada entre instâncias serverless.

## Dados

- `shipdead_leaderboard`: um melhor recorde por Nick normalizado (`nick_key`, sem diferenciar maiúsculas/minúsculas). A classificação usa `rank_score = cycle × 1.000.000 + rooms × 1.000 + level`, ou seja, andar, depois salas limpas, depois nível. O recorde só é trocado quando o novo é estritamente maior.
- `shipdead_runs`: histórico deduplicado pelo UUID da partida (`run_id`), usado para partidas, andar médio, melhor andar e média de salas limpas por classe.
- O Nick fica no armazenamento local do navegador (`shipdeadNick`) e, se válido, dispensa a pergunta nas aberturas seguintes; é público no placar.
- A viagem em andamento fica em `shipdeadSave` (`localStorage`), com número de versão (`SAVE_VERSION`) e uma gaveta por modo: `arcade.run` e, reservadas para o Modo História, `historia.run`, `historia.checkpoint` e `historia.status`. Só os campos de `RUN_KEYS` são gravados; inimigos, portas e efeitos são recriados por `enter()` ao continuar. A gravação acontece fora de combate (`saveRun`). Mudança incompatível no formato pede aumentar `SAVE_VERSION`; campo novo recebe o padrão de `freshState()`. Não há conta, e-mail nem verificação de identidade. Como a partida roda no cliente, os resultados enviados não são prova antitrapaça.
- A tela inicial coloca o Top 10 abaixo do bloco do modo de jogo; a expansão e o menu in-game consultam o ranking completo. Comparações destacam a maior média apenas com amostra mínima de três partidas.

## PWA e modo offline

- **Instalação:** no Android/Chrome, a tela inicial mostra o botão "Instalar app" quando o navegador oferece a instalação; no iPhone, uma dica para usar "Adicionar à Tela de Início". Instalado, o jogo abre em tela cheia e travado em retrato.
- **Offline:** o service worker busca a página na rede primeiro (para pegar versões novas) e cai para o cache após 4 s ou sem conexão. Ícones e manifesto vêm do cache; a fonte Press Start 2P é guardada na primeira visita.
- **Atualização:** mudanças no `index.html` chegam sozinhas quando o jogador está online. Ao trocar ícones ou o manifesto, aumente `VERSION` em `public/sw.js` para os aparelhos baixarem a versão nova.
- **Fila de resultados:** se o envio do resultado falhar, o jogo tenta de novo após cerca de 2 s; se ainda falhar (ou se estiver offline), guarda a partida no `localStorage` (até 20). A fila é reenviada, uma partida por vez, ao abrir o jogo, ao voltar a conexão e após cada envio bem-sucedido. Erro 400 (dado inválido) descarta a partida; 5xx, 429 ou falta de rede a mantém. Reenviar é seguro porque o servidor ignora `runId` repetido. O horário registrado é o do envio.
- O endereço (domínio) define a instalação e os dados locais: trocar de domínio exige reinstalar e perde Nick, viagem salva e fila guardados no aparelho (o ranking fica no banco).

## Desenvolvimento local

Requisitos: Node.js 22 ou mais recente e um `.env.local` na raiz (fora do git) apontando para uma branch de **desenvolvimento** da Neon — nunca a `production`:

```
DATABASE_URL=postgresql://...(com -pooler)
DATABASE_URL_UNPOOLED=postgresql://...(sem -pooler)
```

| Comando | O que faz |
|---|---|
| `npm install` | Instala as dependências |
| `npm run db:setup` | Cria tabelas e índices no banco do `.env.local` (usa a conexão direta) |
| `npm run dev` | Jogo e API em http://localhost:3000 (sem `DATABASE_URL`, o ranking responde 503) |
| `npm test` | Testes; o de integração só roda com `DATABASE_URL` e grava Nicks de teste nesse banco |
| `npm run typecheck` | Verificação de tipos |
| `npm run atelie` | Abre o Ateliê do Vesbend em http://127.0.0.1:3131 (ver `tools/atelie/README.md`) |

O service worker não registra no navegador embutido de alguns editores; use Chrome ou Edge para testar o PWA.

## Deploy

- Cada push gera um deploy de **preview** na Vercel (protegido por login por padrão); a branch `main` vai para **produção**.
- Antes do primeiro uso de um banco novo (produção ou branch de preview), rode `npm run db:setup` apontando para ele.
- Variáveis de ambiente de produção e preview vêm da integração com a Neon; não cadastre URLs de banco à mão.
- Dependências remotas do front: apenas a fonte tipográfica do Google Fonts.
