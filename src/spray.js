import * as THREE from 'three';
import {surf,phase,height,brk,tam} from './wave.js';import {skyGLSL} from './sky.js';
let seed=7;const R=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;},G=()=>(R()+R()+R()-1.5)*.9;
export const gotaFrag=`${skyGLSL} uniform vec3 cGotaS,cGotaL;uniform sampler2D noise;uniform float travel,time;varying vec2 c;varying vec4 k;varying vec3 w;void main(){float r=length(c);if(r>1.)discard;
  float n=texture2D(noise,c*.16+k.y*7.).r;float n2=texture2D(noise,c*.4+k.y*3.).b;float a=k.z>.5?smoothstep(1.,.3,r):smoothstep(1.,.45,r)*smoothstep(1.,.1,r+(n-.5)*1.8)*smoothstep(.28,.62,n2+.08);
  float dc=length(cameraPosition-w),lg=smoothstep(9.,20.,dc)*(1.-step(.5,k.z));vec2 pq=vec2(w.x+travel*.55,w.y*1.15-time*1.6+w.z*.5);float bf=texture2D(noise,pq*.021).r,bn=texture2D(noise,pq*.064+.3).r;
  // de longe, a névoa forma jatos e rolos em vez de uma parede lisa
  a*=mix(1.,smoothstep(.34,.66,bf*.62+bn*.38+.05),lg);float vs=mix(.5,clamp((bf*.6+bn*.4-.5)*3.2+.5,0.,1.),lg);
  vec3 V=normalize(cameraPosition-w);float mu=max(dot(-V,sun),0.);float sd=fract(k.y*17.3);vec3 col=mix(cGotaS,cGotaL,clamp(.05+.45*mu+mix(.55*sd,.95*vs-.12,lg)+.45*(c.y*.5+n-.3),0.,1.))+cSol*pow(mu,8.)*.5;
  gl_FragColor=vec4(haze(col,V,length(cameraPosition-w),.0013),a*k.x);}`;
