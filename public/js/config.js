// Números de balanceamento do jogo. Tudo marcado com // BALANCE pode ser ajustado sem tocar nas regras.

// ===================== CONFIGURAÇÃO =====================
// Tudo marcado com "// BALANCE" é placeholder de balanceamento: ajuste aqui, sem mexer na lógica.
export const CONFIG_CLASSES={
 warrior:{hp:38,atk:5,mov:2,skillCost:2,provArmor:1,provTurns:1,surroundMin:2},    // BALANCE  surroundMin: com tantos inimigos encostados, o contra-ataque causa dano inteiro (vale nas subclasses)
 mage:{hp:30,atk:4,mov:2,skillCost:2,skillRange:4,iceMult:1.5,slowPct:50,slowTurns:2},  // BALANCE
 archer:{hp:30,atk:4,mov:2,skillCost:2,skillRange:5,pushMult:1,pushDist:1,recoilDist:1,firstTurnShots:2}, // BALANCE
 assassin:{hp:28,atk:5,mov:3,skillCost:2,tpRange:4,backMult:2,manaBackPct:50,stealthHpPct:50,stealthTurns:2}, // BALANCE
 bard:{hp:32,atk:4,mov:2,skillCost:2,stunTurns:1,bossImmune:true},                               // BALANCE  bossImmune: o Vesbend e os minibosses não dançam
 ladino:{hp:30,atk:4,mov:3,skillCost:1,stealDmgDiv:2,stealPct:25}                                // BALANCE  stats do Ladino são placeholders
};
// Mana: volta cheia a cada turno, e cada carta da mão pode ser usada uma vez por turno. base = máximo no nível 1; +1 a cada `every` níveis, até
// top; só a melhoria da vila soma por cima, até cap. potion = o que a poção dá. Poção, Meditar e Sacrifício podem passar do máximo, só
// naquele turno. chain = Encadear, a passiva do Mago: quanto sobe o multiplicador das cartas de dano a partir da segunda carta do turno.
// fade = quanto rendem Oração e Escudo da Fé (em %) no 1º, 2º, 3º e do 4º uso em diante na mesma sala.
export const CONFIG_MANA={base:3,every:8,top:5,cap:6,potion:3,chain:.75,fade:[100,66,33,10]}; // BALANCE
// Salas MENORES: area alvo = inimigos x CELLS_PER_ENEMY. A "sala dupla" tem DOUBLE_MULT vezes os inimigos e limites maiores, pela mesma regra.
export const CONFIG_MAP={CELLS_PER_ENEMY:12,MIN_W:6,MAX_W:14,MIN_H:5,MAX_H:11,                                 // BALANCE
 DOUBLE_ROOMS:1,DOUBLE_MULT:1.6,DOUBLE_MAX_W:20,DOUBLE_MAX_H:15,                                          // BALANCE  quantas salas duplas por mapa
 BOSS_MIN_W:10,BOSS_MAX_W:14,BOSS_MIN_H:8,BOSS_MAX_H:11,BOSS_WEIGHT:4,                                  // BALANCE
 ENEMY_BASE:3,ENEMY_MAX:8,QUIET:{start:[6,4],shop:[8,6],rest:[8,6]},OBS_PER_CELL:[.047,.073],SPIKE_PER_CELL:[.03,.06]}; // BALANCE
