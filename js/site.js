// canedo: página inicial. Sem bibliotecas.
import {estado,abreCena} from './abertura.js?7';
import {criaHelice,ligaControles} from './helice.js?8';import {letras} from './letras.js?8';
import {espera,aoAbrir} from './passagem.js?8';
import'./menu.js?9';import'./botoes.js';import'./suave.js?8';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const lim=(x,a=0,b=1)=>x<a?a:x>b?b:x,fx=(a,b,x)=>a===b?+(x>a):lim((x-a)/(b-a)),sv=(a,b,x)=>{x=fx(a,b,x);return x*x*(3-2*x)},lp=(a,b,t)=>a+(b-a)*t,l3=(a,b,t)=>[lp(a[0],b[0],t),lp(a[1],b[1],t),lp(a[2],b[2],t)];
const raiz=document.documentElement,cl=raiz.classList,vivo=cl.contains('vivo'),fino=matchMedia('(hover:hover) and (pointer:fine)').matches;
const E={hero:$('.hero'),frase:$('.frase'),proj:$('.proj'),passos:$('.passos'),quem:$('.quem'),cta:$('.cta'),pe:$('.pe')};
const el={hu:$('.p-human'),ma:$('.p-made'),bh:$('.hero .hum'),br:$('.hero .rob'),toque:$('.toque'),abre:$('.abre'),cris:$$('.hero .cristal'),brilhos:$$('.cristal'),cacos:$$('.caco'),topo:$('.topo'),i:$$('.frase i'),apoio:$('.apoio'),antes:$('.antes'),
 l1:$('.proj .l1'),l2:$('.proj .l2'),art:$$('.proj article'),alvo:$('.alvo'),lista:$('.lista'),bts:$$('.lista button'),conta:$('.lista .conta'),ph:$('.passos h2'),li:$$('.passos li'),joia:$('.passos .joia'),
 retrato:$('.retrato'),ctaH:$('.cta .hum'),ctaR:$('.cta .rob'),ctaB:$('.cta .bt'),ctaT:$$('.cta h2 .ln'),ctaP:$('.cta p'),bio:$('.bio'),prazer:$('.quem h2 .t'),nomeC:$('.nome-c'),luzes:$$('.nome .l'),cv:$('#cena'),cf:$('#fundo')};
let W=1,H=1,larga=true,R={},TT=[0,0],B={},KS=[];
const P={x:-1,y:-1,ax:-1,ay:-1,mx:0,my:0,t:-1e9,on:false};
const hel=criaHelice({sec:E.proj,l1:el.l1,l2:el.l2,art:el.art,alvo:el.alvo,lista:el.lista,bts:el.bts,conta:el.conta,P,fino});
let sY=scrollY,s=sY,vel=0;

function medir(){
 W=raiz.clientWidth;H=innerHeight;larga=W>860;
 for(const k in E){const r=E[k].getBoundingClientRect();R[k]={t:r.top+scrollY,h:r.height}}
 const t=el.toque.getBoundingClientRect(),p=$('.hero .palco').getBoundingClientRect();TT=[t.left+t.width/2,t.top-p.top+t.height/2];
 B.bt=el.ctaB.offsetWidth/2;B.by=(larga?.64:.73)*H;
 hel.mede(W,H,larga);const uP=hel.unidade();B.up=(R.passos.h-H)/3.55;
 // luz do fundo em cada trecho da página: [rolagem, cortina, chão]
 const f=R.passos.t+R.passos.h;KS=[[0,.28,.55],[R.frase.t,.4,.35],[R.proj.t-H*.7,.5,.4],[R.proj.t,1,.45],[R.proj.t+7.6*uP,1,.4],[R.proj.t+8.4*uP,.42,.35],[f-H*1.2,.42,.35],[R.quem.t,.7,.4],[R.quem.t+H,.3,.4],[R.cta.t,.5,.6],[R.pe.t+R.pe.h-H,.15,.3]];
 if(vivo){medePalavras();B.letras?.()}if(fundo)fundo.tamanho(W,H);if(cena)ajusta()}

