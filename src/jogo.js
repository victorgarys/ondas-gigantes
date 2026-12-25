import * as THREE from 'three';
import {surf,phase,brk,crestZ,tam} from './wave.js';import {noiseTex} from './tex.js';import {makeOcean} from './ocean.js';import {makeSpray} from './spray.js';import {criarCortina,AVANCA} from './cortina.js';import {PRAIAS,cores} from './praias.js';import {criarMundo} from './mundo.js';
import {criarPos} from './pos.js';import {criarRastro,criarGotas} from './rastro.js';import {criarSurfista} from './animacao.js';import {novoJogo,passo,piloto,frameAt,entrar} from './fisica.js';import {criarRemada} from './remada.js';import {criarItens} from './itens.js';import {criarBichos} from './bichos.js';import {criarQueda} from './queda.js';import {criarArcoiris} from './arcoiris.js';import {criarPranchas} from './pranchas.js';import {criarSom} from './som.js';import {TRILHAS,DA_PRAIA} from './trilhas.js';import {criarPlayer} from './player.js';import {criarTela,criarComandos} from './tela.js';import {criarNavega} from './navega.js';
const Q=new URLSearchParams(location.search),V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t);},amort=(k,dt)=>1-Math.exp(-k*dt);
const T0=performance.now(),marca=n=>Q.has('teste')&&console.log(n,(performance.now()-T0)|0);await new Promise(r=>setTimeout(r,60)); // deixa o "Carregando" aparecer
const renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance'});renderer.setPixelRatio(1);document.getElementById('cena').append(renderer.domElement);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(60,1,.1,14000);
const ruido=noiseTex();marca('ruido');const rastro=criarRastro();
const shared=cores({oco:{value:0},abre:{value:0},longe:{value:0},sky:{value:null},sun:{value:V()},noise:{value:ruido},time:{value:20},travel:{value:220},surfer:{value:V()},wake:{value:new THREE.Vector4(0,0,1,1)},caminho:{value:rastro.tex}});
const dome=new THREE.Mesh(new THREE.SphereGeometry(9000,64,32),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:shared,vertexShader:`varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);}`,fragmentShader:`uniform sampler2D sky,noise;varying vec3 w;void main(){vec3 r=normalize(w);vec2 e=vec2(atan(r.z,r.x)/6.2831853+.5,asin(r.y)/3.14159265+.5),n=e*vec2(26.,13.);
 // as nuvens ganham contorno fino e nitidez na hora de aparecer na tela
 vec2 d=(vec2(textureLod(noise,n,0.).r,textureLod(noise,n+.37,0.).r)-.5)*.0019+(vec2(textureLod(noise,n*3.1,0.).b,textureLod(noise,n*3.1+.6,0.).b)-.42)*.0007;d*=smoothstep(.0,.10,r.y);vec3 c=textureLod(sky,e+d,0.).rgb,m=textureLod(sky,e+d,3.2).rgb;c=max(c+clamp(c-m,-.10,.22)*.42,0.);gl_FragColor=vec4(c,1.);}`}));
