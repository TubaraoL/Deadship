// É um PC? Janela larga e alta o bastante para a Tela cheia, com mouse como apontador principal. Só a largura confundiria um tablet
// deitado com um PC. Muda na hora: quem estreita a janela volta para a tela do celular, sem recarregar.
import { keyLabel } from './keys.js';

export const PC_QUERY = '(min-width: 1100px) and (min-height: 620px) and (hover: hover) and (pointer: fine)';
const media = typeof matchMedia === 'function' ? matchMedia(PC_QUERY) : null;
export const isPC = () => !!media && media.matches === true; // `=== true`: no simulador de balanceamento a tela é de mentira
export const onPC = (fn) => { if (media && media.addEventListener) media.addEventListener('change', fn); };
// Como chamar um comando num texto: a tecla, no PC, ou o botão do console, no celular.
export const hint = (action, button) => (isPC() ? keyLabel(action) : button);
