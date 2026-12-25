// Movimento do Pedro em cima da prancha: poses soltas, braços com peso (molas) e reação às curvas, à velocidade e aos saltos.
// Usa o mesmo boneco do surfista.js e a mesma forma de uso: { grupo, atualizar(estado, dt) }.
import * as THREE from 'three';import {buildPedro,pose,piscar,POSES} from './pedro3d.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t);};
// +x = bico da prancha (lado esquerdo dele), +z = frente do peito. a = [braço, antebraço]
const L0=POSES.linha,faz=o=>({...L0,...o});
const P0={
 linha:faz({hip:V(-.02,.300,-.045),spine:V(.10,1,.20),chest:V(.12,1,.16),aL:[V(.58,-.60,.44),V(.84,.10,.42)],aR:[V(-.80,-.46,.10),V(-.88,-.08,.40)],head:[.58,.02,-.03]}),
 tubo:faz({...POSES.tubo,aL:[V(.66,-.52,.52),V(.86,.10,.34)],aR:[V(-.80,-.30,-.04),V(-.88,.06,.28)]}),
 sobe:faz({hip:V(-.02,.262,-.04),spine:V(.08,1,.14),chest:V(.04,1,.08),aL:[V(.60,.62,.34),V(.42,1,.26)],aR:[V(-.62,.50,.24),V(-.48,1,.30)],head:[.42,-.16,0],yaw:.14}),
 solto:faz({...POSES.aereo,hip:V(-.02,.222,-.045),aL:[V(.80,.12,.40),V(.66,.62,.42)],aR:[V(-.80,.05,.24),V(-.70,.55,.40)]}),
 grab:faz({hip:V(-.03,.205,-.05),spine:V(.05,1,.46),chest:V(-.05,1,.46),neck:V(.1,1,.1),fF:.165,fB:-.165,kF:V(.6,0,1),kB:V(-.6,0,1),aL:[V(.74,.42,.34),V(.52,1,.22)],aR:[V(-.15,-1,.25),V(.05,-1,.15)],head:[.4,.1,0],yaw:.1}),
 giro:faz({hip:V(-.02,.235,-.04),spine:V(.02,1,.24),chest:V(0,1,.20),aL:[V(.34,-.58,.74),V(-.42,.16,.90)],aR:[V(-.34,-.52,.78),V(.40,.30,.86)],head:[.30,.02,0],yaw:.06}),
 grupado:faz({hip:V(-.02,.185,-.05),spine:V(.02,1,.62),chest:V(0,1,.60),neck:V(0,1,.25),aL:[V(.36,-.78,.55),V(.10,-.70,.70)],aR:[V(-.36,-.78,.55),V(-.10,-.70,.70)],head:[.15,.25,0],yaw:.05}),
 chega:faz({hip:V(-.02,.285,-.04),spine:V(.06,1,.16),chest:V(.06,1,.10),aL:[V(.86,-.05,.30),V(.80,.40,.28)],aR:[V(-.86,.02,.20),V(-.78,.48,.26)],head:[.5,.12,0],yaw:.16}),
 festa:faz({hip:V(-.02,.285,-.04),spine:V(.04,1,.06),chest:V(-.04,1,.02),aL:[V(.64,-.48,.40),V(.80,.22,.44)],aR:[V(-.66,.60,.22),V(-.34,.88,.40)],head:[.10,-.08,.10],yaw:.05}),
 queda:faz({hip:V(-.05,.3,-.03),spine:V(-.3,1,-.1),chest:V(-.35,1,-.1),aL:[V(.6,1,.3),V(.3,1,.2)],aR:[V(-.6,1,.2),V(-.4,1,.3)],head:[.2,-.2,.15],yaw:.3}),
},NOMES=Object.keys(P0),CH=Object.keys(L0);
const soma=(ps,k)=>{const a=ps[0][0][k];if(typeof a=='number')return ps.reduce((s,[p,w])=>s+p[k]*w,0);if(a.isVector3)return ps.reduce((s,[p,w])=>s.addScaledVector(p[k],w),V());return a.map((_,i)=>soma(ps.map(([p,w])=>[p[k],w]),i));};
/** valor que persegue o alvo com peso e passa um pouquinho do ponto */
class Mola{constructor(k,d){this.k=k;this.d=d;this.x=null;this.v=V();}vai(a,dt){if(!this.x)this.x=a.clone();for(let n=Math.ceil(dt/.012),h=dt/n,i=0;i<n;i++){this.v.addScaledVector(a,this.k*h).addScaledVector(this.x,-this.k*h).multiplyScalar(Math.exp(-this.d*h));this.x.addScaledVector(this.v,h);}return this.x;}}
export function criarSurfista(){const c=buildPedro(),grupo=new THREE.Group();grupo.matrixAutoUpdate=false;grupo.add(c.root,c.board);const peso=Object.fromEntries(NOMES.map((n,i)=>[n,i?0:1]));
 const br=[[90,9],[62,7],[78,8],[54,6.5]].map(a=>new Mola(...a)),corpo=new Mola(120,11),tronco=new Mola(70,9),olhar=new Mola(60,11),mola2=new Mola(150,10),torce=[0,0],zc=V(),ax=V(),ua=V(),fa=V(),q2=new THREE.Quaternion();
 // vira o braço no ombro até a dobra do cotovelo olhar para onde o antebraço vai: o cotovelo só dobra para a frente, como o de gente
 function cotovelo(B,s,n,dt){const u=B['uArm'+s],f=B['fArm'+s],h=B['hand'+s];if(!u||!f||!h)return;ax.copy(f.position).normalize().applyQuaternion(u.quaternion);fa.copy(h.position).normalize().applyQuaternion(f.quaternion).applyQuaternion(u.quaternion);zc.set(0,0,1).applyQuaternion(u.quaternion).addScaledVector(ax,-zc.dot(ax)).normalize();ua.copy(fa).addScaledVector(ax,-fa.dot(ax));const l=ua.length();let a=0;if(l>.02){ua.divideScalar(l);a=Math.atan2(ax.dot(q2v.crossVectors(zc,ua)),zc.dot(ua));a=cl(a,-1.35,1.35)*ss(.08,.45,l);}
  torce[n]+=(a-torce[n])*(1-Math.exp(-dt*12));u.quaternion.premultiply(q2.setFromAxisAngle(ax,torce[n]));ua.copy(h.position).normalize().applyQuaternion(u.quaternion);q2.setFromUnitVectors(ua,fa);f.quaternion.copy(u.quaternion).invert().multiply(q2).multiply(u.quaternion);}
 let t=0,festa=0,antesAr=false,curva=0,q=new THREE.Quaternion(),E=new THREE.Euler();
 const alvo={},q2v=V();
 return{grupo,festeja(d=1.1){festa=d;},
 atualizar({fw,up,side,pos,escala,qual,inclina=0,g},dt){t+=dt;festa=Math.max(0,festa-dt);const a=g?.ar,vel=g?ss(10,20,g.V):0;curva+=(cl((g?.giroV||0)/3,-1,1)-curva)*(1-Math.exp(-dt*7));
  // que pose vale agora
  for(const n of NOMES)alvo[n]=0;
  if(a){const k=cl(a.t/a.T),gi=ss(1.5,5,Math.abs(a.vg)),mo=ss(1.5,5,Math.abs(a.vm)),gr=a.grab>.08&&k<.8?1:0,s=1-ss(.10,.34,k),f=ss(.70,.92,k)*(1-.6*Math.max(gi,mo)),m=Math.max(0,1-s-f);alvo.sobe=s;alvo.chega=f;alvo.grupado=m*mo;alvo.grab=m*(1-mo)*gr;alvo.giro=m*(1-mo)*(1-gr)*gi;alvo.solto=m*(1-mo)*(1-gr)*(1-gi);}
  else if(qual=='tubo'||g?.remada)alvo.tubo=1;else if(qual=='queda')alvo.queda=1;else if(festa>.15&&Math.abs(curva)<.6)alvo.festa=1;else alvo.linha=1;
  let s=0;for(const n of NOMES){peso[n]+=(alvo[n]-peso[n])*(1-Math.exp(-dt*(a?14:8)));s+=peso[n];}
  const ps=NOMES.filter(n=>peso[n]>.004).map(n=>[P0[n],peso[n]/s]),P={};for(const k of CH)P[k]=soma(ps,k);
  // chegada do salto: os joelhos absorvem e os braços balançam
  if(antesAr&&!a&&g?.modo=='onda'){corpo.v.y-=1.5;br[0].v.y-=5;br[2].v.y-=5;br[1].v.y+=4;br[3].v.y+=4;}if(!antesAr&&a){corpo.v.y+=.9;}antesAr=!!a;
  const o1=Math.sin(t*1.9)*.6+Math.sin(t*3.1+1)*.4,o2=Math.sin(t*2.3+2)*.6+Math.sin(t*3.7)*.4,na=a?.35:1,c1=curva,ab=Math.abs(c1);
  // equilíbrio: um braço sobe quando o outro desce; na curva o de fora abre e o de dentro procura a água
  const[A,B]=P.aL,[C,D]=P.aR;A.y+=(.11*o1+.42*c1+.10*vel)*na;A.x+=.12*ab;B.y+=(.13*o2+.34*c1)*na;B.z+=.10*o1*na;C.y+=(-.12*o1-.30*c1+.12*vel)*na;D.y+=(-.10*o2-.24*c1)*na;D.z+=.08*o2*na;
  for(const[i,v]of[A,B,C,D].entries())v.copy(br[i].vai(v.normalize(),dt)).normalize();
  // o cotovelo nunca dobra ao contrário nem fecha demais
  for(const[u,f]of[[A,B],[C,D]]){const d=u.dot(f);if(d<-.35)f.addScaledVector(u,-.35-d).normalize();}
  P.hip.y+=.007*Math.sin(t*2.6)*na-.030*vel-.035*ab;P.hip.copy(corpo.vai(P.hip,dt));P.hip.y=Math.max(.15,P.hip.y);
  P.spine.z+=inclina*.20+.05*vel;P.spine.x+=cl(fw.y,-.6,.6)*.22+.03*o2*na;P.chest.x-=cl(fw.y,-.6,.6)*.10;
  const olha=olhar.vai(V(P.head[0]+c1*-.22+.05*o2*na,P.head[1]-cl(fw.y,-.5,.5)*.25,P.head[2]+.05*o1*na+c1*.10),dt);P.head=[olha.x,olha.y,olha.z];
  grupo.matrix.identity();grupo.matrixWorld.identity();const tinha=c.leash;pose(c,P,qual=='queda'?V(0,1,0):V(fw.y,Math.max(.25,up.y),side.y).normalize());if(!tinha)grupo.add(c.leash);piscar(c,dt);
  cotovelo(c.bones,'L',0,dt);cotovelo(c.bones,'R',1,dt);
  // o tronco torce para dentro da curva e a cabeça compensa; mãos relaxadas
  const tw=tronco.vai(V(c1*.42+(a?cl(a.vg*.05,-.35,.35):0)+.05*o1*na,0,0),dt).x,B2=c.bones;B2.chest.quaternion.premultiply(q.setFromEuler(E.set(0,tw*.65,0)));B2.head.quaternion.premultiply(q.setFromEuler(E.set(0,-tw*.65,0)));
  if(B2.handL)B2.handL.quaternion.setFromEuler(E.set(.12+.10*o2,0,-.16+.08*o1));if(B2.handR)B2.handR.quaternion.setFromEuler(E.set(.12-.10*o1,0,.16+.08*o2));
  grupo.matrix.makeBasis(fw,up,side).scale(V(escala,escala,escala)).setPosition(pos);grupo.matrixWorldNeedsUpdate=true;}};}
