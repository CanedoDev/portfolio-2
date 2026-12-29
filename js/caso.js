// Páginas dos projetos: entrada, rolagem e passagem para o próximo.
import'./botoes.js';import'./suave.js?7';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],lim=(x,a=0,b=1)=>x<a?a:x>b?b:x;
const vivo=document.documentElement.classList.contains('vivo'),ez='cubic-bezier(.16,1,.3,1)',topo=$('.topo'),q=$('.capa .peca');
let ant=scrollY;
function topoVai(){const y=scrollY;if(y>innerHeight*.5&&y>ant+4)topo.classList.add('some');else if(y<ant-4||y<innerHeight*.5)topo.classList.remove('some');ant=y}
if(vivo){
 // o cristal que cresceu na página inicial encolhe até virar a tela do projeto
 let daCasa=false;try{daCasa=sessionStorage.zoom==='1';sessionStorage.removeItem('zoom')}catch(e){}
 if(daCasa&&scrollY<40){const r=q.getBoundingClientRect(),W=innerWidth,H=innerHeight,e=Math.max(W/r.width,H/r.height)*1.2;q.style.zIndex=4;q.animate([{transform:`translate(${W/2-r.left-r.width/2}px,${H/2-r.top-r.height/2}px) scale(${e})`},{transform:'none'}],{duration:1150,easing:'cubic-bezier(.65,0,.15,1)'}).onfinish=()=>q.style.zIndex=''}
 const at=daCasa?620:120;
 $$('.capa h1 .ln').forEach((l,i)=>l.animate([{transform:'perspective(700px) rotateX(-24deg) translateY(22%)',clipPath:'inset(0 0 98% 0)',filter:'blur(5px)',opacity:0},{transform:'none',clipPath:'inset(-15%)',filter:'blur(0)',opacity:1}],{duration:1100,delay:at+i*90,easing:ez,fill:'backwards'}));
 $$('.ficha>*').forEach((l,i)=>l.animate([{transform:'translateY(30px)',opacity:0},{transform:'none',opacity:1}],{duration:900,delay:at+220+i*90,easing:ez,fill:'backwards'}));
 // aparece ao chegar
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);e.target.animate([{translate:'0 54px',opacity:0},{translate:'0 0',opacity:1}],{duration:1100,easing:ez,delay:+e.target.dataset.d||0,fill:'backwards'});e.target.style.opacity=''}),{threshold:.12});
 $$('.desafio h2,.fala,.feitos li,.telas .quadro,.telas .bt,.telas .nota,.prox .peca').forEach(x=>{if(x.getBoundingClientRect().top>innerHeight){x.style.opacity=0;io.observe(x)}});
 $$('.feitos li').forEach((x,i)=>x.dataset.d=i*110);
 const mov=[[$('.telas .g'),.05],[$('.telas .fone,.telas .g2'),-.13],[$('.prox .t'),-.09]].filter(m=>m[0]);let pede=0;
 const anda=()=>{pede=0;topoVai();const H=innerHeight;for(const[x,f,eixo]of mov){const p=x.parentElement.getBoundingClientRect();if(p.bottom<-H||p.top>H*2)continue;const d=eixo?-scrollY:p.top+p.height/2-H/2;x.style.transform=`translate3d(${eixo?(d*-f*.6).toFixed(1):0}px,${eixo?0:(d*-f).toFixed(1)}px,0)`}
  };
 addEventListener('scroll',()=>{if(!pede)pede=requestAnimationFrame(anda)},{passive:true});addEventListener('resize',anda);anda();
}else addEventListener('scroll',topoVai,{passive:true});
// a tela do próximo projeto vira a capa da próxima página
$('.prox').addEventListener('click',()=>{q.style.viewTransitionName='none';$('.prox .peca').style.viewTransitionName='tela'});
addEventListener('pageshow',e=>{if(e.persisted){q.style.viewTransitionName='';$('.prox .peca').style.viewTransitionName=''}});

// fundo de luz em movimento, igual ao da página inicial; o cristal acompanha o ponteiro
const cv=$('#fundo'),P={x:.5,y:.5,sx:.5,sy:.5,on:0};
addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;P.x=e.clientX/innerWidth;P.y=1-e.clientY/innerHeight;P.on=1},{passive:true});
import('./fundo.js?7').then(({criaFundo})=>{
 const f=criaFundo(cv),r=document.documentElement;let n=0,lx=9,ly=9;f.tamanho(innerWidth,innerHeight);r.classList.add('gl');
 const luz=()=>{const u=lim(scrollY/Math.max(1,document.body.scrollHeight-innerHeight)),v=Math.abs(u*2-1);return[.30+.42*v*v,.30+.34*v]};
 const pinta=t=>{P.sx+=(P.x-P.sx)*.07;P.sy+=(P.y-P.sy)*.07;f.quadro([...luz(),0,t],[P.sx,P.sy,P.on])};
 addEventListener('resize',()=>{f.tamanho(innerWidth,innerHeight);pinta(vivo?performance.now()*.001:8)});
 if(!vivo){pinta(8);return}
 const passo=now=>{requestAnimationFrame(passo);if(++n%2||r.classList.contains('menu-on'))return;pinta(now*.001);
  const x=P.sx*2-1,y=1-P.sy*2;if(Math.abs(x-lx)+Math.abs(y-ly)>.002){lx=x;ly=y;document.body.style.setProperty('--tx',x.toFixed(3));document.body.style.setProperty('--ty',y.toFixed(3))}};
 requestAnimationFrame(passo);
}).catch(()=>document.documentElement.classList.add('plano'));
