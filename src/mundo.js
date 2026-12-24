// Cuida da praia atual e prepara a próxima aos poucos, enquanto se joga
import * as THREE from 'three';
import {PRAIAS,aplicarCores} from './praias.js';import {criarCeu} from './sky.js';import {tam} from './wave.js';import {montarPraia,soltarPraia,amostras} from './terras.js';
export function criarMundo(renderer,scene,shared){
 const L=matchMedia('(pointer:coarse)').matches?2048:4096,ceu=criarCeu(renderer,L,L/2),alvos=[null,null],pm=new THREE.PMREMGenerator(renderer);
 const sol=new THREE.DirectionalLight(),claro=new THREE.DirectionalLight();claro.position.set(-.45,.55,1);scene.add(sol,claro);scene.environmentIntensity=.75;
 let at=1,atual=-1,G=null,env=null,prox=null,t0=0,giram=[],lados=[],desl=[.10,260];const dir=new THREE.Vector3();
 // manda uma forma por vez para a placa de vídeo antes da troca, para a chegada não engasgar
 const mini=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType}),olho=new THREE.PerspectiveCamera(60,1,.1,9000);
 function aquece(o){const antes=scene.children.map(c=>c.visible);scene.children.forEach(c=>{if(!c.isLight)c.visible=false;});const irmas=[];prox.G.traverse(q=>{irmas.push([q,q.visible]);q.visible=false;});for(let q=o;q;q=q.parent)if(q!==scene)q.visible=true;const fc=o.frustumCulled;o.frustumCulled=false;scene.add(prox.G);
  renderer.setRenderTarget(mini);renderer.render(scene,olho);renderer.setRenderTarget(null);scene.remove(prox.G);o.frustumCulled=fc;irmas.forEach(([q,v])=>q.visible=v);scene.children.forEach((c,i)=>c.visible=antes[i]);}
 const am=amostras(shared);am.traverse(o=>o.frustumCulled=false);scene.add(am);renderer.setRenderTarget(mini);renderer.render(scene,olho);renderer.setRenderTarget(null);scene.remove(am);
 const alvo=()=>{const k=1-at;if(!alvos[k]){alvos[k]=ceu.novo();alvos[k].texture.mapping=THREE.EquirectangularReflectionMapping;}return alvos[k];};
 const m={get atual(){return atual;},get praia(){return PRAIAS[atual];},get pronto(){return !!prox&&!!prox.G&&!!prox.fila&&!prox.fila.length&&prox.k>=ceu.total;},get preparando(){return prox?prox.i:-1;},
 preparar(i){if(prox&&prox.i==i)return;if(prox?.G)soltarPraia(prox.G);prox={i,k:0,it:montarPraia(shared,PRAIAS[i].id),G:null};},
 /** trabalha um pouco na próxima praia: ms de montagem e n pedaços de céu */
 passo(ms,n){if(!prox)return;if(!prox.G){const f=performance.now()+ms;do{const r=prox.it.next();if(r.done)prox.G=r.value;}while(!prox.G&&performance.now()<f);}
  else if(!prox.fila){prox.fila=[];const ja=new Set();prox.G.traverse(o=>{if(o.isMesh&&!ja.has(o.geometry)){ja.add(o.geometry);prox.fila.push(o);}});}
  else if(prox.fila.length)aquece(prox.fila.pop());
  if(prox.k<ceu.total)prox.k=ceu.pinta(alvo(),PRAIAS[prox.i],prox.k,n);},
 trocar(){const p=PRAIAS[prox.i];if(G)soltarPraia(G);at=1-at;G=prox.G;atual=prox.i;prox=null;const tex=alvos[at].texture;shared.sky.value=tex;aplicarCores(shared,p);tam.value=p.onda;env?.dispose();env=pm.fromEquirectangular(tex);scene.environment=env.texture;
  sol.color.set(p.luzSol[0]);sol.intensity=p.luzSol[1];sol.position.copy(shared.sun.value);claro.color.set(p.luzCeu[0]);claro.intensity=p.luzCeu[1];scene.add(G);giram=[];lados=[];desl=p.desliza||[.10,260];G.traverse(o=>{if(o.userData.gira)giram.push(o);if(o.userData.lado!==undefined)lados.push(o);});t0=shared.travel.value;},
 ja(i){m.preparar(i);while(!m.pronto)m.passo(1e9,ceu.total);m.trocar();},
 // a paisagem desliza devagar, como quem avança pela costa
 quadro(dt,cam){if(!G)return;G.position.x=-Math.min(desl[1],Math.max(0,shared.travel.value-t0)*desl[0]);
  // o cartão-postal fica do lado para onde a câmera olha: mar aberto ou saída do tubo
  cam.getWorldDirection(dir);const l=Math.atan2(dir.x,-dir.z)>.80?1:0;for(const o of lados)o.visible=o.userData.lado==l;for(const o of giram)o.rotation.z+=o.userData.gira*dt;}};
 return m;}
