// Números de balanceamento do jogo. Tudo marcado com // BALANCE pode ser ajustado sem tocar nas regras.

// ===================== CONFIGURAÇÃO =====================
// Tudo marcado com "// BALANCE" é placeholder de balanceamento: ajuste aqui, sem mexer na lógica.
export const CONFIG_CLASSES={
 warrior:{hp:36,atk:5,mov:2,mana:3,skillCost:2,provMissPct:25,provArmor:3,provTurns:1},                  // BALANCE  mana agora é menor e regenera por sala (CONFIG_CARDS.manaPerRoom)
 mage:{hp:26,atk:4,mov:2,mana:4,skillCost:2,skillRange:4,iceMult:1.5,slowPct:50,slowTurns:2,manaRegen:1},  // BALANCE
 archer:{hp:30,atk:4,mov:2,mana:3,skillCost:2,skillRange:5,pushMult:1,pushDist:1,recoilDist:2,firstTurnShots:2}, // BALANCE
 assassin:{hp:28,atk:5,mov:3,mana:3,skillCost:2,tpRange:4,backMult:2,manaBackPct:50,stealthHpPct:50,stealthTurns:2}, // BALANCE
 bard:{hp:32,atk:4,mov:2,mana:4,skillCost:2,stunTurns:1,bossImmune:true},                               // BALANCE
 ladino:{hp:30,atk:4,mov:3,mana:3,skillCost:1,stealDmgDiv:2,stealPct:25}                                // BALANCE  stats do Ladino são placeholders
};
// Salas MENORES: area alvo = inimigos x CELLS_PER_ENEMY. A "sala dupla" tem o dobro de inimigos e limites maiores, pela mesma regra.
export const CONFIG_MAP={CELLS_PER_ENEMY:12,MIN_W:6,MAX_W:14,MIN_H:5,MAX_H:11,                                 // BALANCE
 DOUBLE_ROOMS:1,DOUBLE_MULT:2,DOUBLE_MAX_W:20,DOUBLE_MAX_H:15,                                          // BALANCE  quantas salas duplas por mapa
 BOSS_MIN_W:10,BOSS_MAX_W:14,BOSS_MIN_H:8,BOSS_MAX_H:11,BOSS_WEIGHT:4,                                  // BALANCE
 ENEMY_BASE:3,ENEMY_MAX:8,QUIET:{start:[6,4],shop:[8,6],rest:[8,6]},OBS_PER_CELL:[.047,.073],SPIKE_PER_CELL:[.03,.06]}; // BALANCE
export const CONFIG_HAZARD={spikeDmg:2}; // BALANCE  dano do chão de espinhos (ignora armadura)
// Nível: a escolha agora só aparece no FIM da sala (não interrompe o combate). A cada 'milestone' níveis surgem opções extras.
export const CONFIG_LEVEL={xpBase:50,xpStep:25,xpPerKill:20,hp:8,dmg:1,milestone:10,attacksUp:1,movUp:1}; // BALANCE
// Dificuldade dinâmica ("heat"): sala limpa sem sofrer dano -> sobe; sala sofrida -> desce. Afeta quantidade, vida e dano dos inimigos.
export const CONFIG_DIFF={easyLossPct:10,hardLossPct:55,hardHpPct:30,step:1,min:-3,max:10,countPerHeat:.5,baseHpPct:10,hpPctPerHeat:10,atkHeatStep:3}; // BALANCE
export const CONFIG_CARDS={manaPerRoom:2,dropsPerRoom:1,doubleDrops:2,rarity:{1:60,2:30,3:10}}; // BALANCE  mana recuperada ao limpar uma sala
export const CONFIG_FOES={marujo:{mov:2,acc:95,bounty:3,role:'flank'},craca:{mov:1,acc:90,bounty:4,role:'tank'},canh:{mov:1,acc:85,bounty:5,role:'ranged'},capitao:{mov:1,acc:95,bounty:15,role:'tank'},
 midna:{mov:2,acc:95,bounty:12,role:'tank'},nayru:{mov:4,acc:95,bounty:12,role:'flank'},luna:{mov:2,acc:95,bounty:12,role:'tank'}}; // BALANCE  role: papel em grupo
// Modo História: o navio é comprido (COLS x 3) e a dificuldade sobe um "tier" a cada sala de combate nova.
// Os pares vão do primeiro ao último tier do arco, em linha reta. Régua: o primeiro tier é o começo do Arcade
// e o último é o fim do 2º ciclo do Arcade. O "calor" (dificuldade que reage ao desempenho) não vale no História.
export const CONFIG_STORY={COLS:12,HALF_ROOMS:[10,14],                    // BALANCE  salas em cada metade do navio (o mapa tem duas metades)
 enemies:[3,5],hpAdd:[0,5],atkAdd:[0,1],accEnd:100,movBonus:1,movFrom:2/3, // BALANCE  inimigos por sala, vida e dano extras, acerto final e +movimento no trecho final
 bossHpAdd:18,bossAtkAdd:0,bossMinions:1};                                 // BALANCE  chefe do Arco 1
// Minibosses (Fase 3A). Vida e dano vão do primeiro ao último tier do arco e já são os números que aparecem no jogo
// (não recebem o acréscimo de CONFIG_DIFF.baseHpPct). No Arcade a mesma tabela segue o ciclo: ciclo 1 = começo,
// ciclo 2 = meio, ciclo 3 = fim; depois disso crescem a cada ciclo. A sala é dimensionada como se tivesse roomWeight inimigos.
export const CONFIG_MINI={midna:{hp:[20,32],atk:[3,4]},nayru:{hp:[12,20],atk:[2,3]},luna:{hp:[16,26],atk:[3,4]}, // BALANCE
 arcadeFullCycle:2,hpPerCycle:6,atkEveryCycles:2,roomWeight:4};                                             // BALANCE
// Dobrões que substituem um item: pilha do Vesbend no Arcade depois da primeira vitória (base + por ciclo)
// e pilha do miniboss quando o jogador já tem todos os itens fortes.
export const CONFIG_LOOT={bossGold:50,bossGoldPerCycle:10,miniGold:30}; // BALANCE
