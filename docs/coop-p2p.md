# Coop para duas pessoas por P2P: levantamento e propostas

**29/12/2026.** O autor pediu para saber o trabalho de um coop P2P e ver propostas; aprovou o **Arcade em dupla**. Está na `main`, com o nome de Pesadelos unidos. As decisões estão nas rodadas, mais abaixo.

## Ponto de parada (30/12/2026)

**Quem retomar começa por aqui.** Os **Pesadelos unidos** (o Arcade em dupla) estão **na `main`**, pelo PR #9 (`339dd94`, 29/12/2026). O autor disse que até agora está tudo funcional e que relata qualquer problema. **Nada pendente no código.**

**Quando vier um relato:**
1. Separar em defeito (corrigir), número (medir e ajustar) ou decisão (rodada de perguntas). Pedir o aparelho, a rede e a mensagem que apareceu.
2. "Não cria a sala" no jogo publicado: conferir primeiro se a tabela `shipdead_coop_rooms` existe no banco `production`.
3. Mudou qualquer arquivo do jogo: subir `VERSION` em `duo.js` e `sw.js`, juntas (hoje `v46`). Com versões diferentes, os dois aparelhos não jogam juntos.

**Onde ver as telas:** ateliê, aba "Telas e menus", grupo "Pesadelos unidos" (18). A Prova em dupla continua só em `/teste/dupla.html`.

**Encerrar sem o parceiro (Q26):** na janela de espera e na cama, com aviso antes. Quem encerra recebe os dobrões negros na hora; o outro recebe os dele quando os dois se acharem de novo (`giveUp` e `done`).

**Já decidido para o Arcade (rodadas 1 e 2):** turno dos dois; amigos por código; quem cai volta com 30% da vida ao vencer a sala; dobrões iguais, e carta, item de chefe e loja de cada um; classes repetidas, com o nick; cada um leva o personagem da vila; experiência inteira para os dois; porta, escada e cama com um chamando e o outro confirmando; sem fogo amigo; na queda, 2 minutos de espera e depois a viagem fica guardada para os dois; dobrões negros inteiros para cada um; fora do ranking; viagem salva num lugar próprio.

**Como a viagem funciona, no código:**
- **`trip.js`**, as regras: `startTrip`/`resumeTrip` (começar e continuar), `keepTrip` (guardar), `endRoom` (prêmio de cada um), `want`/`unwant`/`settle` (o que pede os dois), `bothWatch` (a cena que os dois assistem) e `due` (nível, subclasse e fim do andar abrem sozinhos, para o herói do aparelho).
- **`screens/dream.js`**, as telas; criar a sala, o código, a espera e as placas são de `screens/duo.js`, junto com a Prova.
- **`duo.js`**: `sleepTogether` começa a partida; `NOW` são os pedidos que não esperam a vez (porta, recusa, Selo, fim de cena); `copia` leva a viagem guardada ao outro aparelho.
- **Prêmio no chão, loja e descanso** têm dono: `drops[].by`, `stocks[i]`, `rested[i]`.
- **Selo:** em dupla o enigma fica em `G.seal`, e as regras, em `SEAL_DO` (`screens/seal.js`).
- **Guardado** em `chars[classe].dupla`: `run` (com `me`, qual dos dois é o deste aparelho) e `done` (os que já acabaram, para ninguém receber duas vezes).

**Como conferir:** o jogo de uma pessoa tem de continuar idêntico (mesma semente, mesmo resultado, comparando com a versão anterior); `test/dupla-em-jogo.mjs`, com as lutas embaralhadas; `test/pesadelo-em-jogo.mjs`, com as regras da viagem; `tools/balanceamento/pesadelo.mjs`, que joga viagens inteiras; e a partida pela rede em dois navegadores separados, com armazenamento próprio. O navegador de dentro do aplicativo do Claude não alcança outros aparelhos da rede.

**A vigiar:** o ritmo de esperar o outro, quedas em outras operadoras, pausas de minutos e as duplas com Templário, que nas viagens automáticas passam do alvo.

## Resposta curta

Dá para fazer, e o jogo ajuda: é por turnos, então a demora da rede quase não aparece, e o estado inteiro da viagem é um objeto só (`G`), pequeno e fácil de enviar. **O trabalho maior não é a rede; é o jogo aprender a ter dois heróis.** Hoje ele supõe um só em 489 lugares, de 38 arquivos (`G.h`).

