// canedo: página inicial. Sem bibliotecas.
import {estado,abreCena} from './abertura.js?7';
import {criarTroca} from './troca.js?8';
import'./menu.js?8';import'./botoes.js';import'./suave.js?7';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const lim=(x,a=0,b=1)=>x<a?a:x>b?b:x,fx=(a,b,x)=>a===b?+(x>a):lim((x-a)/(b-a)),sv=(a,b,x)=>{x=fx(a,b,x);return x*x*(3-2*x)},lp=(a,b,t)=>a+(b-a)*t,l3=(a,b,t)=>[lp(a[0],b[0],t),lp(a[1],b[1],t),lp(a[2],b[2],t)];
const raiz=document.documentElement,cl=raiz.classList,vivo=cl.contains('vivo'),fino=matchMedia('(hover:hover) and (pointer:fine)').matches;
const E={hero:$('.hero'),frase:$('.frase'),proj:$('.proj'),passos:$('.passos'),quem:$('.quem'),cta:$('.cta'),pe:$('.pe')};
const el={hu:$('.p-human'),ma:$('.p-made'),bh:$('.hero .hum'),br:$('.hero .rob'),toque:$('.toque'),abre:$('.abre'),cris:$$('.hero .cristal'),brilhos:$$('.cristal'),cacos:$$('.caco'),topo:$('.topo'),i:$$('.frase i'),apoio:$('.apoio'),antes:$('.antes'),
 l1:$('.proj .l1'),l2:$('.proj .l2'),art:$$('.proj article'),alvo:$('.alvo'),lista:$('.lista'),bts:$$('.lista button'),conta:$('.lista .conta'),ph:$('.passos h2'),li:$$('.passos li'),joia:$('.passos .joia'),
 retrato:$('.retrato'),ctaH:$('.cta .hum'),ctaR:$('.cta .rob'),ctaB:$('.cta .bt'),ctaT:$$('.cta h2 .ln'),ctaP:$('.cta p'),bio:$('.bio'),prazer:$('.quem h2 .t'),nomeC:$('.nome-c'),luzes:$$('.nome .l'),cv:$('#cena'),cf:$('#fundo')};
let W=1,H=1,larga=true,R={},TT=[0,0],B={},KS=[];
const troca=criarTroca(el.art,el.alvo);
const P={x:-1,y:-1,ax:-1,ay:-1,mx:0,my:0,t:-1e9,on:false};
let sY=scrollY,s=sY,vel=0;

const unidadeProj=()=>larga?H:(R.proj.h-H)/8.25;
function medir(){
 W=raiz.clientWidth;H=innerHeight;larga=W>860;
 for(const k in E){const r=E[k].getBoundingClientRect();R[k]={t:r.top+scrollY,h:r.height}}
 const t=el.toque.getBoundingClientRect(),p=$('.hero .palco').getBoundingClientRect();TT=[t.left+t.width/2,t.top-p.top+t.height/2];
 B.bt=el.ctaB.offsetWidth/2;B.by=(larga?.64:.73)*H;
 B.lista=el.bts.map(b=>b.offsetLeft+b.offsetWidth/2);
 // luz do fundo em cada trecho da página: [rolagem, cortina, chão]
 const f=R.passos.t+R.passos.h;KS=[[0,.28,.55],[R.frase.t,.4,.35],[R.proj.t-H*.7,.5,.4],[R.proj.t,1,.45],[R.proj.t+7.6*unidadeProj(),1,.4],[R.proj.t+8.4*unidadeProj(),.42,.35],[f-H*1.2,.42,.35],[R.quem.t,.7,.4],[R.quem.t+H,.3,.4],[R.cta.t,.5,.6],[R.pe.t+R.pe.h-H,.15,.3]];
 if(vivo)medePalavras();if(fundo)fundo.tamanho(W,H);if(cena)ajusta()}

/* ───── cena 3D: mão e placas de vidro; fundo de luz ───── */
let cena=null,fundo=null,M3=null,G=null,DP=1,VW=1,VH=1,L={},carregando=false;
let cameraY=0;
const TG=Math.tan(14*Math.PI/180),alt=z=>2*TG*(12-z);
const px=p=>{const k=H/2/((12-p[2])*TG);return[W/2+p[0]*k,H/2-(p[1]-cameraY)*k,k]},mundo=(x,y,z=0)=>{const h=alt(z);return[(x-W/2)/H*h,(H/2-y)/H*h+cameraY]};
const leve=()=>!larga||(navigator.deviceMemory||8)<=4;
function ajusta(){
 cena.tamanho(W,H,DP);[VW,VH]=cena.vista();const w=alt(1.7)*W/H;
 // anel dos projetos: raio, centro, tamanho da peça, ângulo em que a peça para, mão
 L=W/H>1?{R:3.5,x:-w*.032,y:.2,e:Math.min(.6,.505*w/7.4),th:33,tilt:.62,m:1.73,my:.22}:{R:Math.min(2.5,w*.62),x:0,y:.32,e:Math.min(.27,.80*w/7.4),th:0,tilt:0,m:Math.min(1.05,.33*w+.12),my:.22}}
