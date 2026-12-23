// Coloca o jogo numa tela específica, para o preview "Telas e menus" do Ateliê.
// Este arquivo roda DENTRO do jogo de verdade (os módulos de public/js), servido pelo servidor do Ateliê em /cena.
// Nada aqui vai para o site: só monta um estado de exemplo e chama as funções que o jogo já tem.
const params = new URLSearchParams(location.search);
const cena = params.get('cena') || 'titulo-arcade';
const classe = params.get('classe') || 'warrior';

// Cada preview começa do zero. O armazenamento é o do endereço do Ateliê, separado do jogo publicado.
for (const chave of ['shipdeadSave', 'shipdeadPendingRuns', 'cp5']) localStorage.removeItem(chave);
if (cena === 'nick') localStorage.removeItem('shipdeadNick'); else localStorage.setItem('shipdeadNick', 'Vesbend');

await import('/js/main.js');
const [S, Mp, C, Lv, Sh, Mn, Dk, Rk, St, Cd, I, Hud, Cut] = await Promise.all([
  import('/js/state.js'), import('/js/map.js'), import('/js/combat.js'), import('/js/level.js'), import('/js/screens/shop.js'),
  import('/js/screens/menu.js'), import('/js/screens/deck.js'), import('/js/screens/ranking.js'), import('/js/story/run.js'),
  import('/js/cards.js'), import('/js/data/items.js'), import('/js/screens/hud.js'), import('/js/screens/cutscene.js'),
]);

const G = () => S.G;
const botao = (texto) => [...document.querySelectorAll('#m button')].find((b) => b.textContent.includes(texto));
const aba = (modo) => document.querySelector(`.modeTabs [data-mode="${modo}"]`).click();
const sala = (tipo) => Object.keys(G().rooms).find((k) => G().rooms[k].t === tipo);
const item = (nome) => I.ITEM_BY_NAME[nome];
const fechaJanela = () => { G().modal = null; Hud.R(); };

// Herói de exemplo: alguns itens equipados, outros na mochila, cartas na mão e dobrões.
function exemplo() {
  const g = G();
  g.inv.push(item('Sabre Enferrujado'), item('Casaco de Oficial'), item('Pérola Turva'), item('Botas de Convés'), item('Anzol da Sorte'), item('Colete Remendado'));
  g.back = fechaJanela;
  for (let i = 0; i < 4; i++) Sh.eqp(0);
  fechaJanela();
  g.own.push('golpe_pesado', 'curativo', 'ancora');
  g.hand.skills[1] = 'golpe_pesado';
  Cd.equipCard('ancora', 0);
  g.gold = 64;
}
// Limpa algumas salas de combate, para o mapa e o resumo terem o que mostrar.
function avanca(quantas) {
  const salas = Object.keys(G().rooms).filter((k) => G().rooms[k].t === 'fight').slice(0, quantas);
  for (const k of salas) { Mp.enter(k, 'w'); G().es.length = 0; G().rooms[k].cleared = true; G().cleared++; }
}
function venceChefe() { Mp.enter(sala('boss'), 'w'); G().es.length = 0; C.win(); }
// Dá os minibosses como derrotados, sem lutar (todos, ou só os primeiros `quantos`).
function derrotaMinis(quantos = 3) {
  Object.values(G().rooms).filter((r) => r.t === 'mini').slice(0, quantos).forEach((r) => { r.cleared = true; r.visited = 1; });
}
// Sala vizinha da porta trancada do História: a que fica logo antes da Loja final.
// Viagem do Arcade já no andar pedido (o mapa e o chefe do andar são sorteados de novo).
function noAndar(andar) { S.newGame(classe); exemplo(); G().cy = andar - 1; Mp.genMap(); }
// Sala do chefe do andar, no Arcade, com um miniboss escolhido, parado a duas casas do herói.
function comMini(id) {
  S.newGame(classe); exemplo(); Mp.enter(sala('boss'), 'w');
  const g = G(), h = g.h, e = Mp.mk(id, h.x + 2, h.y); e.vx = e.x; e.vy = e.y;
  g.es.length = 0; g.es.push(e); g.obs.clear(); g.spk.clear();
  return e;
}
// Troca o desenho dos inimigos da sala pelos da ilha (só o desenho; as regras são as do navio).
function daIlha() { for (const e of G().es) e.s = { marujo: 'diabrete', craca: 'casca', canh: 'salamandra' }[e.s] || e.s; Hud.R(); }
function antessala() { const [c, r] = sala('boss').split(',').map(Number); return `${c - 2},${r}`; }

