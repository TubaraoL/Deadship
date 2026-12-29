// Quanto o jogador automático acha que cada carta de ação vale AGORA, em pontos de dano (dano causado ou dano evitado).
// Carta nova no jogo pede uma linha aqui; sem ela, o jogador automático nunca usa a carta e o simulador avisa.
// quando: 'antes' (antes dos ataques básicos: reforços e golpes), 'fim' (depois deles: defesas e armadilhas).
// `x` traz: atq, alvo (o que a prévia destaca), casas (inimigos nas casas da prévia), perto (inimigos encostados no herói),
// imune(e) (não pode ser atordoado agora), rende(id, v) (o que Oração e Escudo da Fé ainda rendem), ameaca (dano esperado na próxima fase inimiga), golpes (quantos inimigos devem atacar), ataques (ataques básicos que restam
// com alvo), bate(e, mult) = dano provável de um golpe, h, g, pet.
// `mana`: quanto a carta dá de mana; o `v` dela é só o preço (o ganho é o que a mana a mais paga, ver combo() em jogador.mjs).
const soma = (l, f) => l.reduce((a, b) => a + f(b), 0);
const umAlvo = (mult, extra = 0) => ({ quando: 'antes', v: (x) => (x.alvo ? x.bate(x.alvo, typeof mult === 'function' ? mult(x) : mult) + (typeof extra === 'function' ? extra(x) : extra) : 0) });
const area = (mult, extra = 0) => ({ quando: 'antes', v: (x) => soma(x.casas, (e) => x.bate(e, typeof mult === 'function' ? mult(e, x) : mult) + extra) });
export const VIDA = 1.6; // cada ponto de vida do herói vale mais que um ponto de dano num inimigo
const defesa = (f) => ({ quando: 'fim', v: (x) => f(x) * VIDA });
const depois = (f) => ({ quando: 'fim', v: f }); // dano que vem depois (armadilhas e chão), sem o peso da vida do herói
const empurra = (c) => ({ ...c, quando: 'fim', afasta: true }); // golpe que afasta o alvo: primeiro os ataques básicos, senão ele sai da linha de tiro
const reforco = (f) => ({ quando: 'antes', v: f });
const armadura = (n) => (x) => Math.min(x.ameaca, x.golpes * n);
const durar = (dano, rodadas) => (x) => Math.min(x.alvo ? x.alvo.hp : 0, dano * rodadas) * 0.7; // dano por rodada: nem sempre o alvo vive até o fim