"P2P" não é "sem servidor". Os dois aparelhos conversam direto durante a partida, mas precisam de um servidor por alguns segundos para se encontrarem. E uma parte das conexões não consegue ser direta e precisa de um retransmissor (TURN).

## O que foi testado

Ensaio numa cópia do jogo, fora do repositório, com o motor do simulador. Dois heróis na mesma sala, jogados pelo jogador automático, **em revezamento e sem rede**.

**A ideia que barateia tudo: o herói da vez.** Cerca de 30 campos de `G` são do herói (vida, mana, mão, recargas, escudos, lobo, contadores da arma...) e o resto é da sala. O ensaio guarda uma ficha por herói e troca a ficha antes de cada ação. Assim, os 489 usos de `G.h` continuam certos: passam a significar "quem está agindo" ou "quem está apanhando". Bastaram remendos em três arquivos (`state.js`, `combat.js`, `ai.js`).

| O que foi medido | Resultado |
|---|---|
| Lutas em dupla sem erro | Todas: comuns do navio, comuns da ilha com subclasses, Luna e Nayru |
| Tamanho do estado completo | Até 10 KB; 2,6 KB comprimido |
| Estado enviado e recriado no meio da luta (JSON) | 1.165 vezes, com o mesmo resultado das lutas sem isso |

O último número importa para a queda de conexão: quem voltar recebe o estado e continua de onde parou.

### Dificuldade em dupla (120 lutas por linha)

| Sala | Sozinho | Dupla, inimigos iguais | Dupla, vida ×1,75 | Dupla, vida ×2 |
|---|---|---|---|---|
| Ilha: 2 Marujos, 2 Atiradores, 1 Craca | perde 33% da vida, 5,4 rodadas | 14%, 3,9 | 30%, 5,5 | 33%, 6,2 |
| Luna | 19%, 5,0 | 7%, 3,1 | 16%, 5,4 | não medido |
| Nayru | 31%, 3,5 | não medido | 19%, 4,1 | não medido |

Ponto de partida: **vida dos inimigos entre ×1,75 e ×2**. A Nayru precisa de mais que vida. Guias da comunidade falam em cerca de +75% de vida para dois jogadores no Slay the Spire 2, mas divergem entre si.

### O que o ensaio não cobriu
Rede de verdade, telas, golpes em área pegando os dois, Fênix e Selo, mapa, portas, loja, saque, subida de nível, salvamento e cenas. O jogador automático também não combina jogadas como duas pessoas.

## Onde está o trabalho

| Parte | O que muda | Peso |
|---|---|---|
| Dois heróis nas regras | Ficha por herói; inimigo escolhe em quem bater; áreas, empurrões e Fênix valem para os dois; um cai e o outro segue | Grande |
| Telas | Cada um vê a própria mão, vida e mana, mesmo na vez do outro; o parceiro aparece no tabuleiro e num painel pequeno | Grande |
| Janelas | `G.modal` é uma só e guarda texto ou função (68 usos em 22 arquivos): loja, nível, cartas e EQUIP precisam ser de cada um | Médio |
| Efeitos e sons no aparelho do convidado | São cerca de 450 chamadas, mas todas passam por poucas funções (`fx`, `fl`, `snd`): grava-se ali e envia | Médio |
| Conexão | Criar sala, entrar com código, perceber queda, reconectar, conferir se os dois têm a mesma versão | Médio |
| Viagem | Mapa, portas, saque, dobrões, nível e salvamento em dupla | Médio |
| Números | Ensinar a dupla ao simulador e medir | Pequeno |

## Rede: opções

### Quem manda na partida

| Opção | Como é | Avaliação |
|---|---|---|
| **Anfitrião manda** ➡️ | O aparelho de quem criou a sala roda as regras. O outro envia comandos ("andar", "carta 2") e recebe o estado | Os dois não divergem, e reconectar é só reenviar o estado. O anfitrião pode trapacear, o que entre amigos pesa pouco |
| Os dois calculam igual | Só os comandos viajam; cada um calcula tudo | Gasta menos rede, mas qualquer diferença estraga a partida. Exige controlar todos os sorteios e a ordem das esperas |

### Como os dois se encontram

