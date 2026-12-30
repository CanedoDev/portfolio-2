// Título que se monta letra por letra (split text). Só transform e opacidade, pela Web Animations API:
// o navegador anima fora da linha principal, sem cálculo a cada quadro de rolagem.
import{quandoAbrir}from'./passagem.js?8';
export function letras(alvos,{passo=28}={}){
 const tudo=[];
 for(const el of alvos){const l=[];
  for(const no of[...el.childNodes]){const cls=no.nodeType===1?no.className:'',f=document.createDocumentFragment();
   for(const parte of no.textContent.split(/(\s+)/)){if(!parte.trim()){f.append(parte);continue}
    const w=document.createElement('span');w.className='pv';for(const c of parte){const m=document.createElement('span'),s=document.createElement('span');m.className='lm '+cls;s.textContent=c;m.append(s);w.append(m);l.push(s)}f.append(w)}
   no.replaceWith(f)}
  el.classList.add('partido');tudo.push({el,l,grad:getComputedStyle(el).backgroundImage!=='none'||el.classList.contains('ln')})}
 const todas=tudo.flatMap(t=>t.l),caixa=alvos[0].closest('h1,h2')||alvos[0];
 caixa.setAttribute('aria-label',caixa.textContent.replace(/\s+/g,' ').trim());[...caixa.children].forEach(c=>c.setAttribute('aria-hidden','true'));
 // o degradê corre pela linha inteira, mesmo com cada letra na sua caixa
 const mede=()=>{const cx=tudo.map(t=>t.el.getBoundingClientRect());for(const[n,{el,l,grad}]of tudo.entries())if(grad){const em=parseFloat(getComputedStyle(el).fontSize),j=cx.filter(r=>Math.abs(r.top-cx[n].top)<em*.3),b={left:Math.min(...j.map(r=>r.left))};b.width=Math.max(...j.map(r=>r.right))-b.left;const p=em*.35,w=l.map(s=>s.parentNode.getBoundingClientRect().left-b.left);l.forEach((s,i)=>{s.style.backgroundSize=b.width+p*2+'px 100%';s.style.backgroundPosition=(em*.12-p-w[i]).toFixed(1)+'px 0'});el.classList.add('grad')}};
 mede();document.fonts?.ready.then(mede);
 let feito=false;
 const monta=()=>{if(feito)return;feito=true;caixa.classList.add('montado');mede();
  todas.forEach((s,i)=>s.animate([{transform:'translateY(108%) rotate(9deg)',opacity:0},{opacity:1,offset:.35},{transform:'none',opacity:1}],{duration:820,delay:i*passo,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'}).finished.then(()=>{if(i===todas.length-1)caixa.classList.add('livre')}).catch(()=>{}))};
 new IntersectionObserver((es,io)=>{if(es.at(-1).isIntersecting){io.disconnect();quandoAbrir().then(monta)}},{threshold:.35}).observe(alvos[0]);
 return{mede}}
