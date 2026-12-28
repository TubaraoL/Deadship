// Cartas de ação e de equipamento. A carta de classe de cada personagem é criada a partir da classe.
import { CLASSES, CLASS_IDS } from './classes.js';

// ===================== CARTAS =====================
// `shot` = projétil da carta (art/projectiles.js); a carta só faz efeito quando ele chega.
// 'skill' = carta de ação: gasta mana, não encerra o turno, e cada uma pode ser usada uma vez por turno. Depois de usada, ela recarrega:
// fica fora por `cd` turnos (sem `cd`, vale o da raridade, em CONFIG_CARDS.cooldown). A carta principal não recarrega: volta todo turno.
// Regra de quem criar carta: efeito que dura N rodadas pede `cd` de pelo menos N, para nunca ficar ligado o tempo todo.
// 'equip' = passiva com pró/contra; dura só até o fim do andar.
// Toda carta de ação tem dono: `cls` é a carta de classe (criada no fim do arquivo, sempre na mão); `of` é carta base da classe,
// achada no chão; `sub` é carta da subclasse, e com `main:1` é a principal, que entra fixa na mão no lugar da carta de classe.
// `kind` diz como a carta acha o alvo: 'adj' (inimigo encostado), 'line' (inimigo em linha reta, a até `range` casas) ou 'self'.
// `rar`: 0 = principal, 1 = comum, 2 = incomum, 3 = rara. Os efeitos ficam em cards/warrior.js, cards/archer.js e cards/mage.js.
// Cartas de equipamento: `tier` é a faixa (inicial, intermediario, forte, epico); quanto maior, maior o bônus, e a penitência
// cresce junto, pesando um pouco menos que ele. `mods` é o que a carta muda no herói (ver cards.js).
export const CARDS={
 // ---- Guerreiro, base ----
 golpe_pesado:{t:'skill',of:'warrior',n:'Golpe Pesado',ic:'⚔',cost:2,rar:1,kind:'adj',desc:'2× ATQ num inimigo adjacente.'},
 escudo_madeira:{t:'skill',of:'warrior',n:'Escudo de Madeira',ic:'▣',cost:1,cd:2,rar:1,kind:'self',desc:'+2 de armadura até o fim da fase inimiga.'},
 investida:{t:'skill',of:'warrior',n:'Investida',ic:'➤',cost:1,rar:1,kind:'line',range:4,desc:'Avança até 3 casas em linha reta até um inimigo e causa 1× ATQ.'},
 acao_dupla:{t:'skill',of:'warrior',n:'Ação Dupla',ic:'✦',cost:1,rar:3,kind:'self',desc:'+1 ataque básico neste turno.'},
 // ---- Bárbaro ----
 arremesso_machado:{t:'skill',shot:'machado',sub:'barbaro',main:1,n:'Arremesso de Machado',ic:'★',cost:2,rar:0,kind:'line',range:3,desc:'1,5× ATQ num alvo a até 3 casas em linha reta.'},
 sede_sangue:{t:'skill',sub:'barbaro',n:'Sede de Sangue',ic:'♥',cost:1,rar:1,kind:'self',desc:'O próximo ataque básico do turno cura metade do dano causado.'},
 furia_cega:{t:'skill',sub:'barbaro',n:'Fúria Cega',ic:'☄',cost:1,cd:2,rar:1,kind:'self',desc:'+3 de ATQ neste turno. Até o próximo turno, ele sofre +2 de dano por golpe.'},
 sacrificio:{t:'skill',sub:'barbaro',n:'Sacrifício',ic:'✝',cost:0,cd:2,rar:1,kind:'self',desc:'Perde 5 de vida e ganha 2 MP neste turno, mesmo acima do máximo. Não pode ser usada com 5 de vida ou menos.'},
 rompante:{t:'skill',sub:'barbaro',n:'Rompante',ic:'↯',cost:1,rar:1,kind:'self',desc:'O próximo ataque básico ignora o dado de defesa do alvo e não sofre contra-ataque.'},
 cravar_machado:{t:'skill',sub:'barbaro',n:'Cravar o Machado',ic:'⚒',cost:2,cd:2,rar:1,kind:'adj',desc:'1,5× ATQ num adjacente. O alvo sangra 2 de vida por rodada, por 3 rodadas.'},
 pele_grossa:{t:'skill',sub:'barbaro',n:'Pele Grossa',ic:'◘',cost:1,rar:2,kind:'self',desc:'Até o fim da fase inimiga, cada golpe causa −1 de dano para cada 25% de vida que falta, até −3.'},
 salto_selvagem:{t:'skill',sub:'barbaro',n:'Salto Selvagem',ic:'⤴',cost:2,rar:2,kind:'self',desc:'Salta para uma casa livre ao lado de um inimigo a até 3 casas, passando por cima de tudo, e causa 1,5× ATQ.'},
 decapitar:{t:'skill',sub:'barbaro',n:'Decapitar',ic:'☠',cost:2,cd:3,rar:2,kind:'adj',desc:'2× ATQ num adjacente. 3× se o alvo estiver com metade da vida ou menos.'},
 frenesi:{t:'skill',sub:'barbaro',n:'Frenesi',ic:'∞',cost:2,rar:3,kind:'self',desc:'Neste turno, cada abate devolve 1 ataque básico.'},
 tudo_ou_nada:{t:'skill',sub:'barbaro',n:'Tudo ou Nada',ic:'✹',cost:3,rar:3,kind:'adj',desc:'3× ATQ num adjacente. 4× se o Bárbaro estiver com 30% da vida ou menos.'},
 // ---- Templário ----
 golpe_escudo:{t:'skill',sub:'templario',main:1,n:'Golpe de Escudo',ic:'★',cost:2,rar:0,kind:'adj',desc:'1× ATQ num inimigo adjacente e atordoa por 1 turno. Chefes e guardiões levam só o dano.'},
 oracao:{t:'skill',sub:'templario',n:'Oração',ic:'✚',cost:3,cd:3,rar:1,kind:'self',desc:'Recupera 40% da vida máxima. Rende menos a cada uso na mesma sala: 66%, 33% e 10% da cura.'},
 golpe_circular:{t:'skill',sub:'templario',n:'Golpe Circular',ic:'◯',cost:2,rar:1,kind:'self',desc:'1× ATQ em todos os inimigos nas 8 casas em volta.'},
 muralha:{t:'skill',sub:'templario',n:'Muralha',ic:'▩',cost:2,cd:2,rar:1,kind:'self',desc:'+4 de armadura até o fim da fase inimiga, mas perde o movimento que resta no turno.'},
 represalia:{t:'skill',sub:'templario',n:'Represália',ic:'⇄',cost:1,cd:2,rar:1,kind:'self',desc:'Até o próximo turno, os contra-ataques dele causam dano inteiro, não metade.'},
 punicao_divina:{t:'skill',sub:'templario',n:'Punição Divina',ic:'☩',cost:3,rar:1,kind:'adj',desc:'1,5× ATQ num adjacente e cura um quarto do dano causado.'},
 escudo_fe:{t:'skill',sub:'templario',n:'Escudo da Fé',ic:'⛊',cost:2,cd:3,rar:2,kind:'self',desc:'Ganha 10 pontos de escudo, que absorvem dano até acabar ou até o fim da sala. Rende menos a cada uso na mesma sala: 66%, 33% e 10%.'},
 onda_sagrada:{t:'skill',sub:'templario',n:'Onda Sagrada',ic:'≋',cost:2,rar:2,kind:'self',desc:'1,5× ATQ nas 3 casas em linha à frente e empurra cada alvo 1 casa.'},
 fe_inabalavel:{t:'skill',sub:'templario',n:'Fé Inabalável',ic:'✠',cost:2,cd:3,rar:2,kind:'self',desc:'A chance de aparar sobe para 60% até o fim da fase inimiga.'},
 consagrar_chao:{t:'skill',sub:'templario',n:'Consagrar o Chão',ic:'✜',cost:2,cd:4,rar:3,kind:'self',desc:'Por 3 rodadas, a casa dele e as 8 em volta ficam consagradas: inimigo que termina o turno nelas perde 3 de vida, e ele recupera 2 por rodada enquanto estiver ali.'},
 martelo_justica:{t:'skill',sub:'templario',n:'Martelo da Justiça',ic:'⚖',cost:3,rar:3,kind:'self',desc:'1× ATQ em todos os inimigos adjacentes e atordoa por 1 turno. Chefes e guardiões levam só o dano.'},
 // ---- Arqueiro, base ----
 passo_rapido:{t:'skill',of:'archer',n:'Passo Rápido',ic:'»',cost:1,cd:2,rar:1,kind:'self',desc:'+2 de movimento neste turno.'},
 tiro_certeiro:{t:'skill',shot:'flechaCerteira',of:'archer',n:'Tiro Certeiro',ic:'◎',cost:2,rar:1,kind:'line',range:4,desc:'2× ATQ num alvo a até 4 casas em linha reta.'},
 olho_aguia:{t:'skill',of:'archer',n:'Olho de Águia',ic:'◉',cost:1,cd:4,rar:1,kind:'self',desc:'+2 de alcance nos ataques básicos por 3 rodadas.'},
 flecha_perfurante:{t:'skill',shot:'flechaPerfurante',of:'archer',n:'Flecha Perfurante',ic:'⇶',cost:2,rar:3,kind:'self',desc:'1× ATQ em todos os inimigos numa linha reta de 5 casas.'},
 // ---- Caçador ----
 marcar_presa:{t:'skill',sub:'cacador',main:1,n:'Marcar a Presa',ic:'★',cost:1,rar:0,kind:'line',range:5,desc:'Marca um alvo a até 5 casas em linha reta por 3 rodadas: o lobo vai atrás dele, e os ataques contra o marcado causam +2 de dano.'},
 atacar:{t:'skill',sub:'cacador',n:'Atacar!',ic:'❢',cost:1,rar:1,kind:'self',desc:'O lobo age agora, além do turno normal dele.'},
 uivo:{t:'skill',sub:'cacador',n:'Uivo',ic:'♪',cost:1,cd:2,rar:1,kind:'self',desc:'Os inimigos ao lado do lobo atacam com desvantagem por 1 turno.'},
 trocar_lugar:{t:'skill',sub:'cacador',n:'Trocar de Lugar',ic:'⇆',cost:1,rar:1,kind:'self',desc:'O Caçador e o lobo trocam de lugar, sem teste de Esquiva.'},
 cuidar_lobo:{t:'skill',sub:'cacador',n:'Cuidar do Lobo',ic:'❤',cost:1,cd:2,rar:1,kind:'self',desc:'Encostado no lobo, cura 35% da vida dele. Com o lobo caído, ele volta ao lado do Caçador na rodada seguinte, com 35% da vida.'},
 mordida_feroz:{t:'skill',sub:'cacador',n:'Mordida Feroz',ic:'▾',cost:2,rar:1,kind:'self',desc:'O lobo morde o inimigo ao lado dele com 3× o ATQ do lobo e o prende: o alvo não se move no próximo turno.'},
 flecha_sangrenta:{t:'skill',shot:'flechaSangrenta',sub:'cacador',n:'Flecha Sangrenta',ic:'➹',cost:2,rar:2,kind:'line',range:4,desc:'1,5× ATQ num alvo a até 4 casas em linha reta. O alvo sangra 2 por rodada, por 3 rodadas.'},
 ataque_coordenado:{t:'skill',shot:'flecha',sub:'cacador',n:'Ataque Coordenado',ic:'⚑',cost:2,rar:2,kind:'line',range:4,desc:'O Caçador atira com 1,5× ATQ e, se o lobo estiver ao lado do alvo, o lobo morde em seguida.'},
 tiro_incapacitante:{t:'skill',shot:'flechaBoleadeira',sub:'cacador',n:'Tiro Incapacitante',ic:'➴',cost:2,rar:2,kind:'line',range:4,desc:'1× ATQ num alvo a até 4 casas em linha reta e o deixa lento, com metade do movimento, por 2 turnos.'},
 fera_alfa:{t:'skill',sub:'cacador',n:'Fera Alfa',ic:'♛',cost:3,rar:3,kind:'self',desc:'Até o fim da sala, o lobo ganha +3 de ATQ e +1 ataque por turno.'},
 tiro_mortal:{t:'skill',shot:'flechaMortal',sub:'cacador',n:'Tiro Mortal',ic:'⌖',cost:3,rar:3,kind:'line',range:5,desc:'3× ATQ num alvo a até 5 casas em linha reta. 4× se o alvo estiver marcado.'},
 // ---- Patrulheiro ----
 armadilha_caca:{t:'skill',sub:'patrulheiro',main:1,n:'Armadilha de Caça',ic:'★',cost:1,rar:0,kind:'self',desc:'Arma uma armadilha na casa à frente. O inimigo que pisar leva 1,5× ATQ e fica lento por 2 turnos.'},
 armadilha_fumaca:{t:'skill',sub:'patrulheiro',n:'Armadilha de Fumaça',ic:'☁',cost:1,cd:2,rar:1,kind:'self',desc:'Arma uma armadilha na casa à frente. Quem pisar e os inimigos ao lado ficam cegos por 2 turnos.'},
 armadilha_espinhos:{t:'skill',sub:'patrulheiro',n:'Armadilha de Espinhos',ic:'▲',cost:2,rar:1,kind:'self',desc:'Arma uma armadilha na casa à frente. Quem pisar leva 2× ATQ e sangra 2 por rodada, por 3 rodadas.'},
 flecha_impacto:{t:'skill',shot:'flechaRomba',sub:'patrulheiro',n:'Flecha de Impacto',ic:'➵',cost:1,rar:1,kind:'line',range:4,desc:'1× ATQ num alvo a até 4 casas em linha reta e o empurra 2 casas. Empurrado para cima de uma armadilha, ele a dispara.'},
 chuva_flechas:{t:'skill',shot:'flecha',sub:'patrulheiro',n:'Chuva de Flechas',ic:'⁂',cost:2,rar:1,kind:'line',range:4,desc:'1× ATQ no alvo e em todos os inimigos nas 8 casas em volta dele.'},
 tiro_leque:{t:'skill',shot:'flecha',sub:'patrulheiro',n:'Tiro em Leque',ic:'⋔',cost:2,rar:1,kind:'self',desc:'1× ATQ nos 3 inimigos mais próximos dentro do alcance.'},
 rede:{t:'skill',sub:'patrulheiro',n:'Rede',ic:'▦',cost:1,rar:2,kind:'self',desc:'Arma uma rede na casa à frente. Quem pisar fica preso e não se move por 2 turnos.'},
 flecha_explosiva:{t:'skill',shot:'flechaExplosiva',sub:'patrulheiro',n:'Flecha Explosiva',ic:'✸',cost:2,rar:2,kind:'line',range:4,desc:'1,5× ATQ no alvo e 1× ATQ nos inimigos ao lado dele.'},
 bomba_fumaca:{t:'skill',sub:'patrulheiro',n:'Bomba de Fumaça',ic:'●',cost:2,cd:3,rar:2,kind:'self',desc:'Os inimigos a até 2 casas ficam cegos por 1 turno, e ele anda sem teste de Esquiva neste turno.'},
 campo_minado:{t:'skill',sub:'patrulheiro',n:'Campo Minado',ic:'⁙',cost:3,rar:3,kind:'self',desc:'Arma 3 Armadilhas de Caça de uma vez, nas casas livres entre ele e os inimigos mais próximos.'},
 tempestade_flechas:{t:'skill',shot:'flecha',sub:'patrulheiro',n:'Tempestade de Flechas',ic:'⛆',cost:3,rar:3,kind:'self',desc:'1× ATQ em todos os inimigos da sala. 2× nos que tiverem estado negativo.'},
 // ---- Mago, base ----
 escudo_arcano:{t:'skill',of:'mage',n:'Escudo Arcano',ic:'◈',cost:1,cd:2,rar:1,kind:'self',desc:'Ganha 6 pontos de escudo até o fim da fase inimiga.'},
 piscar:{t:'skill',of:'mage',n:'Piscar',ic:'✧',cost:1,cd:2,rar:1,kind:'self',desc:'Teleporta até 3 casas para o lado em que está virado, sem teste de Esquiva.'},
 meditar:{t:'skill',of:'mage',n:'Meditar',ic:'☯',cost:0,cd:2,rar:1,kind:'self',desc:'Só antes de atacar: ganha 2 MP neste turno, mesmo acima do máximo, e perde os ataques básicos dele.'},
 explosao_arcana:{t:'skill',of:'mage',n:'Explosão Arcana',ic:'✺',cost:3,rar:3,kind:'self',desc:'1,5× ATQ em todos os inimigos a até 2 casas dele e empurra cada um 1 casa.'},
 // ---- Mago de Fogo ----
 bola_fogo:{t:'skill',shot:'fogoBola',sub:'fogo',main:1,n:'Bola de Fogo',ic:'★',cost:2,rar:0,kind:'line',range:4,desc:'1,5× ATQ num alvo a até 4 casas em linha reta e o deixa queimando por 3 rodadas.'},
 faisca:{t:'skill',shot:'faisca',sub:'fogo',n:'Faísca',ic:'✶',cost:1,rar:1,kind:'line',range:3,desc:'1× ATQ num alvo a até 3 casas em linha reta e o deixa queimando por 2 rodadas.'},
 rastro_chamas:{t:'skill',sub:'fogo',n:'Rastro de Chamas',ic:'♨',cost:1,cd:2,rar:1,kind:'self',desc:'As casas por onde ele andar neste turno ficam em chamas por 2 rodadas.'},
 aticar:{t:'skill',sub:'fogo',n:'Atiçar',ic:'≈',cost:1,rar:1,kind:'self',desc:'Todos os inimigos queimando levam agora todo o dano que falta da queimadura, e ela continua.'},
 explosao_chamas:{t:'skill',shot:'explosaoChamas',sub:'fogo',n:'Explosão de Chamas',ic:'❋',cost:2,rar:1,kind:'line',range:4,desc:'1× ATQ no alvo e nos inimigos ao lado dele. Todos ficam queimando por 2 rodadas.'},
 propagar:{t:'skill',sub:'fogo',n:'Propagar',ic:'⁜',cost:1,rar:2,kind:'self',desc:'A queimadura de um inimigo passa para todos os inimigos ao lado dele.'},
 parede_fogo:{t:'skill',sub:'fogo',n:'Parede de Fogo',ic:'▥',cost:2,cd:3,rar:2,kind:'self',desc:'As 3 casas atravessadas à frente dele ficam em chamas por 3 rodadas.'},
 chama_viva:{t:'skill',shot:'chamaViva',sub:'fogo',n:'Chama Viva',ic:'♆',cost:2,rar:2,kind:'line',range:4,desc:'1× ATQ num alvo a até 4 casas em linha reta. A queimadura dele passa a 4 por rodada, por 3 rodadas.'},
 manto_chamas:{t:'skill',sub:'fogo',n:'Manto de Chamas',ic:'❂',cost:2,rar:2,kind:'self',desc:'Até o fim da fase inimiga, quem o atacar corpo a corpo leva 2 de dano e fica queimando.'},
 detonar:{t:'skill',sub:'fogo',n:'Detonar',ic:'✷',cost:2,rar:3,kind:'self',desc:'Cada inimigo queimando leva 2× ATQ, e a queimadura dele acaba.'},
 meteoro:{t:'skill',shot:'meteoro',sub:'fogo',n:'Meteoro',ic:'☼',cost:3,rar:3,kind:'line',range:4,desc:'2,5× ATQ no alvo e 1,5× nos inimigos ao lado. As 9 casas ficam em chamas por 2 rodadas.'},
 // ---- Mago de Gelo ----
 lanca_gelo:{t:'skill',shot:'lancaGelo',sub:'gelo',main:1,n:'Lança de Gelo',ic:'★',cost:2,rar:0,kind:'line',range:4,desc:'1,5× ATQ num alvo a até 4 casas em linha reta e o deixa lento, com metade do movimento, por 2 turnos.'},
 estilhaco_gelo:{t:'skill',shot:'estilhacoGelo',sub:'gelo',n:'Estilhaço de Gelo',ic:'❖',cost:1,rar:1,kind:'line',range:4,desc:'1× ATQ num alvo a até 4 casas em linha reta. 1,5× se o alvo estiver lento.'},
 toque_gelido:{t:'skill',sub:'gelo',n:'Toque Gélido',ic:'❅',cost:1,rar:1,kind:'self',desc:'O próximo ataque básico do turno deixa o alvo lento por 2 turnos.'},
 armadura_gelo:{t:'skill',sub:'gelo',n:'Armadura de Gelo',ic:'⬡',cost:1,cd:2,rar:1,kind:'self',desc:'+3 de armadura até o fim da fase inimiga. Quem o atacar corpo a corpo fica lento.'},
 frio_profundo:{t:'skill',sub:'gelo',n:'Frio Profundo',ic:'❆',cost:1,cd:2,rar:1,kind:'self',desc:'Dobra a duração do lento de todos os inimigos lentos, e eles perdem 1 de ATQ enquanto isso.'},
 prisao_gelo:{t:'skill',shot:'prisaoGelo',sub:'gelo',n:'Prisão de Gelo',ic:'▣',cost:2,cd:2,rar:1,kind:'line',range:4,desc:'Congela o alvo: ele não anda nem ataca por 1 turno. Chefes e guardiões ficam lentos.'},
 lanca_glacial:{t:'skill',shot:'lancaGlacial',sub:'gelo',n:'Lança Glacial',ic:'➷',cost:3,rar:2,kind:'line',range:5,desc:'3× ATQ num alvo a até 5 casas em linha reta.'},
 nevasca:{t:'skill',sub:'gelo',n:'Nevasca',ic:'❄',cost:2,cd:3,rar:2,kind:'self',desc:'Todos os inimigos a até 3 casas ficam lentos por 2 turnos. Não causa dano.'},
 estilhacar:{t:'skill',shot:'estilhacar',sub:'gelo',n:'Estilhaçar',ic:'✖',cost:2,rar:2,kind:'line',range:4,desc:'3× ATQ num alvo lento. Se ele morrer, os inimigos ao lado ficam lentos.'},
 cristalizar:{t:'skill',shot:'prisma',sub:'gelo',n:'Cristalizar',ic:'◇',cost:2,rar:3,kind:'line',range:4,desc:'O alvo lento fica vulnerável: leva +50% de dano de tudo por 2 turnos.'},
 zero_absoluto:{t:'skill',shot:'zeroAbsoluto',sub:'gelo',n:'Zero Absoluto',ic:'✳',cost:4,rar:3,kind:'line',range:5,desc:'3× ATQ num alvo a até 5 casas em linha reta. 4,5× se ele estiver lento.'},
 // ---- Equipamentos: inicial ----
 chapeu:{t:'equip',tier:'inicial',n:'Chapéu Furado',ic:'♛',rar:1,mods:{hp:9,atk:-1},pro:'+9 de vida máxima',con:'−1 ATQ'},
 bussola:{t:'equip',tier:'inicial',n:'Bússola Torta',ic:'✧',rar:1,mods:{mov:1,hpPct:-15},pro:'+1 movimento',con:'−15% da vida máxima'},
 luneta:{t:'equip',tier:'inicial',n:'Luneta Partida',ic:'◎',rar:1,mods:{range:1,hpPct:-10},pro:'+1 alcance',con:'−10% da vida máxima'},
 faca:{t:'equip',tier:'inicial',n:'Faca Enferrujada',ic:'†',rar:1,mods:{atk:1,hpPct:-10},pro:'+1 ATQ',con:'−10% da vida máxima'},
 casco:{t:'equip',tier:'inicial',n:'Casco de Tartaruga',ic:'◓',rar:1,mods:{red:1,mov:-1},pro:'+1 de redução de dano',con:'−1 movimento (mín. 1)'},
 cantil:{t:'equip',tier:'inicial',n:'Cantil Furado',ic:'◒',rar:1,mods:{healKill:2,hpPct:-10},pro:'Cura 2 de vida ao abater',con:'−10% da vida máxima'},
 tapa_olho:{t:'equip',tier:'inicial',n:'Tapa-Olho',ic:'◐',rar:1,mods:{atk:1,oneDie:1},pro:'+1 ATQ',con:'Ataca com um dado só, sem a vantagem'},
 moeda:{t:'equip',tier:'inicial',n:'Moeda Amaldiçoada',ic:'¤',rar:1,mods:{goldPct:50,enemyDie:1},pro:'+50% de dobrões das salas',con:'Inimigos somam +1 ao dado de ataque'},
 sanguessuga:{t:'equip',tier:'inicial',n:'Sanguessuga',ic:'∽',rar:1,mods:{healKill:2,atk:-1},pro:'Cura 2 de vida ao abater',con:'−1 ATQ'},
 bota:{t:'equip',tier:'inicial',n:'Bota Encharcada',ic:'⌐',rar:1,mods:{hp:10,mov:-1},pro:'+10 de vida máxima',con:'−1 movimento (mín. 1)'},
 // ---- Equipamentos: intermediário ----
 ancora:{t:'equip',tier:'intermediario',n:'Âncora de Ferro',ic:'⚓',rar:2,mods:{red:2,mov:-1},pro:'+2 de redução de dano',con:'−1 movimento (mín. 1)'},
 rum:{t:'equip',tier:'intermediario',n:'Barril de Rum',ic:'◍',rar:2,mods:{atk:2,enemyDie:1},pro:'+2 ATQ',con:'Inimigos somam +1 ao dado de ataque'},
 coracao:{t:'equip',tier:'intermediario',n:'Coração de Corsário',ic:'♥',rar:2,mods:{healKill:3,mov:-1},pro:'Cura 3 de vida ao abater',con:'−1 movimento (mín. 1)'},
 gancho:{t:'equip',tier:'intermediario',n:'Gancho de Abordagem',ic:'⚳',rar:2,mods:{mov:1,atk:1,hpPct:-15},pro:'+1 movimento e +1 ATQ',con:'−15% da vida máxima'},
 luneta_latao:{t:'equip',tier:'intermediario',n:'Luneta de Latão',ic:'◉',rar:2,mods:{range:2,hpPct:-15},pro:'+2 alcance',con:'−15% da vida máxima'},
 garrafa:{t:'equip',tier:'intermediario',n:'Garrafa de Tempestade',ic:'⚗',rar:2,mods:{recharge:1,hpPct:-15},pro:'Cartas recarregam 1 turno antes (mín. 1)',con:'−15% da vida máxima'},
 casaco:{t:'equip',tier:'intermediario',n:'Casaco de Contramestre',ic:'▤',rar:2,mods:{hp:14,atk:-1},pro:'+14 de vida máxima',con:'−1 ATQ'},
 dado_viciado:{t:'equip',tier:'intermediario',n:'Dado Viciado',ic:'⚄',rar:2,mods:{heroDie:2,hpPct:-20},pro:'O herói soma +2 ao dado de ataque',con:'−20% da vida máxima'},
 bandeira:{t:'equip',tier:'intermediario',n:'Bandeira Negra',ic:'⚑',rar:2,mods:{atk:3,takeMore:2},pro:'+3 ATQ',con:'Sofre +2 de dano por golpe'},
 // ---- Equipamentos: forte ----
 sabre:{t:'equip',tier:'forte',n:'Sabre do Imediato',ic:'⚔',rar:3,mods:{atk:4,hpPct:-20},pro:'+4 ATQ',con:'−20% da vida máxima'},
 couraca:{t:'equip',tier:'forte',n:'Couraça de Craca',ic:'▩',rar:3,mods:{red:3,mov:-1,atk:-1},pro:'+3 de redução de dano',con:'−1 movimento (mín. 1) e −1 ATQ'},
 botas_vento:{t:'equip',tier:'forte',n:'Botas de Vento',ic:'»',rar:3,mods:{mov:2,hpPct:-20},pro:'+2 movimento',con:'−20% da vida máxima'},
 perola:{t:'equip',tier:'forte',n:'Pérola Negra',ic:'●',rar:3,mods:{recharge:1,atk:2,hpPct:-20},pro:'Cartas recarregam 1 turno antes (mín. 1) e +2 ATQ',con:'−20% da vida máxima'},
 olho_vigia:{t:'equip',tier:'forte',n:'Olho do Vigia',ic:'◈',rar:3,mods:{range:2,mov:-1},pro:'+2 alcance',con:'−1 movimento (mín. 1)'},
 calice:{t:'equip',tier:'forte',n:'Cálice de Sangue',ic:'♆',rar:3,mods:{healKill:4,potHalf:1},pro:'Cura 4 de vida ao abater',con:'Poções de vida curam metade'},
 polvora:{t:'equip',tier:'forte',n:'Pólvora Seca',ic:'✸',rar:3,mods:{dmgMult:1.5,selfDmg:2},pro:'Dano ×1,5',con:'Perde 2 de vida a cada ataque básico'},
 // ---- Equipamentos: épico ----
 pirata:{t:'equip',tier:'epico',n:'Carta do Pirata',ic:'☠',rar:4,mods:{dmgMult:2,movPct:-50},pro:'Dano ×2',con:'−50% do movimento (mín. 1)'},
 kraken:{t:'equip',tier:'epico',n:'Coração do Leviatã',ic:'❂',rar:4,mods:{hp:20,red:2,atk:-2},pro:'+20 de vida máxima e +2 de redução de dano',con:'−2 ATQ'},
 bussola_vesbend:{t:'equip',tier:'epico',n:'Bússola do Vesbend',ic:'✪',rar:4,mods:{mov:2,attacks:1,hpPct:-25},pro:'+2 movimento e +1 ataque básico por turno',con:'−25% da vida máxima'},
 coroa:{t:'equip',tier:'epico',n:'Coroa do Afogado',ic:'♚',rar:4,mods:{recharge:2,atk:2,takeMore:2},pro:'Cartas recarregam 2 turnos antes (mín. 1) e +2 ATQ',con:'Sofre +2 de dano por golpe'}
};
// Marcadores, lidos pelas armas (weapons.js) e pela tela. `el`: elemento da carta, com nome, cor e símbolo em ELEMENTS (veneno e raio só existem em armas). `dano`: 'um' ou 'area', só em carta que fere na hora; o que
// fere depois ou por outro meio (Atiçar, armadilhas, chão marcado, lobo) fica sem ele.
export const ELEMENTS={fogo:['Fogo','#ff8a3a','▲'],gelo:['Gelo','#9fe8ff','✱'],sagrado:['Sagrado','#ffe45a','✚'],arcano:['Arcano','#c79bff','◆'],sangue:['Sangue','#ff6a6a','●']};
const EL={sagrado:'oracao punicao_divina escudo_fe onda_sagrada fe_inabalavel consagrar_chao martelo_justica',arcano:'skill_mage escudo_arcano piscar meditar explosao_arcana',
 sangue:'sede_sangue sacrificio cravar_machado flecha_sangrenta armadilha_espinhos'};