/* ───── cena 3D: mão e placas de vidro; fundo de luz ───── */
let cena=null,fundo=null,M3=null,G=null,DP=1,VW=1,VH=1,carregando=false;
const TG=Math.tan(14*Math.PI/180),alt=z=>2*TG*(12-z);
const mundo=(x,y,z=0)=>{const h=alt(z);return[(x-W/2)/H*h,(H/2-y)/H*h]};
const leve=()=>!larga||(navigator.deviceMemory||8)<=4;
function ajusta(){
 cena.tamanho(W,H,DP);[VW,VH]=cena.vista()}
async function liga(){
 if(cena||carregando||!cl.contains('gl'))return;carregando=true;
 try{const f=await import('./fundo.js?8');fundo=f.criaFundo(el.cf);fundo.tamanho(W,H);el.cf.animate([{opacity:0},{opacity:1}],{duration:1200});
  const[c,m,p]=await Promise.all([import('./cena.js?8'),import('./mao.js'),import('./pecas.js?8')]);
  M3=m;const n=await c.criaCena(el.cv,{telas:['img/enzo.webp?8','img/c-kaze-m.webp','img/c-bella-m.webp','img/t-mclog.webp'],leve:leve()});
  G={p:p.projetos(),r:p.retrato(),c:p.cacos(),j:p.alto()};await hel.liga(n);cena=n;
  DP=Math.min(devicePixelRatio||1,1.6);ajusta();cl.add('tresd');el.cv.animate([{opacity:0},{opacity:1}],{duration:900});
  el.cv.addEventListener('webglcontextlost',e=>{e.preventDefault();semGL()})
 }catch(e){console.warn('Sem 3D:',e.message);semGL()}}
function semGL(){cena=fundo=null;cl.remove('gl','tresd');cl.add('plano');medir()}
const luzFundo=()=>{let i=0;while(i<KS.length-2&&s>KS[i+1][0])i++;const a=KS[i],b=KS[i+1],t=sv(a[0],b[0],s);return[lp(a[1],b[1],t),lp(a[2],b[2],t)]};

const chave=(K,x)=>{let i=0;while(i<K.length-2&&x>K[i+1][0])i++;const a=K[i],b=K[i+1];return lp(a[1],b[1],lp(fx(a[0],b[0],x),sv(a[0],b[0],x),.88))},rad=Math.PI/180;

/* Serviços: a palavra surge sobre o cristal, que gira para trocar de imagem. */
const PAL=[],CP=[.62,1.67,2.72];
const DENTRO=[{img:1,uv:[1,.77,0,0]},{img:2,uv:[1,.77,0,0]},{img:3,uv:[.35,.94,.17,.03]}];
function partePalavras(){
 el.li.forEach((li,k)=>{const h=$('h3',li),t=h.textContent;h.setAttribute('aria-label',t);const l=[...h.childNodes].flatMap(n=>[...n.textContent].map(c=>{const s=document.createElement('span');s.className='lt '+(n.className||'');s.textContent=c;s.setAttribute('aria-hidden','true');return s}));h.replaceChildren(...l);
  const ord=x=>l.map((_,i)=>[Math.sin((i+1)*x*12.9898+k*4.1)*43758.5%1,i]).sort((a,b)=>a[0]-b[0]).reduce((o,[,i],n)=>(o[i]=n/(l.length-1),o),[]);
  PAL.push({h,l,p:$('p',li),e:ord(1.3),s:ord(2.7),v:l.map(()=>-1)})})}
function medePalavras(){
 for(const w of PAL){w.h.style.fontSize='100px';const n=w.h.getBoundingClientRect().width,f=Math.min((larga?.7:.9)*W/n*100,(larga?.36:.25)*H);w.h.style.fontSize=f.toFixed(1)+'px';
  const a=w.l[0].offsetLeft,z=w.l.at(-1),t=z.offsetLeft+z.offsetWidth-a;w.l.forEach(s=>{s.style.background=`var(--deg) ${a-s.offsetLeft}px 0/${t}px 100% no-repeat`})}}
