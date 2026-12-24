import * as THREE from 'three';
// ruído periódico em textura: R=fbm, G=células (rendas de espuma), B=fbm fino, A=cristas
export function noiseTex(n=512){
 const rnd=(()=>{let s=1234567;return()=>((s=Math.imul(s^s>>>15,2246822519)^Math.imul(s^s>>>13,3266489917))>>>0)/4294967296;})();
 const lat=f=>{const g=new Float32Array(f*f);for(let i=0;i<f*f;i++)g[i]=rnd();return(x,y)=>{const X=x*f,Y=y*f,i=Math.floor(X),j=Math.floor(Y);let a=X-i,b=Y-j;a=a*a*a*(a*(a*6-15)+10);b=b*b*b*(b*(b*6-15)+10);const q=(u,v)=>g[((v%f)+f)%f*f+((u%f)+f)%f];return(q(i,j)*(1-a)+q(i+1,j)*a)*(1-b)+(q(i,j+1)*(1-a)+q(i+1,j+1)*a)*b;};};
 const cells=f=>{const p=[];for(let i=0;i<f*f;i++)p.push(rnd(),rnd());return(x,y)=>{const X=x*f,Y=y*f,i=Math.floor(X),j=Math.floor(Y);let a=9,b=9;for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){const k=((j+v+f)%f*f+(i+u+f)%f)*2,d=Math.hypot(i+u+p[k]-X,j+v+p[k+1]-Y);if(d<a){b=a;a=d;}else if(d<b)b=d;}return b-a;};};
 const A=[4,8,16,32,64,128].map(lat),B=[16,32,64,128,256].map(lat),C=[4,8,16,32].map(lat),w1=cells(9),w2=cells(23),D=[6,12].map(lat);
 const cpu=new Float32Array(n*n),o=new Uint16Array(n*n*4),hf=THREE.DataUtils.toHalfFloat;
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=i/n,y=j/n;let a=0,b=0,c=0,m=.5;for(const f of A){a+=f(x,y)*m;m*=.5;}m=.5;for(const f of B){b+=f(x,y)*m;m*=.55;}m=.5;for(const f of C){c+=(1-Math.abs(f(x,y)*2-1))*m;m*=.5;}
  const wx=x+.05*(D[0](x,y)-.5)+.03*(D[1](x,y)-.5),wy=y+.05*(D[0](y,x)-.5)+.03*(D[1](y,x)-.5);
  const w=Math.max(1-w1(wx,wy)*3.2,(1-w2(wx,wy)*3)*.75,0);const k=(j*n+i)*4;o[k]=hf(a);cpu[j*n+i]=a;o[k+1]=hf(Math.min(1,w));o[k+2]=hf(b*.9);o[k+3]=hf(c);}
 const t=new THREE.DataTexture(o,n,n,THREE.RGBAFormat,THREE.HalfFloatType);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;t.userData.r=cpu;return t;}
