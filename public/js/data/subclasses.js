// Subclasses: no nível CONFIG_LEVEL.subLevel o herói escolhe uma das duas da sua classe, até o fim da viagem ou da história.
// Cada uma dá uma passiva, uma habilidade principal (que entra fixa na mão, no lugar da principal da classe) e abre o quarto
// espaço da mão. As outras dez cartas da subclasse só vêm por achado.
export const SUBS={
 barbaro:{cls:'warrior',n:'Bárbaro',emb:'embBarbaro',style:'Dano bruto contra um alvo só. Quanto menos vida, mais forte.',
  passive:{n:'Fúria',desc:'+1 de ATQ para cada 25% de vida que falta, até +3. Cada abate recupera 1 de vida.'},main:'arremesso_machado'},
 templario:{cls:'warrior',n:'Templário',emb:'embTemplario',style:'Tanque: apara golpes, cura, atordoa e bate em área.',
  passive:{n:'Aparar',desc:'15% de chance de aparar um ataque básico inimigo e não sofrer dano.'},main:'golpe_escudo'},
 cacador:{cls:'archer',n:'Caçador',emb:'embCacador',style:'Luta ao lado de um lobo e derruba um alvo de cada vez.',
  passive:{n:'Companheiro',desc:'Ganha um lobo, que age sozinho depois dele e segura os inimigos.'},main:'marcar_presa'},
 patrulheiro:{cls:'archer',n:'Patrulheiro',emb:'embPatrulheiro',style:'Armadilhas no chão e flechas em área.',
  passive:{n:'Emboscada',desc:'+3 de dano em inimigo lento, cego, preso ou sangrando.'},main:'armadilha_caca'},
 fogo:{cls:'mage',n:'Mago de Fogo',emb:'embFogo',style:'Queimadura que se espalha pelos inimigos.',
  passive:{n:'Combustão',desc:'Inimigo que termina o turno ao lado de um queimando leva 1 de dano.'},main:'bola_fogo'},
 gelo:{cls:'mage',n:'Mago de Gelo',emb:'embGelo',style:'Dano alto num alvo só, que fica lento.',
  passive:{n:'Frio Cortante',desc:'As cartas causam +3 de dano em alvo lento.'},main:'lanca_gelo'}
};
export const subsOf=cls=>Object.keys(SUBS).filter(id=>SUBS[id].cls==cls);