// cada partícula: origem, velocidade, [vida, fase, tamanho, opacidade]
export function makeSpray(shared,surfer){
 const o=[],v=[],p=[];const add=(a,b,c)=>{o.push(...a);v.push(...b);p.push(...c);};
 for(let i=0;i<5200;i++){ // névoa arrancada da crista pelo vento
  const x=-48+R()*78,ph=phase(x);if(ph<1.15||R()>.25+ph*.3)continue;const s=surf(x,(5.7+R()*1.2)/19);
  add([s.x+G(),s.y+G()*.3,s.z+G()*.5],[-3-R()*4,1.6+R()*3.2,-3-R()*7],[1.1+R()*1.7,R(),.5+R()*1.5,.10+R()*.13]);}
 for(let i=0;i<4200;i++){ // impacto do lábio e espuma da quebra
  const x=-75+R()*63,ph=phase(x);if(ph<2.65)continue;const h=height(x),s=surf(x,(ph<3.4?15.5:9+R()*6)/19);
  add([x+G()*2,s.y+R()*1.2,s.z+G()*2.2],[-2+G()*4,3+R()*(ph<3.6?8:5),1+G()*5],[1+R()*1.7,R(),.9+R()*3.2,.13+R()*.2]);}
 for(let i=0;i<4200;i++){ // onde a água do lábio bate no mar, ao longo do tubo
  const x=-24+R()*42,ph=phase(x);if(ph<1.5||ph>3||R()>(ph-1.2)*.8)continue;const s=surf(x,7/19),q=Math.max(0,s.y);
  const fina=R()<.4;add([x+G(),.1,s.z+q*.42+G()*1.2],[-1+G()*3,2+R()*4.5,1+G()*4],[.6+R()*.9,R(),fina?.03+R()*.05:.6+R()*1.7,fina?.7:.06+R()*.09]);}
 for(let i=0;i<3600;i++){ // só na onda grande (fase + 1): névoa da água que se desfaz no meio da queda e rola na base
  const x=-34+R()*46,ph=phase(x);if(ph<1.3||ph>3.1)continue;const s=surf(x,7/19),q=Math.max(0,s.y),m=.25+.75*Math.sqrt(R());
  add([x-15*m+G()*2,q*(1-m*m)+R()*.5,s.z+q*.42*m*(1.6-.6*m)+G()*.9],[-1.5+G()*3,m>.85?1.5+R()*3:-1-R()*2,.5+G()*2.5],[1.3+R()*1.8,1+R(),.7+R()*1.8,.07+R()*.11]);}
 for(let i=0;i<2600;i++){ // só na onda grande: névoa cheia no vale onde o lábio desaba e a espuma começa
  const x=-62+R()*46,ph=phase(x);if(ph<2.7||ph>3.9)continue;const s=surf(x,(6+R()*3.4)/19);
  add([x+G()*3,s.y+R()*1.4,s.z+G()*1.6],[-2+G()*3,1.5+R()*4,G()*4],[1.4+R()*1.8,1+R(),1.2+R()*2.6,.12+R()*.16]);}
 for(let i=0;i<1800;i++){ // gotas nítidas
  const x=-45+R()*66,ph=phase(x);if(ph<1.5)continue;const s=surf(x,7/19);
  add([x,s.y,s.z],[G()*4-2,1+R()*5,G()*5],[.7+R(),R(),.03+R()*.04,.75]);}
 if(surfer)for(let i=0;i<5200;i++){ // leque de água da prancha
  const fine=R()<.6,k=R();const b=surfer.back,q=surfer.pos,u=surfer.up,sd=surfer.side,pw=surfer.power;
  const e=(R()-.2)*1.3,a=[q.x-b.x*e,q.y-b.y*e+.05,q.z-b.z*e],w=R(),sp=(2+R()*7.5)*pw,l=(.6+Math.pow(w,.7)*5.6)*pw,z=(G()*2.4+surfer.fan*(1.5+5*w))*pw;
  add(a,[b.x*sp+u.x*l+sd.x*z,b.y*sp+u.y*l+sd.y*z,b.z*sp+u.z*l+sd.z*z],[.5+R()*1.15,R(),fine?.015+R()*.028:.14+R()*.62,fine?.8:(.02+R()*.055)*(pw<.7?.6:1)]);}
 const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);
 g.setAttribute('o',new THREE.InstancedBufferAttribute(new Float32Array(o),3));g.setAttribute('v',new THREE.InstancedBufferAttribute(new Float32Array(v),3));g.setAttribute('p',new THREE.InstancedBufferAttribute(new Float32Array(p),4));
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...shared,brk,tam},vertexShader:`uniform float brk,tam,abre,longe,oco;attribute vec3 o,v;attribute vec4 p;uniform float time;varying vec2 c;varying vec4 k;varying vec3 w;
 void main(){float a=fract(time/p.x+p.y),t=a*p.x;bool fine=p.z<.12;float cz=-26.*(1.-exp(-o.x*o.x/16000.));w=vec3(o.x+brk,o.y*tam,cz+(o.z-cz)*tam)+v*sqrt(tam)*t*(fine?1.:1.-.3*a)+vec3(0,-(fine?4.9:1.9)*t*t,0);
  float s=p.z*(fine?1.:(.45+1.5*a)*pow(tam,.7)*(p.y>1.?1.+.7*smoothstep(1.7,2.6,tam):1.));vec4 e=viewMatrix*vec4(w,1.);c=position.xy;float r=p.y*40.;mat2 M=mat2(cos(r),-sin(r),sin(r),cos(r));e.xy+=(M*position.xy)*s;
  k=vec4(p.w*smoothstep(0.,fine?.05:.22,a)*pow(1.-a,1.3)*(fine?smoothstep(6.,11.,-e.z):smoothstep(1.5,6.,-e.z)),p.y,fine?1.:0.,a);float gr=smoothstep(1.05,2.6,tam);if(p.y>1.)k.x*=smoothstep(1.05,1.7,tam)*(1.+1.6*gr);else if(!fine)k.x*=1.+.9*gr;k.x*=mix(1.,smoothstep(longe-1.,longe+7.,-e.z),abre)*(fine?1.:1.-.90*oco);gl_Position=projectionMatrix*e;}`,
 fragmentShader:gotaFrag});
 const e=new THREE.Mesh(g,m);e.frustumCulled=false;e.renderOrder=5;return e;}
