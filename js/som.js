import {preenche} from './botoes.js';
const chave='entrada-audio-pausado';
let ctx,ganho,fonte,pronta,botao,pausado=true,ativo=false;
const salvo=()=>{try{return localStorage.getItem(chave)==='true'}catch{return false}};
const mp3=fetch(new URL('../m/magiaz-crystal-388664.mp3',import.meta.url))
 .then(r=>r.ok?r.arrayBuffer():null).catch(()=>null);

// Monta uma volta fechada em memória. A cauda que passa do fim volta ao começo.
// Todas as camadas vêm do mesmo arquivo fornecido para o projeto.
function volta(s){
 const hz=s.sampleRate,n=Math.round(12*hz),saida=ctx.createBuffer(s.numberOfChannels,n,hz);
 let pico=0,soma=0;
 for(let c=0;c<s.numberOfChannels;c++){
   const entrada=s.getChannelData(c),a=saida.getChannelData(c);
   function trecho(inicio,vel,nivel,ataque){
     for(let i=0;i*vel<entrada.length-1;i++){
       const x=i*vel,k=Math.floor(x),t=x/hz;
       const amostra=entrada[k]+(entrada[k+1]-entrada[k])*(x-k);
       const env=Math.min(1,t/ataque)*Math.min(1,(s.duration-t)/.56);
       const corpo=1+Math.min(1.95,t*.84);
       a[(Math.round(inicio*hz)+i)%n]+=amostra*env*nivel*corpo;
     }
   }
   trecho(0,1,.85,.085);trecho(2.93,.5,.54,.4);trecho(6,1,.69,.18);
   trecho(8.88,.5,.49,.25);trecho(11.44,.5,.24,.65);
   for(let i=0;i<n;i++){pico=Math.max(pico,Math.abs(a[i]));soma+=a[i]*a[i]}
 }
 const nivel=Math.min(.87/Math.max(.001,pico),.103/Math.sqrt(soma/(s.numberOfChannels*n)));
 for(let c=0;c<s.numberOfChannels;c++){
   const a=saida.getChannelData(c);for(let i=0;i<n;i++)a[i]*=nivel;
 }
 return saida;
}
export function desbloqueia(){
 try{
   if(!ctx){
     ctx=new AudioContext();ganho=ctx.createGain();ganho.gain.value=0;ganho.connect(ctx.destination);
     pronta=mp3.then(bytes=>ctx.decodeAudioData(bytes)).then(volta).catch(()=>null);
   }
   return ctx.resume().catch(()=>{});
 }catch{}
}
function rotulo(){
 const tocando=!pausado&&ativo;
 botao.setAttribute('aria-pressed',String(tocando));
 botao.setAttribute('aria-label',tocando?'Pausar som':'Ativar som');
 botao.title=botao.getAttribute('aria-label');
}
async function toca(){
 await desbloqueia();
 const buffer=await pronta;
 if(pausado||document.hidden)return;
 if(!buffer||ctx.state!=='running'){pausado=true;rotulo();return}
 if(!fonte){
   fonte=ctx.createBufferSource();fonte.buffer=buffer;fonte.loop=true;
   fonte.connect(ganho);fonte.start();
 }
 ganho.gain.cancelScheduledValues(ctx.currentTime);
 ganho.gain.setTargetAtTime(1,ctx.currentTime,.09);ativo=true;rotulo();
}
export function som(comSom=false){
 if(botao)return;
 pausado=!comSom||salvo();
 botao=document.createElement('button');
 botao.type='button';botao.className='bt entrada-audio';botao.id='entrada-toque-audio';
 botao.innerHTML='<span aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>';
 document.body.append(botao);preenche(document.body);rotulo();
 botao.addEventListener('click',()=>{
   pausado=!pausado;
   try{localStorage.setItem(chave,String(pausado))}catch{}
   if(!pausado){toca();return}
   rotulo();
   if(!ctx)return;
   ganho.gain.cancelScheduledValues(ctx.currentTime);ganho.gain.setTargetAtTime(0,ctx.currentTime,.025);
   setTimeout(()=>{if(pausado)ctx.suspend().catch(()=>{})},145);
 });
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden)ctx?.suspend().catch(()=>{});
   else if(!pausado)toca();
 });
 if(!pausado)toca();
 else if(ctx)ctx.suspend().catch(()=>{});
}
