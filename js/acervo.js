// "Mais projetos": a mesma hélice da página inicial (mão, cristais e queda), com os 13 projetos.
import './menu.js?9';
import './botoes.js';
import './suave.js?8';
import {criaHelice,ligaControles} from './helice.js?8';
import {letras} from './letras.js?8';
import {espera,aoAbrir} from './passagem.js?8';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const raiz=document.documentElement,cl=raiz.classList,vivo=cl.contains('vivo'),fino=matchMedia('(hover:hover) and (pointer:fine)').matches;
const sec=$('.proj'),pe=$('.pe'),topo=$('.topo'),cv=$('#cena'),luzes=$$('.nome .l');
const P={x:-1,y:-1,mx:0,my:0,t:-1e9,on:false};
const hel=criaHelice({sec,l1:$('.l1'),l2:$('.l2'),art:$$('article',sec),alvo:$('.alvo'),lista:$('.lista'),trilho:$('.trilho'),bts:$$('.lista button'),conta:$('.conta'),P,fino,fecho:.6});
let W=1,H=1,larga=true,s=scrollY,sY=s,vel=0,antes=0,n=0,DP=1,cena=null,fundo=null,M3=null,G=null,fila=null,soma=0,conta=0,ritmo=0,peT=1e9,peH=1,luzX=.46,titulo=null;
const leve=()=>!larga||(navigator.deviceMemory||8)<=4,lim=(x,a=0,b=1)=>x<a?a:x>b?b:x,sv=(a,b,x)=>{x=lim((x-a)/(b-a));return x*x*(3-2*x)};
const ajusta=()=>cena.tamanho(W,H,DP);
function medir(){W=raiz.clientWidth;H=innerHeight;larga=W>860;const r=pe.getBoundingClientRect();peT=r.top+scrollY;peH=r.height;hel.mede(W,H,larga);titulo?.mede();fundo?.tamanho(W,H);if(cena)ajusta()}
function semGL(){cena=fundo=null;cl.remove('gl','tresd');cl.add('plano');medir()}
async function liga(){
 try{const f=await import('./fundo.js?8');fundo=f.criaFundo($('#fundo'));fundo.tamanho(W,H);
  const[c,m,p]=await Promise.all([import('./cena.js?8'),import('./mao.js'),import('./pecas.js?8')]);
  M3=m;const nova=await c.criaCena(cv,{telas:[],leve:leve()});G={p:p.projetos(),c:p.cacos()};await hel.liga(nova);cena=nova;
  DP=Math.min(devicePixelRatio||1,1.6);ajusta();cl.add('tresd');cv.animate([{opacity:0},{opacity:1}],{duration:700});
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();semGL()})
 }catch(e){console.warn('Sem 3D:',e.message);semGL()}}
function quadro(now){
 requestAnimationFrame(quadro);const real=(now-antes)/1000,dt=Math.min(.05,real);antes=now;sY=scrollY;s+=(sY-s)*(1-Math.exp(-dt*(larga?11:16)));if(Math.abs(sY-s)<.3)s=sY;
 if(P.on){P.mx+=((P.x/W*2-1)-P.mx)*(1-Math.exp(-dt*5));P.my+=((P.y/H*2-1)-P.my)*(1-Math.exp(-dt*5))}
 vel+=((sY-(quadro.y??sY))-vel)*.2;quadro.y=sY;if(sY>H*.6&&vel>5)topo.classList.add('some');else if(vel<-3||sY<H*.6)topo.classList.remove('some');
 if(sY+H>peT-40){const p=P.on&&fino&&now-P.t<4000?P.x/W:.46+Math.sin(now*.00055)*.4;luzX+=(p-luzX)*(1-Math.exp(-dt*4));const en=sv(0,.6,(s+H-peT)/peH);luzes.forEach((l,i)=>{const d=(luzX-[.13,.315,.5,.685,.87][i])/.17;l.style.opacity=((.1+.9*Math.exp(-d*d))*en).toFixed(3)})}
 if(!cl.contains('gl'))return;
 const a=hel.posicao(s),fim=hel.U+1.7*.6;let e=null;hel.cameraY=0;if(a<fim+.3)e=hel.quadro(a,now,{M3,G,leve:leve()});if(!e||a>=fim){e=null;hel.cameraY=0}
 if(document.hidden||cl.contains('menu-on')||cl.contains('passando')&&!hel.abre)return;n++;
 if(cena&&fila){const gl=cena.gl;if(gl.clientWaitSync(fila,0,0)===gl.TIMEOUT_EXPIRED)return;gl.deleteSync(fila);fila=null}
 const queda=e?e.queda:0;
 if(fundo&&(queda>0||n%2===0))fundo.quadro([.72+.28*sv(-.2,.8,a)-.5*sv(hel.U+.4,fim,a),.42,hel.giraFundo*(1-queda),now*.001],[P.mx*.5+.5,.5-P.my*.5,P.on&&fino?1:0],queda);
 if(cena&&(e||n%2===0)){
  if(e&&dt>0){soma+=Math.min(.12,real);if(++conta===32){ritmo=soma/32;const chao=Math.min(leve()?1:.8,devicePixelRatio||1);if(ritmo>.024&&DP>chao&&!hel.abre){DP=Math.max(chao,DP*.82);ajusta()}conta=0;soma=0}}
  cena.quadro({mao:e&&e.mao,vidros:e?e.vid:[],t:now*.001,rol:s/H*.6*(1-queda),queda,gira:hel.giraPo*(1-queda),poeira:1,cameraY:hel.cameraY});
  if(queda>0)fila=cena.gl.fenceSync(cena.gl.SYNC_GPU_COMMANDS_COMPLETE,0)}}
addEventListener('pointermove',e=>{P.x=e.clientX;P.y=e.clientY;P.on=true;P.t=performance.now()},{passive:true});raiz.addEventListener('pointerleave',()=>{P.on=false});
const remede=()=>{clearTimeout(medir.t);medir.t=setTimeout(medir,120)};addEventListener('resize',remede);window.visualViewport?.addEventListener('resize',remede);
const volta=ligaControles(hel,{art:$$('article',sec),alvo:$('.alvo'),bts:$$('.lista button'),pronto:()=>!!cena,suave:vivo?'smooth':'auto',
 nitido(){const d=Math.min(devicePixelRatio||1,2);if(d>DP&&(ritmo||.016)<.019){DP=d;ajusta()}}});
cl.add('pronto');
if(vivo)titulo=letras([$('.l1'),$('.l2')]);
medir();
if(cl.contains('gl')){let ok;espera(new Promise(r=>ok=r));document.fonts.ready.then(()=>{medir();s=sY=scrollY;requestAnimationFrame(quadro);liga().then(ok,ok)});aoAbrir(volta)}
else if(vivo)requestAnimationFrame(quadro);
addEventListener('load',medir);new ResizeObserver(remede).observe(document.body);