export const CONFIG_HAZARD={spikeDmg:2}; // BALANCE  dano do chão de espinhos (ignora armadura)
// Nível: a escolha agora só aparece no FIM da sala (não interrompe o combate). A cada 'milestone' níveis surgem opções extras.
export const CONFIG_LEVEL={xpBase:50,xpStep:25,xpPerKill:20,hp:8,dmg:1,milestone:10,attacksUp:1,movUp:1,subLevel:9}; // BALANCE
// Dificuldade dinâmica ("heat"): sala limpa sem sofrer dano -> sobe; sala sofrida -> desce. Afeta quantidade, vida e dano dos inimigos.
export const CONFIG_DIFF={easyLossPct:10,hardLossPct:55,hardHpPct:30,step:1,min:-3,max:10,countPerHeat:.5,baseHpPct:10,hpPctPerHeat:10,atkHeatStep:3}; // BALANCE
// Estados das cartas (Fase 6.5): dano por rodada da queimadura e do sangramento, o calor que o Mago de Fogo passa ao vizinho, o lento padrão,
// quantas armadilhas cabem na sala, a chance de o Templário aparar e o chão marcado (rodadas de queimadura de quem pisa no fogo; dano e cura do chão consagrado).
export const CONFIG_STATES={burn:3,bleed:2,burnSpread:1,slowPct:50,trapMax:3,parry:15,parryUp:60,zoneBurnTurns:2,holyDmg:3,holyHeal:2,
 markBonus:2,ambush:3,eagleRange:2,eagleTurns:3,frost:3,vulnPct:50,furyStep:25,furyMax:3,furyHeal:1,smiteHeal:25}; // BALANCE  bônus do alvo marcado, da Emboscada e do Frio Cortante; alcance e rodadas do Olho de Águia; dano a mais no vulnerável; Fúria do Bárbaro (+1 ATQ a cada furyStep% de vida que falta; furyHeal = vida que ele recupera por abate)
// Lobo do Caçador: ATQ e vida próprios (não seguem mais os do herói), movimento, % de vida com que volta na sala seguinte,
// % que a carta Cuidar do Lobo cura (e com que ele volta por ela) e o bônus da Fera Alfa.
// `ups` são as quatro melhorias de nível do Caçador: cada uma dá a maior parte a um dos dois e um pouco ao outro, para a classe
// não ficar para trás por ter de dividir os pontos. Em cada par, [para o herói, para o lobo]. Meio ponto de ATQ só conta quando
// fecha um ponto inteiro. `shareAtk` e `shareHp` dizem quanto das melhorias que o herói já tinha, ao escolher a subclasse, o lobo
// recebe na chegada (as mesmas proporções de `ups.atk` e `ups.hp`).
export const CONFIG_PET={atk:9,hp:48,mov:3,backPct:75,healPct:35,roomHeal:12,alphaAtk:3,alphaAttacks:2, // roomHeal: vida que o lobo recupera a cada sala limpa, como o herói
 ups:{atk:[1,.5],hp:[8,2],petAtk:[.5,1],petHp:[3,6]},shareAtk:.5,shareHp:.25}; // BALANCE
// Armadilhas do Patrulheiro: multiplicador do ATQ e duração do estado que cada uma deixa.
export const CONFIG_TRAPS={caca:{mult:1.5,slowTurns:2},espinhos:{mult:2,bleedTurns:3},rede:{rootTurns:2},fumaca:{blindTurns:2}}; // BALANCE
export const CONFIG_CARDS={cardEvery:2,rarity:{1:60,2:30,3:10},cooldown:{1:1,2:2,3:3}, // cooldown = recarga por raridade, em turnos fora da mão; a carta pode ter a dela (`cd`)

 equipTiers:[[70,30,0,0],[30,50,20,0],[10,35,40,15]]}; // chance de cada faixa de equipamento (inicial, intermediário, forte, épico) por terço do andar ou do arco
