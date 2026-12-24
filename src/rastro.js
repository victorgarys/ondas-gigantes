// Água da prancha em movimento: rastro na parede da onda e spray solto a cada quadro
import * as THREE from 'three';import {gotaFrag} from './spray.js';
const COMP=45,NT=128;
export function criarRastro(){const data=new Float32Array(NT*4),tex=new THREE.DataTexture(data,NT,1,THREE.RGBAFormat,THREE.FloatType);tex.minFilter=tex.magFilter=THREE.LinearFilter;tex.needsUpdate=true;let h=[];
 return{tex,limpar(){h=[];},
 // cada ponto antigo do caminho é levado pela água para trás
 passo(x,s,forca,W,dt){for(const p of h)p.x-=W*dt;h.unshift({x,s,f:forca});while(h.length>2&&(h.at(-1).x<x-COMP-4||h.length>600))h.pop();
  let k=0;for(let i=0;i<NT;i++){const alvo=x-(i+.5)/NT*COMP;while(k<h.length-2&&h[k+1].x>alvo)k++;const a=h[k],b=h[k+1]||a;const t=a.x-b.x>1e-4?Math.min(1,Math.max(0,(a.x-alvo)/(a.x-b.x))):0;const fim=b.x>alvo+1.5&&k>=h.length-2;data[i*4]=a.s+(b.s-a.s)*t;data[i*4+1]=fim?0:Math.min(a.f,b.f);}
  tex.needsUpdate=true;}};}
export function criarGotas(shared,MAX=5200,frag=gotaFrag){const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);
 const o=new Float32Array(MAX*4),v=new Float32Array(MAX*4),p=new Float32Array(MAX*3);o.fill(-99);v.fill(1);const at=(n,a,k)=>{const b=new THREE.InstancedBufferAttribute(a,k);b.setUsage(THREE.DynamicDrawUsage);g.setAttribute(n,b);return b;},ao=at('o',o,4),av=at('v',v,4),ap=at('p',p,3);let k=0,mudou=false;
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:shared,fragmentShader:frag,vertexShader:`attribute vec4 o,v;attribute vec3 p;uniform float time;varying vec2 c;varying vec4 k;varying vec3 w;
 void main(){float t=time-o.w,a=t/v.w;if(a<0.||a>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}bool fine=p.y<.12;w=o.xyz+v.xyz*t*(fine?1.:1.-.25*a)+vec3(0,-(fine?4.9:3.1)*t*t,0);
  float s=p.y*(fine?1.:.4+1.7*a);vec4 e=viewMatrix*vec4(w,1.);c=position.xy;float r=p.x*40.;e.xy+=mat2(cos(r),-sin(r),sin(r),cos(r))*position.xy*s;
  k=vec4(p.z*smoothstep(0.,fine?.04:.12,a)*pow(1.-a,1.2)*(fine?smoothstep(1.,4.,-e.z):smoothstep(2.,7.,-e.z)),p.x,fine?1.:0.,a);gl_Position=projectionMatrix*e;}`});
 const mesh=new THREE.Mesh(g,m);mesh.frustumCulled=false;mesh.renderOrder=6;
 return{mesh,solta(t,x,y,z,vx,vy,vz,vida,tam,op){const i=k;k=(k+1)%MAX;o.set([x,y,z,t],i*4);v.set([vx,vy,vz,vida],i*4);p.set([Math.random(),tam,op],i*3);mudou=true;},envia(){if(mudou){ao.needsUpdate=av.needsUpdate=ap.needsUpdate=true;mudou=false;}}};}