async function liga(){
 if(cena||carregando||!cl.contains('gl'))return;carregando=true;
 try{const f=await import('./fundo.js?7');fundo=f.criaFundo(el.cf);fundo.tamanho(W,H);el.cf.animate([{opacity:0},{opacity:1}],{duration:1200});
  const[c,m,p]=await Promise.all([import('./cena.js?7'),import('./mao.js'),import('./pecas.js')]),q=leve()?'-p':'';
  M3=m;const n=await c.criaCena(el.cv,{telas:[`img/t-bella${q}.webp`,`img/t-kaze${q}.webp`,`img/t-mclog${q}.webp`,'img/enzo.webp','img/c-kaze-m.webp','img/c-bella-m.webp','img/cases/matheus-garcia-mini.webp','img/cases/clarify-mini.webp'],leve:leve()});
  G={p:p.projetos(),r:p.retrato(),c:p.cacos(),j:p.alto()};cena=n;
  DP=Math.min(devicePixelRatio||1,leve()?1.15:1.5);ajusta();cl.add('tresd');el.cv.animate([{opacity:0},{opacity:1}],{duration:900});
  el.cv.addEventListener('webglcontextlost',e=>{e.preventDefault();semGL()})
 }catch(e){console.warn('Sem 3D:',e.message);semGL()}}
function semGL(){cena=fundo=null;cl.remove('gl','tresd');cl.add('plano');medir()}
const luzFundo=()=>{let i=0;while(i<KS.length-2&&s>KS[i+1][0])i++;const a=KS[i],b=KS[i+1],t=sv(a[0],b[0],s);return[lp(a[1],b[1],t),lp(a[2],b[2],t)]};