// die = dado de ataque e de defesa do inimigo (ver CONFIG_COMBAT). attacks = ataques básicos por turno (padrão 1).
export const CONFIG_FOES={marujo:{mov:2,die:4,bounty:1,role:'flank'},craca:{mov:1,die:6,bounty:1,role:'tank'},canh:{mov:1,die:4,bounty:2,role:'ranged'},capitao:{mov:1,die:12,bounty:8,role:'tank'},
 // Os seis do navio (crew.js). `grow`, `xp` e `keep` ficam na ficha, em data/foes.js.
 atirador:{mov:1,die:4,bounty:2,role:'ranged'},barril:{mov:1,die:6,bounty:2,role:'tank'},naufragado:{mov:1,die:6,bounty:2,role:'tank'},rato:{mov:2,die:4,bounty:.5,role:'flank'},enxame:{mov:2,die:6,bounty:1,role:'flank'},praga:{mov:1,die:6,bounty:1.5,role:'tank'},sereia:{mov:1,die:4,bounty:2,role:'ranged'},papagaio:{mov:2,die:4,bounty:2,role:'ranged'}, // BALANCE
 midna:{mov:2,die:8,bounty:5,role:'tank'},nayru:{mov:4,die:8,bounty:5,role:'flank',attacks:2},luna:{mov:2,die:8,bounty:5,role:'tank'}, // BALANCE  role: papel em grupo; bounty: dobrões pagos ao limpar a sala
 onca:{mov:2,die:6,bounty:1,role:'flank'},mula:{mov:1,die:6,bounty:2,role:'tank'},colmeia:{mov:1,die:6,bounty:2,role:'tank'},vespa:{mov:2,die:4,bounty:0,role:'flank'},boitata:{mov:4,die:4,bounty:2,role:'flank'},saci:{mov:2,die:4,bounty:2,role:'ranged'},curupira:{mov:1,die:6,bounty:2,role:'ranged'},maeOuro:{mov:1,die:4,bounty:2,role:'ranged'}, // BALANCE
 // A ilha (Arco 2): os comuns têm o comportamento dos do navio; as minibosses XABLAU!! ganham redução de dano (red).
 diabrete:{mov:2,die:4,bounty:1,role:'flank'},casca:{mov:1,die:6,bounty:1,role:'tank'},salamandra:{mov:1,die:4,bounty:2,role:'ranged'},
 fenix:{mov:0,die:12,bounty:8,role:'tank',red:1}, // a Fênix não anda: voa (ver CONFIG_FENIX)
 midnaX:{mov:2,die:8,bounty:5,role:'tank',red:1},nayruX:{mov:4,die:8,bounty:5,role:'flank',attacks:2,red:1},lunaX:{mov:2,die:8,bounty:5,role:'tank',red:1}}; // BALANCE
// Monstros do navio (29/12/2026). Habilidades (crew.js): grab = de quantos em quantos turnos o Barril volta a agarrar; blast = dano da explosão (ATQ × blast, como skill)
// e fuse = fases inimigas até ela; pull = o Puxão do Naufragado (a cada `every` turnos, alcance em linha reta, casas puxadas); fish = o peixe (alcance, parte do dano, movimento
// que tira); curse = vida por rodada da Maldição da Praga; song = de quantos em quantos turnos a Sereia canta; shout = a que distância o Grito do Papagaio alcança um aliado.
// Presença na sala (crew-plan.js): a sala tem o mesmo peso total de antes, em que cada inimigo valia 1. weight = peso de cada um; odds = chance no sorteio; from = a partir de que
// ponto do arco aparece (0 a 1); third = de quando em diante vêm até 3 Ratos, que é o que dá uma Praga; floors = o ponto do arco que cada andar do Arcade imita (o último vale dali em diante).
export const CONFIG_CREW={grab:3,blast:3,fuse:2,pull:{every:3,range:4,by:2},fish:{range:3,mult:.5,mov:1},curse:3,song:3,shout:2, // BALANCE
 weight:{marujo:1,craca:1,atirador:1,rato:.5,barril:1.5,naufragado:1.5,sereia:1,papagaio:1}, // BALANCE  medido em 29/12/2026 com tools/balanceamento/salas.mjs
 odds:{marujo:26,craca:18,atirador:18,rato:18,barril:15,naufragado:15,sereia:12,papagaio:12}, // BALANCE
 from:{barril:1/3,naufragado:1/3,sereia:2/3,papagaio:2/3},special:['sereia','papagaio'],heavy:['barril','naufragado'],single:[],third:2/3,floors:[0,.5,.5,1]}; // BALANCE
