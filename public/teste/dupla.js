// Entrada de teste da Prova em dupla (docs/coop-p2p.md, etapa 3). O jogo é o de verdade; só a primeira tela muda.
import '/js/main.js';
const [Nick, Duo] = await Promise.all([import('/js/screens/nick.js'), import('/js/screens/duo.js')]);
const open = () => Duo.openDuo(open);
if (Nick.nickConfirmed) open(); else { const t = setInterval(() => { if (Nick.nickConfirmed) { clearInterval(t); open(); } }, 200); } // primeiro o Nick, como no jogo