dome.frustumCulled=false;dome.renderOrder=-1;scene.add(dome);
// cada vez que o jogo abre, começa na praia seguinte
const NP=PRAIAS.length;let ultima=-1;try{ultima=+(localStorage.getItem('og-praia')??-1);}catch{}const guarda=i=>{try{localStorage.setItem('og-praia',i);}catch{}};
const mundo=criarMundo(renderer,scene,shared);mundo.ja(Q.has('praia')?+Q.get('praia'):((ultima|0)+1+NP)%NP);guarda(mundo.atual);marca('praia');
const itens=criarItens(scene),faiscas=criarGotas(shared,900,`varying vec2 c;varying vec4 k;varying vec3 w;void main(){float r=length(c);if(r>1.)discard;gl_FragColor=vec4(vec3(2.4,1.5,.35)+vec3(1.5)*smoothstep(.5,0.,r),smoothstep(1.,.2,r)*min(1.,k.x*1.6));}`);scene.add(faiscas.mesh);const gotas=criarGotas(shared),surfista=criarSurfista();marca('surfista');
scene.add(makeOcean(shared,+(Q.get('malha')||.75)),makeSpray(shared),criarCortina(shared),gotas.mesh,surfista.grupo);
marca('cena');const pos=criarPos(renderer,scene,cam,shared),som=criarSom(),comandos=criarComandos();
// ondulação fina, igual à do shader, para a prancha não afundar nem flutuar
const R=ruido.userData.r,NR=512,nR=(u,v)=>{const X=(u-Math.floor(u))*NR-.5,Y=(v-Math.floor(v))*NR-.5,i=Math.floor(X),j=Math.floor(Y),a=X-i,b=Y-j,q=(x,y)=>R[((y+NR)%NR)*NR+(x+NR)%NR];return(q(i,j)*(1-a)+q(i+1,j)*a)*(1-b)+(q(i,j+1)*(1-a)+q(i+1,j+1)*a)*b;};
const ondinha=(x,s)=>{const f=x+shared.travel.value,k=cl(1-Math.exp(-Math.abs(s)/16),.15,1);return k*(Math.sin(f*.11+s*.17)*.22+Math.sin(f*.23-s*.13+1)*.14+Math.sin(s*.31+f*.05)*.16+(nR(f*.012,(s+shared.time.value*3)*.012)-.5)*1.5+(nR(f*.035,s*.035)-.5)*.5);};
const bichos=criarBichos(scene,{gotas,shared,ondinha}),tombo=criarQueda(surfista,{agua:bichos.agua,espirra:bichos.espirra,gotas,shared,fala:(t,s='')=>estado=='jogando'&&tela.aviso(t,s),som:k=>estado=='jogando'&&som[k]()});
const remada=criarRemada(surfista,{gotas,shared,som:(k,...a)=>estado=='jogando'&&som[k](...a)});const arco=criarArcoiris(scene);const pranchas=criarPranchas(surfista);try{pranchas.usa(+localStorage.getItem('og-prancha')||0);}catch{pranchas.usa(0);}
// ---- estado
let ESC=1.9;let g=novoJogo(),estado='carregando',auto={},escala=1,recorde=0;try{recorde=+localStorage.getItem('og-recorde')||0;}catch{}
const tela=criarTela({jogar,pausar,comecar:()=>{som.iniciar();som.clique();},saiuCapa:()=>chegaDaCapa(player.sai()),som:()=>som.alternar(),volume:(q,v)=>{som.iniciar();som.volume(q,v);if(q=='sons')som.moeda();},volumes:som.volumes,mudo:som.mudo,camera:()=>trocarCamera(),prancha:i=>{pranchas.usa(i);som.iniciar();som.clique();tela.prancha(pranchas);},
 // a foto entra na hora; a praia de verdade fica pronta por trás e aparece no lugar dela
 praia:i=>{querJogar=false;tela.surfando(false);som.iniciar();som.clique();guarda(i);tela.praia(PRAIAS[i]);if(i==mundo.atual&&!via){clearTimeout(espera);espera=0;destino=null;tela.fundo(-1);return;}tela.fundo(i);clearTimeout(espera);destino=null;espera=setTimeout(()=>{espera=0;destino=i;},260);},
 vai:id=>{querJogar=false;tela.surfando(false);som.iniciar();som.clique();if(id=='praias')tela.praia(PRAIAS[destino??mundo.atual]);tela.mostra(id);if(id=='praias'&&destino!==null&&!via)tela.fundo(destino);camPronta=camPronta&&estado=='menu';},
 surfar:()=>{if(espera||destino!==null||via){querJogar=true;tela.surfando(true);}else jogar();},
 // sai da partida (pausa ou fim) para a tela das praias, guardando o recorde
 trocarPraia:()=>{if(g.pontos>recorde&&estado=='pausa'){recorde=Math.floor(g.pontos);try{localStorage.setItem('og-recorde',recorde);}catch{}}tela.recorde(recorde);som.paraTubarao();estado='menu';g=novoJogo();auto={};rastro.limpar();tela.limpa();destino=null;tela.praia(mundo.praia);tela.mostra('praias');som.clique();camPronta=false;}});let querJogar=false,espera=0;
let ensina=false; // mostra os comandos assim que ele fica em pé pela primeira vez
// ---- viagem entre praias: a cada 3 missões, uma cortina de espuma leva para a próxima
const POR_PRAIA=3,vez={};let volta=0;try{volta=(+localStorage.getItem('og-volta')||0)+1;localStorage.setItem('og-volta',volta);}catch{}
const musicaDe=p=>{const k=p.musica||p.id,l=DA_PRAIA[k];return l&&l[((vez[k]||0)+volta)%l.length];},tocaPraia=()=>{const p=mundo.praia,k=p.musica||p.id;som.musica(musicaDe(p));vez[k]=(vez[k]||0)+1;};let avisou=false;let destino=null,via=null,chegou=0,visitadas=new Set();
// da capa para o menu: vai para a praia escolhida no player, com a mesma música
function chegaDaCapa(f){const p=PRAIAS[f.praia],m=p.musica||p.id,n=DA_PRAIA[m].length;vez[m]=((DA_PRAIA[m].indexOf(f.k)-volta)%n+n)%n;guarda(f.praia);
 if(f.praia!=mundo.atual){if(mundo.preparando==f.praia&&mundo.pronto){mundo.trocar();tela.praia(mundo.praia);visitadas=new Set([mundo.atual]);}else{destino=f.praia;tela.praia(p);return;}}tocaPraia();}