// Monstros da ilha (29/12/2026). Habilidades (isle.js): ember = fases inimigas que uma casa fica em brasa; emberBurn = rodadas de queimadura de quem pisa nela; hide = a que distância
// a Onça some na fumaça; ambush = o dano dela saindo da fumaça; run = a Investida da Mula (a cada `every` turnos, dano em ATQ × mult); brood = quantas Vespas a Colmeia solta;
// steal = turnos que o Saci esconde uma carta; tree = a mata do Curupira (a cada `every` turnos, ATQ × mult, árvores que ele pode plantar por sala); heal = a cura da Mãe-do-Ouro
// (% da vida máxima, alcance e dobrões que ela deixa); room = o tamanho mínimo da sala do Boitatá. A presença segue as regras de CONFIG_CREW.
export const CONFIG_ISLE={ember:3,emberBurn:2,hide:3,ambush:1.5,run:{every:3,mult:2},brood:3,steal:2,tree:{every:3,mult:2,plant:2},heal:{pct:20,range:3,gold:8},tail:3,room:[11,8], // BALANCE
 weight:{diabrete:1,casca:1,salamandra:1,onca:1,mula:1.5,colmeia:2,boitata:1,saci:1,curupira:1,maeOuro:1}, // BALANCE
 odds:{diabrete:24,casca:22,salamandra:15,onca:18,mula:16,colmeia:12,boitata:16,saci:12,curupira:12,maeOuro:12}, // BALANCE
 from:{mula:1/3,colmeia:1/3,boitata:1/3,saci:2/3,curupira:2/3,maeOuro:2/3},special:['saci','curupira','maeOuro'],heavy:['mula','colmeia'],single:['boitata']}; // BALANCE
// Modo História: o navio é comprido (COLS x 3) e a dificuldade sobe um "tier" a cada sala de combate nova.
// Os pares vão do primeiro ao último tier do arco, em linha reta. Régua: o primeiro tier é o começo do Arcade
// e o último é o fim do 2º ciclo do Arcade. O "calor" (dificuldade que reage ao desempenho) não vale no História.
export const CONFIG_STORY={COLS:12,HALF_ROOMS:[10,14],                    // BALANCE  salas em cada metade do navio (o mapa tem duas metades)
 enemies:[3,5],hpAdd:[5,14],atkAdd:[1,4],movBonus:1,movFrom:2/3,dieUpFrom:2/3, // BALANCE  inimigos por sala, vida e dano extras; no trecho final, +movimento e um degrau de dado para os inimigos comuns
 bossHpAdd:40,bossAtkAdd:0,bossMinions:1};                                 // BALANCE  chefe do Arco 1
// Arco 2, a ilha: começa com o dano, o movimento e o dado do fim do Arco 1 e com bem mais vida (o herói chega com D8, subclasse e itens
// fortes), e sobe só vida e dano. A quantidade de inimigos
// fica no teto do Arco 1, para o turno deles não ficar longo. Só o que muda em relação a CONFIG_STORY.
export const CONFIG_ARCS={2:{enemies:[5,5],hpAdd:[28,45],atkAdd:[4,7],movFrom:0,dieUpFrom:0}};              // BALANCE
// Minibosses (Fase 3A). Vida e dano vão do primeiro ao último tier do arco e já são os números que aparecem no jogo
// (não recebem o acréscimo de CONFIG_DIFF.baseHpPct). No Arcade a mesma tabela segue o bloco de andares: bloco 1 = começo,
// bloco 2 = meio, bloco 3 = fim; depois disso crescem a cada bloco. A sala é dimensionada como se tivesse roomWeight inimigos.
// Mecânicas (Fase 3B): a Midna lança um jato em linha a cada jetEvery turnos (alcance jetRange, dano de skill = ATQ × jetMult, empurra jetPush casas);
// a Luna entra na terra a cada burrowEvery turnos, fica um turno sem poder ser atingida e emerge ao lado do herói atacando com +emergeBonus.
// A Nayru ataca duas vezes por turno (attacks, em CONFIG_FOES).
export const CONFIG_MINI={midna:{hp:[64,106],atk:[3,4],jetEvery:2,jetRange:3,jetMult:2,jetPush:1},nayru:{hp:[52,86],atk:[2,3]},luna:{hp:[54,90],atk:[3,4],burrowEvery:3,emergeBonus:1}, // BALANCE
 // Arco 2. Bem acima do fim do Arco 1: lá o herói já tem D8, dois ataques por turno e o item épico, e com a tabela antiga a luta acabava
 // em dois ou três turnos, antes do golpe em área. Em 23/12/2026 ganharam mais vida e 1 a menos de ataque, para a luta durar
 // 6 a 7 turnos (a da Nayru, 5) sem cada golpe doer mais. Em 24/12/2026, com a mana nova, mais 50% de vida. Em 29/12/2026, mais
 // vida para todos os chefes: o autor matava os minibosses com uma rotação de cartas. Alvo: miniboss de 4 a 6 turnos, chefe grande de 6 a 9.
 midnaX:{hp:[300,390],atk:[6,7]},nayruX:{hp:[260,345],atk:[5,6]},lunaX:{hp:[270,350],atk:[6,7]},                 // BALANCE
 // hpPerFloor e atkPerFloor: no Arcade, o que o miniboss (e a Fênix, em vida) ganha a cada andar, por cima da tabela. Só vida não bastava: sem ATQ ele mal feria o herói.
 arcadeFullBlock:2,hpPerFloor:45,atkPerFloor:.8,hpPerBlock:18,atkEveryBlocks:2,roomWeight:4};                                             // BALANCE
