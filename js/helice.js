// Hélice de projetos: os cristais descem em volta do braço e param no centro da tela.
// Usada na página inicial (5 projetos) e em "Mais projetos" (13).
import{criarTroca}from'./troca.js?8';
import{OBRAS,REPOUSO,CENTRO,slug}from'./obras.js?8';
import{aoAbrir,vaiPara,adianta,ponto,simples}from'./passagem.js?8';
const lim=(x,a=0,b=1)=>x<a?a:x>b?b:x,fx=(a,b,x)=>a===b?+(x>a):lim((x-a)/(b-a)),sv=(a,b,x)=>{x=fx(a,b,x);return x*x*(3-2*x)},lp=(a,b,t)=>a+(b-a)*t;
const rad=Math.PI/180,TG=Math.tan(14*rad),alt=z=>2*TG*(12-z),PASSO_Y=2.8,PASSO=68;
// Lascas: tudo sorteado, e sorteado de novo a cada passagem. Nada anda em fila.
const sorteia=l=>{const r=Math.random;l.x=r()*1.08-.04;l.z=-1-r()*5.4;l.tam=.013+r()**2.4*.052;l.vel=(.27+r()*.3)*(1+l.z*.045);l.der=(r()-.5)*.07;l.r=[r()*360,r()*360,r()*360];l.g=[(r()-.5)*96,(r()-.5)*120,(r()-.5)*60];l.f=r()*3|0;return l};
export function criaHelice({sec,l1,l2,art,alvo,lista,trilho,bts,conta,P,fino,fecho=1}){
 const n=art.length,obras=art.map(a=>OBRAS[slug(a.querySelector('.bt').href)]);
 const CK=obras.map((_,i)=>1.55+1.3*i),U=CK[n-1],F=d=>U+d*fecho,FIM=F(1.5);
 const VOLTA=[[-.9,-.55],[.55,-.38],...CK.map((c,i)=>[c,i]),[F(1.6),n-.25]];
 // cada cristal fica parado no centro por um bom trecho e passa rápido entre um e outro
 const chave=x=>{let i=0;while(i<VOLTA.length-2&&x>VOLTA[i+1][0])i++;const a=VOLTA[i],b=VOLTA[i+1],t=fx(a[0],b[0],x),meio=i>1&&i<n+1;return lp(a[1],b[1],meio?lp(t,sv(.19,.81,t),.96):lp(t,sv(0,1,t),.88))};
 const troca=criarTroca(art,alvo),soltas=Array.from({length:22},()=>{const l=sorteia({});l.p=Math.random();return l});
 let R={t:0,h:1},W=1,H=1,larga=true,B=[],L={},ativo=-1,antes=0,cena=null;
 const h={CK,U,FIM,obras,abre:null,cameraY:0,giraFundo:0,giraPo:0,get ativo(){return ativo},
  unidade:()=>(R.h-H)/FIM,
  posicao:s=>(s-R.t)/h.unidade(),
  topo:k=>R.t+CK[k]*h.unidade(),
  meio:()=>h.centro?[h.centro[0]/W,h.centro[1]/H]:[.5,.45],
  mede(W_,H_,larga_){W=W_;H=H_;larga=larga_;const r=sec.getBoundingClientRect();R={t:r.top+scrollY,h:r.height};B=bts.map(b=>b.offsetLeft+b.offsetWidth/2);
   const w=alt(1.7)*W/H;
   // anel: raio, tamanho da peça, inclinação da órbita; mão na hélice (x, y, tamanho) e na frase de abertura
   L=W/H>1?{R:3.5,hx:-w*.032,e:Math.min(.6,.505*w/7.4),tilt:.62,m:1.73,my:.22,fx:w*.235,fm:1.98,fy:.1}
    :{R:Math.min(2.5,w*.62),hx:0,e:Math.min(.27,.8*w/7.4),tilt:0,m:Math.min(1.05,.33*w+.12),my:.22,fx:w*.25,fm:Math.min(1.25,.44*w+.1),fy:.3}},
  liga(c){cena=c;return Promise.all(obras.slice(0,2).map((_,i)=>h.carrega(i)))},
  carrega:i=>cena&&obras[i]?cena.poeTela(obras[i].img,`${h.raiz||''}img/${obras[i].img}.webp`).catch(()=>{}):Promise.resolve(),
  // clique no projeto: o cristal cresce; a volta é o mesmo caminho ao contrário
  cresce(k){h.abre={k,t0:performance.now(),de:0,para:1};troca(-1)},
  recolhe(k){h.abre={k,t0:performance.now(),de:1,para:0};ativo=-2},
  quadro(a,now,{M3,G,leve}){
   const o=sv(-.75,-.05,a)*(1-sv(.42,.98,a)),v=1-o,ops=o.toFixed(3);
   if(h.o!==ops){h.o=ops;[l1,l2].forEach((x,i)=>{x.style.opacity=ops;x.style.clipPath=v?`inset(-14% -14% ${v*114-14}% -14%)`:'none';x.style.transform=`perspective(900px) rotateX(${v*(i?18:-20)}deg) translateY(${v*18}%)`;x.style.filter=v>.004?`blur(${v*(larga?7:3)}px)`:'none'})}
   let k=-1;CK.forEach((c,i)=>{if(Math.abs(a-c)<.46)k=i});if(h.abre)k=-1;
   if(k!==ativo){ativo=k;troca(k)}
   lista.classList.toggle('on',a>1&&a<F(.67)&&!h.abre);
   const V=chave(a),u=lim(V,0,n-1),q=Math.min(n-2,Math.floor(u)),bx=lp(B[q],B[q+1],u-q);conta.style.transform=`translateX(${(bx-4.5).toFixed(1)}px)`;
   if(trilho)trilho.style.transform=`translate3d(${(lista.clientWidth/2-bx).toFixed(1)}px,0,0)`;
   const qual=Math.round(u);if(qual!==h.qual){h.qual=qual;bts.forEach((b,i)=>i===qual?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));for(const i of[qual,qual+1,qual-1,qual+2])h.carrega(i)}
   if(!cena)return null;
   const{POSES:Q,mistura,emOnda,giro}=M3,T=now*.001,vid=[],mx=P.mx,my=P.my;
   const sobe=sv(-.85,.3,a),desce=sv(F(.65),F(1.55),a),anel=sv(.42,1.28,a),gira=-V*PASSO;
   const cy=h.cameraY=-V*PASSO_Y;h.giraFundo=(gira+mx*5)*.0045;h.giraPo=(gira+mx*5)*rad;
   // na frase, a mão abre com a palma para a frente, à direita do texto; depois vira e segue como antes
   const vira=sv(.36,1.3,a),abre=sv(-.5,.22,a),on=sv(-.25,.95,a)*lp(1,.72+.28*Math.cos((u-Math.round(u))*Math.PI*2),sv(1.2,1.7,a));
   const daHelice=mistura(emOnda(Q.repouso,Q.cascata,on),Q.repouso,.06+.06*Math.sin(T*.8)),aberta=mistura(emOnda(Q.repouso,Q.aberta,abre),Q.repouso,.05+.05*Math.sin(T*.8));
   const yb=-(1-sobe)*6.4-desce*6.8;
   const mao={pose:mistura(aberta,daHelice,vira),rot:giro(my*4+Math.sin(T*.7)*1.2,lp(h.palma+mx*7,-28+Math.sin(V*.8)*25,vira),lp(h.tomba,4,vira)+Math.sin(T*.5)),ancora:1,
    alvo:[lp(L.fx,L.hx,vira),cy+lp(L.fy,L.my,vira)+yb-u*.11*vira/Math.max(1,(n-1)/4)+Math.sin(T*.9)*.03,0],esc:lp(L.fm,L.m,vira),vis:a>-.86&&a<F(1.6)?1:0};
   const vA=anel*(1-sv(F(.63),F(1.45),a));let x=0;
   if(h.abre){x=lim((now-h.abre.t0)/(h.abre.para?900:1000));x=x*x*(3-2*x);x=lp(h.abre.de,h.abre.para,x);if(!h.abre.para&&now-h.abre.t0>1000)h.abre=null}
   if(vA>.01||h.abre)obras.forEach((ob,k)=>{
    if(Math.abs(k-V)>1.7)return;
    const th=k*PASSO+gira,t=th*rad,r0=L.R*lp(.35,1,anel),f=.5+.5*Math.cos(t),frente=sv(.55,.9,f);
    const p=[r0*Math.sin(t),L.tilt*(1-Math.cos(t))-(k*PASSO_Y)+Math.sin(T*.8+k*2)*.03+yb*.55*desce,r0*Math.cos(t)];
    const r=[my*4+REPOUSO[0],th+REPOUSO[1]+mx*5,Math.sin(T*.4+k*2.1)*.9+ob.rz];let e=L.e*lp(.55,1,anel)*lp(1,.88,1-f),z=vA*(1-sv(1.03,1.7,Math.abs(k-V)));
    if(h.abre){if(h.abre.k===k){z=1;const g=alt(3.4);p[0]*=1-x;p[1]=lp(p[1],cy,x);p[2]=lp(p[2],3.4,x);e=lp(e,Math.max(g*W/H/3.2,g/2),x**1.4);r[0]=lp(r[0],REPOUSO[0],x);r[1]=lp(r[1],REPOUSO[1],x);r[2]=lp(r[2],ob.rz,x)}else z*=1-x}
    // o centro da silhueta, e não a origem do desenho, é o que para no meio da tela
    const c=CENTRO[ob.forma],cz=Math.cos(r[2]*rad),sz=Math.sin(r[2]*rad),cY=Math.cos(r[1]*rad);const meio=[p[0],p[1],p[2]];
    p[0]-=(c[0]*cz-c[1]*sz)*e*cY;p[1]-=(c[0]*sz+c[1]*cz)*e;
    // ao sair pela esquerda, onde fica o texto, a peça perde a força
    z*=1-sv(-34,-70,th)*(1-sv(-112,-150,th))*(larga?.82:1);
    const v={g:G.p[ob.forma],pos:p,rot:giro(...r),esc:e,vis:z,img:ob.img,uv:ob.uv,forca:sv(.05,.55,Math.cos(r[1]*rad)),junta:p[2]>=0?1:0,luz:lp(.5,1,frente),fosco:lp(.45,0,frente)};
    const K=H/2/((12-p[2])*TG),X=W/2+meio[0]*K,Y=H/2-(meio[1]-cy)*K;
    if(P.x>=0&&fino&&!h.abre&&k===ativo)v.toque=[(P.x-W/2-p[0]*K)/K/e,((H/2-P.y)/K-p[1]+cy)/e,1];
    vid.push(v);
    if(k===ativo){h.centro=[X,Y];const w=7.2*e*K*cY,al=4.7*e*K;alvo.style.cssText=`width:${w|0}px;height:${al|0}px;transform:translate(${(X-w/2)|0}px,${(Y-al/2)|0}px) rotate(${(-r[2]).toFixed(1)}deg)`}});
   // tudo ao fundo sobe, para o conteúdo parecer que cai
   const dt=Math.min(.05,Math.max(0,(now-antes)/1000));antes=now;
   const chuva=sv(-.6,.25,a)*(1-sv(F(.65),F(1.5),a))*(1-x);
   if(chuva>.01)for(let i=0;i<(leve?12:22);i++){const l=soltas[i];l.p+=dt*l.vel;if(l.p>1){sorteia(l);l.p=0}
    const g=alt(l.z),y=l.p*1.3-.65,X=l.x+l.der*l.p,m=larga?1:.72;
    vid.push({lasca:true,g:G.c[l.f],pos:[(X-.5)*W/H*g,cy+y*g,l.z],rot:giro(l.r[0]+T*l.g[0],l.r[1]+T*l.g[1],l.r[2]+T*l.g[2]),esc:g*l.tam*m,vis:chuva*(X<.29&&larga||!larga&&Math.abs(y)>.25?.5:.9),luz:.92,fosco:lim((-l.z-3.4)*.12)})}
   return{mao,vid,queda:sv(-.6,.25,a)*(1-sv(F(.65),F(1.5),a))}},
  palma:158,tomba:-3};
 return h}