function viajar(dt){const jogo=estado=='jogando';chegou+=dt;
 if(destino===mundo.atual&&!via){destino=null;if(estado=='menu')tela.fundo(-1);}if(querJogar&&estado=='menu'&&destino===null&&!via&&!espera){querJogar=false;tela.surfando(false);jogar();return;}
 if(destino!==null&&!via){mundo.preparar(destino);mundo.passo(jogo?4:10,jogo?6:26);if(mundo.pronto&&estado=='menu'&&tela.em=='praias'){mundo.trocar();tocaPraia();visitadas=new Set([mundo.atual]);chegou=0;avisou=false;destino=null;g=novoJogo();rastro.limpar();camPronta=false;tela.fundo(-1);}else if(mundo.pronto){via={t:0,trocou:false};som.prepara(musicaDe(PRAIAS[destino]));if(jogo)som.viagem();}}
 else if(jogo&&!via&&chegou>4){mundo.preparar((mundo.atual+1)%NP);if(!mundo.pronto)mundo.passo(2.2,2);else if(!avisou){avisou=true;som.prepara(musicaDe(PRAIAS[(mundo.atual+1)%NP]));}}
 if(via){via.t+=dt/(jogo?.95:.6);if(jogo)g.protege=Math.max(g.protege,1.1);if(via.t>=1&&!via.trocou){via.trocou=true;via.t=1;const seguinte=destino;if(mundo.preparando==destino&&mundo.pronto){mundo.trocar();tocaPraia();guarda(mundo.atual);visitadas.add(mundo.atual);chegou=0;avisou=false;if(!jogo&&espera===0&&destino===seguinte||jogo)tela.praia(mundo.praia);if(jogo){tela.cartao(mundo.praia);if(g.modo=='onda'||g.modo=='ar'){entrar(g,2);rastro.limpar();camPronta=false;}}}if(destino===seguinte)destino=null;}if(via.t>=2)via=null;}
 pos.u.cort.value=via?via.t:0;mundo.quadro(dt,cam);}
function jogar(){som.iniciar();som.clique();som.paraTubarao();som.preparaTubarao();g=novoJogo();g.mar=true;entrar(g,2.3);rastro.limpar();tela.limpa();tela.mostra('');visitadas=new Set([mundo.atual]);estado='jogando';camPronta=false;tremor=0;agua=0;ensina=true;setTimeout(()=>estado=='jogando'&&g.remada&&tela.aviso('Rema, Pedro!','','dica'),350);}
function pausar(){if(estado=='jogando'){estado='pausa';tela.tocando(TRILHAS[som.tocando]);tela.mostra('pausa');}else if(estado=='pausa'){estado='jogando';tela.mostra('');som.iniciar();}}
comandos.extra.Escape=comandos.extra.KeyP=pausar;// Ctrl+W sem querer: com partida aberta o navegador pergunta antes de fechar; em tela cheia (F) o atalho nem chega nele
addEventListener('beforeunload',e=>{if(estado=='jogando'||estado=='pausa'){if(estado=='jogando')pausar();e.preventDefault();e.returnValue='';}});
function telaCheia(){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().then(()=>navigator.keyboard?.lock?.(['KeyW','KeyS','KeyD','KeyA'])).catch(()=>{});}
comandos.extra.KeyF=telaCheia;comandos.extra.KeyC=()=>trocarCamera();comandos.extra.KeyM=()=>document.getElementById('bsom').click();comandos.extra.start=()=>tela.naCapa?tela.comecar():estado=='jogando'||estado=='pausa'?pausar():navega.confirma();
const navega=criarNavega({ativo:()=>estado!='jogando'&&estado!='carregando',capa:()=>tela.naCapa,trava:()=>estado=='fim'&&performance.now()-tela.desde<900,voltar(esc){if(estado=='pausa'&&!esc)pausar();else if(!tela.naCapa&&estado=='menu'&&tela.em=='praias')document.getElementById('voltap').click();}});
comandos.quandoAtivo(()=>estado=='jogando');// o navegador só libera som depois do primeiro toque ou tecla
for(const e of ['pointerdown','pointerup','keydown'])addEventListener(e,()=>som.iniciar());
addEventListener('blur',()=>estado=='jogando'&&!Q.has('teste')&&pausar());document.addEventListener('visibilitychange',()=>document.hidden&&estado=='jogando'&&!Q.has('teste')&&pausar());
// ---- surfista na tela
const fw=V(1),up=V(0,1),side=V(),p=V(),alvoF=V(),alvoU=V(),qA=new THREE.Quaternion(),qB=new THREE.Quaternion(),mA=new THREE.Matrix4();let incl=0,falta=0;
function bases(dt,direto){const f=g.f,a=g.ar;p.copy(f.p);p.y+=ondinha(f.p.x,f.s);p.agua=p.y;
 if(a){p.y+=a.h;p.z+=Math.sin(Math.PI*cl(a.t/a.T))*.8;const k=Math.sin(Math.PI*cl(a.t/a.T)),vy=a.vy-9.6*a.t;alvoU.copy(f.up).lerp(V(-.12,1,.3),.35+.6*k).normalize();alvoF.set(1,cl(vy*.07,-.45,.6),.05).addScaledVector(alvoU,-alvoU.dot(alvoF)).normalize();if(g.costas)alvoF.negate();alvoF.applyAxisAngle(alvoU,-a.giro);side.crossVectors(alvoF,alvoU).normalize();const mo=a.mortal*(g.costas?-1:1);alvoF.applyAxisAngle(side,mo);alvoU.applyAxisAngle(side,mo);}
 else{alvoU.copy(f.up);const rumo=-g.th;alvoF.copy(f.tx).multiplyScalar(Math.cos(rumo)).addScaledVector(f.ts,Math.sin(rumo));const r=cl(g.giroV*.10,-.45,.45);side.crossVectors(alvoF,alvoU);alvoU.addScaledVector(side,-r).normalize();alvoF.addScaledVector(alvoU,-alvoF.dot(alvoU)).normalize();}
 side.crossVectors(alvoF,alvoU).normalize();qB.setFromRotationMatrix(mA.makeBasis(alvoF,alvoU,side));direto?qA.copy(qB):qA.slerp(qB,amort(a?30:g.queda?14:13,dt));mA.makeRotationFromQuaternion(qA).extractBasis(fw,up,side);p.addScaledVector(up,.10);}
