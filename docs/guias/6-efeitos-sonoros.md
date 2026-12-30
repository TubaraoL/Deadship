# Guia 6: efeitos sonoros

Leia antes `0-contexto-base.md`. Este documento diz **o que precisa de som no jogo, onde cada som se liga no código e em que ordem fazer**. O levantamento é de 25/12/2026. Hoje o jogo não tem nenhum som.

**Estado (26/12/2026):** os lotes 1 a 7 estão no jogo: 285 receitas, com volumes de Efeitos e de Ambiente e o mudo. O autor aprovou a mistura em 27/12/2026; falta ouvir em celular de verdade. **Os dados não têm som:** o autor tirou, porque abafavam os golpes e, na magia, soavam depois dela. **Ambientes são por código,** em laço de 12 segundos; ele aprovou assim.

**Decidido pelo autor em 25/12/2026** (aceitou as cinco recomendações):
- **Fonte:** mista. Síntese por código para interface, golpes e magias; arquivos CC0 para ambientes e criaturas.
- **Motor:** módulo próprio sobre a Web Audio API, sem biblioteca.
- **Estilo:** retrô, escuro e com peso. Da amostra, ele escolheu **C (Fantasma: grave, com eco de porão)** para a luta física (dados, golpe, crítico, flecha, sala limpa) e **B (Pesado: camadas, mais seco)** para interface, fogo, cura e inimigo que cai. É a direção dos próximos. O "você apanhou" foi recusado nos três e refeito em quatro ideias; ele escolheu o **alerta de videogame** (dois tons caindo), não a pancada realista: em som de aviso, vale a pista clara.
- **Música:** fora desta fase; só ambientes.
- **iPhone no silencioso:** o jogo fica mudo junto. O som vem ligado, com volumes e mudo nos menus.

## 1. As opções avaliadas

### 1.1 De onde vêm os sons

| Opção | A favor | Contra | Custo |
|---|---|---|---|
| **A. Sintetizados por código** (a "codixel" do som: cada som é uma receita de números) | Nada para baixar, nenhuma licença, funciona sem internet, fácil de variar e de ajustar; combina com pixel art | Só soa retrô; monstro, voz, fogo e mar ficam pobres | grátis |
| **B. Arquivos prontos CC0** (Kenney, OpenGameArt, Freesound) | Sons naturais e prontos | Garimpar, cortar e igualar volumes; pacotes diferentes não combinam entre si; peso no download | grátis |
| **C. Mista** (recomendada) | O retrô cobre interface, golpes e magias; arquivo só onde a síntese não chega: ambientes, criaturas e poucos sons marcantes | Precisa de um tratamento comum para as duas partes soarem do mesmo jogo | grátis |
| **D. Gerados por IA** (ElevenLabs Sound Effects) | Som sob medida a partir de um texto | O plano grátis não permite uso comercial e exige crédito; o que se gera fora de uma assinatura não pode ser usado comercialmente depois | assinatura |
| **E. Sonoplasta** | Melhor resultado e identidade própria | Prazo e dinheiro | alto |

Com a mista, dá para começar só pela síntese e trocar um som por arquivo depois, sem mexer no resto: o jogo pede o som pelo nome e não sabe de onde ele vem.

### 1.2 O que toca os sons

| Opção | A favor | Contra |
|---|---|---|
| **Módulo próprio sobre a Web Audio API** (recomendado) | Sem dependência e sem build, como o resto do projeto; toca igual som sintetizado e arquivo; volume e limite de repetição sob medida | É preciso cuidar do desbloqueio no iPhone (seção 3) |
| Howler.js 2.2.4 | Pronto e muito usado; resolve o desbloqueio; licença MIT | 36 KB a mais; feito para arquivos, não para síntese; a versão publicada é antiga e há mais de 400 itens abertos no repositório |
| Etiqueta `<audio>` | Simples | Atraso para tocar e sobreposição ruim: não serve para golpes |

A síntese ficou própria, em `public/js/synth.js`: camadas de onda, ruído e filtro somadas, com eco e "sujeira" de console antigo. O ZzFX (MIT, cerca de 1 KB) foi avaliado, mas é um som por vez, sem camadas nem eco.

### 1.3 Outras escolhas

| Pergunta | Recomendado |
|---|---|
| Estilo | 8/16 bits com peso, escuro e um pouco sujo; nada de "fofinho" |
| Música | Fora desta fase. Entram ambientes em laço (mar, mata, fogo). O lugar dela fica previsto nos volumes |
| iPhone no silencioso | Respeitar: com a chave no mudo, o jogo fica mudo e não interrompe a música do jogador |
| Ligado de fábrica | Sim, com volume moderado e botão de mudo no menu |
| Controles | Dois volumes, Efeitos e Ambiente, mais Mudo. Ficam no menu da viagem, no da vila e na tela inicial; guardados no aparelho, fora do progresso |

## 2. Fontes e licenças

