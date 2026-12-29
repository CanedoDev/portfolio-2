// Um unico artigo por vez. Durante a saida, so o destino mais recente importa.
export function criarTroca(artigos,alvo){
 let atual=-1,destino=-1,saindo=false,efeitos=[];
 const reduzido=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 artigos.forEach(a=>{a.inert=true});
 function animar(art,entrada){
  const elementos=[...art.querySelectorAll('h3 .ln>span,p,.bt')];
  const origem=elementos.map(x=>{
   const s=getComputedStyle(x);
   return {opacity:s.opacity,transform:s.transform,filter:s.filter};
  });
  efeitos.forEach(a=>a.cancel());
  efeitos=elementos.map((x,i)=>{
   const titulo=x.parentNode.classList.contains('ln');
   const aberto={opacity:1,transform:'none',filter:'none'};
   const oculto={opacity:0,transform:titulo?
    'translateY('+(entrada?112:-105)+'%) rotate('+(entrada?4:-3)+'deg)':
    'translateY('+(entrada?18:-16)+'px)',filter:'blur(3px)'};
   return x.animate(entrada?[oculto,aberto]:[origem[i],oculto],{
    fill:'both',duration:entrada?520:225,delay:entrada?i*58:(elementos.length-i-1)*22,
    easing:entrada?'cubic-bezier(.16,.8,.2,1)':'cubic-bezier(.45,0,.8,.45)'});
  });
  return Promise.all(efeitos.map(a=>a.finished.catch(()=>{})));
 }
 function exibir(){
  atual=destino;
  if(atual<0)return;
  const art=artigos[atual];
  art.classList.add('on');art.inert=false;
  alvo.href=art.querySelector('.bt').href;alvo.classList.add('on');
  if(reduzido())return;
  const id=atual;
  animar(art,true).then(()=>{
   if(!saindo&&id===atual){efeitos.forEach(a=>a.cancel());efeitos=[]}
  });
 }
 return n=>{
  destino=n;
  if(saindo||atual===n)return;
  if(atual<0){exibir();return}
  alvo.classList.remove('on');
  const art=artigos[atual];art.inert=true;
  if(reduzido()){
   efeitos.forEach(a=>a.cancel());efeitos=[];
   art.classList.remove('on');exibir();return;
  }
  saindo=true;
  animar(art,false).then(()=>{
   art.classList.remove('on');efeitos.forEach(a=>a.cancel());efeitos=[];
   saindo=false;exibir();
  });
 };
}
