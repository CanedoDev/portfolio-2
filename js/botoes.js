// Preenchimento dos botões: três lâminas de cristal crescem do ponto onde o ponteiro entrou, como na abertura do menu.
const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
const px=l=>`polygon(${l.map(q=>q.map(v=>v.toFixed(1)+'px').join(' ')).join()})`;
// ponto → frente quebrada → botão inteiro, sempre com oito vértices
const formas=(w,h,x,y,i)=>{const s=1,j=k=>Math.sin(i*2.3+k*1.7),r=Math.max(w*.34,h*.9),A=[-90,-45,0,45,90,135,180,225].map((g,k)=>(g+j(k)*13)*Math.PI/180);
 return[px(A.map(a=>[x+Math.cos(a)*s,y+Math.sin(a)*s])),px(A.map((a,k)=>[x+Math.cos(a)*r*(1+j(k+5)*.3),y+Math.sin(a)*r*(.8+j(k+9)*.3)])),px([[w/2,-9],[w+9,-9],[w+9,h/2],[w+9,h+9],[w/2,h+9],[-9,h+9],[-9,h/2],[-9,-9]])]};
export function preenche(raiz=document){raiz.querySelectorAll('.bt,.chama,.bm').forEach(b=>{
 if(b.dataset.px)return;b.dataset.px=1;const c=document.createElement('i');c.className='px';c.setAttribute('aria-hidden','true');c.innerHTML='<i></i><i></i><i></i>';b.prepend(c);const l=[...c.children];let vez=0,ligado=false;
 const lugar=e=>{const r=b.getBoundingClientRect();return e&&e.clientX!=null&&(e.clientX||e.clientY)?[e.clientX-r.left,e.clientY-r.top]:[r.width/2,r.height]};
 const vai=(on,e)=>{if(on===ligado)return;ligado=on;vez++;const r=b.getBoundingClientRect(),[x,y]=lugar(e);b.classList.toggle('cheio',on);
  l.forEach((f,i)=>{const[a,m,z]=formas(r.width,r.height,x,y,i),de=on&&!f.getAnimations().length?a:getComputedStyle(f).clipPath,ok=de&&de!=='none'?de:a;
   f.animate(on?[{clipPath:ok,easing:'cubic-bezier(.4,0,.7,.6)'},{clipPath:m,offset:.38,easing:'cubic-bezier(.2,.6,.15,1)'},{clipPath:z}]:[{clipPath:ok,easing:'cubic-bezier(.5,0,.7,.5)'},{clipPath:m,offset:.55,easing:'cubic-bezier(.3,.5,.3,1)'},{clipPath:a}],{duration:calmo?1:on?620:460,delay:calmo?0:(on?i:2-i)*70,fill:'both'})})};
 b.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')vai(true,e)});b.addEventListener('pointerleave',e=>{if(!b.matches(':focus-visible'))vai(false,e)});
 b.addEventListener('focus',()=>{if(b.matches(':focus-visible'))vai(true)});b.addEventListener('blur',()=>vai(false))})}
preenche();