- **Preferir CC0** (domínio público): não exige crédito. Mesmo assim, registrar a origem na seção 8.
- **Kenney** (CC0): [RPG Audio](https://kenney.nl/assets/rpg-audio), 50 sons; [Impact Sounds](https://kenney.nl/assets/impact-sounds), 130; [Interface Sounds](https://kenney.nl/assets/interface-sounds), 100; [UI Audio](https://kenney.nl/assets/ui-audio), 50.
- **OpenGameArt:** [512 Sound Effects (8-bit style)](https://opengameart.org/content/512-sound-effects-8-bit-style), CC0. Ler sempre a licença de cada pacote: o rótulo da página e o arquivo de dentro às vezes não batem.
- **Freesound:** cada som tem a sua licença. Usar os CC0; "Attribution" pede crédito; **"Noncommercial" não serve**. Ver o [FAQ](https://freesound.org/help/faq/).
- **Sonniss GDC:** pacotes grandes e gratuitos. A licença atual não foi conferida: ler antes de usar.
- **ElevenLabs:** as regras do plano grátis e do pago estão na [página de publicação](https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform/llms.txt).

## 3. Regras técnicas

1. **O som só começa depois de um toque.** Pela [lista da MDN](https://developer.mozilla.org/en-US/docs/Web/Security/User_activation), `pointerdown` só vale com mouse; no dedo, valem `pointerup` e `touchend`. O console do jogo age no `pointerdown`: o desbloqueio precisa do próprio ouvinte de `pointerup`, `touchend` e `keydown`.
2. **Voltar do segundo plano:** ao sair do jogo ou atender uma ligação, o áudio é suspenso. Retomar quando a página volta a ficar visível e no toque seguinte; suspender quando ela some.
3. **Silencioso do iPhone:** a [`navigator.audioSession.type`](https://developer.mozilla.org/en-US/docs/Web/API/AudioSession/type) existe no Safari desde o 16.4 e não existe no Chrome. Usar `ambient`, que se mistura com a música do jogador. Só trocar para `playback` se o autor quiser som mesmo no silencioso. **Conferir num iPhone de verdade:** o simulador não tem a chave.
4. **Formato:** AAC em `.m4a`, mono. O Mac já converte com `afconvert`, sem instalar nada. MP3 também serve. Evitar Ogg e WebM/Opus: o suporte do Safari foi irregular.
5. **Carregar com `fetch` e `decodeAudioData`,** nunca com `<audio>`: toca na hora e funciona com o service worker.
6. **Sem conexão:** os arquivos ficam em `public/sons/`. Os efeitos entram numa lista `SOUND_FILES` em `public/sw.js`, com `VERSION` maior e um teste igual ao dos cenários. Os ambientes ficam fora dela: são guardados na primeira vez que tocam.
7. **Peso:** o jogo inteiro tem 3,8 MB. Meta: até 0,5 MB de efeitos, baixados na instalação (um golpe de 0,4 s a 64 kbps ocupa perto de 3 KB), e até 2 MB de ambientes, baixados só ao entrar em cada lugar (20 s a 48 kbps ocupam perto de 120 KB). O que for síntese não pesa nada.
8. **Sincronia:** o som usa o mesmo `delay` do efeito visual. O projétil faz dois sons: o disparo e o choque, que só vem na chegada (`flightMs`).
9. **Sem cansar:** variar o tom em até 6% a cada vez; no máximo 3 cópias do mesmo som ao mesmo tempo; intervalo mínimo de 40 ms. Carta em área acerta até 8 inimigos: um choque forte e os outros mais baixos.
10. **Prioridade na mistura:** aviso de perigo e dano no herói acima dos golpes; golpes acima da interface; ambiente embaixo de tudo.
11. **Nunca só pelo som.** Tudo que o som avisa já aparece na tela e tem de continuar assim: muita gente joga no mudo.
12. **O simulador e os testes rodam sem navegador.** Sem `AudioContext`, o módulo não faz nada e não dá erro.
13. **Quem aprova é o ouvido do autor.** O Claude escreve as receitas e mede volume e duração, mas não ouve. Os sons passam por uma seção "Sons" do ateliê, com botão de tocar, antes de entrar no jogo.

## 4. Onde ligar

Poucos pontos do código cobrem quase tudo. Ligar neles evita espalhar chamadas.

| Ponto | Arquivo | O que cobre |
|---|---|---|
| `fx(o)` | `render.js` | Os 21 efeitos visuais, incluindo disparo (`proj`) e choque (`hit`) de cada projétil, já com o atraso certo |
| `resolve(id,cd)` | `skills.js` | Carta de ação usada: som próprio pelo `id` |
| `duel(a,d,o)` e `skillDmg()` | `combat.js` | Acertou, errou, crítico, aparou, contra-ataque |
| `hurtHero()`, `lose()`, `revive()`, `win()`, `usePotion()` | `combat.js` | Dano no herói, queda, renascimento, sala limpa, poção |
| `die(e)` | `combat.js` | Morte de inimigo |
| `inflict(e,kind,o)` | `effects.js` | Os estados nos inimigos |
| `enter()` e `useDoor()` | `map.js` | Troca de sala, porta e ambiente |
| `checkPickup()` e `spawnDrops()` | `cards.js` | Prêmio no chão |
| `openVila()`, `put()`, `vilaStep()`, `useThing()` | `vila.js`, `screens/vila.js` | Vila |
| `step(i)` e `say()` | `screens/cutscene.js` | Cenas e letras |
| Um ouvinte de clique em `#m` | novo módulo | Todos os botões de janela, de uma vez |
| `toast()` | `screens/deck.js` | Avisos |

`fx` do tipo `guard`, `screen`, `boom` e `dust` serve a cartas muito diferentes: quando a carta tem som próprio, o som genérico do efeito não toca.

### Como acrescentar um som
1. Escrever a receita em `tools/atelie/sons.js` (campos explicados no alto de `synth.js`), de preferência duas a quatro ideias diferentes, e medir com `node tools/atelie/mede-sons.mjs`.
2. O autor ouve no ateliê. Aprovado, a receita vai para `public/js/data/sounds.js` e o nome, para `APROVADOS`, em `sons.js`.
3. Ligar com `snd('nome', { delay, rate, vol })`, de `public/js/sound.js`. Efeito visual e projétil se ligam em `fxSound()` e em `SHOT_SOUNDS`, sem chamada nova.
4. Marcar ☑ aqui. O teste `test/sounds.test.ts` confere volume, duração, presença no celular e se todo nome usado existe.

Um `snd()` de som ainda sem receita não faz nada: dá para deixar a ligação pronta antes da aprovação.

### Como o som está montado
- **Receitas:** `data/sounds.js` (as primeiras e as tabelas) e `data/sound-bank.js` (lotes 4 a 7). As tabelas dizem o que cada projétil (`SHOT_SOUNDS`) e cada carta (`CARD_SOUNDS`) toca, quais cartas calam o golpe comum (`OWN_HIT`), quais calam as flechas uma a uma (`OWN_FLIGHT`) e quais seguram o golpe por um instante, para ele cair junto com a pancada do som (`CARD_LEAD`).
- **Cálculo:** `sound-worker.js` calcula os sons fora da tela, para o jogo não engasgar. Cenas e ambientes só são calculados na vez deles.
- **Inimigos:** `foeSnd(e, 'ataque' | 'ferido' | 'morte')` acha o som pelo desenho do inimigo. As XABLAU!! usam os da irmã, mais graves e com fogo. Inimigo novo: basta criar `<desenho>-ataque`, `-ferido` e `-morte`.
- **Ambientes:** `ambience.js` diz qual é o do lugar; `ambience()`, em `sound.js`, faz a passagem.
- **Cenas:** `SCENE_SOUND`, em `screens/cutscene.js`. Pular corta o som em 0,2 segundo.
- **Botões:** `data-sound="nome"` troca o toque comum. Aviso e janela genéricos se calam quando algo com som próprio acabou de tocar (`hushed()`).

## 5. Como ler as listas

- **Som:** nome usado no código. O mesmo nome em duas linhas é o mesmo som.
- **P (prioridade):** 1 = o jogo parece quebrado sem ele; 2 = dá vida; 3 = capricho.
- **F (fonte sugerida):** S = síntese; A = arquivo.
- **Feito:** trocar ☐ por ☑ quando estiver aprovado e no jogo.

## 6. Inventário

### 6.1 Interface e menus

| Som | Quando toca | Onde | Como deve soar | P | F | Feito |
|---|---|---|---|---|---|---|
| `ui-toque` | Botão de janela, do console e da tela inicial | clique em qualquer botão; `data-sound` troca o som | Clique curto e grave, de madeira | 1 | S | ☑ |
| `ui-abre` | Menu, mapa, equipamentos, ranking, janela da vila | `#m` aparece, só em janela que dá para fechar (`screens/sound.js`) | Pergaminho se abrindo, rápido | 1 | S | ☑ |
| `ui-fecha` | Fechar qualquer janela | o contrário do anterior | O mesmo, ao inverso | 1 | S | ☑ |
| `ui-confirma` | Jogar, Começar, Seguir como…, Dormir, Subir a bordo | `data-sound="ui-confirma"` no botão; na vila, a lista `GO` | Dois tons subindo, com corpo | 1 | S | ☑ |
| `ui-negado` | SEM MANA, JÁ USADA, RECARGA, AGORA NÃO, sem alvo, botão apagado | `useCard()`, `none()`, `usePotion()` | Zumbido grave e seco, sem irritar | 1 | S | ☑ |
| `ui-aba` | Trocar de aba no menu e de herói no carrossel | `menu()`, `shiftClass()` | Tique leve | 3 | S | ☑ |
| `ui-aviso` | Aviso rápido no alto da tela | `toast()` | Sino abafado | 2 | S | ☑ |
| `gaveta-abre` / `gaveta-fecha` | Menu de cartas e tecla do baralho | `toggleDeck()` | Maço de cartas arrastado | 2 | A | ☑ |
| `carta-previa` | Escolher a carta: B, toque ou 1 a 4 | `previewCard()` | Carta virada | 1 | S | ☑ |
| `carta-encaixa` / `carta-solta` | Pôr ou tirar carta da mão | `putCard()`, `swapCards()`, `takeCard()` | Encaixe / papel solto | 2 | S | ☑ |
| `pocao-escolhe` | Y: mostra qual poção | `potion()`, `swap()` | Vidro batendo de leve | 2 | S | ☑ |
| `letra` | Cada 2 ou 3 letras das falas | `say()` da cena, `nextLine()` da vila, `type()` do final | Blip curtíssimo; um tom por personagem | 2 | S | ☑ |
| `fala-passa` | Passar para a próxima fala | `advance()` | Tique | 3 | S | ☑ |
| `tecla-trocada` | Janela Controles, no PC | `setKey()` | Tecla mecânica | 3 | S | ☑ |

Tons de `letra`: narração neutra; Mercador grave e alegre; Maga rouca; Bardo agudo; Assassino sussurrado; Ladino rápido; Vesbend muito grave; Minsay com eco; Dorma quase mudo.

### 6.2 Combate: a base

| Som | Quando toca | Onde | Como deve soar | P | F | Feito |
|---|---|---|---|---|---|---|
| ~~`dado-rola`~~ | Todo ataque, defesa e Esquiva | `fx dice` | Retirado pelo autor em 25/12/2026: abafava o resto. Não propor de novo | – | – | – |
| `golpe-corte` | Golpe encostado que fere | `fx slash` | Lâmina curta com impacto | 1 | S | ☑ |
| `golpe-investe` | O corpo avança antes do golpe | `fx lunge` | Sopro de ar | 2 | S | ☑ |
| `golpe-zero` | Acertou, mas causou 0 | `duel()`, `skillDmg()` com `v` 0 | Metal que resvala | 2 | S | ☑ |
| `golpe-erra` | ERROU | `duel()` com `atk.miss` | Assobio no vazio | 1 | S | ☑ |
| `golpe-critico` | CRÍTICO | `duel()` com `atk.crit` | Camada a mais: estalo grave e brilho | 1 | S | ☑ |
| `sem-defesa` | SEM DEFESA | `duel()` com `def.none` | Guarda quebrando | 3 | S | ☑ |
| `contra-ataque` | Resposta a um golpe | `duel()` com `o.counter` | Dois metais rápidos antes do golpe | 2 | S | ☑ |
| `aparou` | O Templário apara | `duel()`, APAROU | Escudo cheio, limpo | 2 | S | ☑ |
| `heroi-ferido` | O herói perde vida | `hurtHero()`, `fx screen` | Alerta em dois tons caindo, com pancada por baixo | 1 | S | ☑ |
| `escudo-segura` | O escudo absorve o dano | `hurtHero()` com `absorbed` | Vidro mágico | 2 | S | ☑ |
| `vida-baixa` | Vida abaixo de 35%, ao cruzar o limite | `R()`, classe `low` | Duas batidas de coração, sem repetir | 2 | S | ☑ |
| `inimigo-ferido` | Inimigo perde vida | `fx flash` branco | Já vem no golpe; só camada por monstro (6.6) | 3 | S | – (já vem no golpe e nos `ferido` de cada monstro) |
| `inimigo-cai` | Inimigo comum derrotado | `die()`, `fx ghost` | Suspiro que sobe e some | 1 | S | ☑ |
| `portal` | Miniboss ou Vesbend levado | `die()`, `fx portal`, 1,1 s | Vórtice que abre, puxa e fecha | 1 | S | ☑ |
| `passo-madeira` / `passo-mata` / `passo-pedra` | O herói anda: a cada duas casas correndo, a cada casa na luta | `footstep()`, em `step()` e `vilaStep()` | Muito baixo; quatro tons em rodízio | 2 | S | ☑ |
| `esquivou` | ESQUIVOU, herói ou inimigo | `dodgeOut()`, `dodgeAway()` | Deslize rápido | 2 | S | ☑ |
| `bloqueado` | BLOQUEADO | os mesmos | Corrente travando | 2 | S | ☑ |
| `empurrao` | Empurrão, recuo e arrasto | `slideUnit()` | Arrasto curto na madeira | 2 | S | ☑ |
| `espinhos` | Alguém pisa nos espinhos | `hazardHit()` | Ferro subindo e furando | 1 | S | ☑ |
| `turno-inimigo` | Fim do turno: ESPERAR ou automático | `endP()` | Tambor único e grave | 2 | S | ☑ |
| `turno-heroi` | O turno volta | `endNow()` em `ai.js` | Tom curto, claro | 2 | S | ☑ |
| `carta-pronta` | Uma carta sai da recarga | `turnMana()` | Brilho leve, uma vez por turno | 3 | S | ☑ |
| `mana-sobra` | Mana acima do máximo | `gainMana()` | Bolha azul subindo | 2 | S | ☑ |
| `cura` | Qualquer cura do herói ou do lobo | `heal()`, cura ao abater, chão consagrado | Três notas suaves subindo | 1 | S | ☑ |
| `pocao-vida` / `pocao-mana` | Beber | `usePotion()` | Rolha, gole e brilho quente / frio | 1 | A | ☑ |
| `sala-limpa` | Último inimigo cai | `win()` | Frase curta de vitória, 0,8 s | 1 | S | ☑ |
| `nivel` | NÍVEL N! | `awardXP()` | Arpejo subindo | 1 | S | ☑ |
| `melhoria` | Escolher a melhoria de nível | `applyUpgrade()` | Acorde firme | 2 | S | ☑ |
| `renasceu` | Pena da Fênix ou Último Fôlego | `revive()` | Queda que vira subida, com chama | 1 | S | ☑ |
| `derrota` | Queda no Arcade e na História | `lose()`, `storyLose()` | Sino grave debaixo d'água, 1,5 s | 1 | S | ☑ |
| `queima-heroi` | A queimadura tira vida do herói | `burnTick()` | Chiado curto | 2 | S | ☑ |
| `polvora-coice` | Pólvora Seca: o coice custa vida | `heroBasic()` com `selfDmg` | Estouro pequeno | 3 | S | ☑ |

### 6.3 Projéteis

Cada um tem **disparo** (`fx proj`) e **choque** (`fx hit`), pelo `id` do projétil em `art/projectiles.js`. São 29 desenhos e 9 famílias de som; dentro da família muda o tom, o peso e uma camada.

| Família | Projéteis (`id`) | Disparo | Choque | P | F | Feito |
|---|---|---|---|---|---|---|
| `flecha` | `flecha`, `virote` (a besta, mais grave), `flechaCerteira`, `flechaPerfurante`, `flechaMortal` | Corda do arco; quanto mais forte a carta, mais grave | Ponta cravando; a `flechaMortal` ganha estalo | 1 | S | ☑ `flecha-solta`, `flecha-crava` |
| `flecha-especial` | `flechaRomba`, `flechaSangrenta`, `flechaBoleadeira`, `flechaExplosiva` | A mesma corda | Baque surdo; corte úmido; corda enrolando; explosão | 2 | S | ☑ |
| `arremesso` | `machado`, `arpao`, `corte` | Giro no ar; assobio pesado; lâmina de ar | Madeira rachando; ferro e corrente; corte | 2 | S | ☑ |
| `arcano` | `arcano`, `missilArcano` | Pulso elétrico com eco | Estouro roxo, curto | 1 | S | ☑ `arcano-solta`, `arcano-choca` |
| `fogo` | `brasa`, `faisca`, `fogoBola`, `explosaoChamas`, `chamaViva` | Sopro de chama, do pequeno ao grande | Baforada; `explosaoChamas` com grave | 1 | S | ☑ `fogo-sopro`, `fogo-explode` |
| `meteoro` | `meteoro` | Queda longa, 0,34 s, caindo de tom | A maior explosão do jogo | 2 | S | ☑ |
| `gelo` | `cristal`, `lancaGelo`, `estilhacoGelo`, `lancaGlacial` | Cristal agudo e frio | Gelo partindo | 1 | S | ☑ `gelo-solta`, `gelo-choca` |
| `gelo-especial` | `estilhacar`, `prisaoGelo`, `prisma`, `zeroAbsoluto` | Sino de vidro | Vidro em pedaços; bloco se fechando; brilho que racha; silêncio de um instante e estrondo | 2 | S | ☑ |
| `inimigo-tiro` | `balaCanhao`, `bolaFogo` | Pólvora com estouro (`fx muzzle`); cuspe em chamas | Impacto pesado; brasa | 1 | S | ☑ `canhao-solta`, `canhao-choca`; o cuspe usa o fogo |

`mira` (P2, S): o Canhoneiro mira antes de atirar (`fx aim`, 0,32 s). Pavio aceso. ☑

### 6.4 Cartas de ação

As 84 cartas. Quem tem projétil já soa pela tabela acima e só ganha som próprio se indicado. **Som próprio** toca em `resolve()`, com o nome `carta-<id>`.

**Prontas para dividir.** Oito sons de base cobrem as que não pedem som próprio:

| Som | Uso | Como deve soar | P | F | Feito |
|---|---|---|---|---|---|
| `mag-guarda` | Defesa física (`fx guard`) | Escudo erguido, couro e ferro | 1 | S | ☑ |
| `mag-escudo` | Escudo mágico | Domo de vidro se fechando | 1 | S | ☑ |
| `mag-furia` | Reforço de ataque | Rosnado curto com tambor | 1 | S | ☑ |
| `mag-sagrado` | Luz e cura | Coro sintético breve | 2 | S | ☑ |
| `mag-salto` | Salto e teleporte (`fx poof`) | Some e reaparece, com ar | 1 | S | ☑ |
| `mag-arma` | Armar armadilha (`fx dust`) | Mola e trava | 1 | S | ☑ |
| `mag-area` | Golpe em volta | Giro largo de lâmina | 1 | S | ☑ |
| `mag-golpe` | Golpe forte encostado | `golpe-corte` com mais peso | 1 | S | ☑ |

**Guerreiro**

| Carta (`id`) | Som | P | Feito |
|---|---|---|---|
| Provocar (`skill_warrior`) | Próprio: berro e batida no escudo | 1 | ☑ |
| Golpe Pesado (`golpe_pesado`) | `mag-golpe` | 1 | ☑ |
| Escudo de Madeira (`escudo_madeira`) | `mag-guarda` | 1 | ☑ |
| Investida (`investida`) | Próprio: corrida curta e trombada | 2 | ☑ |
| Ação Dupla (`acao_dupla`) | `mag-furia` | 2 | ☑ |

**Bárbaro**

| Carta (`id`) | Som | P | Feito |
|---|---|---|---|
| Arremesso de Machado (`arremesso_machado`) | Projétil `machado` | 1 | ☑ |
| Sede de Sangue (`sede_sangue`) | Próprio: respiração e pulso úmido | 3 | ☑ |
| Fúria Cega (`furia_cega`) | `mag-furia` | 2 | ☑ |
| Sacrifício (`sacrificio`) | Próprio: corte em si e mana subindo | 2 | ☑ |
| Rompante (`rompante`) | `mag-furia`, mais agudo | 3 | ☑ |
| Cravar o Machado (`cravar_machado`) | `mag-golpe` + estado `bleed` | 2 | ☑ |
| Pele Grossa (`pele_grossa`) | `mag-guarda`, mais surdo | 3 | ☑ |
| Salto Selvagem (`salto_selvagem`) | `mag-salto` + `mag-golpe` | 2 | ☑ |
| Decapitar (`decapitar`) | Próprio: lâmina longa e silêncio | 2 | ☑ |
| Frenesi (`frenesi`) | Próprio: tambores acelerando | 2 | ☑ |
| Tudo ou Nada (`tudo_ou_nada`) | Próprio: grito e o golpe mais pesado da classe | 2 | ☑ |

**Templário**

| Carta (`id`) | Som | P | Feito |
|---|---|---|---|
| Golpe de Escudo (`golpe_escudo`) | Próprio: escudo na cara + estado `stun` | 1 | ☑ |
| Oração (`oracao`) | `mag-sagrado` + `cura` | 1 | ☑ |
| Golpe Circular (`golpe_circular`) | `mag-area` | 2 | ☑ |
| Muralha (`muralha`) | Próprio: portão de pedra descendo | 2 | ☑ |
| Represália (`represalia`) | `mag-guarda`, com metal | 3 | ☑ |
| Punição Divina (`punicao_divina`) | `mag-golpe` + `mag-sagrado` | 2 | ☑ |
| Escudo da Fé (`escudo_fe`) | `mag-escudo` | 2 | ☑ |
| Onda Sagrada (`onda_sagrada`) | Próprio: onda de luz avançando (`fx gust`) | 2 | ☑ |
| Fé Inabalável (`fe_inabalavel`) | `mag-sagrado`, curto | 3 | ☑ |
| Consagrar o Chão (`consagrar_chao`) | Próprio: sino e chão acendendo | 2 | ☑ |
| Martelo da Justiça (`martelo_justica`) | Próprio: marreta no chão + `stun` | 2 | ☑ |

**Arqueiro**

| Carta (`id`) | Som | P | Feito |
|---|---|---|---|
| Flecha Empurrão (`skill_archer`) | Projétil `flechaRomba` + `empurrao` | 1 | ☑ |
| Passo Rápido (`passo_rapido`) | Próprio: três passos rápidos | 2 | ☑ |
| Tiro Certeiro (`tiro_certeiro`) | Projétil `flechaCerteira` | 1 | ☑ |
| Olho de Águia (`olho_aguia`) | Próprio: grito de águia ao longe | 2 | ☑ |
| Flecha Perfurante (`flecha_perfurante`) | Projétil `flechaPerfurante` | 1 | ☑ |

**Caçador**

| Carta (`id`) | Som | P | Feito |
|---|---|---|---|
| Marcar a Presa (`marcar_presa`) | Próprio: assobio de caça + estado `mark` | 1 | ☑ |
| Atacar! (`atacar`) | Próprio: ordem curta, e o lobo responde | 2 | ☑ |
| Uivo (`uivo`) | Próprio: uivo do lobo + estado `cow` | 1 | ☑ |
| Trocar de Lugar (`trocar_lugar`) | `mag-salto` | 3 | ☑ |
| Cuidar do Lobo (`cuidar_lobo`) | `cura`, com fungada do lobo | 2 | ☑ |
| Mordida Feroz (`mordida_feroz`) | `lobo-mordida`, mais grave + estado `root` | 2 | ☑ |
| Flecha Sangrenta (`flecha_sangrenta`) | Projétil `flechaSangrenta` | 2 | ☑ |
| Ataque Coordenado (`ataque_coordenado`) | Projétil `flecha` + `lobo-mordida` | 2 | ☑ |
| Tiro Incapacitante (`tiro_incapacitante`) | Projétil `flechaBoleadeira` | 2 | ☑ |
| Fera Alfa (`fera_alfa`) | Próprio: rosnado que cresce | 2 | ☑ |
| Tiro Mortal (`tiro_mortal`) | Projétil `flechaMortal` | 2 | ☑ |

**Patrulheiro**

| Carta (`id`) | Som | P | Feito |
|---|---|---|---|
| Armadilha de Caça (`armadilha_caca`) | `mag-arma` | 1 | ☑ |
| Armadilha de Fumaça (`armadilha_fumaca`) | `mag-arma`, com pavio | 2 | ☑ |
| Armadilha de Espinhos (`armadilha_espinhos`) | `mag-arma`, com ferro | 2 | ☑ |
| Flecha de Impacto (`flecha_impacto`) | Projétil `flechaRomba` | 2 | ☑ |
| Chuva de Flechas (`chuva_flechas`) | Próprio: várias cordas e chuva de pontas | 2 | ☑ |
| Tiro em Leque (`tiro_leque`) | Projétil `flecha`, três em sequência | 2 | ☑ |
| Rede (`rede`) | `mag-arma`, com corda | 3 | ☑ |
| Flecha Explosiva (`flecha_explosiva`) | Projétil `flechaExplosiva` | 2 | ☑ |
| Bomba de Fumaça (`bomba_fumaca`) | Próprio: estouro abafado e fumaça (`fx boom`) | 2 | ☑ |
| Campo Minado (`campo_minado`) | `mag-arma`, três em sequência | 2 | ☑ |
| Tempestade de Flechas (`tempestade_flechas`) | Próprio: a chuva, maior e mais longa | 2 | ☑ |

**Mago**

| Carta (`id`) | Som | P | Feito |
|---|---|---|---|
| Míssil Arcano (`skill_mage`) | Projétil `missilArcano` | 1 | ☑ |
| Escudo Arcano (`escudo_arcano`) | `mag-escudo` | 1 | ☑ |
| Piscar (`piscar`) | `mag-salto` | 1 | ☑ |
| Meditar (`meditar`) | `mana-sobra`, com respiração | 2 | ☑ |
| Explosão Arcana (`explosao_arcana`) | Próprio: energia recolhe e explode | 2 | ☑ |

**Mago de Fogo**

| Carta (`id`) | Som | P | Feito |
|---|---|---|---|
| Bola de Fogo (`bola_fogo`) | Projétil `fogoBola` | 1 | ☑ |
| Faísca (`faisca`) | Projétil `faisca` | 1 | ☑ |
| Rastro de Chamas (`rastro_chamas`) | Próprio: pés acendendo; cada casa deixada, um sopro | 3 | ☑ |
| Atiçar (`aticar`) | Próprio: fole e labaredas crescendo | 2 | ☑ |
| Explosão de Chamas (`explosao_chamas`) | Projétil `explosaoChamas` | 2 | ☑ |
| Propagar (`propagar`) | Próprio: fogo pulando de um para outro | 3 | ☑ |
| Parede de Fogo (`parede_fogo`) | Próprio: três labaredas subindo em fila | 2 | ☑ |
| Chama Viva (`chama_viva`) | Projétil `chamaViva` | 2 | ☑ |
| Manto de Chamas (`manto_chamas`) | `mag-escudo`, com fogo | 3 | ☑ |
| Detonar (`detonar`) | Próprio: pavio e explosões seguidas | 2 | ☑ |
| Meteoro (`meteoro`) | Projétil `meteoro` | 2 | ☑ |

**Mago de Gelo**

| Carta (`id`) | Som | P | Feito |
|---|---|---|---|
| Lança de Gelo (`lanca_gelo`) | Projétil `lancaGelo` | 1 | ☑ |
| Estilhaço de Gelo (`estilhaco_gelo`) | Projétil `estilhacoGelo` | 1 | ☑ |
| Toque Gélido (`toque_gelido`) | Próprio: ar congelando na mão | 3 | ☑ |
| Armadura de Gelo (`armadura_gelo`) | `mag-escudo`, com gelo | 2 | ☑ |
| Frio Profundo (`frio_profundo`) | Próprio: rangido de gelo grosso | 3 | ☑ |
| Prisão de Gelo (`prisao_gelo`) | Projétil `prisaoGelo` + estado `ice` | 2 | ☑ |
| Lança Glacial (`lanca_glacial`) | Projétil `lancaGlacial` | 2 | ☑ |
| Nevasca (`nevasca`) | Próprio: vento forte com cristais, 0,8 s | 2 | ☑ |
| Estilhaçar (`estilhacar`) | Projétil `estilhacar` | 2 | ☑ |
| Cristalizar (`cristalizar`) | Projétil `prisma` + estado `vuln` | 2 | ☑ |
| Zero Absoluto (`zero_absoluto`) | Projétil `zeroAbsoluto` | 2 | ☑ |

**Classes com cadeado** (só quando abrirem): Dança Coletiva (`skill_bard`), refrão de alaúde; Teleporte pelas Costas (`skill_assassin`), `mag-salto` e lâmina; Roubo (`skill_ladino`), moedas e risada. Invisível e Revelado, do Assassino, também esperam. P3. ☐

### 6.5 Estados, armadilhas e chão

| Som | Quando toca | Onde | Como deve soar | P | F | Feito |
|---|---|---|---|---|---|---|
| `est-queima` | QUEIMANDO | `inflict` `burn` | Fogo pegando | 1 | S | ☑ |
| `est-sangra` | SANGRANDO | `bleed` | Gotas grossas | 2 | S | ☑ |
| `est-veneno` | ENVENENADO, só por arma | `poison` | Gorgolejo molhado e enjoado | 2 | S | ☑ |
| `raio-salta` | Raio de arma cai ou salta | `shock()`, em `weapons.js`; cala o `est-dano` | Zumbido elétrico que arrebenta | 2 | S | ☑ |
| `sino-dobra` | Sino dos Afogados, a cada 4 golpes | `anyLanded()`, em `weapons.js` | Bronze de navio, nota grave que fica | 2 | S | ☑ |
| `abordagem-solta`, `abordagem-choca` | Canhão de Abordagem | `heroBasic()`, em `combat.js`, e `fireCannon()`, em `weapons.js` | Pavio curto, tiro e explosão que arde | 2 | S | ☑ |
| `tridente-onda` | Onda do Tridente do Rei dos Mares | `basicOver()`, em `weapons.js` | Vagalhão: sobe, quebra e escorre | 2 | S | ☑ |
| `est-cego` | CEGO | `blind` | Abafamento | 3 | S | ☑ |
| `est-preso` | PRESO | `root` | Corda apertando | 2 | S | ☑ |
| `est-atordoa` | ATORDOADO | `stun` | Sino torto girando | 1 | S | ☑ |
| `est-congela` | CONGELADO | `ice` | Gelo se fechando | 1 | S | ☑ |
| `est-lento` | LENTO | `slow` | Tom caindo devagar | 2 | S | ☑ |
| `est-marca` | MARCADO | `mark` | Alvo travando | 2 | S | ☑ |
| `est-vulneravel` | VULNERÁVEL | `vuln` | Rachadura fina | 2 | S | ☑ |
| `est-acua` | ACUADO | `cow` | Ganido | 3 | S | ☑ |
| `est-imune` | IMUNE | `inflict` devolve nulo | Pedra, sem eco | 2 | S | ☑ |
| `est-dano` | Queimadura e sangramento tiram vida | `foeLoses()` | Chiado ou gota, bem baixo | 2 | S | ☑ |
| `arm-dispara` | O inimigo pisa na armadilha | `spring()` | Mandíbula de ferro; variações para espinhos, rede e fumaça | 1 | S | ☑ |
| `chao-fogo` | Chão em chamas é criado | `addZone('fire')` | Labareda baixa | 2 | S | ☑ |
| `chao-sagrado` | Dano ou cura do chão consagrado | `endOfEnemyPhase()` | Sino leve | 3 | S | ☑ |

### 6.6 Monstros

Cada inimigo tem até três sons: **ataque**, **ferido** e **morte**. Ferido e morte entram como camada sobre os da base.

| Inimigo (`id`) | Ataque | Ferido | Morte | P | F | Feito |
|---|---|---|---|---|---|---|
| Marujo (`marujo`) | Sabre enferrujado | Gemido de osso | Ossos caindo no convés | 1 | A | ☑ |
| Craca Viva (`craca`) | Concha fechando | Estalo de casca | Casca rachando com água | 2 | A | ☑ |
| Monstros de 29/12/2026: navio (`barrilMau`, `naufragado`, `atirador`, `rato`, `enxame`, `praga`, `sereia`, `papagaio`) e ilha (`onca`, `mula`, `colmeia`, `vespa`, `boitata`, `saci`, `curupira`, `maeOuro`) | emprestados | emprestados | emprestados | 2 | A | ☐ sons próprios; hoje usam vozes já aprovadas em outro tom (`BORROWED`, em `sound.js`) |
| Canhoneiro (`canh`) | `mira` + `balaCanhao` | Ferro oco | Barril desmontando | 2 | A | ☑ |
| CAPITÃO!! Vesbend (`capitao`) | Lâmina pesada com eco fantasma | Riso baixo | `portal`, com um grito que some | 1 | A | ☑ |
| Midna (`midna`) | Golpe de água | Sibilo | `portal` | 2 | S | ☑ |
| Nayru (`nayru`) | Dois cortes de asa | Piado | `portal` | 2 | S | ☑ |
| Luna (`luna`) | Garras na terra | Rosnado surdo | `portal` | 2 | S | ☑ |
| Midna XABLAU!! (`midnaX`) | O da Midna, mais grave e com brasa | Idem | `portal` | 3 | S | ☑ |
| Nayru XABLAU!! (`nayruX`) | O da Nayru, idem | Idem | `portal` | 3 | S | ☑ |
| Luna XABLAU!! (`lunaX`) | O da Luna, idem | Idem | `portal` | 3 | S | ☑ |
| Diabrete de Brasa (`diabrete`) | Risada curta e faísca | Guincho | Brasa apagando | 2 | A | ☑ |
| Casca-Viva (`casca`) | Tronco batendo | Madeira rangendo | Árvore caindo | 2 | A | ☑ |
| Salamandra (`salamandra`) | Cuspe (`bolaFogo`) | Chiado | Vapor escapando | 2 | A | ☑ |
| Minsay, a Fênix (`fenix`) | Bicada: ave enorme e metal | Grito rasgado | Desfaz-se em chamas (Arcade) | 1 | A | ☑ |

**Golpes especiais.** Os avisos valem mais que os golpes: é por eles que o jogador sai do lugar.

| Som | Quando toca | Onde | Como deve soar | P | F | Feito |
|---|---|---|---|---|---|---|
| `perigo-area` | Casas marcadas: Maré, Rajada, Tremor e a sombra da Fênix | `markArea()`, `takeoff()` | Alerta grave em dois tons, igual para todos | 1 | S | ☑ |
| `perigo-golpe` | Aviso do jato e do mergulho | `setWarn()` | O mesmo, mais curto | 2 | S | ☑ |
| `midna-jato` | Jato d'água | `jet()`, `fx jet` | Jorro com pressão | 1 | S | ☑ |
| `luna-mergulha` / `luna-emerge` | Entra e sai da terra | `burrow()`, `emerge()` | Terra revolvida / irrompendo | 1 | S | ☑ |
| `midna-mare` | A Maré | `tide()`, 0,9 s | Onda grande cruzando a sala | 1 | A | ☑ |
| `nayru-rajada` | A Rajada | `gust()` | Asa rasgando o ar de ponta a ponta | 1 | S | ☑ |
| `luna-tremor` | O Tremor | `tremor()`, `fx quake` | Chão rachando | 1 | S | ☑ |
| `capitao-convoca` | O Capitão chama um Marujo | `enemyTurn()` | Apito de bordo fantasma | 2 | S | ☑ |
| `fenix-voa` | Levanta voo | `takeoff()` | Batida de asas enorme, afastando | 1 | A | ☑ |
| `fenix-pousa` | Pousa | `touchdown()`, `fx quake` | Impacto com onda de fogo | 1 | S | ☑ |
| `fenix-labareda` | A Labareda | `flame()` | Sopro longo de fogo | 1 | S | ☑ |

**O lobo do Caçador** (`pet.js`)

| Som | Quando toca | Onde | Como deve soar | P | F | Feito |
|---|---|---|---|---|---|---|
| `lobo-mordida` | Ataca ou contra-ataca | `bite()` | Rosnado e mandíbula | 1 | A | ☑ |
| `lobo-ferido` | Leva dano | `petHurt()` | Ganido curto | 2 | A | ☑ |
| `lobo-cai` | Cai | `petHurt()` com vida 0 | Ganido longo, triste | 2 | A | ☑ |
| `lobo-chega` | Primeira vez e quando volta | `petSummon()`, `petReturn()` | Latido grave | 2 | A | ☑ |

**O Selo da Fênix** (`screens/seal.js`)

| Som | Quando toca | Onde | Como deve soar | P | F | Feito |
|---|---|---|---|---|---|---|
| `selo-fecha` | O anel se fecha | `openSeal()` | Metal em brasa girando e travando | 1 | S | ☑ |
| `selo-rola` / `selo-para` | Os seis dados rolam e param um a um | `rollIn()` | Pedra quente rolando / batida que sobe um tom por dado | 1 | S | ☑ |
| `selo-numero` | O número aparece | fim de `rollIn()` | Nota grave, suspensa | 2 | S | ☑ |
| `selo-brasa` | Escolher ou largar uma brasa | clique em `#sealDice` | Brasa acende / apaga. **Não pode dar pista da resposta** | 2 | S | ☑ |
| `selo-nao-cede` | Tentativa errada | `confirm()` | Batida seca, sem eco | 1 | S | ☑ |
| `selo-rompe` | Selo rompido | `confirm()` | Vidro, fogo e alívio | 1 | S | ☑ |
| `selo-resiste` | Acabaram as tentativas | `confirm()` | O anel ruge e fecha | 1 | S | ☑ |

### 6.7 Mapa, prêmios e loja

| Som | Quando toca | Onde | Como deve soar | P | F | Feito |
|---|---|---|---|---|---|---|
| `porta-passa` | Trocar de sala | `useDoor()` | Porta de madeira pesada; na ilha, folhas | 1 | A | ☑ |
| `porta-tranca` | Entrar numa sala com inimigos | `enter()` com inimigos | Trincos caindo | 2 | A | ☑ |
| `porta-trancada` | A porta do chefe ainda não abre | `useDoor()` devolve `locked` | Maçaneta travada | 1 | A | ☑ |
| `porta-destranca` | O terceiro guardião cai | `win()`, "Porta destrancada" | Correntes caindo ao longe | 1 | S | ☑ |
| `premio-aparece` | Carta, item ou pilha surge no chão | `spawnDrops()`, `fx cardpop` | Brilho com salto | 1 | S | ☑ |
| `pega-carta` | Pegar carta | `gainCard()` | Carta puxada, com magia | 1 | S | ☑ |
| `pega-item` | Pegar item | `gainItem()` | Bolsa e fivela; brilho a mais em forte e épico | 1 | S | ☑ |
| `pega-dobrao` | Pegar pilha e receber o da sala | `checkPickup()`, `win()` | Moedas | 1 | A | ☑ |
| `equipa-arma` / `equipa-armadura` / `equipa-amuleto` / `equipa-bota` | Equipar | `eqp()`, pelo tipo do item | Lâmina / couro e placa / corrente / sola | 2 | A | ☑ |
| `desequipa` | Tirar item | `unq()` | Fivela solta | 3 | A | ☑ |
| `loja-abre` | Lojista Espectral ou Mascate da Mata | `interact()` | Sineta; na ilha, chocalho | 2 | S | ☑ |
| `compra` / `vende` | Loja, mercador e caldeirão | `buy()`, `sell()`, `buyKit()`, `buyUp()` | Moedas saindo / entrando | 1 | A | ☑ |
| `descansa` | Redes ou fogueira | `interact()` | Rede rangendo / lenha estalando + `cura` | 2 | A | ☑ |
| `descanso-usado` | Já foi usado | `interact()` | `ui-negado` | 3 | S | ☑ |
| `retrato` | O retrato do Capitão | `interact()` | Sussurro ao contrário | 3 | S | ☑ |
| `andar-concluido` | "Andar N concluído!" | `cycleDone()` | Vitória maior que a da sala, 2 s | 1 | S | ☑ |
| `arco-concluido` | Fim do arco | `storyArcDone()` | A mesma, com final em suspenso | 1 | S | ☑ |
| `dado-sobe` | O dado do herói sobe de degrau | `win()`, `G.dieUp` | Dado grande caindo com brilho | 2 | S | ☑ |
| `andar-sobe` | Subir de andar | `loop()` | Escada e vento | 2 | S | ☑ |
| `subclasse` | Escolha confirmada | `confirmSub()` | Acorde de poder antes da cena | 2 | S | ☑ |

### 6.8 Ambientes, em laço

Baixos, com 15 a 25 segundos e emenda sem estalo. Troca com passagem de 1 segundo.

| Som | Lugar | Como deve soar | P | F | Feito |
|---|---|---|---|---|---|
| `amb-navio` | Navio, começo (`theme.js`, estágio 0) | Mar calmo, casco rangendo | 1 | A | ☑ |
| `amb-navio-maldito` | Navio, estágios 1 e 2 | Camada por cima: vento, correntes, vozes ao longe | 2 | A | ☑ |
| `amb-ilha` | Ilha, grau de queima 0 | Insetos e folhas, quieto demais | 1 | A | ☑ |
| `amb-ilha-fogo` | Ilha, graus 1 a 3 | Camada por cima: fogo crescendo com o grau | 2 | A | ☑ |
| `amb-chefe` | Sala do chefe e de miniboss | Grave contínuo, tenso | 2 | S | ☑ |
| `amb-loja` | Sala da loja | Lampião e sinos distantes | 3 | A | ☑ |
| `amb-praca` | Praça, sem maldição | Fim de tarde, gaivotas, lanternas | 1 | A | ☑ |
| `amb-praca-1` / `amb-praca-2` | Praça depois do navio / depois da ilha | Vento doente e corvos / respiração vinda de baixo, cinzas | 2 | A | ☑ |
| `amb-casa` | Casa do herói | Só os estalos da lareira: sem vento e sem chuva | 2 | S | ☑ |
| `amb-maga` | Casa da maga | Caldeirão borbulhando e zumbido | 2 | A | ☑ |
| `amb-floresta` | Floresta de Xarompson | Galhos, corujas, passos que não são seus | 2 | A | ☑ |
| `amb-porto` | Porto | Água no píer, cordas; muda com a maldição | 2 | A | ☑ |
| `amb-titulo` | Tela inicial | `amb-porto`, mais baixo | 2 | A | ☑ |

### 6.9 Vila

| Som | Quando toca | Onde | Como deve soar | P | F | Feito |
|---|---|---|---|---|---|---|
| `vila-porta` | Entrar e sair de um lugar | `go()` | Porta leve; no arco do porto, vento | 1 | A | ☑ |
| `vila-aviso` | Aparece o botão Falar, Ver, Olhar… | `prompt()` | Quase inaudível | 3 | S | ☑ |
| `vila-objetivo` | O objetivo muda | `mark()` | Pena riscando papel | 2 | S | ☑ |
| `vila-trancada` | A porta da maga na primeira visita | `useThing()` | `porta-trancada` | 2 | A | ☑ |
| `vila-mural` | Ver o ranking | `openRanking()` | Papéis ao vento | 3 | A | ☑ |
| `vila-bau` | Abrir o baú | `chest()` | Tampa rangendo | 2 | A | ☑ |
| `vila-cama` | Deitar para o pesadelo | `bed()`, `start()` | Colchão, e o mar subindo | 1 | S | ☑ |
| `vila-acorda` | Acordar do pesadelo | `wakeUp()` | Susto e respiração | 1 | S | ☑ |
| `vila-perolas` | Receber pérolas negras | `payDream()`, `wakeUp()` | Contas de vidro grave | 1 | S | ☑ |
| `vila-caldeirao` | Comprar melhoria | `cauldron()` | Mergulho e bolha que cresce | 1 | S | ☑ |
| `vila-gato` | Olhar o gato | `useThing('gato')` | Miado curto ou ronrono | 3 | A | ☑ |
| `vila-troca` | Trocar de herói | `heroWindow()` | `mag-salto`, mais suave | 2 | S | ☑ |
| `vila-treino` | Passo do treino concluído | `coach()` | Palha e sino | 2 | S | ☑ |
| `vila-treino-fim` | Treino concluído | `trainingDone()` | `sala-limpa`, menor | 3 | S | ☑ |
| `vila-nevoa` | A névoa leva os amigos | `startFog()`, 2,6 s | Sopro frio que engole tudo | 2 | S | ☑ |
| `vila-maldicao` | A vila aparece mais amaldiçoada | `newCurse()` | Sino rachado | 1 | S | ☑ |
| `vila-embarca` | Subir no navio / remar | `ship()` | Prancha / remos | 2 | A | ☑ |

### 6.10 Cenas

As sequências ficam em `data/cutscenes.js`. Cada quadro dura 0,1 s. As letras usam `letra`; "Pular" corta o som da cena com uma saída de 0,2 s.

| Sequência | Cenas | Som | P | Feito |
|---|---|---|---|---|
| `abertura` | `abertura-1`, `abertura-2` | Mar e névoa; um chamado grave ao fim | 1 | ☑ |
| `maga` | `abertura-4` | Brasas e o zumbido da maga | 2 | ☑ |
| `porto` | `abertura-5` | O navio range no escuro | 2 | ☑ |
| `amuleto` | `amuleto` | Escuro se fecha, e o amuleto acende | 1 | ☑ |
| `mini-midna` | `entrada-midna` | Água subindo, golpe no título | 2 | ☑ |
| `mini-nayru` | `entrada-nayru` | Asas, golpe no título | 2 | ☑ |
| `mini-luna` | `entrada-luna` | Terra, golpe no título | 2 | ☑ |
| `mini-midnaX` | `entrada-midna-xablau` | A da Midna, com fogo | 3 | ☑ |
| `mini-nayruX` | `entrada-nayru-xablau` | A da Nayru, com fogo | 3 | ☑ |
| `mini-lunaX` | `entrada-luna-xablau` | A da Luna, com fogo | 3 | ☑ |
| `chefe` | `vesbend-1`, `vesbend-2` | Passos lentos de bota, e um sino no nome | 1 | ☑ |
| `fenix` | `fenix-1`, `fenix-2` | Fogo baixo; a transformação explode em asas | 1 | ☑ |
| `selo-rompido` | `selo-rompido` | Pena caindo, quente | 2 | ☑ |
| `selo-resiste` | `selo-resiste` | Pena virando cinza | 2 | ☑ |
| `sub-barbaro` | `sub-barbaro` | Grito de guerra | 2 | ☑ |
| `sub-templario` | `sub-templario` | Luz e armadura | 2 | ☑ |
| `sub-cacador` | `sub-cacador` | Uivo respondido | 2 | ☑ |
| `sub-patrulheiro` | `sub-patrulheiro` | Mata e corda esticando | 2 | ☑ |
| `sub-fogo` | `sub-fogo` | Chama crescendo | 2 | ☑ |
| `sub-gelo` | `sub-gelo` | Gelo se espalhando | 2 | ☑ |
| `ilha` | `ilha-1` a `ilha-4` | Portal; casco encalhando; praia; estalo de fogo | 1 | ☑ |
| `volta` | `ilha-1`, `ilha-2`, `amuleto` | Os mesmos | 2 | ☑ |
| `barquinho` | `ilha-3`, `ilha-4` | Remo sozinho; praia; estalo de fogo | 2 | ☑ |

**O final** (`screens/finale.js`), P1: tudo silencia na tela preta; `letra` lenta de Dorma; o corte de "Você esta mui" para o som no meio; silêncio de verdade até "Continua marujo....", com um único sino. ☑

## 7. Ordem de trabalho

Cada lote é uma entrega que se ouve, aprovada no ateliê antes da seguinte.

1. **Amostra.** *Feita em 25/12/2026.* Dez sons em três estilos: `ui-toque`, `dado-rola`, `golpe-corte`, `golpe-critico`, `heroi-ferido`, `flecha`, `fogoBola`, `cura`, `inimigo-cai`, `sala-limpa`. É aqui que o estilo se decide. A medição está em `node tools/atelie/mede-sons.mjs`: volume, duração, faixas de frequência e quanto sobra no alto-falante do celular (coluna "celular"; abaixo de 0,6 o som quase some nele).
2. **Motor.** *Feito em 25/12/2026.* O módulo que toca, o desbloqueio, o volume e o mudo nos três menus, a lista do `sw.js` e os testes. O volume de Ambiente entra junto com os ambientes, no passo 5.
3. **Prioridade 1 do combate e da interface** (6.1, 6.2, 6.3, 6.5). *Feito em 25/12/2026.* 25 fichas, nenhuma recusada. Ele ficou com a ideia de videogame em espinhos, abrir e fechar janela, e com as mais graves e pesadas em quase todo o resto. As cartas que só pedem uma base já soam (`CARD_SOUNDS` e `HEAVY_CARDS`, em `data/sounds.js`); as marcadas "só a base" ainda ganham uma camada no lote 6.
4. **Prioridade 1 dos monstros, do mapa, da vila e das cenas** (6.6 a 6.10). *Feito em 26/12/2026.*
5. **Ambientes** (6.8). *Feito em 26/12/2026.*
6. **Cartas** (6.4). *Feito em 26/12/2026.*
7. **Prioridades 2 e 3.** *Feito em 26/12/2026.* Os lotes 4 a 7 foram avaliados de uma vez: 137 fichas, uma recusada.
8. **Mistura final.** *Aprovada pelo autor em 27/12/2026.* Falta conferir num iPhone e num Android de verdade.

**Ao criar algo novo no jogo** (carta, inimigo, item, cena), acrescentar a linha aqui.

## 8. Origem de cada som

Preencher quando o som entrar. Para síntese, a receita no código já basta.

| Som | Origem (endereço) | Autor | Licença | Data |
|---|---|---|---|---|
| | | | | |
