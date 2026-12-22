// Paleta e desenhos em pixel art (texto: cada letra é uma cor da paleta). Só dados, sem tela.

export const P={k:'#0b0b0f',w:'#f4f4f4',s:'#f2b98a',r:'#d93a32',b:'#3a6fd8',c:'#5ad2ea',g:'#3fb04a',y:'#f2d230',o:'#ee8a22',p:'#8a44c8',d:'#555b6a',l:'#b9bfcc',n:'#7d4e26',m:'#df5aa0'};
export const SP={
tarq:["...kkkk...","..kllllk..","..kdddlk..","..kllllk.l",".kkbbbbkkl","kyyybbbbkl","kyyybbbbkl",".kkbbbbkk.","..kbkkbk..","..kkk.kkk."],
marujo:["...kkkk...","..krrrrk..",".kwwwwwwk.",".kwcwwcwk.",".kwwwwwwk.",".kwwkkwwk.",".kwwwwwwk.",".kwwwwwwk.",".kwkwwkwk.","..k.kk.k.."],
craca:["..........","..kkkkkk..",".kddddddk.","kdwkddwkdk","kddddddddk","kdcddddcdk","kddddddddk",".kddddddk.","..kkkkkk..",".........."],
canh:["....cc....","...cwwc...","..kcccck..",".kddddddk.",".kdwwwwdk.",".kddddddk.",".kdkkkkdk.",".kddddddk.","..kkddkk..","...kkkk..."],
capitao:["..kkkkkk..",".kddddddk.","kddwkkwddk",".kkkkkkkk.","..kwwwwk..","..kcwwck..",".krrwwrrk.","kyrrrrrryk","krrrkkrrrk",".kk....kk."],
barril:["..........","..kkkkkk..",".knnnnnnk.",".kddddddk.",".knnnnnnk.",".knnnnnnk.",".kddddddk.",".knnnnnnk.","..kkkkkk..",".........."],
mercador:["...kkkk...","..kppppk..",".kppwwppk.",".kpwcwcpk.",".kpwwwwpk.",".kppwwppk.","kppppppppk","kppyyyppyk",".kppppppk.","..kk..kk.."],
rede:["..........","kn......nk","knk....knk",".kbbbbbbk.","..kbbbbk..","...kkkk...","..........","..........","..........",".........."]};
SP.redeU=SP.rede.map(r=>r.replace(/b/g,'d'));
// O herói é montado em peças de 10×10 pixels: corpo, armadura, capacete,
// arma e amuleto. Cada camada usa '.' como transparência e nunca é suavizada.
export const HERO_BODY=SP.tarq.map(row=>row.replace(/[by]/g,'.'));
export const HERO_ARMOR=["..........","..........","..........","..........",".kkbbbbkk.","kyyybbbbkl","kyyybbbbkl",".kkbbbbkk.","..........",".........."];
export const HERO_HELMET=["....yy....","...kllk...","..........","..........","..........","..........","..........","..........","..........",".........."];
export const HERO_AMULET=["..........","..........","..........","..........","..........","....ky....","....yk....","..........","..........",".........."];
export const HERO_WEAPONS={
 default:[".........k","........kl",".......kl.","......kl..",".....kl...","....kk....","....k.....","..........","..........",".........."],
 knife:["..........","..........","..........","........k.",".......kl.","......kk..",".....k....","..........","..........",".........."],
 heavy:[".........k","........kk",".......kll","......kllk",".....kllk.","....kkll..","....k.....","..........","..........",".........."],
 staff:["........k.","........y.","........k.","........l.","........l.","........l.",".......kl.","......kk..","..........",".........."],
 bow:[".....kk...","....k..k..","...k....k.","..k......k","..k......k","...k....k.","....k..k..",".....kk...","..........",".........."],
 lute:["..........","..........",".......kk.","......knk.",".....knnyk","......knk.",".......kk.","........n.",".......kk.",".........."]
};