// ---- câmera
const lt=V(),cp=V(),ca=V(),cd=V(),ad=V();let lateral=true;try{lateral=localStorage.getItem('og-camera')!='atras';}catch{}
function trocarCamera(){lateral=!lateral;try{localStorage.setItem('og-camera',lateral?'lateral':'atras');}catch{}tela.camera(lateral);}
let camPronta=false,tremor=0,agua=0,tubSuave=0,fovS=60;
// CT = quanto a câmera se afasta: menos que o tamanho da onda, para a gigante parecer mesmo gigante
/** o vão do tubo em x: centro e folga (altura e largura) por onde a câmera pode andar */
const vao=(x,o={})=>{const par=surf(x,12.5/19),lab=surf(x,7/19),teto=surf(x,9.5/19),chao=surf(x,15/19),l=lab.z-par.z,h=teto.y-chao.y;o.z=par.z+l*.50;o.y=chao.y+h*.50;o.rz=Math.max(.3,l*.5-1.4);o.ry=Math.max(.25,h*.5-.85);return o;},vA={},vB={};let fundo=0;
function camera(dt){const T=tam.value,CT=Math.pow(T,.72),CU=Math.pow(T,.62);const ph=phase(g.x),tb=g.tubo>.15&&!g.queda&&!g.costas?1:0;tubSuave+=(tb-tubSuave)*amort(2.2,dt);const ar=g.ar?1:0,menu=estado=='menu'||estado=='fim';
 const deLado=estado=='menu'&&tela.em=='praias';if(estado=='menu'&&tela.em=='pranchas'){ // a prancha escolhida, de perto, ao lado das cartas
  const pe=cam.aspect<1,d=8.2;cd.copy(p).addScaledVector(g.f.up,3.4).addScaledVector(g.f.ts,3.6);cd.z+=d*.62;cd.y=Math.max(cd.y,2.2);cd.x+=1.2-(pe?0:3.2);ad.set(p.x-(pe?0:3.2),p.y+(pe?2.4:.8),p.z);}
 else if(menu&&!deLado){const a=shared.time.value*.05;cd.set(p.x+(-5+Math.sin(a)*2.5)*CT,mix(p.y*.4,3*CT,.4)+3.6*CT,p.z+18*CT);ad.set(p.x-(cam.aspect>1?4.2*CT:.5),mix(p.y,5*T,.6)+1.6,p.z-1);}
 else if(g.queda?.tubarao&&g.queda.t>1.3){ // de lado, com o Pedro e o tubarão no quadro
  const f=tombo.pos,b=tombo.tub,t=g.queda.t,voa=ss(6.1,6.6,t)*(1-ss(7.2,7.5,t)),k=t<2.4?.25:t>7.3?.75:.5,x=mix(f.x,b.on?b.pos.x:f.x,b.on?k:0),z=mix(f.z,b.on?b.pos.z:f.z,b.on?.4:0),d=mix(9.2,t>7.3?8.2:10.4,ss(2.2,3.2,t))+voa*2.5;cd.set(x+d*.34,f.agua+2.9+voa*.6,z+d);ad.set(x+.3,f.agua+.9+voa*1.3,z);}
 else if(g.queda?.golfinhos&&g.queda.t>1.3){ // de lado, com o Pedro e a turma no quadro; no saltão a câmera sobe junto
  const f=tombo.pos,t=g.queda.t,alto=cl((f.y-f.agua-1.2)/4),d=mix(6.6,8.8,ss(3,4.2,t))-1.2*ss(10.4,11.4,t)+alto*3.2;cd.set(f.x+d*.30,f.agua+2.0+alto*1.8,f.z+d);ad.set(f.x+.4,f.agua+.9+alto*2.4,f.z-.6);}
 else if(g.queda?.tras){const f=tombo.pos,m=ss(0,.9,g.queda.t);cd.set(p.x+3.5,Math.max(p.agua,surf(p.x,6/19).y)+mix(2.5,6.2,m),p.z+13.5);ad.set(f.x-.4,p.agua+1.1,mix(p.z,f.z,.5));} // passou por cima: a câmera sobe para ver atrás da crista
 else if(g.queda){{const f=1-Math.min(1,g.queda.t/1.1);cd.set(p.x+7.5-1.5*f,p.agua+4.2-1.2*f,p.z+11-3*f);ad.set(p.x+.9-.6*f,p.agua+1.0+.4*f,p.z+.8+.6*f);}} // vê a queda de fora da espuma
 else{const xc=Math.max(p.x-mix(8*CU,7.6*CU,tubSuave),brk.value-31);cd.set(xc,mix(p.y*.72+2.5*CU,p.y*.5+1.9*CU,tubSuave)+ar*.8,p.z+mix(6.4,4.2,tubSuave)*CU+ar*1.5);ad.set(p.x+mix(5,6,tubSuave),mix(p.y*.85+.9,p.y*.7+1,tubSuave)+ar*p.y*.13,p.z-mix(1.2,.2,tubSuave));
  // câmera da praia, em diagonal: mostra a parede inteira e a espuma vindo atrás
  if(lateral){const L=1-tubSuave,zc=mix(p.z,crestZ(p.x)+4*T,.6),alto=Math.max(0,p.y-7*T);lt.set(p.x-4.5*CT,5.2*CT+Math.min(p.y,7*T)*.2+alto*.3,zc+24*CT+alto*.35);cd.lerp(lt,L);lt.set(p.x+1.8*CT,mix(Math.min(p.y,8*T),4.6*T,.72)+.4+alto*.72,zc-1.5);ad.lerp(lt,L);}}
 if(g.remada&&!menu){ // de perto na remada; vai abrindo enquanto ele fica em pé
  const r=g.remada,m=ss(r.dura-.7,r.dura+1.3,r.t);g.f.ts&&lt.set(4.4,3.0,10).multiplyScalar(.6).addScaledVector(g.f.ts,4.6).addScaledVector(up,1.2).add(p);lt.x+=2.2;cd.lerp(lt,1-m);lt.set(p.x+.4,p.y+.7,p.z);ad.lerp(lt,1-m);}
 // bem no fundo do tubo: a câmera fica logo atrás do Pedro, no meio do vão, com ele e a saída no quadro
 {const alvo=tb&&!menu?ss(2.25,2.7,ph):0;fundo+=(alvo-fundo)*amort(alvo>fundo?6:3,dt);if(fundo>.01&&!g.queda){const f2=ss(2.92,3.06,ph),at=mix(mix(7.6*CU,5.2*Math.min(1.35,Math.max(.88,CU)),ss(2.3,2.9,ph)),2.7,f2),x=p.x-at;vao(x,vA);vao(p.x+7*CU,vB);lt.set(x,mix(p.y+1.5,vA.y,T<1.2?.7:.25),Math.min(vA.z+vA.rz*.4,p.z+4.6*Math.max(1,CU)));cd.lerp(lt,fundo);lt.set(p.x+mix(7*CU,3.4,f2),mix(p.y+.9,vB.y,mix(.4,.2,f2)),mix(p.z,vB.z,mix(T>1.2?.26:.42,.12,f2)));ad.lerp(lt,fundo);}shared.oco.value=menu||g.queda?0:Math.max(fundo,tubSuave*.75);}
 const k=camPronta?amort(menu?1.5:fundo>.3&&!g.queda?13:g.remada?9:g.queda?6:g.ar?4.5:5.5,dt):1;cp.lerp(cd,k);ca.lerp(ad,camPronta?amort(menu?2:7,dt):1);camPronta=true;
 // nunca atravessa a água nem o teto do tubo
 const noVao=fundo>.35&&!g.queda&&phase(cp.x)>1.9;if(noVao){vao(cp.x,vA);const dz=(cp.z-vA.z)/vA.rz,dy=(cp.y-vA.y)/vA.ry,d=Math.hypot(dz,dy);if(d>1){cp.z=vA.z+dz/d*vA.rz;cp.y=vA.y+dy/d*vA.ry;}}
 else for(let r=0;r<2;r++){let m=1e9,mi=0;for(let i=6;i<=19;i+=.25){const s=surf(cp.x,i/19),d=(s.y-cp.y)**2+(s.z-cp.z)**2;if(d<m){m=d;mi=i;}}const f=frameAt(cp.x,cl(mi,.3,18.7)),ponta=mi<8.6&&phase(cp.x)>1.2;cd.subVectors(cp,f.p);if(ponta){const l=cd.length();if(l<1.5&&l>.01)cp.addScaledVector(cd,(1.5-l)/l);}else{const d=cd.dot(f.up)-ondinha(cp.x,f.s)*.8;if(d<1.25)cp.addScaledVector(f.up,1.25-d);}}
 // no tubo, a câmera fica do lado de dentro da água que cai
 if(tubSuave>.5&&!g.queda&&!noVao){const s=surf(cp.x,7/19);if(phase(cp.x)>1.6){const y=Math.max(0,s.y),v=Math.sqrt(cl((y-cp.y)/Math.max(.5,y)));cp.z=Math.min(cp.z,s.z+y*AVANCA*v*(1.6-.6*v)-1.6);}}
 if(!noVao)cp.y=Math.max(cp.y,1.15);
 tremor*=Math.exp(-dt*3.5);const t=shared.time.value,q=tremor+.012*ss(13,19,g.V);cam.position.copy(cp).add(cd.set(Math.sin(t*31)*q,Math.sin(t*37+1)*q,Math.sin(t*29+2)*q));cam.lookAt(ca);
 fovS+=((menu?46:mix(58,lateral?50:58,1-tubSuave)+(lateral?5:10)*ss(11,19,g.V)+(g.turboOn?(lateral?5:9):0)-(1-lento)*14+6*tubSuave)-fovS)*amort(3,dt);cam.fov=cam.aspect<1?Math.min(95,fovS*1.3):fovS;cam.updateProjectionMatrix();cam.updateMatrixWorld();
 {const q=g.queda?tombo.pos:p;shared.abre.value+=((g.queda?1:0)-shared.abre.value)*amort(9,dt);shared.longe.value=q.distanceTo(cam.position)+4;}const s=cd.copy(p).addScaledVector(up,.9).project(cam);pos.u.foc.value.set(cl(s.x*.5+.5),cl(s.y*.5+.5));pos.u.vel.value=menu?.008:(.012+.026*ss(11,19,g.V)+(g.turboOn?.02:0))*(lateral?mix(.24,.8,tubSuave):.8);agua*=Math.exp(-dt*(g.queda?.55:1.5));pos.u.agua.value=agua;pos.u.tempo.value=shared.time.value;}
