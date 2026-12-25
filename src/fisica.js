// Regras do jogo, sem nada de desenho: prancha na parede, tubo, saltos, quedas e pontos.
// Tudo no referencial da onda: ela fica parada e a água passa para -x a W m/s. x maior = ombro; x menor = espuma.
import * as THREE from 'three';
import {surf,phase,brk,tam} from './wave.js';import {novosItens,passoItens,novasMissoes,passoMissoes} from './extras.js';
const V3=()=>new THREE.Vector3(),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t);},mix=(a,b,t)=>a+(b-a)*t;
export const IDX=19,VIDAS=3;
/** tubarão: chance por queda, hora do salto e duração da cena, em segundos */
/** na onda grande a espuma demora mais a cuspir o Pedro para fora do paredão */
export const atraso=()=>Math.max(0,Math.min(.6,(tam.value-.85)*.75));
export const ATAQUE={chance:.20,dura:9.1,semTubarao:3.9};
/** golfinhos: em outros 20% das quedas eles vêm brincar */
export const BRINCA={chance:.20,dura:12.7};
/** ponto e eixos da superfície: tx = ao longo da onda, ts = parede abaixo, up = para fora da água */
export function frameAt(x,i,o={p:V3(),tx:V3(),ts:V3(),up:V3()}){const e=.012;o.p=surf(x,i/IDX);o.s=o.p.s;const a=surf(x,i/IDX-e),b=surf(x,i/IDX+e);o.ds=(b.s-a.s)/(2*e*IDX);o.ts.subVectors(b,a).normalize();o.tx.subVectors(surf(x+.4,i/IDX),surf(x-.4,i/IDX)).normalize();o.up.crossVectors(o.ts,o.tx).normalize();return o;}
/** até onde dá para subir: na onda aberta é a crista; no tubo é a parede embaixo do teto */
export const topo=ph=>mix(6.35,11.6,ss(1.1,1.9,ph));
export function novoJogo(){return{modo:'onda',t:0,W:11,x:16,i:11.5,V:12.5,th:-.1,giroV:0,f:frameAt(16,11.5),vidas:VIDAS,pontos:0,combo:1,comboT:0,tubo:0,tuboPts:0,maxTubo:0,maxAr:0,manobras:0,ultimas:[],embalo:true,ombro:0,protege:2.5,ar:null,queda:null,remada:null,turbo:.5,turboOn:false,moedas:0,estrelas:0,c:{aereo:0,giro:0,giro2:0,mortal:0,duplo:0,turbo:0},itens:novosItens(),missao:novasMissoes(),eventos:[],tempoTotal:0,costas:false,segura:0,fundo:0,rola:false,rot:0,vs:0,volta:0,fecha:0,raio:0,mar:false};}
const ev=(g,tipo,d={})=>g.eventos.push({tipo,...d});
// repetir a mesma manobra vale cada vez menos
function premio(g,nome,base,sobe=true){const chave=nome.startsWith('Tubo')?'Tubo':nome,rep=g.ultimas.filter(n=>n==chave).length;if(chave!='Tubo'){base*=[1,.6,.35,.2,.1][Math.min(4,rep)];if(rep>2)sobe=false;}g.ultimas.push(chave);if(g.ultimas.length>5)g.ultimas.shift();
 const pts=Math.round(base*g.combo/10)*10;g.pontos+=pts;if(sobe){g.turbo=Math.min(1,g.turbo+.16);g.combo=Math.min(8,g.combo+1);g.comboT=6;g.manobras++;}ev(g,'manobra',{nome,pts});}
