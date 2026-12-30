// Menu em tela cheia: três lâminas de cristal crescem a partir do botão. Usado na home e nos projetos.
import{pulaPara,ponto}from'./passagem.js?8';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const raiz=document.documentElement,calmo=!raiz.classList.contains('vivo'),bt=$('.bm'),mn=$('#menu'),fora=$$('main,footer,.pula');
const fino=matchMedia('(hover:hover) and (pointer:fine)').matches;
export let aberto=false;
if(bt&&mn){
 const fm=[...$$('.fm',mn),$('.mc',mn)],itens=$$('.mg a',mn),fins=$$('.ml li',mn),mv=$('.mv',mn);let letras=[],vez=0,primeira=()=>{};
 // cada letra ganha sua própria caixa para subir sozinha
 for(const a of itens){const txt=a.textContent,l=[];a.setAttribute('aria-label',txt);
  const caixa=(c,k)=>{const m=document.createElement('span'),s=document.createElement('span');m.className='m';m.setAttribute('aria-hidden','true');s.textContent=c;if(k)s.className=k;m.append(s);l.push(s);return m};
  const nos=[...a.childNodes].flatMap(n=>[...n.textContent].map(c=>caixa(c,n.className||'')));a.replaceChildren(...nos);letras.push(l)}
 // polígonos em pixels: ponto no botão → frente quebrada em diagonal → tela inteira
 const formas=i=>{const W=innerWidth,H=innerHeight,r=bt.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,s=6,p=l=>`polygon(${l.map(q=>q.map(v=>v.toFixed(0)+'px').join(' ')).join()})`,j=(k)=>Math.sin(i*2.7+k*1.9)*.06;
  const a=[[x+s,y-s],[x+s,y],[x+s,y+s],[x,y+s],[x-s,y+s],[x-s,y],[x-s,y-s],[x,y-s]];
  const m=[[W+40,-40],[W+40,H*(.62+j(0))],[W*(.93+j(1)*.5),H*(.95+j(2))],[W*(.66+j(3)),H*(.66+j(4))],[W*(.47+j(5)),H*(.70+j(6))],[W*(.36+j(7)),H*(.30+j(8))],[W*(.22+j(9)),-40],[W*.6,-40]];
  const f=[[W+40,-40],[W+40,H*.5],[W+40,H+40],[W*.5,H+40],[-40,H+40],[-40,H*.5],[-40,-40],[W*.5,-40]];return[p(a),p(m),p(f)]};
 const anima=(e,k,o)=>e.animate(k,{fill:'both',...o,...(calmo?{duration:1,delay:0}:{})});
 function abre(){
  aberto=true;const v=++vez;mn.hidden=false;raiz.classList.add('menu-on');bt.setAttribute('aria-expanded','true');fora.forEach(x=>x.inert=true);
  if(fino)$$('[data-img]',mn).forEach(a=>{new Image().src=a.dataset.img});
  fm.forEach((f,n)=>{const i=Math.min(n,2),[a,m,z]=formas(i);anima(f,[{clipPath:a,easing:'cubic-bezier(.55,0,.75,.55)'},{clipPath:m,offset:.46,easing:'cubic-bezier(.2,.5,.15,1)'},{clipPath:z}],{duration:900,delay:i*80})});
  letras.forEach((l,i)=>l.forEach((s,j)=>anima(s,[{transform:'translateY(118%) rotate(9deg)'},{transform:'none'}],{duration:800,delay:470+i*60+j*16,easing:'cubic-bezier(.16,1,.3,1)'})));
  fins.forEach((x,i)=>anima(x,[{opacity:0,translate:'0 22px'},{opacity:1,translate:'0 0'}],{duration:600,delay:700+i*40,easing:'cubic-bezier(.16,1,.3,1)'}));
  setTimeout(()=>{if(aberto&&v===vez)raiz.classList.add('coberto')},calmo?20:1180);primeira();if(fino&&!calmo)requestAnimationFrame(segue)}
 // a seção troca por baixo das lâminas da passagem: aqui o menu só sai de cena, sem animar
 function some(){if(!aberto)return;aberto=false;++vez;raiz.classList.remove('coberto','menu-on');bt.setAttribute('aria-expanded','false');fora.forEach(x=>x.inert=false);mostra(null);mn.hidden=true}
 function fecha(foco=true){
  if(!aberto)return;aberto=false;const v=++vez;raiz.classList.remove('coberto','menu-on');bt.setAttribute('aria-expanded','false');fora.forEach(x=>x.inert=false);mostra(null);if(foco)bt.focus({preventScroll:true});
  letras.flat().forEach(s=>anima(s,[{transform:'none'},{transform:'translateY(-118%)'}],{duration:380,delay:Math.random()*90,easing:'cubic-bezier(.6,0,.8,.3)'}));
  fins.forEach(x=>anima(x,[{opacity:1},{opacity:0}],{duration:240}));
  anima(fm[3],[{clipPath:formas(2)[2]},{clipPath:formas(2)[2]}],{duration:1});let u;[2,1,0].forEach((i,n)=>{const[a,m,z]=formas(i);u=anima(fm[i],[{clipPath:z,easing:'cubic-bezier(.6,0,.8,.5)'},{clipPath:m,offset:.5,easing:'cubic-bezier(.2,.5,.3,1)'},{clipPath:a}],{duration:760,delay:170+n*75})});
  u.finished.then(()=>{if(v===vez)mn.hidden=true}).catch(()=>{})}
 bt.addEventListener('click',()=>aberto?fecha():abre());
 addEventListener('keydown',e=>{if(e.key==='Escape'&&aberto)fecha()});
 // mesma página: as lâminas crescem do ponto do clique, a rolagem acontece por baixo e elas abrem já no lugar certo
 for(const area of[mn,$('.topo')])area.addEventListener('click',e=>{const a=e.target.closest('a');if(!a||a.target||e.metaKey||e.ctrlKey||e.shiftKey)return;
  if(a.hash&&a.pathname===location.pathname){const x=$(a.hash);if(!x)return;e.preventDefault();
   pulaPara(ponto(e,a),()=>{some();x.scrollIntoView({behavior:'instant'});history.replaceState(null,'',a.hash);if(!x.hasAttribute('tabindex'))x.tabIndex=-1;x.focus({preventScroll:true})})}});
 addEventListener('pageshow',e=>{if(e.persisted&&aberto)some()});
 // imagem que acompanha o ponteiro
 let mao=false;
 let X=0,Y=0,x=0,y=0,qual=null;
 const mostra=a=>{const s=a&&a.dataset.img;if(s===qual)return;qual=s;if(!s){mv.classList.remove('on');return}
  const[w,h]=a.dataset.r.split('/').map(Number),l=Math.min(innerWidth*.36,600,innerHeight*.62*w/h);mao=s.includes('humano-p.webp');
  mv.style.scale=mao?'-1 1':'';

  mv.style.left=mao?'auto':'0';mv.style.right=mao?'-3vw':'auto';
  mv.src=s;mv.style.width=(mao?Math.min(innerWidth*.48,innerHeight*1.16):l)+'px';mv.style.height=mao?'auto':l*h/w+'px';mv.classList.add('on');mv.getAnimations().forEach(a=>{if(a.transitionProperty===undefined)a.cancel()});if(!calmo&&!mao)mv.animate([{scale:'.72',filter:'brightness(2)'},{scale:'1',filter:'none'}],{duration:620,easing:'cubic-bezier(.16,1,.3,1)'});if(calmo&&fino){x=X;y=Y;segue(1);mv.onload=()=>aberto&&segue(1)}};
 function segue(uma){if(!aberto)return;if(uma!==1)requestAnimationFrame(segue);const dx=X-x;x+=dx*.11;y+=(Y-y)*.11;if(mao){mv.style.transform='translateY('+(y-mv.offsetHeight/2)+'px) rotate('+Math.max(-3,Math.min(3,dx*.02))+'deg)';return}mv.style.transform=`translate(${(x-mv.offsetWidth/2).toFixed(1)}px,${(y-mv.offsetHeight/2).toFixed(1)}px) rotate(${Math.max(-12,Math.min(12,dx*.06)).toFixed(2)}deg)`}
 // em repouso já mostra a primeira; depois fica a última visitada, por ponteiro ou teclado
 if(fino){const mira=(u,v)=>{X=innerWidth*(.7+(u-.5)*.16);Y=innerHeight*(.4+(v-.5)*.16)};
  mn.addEventListener('pointermove',e=>{mira(e.clientX/innerWidth,e.clientY/innerHeight);const a=e.target.closest('[data-img]');if(a&&aberto)mostra(a)});
  mn.addEventListener('focusin',e=>{const a=e.target.closest('[data-img]');if(a&&aberto)mostra(a)});
  primeira=()=>{mira(.5,.5);x=X+innerWidth*.12;y=Y;if(calmo){x=X}setTimeout(()=>{if(aberto&&!qual){mostra($('[data-img]',mn));segue(1)}},calmo?0:720)}}
}
