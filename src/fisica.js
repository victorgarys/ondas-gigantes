// Regras do jogo, sem nada de desenho: prancha na parede, tubo, saltos, quedas e pontos.
// Tudo no referencial da onda: ela fica parada e a água passa para -x a W m/s. x maior = ombro; x menor = espuma.
import * as THREE from 'three';
import {surf,phase,brk,tam} from './wave.js';import {novosItens,passoItens,novasMissoes,passoMissoes} from './extras.js';
const V3=()=>new THREE.Vector3(),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t);},mix=(a,b,t)=>a+(b-a)*t;
export const IDX=19,VIDAS=3;
/** tubarão: chance por queda, hora do salto e duração da cena, em segundos */
/** na onda grande a espuma demora mais a cuspir o Pedro para fora do paredão */
export const atraso=()=>Math.max(0,Math.min(.6,(tam.value-.85)*.75));
export const ATAQUE={chance:.35,salto:3.7,dura:5.2,semTubarao:3.5};
/** ponto e eixos da superfície: tx = ao longo da onda, ts = parede abaixo, up = para fora da água */
export function frameAt(x,i,o={p:V3(),tx:V3(),ts:V3(),up:V3()}){const e=.012;o.p=surf(x,i/IDX);o.s=o.p.s;const a=surf(x,i/IDX-e),b=surf(x,i/IDX+e);o.ds=(b.s-a.s)/(2*e*IDX);o.ts.subVectors(b,a).normalize();o.tx.subVectors(surf(x+.4,i/IDX),surf(x-.4,i/IDX)).normalize();o.up.crossVectors(o.ts,o.tx).normalize();return o;}
/** até onde dá para subir: na onda aberta é a crista; no tubo é a parede embaixo do teto */
export const topo=ph=>mix(6.35,11.6,ss(1.1,1.9,ph));
export function novoJogo(){return{modo:'onda',t:0,W:11,x:16,i:11.5,V:12.5,th:-.1,giroV:0,f:frameAt(16,11.5),vidas:VIDAS,pontos:0,combo:1,comboT:0,tubo:0,tuboPts:0,maxTubo:0,maxAr:0,manobras:0,ultimas:[],embalo:true,ombro:0,protege:2.5,ar:null,queda:null,turbo:.5,turboOn:false,moedas:0,estrelas:0,c:{aereo:0,giro:0,giro2:0,mortal:0,duplo:0,turbo:0},itens:novosItens(),missao:novasMissoes(),eventos:[],tempoTotal:0,esq:0,costas:false,vira:0,raio:0,mar:false};}
const ev=(g,tipo,d={})=>g.eventos.push({tipo,...d});
// repetir a mesma manobra vale cada vez menos
function premio(g,nome,base,sobe=true){const chave=nome.startsWith('Tubo')?'Tubo':nome,rep=g.ultimas.filter(n=>n==chave).length;if(chave!='Tubo'){base*=[1,.6,.35,.2,.1][Math.min(4,rep)];if(rep>2)sobe=false;}g.ultimas.push(chave);if(g.ultimas.length>5)g.ultimas.shift();
 const pts=Math.round(base*g.combo/10)*10;g.pontos+=pts;if(sobe){g.turbo=Math.min(1,g.turbo+.16);g.combo=Math.min(8,g.combo+1);g.comboT=6;g.manobras++;}ev(g,'manobra',{nome,pts});}
