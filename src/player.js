// Player da capa: a lista mostra as praias, e cada praia toca a sua música. O jogo começa na praia que ficou escolhida.
// faixas = uma por música: {k, praia, nome, luz, qual}; praia com duas músicas tem duas faixas seguidas e uma linha só na lista
const PLAY='M7 4l13 8-13 8z',PAUSA='M6 4h4.4v16H6zM13.6 4H18v16h-4.4z',mmss=s=>`${s/60|0}:${String(Math.floor(s%60)).padStart(2,'0')}`;
export function criarPlayer(som,{faixas,primeira,ligaSom}){const $=id=>document.getElementById(id),ks=faixas.map(f=>f.k),faixa=()=>faixas[ks.indexOf(k)],praias=faixas.filter((f,i)=>f.praia!=faixas[i-1]?.praia),caixa=$('player'),lista=$('tm-lista'),barra=$('tm-pos'),bt=$('tm-toca');
 let k=primeira,tocando=false,pos=0,adia=0,pedido=0,quando=0,arrasta=false,erro=false,tique=0,espera=false;
 const chama=matchMedia('(pointer:coarse)').matches?'Toque para ouvir ♪':'Clique para ouvir ♪';
 const linhas=praias.map(f=>{const li=document.createElement('li'),b=document.createElement('button'),n=document.createElement('span'),a=document.createElement('i');b.type='button';n.textContent=f.nome;a.textContent=f.luz;b.append(n,a);b.onclick=()=>f.praia==faixa().praia?alterna():escolhe(f.k);li.append(b);lista.append(li);return b;});
 function mostra(){const T=faixa(),P=som.progresso(),carrega=tocando&&P?.k!=k&&performance.now()-quando>450;$('tm-nome').textContent=T.nome;$('tm-autor').textContent=erro?'Não consegui abrir esta música':carrega?'Carregando…':espera?chama:T.luz+(T.qual?', '+T.qual:'');
  bt.setAttribute('aria-label',tocando?'Pausar':'Tocar');bt.querySelector('path').setAttribute('d',tocando?PAUSA:PLAY);
  if(!arrasta){const s=P?.k==k?P.pos:pos,f=P?.k==k?s/P.dur:barra._dur?s/barra._dur:0;if(P?.k==k)barra._dur=P.dur;barra.value=Math.round(f*1000);barra.style.setProperty('--v',f*100+'%');barra.setAttribute('aria-valuetext',mmss(s));$('tm-tempo').textContent=mmss(s);}
  barra.disabled=!barra._dur;linhas.forEach((b,i)=>{const on=praias[i].praia==T.praia;b.classList.toggle('on',on);on?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current');});}
 // espera um instante antes de abrir a música, para não abrir várias quando se avança depressa
 function toca(){espera=false;som.iniciar();ligaSom();tocando=true;som.fundo=true;erro=false;quando=performance.now();const n=++pedido;clearTimeout(adia);adia=setTimeout(async()=>{const ok=await som.musica(k,{pos,uma:true});if(n==pedido&&ok===false){tocando=false;erro=true;som.fundo=false;mostra();}},140);mostra();}
 function para(){pedido++;clearTimeout(adia);tocando=false;som.fundo=false;const P=som.progresso();if(P?.k==k)pos=P.pos;som.paraMusica();mostra();}
 function alterna(){tocando?para():toca();}
 function escolhe(q){k=q;pos=0;barra._dur=0;const b=linhas[praias.findIndex(f=>f.praia==faixa().praia)].parentElement;if(b.offsetTop<lista.scrollTop)lista.scrollTop=b.offsetTop;else if(b.offsetTop+b.offsetHeight>lista.scrollTop+lista.clientHeight)lista.scrollTop=b.offsetTop+b.offsetHeight-lista.clientHeight;toca();}
 const anda=d=>escolhe(ks[(ks.indexOf(k)+d+ks.length)%ks.length]);
 // a música da capa entra sozinha; se o navegador não deixar, entra no primeiro clique ou tecla. Som desligado continua desligado
 const comeca=()=>{if(espera&&som.dentro?.state=='running'){if(som.mudo||!som.volumes[0])espera=false;else toca();}};
 function sozinha(){if(som.mudo||!som.volumes[0])return;som.iniciar();if(!som.dentro)return;espera=true;som.prepara(k);som.dentro.addEventListener('statechange',comeca);comeca();}
 // botões do player e o Começar já cuidam da música por conta própria
 for(const e of['pointerdown','keydown'])addEventListener(e,v=>{if(espera&&(e=='pointerdown'||/^(Enter|NumpadEnter|Space)$/.test(v.code))&&v.target.closest?.('#player button,#comecar')){espera=false;mostra();}},true);
 bt.onclick=alterna;$('tm-volta').onclick=()=>anda(-1);$('tm-prox').onclick=()=>anda(1);som.aoFim=()=>tocando&&anda(1);
 $('tm-abre').onclick=()=>$('tm-abre').setAttribute('aria-expanded',caixa.classList.toggle('aberta'));
 barra.oninput=()=>{arrasta=true;const f=barra.value/1000;barra.style.setProperty('--v',f*100+'%');$('tm-tempo').textContent=mmss(f*(barra._dur||0));};
 barra.onchange=()=>{arrasta=false;pos=Math.min(barra.value/1000*(barra._dur||0),(barra._dur||0)-.2);if(tocando){som.paraMusica();toca();}else mostra();};
 return{get praia(){return faixa().praia;},/** a escolha parou e a música já entrou: hora boa para preparar a praia */get livre(){return performance.now()-quando>700&&(!tocando||som.progresso()?.k==k);},abre(){caixa.hidden=false;sozinha();mostra();tique=setInterval(mostra,250);},
 /** ao sair da capa: devolve a faixa escolhida; se estava tocando, continua */
 sai(){espera=false;clearTimeout(adia);pedido++;clearInterval(tique);som.aoFim=null;som.fundo=false;if(tocando)som.repete();return faixa();}};}
