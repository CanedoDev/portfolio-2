// Passagem entre páginas e seções: as mesmas três lâminas do menu crescem do ponto do clique, cobrem a tela,
// a página troca por baixo e as lâminas recolhem do outro lado, espelhadas.
const raiz=document.documentElement,vivo=raiz.classList.contains('vivo'),guarda=sessionStorage;
const pend=[],esperas=[];let caixa=null,laminas=[],coberta=false,origem=[.5,.5],saindo=false;
const px=l=>`polygon(${l.map(q=>q.map(v=>v.toFixed(0)+'px').join(' ')).join()})`;
const formas=(i,[ox,oy])=>{const W=innerWidth,H=innerHeight,x=ox*W,y=oy*H,s=5,j=k=>.5+.5*Math.sin(i*2.7+k*1.9);
 const f=[[W+40,-40],[W+40,H*.5],[W+40,H+40],[W*.5,H+40],[-40,H+40],[-40,H*.5],[-40,-40],[W*.5,-40]];
 const a=[[x+s,y-s],[x+s,y],[x+s,y+s],[x,y+s],[x-s,y+s],[x-s,y],[x-s,y-s],[x,y-s]];
 return[px(a),px(f.map((q,k)=>{const t=.3+.42*j(k);return[x+(q[0]-x)*t,y+(q[1]-y)*t]})),px(f)]};
function monta(){if(caixa)return;caixa=document.createElement('div');caixa.className='passa';caixa.setAttribute('aria-hidden','true');caixa.innerHTML='<i class="fm"></i><i class="fm"></i><i class="fm"></i>';laminas=[...caixa.children]}
const abriu=v=>{esperas.splice(0).forEach(f=>f(v))};
// deixa algo pronto antes de as lâminas recolherem (no máximo 2 s)
export const espera=p=>{pend.push(p)};
// chama quando a página aparece: na hora, se não houve passagem, ou assim que as lâminas começam a abrir
export const aoAbrir=f=>{coberta?esperas.push(f):f(false)};
export const quandoAbrir=()=>new Promise(r=>aoAbrir(r));
export const passando=()=>coberta;
export function cobre(o=[.5,.5],atraso=0){origem=o;if(!vivo)return Promise.resolve();monta();coberta=true;document.body.append(caixa);
 return new Promise(ok=>{setTimeout(()=>raiz.classList.add('passando'),atraso);
  const fim=laminas.map((l,n)=>{const[a,m,z]=formas(n,o);l.getAnimations().forEach(x=>x.cancel());return l.animate([{clipPath:a,easing:'cubic-bezier(.55,0,.75,.55)'},{clipPath:m,offset:.46,easing:'cubic-bezier(.2,.5,.15,1)'},{clipPath:z}],{duration:680,delay:atraso+n*70,fill:'both'}).finished});
  const pronto=()=>ok();Promise.all(fim).then(pronto,pronto);setTimeout(pronto,atraso+1100)})}
export function descobre(){if(!vivo||!coberta||!caixa)return;raiz.classList.remove('passando');abriu(true);
 const fim=[2,1,0].map((i,n)=>{const[a,m,z]=formas(i,origem),l=laminas[i];l.getAnimations().forEach(x=>x.cancel());return l.animate([{clipPath:z,easing:'cubic-bezier(.6,0,.8,.5)'},{clipPath:m,offset:.5,easing:'cubic-bezier(.2,.5,.3,1)'},{clipPath:a}],{duration:760,delay:n*75,fill:'both'}).finished});
 coberta=false;Promise.all(fim).then(()=>{if(!coberta)caixa.remove()}).catch(()=>{})}
export const ponto=(e,el)=>{if(e&&(e.clientX||e.clientY))return[e.clientX/innerWidth,e.clientY/innerHeight];const r=(el||document.body).getBoundingClientRect();return[Math.min(1,Math.max(0,(r.left+r.width/2)/innerWidth)),Math.min(1,Math.max(0,(r.top+r.height/2)/innerHeight))]};
export const simples=e=>!(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button);
export function vaiPara(href,o,atraso=0){if(saindo)return;saindo=true;adianta(href);
 if(!vivo){location.href=href;return}
 try{guarda.passa=o.map(v=>v.toFixed(3)).join()}catch(e){}
 cobre(o,atraso).then(()=>{location.href=href})}
// troca de seção na mesma página
export function pulaPara(o,feito){if(!vivo){feito();return}if(saindo||coberta)return;cobre(o).then(()=>{feito();requestAnimationFrame(()=>requestAnimationFrame(descobre))})}
const vistas=new Set();
export function adianta(href){const u=new URL(href,location.href);u.hash='';if(u.origin!==location.origin||u.pathname===location.pathname||vistas.has(u.href))return;vistas.add(u.href);const l=document.createElement('link');l.rel='prefetch';l.href=u.href;document.head.append(l)}
const interno=a=>a&&!a.target&&!a.hasAttribute('download')&&/^https?:$/.test(a.protocol)&&a.origin===location.origin&&a.pathname!==location.pathname;
addEventListener('click',e=>{const a=e.target.closest?.('a[href]');if(e.defaultPrevented||!simples(e)||!interno(a))return;e.preventDefault();vaiPara(a.href,ponto(e,a))});
for(const t of['pointerover','touchstart'])addEventListener(t,e=>{const a=e.target.closest?.('a[href]');if(interno(a))adianta(a.href)},{passive:true});
// chegada: a página já nasce coberta (classe "chega", posta no <head>)
if(raiz.classList.contains('chega')){
 try{const p=(guarda.passa||'').split(',').map(Number);if(p.length===2&&p.every(Number.isFinite))origem=p;guarda.removeItem('passa')}catch(e){}
 monta();coberta=true;laminas.forEach((l,i)=>l.style.clipPath='none');document.body.append(caixa);raiz.classList.remove('chega');
 const vai=()=>{const limite=new Promise(r=>setTimeout(r,2000));Promise.race([Promise.allSettled(pend),limite]).then(()=>requestAnimationFrame(()=>requestAnimationFrame(descobre)))};
 document.readyState==='complete'||document.readyState==='interactive'&&performance.getEntriesByType('navigation')[0]?.domContentLoadedEventStart?vai():addEventListener('DOMContentLoaded',vai)}
// voltar pelo navegador com a página guardada na memória
addEventListener('pageshow',e=>{if(!e.persisted)return;saindo=false;try{guarda.removeItem('passa')}catch(x){}if(!vivo)return;
 if(!coberta){monta();coberta=true;document.body.append(caixa);laminas.forEach(l=>{l.getAnimations().forEach(x=>x.cancel());l.style.clipPath='none'})}
 dispatchEvent(new Event('voltou'));setTimeout(descobre,60)});
