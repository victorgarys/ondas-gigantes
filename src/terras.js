// Paisagens das praias. Cada praia é montada em fatias (function*) para não travar o jogo.
import * as THREE from 'three';import {skyGLSL} from './sky.js';
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t);};
const h=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s);},n=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);return(h(i,j)*(1-a)+h(i+1,j)*a)*(1-b)+(h(i,j+1)*(1-a)+h(i+1,j+1)*a)*b;};
const rid=(x,y)=>{let s=0,a=.55,p=1;for(let i=0;i<6;i++){const r=1-Math.abs(n(x,y)*2-1);s+=r*r*a*p;p=Math.min(1,r*1.5);x=x*2.1+3;y=y*2.1+5;a*=.5;}return s;},fbm=(x,y)=>{let s=0,a=.5;for(let i=0;i<5;i++){s+=a*n(x,y);x=x*2.1+3;y=y*2.1+5;a*=.5;}return s;};
/** lugar no mapa: az = graus a partir do mar aberto (0) para a direita (90 = ao longo da onda), d = distância */
const em=(az,d)=>[Math.sin(az*Math.PI/180)*d,-Math.cos(az*Math.PI/180)*d];
const V3=c=>new THREE.Vector3(...c);
// ---- morros e montanhas
const VERDE={a:[.075,.17,.028],b:[.17,.26,.05],r:[.13,.10,.065],s:[.75,.62,.42],mt:[.35,.75,.55,0]};
function matTerra(shared,c){return new THREE.ShaderMaterial({uniforms:{...shared,cA:{value:V3(c.a)},cB:{value:V3(c.b)},cR:{value:V3(c.r)},cS:{value:V3(c.s)},mt:{value:new THREE.Vector4(...c.mt)},alt:{value:c.alt||0},mata:{value:c.mata??.55},pe:{value:c.pe||0},nev:{value:c.nev||.00026}},vertexShader:`varying vec3 w,n;void main(){vec4 a=modelMatrix*vec4(position,1.);w=a.xyz;n=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*a;}`,
 fragmentShader:`${skyGLSL} uniform vec3 cA,cB,cR,cS,cTerS,cTerA;uniform vec4 mt;uniform float alt,mata,pe,nev,ar;uniform sampler2D noise;varying vec3 w,n;void main(){vec3 N=normalize(n),V=cameraPosition-w;float d=length(V);V/=d;float a=texture2D(noise,w.xz*.004).r,b=texture2D(noise,vec2(w.x+w.z,w.y)*.013).b,e=texture2D(noise,vec2((w.x-w.z)*.012,w.y*.004)).b;N=normalize(N+vec3(a-.5,0.,b-.5)*1.1);
  // mt: inclinação onde a rocha aparece (de, até), quanta rocha, camadas de pedra
  float gy=clamp(normalize(n).y,0.,1.),pr=smoothstep(.45,.75,gy);float co=mix(texture2D(noise,vec2((w.x+w.z)*.7,w.y*1.2)*.019).g,texture2D(noise,w.xz*.019).g,pr),co2=mix(texture2D(noise,vec2((w.x+w.z)*.7,w.y*1.2)*.055).r,texture2D(noise,w.xz*.055).r,pr);
  float st=max(smoothstep(mt.y,mt.x,N.y+(b-.45)*.35),pe>0.?smoothstep(pe*1.35,pe*.75,w.y+(a-.5)*pe*2.4+(co2-.5)*pe):0.);vec3 c=mix(cA,cB,a*b*2.4);c*=mix(1.,.34+1.15*(1.-co)*co2*1.75,mata);vec3 ro=cR*(.62+.9*e)*(pe>0.?.70+.75*smoothstep(.30,.62,texture2D(noise,vec2((w.x-w.z)*.03,w.y*.006)).b):1.)*(1.+mt.w*.32*sin(w.y*.42+a*9.+b*5.));vec2 rq=vec2(w.x-w.z,w.y);float r1=texture2D(noise,rq*vec2(.019,.0065)+.2).a,r2=texture2D(noise,rq*vec2(.052,.031)).a,r3=texture2D(noise,rq*vec2(.13,.10)+.5).r,fenda=smoothstep(.34,.80,r1*.50+r2*.50);ro*=(.42+.92*fenda)*(.72+.56*r3);N=normalize(N+vec3(r2-.55,(r1-.55)*.6,r3-.5)*st*.6);c=mix(c,ro,st*mt.z);c=mix(c,cS,smoothstep(7.,2.,w.y)*step(alt,.5));
  float l=max(dot(N,normalize(sun+vec3(-.5,.35,.3))),0.);c*=cTerS*l*l+cTerA*(.75+.5*max(N.y,0.));gl_FragColor=vec4(haze(c,V,d,nev*ar),1.);}`});}
/** relevo por mapa de altura; alt(x,z) em metros, com z=0 na beira do mar */
function*terreno(shared,o){const{w,d,nx,nz,alt,z0=0}=o,vx=nx+1,vz=nz+1,P=new Float32Array(vx*vz*3),N=new Float32Array(vx*vz*3),I=new Uint32Array(nx*nz*6);
 for(let j=0,k=0;j<vz;j++){for(let i=0;i<vx;i++,k+=3){const x=(i/nx-.5)*w,z=j/nz*d+z0;P[k]=x;P[k+1]=alt(x,z);P[k+2]=z;}yield;}
 const y=(i,j)=>P[(cl(j,0,nz)*vx+cl(i,0,nx))*3+1],sx=2*w/nx,sz=2*d/nz;
 for(let j=0,k=0;j<vz;j++){for(let i=0;i<vx;i++,k+=3){const a=(y(i-1,j)-y(i+1,j))/sx,b=(y(i,j-1)-y(i,j+1))/sz,l=1/Math.hypot(a,1,b);N[k]=a*l;N[k+1]=l;N[k+2]=b*l;}if(j%8==0)yield;}
 for(let j=0,k=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*vx+i;I[k++]=a;I[k++]=a+vx;I[k++]=a+1;I[k++]=a+1;I[k++]=a+vx;I[k++]=a+vx+1;}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setIndex(new THREE.BufferAttribute(I,1));yield;
 const m=new THREE.Mesh(g,matTerra(shared,o.cor||VERDE));m.position.set(...(o.pos||[0,0,0]));m.rotation.y=o.rot||0;return m;}
