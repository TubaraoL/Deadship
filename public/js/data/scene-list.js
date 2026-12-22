// GERADO por tools/cenas/cenas.mjs (npm run cenas:jogo). Não edite à mão: mude o roteiro e gere de novo.
// Cada cena é uma folha de quadros em /cenas/<id>.png, com `cols` quadros por linha. `n` = total de quadros;
// `loop` = quadro para onde a animação volta depois do último; `atores` = quem o jogo desenha por cima
// (posição e escala em pixels da cena, e a luz de cada quadro: 1 = cor cheia); `titulo` = nome que entra a partir do quadro `de`.
export const SCENE_W=160;
export const SCENE_H=120;
export const SCENE_DELAY=100;
export const SCENES={
 "entrada-midna":{"n":26,"cols":6,"loop":14,"atores":[{"quem":"heroi","x":4,"y":56,"s":4,"luz":[0.14,0.14,0.14,0.14,0.19,0.19,0.19,0.19,0.22,0.27,0.36,0.44,0.5,0.52,0.52,0.52,0.52,0.52,0.52,0.52,0.52,0.52,0.52,0.52,0.52,0.52]}],"titulo":{"nome":"MIDNA","sub":"Guardiã da água","cor":"#5ad2ea","de":15}},
 "entrada-nayru":{"n":26,"cols":6,"loop":14,"atores":[{"quem":"heroi","x":4,"y":56,"s":4,"luz":[0.14,0.14,0.14,0.14,0.19,0.19,0.19,0.19,0.22,0.27,0.36,0.44,0.5,0.52,0.52,0.52,0.52,0.52,0.52,0.52,0.52,0.52,0.52,0.52,0.52,0.52]}],"titulo":{"nome":"NAYRU","sub":"Guardiã do ar","cor":"#beecf0","de":15}},
 "entrada-luna":{"n":26,"cols":6,"loop":14,"atores":[{"quem":"heroi","x":4,"y":56,"s":4,"luz":[0.14,0.14,0.14,0.14,0.19,0.19,0.19,0.19,0.22,0.27,0.36,0.44,0.5,0.52,0.52,0.52,0.52,0.52,0.52,0.52,0.52,0.52,0.52,0.52,0.52,0.52]}],"titulo":{"nome":"LUNA","sub":"Guardiã da terra","cor":"#ee8a22","de":15}},
 "vesbend-1":{"n":12,"cols":6,"loop":0,"atores":[{"quem":"heroi","x":4,"y":28,"s":4,"luz":[0.3,0.3,0.3,0.3,0.3,0.3,0.3,0.3,0.3,0.3,0.3,0.3]}],"titulo":null},
 "vesbend-2":{"n":22,"cols":6,"loop":10,"atores":[{"quem":"heroi","x":4,"y":28,"s":4,"luz":[0.3,0.3,0.3,0.33,0.41,0.52,0.64,0.72,0.75,0.75,0.75,0.75,0.75,0.75,0.75,0.75,0.75,0.75,0.75,0.75,0.75,0.75]}],"titulo":null},
 "abertura-1":{"n":12,"cols":6,"loop":0,"atores":[],"titulo":null},
 "abertura-2":{"n":12,"cols":6,"loop":0,"atores":[],"titulo":null},
 "abertura-3":{"n":12,"cols":6,"loop":0,"atores":[{"quem":"heroi","x":92,"y":28,"s":4,"luz":[0.92,0.92,0.92,0.92,0.92,0.92,0.92,0.92,0.92,0.92,0.92,0.92]}],"titulo":null},
 "abertura-4":{"n":12,"cols":6,"loop":0,"atores":[{"quem":"heroi","x":2,"y":26,"s":4,"luz":[0.8,0.8,0.8,0.8,0.8,0.8,0.8,0.8,0.8,0.8,0.8,0.8]},{"quem":"maga","x":94,"y":26,"s":4,"luz":[0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85]}],"titulo":null},
 "abertura-5":{"n":12,"cols":6,"loop":0,"atores":[{"quem":"amigo1","x":20,"y":50,"s":2,"luz":[0.75,0.75,0.75,0.75,0.75,0.75,0.75,0.75,0.75,0.75,0.75,0.75]},{"quem":"amigo2","x":40,"y":50,"s":2,"luz":[0.75,0.75,0.75,0.75,0.75,0.75,0.75,0.75,0.75,0.75,0.75,0.75]},{"quem":"heroi","x":0,"y":50,"s":2,"luz":[0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85]}],"titulo":null}
};