/* Os cristais descem pela hélice em torno do braço. A câmera acompanha o percurso. */
const CK=[1.55,2.85,4.15,5.45,6.75];let ativo=-1,abre=null,giraFundo=0,giraPo=0;
const VOLTA=[[-.9,-.55],[.55,-.38],...CK.map((centro,i)=>[centro,i]),[8.35,4.75]];
const PASSO_Y=2.8, PASSO_ANGULO=68;
const TELAS=[0,1,6,2,7];
const FORMAS=[0,1,2,0,1];
const chave=(K,x)=>{let i=0;while(i<K.length-2&&x>K[i+1][0])i++;const a=K[i],b=K[i+1];return lp(a[1],b[1],lp(fx(a[0],b[0],x),sv(a[0],b[0],x),.88))};
// o que cada tela mostra no miolo do cristal
const UVP=[[1.16,1.16,-.165,-.06],[1,1,-.075,.01],[1,1,0,0],[1,1,0,0],[1.36,1.46,-.18,-.34]];
// Faixas em profundidade. A distância vertical depende do relógio, nunca do scroll.
const lascas=Array.from({length:20},(_,i)=>({
 x:((.14+i*.61803)%1),fase:(i*.3819+.11)%1,z:-1.2-(i%4)*1.5,
 tam:[.043,.024,.038,.016,.026,.054,.021][i%7]
}));
const rad=Math.PI/180;
function projetos(a,now){
 const t1=sv(-.75,-.05,a),t2=sv(.42,.98,a),o=(t1*(1-t2)).toFixed(3);
 [el.l1,el.l2].forEach((linha,i)=>{const v=1-Number(o);linha.style.opacity=o;linha.style.clipPath='inset(-12% -12% '+(v*112-12)+'% -12%)';linha.style.transform='perspective(900px) rotateX('+(v*(i?18:-20))+'deg) translateY('+(v*18)+'%)';linha.style.filter='blur('+(v*(larga?7:3))+'px)'})
 let n=-1;CK.forEach((c,i)=>{if(Math.abs(a-c)<.5)n=i});if(abre)n=-1;
 if(n!==ativo){ativo=n;troca(n)}
 el.lista.classList.toggle('on',a>1&&a<7.42);
 const V=chave(VOLTA,a),u=lim(V,0,CK.length-1),q=Math.min(CK.length-2,Math.floor(u));el.conta.style.transform=`translateX(${lp(B.lista[q],B.lista[q+1],u-q)-4.5}px)`;
 const qual=Math.round(u);el.bts.forEach((b,i)=>i===qual?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));
 if(!cena)return null;
 const{POSES:Q,mistura,emOnda,giro}=M3,T=now*.001,vid=[],mx=P.mx,my=P.my;
 const sobe=sv(-.85,.3,a),desce=sv(7.4,8.3,a),abreAnel=sv(.42,1.28,a),fase=-V*PASSO_ANGULO+mx*5;
 cameraY=-V*PASSO_Y;
 giraFundo=fase*.0045;giraPo=fase*rad;
 // os dedos levantam um a um na entrada e voltam a respirar a cada volta
 const on=sv(-.25,.95,a)*lp(1,.72+.28*Math.cos((u-Math.round(u))*Math.PI*2),sv(1.2,1.7,a));
 const yb=-(1-sobe)*6.4-desce*6.8;
 const mao={pose:mistura(emOnda(Q.repouso,Q.cascata,on),Q.repouso,.06+.06*Math.sin(T*.8)),rot:giro(my*4+Math.sin(T*.7)*1.2,-28+Math.sin(V*.8)*25,4+Math.sin(T*.5)),ancora:1,alvo:[L.x,cameraY+L.my+yb-u*.11+Math.sin(T*.9)*.03,0],esc:L.m,vis:a>-.86&&a<8.35?1:0};
 const poe=(th,R,y)=>{const t=th*rad;return[L.x+R*Math.sin(t),y-L.tilt*Math.cos(t)+yb*.55*desce,R*Math.cos(t)]};
 const vA=abreAnel*(1-sv(7.38,8.2,a));
 if(vA>.01)CK.forEach((c,k)=>{
  // Cada peça tem altura e ângulo fixos. As próximas entram pela diagonal inferior.
  if(Math.abs(k-V)>1.7)return;
  const th=L.th+k*PASSO_ANGULO+fase;
  const R=L.R*lp(.35,1,abreAnel),p=poe(th,R,L.y-k*PASSO_Y+Math.sin(T*.8+k*2)*.04),f=.5+.5*Math.cos(th*rad),frente=sv(.55,.9,f),yaw=th-L.th*1.18+mx*4;
  const r=[my*4+3,yaw,Math.sin(T*.4+k*2.1)*1.2-3+k*2.4];let e=L.e*lp(.55,1,abreAnel)*lp(1,.88,1-f),z=vA*(1-sv(1.03,1.7,Math.abs(k-V))),x=0;
  if(abre){x=lim((now-abre.t0)/820);x=x*x*(3-2*x);if(abre.k===k){p[0]*=1-x;p[1]=lp(p[1],cameraY,x);p[2]=lp(p[2],3.4,x);const h=alt(3.4);e=lp(e,Math.max(h*W/H/3.2,h/2),x**1.4);r[0]*=1-x;r[1]*=1-x;r[2]*=1-x}else z*=1-x}
  // ao passar pela esquerda, onde fica o texto, a peça sai de foco
  const esq=sv(-28,-62,th)*(1-sv(-112,-150,th));z*=1-esq*(larga?.82:1);
  const v={g:G.p[FORMAS[k]],pos:p,rot:giro(...r),esc:e,vis:z,img:TELAS[k],uv:UVP[k],forca:sv(.05,.55,Math.cos(r[1]*rad)),junta:p[2]>=0?1:0,luz:lp(.5,1,frente),fosco:lp(.45,0,frente)};
  if(P.x>=0&&fino&&!abre&&k===ativo){const m=mundo(P.x,P.y,p[2]);v.toque=[(m[0]-p[0])/e,(m[1]-p[1])/e,1]}
  vid.push(v);
  if(k===ativo){const s=px(p),w=7.2*e*s[2]*Math.cos(r[1]*rad),h=4.7*e*s[2];el.alvo.style.cssText=`width:${w|0}px;height:${h|0}px;transform:translate(${(s[0]-w/2)|0}px,${(s[1]-h/2)|0}px) rotate(${(-r[2]).toFixed(1)}deg)`}});
 const chuva=sv(-.6,.25,a)*(1-sv(7.4,8.25,a));
 if(chuva>.01&&!abre){
  const leveAgora=leve(),n=leveAgora?11:lascas.length;
  for(let i=0;i<n;i++){
   const {x,fase,z,tam}=lascas[i],h=alt(z),ciclo=(fase+T*.336)%1;
   const y=.62-ciclo*1.24;
   const pos=[(x-.5)*W/H*h,cameraY+y*h,z];
   const vis=chuva*((larga?x<.29:Math.abs(y)>.25)?.48:.89);
   vid.push({lasca:true,g:G.c[i%3],pos,rot:giro(i*48+T*39,i*83+T*54,30*i+T*18),esc:h*tam*(larga?1:.72),vis,luz:.92,fosco:.08});
  }
 }
 return{mao,vid}}

