import {T,sm,mix,path,back,clamp} from './lib.js';
// 불빛이 따뜻한 동전 공장. 가운데 큰 기계, 왼쪽 저울, 오른쪽 용광로
const PI=Math.PI,show=(g,k,s=1)=>{g.visible=k>.01;g.scale.setScalar(Math.max(.01,k)*s)};
const on=(a,b,t,w=.35)=>sm(a,a+w,t)*(1-sm(b-w,b,t)),pop=(a,b,t)=>back(a,a+.5,t)*(1-sm(b-.35,b,t));
// 부부: 아내 분홍(쪽머리), 남편 파랑에 모자. 말하는 쪽이 통통 뛴다. go = [시각, 아내 x,z, 남편 x,z, 걸리는 초]
const pair=(K,L,X,W,k=1)=>{const a=K.doll({color:0xe0567a,k}),b=K.doll({color:0x3f77c9,hat:0x274a86,k});K.add(new T.SphereGeometry(.17,12,10),K.std(0x3a2a26,.7),0,1.74,-.2,a);K.add(new T.SphereGeometry(.31,18,12,0,6.3,0,1.5),K.std(0x3a2a26,.7),0,1.54,-.02,a);
  const hop=(w,t)=>{for(let i=0;i<W.length;i++)if(W[i]==w&&t>L(i)&&t<X(i))return Math.abs(Math.sin((t-L(i))*6.5))*.15*sm(L(i),L(i)+.2,t)*(1-sm(X(i)-.25,X(i),t));return 0};
  const go=(P,t,y=0)=>{let i=0;while(i<P.length-1&&t>=P[i+1][0])i++;const A=P[Math.max(0,i-1)],B=P[i],u=i?sm(B[0],B[0]+(B[5]||.9),t):1,f=(x0,z0,x1,z1)=>{const d=Math.hypot(x1-x0,z1-z0);return d>.3&&u>0&&u<1?Math.abs(Math.sin(u*PI*Math.max(2,Math.round(d/2))))*.4:0};
    a.position.set(mix(A[1],B[1],u),y+f(A[1],A[2],B[1],B[2])+hop(1,t)*k,mix(A[2],B[2],u));b.position.set(mix(A[3],B[3],u),y+f(A[3],A[4],B[3],B[4])+hop(2,t)*k,mix(A[4],B[4],u));a.rotation.set(0,0,hop(1,t)*.5);b.rotation.set(0,0,-hop(2,t)*.5)};
  return{a,b,go,hop}};
// 십 원짜리(진짜 도안이 아니라 단순하게): old 누런 큰 것, new 붉은 작은 것, one 하얀 일 원, rust 녹슨 것. 앞은 숫자, 뒤는 탑. 세워 둔 채로 +z 를 본다
const CC={old:['#dba845','#7d5010',0xd6a13c],new:['#d3875c','#73351a',0xcb7a4d],one:['#e8ecf0','#7f8b95',0xdfe4e8],rust:['#9a8a4e','#4b3418',0x8d7d48]},FT={};
const pagoda=(x,c)=>{x.fillStyle=c;const q=(a,b,y,h)=>{x.beginPath();x.moveTo(160-a,y+h);x.lineTo(160+a,y+h);x.lineTo(160+b,y);x.lineTo(160-b,y);x.fill()};q(84,84,240,14);q(66,66,222,18);for(const i of[-54,-18,18,54])x.fillRect(160+i-7,172,14,50);q(80,70,156,16);q(44,40,132,24);q(58,46,118,14);q(28,26,98,20);q(42,28,84,14);x.fillRect(155,44,10,40);x.beginPath();x.arc(160,58,11,0,7);x.fill()};
const face=(K,kind,w,lion)=>FT[kind+w+(lion||'')]||(FT[kind+w+(lion||'')]=K.tex(320,320,(x)=>{const[a,b]=CC[kind];x.fillStyle=a;x.fillRect(0,0,320,320);if(kind=='rust')for(let i=0;i<60;i++){x.globalAlpha=.5;x.fillStyle=['#5f7a4a','#6b4a24','#b09a5a'][i%3];x.beginPath();x.arc((i*83)%320,(i*137)%320,6+i%17,0,7);x.fill()}x.globalAlpha=.6;x.strokeStyle=b;x.lineWidth=8;x.beginPath();x.arc(160,160,142,0,7);x.stroke();x.globalAlpha=1;if(w=='n'){x.fillStyle=b;x.font='800 178px P';x.textAlign='center';x.textBaseline='middle';x.fillText(kind=='one'?'1':'10',160,170)}else{pagoda(x,b);if(lion){x.fillStyle='#fff6d8';x.beginPath();x.arc(160,214,9,0,7);x.fill()}}}));
const coin=(K,kind='old',r=1,p,o={})=>{const g=K.grp(0,0,0,p||K.S),e=o.e??.18,b=K.add(new T.CylinderGeometry(r,r,r*.17,44),K.std(CC[kind][2],.38,{metalness:.35,emissive:CC[kind][2],emissiveIntensity:e}),0,0,0,g);b.rotation.x=PI/2;const rim=K.add(new T.TorusGeometry(r*.965,r*.045,8,44),b.material,0,0,r*.085,g);const r2=K.add(rim.geometry,b.material,0,0,-r*.085,g);
  g.f=[['n',1],['t',-1]].map(([w,s])=>{const tx=face(K,kind,w,o.lion),m=K.add(new T.CircleGeometry(r*.94,40),new T.MeshStandardMaterial({map:tx,roughness:.45,metalness:.2,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:e}),0,0,s*r*.092,g);m.castShadow=false;if(s<0)m.rotation.y=PI;return m});g.r=r;return g};
