// Pedrinho, conforme a ficha oficial: ~95 cm, cabeça grande, regata amarela com onda, bermuda listrada, cordinha.
// Olha para +z; lado esquerdo dele = +x. Malha gerada por SDF + pesos de pele num esqueleto simples.
import * as THREE from 'three';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),{min,max,abs,sqrt,hypot,sin,cos,PI,exp}=Math;
const clamp=(x,a=0,b=1)=>max(a,min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
export const J={hips:[0,.36,0],spine:[0,.43,0],chest:[0,.52,0],neck:[0,.622,-.006],head:[0,.662,-.004]};
const PAR={hips:null,spine:'hips',chest:'spine',neck:'chest',head:'neck'};
for(const [s,q] of[['L',1],['R',-1]]){J['uArm'+s]=[.1*q,.583,-.004];J['fArm'+s]=[.143*q,.476,0];J['hand'+s]=[.168*q,.378,.014];J['thigh'+s]=[.052*q,.335,0];J['shin'+s]=[.058*q,.19,.006];J['foot'+s]=[.06*q,.05,-.008];
 Object.assign(PAR,{['uArm'+s]:'chest',['fArm'+s]:'uArm'+s,['hand'+s]:'fArm'+s,['thigh'+s]:'hips',['shin'+s]:'thigh'+s,['foot'+s]:'shin'+s});}
const NAMES=Object.keys(J),END={hips:[0,.40,0],spine:J.chest,chest:[0,.60,0],neck:J.head,head:[0,.85,0]};
for(const [s,q] of[['L',1],['R',-1]]){END['uArm'+s]=J['fArm'+s];END['fArm'+s]=J['hand'+s];END['hand'+s]=[.185*q,.31,.02];END['thigh'+s]=J['shin'+s];END['shin'+s]=J['foot'+s];END['foot'+s]=[.066*q,.02,.07];}
// ---- primitivas
const smin=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25;},smax=(a,b,k)=>-smin(-a,-b,k);
const ell=(c,r)=>(x,y,z)=>{const a=(x-c[0])/r[0],b=(y-c[1])/r[1],d=(z-c[2])/r[2],k0=hypot(a,b,d),k1=hypot(a/r[0],b/r[1],d/r[2]);return k1<1e-6?-min(...r):k0*(k0-1)/k1;};
const sph=(c,r)=>(x,y,z)=>hypot(x-c[0],y-c[1],z-c[2])-r;
const cap=(a,b,r1,r2=r1)=>{const u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2],l=u*u+v*v+w*w;return(x,y,z)=>{const p=x-a[0],q=y-a[1],r=z-a[2],t=clamp((p*u+q*v+r*w)/l);return hypot(p-u*t,q-v*t,r-w*t)-mix(r1,r2,t);};};
const U=list=>(x,y,z)=>{let d=9;for(const [f,k] of list)d=smin(d,f(x,y,z),k);return d;};
// ---- surface nets
function net(f,lo,hi,s){const X=Math.ceil((hi[0]-lo[0])/s),Y=Math.ceil((hi[1]-lo[1])/s),Z=Math.ceil((hi[2]-lo[2])/s),A=new Float32Array(X*Y*Z).fill(1),K=8,px=i=>lo[0]+i*s,py=j=>lo[1]+j*s,pz=k=>lo[2]+k*s;
 for(let k=0;k<Z;k+=K)for(let j=0;j<Y;j+=K)for(let i=0;i<X;i+=K){const d=f(px(i+K/2),py(j+K/2),pz(k+K/2)),far=abs(d)>s*K*1.25;for(let c=k;c<min(Z,k+K);c++)for(let b=j;b<min(Y,j+K);b++)for(let a=i;a<min(X,i+K);a++)A[(c*Y+b)*X+a]=far?d:f(px(a),py(b),pz(c));}
 const id=new Int32Array(X*Y*Z).fill(-1),pos=[],nor=[],ix=[];
 for(let k=0;k<Z-1;k++)for(let j=0;j<Y-1;j++)for(let i=0;i<X-1;i++){const o=(k*Y+j)*X+i;let c=0,x=0,y=0,z=0;const s0=A[o]<0;if(s0==A[o+1]<0&&s0==A[o+X]<0&&s0==A[o+X+1]<0&&s0==A[o+X*Y]<0&&s0==A[o+X*Y+1]<0&&s0==A[o+X*Y+X]<0&&s0==A[o+X*Y+X+1]<0)continue;
  const E=(a,b,g,a2,b2,g2)=>{const p=A[o+a+b*X+g*X*Y],r=A[o+a2+b2*X+g2*X*Y];if(p<0!==r<0){const t=p/(p-r);x+=a+(a2-a)*t;y+=b+(b2-b)*t;z+=g+(g2-g)*t;c++;}};
  for(let a=0;a<2;a++)for(let e=0;e<2;e++){E(0,a,e,1,a,e);E(a,0,e,a,1,e);E(a,e,0,a,e,1);}
  x=px(i+x/c);y=py(j+y/c);z=pz(k+z/c);id[o]=pos.length/3;pos.push(x,y,z);const h=s*.45,n=V(f(x+h,y,z)-f(x-h,y,z),f(x,y+h,z)-f(x,y-h,z),f(x,y,z+h)-f(x,y,z-h)).normalize();nor.push(n.x,n.y,n.z);}
 const q=(a,b,c,d,w)=>{if(min(a,b,c,d)<0)return;w?ix.push(a,b,c,a,c,d):ix.push(a,c,b,a,d,c);};
 for(let k=1;k<Z-1;k++)for(let j=1;j<Y-1;j++)for(let i=1;i<X-1;i++){const o=(k*Y+j)*X+i,v=A[o]<0,XY=X*Y;if(v!==A[o+1]<0)q(id[o-X-XY],id[o-XY],id[o],id[o-X],v);if(v!==A[o+X]<0)q(id[o-1-XY],id[o-1],id[o],id[o-XY],v);if(v!==A[o+XY]<0)q(id[o-1-X],id[o-X],id[o],id[o-1],v);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setIndex(ix);return g;}
// ---- corpo
const EX=.0385,EY=.775,EZ=.0735,ER=.0262;
const MW=.031,mU=x=>.7135+7*x*x,mL=x=>.6975+15*x*x+9000*x**4;
const head=(()=>{const base=U([[ell([0,.80,-.008],[.109,.113,.113]),.01],[ell([0,.735,.012],[.092,.074,.088]),.06],[sph([.046,.732,.052],.040),.04],[sph([-.046,.732,.052],.040),.04],[ell([0,.688,.050],[.046,.028,.040]),.05],[cap([0,.786,.098],[0,.752,.108],.007,.011),.022],[sph([0,.745,.1105],.0125),.01],[sph([.0115,.7435,.105],.0088),.008],[sph([-.0115,.7435,.105],.0088),.008],
  [ell([.111,.764,-.004],[.016,.033,.024]),.012],[ell([-.111,.764,-.004],[.016,.033,.024]),.012]]);
 const lid=[1,-1].map(q=>sph([EX*q,EY,EZ],ER+.0032)),op=[1,-1].map(q=>ell([EX*q,EY-.0005,EZ+.03],[.0204,.0156,.032])),eb=[1,-1].map(q=>sph([EX*q,EY,EZ],ER+.0004)),ear=[1,-1].map(q=>ell([.126*q,.766,.002],[.007,.019,.012]));
 const lips=[cap([-.027,.7195,.0895],[0,.7150,.0975],.002,.0040),cap([.027,.7195,.0895],[0,.7150,.0975],.002,.0040),cap([-.017,.7010,.088],[0,.6955,.0935],.0025,.0045),cap([.017,.7010,.088],[0,.6955,.0935],.0025,.0045)];
 return(x,y,z)=>{let d=base(x,y,z);if(z>.03&&y<.85&&y>.66){for(const l of lips)d=smin(d,l(x,y,z),.009);for(let i=0;i<2;i++){d=smin(d,lid[i](x,y,z),.016);d=smax(d,-op[i](x,y,z),.003);d=max(d,-eb[i](x,y,z));}
  const m=max((mL(x)-y)*.75,(y-mU(x))*.9,.07-z);d=smax(d,-m,.004);}for(const e of ear)d=smax(d,-e(x,y,z),.006);return d;};})();
const skin=(()=>{const l=[[ell([0,.52,-.002],[.083,.10,.058]),.02],[ell([0,.42,.006],[.076,.085,.054]),.05],[cap([0,.59,-.006],[0,.68,-.006],.037,.036),.04]];
 for(const [s,q] of[['L',1],['R',-1]]){const a=J['uArm'+s],b=J['fArm'+s],h=J['hand'+s],t=J['thigh'+s],k=J['shin'+s],f=J['foot'+s];
  l.push([cap(a,b,.0345,.029),.03],[cap(b,[mix(b[0],h[0],.35),mix(b[1],h[1],.35),.004],.029,.0295),.03],[cap([mix(b[0],h[0],.35),mix(b[1],h[1],.35),.004],h,.0295,.0205),.03]);
  l.push([cap([h[0]+.003*q,h[1]-.012,h[2]],[h[0]+.007*q,h[1]-.034,h[2]+.002],.0195,.0185),.012]);
  for(let i=0;i<4;i++){const z=h[2]-.017+i*.0122,L=[.024,.031,.033,.028][i];l.push([cap([h[0]+.008*q,h[1]-.044,z],[h[0]+.007*q,h[1]-.046-L,z+(i-1.5)*.002],.0078,.0066),.005]);}
  l.push([cap([h[0]-.001*q,h[1]-.014,h[2]+.017],[h[0]-.004*q,h[1]-.043,h[2]+.034],.0095,.0075),.008]);
  l.push([cap(t,k,.047,.038),.04],[cap(k,[mix(k[0],f[0],.35),mix(k[1],f[1],.35),-.004],.038,.0385),.035],[cap([mix(k[0],f[0],.35),mix(k[1],f[1],.35),-.004],[f[0],f[1]-.005,f[2]],.0385,.0275),.035],[sph([k[0],k[1]+.002,.02],.022),.035]);
  l.push([ell([f[0]+.003*q,.025,.026],[.031,.024,.055]),.02],[sph([f[0],.024,-.016],.025),.02]);
  for(let i=0;i<5;i++)l.push([sph([f[0]+q*(-.019+i*.0105),.0135,.082-i*i*.0016-i*.001],[.0125,.0092,.0086,.0082,.0076][i]),.005]);}
 const b=U(l);return(x,y,z)=>{let d=max(b(x,y,z),-y);if(y>.6)d=smin(d,head(x,y,z),.018);return d;};})();
// regata
const shirtOut=U([[ell([0,.525,-.001],[.1,.105,.071]),.02],[ell([0,.43,.006],[.101,.10,.077]),.06],[cap([.07,.592,-.004],[.05,.6,-.004],.03),.03],[cap([-.07,.592,-.004],[-.05,.6,-.004],.03),.03]]);
const hole=[ell([0,.645,.022],[.058,.052,.075]),ell([.132,.575,0],[.047,.052,.07]),ell([-.132,.575,0],[.047,.052,.07])];
const cut=(x,y,z)=>max(...hole.map(h=>-h(x,y,z)));
const shirt=(x,y,z)=>{const d=shirtOut(x,y,z);const fold=.0016*sin(x*95+y*30)*clamp((.47-y)*9);let r=max(d+fold,-(d+.0085));r=smax(r,cut(x,y,z),.004);return max(r,.368+.004*sin(x*40)-y);};
// bermuda
const shortsOut=U([[ell([0,.375,.003],[.097,.066,.077]),.02],[cap([.05,.35,.002],[.062,.235,.004],.058,.061),.02],[cap([-.05,.35,.002],[-.062,.235,.004],.058,.061),.02]]);
const shorts=(x,y,z)=>{const d=shortsOut(x,y,z)+.0012*sin(x*120+z*60);return max(smax(max(d,-(d+.008)),.244-y,.003),y-.405);};
// ---- pesos
const P3=k=>V(...k),SEG=NAMES.map(n=>[P3(J[n]),P3(END[n])]);
const RAD={hips:.07,spine:.075,chest:.075,neck:.035,head:.1};
function weights(g,only){const p=g.attributes.position,I=[],W=[],a=V(),q=V();
 for(let i=0;i<p.count;i++){a.fromBufferAttribute(p,i);let c=[];NAMES.forEach((n,b)=>{if(only&&!only.includes(n.replace(/[LR]$/,'')))return;const s=n.at(-1);if((s=='L'&&a.x<-.004)||(s=='R'&&a.x>.004))if(n!='L')return;
   const [u,v]=SEG[b];q.copy(v).sub(u);const t=clamp(a.clone().sub(u).dot(q)/q.lengthSq());const d=a.distanceTo(u.clone().addScaledVector(q,t))-(RAD[n]||.03);c.push([b,d]);});
  if(a.y>.675&&!only)c=[[NAMES.indexOf('head'),0]];c.sort((x,y)=>x[1]-y[1]);c=c.slice(0,4);const m=c[0][1];let s=0;c=c.map(([b,d])=>{const w=exp(-(d-m)/.0105);s+=w;return[b,w];});while(c.length<4)c.push([0,0]);for(const [b,w] of c){I.push(b);W.push(w/s);}}
 g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(I,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(W,4));}
// ---- pintura
const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;};
const SK='#eeb08a';
const faceTex=()=>canvas(2048,2048,(g,W)=>{const X=x=>(x+.15)/.3*W,Y=y=>(.92-y)/.3*W,S=s=>s/.3*W;g.fillStyle=SK;g.fillRect(0,0,W,W);
 const blob=(x,y,r,c,a)=>{const q=g.createRadialGradient(X(x),Y(y),0,X(x),Y(y),S(r));q.addColorStop(0,c+a);q.addColorStop(1,c+'0)');g.fillStyle=q;g.fillRect(0,0,W,W);};
 for(const q of[1,-1]){blob(.055*q,.735,.036,'rgba(232,105,80,','.36)');blob(EX*q,EY+.01,.036,'rgba(190,105,75,','.28)');blob(.0055*q,.7365,.0038,'rgba(130,55,35,','.7)');
  // sobrancelhas em fios
  g.lineCap='round';for(let i=0;i<150;i++){const t=i/149,x=(.019+t*.045)*q,y=.8145+.0085*sin(t*2.5)-.004*t+(((i*7919)%13)/13-.5)*.0042*(1-t*.6);g.strokeStyle=`rgba(${92+i%4*10},${54+i%3*7},28,.55)`;g.lineWidth=S(.0011);g.beginPath();g.moveTo(X(x),Y(y-.0018));g.lineTo(X(x+.0055*q),Y(y+.0026*(1-t*1.4)));g.stroke();}
  // linha dos cílios
  g.strokeStyle='rgba(58,28,16,.95)';g.lineWidth=S(.0031);g.beginPath();for(let i=0;i<=24;i++){const a=PI*(.03+.94*i/24),x=EX*q+cos(a)*.0200,y=EY+.0005+sin(a)*.0150;i?g.lineTo(X(x),Y(y)):g.moveTo(X(x),Y(y));}g.stroke();
  g.strokeStyle='rgba(150,75,50,.5)';g.lineWidth=S(.0014);g.beginPath();for(let i=0;i<=24;i++){const a=PI*(1.05+.9*i/24),x=EX*q+cos(a)*.0200,y=EY-.0005+sin(a)*.0154;i?g.lineTo(X(x),Y(y)):g.moveTo(X(x),Y(y));}g.stroke();}
 blob(0,.746,.017,'rgba(225,105,80,','.32)');blob(0,.674,.022,'rgba(225,120,95,','.2)');
 // boca
 const path=o=>{g.beginPath();for(let i=0;i<=30;i++){const x=-MW+2*MW*i/30;g[i?'lineTo':'moveTo'](X(x),Y(mU(x)+o));}for(let i=30;i>=0;i--){const x=-MW+2*MW*i/30;g.lineTo(X(x),Y(mL(x)-o));}g.closePath();};
 g.filter='blur(5px)';path(.005);g.fillStyle='rgba(205,84,76,.85)';g.fill();g.filter='blur(1.5px)';path(.0003);g.fillStyle='#4a0f12';g.fill();g.filter='none';});