function palavras(b,now){
 PAL.forEach((w,k)=>{const c=CP[k],on=b>c-.52&&b<c+.52;if(on!==w.on){w.on=on;w.h.style.visibility=w.p.style.visibility=on?'visible':'hidden'}if(!on)return;
  w.l.forEach((s,i)=>{const e=c-.5+.2*w.e[i],o=c+.2+.16*w.s[i],v=sv(e,e+.16,b)*(1-sv(o,o+.14,b));if(Math.abs(v-w.v[i])<.004)return;w.v[i]=v;s.style.opacity=v.toFixed(3);s.style.filter=v>.995?'none':`blur(${((1-v)*(larga?16:10)).toFixed(1)}px)`});
  const v=sv(c-.26,c-.08,b)*(1-sv(c+.16,c+.32,b));w.p.style.opacity=v.toFixed(3);w.p.style.transform=`translateY(${(12*(1-v)).toFixed(1)}px)`});
 const f=sv(-.25,.1,b)*(1-sv(3.0,3.25,b));el.ph.style.opacity=f.toFixed(3);
 const q=1-sv(-.35,.30,b),z=sv(3.02,3.53,b),z3=1,h=alt(z3);
 const e=Math.min((larga?.112:.088)*h,.62*W/H*h/2.9);
 const entrada=(q*q-z*z),vis=.62*(1-q)*(1-z);
 if(!cena){el.joia.style.opacity=vis.toFixed(3);el.joia.style.transform=`translateY(${(entrada*18).toFixed(1)}svh) rotate(${(Math.sin(now*.0006)*3+P.mx*4).toFixed(2)}deg)`;return[]}
 if(vis<.01)return[];
 // cada palavra é uma volta completa; a imagem muda enquanto o cristal está de costas
 const g=chave([[-.5,-.6],[.62,0],[1.67,1],[2.72,2],[3.7,2.5]],b),k=lim(Math.round(g),0,2),yaw=(g-Math.round(g))*360-13+P.mx*12,d=DENTRO[k];
 return[{g:G.j,pos:[0,-entrada*h*.18,z3],rot:M3.giro(P.my*8+3,yaw,-7+Math.sin(now*.0005)*1.5),esc:e,vis,img:d.img,uv:d.uv,iw:1.36,ih:2.36,forca:sv(.1,.6,Math.cos(yaw*rad)),luz:1}]}

