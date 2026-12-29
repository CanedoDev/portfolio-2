// Mão humana: esqueleto, poses e contas (sem biblioteca)
const O=['braco','mao','p1','p2','p3','i1','i2','i3','m1','m2','m3','n1','n2','n3','a1','a2','a3'];
const PAI=[-1,0,1,2,3,1,5,6,1,8,9,1,11,12,1,14,15];
const BASE=[[.4293,-2.2414,.4017],[0,0,0],[.2173,.2259,-.1507],[.5048,.4429,-.2561],[.5974,.7121,-.3679],[.2106,.8521,-.0327],[.2799,1.2587,-.1246],[.2699,1.4795,-.234],[0,.8541,0],[-.0232,1.3069,-.0791],[-.0367,1.5785,-.2033],[-.3967,.8049,-.1077],[-.5998,1.0604,-.1463],[-.6852,1.2168,-.2194],[-.2156,.7935,-.0326],[-.292,1.2086,-.0798],[-.3183,1.455,-.2179]];
export const PONTA_I=[.244,1.70,-.385],PALMA=[0,.55,-.22];
const PONTA_BASE={4:[.7047,.9661,-.4714],7:[.2477,1.6524,-.3473],10:[-.068,1.7856,-.3231],13:[-.7706,1.3668,-.294],16:[-.3544,1.6533,-.368]};
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const nz=a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]};
export const qe=(e,a)=>{const s=Math.sin(a/2);return[e[0]*s,e[1]*s,e[2]*s,Math.cos(a/2)]};
export const qm=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
export const qv=(q,v)=>{const t=cr(q,v).map(x=>x*2),c=cr(q,t);return[v[0]+q[3]*t[0]+c[0],v[1]+q[3]*t[1]+c[1],v[2]+q[3]*t[2]+c[2]]};
export const giro=(x,y,z)=>{const g=Math.PI/180;return qm(qm(qe([0,1,0],y*g),qe([1,0,0],x*g)),qe([0,0,1],z*g))};
export const slerp=(a,b,t)=>{let d=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3],s=1;if(d<0){d=-d;s=-1}let k0=1-t,k1=t;if(d<.9995){const h=Math.acos(d),i=Math.sin(h);k0=Math.sin((1-t)*h)/i;k1=Math.sin(t*h)/i}const r=[0,1,2,3].map(i=>a[i]*k0+b[i]*k1*s),l=Math.hypot(...r);return r.map(v=>v/l)};
const Z=[0,0,1],ZP=[.8216,.3833,.422];
const EIXO=[];
{const dir=i=>nz(sub(PONTA_BASE[i]||BASE[i+1],BASE[i]));
for(let i=0;i<17;i++)EIXO[i]=i<2?[-1,0,0]:nz(cr(i<5?ZP:Z,dir(i)));EIXO.dir=dir}
// pose: punho[flex,desvio] polegar[flex,abre,gira,f2,f3] i/m/a/n [f1,abre,f2,f3] em graus
export const POSES={
 base:[0,0, 0,0,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0],
 // repouso: dedos em cascata; mínimo mais fechado, indicador mais alto
 repouso:[8,0, 22,2,16,16,14, 16,0,24,14, 32,0,38,20, 42,0,44,22, 48,0,44,22],
 cascata:[-6,0, 17,0,14,12,12, -2,1,11,8, 14,0,24,14, 29,0,34,18, 41,-1,38,20],
 solta:[8,0, 12,0,10,12,14, 14,0,18,10, 22,0,26,14, 28,0,30,16, 30,0,28,14],
 aponta:[-6,0, 26,4,24,20,18, 2,0,6,2, 48,0,58,30, 58,0,66,36, 60,2,62,34],
 toca:[-10,0, 22,4,20,16,12, 6,0,14,16, 34,0,46,24, 46,0,54,28, 50,2,50,26],
 aberta:[-12,0, -4,-10,0,2,-4, -4,3,2,0, -2,0,4,2, 0,-3,6,2, -2,-8,4,2],
 oferece:[-22,0, 2,-6,4,8,4, 8,2,14,8, 14,0,18,10, 18,-2,20,12, 16,-7,18,10],
 passa:[10,-6, 18,0,14,14,10, 12,0,12,8, 24,0,26,14, 32,-1,34,18, 36,-3,34,18]};
const lp=(a,b,t)=>a+(b-a)*t;
export const mistura=(a,b,t)=>a.map((v,i)=>lp(v,b[i],t));
// um dedo depois do outro: mínimo, anelar, médio e, por último, o indicador
const VEZ=[.3,.3,.3,.3,.3,.3,.3,.66,.66,.66,.66,.44,.44,.44,.44,.22,.22,.22,.22,0,0,0,0];
export const emOnda=(a,b,t)=>a.map((v,i)=>{let x=Math.min(1,Math.max(0,(t-VEZ[i]*.9)/.4));x=x*x*(3-2*x);return lp(v,b[i],x)});
// devolve Float32Array com 17 matrizes 3x4 (linhas) + rotações/posições globais
const M=new Float32Array(17*12),Q=[],T=[];
export function ossos(p){
 const g=Math.PI/180,rot=i=>{
  if(i===0)return[0,0,0,1];
  if(i===1)return qm(qe([-1,0,0],p[0]*g),qe(Z,p[1]*g));
  if(i===2)return qm(qm(qe(EIXO[2],p[2]*g),qe(ZP,p[3]*g)),qe(EIXO.dir(2),p[4]*g));
  if(i===3)return qe(EIXO[3],p[5]*g);if(i===4)return qe(EIXO[4],p[6]*g);
  const f=i<8?7:i<11?11:i<14?19:15,k=(i-5)%3;// i m n a
  return k===0?qm(qe(Z,-p[f+1]*g),qe(EIXO[i],p[f]*g)):qe(EIXO[i],p[f+1+k]*g)};
 for(let i=0;i<17;i++){const r=rot(i),h=BASE[i];let q=r,t;
  if(i===0){t=sub(h,qv(r,h))}else{const P=PAI[i],o=qv(Q[P],h);const w=[o[0]+T[P][0],o[1]+T[P][1],o[2]+T[P][2]];q=qm(Q[P],r);t=sub(w,qv(q,h))}
  Q[i]=q;T[i]=t;
  const[x,y,z,w]=q,o=i*12;
  M[o]=1-2*(y*y+z*z);M[o+1]=2*(x*y-z*w);M[o+2]=2*(x*z+y*w);M[o+3]=t[0];
  M[o+4]=2*(x*y+z*w);M[o+5]=1-2*(x*x+z*z);M[o+6]=2*(y*z-x*w);M[o+7]=t[1];
  M[o+8]=2*(x*z-y*w);M[o+9]=2*(y*z+x*w);M[o+10]=1-2*(x*x+y*y);M[o+11]=t[2]}
 return M}
export const ponto=(i,v)=>{const r=qv(Q[i],v);return[r[0]+T[i][0],r[1]+T[i][1],r[2]+T[i][2]]};