// ---- spray
const rnd=()=>Math.random(),gau=()=>rnd()+rnd()-1;
function borrifo(dt){if(g.ar||g.queda||g.remada&&!g.remada.pe){falta=0;return;}const curva=cl(Math.abs(g.giroV)/3.2);if(g.turboOn)for(let i=0;i<(g.raio>0?8:3);i++)faiscas.solta(shared.time.value,p.x-fw.x*1.3+gau()*.25,p.y-fw.y*1.3+.15,p.z-fw.z*1.3+gau()*.25,-g.W*.7+gau()*2,1+rnd()*2.5,gau()*2,.35+rnd()*.35,.05+rnd()*.06,1);const n=(260+cl((g.V-8)/9)*500+curva*1100)*dt+falta;falta=n%1;const lado=Math.sign(g.giroV)||1,t=shared.time.value,W=g.W;
 for(let i=0;i<Math.floor(n);i++){const fina=rnd()<.6,e=-.95+rnd()*.35,sp=1+rnd()*2.5,l=.5+Math.pow(rnd(),.7)*(1.7+4.6*curva),z=gau()*1.1+lado*curva*(1.5+3.5*rnd());
  gotas.solta(t-rnd()*dt,p.x+fw.x*e*ESC*.7,p.y+fw.y*e*ESC*.7,p.z+fw.z*e*ESC*.7,g.V*Math.cos(g.th)*.35-W*.8-fw.x*sp+up.x*l-side.x*z,up.y*l-side.y*z+.7,up.z*l-side.z*z,.4+rnd()*(.6+.5*curva),fina?.016+rnd()*.03:.10+rnd()*(.22+.4*curva),fina?.8:(.05+rnd()*.10)*(1-.35*curva));}}