/* Serviços: a palavra surge sobre o cristal, que gira para trocar de imagem. */
const PAL=[],CP=[.62,1.67,2.72];
const DENTRO=[{img:4,uv:[1,.77,0,0]},{img:5,uv:[1,.77,0,0]},{img:2,uv:[.35,.94,.17,.03]}];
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
 const a=(s-R.proj.t)/unidadeProj(),b=(s-R.passos.t)/H,mx=P.mx,my=P.my;const vid=[];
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

 let e=null,mao=null;cameraY=0;
 if(cl.contains('gl')&&(a>-1.1&&a<8.45||ativo>=0||el.lista.classList.contains('on'))){e=projetos(a,now);
  if(e&&a>-1.1&&a<8.45){mao=e.mao;vid.push(...e.vid)}else cameraY=0}
 if(a>=8.45){giraFundo=-4.75*PASSO_ANGULO*.0045;giraPo=-4.75*PASSO_ANGULO*rad}else if(a<=-1.1){giraFundo=0;giraPo=0}
 if(vivo&&b>-.6&&b<4.2)vid.push(...palavras(b,now));

 if(ver('quem')){const r=el.retrato.getBoundingClientRect(),d=(r.top+r.height/2-H/2)/H,ch=1-sv(.06,.8,d);
  if(vivo){const k=(1-ch)*(larga?16:26);el.prazer.style.transform=`translate3d(${(-k-mx*.5).toFixed(2)}vw,${(my*.4).toFixed(2)}vw,0)`;el.nomeC.style.transform=`translate3d(${(k-mx*.9).toFixed(2)}vw,${(my*.6).toFixed(2)}vw,0)`}
  if(cena){const z=.4,m=mundo(r.left+r.width/2,r.top+r.height/2,z),e=r.height/H*alt(z)/5.45;if(r.top<H&&r.bottom>0)vid.push({g:G.r,pos:[m[0]+mx*.04,m[1],z],rot:M3.giro(my*8+d*-9,mx*13-6+lim(d,0,1)**1.5*150,d*-7+Math.sin(now*.0005)*1.2),esc:e,vis:1,img:3,iw:2.12,ih:2.3,uv:[.92,1,.043,0],forca:ch,toque:P.x>=0&&fino?[(P.x-r.left-r.width/2)/H*alt(z)/e,-(P.y-r.top-r.height/2)/H*alt(z)/e,1]:[0,0,0]})}
  else if(vivo)el.retrato.style.transform=`translate3d(${(mx*8).toFixed(1)}px,${(d*-26).toFixed(1)}px,0)`}

 if(vivo&&ver('cta')){const c=(s-R.cta.t)/H,ap=sv(-.8,-.08,c);let pt=0;
  const by=B.by+R.cta.t-sY;
  if(P.x>=0&&fino)pt=1-sv(30,W*.3,Math.max(0,Math.hypot(Math.max(0,Math.abs(P.x-W/2)-B.bt),P.y-by)));
  B.pt=lp(B.pt||0,pt,1-Math.exp(-dt*7));const g=(larga?B.bt:0)*sv(-.6,-.08,c)+(1-ap)*W*.42+(1-B.pt)*W*(larga?.045:.03)+Math.sin(now*.0012)*3;
  el.ctaH.style.transform=`translate3d(${(-g).toFixed(1)}px,${(my*8+(1-ap)*60).toFixed(1)}px,0)`;el.ctaR.style.transform=`translate3d(${g.toFixed(1)}px,${(my*8-(1-ap)*60).toFixed(1)}px,0)`;
  el.ctaT.forEach((t,i)=>t.style.transform=`translate3d(${((i?1:-1)*(1-sv(-.95,-.15,c))*(larga?26:36)-mx*(i?.8:.4)).toFixed(2)}vw,0,0)`);
  const b=sv(-.62,-.22,c);el.ctaB.style.opacity=b;el.ctaB.style.scale=lp(.7,1,b).toFixed(3);el.ctaP.style.opacity=sv(-.4,-.08,c)}
 if(ver('pe',.05)&&(larga||(quadros&1))){const p=P.on&&fino&&now-P.t<4000?P.x/W:.46+Math.sin(now*.00055)*.4;luzX+=(p-luzX)*(1-Math.exp(-dt*4));const en=sv(0,.6,(s+H-R.pe.t)/R.pe.h);el.luzes.forEach((l,i)=>{const d=(luzX-[.13,.315,.5,.685,.87][i])/.17;l.style.opacity=((.10+.9*Math.exp(-d*d))*en).toFixed(3)})}

 // topo some ao descer, volta ao subir
 vel=lp(vel,sY-(quadro.y??sY),.2);quadro.y=sY;if(sY>H*.6&&vel>5)el.topo.classList.add('some');else if(vel<-3||sY<H*.6)el.topo.classList.remove('some');

 // desenho só do que aparece; metade dos quadros quando nada se mexe
 quadros++;P.ax=P.x;P.ay=P.y;P.moveu=false;
 if(document.hidden||cl.contains('menu-on'))return;
 // Evita enfileirar várias renderizações caras quando a GPU ainda está no quadro anterior.
 if(cena&&quadro.fila){
   const gl=cena.gl;
   if(gl.clientWaitSync(quadro.fila,0,0)===gl.TIMEOUT_EXPIRED)return;
   gl.deleteSync(quadro.fila);quadro.fila=null;
 }
 const abertura=estado.inicio&&cena?abreCena(now,vid,{W,H,TT,P,alt,G,M3,sv,leve:leve()}):{};
 const mex=estado.inicio||now-P.t<900||Math.abs(sY-s)>.5||mao||abre,queda=sv(-.6,.25,a)*(1-sv(7.4,8.25,a)),K=[...luzFundo(),giraFundo*(1-queda),now*.001];
 if(abertura.luz){K[0]+=.64*abertura.luz;K[1]+=.17*abertura.luz}
 if(fundo&&(queda>0||quadros%2===0))fundo.quadro(K,[P.mx*.5+.5,.5-P.my*.5,P.on&&fino?1:0],queda);
 if(cena&&(mex||quadros%2===0)){
  if(mex&&dt>0){somaT+=Math.min(.12,tempoReal);if(++lento===32){const m=somaT/32;if(m>.024&&DP>.8){DP=Math.max(.8,DP*.82);ajusta()}lento=0;somaT=0}}
  cena.quadro({android:abertura.android,mao,vidros:vid,t:now*.001,rol:s/H*.6*(1-queda),queda,gira:giraPo*(1-queda),poeira:1,cameraY});
  if(estado.inicio||queda>0)quadro.fila=cena.gl.fenceSync(cena.gl.SYNC_GPU_COMMANDS_COMPLETE,0);
 }}