/* ───── quadro a quadro ───── */
let ant=performance.now(),lento=0,quadros=0,somaT=0,luzX=.5;
const ver=(k,m=.15)=>s+H*(1+m)>R[k].t&&s-H*m<R[k].t+R[k].h;
function quadro(now){
 requestAnimationFrame(quadro);
 const tempoReal=(now-ant)/1000,dt=Math.min(.05,tempoReal);ant=now;if(!R.hero)return;
 sY=scrollY;s+=(sY-s)*(1-Math.exp(-dt*11));if(Math.abs(sY-s)<.3)s=sY;if(Math.abs(sY-s)>H*3)s=sY;
 const k=1-Math.exp(-dt*5),tx=P.x<0?0:P.x/W*2-1,ty=P.x<0?0:P.y/H*2-1;P.mx+=(tx-P.mx)*k;P.my+=(ty-P.my)*k;
 const a=hel.posicao(s),b=(s-R.passos.t)/B.up,mx=P.mx,my=P.my;const vid=[];
 if(P.moveu&&fino)el.brilhos.forEach(c=>{const x=$('.cx',c),r=c.getBoundingClientRect();if(r.bottom<0||r.top>H||!r.width)return;const u=(P.x-r.left-r.width/2)/W*2,v=(P.y-r.top-r.height/2)/H*2;x.style.cssText=`--mx:${lim(u*1.6,-1,1).toFixed(3)};--my:${lim(v*1.6,-1,1).toFixed(3)};--lx:${lim((P.x-r.left)/r.width*100,-30,130).toFixed(1)}%;--ly:${lim((P.y-r.top)/r.height*100,-40,140).toFixed(1)}%`});

 if(ver('hero')){const h=fx(0,R.hero.h-H,s),o=sv(.06,1,h),st=el;
  if(vivo){
  st.hu.style.transform=`translate3d(${(-mx*.5-o*58).toFixed(2)}vw,${(-my*.4).toFixed(2)}vw,0)`;st.ma.style.transform=`translate3d(${(-mx*.8+o*62).toFixed(2)}vw,${(-my*.6).toFixed(2)}vw,0)`;
  const g=sv(.02,.85,h)*46;st.bh.style.transform=`translate3d(${(-mx*.35-g).toFixed(2)}vw,${(my*.35+g*.12).toFixed(2)}vw,0) rotate(${(my*.6-g*.05).toFixed(2)}deg)`;st.br.style.transform=`translate3d(${(-mx*.35+g).toFixed(2)}vw,${(my*.35-g*.12).toFixed(2)}vw,0) rotate(${(-my*.5-g*.04).toFixed(2)}deg)`;
  st.cris.forEach((c,i)=>c.style.transform=`translate3d(${(mx*(i?1.5:1.1)+(i?-1:1)*o*26).toFixed(2)}vw,${(my*1.1-o*(i?10:60)).toFixed(2)}vh,0)`);
  st.toque.style.transform=`translate(${(-mx*.35).toFixed(2)}vw,${(my*.35).toFixed(2)}vw) scale(${(1-sv(.1,.7,h)*.62).toFixed(3)})`;
  const q=1-sv(.0,.22,h);st.abre.style.opacity=q;st.abre.style.visibility=!cl.contains('pronto')||q<.02?'hidden':'';}}
 if(vivo&&ver('frase')){const f=(s-R.frase.t)/(R.frase.h-H),n=el.i.length;
  el.i.forEach((x,i)=>{const inicio=.06+i/n*.5;x.style.opacity=lp(.12,1,sv(inicio,inicio+.12,f)).toFixed(3)});
  if(fino&&P.x>=0&&P.moveu)el.i.forEach(x=>{const r=x.getBoundingClientRect();x.style.setProperty('--lx',(P.x-r.left|0)+'px');x.style.setProperty('--ly',(P.y-r.top|0)+'px')});
  el.antes.style.opacity=sv(-.28,-.02,f).toFixed(3);el.apoio.style.opacity=sv(.6,.78,f).toFixed(3);el.apoio.style.transform=`translateY(${((1-sv(.6,.82,f))*34).toFixed(1)}px)`;}
 el.cacos.forEach((c,i)=>{if(i>2&&vivo){const f=(s-R.frase.t)/H;if(f>-1.1&&f<2.8)c.style.transform=`translate3d(${(mx*(i%2?2.2:1.2)).toFixed(2)}vw,${((.8-f)*(i%2?26:44)+my*2).toFixed(2)}vh,0) rotate(${(f*(i%2?34:-22)).toFixed(1)}deg)`}else if(vivo&&s<R.hero.h)c.style.transform=`translate3d(${(mx*(1.4+i)).toFixed(2)}vw,${(my*(1.2+i)-s/H*(24+i*16)).toFixed(2)}vh,0)`});

 let e=null,mao=null,queda=0;hel.cameraY=0;
 if(cl.contains('gl')&&(a>-1.1&&a<8.45||hel.ativo>=0||el.lista.classList.contains('on'))){e=hel.quadro(a,now,{M3,G,leve:leve()});
  if(e&&a>-1.1&&a<8.45){mao=e.mao;queda=e.queda;vid.push(...e.vid)}else hel.cameraY=0}
 if(a>=8.45){hel.giraFundo=-4.75*68*.0045;hel.giraPo=-4.75*68*rad}else if(a<=-1.1){hel.giraFundo=0;hel.giraPo=0}
 if(vivo&&b>-.6&&b<4.2)vid.push(...palavras(b,now));

 if(ver('quem')){const r=el.retrato.getBoundingClientRect(),d=(r.top+r.height/2-H/2)/H,ch=1-sv(.06,.8,d);
  if(vivo){el.prazer.style.transform=`translate3d(${(-mx*.5).toFixed(2)}vw,${(my*.4).toFixed(2)}vw,0)`;el.nomeC.style.transform=`translate3d(${(-mx*.9).toFixed(2)}vw,${(my*.6).toFixed(2)}vw,0)`}
  if(cena){const z=.4,m=mundo(r.left+r.width/2,r.top+r.height/2,z),e=r.height/H*alt(z)/5.45;if(r.top<H&&r.bottom>0)vid.push({g:G.r,pos:[m[0]+mx*.04,m[1],z],rot:M3.giro(my*8+d*-9,mx*13-6+lim(d,0,1)**1.5*150,d*-7+Math.sin(now*.0005)*1.2),esc:e,vis:1,img:0,iw:2.12,ih:2.3,uv:[.92,1,.043,0],forca:ch,toque:P.x>=0&&fino?[(P.x-r.left-r.width/2)/H*alt(z)/e,-(P.y-r.top-r.height/2)/H*alt(z)/e,1]:[0,0,0]})}
  else if(vivo)el.retrato.style.transform=`translate3d(${(mx*8).toFixed(1)}px,${(d*-26).toFixed(1)}px,0)`}

 if(vivo&&ver('cta')){const c=(s-R.cta.t)/H,ap=sv(-.8,-.08,c);let pt=0;
  const by=B.by+R.cta.t-sY;
  if(P.x>=0&&fino)pt=1-sv(30,W*.3,Math.max(0,Math.hypot(Math.max(0,Math.abs(P.x-W/2)-B.bt),P.y-by)));
  B.pt=lp(B.pt||0,pt,1-Math.exp(-dt*7));const g=(larga?B.bt:0)*sv(-.6,-.08,c)+(1-ap)*W*.42+(1-B.pt)*W*(larga?.045:.03)+Math.sin(now*.0012)*3;
  el.ctaH.style.transform=`translate3d(${(-g).toFixed(1)}px,${(my*8+(1-ap)*60).toFixed(1)}px,0)`;el.ctaR.style.transform=`translate3d(${g.toFixed(1)}px,${(my*8-(1-ap)*60).toFixed(1)}px,0)`;
  const b=sv(-.62,-.22,c);el.ctaB.style.opacity=b;el.ctaB.style.scale=lp(.7,1,b).toFixed(3);el.ctaP.style.opacity=sv(-.4,-.08,c)}
 if(ver('pe',.05)&&(larga||(quadros&1))){const p=P.on&&fino&&now-P.t<4000?P.x/W:.46+Math.sin(now*.00055)*.4;luzX+=(p-luzX)*(1-Math.exp(-dt*4));const en=sv(0,.6,(s+H-R.pe.t)/R.pe.h);el.luzes.forEach((l,i)=>{const d=(luzX-[.13,.315,.5,.685,.87][i])/.17;l.style.opacity=((.10+.9*Math.exp(-d*d))*en).toFixed(3)})}

 // topo some ao descer, volta ao subir
 vel=lp(vel,sY-(quadro.y??sY),.2);quadro.y=sY;if(sY>H*.6&&vel>5)el.topo.classList.add('some');else if(vel<-3||sY<H*.6)el.topo.classList.remove('some');

 // desenho só do que aparece; metade dos quadros quando nada se mexe
 quadros++;P.ax=P.x;P.ay=P.y;P.moveu=false;
 if(document.hidden||cl.contains('menu-on')||cl.contains('passando')&&!hel.abre)return;
 // Evita enfileirar várias renderizações caras quando a GPU ainda está no quadro anterior.
 if(cena&&quadro.fila){
   const gl=cena.gl;
   if(gl.clientWaitSync(quadro.fila,0,0)===gl.TIMEOUT_EXPIRED)return;
   gl.deleteSync(quadro.fila);quadro.fila=null;
 }
 const abertura=estado.inicio&&cena?abreCena(now,vid,{W,H,TT,P,alt,G,M3,sv,leve:leve()}):{};
 const mex=estado.inicio||now-P.t<900||Math.abs(sY-s)>.5||mao||hel.abre,K=[...luzFundo(),hel.giraFundo*(1-queda),now*.001];
 if(abertura.luz){K[0]+=.64*abertura.luz;K[1]+=.17*abertura.luz}
 if(fundo&&(queda>0||quadros%2===0))fundo.quadro(K,[P.mx*.5+.5,.5-P.my*.5,P.on&&fino?1:0],queda);
 if(cena&&(mex||quadros%2===0)){
  if(mex&&dt>0){somaT+=Math.min(.12,tempoReal);if(++lento===32){const m=somaT/32;B.ritmo=m;const chao=Math.min(leve()?1:.8,devicePixelRatio||1);if(m>.024&&DP>chao&&!hel.abre){DP=Math.max(chao,DP*.82);ajusta()}lento=0;somaT=0}}
  cena.quadro({android:abertura.android,mao,vidros:vid,t:now*.001,rol:s/H*.6*(1-queda),queda,gira:hel.giraPo*(1-queda),poeira:1,cameraY:hel.cameraY});
  if(estado.inicio||queda>0)quadro.fila=cena.gl.fenceSync(cena.gl.SYNC_GPU_COMMANDS_COMPLETE,0);
 }}