function explosao(n,f,alto=1){const t=shared.time.value;for(let i=0;i<n;i++){const a=rnd()*6.283,r=Math.sqrt(rnd())*f,fina=rnd()<.55;gotas.solta(t,p.x+Math.cos(a)*.6,p.y-.1,p.z+Math.sin(a)*.6,Math.cos(a)*r-g.W*.55+g.V*.3,(1.5+rnd()*f*1.25)*alto,Math.sin(a)*r+1,.5+rnd()*1.1,fina?.02+rnd()*.035:.2+rnd()*.6,fina?.85:.10+rnd()*.13);}}
function eventos(){let novo=false;for(const e of g.eventos){const j=estado=='jogando';
  if(e.tipo=='empe'){explosao(90,3);if(j){som.salto(5);if(ensina){ensina=false;setTimeout(()=>estado=='jogando'&&tela.aviso('↑ ↓ sobe e desce    ← → freia e acelera','','dica'),700);if(!matchMedia('(pointer:coarse)').matches)setTimeout(()=>estado=='jogando'&&tela.aviso('Espaço pula    Shift dá o turbo','','dica'),5200);}}}
  if(e.tipo=='salto'){explosao(170,3.2);j&&som.salto(e.forca);}
  if(e.tipo=='pouso'){explosao(120+e.forca*42,1.5+e.forca*.42);tremor=Math.max(tremor,e.forca*.012);j&&som.pouso(e.forca);}
  if(e.tipo=='batida'){explosao(520,5.5);j&&som.batida();}
  if(e.tipo=='queda'){explosao(420,6);tremor=.22;agua=.45;if(j){som.queda();if(e.tubarao){som.tubarao();setTimeout(()=>g.queda?.tubarao&&tela.aviso('Tubarão!','','ruim'),1500);}tela.aviso(e.motivo,g.vidas>0?(g.vidas==1?'Última prancha':`Restam ${g.vidas} pranchas`):'Acabaram as pranchas','ruim');}}
  if(e.tipo=='volta'||e.tipo=='fim')som.paraTubarao();
  if(e.tipo=='volta'){rastro.limpar();camPronta=false;agua=.75;}
  if(j&&e.tipo=='manobra'){tela.aviso(e.nome,'+'+tela.fmt(e.pts));som.manobra(g.combo);surfista.festeja();}
  if(e.tipo=='item'){for(let i=0;i<(e.estrela?46:12);i++){const a=rnd()*6.283,f=(e.estrela?7:3.5)*Math.sqrt(rnd());faiscas.solta(shared.time.value,e.x,e.y,e.z,Math.cos(a)*f+g.V*.4-g.W*.4,Math.sin(a)*f+2,gau()*f,.35+rnd()*.4,.04+rnd()*.07,1);}if(j)e.estrela?(som.estrela(),som.turbo(),tela.aviso('Turbo da estrela!','+'+tela.fmt(500*g.combo))):som.moeda();}
  if(e.tipo=='pato'){explosao(260,6,1.3);j&&som.pato();}
  if(e.tipo=='argola'){for(let i=0;i<60;i++){const a=rnd()*6.283,f=3+rnd()*5;faiscas.solta(shared.time.value,e.x,e.y+Math.sin(a)*2.2,e.z+Math.cos(a)*2.2,gau()*3+g.V*.3-g.W*.4,Math.sin(a)*f,Math.cos(a)*f,.4+rnd()*.5,.05+rnd()*.08,1);}j&&som.estrela();}
  if(j&&e.tipo=='turbo')som.turbo();
  if(j&&e.tipo=='missao'){som.missao();if(g.missao.feitas%POR_PRAIA==0&&destino===null&&!via)destino=(mundo.atual+1)%NP;tela.aviso('Missão cumprida!',e.vida?`+${tela.fmt(e.pts)} e uma prancha extra`:'+'+tela.fmt(e.pts));}
  if(j&&e.tipo=='dica')tela.aviso(e.texto,'','dica');
  if(e.tipo=='fim'){if(j){const n=g.pontos>recorde;if(n){recorde=Math.floor(g.pontos);try{localStorage.setItem('og-recorde',recorde);}catch{}}estado='fim';tela.fim(g,recorde,n,visitadas.size);}auto={};novo=true;}}g.eventos=[];if(novo){g=novoJogo();rastro.limpar();camPronta=false;}}