export const VALOR = {
  // classes
  skill_warrior: defesa((x) => Math.min(x.ameaca, x.golpes * 3 + x.ameaca * 0.3)),
  skill_archer: empurra(umAlvo(1, (x) => (x.perto.length ? x.atq * 0.4 : 0))),
  skill_mage: umAlvo(1.5),
  // Guerreiro
  golpe_pesado: umAlvo(2), escudo_madeira: defesa(armadura(2)), investida: umAlvo(1, 2),
  acao_dupla: reforco((x) => (x.alvoBasico ? x.basico : 0)),
  arremesso_machado: umAlvo(1.5), sede_sangue: reforco((x) => (x.ataques ? Math.min(x.h.max - x.h.hp, x.basico / 2) : 0)),
  furia_cega: reforco((x) => x.ataques * 3 - x.golpes * 2), sacrificio: { ...reforco((x) => (x.h.hp > x.h.max * 0.5 ? -5 : -50)), mana: 2 },
  rompante: reforco((x) => (x.ataques ? 3 + x.ameaca * 0.1 : 0)), cravar_machado: umAlvo(1.5, durar(2, 3)),
  pele_grossa: defesa((x) => Math.min(x.ameaca, x.golpes * x.faltas)), salto_selvagem: umAlvo(1.5, 1),
  decapitar: umAlvo((x) => (x.alvo.hp <= x.alvo.max / 2 ? 3 : 2)), frenesi: reforco((x) => (x.fracos >= 2 ? x.basico : 0)),
  tudo_ou_nada: umAlvo((x) => (x.h.hp <= x.h.max * 0.3 ? 4 : 3)),
  golpe_escudo: umAlvo(1, (x) => (x.imune(x.alvo) ? 0 : x.golpe(x.alvo))), oracao: defesa((x) => (x.h.hp < x.h.max * 0.6 ? Math.min(x.h.max - x.h.hp, x.rende('oracao', x.h.max * 0.4)) : 0)),
  golpe_circular: area(1), muralha: defesa(armadura(4)), represalia: depois((x) => (x.perto.length >= 2 ? 0 : x.golpes * x.basico * 0.4)),
  punicao_divina: umAlvo(1.5, (x) => Math.min(x.h.max - x.h.hp, x.atq * 0.7)), escudo_fe: defesa((x) => Math.min(x.rende('escudo_fe', 10), x.ameaca * 1.5)),
  onda_sagrada: empurra(area(1.5)), fe_inabalavel: defesa((x) => x.ameaca * 0.35), consagrar_chao: depois((x) => x.perto.length * 6 + Math.min(6, x.h.max - x.h.hp) * VIDA),
  martelo_justica: { quando: 'antes', v: (x) => soma(x.casas, (e) => x.bate(e, 1) + (x.imune(e) ? 0 : x.golpe(e))) },
  // Arqueiro
  passo_rapido: defesa(() => 0), tiro_certeiro: umAlvo(2), olho_aguia: reforco((x) => (x.alvoBasico || x.g.eagle ? 0 : x.basico)), flecha_perfurante: area(1),
  marcar_presa: umAlvo(0, (x) => (x.alvo.mark ? -x.atq : 2 * Math.min(6, x.alvo.hp / Math.max(1, x.basico)) - 1)),
  atacar: reforco((x) => (x.pet ? x.pet.atk + 2 : 0)), uivo: defesa((x) => soma(x.casas, (e) => x.golpe(e) * 0.4)), trocar_lugar: defesa((x) => (x.perto.length >= 2 ? x.ameaca * 0.4 : 0)),
  cuidar_lobo: defesa((x) => (!x.g.pet ? 0 : x.g.pet.down ? x.g.pet.max * 0.35 : Math.min(x.g.pet.max - x.g.pet.hp, x.g.pet.max * 0.35))),
  mordida_feroz: { quando: 'antes', v: (x) => (x.alvo && x.pet ? Math.min(x.alvo.hp, x.pet.atk * 3) : 0) },
  flecha_sangrenta: umAlvo(1.5, durar(2, 3)), ataque_coordenado: umAlvo(1.5, (x) => (x.pet && x.dist(x.pet, x.alvo) === 1 ? x.pet.atk : 0)),
  tiro_incapacitante: umAlvo(1, (x) => x.golpe(x.alvo) * 0.5), fera_alfa: reforco((x) => (x.pet && !x.pet.alpha ? Math.min(4, x.vida / Math.max(1, x.basico * 2)) * (x.pet.atk + 3) : 0)),
  tiro_mortal: umAlvo((x) => (x.alvo.mark > 0 ? 4 : 3)),
  armadilha_caca: depois((x) => (x.g.traps.length < 3 ? x.atq * 0.5 + 1 : 0)), armadilha_fumaca: defesa((x) => (x.g.traps.length < 3 ? x.ameaca * 0.35 : 0)),
  armadilha_espinhos: depois((x) => (x.g.traps.length < 3 ? x.atq + 2 : 0)), rede: defesa((x) => (x.g.traps.length < 3 ? x.ameaca * 0.3 : 0)),
  flecha_impacto: empurra(umAlvo(1, (x) => (x.perto.includes(x.alvo) ? x.golpe(x.alvo) * 0.5 : 0))), chuva_flechas: area(1), tiro_leque: area(1),
  flecha_explosiva: { quando: 'antes', v: (x) => soma(x.casas, (e) => x.bate(e, e === x.alvo ? 1.5 : 1)) }, bomba_fumaca: defesa((x) => soma(x.casas, (e) => (e.boss || e.mini ? 0 : x.golpe(e) * 0.45))),
  campo_minado: depois((x) => (x.g.traps.length ? 0 : x.atq * 1.4)), tempestade_flechas: area((e, x) => (x.preso(e) ? 2 : 1)),
  // Mago
  escudo_arcano: defesa((x) => Math.min(6, x.ameaca)), piscar: { ...defesa((x) => (x.perto.length ? x.ameaca * 0.35 : 0)), move: true },
  meditar: { ...reforco((x) => Object.keys(x.g.cd).filter((k) => k !== 'meditar' && x.g.cd[k] > 0).length * x.atq * 0.8 + 0.6), mana: 2 }, explosao_arcana: empurra(area(1.5, 1)),
  bola_fogo: umAlvo(1.5, durar(2, 3)), faisca: umAlvo(1, durar(2, 2)), rastro_chamas: reforco((x) => (x.perto.length ? 3 : 0)),
  aticar: { quando: 'antes', v: (x) => soma(x.casas, (e) => Math.min(e.hp, e.burn ? e.burn.dmg * e.burn.turns : 0)) }, explosao_chamas: area(1, 3),
  propagar: { quando: 'antes', v: (x) => Math.max(0, x.casas.length - 1) * 4 }, parede_fogo: depois((x) => Math.min(3, x.golpes) * 4),
  chama_viva: umAlvo(1, (x) => Math.min(x.alvo.hp, 12) * 0.7 - (x.alvo.burn ? x.alvo.burn.dmg * x.alvo.burn.turns : 0)), manto_chamas: depois((x) => x.perto.length * 5), detonar: area(2), 
  meteoro: { quando: 'antes', v: (x) => soma(x.casas, (e) => x.bate(e, e === x.alvo ? 2.5 : 1.2) + 2) },
  lanca_gelo: umAlvo(1.5, (x) => x.golpe(x.alvo) * 0.4), estilhaco_gelo: umAlvo((x) => (x.alvo.slow ? 1.5 : 1)), toque_gelido: reforco((x) => (x.ataques && !x.alvoBasico.slow ? 3 + x.golpe(x.alvoBasico) * 0.4 : 0)),
  armadura_gelo: defesa(armadura(3)), frio_profundo: defesa((x) => x.casas.length), prisao_gelo: umAlvo(0, (x) => x.golpe(x.alvo) * (x.alvo.boss || x.alvo.mini ? 0.3 : 1.2)),
  lanca_glacial: umAlvo(3), nevasca: defesa((x) => soma(x.casas, (e) => x.golpe(e) * 0.35)), estilhacar: umAlvo(3), cristalizar: umAlvo(0, (x) => (x.alvo.vuln ? 0 : Math.min(x.alvo.hp, x.basico * 4) * 0.5)),
  zero_absoluto: umAlvo((x) => (x.alvo.slow ? 4.5 : 3)),
};
