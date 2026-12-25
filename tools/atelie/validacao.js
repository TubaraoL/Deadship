// Desenhos em validação: ainda não estão no jogo. Depois de aprovados, vão para public/js/art/sprites.js
// e saem daqui. Cada letra é uma cor da paleta do jogo e o ponto é transparente.
// Formato de cada desenho: { id: 'nome-curto', nome: 'Nome', nota: 'o que observar', linhas: [16 textos de 16 letras] }
// Histórico: Midna, Nayru e Luna (minibosses da Fase 3) foram aprovados em 22/12/2026 e hoje estão no catálogo, em "Inimigos".
// Da ilha (Fase 5A), aprovados em 22/12/2026 e já em sprites.js: diabrete, casca, salamandra, bolaFogo, mascate, fogueira,
// fogueiraU e as minibosses "xablau" (midnaX, nayruX e lunaX; a primeira proposta foi recusada por ter pouco fogo).
// A árvore da ilha (arvore, arvoreF1, F2 e F3, com o segundo quadro em cada "b"), no lugar do toco: aprovada em 23/12/2026.
// Fase 5B, aprovados em 23/12/2026 e já em sprites.js: a Feiticeira Minsay, a Pena da Fênix, o retrato do Capitão e a Fênix.
// A Fênix de 16×16 foi recusada duas vezes (de frente parecia um pintinho; de perfil, uma galinha); a aprovada é em 32×32 e ocupa 4 casas.
// O formato aceita desenhos maiores: basta ter mais linhas (32 textos de 32 letras para 32×32).
// Fase 6.5 (subclasses), aprovados em 24/12/2026 e já em sprites.js: o lobo do Caçador, os emblemas das seis subclasses, o cadeado
// e as quatro armadilhas do Patrulheiro. A Armadilha de Espinhos foi refeita duas vezes: primeiro estava vista de lado, depois virou
// uma placa quadrada; a aprovada é oval como a de caça, com três espinhos em triângulo no centro e sem vermelho.
// Projétil em validação: { id, nome, nota, quem, projetil: { trail, hit, frames, ... } }, no formato de public/js/art/projectiles.js e
// sempre apontando para a direita. `quem` é a classe ou o inimigo que atira. Ele aparece no fim da seção "Projéteis", voando.
// Os 28 projéteis das classes e do Canhoneiro foram aprovados em 25/12/2026 e estão em public/js/art/projectiles.js. Antes de mostrar, foram
// refeitas a lança, a flecha sangrenta e a com peso (pareciam peixe ou nave) e as chamas (sem cauda, com miolo branco grande demais).
// Fase 7 (itens por classe), aprovados em 24/12/2026: 11 arcos, 11 cajados e 8 armaduras, com o visual no herói. Os ícones ficam em
// rascunhos.json e as peças do herói, em HERO_GEAR (sprites.js).
window.VALIDACAO = {
  titulo: '',
  desenhos: [],
};
