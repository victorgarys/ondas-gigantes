// Lado arcade: moedas, estrelas e missões. Só regras, sem desenho.
import {phase} from './wave.js';import {frameAt} from './fisica.js';
/** a estrela dá um turbo forte sozinho por estes segundos */
export const RAIO=3.5;
const R=(a,b)=>a+Math.random()*(b-a);
/** itens ficam parados na água: x diminui na velocidade da onda. h = altura acima da superfície */
const PADROES=[
 ()=>Array.from({length:8},(_,k)=>({dx:k*2.7,i:12.2,h:.9})),
 ()=>{const f=R(0,6);return Array.from({length:13},(_,k)=>({dx:k*2.4,i:12+2.3*Math.sin(f+k*.52),h:.9}));},
 ()=>Array.from({length:7},(_,k)=>({dx:k*2.7,i:14.6,h:.9})),
 ()=>[...Array.from({length:6},(_,k)=>({dx:k*1.5,i:14-k*1.25,h:.9})),...Array.from({length:7},(_,k)=>({dx:10+k*3,i:8,h:1.6+3.4*Math.sin(Math.PI*(k+.5)/7),ar:true}))],
 ()=>[{dx:0,i:12.4,h:1.1,estrela:true}],
 ()=>[...Array.from({length:5},(_,k)=>({dx:k*1.6,i:13.6-k*1.4,h:.9})),{dx:19,i:8,h:4.2,estrela:true,ar:true}],
 ()=>[...Array.from({length:6},(_,k)=>({dx:k*1.5,i:14-k*1.25,h:.9})),{dx:19,i:8,h:4.2,argola:true,ar:true}]];
/** pato de borracha: encostar nele é um pulo enorme de presente */
const PATO=()=>R(24,40);
export const novosItens=()=>({lista:[],falta:12,ult:-1,sem:0,pato:16});
export function passoItens(g,dt,ev){const I=g.itens;I.falta-=g.W*dt;if((I.pato-=dt)<0){I.pato=PATO();I.lista.push({dx:0,i:12.9,h:0,x:72,pato:true,f:null});}
 if(I.falta<=0){let n;/* os dois últimos têm estrela: raros, só depois de uns 10 grupos sem nenhuma */if(I.sem>=10&&Math.random()<.35){n=4+Math.floor(Math.random()*2);I.sem=0;}else{do n=Math.floor(Math.random()*4);while(n==I.ult);I.sem++;}I.ult=n;if(n<4&&Math.random()<.16)n=6;const p=PADROES[n]();for(const q of p)I.lista.push({...q,x:72+q.dx,f:null});I.falta=p.at(-1).dx+R(16,30);}
 const s=g.f.p,sh=g.ar?g.ar.h:0;
 for(const m of I.lista){m.x-=g.W*dt;if(Math.abs(m.x-g.x)>5||g.modo=='queda')continue;const f=frameAt(m.x,m.i,m.f||undefined);m.f=f;
  if(m.pato){if(m.uso)m.uso+=dt;else if(!g.ar&&!g.remada&&Math.hypot(m.x-g.x,f.p.y-s.y,f.p.z-s.z)<2.7&&phase(g.x)<1.6){m.uso=dt;g.quica=true;ev(g,'pato',{x:m.x,y:f.p.y+1,z:f.p.z});}continue;}
  if(m.argola){if(g.ar&&Math.abs(m.x-g.x)<1&&Math.abs(f.p.y+m.h-(s.y+sh+.9))<3.1&&Math.abs(f.p.z-s.z)<5){m.fora=true;g.passouArgola=true;ev(g,'argola',{x:m.x,y:f.p.y+m.h,z:f.p.z});}continue;}
  const dx=m.x-g.x,dy=f.p.y+m.h-(s.y+sh+.9),dz=f.p.z-s.z,r=m.estrela?2.9:2.5;
  // no ar o ímã é mais generoso na altura
  if(dx*dx+dy*dy*(g.ar?.16:.7)+dz*dz*(g.ar?.25:.6)<r*r){m.fora=true;if(m.estrela){g.estrelas++;g.turbo=1;g.raio=RAIO;g.pontos+=500*g.combo;}else{g.moedas++;g.turbo=Math.min(1,g.turbo+.035);g.pontos+=50*g.combo;}ev(g,'item',{estrela:!!m.estrela,x:m.x,y:f.p.y+m.h,z:f.p.z});}}
 I.lista=I.lista.filter(m=>!m.fora&&m.x>-22&&!(phase(m.x)>1.9&&m.i<11.5));}
const MISSOES=[['Pegue 8 moedas',8,g=>g.moedas],['Salte da crista',1,g=>g.c.aereo],['Use o turbo',1,g=>g.c.turbo],['Gire 360° no ar',1,g=>g.c.giro],['Fique 3 s no tubo',3,g=>g.tubo,true],['Dê um mortal',1,g=>g.c.mortal],['Pegue uma estrela',1,g=>g.estrelas],['Chegue ao combo x4',4,g=>g.combo,true],['Pegue 40 moedas',40,g=>g.moedas],['Fique 5 s no tubo',5,g=>g.tubo,true],['Giro e mortal no mesmo salto',1,g=>g.c.duplo],['Chegue ao combo x7',7,g=>g.combo,true],['Dê 3 mortais',3,g=>g.c.mortal],['Fique 7 s no tubo',7,g=>g.tubo,true],['Pegue 80 moedas',80,g=>g.moedas],['Gire 720° no mesmo salto',1,g=>g.c.giro2]];
export const novasMissoes=()=>({n:0,feitas:0,base:0});
/** direta = vale o valor do momento; as outras contam a partir do início da missão */
export function passoMissoes(g,ev){const m=g.missao,[txt,alvo,val,direta]=MISSOES[m.n%MISSOES.length],v=val(g)-(direta?0:m.base);m.txt=txt;m.alvo=alvo;m.v=Math.max(0,Math.min(alvo,v));
 if(v>=alvo){m.feitas++;const pts=500+250*m.feitas;g.pontos+=pts;const vida=m.feitas%4==0&&g.vidas<3;if(vida)g.vidas++;g.turbo=Math.min(1,g.turbo+.4);ev(g,'missao',{txt,pts,vida});m.n++;const p=MISSOES[m.n%MISSOES.length];m.base=p[3]?0:p[2](g);passoMissoes.ult=m;}}