// ---- quadro
const PASSO=1/120;let resto=0;
/** passeio calmo atrás dos menus: sobe e desce devagar, sem cair nem recolher nada */
function passeio(g){g.protege=1;g.itens.lista.length=0;const alvo=(tela.em=='pranchas'?12.4:11.9)+1.0*Math.sin(shared.time.value*.7);return{reto:true,v:cl((g.i-alvo)*.6,-.8,.8),h:cl((17+brk.value-g.x)*.4,-1,1),pulo:false,grab:false,turbo:false};}
function simular(dt,forcado){const ap=estado=='menu'||estado=='fim'||Q.has('piloto')||forcado===true;const lido=comandos.ler();let pulo=lido.pulo;resto+=dt;
 while(resto>=PASSO){resto-=PASSO;const e=typeof forcado=='object'&&forcado?{v:0,h:0,pulo:false,grab:false,turbo:false,...forcado}:ap?(estado=='menu'&&tela.em?passeio(g):piloto(g,auto)):{...lido,pulo};pulo=false;passo(g,e,PASSO);shared.time.value+=PASSO;shared.travel.value+=g.W*PASSO;if((estado=='menu'||(estado=='fim'&&!g.eventos.some(e=>e.tipo=='fim')))&&(g.modo=='fim'||g.vidas<3)){g=novoJogo();rastro.limpar();}}
 }
function atualizar(dt){bases(dt,!camPronta);if(g.eventos.length)eventos();
 rastro.passo(g.x,g.f.s,g.ar||g.queda?0:g.remada&&!g.remada.pe?.3:1,g.W,dt);shared.surfer.value.copy(p);shared.wake.value.w=1;borrifo(dt);gotas.envia();faiscas.envia();itens.atualizar(g,shared.time.value,ondinha,lateral?mix(1.45,1,tubSuave):1);incl+=(cl(g.giroV*.25,-1,1)-incl)*amort(6,dt);
 ESC+=((lateral&&(estado=='jogando'||estado=='pausa')?mix(2.6,2*Math.min(1,Math.pow(tam.value,.45)),tubSuave):1.9)*Math.pow(tam.value,tam.value>1?.16:.10)-ESC)*amort(3,dt);tombo.limpa();remada.limpa();const qual=g.queda?'queda':g.ar?(g.ar.grab>.08?'grab':'aereo'):(g.tubo>.1||Math.abs(g.giroV)>1.4)?'tubo':'linha';surfista.atualizar({fw,up,side,pos:p,escala:ESC,qual,inclina:incl,g},dt);tombo.atualizar(g,p,ESC);remada.atualizar(g,p,fw,up,side,ESC);bichos.atualizar(dt,g,p,tombo.pos);surfista.grupo.visible=!(g.protege>0&&g.modo=='onda'&&estado=='jogando'&&g.tempoTotal>3&&Math.sin(g.t*28)<-.35);
 arco.atualizar(dt,g.raio>0&&!g.queda,p,fw,side,up,g.W,ESC);camera(dt);if(estado=='jogando')tela.quadro(g,POR_PRAIA-g.missao.feitas%POR_PRAIA);}
