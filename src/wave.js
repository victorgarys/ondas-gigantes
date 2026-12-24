// Forma da onda: 5 perfis (ondulação, íngreme, tubo, lábio caindo, espuma) com os mesmos 20 pontos de controle.
import * as THREE from 'three';
export const H = 9;
export const N = 512, PH = 5;
// [z (praia = +), y] em alturas de onda. 0-6 costas/crista, 7 ponta do lábio, 8-14 parede interna, 15-19 base
const P = [
 [[-6,0],[-4,.1],[-2.8,.3],[-1.8,.58],[-1,.83],[-.4,.97],[0,1],[.2,.985],[.32,.965],[.5,.92],[.72,.85],[.98,.74],[1.3,.59],[1.65,.43],[2.05,.28],[2.5,.16],[3,.08],[3.8,.02],[4.8,0],[6,0]],
 [[-6,0],[-4,.1],[-2.6,.32],[-1.6,.6],[-.85,.84],[-.3,.98],[.02,1.02],[.16,1.0],[.22,.95],[.27,.87],[.32,.76],[.39,.62],[.5,.46],[.68,.3],[.95,.15],[1.35,.04],[2,-.03],[3.2,-.02],[4.6,0],[6,0]],
 [[-6,0],[-4,.1],[-2.6,.32],[-1.6,.6],[-.8,.86],[-.1,1.02],[.5,1.0],[1.08,.6],[.9,.7],[.62,.82],[.26,.84],[-.06,.72],[-.24,.52],[-.24,.31],[-.04,.12],[.4,-.01],[1.2,-.05],[2.8,-.03],[4.5,0],[6,0]],
 [[-6,0],[-4,.1],[-2.6,.3],[-1.6,.56],[-.8,.8],[-.05,.95],[.72,.82],[1.34,.02],[1.12,.36],[.8,.6],[.4,.7],[.06,.63],[-.12,.46],[-.12,.28],[.06,.1],[.5,-.01],[1.25,-.05],[2.8,-.03],[4.5,0],[6,0]],
 [[-6,0],[-4,.08],[-2.6,.2],[-1.6,.34],[-.8,.46],[0,.54],[.6,.54],[1.05,.47],[1.2,.42],[1.33,.37],[1.45,.31],[1.56,.25],[1.67,.19],[1.79,.13],[1.92,.08],[2.1,.04],[2.4,.01],[3.2,0],[4.6,0],[6,0]],
];
const cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
export const data = new Float32Array(N*PH*4);
for(let p=0;p<PH;p++){let s=0,pz=0,py=0;for(let i=0;i<N;i++){const f=i/(N-1)*19,k=Math.min(18,Math.floor(f)),t=f-k,g=j=>P[p][Math.max(0,Math.min(19,j))];
 const z=cr(g(k-1)[0],g(k)[0],g(k+1)[0],g(k+2)[0],t),y=cr(g(k-1)[1],g(k)[1],g(k+1)[1],g(k+2)[1],t);
 if(i)s+=Math.hypot(z-pz,y-py);pz=z;py=y;data.set([z,y,s,0],(p*N+i)*4);}
 // comprimento de arco com zero na crista
 const c=data[(p*N+Math.round(6/19*(N-1)))*4+2];for(let i=0;i<N;i++)data[(p*N+i)*4+2]-=c;}
export const profTex=new THREE.DataTexture(data,N,PH,THREE.RGBAFormat,THREE.FloatType);
profTex.minFilter=profTex.magFilter=THREE.LinearFilter;profTex.needsUpdate=true;
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t);};
/** deslocamento do ponto de quebra (o mesmo objeto é o uniform do shader) */
export const brk={value:0};
/** tamanho da onda na praia atual: 1 = 9 metros (também é uniform do shader) */
export const tam={value:1};
export const phase=X=>{const x=X-brk.value;return ss(85,16,x)+ss(20,-5,x)+ss(-8,-30,x)+ss(-30,-50,x);};
export const crestZ=x=>-26*(1-Math.exp(-x*x/16000));
export const height=x=>H*tam.value*(.5+.5*Math.exp(-(x-5)*(x-5)/9000));
/** ponto da superfície em x, u∈[0,1] */
export function surf(x,u){const ph=cl(phase(x),0,4),p0=Math.min(3,Math.floor(ph)),fp=ph-p0,f=cl(u)*(N-1),i=Math.min(N-2,Math.floor(f)),t=f-i;
 const s=c=>{const q=(p,j)=>data[(p*N+j)*4+c];return (q(p0,i)*(1-t)+q(p0,i+1)*t)*(1-fp)+(q(p0+1,i)*(1-t)+q(p0+1,i+1)*t)*fp;};
 const h=height(x);const v=new THREE.Vector3(x,s(1)*h,crestZ(x)+s(0)*h);v.s=s(2)*h;return v;}
export const glsl=/*glsl*/`
uniform sampler2D prof;uniform float brk,tam;
float phaseX(float x){x-=brk;return smoothstep(0.,1.,(85.-x)/69.)+smoothstep(0.,1.,(20.-x)/25.)+smoothstep(0.,1.,(-8.-x)/22.)+smoothstep(0.,1.,(-30.-x)/20.);}
float crestZ(float x){return -26.*(1.-exp(-x*x/16000.));}
float heightX(float x){return ${H.toFixed(1)}*tam*(.5+.5*exp(-(x-5.)*(x-5.)/9000.));}
vec4 surf(float x,float u){float uc=clamp(u,0.,1.);
 vec3 p=texture2D(prof,vec2((uc*${N-1}.+.5)/${N}.,(clamp(phaseX(x),0.,4.)+.5)/${PH}.)).xyz;float h=heightX(x);
 float e=u<0.?u:max(u-1.,0.);float a=abs(e);float ext=sign(e)*(a*110.+pow(a,5.)*6000.);
 return vec4(x,p.y*h,crestZ(x)+p.x*h+ext,p.z*h+ext);}
`;