const CENAS = {
  'nick': () => {},
  'titulo-arcade': () => aba('arcade'),
  'titulo-arcade-viagem': () => { S.newGame(classe); exemplo(); avanca(3); Mn.exitToTitle(); },
  'titulo-historia': () => aba('historia'),
  'titulo-historia-andamento': () => { St.startArc(classe); exemplo(); avanca(4); Mn.exitToTitle(); },
  'titulo-historia-caiu': () => { St.startArc(classe); avanca(2); C.lose(); botao('Tela inicial').click(); },
  'titulo-historia-concluido': () => { St.startArc(classe); exemplo(); derrotaMinis(); venceChefe(); botao('Tela inicial').click(); },
  'tabuleiro': () => { S.newGame(classe); exemplo(); Mp.enter(sala('fight'), 'w'); },
  'miniboss': () => { St.startArc(classe); exemplo(); avanca(3); derrotaMinis(1); Mp.enter(Object.keys(G().rooms).find((k) => G().rooms[k].t === 'mini' && !G().rooms[k].cleared), 'w'); },
  'miniboss-arcade': () => { S.newGame(classe); exemplo(); Mp.enter(sala('boss'), 'w'); },
  'chefe-andar-8': () => { noAndar(8); Mp.enter(sala('boss'), 'w'); },
  'chefe-andar-12': () => { noAndar(12); Mp.enter(sala('boss'), 'w'); },
  'chefe-andar-20': () => { noAndar(20); Mp.enter(sala('boss'), 'w'); },
  'midna-jato': () => { comMini('midna').warn = 'jet'; Hud.R(); },
  'luna-terra': () => { const e = comMini('luna'); e.ux = e.x; e.uy = e.y; e.x = e.y = e.vx = e.vy = -99; e.under = true; Hud.R(); },
  'bloqueado': () => { const e = comMini('nayru'); e.x = e.vx = G().h.x + 1; G().blocked = true; G().mvLeft = 0; Hud.R(); },
  'porta-trancada': () => { St.startArc(classe); exemplo(); avanca(4); derrotaMinis(1); Mp.enter(antessala(), 'w'); const g = G(), h = g.h, d = g.doors.find((x) => x.dx === 1); g.es.length = 0; h.x = h.vx = d.x - 1; h.y = h.vy = d.y; C.step(1, 0); },
  'menu-status': () => { S.newGame(classe); exemplo(); Mn.openMenu(); },
  'menu-mensagens': () => { S.newGame(classe); exemplo(); avanca(2); Mn.openMenu(); botao('Mensagens').click(); },
  'menu-mapa': () => { St.startArc(classe); avanca(5); Mn.openMenu(); botao('Mapa').click(); },
  'mapa': () => { St.startArc(classe); avanca(5); Mn.openMap(); },
  'mapa-arcade': () => { S.newGame(classe); exemplo(); avanca(3); Mn.openMap(); },
  'equipamentos': () => { S.newGame(classe); exemplo(); Mn.openEq(); },
  'loja': () => { S.newGame(classe); exemplo(); const k = sala('shop'); Mp.enter(k, 'w'); Sh.interact(G().rooms[k].o); },
  'loja-venda': () => { S.newGame(classe); exemplo(); const k = sala('shop'); Mp.enter(k, 'w'); Sh.interact(G().rooms[k].o); Sh.sellList(); },
  'baralho': () => { S.newGame(classe); exemplo(); Dk.toggleDeck(); },
  'nivel': () => { S.newGame(classe); Lv.awardXP(60, 'exemplo'); Lv.levelThen(null); },
  'fim-viagem': () => { S.newGame(classe); exemplo(); avanca(3); C.lose(); },
  'ciclo': () => { S.newGame(classe); exemplo(); venceChefe(); },
  'ciclo-vesbend': () => { noAndar(4); venceChefe(); },
  'ciclo-dobroes': () => { noAndar(8); G().inv.push(I.ITEMS.find((i) => i.tier === 'epico')); venceChefe(); },
  'caiu': () => { St.startArc(classe); avanca(2); C.lose(); },
  'arco': () => { St.startArc(classe); exemplo(); derrotaMinis(); venceChefe(); },
  'ranking': () => { aba('arcade'); Rk.openRanking(); },
  'cena-abertura': () => { St.resetStory(); St.startArc(classe); },
  'cena-midna': () => { comMini('midna'); Cut.playCutscene('mini-midna'); },
  'cena-nayru': () => { comMini('nayru'); Cut.playCutscene('mini-nayru'); },
  'cena-luna': () => { comMini('luna'); Cut.playCutscene('mini-luna'); },
  'cena-vesbend': () => { noAndar(4); Mp.enter(sala('boss'), 'w'); },
  'cena-ilha': () => { St.startArc(classe); Cut.playCutscene('ilha'); },
  // Salas do História para ver o tema da maldição na seção "Maldição do navio" (o nível vem do Ateliê, por setTema).
  'tema-combate': () => { St.startArc(classe); exemplo(); Mp.enter(sala('fight'), 'w'); },
  'tema-chefe': () => { St.startArc(classe); exemplo(); derrotaMinis(); Mp.enter(sala('boss'), 'w'); },
  'tema-livre': () => { St.startArc(classe); exemplo(); avanca(1); },
  // A ilha (Fase 5A, em aprovação): o Arco 2 ainda não é jogável, então a prévia usa o mapa do navio com o cenário da
  // ilha (lugar 2) e troca o desenho dos inimigos pelos da ilha.
  'ilha-combate': () => { St.startArc(classe); exemplo(); Mp.enter(sala('fight'), 'w'); daIlha(); },
  'ilha-loja': () => { St.startArc(classe); exemplo(); Mp.enter(sala('shop'), 'w'); },
  'ilha-descanso': () => { St.startArc(classe); exemplo(); Mp.enter(sala('rest'), 'w'); },
  'ilha-livre': () => { St.startArc(classe); exemplo(); avanca(1); },
  'console-atacou': () => { S.newGame(classe); exemplo(); Mp.enter(sala('fight'), 'w'); const g = G(); g.attacksLeft = 0; g.cardLeft = 0; g.mvLeft = 1; Hud.R(); },
  'sair': () => { S.newGame(classe); exemplo(); Mp.enter(sala('fight'), 'w'); Mn.exitToTitle(); },
};

