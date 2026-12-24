// Bichos: gaivotas no céu, golfinhos saltando atrás da onda e o tubarão que às vezes aparece na queda
import * as THREE from 'three';import {surf,crestZ,height,tam} from './wave.js';import {ATAQUE} from './fisica.js';
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t);},rnd=(a=0,b=1)=>a+Math.random()*(b-a);
// ---- formas: tudo aponta para +x, com cor em cada ponto
/** corpo roliço: anéis [x, centro y, raio de cima, raio de baixo, raio dos lados]; cor(x,s) com s = -1 barriga, 1 costas */
function corpo(an,cor,n=22){const P=[],C=[],I=[],c=new THREE.Color();for(const[x,y,a,b,z]of an)for(let i=0;i<=n;i++){const t=i/n*6.28318,s=Math.sin(t);P.push(x,y+(s>0?a:b)*s,z*Math.cos(t));c.set(cor(x,s));C.push(c.r,c.g,c.b);}
 for(let j=0;j<an.length-1;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;I.push(a,a+1,b,b,a+1,b+1);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g;}
const pinta=(g,cor)=>{const c=new THREE.Color(cor),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([c.r,c.g,c.b],i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));return g;};
/** nadadeira: contorno liso no plano xy, com espessura em z */
const nada=(pts,e,cor)=>{const s=new THREE.Shape();s.moveTo(...pts[0]);for(const p of pts.slice(1))p.length==4?s.quadraticCurveTo(...p):s.lineTo(...p);const g=new THREE.ExtrudeGeometry(s,{depth:e,bevelEnabled:true,bevelSize:e*.6,bevelThickness:e*.6,bevelSegments:2,curveSegments:8});g.translate(0,0,-e/2);return pinta(g,cor);};
function junta(l){const P=[],N=[],C=[];for(let g of l){if(g.index)g=g.toNonIndexed();P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);C.push(...g.attributes.color.array);}const o=new THREE.BufferGeometry();[['position',P],['normal',N],['color',C]].forEach(([k,v])=>o.setAttribute(k,new THREE.Float32BufferAttribute(v,3)));return o;}
/** alisa o perfil: poucos anéis viram muitos */
const alisa=(an,k=5)=>{const c=an[0].map((_,q)=>new THREE.CatmullRomCurve3(an.map(a=>new THREE.Vector3(a[0],a[q],0)),false,'centripetal')),o=[],n=(an.length-1)*k;for(let i=0;i<=n;i++)o.push(c.map((v,q)=>{const p=v.getPoint(i/n);return q?(q>1?Math.max(.002,p.y):p.y):p.x;}));return o;};
const bola=(r,x,y,z,cor)=>{const g=new THREE.SphereGeometry(r,10,8);g.translate(x,y,z);return pinta(g,cor);};
function golfinho(){const D='#4f6f86',B='#e4edf0',l=[corpo(alisa([[-1.25,0,.05,.05,.05],[-.95,.02,.10,.10,.07],[-.5,.03,.20,.19,.17],[0,.03,.28,.27,.25],[.45,.02,.27,.26,.25],[.78,0,.21,.20,.19],[.94,-.04,.11,.10,.10],[1.05,-.07,.055,.05,.06],[1.24,-.08,.035,.035,.045],[1.28,-.08,.004,.004,.004]]),(x,s)=>s<-.35?B:s<0?'#8fa9b8':D)];
 l.push(nada([[.18,.24],[-.02,.52,-.26,.60],[-.14,.42,-.20,.22]],.03,D));for(const k of[-1,1]){const p=nada([[.42,0],[.2,-.16,-.04,-.46],[.1,-.2,.14,0]],.03,D);p.rotateX(k*.75);p.translate(0,-.10,k*.19);l.push(p);l.push(bola(.026,.83,.0,k*.165,'#0b1216'));
  const c=nada([[.02,0],[-.12,.22,-.34,.42],[-.26,.16,-.22,0]],.025,D);c.rotateX(k*Math.PI/2);c.translate(-1.14,.01,0);l.push(c);}
 const g=junta(l),P=g.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),a=x*.42;P.setXY(i,Math.sin(a)/.42+Math.sin(a)*y,(Math.cos(a)-1)/.42+Math.cos(a)*y);}g.computeVertexNormals();return g;}
