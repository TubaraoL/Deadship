// Movimentos de ataque do herói (docs/bonecos-16x24.md, fase 3 em diante): os quadros de cada um, quanto duram e em qual deles o golpe sai.
// Quem desenha cada quadro é hero-pose.js; quem espera o impacto é combat.js (ataque básico) e skills.js (cartas).
//   ms      duração do quadro, na velocidade completa        impacto  índice do quadro em que o tiro sai ou o golpe acerta
//   puxa    arco: pixels de corda puxada                     flecha   a flecha está encaixada na corda
//   voa     a flecha (ou o virote) já saiu: a que distância  coice    besta: o recuo do disparo
//   braco   conjurar: altura do braço livre (1 ou 2)         brilho   conjurar: tamanho do brilho na mão
//   a, w    golpe: ângulo do braço e da arma, em graus, medidos a partir da direção do alvo (negativo = erguido, para trás)
//   r       golpe: quanto o braço estica (5 = normal)        duas     golpe: a outra mão também segura o cabo
//   empurra escudo e orbe: pixels que a arma avança (negativo = recua)
//   ponta   cajado e varinha: tamanho do brilho na ponta     flutua   orbe e grimório: pixels que a arma sobe da mão
//   pulsa   orbe: tamanho do brilho em volta dele            paginas  grimório: as páginas virando (1 ou 2)
//   dedo    alaúde: a mão que dedilha desce nas cordas       nota     alaúde: a nota que sai, cada vez mais longe (1 a 3)
export const ATAQUES = {
  arcoLongo: { impacto: 4, quadros: [{ ms: 170, flecha: 1 }, { ms: 130, puxa: 2, flecha: 1 }, { ms: 130, puxa: 4, flecha: 1 }, { ms: 320, puxa: 5, flecha: 1 }, { ms: 80, voa: 6 }, { ms: 170 }] },
  arcoCurto: { impacto: 3, quadros: [{ ms: 110, flecha: 1 }, { ms: 100, puxa: 2, flecha: 1 }, { ms: 200, puxa: 3, flecha: 1 }, { ms: 70, voa: 6 }, { ms: 120 }] },
  besta: { impacto: 2, quadros: [{ ms: 180 }, { ms: 330 }, { ms: 90, coice: 1, voa: 2 }, { ms: 200 }] },
  espada: { impacto: 3, quadros: [{ ms: 190, a: -110, w: -150 }, { ms: 210, a: -80, w: -110 }, { ms: 100, a: -20, w: -20 }, { ms: 130, a: 30, w: 50 }, { ms: 180, a: 10, w: 20 }] },
  machado: { impacto: 3, quadros: [{ ms: 200, a: -90, w: -100 }, { ms: 300, a: -100, w: -130 }, { ms: 90, a: -30, w: -20 }, { ms: 130, a: 40, w: 70 }, { ms: 200, a: 20, w: 40 }] },
  martelo: { impacto: 3, quadros: [{ ms: 240, a: -70, w: -80, duas: 1 }, { ms: 340, a: -100, w: -110, duas: 1 }, { ms: 100, a: -20, w: 0, duas: 1 }, { ms: 160, a: 50, w: 90, duas: 1, coice: 1 }, { ms: 220, a: 30, w: 60, duas: 1 }] },
  lanca: { impacto: 3, quadros: [{ ms: 220, a: 150, w: 0, r: 3 }, { ms: 260, a: 165, w: 0, r: 4 }, { ms: 90, a: 0, w: 0, r: 5 }, { ms: 140, a: 0, w: 0, r: 7 }, { ms: 200, a: 20, w: 0, r: 5 }] },
  escudo: { impacto: 3, quadros: [{ ms: 180, empurra: -1 }, { ms: 220, empurra: -2 }, { ms: 90, empurra: 2 }, { ms: 130, empurra: 3 }, { ms: 180, empurra: 1 }] },
  cajado: { impacto: 3, quadros: [{ ms: 200, a: -70, w: -90 }, { ms: 280, a: -80, w: -90, ponta: 1 }, { ms: 110, a: -30, w: -40, ponta: 2 }, { ms: 150, a: 0, w: 0, r: 6, ponta: 2 }, { ms: 200, a: 10, w: 10, ponta: 1 }] },
  varinha: { impacto: 3, quadros: [{ ms: 120, a: -40, w: -70 }, { ms: 140, a: -60, w: -130 }, { ms: 90, a: -20, w: -30, ponta: 1 }, { ms: 120, a: 0, w: 0, r: 6, ponta: 2 }, { ms: 160, a: 10, w: 10 }] },
  orbe: { impacto: 3, quadros: [{ ms: 200, flutua: 1 }, { ms: 260, flutua: 2, pulsa: 1 }, { ms: 110, flutua: 2, pulsa: 2 }, { ms: 140, flutua: 1, empurra: 3, pulsa: 2 }, { ms: 190, empurra: 1 }] },
  grimorio: { impacto: 3, quadros: [{ ms: 200, flutua: 1, paginas: 1 }, { ms: 240, flutua: 1, paginas: 2, braco: 1 }, { ms: 120, flutua: 1, paginas: 1, braco: 2, brilho: 1 }, { ms: 150, flutua: 1, paginas: 2, braco: 2, brilho: 2 }, { ms: 190, braco: 1 }] },
  // As classes que ainda têm cadeado, com a arma de sempre delas (hero-art.js).
  alaude: { impacto: 2, quadros: [{ ms: 180, a: 30, w: -30, duas: 1 }, { ms: 160, a: 30, w: -25, duas: 1, dedo: 1 }, { ms: 160, a: 30, w: -30, duas: 1, nota: 1 }, { ms: 160, a: 30, w: -25, duas: 1, dedo: 1, nota: 2 }, { ms: 180, a: 30, w: -30, duas: 1, nota: 3 }] },
  faca: { impacto: 2, quadros: [{ ms: 130, a: 140, w: 0, r: 3 }, { ms: 90, a: 0, w: 0, r: 5 }, { ms: 110, a: 0, w: 0, r: 7 }, { ms: 150, a: 10, w: 10, r: 5 }] },
  conjurar: { impacto: 2, quadros: [{ ms: 140, braco: 1 }, { ms: 240, braco: 2, brilho: 1 }, { ms: 220, braco: 2, brilho: 2 }, { ms: 150, braco: 1 }] },
};
// Opção do jogador: animações completas (o padrão) ou rápidas. Fica guardada no aparelho.
const CHAVE = 'deadship-animacoes', FATOR_RAPIDO = .4;
const naTela = typeof matchMedia == 'function'; // fora do navegador (testes, simulador) não há o que guardar
let rapidas = false; try { rapidas = naTela && localStorage.getItem(CHAVE) === 'rapidas'; } catch { /* sem armazenamento: completas */ }
export const fastAnim = () => rapidas;
export function setFastAnim(v) { rapidas = !!v; try { if (naTela) localStorage.setItem(CHAVE, rapidas ? 'rapidas' : 'completas'); } catch { /* vale só até fechar */ } }
// Sem movimento: o aparelho pede menos movimento, ou não há tela (testes e o simulador de balanceamento, que não podem esperar).
export const animOff = () => !naTela || matchMedia('(prefers-reduced-motion: reduce)').matches;
const fator = () => (rapidas ? FATOR_RAPIDO : 1);
// Quanto dura o movimento inteiro e em quantos ms chega o impacto.
export function attackTiming(tipo) { const a = ATAQUES[tipo], f = fator(); let total = 0, impacto = 0; a.quadros.forEach((q, i) => { if (i < a.impacto) impacto += q.ms * f; total += q.ms * f; }); return { total, impacto }; }
// O quadro em que o movimento está depois de `ms`.
export function attackFrame(tipo, ms) { const q = ATAQUES[tipo].quadros, f = fator(); let t = 0; for (let i = 0; i < q.length; i++) { t += q[i].ms * f; if (ms < t) return i; } return q.length - 1; }
