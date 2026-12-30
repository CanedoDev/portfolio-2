// Cena 3D: mão humana, placas de vidro, gema e poeira. WebGL2 puro, sem biblioteca.
import{ossos,ponto,qv,PONTA_I,PALMA}from'./mao.js';
import{VS_VI,FS_VI}from'./vidro.js?8';

const LUZ=`
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
float cx(vec2 p,vec2 b,float s){vec2 d=abs(p)-b;return 1.-smoothstep(-s,s,max(d.x,d.y));}
// estúdio: painéis de luz rosa e branca num vazio bordô
vec3 estudio(vec3 d){
 vec3 c=mix(vec3(.030,.004,.018),vec3(.17,.012,.096),smoothstep(-.7,.9,d.y));
 c+=vec3(.86,.03,.473)*pow(max(dot(d,normalize(vec3(.8,-.15,.35))),0.),5.)*1.1;
 vec3 a=normalize(vec3(-.55,.65,.52)),u=normalize(cross(vec3(0,1,0),a)),v=cross(a,u);
 float k=dot(d,a);if(k>0.){vec2 p=vec2(dot(d,u),dot(d,v))/k;c+=vec3(3.4,2.7,3.0)*cx(p,vec2(.42,.16),.05);}
 a=normalize(vec3(.75,.25,.6));u=normalize(cross(vec3(0,1,0),a));v=cross(a,u);
 k=dot(d,a);if(k>0.){vec2 p=vec2(dot(d,u),dot(d,v))/k;c+=vec3(3.,.5,1.833)*cx(p,vec2(.05,.6),.03);}
 return c;}`;

const VS_MAO=`#version 300 es
precision highp float;precision highp int;
layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec2 u;layout(location=3)in uvec4 j;layout(location=4)in vec4 w;
uniform vec4 B[51],Cx,Rq;uniform vec3 Tr;uniform float Es;uniform mat4 VP,LP;
out vec3 P,N;out vec2 U;out float Yb;out vec4 S;
vec3 q(vec4 q,vec3 v){vec3 t=2.*cross(q.xyz,v);return v+q.w*t+cross(q.xyz,t);}
void main(){vec3 b=p*Cx.w+Cx.xyz;vec4 h=vec4(b,1);vec3 r=vec3(0),m=vec3(0);
 for(int i=0;i<4;i++){int k=int(j[i])*3;vec4 a=B[k],c=B[k+1],d=B[k+2];r+=w[i]*vec3(dot(a,h),dot(c,h),dot(d,h));m+=w[i]*vec3(dot(a.xyz,n),dot(c.xyz,n),dot(d.xyz,n));}
 r.x=-r.x;m.x=-m.x;P=q(Rq,r)*Es+Tr;N=q(Rq,m);U=u;Yb=b.y;S=LP*vec4(P,1);gl_Position=VP*vec4(P,1);}`;

const SOMBRA=`uniform highp sampler2DShadow Sb;uniform float Sr;
float sombra(vec4 s,float bias,float raio){vec3 c=s.xyz*.5+.5;if(c.x<0.||c.y<0.||c.x>1.||c.y>1.||c.z>1.)return 1.;float t=0.;
 const vec2 K[8]=vec2[8](vec2(-.33,-.40),vec2(.53,-.18),vec2(-.70,.28),vec2(.20,.62),vec2(.88,.42),vec2(-.10,.10),vec2(-.45,-.88),vec2(.35,-.78));
 float g=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;mat2 m=mat2(cos(g),sin(g),-sin(g),cos(g));
 for(int i=0;i<8;i++)t+=texture(Sb,vec3(c.xy+m*K[i]*raio*Sr,c.z-bias));return t*.125;}`;

