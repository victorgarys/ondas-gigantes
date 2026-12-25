// As praias do jogo: sempre verão e sempre de dia. Cada uma tem céu, sol, cor de água e paisagem.
import * as THREE from 'three';
export const PRAIAS=[
 {id:'havai',nome:'Havaí',luz:'Manhã de sol',ar:0.42,onda:1.45,sol:[.42,.36,-.83],luzSol:['#ffdcae',4.2],luzCeu:['#ffe6cf',2.7],
  ceu:{zen:[.022,.15,.50],hor:[.24,.55,.86],halo:[.92,.80,.64],bril:[1,.78,.5],nuvL:[1.2,1.06,.87],nuvS:[.17,.23,.34],nuvT:[.32,.42,.58],k:[1,-.05,1,71.3]},
  cor:{Fundo:[.002,.028,.056],Meio:[.003,.098,.142],Luz:[.003,.21,.235],Luz2:[.05,.27,.19],Sol:[1,.84,.62],EspS:[.25,.37,.45],EspA:[.50,.60,.66],EspL:[1.05,.86,.62],NevA:[.36,.52,.64],NevB:[.92,.77,.57],GotaS:[.30,.41,.50],GotaL:[1,.88,.72],TerS:[2.1,1.75,1.2],TerA:[.20,.28,.38]}},
 {id:'rio',nome:'Rio de Janeiro',luz:'Fim de tarde dourado',ar:0.5,onda:1,sol:[.50,.225,-.836],luzSol:['#ffb469',4.6],luzCeu:['#ffd9c0',2.5],
  ceu:{zen:[.035,.17,.54],hor:[.40,.60,.86],halo:[1.30,.76,.40],bril:[1,.64,.32],nuvL:[1.5,1.0,.64],nuvS:[.34,.30,.38],nuvT:[.60,.52,.58],k:[1.45,-.085,1.3,37.9]},
  cor:{Fundo:[.006,.036,.062],Meio:[.012,.102,.130],Luz:[.030,.22,.185],Luz2:[.30,.25,.09],Sol:[1.05,.64,.33],EspS:[.33,.33,.42],EspA:[.58,.54,.58],EspL:[1.22,.74,.42],NevA:[.48,.50,.58],NevB:[1.18,.76,.46],GotaS:[.40,.38,.46],GotaL:[1.18,.80,.52],TerS:[2.5,1.45,.75],TerA:[.25,.24,.32]}},
 {id:'coqueiros',nome:'Costa dos Coqueiros',luz:'Tarde quente de verão',ar:0.35,onda:0.6,desliza:[.16,330],sol:[-.46,.62,-.63],luzSol:['#ffedc8',4.5],luzCeu:['#fff2dc',2.8],
  ceu:{zen:[.022,.15,.49],hor:[.26,.55,.86],halo:[.90,.86,.74],bril:[1,.88,.68],nuvL:[1.32,1.20,1.02],nuvS:[.24,.30,.40],nuvT:[.46,.54,.66],k:[.9,-.03,1,88.1]},
  cor:{Fundo:[.004,.055,.070],Meio:[.010,.155,.170],Luz:[.012,.30,.27],Luz2:[.10,.33,.22],Sol:[1,.92,.74],EspS:[.29,.42,.48],EspA:[.58,.69,.72],EspL:[1.06,.95,.76],NevA:[.46,.60,.62],NevB:[.92,.86,.72],GotaS:[.38,.50,.55],GotaL:[1.04,.98,.86],TerS:[2.7,2.3,1.5],TerA:[.27,.31,.32]}},
 {id:'noronha',nome:'Fernando de Noronha',luz:'Sol de meio-dia',ar:0.38,onda:1.05,sol:[.34,.70,-.63],luzSol:['#fff3dc',4.4],luzCeu:['#e6f6ff',2.6],
  ceu:{zen:[.012,.110,.47],hor:[.15,.46,.86],halo:[.46,.70,.90],bril:[1,.93,.80],nuvL:[1.32,1.26,1.16],nuvS:[.24,.32,.42],nuvT:[.44,.55,.68],k:[.75,-.045,.7,61.7]},
  cor:{Fundo:[.002,.050,.082],Meio:[.004,.165,.205],Luz:[.006,.36,.35],Luz2:[.09,.36,.27],Sol:[1,.96,.86],EspS:[.30,.47,.56],EspA:[.60,.73,.79],EspL:[1.02,.96,.84],NevA:[.34,.60,.76],NevB:[.72,.84,.90],GotaS:[.40,.54,.62],GotaL:[1.04,1.02,.96],TerS:[2.2,2.0,1.6],TerA:[.24,.33,.42]}},
 {id:'california',nome:'Califórnia',luz:'Céu azul de verão',ar:0.42,onda:0.85,sol:[-.44,.52,-.73],luzSol:['#ffd2b8',4.3],luzCeu:['#ffe4e0',2.7],
  ceu:{zen:[.016,.145,.53],hor:[.18,.48,.87],halo:[.66,.78,.88],bril:[1,.88,.72],nuvL:[1.40,1.10,.98],nuvS:[.36,.36,.48],nuvT:[.62,.58,.70],k:[.85,-.13,1.5,151.3]},
  cor:{Fundo:[.004,.046,.078],Meio:[.006,.142,.185],Luz:[.008,.27,.28],Luz2:[.14,.28,.20],Sol:[1.02,.76,.60],EspS:[.33,.37,.48],EspA:[.60,.60,.68],EspL:[1.14,.84,.70],NevA:[.42,.58,.76],NevB:[.92,.86,.80],GotaS:[.42,.44,.54],GotaL:[1.12,.90,.82],TerS:[2.25,1.75,1.3],TerA:[.25,.29,.37]}},
 {id:'barra',nome:'Barra da Tijuca',luz:'Água verde-clara',ar:0.3,onda:0.5,sol:[-.38,.66,-.65],luzSol:['#fff1d8',4.5],luzCeu:['#eef8ff',2.7],
  ceu:{zen:[.030,.19,.60],hor:[.22,.55,.92],halo:[.74,.82,.90],bril:[1,.92,.80],nuvL:[1.3,1.24,1.14],nuvS:[.34,.42,.52],nuvT:[.60,.68,.78],k:[.95,-.20,1.2,31.4]},
  cor:{Fundo:[.006,.105,.125],Meio:[.020,.265,.265],Luz:[.030,.46,.33],Luz2:[.14,.42,.24],Sol:[1,.95,.84],EspS:[.36,.52,.56],EspA:[.64,.76,.78],EspL:[1.0,.94,.80],NevA:[.50,.66,.80],NevB:[.84,.86,.86],GotaS:[.44,.58,.62],GotaL:[1.04,1.02,.95],TerS:[2.25,1.95,1.55],TerA:[.27,.33,.40]}},
 {id:'nazare',nome:'Nazaré',luz:'Tarde de céu azul',ar:0.4,onda:3,sol:[-.52,.50,-.69],luzSol:['#ffeac8',4.4],luzCeu:['#e9f1ff',2.6],
  ceu:{zen:[.018,.13,.48],hor:[.24,.55,.87],halo:[.84,.83,.76],bril:[1,.86,.66],nuvL:[1.28,1.18,1.02],nuvS:[.20,.27,.38],nuvT:[.38,.48,.62],k:[.9,.035,1.1,104.2]},
  cor:{Fundo:[.002,.034,.074],Meio:[.004,.104,.172],Luz:[.005,.205,.255],Luz2:[.06,.27,.22],Sol:[1,.90,.72],EspS:[.27,.39,.49],EspA:[.54,.64,.71],EspL:[1.05,.92,.74],NevA:[.38,.56,.70],NevB:[.84,.82,.76],GotaS:[.34,.45,.55],GotaL:[1.02,.95,.84],TerS:[2.5,2.1,1.55],TerA:[.24,.30,.40]}},
 {id:'california',musica:'poente',nome:'Califórnia',luz:'Pôr do sol no píer',ar:0.5,onda:1,sol:[.53,.175,-.83],luzSol:['#ffa45c',4.4],luzCeu:['#ffc9d2',2.5],
  ceu:{zen:[.130,.135,.50],hor:[.66,.35,.52],halo:[2.15,.72,.15],bril:[1,.48,.12],nuvL:[1.7,.80,.50],nuvS:[.32,.22,.36],nuvT:[.62,.40,.52],k:[2.1,-.19,1.5,211.9]},
  cor:{Fundo:[.014,.036,.092],Meio:[.034,.105,.190],Luz:[.10,.20,.40],Luz2:[1.05,.30,.36],Sol:[1.35,.58,.18],EspS:[.36,.29,.44],EspA:[.68,.47,.57],EspL:[1.40,.70,.38],NevA:[.60,.36,.46],NevB:[1.55,.60,.22],GotaS:[.42,.34,.48],GotaL:[1.25,.74,.52],TerS:[1.9,.88,.42],TerA:[.19,.145,.235]}},
];
/** ar = quanto de névoa há sobre a paisagem (menor = ar mais limpo) */
/** cria em `shared` as cores que o mar, o spray e as montanhas usam */
export function cores(shared,p=PRAIAS[0]){shared.ar={value:1};for(const k in p.cor)shared['c'+k]={value:new THREE.Vector3()};aplicarCores(shared,p);return shared;}
export function aplicarCores(shared,p){for(const k in p.cor)shared['c'+k].value.set(...p.cor[k]);shared.sun.value.set(...p.sol).normalize();shared.ar.value=p.ar??1;}
/** nome do tamanho da onda, com a altura em metros */
export const nomeOnda=p=>`Onda ${p.onda<.8?'pequena':p.onda<1.2?'média':p.onda<1.6?'grande':'gigante'}, ${Math.round(p.onda*9)} m`;
