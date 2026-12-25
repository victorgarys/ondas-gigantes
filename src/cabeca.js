// Cabeça realista do Pedro (rosto e cabelo tirados do vídeo). Presa inteira no osso da cabeça.
import * as THREE from 'three';import DADOS,{INFO} from './cabeca-dados.js';
const TAM=.158,ALTO=.7390,FUNDO=.004; // tamanho e lugar da cabeça no corpo (origem do boneco: chão)
const buf=Uint8Array.from(atob(DADOS),c=>c.charCodeAt(0)).buffer;
const url=URL.createObjectURL(new Blob([new Uint8Array(buf,...INFO.img)],{type:'image/webp'}));
const PINTURA=await new THREE.TextureLoader().loadAsync(url);URL.revokeObjectURL(url);PINTURA.colorSpace=THREE.SRGBColorSpace;PINTURA.flipY=false;PINTURA.anisotropy=8;
function geo(d){const g=new THREE.BufferGeometry(),cor=new THREE.Color();
 g.setAttribute('position',new THREE.BufferAttribute(new Int16Array(buf,...d.p),3,true));g.setAttribute('normal',new THREE.BufferAttribute(Float32Array.from(new Int8Array(buf,...d.n),x=>x/127),3));
 if(d.u)g.setAttribute('uv',new THREE.BufferAttribute(new Uint16Array(buf,...d.u),2,true));
 if(d.c){const a=Float32Array.from(new Uint8Array(buf,...d.c),x=>x/255);for(let i=0;i<a.length;i+=3){cor.setRGB(a[i],a[i+1],a[i+2],THREE.SRGBColorSpace);a[i]=cor.r;a[i+1]=cor.g;a[i+2]=cor.b;}g.setAttribute('color',new THREE.BufferAttribute(a,3));}
 g.setIndex(new THREE.BufferAttribute(new(d.i32?Uint32Array:Uint16Array)(buf,...d.i),1));return g;}
// no jogo o sol fica atrás dele: uma parte da cor acende sozinha, para o rosto não ficar escuro
const mat=(o,brilho,longe)=>{const m=new THREE.MeshStandardMaterial({metalness:0,...o});m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',`totalEmissiveRadiance+=diffuseColor.rgb*${brilho.toFixed(3)};`);if(longe)suaviza(s);};m.customProgramCacheKey=()=>'cabeca'+brilho+!!longe;return m;};
// de longe cada fio fica menor que um ponto da tela e chuvisca: aí a cor e a luz viram as da mecha inteira
const suaviza=s=>{s.vertexShader='varying vec3 vPos,vFora;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvPos=position;vFora=normalMatrix*normalize(position-vec3(0.,.09,-.09));');
 s.fragmentShader='varying vec3 vPos,vFora;float longe;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nlonge=smoothstep(.005,.022,length(fwidth(vPos)));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.120,.063,.030),longe*.8);').replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(mix(normal,normalize(vFora),longe));');};
export function criarCabeca(junta){const g=new THREE.Group();g.name='CabecaNova';g.scale.setScalar(TAM*INFO.E);g.position.set(0,ALTO,FUNDO).sub(junta);
 const pele=mat({map:PINTURA,color:'#e6e6e6',roughness:.66},.30),cor=mat({vertexColors:true,color:'#e6e6e6',roughness:.66},.30),fio=mat({vertexColors:true,color:'#f0f0f0',roughness:.55,side:THREE.DoubleSide},.26,true),r={};
 for(const[n,m]of[['cabeca',pele],['orelhas',cor],['fios',fio],['palpebras',cor]]){const o=r[n]=new THREE.Mesh(geo(INFO[n]),m);o.name=n;o.frustumCulled=false;g.add(o);}
 r.palpebras.visible=false;return{grupo:g,palpebras:r.palpebras};}

