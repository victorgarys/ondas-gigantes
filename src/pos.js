// Acabamento da imagem: brilho, desfoque de velocidade e cor de cinema
import * as THREE from 'three';
export function criarPos(renderer,scene,cam,shared){
 const o={type:THREE.HalfFloatType,depthBuffer:false},rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4}),ch=[0,1,2,3,4,5].map(()=>new THREE.WebGLRenderTarget(4,4,o));
 const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),qs=new THREE.Scene(),qc=new THREE.Camera();q.frustumCulled=false;qs.add(q);const vs=`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`;
 const mk=(fs,u,x={})=>new THREE.ShaderMaterial({vertexShader:vs,fragmentShader:'varying vec2 v;'+fs,uniforms:u,depthTest:false,...x});
 const dn=mk(`uniform sampler2D t;uniform vec2 px;uniform float first;void main(){vec3 c=vec3(0.);for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)c+=min(texture2D(t,v+vec2(i,j)*px).rgb,vec3(12.));c/=9.;if(first>.5)c*=smoothstep(.95,2.2,max(c.r,max(c.g,c.b)));gl_FragColor=vec4(c,1.);}`,{t:{value:null},px:{value:new THREE.Vector2()},first:{value:0}});
 const us=mk(`uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)c+=texture2D(t,v+vec2(i,j)*px).rgb;gl_FragColor=vec4(c/9.*.8,1.);}`,{t:{value:null},px:{value:new THREE.Vector2()}},{blending:THREE.AdditiveBlending,transparent:true});
 const fin=mk(`uniform sampler2D t,b;uniform sampler2D ruido;uniform vec2 foc;uniform float asp,vel,agua,cort,tempo;
  vec3 h3(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.xxy+q.yzz)*q.zyx);}
  vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
  void main(){vec2 uv=v;float br=0.;
   // gotas na lente depois do tombo
   if(agua>.02)for(int i=0;i<2;i++){float s=i==0?5.5:12.;vec2 g=v*vec2(asp,1.)*s;vec3 c0=h3(vec2(floor(g.x),float(i)*7.));g.y+=tempo*.10*c0.x*float(i<2)+c0.y*9.;vec2 id=floor(g),f=fract(g)-.5;vec3 h=h3(id+float(i)*31.);vec2 p=f-(h.xy-.5)*.55;p.y*=.86;float rr=(.05+.17*h.z*h.z)*smoothstep(0.,.3,agua-.25-h.x*.5)*step(h.y,.42)*smoothstep(.10,.34,length((v-foc)*vec2(asp,1.)));if(rr>.01){float dd=length(p)/rr;if(dd<1.){float e=1.-dd*dd;uv-=p/s*1.7*e*vec2(1./asp,1.);br+=smoothstep(.45,.0,length(p/rr-vec2(-.32,.38)))*.34-smoothstep(.72,1.,dd)*.07;}}}
   vec2 d=uv-foc;float r=length(d*vec2(asp,1.));float k=smoothstep(.32,1.05,r)*vel;vec3 c=vec3(0.);float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5);for(int i=0;i<10;i++)c+=min(texture2D(t,uv-d*k*(float(i)+j)/10.).rgb,vec3(20.));c/=10.;
   {vec2 q=1./vec2(textureSize(t,0));vec3 m=(min(texture2D(t,uv+vec2(q.x,0.)).rgb,vec3(4.))+min(texture2D(t,uv-vec2(q.x,0.)).rgb,vec3(4.))+min(texture2D(t,uv+vec2(0.,q.y)).rgb,vec3(4.))+min(texture2D(t,uv-vec2(0.,q.y)).rgb,vec3(4.)))*.25;c=max(c+clamp(c-m,-.18,.18)*.55*(1.-smoothstep(.0,.02,k)),0.);} // nitidez
   c+=texture2D(b,v).rgb*.10;c=c*(1.+br)+max(br,0.)*.35;c=aces(c*.88);c=mix(vec3(dot(c,vec3(.25,.65,.1))),c,1.20);c=clamp(c,0.,1.);c=mix(c,c*c*(3.-2.*c),.14);c*=mix(vec3(.96,1.,1.05),vec3(1.05,1.,.94),dot(c,vec3(.333)));
   vec2 e=v-.5;c*=1.-dot(e,e)*.55;
   // cortina de espuma que leva de uma praia para outra
   if(cort>0.){vec2 p=vec2(v.x*asp+cort*1.1,v.y);float n1=texture2D(ruido,p*.33).r,n2=texture2D(ruido,p*.55+vec2(0.,n1*.2)).g,n3=texture2D(ruido,p*1.7).b,x=v.x+(n1-.5)*.75+(n3-.45)*.22,E1=1.45-1.95*min(cort,1.),E2=1.45-1.95*max(cort-1.,0.);float a=smoothstep(E1-.02,E1+.05,x)*(1.-smoothstep(E2-.05,E2+.02,x)),fo=clamp(.25+n2*.55+n3*.75-.25*n1,0.,1.),bo=max(smoothstep(E1+.30,E1,x),smoothstep(E2-.30,E2,x));c=mix(c,mix(mix(vec3(.10,.42,.50),vec3(.30,.62,.68),n1),vec3(.86,.94,.95),smoothstep(.35,.8,fo+bo*.35)),a);}c=pow(c,vec3(1./2.2));gl_FragColor=vec4(c+(j-.5)*.012,1.);}`,{t:{value:rt.texture},b:{value:ch[0].texture},foc:{value:new THREE.Vector2(.5,.5)},asp:{value:1},vel:{value:.02},agua:{value:0},cort:{value:0},tempo:{value:0},ruido:shared.noise});
 const pass=(m,t)=>{q.material=m;renderer.setRenderTarget(t);renderer.render(qs,qc);};
 return{u:fin.uniforms,tamanho(w,h){rt.setSize(w,h);ch.forEach((c,i)=>c.setSize(Math.max(2,w>>i+1),Math.max(2,h>>i+1)));fin.uniforms.asp.value=w/h;},
 desenhar(){renderer.autoClear=true;renderer.setRenderTarget(rt);renderer.render(scene,cam);let s=rt;ch.forEach((c,i)=>{dn.uniforms.t.value=s.texture;dn.uniforms.px.value.set(1/s.width,1/s.height);dn.uniforms.first.value=i?0:1;pass(dn,c);s=c;});
  renderer.autoClear=false;for(let i=5;i>0;i--){us.uniforms.t.value=ch[i].texture;us.uniforms.px.value.set(1/ch[i].width,1/ch[i].height);pass(us,ch[i-1]);}pass(fin,null);}};}
