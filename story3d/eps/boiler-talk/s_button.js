import {T,sm,mix,path,back,clamp} from './lib.js';
// 낮의 거실. 벽만 한 온도조절기 앞에서 아내는 '외출'을 누르고 남편은 도로 끈다. 긴 고지서가 굴러 나오고, 밤사이 숫자가 20에서 22로 바뀐다
const PI=Math.PI,show=(g,k,s=1)=>{g.visible=k>.01;g.scale.setScalar(Math.max(.01,k)*s)};
const on=(a,b,t,w=.35)=>sm(a,a+w,t)*(1-sm(b-w,b,t)),pop=(a,b,t)=>back(a,a+.5,t)*(1-sm(b-.35,b,t));
// 부부: 아내 분홍(쪽머리), 남편 파랑에 모자. 말하는 쪽이 통통 뛴다
const pair=(K,L,X,W,k=1)=>{const a=K.doll({color:0xe0567a,k}),b=K.doll({color:0x3f77c9,hat:0x274a86,k});K.add(new T.SphereGeometry(.17,12,10),K.std(0x3a2a26,.7),0,1.74,-.2,a);K.add(new T.SphereGeometry(.31,18,12,0,6.3,0,1.5),K.std(0x3a2a26,.7),0,1.54,-.02,a);
  const hop=(w,t)=>{for(let i=0;i<W.length;i++)if(W[i]==w&&t>L(i)&&t<X(i))return Math.abs(Math.sin((t-L(i))*6.5))*.15*sm(L(i),L(i)+.2,t)*(1-sm(X(i)-.25,X(i),t));return 0};
  // 자리: [시각, 아내 x,z, 남편 x,z, 걸리는 초]. 다음 자리로 콩콩 뛰어간다
  const go=(P,t,y=0)=>{let i=0;while(i<P.length-1&&t>=P[i+1][0])i++;const A=P[Math.max(0,i-1)],B=P[i],u=i?sm(B[0],B[0]+(B[5]||.9),t):1,f=(x0,z0,x1,z1)=>{const d=Math.hypot(x1-x0,z1-z0);return d>.3&&u>0&&u<1?Math.abs(Math.sin(u*PI*Math.max(2,Math.round(d/2))))*.45:0};
    a.position.set(mix(A[1],B[1],u),y+f(A[1],A[2],B[1],B[2])+hop(1,t)*k,mix(A[2],B[2],u));b.position.set(mix(A[3],B[3],u),y+f(A[3],A[4],B[3],B[4])+hop(2,t)*k,mix(A[4],B[4],u));a.rotation.set(0,0,hop(1,t)*.5);b.rotation.set(0,0,-hop(2,t)*.5)};
  return{a,b,go,hop}};