export default function(K,L,X,DUR){const {S,R}=K;const std=K.std;
  // 공장 안
  const fl=K.tex(256,256,(x,w,h)=>{x.fillStyle='#56697a';x.fillRect(0,0,w,h);x.fillStyle='#4d5f70';x.fillRect(0,0,128,128);x.fillRect(128,128,128,128);x.strokeStyle='#405060';x.lineWidth=5;x.strokeRect(0,0,128,128);x.strokeRect(128,128,128,128)},18,9);
  const f=K.box(100,.3,46,std(0xffffff,.7,{map:fl}),0,-.3,4);f.geometry=new T.BoxGeometry(100,.3,46,20,1,10);
  const br=K.tex(256,256,(x,w,h)=>{x.fillStyle='#2f5f63';x.fillRect(0,0,w,h);for(let j=0;j<8;j++)for(let i=0;i<5;i++){x.fillStyle=['#3d7478','#38696e','#457f80'][(i*3+j)%3];x.fillRect(i*64-(j%2)*32+3,j*32+3,58,26)}},12,3);
  K.box(100,24,.6,std(0xffffff,1,{map:br}),0,0,-11);K.box(100,1.6,1,std(0x2a3a46,.8),0,0,-10.6);
  for(let i=0;i<8;i++){const x=-38+i*11,g=K.grp(x,7.5,-10.6);K.box(5.4,7,.2,new T.MeshBasicMaterial({color:0xffc877}),0,0,0,g);const c=K.add(new T.CylinderGeometry(2.7,2.7,.2,28),new T.MeshBasicMaterial({color:0xffc877}),0,7,0,g);c.rotation.x=PI/2;for(const q of[-2.7,-.9,.9,2.7])K.box(.2,8.6,.3,0x22303a,q,0,.1,g);for(const y of[0,2.4,4.8,7])K.box(5.6,.2,.3,0x22303a,0,y,.1,g)}
  for(let i=0;i<9;i++)K.box(1,24,1.2,std(0x35505a,.8),-43.5+i*11,0,-10.4);K.box(100,.9,.9,std(0xc77a3f,.4,{metalness:.4}),0,17.6,-9.6);
  const lamps=[-13,0,13].map(x=>{K.cyl(.06,.06,8,0x22303a,x,13,1,S,6);K.cyl(.4,1.5,1,std(0x2c7a5a,.5),x,12,1,S,24);K.add(new T.SphereGeometry(.55,14,10),new T.MeshBasicMaterial({color:0xfff0c4}),x,11.9,1);K.glow(0xffd890,7,x,11.6,1.2,S,.5);const l=new T.PointLight(0xffdca4,165,34,1.5);l.position.set(x,11,4);S.add(l);return l});
  const steel=std(0x8fa0ac,.35,{metalness:.5}),dk=std(0x33424e,.6,{metalness:.3}),red=std(0xc23a28,.6),yel=std(0xf2b632,.5),wood=std(0x9a6a3c,.8);
  // 찍는 기계
  const PZ=-3;K.box(8,1.7,4.6,red,0,0,PZ);K.box(8.2,.3,4.8,yel,0,1.6,PZ);for(const s of[-1,1])K.box(1.3,7.4,3,red,s*3.1,1.7,PZ);K.rbox(8,3.4,3.9,.3,red,0,8.4,PZ);const ps=K.sign('10원',3.6,1.5,'#fff4d6','#c5321c',220);ps.position.set(0,10.1,PZ+1.97);S.add(ps);const hopr=K.add(new T.CylinderGeometry(2.0,.9,1.8,4,1,true),std(0xf2b632,.5,{side:T.DoubleSide}),0,12.6,PZ);hopr.rotation.y=PI/4;
  const fw=K.add(new T.TorusGeometry(1.5,.25,10,30),dk,4.4,9.9,PZ+.6);fw.rotation.y=PI/2;for(let i=0;i<3;i++){const q=K.box(.2,2.8,.3,dk,0,-1.4,0,fw);q.geometry.translate(0,0,0);q.position.set(0,0,0);q.rotation.z=i*PI/3}
  K.cyl(2.0,2.2,.5,steel,0,1.9,PZ,S,36);const ram=K.grp(0,0,PZ);K.cyl(1.0,1.0,5,steel,0,.7,0,ram,28);K.cyl(1.9,1.9,.7,dk,0,0,0,ram,36);const spark=[...Array(12)].map((_,i)=>K.glow(0xffc04a,.7,0,2.5,PZ,S,0));
  // 컨베이어와 찍힌 동전
  K.box(9,.4,2.2,dk,8.6,1.7,PZ+.2);for(let i=0;i<4;i++)K.box(.3,1.7,1.8,steel,5+i*2.3,0,PZ+.2);const cs=[...Array(7)].map(()=>{const g=coin(K,'old',.72);g.rotation.x=-PI/2;return g});
  // 저울
  const SX=-14,SZ=-2.4,bm=K.grp(SX,7.2,SZ),br2=std(0xd9a441,.35,{metalness:.5,emissive:0x5a3a08,emissiveIntensity:.4});K.cyl(2.2,2.6,.6,wood,SX,0,SZ,S,32);K.cyl(.28,.42,6.8,br2,SX,.5,SZ,S,18);K.add(new T.SphereGeometry(.5,18,12),br2,0,.1,0,bm);const ba=K.cyl(.2,.2,10.4,br2,5.2,0,0,bm,14);ba.rotation.z=PI/2;
  const pan=[-1,1].map(()=>{const g=K.grp(0,0,0);K.cyl(1.9,1.3,.35,br2,0,-4.2,0,g,34);for(let i=0;i<3;i++){const a=i/3*6.283+.5,q=K.cyl(.03,.03,4.3,br2,Math.cos(a)*.85,-4,Math.sin(a)*.85,g,6);q.rotation.set(-Math.sin(a)*.4,0,Math.cos(a)*.4)}return g});
  const lO=coin(K,'old',1.15,pan[0]),lN=coin(K,'new',.91,pan[0]);const cst=[0,1,2,3].map(()=>{const g=coin(K,'old',1.15);g.rotation.x=-PI/2;return g});
  // 옛 동전 속: 구리와 아연
  const PG=K.grp(-6.2,4.0,.6),cu=std(0xd06a34,.35,{metalness:.35,emissive:0x8a3410,emissiveIntensity:.45}),zn=std(0xb9c6ce,.4,{metalness:.3,emissive:0x4a565e,emissiveIntensity:.3});const sect=(m,a,l)=>{const g=K.grp(0,0,0,PG),q=K.add(new T.CylinderGeometry(2,2,.6,48,1,false,a,l),m,0,0,0,g);q.rotation.x=PI/2;for(const e of[a,a+l]){const w=K.add(new T.PlaneGeometry(2,.6),new T.MeshStandardMaterial({color:m.color,roughness:.5,side:T.DoubleSide,emissive:m.emissive,emissiveIntensity:.4}),0,0,0,q);w.rotation.y=e-PI/2;w.position.set(Math.sin(e),0,Math.cos(e))}return g};const sc=sect(cu,0,.65*2*PI),sz=sect(zn,.65*2*PI,.35*2*PI);const old3=coin(K,'old',2,PG),pgl=K.glow(0xff9a50,8,-6.2,4,0,S,0);
  // 용광로
  const FX=13.5,FZ=-5.5;K.box(8,8.5,6,std(0x6a4a42,1),FX,0,FZ);for(const y of[2,5.4,8.2])K.box(8.3,.4,6.3,dk,FX,y,FZ);K.cyl(1.5,2.2,14,std(0x59443e,.9),FX,8.5,FZ,S,20);const mo=K.add(new T.CylinderGeometry(2.1,2.1,.3,32),new T.MeshBasicMaterial({color:0xff8a1e}),FX,3.9,FZ+3);mo.rotation.x=PI/2;K.add(new T.TorusGeometry(2.2,.35,12,32),dk,FX,3.9,FZ+3.1);const fire=K.fire(),fgl=K.glow(0xff8a2a,12,FX,3.9,FZ+4,S,.6),fli=new T.PointLight(0xff8a30,120,26,1.5);fli.position.set(FX,4,FZ+6);S.add(fli);
  // 자루, 경찰차, 잡혀가는 줄, 나무망치
  const sack=(k,p)=>{const g=K.grp(0,0,0,p);const m=std(0xc79a62,.95),b=K.add(new T.SphereGeometry(.8,18,14),m,0,.72,0,g);b.scale.set(1,.92,.9);K.add(new T.ConeGeometry(.34,.55,12),m,0,1.6,0,g).rotation.x=PI;K.add(new T.TorusGeometry(.2,.06,8,18),std(0xb5402c,.8),0,1.42,0,g).rotation.x=PI/2;g.scale.setScalar(k);return g};
  const sk=sack(1.15);const pol=K.car({color:0xf4f7fb});K.box(4.5,.3,1.86,std(0x2456b8,.4),0,.75,0,pol);const pr1=K.box(.4,.24,.6,new T.MeshStandardMaterial({color:0xff3b30,emissive:0xff2418}),-.2,1.95,-.36,pol),pb=K.box(.4,.24,.6,new T.MeshStandardMaterial({color:0x2f6bff,emissive:0x1f55ff}),-.2,1.95,.36,pol),g1=K.glow(0xff3a2a,7,-.2,2.4,-.4,pol),g2=K.glow(0x3a6bff,7,-.2,2.4,.4,pol);
  const row=[...Array(5)].map((_,i)=>{const d=K.doll({color:[0x59636e,0x6f5f55,0x4f6a62][i%3],k:1.15});const q=sack(.62,d);q.position.set(-.1,1.75,0);return d});
  const gv=K.grp(0,0,0),gh=K.grp(0,0,0,gv);{const h=K.cyl(1.0,1.0,3.0,std(0x8a4f28,.5),0,-1.5,0,gh,30);const b1=K.cyl(1.12,1.12,.35,br2,0,.75,0,gh,30),b2=K.cyl(1.12,1.12,.35,br2,0,-1.1,0,gh,30);const s=K.cyl(.24,.3,6,std(0xb87a48,.6),0,0,0,gh,16);s.rotation.z=-PI/2;}const gb=K.cyl(1.7,1.9,.6,std(0x8a4f28,.6),0,0,0,S,34);
  // 새 동전 반쪽: 겉은 구리, 속은 알루미늄
  const HF=K.grp(0,3.6,2.4),al=new T.MeshStandardMaterial({color:0xf2f6f9,roughness:.35,emissive:0x9aa8b2,emissiveIntensity:.35});const half=s=>{const g=K.grp(0,0,0,HF);const c=K.add(new T.CylinderGeometry(2.2,2.2,.95,48,1,false,PI/2,PI),cu,0,0,0,g);if(s<0)c.rotation.y=PI;const a=K.add(new T.PlaneGeometry(4.4,.95),std(0xc65f2c,.5,{side:T.DoubleSide,emissive:0x8a3410,emissiveIntensity:.4}),0,0,0,g),b=K.add(new T.PlaneGeometry(4.14,.66),new T.MeshStandardMaterial({color:0xf2f6f9,roughness:.35,emissive:0x9aa8b2,emissiveIntensity:.35,side:T.DoubleSide}),0,0,.012*s,g);a.castShadow=b.castShadow=false;return g};const hb=half(1),hf=half(-1);
  const nc=coin(K,'new',1.26),oc=coin(K,'old',1.6),n1=coin(K,'new',1.2),o1=coin(K,'one',1.147);
  const W=[2,1,2,1,2,1,2,1,2,1,2],pr=pair(K,L,X,W,1.3);
  const POS=[[0,-3.9,.9,-2.0,1.5],[X(0)-.1,-17.6,.4,-15.4,1.0,1.2],[L(2)-.2,-9.6,1.0,-6.9,1.5,1.2],[L(3)-.1,-9.6,.9,-2.9,.9,.8],[X(3)+.05,8.4,1.0,10.9,.2,1.3],[L(6)-.1,8.4,.6,10.2,1.4,.7],[X(6)+.05,-4.6,.6,4.8,.6,1.3],[X(8)+.05,-18,.3,-10.4,.4,1.2]];
  const cam=[[0,-4.4,4.6,14.5,-.4,3.6,-3],[X(0)-.6,-1.5,4.6,13.5,-.4,3.6,-3],[L(1)+1.5,-14.4,4.8,11.4,-14,2.9,-2.4],[X(1),-13.2,4.6,10.6,-13.6,2.8,-2.4],[L(2)+1.3,-6,6.0,16.5,-5.2,4.4,-2.6],[X(2),-3.4,5.4,14.5,-3.0,3.4,-2.6],[L(3)+.8,-6.2,4.6,10.8,-6.2,2.7,.4],[X(3)-.9,-6.0,4.5,10,-6.2,2.7,.4],[L(4)+2.2,11.2,4.2,12.2,12.0,2.6,-3],[X(4),11.6,3.9,11.2,12.2,2.6,-3],[L(5)+1.6,12.6,4.8,14.6,12.0,2.2,0],[L(5)+4.4,11.6,5,15,11.4,2.2,0],[X(5),12.4,4.8,14,13.0,2.2,0],[L(6)+.9,8.4,3.2,9.6,9.6,1.0,.6],[X(6)-.6,8.8,3.2,9.2,9.6,1.0,.6],[L(7)+1.3,.4,4.6,12,0,2.5,-3],[L(7)+3.2,.2,4.8,12,0,2.4,.6],[X(7),-.3,5.4,11.4,0,2.3,1.4],[L(8)+1,0,4.2,13,0,2.5,1],[X(8)-.9,.6,4.2,12.2,0,2.5,1],[L(9)+1.8,-14.6,4.8,11.6,-14,2.9,-2.4],[X(9),-14,4.6,10.8,-13.8,2.7,-2.4],[DUR,-13.2,4.4,9.4,-13.2,2.5,-2.4]];
  const PER=.95,SL=L(7)+1.75;
  return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),46);K.env('gray','dusk',.35,60,260,26,c[3],0,0);K.sun.position.set(c[3]+16,34,40);K.hud('','',0);K.note('',0);pr.go(POS,t,0);
    // 쿵쿵 찍는다
    const ph=((t+.35)%PER)/PER,dn=q=>q<.16?sm(0,.16,q):1-sm(.24,.8,q);let r=dn(ph),beat=clamp(1-ph*2.2)*(ph<.6?1:0);const sp=t>L(7)-.4&&t<X(8);if(sp){r=t<SL?sm(SL-.14,SL,t):1-sm(SL+.35,SL+1.3,t);beat=clamp(1-(t-SL)/.5)*(t>SL?1:0)}
    ram.position.y=2.4+4.3*(1-r)+(sp&&t>SL-.3&&t<SL+.4?.25:0);fw.rotation.x=t*2.2;const jy=beat*(Math.abs(c[3])<4?1:.0);C0.set(...c.slice(0,3));K.C.position.y+=.10*Math.sin(t*55)*jy*(t<X(0)+.3||sp?1:0);
    if(t<X(0)){const h=Math.abs(Math.sin(Math.min(1,ph*1.6)*PI))*.5;pr.a.position.y+=h;pr.b.position.y+=h}
    spark.forEach((g,i)=>{const a=i/12*6.283,k=clamp(((sp?(t-SL)/.55:(ph-.14)*1.6)));g.visible=k>0&&k<1;g.position.set(Math.cos(a)*(1.4+k*3),2.5+Math.sin(k*PI)*1.2,PZ+Math.sin(a)*(1.4+k*2));g.material.opacity=(1-k)*.9});
    cs.forEach((g,i)=>{const n=(t+.35)/PER+i,q=(n%7)/7;g.visible=!sp;const x=mix(2.2,13.6,q);g.position.set(x,2.18+(q<.12?1.2*Math.sin(q/.12*PI):0)-(x>13?(x-13)*3:0),PZ+.2)});
    // 저울: 십 원 하나와 만드는 값
    const a1=L(1)+1.6,inB=t>L(9)-.6,tilt0=[0,1,2,3].reduce((s,i)=>s+sm(a1+i*.55+.3,a1+i*.55+.5,t)*(i<3?1:.8),0),off=sm(L(2)+.1,L(2)+.9,t),tk=sm(L(9)+1.5,L(9)+2.6,t);const wt=inB?mix(3.8,1.8,tk):tilt0*(1-off);const tl=t<L(1)?0:(wt-1*(inB?.8:1))*.085*(1+.06*Math.sin(t*3));bm.rotation.z=-clamp(tl,-.12,.26);
    pan.forEach((g,i)=>{const s=i?1:-1;g.position.set(SX+s*5*Math.cos(bm.rotation.z),7.2+s*5*Math.sin(bm.rotation.z),SZ);g.rotation.z=.03*Math.sin(t*2+i)});
    show(lO,inB?0:back(L(1)+.3,L(1)+.8,t));lO.position.set(0,-2.72,0);lO.rotation.y=.3*Math.sin(t);show(lN,inB?1:0);lN.position.set(0,-2.95,0);lN.rotation.y=.3*Math.sin(t);
    const P1=pan[1].position,yy=i=>[0,.24,.48,.7][i];
    cst.forEach((g,i)=>{let k=1,x=P1.x,y=P1.y-3.7+yy(i),z=SZ,rx=-PI/2;const th=i==3?.8:1;
      if(!inB){const s=a1+i*.55,d=sm(s,s+.4,t);k=t>s?1:0;y+=5*(1-d*d)*(d<1?1:0);const f=L(2)+.35+i*.42,u=sm(f,f+1.0,t);if(u>0){x=mix(x,0,u);y=mix(y,13.2,u)+Math.sin(u*PI)*3.2;z=mix(z,PZ,u);rx=-PI/2+u*9;k=u<.98?1:0}}
      else if(i>1&&i<4){const j=i-2,u=sm(L(9)+1.4+j*.45,L(9)+2.4+j*.45,t);y+=u*6;x+=u*2*(j?1:-1);rx+=u*7;k=1-sm(.7,1,u)}
      g.visible=k>.01;g.scale.set(Math.max(.01,k),Math.max(.01,k),Math.max(.01,k)*(inB?(i==1?.8:1):th));g.position.set(x,y,z);g.rotation.x=rx});
    if(inB){cst[1].scale.z=1}
    K.lab('c',inB?(t>L(9)+2.2?'20원쯤 줄어든 값':''):'만드는 값 38원',P1.x,P1.y-1.9+(inB?-.4:0),SZ,inB?on(L(9)+2.2,X(10)+.6,t,.3):on(a1+2.3,X(1)+.2,t,.3));
    // 하나만 톡 나온다
    const o2=sm(L(2)+2.9,L(2)+3.7,t);if(t>L(2)+2.8&&t<L(3)-.1){oc.visible=true;oc.scale.setScalar(.8);oc.position.set(mix(0,-2.4,o2),2.6+1.6*o2+Math.sin(o2*PI)*1.6,mix(PZ,1.6,o2));oc.rotation.set(0,(t-L(2))*2.2,0)}
    else if(t>L(7)-.3&&t<SL){oc.visible=true;oc.scale.setScalar(1);oc.position.set(0,2.55+3*(1-sm(L(7)-.2,L(7)+.3,t)),PZ);oc.rotation.set(-PI/2+.35*(1-sm(SL-.6,SL-.1,t)),0,0)}else oc.visible=false;
    // 구리가 반도 넘는다
    const pk=back(L(3)-.05,L(3)+.5,t)*(1-sm(X(3)+.1,X(3)+.5,t)),op=sm(L(3)+1.0,L(3)+1.8,t);PG.visible=pk>.01;PG.scale.setScalar(Math.max(.01,pk));PG.rotation.y=.25*Math.sin(t*1.1);old3.visible=op<.05;sc.visible=sz.visible=op>=.05;const st=sm(L(3)+3.3,L(3)+3.6,t)+sm(L(3)+4.0,L(3)+4.3,t);sc.position.set(.35*op,.25*op+.35*st,.2*op);sc.scale.setScalar(1+.09*st);sz.position.set(-.55*op,-.35*op,0);sc.rotation.z=sz.rotation.z=-.4;pgl.material.opacity=.45*pk*op*(.6+.3*st);
    K.lab('u','구리',-5.2,6.6+.5*st,.8,on(L(3)+1.6,X(3)+.1,t,.3));
    // 용광로와 자루
    const hot=.55+.45*on(L(4)-.4,X(6),t,.8);fire(t,FX,2.6,FZ+3.2,.95*hot,.9);fgl.material.opacity=.55*hot+.08*Math.sin(t*13);fli.intensity=(90+90*hot)*(1+.06*Math.sin(t*17));
    if(t<L(5)+.35){sk.visible=t>X(3)-.1;sk.position.set(pr.b.position.x,pr.b.position.y+2.35,pr.b.position.z);sk.rotation.z=.1*Math.sin(t*6);if(t>L(4)+1.4&&t<L(5)){pr.b.position.z-=1.3*sm(L(4)+1.4,X(4),t);sk.position.z=pr.b.position.z}}else{const u=sm(L(5)+.35,L(5)+.75,t);sk.visible=t<L(7);sk.position.set(mix(11,12.6,u),mix(2.5,0,u*u),mix(-1.1,1.0,u));sk.rotation.z=-1.2*u}
    if(t>L(5)&&t<L(5)+1.2){pr.b.position.y+=1.1*Math.sin(sm(L(5),L(5)+.6,t)*PI)}
    if(t>L(5)-.1&&t<L(6)-.1){pr.a.position.x=8-1.0*sm(L(5),L(5)+.8,t);pr.b.position.x=11-2.2*sm(L(5)+.3,L(5)+1,t);pr.a.position.z=1.0-1.2*sm(L(5),L(5)+.8,t);pr.b.position.z=mix(-1.1,-.2,sm(L(5),L(5)+.8,t))}
    const cv=t-L(5)-.4,px=30-cv*5.4;pol.visible=cv>0&&px>-4&&t<L(6)+.2;pol.position.set(px,0,4.2);pol.rotation.y=PI;pol.wh.forEach(w=>w.rotation.y=-t*12);const fk=.5+.5*Math.sin(t*9);g1.material.opacity=fk;g2.material.opacity=1-fk;pr1.material.emissiveIntensity=.3+2.5*fk;pb.material.emissiveIntensity=.3+2.5*(1-fk);
    row.forEach((d,i)=>{const x=px+5+i*2.0;d.visible=pol.visible&&x<27;d.position.set(x,.2*Math.abs(Math.sin(t*7+i)),4.0);d.rotation.z=.06*Math.sin(t*7+i);d.rotation.y=PI});
    // 나무망치 쿵쿵
    const G0=X(5)-2.1,gk=back(G0-.3,G0+.15,t)*(1-sm(L(6)+.1,L(6)+.5,t));gv.visible=gb.visible=gk>.01;const hit=q=>sm(q-.22,q,t)*(1-sm(q+.12,q+.6,t));const h=Math.max(hit(G0+.75),hit(G0+1.55));gb.scale.setScalar(Math.max(.01,gk));gb.position.set(15.2,0,3.4);gv.scale.setScalar(Math.max(.01,gk));gv.position.set(20.2,1.9,3.4);gh.position.set(-5,0,0);gv.rotation.z=-.85*(1-h);
    if(t>L(6)&&t<X(6)+.1)pr.b.rotation.y=.8*Math.sin((t-L(6))*12);
    // 작아진 새 동전, 반으로 가른 속
    const n0=t>SL+.15&&t<SL+2.3,mv=sm(SL+.9,SL+1.7,t);nc.visible=n0;nc.position.set(0,2.62+1.4*mv,mix(PZ,2.4,mv));nc.rotation.set(-PI/2*(1-.75*mv),0,0);
    const hk=back(SL+2.2,SL+2.7,t)*(1-sm(X(7)+.1,X(7)+.45,t)),so=sm(SL+2.9,SL+3.6,t);HF.visible=hk>.01;HF.scale.setScalar(Math.max(.01,hk));hf.position.set(3.4*so,-.0,.9*so);hf.rotation.y=PI*.0-so*2.6;hb.position.set(-1.0*so,0,0);HF.rotation.x=.12;HF.rotation.y=.12*Math.sin(t);
    K.lab('al','속은 알루미늄',-1.6,4.7,2.9,on(SL+3.7,X(7)+.1,t,.25));
    // 일 원짜리와 나란히
    const ok=back(L(8)-.05,L(8)+.5,t)*(1-sm(X(8),X(8)+.4,t));[n1,o1].forEach((g,i)=>{show(g,ok);const u=((t-L(8)-1.0-i*.5)/1.5);const j=t>L(8)+1?Math.abs(Math.sin(u*PI)):0;g.position.set(i?1.5:-1.5,3.0+(u>0?j*1.5:0),2.2);g.rotation.set(0,(u>0?Math.sin(u*PI)*.5:0),0)});
    K.lab('n','새 10원',-1.5,4.6+Math.max(0,n1.position.y-3),2.2,on(L(8)+.4,X(8),t,.25)*(n1.position.y<3.9?1:.0)*0);K.lab('o','1원',1.5,4.5,2.2,0)}}
