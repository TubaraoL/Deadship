// É um PC? Janela larga e alta o bastante para a Tela cheia, com mouse como apontador principal. Só a largura confundiria um tablet
// deitado com um PC. Muda na hora: quem estreita a janela volta para a tela do celular, sem recarregar.
import { keyLabel } from './keys.js';

export const PC_QUERY = '(min-width: 1100px) and (min-height: 540px) and (hover: hover) and (pointer: fine)';
const media = typeof matchMedia === 'function' ? matchMedia(PC_QUERY) : null;
export const isPC = () => !!media && media.matches === true; // `=== true`: no simulador de balanceamento a tela é de mentira
export const onPC = (fn) => { if (media && media.addEventListener) media.addEventListener('change', fn); };
// Com o que o jogador joga: teclas ou os botões do console. A Tela cheia só tem teclas; numa janela menor o teclado também funciona, e aí vale o
// que ele respondeu ao Fantasma (guardado neste navegador), desde que exista um mouse: num celular, dizer «computador» não faz surgir um teclado.
const STORE = 'shipdeadDevice'; let choice = null; try { choice = localStorage.getItem(STORE); } catch { /* sem armazenamento: vale o palpite */ }
const mouse = () => typeof matchMedia === 'function' && matchMedia('(any-pointer: fine)').matches === true;
export const usesKeys = () => isPC() || (choice === 'pc' && mouse());
export const guessKeys = () => isPC() || mouse(); // o palpite, antes de perguntar
export function setDevice(id) { choice = id; try { localStorage.setItem(STORE, id); } catch { /* vale só até fechar */ } }
// Como chamar um comando num texto: a tecla, no PC, ou o botão do console, no celular.
export const hint = (action, button) => (usesKeys() ? keyLabel(action) : button);