const shirtTex=()=>canvas(1024,1024,(g,W)=>{g.fillStyle='#f4a81a';g.fillRect(0,0,W,W);g.globalAlpha=.05;for(let i=0;i<W;i+=4){g.fillStyle=i%8?'#fff':'#a86c00';g.fillRect(i,0,2,W);g.fillRect(0,i,W,2);}g.globalAlpha=1;
 // onda do peito: crista enrolada
 g.save();g.translate(W*.5,W*.44);g.scale(1.32,1.32);g.fillStyle='#1763b5';g.beginPath();g.moveTo(-128,72);g.bezierCurveTo(-70,62,-72,-78,30,-84);g.bezierCurveTo(82,-86,106,-44,92,-12);g.bezierCurveTo(84,-38,58,-48,36,-36);g.bezierCurveTo(4,-18,14,34,64,48);g.bezierCurveTo(86,54,108,52,128,44);g.bezierCurveTo(96,84,30,88,-20,76);g.bezierCurveTo(-60,68,-96,72,-128,72);g.fill();
 g.strokeStyle='#f3b71b';g.lineWidth=9;g.lineCap='round';g.beginPath();g.moveTo(-52,56);g.bezierCurveTo(-34,10,-30,-46,34,-60);g.stroke();g.beginPath();g.moveTo(-14,62);g.bezierCurveTo(-18,20,-14,-20,14,-38);g.stroke();
 g.fillStyle='#1763b5';for(const [x,y,r] of[[72,-4,11],[52,4,7],[104,6,7]]){g.beginPath();g.arc(x,y,r,0,7);g.fill();}g.restore();});