// Botões da lista, foco pelo teclado, clique no projeto e volta: iguais na home e em "Mais projetos".
export function ligaControles(h,{art,alvo,bts,pronto,nitido,suave}){
 bts.forEach((b,k)=>b.addEventListener('click',()=>scrollTo({top:h.topo(k),behavior:suave})));
 // o cristal cresce e, logo em seguida, as lâminas do menu cobrem a tela a partir do clique
 const vai=(e,k,href)=>{if(!simples(e)||!pronto()||h.abre||k<0)return;e.preventDefault();adianta(href);nitido();h.cresce(k);
  try{sessionStorage.zoom='1';sessionStorage.aberto=k}catch(x){}vaiPara(href,e.clientX||e.clientY?ponto(e):h.meio(),230)};
 alvo.addEventListener('click',e=>vai(e,h.ativo,alvo.href));
 art.forEach((x,k)=>{const b=x.querySelector('.bt');b.addEventListener('click',e=>vai(e,k,b.href));
  b.addEventListener('focus',()=>{if(pronto()&&h.ativo!==k&&b.matches(':focus-visible'))requestAnimationFrame(()=>scrollTo(0,h.topo(k)))})});
 // na volta, o caminho ao contrário: as lâminas abrem e o cristal encolhe até o lugar
 const volta=()=>{h.abre=null;try{const k=sessionStorage.aberto;sessionStorage.removeItem('aberto');sessionStorage.removeItem('zoom');if(k!==undefined&&pronto()&&Math.abs(h.posicao(scrollY)-h.CK[k])<.65)h.recolhe(+k)}catch(x){}};
 addEventListener('voltou',()=>aoAbrir(volta));
 return volta}