function cair(g,motivo){if(g.queda||g.protege>0)return false;g.turboOn=false;g.raio=0;g.queda={t:0,motivo,tubarao:g.mar&&Math.random()<ATAQUE.chance};g.costas=false;g.esq=g.vira=0;g.modo='queda';g.vidas--;g.combo=1;g.comboT=0;g.tubo=0;g.tuboPts=0;ev(g,'queda',{motivo,tubarao:g.queda.tubarao});return true;}
function renascer(g){g.modo='onda';g.queda=null;g.ar=null;g.x=16+brk.value;g.i=11.5;g.V=g.W+1.5;g.th=-.1;g.protege=2.5;ev(g,'volta');}
// voltas no ar, de meia em meia: a meia-volta só vale se parar perto dela
const voltaCerta=v=>{const f=v-Math.floor(v);return Math.floor(v)+(f<.3?0:f<.68?.5:1);};
const GAR=9.6; // gravidade no ar: mais leve que a real, para dar tempo de brincar
function decolar(g,vy,crista){vy*=Math.pow(tam.value,.32);const T=2*vy/GAR;g.turboOn=false;g.modo='ar';g.ar={t:0,T,vy,i0:g.i,i1:crista?9.6:Math.max(g.i+.3,topo(phase(g.x))+.5),giro:0,vg:0,mortal:0,vm:0,livre:false,grab:0,crista,h:0,alt:0};ev(g,'salto',{forca:vy});}
/** e = {v:-1..1 subir/descer, h:-1..1 frear/acelerar ou girar, pulo, grab} */
export function passo(g,e,dt){
 g.t+=dt;if(g.modo=='fim')return;
 g.tempoTotal+=dt;g.protege=Math.max(0,g.protege-dt);
 // a onda acelera aos poucos e o ponto de quebra vai e vem
 const rit=Math.pow(tam.value,.22),r2=rit*rit;g.W=(11+2.2*ss(10,150,g.tempoTotal))*rit; // onda maior anda mais depressa e empurra mais
 brk.value=ss(4,14,g.tempoTotal)*(5*Math.sin(g.tempoTotal*.13)+3.5*Math.sin(g.tempoTotal*.31+1));
 if(g.combo>1&&g.modo=='onda'&&!g.tubo){g.comboT-=dt;if(g.comboT<=0)g.combo=1;}
 if(g.modo=='queda'){const q=g.queda;q.t+=dt;g.V=Math.max(2,g.V-dt*9);// a onda cospe o surfista para a frente da espuma, onde dá para ver o tombo
  const xq=Math.max(g.x,brk.value-20);g.x+=(xq-g.x)*(1-Math.exp(-dt*4))-dt*1.5;g.i+=(17.6-g.i)*(1-Math.exp(-dt*3.2));frameAt(g.x,g.i,g.f);
  if(e.pulo&&q.t>1)q.t=ATAQUE.dura+1; // Pular dispensa a cena
  if(q.t>(q.tubarao?ATAQUE.dura:ATAQUE.semTubarao+atraso())){if(g.vidas<=0){g.modo='fim';ev(g,'fim');}else renascer(g);}return;}
 passoItens(g,dt,ev);passoMissoes(g,ev);
 const ph=phase(g.x);
 if(g.modo=='ar'){const a=g.ar;a.t+=dt;const k=cl(a.t/a.T);
  a.h=Math.max(0,a.vy*a.t-GAR/2*a.t*a.t);a.alt=Math.max(a.alt,a.h);g.i=mix(a.i0,a.i1,k*k*(3-2*k));
  g.x=cl(g.x+(g.V*.96-g.W)*dt,-60,46);
  // gira com ← →; ao soltar, completa sozinho até a volta inteira mais próxima, ou para na meia-volta (de costas)
  if(Math.abs(e.h)>.2)a.vg+=(e.h*8.2-a.vg)*(1-Math.exp(-dt*9));
  else{const alvo=voltaCerta((a.giro+a.vg*.12)/(2*Math.PI))*2*Math.PI;a.vg+=((alvo-a.giro)*7-a.vg)*(1-Math.exp(-dt*10));}
  a.giro+=a.vg*dt;
  // ↑ ↓ dão mortal; quem saltou segurando ↑ precisa soltar antes
  if(e.v<.2)a.livre=true;const vv=a.livre?e.v:0;if(Math.abs(vv)>.2)a.vm+=(-vv*7.6-a.vm)*(1-Math.exp(-dt*9));else{const alvo=Math.round((a.mortal+a.vm*.12)/(2*Math.PI))*2*Math.PI;a.vm+=((alvo-a.mortal)*7-a.vm)*(1-Math.exp(-dt*10));}a.mortal+=a.vm*dt;
  if(e.grab)a.grab+=dt;
  frameAt(g.x,g.i,g.f);
  if(a.t>=a.T){const voltas=voltaCerta(a.giro/(2*Math.PI)),mort=Math.round(a.mortal/(2*Math.PI)),erro=Math.max(Math.abs(a.giro-voltas*2*Math.PI),Math.abs(a.mortal-mort*2*Math.PI));g.modo='onda';g.ar=null;g.th=-.45;if(voltas%1){g.costas=!g.costas;g.vira=0;g.esq=g.costas?1:0;}
   if(erro>1.35){if(cair(g,'Pousou torto'))return;}
   ev(g,'pouso',{forca:a.vy});if(g.costas&&voltas%1)ev(g,'dica',{texto:'De costas! Segure ↑ ou ↓ para endireitar'});
   if(a.crista||voltas||mort){const n=Math.abs(voltas),q=Math.abs(mort),mn=['','Mortal','Mortal duplo','Mortal triplo'][Math.min(3,q)];if(a.crista)g.c.aereo++;if(n>=1)g.c.giro++;if(n>=2)g.c.giro2++;g.c.mortal+=q;if(n&&q)g.c.duplo++;let nome=n&&q?`${mn} + giro ${n*360}°`:q?mn:n?`Giro ${n*360}°`:a.grab>.3?'Aéreo com grab':'Aéreo';if((n||q)&&a.grab>.3)nome+=' com grab';g.maxAr=Math.max(g.maxAr,a.alt);premio(g,nome,60+a.alt*45+n*350+q*450+(n&&q?400:0)+(a.grab>.3?150:0)+(erro<.25&&n?100:0));}
   g.V=Math.max(g.V,g.W+.5)+(erro<.4?1.2:0);}
  return;}
 // ---- na água
 const f=frameAt(g.x,g.i,g.f),sl=cl(-f.ts.y),top=topo(ph),noTubo=ph>1.65&&ph<3.1&&g.i<14.9;
 // de costas (caiu do aéreo virado para a esquerda): anda um pouco menos; segurar ↑ ou ↓ endireita aos poucos
 if(g.costas){g.vira=cl(g.vira+(Math.abs(e.v)>.4?dt/.75:-dt*2.5));if(g.vira>=1){g.costas=false;g.vira=0;premio(g,'Endireitou!',120);}}g.esq=g.costas?1-ss(0,1,g.vira):0;
 const alvo=e.v*1.08,ant=g.th;g.th+=(alvo-g.th)*(1-Math.exp(-dt*(e.v?5.5:4)));g.giroV=(g.th-ant)/dt;
 const forca=mix(.5,1,ss(.2,.9,ph));
 let a=(2.9+5.7*sl)*forca*r2-.045*g.V*g.V-9.8*sl*Math.sin(g.th)*(g.th>0?.62*Math.pow(Math.max(1,tam.value),-.75):.95)*r2; // na gigante o embalo da descida dura até a crista
 a+=(e.h>0?e.h*4.6:e.h*6.8)*r2-1.3*g.esq;
 const tl=!(g.raio>0)&&!!e.turbo&&(g.turboOn?g.turbo>0:g.turbo>.12);if(tl&&!g.turboOn){g.c.turbo++;ev(g,'turbo');}if(g.raio>0){g.raio=Math.max(0,g.raio-dt);g.turboOn=true;a+=15;}else{g.turboOn=tl;if(tl){g.turbo=Math.max(0,g.turbo-dt/3);a+=9;}}
 if(noTubo&&Math.abs(e.h)<.2)a+=(g.W-.5-Math.max(0,g.tubo-3.5)*.45-g.V)*2.2; // o tubo carrega quase sozinho
 if(g.protege>0)a+=Math.max(0,g.W-g.V)*2;
 g.V=cl(g.V+a*dt,4,24*rit);
 g.x=Math.min(46,g.x+(g.V*Math.cos(g.th)-g.W)*(g.raio>0?.4:1)*dt); // no turbo da estrela a velocidade é toda, mas ele não foge da parte boa da onda
 g.i+=(-g.V*Math.sin(g.th)*.92+(e.v?0:.35*sl))/Math.max(.6,f.ds)*Math.pow(tam.value,.4)*dt; // arcade: na gigante sobe e desce mais ligeiro; na pequena, mais devagar
 if(g.i>11.3)g.embalo=true;
 if(g.i>17){g.i=17;g.th=Math.max(g.th,-.05);}
 // pulo e crista
 const sobe=g.V*Math.sin(Math.max(0,g.th));
 if(e.pulo){const perto=ss(10.5,7.5,g.i)*(ph<1.55&&g.embalo?1:0);if(ph<1.75||g.i>12.5){if(perto>.35)g.embalo=false;decolar(g,cl(4.4+perto*(2.6+sobe*.65),4,14),perto>.35);return;}}
 if(g.i<=top){g.i=top;
  if(ph<1.55&&sobe>3.6&&g.embalo){g.embalo=false;decolar(g,cl(3.4+sobe*.85,4.5,14),true);return;}
  if(g.th>.3){g.V*=.94;g.th=-.75;ev(g,'batida');if(g.embalo){g.embalo=false;premio(g,ph<1.4?'Rasgada':'Batida no lábio',110);}}
  else g.th=Math.min(g.th,0);}
 // tubo
 if(noTubo){if(!g.tubo)ev(g,'entrouTubo');g.tubo+=dt;g.tuboPts+=dt*(90+60*g.tubo)*ss(1.5,2.6,ph)*1.2;g.maxTubo=Math.max(g.maxTubo,g.tubo);}
 else if(g.tubo&&ph<1.6){if(g.tubo>.7)premio(g,`Tubo de ${g.tubo.toFixed(1).replace('.',',')} s`,150+g.tuboPts);ev(g,'saiuTubo');g.tubo=0;g.tuboPts=0;}
 // pontos por ficar perto da quebra
 g.ombro=ph<.78?g.ombro+dt:0;if(g.ombro>2.5){g.ombro=-6;ev(g,'dica',{texto:'Solte o → e volte para perto da quebra'});}
 g.pontos+=dt*8*ss(.6,1,ph)*(1+2.5*ss(.9,2,ph))*(g.V/11);
 // quedas (na onda pequena o lábio é leve e perdoa mais)
 const folga=Math.max(0,1-tam.value);
 if(ph>3.12){if(!cair(g,'A espuma te pegou'))g.x+=dt*8;}
 else if(ph>2.45+folga*.45&&g.i>15.6+folga*2.2){if(!cair(g,'O lábio caiu em cima'))g.i-=dt*6;}
}
/** piloto automático: abertura e testes */
export function piloto(g,m){m.t=(m.t||0)+1/120;const ph=phase(g.x),e={v:0,h:0,pulo:false,grab:false,turbo:g.turboOn||(g.turbo>.8&&m.plano=='desce')};if(m.plano=='tubo'||m.plano=='sai')e.turbo=false;
 if(g.modo=='ar'){const a=g.ar;const mm=(m.ciclo||0)%2;e.h=a.T>1.05&&a.t<a.T*.45&&!mm?1:0;e.v=a.T>1.2&&a.t<a.T*.45&&mm?-1:0;e.grab=a.T<=1.3;return e;}
 m.plano??='desce';m.ciclo??=0;
 if(m.plano=='desce'){e.v=-1;e.h=ph>1.4?1:.4;if(g.i>13.6)m.plano='sobe';}
 else if(m.plano=='sobe'){e.v=1;e.h=.6;const mg=1/Math.max(1,tam.value*tam.value);if(g.i<topo(ph)+.6*mg||g.i<6.35+.85*mg){m.plano=(++m.ciclo%3)?'desce':'tubo';m.d=0;}}
 else if(m.plano=='tubo'){m.d+=1/120;const y=12.9-g.i;e.v=cl(-y*.6,-1,1);e.h=ph<2?-1:ph>2.45?.6:0;if(ph>1.7)m.dentro=(m.dentro||0)+1/120;if(m.dentro>3||m.d>14){m.dentro=0;m.plano='sai';}}
 else{const y=13-g.i;e.v=cl(-y*.6,-1,1);e.h=1;if(ph<1.2)m.plano='desce';}
 return e;}