const shortsTex=()=>canvas(64,1024,(g,w,h)=>{for(const [a,b,c] of[[0,.30,'#1c56a8'],[.30,.38,'#2c8a55'],[.38,.50,'#f6f1e6'],[.50,.63,'#e2502f'],[.63,.74,'#f6f1e6'],[.74,.88,'#2460b4'],[.88,1,'#f2b632']]){g.fillStyle=c;g.fillRect(0,a*h,w,(b-a)*h+1);}});
const boardTex=()=>canvas(2048,512,(g,W,H)=>{let q=g.createLinearGradient(0,0,W,0);q.addColorStop(0,'#c81e1e');q.addColorStop(.5,'#ef5a1f');q.addColorStop(1,'#d92a1c');g.fillStyle=q;g.fillRect(0,0,W,H);
 g.fillStyle='#ffc928';g.beginPath();g.moveTo(0,H*.55);g.bezierCurveTo(W*.2,H*.1,W*.35,H*1.15,W*.6,H*.62);g.bezierCurveTo(W*.7,H*.4,W*.66,H*.12,W*.58,H*.2);g.bezierCurveTo(W*.52,H*.28,W*.57,H*.46,W*.61,H*.38);g.bezierCurveTo(W*.60,H*.62,W*.47,H*.48,W*.50,H*.2);g.bezierCurveTo(W*.55,-H*.1,W*.78,-H*.02,W*.76,H*.45);g.bezierCurveTo(W*.74,H*1.05,W*.4,H*1.2,0,H*.95);g.fill();
 g.strokeStyle='rgba(255,244,214,.9)';g.lineWidth=7;g.beginPath();g.moveTo(0,H/2);g.lineTo(W,H/2);g.stroke();
 g.fillStyle='rgba(40,40,48,.88)';for(let i=0;i<3;i++)g.fillRect(W*(.07+i*.055),H*.24,W*.048,H*.52);});
