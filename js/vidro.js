// Cristal: malha de poucos triângulos. Miolo escuro e transparente, beirada lascada que acende conforme gira.
// O que mora dentro (tela do projeto, foto) ocupa a peça toda e é visto por refração: nítido na mesa, quebrado nas dobras em volta, só cristal na beirada.
const nz=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)},lp=(a,b,t)=>a+(b-a)*t;
const cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],sb=(a,b)=>a.map((v,i)=>v-b[i]);
const sorte=s=>()=>(s=(s*16807)%2147483647)/2147483647;
// recua cada lado do contorno pela sua própria distância
const recua=(ct,d)=>ct.map((p,i)=>{const n=ct.length,a=ct[(i+n-1)%n],b=ct[(i+1)%n],u=nz([p[0]-a[0],p[1]-a[1]]),v=nz([b[0]-p[0],b[1]-p[1]]),da=d[(i+n-1)%n],db=d[i];
 const A=[a[0]-u[1]*da,a[1]+u[0]*da],P=[p[0]-v[1]*db,p[1]+v[0]*db],z=u[0]*v[1]-u[1]*v[0];if(Math.abs(z)<.05)return[p[0]-(u[1]+v[1])/2*db,p[1]+(u[0]+v[0])/2*db];
 const t=((P[0]-A[0])*v[1]-(P[1]-A[1])*v[0])/z;return[A[0]+u[0]*t,A[1]+u[1]*t]});