/* ───── ponteiro, cliques e teclado ───── */
addEventListener('pointermove',e=>{P.x=e.clientX;P.y=e.clientY;P.on=true;P.moveu=true;P.t=performance.now()},{passive:true});
raiz.addEventListener('pointerleave',()=>{P.on=false});
addEventListener('resize',()=>{clearTimeout(medir.t);medir.t=setTimeout(medir,120)});
if(window.visualViewport)visualViewport.addEventListener('resize',()=>{clearTimeout(medir.t);medir.t=setTimeout(medir,120)});
const suave=vivo?'smooth':'auto';
const volta=ligaControles(hel,{art:el.art,alvo:el.alvo,bts:el.bts,pronto:()=>!!cena,suave,
 nitido(){const d=Math.min(devicePixelRatio||1,2);if(d>DP&&(B.ritmo||.016)<.019){DP=d;ajusta()}}});
el.toque.addEventListener('click',()=>faisca());
function faisca(){
 for(let i=0;i<3;i++){const o=document.createElement('span');o.className='onda';el.toque.append(o);o.animate([{transform:'scale(.2)',opacity:.9},{transform:`scale(${14+i*7})`,opacity:0}],{duration:1100+i*220,delay:i*110,easing:'cubic-bezier(.15,.7,.3,1)',fill:'both'}).onfinish=()=>o.remove()}
 $$('.pal path').forEach(p=>{const r=p.getBoundingClientRect(),dx=r.left+r.width/2-TT[0],dy=r.top+r.height/2-TT[1],d=Math.hypot(dx,dy);p.animate([{transform:'none'},{transform:`translate(${(dx/d*34).toFixed(1)}px,${(dy/d*34).toFixed(1)}px)`},{transform:'none'}],{duration:900,delay:d*.45,easing:'cubic-bezier(.2,.8,.2,1)'})})}

