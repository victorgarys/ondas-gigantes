// Entrada na onda: o Pedro rema deitado na prancha, a onda o levanta, ele empurra o corpo com as mãos e fica em pé.
// Usa o boneco pronto, dentro do grupo da prancha: +x = bico, +y = para cima. Nada nele fica mudado depois.
import * as THREE from 'three';import {LEVANTA} from './fisica.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t);};
const MEIO=.42,DECK=.042;
export function criarRemada(surfista,{gotas,shared,som=()=>{}}){const G=surfista.grupo,corpo=G.children[0],ossos={},casa=[corpo.position.clone(),corpo.quaternion.clone()];corpo.traverse(o=>{if(o.isBone)ossos[o.name]=o;});
 const E=new THREE.Euler(),M=new THREE.Matrix4(),em={},hipE=V(),qE=new THREE.Quaternion(),c=V(),f=V(),l=V(),o=V(),hq=V();for(const n in ossos)em[n]=new THREE.Quaternion();const hips0=ossos.hips.position.clone();let fora=false,ant=0;
 const gira=(n,x=0,y=0,z=0)=>ossos[n]?.quaternion.setFromEuler(E.set(x,y,z)),reto=()=>{for(const n in ossos)ossos[n].quaternion.identity();};
 return{limpa(){if(!fora)return;fora=false;corpo.position.copy(casa[0]);corpo.quaternion.copy(casa[1]);if(G.children[2])G.children[2].visible=true;},
 atualizar(g,p,fw,up,side,esc){const r=g.remada;if(!r){ant=0;return;}fora=true;const T=shared.time.value,k=cl((r.t-r.dura)/LEVANTA),emp=ss(0,.34,k),pe=ss(.30,.88,k);if(G.children[2])G.children[2].visible=pe>.9;
  // guarda a pose em pé (agachado) que o surfista.js acabou de montar: é aonde a subida chega
  for(const n in ossos)em[n].copy(ossos[n].quaternion);hipE.copy(ossos.hips.position);qE.copy(corpo.quaternion);
  // deitado: peito erguido, olhando para a frente, braçadas alternadas por fora da prancha
  reto();ossos.hips.position.copy(hips0);const a=r.t*7.4,rola=Math.sin(a)*.10*(1-emp),inc=mix(.10,.42,emp);c.set(Math.cos(inc),Math.sin(inc),0);f.set(Math.sin(inc),-Math.cos(inc),rola).normalize();l.crossVectors(c,f).normalize();f.crossVectors(l,c);corpo.quaternion.setFromRotationMatrix(M.makeBasis(l,c,f));
  for(const[s,fase,e]of[['L',0,1],['R',Math.PI,-1]]){const w=(a+fase)%6.283,alto=Math.max(0,-Math.cos(w-1.57));
   const nada=Math.sin(w)>0?1:0;gira('uArm'+s,mix(w>4.9?w-6.283:w,-1.05,emp),0,e*mix(.42+.16*nada,.16,emp));gira('fArm'+s,mix(-.55*nada*Math.sin(w)-.15,-.30,emp));gira('hand'+s,mix(-.1,-.9,emp));const pr=a*1.5+fase;gira('thigh'+s,.10+Math.sin(pr)*.10*(1-emp)+.12*emp,0,e*.05);gira('shin'+s,.10+.16*Math.max(0,Math.sin(pr))*(1-emp));gira('foot'+s,.75);
   // cada mão que entra na água levanta respingo e faz barulho
   if(!emp&&w>3.5&&w<5.6){const u=mix(.42,-.12,(w-3.5)/2.1)*esc,z=-e*.24*esc;o.copy(p).addScaledVector(fw,u).addScaledVector(side,z).addScaledVector(up,.02);for(let i=0;i<3;i++)gotas.solta(T,o.x,o.y,o.z,-g.W*.35-Math.random()*2,1+Math.random()*2.6,(Math.random()-.5)*2.4,.35+Math.random()*.35,.03+Math.random()*.13,.4);}}
  const n=Math.floor((a+.45)/Math.PI);if(n!=ant&&!emp){ant=n;som('remada',n%2?.3:-.3);}
  gira('hips',0,-rola*.6);gira('spine',-.10-.12*emp);gira('chest',-.16-.10*emp,rola*.8);gira('neck',-.34);gira('head',-.46+.18*emp,Math.sin(r.t*1.7)*.22*(1-emp),0);
  // meio do corpo acima do convés
  o.set(-.06,DECK+.085+.10*emp,0).sub(hq.set(0,MEIO,0).applyQuaternion(corpo.quaternion));
  if(pe>0){for(const n in ossos)ossos[n].quaternion.slerp(em[n],pe);ossos.hips.position.lerp(hipE,pe);corpo.quaternion.slerp(qE,pe);o.lerp(casa[0],pe);o.y+=Math.sin(Math.PI*pe)*.07;}
  corpo.position.copy(o);}};}
