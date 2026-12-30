// O desvio que a partida em dupla usa (duo.js). Vazio, o jogo segue como sempre: `routed` devolve false e `tapped` não faz nada.
//   route = recebe o comando do jogador ([nome, ...dados]) antes de ele acontecer; true = cuidou dele
//   tap   = ouve o que vai para a tela e para o som (fx, fl, snd, log, toast, R); false = não é para mostrar neste aparelho
//   say   = no convidado, o pedido que não espera a vez dele (pedir uma porta, mexer no Selo): vai direto ao anfitrião
//   wait  = há um comando deste aparelho a caminho
//   quiet = o som que sai agora é de um efeito visual, que o outro aparelho já vai tocar por conta própria
export const wire = { route: null, tap: null, say: null, wait: null, quiet: false };
export const routed = (...c) => !!wire.route && wire.route(c);
export const said = (...c) => !!wire.say && wire.say(c);
export const tapped = (...e) => (wire.tap ? wire.tap(...e) : undefined);