const FS_MAO=`#version 300 es
precision highp float;in vec3 P,N;in vec2 U;in float Yb;in vec4 S;out vec4 o;
uniform sampler2D Cor,Rel;uniform vec3 Olho,Brilho,CorB;uniform float Vis;
${SOMBRA}${LUZ}
float ggx(float nh,float r){float a=r*r;a*=a;float d=nh*nh*(a-1.)+1.;return a/(3.1416*d*d);}
void main(){
 vec4 c=texture(Cor,U);vec2 nm=vec2(texture(Rel,vec2(U.x,U.y*.5)).r,texture(Rel,vec2(U.x,U.y*.5+.5)).r)*2.-1.;
 vec3 n=normalize(N),dx=dFdx(P),dy=dFdy(P);vec2 ux=dFdx(U),uy=dFdy(U);
 vec3 a=cross(dy,n),b=cross(n,dx);vec3 t=a*ux.x+b*uy.x,bt=a*ux.y+b*uy.y;float iv=inversesqrt(max(dot(t,t),dot(bt,bt))+1e-12);
 vec3 g=n;n=normalize(t*iv*nm.x*1.25-bt*iv*nm.y*1.25+n*sqrt(max(1.-dot(nm,nm),.2)));
 vec3 V=normalize(Olho-P);float un=1.-c.a,nv=max(dot(n,V),0.02);
 vec3 alb=c.rgb;
 vec3 L=normalize(vec3(-.50,.72,.55));float s=sombra(S,.004,3.2);
 float nl=dot(n,L),gl=dot(g,L);
 vec3 w=vec3(.34,.10,.07);vec3 df=clamp((nl+w)/((1.+w)*(1.+w)),0.,1.);
 vec3 ss=mix(vec3(s),vec3(1.),vec3(.16,.02,.02)*smoothstep(-.2,.3,gl));
 vec3 lz=vec3(1.0,.84,.80)*1.5*df*ss;
 // contraluz magenta à direita e rebatida por baixo
 vec3 L2=normalize(vec3(.88,.10,-.30));float r2=clamp((dot(n,L2)+.25)/1.5,0.,1.);
 lz+=vec3(.98,.05,.39)*2.9*r2*r2;
 vec3 L3=normalize(vec3(-.55,-.72,.25));lz+=vec3(.64,.05,.50)*.60*clamp((dot(n,L3)+.4)/1.4,0.,1.);
 lz+=mix(vec3(.075,.020,.11),vec3(.17,.09,.133),n.y*.5+.5);
 // luz da tela na ponta do dedo
 vec3 bl=Brilho-P;float bd=dot(bl,bl);lz+=CorB*clamp((dot(n,normalize(bl))+.35)/1.35,0.,1.)/(1.+bd*2.6);
 vec3 cor=alb*lz;
 vec3 H=normalize(L+V);float r=mix(.50,.24,un),f=.04+.96*pow(1.-max(dot(H,V),0.),5.);
 float e=(ggx(max(dot(n,H),0.),r)*.75+ggx(max(dot(n,H),0.),r*.62)*.25)*.25*f/max(nv,.3);
 cor+=vec3(1.,.93,.92)*2.0*e*s*max(nl,0.);
 H=normalize(L2+V);cor+=vec3(1.,.25,.65)*ggx(max(dot(n,H),0.),.45)*.02*max(dot(n,L2),0.)*3.;
 vec3 R=reflect(-V,n);float fr=.03+.6*pow(1.-nv,4.);cor+=estudio(R)*fr*mix(.30,.7,un);
 cor=aces(cor*1.02);cor=pow(cor,vec3(1./2.2));
 float al=smoothstep(-2.3,-1.1,Yb)*Vis;cor*=.35+.65*smoothstep(-1.7,-.2,Yb);o=vec4(cor*al,al);}`;