const eyeTex=()=>canvas(512,512,(g,W)=>{const c=W/2;g.fillStyle='#fbf7f2';g.fillRect(0,0,W,W);let q=g.createLinearGradient(0,W*.15,0,W*.5);q.addColorStop(0,'rgba(90,60,50,.55)');q.addColorStop(1,'rgba(90,60,50,0)');
 const R=W*.335;let r=g.createRadialGradient(c,c+R*.35,R*.1,c,c,R);r.addColorStop(0,'#8a4a1e');r.addColorStop(.7,'#4d2510');r.addColorStop(1,'#220e06');g.fillStyle=r;g.beginPath();g.arc(c,c,R,0,7);g.fill();g.fillStyle='#0b0504';g.beginPath();g.arc(c,c,R*.5,0,7);g.fill();g.fillStyle=q;g.fillRect(0,0,W,W);
 g.fillStyle='#fff';g.beginPath();g.arc(c+R*.34,c-R*.38,R*.23,0,7);g.fill();g.globalAlpha=.6;g.beginPath();g.arc(c-R*.36,c+R*.42,R*.12,0,7);g.fill();});
// ---- cabelo em mechas
let sd=11;const R=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;};
function hair(){const pos=[],col=[],ix=[],C=V(0,.80,-.01),A=[.118,.126,.124];const c0=new THREE.Color('#4f2d15'),c1=new THREE.Color('#8a5730'),c2=new THREE.Color('#d09a5c'),c=new THREE.Color(),uv=[];
 const on=(th,ph,l)=>{const s=sin(th);return V(C.x+(A[0]+l)*s*sin(ph),C.y+(A[1]+l)*cos(th),C.z+(A[2]+l)*s*cos(ph));}; // ph=0 frente
 const lim=ph=>{const a=abs(ph);return a<.75?1.33-.20*ph:a<1.2?mix(1.33-.20*ph,1.70,(a-.75)/.45):a<1.8?1.60:mix(1.85,2.28,clamp((a-1.8)/.7));};
 const lock=(p0,t0,ph,t1,w,lift,tone,sw,flip)=>{const M=16,K=8,b=pos.length/3;const pts=[];for(let i=0;i<=M;i++){const t=i/M,th=mix(t0,t1,t),p=mix(p0,ph,Math.pow(t,.65))+sw*t*t;pts.push(on(th,p,lift*(1-.35*t)+flip*Math.pow(t,3)+.004*sin(t*5+tone*9)));}
  for(let i=0;i<=M;i++){const t=i/M,d=pts[min(M,i+1)].clone().sub(pts[max(0,i-1)]).normalize(),n=pts[i].clone().sub(C).normalize(),s=V().crossVectors(d,n).normalize(),u=V().crossVectors(s,d);const ww=w*Math.pow(sin(PI*min(.985,.16+t*.84)),.75);
   for(let k=0;k<K;k++){const a=k/K*2*PI,e=pts[i].clone().addScaledVector(s,cos(a)*ww).addScaledVector(u,sin(a)*ww*.38);pos.push(e.x,e.y,e.z);uv.push(abs(k/K*2-1)+tone*3.7,t*.8+tone);c.copy(c0).lerp(c1,clamp(.45+t*.6+(tone-.5)*.3)).lerp(c2,clamp((tone-.5)*.5+(t-.3)*.7)*.7);if(sin(a)<-.3)c.multiplyScalar(.72);col.push(c.r,c.g,c.b);}}
  for(let i=0;i<M;i++)for(let k=0;k<K;k++){const p=b+i*K+k,q=b+i*K+(k+1)%K;ix.push(p,p+K,q,q,p+K,q+K);}};
 // camadas: base cheia, meio, mechas soltas
 for(const [n,l0,w0,r0] of[[120,.002,.0200,1],[84,.009,.0185,.96],[46,.016,.0150,.93]])for(let i=0;i<n;i++){const ph=(i/n*2-1)*PI+(R()-.5)*.12,front=clamp(1-abs(ph)/1.1);const p0=ph+.3+(R()-.5)*.5;const sw=.75*front+(R()-.5)*.14;const t1=lim(clamp(ph+sw,-PI,PI))*r0*(.93+R()*.12);lock(p0,.06+R()*.42*(l0>.005?1.4:1),ph,t1,w0*(.75+R()*.5),l0+R()*.006,R(),sw,(R()*.018+.004)*(abs(ph)>.9?1.5:.6));}
 for(let i=0;i<26;i++){const ph=(R()*2-1)*PI;lock(ph+.3,.05+R()*.4,ph,.5+R()*.9,.0030,.012+R()*.006,.6+R()*.4,(R()-.5)*.8,.006+R()*.012);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g;}
function hairTex(){let q=5;const N=()=>{q=(q*16807)%2147483647;return q/2147483647;};const t=canvas(512,256,(g,W,h)=>{g.fillStyle='#d8d8d8';g.fillRect(0,0,W,h);for(let i=0;i<420;i++){const v=N()<.5?60+N()*70:235+N()*20|0;g.strokeStyle=`rgba(${v},${v},${v},${.12+N()*.3})`;g.lineWidth=.6+N()*2.2;const x=N()*W;g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke();}});t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;}
export function board(){const L=1.22,W=.35,M=110,K=28,a=[],uv=[],ix=[];
 for(let i=0;i<=M;i++){const t=i/M,x=(t-.47)*L,w=i==M?.001:W/2*Math.pow(sin(PI*Math.pow(t*.93+.07,.86)),.62),rk=.10*Math.pow(max(0,(t-.5)/.5),2.6)+.03*Math.pow(max(0,(.35-t)/.35),2),th=.022*Math.pow(sin(PI*(t*.9+.05)),.5);
  for(let j=0;j<K;j++){const q=j/K*2*PI,c=cos(q),s=sin(q),z=w*Math.sign(c)*Math.pow(abs(c),.7);a.push(x,rk+.022+th*Math.sign(s)*Math.pow(abs(s),.75),z);uv.push(t,.5-z/W);}}
 for(let i=0;i<M;i++)for(let j=0;j<K;j++){const p=i*K+j,q=i*K+(j+1)%K;ix.push(p,q,p+K,q,q+K,p+K);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
 const m=new THREE.Group();m.add(new THREE.Mesh(g,new THREE.MeshPhysicalMaterial({map:boardTex(),emissive:'#ffffff',emissiveMap:boardTex(),emissiveIntensity:.10,roughness:.3,clearcoat:1,clearcoatRoughness:.08,side:THREE.DoubleSide})));
 const s=new THREE.Shape();s.moveTo(0,0);s.quadraticCurveTo(-.035,-.07,-.09,-.085);s.quadraticCurveTo(-.06,-.035,-.07,0);const f=new THREE.MeshStandardMaterial({color:'#20242c',side:THREE.DoubleSide});for(const [x,z] of[[-.40,.09],[-.40,-.09],[-.48,0]]){const e=new THREE.Mesh(new THREE.ShapeGeometry(s),f);e.position.set(x,.03,z);m.add(e);}return m;}
// ---- montagem
/** det > 1 = malha mais leve e montagem mais rápida (o jogo usa 1.4) */
export function buildPedrinho(det=1){
 const bones={},list=NAMES.map(n=>{const b=new THREE.Bone();b.name=n;bones[n]=b;return b;});NAMES.forEach(n=>{const p=PAR[n];bones[n].position.set(...J[n].map((v,i)=>v-(p?J[p][i]:0)));if(p)bones[p].add(bones[n]);});
 const root=new THREE.Group();root.add(bones.hips);root.updateMatrixWorld(true);const sk=new THREE.Skeleton(list);
 const add=(g,m,only)=>{weights(g,only);const o=new THREE.SkinnedMesh(g,m);o.frustumCulled=false;root.add(o);o.bind(sk,new THREE.Matrix4());return o;};
 const uvs=(g,f)=>{const p=g.attributes.position,u=[];for(let i=0;i<p.count;i++)u.push(...f(p.getX(i),p.getY(i),p.getZ(i)));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));};
 const phys=o=>new THREE.MeshPhysicalMaterial({side:THREE.DoubleSide,...o});
 const gs=net(skin,[-.215,-.012,-.14],[.215,.925,.14],.0036*det);uvs(gs,(x,y,z)=>[clamp((x*(1+clamp((.045-z)*28,0,4))+.15)/.3,.002,.998),clamp((y-.62)/.3-clamp((.01-z)*25),.002,.998)]);
 add(gs,phys({map:faceTex(),roughness:.55,sheen:.6,sheenColor:new THREE.Color('#ff9a70'),sheenRoughness:.5,emissive:'#7a2a14',emissiveIntensity:.10}));
 const gt=net(shirt,[-.125,.355,-.095],[.125,.635,.1],.0034*det);uvs(gt,(x,y,z)=>[z<-.01?.02:clamp((x+.13)/.26),clamp((y-.365)/.26)]);
 {const p=gt.attributes.position,c=[];for(let i=0;i<p.count;i++){const t=clamp((cut(p.getX(i),p.getY(i),p.getZ(i))+.0095)/.0025);c.push(mix(1,.80,t),mix(1,.55,t),mix(1,.5,t));}gt.setAttribute('color',new THREE.Float32BufferAttribute(c,3));}
 // trava uv das costas sem atravessar o desenho
 {const p=gt.attributes.position,u=gt.attributes.uv;for(let i=0;i<p.count;i++)if(p.getZ(i)<.02)u.setX(i,p.getX(i)<0?.02:.98);const ix=gt.index.array;for(let i=0;i<ix.length;i+=3){const s=[0,1,2].map(k=>u.getX(ix[i+k]));if(max(...s)-min(...s)>.5)for(let k=0;k<3;k++)u.setY(ix[i+k],.02);}}
 add(gt,phys({map:shirtTex(),vertexColors:true,roughness:.85}),['hips','spine','chest','thigh']);
 const gb=net(shorts,[-.135,.23,-.09],[.135,.42,.095],.0034*det);uvs(gb,(x,y)=>[.5,clamp((y-.244)/.16)]);add(gb,phys({map:shortsTex(),roughness:.8}),['hips','spine','thigh','shin']);
 // cabeça rígida: cabelo, olhos, dentes
 const H=new THREE.Group();H.position.set(...J.head.map(v=>-v));bones.head.add(H);
 const scalp=net((x,y,z)=>max(ell([0,.802,-.012],[.1125,.117,.1165])(x,y,z),-(y-(.868-1.05*(.03-z)*(z<.03?1:0)*1.1-.0*x))*.8),[-.125,.66,-.14],[.125,.93,.12],.0045*det);
 H.add(new THREE.Mesh(scalp,phys({color:'#5a3216',roughness:.7})),new THREE.Mesh(hair(),phys({map:hairTex(),vertexColors:true,roughness:.55,sheen:.4,sheenColor:new THREE.Color('#d99a5a')})));
 const et=eyeTex(),eg=new THREE.SphereGeometry(ER,40,30);{const p=eg.attributes.position,u=eg.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getZ(i)>0?.5+p.getX(i)/ER*.5:.02,.5+p.getY(i)/ER*.5);}
 const eyes=[1,-1].map(q=>{const e=new THREE.Mesh(eg,phys({map:et,roughness:.12,clearcoat:1,side:THREE.FrontSide,emissive:'#fff',emissiveMap:et,emissiveIntensity:.12}));e.position.set(EX*q,EY,EZ);e.rotation.y=.07*q;H.add(e);
  const lp=[];for(let i=0;i<=16;i++){const a=PI*(.02+.96*i/16),x=cos(a)*.0200,y=-.0005+sin(a)*.0148;lp.push(V(EX*q+x,EY+y,EZ+sqrt((ER+.0034)**2-x*x-y*y)));}H.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(lp),32,.0013,6),new THREE.MeshStandardMaterial({color:'#2a140b',roughness:.8})));return e;});
 const tg=new THREE.SphereGeometry(1,14,10),tm=phys({color:'#fffaf0',roughness:.25,emissive:'#fff',emissiveIntensity:.08});for(let i=0;i<6;i++){const x=(i-2.5)*.0074,t=new THREE.Mesh(tg,tm);t.scale.set(.0046,.0046,.0040);t.position.set(x,mU(x)-.0026,.0885-x*x*9);H.add(t);}
 const tn=new THREE.Mesh(tg,phys({color:'#d9606a',roughness:.4}));tn.scale.set(.014,.0045,.010);tn.position.set(0,.6995,.0795);H.add(tn);const mb=new THREE.Mesh(tg,new THREE.MeshBasicMaterial({color:'#3a0c0e'}));mb.scale.set(.033,.016,.007);mb.position.set(0,.710,.0745);H.add(mb);
 // cordinha no tornozelo direito
 const cu=new THREE.Mesh(new THREE.CylinderGeometry(.0365,.0355,.021,28,1),phys({color:'#173f86',roughness:.7}));cu.position.set(.0,-.118,-.011);bones.shinR.add(cu);
 return{root,bones,eyes,board:board()};}
