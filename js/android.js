// Braço da abertura. Malha de revolução por peça. Origem no centro do sensor do indicador.
// Eixo +Z aponta ao visitante. O pulso recua no fundo da cena.
export function android(gl,programa,leve){
 const vertices=[],indices=[],N=leve?16:32;
 const add=(a,b,k=1)=>a.map((v,i)=>v+k*b[i]),unit=a=>a.map(x=>x/Math.hypot(...a));
 const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
 function torneia(a,b,r,perfil,tipo,flat=1,ref=[0,1,0]){
   const d=add(b,a,-1),len=Math.hypot(...d),w=unit(d),u=unit(cross(w,ref)),v=cross(w,u);
   let base=vertices.length/9;
   perfil.forEach(([t,f],j)=>{
     const [l,g]=perfil[Math.max(0,j-1)],[h,k]=perfil[Math.min(perfil.length-1,j+1)];
     const inclinacao=(k-g)*r/Math.max((h-l)*len,.00001);
     for(let i=0;i<=N;i++){
       let ang=i*2*Math.PI/N,x=Math.cos(ang),y=Math.sin(ang);
       const p=add(add(add(a,d,t),u,x*f*r),v,y*f*r*flat);
       const n=unit(add(add(u.map(c=>c*x),v,y/flat),w,-inclinacao));
       vertices.push(...p,...n,t,i/N,tipo);
       const q=base+j*(N+1)+i;
       if(j&&i)indices.push(q-N-2,q-N-1,q,q-N-2,q,q-1);
     }
   });
 }
 const cilindro=[[0,0],[.001,.90],[.025,1],[.07,1],[.93,1],[.975,1],[.999,.9],[1,0]];
 const placa=[[0,0],[.01,.86],[.035,.96],[.08,1],[.125,.995],[.13,.94],[.15,.94],[.16,1],[.48,1.02],[.84,.93],[.86,.89],[.88,.89],[.89,.93],[.95,.92],[.99,.82],[1,0]];
 const ponta=[[0,0],[.01,.81],[.05,.95],[.1,1],[.18,1],[.19,.95],[.21,.95],[.22,1],[.57,.94],[.73,.9],[.81,.84],[.89,.71],[.95,.55],[.99,.29],[1,0]];
 function junta(p,r,dir=[.28,.04,1]){
   const q=unit(dir),at=k=>add(p,q,k*r);
   torneia(at(-.88),at(.88),r,[[0,0],[.01,.47],[.15,.86],[.37,1],[.63,1],[.85,.86],[.99,.47],[1,0]],1);
   torneia(at(.65),at(.92),r*.82,cilindro,2);
   torneia(at(.9),at(.97),r*.66,cilindro,1);
   torneia(at(.965),at(.99),r*.46,cilindro,2);
   torneia(at(.985),at(1),r*.34,cilindro,1);
 }
 function dedo(path,r,axis){
   path.slice(1).forEach((b,i)=>{
     const a=path[i],w=unit(add(b,a,-1)),rad=r*(1-i*.07),fim=i===path.length-2;
     junta(a,rad,axis);
     torneia(add(a,w,rad*.48),fim?b:add(b,w,-rad*.45),rad*1.03,fim?ponta:placa,0,.96,[1,0,0]);
   });
 }
 const pulso=[1.34,.34,-1.81],palma=[.46,.18,-1.23];
 // Casco achatado, rebordo de metal e dobradiça do punho.
 junta(pulso,.327,[.45,-.06,1]);
 torneia([1.22,.32,-1.7],palma,.535,[[0,0],[.01,.57],[.04,.72],[.38,.89],[.79,1],[.91,.98],[.98,.84],[1,0]],0,.53);
 torneia([1.54,.395,-1.91],[1.81,.44,-2.03],.358,placa,2,.94);
 torneia([1.73,.43,-2],[10,1.96,-5.65],.64,[[0,0],[.001,.54],[.006,.62],[.013,.63],[.015,.61],[.019,.61],[.021,.64],[.09,.70],[.27,.96],[.38,1.03],[.49,.88],[1,.75]],0,.92);
 // Vértebras e cabos laterais do antebraço.
 for(let i=0;i<3;i++){
   const y=i*.073;
   torneia([1.78,.34+y,-1.65],[4.9,.72+y,-2.85],i===1?.05:.025,placa,i===1?2:1);
 }
 // Três dedos recolhidos, polegar opositor e indicador sobre o eixo da câmera.
 dedo([[.75,.21,-1.57],[.49,-.16,-1.62],[.6,-.44,-1.59],[.82,-.50,-1.52]],.109);
 dedo([[.57,.22,-1.36],[.275,-.14,-1.37],[.36,-.48,-1.33],[.65,-.56,-1.3]],.125);
 dedo([[.4,.22,-1.14],[.068,-.127,-1.095],[.18,-.51,-1.04],[.48,-.56,-.98]],.135);
 dedo([[.97,.14,-1.07],[.75,-.08,-.76],[.58,-.35,-.64],[.31,-.395,-.59]],.153);
 dedo([[.245,.24,-.95],[.102,.155,-.51],[.044,.077,-.248],[0,0,0]],.132,[.92,0,.35]);
 // Sensor embutido sob o anel de toque.
 torneia([.024,.042,-.134],[0,0,.002],.062,cilindro,2);
 torneia([.002,.003,-.009],[0,0,.005],.049,cilindro,3);
 const vao=gl.createVertexArray();gl.bindVertexArray(vao);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
 for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,i*12)}
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
 const {p,u}=programa(`#version 300 es
 layout(location=0) in vec3 pos;layout(location=1) in vec3 normal;layout(location=2) in vec3 info;
 uniform mat4 VP,M;out vec3 P,N,F;
 void main(){P=(M*vec4(pos,1)).xyz;N=mat3(M)*normal;F=info;gl_Position=VP*vec4(P,1);}`,
 `#version 300 es
 precision highp float;in vec3 P,N,F;uniform float pulso,vis;uniform vec3 alvo;out vec4 o;
 float fita(float v,float w){return 1.-smoothstep(w*.72,w,abs(v));}
 void main(){
   vec3 n=normalize(N),v=normalize(vec3(0.,0.,12.)-P),r=reflect(-v,n);
   float f=pow(1.-clamp(dot(n,v),0.,1.),3.),d=length(P-alvo);
   float luz=max(dot(n,normalize(vec3(-.5,.9,.35))),0.);
   float linha=fita(r.y-.48+.27*r.x,.28),branca=fita(r.y-.69+.27*r.x,.022);
   float lado=fita(r.x+.48-.33*r.y,.095),aro=fita(r.y+.6,.075);
   vec3 rosa=vec3(1.,.035,.41),prata=vec3(1.,.72,.85);
   float sulco=smoothstep(.31,.49,abs(fract(F.y*4.)-.5));
   vec3 cor=vec3(.115,.012,.071)+luz*vec3(.28,.047,.14)+rosa*(.075+.11*sulco)*max(0.,-n.y);
   cor*=1.-.56*fita(F.x-.141,.019)-.3*fita(F.x-.87,.014);
   if(F.z>.5)cor=vec3(.054,.015,.052)+luz*vec3(.093,.052,.085);
   if(F.z>1.5)cor+=vec3(.08,.039,.06)*(.4+luz);
   cor+=(prata*(.33*linha+.39*branca+.15*pow(luz,8.))+rosa*(.49*lado+.34*aro)+f*vec3(.69,.2,.46))*(F.z>.5&&F.z<1.5?.45:1.);
   cor+=prata*(.11*smoothstep(.32,.54,r.y)+.16*fita(r.x-.35,.04))*(.4+.6*f);
   cor*=.79+.21*max(n.y,0.);
   cor+=vec3(1.,.035,.45)*(.18+pulso*1.5)/(1.+10.*d*d);
   if(F.z>2.5)cor=vec3(1.,.58,.83)+pulso;
   o=vec4(cor*vis,vis);
 }`);
 return (VP,M,e)=>{
   gl.useProgram(p);gl.uniformMatrix4fv(u.VP,false,VP);gl.uniformMatrix4fv(u.M,false,M);
   gl.uniform3fv(u.alvo,e.pos);gl.uniform1f(u.pulso,e.pulso);gl.uniform1f(u.vis,e.vis);
   gl.bindVertexArray(vao);gl.enable(gl.DEPTH_TEST);
   gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
   gl.disable(gl.DEPTH_TEST);
 };
}