// Fragmentos sem tela nem refração, para manter o fundo leve.
const FS_LASCA=`#version 300 es
precision highp float;
in vec3 B;flat in vec3 N,A;flat in vec2 K;
uniform mat3 R;uniform float Vis;out vec4 o;
void main(){
 vec3 n=R*N;
 vec3 fio=abs(A)*(1.-smoothstep(vec3(0.),vec3(1.22),B/max(fwidth(B),vec3(.00001))));
 float borda=max(max(fio.x,fio.y),fio.z);
 float brilho=pow(abs(dot(n,normalize(vec3(.34,.56,.73)))),12.);
 float face=.15+.36*K.y+.46*brilho;
 vec3 cor=mix(vec3(.26,.008,.142),vec3(1.,.48,.73),face);
 cor=mix(cor,vec3(1.,.77,.893),borda);
 float alpha=Vis*(.18+.52*borda+.22*brilho+.09*K.y);
 o=vec4(cor*alpha,alpha);
}`;
const VS_PO=`#version 300 es
precision highp float;layout(location=0)in vec4 p;uniform mat4 VP;uniform float t,rol,dp,gi,Queda;out float a;out float k;
void main(){vec3 q=p.xyz;q.y=mod(q.y+rol*(.6+p.w)+t*.03*(p.w+.3)+9.,18.)-9.;if(Queda>0.){
   float h=(12.-q.z)*.498656;
   float yc=(fract(p.y*.167+p.w*7.1+t*(.2+.26*fract(p.w*31.7)))-.5)*1.3*h;
   q.y=mix(q.y,yc,Queda);
 }
 q.x+=sin(t*.11+p.w*40.)*.4*(1.-Queda);q.xz=mat2(cos(gi),-sin(gi),sin(gi),cos(gi))*q.xz;gl_Position=VP*vec4(q,1);
 float d=gl_Position.w;gl_PointSize=clamp((.6+p.w*2.6)*dp*12./d,1.,9.*dp);a=(.25+.75*fract(p.w*7.3))*(.65+.35*sin(t*(.6+p.w)+p.w*90.));k=fract(p.w*13.7);}`;
const FS_PO=`#version 300 es
precision highp float;in float a;in float k;out vec4 o;uniform float Vis;void main(){float d=length(gl_PointCoord-.5)*2.;float f=smoothstep(1.,.0,d);f*=f*a*Vis;o=vec4(mix(vec3(1.,.42,.72),vec3(1.,.9,.96),k)*f,f*.6);}`;
const VS_SO=VS_MAO.replace('gl_Position=VP*vec4(P,1);','gl_Position=S;');
const FS_SO=`#version 300 es
precision mediump float;out vec4 o;void main(){o=vec4(1);}`;

// ---------- contas de matriz (coluna) ----------
const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o};
const persp=(f,a,n,z)=>{const t=1/Math.tan(f/2);return new Float32Array([t/a,0,0,0,0,t,0,0,0,0,(z+n)/(n-z),-1,0,0,2*z*n/(n-z),0])};
const orto=(h,n,z)=>new Float32Array([1/h,0,0,0,0,1/h,0,0,0,0,-2/(z-n),0,0,0,-(z+n)/(z-n),1]);
const olhar=(e,c)=>{const n=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)},x3=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],d=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 const z=n([e[0]-c[0],e[1]-c[1],e[2]-c[2]]),x=n(x3([0,1,0],z)),y=x3(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-d(x,e),-d(y,e),-d(z,e),1])};
const trs=(p,q,s)=>{const X=qv(q,[s,0,0]),Y=qv(q,[0,s,0]),Z=qv(q,[0,0,s]);return new Float32Array([...X,0,...Y,0,...Z,0,...p,1])};

const bmp=async u=>{const r=await fetch(u);if(!r.ok)throw Error(u);return createImageBitmap(await r.blob(),{premultiplyAlpha:'none',colorSpaceConversion:'none'})};
const dir=v=>[-v[0],v[1],v[2]];// o molde é de mão esquerda; aqui vira direita
const lp=(a,b,t)=>a+(b-a)*t,l3=(a,b,t)=>[lp(a[0],b[0],t),lp(a[1],b[1],t),lp(a[2],b[2],t)];
export const sv=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};