// ---- poses de surfe (+x = bico, pé esquerdo na frente)
export const POSES={
 ficha:null,
 linha:{hip:V(-.02,.285,-.045),spine:V(.08,1,.16),chest:V(.14,1,.14),neck:V(.08,1,.02),fF:.18,fB:-.165,kF:V(.5,0,1),kB:V(-.12,0,1),aL:[V(.95,-.12,.25),V(.95,.2,.2)],aR:[V(-.95,-.05,.2),V(-.85,.42,.2)],head:[.55,.0,-.04],yaw:.2},
 tubo:{hip:V(-.05,.225,-.055),spine:V(.24,1,.36),chest:V(.26,1,.28),neck:V(.15,1,0),fF:.19,fB:-.175,kF:V(.5,0,1),kB:V(-.25,0,1),aL:[V(.9,-.2,.5),V(1,.12,.2)],aR:[V(-.8,.1,-.5),V(-.6,.4,-.6)],head:[.7,0,-.04],yaw:.28},
 aereo:{hip:V(-.02,.235,-.045),spine:V(.1,1,.28),chest:V(.08,1,.24),neck:V(.04,1,0),fF:.165,fB:-.165,kF:V(.6,0,1),kB:V(-.7,0,1),aL:[V(.85,.6,.2),V(.55,1,.15)],aR:[V(-.75,-.55,.45),V(-.35,-.9,.4)],head:[.3,-.05,.06],yaw:.08}};