function tubarao(){const D='#5d7280',B='#eef2f2',R='#b3303a',l=[corpo(alisa([[-2,.10,.05,.05,.03],[-1.6,.06,.11,.11,.08],[-1,.02,.27,.26,.21],[-.3,0,.43,.42,.37],[.3,0,.47,.45,.43],[.8,.02,.44,.36,.43],[1.05,.07,.38,.16,.41],[1.4,.12,.27,.10,.34],[1.75,.15,.13,.07,.20],[1.92,.15,.01,.01,.01]]),(x,s)=>x>.98&&s<-.45?R:s<-.12?B:D)];
 l.push(nada([[.35,.40],[.05,.75,-.22,1.08],[-.22,.72,-.36,.36]],.05,D),nada([[-1.72,.10],[-2.0,.5,-2.42,.92],[-2.2,.36,-2.06,.12],[-2.2,-.12,-2.30,-.40],[-1.95,-.2,-1.72,.02]],.04,D),nada([[-1.05,.24],[-1.2,.36,-1.32,.42],[-1.28,.28,-1.3,.18]],.03,D));
 for(const k of[-1,1]){const p=nada([[.62,0],[.3,-.35,-.12,-1.0],[.05,-.4,.05,0]],.045,D);p.rotateX(k*.95);p.translate(0,-.18,k*.32);l.push(p,bola(.055,1.28,.22,k*.285,'#fff'),bola(.036,1.30,.225,k*.318,'#070b0d'));for(let i=0;i<3;i++){const b=nada([[.62-i*.1,.14],[.56-i*.1,-.02,.60-i*.1,-.2],[.54-i*.1,-.02,.60-i*.1,.14]],.006,'#33434d');b.translate(0,0,k*.425);l.push(b);}}
 const dente=(x,y,z,d)=>{const c=new THREE.ConeGeometry(.036,.12,5);if(d<0)c.rotateX(Math.PI);c.translate(x,y+d*.05,z);return pinta(c,'#fff');},q=[];
 for(let i=0;i<=12;i++){const a=(i/12-.5)*2.5,x=1.08+Math.cos(a)*.58,z=Math.sin(a)*.31;l.push(dente(x,.02+Math.cos(a)*.02,z,-1));q.push(dente(x-1.0,.0,z*.94,1));}
 q.unshift(corpo(alisa([[-.12,-.10,.10,.24,.36],[.2,-.06,.05,.20,.35],[.5,-.03,.04,.13,.25],[.68,-.01,.03,.07,.12],[.74,0,.005,.005,.005]]),(x,s)=>s>.3?R:B));return[junta(l),junta(q)];}
