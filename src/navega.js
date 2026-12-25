// Menus sem mouse: setas (ou WASD) e controle andam entre os botões da tela aberta. Confirmar = Enter/Espaço ou botão 0; voltar = Esc ou botão 1.
const visivel=e=>!e.disabled&&e.getClientRects().length>0;
export function criarNavega({ativo,capa,voltar,trava}){let rep=0,dirA='',ant=[];
 const area=()=>capa()?document.getElementById('carregando'):document.querySelector('.painel:not([hidden])');
 const foca=e=>{document.body.classList.add('guiado');e.focus({preventScroll:true});e.onfocus?.();e.scrollIntoView({block:'nearest',inline:'nearest'});};
 function anda(dx,dy){const A=area();if(!A)return;const L=[...A.querySelectorAll('button,input')].filter(visivel),at=L.includes(document.activeElement)?document.activeElement:null;if(!at){const p=A.querySelector('.carta.on')||A.querySelector('.acao')||L[0];p&&foca(p);return;}
  if(dx&&at.type=='range'){at.value=+at.value+dx*(+at.max>100?50:1);at.dispatchEvent(new Event('input'));at.dispatchEvent(new Event('change'));return;}
  // nas cartas, ← → percorrem todas em ordem e dão a volta
  if(dx&&at.classList.contains('carta')){const C=[...at.parentElement.children];foca(C[(C.indexOf(at)+dx+C.length)%C.length]);return;}
  const a=at.getBoundingClientRect(),cx=(a.left+a.right)/2,cy=(a.top+a.bottom)/2;let m=1e9,alvo=null;for(const e of L){if(e==at)continue;const r=e.getBoundingClientRect(),x=(r.left+r.right)/2-cx,y=(r.top+r.bottom)/2-cy,f=dx?x*dx:y*dy,l=Math.abs(dx?y:x);if(f<6)continue;const s=f+l*(dx?3:1.2);if(s<m){m=s;alvo=e;}}
  if(alvo){const c=dy&&!at.classList.contains('carta')&&alvo.classList.contains('carta')?alvo.parentElement.querySelector('.carta.on'):null;foca(c||alvo);}}
 const confirma=()=>{if(trava())return;const A=area(),e=document.activeElement;(A?.contains(e)&&e.tagName=='BUTTON'?e:A?.querySelector('.carta.on')||A?.querySelector('.acao'))?.click();};
 const D={ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1],ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0]};
 addEventListener('keydown',e=>{if(!ativo()||e.ctrlKey||e.altKey||e.metaKey)return;const d=D[e.code];if(d){e.preventDefault();anda(...d);}
  else if(/^(Enter|NumpadEnter|Space)$/.test(e.code)){document.body.classList.add('guiado');if(e.repeat||trava())e.preventDefault();else if(!capa()&&!area()?.contains(document.activeElement)){e.preventDefault();confirma();}}else if((e.code=='Escape'||e.code=='Backspace')&&!e.repeat)voltar(e.code=='Escape');});
 addEventListener('pointerdown',()=>document.body.classList.remove('guiado'),true);
 return{confirma,/** controle: chamado a cada quadro */ler(){const gp=[...(navigator.getGamepads?.()||[])].find(Boolean);if(!gp)return;const B=[0,1].map(i=>!!gp.buttons[i]?.pressed),q=i=>!!gp.buttons[i]?.pressed,x=gp.axes[0]||0,y=gp.axes[1]||0;
  let d='';if(q(12)||y<-.55)d='0,-1';else if(q(13)||y>.55)d='0,1';else if(q(14)||x<-.55)d='-1,0';else if(q(15)||x>.55)d='1,0';const agora=performance.now(),on=ativo();
  if(d!=dirA){dirA=d;rep=agora+380;if(d&&on)anda(...d.split(',').map(Number));}else if(d&&on&&agora>rep){rep=agora+150;anda(...d.split(',').map(Number));}
  if(on&&B[0]&&!ant[0])confirma();else if(on&&B[1]&&!ant[1])voltar();ant=B;}};}
