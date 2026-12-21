# Requisitos do jogo publicado

## Objetivo e experiência
Manter uma versão jogável em português brasileiro de *Ship Of The Dead: Captain Vesbend*. O HTML mais recente fornecido pelo usuário é a fonte canônica para o jogo; não sobrescrever o original nem a cópia antiga de trabalho.

## Jogo
O jogador explora um navio pirata fantasma por salas conectadas, com portas, minimapa, obstáculos, encontros e uma sala de chefe. Preservar as regras e a geração definidas em `CONFIG_MAP`, as seis classes, combate, cartas, níveis, mana, poções, itens, loja e efeitos existentes. Aumentar moderadamente a dificuldade com PV base dos inimigos 10% maiores e escalonamento por calor de 10% por ponto, sem alterar mapa nem quantidade de salas.

## Nick e ranking
- Antes de selecionar personagem e zarpar, o jogador precisa confirmar um Nick de 2 a 16 caracteres. O valor fica lembrado neste navegador e pode ser ajustado antes de iniciar uma sessão.
- O Nick aparece publicamente no placar; não solicitar nome real, e-mail ou outros dados pessoais.
- Abaixo da seleção de personagem, a tela inicial mostra o Top 10 geral (não separado por classe) e um botão para expandir e ver a lista completa. O ranking também fica acessível pelo menu in-game. Cada entrada mostra sprite da classe, Nick, andar, salas limpas e nível. Sem resultados, a lista fica vazia, sem mensagem ou linha artificial.
- Abaixo do Top 10, uma comparação visual por classe mostra apenas classes com partidas: barra do melhor andar alcançado, marca da média de andares e quantidade de partidas. Não é um ranking separado por classe; sem partidas, o comparativo fica vazio.
- Cada Nick normalizado mantém apenas seu melhor resultado. Critério de ordenação: andar mais alto (campo `cycle` no sistema); em empate, mais salas limpas; depois, nível mais alto. O resultado da viagem é enviado ao final da partida.
- Cada partida tem um identificador único para deduplicar reenvios e manter corretas as estatísticas agregadas por classe.
- É um placar por Nick, sem conta/autenticação. Como o jogo roda no navegador, dados de score enviados pelo cliente podem ser manipulados; validar formato e limites reduz erros, mas não torna o ranking antitrapaça.

## Interface e controles
Preservar pixel art modular, HUD temática, contraste de estados, controles adaptados a toque e teclado, botões de recentralizar/zoom out/zoom in nesta ordem e câmera arrastável. Manter alcances distintos de ataque e movimento. O ranking deve seguir a moldura e a paleta atuais e usar a pixel art do personagem da partida.

## Plataforma e persistência
O site usa backend Node.js e banco MySQL gerenciado para o ranking compartilhado; os dados locais de recorde e Nick permanecem no navegador conforme apropriado. Arquivos do jogo ficam em `public/`, e a rota de página `/` consta em `public/manus-routes.json`. A publicação serve `/api/*` e `/healthz` pelo servidor e a página estática por `public/`.

## Critérios de validação
Verificar sintaxe JavaScript, carregamento sem erros, Nick obrigatório e persistente, acesso ao ranking pelo menu, visualização do sprite da classe por entrada, API de validação e melhor score por Nick em banco isolado, rota HTTP, saúde do servidor e entrega dos arquivos estáticos. Não relatar como testado qualquer fluxo não exercitado no navegador ou ambiente isolado.
