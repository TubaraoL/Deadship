# Fase 8 — A vila, base do jogo

**Em desenho desde 25/12/2026. Ainda não há código.** O que está em "Decidido" foi aprovado pelo autor em rodadas de perguntas; o resto está em "Em aberto".

A fase começou como "prólogo jogável" e mudou de tamanho: a vila é a base permanente do jogo, como em *Hades*. O jogador sai dela para jogar, volta a ela ao morrer e é nela que melhora o personagem. O prólogo é a primeira visita.

O resto da Fase 7 (conferência curta, documentação e lista de testes no celular) está pausado, porque o autor prevê muitas mudanças de mecânica que refariam os testes e o balanceamento.

## Decidido

### A vila
- Não dá para pular a vila. Os modos do jogo são acessados andando por ela.
- Usa o tabuleiro e os botões do jogo. Sem inimigos, o herói anda livre, sem turnos.
- **História:** começa pelo caminho da floresta até o porto.
- **Arcade:** começa dormindo na cama do herói. É o pesadelo do navio de que a lore já fala, o que explica os andares sem fim.
- **Ranking:** num mural na praça.
- **Planta:** quatro lugares ligados por portas, com a praça no centro, a uma porta de tudo.
  - *Casa do herói:* a cama (Arcade).
  - *Praça:* o mural, os outros heróis e a barraca do mercador.
  - *Casa da maga:* as conversas e, depois, os upgrades.
  - *Porto:* o navio ou o barquinho (História). A floresta só é atravessada na primeira ida.
- **Visual:** vila de pescadores ao anoitecer, com cores fortes: céu laranja e roxo, lanternas acesas, casas tortas de madeira e névoa subindo do mar. A praça e o porto são aprovados no ateliê antes de qualquer código do jogo.
- **A vila muda com a história do personagem,** em três estágios: antes do Arco 1, depois dele e depois do Arco 2. A névoa e a maldição avançam. A 8A sai só com o primeiro.
- **Tela:** vida, mana e cartas ficam escondidas; aparecem o nome do lugar e o personagem. O A fala e usa. Andar contra uma pessoa ou objeto também funciona.

### Personagens
- Um personagem por classe. Cada um tem os próprios upgrades, a própria história e a própria viagem do Arcade.
- Os outros heróis moram na vila. Falar com um deles troca de personagem, sem apagar nada.
- O carrossel de classes aparece só na primeira vez.
- A história que cada jogador já tem vai para o personagem daquela classe.
- **Os amigos do herói** são o Assassino, o Bardo e o Ladino, as classes com cadeado. Acompanham o herói na primeira ida ao porto, sem lutar, e a névoa os separa. Podem voltar à vila quando as classes forem liberadas.

### Morrer e voltar
- **No Arcade,** o herói acorda na cama.
- **Na História,** ele também volta à vila, com a regra atual: recomeça o arco com o nível e as melhorias que ganhou.
- **Acesso por arco:** o Arco 1 sai do porto. Para o Arco 2, um barquinho no porto, liberado quando o Arco 1 é concluído, leva até a ilha (ideia do autor).
- **O porto depois do Arco 1:** o navio some do cais, porque encalhou na ilha, e o barquinho aparece no lugar. Aquele personagem não rejoga o Arco 1; para isso, outro personagem ou recomeçar a história dele.
- **Fim do Arco 1:** o jogador escolhe entre "Seguir para a ilha", com a cena do navio encalhando, e "Voltar à vila".
- **Como ele volta ao cair na História:** a maga dá um amuleto na primeira visita, e é ele que traz o herói, com uma cena curta. É só história: não ocupa o espaço de amuleto nem dá bônus.

### Upgrades
- Valem só no Arcade. Na História, o personagem começa com o básico e precisa chegar ao final assim.
- Quais são, quanto custam e como se ganham ainda não foi definido. A vila só reserva o lugar.

### Abertura do jogo
- Uma tela simples com o nome do jogo e "Jogar". Leva à vila ou direto à viagem em andamento, se houver uma. Substitui as abas de modo.
- **Viagens em andamento:** "Jogar" abre a última viagem jogada. As outras esperam na cama ou no porto, com "Continuar" ou "Começar outra". O menu da viagem ganha "Voltar à vila", que a deixa salva. Abandonar uma viagem do Arcade continua mandando o resultado para o ranking.
- **Primeira visita,** guiada, com cerca de dois minutos: o sonho, acordar em casa, a praça e a maga. Os dois modos abrem depois da conversa com ela. A floresta e o porto aparecem na primeira ida ao navio. Depois disso a vila fica livre, sem conversa obrigatória.
- As duas primeiras cenas da abertura atual (os sonhos e o pirata) continuam. A da maga toca na casa dela e a do porto, no fim.
- As poções iniciais de hoje passam a ser entregues pelo mercador, que ensina a comprar.
- Os textos são rascunhos escritos na implementação e revisados pelo autor antes de entrar no jogo.

### Onde o progresso fica
- No aparelho, separado por personagem. O código de recuperação, com banco, foi para `feats-pendentes.md`.

## Ordem de entrega
1. **8A — Vila como base:** andar, trocar de personagem, entrar nos modos e ver o ranking.
2. **8B — Primeira visita:** conversas, maga, floresta e porto.
3. **8C — Mecânicas novas e upgrades,** com uma rodada só delas.
4. **8D — Tutorial de combate e novo balanceamento.**

## Em aberto
- O desenho da praça e do porto, a mostrar no ateliê (próximo passo).
- O ranking com upgrades passa a premiar também quem jogou mais tempo. Decidir junto com os upgrades, inclusive o que fazer com os recordes atuais.
- A lista das mudanças de mecânica que o autor tem em mente.

## Ajuste no jogo pedido junto (feito em 25/12/2026)
As portas das salas saíram do tabuleiro: ficam uma casa para fora, na moldura, que contorna cada uma. Antes, fechadas ou trancadas, ocupavam até quatro casas e bloqueavam o movimento, os tiros e os empurrões. A vila usa as mesmas portas.

**Efeito medido, para a 8D:** no simulador (60 viagens por subclasse), passar o Arco 1 de primeira foi de 59% para 70%, puxado pelo Arqueiro (de 64% para 87% no Caçador e 88% no Patrulheiro). O Arco 2 ficou parecido (62% e 66%). Nenhum número foi ajustado.

## O que o código de hoje limita
- Cada sala só tem um objeto com interação (`r.o`, em `map.js`). A praça precisa de vários.
- O salvamento tem uma história e uma viagem do Arcade por aparelho (`save.js`), não por personagem.
