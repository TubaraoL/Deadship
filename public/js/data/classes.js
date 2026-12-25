// As seis classes jogáveis.
import { CONFIG_CLASSES, CONFIG_MANA } from '../config.js';

export const CC=CONFIG_CLASSES;
export const CLASSES={
 bard:{n:'Bardo',hp:CC.bard.hp,atk:CC.bard.atk,mov:CC.bard.mov,range:1,mana:CONFIG_MANA.base,skillCost:CC.bard.skillCost,skill:'Dança Coletiva',skillKind:'global',skillRangeText:'todos os inimigos da sala',
  passive:'Sem passiva (a definir).',desc:`todos os monstros da sala dançam e perdem ${CC.bard.stunTurns} turno${CC.bard.bossImmune?' (o chefe e os guardiões são imunes)':''}.`},
 warrior:{n:'Guerreiro',hp:CC.warrior.hp,atk:CC.warrior.atk,mov:CC.warrior.mov,range:1,mana:CONFIG_MANA.base,skillCost:CC.warrior.skillCost,skill:'Provocar',skillKind:'global',skillRangeText:'todos os inimigos da sala',
  passive:`Com ${CC.warrior.surroundMin} ou mais inimigos encostados, o contra-ataque causa dano inteiro.`,desc:`os monstros atacam com desvantagem (dois dados, vale o menor) e ele ganha +${CC.warrior.provArmor} de armadura por ${CC.warrior.provTurns} turno.`},
 mage:{n:'Mago',hp:CC.mage.hp,atk:CC.mage.atk,mov:CC.mage.mov,range:2,mana:CONFIG_MANA.base,skillCost:CC.mage.skillCost,skill:'Míssil Arcano',shot:'missilArcano',skillKind:'target',skillRange:CC.mage.skillRange,skillRangeText:`${CC.mage.skillRange} casas em linha reta`,
  passive:`Encadear: da segunda carta do turno em diante, as cartas de dano causam +${String(CONFIG_MANA.chain).replace('.',',')}× ATQ.`,desc:`${CC.mage.iceMult}× ATQ num alvo em linha reta.`}, // a Lança de Gelo (com o lento) virou a principal da subclasse Gelo
 archer:{n:'Arqueiro',hp:CC.archer.hp,atk:CC.archer.atk,mov:CC.archer.mov,range:3,mana:CONFIG_MANA.base,skillCost:CC.archer.skillCost,skill:'Flecha Empurrão',shot:'flechaRomba',skillKind:'target',skillRange:CC.archer.skillRange,skillRangeText:`${CC.archer.skillRange} casas em linha reta`,
  passive:`No primeiro turno de cada sala de combate, atira ${CC.archer.firstTurnShots} vezes.`,desc:`empurra o alvo ${CC.archer.pushDist} casa e o Arqueiro recua ${CC.archer.recoilDist} casa${CC.archer.recoilDist>1?'s':''}.`},
 assassin:{n:'Assassino',hp:CC.assassin.hp,atk:CC.assassin.atk,mov:CC.assassin.mov,range:1,mana:CONFIG_MANA.base,skillCost:CC.assassin.skillCost,skill:'Teleporte pelas Costas',skillKind:'target',skillRange:CC.assassin.tpRange,skillRangeText:`${CC.assassin.tpRange} casas em linha reta`,
  passive:`Com ${CC.assassin.stealthHpPct}% da vida ou menos, fica invisível por ${CC.assassin.stealthTurns} turnos ou até atacar.`,desc:`teleporta para trás do alvo e causa ${CC.assassin.backMult}× ATQ; se matar, devolve metade da mana.`},
 ladino:{n:'Ladino',hp:CC.ladino.hp,atk:CC.ladino.atk,mov:CC.ladino.mov,range:1,mana:CONFIG_MANA.base,skillCost:CC.ladino.skillCost,skill:'Roubo',skillKind:'target',skillRangeText:'adjacente',
  passive:'(a definir).',desc:`causa metade do dano e rouba ${CC.ladino.stealPct}% do ouro do monstro.`}
};
export const CLASS_IDS=Object.keys(CLASSES);
// Classes que podem ser escolhidas hoje. As outras aparecem com cadeado; o desbloqueio ainda será definido.
export const OPEN_CLASSES=['warrior','archer','mage'];
export const classOpen=id=>OPEN_CLASSES.includes(id);
