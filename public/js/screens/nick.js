// Nick do jogador: leitura do Nick salvo e a tela de escolha.
import { renderInstallArea } from '../pwa.js';
import { showTitle } from './title.js';
import { setG } from '../state.js';
import { $ } from '../util.js';

export let PLAYER_NICK='';
export let nickConfirmed=false;
function cleanNick(s){return String(s||'').normalize('NFKC').trim().replace(/\s+/g,' ')}
function validNick(nick){const n=[...nick].length;return n>=2&&n<=16&&/[\p{L}\p{N}]/u.test(nick)&&/^[\p{L}\p{N}_. -]+$/u.test(nick)}
try{PLAYER_NICK=cleanNick(localStorage.getItem('shipdeadNick'))}catch(e){}
nickConfirmed=validNick(PLAYER_NICK); // Nick válido já salvo: abre direto na tela inicial
export function showNickPrompt(){setG(null);$('#m').hidden=false;$('#m').innerHTML=`<div class="nickWrap"><div class="card"><h2>Escolha seu Nick</h2><p><small>Seu Nick aparecerá no ranking público. Não use dados pessoais.</small></p><form id="nickForm" class="nickForm"><input id="nickInput" type="text" maxlength="16" minlength="2" autocomplete="nickname" placeholder="Ex.: CapitãoVesbend" required><button type="submit">Continuar</button></form><small>2–16 caracteres: letras, números, espaço, ponto, hífen ou sublinhado.</small>${nickConfirmed?'<button type="button" id="nickBack">Voltar</button>':''}</div><div id="installArea" hidden></div></div>`;const input=$('#nickInput');input.value=PLAYER_NICK;if(nickConfirmed)$('#nickBack').addEventListener('click',showTitle);renderInstallArea();$('#nickForm').addEventListener('submit',e=>{e.preventDefault();const nick=cleanNick(input.value);if(!validNick(nick)){input.setCustomValidity('Use 2–16 caracteres válidos e inclua ao menos uma letra ou número.');input.reportValidity();return}input.setCustomValidity('');PLAYER_NICK=nick;nickConfirmed=true;try{localStorage.setItem('shipdeadNick',nick)}catch(err){}showTitle()})}