export async function criaCena(cv,{telas=[],leve=false,raiz='',dpMao=.5}={}){
 const gl=cv.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'high-performance',preserveDrawingBuffer:!!cv.dataset.guarda});if(!gl)throw Error('sem webgl2');
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o};
 const prog=(v,f)=>{const p=gl.createProgram(),a=sh(gl.VERTEX_SHADER,v),b=sh(gl.FRAGMENT_SHADER,f);gl.attachShader(p,a);gl.attachShader(p,b);gl.linkProgram(p);return{p,a,b}};
 const fim=o=>{if(!gl.getProgramParameter(o.p,gl.LINK_STATUS))throw Error((gl.getShaderInfoLog(o.a)||'')+(gl.getShaderInfoLog(o.b)||'')+gl.getProgramInfoLog(o.p));const u={};for(let i=0,n=gl.getProgramParameter(o.p,gl.ACTIVE_UNIFORMS);i<n;i++){const k=gl.getActiveUniform(o.p,i).name.replace('[0]','');u[k]=gl.getUniformLocation(o.p,k)}return{p:o.p,u}};
 const S=leve?1024:1536;
 const pr=[prog(VS_MAO,FS_MAO),prog(VS_SO,FS_SO),prog(VS_VI,FS_VI),prog(VS_PO,FS_PO),prog(VS_VI,FS_LASCA)];
 const[bin,pele,rel,...ims]=await Promise.all([fetch(raiz+'m/mao.bin').then(r=>r.arrayBuffer()),bmp(`${raiz}m/pele-${S}.webp`),bmp(`${raiz}m/relevo-${S}.webp`),...telas.map(bmp)]);
 const[Pm,Ps,Pv,Pp,Pl]=pr.map(fim);
 const an=gl.getExtension('EXT_texture_filter_anisotropic');
 const par=(...l)=>{for(let i=0;i<l.length;i+=2)gl.texParameteri(gl.TEXTURE_2D,l[i],l[i+1])};
 const tex=(b,f,srgb)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.texImage2D(gl.TEXTURE_2D,0,srgb?gl.SRGB8_ALPHA8:f===gl.RED?gl.R8:gl.RGBA8,f,gl.UNSIGNED_BYTE,b);gl.generateMipmap(gl.TEXTURE_2D);par(gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,4);b.close&&b.close();return t};
 const tPele=tex(pele,gl.RGBA,true),tRel=tex(rel,gl.RED),tTelas={};ims.forEach((b,i)=>tTelas[i]=tex(b,gl.RGBA));
 const indo={},poeTela=(k,u)=>indo[k]??=bmp(u).then(b=>{tTelas[k]=tex(b,gl.RGBA)});
 // malha da mão
 const dv=new DataView(bin),nv=dv.getUint16(4,true),nt=dv.getUint16(6,true),cx=[8,12,16,20].map(o=>dv.getFloat32(o,true));
 const vMao=gl.createVertexArray();gl.bindVertexArray(vMao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(bin,24,nv*24),gl.STATIC_DRAW);
 gl.vertexAttribPointer(0,3,gl.UNSIGNED_SHORT,true,24,0);gl.vertexAttribPointer(1,3,gl.BYTE,true,24,8);gl.vertexAttribPointer(2,2,gl.UNSIGNED_SHORT,true,24,12);gl.vertexAttribIPointer(3,4,gl.UNSIGNED_BYTE,24,16);gl.vertexAttribPointer(4,4,gl.UNSIGNED_BYTE,true,24,20);for(let i=0;i<5;i++)gl.enableVertexAttribArray(i);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(bin,24+nv*24,nt*3),gl.STATIC_DRAW);
 // poeira
 const NPo=leve?68:220,po=new Float32Array(NPo*4);for(let i=0;i<NPo;i++){po[i*4]=(Math.random()-.5)*22;po[i*4+1]=(Math.random()-.5)*18;po[i*4+2]=-9+Math.random()*13;po[i*4+3]=Math.random()**2}
 const vPo=gl.createVertexArray();gl.bindVertexArray(vPo);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,po,gl.STATIC_DRAW);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);gl.enableVertexAttribArray(0);gl.bindVertexArray(null);
 const malha=g=>{const v=gl.createVertexArray();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,g.dados,gl.STATIC_DRAW);[[3,0],[3,12],[3,24],[3,36],[3,48]].forEach(([n,o],i)=>{gl.vertexAttribPointer(i,n,gl.FLOAT,false,60,o);gl.enableVertexAttribArray(i)});return v};
 // mapa de sombra
 const SM=leve?512:1024,tSb=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tSb);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,SM,SM,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);par(gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL,gl.TEXTURE_MIN_FILTER,gl.LINEAR,gl.TEXTURE_MAG_FILTER,gl.LINEAR,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,tSb,0);gl.drawBuffers([gl.NONE]);
 // o que fica atrás do vidro: a mão (com níveis de desfoque) e o fundo, em texturas próprias
 const alvo=mip=>{const t=gl.createTexture(),f=gl.createFramebuffer();return{t,f,d:null,w:0,h:0,mede(w,h,prof){if(w===this.w&&h===this.h)return;this.w=w;this.h=h;gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);par(gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR,gl.TEXTURE_MAG_FILTER,gl.LINEAR,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);if(prof){this.d??=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,this.d);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,this.d)}}}};
 let robo;
 const aMao=alvo(true);
 const tVazio=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tVazio);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 const LD=[-.50,.72,.55];
 let W=1,H=1,DP=1;const FOV=28*Math.PI/180,OL=[0,0,12];
 const tamanho=(w,h,d)=>{W=Math.round(w*d);H=Math.round(h*d);DP=d;if(cv.width!==W)cv.width=W;if(cv.height!==H)cv.height=H};
 // e={mao:{pose,rot,ancora,alvo,esc,vis}, vidros:[{g,pos,rot,esc,vis,img,iw,ih,iz,uv,forca,luz,toque,junta,fosco,escuro}], t,rol,gira,poeira,brilho}
 function quadro(e){
  const as=W/H,tn=Math.tan(FOV/2),perspectiva=persp(FOV,as,1,60);
  const y=e.cameraY||0,olho=[0,y,OL[2]];
  const VP=mul(perspectiva,olhar(olho,[0,y,0]));
  const VPpoeira=y?mul(perspectiva,olhar(OL,[0,0,0])):VP;
  const m=e.mao,temMao=m&&m.vis>.002,vs=(e.vidros||[]).filter(c=>c.vis>.004).sort((a,b)=>a.pos[2]-b.pos[2]);let mats,Tr,LP=null;
  const pMao=()=>{gl.useProgram(Pm.p);uMao(Pm,m,mats,Tr,VP,LP);const u=Pm.u;gl.uniform3fv(u.Olho,olho);gl.uniform1f(u.Vis,m.vis);gl.uniform1i(u.Cor,0);gl.uniform1i(u.Rel,1);gl.uniform1i(u.Sb,2);gl.uniform1f(u.Sr,1/1024);
   const b=e.brilho||{p:[0,0,0],c:[0,0,0]};gl.uniform3fv(u.Brilho,b.p);gl.uniform3fv(u.CorB,b.c);
   gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tPele);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tRel);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,tSb);
   gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.frontFace(gl.CW);gl.bindVertexArray(vMao);gl.drawElements(gl.TRIANGLES,nt*3,gl.UNSIGNED_SHORT,0);gl.frontFace(gl.CCW);gl.disable(gl.CULL_FACE);gl.disable(gl.DEPTH_TEST)};
  if(temMao){mats=ossos(m.pose);const a=dir(ponto(7,PONTA_I)),b=dir(ponto(1,PALMA)),an=l3(a,b,m.ancora||0),r=qv(m.rot,an);Tr=[m.alvo[0]-r[0]*m.esc,m.alvo[1]-r[1]*m.esc,m.alvo[2]-r[2]*m.esc];
   const c=qv(m.rot,b).map((v,i)=>v*m.esc+Tr[i]),h=2.5*m.esc;LP=mul(orto(h,1,16),olhar([c[0]+LD[0]*8,c[1]+LD[1]*8,c[2]+LD[2]*8],c));
   gl.useProgram(Ps.p);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,SM,SM);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);gl.disable(gl.BLEND);
   uMao(Ps,m,mats,Tr,VP,LP);gl.bindVertexArray(vMao);gl.drawElements(gl.TRIANGLES,nt*3,gl.UNSIGNED_SHORT,0)}
  gl.clearColor(0,0,0,0);
  // a mão numa textura menor, para aparecer torta dentro da beirada dos cristais da frente
  if(temMao&&vs.some(v=>v.junta)){aMao.mede(Math.round(W*dpMao),Math.round(H*dpMao),true);gl.disable(gl.BLEND);gl.bindFramebuffer(gl.FRAMEBUFFER,aMao.f);gl.viewport(0,0,aMao.w,aMao.h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);pMao();gl.bindTexture(gl.TEXTURE_2D,aMao.t);gl.generateMipmap(gl.TEXTURE_2D)}
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.disable(gl.DEPTH_TEST);
  if(e.poeira>.01){gl.useProgram(Pp.p);gl.uniformMatrix4fv(Pp.u.VP,false,VPpoeira);gl.uniform1f(Pp.u.t,e.t);gl.uniform1f(Pp.u.Queda,e.queda||0);gl.uniform1f(Pp.u.rol,e.rol||0);gl.uniform1f(Pp.u.dp,DP);gl.uniform1f(Pp.u.gi,e.gira||0);gl.uniform1f(Pp.u.Vis,e.poeira);gl.bindVertexArray(vPo);gl.drawArrays(gl.POINTS,0,NPo)}
  const vidro=c=>{const u=Pv.u,g=c.g,M=trs([0,0,0],c.rot,1),va=g.va??=malha(g);gl.useProgram(Pv.p);gl.uniformMatrix4fv(u.VP,false,VP);
   gl.uniformMatrix3fv(u.R,false,[M[0],M[1],M[2],M[4],M[5],M[6],M[8],M[9],M[10]]);gl.uniform3fv(u.Po,c.pos);gl.uniform3fv(u.Olho,olho);gl.uniform1f(u.Es,c.esc);
   const im=c.img!=null&&tTelas[c.img],px=c.esc*H/(2*tn*(OL[2]-c.pos[2]));gl.uniform1f(u.Px,Math.min(1.9*DP,Math.max(.62*DP,px*.0105)));
   gl.uniform4f(u.Im,c.iw||2.95,c.ih||1.897,c.iz??-g.h*.5,im?c.forca??1:0);gl.uniform4fv(u.Uv,c.uv||[1,1,0,0]);gl.uniform1f(u.Vis,c.vis);gl.uniform1f(u.Luz,c.luz??1);gl.uniform1f(u.Escuro,c.escuro??.66);
   const j=c.junta&&temMao;gl.uniform1f(u.Junta,j?dpMao:0);gl.uniform1f(u.Fosco,c.fosco||0);gl.uniform3fv(u.Tq,c.toque||[0,0,0]);gl.uniform1i(u.Mao,0);gl.uniform1i(u.Img,2);
   gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,j?aMao.t:tVazio);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,im||tVazio);
   gl.enable(gl.BLEND);gl.enable(gl.CULL_FACE);gl.bindVertexArray(va);gl.cullFace(gl.FRONT);gl.uniform1f(u.Lado,-1);gl.drawArrays(gl.TRIANGLES,0,g.n);gl.cullFace(gl.BACK);gl.uniform1f(u.Lado,1);gl.drawArrays(gl.TRIANGLES,0,g.n);gl.disable(gl.CULL_FACE)};
  if(e.queda>0){
   gl.useProgram(Pl.p);gl.uniformMatrix4fv(Pl.u.VP,false,VP);
   for(const v of vs)if(v.lasca){
    const m=trs([0,0,0],v.rot,1);
    gl.uniformMatrix3fv(Pl.u.R,false,[m[0],m[1],m[2],m[4],m[5],m[6],m[8],m[9],m[10]]);
    gl.uniform3fv(Pl.u.Po,v.pos);gl.uniform1f(Pl.u.Es,v.esc);gl.uniform1f(Pl.u.Vis,v.vis);
    gl.bindVertexArray(v.g.va??=malha(v.g));gl.drawArrays(gl.TRIANGLES,0,v.g.n);
   }
  }
  for(const v of vs)if(v.pos[2]<0&&!v.lasca)vidro(v);
  gl.enable(gl.BLEND);if(temMao)pMao();
  if(e.android&&robo){const a=e.android;robo(VP,trs(a.pos,a.rot,a.esc),a)}
  for(const v of vs)if(v.pos[2]>=0)vidro(v);
  gl.bindVertexArray(null)}
 function uMao(P,m,mats,Tr,VP,LP){const u=P.u;gl.uniform4fv(u.B,mats);gl.uniform4fv(u.Cx,cx);gl.uniform4fv(u.Rq,m.rot);gl.uniform3fv(u.Tr,Tr);gl.uniform1f(u.Es,m.esc);gl.uniformMatrix4fv(u.VP,false,VP);gl.uniformMatrix4fv(u.LP,false,LP)}
 // tamanho visível do plano z (para casar 3D e layout)
 const vista=(z=0)=>{const h=2*Math.tan(FOV/2)*(OL[2]-z);return[h*W/H,h]};
 return{gl,tamanho,quadro,vista,poeTela,preparaAndroid:async()=>{const {android}=await import('./android.js?7');robo=android(gl,(v,f)=>fim(prog(v,f)),leve)},solta:()=>gl.getExtension('WEBGL_lose_context')?.loseContext()}}
