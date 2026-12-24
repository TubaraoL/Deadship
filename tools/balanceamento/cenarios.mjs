// Os momentos da viagem em que tudo é medido. Cada etapa diz o nível, o equipamento e o ponto do arco; as salas são as do jogo.
// Mudar uma etapa muda a régua: as notas antigas deixam de ser comparáveis e a referência precisa ser regravada (ver o guia).
// Cada classe veste a arma e a armadura dela, da mesma faixa e o mais parecidas possível; amuleto e bota são de todos.
const VESTE = {
  inicial: { warrior: ['Faca de Cozinha', 'Peitoral de Panela'], archer: ['Arco de Vime', 'Colete Remendado'], mage: ['Galho de Mangue', 'Roupão Puído'] },
  intermediario: { warrior: ['Sabre Enferrujado', 'Cota de Escamas'], archer: ['Arco Longo de Convés', 'Casaco de Oficial'], mage: ['Cajado de Lampião', 'Túnica do Cartógrafo'] },
  forte: { warrior: ['Cutelo do Capitão', 'Couraça de Abordagem'], archer: ['Arco de Costela', 'Capa de Névoa'], mage: ['Cajado do Trovão', 'Sobretudo do Almirante'] },
};
export const ETAPAS = {
  inicio: { nome: 'Começo do Arco 1', arco: 1, ponto: 0.05, nivel: 2, dado: 6, cartas: 1, itens: [] },
  meio: { nome: 'Meio do Arco 1', arco: 1, ponto: 0.5, nivel: 6, dado: 6, cartas: 2, veste: 'inicial', itens: [] },
  chefeNavio: { nome: 'Chefe do Arco 1', arco: 1, ponto: 1, nivel: 8, dado: 6, cartas: 2, veste: 'intermediario', itens: ['Anzol da Sorte'] },
  ilha: { nome: 'Começo do Arco 2', arco: 2, ponto: 0.15, nivel: 10, dado: 8, cartas: 3, veste: 'intermediario', itens: ['Anzol da Sorte'] },
  fim: { nome: 'Fim do Arco 2', arco: 2, ponto: 0.9, nivel: 13, dado: 8, cartas: 3, veste: 'forte', itens: ['Bússola Quebrada', 'Botas de Convés'] },
};
export const PROVAS = { salas: 'quatro salas comuns seguidas', chefe: 'uma miniboss' };
export const SALAS_POR_VIAGEM = 4;

export const ehSub = (M, id) => !!M.Subs.SUBS[id];
export const classeDe = (M, id) => (ehSub(M, id) ? M.Subs.SUBS[id].cls : id);
// Etapas que valem para quem está sendo medido: a classe base joga o Arco 1; a subclasse, o Arco 2.
export const etapasDe = (M, id) => (ehSub(M, id) ? ['ilha', 'fim'] : ['inicio', 'meio']);

// Mão sorteada com os pesos de raridade do jogo; `fixas` entram primeiro.
function mao(M, h, n, fixas) {
  const { Cartas, config } = M, pool = Cartas.skillPool(h).filter((id) => !fixas.includes(id)), out = [...fixas];
  const preferidas = h.sub ? pool.filter((id) => Cartas.CARDS[id].sub) : pool; // no Arco 2 o jogador monta a mão com as cartas da subclasse
  while (out.length < n && preferidas.length) {
    const pesos = preferidas.map((id) => config.CONFIG_CARDS.rarity[Cartas.CARDS[id].rar] || 1); let r = Math.random() * pesos.reduce((a, b) => a + b, 0), i = 0;
    while (i < pesos.length - 1 && (r -= pesos[i]) > 0) i++;
    out.push(preferidas.splice(i, 1)[0]);
  }
  return out.slice(0, n);
}

