import * as THREE from 'three';
import {glsl,profTex,brk,tam} from './wave.js';import {skyGLSL} from './sky.js';
export function makeOcean(shared,q=1){
 const nx=Math.round(1000*q),nu=Math.round(620*q),xs=[],us=[];
 for(let i=0;i<nx;i++){const a=(i/(nx-1)*2-1);xs.push(a*95+Math.sign(a)*Math.pow(Math.abs(a),9)*7000);}
 const a0=Math.round(110*q),a1=Math.round(400*q);for(let i=0;i<a0;i++)us.push(-1+i/a0);for(let i=0;i<a1;i++)us.push(i/a1);for(let i=0;i<nu-a0-a1;i++)us.push(1+i/(nu-a0-a1-1));
 const pos=new Float32Array(nx*nu*3);let k=0;for(let j=0;j<nu;j++)for(let i=0;i<nx;i++){pos[k++]=xs[i];pos[k++]=us[j];pos[k++]=0;}
 const idx=new Uint32Array((nx-1)*(nu-1)*6);k=0;for(let j=0;j<nu-1;j++)for(let i=0;i<nx-1;i++){const a=j*nx+i;idx[k++]=a;idx[k++]=a+nx;idx[k++]=a+1;idx[k++]=a+1;idx[k++]=a+nx;idx[k++]=a+nx+1;}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setIndex(new THREE.BufferAttribute(idx,1));
 const m=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{...shared,brk,tam,prof:{value:profTex}},
 vertexShader:/*glsl*/`${glsl}
 uniform float time,travel;uniform sampler2D noise;varying vec3 w,nrm,tx,ts;varying vec4 inf;varying float vol;float vb;
 vec4 full(float x,float u){vec4 s=surf(x,u);float flow=x+travel;
  // ondulação solta fora da parede
  float k=clamp(1.-exp(-abs(s.w)/16.),0.15,1.);float d=exp(-length(s.xz)/700.);
  float o=sin(flow*.11+s.w*.17)*.22+sin(flow*.23-s.w*.13+1.)*.14+sin(s.w*.31+flow*.05)*.16;
  o+=(textureLod(noise,vec2(flow,s.w+time*3.)*.012,1.).r-.5)*1.5+(textureLod(noise,vec2(flow,s.w)*.035,2.6).r-.5)*.5;
  s.y+=o*k*d;
  // espuma volumosa na parte quebrada
  float ph=phaseX(x),br=smoothstep(2.9,3.9,ph)*smoothstep(-14.,-3.,s.w/tam)*smoothstep(17.,8.,s.w/tam);
  float fq=1./mix(1.,tam,.65);vec2 bq=vec2(flow,s.w)*fq;float b=textureLod(noise,bq*vec2(.03,.045)-vec2(0.,time*.12*fq),2.6).r,b2=textureLod(noise,bq*vec2(.09,.1)-vec2(0.,time*.2*fq),4.).r;
  float b3=textureLod(noise,bq*vec2(.21,.23)-vec2(0.,time*.34*fq),5.2).r;s.y+=br*mix(1.,tam,.6)*((b-.35)*4.5+(b2-.45)*2.6+(b3-.45)*1.1);s.z+=br*((b-.4)*3.+(b2-.45)*1.6);vb=br*((b-.42)*1.3+(b2-.45)*1.5+(b3-.45)*.9);
  // lábio irregular
  float lip=smoothstep(.05,.0,abs(u-7./19.))*smoothstep(1.2,2.,ph);
  s.y+=lip*mix(1.,tam,.7)*(textureLod(noise,vec2(flow*.05*fq,time*.05),2.).r-.5)*1.6;
  return s;}
 void main(){float x=position.x,u=position.y;vec4 s=full(x,u);vol=vb;float ex=max(.12,abs(x)*.004),eu=u<0.||u>1.?.008:4./511.; // passo inteiro da tabela de perfis: sem isso aparecem riscos
  vec3 a=full(x+ex,u).xyz-full(x-ex,u).xyz,b=full(x,u+eu).xyz-full(x,u-eu).xyz;
  tx=normalize(a);ts=normalize(b+vec3(0,0,1e-5));nrm=normalize(cross(ts,tx));w=s.xyz;inf=vec4(phaseX(x),u,s.w,s.y/heightX(x));
  gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
 fragmentShader:/*glsl*/`${skyGLSL}
 uniform float tam;uniform vec3 cFundo,cMeio,cLuz,cLuz2,cEspS,cEspA,cEspL;uniform float time,travel;uniform sampler2D noise,caminho;uniform vec3 surfer;uniform vec4 wake;varying vec3 w,nrm,tx,ts;varying vec4 inf;varying float vol;
 float crestZ(float x){return -26.*(1.-exp(-x*x/16000.));}
 float heightX(float x){return 9.*tam*(.5+.5*exp(-(x-5.)*(x-5.)/9000.));}
 vec3 dn(vec2 p,float s){float e=1./512.;float a=texture2D(noise,p).r;return vec3(a-texture2D(noise,p+vec2(e,0)).r,a-texture2D(noise,p+vec2(0,e)).r,a)*vec3(s,s,1.);}
 const mat2 G1=mat2(.848,.530,-.530,.848),G2=mat2(.407,-.914,.914,.407); // camadas giradas: o desenho não vira grade
 vec3 dm(vec2 p,float s){float e=4./512.;float a=textureLod(noise,p,2.6).r;return vec3((a-textureLod(noise,p+vec2(e,0),2.6).r)*.42,(a-textureLod(noise,p+vec2(0,e),2.6).r)*.42,a)*vec3(s,s,1.);} // ondas largas, sem o granulado que virava xadrez
 void main(){vec3 Vv=cameraPosition-w;float d=length(Vv);vec3 V=Vv/d;vec3 N=normalize(nrm);if(dot(N,V)<0.)N=-N;
  float ph=inf.x,u=inf.y,s=inf.z,hy=inf.w;float idx=u*19.;float H=heightX(w.x);
  float inWall=smoothstep(5.8,6.5,idx)*smoothstep(15.,13.,idx)*smoothstep(.3,1.2,ph);
  // água sobe pela parede e corre para trás
  // (o esticamento na base é fixo: se dependesse do tempo, a água ficaria riscada em partidas longas)
  vec2 q=vec2(w.x+travel,s+time*2.6+62.*smoothstep(15.,13.,idx)*smoothstep(.3,1.2,ph));
  float lod=exp(-d/160.);
  vec3 n1=dm(q*vec2(.021,.03),7.),n2=dn(G1*q*vec2(.07,.06)+.3,4.5),n3=dn(G2*q*.19+vec2(.1,time*.02),2.4),n4=dm(q*.011,8.),n5=dn(G1*q*.47+vec2(time*.03,.2),2.6);n3.xy=n3.xy*G2;n2.xy=n2.xy*G1;n5.xy=n5.xy*G1;float perto=exp(-d/42.);
  float str=mix(1.,.62,inWall);
  vec2 g=(n4.xy*.8+n1.xy+n2.xy*.9+n3.xy*.95*lod+n5.xy*.75*perto)*str*mix(.35,1.,lod);
  vec3 n=normalize(N+(tx*g.x+ts*g.y)*1.35);
  float nv=max(dot(n,V),0.02);float F=.02+.98*pow(1.-nv,5.);F*=mix(.65,1.,lod);
  // sombra que a própria onda faz
  float dz=w.z-crestZ(w.x);float top=H*mix(1.,.56,smoothstep(3.,4.,ph));
  float so=smoothstep(-1.2,1.6,w.y+max(dz,0.)*sun.y/-sun.z-top);
  // no fundo do tubo a parede passa para trás da crista: a sombra clareia aos poucos, sem risco no meio da onda
  float dentro=max(so,.62*smoothstep(0.,-.34*H,dz));float sh=mix(1.,dentro,smoothstep(6.7,7.5,idx));
  sh=mix(sh,1.,smoothstep(1.,.3,ph)*.4);
  float mu=max(dot(-V,sun),0.);
  // corpo da água
  vec3 deep=cFundo,mid=cMeio;
  float up=clamp(n.y,0.,1.);
  vec3 body=mix(deep,mid,.18+.5*up*sh+.25*clamp(hy,0.,1.));
  body+=cMeio*vec3(0.,.37,.29)*(n1.z-.45)*2.;
  // luz atravessando a crista (turquesa)
  float thin=pow(clamp(hy,0.,1.05),3.2)*smoothstep(.15,1.1,ph)*smoothstep(-.6,.5,dz)*smoothstep(4.1,3.3,ph)*smoothstep(5.7,7.,idx);
  float vein=.65+.7*texture2D(noise,q*vec2(.05,.012)).r;
  float back=.55+.95*pow(mu,1.5);
  body+=cLuz*thin*back*vein+cLuz2*pow(thin,3.)*back*.45;
  vec3 R=reflect(-V,n);R.y=abs(R.y)+.015;
  vec3 refl=skyAt(normalize(R),2.+3.*(1.-lod));
  refl=min(refl,vec3(1.5));refl*=mix(.42,1.,mix(sh,1.,1.-inWall*.6));
  vec3 col=mix(body,refl,F);
  // brilho do sol
  vec3 hh=normalize(V+sun);float nh=max(dot(n,hh),0.);float cint=texture2D(noise,G2*q*.62+vec2(time*.05,0.)).b*.5+texture2D(noise,G1*q*.31-vec2(0.,time*.04)).b*.5;cint=mix(.16,smoothstep(.44,.62,cint),perto*.95);float gl=pow(nh,420.)*11.*cint*cint+pow(nh,60.)*.32*(.3+cint);
  col+=cSol*gl*sh*(.25+F*2.);
  // espuma
  vec2 wq=q+(vec2(texture2D(noise,q*.021+.21).r,texture2D(noise,q*.021+.67).r)-.5)*11.+(vec2(texture2D(noise,q*.09+.4).r,texture2D(noise,q*.09+.8).r)-.5)*2.4;
  float f1=texture2D(noise,wq*vec2(.045,.06)).g,f2=texture2D(noise,wq*vec2(.13,.16)+.37).g,f3=texture2D(noise,wq*vec2(.37,.41)+.13).g,fb=texture2D(noise,q*.017).r,ff=texture2D(noise,q*vec2(.2,.2)).b;
  float str2=texture2D(noise,vec2(q.x*.16,s*.018+time*.06)).b;
  float foam=0.,A=0.; // A = quanto de espuma há ali; o desenho dela abre em renda conforme se desfaz
  float patchy=smoothstep(.50,.70,fb+.12*(n4.z-.5));
  A=patchy*(.34+.22*fb)*(1.-smoothstep(0.,.5,inWall));float fio=texture2D(noise,vec2(q.x*.30+1.3*fb+.25*f2,s*.034+time*.05)).b,fio2=texture2D(noise,vec2(q.x*.11+.5*fb,s*.016+time*.03)+.4).a;foam+=smoothstep(.36,.62,fio*.55+(fio2-.4)*.6)*smoothstep(.42,.64,fb)*.24*inWall*smoothstep(.02,.5,hy);
  foam+=smoothstep(.55,.72,str2)*inWall*smoothstep(1.,2.4,ph)*smoothstep(.15,.95,hy)*.32;
  float lipE=exp(-pow((idx-7.)/.75,2.))*smoothstep(1.1,2.1,ph);foam+=lipE*(.35+1.1*ff);
  float crestSp=exp(-pow((idx-6.2)/.8,2.))*smoothstep(.9,1.8,ph);foam+=crestSp*smoothstep(.4,.7,ff)*.8;
  float br=smoothstep(2.75,3.5,ph)*smoothstep(-13.,-2.,s/tam)*smoothstep(30.,12.,s/tam);A=max(A,br*(.80+.45*(ff-.4)+vol*.35));
  float base=smoothstep(1.6,3.,ph)*exp(-pow((idx-16.)/1.4,2.));A=max(A,base*(.52+.35*fb));
  float trail=smoothstep(1.8,3.2,ph)*smoothstep(5.,-2.,s/tam)*smoothstep(-60.,-6.,s/tam);A=max(A,trail*(.50+.30*fb));
  float P=f1*.46+f2*.34+f3*.20+(ff-.42)*.75,lim=1.02-A*1.02;foam+=smoothstep(lim-.04,lim+.26,P)*smoothstep(.02,.16,A)*mix(.86,1.,smoothstep(.4,.9,A));
  // água cheia de bolhas em volta da espuma: mais clara e leitosa
  float bolha=smoothstep(.12,.85,A)*(1.-inWall*.5);col=mix(col,(cLuz*.62+cMeio*1.25+cEspS*.16)*(.55+.65*sh)*(.75+.6*ff),bolha*.55);
  // rastro da prancha
  float bx=surfer.x-w.x;vec2 tr=wake.z>.5?texture2D(caminho,vec2(bx/45.,.5)).xy:vec2(wake.x+wake.y*bx,1.);float ws=tr.x;float wd=abs(s-ws),ww=.22+bx*.075;
  if(bx>-.3&&bx<45.&&wake.w>0.){float e=exp(-bx/20.);float core=smoothstep(ww,ww*.35,wd);float edge=exp(-pow((wd-ww)/(.12+bx*.03),2.));
   foam+=(core*smoothstep(.38,.85,ff+f1*.5)*.75+edge*smoothstep(.2,.6,ff)*.7)*e*tr.y*smoothstep(-.3,.6,bx);}
  foam=clamp(foam,0.,1.);
  vec3 fn=normalize(N+(tx*(n2.x+n3.x)+ts*(n2.y+n3.y))*2.2);
  vec2 ls=normalize(vec2(dot(sun,tx),dot(sun,ts))+1e-4)*.30;vec2 wl=wq+ls;float P2=texture2D(noise,wl*vec2(.13,.16)+.37).g*.55+texture2D(noise,wl*vec2(.37,.41)+.13).g*.45,rel=clamp((f2*.55+f3*.45-P2)*1.5,-.5,.5)*lod;
  float fl=clamp(dot(fn,sun)*.6+.4+rel*.55,0.,1.25);
  vec3 fc=mix(cEspS,cEspA,clamp(fn.y*.5+.5,0.,1.))+cEspL*fl*sh*.85+vec3(.0,.10,.10)*thin;
  fc*=(.74+.42*ff)*(1.+rel*.35)*mix(1.,clamp(.80+vol*.85,.46,1.22),br);fc=mix(fc*vec3(.74,.93,1.)+cLuz*.10,fc,smoothstep(.25,.95,foam));col=mix(col,fc,foam*.94);
  // sombra do surfista
  if(wake.w>0.){vec3 to=surfer-w;float t=dot(to,vec3(0,1,0));float r=length(to-vec3(0,1,0)*t);col*=1.-.45*exp(-r*r*1.6)*smoothstep(4.,0.,abs(t));}
  col=haze(col,V,d,.0013);
  gl_FragColor=vec4(col,1.);}`});
 const o=new THREE.Mesh(g,m);o.frustumCulled=false;return o;}