/* ───── ponteiro, cliques e teclado ───── */
addEventListener('pointermove',e=>{P.x=e.clientX;P.y=e.clientY;P.on=true;P.moveu=true;P.t=performance.now()},{passive:true});
raiz.addEventListener('pointerleave',()=>{P.on=false});
addEventListener('resize',()=>{clearTimeout(medir.t);medir.t=setTimeout(medir,120)});
if(window.visualViewport)visualViewport.addEventListener('resize',()=>{clearTimeout(medir.t);medir.t=setTimeout(medir,120)});
const suave=vivo?'smooth':'auto';
el.bts.forEach((b,k)=>b.addEventListener('click',()=>scrollTo({top:R.proj.t+CK[k]*unidadeProj(),behavior:suave})));
el.art.forEach((x,k)=>$('.bt',x).addEventListener('focus',e=>{if(cena&&ativo!==k&&e.target.matches(':focus-visible'))requestAnimationFrame(()=>scrollTo(0,R.proj.t+CK[k]*unidadeProj()))}));
const vai=(e,k,href)=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button||!cena||abre||k<0)return;e.preventDefault();abre={k,t0:performance.now(),href};troca(-1);try{sessionStorage.zoom='1'}catch(x){}setTimeout(()=>location.href=href,700)};
el.alvo.addEventListener('click',e=>vai(e,ativo,el.alvo.href));el.art.forEach((x,k)=>$('.bt',x).addEventListener('click',e=>vai(e,k,e.currentTarget.href)));
addEventListener('pageshow',e=>{if(e.persisted){abre=null;ativo=-2}});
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
 el.boot=1;if(vivo)partePalavras();medir();requestAnimationFrame(quadro);
 if(cl.contains('direto')){cl.add('pronto');import('./som.js?7').then(m=>m.som());await document.fonts.ready;medir();liga();if(location.hash.length>1){const x=$(location.hash);x&&x.scrollIntoView()}}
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