// Ataques em área das minibosses XABLAU!! (ver areas.js). A Midna e a Nayru usam o delas no turno `first` da luta e depois a cada
// `every` turnos, no lugar do ataque normal (o da Luna vem a cada mergulho, no ritmo de burrowEvery); mult = dano de skill, ATQ × mult;
// side = quantas casas a área vai para cada lado do herói; tidePush = quantas casas a Maré arrasta.
export const CONFIG_XABLAU={first:2,every:4,mult:3,side:1,tidePush:2}; // BALANCE
// A Fênix (Fase 5B): ocupa 4 casas e não anda. flyEvery = de quantos em quantos turnos ela levanta voo mesmo com o herói ao alcance
// (fora do alcance, voa na hora); landMult = dano do pouso em quem ficou na sombra (ATQ × landMult, como skill);
// flameEvery = uma Labareda a cada tantas Bicadas; a Labareda causa ATQ ÷ flameDiv no contato e deixa o herói queimando:
// burn de vida por rodada, por burnRounds rodadas, sem redução de armadura e sem acumular;
// endPct = % da vida dela em que a luta do História termina (lá ela não cai); room = tamanho da sala dela.
export const CONFIG_FENIX={flyEvery:4,landMult:3,flameEvery:2,flameDiv:2,burn:3,burnRounds:3,endPct:25,room:[12,10]}; // BALANCE
// Selo da Fênix (Fase 5B, ver seal.js): die = o dado do enigma (D12, o dado da Fênix, seja qual for o do herói); dice = quantos dados aparecem; tries = tentativas por enigma; pick = de quantos dados a
// resposta sorteada é feita, no mínimo e no máximo; at = % da vida da Fênix em que o enigma aparece; hitPct = % da vida que ela
// perde quando o selo é rompido; healPct = % do dano já sofrido que ela recupera quando o selo resiste; max = enigmas por luta.
export const CONFIG_SEAL={die:12,dice:6,tries:3,pick:[2,4],at:50,hitPct:5,healPct:25,max:3}; // BALANCE
// Arcade por andares. O navio é vencido em blocos de blockFloors andares: nos primeiros, um miniboss é o chefe do andar;
// no último de cada bloco vem o chefe grande, conforme bigBosses (um por bloco; o último vale para os blocos seguintes).
// O Vesbend ganha bossHpPerBlock de vida por bloco e +1 de dano a cada bossAtkEveryBlocks blocos.
// foes = quanto os inimigos comuns ganham por andar: até o andar `slow` e dali em diante (vida, ATQ e inimigos por sala; o ATQ e a quantidade só
// mudam quando fecham um inteiro).
// packHpPct = % da vida de cada miniboss quando a sala tem três ou quatro chefes (andares 12, 16, 20...): com a vida inteira, o grupo levava de 10 a 12 turnos.
// O lugar muda a cada placeFloors andares: 1 a 20 no navio, 21 a 40 na ilha, e segue alternando. Na ilha os chefes de andar são as
// minibosses XABLAU!! e o chefe grande é a Fênix, que ganha fenixHpPerBlock de vida por bloco e +1 de dano a cada fenixAtkEveryBlocks blocos.
export const CONFIG_ARCADE={blockFloors:4,safeEvery:4,placeFloors:20,bossHpPerBlock:100,bossAtkEveryBlocks:2,fenixHpPerBlock:90,fenixAtkEveryBlocks:2,packHpPct:{3:70,4:45}, // BALANCE
 foes:{slow:4,hp:[3,8],atk:[.25,1.5],n:[.5,1]}, // BALANCE
 bigBosses:[{vesbend:1,minis:0},{vesbend:1,minis:1},{vesbend:0,minis:3},{vesbend:1,minis:2},{vesbend:1,minis:3}]}; // andares 4, 8, 12, 16 e do 20 em diante
