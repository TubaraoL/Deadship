// Desenhos em validação: ainda não estão no jogo. Depois de aprovados, vão para public/js/art/sprites.js
// e saem daqui. Cada letra é uma cor da paleta do jogo e o ponto é transparente.
// Formato de cada desenho: { id: 'nome-curto', nome: 'Nome', nota: 'o que observar', linhas: [16 textos de 16 letras] }
// Histórico: Midna, Nayru e Luna (minibosses da Fase 3) foram aprovados em 22/12/2026 e hoje estão no catálogo, em "Inimigos".
// Da ilha (Fase 5A), aprovados em 22/12/2026 e já em sprites.js: diabrete, casca, salamandra, bolaFogo, mascate, fogueira,
// fogueiraU e as minibosses "xablau" (midnaX, nayruX e lunaX; a primeira proposta foi recusada por ter pouco fogo).
// A árvore da ilha (arvore, arvoreF1, F2 e F3, com o segundo quadro em cada "b"), no lugar do toco: aprovada em 23/12/2026.
window.VALIDACAO = {
  titulo: '',
  desenhos: [],
};