| Opção | A favor | Contra |
|---|---|---|
| **Rota na nossa API, com código de sala** ➡️ | Usa a Vercel e o banco que já existem; sem biblioteca e sem terceiros | Uma tabela nova no banco (precisa de autorização) |
| Trystero | Sem servidor nosso; cerca de 46 KB; as mensagens de encontro vão cifradas | Depende de retransmissores públicos de terceiros; há relato aberto de redes diferentes que não se acham. Licença não conferida |
| PeerJS | Muito usado | O servidor grátis é compartilhado; a própria página recomenda ter o seu em produção |
| WebSocket na Vercel | Encontro instantâneo | A conexão cai em 300 s no plano grátis, e duas pessoas podem cair em instâncias diferentes, o que pede um Redis |

O encontro troca poucas mensagens, então consultar a API a cada um ou dois segundos, só enquanto a sala espera, resolve.

### Quando a conexão direta não sai
- **Com que frequência:** as fontes falam em 10% a 25% das conexões. As medições que achei são de 2016 e 2017 e vão de 8% a 22%. Redes de celular estão entre os casos mais comuns.
- **Solução:** um retransmissor. O da Cloudflare dá 1.000 GB por mês e depois cobra US$ 0,05 por GB. Pela minha conta (cerca de 12 MB por viagem, comprimido), isso cobre dezenas de milhares de viagens.
- **O que exige:** conta do autor na Cloudflare e uma chave secreta guardada no servidor. Não confirmei se pedem cartão no cadastro.

## Riscos
- **iPhone bloqueado ou em segundo plano:** o Safari suspende a conexão. Se for o do anfitrião, a partida para para os dois. Reconectar é obrigatório, não enfeite. Falta testar em aparelho.
- **IP visível:** numa conexão direta, cada aparelho conhece o IP do outro. Entre amigos é aceitável; com desconhecidos, seria melhor passar tudo pelo retransmissor.
- **Versões diferentes:** o jogo fica guardado no aparelho (PWA). Os dois precisam comparar a versão antes de começar.
- **Ranking:** viagem em dupla não pode disputar com a de uma pessoa.
- **Manutenção:** toda arma, carta ou monstro novo passa a precisar funcionar com dois heróis.

## Propostas

| | A. Prova em dupla | B. Arcade em dupla ➡️ | C. História em dupla |
|---|---|---|---|
| O que é | Uma sala de miniboss ou chefe, com builds prontas | A viagem do Arcade inteira, a dois | Os dois arcos, a dois |
| Reaproveita | Combate e laboratório de builds | Tudo de A, mais mapa, loja e saque | Tudo de B |
| Trabalho a mais | Dois heróis, telas e rede | Janelas, viagem, salvamento e medição por andar | Cenas, checkpoint e progresso de duas pessoas em pontos diferentes |
| Tamanho | Médio | Grande | Muito grande |
| Risco | Divertir pouco depois de algumas partidas | Mais regras para decidir | Mexer no progresso salvo de quem já joga |

**Recomendação: B, passando por A.** A Prova em dupla é a primeira parte jogável do Arcade em dupla; se não divertir, paramos ali. A História fica para depois.