// ct: contorno; h: meia espessura; lb: largura da beirada (mín, máx); passo: tamanho das lascas; mesa: quanto da face é plano (0 = toda)
export function cristal(ct,{h=.34,lb=[.16,.42],passo=.62,semente=7,mesa=0}={}){
 const r=sorte(semente);for(let i=0;i<9;i++)r();
 let ar=0;ct.forEach((p,i)=>{const q=ct[(i+1)%ct.length];ar+=p[0]*q[1]-q[0]*p[1]});if(ar<0)ct=[...ct].reverse();
 const n=ct.length,tam=ct.map((p,i)=>Math.hypot(ct[(i+1)%n][0]-p[0],ct[(i+1)%n][1]-p[1])),V=[],pts=[],forca=new Map();
 const lado=(z,larg,s)=>{
  const c1=recua(ct,larg.map(x=>x*.5)),c2=recua(ct,larg);
  const anel=(C,zz,j,k0)=>{const o=[];for(let i=0;i<n;i++){const a=C[i],b=C[(i+1)%n],m=Math.max(1,Math.round(tam[i]/passo*k0)),N=nz([b[1]-a[1],a[0]-b[0]]);for(let k=0;k<m;k++){const t=k?(k+(r()-.5)*.7)/m:0,d=k?(r()-.75)*j:0;o.push({u:i+t,p:[lp(a[0],b[0],t)+N[0]*d,lp(a[1],b[1],t)+N[1]*d,zz()]})}}return o};
  return[anel(c1,()=>z*(.50+.34*r()),larg[0]*.55,.8),c2.map((p,i)=>({u:i,p:[...p,z]}))]};
 // cintura: a linha de fora, com lascas pequenas
 const cinta=[];for(let i=0;i<n;i++){const a=ct[i],b=ct[(i+1)%n],m=Math.max(1,Math.round(tam[i]/passo*1.15)),N=nz([b[1]-a[1],a[0]-b[0]]);for(let k=0;k<m;k++){const t=k?(k+(r()-.5)*.6)/m:0,d=k?-.075*r()**2:0;cinta.push({u:i+t,p:[lp(a[0],b[0],t)+N[0]*d,lp(a[1],b[1],t)+N[1]*d,(r()-.5)*h*.5]})}}
 let id=0;const marca=a=>a.forEach(q=>q.id=id++);
 const F=ct.map(()=>lb[0]+(lb[1]-lb[0])*r()**1.3),T=ct.map(()=>(lb[0]+(lb[1]-lb[0])*r())*1.5),[fm,fi]=lado(h,F),[tm,ti]=lado(-h*.9,T);[cinta,fm,fi,tm,ti].forEach(marca);
 // fundura: 0 na linha de fora, 1 onde começa a mesa, 2 no centro
 [[cinta,0],[tm,0],[ti,0],[fm,.3],[fi,mesa?.6:1]].forEach(([L,f])=>L.forEach(q=>q.f=f));
 const peso=(a,b,x)=>{const k=a.id<b.id?a.id+'_'+b.id:b.id+'_'+a.id;if(!forca.has(k))forca.set(k,x??(r()<.42?.5+.5*r():.06+.24*r()));return forca.get(k)};
 // cada canto: posição, normal da face, força das três arestas, tipo (0 beirada, 1 miolo) e sorteio
 const tri=(a,b,c,tipo,dir,fio)=>{let N=nz(cr(sb(b.p,a.p),sb(c.p,a.p)));if(N[2]*dir<0){[b,c]=[c,b];N=N.map(v=>-v)}
  const e=[peso(b,c,fio?.(b,c)),peso(c,a,fio?.(c,a)),peso(a,b,fio?.(a,b))],s=r();[a,b,c].forEach((q,i)=>V.push(...q.p,...N,...e,tipo,s,q.f,+(i===0),+(i===1),+(i===2)))};
 const faixa=(A,B,dir,fio,tp=0)=>{let i=0,j=0;const a=A.length,b=B.length,U=(L,k)=>k<L.length?L[k].u:L[k-L.length].u+n,q=(L,k)=>L[k%L.length];while(i<a||j<b){if(j>=b||(i<a&&U(A,i+1)<=U(B,j+1))){tri(q(A,i),q(A,i+1),q(B,j),tp,dir,fio);i++}else{tri(q(A,i),q(B,j+1),q(B,j),tp,dir,fio);j++}}};
 const em=(L,f)=>(a,b)=>L.includes(a)&&L.includes(b)?f():undefined,miolo=(L,z,dir)=>{const c={id:id++,f:2,p:[L.reduce((s,q)=>s+q.p[0],0)/L.length,L.reduce((s,q)=>s+q.p[1],0)/L.length,z]};L.forEach((q,i)=>tri(c,q,L[(i+1)%L.length],1,dir,(a,b)=>a===c||b===c?0:1))};
 const fora=em(cinta,()=>-(.16+.84*r()**1.4));
 faixa(cinta,tm,-1,fora);faixa(tm,ti,-1,em(ti,()=>.55+.3*r()));miolo(ti,-h*.9,-1);
 faixa(cinta,fm,1,fora);faixa(fm,fi,1,em(fi,()=>.45+.55*r()**.6));
 if(mesa){ // dobras largas entre a beirada e a mesa, cada uma com sua inclinação
  const me=[],z=h+.2,m0=fi.reduce((s,q)=>[s[0]+q.p[0]/n,s[1]+q.p[1]/n],[0,0]);
  fi.forEach((q,i)=>{const w=fi[(i+1)%n],k=mesa+(r()-.5)*.13,g=tam[i]>1.9?1:0;for(let j=0;j<=g;j++){const t=j?.35+.3*r():0,x=j?mesa-.02-.09*r():k;me.push({u:i+t,f:1,p:[m0[0]+(lp(q.p[0],w.p[0],t)-m0[0])*x,m0[1]+(lp(q.p[1],w.p[1],t)-m0[1])*x,z]})}});
  marca(me);faixa(fi,me,1,em(me,()=>.3+.4*r()),.5);miolo(me,z,1)}
 else miolo(fi,h,1);
 return{dados:new Float32Array(V),n:V.length/15,h}}

