// Pedro 3D definitivo (corpo e cabeça em pedro-3d/versao-14). Mesmos ossos e mesma orientação do boneco antigo: olha para +z, esquerda dele = +x.
import * as THREE from 'three';import {GLTFLoader} from './gltf.js';import GLB from './pedro3d-dados.js';import {board,POSES} from './pedrinho.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),{min,max,sqrt}=Math,clamp=(x,a,b)=>max(a,min(b,x));
const PEDRO=(await new GLTFLoader().parseAsync(Uint8Array.from(atob(GLB),c=>c.charCodeAt(0)).buffer,'')).scene;
const CONVES=.042,PERNA_ANTIGA=.2853; // altura do convés da prancha; perna do boneco para o qual as poses foram escritas
export {POSES};
export function buildPedro(){
 const root=PEDRO,bones={},J={};let pisca=null;root.updateMatrixWorld(true);
 root.traverse(o=>{if(o.isBone)bones[o.name]=o;if(o.isMesh){o.frustumCulled=false;if(o.morphTargetDictionary?.blink!==undefined)pisca=o;}});
 // zera a rotação de repouso dos ossos sem mexer nas articulações: as poses contam com isso
 for(const n in bones)J[n]=bones[n].getWorldPosition(V());
 const arruma=o=>{if(o.isBone){o.quaternion.identity();o.scale.set(1,1,1);o.position.copy(J[o.name]).sub(o.parent.isBone?J[o.parent.name]:V());}o.children.forEach(arruma);};arruma(root);
 root.updateMatrixWorld(true);const sk=new Set();root.traverse(o=>o.skeleton&&sk.add(o.skeleton));sk.forEach(s=>s.calculateInverses());
 // no jogo o sol fica atrás dele: uma parte da pintura acende sozinha, para o rosto não ficar escuro
 root.traverse(o=>{if(!o.isMesh)return;if(/^Palpebras/.test(o.name)||o.morphTargetDictionary){o.material=new THREE.MeshBasicMaterial({vertexColors:true,color:new THREE.Color(.74,.66,.60)});return;}const a=o.material;a.emissive.copy(a.color);a.emissiveMap=a.map;const cab=/^Cabeca/.test(o.name);a.emissiveIntensity=cab?.42:.1;if(a.map)a.map.anisotropy=8;if(cab){a.color.setScalar(.78);Object.defineProperty(o,'receiveShadow',{value:false,writable:false});}});
 // tornozeleira da cordinha
 const cu=new THREE.Mesh(new THREE.CylinderGeometry(.0335,.0330,.019,28,1),new THREE.MeshStandardMaterial({color:'#173f86',roughness:.7}));cu.position.set(-.002,-.087,-.019);bones.shinR.add(cu);
 return{root,bones,J,board:board(),pisca,tp:2};}
/** pisca de vez em quando */
export function piscar(c,dt){if(!c.pisca)return;c.tp-=dt;if(c.tp<-.15)c.tp=2+Math.random()*3;c.pisca.morphTargetInfluences[c.pisca.morphTargetDictionary.blink]=c.tp<0?Math.sin(clamp(-c.tp/.15,0,1)*Math.PI):0;}
export function pose(c,name,up=V(0,1,0)){const {root:m,bones:B,J}=c,P=typeof name=='string'?POSES[name]:name;if(!P)return;for(const n in B)B[n].quaternion.identity(); // parte sempre do corpo reto: sem isso a torção soma a cada quadro e os braços invertem
 const Q=()=>new THREE.Quaternion(),wp=b=>B[b].getWorldPosition(V());
 const setW=(b,q)=>{B[b].quaternion.copy(B[b].parent.getWorldQuaternion(Q()).invert().multiply(q));m.updateMatrixWorld(true);};
 const aim=(b,k,d)=>setW(b,Q().setFromUnitVectors(wp(k).sub(wp(b)).normalize(),d.clone().normalize()).multiply(B[b].getWorldQuaternion(Q())));
 const yaw=a=>Q().setFromEuler(new THREE.Euler(0,a,0)),lean=(v,k)=>v.clone().normalize().addScaledVector(up.clone().sub(V(0,1,0)),k);
 // a perna dele é mais curta: quadril e abertura dos pés seguem na mesma proporção
 const l1=J.shinL.distanceTo(J.thighL),l2=J.footL.distanceTo(J.shinL),k0=(l1+l2)/PERNA_ANTIGA,to=CONVES+J.footL.y;
 B.hips.position.set(P.hip.x*k0,to+(J.hips.y-J.thighL.y)+(P.hip.y-.117)*k0,P.hip.z*k0);m.updateMatrixWorld(true);setW('hips',yaw(P.yaw));aim('spine','chest',lean(P.spine,.5));aim('chest','neck',lean(P.chest,.75));aim('neck','head',lean(P.neck,.9));
 for(const s of['L','R']){const [a,b]=P['a'+s];aim('uArm'+s,'fArm'+s,a);aim('fArm'+s,'hand'+s,b);
  const l=s=='L',t=V((l?P.fF:P.fB)*k0*.94,to,-.012),h=wp('thigh'+s),d=t.clone().sub(h),D=min(d.length(),(l1+l2)*.995);d.normalize();const k=clamp((l1*l1+D*D-l2*l2)/(2*l1*D),-1,1),po=(l?P.kF:P.kB).clone();po.addScaledVector(d,-po.dot(d)).normalize();
  const kn=h.clone().addScaledVector(d,l1*k).addScaledVector(po,l1*sqrt(1-k*k));aim('thigh'+s,'shin'+s,kn.clone().sub(h));aim('shin'+s,'foot'+s,t.clone().sub(wp('shin'+s)));setW('foot'+s,yaw(l?.4:-.1));}
 const tilt=Q().slerp(Q().setFromUnitVectors(V(0,1,0),up),.85);setW('head',tilt.multiply(Q().setFromEuler(new THREE.Euler(P.head[1],P.head[0],P.head[2],'YXZ'))));
 // cordinha até a rabeta
 const a=wp('shinR').lerp(wp('footR'),.76),e=V(-.5,.05,0),cv=new THREE.CatmullRomCurve3([a,V(a.x-.07,.10,.07),V(-.36,.075,.1),V(-.45,.06,.04),e]);const lg=new THREE.TubeGeometry(cv,24,.0045,6);if(c.leash){c.leash.geometry.dispose();c.leash.geometry=lg;}else c.leash=new THREE.Mesh(lg,new THREE.MeshStandardMaterial({color:'#1c4c9c',roughness:.5}));}