// pescoço inteiriço: nasce dentro da gola, abre até a borda de baixo da cabeça e dobra junto com ela
const passo=(x,a,b)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);},curva=(x,xs,ys)=>{let i=0;while(i<xs.length-2&&x>xs[i+1])i++;const t=passo(x,xs[i],xs[i+1]);return ys[i]+(ys[i+1]-ys[i])*t;};
export function criarPescoco(ossos){const N=64,H=36,Y0=.530,p=[],c=[],e=[],si=[],sw=[],ix=[],A=[0,30,60,90,120,150,180],corpo=new THREE.Color().setRGB(240/255,159/255,114/255,THREE.SRGBColorSpace),rosto=new THREE.Color().setRGB(.92,.63,.486,THREE.SRGBColorSpace).multiplyScalar(.79),k=new THREE.Color();
 for(let i=0;i<=H;i++)for(let j=0;j<=N;j++){const f=j/N*Math.PI*2-Math.PI,g=Math.abs(f)*180/Math.PI,s=Math.sin(f),o=Math.cos(f);
  const alto=curva(g,A,[.672,.672,.670,.668,.664,.656,.654]),t=i/H,y=Y0+(alto-Y0)*t,u=Math.max(0,(y-.572)/(alto-.572)),w=Math.pow(u,curva(g,A,[2.4,2.4,2.4,2.2,1.6,1.15,1.05])),r=curva(g,A,[.098,.098,.100,.096,.086,.058,.052]);
  const largo=.044+.003*passo(y,.53,.545)*(1-passo(y,.56,.575)),bx=s*largo,bz=.006+o*(largo+.002),x=bx+(s*r-bx)*w,z=bz+(-.03+o*r-bz)*w,h=passo(y,.560,.640),b=1-passo(y,.530,.560),m=passo(y,.575,.655);
  p.push(x,y,z);k.copy(corpo).lerp(rosto,m);c.push(k.r,k.g,k.b);e.push(m);si.push(0,1,2,0);sw.push(b,(1-b)*(1-h),(1-b)*h,0);
  if(i<H&&j<N){const q=i*(N+1)+j;ix.push(q,q+1,q+N+2,q,q+N+2,q+N+1);}}
 // embaixo do queixo: tampa presa só na cabeça, da borda do queixo até dentro do pescoço
 const b0=p.length/3,Q=32,D=8;for(let i=0;i<=D;i++)for(let j=0;j<=Q;j++){const g=(j/Q*2-1)*66,a=Math.abs(g),f=g*Math.PI/180,t=i/D,r0=curva(a,[0,30,52,66],[.146,.128,.108,.094]),y0=curva(a,[0,30,52,66],[.592,.606,.640,.668]),r=r0+(.035-r0)*t,y=y0+(.640+.028*passo(a,30,66)-y0)*t;
  p.push(Math.sin(f)*r,y,-.03+Math.cos(f)*r);c.push(rosto.r*1.12,rosto.g*1.10,rosto.b*1.08);e.push(1.5);si.push(2,0,0,0);sw.push(1,0,0,0);if(i<D&&j<Q){const q=b0+i*(Q+1)+j;ix.push(q,q+Q+2,q+1,q,q+Q+1,q+Q+2);}}
 const G=new THREE.BufferGeometry(),F=(a,n)=>new THREE.Float32BufferAttribute(a,n);G.setAttribute('position',F(p,3));G.setAttribute('color',F(c,3));G.setAttribute('sobe',F(e,1));G.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4));G.setAttribute('skinWeight',F(sw,4));G.setIndex(ix);G.computeVertexNormals();
 const n=G.attributes.normal;for(let i=0;i<=H;i++){const a=i*(N+1),b=a+N,v=[0,1,2].map(d=>(n.array[a*3+d]+n.array[b*3+d])/2);n.setXYZ(a,...v);n.setXYZ(b,...v);}
 const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6,side:THREE.DoubleSide});m.onBeforeCompile=s=>{s.vertexShader='attribute float sobe;varying float vSobe;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvSobe=sobe;');s.fragmentShader='varying float vSobe;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*mix(.1,.3,vSobe);');};m.customProgramCacheKey=()=>'pescoco';
 const o=new THREE.SkinnedMesh(G,m);o.name='PescocoNovo';o.frustumCulled=false;o.bind(new THREE.Skeleton([ossos.chest,ossos.neck,ossos.head]),new THREE.Matrix4());return o;}