export const VS_VI=`#version 300 es
precision highp float;layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec3 e;layout(location=3)in vec3 k;layout(location=4)in vec3 b;
uniform mat4 VP;uniform mat3 R;uniform vec3 Po;uniform float Es;out vec3 L,W,B;out float Fu;flat out vec3 N,A;flat out vec2 K;
void main(){L=p;W=R*p*Es+Po;B=b;N=n;A=e;K=k.xy;Fu=k.z;gl_Position=VP*vec4(W,1);}`;
export const FS_VI=`#version 300 es
precision highp float;in vec3 L,W,B;in float Fu;flat in vec3 N,A;flat in vec2 K;out vec4 o;
uniform mat3 R;uniform vec3 Po,Olho,Tq;uniform float Es,Vis,Luz,Fosco,Px,Junta,Lado,Escuro;uniform vec4 Im,Uv;uniform sampler2D Mao,Img;
float r1(float x){return fract(sin(x*91.7)*4373.55);}float s1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(r1(i),r1(i+1.),f);}
float r2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
// do vinho quase apagado ao branco rosado, passando pelo magenta do post
vec3 rampa(float v){vec3 c=mix(vec3(.098,.006,.066),vec3(.40,.016,.262),smoothstep(0.,.42,v));c=mix(c,vec3(.86,.085,.565),smoothstep(.38,.70,v));return mix(c,vec3(1.,.845,.945),smoothstep(.66,.97,v));}
void main(){
 vec3 V=normalize(Olho-W),nl=N*Lado,nw=R*nl;vec3 dl=-V*R;float nv=max(dot(nw,V),.0);
 // arestas medidas em pixels: fio claro, desigual, com um halo curto
 vec3 dd=B/max(fwidth(B),vec3(1e-6));float s=dot(L,vec3(1.31,1.93,.7)),fio=0.,halo=0.,fora=1.;
 for(int j=0;j<3;j++){float w=abs(A[j]);if(w<.01)continue;float q=.30+.70*s1(s*2.6+float(j)*0.+w*37.),g=(.45+1.05*w)*Px*(1.+Fosco*5.);
  fio=max(fio,w*q*(1.-smoothstep(g-.55,g+.75+Fosco*9.,dd[j])));halo+=w*q*exp(-dd[j]*.20/Px);if(A[j]<0.)fora=min(fora,smoothstep(0.,1.+Fosco*16.*Px,dd[j]));}
 vec3 R1=reflect(-V,nw);
 float luz=pow(max(dot(R1,normalize(vec3(-.55,.62,.56))),0.),16.)*1.2+pow(max(dot(R1,normalize(vec3(.72,.18,.67))),0.),26.)*.8;
 vec3 T=refract(dl,nl,1./1.45);if(dot(T,T)<.1)T=dl;
 // o que mora dentro, visto por esta face
 vec4 den=vec4(0);if(Im.w>0.&&Lado>0.){vec3 pi=L+T*((Im.z-L.z)/min(T.z,-.12));bool me=K.x>.9;
  // cada dobra desloca a imagem para um lado; quanto mais fora, mais turva, mais tingida e mais apagada
  vec2 t=(pi.xy+(me?vec2(0):nl.xy*(K.x>.4?1.15:.8)))/Im.xy*vec2(.5,-.5)+.5;t=abs(t);t=clamp(1.-abs(1.-t),.004,.996);
  float rv=me?1.:smoothstep(.42,1.12,Fu+(K.y-.5)*.42)*.86,lo=me?0.:mix(4.6,1.1,rv);
  float ca=me?.0016*smoothstep(1.7,1.,Fu):.006;vec2 q=t*Uv.xy+Uv.zw;vec3 c;
  if(me){c=vec3(texture(Img,q+vec2(ca,0)).r,texture(Img,q).g,texture(Img,q-vec2(ca,0)).b);c*=mix(vec3(1),vec3(.93,.70,.84),smoothstep(1.42,1.,Fu)*.75);}
  else{c=vec3(textureLod(Img,q+vec2(ca,0),lo).r,textureLod(Img,q,lo).g,textureLod(Img,q-vec2(ca,0),lo).b);float y=dot(c,vec3(.3,.55,.15));c=mix(rampa(y*.86),c,rv);}
  den=vec4(c,1.)*rv*Im.w;}
 vec3 c;float al;
 if(K.x>.9){ // miolo: escuro, limpo, com um pó de brilho lá dentro
  float br=smoothstep(.15,.95,s1(dot(R1.xy,vec2(1.9,2.7))*1.5+2.))*.10+luz*.22;
  c=mix(vec3(.060,.006,.040),vec3(.19,.010,.125),smoothstep(-2.,2.4,L.y*.8-L.x*.35)*.55);al=Lado>0.?Escuro:.18;c*=al;
  if(Lado>0.){c=c*(1.-den.a)+den.rgb;al=max(al,den.a);
   for(int i=0;i<2;i++){float fi=float(i),es=2.3+fi*2.1;vec2 q=(L+T*(.25+.5*fi)).xy*es,ce=floor(q);float h=r2(ce+fi*17.);if(h>1.02-.52*s1(dot(L.xy,vec2(1.1,-.9))+3.7)){vec2 m=fract(q)-.5-(vec2(r2(ce+3.),r2(ce+7.))-.5)*.6;float z=.022+.075*fract(h*71.)*fract(h*71.);c+=vec3(1.,.66,.86)*(1.-smoothstep(z*.4,z,length(m)))*(.22+.70*fract(h*37.))*(1.-den.a*.92);}}
   c+=vec3(1.,.55,.83)*br*(.6-.4*den.a);
   vec2 q=L.xy-Tq.xy;c+=vec3(1.,.42,.78)*exp(-dot(q,q)*.9)*Tq.z*.13;}
 }else if(K.x>.4){ // dobras: vidro inclinado, entre a mesa e a beirada
  float v=pow(.5+.5*sin(dot(nw,vec3(5.1,6.7,3.1))*2.1+K.y*6.283),2.)*.50+luz*.5;v*=(.55+.45*s1(dot(L.xy,vec2(1.3,-1.9))+K.y*7.))*Luz;
  c=rampa(clamp(v,0.,1.));al=mix(Escuro,.9,v);c*=al;c=c*(1.-den.a*.94)+den.rgb*(.80+.34*v);al=max(al,den.a);
 }else{ // beirada: cada lasca tem seu tom, que muda com o giro
  float f=dot(nw,vec3(4.7,6.1,3.3))*1.5+K.y*6.283,v=pow(.5+.5*sin(f),2.6)*(.45+.55*s1(dot(L.xy,vec2(1.7,-2.3))+K.y*9.))+luz*.55*step(.35,K.y);
  float gl=step(.62,K.y)*smoothstep(.55,.93,dot(R1,normalize(vec3(-.35+1.1*fract(K.y*13.),.45,.72))))*(.55+.75*s1(dot(L.xy,vec2(-1.3,1.9))));v=v*.80+gl;v=clamp(v*Luz*(Lado>0.?.92:.62),0.,1.);c=rampa(v);al=Lado>0.?mix(.72,.97,v):.62;
  if(Lado>0.){vec2 u0=gl_FragCoord.xy/vec2(textureSize(Mao,0));if(Junta>0.){vec2 k=nw.xy*.05;vec4 m=vec4(textureLod(Mao,u0*Junta+k,1.5));c=mix(c,m.rgb*vec3(.95,.5,.8),m.a*.55*(1.-v));}
   c=mix(c,den.rgb*1.2+c*.5,den.a*.8*(1.-smoothstep(.55,.9,v)));}
  c*=al;}
 float fr=pow(1.-nv,4.)*.35;c+=vec3(1.,.40,.78)*fr*(K.x>.4?.35:.8);
 float lz=(fio*1.05+halo*.13*(1.-Fosco))*Luz*(Lado>0.?1.:.62);vec3 cf=mix(vec3(1.,.30,.72),vec3(1.,.90,.97),smoothstep(.12,.62,fio));
 c+=cf*lz*(1.-.4*min(1.,max(c.r,c.b)));
 al=clamp(max(al,max(c.r,max(c.g,c.b))),0.,1.);o=vec4(min(c,vec3(1)),al)*Vis*fora;}`;
