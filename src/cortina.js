// A água que cai da ponta do lábio até o mar: fecha o lado de fora do tubo e quebra na frente do surfista.
import * as THREE from 'three';
import {glsl,profTex,brk,tam} from './wave.js';import {skyGLSL} from './sky.js';
/** quanto a água avança enquanto cai, em alturas de queda (a câmera usa o mesmo valor) */
export const AVANCA=.42;
export function criarCortina(shared){const nx=300,nv=26,pos=[],ix=[];
 for(let j=0;j<nv;j++)for(let i=0;i<nx;i++)pos.push(-46+i/(nx-1)*78,j/(nv-1),0);
 for(let j=0;j<nv-1;j++)for(let i=0;i<nx-1;i++){const a=j*nx+i;ix.push(a,a+nx,a+1,a+1,a+nx,a+nx+1);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(ix);
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{...shared,brk,tam,prof:{value:profTex}},
 vertexShader:`${glsl} uniform float time,travel;uniform sampler2D noise;varying vec3 w;varying vec4 k;
 void main(){float x=position.x+brk,v=position.y,ph=phaseX(x),fl=x+travel;vec3 s=surf(x,7./19.).xyz;
  s.y+=smoothstep(1.2,2.,ph)*mix(1.,tam,.7)*(textureLod(noise,vec2(fl*.05/mix(1.,tam,.65),time*.05),2.).r-.5)*1.6;
  float q=max(0.,s.y+.25),on=(textureLod(noise,vec2(fl*.045,v*.12-time*.10),2.).r-.5);
  w=vec3(x,s.y+.06-q*v*v,s.z-.05+q*${AVANCA.toFixed(2)}*v*(1.6-.6*v)+on*v*1.8*mix(1.,tam,.6));
  // na onda grande a água de baixo começou a cair antes: a frente da cortina desce em diagonal, em vez de um corte reto
  k=vec4(phaseX(x+smoothstep(1.,1.7,tam)*min(17.,6.*v*sqrt(q/4.9))),v,q,fl);
  gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
 fragmentShader:`${skyGLSL} uniform float time,tam;uniform vec3 surfer,cMeio,cLuz,cLuz2,cEspS,cEspA,cEspL;uniform sampler2D noise;varying vec3 w;varying vec4 k;
 void main(){float ph=k.x,v=k.y,cai=v*v*k.z,gr=smoothstep(1.,1.7,tam);vec3 Vv=cameraPosition-w;float d=length(Vv);vec3 V=Vv/d;
  // a água acelera ao cair: o desenho estica para baixo
  float y=sqrt(max(v*k.z,0.)+.05)*3.2-time*3.0;
  float ond=(texture2D(noise,vec2(k.w*.03,y*.02)).r-.5)*1.4,X=k.w+ond;
  float a1=texture2D(noise,vec2(X*.045,y*.012)).r,a2=texture2D(noise,vec2(X*.16,y*.022)+.3).r,a3=texture2D(noise,vec2(X*.47,y*.045)+.6).r,a4=texture2D(noise,vec2(X*1.1,y*.12)+.1).b;
  float n=a1*.40+a2*.33+a3*.27,cheio=smoothstep(1.2,1.95,ph);
  ph+=(a1*.6+a2*.4-.5)*1.1*gr*smoothstep(3.,2.,ph);
  // no começo é um véu que se rasga ao cair; perto da quebra vira uma parede de água
  float lim=mix(.50,.18,cheio)+v*mix(.20,.12,cheio);float A=smoothstep(lim,lim+.20,n)*smoothstep(1.12,1.4,ph)*smoothstep(3.25,2.95,ph);
  float esp=smoothstep(.40,.66,a2*.40+a3*.45+(a4-.4)*.30+v*.16);esp=clamp(esp+smoothstep(.72,1.,v)*(.35+.5*a4)+smoothstep(.10,.0,v)*.35,0.,1.);
  float mu=max(dot(-V,sun),0.);vec3 col=mix(cMeio*1.25,cLuz,.30+.45*(1.-v))*(.75+.8*pow(mu,2.))+cLuz2*.14;
  col=mix(col,mix(cEspS,cEspA,.60)+cEspL*(.25+.4*a3),esp*.80);
  float al=A*mix(.50,.90,esp)*(1.-smoothstep(.62,1.,v+(a4-.5)*.45+(a2-.5)*.4));
  al*=mix(1.,smoothstep(17.,4.,cai+(a2-.5)*9.+(a1-.5)*7.),gr); // queda longa: a água se desfaz em névoa no caminho
  al*=smoothstep(1.2,4.5,d);
  // não esconde o Pedro: abre em volta da linha entre a câmera e ele
  vec3 r=surfer+vec3(0.,.9,0.)-cameraPosition;float t=dot(-Vv,r)/dot(r,r);float l=length(-Vv-r*t);if(t<1.)al*=mix(.12,1.,smoothstep(1.2,3.6,l));
  if(al<.01)discard;gl_FragColor=vec4(haze(col,V,d,.0013),al);}`});
 const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.renderOrder=4;return o;}
