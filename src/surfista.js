// Ligação entre a física e o boneco. Para trocar o Pedro por outro modelo, basta manter { grupo, atualizar(estado, dt) }.
import * as THREE from 'three';import {buildPedro,pose,piscar,POSES} from './pedro3d.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const EXTRA={grab:{hip:V(-.03,.2,-.05),spine:V(.05,1,.5),chest:V(-.05,1,.5),neck:V(.1,1,.1),fF:.165,fB:-.165,kF:V(.6,0,1),kB:V(-.6,0,1),aL:[V(.8,.5,.3),V(.6,1,.1)],aR:[V(-.15,-1,.25),V(.05,-1,.15)],head:[.4,.1,0],yaw:.1},
 queda:{hip:V(-.05,.3,-.03),spine:V(-.3,1,-.1),chest:V(-.35,1,-.1),neck:V(-.1,1,0),fF:.2,fB:-.12,kF:V(.5,0,1),kB:V(-.3,0,1),aL:[V(.6,1,.3),V(.3,1,.2)],aR:[V(-.6,1,.2),V(-.4,1,.3)],head:[.2,-.2,.15],yaw:.3}};
const TODAS={linha:POSES.linha,tubo:POSES.tubo,aereo:POSES.aereo,...EXTRA},NOMES=Object.keys(TODAS);
const soma=(ps,k)=>{const a=ps[0][0][k];if(typeof a=='number')return ps.reduce((s,[p,w])=>s+p[k]*w,0);if(a.isVector3)return ps.reduce((s,[p,w])=>s.addScaledVector(p[k],w),V());return a.map((_,i)=>soma(ps.map(([p,w])=>[p[k],w]),i));};
export function criarSurfista(){const c=buildPedro(),grupo=new THREE.Group();grupo.matrixAutoUpdate=false;grupo.add(c.root,c.board);const peso={linha:1,tubo:0,aereo:0,grab:0,queda:0};
 return{grupo,atualizar({fw,up,side,pos,escala,qual,inclina=0},dt){let s=0;for(const n of NOMES){peso[n]+=((n==qual?1:0)-peso[n])*(1-Math.exp(-dt*9));s+=peso[n];}
  const ps=NOMES.filter(n=>peso[n]>.004).map(n=>[TODAS[n],peso[n]/s]),P={};for(const k of Object.keys(POSES.linha))P[k]=soma(ps,k);
  P.spine.z+=inclina*.25;P.hip.y-=Math.abs(inclina)*.03;
  // a pose é resolvida na origem; depois o grupo vai para a onda
  grupo.matrix.identity();grupo.matrixWorld.identity();const tinha=c.leash;pose(c,P,qual=='queda'?V(0,1,0):V(fw.y,Math.max(.25,up.y),side.y).normalize());if(!tinha)grupo.add(c.leash);piscar(c,dt);
  grupo.matrix.makeBasis(fw,up,side).scale(V(escala,escala,escala)).setPosition(pos);grupo.matrixWorldNeedsUpdate=true;}};}