/** rocha de paredes íngremes: r(t,ang) = raio na altura t (0 base, 1 topo) */
function*rocha(shared,o){const nA=o.na||96,nT=o.nt||70,P=[],I=[];const{alt:H,raio}=o;
 for(let j=0;j<=nT;j++){const t=j/nT;for(let i=0;i<nA;i++){const a=i/nA*6.28318,cx=Math.cos(a),cz=Math.sin(a),q=fbm(cx*2.1+o.sem+t*1.3,cz*2.1+t*H*.012)-.5,q2=fbm(cx*6+o.sem,cz*6+t*H*.05)-.5;const r=Math.max(0,raio(t,a)*(1+q*(o.rug??.35)*(1-t*.5)+q2*(o.rug??.35)*.45));const l=o.lean?o.lean(t):[0,0];P.push(cx*r+l[0],t*H-3+(j==nT?0:q2*H*.02*(1-t)),cz*r+l[1]);}yield;}
 for(let j=0;j<nT;j++)for(let i=0;i<nA;i++){const a=j*nA+i,b=j*nA+(i+1)%nA;I.push(a,a+nA,b,b,a+nA,b+nA);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();yield;
 const m=new THREE.Mesh(g,matTerra(shared,o.cor));m.material.side=THREE.DoubleSide;m.position.set(o.pos[0],o.y0||0,o.pos[1]);return m;}
// ---- construções e objetos: várias formas simples em uma malha só, com cor em cada ponto
class Obra{constructor(){this.p=[];this.n=[];this.c=[];}
 mais(g,cor,m,jan=0){const q=(g.index?g.toNonIndexed():g).applyMatrix4(m),p=q.attributes.position.array,nn=q.attributes.normal.array;for(let i=0;i<p.length;i+=3){this.p.push(p[i],p[i+1],p[i+2]);this.n.push(nn[i],nn[i+1],nn[i+2]);this.c.push(cor[0],cor[1],cor[2],jan);}return this;}
 M(x,y,z,ry=0,rx=0,rz=0){return new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),new THREE.Vector3(1,1,1));}
 /** caixa com a base em y */
 caixa(x,y,z,w,hh,d,cor,ry=0,jan=0){return this.mais(new THREE.BoxGeometry(w,hh,d),cor,this.M(x,y+hh/2,z,ry),jan);}
 tubo(x,y,z,r0,r1,hh,cor,s=10){return this.mais(new THREE.CylinderGeometry(r1,r0,hh,s),cor,this.M(x,y+hh/2,z));}
 /** barra entre dois pontos */
 barra(a,b,r,cor,s=5){const A=V3(a),B=V3(b),L=A.distanceTo(B),q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),B.clone().sub(A).normalize());return this.mais(new THREE.CylinderGeometry(r,r,L,s),cor,new THREE.Matrix4().compose(A.add(B).multiplyScalar(.5),q,new THREE.Vector3(1,1,1)));}
 /** telhado de quatro águas */
 telhado(x,y,z,w,hh,d,cor,ry=0){const g=new THREE.ConeGeometry(.7071,1,4,1);g.rotateY(Math.PI/4);g.scale(w*1.12,hh,d*1.12);return this.mais(g.toNonIndexed(),cor,this.M(x,y+hh/2,z,ry));}
 bola(x,y,z,r,cor,s=10,ey=1){const g=new THREE.SphereGeometry(r,s,Math.ceil(s*.7));g.scale(1,ey,1);return this.mais(g,cor,this.M(x,y,z));}
 palmeira(x,y,z,H,sem){const l=(h(sem,1)-.5)*.5*H,l2=(h(sem,2)-.5)*.3*H,p=t=>[x+l*t*t,y+H*t,z+l2*t*t];for(let i=0;i<5;i++)this.barra(p(i/5),p((i+1)/5),H*.022*(1.25-i*.12),[.30,.22,.14]);const T=p(1),g=[];
  for(let k=0;k<11;k++){const a=k/11*6.283+h(sem,k)*.6,L=H*(.40+.12*h(sem,k+9)),cs=Math.cos(a),sn=Math.sin(a),W=H*.055,q=t=>{const r=L*t,yy=L*(.42*t-.95*t*t);return[T[0]+cs*r,T[1]+yy,T[2]+sn*r];};
   for(let s=0;s<4;s++){const a0=q(s/4),a1=q((s+1)/4),w0=W*Math.sin(Math.PI*(.12+.88*s/4)),w1=W*Math.sin(Math.PI*Math.min(1,.12+.88*(s+1)/4)),e=(c,w,dn)=>[c[0]-sn*w,c[1]-Math.abs(w)*dn,c[2]+cs*w];for(const lado of[-1,1]){const A=a0,B=a1,C=e(a0,w0*lado,.7),D=e(a1,w1*lado,.7);g.push(...A,...B,...C,...C,...B,...D);}}}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(g,3));G.computeVertexNormals();return this.mais(G,[.10+.05*h(sem,4),.24,.06],new THREE.Matrix4());}
 cone(x,y,z,r,hh,cor,s=8){return this.mais(new THREE.ConeGeometry(r,hh,s).toNonIndexed(),cor,this.M(x,y+hh/2,z));}
 geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('cor',new THREE.Float32BufferAttribute(this.c,4));return g;}
 malha(shared,x){return new THREE.Mesh(this.geo(),matObra(shared,x));}}
// k.a diz o que é: 0 liso, 1 prédio com janelas, 2 folhagem, 3 pedra
const matObra=(shared,x={})=>new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{...shared,nev:{value:x.nev||.00026},vento:{value:x.vento||0}},vertexShader:`attribute vec4 cor;uniform float time,vento;varying vec4 k;varying vec3 w,n,l;void main(){mat4 M=modelMatrix;
 #ifdef USE_INSTANCING
 M=modelMatrix*instanceMatrix;
 #endif
 vec4 a=M*vec4(position,1.);if(vento>0.){float q=position.y*position.y*vento;a.x+=(sin(time*1.1+a.z*.07+a.x*.03)*.6+.35*sin(time*2.7+position.x*.8+a.x*.1)-.5)*q;a.y+=sin(time*2.1+position.x*.7+position.z*.9)*q*.35;}
 w=a.xyz;l=position;n=mat3(M)*normal;k=cor;gl_Position=projectionMatrix*viewMatrix*a;}`,
 fragmentShader:`${skyGLSL} uniform vec3 cTerS,cTerA;uniform float nev,ar;uniform sampler2D noise;varying vec4 k;varying vec3 w,n,l;void main(){vec3 N=normalize(n),V=cameraPosition-w;float d=length(V);V/=d;if(dot(N,V)<0.)N=-N;vec3 c=k.rgb;float tr=0.;
  if(k.a>2.5){float a=texture2D(noise,vec2(w.x+w.z,w.y*1.4)*.05).r,b=texture2D(noise,vec2(w.x-w.z,w.y)*.17).b;c*=.45+.75*a+.45*b;N=normalize(N+vec3(a-.5,b-.4,a-b)*.9);c*=mix(.45,1.,smoothstep(.2,3.2,w.y));}
  else if(k.a>1.5){float a=texture2D(noise,vec2(w.x+w.z*.6,w.y)*.11).g,b=texture2D(noise,vec2(w.x-w.z*.5,w.y*1.1)*.31).r;c*=.28+1.25*(1.-a)*b*1.5;N=normalize(N+vec3(b-.5,.25,a-.3)*1.1);tr=.5;}
  else if(k.a>.5&&abs(N.y)<.5){vec2 q=vec2(dot(l.xz,vec2(abs(N.z)>abs(N.x)?1.:0.,abs(N.z)>abs(N.x)?0.:1.))/4.2,l.y/3.6);vec2 f=fract(q);float j=step(.22,f.x)*step(f.x,.78)*step(.28,f.y)*step(f.y,.80);float s=smoothstep(2000.,700.,d);vec2 id=floor(q);float sol=step(.80,fract(sin(dot(id,vec2(12.99,78.23)))*43758.5));c=mix(c*(1.-.22*(1.-s)),mix(vec3(.07,.12,.18),cSol*.75,sol),j*s*.92);c*=1.-.34*s*step(f.y,.10);c*=(.80+.35*fract(l.x*.013+l.z*.017))*mix(.62,1.,smoothstep(0.,26.,l.y));}
  else if(vento_)tr=.8;
  float f=max(dot(N,normalize(sun+vec3(-.3,.3,.35))),0.);vec3 lu=cTerS*.82*f+cTerA*(1.35+.5*N.y);if(tr>0.)lu+=cTerS*vec3(.22,.44,.07)*tr*max(dot(-N,sun)*.6+.4,0.)*.42;c*=lu;gl_FragColor=vec4(haze(c,V,d,nev*ar),1.);}`.replace('vento_',x.vento?'true':'false')});