// 벽에 거는 커다란 온도조절기: 숫자, 위아래 단추, 둥근 '외출' 단추
const thermo=(K,p)=>{const g=K.grp(0,0,0,p||K.S);K.rbox(5.6,3.5,.36,.16,K.std(0xf6f5ee,.5),0,0,0,g);K.rbox(5.76,3.66,.2,.1,K.std(0xb9c4c8,.6),0,-.08,-.12,g);K.rbox(2.6,1.62,.1,.05,K.std(0x15262e,.35),-1.35,1.55,.16,g);g.n={};
  for(const v of[19,20,21,22]){const s=K.sign(v+'도',2.36,1.36,'#15262e','#9dffb8',240);s.position.set(-1.35,2.36,.225);g.add(s);g.n[v]=s}g.num=v=>{for(const k in g.n)g.n[k].visible=k==v};
  g.ar=[1,-1].map((s,i)=>{const m=K.std(i?0x4f9be0:0xf0653a,.5,{emissive:i?0x1c4f86:0x8a2a10,emissiveIntensity:.3}),q=K.add(new T.CylinderGeometry(.42,.42,.16,3),m,-1.95+i*1.2,.82,.24,g);q.rotation.set(PI/2,s>0?PI:0,0);q.m=m;return q});
  const b=g.btn=K.grp(1.45,1.75,.18,g),rm=K.std(0xaab6bb,.5);const r=K.add(new T.TorusGeometry(1.14,.1,10,44),rm,0,0,.02,b);g.cap=K.grp(0,0,0,b);g.bm=new T.MeshStandardMaterial({color:0xffffff,roughness:.45,emissive:0xff6a1a,emissiveIntensity:0});const c=K.add(new T.CylinderGeometry(1.04,1.08,.5,40),g.bm,0,0,.2,g.cap);c.rotation.x=PI/2;
  const tx=K.tex(512,512,(x,w,h)=>{x.fillStyle='#fffdf6';x.fillRect(0,0,w,h);x.strokeStyle='#d8452f';x.lineWidth=16;x.beginPath();x.arc(256,256,226,0,7);x.stroke();x.fillStyle='#c5321c';x.textAlign='center';x.textBaseline='middle';x.font='800 190px P';x.fillText('외출',256,272)});g.fm=new T.MeshStandardMaterial({map:tx,roughness:.5,emissiveMap:tx,emissive:0xff8a2a,emissiveIntensity:0});const f=K.add(new T.CircleGeometry(1.02,44),g.fm,0,0,.452,g.cap);f.castShadow=false;g.gl=K.glow(0xff8a2a,4.6,0,0,.6,b,0);
  g.on=(k,push=0)=>{g.cap.position.z=-.3*push;g.fm.emissiveIntensity=.75*k;g.bm.emissiveIntensity=.7*k;g.gl.material.opacity=.55*k};g.num(20);g.on(0);return g};
// 보일러: 하얀 통에 둥근 불 창, 밑으로 구리 관
const boiler=(K,p)=>{const g=K.grp(0,0,0,p||K.S);K.rbox(3.2,4.4,1.7,.2,K.std(0xf4f6f8,.4),0,0,0,g);K.rbox(3.3,.34,1.8,.1,K.std(0x9fb0ba,.5),0,3.5,0,g);const cu=K.std(0xc77a3f,.35,{metalness:.45,emissive:0x4a2208,emissiveIntensity:.4});for(const x of[-.8,.8])K.cyl(.2,.2,1.6,cu,x,-1.6,.1,g,14);K.cyl(.32,.32,1.8,K.std(0xc9d2d8,.4,{metalness:.4}),0,4.3,-.1,g,16);
  const w=K.add(new T.CylinderGeometry(1.02,1.02,.12,36),K.std(0x2a1a18,.6),0,1.95,.85,g);w.rotation.x=PI/2;const r=K.add(new T.TorusGeometry(1.02,.12,10,40),K.std(0x8d9aa3,.4,{metalness:.4}),0,1.95,.9,g);
  g.fl=[[0,1.5,.46,0xff7a22],[-.42,1.0,.32,0xff8f2a],[.42,1.05,.32,0xff8f2a],[0,.86,.26,0xffe07a],[-.2,.6,.18,0xffe07a],[.24,.62,.18,0xffe07a]].map(([x,h,rr,c],i)=>{const m=new T.Mesh(new T.ConeGeometry(rr,h,14),new T.MeshBasicMaterial({color:c}));m.geometry.translate(0,h/2,0);m.position.set(x,1.12,.95+(i>2?.06:0));g.add(m);return m});g.gl=K.glow(0xff7a2a,5,0,1.9,1.2,g,0);
  g.fire=(t,k)=>{g.fl.forEach((m,i)=>{m.visible=k>.02;m.scale.set(.6+.4*Math.min(1,k),Math.max(.01,k*(.82+.2*Math.sin(t*13+i*2.1))),.4)});g.gl.material.opacity=.6*Math.min(1,k)*(.9+.1*Math.sin(t*17))};return g};
