# Arquitetura e direção visual

## Produto
Jogo tático de exploração pirata em uma página HTML com renderização em Canvas, lógica de jogo em JavaScript e pixel art modular. A fonte visual e as regras canônicas permanecem em `public/index.html`; o jogo foi estendido com identificação obrigatória por Nick e ranking compartilhado.

## Direção visual aplicada

- **Movimento de design:** pixel art de aventura pirata com interface de console retrô.
- **Princípios:** preservar a identidade da HUD original; manter pixels nítidos; priorizar legibilidade em telas móveis; comunicar alcance, risco e recursos por cor e forma.
- **Cores:** azul-marinho e carvão para o mar e fundos; madeira e dourado para controles e molduras; ciano para mana/alcance; verde para movimento e vida; vermelho para ameaças.
- **Composição:** Canvas central para o tabuleiro, HUD compacta no topo e console de controles/cartas ancorado embaixo, adaptados a toque e teclado. O placar abre pelo menu e pela tela inicial.
- **Elementos de assinatura:** molduras de madeira e metal, brilho ciano de interface assombrada e sprites modulares em pixel art; cada entrada no ranking reutiliza o sprite da classe escolhida.
- **Interação e animação:** entradas diretas por toque/teclado, gestos para câmera/carrossel e animações curtas em passos discretos para manter a leitura pixelada.
- **Tipografia:** Press Start 2P para títulos/controles e fonte monoespaçada de sistema para texto funcional, com fallback local.
- **Essência da marca:** uma incursão tática, compacta e assombrada por um navio pirata; personalidade aventureira, áspera e lúdica.
- **Voz:** microtextos curtos e temáticos, por exemplo “Zarpar” e “Captain Vesbend”. A identidade/título existente será preservada; sem redesenho de marca nesta publicação.

## Estrutura, dados e execução

- `public/index.html`: jogo Canvas, tela obrigatória de Nick, ranking e sprites pixel art.
- `server.js`: servidor Node.js que entrega os arquivos estáticos e a API do placar (`GET /api/leaderboard`, `POST /api/scores`).
- `shipdead_leaderboard`: tabela MySQL gerenciada com um melhor recorde por Nick normalizado. A classificação prioriza ciclo, salas limpas e nível.
- `shipdead_runs`: histórico deduplicado por UUID de partida, usado para agregar partidas, ciclo médio, melhor ciclo e média de salas limpas por classe.
- O Nick fica no armazenamento local do navegador e é solicitado em cada nova sessão; é público no placar. Não há conta, e-mail nem verificação de identidade. Como a partida roda no cliente, os resultados enviados não são prova antitrapaça.
- A tela inicial coloca o Top 10 abaixo do carrossel de classes; a expansão e o menu in-game consultam o ranking completo (até 5.000 entradas). Sprites são desenhados pela mesma função pixel-art modular usada na seleção. Comparações destacam a maior média apenas com amostra mínima de três partidas.
- Pool `mysql2` usa TLS fora do ambiente local, limite de conexões e descarte de conexões ociosas antes do limite do banco. A tabela é criada idempotentemente na primeira chamada da API.
- Preview usa `node server.js` na porta 3000. A publicação mantém `public/` como build estático e usa container Node para a API; as rotas `/api/*` e `/healthz` vão ao servidor e `/*` aos arquivos estáticos.
- Não há autenticação de jogador ou dependências remotas além da fonte tipográfica já existente.