export function criarBichos(scene,{gotas,shared,ondinha}){const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:0,side:THREE.DoubleSide}),eY=new THREE.Vector3(0,1,0),a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3(),M=new THREE.Matrix4(),q=new THREE.Quaternion(),E=new THREE.Euler();
 const mk=g=>{const m=new THREE.Mesh(g,mat);m.frustumCulled=false;scene.add(m);return m;};
 // altura da água em (x,z); i0-i1 = parte da onda (0-6 costas, 14-19 frente)
 const agua=(x,z,i0,i1)=>{let u=surf(x,i0/19);if(z<=u.z)return u.y;for(let i=i0+.5;i<=i1;i+=.5){const v=surf(x,i/19);if(v.z>=z){const t=cl((z-u.z)/(v.z-u.z||1));return mix(u.y,v.y,t)+ondinha(x,mix(u.s,v.s,t));}u=v;}return u.y+ondinha(x,u.s);};
 const espirra=(x,y,z,n,f)=>{const t=shared.time.value;for(let i=0;i<n;i++){const w=rnd(0,6.283),r=Math.sqrt(rnd())*f*.55,fina=rnd()<.5;gotas.solta(t,x+Math.cos(w)*.5,y,z+Math.sin(w)*.5,Math.cos(w)*r,1+rnd()*f,Math.sin(w)*r,.5+rnd()*.8,fina?.03+rnd()*.05:.2+rnd()*.5,fina?.85:.12+rnd()*.12);}};
 const aponta=(m,f,s)=>{a.copy(f).normalize();c.crossVectors(a,eY).normalize();b.crossVectors(c,a);M.makeBasis(a,b,c);m.quaternion.setFromRotationMatrix(M);m.scale.setScalar(s);};
 // ---- gaivotas: corpo e asas em duas partes, em bandos que atravessam o céu
 const NA=16,asaA=nada([[.13,0],[.10,.4,.06,.62],[-.14,.62],[-.16,.3,-.15,0]],.02,'#f4f7f8'),asaB=nada([[.06,0],[.0,.4,-.26,.80],[-.22,.4,-.14,0]],.014,'#b9c5cc');asaA.rotateX(Math.PI/2);asaB.rotateX(Math.PI/2);
 const gc=junta([corpo(alisa([[-.52,.02,.015,.015,.10],[-.3,.01,.05,.05,.07],[0,0,.11,.11,.10],[.26,.03,.08,.08,.075],[.36,.06,.075,.07,.07],[.44,.05,.02,.02,.02],[.54,.03,.004,.004,.004]]),(x)=>x>.42?'#f0a020':'#ffffff',12)]);
 const matA=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7,side:THREE.DoubleSide,emissive:'#ffffff',emissiveIntensity:.10}),im=(g,n)=>{const o=new THREE.InstancedMesh(g,matA,n);o.frustumCulled=false;scene.add(o);return o;},C=im(gc,NA),A1=im(asaA,NA*2),A2=im(asaB,NA*2);
 const aves=[...Array(NA)].map((_,i)=>({i,f:rnd(0,6.28),r:rnd(7,9)})),bandos=[0,1,2].map(k=>({t:k*9,x:[-10,-46,30][k],d:[62,95,46][k],ang:[.10,.17,.07][k],v:[4.2,5.5,-3.6][k],n:[6,7,3][k]}));
 const m1=new THREE.Matrix4(),m2=new THREE.Matrix4(),um=new THREE.Vector3(1,1,1),es=new THREE.Vector3();
 function gaivotas(dt,p){const t=shared.time.value,T=tam.value,CT=Math.pow(T,.72),yc=6.4*CT,base=Math.max(0,(height(p.x)-yc)/(26*CT));let k=0;
  for(const o of bandos){o.x+=o.v*dt;const lim=o.d*1.05+20;if(o.v>0?o.x>lim:o.x<-lim){o.x=-Math.sign(o.v)*lim;o.ang=rnd(.05,.19);}
   for(let j=0;j<o.n;j++,k++){const v=aves[k],l=j%2?1:-1,f=Math.ceil(j/2),x=p.x+o.x-Math.sign(o.v)*f*2.7+Math.sin(t*.5+v.f)*.8,z=p.z+24*CT-o.d*Math.max(1,CT)-l*f*2.2,y=yc+o.d*Math.max(1,CT)*(base+o.ang)+Math.sin(t*.7+v.f)*.9+f*.25;
    const plana=ss(-.2,.5,Math.sin(t*.45+v.f*2)),w=Math.sin(t*v.r+v.f)*mix(.62,.05,plana)+.12,w2=Math.sin(t*v.r+v.f-.9)*mix(.55,.04,plana)-.10-w*.35;
    E.set(Math.sin(t*.6+v.f)*.18,o.v>0?0:Math.PI,Math.sin(t*.7+v.f)*.06);M.compose(a.set(x,y,z),q.setFromEuler(E),es.setScalar(1.75));C.setMatrixAt(k,M);
    for(const s of[0,1]){const e=s?-1:1;m1.makeRotationX(-w*e);m1.setPosition(.06,.05,.06*e);if(s)m1.multiply(m2.makeScale(1,1,-1));m1.premultiply(M);A1.setMatrixAt(k*2+s,m1);m2.makeRotationX(-w2);m2.setPosition(-.0,0,.62);m1.multiply(m2);A2.setMatrixAt(k*2+s,m1);}}}
  C.instanceMatrix.needsUpdate=A1.instanceMatrix.needsUpdate=A2.instanceMatrix.needsUpdate=true;}
 // ---- golfinhos: grupos de 2 a 4, saltando por cima da crista, do lado do mar
 const gg=golfinho(),golf=[0,1,2,3].map(()=>({m:mk(gg),t:9,T:1}));let prox=3.5;
 function grupo(p){const n=2+(Math.random()*3|0),CT=Math.pow(tam.value,.72),x0=p.x+rnd(-9,9)*CT;for(let j=0;j<n;j++){const o=golf[j];o.t=-j*rnd(.22,.42);o.x=x0-j*rnd(2.2,3.4)*CT;o.zf=rnd(.55,.95);o.s=rnd(1.65,2.0)*Math.pow(tam.value,.55);o.T=rnd(1.35,1.6)*Math.pow(tam.value,.2);o.vx=rnd(4.5,6)*CT;o.alto=rnd(2.2,3.2)*Math.pow(tam.value,.6);o.y0=null;o.sai=o.entra=false;}}
 function golfinhos(dt,p,calma){prox-=dt;if(prox<0&&!calma){grupo(p);prox=rnd(6,12);}
  for(const o of golf){if(o.t>=o.T){o.m.visible=false;continue;}o.t+=dt;if(o.t<0){o.m.visible=false;continue;}const k=cl(o.t/o.T),x=o.x+o.vx*o.t,h=height(x),z=crestZ(x)-o.zf*h,sup=agua(x,z,0,6);o.y0??=sup-1.2*o.s;const alt=surf(x,6/19).y+o.alto-o.y0,y=o.y0+4*alt*k*(1-k);
   o.m.visible=true;o.m.position.set(x,y,z);aponta(o.m,es.set(o.vx,4*alt*(1-2*k)/o.T*.8,.6),o.s);if(!o.sai&&y>sup){o.sai=true;espirra(x,sup,z,60,4.5);}if(o.sai&&!o.entra&&k>.5&&y<sup+.3){o.entra=true;espirra(x,sup,z,110,6);}}}
 // ---- tubarão: a barbatana dá a volta, some, e ele salta de boca aberta. O Pedro mergulha na hora certa.
 const [gt,gm]=tubarao(),tub=mk(gt),boca=new THREE.Mesh(gm,mat);boca.frustumCulled=false;boca.position.set(1.0,-.16,0);tub.add(boca);const D=new THREE.Vector3(.707,0,-.707),ES=1.55;let w0=0,ult=false;
 function ataque(q,p){const t=q&&q.tubarao?q.t:0,S=ATAQUE.salto,sobe=t>S&&t<S+1.15;boca.rotation.z=sobe?-.62*ss(0,.25,t-S)*(1-ss(.62,.8,t-S)):-.04;tub.visible=(t>.7&&t<S-.25)||sobe;if(!tub.visible){if(ult&&t>S){ult=false;}return;}
  if(!sobe){const w=2.4+t*2.0,r=mix(8,3.4,ss(.7,S-.6,t)),x=p.x+Math.cos(w)*r,z=p.z+1.2+Math.sin(w)*r*.8,y=agua(x,z,14.5,19);tub.position.set(x,y-mix(1.5,.72,ss(.7,1.2,t))-1.6*ss(S-.6,S-.25,t),z);aponta(tub,es.set(-Math.sin(w),0,Math.cos(w)*.8),ES);tub.rotateY(Math.sin(t*9)*.10);if(Math.random()<.7)gotas.solta(shared.time.value,x,y+.1,z,Math.sin(w)*1.5,rnd(.6,1.6),-Math.cos(w)*1.5,.5,.12+rnd()*.2,.16);}
  else{const k=cl((t-S)/1.15),l=mix(-5.6,5.6,k),y0=p.agua-2.2,y=y0+4*5.0*k*(1-k);tub.position.set(p.x+D.x*l-.75,y,p.z+D.z*l-.75);aponta(tub,es.set(D.x*11.2,4*5.0*(1-2*k),D.z*11.2),ES);if(!ult&&k>.12){ult=true;espirra(p.x-D.x*3.6,p.agua,p.z-D.z*3.6,260,8);w0=1;}if(w0==1&&k>.86){w0=2;espirra(p.x+D.x*3.8,p.agua,p.z+D.z*3.8,420,9);}}}
 let aquece=2;
 return{golf,tub,grupo,agua,espirra,atualizar(dt,g,p,pedro){gaivotas(dt,p);if(aquece){aquece--;return;}golfinhos(dt,p,!!g.queda);if(!g.queda){ult=false;w0=0;}ataque(g.queda,pedro);}};}