/** muitas cópias de uma forma: lista de [x,y,z,escala,giro,(escala y)] */
function copias(geo,mat,L){const m=new THREE.InstancedMesh(geo,mat,L.length),M=new THREE.Matrix4(),q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0);L.forEach((a,i)=>m.setMatrixAt(i,M.compose(new THREE.Vector3(a[0],a[1],a[2]),q.setFromAxisAngle(Y,a[4]||0),new THREE.Vector3(a[3],a[3]*(a[5]||1),a[3]))));m.frustumCulled=false;return m;}
/** coqueiro de 1 m de altura (as cópias dão o tamanho), com folhas de verdade */
function coqueiro(sem){const o=new Obra(),lx=(h(sem,1)-.5)*.42,lz=(h(sem,2)-.5)*.2,p=t=>[lx*t*t,t,lz*t*t];for(let i=0;i<6;i++)o.barra(p(i/6),p((i+1)/6),.0135*(1.25-i*.09),i%2?[.40,.33,.25]:[.34,.28,.21],5);const T=p(1);
 for(let i=0;i<5;i++)o.bola(T[0]+.022*Math.cos(i*1.3),T[1]-.022,T[2]+.022*Math.sin(i*1.3),.013,[.42,.36,.10],5);
 const v=[],cc=[];const NF=17;for(let k=0;k<NF;k++){const a=k/NF*6.283*2.62+h(sem,k)*.5,nivel=k/NF,L=.27+.08*h(sem,k+9),sobe=.74-1.35*nivel,cs=Math.cos(a),sn=Math.sin(a),q=t=>{const r=L*t*(1-.16*t);return[T[0]+cs*r,T[1]+L*(sobe*t-.82*t*t),T[2]+sn*r];};
  const seca=nivel>.93,cor=seca?[.26,.19,.07]:[.036+.050*nivel*nivel+.022*h(sem,k+30),.135+.06*h(sem,k+40)+.02*nivel,.022];
  const NL=13;for(let s=0;s<NL;s++){const t0=.10+s/NL*.90,t1=Math.min(1,t0+.062),A=q(t0),B=q(t1),W=L*.30*Math.pow(Math.sin(Math.PI*(.10+.86*t0)),.75);for(const l of[-1,1]){const P=[A[0]-sn*W*l*.88+cs*W*.55,(A[1]+B[1])/2-W*(.50+.35*nivel),A[2]+cs*W*l*.88+sn*W*.55];v.push(...A,...B,...P);const e=.8+.4*h(k*13+s,sem+l);cc.push([cor[0]*e,cor[1]*e,cor[2]*e]);}}}
 const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(v,3));G.computeVertexNormals();const nn=G.attributes.normal.array;for(let i=0;i<v.length;i+=3){o.p.push(v[i],v[i+1],v[i+2]);const y=Math.sign(nn[i+1])||1;o.n.push(nn[i]*y*.6,nn[i+1]*y+.5,nn[i+2]*y*.6);const c=cc[Math.floor(i/9)];o.c.push(c[0],c[1],c[2],0);}return o.geo();}
/** moita ou pedra: bola amassada */
function torrao(sem,cor,tipo,am=.45,ey=.8){const g=new THREE.IcosahedronGeometry(1,2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=1+am*(fbm(x*1.6+sem+5,z*1.6+y*1.3+9)-.5)*2+am*.5*(fbm(x*4+sem,z*4+y*3)-.5);p.setXYZ(i,x*r,y*r*ey,z*r);}g.computeVertexNormals();return new Obra().mais(g,cor,new THREE.Matrix4(),tipo).geo();}
// ---- serras desenhadas a partir do contorno de uma foto: pts = [x,altura] em pixels, esc = metros por pixel
const contorno=pts=>x=>{let i=0;if(x<=pts[0][0])return pts[0][1];if(x>=pts.at(-1)[0])return pts.at(-1)[1];while(pts[i+1][0]<x)i++;const a=pts[i],b=pts[i+1],t=(x-a[0])/(b[0]-a[0]),A=pts[Math.max(0,i-1)],B=pts[Math.min(pts.length-1,i+2)],m0=(b[1]-A[1])/(b[0]-A[0])*(b[0]-a[0]),m1=(B[1]-a[1])/(B[0]-a[0])*(b[0]-a[0]),t2=t*t,t3=t2*t;return Math.max(0,(2*t3-3*t2+1)*a[1]+(t3-2*t2+t)*m0+(3*t2-2*t3)*b[1]+(t3-t2)*m1);};
function*serra(S,o){const P=contorno(o.pts),x0=o.pts[0][0],x1=o.pts.at(-1)[0],cx=o.cx??(x0+x1)/2,E=o.esc,W=2*Math.max(cx-x0,x1-cx)*E,D=o.prof||W*.4,sem=o.sem||0,rr=o.rug??.10,rad=o.az*Math.PI/180,[X,Z]=em(o.az,o.d-D*.5);
 return yield*terreno(S,{w:W,d:D,nx:o.nx||Math.min(420,Math.round(W/2.6)),nz:o.nz||110,cor:o.cor,pos:[X,0,Z],rot:Math.PI-rad,alt:(x,z)=>{const s=z/D,f=Math.pow(Math.max(0,Math.sin(Math.PI*cl(s))),o.pare||.62),u=-x/E+cx+(1-f)*((fbm(x*.008+sem,z*.008)-.5)*(o.torce??60));const y=P(u)*E;return-5+y*f*(1-rr*(1-f)*2.2*(rid(x*.009+sem,z*.004+3)))+f*Math.min(1,y/30)*(fbm(x*.045+sem,z*.045)-.5)*(o.mato??7);}});}
