// Fundo vivo: cortinas de luz que respiram devagar, brilho do ponteiro e borda escura. Um canvas pequeno, esticado pelo CSS.
export const GL_FUNDO=`
float h1(float x){return fract(sin(x*127.1+3.7)*43758.5453);}
float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}
// p: 0..1 com y para cima; As: proporção; K: cortinas, clarão do chão, giro da câmera, tempo; Pt: ponteiro x,y,força
vec3 fundo(vec2 p,float As,vec4 K,vec3 Pt){
 vec2 q=vec2((p.x-.5)*As,p.y-.5);float t=K.w,l=min(As,1.9)*.5;
 vec3 c=mix(vec3(.06,.012,.038),vec3(.098,.014,.059),smoothstep(.75,.0,length(q*vec2(1./l*.55,1.05))));
 c+=vec3(.4,.022,.224)*exp(-(q.x*q.x*1.25+(q.y+.60)*(q.y+.60)*4.2))*K.y;
 // cortinas: tecido de luz. Dobras largas dão o volume, dobras finas dão o risco; cada uma tem um lado seco e outro que se desfaz
 float yLuz=q.y-t*.41664;
 float ondas=.030*sin(q.y*1.9+t*.23)+.012*sin(q.y*4.7-t*.31);
 float x=q.x/l+mix(ondas,.03*sin(yLuz*1.9)+.012*sin(yLuz*4.7),Queda),v=0.;
 float en=exp(-x*x*3.0)*(.70+.30*sin(t*.17+x*3.));
 for(int i=0;i<3;i++){float f=float(i),e=4.6*pow(2.15,f),y=(x+K.z)*e+t*(.10+.05*f)*(f==1.?-1.:1.)+f*7.3,w=y+.75*n1(y*.8+f*3.+t*.06),k=floor(w),u=w-k,h=h1(k+f*31.);
  float g=pow(max(1.-u,0.),1.6+2.2*h)*smoothstep(0.,.05+.02*f,u);g*=.25+.95*pow(max(.5+.5*sin(t*(.25+.4*h)+h*40.),0.),1.5);
  v+=g*(f==0.?.66:f==1.?.40:.10);}
 v*=en*(.72+.55*pow(.5+.5*mix(sin(q.y*6.-t*2.7+x*13.),sin(yLuz*6.+x*13.),Queda),3.));
 float al=mix(.42,1.,smoothstep(-.62,.20,q.y))*(.86+.14*sin(q.y*2.6+t*.3+x*4.));
 v*=al*K.x;
 c+=vec3(.36,.008,.196)*v*.95+vec3(.74,.035,.411)*v*v*1.15;
 vec2 m=q-vec2((Pt.x-.5)*As,Pt.y-.5);c+=vec3(.34,.025,.193)*exp(-dot(m,m)*9.)*Pt.z*(.5+.5*K.x);
 // Traços de luz sobem junto com as lascas; coluna, ritmo e comprimento são sorteados.
 if(Queda>0.){
   float faixa=p.x*max(21.,37.*As),k=floor(faixa),r=h1(k+8.);
   float linha=abs(fract(faixa)-.5-(h1(k+91.)-.5)*.72);
   float y=fract((t*.41664*(.62+.8*h1(k+17.))-p.y)*.8064516+h1(k+42.));
   float risco=exp(-linha*83.)+.095*exp(-linha*12.);
   float cauda=pow(max(0.,1.-y/(.11+.24*r)),2.)*smoothstep(0.,.008,y);
   c+=vec3(1.,.26,.61)*risco*cauda*(.12+r*.58)*Queda;
 }
 // borda: escurece devagar para o bordô, nunca para o preto
 float b=smoothstep(.62,1.18,length(q*vec2(1./l*.80,1.42)));c=mix(c,vec3(.05,.012,.032),b*.88);
 return c;}`;
const VS=`#version 300 es
void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;gl_Position=vec4(p,0,1);}`;
export const FS_FUNDO=`#version 300 es
precision highp float;out vec4 o;uniform vec2 Rs;uniform vec4 K;uniform vec3 Pt;uniform float Queda;
${GL_FUNDO}
void main(){vec3 c=fundo(gl_FragCoord.xy/Rs,Rs.x/Rs.y,K,Pt);float g=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));o=vec4(c+(g-.5)/170.,1);}`;
export const VS_CHEIO=VS;

export function criaFundo(cv){
 const gl=cv.getContext('webgl2',{alpha:false,antialias:false,depth:false,powerPreference:'high-performance'});if(!gl)throw Error('sem webgl2');
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o},p=gl.createProgram();
 const a=sh(gl.VERTEX_SHADER,VS),b=sh(gl.FRAGMENT_SHADER,FS_FUNDO);gl.attachShader(p,a);gl.attachShader(p,b);gl.linkProgram(p);
 if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getShaderInfoLog(b)||'fundo');
 const u=n=>gl.getUniformLocation(p,n),R=u('Rs'),K=u('K'),P=u('Pt'),Q=u('Queda');gl.bindVertexArray(gl.createVertexArray());gl.useProgram(p);
 return{tamanho(w,h){const e=Math.min(1,(w<=860?490:720)/Math.max(w,h));cv.width=Math.round(w*e);cv.height=Math.round(h*e);gl.viewport(0,0,cv.width,cv.height)},
  quadro(k,pt,queda=0){gl.uniform1f(Q,queda);gl.uniform2f(R,cv.width,cv.height);gl.uniform4fv(K,k);gl.uniform3fv(P,pt);gl.drawArrays(gl.TRIANGLES,0,3)}}}