### Etapas de A e B
1. **Teste de conexão:** uma página fora do jogo, para o autor ligar dois celulares em Wi-Fi e 4G. Responde cedo se o retransmissor é indispensável.
2. **Dois heróis no motor, sem rede:** o jogo de uma pessoa tem de continuar idêntico. O simulador aprende a dupla.
3. **Prova em dupla pela rede:** primeira versão jogável (proposta A). Pronta, só como página de teste: o autor decidiu ir direto para a etapa 4.
   **Etapa 4, Pesadelos unidos:** na `main` (PR #9).
4. **Arcade em dupla:** mapa, saque, loja, nível, salvamento e reconexão (proposta B).
5. **Números e retransmissor,** antes de abrir para todo mundo.

## Andamento

**Etapa 3, Prova em dupla pela rede: funcionando em 29/12/2026.** Por decisão do autor, não ganha botão no jogo. Joga-se em `/teste/dupla.html`; as prévias estão no ateliê, em "Telas e menus", grupo "Prova em dupla".

- **Quem manda:** o aparelho de quem cria a sala roda as regras (`public/js/duo.js`). O convidado envia comandos e recebe só o que mudou (`duo-sync.js`): em média 118 bytes por jogada, sem compressão. Quem o jogo aponta (quem segura o herói, a presa do arpão) viaja por número e continua sendo o mesmo do outro lado.
- **Encaixe no jogo:** `wire.js`, um desvio nos comandos (andar, atacar, carta, poção, alvo, encerrar) e nos efeitos e sons. Vazio, não faz nada. A tela mostra sempre a ficha do dono do aparelho (`view`, em `party.js`).
- **Queda:** depois de 3 s parada, a luta pausa e avisa. Se a ligação cair, quem criou reabre a mesma sala e o convidado volta sozinho, por até 2 minutos. No teste, voltou em 2,8 s com a luta igual.
- **Versões:** os dois aparelhos comparam `VERSION`, de `duo.js`; um teste a prende à do service worker. **Ao subir uma, suba a outra.**
- **Conferido:** celular com PC e PC com celular, em dois navegadores separados nesta máquina: lutas inteiras, revanche, troca de luta, queda e volta, saída, menu aberto durante a ação do outro, prévia de carta e clique no tabuleiro. A cópia do convidado foi comparada com a do anfitrião em mais de 40 mil jogadas embaralhadas. **Falta jogar em dois aparelhos de verdade.**
- **Fora da Prova:** a Fênix (o Selo e a cena final entram na etapa 4), e seguir sozinho depois dos 2 minutos.

**Dificuldade com as builds sugeridas** (`tools/balanceamento/prova.mjs`, jogador automático, 36 a 45 lutas por linha):

| Adversário | Começo | Meio | Fim |
|---|---|---|---|
| Sala comum | vence 100% | 100% | 100% |
| Midna | 100% | 100% | 87% |
| Nayru | 100% | 98% | 51% |
| Luna | 100% | 100% | 100% |
| Vesbend | 56% | 100% | 100% |
| As três irmãs (com 63% da vida e 80% do ataque) | 92% | 84% | 44% |

### Rodada 3: respondida (29/12/2026)

| Nº | Pergunta | Resposta do autor |
|---|---|---|
| Q14 | Onde fica a entrada da Prova em dupla? | **"Vamos fazer direto o Arcade em dupla."** A Prova não entra no jogo |
| Q15 | Qual formato das placas na luta? | **B:** só o parceiro e o aviso da vez |
| Q16 | Quem está na lista de adversários? | Excluída: vai direto para o Arcade |
| Q17 | De onde vem a build? | Excluída: vai direto para o Arcade |
| Q18 | A Prova dá prêmio? | Excluída: vai direto para o Arcade |

**Etapa 1, teste de conexão: concluída, funciona no Wi-Fi e no 4G (29/12/2026).** A página é `/teste/`; o jogo não tem link para ela.

- **Encontro:** `src/rooms.ts`, com quatro rotas em `/api/rooms`. A sala tem um código de 5 letras, vale 10 minutos, aceita uma pessoa e some assim que os dois se acham, porque os dados de conexão têm o IP de cada um. No máximo 500 salas abertas.
- **Conexão:** `public/js/net.js` (`hostRoom`, `joinRoom`), que o jogo também vai usar.
- **Banco:** a tabela `shipdead_coop_rooms` (`db/schema.sql`) precisa existir em cada banco da Neon. Em `vercel-dev` (o do `.env.local`), criada em 29/12/2026. Em `preview/feat/beta0.1`, o da versão de teste da Vercel: criada. Em `production`: **criar antes de juntar na `main`**, senão a sala não abre. O SQL pode ser colado no SQL Editor da Neon, com a branch certa escolhida.
- **Sem banco:** o servidor local guarda as salas na memória, então dá para testar dois aparelhos no mesmo Wi-Fi.
- **O que anotar de cada teste:** se a conexão direta saiu, a ida e volta e o que acontece ao bloquear a tela. A página tem um botão que copia tudo.
- **Testes do autor no mesmo Wi-Fi (29/12/2026):** com um navegador comum no Mac, o celular **conectou direto**. Antes, com o navegador de dentro do aplicativo do Claude, os dois se acharam mas não se ligaram: o mais provável é o aplicativo não alcançar a rede local, o que não afeta quem joga. Para testar, usar Safari ou Chrome.
- **Primeiro teste do autor pelo 4G (29/12/2026):** Mac no Wi-Fi e celular no 4G **conectaram direto**, sem retransmissor. Ida e volta de 40 ms (pior: 209) nas mensagens pequenas. Com 10 KB, metade passou de 630 ms e 9 de 50 perguntas ficaram mais de 4 s sem resposta; pelo tempo total da medição, foram as de 10 KB. Um só par de redes: outra operadora pode ser diferente.
- **Quanto o jogo precisa enviar (medido no simulador, 2.710 estados de lutas em dupla com épicas):** só o que mudou numa jogada, comprimido, tem 192 bytes (95% até 375, maior 924); a fase inimiga inteira, 523 (maior 1.242); o estado completo, 2.056 (maior 2.535). **Decisão para a etapa 3:** enviar só o que mudou, e o estado completo apenas ao entrar na sala e ao reconectar.
- **Pacote perdido:** o canal comum espera e reenvia cada vez mais devagar, o que explica pausas de segundos. A página compara com um canal em que o próprio jogo reenvia a cada 150 ms.
- **Segundo teste pelo 4G, com os tamanhos reais (29/12/2026, do Mac para o celular):** jogada de 200 bytes, 54 ms (pior: 130); com reenvio próprio, 54 (pior: 244); 1 KB, 70 (pior: 145); estado de 3 KB, 75 (pior: 140); 10 KB, 135 (pior: 259). Nada acima de 1 s nem sem resposta. A lentidão do primeiro teste não se repetiu: nele, os dois aparelhos mediam ao mesmo tempo, e a rede pode ter oscilado.
- **Decisão:** usar o canal comum do navegador; o reenvio próprio não ajudou. Manter o envio só do que mudou, que protege nos momentos ruins da rede.
- **Celular fora da página por 12 s (29/12/2026):** a página não recarregou e, na volta, a conexão continuava ligada (`connected`). Pausa curta não derruba a partida; o jogo deve esperar um pouco antes de avisar que o parceiro sumiu.
- **Ainda sem resposta:** pausas de minutos, o caminho do celular para o Mac e outras operadoras. Reconectar entra na etapa 3 de qualquer jeito.
- **Service worker:** `/teste` fica fora do cache; sem isso, a página de teste viraria a página inicial do jogo sem internet.

**Etapa 2, dois heróis no motor: pronta em 29/12/2026.** Veio antes da etapa 1 porque não depende do banco. Não há botão nem tela: só os testes e o simulador montam uma dupla.

- **Como funciona:** `public/js/party.js`. Cada herói tem uma ficha (`HERO`, 45 campos); `actAs(i)` põe a dele em `G`; `play(i, fn)` recebe o comando de um jogador; `joinParty` junta duas viagens.
- **O que já vale para os dois:** turno compartilhado, passar por cima do parceiro (2 de movimento, em linha reta, com a casa de trás livre), golpes em área, chefes, Fênix, lobo, aliados, armadilhas (cada um com as suas), estados, queda, volta ao vencer a sala, experiência e dobrões.
- **Em quem o inimigo mira:** primeiro em quem ele já alcança; depois, no mais perto; no empate, em quem o feriu por último.
- **Conta como do herói que fez:** o abate por veneno ou fogo é de quem feriu por último. Provocar só dá desvantagem nos golpes contra quem provocou.
- **O jogo de uma pessoa não mudou:** mesma semente, mesmo resultado, golpe a golpe, em 810 lutas (9 classes e subclasses, contra cada inimigo e chefe), 960 com as 240 armas e 6 viagens.
- **Teste:** `test/dupla-em-jogo.mjs`. Além das regras, joga lutas com comandos embaralhados dos dois, épicas sorteadas e todos os tipos de monstro.

**Números (`CONFIG_DUO`):** vida dos inimigos ×1,75 e ataque ×1,2; quem caiu volta com 30% da vida (mais os 8 de toda sala vencida). Só com mais vida, a luta durava o mesmo que sozinho, mas cada um perdia menos, porque os golpes se dividem entre dois. Medido com `tools/balanceamento/dupla.mjs`:

| Sala | Sozinho perde | Dupla perde | Rodadas, sozinho e dupla |
|---|---|---|---|
| 2 Marujos, Atirador e Craca (meio do Arco 1) | 18% | 16% | 3,9 e 3,8 |
| 2 Marujos, 2 Atiradores e Craca (fim do Arco 2) | 59% | 53% | 6,0 e 6,5 |
| Onça, Mula e Saci (fim do Arco 2) | 29% | 30% | 3,2 e 3,3 |
| Midna (meio do Arco 1) | 42% | 33% | 5,1 e 4,8 |
| Nayru (meio do Arco 1) | 55% | 35% | 3,5 e 3,8 |

Os guardiões ficaram mais fáceis em dupla. A conta final vem na etapa 4, com viagens inteiras do Arcade.

**Cuidado para a etapa da rede:** alguns efeitos apontam para o próprio inimigo (quem segura o herói, a presa do arpão, a flecha no ar). Enviar `G` direto em JSON perde essas ligações, e o ensaio não pegou isso porque não usava essas armas. É preciso enviá-las por número.

**Falta em dupla:** telas e parceiro desenhado, Selo, portas, loja, saque, subida de nível e salvamento.

## Rodada 1: respondida

**"Sim para todas, o principal é o Arcade em dupla" (29/12/2026).** A Prova em dupla é só o degrau até ele.

| Nº | Pergunta | Recomendação | Resposta do autor |
|---|---|---|---|
| Q1 | Qual modo? | B, Arcade em dupla, parando para avaliar na Prova em dupla | Sim |
| Q2 | Como é o turno? | Compartilhado: os dois agem na mesma fase, em qualquer ordem, e os inimigos jogam quando os dois encerram | Sim |
| Q3 | Com quem se joga? | Só com amigos, por código de sala, e só duas pessoas | Sim |
| Q4 | Como os aparelhos se encontram? | Rota na nossa API e uma tabela nova no banco | Sim |
| Q5 | O que acontece quando um cai? | O outro continua; se vencer a sala, quem caiu volta com parte da vida. Os dois no chão, acabou | Sim |
| Q6 | Como se divide o saque? | Dobrões iguais para os dois, e cada um recebe o próprio item, da sua classe | Sim |

## Rodada 2: respondida ("Sim para todas", 29/12/2026)

O que o código mostrou: no Arcade, sala comum só deixa **carta**; item vem da loja e do chefe do andar. Então "cada um recebe o seu" (Q6) vale para a carta da sala, o item do chefe e uma loja sorteada para cada um. E cada personagem tem uma viagem do Arcade só: a da dupla precisa de um lugar próprio para não apagar a de quem joga sozinho.

| Nº | Pergunta | Recomendação | Resposta do autor |
|---|---|---|---|
| Q7 | Podem jogar os dois com a mesma classe? | Sim, com o nick em cima de cada herói | Sim |
| Q8 | Cada um leva o seu personagem da vila? | Sim: melhorias, provisões e peças do baú, como no Arcade de hoje | Sim |
| Q9 | Como se divide a experiência? | Inteira para os dois, não importa quem matou, para ninguém ficar para trás no nível | Sim |
| Q10 | Quem decide a porta, a escada e a cama? | Os dois: um chama e o outro confirma. Fora de luta, cada um anda e usa a loja à vontade | Sim |
| Q11 | Um herói atrapalha o outro? | Não: sem fogo amigo e podendo passar um pelo outro, só não parar na mesma casa | Sim |
| Q12 | E se alguém cair da conexão? | A luta espera 2 minutos. Depois, quem ficou escolhe: seguir sozinho, com os inimigos aliviados, ou guardar a viagem para os dois continuarem outro dia | Sim |
| Q13 | O que a dupla ganha? | Dobrões negros inteiros para cada um. Fora do ranking por enquanto; um ranking de duplas pode vir depois | Sim |

**Decido medindo, sem perguntar:** a vida dos inimigos (começa em ×1,75), com quanta vida volta quem caiu e o alvo do Arcade, que segue o mesmo (viagens acabando entre os andares 5 e 20).

**Fica para quando houver o que mostrar:** a entrada do modo na vila, a tela do código e o painel do parceiro, com prévia no ateliê.

## Rodada 4: a viagem (respondida em 29/12/2026)

| Nº | Pergunta | Recomendação | Resposta do autor |
|---|---|---|---|
| Q19 | Por onde se entra? | Pela cama: "Dormir a dois", cada um na sua. Quem nunca jogou faz antes a primeira visita à vila | Sim. O modo se chama **Pesadelos unidos** |
| Q20 | Como se retoma uma viagem guardada? | Cópia nos dois aparelhos, uma por personagem, separada da viagem de quem joga sozinho. Qualquer um dos dois abre a sala; vale a cópia mais adiantada; só com o mesmo parceiro | Sim |
| Q21 | Toda porta pede confirmação? | Só a de sala nova. Sala já visitada passa direto; se o parceiro estiver com uma janela aberta, espera ele fechar | Sim |
| Q22 | O descanso cura os dois? | Cada um tem o seu uso das redes | Sim |
| Q23 | E se um quiser acordar e o outro subir? | Cada um decide por si: quem acorda leva o que veste, e quem sobe segue sozinho | **Não.** A viagem em dupla é só em dupla: se um quer sair, os dois têm de concordar. Ela só acaba com os dois caídos ou dormindo no andar seguro. Simplifica as regras e há menos para guardar |
| Q24 | Quem seguiu sozinho pode voltar a ser dupla? | Não naquela viagem: ela vira de um só, com inimigos de um herói. Quem quer esperar o amigo guarda a viagem | **Não existe seguir sozinho**, de acordo com a Q23 |
| Q25 | Quem resolve o Selo da Fênix? | Os dois: cada um mexe em três das seis brasas, e o selo só rompe com os dois confirmando. Com um caído, o outro mexe em todas | Sim |

**A Q23 muda a Q12 da Rodada 2:** depois dos 2 minutos de espera, a viagem fica guardada para os dois; ninguém segue sozinho.

**Vale sem perguntar, por seguir o que já foi decidido:** **os dois veem tudo o que está na sala** (pedido do autor: armadilhas, aliados criados e também o prêmio do parceiro, que aparece apagado e só o dono pega); nível, subclasse, loja e EQUIP abrem só para quem escolhe, e o outro continua livre; a cena de entrada passa nos dois, e a luta começa quando os dois a fecham; o dado sobe para os dois; a Pena da Fênix vai para os dois; acabou a viagem, cada um recebe os dobrões negros e acorda na própria casa.

### Dificuldade da viagem (jogador automático nos dois heróis, sem melhorias da vila)
50 viagens, os 21 pares de subclasses, em 29/12/2026: **78% acabam entre os andares 5 e 20** (o alvo do Arcade), nenhuma antes do 5, mediana no 12. As duplas com **Templário** passam do alvo, em média entre os andares 16 e 25; as com dois heróis de longe ficam entre o 8 e o 12. Quem joga de verdade combina jogadas, e o robô não: esperar o retorno do autor antes de mexer.

Os números de `CONFIG_DUO` (vida ×1,75 e ataque ×1,2) ficaram como estavam.

## Rodada 5: respondida (29/12/2026)

| Nº | Pergunta | Recomendação | Resposta do autor |
|---|---|---|---|
| Q26 | E se o amigo sumir? Hoje, com um pesadelo guardado, aquele personagem não começa outro em dupla | Deixar abandonar, com aviso, recebendo os dobrões negros, como já é na viagem de um só | Sim: espera para ver se o amigo reconecta, e quem ficou pode encerrar a viagem |

## Fontes
- Conexões com retransmissor: [callstats.io, 2016](https://dialogue-io.github.io/2017/01/04/announcing-webrtc-metrics-report-series), [callstats.io, 2017](https://dialogue-io.github.io/2017/04/25/2nd-webrtc-metrics-report-callstatsio), [ExpressTURN](https://www.expressturn.com/blog/webrtc-calls-fail-on-mobile-networks), [BlogGeek.me](https://bloggeek.me/webrtcglossary/turn/)
- Cloudflare: [preço e limites](https://developers.cloudflare.com/realtime/turn/faq/), [credenciais](https://developers.cloudflare.com/realtime/turn/generate-credentials/)
- Vercel: [WebSockets](https://vercel.com/docs/functions/websockets), [limites](https://vercel.com/docs/functions/limitations)
- Bibliotecas: [Trystero](https://github.com/dmotz/trystero), [relatos do Trystero](https://issues.ecosyste.ms/hosts/GitHub/repositories/dmotz%2Ftrystero/issues), [PeerJS](https://peerjs.com/client/faq), [PeerServer](https://peerjs.com/peerserver.html)
- Quem manda na partida: [Gaffer On Games](https://gafferongames.com/post/deterministic_lockstep/)
- iPhone em segundo plano: [fórum da Apple](https://developer.apple.com/forums/thread/774239)
- IP no WebRTC: [RFC 8828](https://www.rfc-editor.org/rfc/rfc8828.html)
- Slay the Spire 2 em dupla: [wiki](https://slaythespire.wiki.gg/wiki/Slay_the_Spire_2:Multiplayer), [PC Gamer](https://www.pcgamer.com/games/roguelike/slay-the-spire-2-multiplayer-co-op)