/* ───── abertura ───── */
function entrada(){
 cl.add('pronto');try{sessionStorage.visto=1}catch(e){}
 const ez='cubic-bezier(.16,1,.3,1)',an=(x,k,o)=>x&&x.animate(k,{duration:1300,easing:ez,fill:'backwards',...o});
 // A onda parte da ponta do indicador e os elementos entram do centro para as bordas.
 const pulso=document.createElement('div');pulso.className='onda-luz';document.body.append(pulso);
 pulso.style.background='radial-gradient(circle at '+TT[0]+'px '+TT[1]+'px,#fff 0%,#ffbee1 4%,#eb2091a8 20%,transparent 70%)';
 an(pulso,[{opacity:0,scale:'.18'},{opacity:1,scale:'1',offset:.27},{opacity:0,scale:'1.75'}],{duration:1050,easing:'cubic-bezier(.33,0,.3,1)'}).onfinish=()=>pulso.remove();
 $$('.pal').forEach((v,j)=>{
   v.style.overflow='hidden';
   const letras=$$('path',v);
   letras.forEach((p,i)=>{
    p.style.transformBox='fill-box';p.style.transformOrigin='50% 90%';
    an(p,[{transform:'translateY(106%) rotate(10deg) scale(.84)',opacity:0},{opacity:1,offset:.45},{transform:'none',opacity:1}],
      {delay:430+j*160+(j?i:letras.length-i-1)*75,duration:1180,easing:'cubic-bezier(.19,.8,.18,1)'});
   });
   setTimeout(()=>v.style.overflow='',2550)
 });
 for(const [x,i] of [el.br,el.bh].map((x,i)=>[x,i])){
   an($('img',x),[{transform:'translate3d('+(i?-32:28)+'vw,'+(i?10:-8)+'vh,0) rotate('+(i?-10:9)+'deg) scale(.74)',opacity:0},{opacity:1,offset:.46},{transform:'none',opacity:1}],{delay:i?490:320,duration:1380,easing:'cubic-bezier(.22,.73,.19,1)'});
 }
 an($('.toque i'),[{transform:'scale(0)',opacity:0},{transform:'scale(1.9)',opacity:1,offset:.35},{transform:'scale(1)',opacity:1}],{delay:820,duration:1100});
 [...el.cris.map(c=>$('.cx',c)),...el.cacos.slice(0,3)].forEach((c,i)=>an(c,[{scale:'.4',opacity:0},{scale:'1',opacity:1}],{delay:920+i*90,duration:1280}));
 [...el.abre.children,el.topo].forEach((c,i)=>an(c,[{translate:'0 26px',opacity:0},{translate:'0 0',opacity:1}],{delay:1150+i*110,duration:900}));
 an($('.entrada-audio'),[{opacity:0},{opacity:.79}],{delay:1200,duration:700});
 setTimeout(faisca,1300)}