/** ponto à direita (metros) do centro de uma paisagem vista em az, d */
const ao=(az,d,lado)=>{const[a,b]=em(az,d),r=az*Math.PI/180;return[a+Math.cos(r)*lado,b+Math.sin(r)*lado];};
/** cartão-postal: a paisagem principal ganha uma gêmea no lado que aparece de dentro do tubo; só uma fica visível por vez */
function postal(G,A,az,alvo=99){const B=A.clone();B.rotation.y=-(alvo-az)*Math.PI/180;A.userData.lado=0;B.userData.lado=1;B.visible=false;G.add(A,B);}
// gaivotas dando voltas perto da onda
function gaivotas(shared,q=12){const g=new THREE.InstancedBufferGeometry(),a=[-1,.0,.12,-.45,.16,-.12,-.45,.16,.22, -.45,.16,-.12,0,0,-.16,-.45,.16,.22, 0,0,-.16,0,0,.26,-.45,.16,.22];const b=[];for(let i=0;i<a.length;i+=3)b.push(-a[i],a[i+1],a[i+2]);const corpo=[-.09,0,-.1,.09,0,-.1,0,0,-.55,-.09,0,-.1,.09,0,-.1,0,.02,.5];g.setAttribute('position',new THREE.Float32BufferAttribute([...a,...b,...corpo],3));
 const c=[],r=[];for(let i=0;i<q;i++){const[x,z]=em(-24+h(i,3)*78,70+h(i,5)*170);c.push(x,19+h(i,7)*24+(-z)*.05,z);r.push(10+h(i,9)*26,.16+h(i,11)*.16,h(i,13)*6.28,1.7+h(i,15)*.8);}
 g.setAttribute('o',new THREE.InstancedBufferAttribute(new Float32Array(c),3));g.setAttribute('r',new THREE.InstancedBufferAttribute(new Float32Array(r),4));
 const m=new THREE.Mesh(g,new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:shared,vertexShader:`attribute vec3 o;attribute vec4 r;uniform float time;varying vec3 w;varying float t;void main(){float a=time*r.y+r.z,s=r.y>.24?-1.:1.;vec3 p=position*r.w;float bate=smoothstep(.1,.7,sin(time*.35+r.z*3.));p.y+=abs(position.x)*(.16+sin(time*8.+r.z*5.)*.42*bate)*r.w;p.y+=p.x*.35*s;
  vec3 f=vec3(-sin(a)*s,0.,cos(a)*s),d=vec3(f.z,0.,-f.x);w=o+vec3(cos(a),0.,sin(a))*r.x+vec3(0.,sin(time*.4+r.z)*1.5,0.)+d*p.x+vec3(0.,p.y,0.)-f*p.z;t=abs(position.x);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
 fragmentShader:`${skyGLSL} uniform vec3 cTerA;varying vec3 w;varying float t;void main(){vec3 V=normalize(cameraPosition-w);vec3 c=mix(vec3(.95),vec3(.16,.17,.20),smoothstep(.72,.95,t))*(cTerA*1.9+cSol*.35);gl_FragColor=vec4(haze(c,V,length(cameraPosition-w),.0006),1.);}`}));m.frustumCulled=false;return m;}
// ---- as praias
const costa=(pk,s,e=1)=>(x,z,W=2600)=>{const b=Math.min(1,z/330),en=Math.min(1,(W/2-Math.abs(x))/500);return-6+Math.pow(Math.max(0,b),.8)*Math.max(0,en)*(.45+.75*n(x*.0024+4+s,2.2))*(pk*.234+pk*.766*rid(x*.0042*e+s,z*.0026*e+7));};
const PRED=[[.92,.90,.84],[.74,.62,.50],[.62,.70,.78],[.93,.80,.58],[.70,.48,.38],[.88,.88,.92]];
/** píer de madeira que sai da praia e passa por cima da onda */
function*pierLongo(S,G){const o=new Obra(),A=[112,-268],B=[860,470],L=Math.hypot(B[0]-A[0],B[1]-A[1]),ux=(B[0]-A[0])/L,uz=(B[1]-A[1])/L,ry=Math.atan2(-uz,ux),Y=33,q=(t,v=0)=>[A[0]+ux*t-uz*v,A[1]+uz*t+ux*v],P=(t,v,y)=>{const[a,b]=q(t,v);return[a,y,b];},cx=(t,v,y,w,H,d,c,j=0)=>{const[a,b]=q(t,v);o.caixa(a,y,b,w,H,d,c,ry,j);};
 const mad=[.36,.25,.17],esc=[.20,.14,.10],br=[.93,.91,.86],tel=[.52,.40,.25];
 cx(L/2,0,Y,L,2.2,22,mad);cx(L/2,0,Y-2.2,L,1.6,24,esc);cx(6,0,Y,74,2.4,64,mad);
 for(let t=-24,i=0;t<L-4;t+=15.5,i++){const V=t<44?[-27,-13,0,13,27]:[-9.5,0,9.5];for(const v of V){const[a,b]=q(t,v);o.barra([a+ux*(i%2?1.4:-1.4),-6,b+uz*(i%2?1.4:-1.4)],[a,Y-1,b],1.25,esc,6);}
  if(t<520){const a=V[0],b=V.at(-1);o.barra(P(t,a,5),P(t,b,Y-5),.5,esc,4);o.barra(P(t,b,5),P(t,a,Y-5),.5,esc,4);o.barra(P(t,a,Y*.55),P(t,b,Y*.55),.6,esc,4);}if(i%16==0)yield;}
 // guarda-corpo e postes de luz
 for(const v of[-10.6,10.6]){for(const k of[2.2,4.4])o.barra(P(44,v,Y+2+k),P(L,v,Y+2+k),.22,br,4);for(let t=44;t<Math.min(L,640);t+=7.75)o.barra(P(t,v,Y+2),P(t,v,Y+6.6),.24,br,4);}yield;
 for(let t=52,i=0;t<L;t+=34,i++){const v=i%2?10:-10;o.barra(P(t,v,Y+2),P(t,v,Y+18),.34,[.80,.80,.78],5);const[a,b]=q(t,v);o.bola(a,Y+18.6,b,1.15,[1,.93,.72],7);}
 // casa da ponta, de telhado vermelho
 {const[a,b]=q(4,0);o.tubo(a,Y+2.4,b,21,21,13,br,8).cone(a,Y+15.4,b,27,13,[.86,.09,.07],8).tubo(a,Y+26,b,5.5,5.5,5,br,8).cone(a,Y+31,b,8,6,[.86,.09,.07],8);for(let i=0;i<8;i++){const w=(i+.5)/8*6.283;o.caixa(a+Math.cos(w)*19.7,Y+6,b+Math.sin(w)*19.7,8.5,5.4,1.2,[.12,.20,.27],Math.PI/2-w);}}
 for(const[t,v]of[[62,-5],[86,5]]){cx(t,v,Y+2,12,8,11,br);const[a,b]=q(t,v);o.telhado(a,Y+10,b,14,6,13,tel,ry);}
 // torre dos salva-vidas
 {const[a,b]=q(122,0),T=Y+2;for(const i of[-1,1])for(const j of[-1,1])o.barra(P(122+i*7,j*7,T),P(122+i*5.4,j*5.4,T+20),.9,br,6);o.caixa(a,T,b,13,8,12,tel,ry).tubo(a,T+19,b,10.6,10.6,2,br,8).tubo(a,T+21,b,7.4,9.4,9.5,[.80,.80,.76],8).tubo(a,T+23.4,b,8.4,9.2,5,[.10,.19,.26],8).tubo(a,T+30.5,b,10.4,10.4,1,br,8).cone(a,T+31.5,b,11.5,7.5,tel,8);for(let i=0;i<8;i++){const w=i/8*6.283,w2=(i+1)/8*6.283;o.barra([a+Math.cos(w)*10.4,T+24,b+Math.sin(w)*10.4],[a+Math.cos(w2)*10.4,T+24,b+Math.sin(w2)*10.4],.25,br,4);}o.barra([a,T+38,b],[a,T+52,b],.3,[.5,.5,.5],4).barra([a+2,T+37,b],[a+2,T+46,b],.25,[.5,.5,.5],4);}yield;
 for(const[t,v]of[[250,-4],[330,4],[470,-4]]){cx(t,v,Y+2,14,8,11,br);const[a,b]=q(t,v);o.telhado(a,Y+10,b,16,6,13,tel,ry);}
 G.add(o.malha(S));}
const LUGAR={
 // mata e coqueiros bem perto da onda, com pedras na beira
 *coqueiros(S,G){const T={a:[.026,.056,.013],b:[.105,.092,.034],r:[.19,.115,.062],s:[.34,.24,.13],mt:[.40,.80,.75,0],mata:.75},enc=(x,z)=>{const s=cl(z/210);return-4+ss(-4,9,z)*9+88*Math.pow(s,1.12)*(.80+.42*n(x*.0052+2,3.1))+(fbm(x*.022,z*.022)-.5)*17*ss(0,40,z);};
  const cor=[coqueiro(3),coqueiro(17),coqueiro(29)],mv=matObra(S,{vento:.035}),mo=matObra(S);yield;
  // encosta(centro, giro, largura): devolve o ponto do mundo para (x ao longo, z morro adentro)
  const faixa=function*(pos,rot,w,qp,qm,qr,sm){G.add(yield*terreno(S,{w,d:230,nx:Math.round(w/3.4),nz:64,cor:T,alt:enc,pos,rot}));const c=Math.cos(rot),s=Math.sin(rot),pt=(x,z)=>[pos[0]+x*c+z*s,enc(x,z),pos[2]-x*s+z*c],L=[[],[],[]],M=[[],[]],R=[];
   for(let i=0;i<qp;i++){const x=(h(i,sm)-.5)*w*.97,z=9+205*Math.pow(h(i,sm+1),1.25),[X,Y,Z]=pt(x,z);L[i%3].push([X,Y-1,Z,21+15*h(i,sm+2),h(i,sm+3)*6.28,.85+.4*h(i,sm+14)]);if(i%60==0)yield;}
   for(let i=0;i<qm;i++){const x=(h(i,sm+4)-.5)*w*.98,z=4+190*Math.pow(h(i,sm+5),1.6),[X,Y,Z]=pt(x,z),e=2.6+5.2*Math.pow(h(i,sm+6),1.5);M[i%2].push([X,Y+e*.25,Z,e,h(i,sm+7)*6.28,.75+.5*h(i,sm+8)]);if(i%60==0)yield;}
   for(let i=0;i<qr;i++){const x=(h(i,sm+9)-.5)*w*.98,z=-7+12*h(i,sm+10),[X,,Z]=pt(x,z),e=2.2+5.4*Math.pow(h(i,sm+11),1.8);R.push([X,e*.18+cl(z*.35,-1,2),Z,e,h(i,sm+12)*6.28,.7+.3*h(i,sm+13)]);}
   L.forEach((l,i)=>G.add(copias(cor[i],mv,l)));yield;G.add(copias(torrao(1,[.075,.150,.028],2,.6,.95),mo,M[0]),copias(torrao(5,[.130,.190,.038],2,.7,.85),mo,M[1]),copias(torrao(9,[.40,.33,.27],3,.38,.75),mo,R));yield;};
  yield*faixa([330,0,-116],Math.PI,1420,470,860,190,101);
  // o outro lado da baía, que aparece de dentro do tubo
  yield*faixa([470,0,190],Math.PI/2,680,150,190,80,131);},
 // ilhas de granito com mata e água verde-clara
 *barra(S,G){const I={a:[.030,.070,.020],b:[.090,.150,.040],r:[.50,.355,.27],s:[.62,.47,.35],mt:[.34,.70,1,0],mata:.95,pe:30},A=new THREE.Group(),az=13,d=700,E=.86,cx=430,f=costa(300,47,.9);
  G.add(yield*terreno(S,{w:2600,d:1100,nx:400,nz:160,cor:{...I,pe:0,r:[.42,.33,.26],mt:[.40,.78,1,0]},alt:(x,z)=>f(x,z-110)+ss(0,30,z)*6,pos:[1500,0,760],rot:1.1}));
  const pts=[[-330,0],[-300,40],[-240,120],[-170,178],[-90,216],[-40,212],[0,196],[22,168],[60,154],[100,136],[150,112],[178,123],[230,126],[280,164],[312,181],[400,201],[440,193],[500,183],[560,166],[620,150],[690,131],[760,118],[830,96],[880,76],[930,52],[972,30],[992,0]],o={az,d,cx,esc:E,prof:300,sem:21,torce:34,rug:.13,mato:9,pare:.5,cor:I,pts};
  A.add(yield*serra(S,o));const P=contorno(pts),L=[];for(const u of[430,515,520,530,583,588,610,616,650,674,681,690,694,722,745,798,-120,-60,250])L.push([...(q=>[q[0],P(u)*E-14,q[1]])(ao(az,d-6,(u-cx)*E)),25+9*h(u,3),h(u,5)*6.28,1]);
  A.add(copias(coqueiro(7),matObra(S,{vento:.03}),L));
  const pe=[];for(let i=0;i<70;i++){const u=-300+h(i,141)*1270,e=5+10*h(i,143),q=ao(az,d-142+h(i,145)*14,(u-cx)*E);pe.push([q[0],e*.1,q[1],e,h(i,147)*6.28,.6]);}A.add(copias(torrao(13,[.50,.37,.29],3,.35,.7),matObra(S),pe));
  postal(G,A,az,103);
  for(const[a,D,al,r,s]of[[58,1500,170,420,151],[-33,1300,120,280,154]])G.add(yield*rocha(S,{alt:al,sem:s,raio:t=>r*Math.pow(1-Math.pow(t,1.6),.7)+.1,cor:{...I,pe:20},pos:em(a,D),rug:.4}));},
 *havai(S,G){const f=costa(470,0);G.add(yield*terreno(S,{w:2600,d:1100,nx:520,nz:220,alt:(x,z)=>f(x,z),pos:[1500,0,760],rot:1.1}));
  // paredão pregueado, como na costa de Na Pali
  const[x,z]=em(37,2100);
  G.add(yield*terreno(S,{w:2500,d:900,nx:460,nz:150,cor:{...VERDE,r:[.20,.115,.06],mt:[.30,.66,.8,.4]},alt:(a,b)=>{const t=cl(b/520),lado=ss(1250,760,Math.abs(a+120)),cume=340+190*n(a*.0033+2,1)+90*n(a*.011,4);return-8+lado*cume*Math.pow(t,.55)*(.26+.62*rid(a*.0052+3,b*.0013+2)+.17*rid(a*.017+8,b*.0042)*(1-t*.4)+.12*t);},pos:[x,0,z],rot:-.62+Math.PI}));
  // ilhota de palmeiras
  const[ix,iz]=em(-15,250);G.add(yield*rocha(S,{alt:21,sem:3,raio:t=>78*Math.pow(1-t,.62)+.1,cor:{...VERDE,mt:[.35,.7,.35,0]},pos:[ix,iz],rug:.4}));const o=new Obra();for(let i=0;i<15;i++){const a=h(i,31)*6.28,r=52*Math.sqrt(h(i,33));o.palmeira(ix+Math.cos(a)*r,16.5*(1-Math.pow(r/70,2.2)),iz+Math.sin(a)*r,20+h(i,35)*11,i+40);yield;}G.add(o.malha(S));},
 *rio(S,G){const GR={a:[.055,.12,.028],b:[.12,.18,.05],r:[.21,.165,.135],s:[.85,.72,.52],mt:[.42,.80,1,0]},f=costa(400,9);
  // morros da orla e prédios
  G.add(yield*terreno(S,{w:2600,d:1100,nx:420,nz:170,cor:GR,alt:(x,z)=>f(x,z-170)*1.05+(z>0?5:0),pos:[1500,0,760],rot:1.1}));
  const p=(az,d)=>em(az,d),A=new THREE.Group();let[x,z]=p(28,900);const domo=(r,k,q)=>t=>r*Math.pow(1-Math.pow(t,k),q)+.1;
  A.add(yield*rocha(S,{alt:262,sem:5,na:120,nt:90,raio:(t,a)=>domo(108,2.7,.52)(t)*(1+.10*Math.cos(2*a+.6)),lean:t=>[16*t*t,0],cor:GR,pos:[x,z],rug:.16})); // Pão de Açúcar
  const[ux,uz]=p(18.5,880);A.add(yield*rocha(S,{alt:138,sem:8,raio:domo(135,2.2,.6),cor:{...GR,mt:[.30,.72,.75,0]},pos:[ux,uz],rug:.22}));
  A.add(yield*rocha(S,{alt:46,sem:11,raio:domo(230,2,.7),cor:VERDE,pos:[(x+ux)/2,(z+uz)/2-40],rug:.3}));
  const[cx,cz]=p(50,1500);G.add(yield*rocha(S,{alt:430,sem:14,na:120,nt:90,raio:t=>470*Math.pow(1-t,.86)*(1+.3*Math.sin(t*6))+4,cor:{...GR,mt:[.34,.70,.75,0]},pos:[cx,cz],rug:.4})); // Corcovado
  // Dois Irmãos e, atrás, a Pedra da Gávea (contornos tirados da foto de Ipanema)
  const DI={a:[.050,.095,.030],b:[.10,.15,.045],r:[.19,.155,.125],s:[.85,.72,.52],mt:[.40,.80,1,0],mata:.8,nev:.00046};
  A.add(yield*serra(S,{az:-3,d:1500,cx:495,esc:1.5,prof:620,sem:3,torce:46,rug:.12,cor:DI,pts:[[0,0],[25,38],[70,82],[140,108],[210,128],[270,146],[330,164],[385,180],[430,194],[452,214],[470,240],[484,258],[497,264],[511,258],[522,238],[530,218],[538,207],[549,222],[561,229],[573,226],[584,208],[600,184],[640,160],[690,132],[750,96],[800,62],[850,28],[890,0]]}));
  A.add(yield*serra(S,{az:-13.5,d:2150,cx:308,esc:2.05,prof:560,sem:6,torce:26,rug:.10,cor:{...DI,nev:.00062},pts:[[60,0],[110,60],[135,100],[165,152],[195,170],[225,182],[250,204],[266,214],[276,219],[305,216],[336,220],[344,204],[350,188],[370,172],[420,140],[470,80],[520,0]]}));
  for(const[az,d,al,r,s]of[[62,1500,330,420,30],[41,1900,300,420,33],[13,2700,300,430,36]])G.add(yield*rocha(S,{alt:al,sem:s,raio:domo(r,1.7,.75),cor:{...GR,nev:.0005},pos:p(az,d),rug:.32}));
  const o=new Obra(),bo=[.62,.60,.56];
  // Cristo Redentor
  {const B=427,c=[.93,.92,.88];o.caixa(cx,B-8,cz,16,18,16,bo).tubo(cx,B+10,cz,7.5,4.6,44,c,9);o.caixa(cx,B+42,cz,60,6.4,6.4,c,-.72);o.bola(cx,B+60,cz,5,c,8,1.25);}yield;
  // bondinho
  const bd=new Obra();bd.barra([x-10,258,z],[ux,138,uz],.9,[.12,.12,.13]);bd.caixa(mix(x,ux,.45),193,mix(z,uz,.45),13,9,9,[.95,.72,.12]);A.add(bd.malha(S));postal(G,A,2,98);
  // cidade
  for(let i=0;i<120;i++){const az=39+h(i,51)*27,d=850+h(i,53)*120,[a,b]=p(az,d),H=20+78*Math.pow(h(i,55),2.2);o.caixa(a,0,b,24+h(i,57)*20,H,22+h(i,59)*14,PRED[i%6],-az*.01745,1);if(i%30==0)yield;}
  for(let i=0;i<190;i++){const u=-1080+i/189*2160,lin=i%3,c=Math.cos(1.1),s=Math.sin(1.1),v=70+lin*48+h(i,61)*14,H=30+38*Math.pow(h(i,63),1.4);o.caixa(1500+u*c+v*s,0,760-u*s+v*c,17+h(i,65)*13,H,20,PRED[(i*7+lin)%6],1.1,1);if(i%30==0)yield;}
  G.add(o.malha(S));},
 *noronha(S,G){const R={a:[.085,.20,.035],b:[.19,.30,.06],r:[.155,.125,.10],s:[.92,.80,.60],mt:[.36,.72,.9,.25]},f=costa(230,17,1.3);
  G.add(yield*terreno(S,{w:2600,d:1000,nx:420,nz:170,cor:R,alt:(x,z)=>{const y=f(x,z);return y+ss(20,60,z)*22;},pos:[1450,0,720],rot:1.1}));
  // Morro do Pico: morro verde com o rochedo inclinado no alto
  const MT={a:[.022,.066,.013],b:[.085,.165,.030],r:[.17,.145,.12],s:[.92,.80,.60],mt:[.26,.58,.9,.2],mata:.95},A=new THREE.Group(),az=34,d=880,E=1.42;
  A.add(yield*serra(S,{az,d,cx:405,esc:E,prof:430,sem:12,torce:30,rug:.10,mato:9,cor:MT,pts:[[150,0],[200,16],[240,30],[285,56],[325,82],[360,108],[384,126],[405,131],[424,126],[455,106],[492,88],[524,78],[546,64],[566,40],[585,22],[620,10],[660,0]]}));
  {const ra=az*Math.PI/180,R=[Math.cos(ra),Math.sin(ra)],pos=ao(az,d,-6*E);A.add(yield*rocha(S,{alt:82*E,y0:96*E,sem:44,na:140,nt:120,pos,rug:.62,cor:{...MT,r:[.150,.128,.108],mt:[.52,.95,1,.16],mata:.5},lean:t=>[R[0]*(-1+13*Math.pow(t,1.1))*E,R[1]*(-1+13*Math.pow(t,1.1))*E],
   raio:(t,a)=>{const dir=Math.cos(a)*R[0]+Math.sin(a)*R[1];const deg=t<.42?1.5*(1-t/.42):0,ponta=t>.70?1-.62*Math.pow((t-.70)/.30,1.5)-(t>.93?.38*Math.pow((t-.93)/.07,2):0):1;return E*(27-13.5*Math.pow(t,.8)+6*deg-(dir>0?3*dir*(1-t):0)+(dir<0?-dir*5*Math.max(0,Math.sin(t*9)):0))*Math.max(.01,ponta)*(1+.10*Math.cos(a*4+t*7)+.06*Math.cos(a*9-t*13))+.05;}}));}
  A.add(yield*serra(S,{az:58,d:760,cx:300,esc:1.25,prof:300,sem:15,torce:40,rug:.12,mato:13,cor:{...MT,mata:1},pts:[[-60,0],[-20,20],[40,34],[110,50],[170,46],[230,62],[300,70],[380,64],[450,74],[540,60],[620,44],[700,20],[740,0]]}));
  postal(G,A,az,97);
  // Dois Irmãos
  for(const[az,d,al,r,s]of[[-7,610,128,92,47],[5,650,92,84,50]])G.add(yield*rocha(S,{alt:al,sem:s,na:110,nt:90,raio:(t,a)=>r*Math.pow(1-t,.66)*(1+.20*Math.cos(a*3+s)+.10*Math.cos(a*5+s*2))+.1,lean:t=>[(s==47?-14:10)*t,0],cor:{...R,mt:[.44,.86,1,.45]},pos:em(az,d),rug:.55}));
  for(const[az,d,al,r,s]of[[-24,760,50,150,53],[-29,900,74,190,56]])G.add(yield*rocha(S,{alt:al,sem:s,raio:t=>r*Math.pow(1-Math.pow(t,2.4),.55)+.1,cor:{...R,mt:[.34,.70,.95,.4]},pos:em(az,d),rug:.4}));},
 *nazare(S,G){const F={a:[.16,.19,.06],b:[.27,.26,.10],r:[.44,.31,.185],s:[.90,.76,.54],mt:[.30,.62,1,1]},f=costa(150,27,.8);
  G.add(yield*terreno(S,{w:2600,d:1100,nx:380,nz:150,cor:F,alt:(x,z)=>f(x,z-120)+ss(0,30,z)*6,pos:[1500,0,760],rot:1.1}));
  // o promontório da onda gigante: paredão com o forte e o farol na ponta
  const lx=u=>-420+u,corpo=(x,z)=>{const e=x+455,larg=48+132*ss(0,420,e)+60*n(x*.009,4),m=Math.sin(x*.0065)*36,q=larg-Math.abs(z-m)+(fbm(x*.021,z*.021)-.5)*58,bico=e*.62+(fbm(x*.03+4,z*.03)-.5)*30;return Math.min(q,bico);};
  const topoF=x=>58+58*ss(-380,-40,x)+16*n(x*.006,8);const alt=(x,z)=>{const c=corpo(x,z),y=topoF(x);return-10+(y+10)*(.93*Math.pow(ss(-3,40,c),.8)+.07*ss(30,130,c))+(c>-3&&c<30?(fbm(x*.05,z*.05)-.5)*16:0);};
  const A=new THREE.Group(),px=640,pz=-455;A.add(yield*terreno(S,{w:940,d:560,z0:-280,nx:470,nz:260,cor:{...F,alt:0},alt,pos:[px,0,pz]}));
  let o=new Obra();const br=[.95,.93,.88],tl=[.68,.27,.13],y=(a,b)=>alt(a,b);
  {const a=-408,b=Math.sin(a*.0065)*36,Y=Math.max(y(a,b),44)-6;o.caixa(px+a,Y,pz+b,40,17,30,[.70,.60,.44]).caixa(px+a-15,Y,pz+b,12,21,34,[.66,.56,.41]);for(let i=0;i<7;i++)o.caixa(px+a-17+i*5.6,Y+17,pz+b+14,3,2.6,2,[.70,.60,.44]);
   o.tubo(px+a+2,Y+17,pz+b,4.4,3.6,21,[.86,.10,.07],14).tubo(px+a+2,Y+38,pz+b,5,5,1.6,br,14).tubo(px+a+2,Y+39.6,pz+b,2.7,2.7,5,[.75,.86,.90],10);o.bola(px+a+2,Y+45,pz+b,3.2,[.86,.10,.07],10,.8);}yield;
  for(let i=0;i<150;i++){const a=-190+h(i,71)*600,b=(h(i,73)-.5)*230+Math.sin(a*.0065)*36;if(corpo(a,b)<34)continue;const w=11+h(i,75)*9,d=9+h(i,77)*7,H=7+h(i,79)*8,Y=y(a,b)-3,r=h(i,81)*.5;o.caixa(px+a,Y,pz+b,w,H+3,d,i%5?br:[.93,.85,.66],r,1).telhado(px+a,Y+H+3,pz+b,w,3.8,d,tl,r);if(i%30==0)yield;}
  o.caixa(px+20,y(20,8)-3,pz+8,20,20,34,br,.2).caixa(px+26,y(20,8)-3,pz+24,8,34,8,br,.2).telhado(px+26,y(20,8)+31,pz+24,8,9,8,tl,.2);
  A.add(o.malha(S));postal(G,A,30,97);o=new Obra();
  for(let i=0;i<210;i++){const u=-900+h(i,83)*1900,v=52+h(i,85)*150,c=Math.cos(1.1),s=Math.sin(1.1),H=9+h(i,87)*10,Y=Math.max(0,f(u,v-120))+2,X=1500+u*c+v*s,Z=760-u*s+v*c,w=13+h(i,89)*10;o.caixa(X,Y,Z,w,H,11,br,1.1,1).telhado(X,Y+H,Z,w,4,11,tl,1.1);if(i%30==0)yield;}
  G.add(o.malha(S));
  for(const[az,d,al,r,s]of[[-23,2200,190,620,65],[-8,2600,150,700,68]])G.add(yield*rocha(S,{alt:al,sem:s,raio:t=>r*Math.pow(1-t,.6)+.1,cor:F,pos:em(az,d),rug:.4}));},
 *california(S,G){const D={a:[.22,.20,.075],b:[.52,.37,.12],r:[.34,.245,.16],s:[.95,.82,.62],mt:[.36,.70,.55,.2]},f=costa(330,37,.8);
  G.add(yield*terreno(S,{w:2600,d:1100,nx:420,nz:170,cor:D,alt:(x,z)=>f(x,z-190)+ss(0,30,z)*4,pos:[1500,0,760],rot:1.1}));
  const[mx,mz]=em(48,2300);G.add(yield*terreno(S,{w:2700,d:900,nx:360,nz:120,cor:D,alt:(x,z)=>-8+cl((1350-Math.abs(x))/500)*Math.pow(cl(z/420),.8)*(190+330*rid(x*.0032+9,z*.003))*(.55+.6*n(x*.002+3,7)),pos:[mx,0,mz],rot:-.84+Math.PI}));
  for(const[az,d,al,r,s]of[[-21,2100,250,560,71],[-9,2500,170,520,74]])G.add(yield*rocha(S,{alt:al,sem:s,raio:t=>r*Math.pow(1-t,.7)+.1,cor:D,pos:em(az,d),rug:.42}));
  // píer com parque de diversões
  const o=new Obra(),A=[-52,-400],B=[-760,-640],L=Math.hypot(B[0]-A[0],B[1]-A[1]),ux=(B[0]-A[0])/L,uz=(B[1]-A[1])/L,ry=Math.atan2(-uz,ux),q=(t,v=0)=>[A[0]+ux*t-uz*v,A[1]+uz*t+ux*v],mad=[.46,.33,.22],Y=13;
  const cx=(t,v,y,w,H,d,c,j=0)=>{const[a,b]=q(t,v);o.caixa(a,y,b,w,H,d,c,ry,j);};
  cx(L/2,0,Y,L,1.6,20,mad);cx(88,0,Y,190,1.7,46,mad);for(let t=4;t<L;t+=15)for(const v of t<186?[-20,-7,7,20]:[-8,8]){const[a,b]=q(t,v);o.tubo(a,-6,b,.8,.8,Y+6,[.24,.17,.12],5);}yield;
  const CO=[[.95,.25,.20],[.98,.74,.14],[.13,.55,.80],[.96,.52,.16],[.20,.68,.52],[.90,.35,.55]];
  for(let i=0;i<9;i++){const t=100+i*10.5,v=i%2?-13:12;cx(t,v,Y+1.6,9,6+h(i,91)*4,9,i%2?[.95,.93,.88]:CO[i%6]);const[a,b]=q(t,v);o.telhado(a,Y+7.6+h(i,91)*4,b,10,4.5,10,CO[(i+2)%6],ry);}
  // montanha-russa amarela
  {let ant=null;for(let i=0;i<=54;i++){const u=i/54*6.283,t=140+46*Math.cos(u),v=17*Math.sin(u),y=Y+9+11*(1+Math.sin(u*2+.7))*(.6+.4*Math.cos(u)),[a,b]=q(t,v),P=[a,y,b];if(ant)o.barra(ant,P,.75,[.98,.76,.10],5);if(i%3==0)o.barra([a,Y,b],P,.42,[.95,.95,.95],4);ant=P;}}yield;
  for(let i=0;i<9;i++){const[a,b]=q(205+i*62,i%2?7:-7);o.barra([a,Y,b],[a,Y+13,b],.35,[.92,.92,.92],4);o.telhado(a,Y+8,b,6,3,6,CO[i%6],ry);}
  yield*pierLongo(S,G);
  // palmeiras e casinhas de salva-vidas na areia
  for(let i=0;i<46;i++){const u=-1000+i*44+h(i,93)*18,v=46+h(i,95)*26,c=Math.cos(1.1),s=Math.sin(1.1);o.palmeira(1500+u*c+v*s,2,760-u*s+v*c,24+h(i,97)*12,i+90);if(i%4==0)yield;if(i%5==0){const X=1500+u*c+16*s,Z=760-u*s+16*c;o.caixa(X,6,Z,9,7,9,CO[i/5%6],1.1).telhado(X,13,Z,9,4,9,[.95,.95,.93],1.1);}}
  for(let i=0;i<8;i++){const[a,b]=q(22+i*4.5,i%2?19:-19);o.palmeira(a,Y+1.5,b,15+h(i,99)*5,i+150);}
  G.add(o.malha(S));yield;
  // roda-gigante (gira devagar)
  const[wx,wz]=q(52),RR=43,HY=Y+RR+7,pe=new Obra();for(const s of[-1,1])for(const k of[-1,1]){const[a,b]=q(52+k*17,s*7);const[c,d]=q(52,s*4.4);pe.barra([a,Y,b],[c,HY,d],1.1,[.95,.95,.97],6);}G.add(pe.malha(S));
  const ro=new Obra(),N=18;for(const s of[-3.2,3.2]){for(let i=0;i<54;i++){const a=i/54*6.283,b=(i+1)/54*6.283;ro.barra([Math.cos(a)*RR,Math.sin(a)*RR,s],[Math.cos(b)*RR,Math.sin(b)*RR,s],.62,[.96,.96,.98],4);if(i%3==0)ro.barra([Math.cos(a)*RR*.62,Math.sin(a)*RR*.62,s],[Math.cos(b+.23)*RR*.62,Math.sin(b+.23)*RR*.62,s],.3,CO[i/3%6],4);}for(let i=0;i<N;i++){const a=i/N*6.283;ro.barra([0,0,s],[Math.cos(a)*RR,Math.sin(a)*RR,s],.4,CO[i%6],4);}}ro.bola(0,0,0,4.4,CO[1],12);yield;
  for(let i=0;i<N;i++){const a=(i+.5)/N*6.283;ro.bola(Math.cos(a)*(RR+.5),Math.sin(a)*(RR+.5),0,3.1,CO[i%6],9,1.05);}
  const W=ro.malha(S);W.position.set(wx,HY,wz);W.rotation.y=ry-.05;W.userData.gira=.10;G.add(W);}};
/** monta a paisagem de uma praia aos poucos; o valor final é um THREE.Group */
export function*montarPraia(shared,id){const G=new THREE.Group();yield*LUGAR[id](shared,G);G.add(gaivotas(shared));return G;}
export function soltarPraia(G){G.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});G.removeFromParent();}

/** um exemplar minúsculo de cada material, para a placa de vídeo conhecer todos já na abertura */
export function amostras(shared){const G=new THREE.Group(),g=()=>new Obra().caixa(0,0,0,1,1,1,[1,1,1]).geo();G.add(copias(g(),matObra(shared,{vento:.03}),[[0,0,-5,1,0]]),copias(g(),matObra(shared),[[0,0,-5,1,0]]),new THREE.Mesh(g(),matObra(shared)));return G;}
