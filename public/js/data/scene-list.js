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
 "abertura-5":{"n":12,"cols":6,"loop":0,"atores":[{"quem":"amigo1","x":20,"y":50,"s":2,"luz":[0.75,0.75,0.75,0.75,0.75,0.75,0.75,0.75,0.75,0.75,0.75,0.75]},{"quem":"amigo2","x":40,"y":50,"s":2,"luz":[0.75,0.75,0.75,0.75,0.75,0.75,0.75,0.75,0.75,0.75,0.75,0.75]},{"quem":"heroi","x":0,"y":50,"s":2,"luz":[0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85]}],"titulo":null},
 "ilha-1":{"n":36,"cols":6,"loop":24,"atores":[{"quem":"heroi","x":4,"y":28,"s":4,"luz":[0.62,0.65,0.67,0.7,0.72,0.75,0.77,0.78,0.8,0.81,0.82,0.82,0.82,0.82,0.81,0.8,0.78,0.77,0.75,0.72,0.7,0.67,0.65,0.62,0.62,0.62,0.62,0.62,0.62,0.62,0.62,0.62,0.62,0.62,0.62,0.62]}],"titulo":null},
 "ilha-2":{"n":36,"cols":6,"loop":24,"atores":[],"titulo":null},
 "ilha-3":{"n":12,"cols":6,"loop":0,"atores":[{"quem":"heroi","x":52,"y":27,"s":4,"luz":[0.95,0.95,0.95,0.95,0.95,0.95,0.95,0.95,0.95,0.95,0.95,0.95]}],"titulo":null},
 "ilha-4":{"n":40,"cols":6,"loop":28,"atores":[{"quem":"heroi","x":4,"y":27,"s":4,"luz":[0.3,0.3,0.3,0.3,0.3,0.3,0.3,0.31,0.33,0.35,0.37,0.4,0.44,0.47,0.51,0.55,0.59,0.63,0.66,0.7,0.73,0.75,0.77,0.79,0.8,0.8,0.8,0.8,0.8,0.8,0.8,0.8,0.8,0.8,0.8,0.8,0.8,0.8,0.8,0.8]}],"titulo":null},
 "entrada-midna-xablau":{"n":26,"cols":6,"loop":14,"atores":[{"quem":"heroi","x":4,"y":56,"s":4,"luz":[0.14,0.14,0.14,0.14,0.21,0.21,0.21,0.21,0.24,0.32,0.43,0.53,0.61,0.64,0.64,0.64,0.64,0.64,0.64,0.64,0.64,0.64,0.64,0.64,0.64,0.64]}],"titulo":{"nome":"MIDNA XABLAU!!","sub":"Guardiã da água em chamas","cor":"#ff963c","de":15}},
 "entrada-nayru-xablau":{"n":26,"cols":6,"loop":14,"atores":[{"quem":"heroi","x":4,"y":56,"s":4,"luz":[0.14,0.14,0.14,0.14,0.21,0.21,0.21,0.21,0.24,0.32,0.43,0.53,0.61,0.64,0.64,0.64,0.64,0.64,0.64,0.64,0.64,0.64,0.64,0.64,0.64,0.64]}],"titulo":{"nome":"NAYRU XABLAU!!","sub":"Guardiã do ar em chamas","cor":"#ff963c","de":15}},
 "entrada-luna-xablau":{"n":26,"cols":6,"loop":14,"atores":[{"quem":"heroi","x":4,"y":56,"s":4,"luz":[0.14,0.14,0.14,0.14,0.21,0.21,0.21,0.21,0.24,0.32,0.43,0.53,0.61,0.64,0.64,0.64,0.64,0.64,0.64,0.64,0.64,0.64,0.64,0.64,0.64,0.64]}],"titulo":{"nome":"LUNA XABLAU!!","sub":"Guardiã da terra em chamas","cor":"#ff963c","de":15}},
 "fenix-1":{"n":12,"cols":6,"loop":0,"atores":[{"quem":"heroi","x":4,"y":28,"s":4,"luz":[0.8,0.8,0.8,0.8,0.8,0.8,0.8,0.8,0.8,0.8,0.8,0.8]}],"titulo":null},
 "fenix-2":{"n":44,"cols":6,"loop":32,"atores":[],"titulo":null},
 "selo-rompido":{"n":40,"cols":6,"loop":28,"atores":[{"quem":"heroi","x":4,"y":28,"s":4,"luz":[0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85]}],"titulo":null},
 "selo-resiste":{"n":40,"cols":6,"loop":28,"atores":[{"quem":"heroi","x":4,"y":28,"s":4,"luz":[0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85,0.85]}],"titulo":null},
 "sub-barbaro":{"n":28,"cols":6,"loop":16,"atores":[{"quem":"heroi","x":88,"y":40,"s":4,"luz":[0.22,0.22,0.22,0.22,0.22,0.24,0.31,0.41,0.54,0.68,0.81,0.91,0.98,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]}],"titulo":{"nome":"BÁRBARO","sub":"Quanto menos vida, mais forte","cor":"#ee5a32","de":14}},
 "sub-templario":{"n":28,"cols":6,"loop":16,"atores":[{"quem":"heroi","x":88,"y":40,"s":4,"luz":[0.22,0.22,0.22,0.22,0.22,0.24,0.31,0.41,0.54,0.68,0.81,0.91,0.98,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]}],"titulo":{"nome":"TEMPLÁRIO","sub":"Apara, cura e atordoa","cor":"#f2d25a","de":14}},
 "sub-cacador":{"n":28,"cols":6,"loop":16,"atores":[{"quem":"heroi","x":88,"y":40,"s":4,"luz":[0.22,0.22,0.22,0.22,0.22,0.24,0.31,0.41,0.54,0.68,0.81,0.91,0.98,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]}],"titulo":{"nome":"CAÇADOR","sub":"Nunca mais luta sozinho","cor":"#b9d2e6","de":14}},
 "sub-patrulheiro":{"n":28,"cols":6,"loop":16,"atores":[{"quem":"heroi","x":88,"y":40,"s":4,"luz":[0.22,0.22,0.22,0.22,0.22,0.24,0.31,0.41,0.54,0.68,0.81,0.91,0.98,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]}],"titulo":{"nome":"PATRULHEIRO","sub":"Armadilhas e flechas em área","cor":"#6ed660","de":14}},
 "sub-fogo":{"n":28,"cols":6,"loop":16,"atores":[{"quem":"heroi","x":88,"y":40,"s":4,"luz":[0.22,0.22,0.22,0.22,0.22,0.24,0.31,0.41,0.54,0.68,0.81,0.91,0.98,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]}],"titulo":{"nome":"MAGO DE FOGO","sub":"Queimadura que se espalha","cor":"#fa9628","de":14}},
 "sub-gelo":{"n":28,"cols":6,"loop":16,"atores":[{"quem":"heroi","x":88,"y":40,"s":4,"luz":[0.22,0.22,0.22,0.22,0.22,0.24,0.31,0.41,0.54,0.68,0.81,0.91,0.98,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]}],"titulo":{"nome":"MAGO DE GELO","sub":"O frio que corta fundo","cor":"#5ad2ea","de":14}}
};