const DANO={um:'golpe_pesado investida arremesso_machado cravar_machado salto_selvagem decapitar tudo_ou_nada golpe_escudo punicao_divina skill_archer tiro_certeiro flecha_sangrenta ataque_coordenado tiro_incapacitante tiro_mortal flecha_impacto skill_mage bola_fogo faisca chama_viva lanca_gelo estilhaco_gelo lanca_glacial estilhacar zero_absoluto',
 area:'golpe_circular onda_sagrada martelo_justica flecha_perfurante chuva_flechas tiro_leque flecha_explosiva tempestade_flechas explosao_arcana explosao_chamas detonar meteoro'};
for(const id of CLASS_IDS){const c=CLASSES[id];CARDS['skill_'+id]={t:'skill',cls:id,n:c.skill,ic:'★',cost:c.skillCost,rar:0,desc:c.desc.charAt(0).toUpperCase()+c.desc.slice(1)}} // carta de classe: sempre na mão
for(const id in CARDS)if(['fogo','gelo'].includes(CARDS[id].sub))CARDS[id].el=CARDS[id].sub;
for(const[el,l]of Object.entries(EL))for(const id of l.split(' '))CARDS[id].el=el;
for(const[d,l]of Object.entries(DANO))for(const id of l.split(' '))CARDS[id].dano=d;
// A carta serve para este herói? Equipamento serve para todos; carta de ação, só para a classe ou a subclasse dona.
export const cardFits=(id,h)=>{const c=CARDS[id];return !!c&&(c.t=='equip'||(c.cls?c.cls==h.classId:c.of?c.of==h.classId:!!h.sub&&c.sub==h.sub))};
// O que está no chão de uma sala numa partida salva antiga: sai a carta que deixou de existir ou que não é deste herói.
export const cleanDrops=(drops,h)=>drops.filter(d=>!d.id||cardFits(d.id,h));
// Cartas de ação que este herói pode achar no chão: as base da classe e, com a subclasse, as dela (menos a principal).
export const skillPool=h=>Object.keys(CARDS).filter(id=>{const c=CARDS[id];return c.t=='skill'&&!c.cls&&!c.main&&(c.of==h.classId||(!!h.sub&&c.sub==h.sub))});
// Cartas de equipamento de uma faixa.
export const equipsOf=tier=>Object.keys(CARDS).filter(id=>CARDS[id].t=='equip'&&CARDS[id].tier==tier);
