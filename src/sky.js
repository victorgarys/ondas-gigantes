import * as THREE from 'three';import {PRAIAS} from './praias.js';
export const SUN=new THREE.Vector3(.42,.36,-.83).normalize();
// Céu + nuvens volumétricas calculados uma única vez para um panorama. Pode ser feito aos pedaços, sem travar o jogo
export function criarCeu(renderer,W=4096,Hh=2048){
 const novo=()=>{const rt=new THREE.WebGLRenderTarget(W,Hh,{type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,depthBuffer:false});rt.texture.wrapS=THREE.RepeatWrapping;rt.texture.anisotropy=8;rt.scissorTest=true;return rt;};
 const m=new THREE.ShaderMaterial({uniforms:{sun:{value:new THREE.Vector3()},k:{value:new THREE.Vector4()},...Object.fromEntries(['zen','hor','halo','bril','nuvL','nuvS','nuvT'].map(n=>[n,{value:new THREE.Vector3()}]))},depthTest:false,vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:/*glsl*/`
 varying vec2 v;uniform vec3 sun,zen,hor,halo,bril,nuvL,nuvS,nuvT;uniform vec4 k; // k: força do halo, quantidade de nuvens, cirros, desenho das nuvens
 float h(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
 float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
 float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.17+7.1;a*=.48;}return s;}
 float dens(vec3 p){float y=(p.y-1.1)/1.9;if(y<0.||y>1.)return 0.;
  float c=n(vec3(p.xz*.42+k.w,5.7))*.62+n(vec3(p.xz*1.05+k.w,9.))*.38;
  float shape=smoothstep(.57,.84,c+k.y-.10*smoothstep(.75,1.,dot(normalize(p),sun)));float top=shape*(1.-.1*y);
  float b=fbm(p*2.9);float d=top-y*.95-(1.-b)*1.15+.50;return clamp(d*4.6,0.,1.)*smoothstep(0.,.05,y);}
 void main(){float th=(v.x-.5)*6.2831853,ph=(v.y-.5)*3.14159265;vec3 r=vec3(cos(ph)*cos(th),sin(ph),cos(ph)*sin(th));
  float y=max(r.y,0.),mu=max(dot(r,sun),0.);
  vec3 c=mix(hor,zen,pow(smoothstep(0.,.62,y),.55));
  c=mix(c,halo,min(.95,exp(-y*14.)*(.32+.5*pow(mu,2.5))*k.x));
  c+=bril*(.13*pow(mu,9.)+.62*pow(mu,60.)+3.*pow(mu,600.));
  c+=60.*pow(bril,vec3(.72))*smoothstep(.99968,.9999,mu);
  // cirros
  if(r.y>.02){vec2 q=r.xz/(r.y+.12);float ci=fbm(vec3(q.x*.7+q.y*.5,q.y*2.6-q.x*1.2,2.));c=mix(c,mix(vec3(.98,.95,.92),nuvL*.85,.6),smoothstep(.5,.85,ci)*min(.45,.12*k.z)*smoothstep(.02,.3,r.y));}
  if(r.y>.012){float t0=1.1/r.y,t1=min(3./r.y,90.);if(t0<80.){t1=min(t1,t0+16.);float st=(t1-t0)/96.,t=t0+st*h(vec3(v*4000.,1.)),T=1.;vec3 L=vec3(0.);
   for(int i=0;i<96;i++){vec3 p=r*t;float d=dens(p);if(d>.01){float o=0.;for(int k=1;k<7;k++)o+=dens(p+sun*float(k)*.13)*.13;
     float a=1.-exp(-d*st*9.);float yy=clamp((p.y-1.1)/1.6,0.,1.);
     vec3 li=nuvL*(exp(-o*5.)*(.35+.65*(1.-exp(-(o+d*.1)*14.)))+.22*exp(-o*1.1))*(1.+.5*pow(mu,6.))+mix(nuvS,nuvT,yy);
     L+=T*a*li;T*=1.-a;if(T<.02)break;}t+=st;}
   float fade=exp(-t0*.028);vec3 hz=c;c=mix(hz,L+c*T,fade);}}
  if(r.y<0.)c=mix(c,vec3(.03,.13,.19),smoothstep(0.,-.12,r.y));
  gl_FragColor=vec4(c,1.);}`});
 const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),m);q.frustumCulled=false;const s=new THREE.Scene();s.add(q);const cam=new THREE.Camera();
 const u=m.uniforms,tiras=[];let rt=null;
 // metade de baixo (só água) em uma tira; a de cima, onde ficam as nuvens, em quadradinhos
 tiras.push([0,0,W,Hh/2]);for(let j=0;j<16;j++)for(let i=0;i<32;i++)tiras.push([i*W/32,Hh/2+j*Hh/32,W/32,Hh/32]);
 return{total:tiras.length,novo,
 /** desenha n pedaços do céu da praia p em rt, a partir do pedaço k; devolve o próximo pedaço */
 pinta(rt,p,k,n){u.sun.value.set(...p.sol).normalize();for(const c in p.ceu)c=='k'?u.k.value.set(...p.ceu.k):u[c].value.set(...p.ceu[c]);
  const ac=renderer.autoClear;renderer.autoClear=false;rt.texture.generateMipmaps=false;const fim=Math.min(tiras.length,k+n);
  for(;k<fim;k++){if(k==tiras.length-1)rt.texture.generateMipmaps=true;rt.scissor.set(...tiras[k]);renderer.setRenderTarget(rt);renderer.render(s,cam);}
  renderer.setRenderTarget(null);renderer.autoClear=ac;return k;}};}
export function bakeSky(renderer){const c=criarCeu(renderer),rt=c.novo();c.pinta(rt,PRAIAS[0],0,c.total);return rt.texture;}
export const skyGLSL=/*glsl*/`
uniform sampler2D sky;uniform vec3 sun,cNevA,cNevB,cSol;
vec3 skyAt(vec3 r,float lod){vec2 e=vec2(atan(r.z,r.x)/6.2831853+.5,asin(clamp(r.y,-1.,1.))/3.14159265+.5);return min(textureLod(sky,e,lod).rgb,vec3(6.));}
vec3 haze(vec3 c,vec3 V,float d,float k){float mu=max(dot(-V,sun),0.);vec3 hc=mix(cNevA,cNevB,.25+.75*pow(mu,3.));return mix(c,hc,(1.-exp(-d*k))*.92);}
`;
