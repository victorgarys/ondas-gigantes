// A queda: a prancha se solta e segue com a água; o Pedro mergulha, sobe, nada até ela e fica de pé de novo.
// Usa o boneco pronto do surfista.js (corpo, prancha e cordinha) sem mudar nada nele: antes de cada pose, tudo volta ao lugar.
import * as THREE from 'three';import {ATAQUE,atraso} from './fisica.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t);};
const VOO=.85,SOBE=1.45,MONTA=2.95,MEIO=.42; // tempos em segundos; MEIO = altura do meio do corpo
export function criarQueda(surfista,{agua,espirra,gotas,shared}){const G=surfista.grupo,[corpo,prancha]=G.children,ossos={},casa=[corpo,prancha].map(o=>[o.position.clone(),o.quaternion.clone(),o.scale.clone()]);corpo.traverse(o=>{if(o.isBone)ossos[o.name]=o;});
 const pos=V(),cima=V(),frente=V(),lado=V(),M=new THREE.Matrix4(),q1=new THREE.Quaternion(),q2=new THREE.Quaternion(),pr=V(),eu=new THREE.Euler();let fora=false,ant=0;pos.agua=0;
 const limpa=()=>{if(!fora)return;fora=false;[corpo,prancha].forEach((o,i)=>{o.position.copy(casa[i][0]);o.quaternion.copy(casa[i][1]);o.scale.copy(casa[i][2]);o.visible=true;});if(G.children[2])G.children[2].visible=true;};
 const gira=(n,x=0,y=0,z=0)=>ossos[n]?.quaternion.setFromEuler(eu.set(x,y,z));
 /** corpo com a cabeça para "cima" e a barriga para "frente" */
 const eixo=(o,c,f)=>{cima.copy(c).normalize();lado.crossVectors(cima,f).normalize();frente.crossVectors(lado,cima);return o.setFromRotationMatrix(M.makeBasis(lado,cima,frente));};
 return{pos,limpa,atualizar(g,p,E){const q=g.queda;if(!q){ant=0;return;}fora=true;const at=atraso(),t=!q.tubarao?Math.max(0,q.t-at):q.t<2.2?Math.max(0,q.t-at)*2.2/(2.2-at):q.t,T=shared.time.value,tb=q.tubarao;G.matrix.identity();G.matrixWorldNeedsUpdate=true;if(G.children[2])G.children[2].visible=false;
  // prancha: quica solta, cai e boia, balançando com a água
  const sol=ss(0,1.3,t),bx=p.x+3.3*sol+.25*Math.sin(T*.8),bz=p.z+.4+1.0*sol,ba=agua(bx,bz,14,19),h=t<.95?2.0*Math.sin(Math.PI*t/.95):.28*Math.exp(-(t-.95)*3)*Math.abs(Math.sin((t-.95)*7)),dx=agua(bx+.8,bz,14,19)-agua(bx-.8,bz,14,19),dz=agua(bx,bz+.6,14,19)-agua(bx,bz-.6,14,19),volta=1-ss(0,.95,t);
  pr.set(bx,ba+h+.04,bz);eu.set(cl(-dz/1.2,-.5,.5)*-1+Math.sin(T*2.1)*.06+volta*6.283,-.35+volta*2.6+Math.sin(T*.6)*.12,cl(dx/1.6,-.5,.5)+Math.sin(T*1.7)*.07+volta*1.2,'YXZ');prancha.quaternion.setFromEuler(eu);prancha.position.copy(pr);prancha.scale.setScalar(E);
  // Pedro
  const xe=p.x-1.3,ze=p.z+2.3,ch=bx-.9,cz=bz+.35;corpo.visible=true;corpo.scale.setScalar(E);const fim=tb?ATAQUE.salto+1.2:MONTA,nada=ss(SOBE+.1,fim,t);
  if(t<VOO){const k=t/VOO,x=mix(p.x,xe,k),z=mix(p.z,ze,k),a0=p.y+.42*E,a1=agua(xe,ze,14,19)-.35*E,y=mix(a0,a1,k)+4*(1.7+at)*k*(1-k);pos.set(x,y,z);const vy=a1-a0+4*(1.7+at)*(1-2*k),m=ss(.05,.65,k);cima.set(-1.3*m*1.2,mix(1,vy,m),2.3*m*1.2+.02);
   eixo(corpo.quaternion,cima.clone(),V(-.5,-.6,1));for(const s of['L','R']){gira('uArm'+s,mix(1.2,3.0,m)+(1-m)*Math.sin(t*22+(s=='L'?0:2))*.8,0,(s=='L'?1:-1)*(1-m)*.7);gira('fArm'+s);gira('hand'+s);gira('thigh'+s,(1-m)*Math.sin(t*18+(s=='L'?0:3))*.6);gira('shin'+s,(1-m)*.5);gira('foot'+s,.6*m);}for(const n of['hips','spine','chest','neck','head'])gira(n);}
  else{const x=mix(xe,ch,nada),z=mix(ze,cz,nada),w=agua(x,z,14,19),dx2=ch-xe,dz2=cz-ze,l=Math.hypot(dx2,dz2);let fundo=(1-ss(SOBE-.25,SOBE+.1,t))*1.9;if(tb)fundo+=2.4*ss(ATAQUE.salto+.08,ATAQUE.salto+.34,t);
   pos.set(x,w+.07*E-fundo+Math.sin(T*6)*.05,z);const em=1-ss(SOBE+.1,SOBE+.55,t);eixo(corpo.quaternion,V(dx2/l,mix(.16,1.6,em),dz2/l),V(dx2/l*.3,-1,dz2/l*.3+.01));corpo.visible=t>SOBE-.3&&!(tb&&t>ATAQUE.salto+.4);
   const v=tb?15:10.5,a=T*v,on=1-em*.5;for(const[s,f]of[['L',0],['R',Math.PI]]){const w1=(a+f)%6.283;gira('uArm'+s,w1,0,(s=='L'?1:-1)*(.15+.35*em));gira('fArm'+s,-.5*Math.max(0,Math.sin(w1)));gira('hand'+s);gira('thigh'+s,Math.sin(a*1.6+f)*.30*on);gira('shin'+s,.18+.18*Math.sin(a*1.6+f-1));gira('foot'+s,.7);}
   gira('hips',0,Math.sin(a)*.12);gira('spine',-.10);gira('chest',-.12,Math.sin(a)*.22);gira('neck',-.35);gira('head',-.55+.25*em,Math.sin(T*9)*.35*em);
   if(corpo.visible&&Math.random()<.75){const u=Math.random()<.5?-.42:.5;gotas.solta(T,x+dx2/l*u*E,w+.05,z+dz2/l*u*E,(Math.random()-.5)*2,1+Math.random()*2,(Math.random()-.5)*2,.4+Math.random()*.3,.05+Math.random()*.12,.35);}}
  corpo.position.copy(pos).sub(cima.set(0,MEIO*E,0).applyQuaternion(corpo.quaternion));
  // sobe na prancha e fica de pé, já na pose de surfe
  if(!tb&&t>MONTA){const k=ss(MONTA,MONTA+.42,t);q2.copy(prancha.quaternion);corpo.quaternion.slerp(q2,k);corpo.position.lerp(pr,k);corpo.position.y+=.9*Math.sin(Math.PI*k);}
  if(ant<VOO&&t>=VOO){espirra(xe,agua(xe,ze,14,19),ze,260,6);}if(ant<.95&&t>=.95)espirra(bx,ba,bz,90,4);if(ant<SOBE&&t>=SOBE)espirra(pos.x,pos.y,pos.z,90,3.5);ant=t;pos.agua=agua(pos.x,pos.z,14,19);}};}
