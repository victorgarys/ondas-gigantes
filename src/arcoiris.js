// Faixa de arco-íris que a prancha deixa na água durante o turbo da estrela
import * as THREE from 'three';
export function criarArcoiris(scene){const N=70,pos=new Float32Array(N*2*3),k=new Float32Array(N*2*2),ix=[];for(let i=0;i<N;i++){k[i*4]=0;k[i*4+2]=1;if(i<N-1){const a=i*2;ix.push(a,a+1,a+2,a+2,a+1,a+3);}}
 const g=new THREE.BufferGeometry(),ap=new THREE.BufferAttribute(pos,3),ak=new THREE.BufferAttribute(k,2);ap.setUsage(THREE.DynamicDrawUsage);ak.setUsage(THREE.DynamicDrawUsage);g.setAttribute('position',ap);g.setAttribute('k',ak);g.setIndex(ix);
 const o=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,vertexShader:`attribute vec2 k;varying vec2 c;void main(){c=k;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 c;void main(){float h=floor(c.x*6.)/6.*.80;vec3 r=clamp(abs(fract(h+vec3(0.,.6667,.3333))*6.-3.)-1.,0.,1.);float b=smoothstep(0.,.06,c.x)*smoothstep(1.,.94,c.x);gl_FragColor=vec4(mix(vec3(1.),r*r,.86)*1.25,b*c.y*.85);}`}));
 o.frustumCulled=false;o.renderOrder=3;o.visible=false;scene.add(o);let h=[];
 return{atualizar(dt,liga,p,fw,side,up,W,E){for(const q of h){q.t+=dt;q.x-=W*dt;}h=h.filter(q=>q.t<1.1).slice(0,N);if(liga){const l=.26*E,x=p.x-fw.x*.45*E+up.x*.12,y=p.y-fw.y*.45*E+up.y*.12+.08,z=p.z-fw.z*.45*E+up.z*.12;h.unshift({t:0,x,y,z,a:side.x*l,b:side.y*l,c:side.z*l});}
  o.visible=h.length>1;if(!o.visible)return;for(let i=0;i<N;i++){const q=h[Math.min(i,h.length-1)],f=i<h.length?Math.pow(1-q.t/1.1,.8):0;for(let s=0;s<2;s++){const j=(i*2+s)*3,m=s*2-1;pos[j]=q.x+q.a*m;pos[j+1]=q.y+q.b*m;pos[j+2]=q.z+q.c*m;k[(i*2+s)*2+1]=f;}}ap.needsUpdate=ak.needsUpdate=true;}};}
