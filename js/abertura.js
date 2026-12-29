// Mesma câmera e ponto de contato da capa, sem uma segunda cena por cima.
export const estado={inicio:0,fim:0,pressao:0,robo:false};
const pecas=[
 [.12,.21,.118,-2],[.84,.84,.132,-1],[.25,.79,.067,1],[.68,.1,.06,-1],
 [.07,.56,.039,-1],[.352,.267,.032,.5],[.64,.75,.018,-2],[.97,.17,.04,1],
 [.22,.06,.022,-1],[.42,.9,.018,1],[.32,.6,.018,-1],[.93,.61,.027,-2]
];
export function abreCena(now,vid,{W,H,TT,P,alt,G,M3,sv,leve}){
 const a=estado,t=now*.001,p=a.pressao;
 const sai=a.fim?sv(0,810,now-a.fim):0,entra=sv(0,900,now-a.inicio);
 const luz=1-sai;
 if(!luz){a.inicio=0;return {}}
 pecas.slice(0,leve?8:12).forEach(([x,y,r,z],i)=>{
   const h=alt(z),k=1+sai*.97+(1-entra)*.13+p*.04;
   const px=(x-.5)*W/H*k+.018*Math.cos(t*.29+i)+P.mx*.02;
   const py=(.5-y)*k+.023*Math.sin(t*.47+i*7)-P.my*.02;
   vid.push({g:G.c[i%3],pos:[px*h,py*h,z],rot:M3.giro(i*52+t*5,i*87+t*12,i*13+t*4+35*sai),
     esc:h*r*Math.min(1,W/H*1.45),vis:entra*luz*.94,luz:.93,fosco:i===0?.2:0});
 });
 const z=3.6+p*.84-(1-entra)*1.75-1.4*sai,h=alt(z);
 const pos=[(TT[0]-W*.5)/H*h,(.5-TT[1]/H)*h,z];
 const esc=Math.min(2.33,W/H*2.06)*(1+p*.05+.012*Math.sin(t*1.5));
 const rot=M3.giro(2+P.my*3+Math.sin(t*.9)*1.8,-3+P.mx*3+p*4+Math.sin(t*.55)*2-34*sai,6+P.my*2+7*(1-entra)-16*sai);
 return {luz,android:a.robo?{pos,rot,esc,vis:entra*(1-sv(.02,.84,sai)),pulso:p}:null};
}