const solta=g=>{g.segura=g.fundo=g.volta=0;g.rola=false;};
function cair(g,motivo,tras=false){if(g.queda||g.protege>0)return false;g.turboOn=false;g.raio=0;g.beira=0;const sorte=!tras&&g.mar?Math.random():1;g.queda={t:0,motivo,tras,tubarao:sorte<ATAQUE.chance,golfinhos:sorte>=ATAQUE.chance&&sorte<ATAQUE.chance+BRINCA.chance};g.costas=false;solta(g);g.modo='queda';g.vidas--;g.combo=1;g.comboT=0;g.tubo=0;g.tuboPts=0;ev(g,'queda',{motivo,tubarao:g.queda.tubarao,golfinhos:g.queda.golfinhos});return true;}
function renascer(g){g.fecha=0;entrar(g,1.45);ev(g,'volta');}
/** entrada na onda: rema deitado por "dura" segundos enquanto a onda o levanta, e fica em pé em LEVANTA segundos */
export const LEVANTA=.8;const RUMO=-1.02; // rumo da entrada: na diagonal, descendo a onda
export function entrar(g,dura=2){g.modo='remada';g.queda=g.ar=null;solta(g);g.costas=false;g.turboOn=false;g.raio=0;g.tubo=g.tuboPts=0;g.remada={t:0,dura};g.x=21+brk.value;g.i=15.6;g.V=g.W;g.th=RUMO;g.giroV=0;g.protege=2.5;frameAt(g.x,g.i,g.f);}
function remar(g,e,dt){const r=g.remada;r.t+=dt;g.tempoTotal-=dt;if(e.pulo&&r.t>.45&&r.t<r.dura){r.dura=r.t;}
 const k=ss(0,1,r.t/(r.total??=r.dura)),s=cl((r.t-r.dura)/LEVANTA);if(!s){g.i=mix(15.6,9.6,k);g.x=mix(21,17,k)+brk.value;r.i=g.i;}else{if(!r.pe){r.pe=true;ev(g,'empe');}g.i=mix(r.i,Math.max(r.i,11.6),s*s);g.x-=.8*dt;}
 const th=mix(RUMO,-.80,ss(.1,1,s));g.giroV=(th-g.th)/dt*.5;g.th=th;g.V=g.W+1.5*s;frameAt(g.x,g.i,g.f);
 if(s>=1){g.modo='onda';g.remada=null;g.protege=1.6;g.embalo=true;}}