async function comeca(){
 el.boot=1;if(vivo){partePalavras();const a=letras([el.prazer.querySelector('.ln'),el.nomeC]),b=letras(el.ctaT);B.letras=()=>{a.mede();b.mede()}}medir();requestAnimationFrame(quadro);
 if(cl.contains('direto')){cl.add('pronto');import('./som.js?7').then(m=>m.som());let ok;espera(new Promise(r=>ok=r));await document.fonts.ready;medir();liga().then(ok,ok);if(performance.getEntriesByType('navigation')[0]?.type!=='back_forward'&&location.hash.length>1){const x=$(location.hash);x&&x.scrollIntoView({behavior:'instant'})}s=sY=scrollY;aoAbrir(volta)}
 else{el.boot=0;
  const portao=import('./entrada.js?7');
  const prepara=liga().then(async()=>{if(cena){await cena.preparaAndroid();estado.robo=true;document.querySelector(".et-robo")?.remove()}}).catch(e=>console.warn('Android:',e.message));
  const intro=$('.hero .abre');intro.style.visibility='hidden';const c=$('#conta'),t0=performance.now(),fim=[prepara,document.fonts.ready,...$$('.hero .braco img').map(i=>i.decode().catch(()=>{}))];let ok=0;fim.forEach(p=>p.then(()=>ok++));
  await new Promise(r=>{const f=n=>{const t=(n-t0)/1000,alvo=Math.min(fx(0,.95,t),t>3.2?1:.25+.75*ok/fim.length);el.boot+=(alvo-el.boot)*.16;if(alvo>=1&&el.boot>.985)el.boot=1;c.textContent=Math.round(el.boot*100);el.boot<1?requestAnimationFrame(f):r()};requestAnimationFrame(f)});
  medir();const carga=$('.carga');
  carga.animate([{opacity:1,translate:'0 0'},{opacity:0,translate:'0 6vh'}],{duration:340,fill:'forwards'});
  try{const {aguardarToque}=await portao;estado.inicio=performance.now();await aguardarToque(estado)}catch(error){console.warn('Falha na entrada',error)}intro.style.visibility='';medir();entrada()}
 addEventListener('load',medir);new ResizeObserver(()=>{clearTimeout(medir.t);medir.t=setTimeout(medir,150)}).observe(document.body)}
comeca();