const ouve=()=>som.quadro({perto:ss(.9,2.2,phase(g.x)),tubo:g.tubo>.3,vel:cl((g.V-6)/12),curva:cl(Math.abs(g.giroV)/3),ar:!!g.ar,sobe:g.ar?cl(1-2*g.ar.t/g.ar.T,-1,1):0,queda:!!g.queda,tam:tam.value,modo:tela.naCapa?'capa':estado});
// player da capa: se o som estava desligado, tocar uma música liga de novo
const player=criarPlayer(som,{faixas:PRAIAS.flatMap((p,i)=>DA_PRAIA[p.musica||p.id].map((k,j,l)=>({k,praia:i,nome:p.nome,luz:p.luz,qual:l.length>1?`música ${j+1} de ${l.length}`:''}))),primeira:musicaDe(mundo.praia),ligaSom(){if(som.mudo)document.getElementById('bsom').click();if(!som.volumes[0]){const v=document.getElementById('vmus');v.value=7;v.dispatchEvent(new Event('input'));}}});
function tamanho(){const d=Math.min(devicePixelRatio||1,1.5)*escala,w=Math.max(2,Math.round(innerWidth*d)),h=Math.max(2,Math.round(innerHeight*d));renderer.setSize(w,h,false);pos.tamanho(w,h);cam.aspect=w/h;cam.updateProjectionMatrix();}
addEventListener('resize',tamanho);tamanho();
// qualidade automática: se o computador não der conta, diminui a resolução
let media=16,contagem=0,ult=performance.now();const fps={get v(){return 1000/media;},get escala(){return escala;}};
function quadro(agora){requestAnimationFrame(quadro);const ms=agora-ult;ult=agora;navega.ler();if(parado)return;if(tela.naCapa){comandos.ler();ouve();if(player.praia!=mundo.atual&&player.livre){mundo.preparar(player.praia);if(!mundo.pronto)mundo.passo(10,26);}return;}const dt=cl(ms/1000,.001,.05);if(ms<200){media+=(ms-media)*.05;if(++contagem>90){if(media>21&&escala>.5){escala=Math.max(.5,escala*.85);contagem=0;tamanho();}else if(media<12&&escala<1){escala=Math.min(1,escala*1.08);contagem=0;tamanho();}else contagem=60;}}
 if(estado!='pausa'){{ // câmera lenta no alto dos saltos grandes com manobra
  const a=g.ar,k=a?a.t/a.T:0,alvo=estado=='jogando'&&a&&a.T>1.55&&k>.34&&k<.64&&(Math.abs(a.giro)>2.5||Math.abs(a.mortal)>2.5||a.grab>.2)?.45:1;lento+=(alvo-lento)*amort(alvo<1?9:6,dt);const d=dt*lento;simular(d);atualizar(d);viajar(dt);}}else comandos.ler();ouve();pos.desenhar();}
let parado=false,lento=1;
frameAt(g.x,g.i,g.f);estado='menu';simular(.02);atualizar(.02);marca('antes');pos.desenhar();marca('desenho');tela.prancha(pranchas);tela.carregou(recorde);player.abre();tela.camera(lateral);tela.praia(mundo.praia);document.title='Ondas Gigantes';requestAnimationFrame(quadro);
// apoio para testes automáticos (?teste)
if(Q.has('teste'))window.OG={get fase(){return phase(g.x);},fasex:()=>phase(cam.position.x),surfista,tombo,pranchas,bichos,som,ouve,get g(){return g;},get estado(){return estado;},fps,jogar,pausar,parar(v=true){parado=v;},avanca(s,e){const n=Math.round(s*60);for(let i=0;i<n;i++){simular(1/60,e);atualizar(1/60);viajar(1/60);}pos.desenhar();},mundo,scene,info:renderer.info,tempo(s){shared.time.value+=s;},praia(i){mundo.ja(i);},get destino(){return destino;},set destino(i){destino=i;},get via(){return via&&via.t;},foto2(){pos.desenhar();},semdesenho2(){simular(1/60,true);atualizar(1/60);viajar(1/60);},semdesenho(){simular(1/60,{h:.2});atualizar(1/60);},semdesenho3(e){simular(1/60,e);atualizar(1/60);},foto(){pos.desenhar();return renderer.domElement.toDataURL('image/jpeg',.9);},cam,p};
window.READY=1;