// voltas no ar, de meia em meia: a meia-volta só vale se parar perto dela
const voltaCerta=v=>{const f=v-Math.floor(v);return Math.floor(v)+(f<.3?0:f<.68?.5:1);};
const FECHA=8; // segundos de tubo antes de ele começar a fechar
const GAR=9.6; // gravidade no ar: mais leve que a real, para dar tempo de brincar
function decolar(g,vy,crista){g.costas=Math.cos(g.th)<0;solta(g);vy*=Math.pow(tam.value,.32);const T=2*vy/GAR;g.turboOn=false;g.modo='ar';g.ar={t:0,T,vy,i0:g.i,i1:crista?9.6:Math.max(g.i+.3,topo(phase(g.x))+.5),giro:0,vg:0,mortal:0,vm:0,livre:false,grab:0,crista,h:0,alt:0};ev(g,'salto',{forca:vy});}
/** o rumo reto mais próximo: 0 = com a onda (→), π = contra a espuma (←) */
const base=g=>g.costas?2*Math.PI*Math.round((g.th-Math.PI)/(2*Math.PI))+Math.PI:2*Math.PI*Math.round(g.th/(2*Math.PI));
/** e = {v:-1..1 subir/descer, h:-1..1 frear/acelerar ou girar, pulo, grab} */
export function passo(g,e,dt){
 g.t+=dt;if(g.modo=='fim')return;
 g.tempoTotal+=dt;g.protege=Math.max(0,g.protege-dt);
 // a onda acelera aos poucos e o ponto de quebra vai e vem
 const rit=Math.pow(tam.value,.22),r2=rit*rit;g.W=(11+2.2*ss(10,150,g.tempoTotal))*rit; // onda maior anda mais depressa e empurra mais
 brk.value=ss(4,14,g.tempoTotal)*(5*Math.sin(g.tempoTotal*.13)+3.5*Math.sin(g.tempoTotal*.31+1))+g.fecha;
 // ninguém mora no tubo: depois de um tempo a quebra avança e ele fecha
 if(g.modo=='onda'&&g.tubo>FECHA){if(!g.fecha)ev(g,'dica',{texto:'O tubo está fechando! Acelere com →'});g.fecha=Math.min(26,g.fecha+dt*Math.min(5,1+(g.tubo-FECHA)*.9)*(e.h>.3||g.turboOn?.12:1));}else if(g.modo!='queda')g.fecha=Math.max(0,g.fecha-dt*4);
 if(g.combo>1&&g.modo=='onda'&&!g.tubo){g.comboT-=dt;if(g.comboT<=0)g.combo=1;}
 if(g.modo=='queda'){const q=g.queda;q.t+=dt;g.V=Math.max(2,g.V-dt*9);// a onda cospe o surfista para a frente da espuma, onde dá para ver o tombo
  const xq=Math.max(g.x,brk.value-20);g.x+=(xq-g.x)*(1-Math.exp(-dt*4))-dt*1.5;g.i+=((q.tras?6-2.6/Math.max(.8,tam.value):17.6)-g.i)*(1-Math.exp(-dt*3.2));frameAt(g.x,g.i,g.f);
  if(e.pulo&&q.t>(q.golfinhos?4:1.2)&&!q.tubarao||e.pulo&&q.t>7.6)q.t=BRINCA.dura+1; // Pular dispensa a cena
  if(q.t>(q.tubarao?ATAQUE.dura:q.golfinhos?BRINCA.dura:ATAQUE.semTubarao+atraso())){if(g.vidas<=0){g.modo='fim';ev(g,'fim');}else renascer(g);}return;}
 passoItens(g,dt,ev);passoMissoes(g,ev);if(g.modo=='remada'){remar(g,e,dt);return;}
 if(g.passouArgola){g.passouArgola=false;premio(g,'Na argola!',400);}
 if(g.quica){g.quica=false;if(g.modo=='onda'){premio(g,'Quá-quá! Pulo no pato',200);g.embalo=false;decolar(g,11/Math.pow(tam.value,.32),false);return;}}
 const ph=phase(g.x);
 if(g.modo=='ar'){const a=g.ar;a.t+=dt;const k=cl(a.t/a.T);
  a.h=Math.max(0,a.vy*a.t-GAR/2*a.t*a.t);a.alt=Math.max(a.alt,a.h);g.i=mix(a.i0,a.i1,k*k*(3-2*k));
  g.x=cl(g.x+(g.costas?-g.V*.5-g.W*.4:g.V*.96-g.W)*dt,-60,46);
  // gira com ← →; ao soltar, completa sozinho até a volta inteira mais próxima, ou para na meia-volta (de costas)
  if(Math.abs(e.h)>.2)a.vg+=(e.h*8.2-a.vg)*(1-Math.exp(-dt*9));
  else{const alvo=voltaCerta((a.giro+a.vg*.12)/(2*Math.PI))*2*Math.PI;a.vg+=((alvo-a.giro)*7-a.vg)*(1-Math.exp(-dt*10));}
  a.giro+=a.vg*dt;
  // ↑ ↓ dão mortal; quem saltou segurando ↑ precisa soltar antes
  if(e.v<.2)a.livre=true;const vv=a.livre?e.v:0;if(Math.abs(vv)>.2)a.vm+=(-vv*7.6-a.vm)*(1-Math.exp(-dt*9));else{const alvo=Math.round((a.mortal+a.vm*.12)/(2*Math.PI))*2*Math.PI;a.vm+=((alvo-a.mortal)*7-a.vm)*(1-Math.exp(-dt*10));}a.mortal+=a.vm*dt;
  if(e.grab)a.grab+=dt;
  frameAt(g.x,g.i,g.f);
  if(a.t>=a.T){const voltas=voltaCerta(a.giro/(2*Math.PI)),mort=Math.round(a.mortal/(2*Math.PI)),erro=Math.max(Math.abs(a.giro-voltas*2*Math.PI),Math.abs(a.mortal-mort*2*Math.PI));g.modo='onda';g.ar=null;if(voltas%1)g.costas=!g.costas;g.th=g.costas?Math.PI+.45:-.45;
   if(erro>1.35){if(cair(g,'Pousou torto'))return;}
   ev(g,'pouso',{forca:a.vy});if(g.costas&&voltas%1)ev(g,'dica',{texto:'Contra a espuma! Segure ↑ ou ↓ para voltar'});
   if(a.crista||voltas||mort){const n=Math.abs(voltas),q=Math.abs(mort),mn=['','Mortal','Mortal duplo','Mortal triplo'][Math.min(3,q)];if(a.crista)g.c.aereo++;if(n>=1)g.c.giro++;if(n>=2)g.c.giro2++;g.c.mortal+=q;if(n&&q)g.c.duplo++;let nome=n&&q?`${mn} + giro ${n*360}°`:q?mn:n?`Giro ${n*360}°`:a.grab>.3?'Aéreo com grab':'Aéreo';if((n||q)&&a.grab>.3)nome+=' com grab';g.maxAr=Math.max(g.maxAr,a.alt);premio(g,nome,60+a.alt*45+n*350+q*450+(n&&q?400:0)+(a.grab>.3?150:0)+(erro<.25&&n?100:0));}
   g.V=Math.max(g.V,g.W+.5)+(erro<.4?1.2:0);}
  return;}
 // ---- na água
 const f=frameAt(g.x,g.i,g.f),sl=cl(-f.ts.y),top=topo(ph),noTubo=ph>1.65&&ph<3.1&&g.i<14.9;
 // direção: ↑ ↓ sobem e descem; segurando, ele dá a volta inteira e pode andar para a esquerda, contra a espuma
 g.costas=Math.cos(g.th)<0;const ant=g.th,vs=Math.abs(e.v)>.4?Math.sign(e.v):0;
 if(vs!=g.vs||!vs){g.vs=vs;solta(g);if(vs)g.rot=g.costas?-vs:vs;}
 if(vs){g.segura+=dt;g.fundo=vs<0&&g.i>15.4?g.fundo+dt:0;if(!g.rola&&!e.reto&&!(vs>0&&!g.embalo&&ph<1.6&&g.i<top+3)&&(g.segura>(g.costas?.4:1.15*Math.pow(tam.value,.4))||g.fundo>.35))g.rola=true;}
 if(g.rola){g.th+=g.rot*3.3*dt;const v0=g.volta;g.volta+=3.3*dt;if(v0<2.4&&g.volta>=2.4&&g.costas)premio(g,'Virada',130);if(v0<4.7&&g.volta>=4.7)premio(g,'Volta 360° na onda',320);}
 else{const alvo=base(g)+(g.costas?-1:1)*e.v*1.08;g.th+=(alvo-g.th)*(1-Math.exp(-dt*(e.v?5.5:4)));}
 g.giroV=(g.th-ant)/dt;
 const forca=mix(.5,1,ss(.2,.9,ph));
 let a=(2.9+5.7*sl)*forca*r2-.045*g.V*g.V-9.8*sl*Math.sin(g.th)*(g.th>0?.62*Math.pow(Math.max(1,tam.value),-.75):.95)*r2; // na gigante o embalo da descida dura até a crista
 const hh=g.costas?-e.h:e.h;a+=(hh>0?hh*4.6:hh*6.8)*r2;if(g.costas)a-=Math.max(0,g.V-8.5)*2.5;
 const tl=!(g.raio>0)&&!!e.turbo&&(g.turboOn?g.turbo>0:g.turbo>.12);if(tl&&!g.turboOn){g.c.turbo++;ev(g,'turbo');}if(g.raio>0){g.raio=Math.max(0,g.raio-dt);g.turboOn=true;a+=15;}else{g.turboOn=tl;if(tl){g.turbo=Math.max(0,g.turbo-dt/3);a+=9;}}
 if(noTubo&&!g.costas&&Math.abs(e.h)<.2)a+=(g.W-.5-Math.max(0,g.tubo-3.5)*.45-g.V)*2.2; // o tubo carrega quase sozinho
 if(g.protege>0)a+=Math.max(0,g.W-g.V)*2;
 g.V=cl(g.V+a*dt,4,24*rit);
 g.x=Math.min(46,g.x+(g.V*Math.cos(g.th)-g.W*(1+.6*Math.min(0,Math.cos(g.th))))*(g.raio>0?.4:1)*dt); // no turbo da estrela a velocidade é toda, mas ele não foge da parte boa da onda
 g.i+=(-g.V*Math.sin(g.th)*.92+(e.v?0:.35*sl))/Math.max(.6,f.ds)*Math.pow(tam.value,.4)*dt; // arcade: na gigante sobe e desce mais ligeiro; na pequena, mais devagar
 if(g.i>11.3)g.embalo=true;
 if(g.i>17){g.i=17;if(!g.rola&&Math.sin(g.th)<-.05)g.th=base(g)+(g.costas?.05:-.05);}
 // pulo e crista
 const sobe=g.V*Math.sin(Math.max(0,g.th));
 if(e.pulo){const perto=ss(10.5,7.5,g.i)*(ph<1.55&&g.embalo?1:0);if(ph<1.75||g.i>12.5){if(perto>.35)g.embalo=false;decolar(g,cl(4.4+perto*(2.6+sobe*.65),4,14),perto>.35);return;}}
 // insistir para cima na crista, sem embalo para saltar: ele se equilibra um instante no topo e passa para trás da onda
 const teima=e.v>.4&&!e.reto&&!g.rola&&!g.embalo&&ph<1.6&&g.i<=top+.15;
 if(teima){g.i+=(5.9-g.i)*(1-Math.exp(-dt*14));g.beira=(g.beira||0)+dt;g.segura=0;g.th=base(g)+(g.costas?-1:1)*.25;if(g.beira>.12&&g.beira-dt<=.12)ev(g,'dica',{texto:'Cuidado! Solte ↑ ou vai cair para trás'});if(g.beira>.85&&cair(g,'Passou para trás da onda',true))return;return;}
 g.beira=Math.max(0,(g.beira||0)-dt*2);
 if(g.i<=top){g.i=top;
  if(ph<1.55&&sobe>3.6&&g.embalo){g.embalo=false;decolar(g,cl(3.4+sobe*.85,4.5,14),true);return;}
  if(Math.sin(g.th)>.3){g.V*=g.rola?1:.94;if(e.v>.4&&!e.reto&&ph<1.65){if(!g.rola){g.rola=true;g.rot=g.costas?-1:1;}}else if(!g.rola)g.th=base(g)+(g.costas?.75:-.75);ev(g,'batida');if(g.embalo){g.embalo=false;premio(g,ph<1.4?'Rasgada':'Batida no lábio',110);}}
  else if(!g.rola)g.th=g.costas?Math.max(g.th,base(g)):Math.min(g.th,base(g));}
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
export function piloto(g,m){m.t=(m.t||0)+1/120;const ph=phase(g.x),e={reto:true,v:0,h:0,pulo:false,grab:false,turbo:g.turboOn||(g.turbo>.8&&m.plano=='desce')};if(m.plano=='tubo'||m.plano=='sai')e.turbo=false;
 if(g.modo=='ar'){const a=g.ar;const mm=(m.ciclo||0)%2;e.h=a.T>1.05&&a.t<a.T*.45&&!mm?1:0;e.v=a.T>1.2&&a.t<a.T*.45&&mm?-1:0;e.grab=a.T<=1.3;return e;}
 m.plano??='desce';m.ciclo??=0;
 if(m.plano=='desce'){e.v=-1;e.h=ph>1.4?1:.4;if(g.i>13.6)m.plano='sobe';}
 else if(m.plano=='sobe'){e.v=1;e.h=.6;const mg=1/Math.max(1,tam.value*tam.value);if(g.i<topo(ph)+.6*mg||g.i<6.35+.85*mg){m.plano=(++m.ciclo%3)?'desce':'tubo';m.d=0;}}
 else if(m.plano=='tubo'){m.d+=1/120;const y=12.9-g.i;e.v=cl(-y*.6,-1,1);e.h=ph<2?-1:ph>2.45?.6:0;if(ph>1.7)m.dentro=(m.dentro||0)+1/120;if(m.dentro>3||m.d>14){m.dentro=0;m.plano='sai';}}
 else{const y=13-g.i;e.v=cl(-y*.6,-1,1);e.h=1;if(ph<1.2)m.plano='desce';}
 return e;}
