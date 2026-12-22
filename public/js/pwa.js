// App instalável: botão "Instalar app", dica do iPhone e registro do service worker.
import { $ } from './util.js';

// ---- PWA: botão "Instalar app" (Chrome/Android) e dica para iPhone; some quando o jogo já roda instalado.
let installPrompt=null;
function isInstalled(){return matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches||navigator.standalone===true}
function isIOS(){return /iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)}
export function renderInstallArea(){const el=$('#installArea');if(!el)return;
 if(!isInstalled()&&installPrompt){el.hidden=false;el.innerHTML='<button id="installBtn" type="button">📲 Instalar app</button>';$('#installBtn').addEventListener('click',async()=>{const prompt=installPrompt;installPrompt=null;renderInstallArea();if(!prompt)return;prompt.prompt();try{await prompt.userChoice}catch(e){}});return}
 if(!isInstalled()&&isIOS()){el.hidden=false;el.innerHTML='<small>Para jogar em tela cheia no iPhone: no Safari, toque em Compartilhar e escolha “Adicionar à Tela de Início”. No iOS 26, o Compartilhar fica dentro do botão ⋯ e a opção aparece em “Mais”.</small>';return}
 el.hidden=true;el.innerHTML=''}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;renderInstallArea()});
addEventListener('appinstalled',()=>{installPrompt=null;renderInstallArea()});
if('serviceWorker' in navigator&&location.protocol!=='file:')addEventListener('load',()=>{navigator.serviceWorker.register('/sw.js').catch(()=>{})});