// Monta a viagem no ponto da etapa. `o`: {mao: [ids], equip: [ids de carta de equipamento], itens: [nomes, trocam os do mesmo tipo], pocoes}
export function monta(M, id, etapa, o = {}) {
  const { S, Classes, Subs, Itens, Loja, Cd, Pet, config, Foes, MapaHist, U } = M, E = ETAPAS[etapa], cls = classeDe(M, id);
  if (!Classes.CLASSES[cls]) throw new Error(`classe ou subclasse desconhecida: ${id}`);
  const g = S.freshState(cls), h = g.h; g.mode = 'historia'; g.arc = E.arco; S.setG(g); M.Tela.setFL([]); M.Tela.setFX([]);
  const map = MapaHist.genStoryMap(U.rnd, config.CONFIG_STORY, E.arco > 1 ? Foes.XABLAU_IDS : Foes.MINI_IDS);
  g.rooms = map.rooms; g.cur = map.start; g.maxTier = map.combat; g.tier = Math.round(E.ponto * map.combat);
  h.level = E.nivel; h.xpNext = 1e9; h.die = E.dado; if (ehSub(M, id)) h.sub = id;
  const L = config.CONFIG_LEVEL, W = config.CONFIG_PET.ups; h.ups = { atk: 0, max: 0, attacks: 0, mov: 0 };
  const sobe = (k, atk, max) => { h.ups.atk += atk; h.ups.max += max; h.atk += atk; h.max += max; };
  for (let lv = 2; lv <= E.nivel; lv++) { // melhorias meio a meio entre ATQ e vida; no marco, +1 ataque
    if (lv % L.milestone === 0) { h.ups.attacks += L.attacksUp; h.attacks += L.attacksUp; continue; }
    if (h.sub === 'cacador' && lv > L.subLevel) { const k = lv % 2 ? 'petHp' : 'atk'; if (k === 'atk') { sobe(k, W.atk[0], 0); h.ups.petAtk = (h.ups.petAtk || 0) + W.atk[1]; } else { sobe(k, 0, W.petHp[0]); h.ups.petHp = (h.ups.petHp || 0) + W.petHp[1]; } }
    else if (lv % 2) sobe('hp', 0, L.hp); else sobe('atk', L.dmg, 0);
  }
  if (h.sub === 'cacador') { const P = config.CONFIG_PET; h.ups.petAtk = (h.ups.petAtk || 0) + 4 * P.shareAtk; h.ups.petHp = (h.ups.petHp || 0) + Math.round(4 * L.hp * P.shareHp); } // o que o lobo herda ao chegar (petSummon)
  const itens = [...(E.veste ? VESTE[E.veste][cls] : []), ...E.itens];
  for (const n of o.itens || []) { const it = Itens.ITEM_BY_NAME[n]; if (!it) throw new Error(`item desconhecido: ${n}`); const j = itens.findIndex((a) => Itens.ITEM_BY_NAME[a].sl === it.sl); if (j >= 0) itens.splice(j, 1); itens.push(n); }
  for (const n of itens) { const it = Itens.ITEM_BY_NAME[n]; if (o.semItem === it.sl) continue; Loja.app(h, it.m, 1); h.eq[it.sl] = it; }
  g.hand.skills = [h.sub ? Subs.SUBS[h.sub].main : 'skill_' + cls, ...(o.soPrincipal ? [o.soEsta].filter(Boolean) : mao(M, h, E.cartas, o.mao || []))]; while (g.hand.skills.length < 4) g.hand.skills.push(null);
  (o.equip || []).forEach((c, i) => { if (!M.Cartas.CARDS[c] || M.Cartas.CARDS[c].t !== 'equip') throw new Error(`carta de equipamento desconhecida: ${c}`); g.own.push(c); Cd.equipCard(c, i); });
  h.hp = h.max; h.mp = h.maxMp; g.pots = { hp: 1, mp: 1, ...(o.pocoes || {}) };
  if (h.sub === 'cacador') Pet.petSummon();
  return g;
}

// Entra na próxima sala da prova. `forca` multiplica a vida e o dano de todos os inimigos (o dano quebrado é sorteado, para a média bater).
export function entra(M, prova, n, forca, o = {}) {
  const { S, Mapa, Cena, Foes } = M, g = S.G, salas = Object.keys(g.rooms).filter((k) => g.rooms[k].t === (prova === 'chefe' ? 'mini' : 'fight'));
  const k = salas[n % salas.length], r = g.rooms[k];
  if (o.inimigos) { // sala montada com os inimigos pedidos
    const F = Foes.FOES[o.inimigos[0]]; r.t = F.mini ? 'mini' : F.boss ? 'boss' : 'fight'; if (F.mini) r.mini = o.inimigos[0];
    r.tier = g.tier; r.plan = [...o.inimigos]; delete r.dim; delete r.obs; r.cleared = false;
  }
  Mapa.enter(k, 'w'); try { Cena.skipCutscene(); } catch { /* sem cena */ }
  const reforca = (e) => { if (e.forcaDoTeste) return; e.forcaDoTeste = true; e.hp = e.max = Math.max(1, Math.round(e.max * forca)); const a = e.atk * forca; e.atk = Math.max(1, Math.floor(a) + (Math.random() < a % 1 ? 1 : 0)); };
  if (forca !== 1) g.es.forEach(reforca);
  for (const e of g.es) if (e.kind === 'fenix') { e.seals = 99; e.sealArmed = false; } // o Selo é um enigma para gente: aqui a luta segue sem ele
  return g;
}