export function pose(c,name,up=V(0,1,0)){const {root:m,bones:B}=c,P=typeof name=='string'?POSES[name]:name;if(!P)return;const Q=()=>new THREE.Quaternion(),wp=b=>B[b].getWorldPosition(V());
 const setW=(b,q)=>{B[b].quaternion.copy(B[b].parent.getWorldQuaternion(Q()).invert().multiply(q));m.updateMatrixWorld(true);};
 const aim=(b,k,d)=>setW(b,Q().setFromUnitVectors(wp(k).sub(wp(b)).normalize(),d.clone().normalize()).multiply(B[b].getWorldQuaternion(Q())));
 const yaw=a=>Q().setFromEuler(new THREE.Euler(0,a,0)),lean=(v,k)=>v.clone().normalize().addScaledVector(up.clone().sub(V(0,1,0)),k);
 B.hips.position.copy(P.hip);m.updateMatrixWorld(true);setW('hips',yaw(P.yaw));aim('spine','chest',lean(P.spine,.5));aim('chest','neck',lean(P.chest,.75));aim('neck','head',lean(P.neck,.9));
 for(const s of['L','R']){const [a,b]=P['a'+s];aim('uArm'+s,'fArm'+s,a);aim('fArm'+s,'hand'+s,b);
  const l=s=='L',t=V(l?P.fF:P.fB,.092,-.012),h=wp('thigh'+s),l1=V(...J['shin'+s]).distanceTo(V(...J['thigh'+s])),l2=V(...J['foot'+s]).distanceTo(V(...J['shin'+s]));const d=t.clone().sub(h),D=min(d.length(),(l1+l2)*.995);d.normalize();const k=clamp((l1*l1+D*D-l2*l2)/(2*l1*D),-1,1),po=(l?P.kF:P.kB).clone();po.addScaledVector(d,-po.dot(d)).normalize();
  const kn=h.clone().addScaledVector(d,l1*k).addScaledVector(po,l1*sqrt(1-k*k));aim('thigh'+s,'shin'+s,kn.clone().sub(h));aim('shin'+s,'foot'+s,t.clone().sub(wp('shin'+s)));setW('foot'+s,yaw(l?.4:-.1));}
 const tilt=Q().slerp(Q().setFromUnitVectors(V(0,1,0),up),.85);setW('head',tilt.multiply(Q().setFromEuler(new THREE.Euler(P.head[1],P.head[0],P.head[2],'YXZ'))));
 // cordinha até a rabeta
 const a=wp('shinR').lerp(wp('footR'),.8),e=V(-.5,.05,0),cv=new THREE.CatmullRomCurve3([a,V(a.x-.07,.10,.07),V(-.36,.075,.1),V(-.45,.06,.04),e]);const lg=new THREE.TubeGeometry(cv,24,.0045,6);if(c.leash){c.leash.geometry.dispose();c.leash.geometry=lg;}else c.leash=new THREE.Mesh(lg,new THREE.MeshStandardMaterial({color:'#1c4c9c',roughness:.5}));}
export function loadPedrinho(name,up){const c=buildPedrinho();pose(c,name,up);const g=new THREE.Group();g.add(c.root);if(POSES[name])g.add(c.board,c.leash);g.char=c;return g;}