// Dois heróis (coop, party.js): a vida dos inimigos multiplica por hpMult, para a luta durar o mesmo que sozinho, e o ATQ por atkMult, porque os golpes se dividem
// entre os dois; quem caiu se levanta com risePct% da vida quando a sala é vencida.
export const CONFIG_DUO={hpMult:1.75,atkMult:1.2,risePct:30}; // BALANCE
// Dobrões. roomGold = fixo por sala limpa (+roomGoldPerBlock por bloco do Arcade); o resto da sala vem do bounty de cada inimigo
// (CONFIG_FOES, +bountyPerBlock por bloco). pileGold = pilha no chão quando não há carta nova para cair. miniGold = pilha do
// miniboss quando o jogador já tem todos os itens fortes. bossGold = pilha do chefe grande do Arcade quando ele não tem item
// novo para dar (+bossGoldPerBlock por bloco). sellPct = quanto a loja paga por um item, em % do preço.
export const CONFIG_LOOT={roomGold:2,roomGoldPerBlock:1,bountyPerBlock:1,pileGold:5,miniGold:12,bossGold:20,bossGoldPerBlock:5,sellPct:40}; // BALANCE
// Combate com dados (Fase 3C). heroDie = dado inicial do herói (sobe um degrau a cada chefe vencido: D6, D8, D12, D20).
// noDefBonus = dano a mais quando o defensor tira 1; counterDiv = o contra-ataque causa o dano dividido por isto;
// skillDefDiv = contra skill, o defensor reduz o dado dividido por isto; dodgeNeed = resultado mínimo para passar na Esquiva;
// critBossCapPct = teto do golpe crítico contra chefe, em % da vida máxima dele; rangedMeleeMod = ajuste no dado de quem
// luta à distância e ataca um alvo encostado (rola um dado só).
export const CONFIG_COMBAT={heroDie:6,noDefBonus:2,counterDiv:2,skillDefDiv:2,dodgeNeed:3,critBossCapPct:40,rangedMeleeMod:-1,retreats:3}; // BALANCE  retreats = quantas vezes por luta quem atira de longe recua; depois disso, fica e enfrenta
// A vila (Fase 8). As melhorias valem só no Arcade e são compradas no caldeirão da Setealém com dobrões negros, ganhos ao acordar do pesadelo.
// pearls = dobrões negros por sala limpa, por andar concluído e a mais a cada bloco de andares concluído.
// ups = as melhorias: `cost` tem o preço de cada nível (o tamanho da lista é o nível máximo) e `step`, quanto cada nível dá.
// kit = provisões do Seu Oscar para o próximo pesadelo: preço de cada poção e quantas cabem na bolsa. lesson = a compra ensinada na primeira visita.
export const CONFIG_VILA={pearls:{room:1,floor:4,block:12}, // BALANCE
 ups:{vida:{step:4,cost:[25,45,70,105,150]},forca:{step:1,cost:[110,240]},mente:{step:1,cost:[200]},bolsos:{step:1,cost:[35,80]},bolsa:{step:6,cost:[15,30,50]},baralho:{step:1,cost:[70,150]},folego:{step:30,cost:[260]}}, // BALANCE
 kit:{hp:10,mp:6,max:3},lesson:{gold:10,price:5}, // BALANCE
 // Forja do Tião: preço da peça, quanto ela devolve se vendida, quanto vale a que veio do pesadelo, espaços do baú, preço de cada melhoria da forja
 // e, por nível dela, a chance (%) de sair inicial, intermediária, forte e épica.
 forge:{price:20,sell:10,scrap:5,chest:8,up:[80,200,400],odds:[[65,35,0,0],[45,45,10,0],[30,45,22,3],[15,40,37,8]]}}; // BALANCE