// 금화 한 줄
const stack=(K,n,p)=>{const g=K.grp(0,0,0,p||K.S);g.c=[...Array(n)].map((_,i)=>{const m=K.add(new T.CylinderGeometry(.62,.62,.2,26),K.coinM,.05*Math.sin(i*2.3),.1+i*.22,.05*Math.cos(i*3.1),g);return m});return g};
export default function(K,L,X,DUR){const {S,R}=K;
  const st=K.stage('room',{sky:[[0,'day'],[L(8)+1.3,'night',1.1],[L(8)+4.6,'gold',1.2],[L(9)+.6,'day',1.5]],w:19,d:13,h:7,wall:'#d5e8e2'});
  const TX=-1.6,TZ=-6.1,th=thermo(K);th.position.set(TX,1.35,TZ);th.scale.setScalar(1.12);
  const BX=-7.2,bo=boiler(K);bo.position.set(BX,1.75,-5.45);bo.scale.setScalar(.88);
  // 보일러가 나이를 먹으면 흰 눈썹과 수염
  const old=K.grp(0,0,1.0,bo),wh=K.std(0xffffff,.95);for(const s of[-1,1]){const e=K.add(new T.CapsuleGeometry(.14,.62,6,10),wh,s*.62,3.18,.12,old);e.rotation.z=PI/2-s*.35}for(let i=0;i<9;i++){const e=K.add(new T.ConeGeometry(.24,1.5-Math.abs(i-4)*.2,8),wh,(i-4)*.27,.35-(4-Math.abs(i-4))*.1,.12+.04*(i%2),old);e.rotation.x=PI}for(const s of[-1,1]){const e=K.add(new T.CapsuleGeometry(.17,.6,6,10),wh,s*.42,.98,.25,old);e.rotation.z=PI/2+s*.3}
  // 소파, 화분, 깔개
  const sf=K.grp(6.3,0,-4.6),fb=K.std(0x3f8f86,.9);K.rbox(5.4,1.0,2.2,.25,fb,0,.2,0,sf);K.rbox(5.4,1.5,.7,.25,fb,0,.6,-.95,sf);for(const s of[-1,1])K.rbox(.8,1.5,2.3,.25,fb,s*2.75,.2,0,sf);K.rbox(1.2,1.0,.4,.15,K.std(0xf2b63c,.9),-1.5,1.15,-.3,sf);K.rbox(1.2,1.0,.4,.15,K.std(0xe8795a,.9),1.4,1.15,-.3,sf);
  K.cyl(.55,.42,.9,0xc46a42,8.6,0,-1.6,S,18);for(let i=0;i<9;i++){const q=K.add(new T.SphereGeometry(.42,10,8),K.std(0x3f9a56,.8),8.6+Math.cos(i*2.4)*.45,1.5+i*.24,-1.6+Math.sin(i*2.4)*.45);q.scale.set(.6,1.5,.6);q.rotation.z=Math.cos(i*2.4)*.7}
  const rug=K.cyl(4.6,4.6,.05,K.std(0xf0cfa0,1),1.6,.0,1.2,S,48);K.cyl(4.0,4.0,.02,K.std(0xe7b478,1),1.6,.05,1.2,S,48);
  // 돼지저금통과 금화
  const pig=K.grp(3.2,0,-1.4),pm=K.std(0xf58aa6,.4);const bd=K.add(new T.SphereGeometry(1,26,20),pm,0,1.15,0,pig);bd.scale.set(1.2,.95,.95);for(const x of[-.6,.6])for(const z of[-.45,.45])K.cyl(.2,.18,.5,pm,x,0,z,pig,12);const sn=K.add(new T.CylinderGeometry(.36,.4,.3,20),K.std(0xf06f90,.4),-1.2,1.15,0,pig);sn.rotation.z=PI/2;for(const s of[-1,1]){const e=K.add(new T.ConeGeometry(.24,.45,10),pm,-.6,2.05,s*.45,pig);e.rotation.x=s*.4;K.add(new T.SphereGeometry(.08,8,8),K.std(0x2a1a1a,.4),-1.0,1.5,s*.36,pig)}K.box(.6,.05,.14,K.std(0x7a2a44),.1,2.08,0,pig);pig.rotation.y=.9;
  const co=[...Array(16)].map(()=>K.add(new T.CylinderGeometry(.34,.34,.1,20),K.coinM));
  // 고지서 두루마리
  const PL=10.5,PW=3.9,pt=K.tex(700,1884,(x,w,h)=>{x.fillStyle='#fffdf5';x.fillRect(0,0,w,h);x.fillStyle='#d8452f';x.fillRect(0,0,w,190);x.fillStyle='#fff';x.textAlign='center';x.font='800 108px P';x.fillText('난방비 고지서',w/2,132);x.textAlign='left';for(let i=0;i<13;i++){const y=250+i*100;x.fillStyle=i%2?'#fff3df':'#fffdf5';x.fillRect(0,y-16,w,100);x.fillStyle='#59636e';x.font='800 54px P';x.fillText(['난방','더운물','난방','난방'][i%4],50,y+54);x.fillStyle='#c9ced4';x.fillRect(250,y+18,120+i*24,34);x.fillStyle='#d8452f';for(let q=0;q<3;q++)x.fillRect(540+q*42,y+18,32,34)}x.strokeStyle='#d8261c';x.lineWidth=20;x.beginPath();x.arc(w/2,1700,140,0,7);x.stroke();x.fillStyle='#d8261c';x.textAlign='center';x.font='800 104px P';x.fillText('많다',w/2,1738)});
  const pg=new T.PlaneGeometry(PW,PL);pg.rotateX(-PI/2);pg.translate(0,0,PL/2);const pap=K.add(pg,new T.MeshStandardMaterial({map:pt,roughness:.9,side:T.DoubleSide}),1.6,.1,-5.6);const rol=K.add(new T.CylinderGeometry(1,1,PW+.1,30),K.std(0xfffaf0,.9),0,0,0);rol.rotation.z=PI/2;
  // 창밖의 밤, 달과 해
  const nb=new T.MeshBasicMaterial({color:0x0d1a44,transparent:true,opacity:0});const nw=K.add(new T.PlaneGeometry(3,2.2),nb,19*.24,2.6,-6.31);nw.castShadow=false;const mo=K.add(new T.CircleGeometry(.36,26),new T.MeshBasicMaterial({color:0xfff2c0,transparent:true}),0,0,-6.29),su=K.add(new T.CircleGeometry(.46,26),new T.MeshBasicMaterial({color:0xffb03a,transparent:true}),0,0,-6.29);for(const m of[mo,su])m.castShadow=false;
  // 방바닥 뚜껑
  const HX=1.6,HZ=1.8,hg=K.grp(HX,0,HZ);const hole=K.add(new T.PlaneGeometry(4.4,3),new T.MeshBasicMaterial({color:0xff7a22}),0,.1,0,hg);hole.rotation.x=-PI/2;const h2=K.add(new T.PlaneGeometry(3.6,2.3),new T.MeshBasicMaterial({color:0xffd27a}),0,.11,0,hg);h2.rotation.x=-PI/2;const lid=K.grp(0,.08,-1.5,hg);K.box(4.5,.16,3.1,K.std(0x9a6a30,.8),0,0,1.55,lid);const hgl=K.glow(0xff8a2a,11,HX,1.2,HZ,S,0),hl=new T.PointLight(0xff8030,0,16,1.4);hl.position.set(HX,1.4,HZ);S.add(hl);const stm=K.smoke(12,{color:0xffe2c0});
  const pr=pair(K,L,X,[2,1,2,1,2,1,2,1,1,2,2],1.25);const BXx=TX+1.45*1.12;
  const POS=[[0,BXx-1.7,-4.6,BXx+2.3,-4.4],[L(1),BXx-2.4,-3.6,4.6,-3.2,.7],[L(2)-.1,1.2,-2.9,-4.6,-3.2,.9],[L(3)-.1,-2.6,-2.6,5.2,-1.2,.8],[L(4)+.1,-2.2,-1.2,1.7,.6,.8],[L(5)-.1,-4.2,-4.6,1.9,-3.2,.8],[L(7)-.2,.5,2.4,2.9,2.4,.9],[L(8)+.1,-3.4,-2.6,2.7,-2.2,.9],[L(9)-.1,-4.9,-3.4,7.0,-1.8,1.2],[L(10)-.1,-1.0,.6,4.2,.4,.9]];
  const cam=[[0,2.2,2.9,1.6,.1,2.45,-6.1],[2.6,1.0,2.8,2.2,.0,2.2,-6.1],[X(0),-.4,3.0,3.2,-.1,1.9,-6.1],[L(1)+1.2,2.4,3.6,5.6,1.2,2.0,-4],[X(1),1.4,3.4,5.8,.4,1.9,-4],[L(2)+.9,-4.2,3.2,4.4,-5.2,2.6,-5],[X(2),-3.4,3.3,5.0,-4.4,2.4,-5],[L(3)+1.6,1.6,7.4,10.8,1.5,.2,-.8],[L(4)+.6,2.2,7.9,11.4,1.5,-.2,.2],[X(4),2.6,6.6,10.4,1.5,.2,-.6],[L(5)+.6,-3.0,3.6,1.7,-2.4,2.7,-6],[X(6),-1.4,3.7,2.6,-1.0,2.5,-6],[L(7)+.7,1.7,2.7,9.6,1.7,1.35,2],[X(7),1.7,2.9,10.2,1.6,1.5,2],[L(8)+1.6,.7,3.6,5.6,.5,2.3,-6.1],[X(8),-.6,3.5,4.0,-.9,2.3,-6.1],[L(9)+.9,-5.0,3.3,1.6,-7.0,3.0,-5.4],[X(9),-5.6,3.3,.9,-7.1,3.1,-5.4],[L(10)+.7,1.4,5.0,9.8,1.5,.9,1.0],[DUR,1.6,4.0,7.4,1.6,.2,1.6]];
  // 번갈아 누르고 끈다: [시각, 누가, 켜짐]
  const HIT=[[.42,1,1],[1.25,2,0],[2.05,1,1],[2.9,2,0],[3.75,1,1],[4.6,2,0]];
  return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),46);st.up(t);K.hud('','',0);K.note('',0);pr.go(POS,t,.05);
    // 단추 쟁탈전
    let k=0,push=0;HIT.forEach(([h,w,v])=>{if(t>=h)k=v;push=Math.max(push,1-Math.min(1,Math.abs(t-h)/.16));const d=w==1?pr.a:pr.b,j=clamp((t-h+.42)/.84);if(j>0&&j<1&&t<L(1)){const s=Math.sin(j*PI),x0=w==1?BXx-1.7:BXx+2.3,z0=w==1?-4.6:-4.4;d.position.set(mix(x0,BXx+(w==1?-.25:.25),s),.05+1.75*s,mix(z0,-5.35,s));d.rotation.z=(w==1?-.5:.5)*s}});
    if(t>L(1)){k=sm(L(1)+.2,L(1)+.3,t)*(1-sm(L(2)+.2,L(2)+.4,t));push=0}th.on(k,push);
    // 금화가 저금통으로, 다시 보일러로
    show(pig,pop(L(1)-.05,L(3)-.2,t),1.05);pig.position.y=.06+.14*Math.abs(Math.sin(t*9))*on(L(1)+.8,X(1)+.2,t);
    co.forEach((m,i)=>{const a=L(1)+.2+i*.1,u=sm(a,a+.8,t),b=L(2)+.35+i*.075,v=sm(b,b+.75,t);m.visible=(u>0&&u<1)||(v>0&&v<1);if(v>0)m.position.set(mix(3.2,BX,v),mix(2.3,3.4,v)+Math.sin(v*PI)*1.8,mix(-1.4,-4.4,v));else m.position.set(mix(BXx,3.25,u),mix(3.2,2.3,u)+Math.sin(u*PI)*1.6,mix(-5.4,-1.4,u));m.rotation.set(t*8+i,0,t*6+i)});
    const big=sm(L(2)+.5,L(2)+1.1,t)*(1-sm(L(3)-.2,L(3)+.5,t));bo.fire(t,.45+.75*big+.35*on(L(8)+2,L(9),t));bo.scale.set(.88*(1+.05*big*Math.sin(t*16)),.88*(1+.06*big*Math.sin(t*16+1)),.88);
    // 고지서
    const u=sm(L(3)+.45,L(4)+.5,t),out=sm(L(6)+.6,L(7)-.1,t),kk=Math.max(.001,u);pap.visible=u>0&&out<.99;pap.scale.z=kk;pt.repeat.y=kk;pt.offset.y=1-kk;const dr=sm(L(3),L(3)+.45,t),rr=mix(.82,.2,u);rol.visible=dr>0&&out<.99;rol.scale.set(rr,1,rr);rol.position.set(1.6+out*14,mix(6.5,.1+rr,dr*dr),-5.6+PL*u);rol.rotation.x=-u*24;pap.position.x=1.6+out*14;
    // 아침마다 22도
    let n=20;if(t>L(5)+.5&&t<L(6)+.2)n=20+Math.min(2,((t-L(5)-.5)/.45)|0);if(t>L(8)+3.3)n=t>L(8)+3.9?22:21;if(t>L(10))n=22;th.num(n);const nb2=on(L(8)+3.0,L(9)+.2,t,.4);th.ar[0].m.emissiveIntensity=.3+1.6*Math.max(on(L(5)+.3,L(6)+.2,t)*(.5+.5*Math.sin(t*14)),nb2);
    const ng=sm(L(8)+1.2,L(8)+2,t)*(1-sm(L(8)+4.6,L(8)+5.6,t));nb.opacity=ng;const q=sm(L(8)+1.4,L(8)+4.6,t);mo.position.set(4.56-1.3+2.6*q,2.2+Math.sin(q*PI)*1.0,-6.29);mo.material.opacity=ng;const s2=sm(L(8)+4.4,L(9)+.8,t);su.position.set(4.56,1.4+1.5*s2,-6.29);su.material.opacity=s2;su.visible=s2>.02;
    show(old,back(L(9)+.7,L(9)+1.3,t));old.rotation.z=.04*Math.sin(t*3);
    pr.b.rotation.y=on(L(6),X(6),t,.2)*Math.sin((t-L(6))*13)*.8;if(t>L(9)&&t<L(10)-.1){pr.b.rotation.y=2.4;pr.b.position.y+=.05*Math.sin(t*4)}
    // 뚜껑이 열리고 뛰어든다
    const o=sm(L(10)+.3,L(10)+1.1,t);hg.visible=t>L(10)-.2;lid.rotation.x=-1.95*o;hgl.material.opacity=.32*o;hl.intensity=12*o;stm(t,HX,.2,HZ,{rise:5,size:2.6,wind:0,spread:.8,speed:.45,a:.3*o});
    [[pr.a,X(10)-.25,-1.0,.6],[pr.b,X(10)+.1,4.2,.4]].forEach(([d,a,x,z],i)=>{const v=clamp((t-a)/.85);if(v>0){d.position.set(mix(x,HX+(i?.7:-.7),v),.05+Math.sin(v*PI*.92)*2.3-3.6*v*v*v,mix(z,HZ,v));d.visible=v<.97;d.rotation.x=.5*v}else d.visible=true})}}
