// A queda: a prancha se solta e vai embora com a água; o Pedro mergulha, sobe e sai nadando.
// Com tubarão: leva um susto, foge nadando em zigue-zague, corre por cima da água e termina pegando carona nele.
// Usa o boneco pronto (corpo, prancha e cordinha) sem mudar nada nele: antes de cada pose, tudo volta ao lugar.
import * as THREE from 'three';import {ATAQUE,atraso} from './fisica.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t);};
const VOO=.85,SOBE=1.45,MEIO=.42; // tempos em segundos; MEIO = altura do meio do corpo
/** cena do tubarão, em segundos: susto, fuga, corrida em cima da água, bote, carona */
export const CENA={susto:2.35,foge:2.85,corre:5.35,bote:6.35,carona:7.35};
export function criarQueda(surfista,{agua,espirra,gotas,shared,fala=()=>{},som=()=>{}}){const G=surfista.grupo,[corpo,prancha]=G.children,ossos={},casa=[corpo,prancha].map(o=>[o.position.clone(),o.quaternion.clone(),o.scale.clone()]);corpo.traverse(o=>{if(o.isBone)ossos[o.name]=o;});
 const pos=V(),cima=V(),frente=V(),lado=V(),M=new THREE.Matrix4(),pr=V(),eu=new THREE.Euler(),tub={pos:V(),dir:V(1,0,0),boca:0,on:false,so:false,rola:0,inc:0};let fora=false,ant=0,xo=0,zo=0;pos.agua=0;pos.tub=tub;
 const limpa=()=>{if(!fora)return;fora=false;[corpo,prancha].forEach((o,i)=>{o.position.copy(casa[i][0]);o.quaternion.copy(casa[i][1]);o.scale.copy(casa[i][2]);o.visible=true;});if(G.children[2])G.children[2].visible=true;};
 const gira=(n,x=0,y=0,z=0)=>ossos[n]?.quaternion.setFromEuler(eu.set(x,y,z)),reto=()=>{for(const n in ossos)ossos[n].quaternion.identity();};
 /** corpo com a cabeça para "c" e a barriga para "f" */
 const eixo=(o,c,f)=>{cima.copy(c).normalize();lado.crossVectors(cima,f).normalize();frente.crossVectors(lado,cima);return o.setFromRotationMatrix(M.makeBasis(lado,cima,frente));};
 let tr=false;const mar=(x,z)=>tr?agua(x,z,0,6.2):agua(x,z,14,19),passou=(t,a)=>ant<a&&t>=a;
 /** caminho da fuga: para a direita, em zigue-zague; antes de zero segue reto para trás */
 const trilha=(u,o)=>{const v=Math.max(0,u);return o.set(xo+4.3*u,0,zo+1.2+1.0*ss(0,1.5,u)+1.5*Math.sin(v*2.7)*ss(0,.7,v));},a1=V(),a2=V();
 /** nado de peito para baixo: braçada alternada, rolando o corpo e respirando de lado */
 function nada(T,v,x,z,dx,dz,sobe,E,t,forte=0){const a=T*v,l=Math.hypot(dx,dz)||1,w=mar(x,z),r=Math.sin(a)*.34;pos.set(x,w+(.07+.05*forte)*E+Math.sin(a*2)*.035,z);eixo(corpo.quaternion,V(dx/l,mix(.13,1.7,sobe),dz/l),V(dx/l*.3+dz/l*r,-1,dz/l*.3-dx/l*r+.01));reto();
  for(const[s,f,e]of[['L',0,1],['R',Math.PI,-1]]){const w1=(a+f)%6.283,alto=Math.max(0,-Math.cos(w1-.6));gira('uArm'+s,w1,0,e*(.10+.30*sobe+.16*alto));gira('fArm'+s,-.95*alto-.12);gira('hand'+s,-.15);const p=a*(1.9+forte*.4)+f;gira('thigh'+s,Math.sin(p)*(.26+.16*forte)*(1-sobe*.4));gira('shin'+s,.16+.20*Math.sin(p-1.1));gira('foot'+s,.75);}
  const res=ss(.55,.95,Math.sin(a*.5));gira('hips',0,-r*.35);gira('spine',-.12);gira('chest',-.14,r*.5);gira('neck',-.32);gira('head',-.50+.30*sobe,forte?Math.sin(t*5)*.25:-res*.95,0);
  if(Math.random()<.65+forte*.35)for(let i=0;i<1+forte*3;i++){const pe=Math.random()<.6+forte*.2,u=pe?-.55:.55;gotas.solta(T,x+dx/l*u*E,w+.05,z+dz/l*u*E,(Math.random()-.5)*2-dx/l*forte*3,1+Math.random()*(2+forte*3),(Math.random()-.5)*2,.4+Math.random()*.35,.05+Math.random()*(.12+.16*forte),.35);}}
 return{pos,tub,limpa,atualizar(g,p,E){const q=g.queda;tub.on=false;if(!q){ant=0;return;}fora=true;tr=!!q.tras;const lz=tr?-1:1,tb=q.tubarao,at=atraso(),t=!tb?Math.max(0,q.t-at):q.t<2.2?Math.max(0,q.t-at)*2.2/(2.2-at):q.t,T=shared.time.value;if(t<ant)ant=0;G.matrix.identity();G.matrixWorldNeedsUpdate=true;if(G.children[2])G.children[2].visible=false;
  // prancha: quica solta, cai e vai ficando para trás com a água
  const sol=ss(0,1.3,t),bx=p.x-1.2-2.3*sol-Math.max(0,t-1.2)*.8+.25*Math.sin(T*.8),bz=p.z+lz*(.2+.7*sol),ba=mar(bx,bz),h=t<.95?2.0*Math.sin(Math.PI*t/.95):.28*Math.exp(-(t-.95)*3)*Math.abs(Math.sin((t-.95)*7)),dx=mar(bx+.8,bz)-mar(bx-.8,bz),dz=mar(bx,bz+.6)-mar(bx,bz-.6),volta=1-ss(0,.95,t);
  pr.set(bx,ba+h+.04,bz);eu.set(cl(-dz/1.2,-.5,.5)*-1+Math.sin(T*2.1)*.06+volta*6.283,-.35-volta*2.6+Math.sin(T*.6)*.12-t*.10,cl(dx/1.6,-.5,.5)+Math.sin(T*1.7)*.07+volta*1.2,'YXZ');prancha.quaternion.setFromEuler(eu);prancha.position.copy(pr);prancha.scale.setScalar(E);
  // Pedro
  const xe=p.x+.9,ze=p.z+lz*2.3;corpo.visible=true;corpo.scale.setScalar(E);let meio=MEIO;
  if(t<CENA.foge){xo=xe+.5;zo=ze;}
  if(t<VOO){const k=t/VOO,a0=p.y+.42*E,a1=mar(xe,ze)-.35*E;pos.set(mix(p.x,xe,k),mix(a0,a1,k)+4*(1.7+at)*k*(1-k),mix(p.z,ze,k));const vy=a1-a0+4*(1.7+at)*(1-2*k),m=ss(.05,.65,k);reto();eixo(corpo.quaternion,V(1.1*m,mix(1,vy,m),2.3*m*1.2+.02),V(-.5,-.6,1));
   for(const[s,e,f]of[['L',1,0],['R',-1,2]]){gira('uArm'+s,mix(1.2,3.0,m)+(1-m)*Math.sin(t*22+f)*.8,0,e*(1-m)*.7);gira('fArm'+s,-(1-m)*.6);gira('thigh'+s,(1-m)*Math.sin(t*18+f*1.5)*.6);gira('shin'+s,(1-m)*.5);gira('foot'+s,.6*m);}}
  else if(t<SOBE-.25){pos.set(xe,mar(xe,ze)-2,ze);corpo.visible=false;}
  else if(!tb){ // sobe, sacode a água do cabelo e sai nadando para longe da onda
   const s=1-ss(SOBE+.25,SOBE+.8,t),u=Math.max(0,t-SOBE-.35),x=xe+1.9*u*ss(0,.8,u),z=ze+lz*.8*u*ss(0,1,u);nada(T,8.6,x,z,1.9,lz*.8,s,E,t);pos.y-=(1-ss(SOBE-.25,SOBE+.1,t))*1.9-s*.10*E;if(s>.2)gira('head',-.15,Math.sin(t*26)*.5*s,Math.sin(t*26+.6)*.12*s);}
  else if(t<CENA.foge){ // boia, olha para os lados... e pula de susto
   const j=ss(CENA.susto,CENA.susto+.10,t),k=cl((t-CENA.susto)/(CENA.foge-CENA.susto)),w=mar(xe,ze);pos.set(xe,w-.10*E+Math.sin(T*3)*.05-(1-ss(SOBE-.25,SOBE+.1,t))*1.9+4*1.25*k*(1-k)*j,ze);reto();eixo(corpo.quaternion,V(.05*Math.sin(T*3),1,.05),V(.35,0,1));
   for(const[s,e]of[['L',1],['R',-1]]){gira('uArm'+s,mix(.35+.25*Math.sin(T*5+e),2.9,j),0,e*mix(1.0,.35+.25*Math.sin(t*50),j));gira('fArm'+s,mix(-.7,-.25,j));gira('thigh'+s,mix(Math.sin(T*6+e)*.3,-.75+Math.sin(t*40+e)*.5,j));gira('shin'+s,mix(.3,1.0,j));gira('foot'+s,.3);}
   const olha=t<1.95?Math.sin(ss(1.55,1.95,t)*Math.PI)*.9:-1.15*ss(1.95,2.2,t);gira('neck');gira('head',-.12-.2*j,mix(olha,-1.0+Math.sin(t*60)*.10,j));}
  else if(t<CENA.corre){const u=t-CENA.foge;trilha(u,a1);trilha(u+.08,a2);nada(T,21,a1.x,a1.z,a2.x-a1.x,a2.z-a1.z,.10,E,t,1);if(Math.sin(t*4.2)>.55)gira('head',-.35,-1.25);}
  else if(t<CENA.bote+.12){ // corre por cima da água, com as pernas em roda
   const u=t-CENA.foge,k=ss(CENA.corre,CENA.corre+.3,t);trilha(u,a1);trilha(u+.08,a2);const X=a2.x-a1.x,Z=a2.z-a1.z,l=Math.hypot(X,Z),w=mar(a1.x,a1.z),a=T*30;pos.set(a1.x,w+(.44*k+.05)*E+Math.abs(Math.sin(a))*.12*E,a1.z);reto();eixo(corpo.quaternion,V(X/l*.42,1,Z/l*.42),V(X/l,-.25,Z/l+.35));
   for(const[s,e,f]of[['L',1,0],['R',-1,Math.PI]]){gira('thigh'+s,-.35+Math.sin(a+f)*1.15);gira('shin'+s,.75+.7*Math.cos(a+f));gira('foot'+s,.1);gira('uArm'+s,2.75+Math.sin(T*23+f)*.35,0,e*(.45+.35*Math.sin(T*27+f)));gira('fArm'+s,-.3-.3*Math.sin(T*25+f));}gira('spine',.08);gira('head',-.20,Math.sin(t*9)*.75);
   for(let i=0;i<5;i++)gotas.solta(T,a1.x-X/l*.3,w+.05,a1.z-Z/l*.3+(Math.random()-.5)*.8,-2-Math.random()*3,1.5+Math.random()*3.5,(Math.random()-.5)*3,.35+Math.random()*.35,.05+Math.random()*.22,.4);}
  else if(t<CENA.carona){corpo.visible=t<CENA.bote+.34;trilha(CENA.bote-CENA.foge,a1);const k=(t-CENA.bote-.12)/.22;pos.set(a1.x,mar(a1.x,a1.z)-k*2.4,a1.z);}
  // ---- o tubarão
  if(tb&&t>.9){tub.on=true;tub.rola=tub.inc=0;const S=CENA.bote,alt=1.55;
   if(t<CENA.foge){const u=t-CENA.foge,d=mix(15,8.6,ss(.9,CENA.foge,t));tub.pos.set(xo-d,0,zo+1.2+Math.sin(t*2.4)*1.2);tub.pos.y=mar(tub.pos.x,tub.pos.z)-mix(1.9,1.12,ss(.9,1.5,t));tub.dir.set(1,0,Math.cos(t*2.4)*.35);tub.boca=-.04;tub.so=true;}
   else if(t<S){const u=t-CENA.foge,d=mix(8.6,4.9,ss(0,1.1,u))+.45*Math.sin(u*6)-.25*ss(CENA.corre,S,t);trilha(u,a1);trilha(u-d/4.6,a2);const m=ss(.1,.7,u);tub.pos.copy(a2);tub.dir.copy(a1).sub(a2);tub.inc=.16*m+.07*Math.sin(u*13)*m;tub.pos.y=mar(a2.x,a2.z)-mix(1.12,.30,m)+Math.abs(Math.sin(u*6.5))*.22*m;const n=Math.sin(u*13);tub.boca=-.05-.62*Math.max(0,n)*m;tub.nhac=n;tub.so=false;}
   else if(t<S+1.0){const k=t-S,u=S-CENA.foge;trilha(u-4.6/4.6,a2);trilha(u+4.9/4.6,a1);const y0=mar(a2.x,a2.z)-.3,y=y0+4*3.7*k*(1-k)-k*1.4;tub.pos.set(mix(a2.x,a1.x,k),y,mix(a2.z,a1.z,k));tub.dir.set(a1.x-a2.x,4*3.7*(1-2*k)*.62,a1.z-a2.z);tub.boca=-.7*(1-ss(.45,.6,k));tub.so=false;}
   else{ // sobe de novo com o Pedro em pé nas costas
    const k=t-CENA.carona,u=S-CENA.foge+4.9/4.6;trilha(u,a1);const x=a1.x+Math.max(0,k)*3.4,z=a1.z+Math.max(0,k)*.5,w=mar(x,z),sai=ss(0,.35,k),pula=Math.sin(T*7)*.10;tub.pos.set(x,w-mix(3,.42,sai)+pula,z);tub.dir.set(1,Math.cos(T*7)*.10,.15);tub.boca=-.18-.14*Math.max(0,Math.sin(T*9));tub.so=false;tub.rola=Math.sin(T*3.2)*.10;
    if(k>=0){corpo.visible=true;pos.set(x+.12,tub.pos.y+alt*.47+.40*E,z);reto();eixo(corpo.quaternion,V(-Math.cos(T*7)*.12,1,Math.sin(T*3.2)*.12),V(.25,0,1));meio=MEIO;
     for(const[s,e]of[['L',1],['R',-1]]){gira('thigh'+s,-.55,0,e*.42);gira('shin'+s,.75);gira('foot'+s,-.2);}gira('uArmR',.2,0,-2.65+Math.sin(T*13)*.32);gira('fArmR',0,0,.25);gira('uArmL',.1,0,1.25+.2*Math.sin(T*5));gira('fArmL',0,0,.35);gira('spine',.10);gira('head',-.05,Math.sin(T*2)*.2,Math.sin(T*6)*.12);
     if(Math.random()<.9)for(let i=0;i<4;i++)gotas.solta(T,x+2.2,w+.05,z+(Math.random()-.5)*1.4,-3-Math.random()*3,1+Math.random()*2.5,(Math.random()-.5)*5,.5+Math.random()*.4,.05+Math.random()*.25,.35);}}
   if(passou(t,CENA.susto)){som('susto');espirra(xe,mar(xe,ze),ze,70,3.5);}
   if(passou(t,CENA.foge+.05))fala('Nada, Pedro, nada!');if(passou(t,CENA.corre))fala('Corre!!!');
   if(t>CENA.foge+.4&&t<S&&tub.ultN>.2&&tub.nhac<=.2)som('nhac');tub.ultN=tub.nhac;
   if(passou(t,S))espirra(tub.pos.x,mar(tub.pos.x,tub.pos.z),tub.pos.z,200,7);if(passou(t,S+.93)){trilha(S-CENA.foge+4.9/4.6,a1);espirra(a1.x,mar(a1.x,a1.z),a1.z,420,9);som('barriga');}
   if(passou(t,CENA.carona+.12)){espirra(tub.pos.x,mar(tub.pos.x,tub.pos.z),tub.pos.z,160,6);fala('Carona de tubarão!','+500');g.pontos+=500;}}
  corpo.position.copy(pos).sub(cima.set(0,meio*E,0).applyQuaternion(corpo.quaternion));
  if(passou(t,VOO))espirra(xe,mar(xe,ze),ze,260,6);if(passou(t,.95))espirra(bx,ba,bz,90,4);if(passou(t,SOBE))espirra(pos.x,pos.y,pos.z,90,3.5);ant=t;pos.agua=mar(pos.x,pos.z);}};}