const C0=new T.Vector3();
export const cues=(L,X,DUR)=>{const o=[],P=.95,SL=L(7)+1.75;for(let i=1;i*P-.35+.13<L(1)+1;i++)o.push([i*P-.35+.13,'thud',.42,62,.35],...(i%2?[[i*P-.35+.45,'coin',.1]]:[]));for(let i=0;i<4;i++)o.push([L(1)+2+i*.55,'coin',.24],...(i%2?[]:[[L(2)+.35+i*.42,'whoosh',.12,.6,300,900]]));o.push([L(2)+2.85,'thud',.4,60,.4],[L(3),'pop',.25,420],[L(3)+1.1,'clang',.16],[L(3)+3.4,'pop',.2,520],[L(3)+4.1,'pop',.22,660],[L(4)+.6,'wind',.08,4,140,.6,.6],[L(4)+1.6,'whoosh',.14,1,100,420],[L(5)+.1,'horn',.14,170,.5],[L(5)+.4,'siren',.16,3.4],[L(5)+.75,'thud',.3,90,.3],[X(5)-2.1+.75,'thud',.55,85,.45],[X(5)-2.1+1.55,'thud',.55,80,.5],[L(6)+.3,'pop',.18,300],[SL-.3,'whoosh',.15,.3,200,700],[SL,'thud',.6,48,.7],[SL+1.0,'coin',.2],[SL+2.2,'pop',.25,480],[SL+3.4,'bell',.1,880,1.2],[L(8),'pop',.22,500],[L(8)+1,'coin',.18],[L(8)+2.5,'coin',.16],[L(9)+1.5,'whoosh',.14,.8,300,1000],[L(9)+2.6,'coin',.18],[L(10)+.2,'pop',.2,260],[X(10)+.2,'bell',.1,660,1.4]);return o};