let erro = null;
try {
  (CENAS[cena] || CENAS['titulo-arcade'])();
  // Só as telas "cena-..." mostram a cena de introdução; nas outras ela é pulada, para a tela pedida aparecer.
  if (!cena.startsWith('cena-')) Cut.skipCutscene();
} catch (e) { erro = e.message; console.error(e); }

// Maldição do navio e queimada da ilha: o Ateliê pode fixar o nível (0 a 1) e o lugar (1 = navio, 2 = ilha) da sala mostrada. `capturaTema` redesenha na hora
// e devolve a imagem do tabuleiro, para a comparação lado a lado.
const Rn = await import('/js/render.js');
const lugarDe = (lugar) => (lugar == null ? null : Number(lugar));
window.setTema = (nivel, lugar) => Rn.setThemePreview(nivel, lugarDe(lugar));
window.capturaTema = (nivel, lugar) => { Rn.setThemePreview(nivel, lugarDe(lugar)); Rn.draw(); return document.querySelector('#b').toDataURL(); };
if (params.get('tema') != null) Rn.setThemePreview(Number(params.get('tema')), lugarDe(params.get('lugar')));

// Conta ao Ateliê que dados montaram a tela.
function resumo() {
  const g = G();
  if (!g) return { 'Nick': localStorage.getItem('shipdeadNick') || '(nenhum)', 'Viagem': 'nenhuma em andamento na tela' };
  const h = g.h, nomes = (lista) => lista.map((x) => x.n).join(', ') || 'nada';
  return {
    'Modo': g.mode === 'historia' ? `História, arco ${g.arc}` : `Arcade, andar ${g.cy + 1}`,
    'Classe': h.n,
    'Nível': `${h.level} (${h.xp}/${h.xpNext} de experiência)`,
    'Vida e mana': `${h.hp}/${h.max} · ${h.mp}/${h.maxMp}`,
    'Ataque, redução e movimento': `${h.atk} · ${h.red} · ${h.mov}`,
    'Dado': 'D' + h.die,
    'Dobrões': g.gold,
    'Equipados': nomes(Object.values(h.eq)),
    'Mochila': nomes(g.inv),
    'Cartas': g.own.join(', ') || 'só a de classe',
    'Salas limpas': g.cleared,
    'Minibosses': Object.values(g.rooms).filter((r) => r.t === 'mini').map((r) => `${r.mini}${r.cleared ? ' (derrotado)' : ''}`).join(', ') || 'nenhum neste mapa',
  };
}
if (parent !== window) parent.postMessage({ tipo: 'atelie-cena', cena, erro, dados: resumo() }, location.origin);
