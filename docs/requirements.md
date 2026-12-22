# Requisitos do jogo publicado

## Objetivo e experiência
Manter uma versão jogável em português brasileiro de *O Navio Amaldiçoado do CAPITÃO!! Vesbend*, acessível pelo navegador e instalável no celular como app em tela cheia. O jogo é feito de `public/index.html` (marcação), `public/css/` (estilo) e `public/js/` (regras, em módulos).

## Jogo
O jogador explora um navio pirata fantasma por salas conectadas, com portas, minimapa, obstáculos, encontros e uma sala de chefe. Preservar as regras e a geração definidas em `CONFIG_MAP`, as seis classes, combate, cartas, níveis, mana, poções, itens, loja e efeitos existentes. Aumentar moderadamente a dificuldade com PV base dos inimigos 10% maiores e escalonamento por calor de 10% por ponto, sem alterar mapa nem quantidade de salas.

## Nick e ranking
- Antes de selecionar personagem e zarpar, o jogador precisa confirmar um Nick de 2 a 16 caracteres. O Nick fica lembrado neste navegador: com um Nick válido salvo, o jogo abre direto na tela inicial, e "Trocar Nick" permite mudá-lo.
- O Nick aparece publicamente no placar; não solicitar nome real, e-mail ou outros dados pessoais.
- Abaixo da seleção de personagem, a tela inicial mostra o Top 10 geral (não separado por classe) e um botão para expandir e ver a lista completa. O ranking também fica acessível pelo menu in-game. Cada entrada mostra sprite da classe, Nick, andar, salas limpas e nível. Sem resultados, a lista fica vazia, sem mensagem ou linha artificial.
- Abaixo do Top 10, uma comparação visual por classe mostra apenas classes com partidas: barra do melhor andar alcançado, marca da média de andares e quantidade de partidas. Não é um ranking separado por classe; sem partidas, o comparativo fica vazio.
- Cada Nick normalizado mantém apenas seu melhor resultado. Critério de ordenação: andar mais alto (campo `cycle` no sistema); em empate, mais salas limpas; depois, nível mais alto. O resultado da viagem é enviado ao final da partida.
- Cada partida tem um identificador único para deduplicar reenvios e manter corretas as estatísticas agregadas por classe.
- É um placar por Nick, sem conta/autenticação. Como o jogo roda no navegador, dados de score enviados pelo cliente podem ser manipulados; validar formato e limites reduz erros, mas não torna o ranking antitrapaça. Um limite de envios por IP (firewall da Vercel) reduz abuso.

## Tela inicial e modos de jogo
- A tela inicial tem um bloco só, com uma aba por modo: História e Arcade. A aba aberta é a do último modo jogado (Arcade no primeiro acesso). A aba História mostra "EM BREVE" até o modo ser lançado.
- Sem viagem salva no modo, o bloco mostra o carrossel de classes e "Zarpar". Com viagem salva, mostra "Continuar viagem", o resumo (classe, andar, salas limpas) e "Nova viagem".
- "Nova viagem" com viagem salva pede confirmação. Ao confirmar, a viagem abandonada envia o resultado ao ranking, como se tivesse terminado ali, e é apagada.

## Progresso salvo
- A viagem em andamento fica salva no aparelho, uma por modo, sem sincronizar entre aparelhos. A classe da viagem salva não muda ao continuar.
- O jogo salva fora de combate: ao entrar numa sala, ao limpá-la e ao comprar, equipar, descansar, pegar carta ou dobrões, usar poção e escolher a melhoria de nível.
- Durante o combate nada é salvo. Quem fecha o jogo no meio de uma luta volta ao momento em que entrou na sala; os inimigos nascem de novo.
- Ao continuar, as janelas obrigatórias reabrem (melhoria de nível e "Ciclo concluído"); as opcionais (loja, menu, equipamentos) voltam fechadas.
- No Arcade, morrer apaga a viagem salva e envia o resultado ao ranking; vencer o chefe mantém a viagem e segue para o próximo ciclo.
- Uma viagem salva ilegível ou de versão incompatível é descartada com o aviso "Sua viagem anterior não pôde ser recuperada após a atualização", sem travar a abertura.

## Resultados sem conexão
- Se o envio do resultado falhar, o jogo tenta mais uma vez após cerca de 2 segundos.
- Persistindo a falha, ou sem conexão, a partida fica guardada no aparelho (até 20) e é enviada automaticamente, uma por vez, ao abrir o jogo, ao voltar a conexão e após cada envio bem-sucedido. Cada partida usa o Nick com que foi jogada.
- Resultado recusado por dado inválido sai da fila; falha de rede, erro do servidor ou limite de envios o mantém na fila.
- A tela inicial mostra quantos resultados aguardam conexão e um aviso curto quando a fila é enviada.
- O horário do recorde é o do servidor no momento do envio.

## App instalável (PWA)
- O jogo pode ser instalado na tela inicial e abre em tela cheia, sem barras do navegador, travado em retrato.
- No Android/Chrome, a tela do Nick (abaixo do cartão) e a tela inicial mostram um botão "Instalar app" quando o navegador permite; no iPhone, uma dica de "Adicionar à Tela de Início". Nada disso aparece com o jogo já instalado.
- Depois da primeira visita, o jogo abre sem internet; só o ranking depende de rede.
- Ícones em pixel art nítida (192, 512 e versão maskable para Android).

## Interface e controles
Preservar pixel art modular, HUD temática, contraste de estados, controles adaptados a toque e teclado, botões de recentralizar/zoom out/zoom in nesta ordem e câmera arrastável. Manter alcances distintos de ataque e movimento. O ranking deve seguir a moldura e a paleta atuais e usar a pixel art do personagem da partida.

## Plataforma e persistência
- Hospedagem na Vercel: `public/` como site estático no CDN e a API do ranking como uma função Node.js em `/api`, na região de São Paulo.
- Banco Neon Postgres na mesma região, com branches separadas para produção, previews e desenvolvimento.
- Nick, viagem em andamento e fila de resultados ficam no navegador; o ranking compartilhado fica no banco.

## Critérios de validação
Verificar tipos (`npm run typecheck`) e testes (`npm test`), carregamento sem erros, Nick obrigatório e persistente, salvar e continuar a viagem (explorando, no meio de um combate, com janela obrigatória aberta e após morrer), acesso ao ranking pelo menu, sprite da classe por entrada, validação da API, melhor score por Nick e deduplicação por partida em banco de desenvolvimento, saúde da API (`/api/health`), entrega dos arquivos estáticos, instalação do PWA, abertura offline e envio da fila ao voltar a conexão. Não relatar como testado qualquer fluxo não exercitado no navegador ou em ambiente isolado.