export const cues=(L,X,DUR)=>[[.42,'pop',.4,520],[.42,'whoosh',.15,.4,200,700],[1.25,'pop',.4,300],[2.05,'pop',.4,560],[2.9,'pop',.35,320],[3.75,'pop',.35,580],[4.6,'pop',.35,340],...[...Array(8)].map((_,i)=>[L(1)+.9+i*.2,'coin',.18]),[L(2)+.5,'whoosh',.3,1.2,90,420],...[...Array(5)].map((_,i)=>[L(2)+1+i*.16,'coin',.12]),[L(3)+.44,'thud',.35,80,.4],[L(3)+.5,'whoosh',.22,1.6,140,600],[L(4)+.8,'pop',.2,300],[L(5)+.95,'beep',.14,780],[L(5)+1.4,'beep',.14,880],[L(6)+.7,'whoosh',.16,.6,300,900],[L(7)+.2,'bell',.14,660,1.2],[L(8)+1.5,'bell',.12,392,2],[L(8)+3.3,'beep',.16,780],[L(8)+3.9,'beep',.18,880],[L(9)+.7,'pop',.35,240],[L(9)+.9,'horn',.1,150,.8],[L(10)+.3,'clang',.18],[L(10)+.5,'whoosh',.2,1,100,500],[X(10)-.2,'pop',.25,400],[X(10)+.15,'pop',.25,340]];
