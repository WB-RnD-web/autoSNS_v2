import {sm,mix,path,back,clamp} from './lib.js';
export default function(K,L,X,DUR){const {T,R,S,C}=K;
  const V3=T.Vector3,o3=new T.Object3D();
  const fy=x=>-1.1-x*2.2/24;
  const bz=(a,b,c,d,u)=>{const v=1-u;return v*v*v*a+3*v*v*u*b+3*v*u*u*c+u*u*u*d};
  const top=u=>[bz(-23,-15,15,23,u),bz(4,19.5,20,-3.6,u)];
  const ext=(s,m,z=-6,d=10)=>{const q=K.add(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:40}),m,0,0,z,S);q.receiveShadow=true;return q};
  const poly=p=>{const s=new T.Shape();p.forEach((q,i)=>i?s.lineTo(...q):s.moveTo(...q));return s};
  const lit=(c,e=.3)=>K.std(c,.85,{emissive:c,emissiveIntensity:e});
  // 잘린 언덕: 흙, 돌벽, 진흙, 잔디
  ext(poly([[-90,-24],[90,-24],[90,-3.6],[-13.5,-3.6],[-13.5,4],[-90,4]]),lit(0x7a5436,.2));
  const sw=new T.Shape();sw.moveTo(-13.5,-3.6);sw.lineTo(-13.5,5);sw.quadraticCurveTo(0,17,13.5,5);sw.lineTo(13.5,-3.6);sw.lineTo(12,-3.6);sw.lineTo(12,5);sw.quadraticCurveTo(0,13.4,-12,5);sw.lineTo(-12,-3.6);
  ext(sw,lit(0x9a9da3,.22));
  const cl=new T.Shape();cl.moveTo(-18.5,4);cl.bezierCurveTo(-13,17,13,17.5,18.5,-3.6);cl.lineTo(13.5,-3.6);cl.lineTo(13.5,5);cl.quadraticCurveTo(0,17,-13.5,5);cl.lineTo(-13.5,4);
  ext(cl,lit(0xc99546,.25));
  const gr=new T.Shape();gr.moveTo(-23,4);gr.bezierCurveTo(-15,19.5,15,20,23,-3.6);gr.lineTo(18.5,-3.6);gr.bezierCurveTo(13,17.5,-13,17,-18.5,4);
  const gm=lit(0x8f9a6a,.22);ext(gr,gm);
  ext(poly([[-12,-3.6],[12,-3.6],[12,-3.15],[-12,-.95]]),lit(0x666a72,.2));
  for(let i=0;i<24;i++){const u=(i+.5)/24,x=mix(-12,12,u),y=5+2*u*(1-u)*8.4;K.box(.08,1.5,.1,0x5c5f66,x,y+.15,4.02,S).rotation.z=Math.atan((1-2*u)*.7)}
  // 뒷벽
  const wt=K.tex(256,256,(x,w,h)=>{x.fillStyle='#6d6a66';x.fillRect(0,0,w,h);for(let j=0;j<6;j++)for(let i=-1;i<4;i++){const v=150+R()*45|0;x.fillStyle=`rgb(${v+14},${v+6},${v-8})`;x.fillRect(i*85+(j%2)*42+3,j*43+3,79,37)}});
  wt.wrapS=wt.wrapT=T.RepeatWrapping;wt.repeat.set(1/9,1/9);
  const bw=new T.Shape();bw.moveTo(-12,-3.4);bw.lineTo(-12,5);bw.quadraticCurveTo(0,13.4,12,5);bw.lineTo(12,-3.4);
  K.add(new T.ShapeGeometry(bw,30),new T.MeshStandardMaterial({map:wt,emissive:0xffffff,emissiveMap:wt,emissiveIntensity:.3}),0,0,-5.9,S);
  for(const x of[-7,0,7]){K.box(1.8,.35,.3,0x2a2826,x,x?7.5:8.3,-5.7,S);K.glow(0xfff2c8,3.5,x,x?7.4:8.2,-5.2,S,.6)}
  for(const x of[-9.5,9.5]){K.box(.5,.7,.3,lit(0xffd27a,1.2),x,3.4,-5.7,S);K.glow(0xffc060,5,x,3.7,-5.3,S,.8)}
  for(const x of[-7,0,7]){const p=new T.PointLight(0xffc98a,30,20,1.4);p.position.set(x,5.5,1);S.add(p)}
  // 비탈 바닥과 가운데 물길
  const F=K.grp(0,-1.1,0);F.rotation.z=-Math.atan(2.2/24);
  const ft=K.tex(512,128,(x,w,h)=>{x.fillStyle='#57544f';x.fillRect(0,0,w,h);for(let j=0;j<3;j++)for(let i=0;i<9;i++){const v=140+R()*50|0;x.fillStyle=`rgb(${v+8},${v+4},${v-4})`;x.fillRect(i*60+(j%2)*28+2,j*43+2,55,39)}});
  const fm=new T.MeshStandardMaterial({map:ft,emissive:0xffffff,emissiveMap:ft,emissiveIntensity:.22});
  K.box(24.2,.9,4.6,fm,0,-.9,-3.6,F);K.box(24.2,.9,2.8,fm,0,-.9,2.65,F);
  K.box(24.2,.4,2.6,0x34363c,0,-.9,0,F);
  for(const z of[-1.35,1.3])K.box(24.2,.08,.14,lit(0xe8e2d0,.4),0,-.04,z,F);
  const wm=new T.MeshStandardMaterial({color:0x4fc4ff,emissive:0x1590ff,emissiveIntensity:.3,roughness:.2});
  const water=K.box(24.2,.12,2.5,wm,0,-.5,0,F);
  const spark=K.inst(new T.SphereGeometry(.13,8,6),new T.MeshBasicMaterial({color:0xe8fbff}),30,()=>{},F);
  const wg=[...Array(7)].map((_,i)=>K.glow(0x35b4ff,4.2,-10.5+i*3.5,0,0,F,0));
  const level=K.box(23,.12,.12,new T.MeshBasicMaterial({color:0xff5a3a}),0,fy(-12),4.3,S);
  // 물 빠지는 길(자른 면)과 바깥 풀밭
  const seg=(x1,y1,x2,y2,h,m,z)=>{const q=K.add(new T.BoxGeometry(Math.hypot(x2-x1,y2-y1),h,.1),m,(x1+x2)/2,(y1+y2)/2,z,S);q.rotation.z=Math.atan2(y2-y1,x2-x1);return q};
  const y12=fy(12)-.35;seg(12,y12,23.6,-3.3,1.2,lit(0x33302e,.1),4.08);seg(12,y12-.2,23.6,-3.5,.45,wm,4.16);
  seg(12,y12+.7,23.6,-2.6,.25,lit(0xb6b2aa),4.18);
  const meadow=lit(0x6fae45,.2),leftG=lit(0x8f9a6a,.2);
  K.box(67,.4,64,meadow,56.5,-3.6,-28,S);K.box(46,.4,60,meadow,0,-4,-36,S);K.box(67,.4,64,leftG,-56.5,4,-28,S);
  const pud=K.add(new T.CircleGeometry(2,30),wm,26,-3.17,2,S);pud.rotation.x=-Math.PI/2;
  const flw=[...Array(14)].map((_,i)=>{const a=i*.45,g=K.grp(26+Math.cos(a*1.1)*(2.6+i%3*.5),-3.2,1+Math.sin(a*1.1)*2.4);K.cyl(.06,.06,.8,0x3f8a2e,0,0,0,g,6);K.add(new T.SphereGeometry(.28,8,6),lit([0xffd23a,0xff7aa8,0xffffff][i%3],.4),0,.9,0,g);return g});
  K.hills(14,120,190,18,38,0x6f9a6a);K.clouds(9,120,44,14,9,.8);
  K.round(34,i=>i<17?[-30-R()*45,-10-R()*40,1.3+R(),4.4]:[31+R()*45,-10-R()*40,1.3+R(),-3.2],[0x4e8f3c,0x67a344]);
  const sun=K.grp(-23,22,-22);K.add(new T.SphereGeometry(2.6,24,16),new T.MeshBasicMaterial({color:0xffdf4a,fog:false}),0,0,0,sun);const sg=K.glow(0xffc83a,17,0,0,0,sun,.8);
  // 언덕 위 눈과 풀
  const SP=[...Array(260)].map((_,i)=>{if(i<170){const p=top(.03+R()*.94);return[p[0],p[1],-5.6+R()*9.2,.6+R()*.8]}const l=i<215;return[l?-24-R()*25:25+R()*22,l?4.4:-3.2,-12+R()*15,1+R()]});
  const snow=K.inst(new T.SphereGeometry(1,10,6),lit(0xffffff,.45),SP.length,()=>{});
  const GP=[...Array(500)].map(()=>{const p=top(.02+R()*.96);return[p[0],p[1],-5.7+R()*9.5,.6+R()*.7,R()-.5]});
  const blades=K.inst(new T.ConeGeometry(.16,1,5),lit(0x55c03a,.35),GP.length,()=>{});
  // 얼음, 짚, 왕겨
  function dm0(){return new T.MeshStandardMaterial({color:0x49bdf5,emissive:0x167fd0,emissiveIntensity:.6,roughness:.1})}
  const G=K.grp(0,0,0,F);
  const ig=new T.BoxGeometry(3.25,1.25,2.3),eg=new T.EdgesGeometry(ig);
  const im=new T.MeshStandardMaterial({color:0xbfeaff,emissive:0x3f93c4,emissiveIntensity:.45,roughness:.12,metalness:.1});
  const em=new T.LineBasicMaterial({color:0xffffff});
  const ice=[];for(let j=0;j<3;j++)for(const z of[-2.2,1.2])for(let i=0;i<5;i++){const g=K.grp(0,0,0,G);K.add(ig,im,0,.625,0,g);g.add(new T.LineSegments(eg,em));g.children[1].position.y=.625;K.box(.12,.7,.04,lit(0xffffff,.8),-1.1,.3,1.17,g).rotation.z=-.5;ice.push({g,x:(i-2)*3.7,z,j})}
  const st=K.tex(256,64,(x,w,h)=>{x.fillStyle='#c99a35';x.fillRect(0,0,w,h);x.lineWidth=2;for(let i=0;i<420;i++){x.strokeStyle=['#ffe27a','#f2c654','#9a7224','#fff0a8'][i%4];const a=R()*w,b=R()*h;x.beginPath();x.moveTo(a,b);x.lineTo(a+14+R()*16,b+R()*10-5);x.stroke()}});
  const sm_=new T.MeshStandardMaterial({map:st,emissive:0xffffff,emissiveMap:st,emissiveIntensity:.35,roughness:1});
  const flat=[0,1,2].map(()=>K.box(18.3,.22,5.75,sm_,0,0,-.5,G));
  const vert=[];for(let j=0;j<3;j++)for(let i=0;i<4;i++)vert.push({m:K.box(.42,1.25,5.75,sm_,(i-1.5)*3.7,0,-.5,G),j});
  const CH=[...Array(520)].map((_,i)=>{const j=i%3,v=i%4==0;return[v?((i>>2)%4-1.5)*3.7+(R()-.5)*.45:(R()-.5)*18.3,j*1.47+(v?.3+R()*1.1:.1+(R()-.5)*.25),2.45+R()*.25,R(),R()*6]});
  const chaff=K.inst(new T.SphereGeometry(.1,6,4),lit(0xc48a3c,.35),CH.length,()=>{},G);
  const Q=K.grp(0,0,0,G);K.rbox(19.2,.6,6.1,.25,sm_,0,0,-.5,Q);
  for(const x of[-9.5,9.5])K.rbox(.5,3,6,.2,sm_,x,-2.6,-.5,Q);
  const flaps=[...Array(13)].map((_,i)=>K.rbox(1.35,.6+(i%3)*.22,.25,.1,sm_,-8.6+i*1.43,-.5-(i%3)*.22,2.55,Q));
  const pools=[-7.4,-3.7,-1.85,1.85,3.7,5.55,9].map(x=>{const p=K.add(new T.CircleGeometry(.75,24),dm0(),x,.03,3.05,F);p.rotation.x=-Math.PI/2;return p});
  const ghost=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(19.4,5.2,5.9)),new T.LineBasicMaterial({color:0xff4a2a}));ghost.position.set(0,2.6,-.5);F.add(ghost);
  // 물방울
  const dm=new T.MeshStandardMaterial({color:0x6fd4ff,emissive:0x1f9fff,emissiveIntensity:.9,roughness:.1});
  const drop=(r,p)=>{const g=K.grp(0,0,0,p);K.add(new T.SphereGeometry(r,16,12),dm,0,r,0,g);K.add(new T.ConeGeometry(r*.86,r*1.5,16),dm,0,r*2.15,0,g);return g};
  const drips=[...Array(8)].map((_,i)=>({g:drop(.27,F),x:[-9,-5.55,-1.85,1.85,5.55,9,-7.4,3.7][i],y:i%2?3:1.6,p:i*.37}));
  const hero=drop(.34,F),roll=drop(.75,S),rg=K.glow(0x8fe0ff,3.6,0,.7,0,roll,.8);
  // 견주기: 물에 잠긴 얼음 / 물 빠진 얼음
  // 물길을 볼 때는 얼음 더미를 흐리게 지운다
  const imD=im.clone(),emD=em.clone(),GM=new Set();G.traverse(q=>{if(q.material){q.material.transparent=true;GM.add(q.material)}});
  const demo=[-4.6,4.6].map((x,n)=>{const g=K.grp(x,0,3,F),stone=lit(0x77706a,.25);
    K.box(3.6,.2,2,stone,0,0,0,g);
    if(!n){for(const q of[-1.75,1.75])K.box(.14,1,2,stone,q,0,0,g);K.box(3.4,.9,1.9,new T.MeshStandardMaterial({color:0x2fa8ff,emissive:0x0f6fd0,emissiveIntensity:.5,transparent:true,opacity:.55,depthWrite:false}),0,.2,0,g)}
    else for(const q of[-.7,.7])K.box(.4,.35,2,stone,q,.2,0,g);
    const c=K.grp(0,n?.55:.2,0,g);K.box(2.1,1.9,1.6,imD,0,0,0,c);const l=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(2.1,1.9,1.6)),emD);l.position.y=.95;c.add(l);return{g,c,x}});
  const cam=[[0,7,9,32,0,1.5,0],[X(0),-4,9,31,0,2,0],[L(1)+1.5,-7,4.5,18,-3,1.6,0],[X(1),3,4.5,18,2,1.6,0],[L(2)+2,3,11,26,0,2,0],[X(2),-3,10,27,0,2,0],
    [L(3)+2,-2,17,56,-2,8,0],[X(3),4,17,53,-2,8,0],[L(4)+1.6,7,3.4,12,3.7,.2,2],[X(4),5.5,2.6,10.5,3.5,0,2],[L(5)+1.5,3.8,3.4,9.8,1.85,1,2.5],[X(5),-1.5,3.6,12.5,1.8,-1.5,3],
    [L(6)+1,0,7,26,0,1.8,0],[X(6),0,8,26,0,1.6,0],[L(7)+1.5,-2,9,19,0,-1.3,0],[X(7),2,9,17.5,0,-1.4,0],[L(8)+2,-7,7,12.5,0,-1.7,0],[X(8),-5,8,13.5,2,-1.8,0],
    [L(9)+1.3,0,5,16.5,0,-.2,2.8],[X(9),0,4.5,15,0,-.2,2.8],[L(10)+1.2,-9,3.5,11,-7,-.6,0],[L(10)+2.7,1,3.5,13,3,-1.6,0],[L(10)+4.2,13,3,16,15,-2.4,2],[X(10),23,2.5,17,23,-2.2,2],[DUR,2,15,45,0,3.5,0]];
  return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),44);
    const su=sm(L(3)+.2,L(3)+2.6,t);K.env('ice','day',su,90,520,38,0,2,0);
    gm.color.set(0x8f9a6a).lerp(new T.Color(0x57b53a),su);gm.emissive.copy(gm.color);leftG.color.copy(gm.color);leftG.emissive.copy(gm.color);
    SP.forEach((p,i)=>{const k=Math.max(.001,1-sm(L(3)+.3+(i%20)*.05,L(3)+1.8+(i%20)*.05,t));o3.position.set(p[0],p[1],p[2]);o3.rotation.set(0,0,0);o3.scale.set(p[3]*k,.3*p[3]*k,p[3]*k);o3.updateMatrix();snow.setMatrixAt(i,o3.matrix)});snow.instanceMatrix.needsUpdate=true;
    GP.forEach((p,i)=>{const k=Math.max(.001,back(L(3)+1+(i%25)*.06,L(3)+2+(i%25)*.06,t));o3.position.set(p[0],p[1]+.45*k*p[3],p[2]);o3.rotation.set(0,0,p[4]*.5+.08*Math.sin(t*2+i));o3.scale.set(k,k*p[3],k);o3.updateMatrix();blades.setMatrixAt(i,o3.matrix)});blades.instanceMatrix.needsUpdate=true;
    sun.scale.setScalar(.7+.8*su+.03*Math.sin(t*4)*su);sg.material.opacity=.3+.65*su;
    // 쌓기
    const s=1-.27*sm(L(4),X(10),t),step=1.25*s+.22;
    const back2=t>X(10)-.2;
    G.position.y=back2?1.4*(1-sm(X(10)-.2,X(10)+1.4,t)):2.9*sm(L(6)+.5,X(6),t)+2.5*sm(X(6)+.2,L(7),t);
    const ga=back2?sm(X(10)-.2,X(10)+.8,t):1-sm(X(6)+.2,L(7),t);
    G.visible=ga>.01;GM.forEach(m=>m.opacity=ga);
    ice.forEach((b,i)=>{const a=L(0)+.1+i*.15,k=sm(a,a+.4,t);b.g.visible=t>a;b.g.position.set(b.x,.22+b.j*step+2*(1-k*k)+(k>=1?.12*Math.max(0,Math.sin((t-a-.4)*16))*Math.exp(-(t-a-.4)*8):0),b.z);b.g.scale.setScalar(s)});
    flat.forEach((m,j)=>{const k=sm(L(1)+.2+j*.6,L(1)+1.2+j*.6,t);m.visible=k>.01;m.scale.x=Math.max(.01,k);m.position.x=-9.15*(1-k);m.position.y=j*step});
    vert.forEach((v,i)=>{const k=back(L(1)+1.8+i*.12,L(1)+2.4+i*.12,t);v.m.visible=k>.01;v.m.scale.y=Math.max(.01,k*s);v.m.position.y=.22+v.j*step});
    CH.forEach((p,i)=>{const a=L(1)+3.2+p[3]*2.6,k=sm(a,a+.7,t),v=t>a?1:.001;o3.position.set(p[0],p[1]*(step/1.47)+3*(1-k*k),p[2]);o3.rotation.set(p[4],p[4],p[4]+t*(1-k)*5);o3.scale.set(1.3*v,.7*v,v);o3.updateMatrix();chaff.setMatrixAt(i,o3.matrix)});chaff.instanceMatrix.needsUpdate=true;
    const q=sm(L(2)+.3,L(2)+3.4,t);Q.visible=t>L(2)+.3;Q.position.y=3*step+.05+2.2*(1-q);Q.scale.set(1,1-.08*Math.sin(Math.PI*sm(L(2)+3.4,L(2)+4.2,t)),1);
    // 물방울
    const fold=sm(L(4),L(4)+1.2,t);flaps.forEach((f,i)=>{f.scale.y=1-.7*fold;f.position.y=(-.5-(i%3)*.22)*(1-.7*fold)});
    pools.forEach((p,i)=>{const k=sm(L(4)+1+i*.2,X(5),t);p.visible=k>.01&&t<L(7);p.scale.set(Math.max(.01,k)*1.2,Math.max(.01,k),1)});
    drips.forEach(d=>{const u=((t*.8+d.p)%1),f=clamp((u-.3)/.55,0,1);d.g.visible=t>L(4)+.3&&t<L(6)+.5;d.g.position.set(d.x,mix(d.y,0,f*f),2.75);d.g.scale.setScalar(Math.max(.01,u<.3?u/.3:u>.85?1-(u-.85)/.15:1))});
    const h=sm(L(5)+1,X(5),t);hero.visible=t>L(5)+.2&&t<L(6)+.8;hero.position.set(1.85+.06*Math.sin(h*14),mix(3.6,0,h),2.85);
    // 바닥과 물길
    level.visible=t>L(7)+.2&&t<L(8)+.3;level.scale.x=Math.max(.01,sm(L(7)+.2,L(7)+1.6,t));level.position.x=-11.5*(1-level.scale.x);
    const gl=sm(L(8),L(8)+1.5,t);water.visible=t>L(4)+1;wm.emissiveIntensity=.3+gl*(.8+.25*Math.sin(t*4))*(1-.5*sm(L(9),L(9)+1,t));
    wg.forEach((g,i)=>g.material.opacity=.65*sm(L(8)+i*.2,L(8)+.5+i*.2,t)*(1-.6*sm(L(9),L(9)+1,t))*(.8+.2*Math.sin(t*5-i)));
    for(let i=0;i<30;i++){const x=((i*.81+t*3.2)%24)-12;o3.position.set(x,-.34,((i*7)%10-4.5)*.22);o3.rotation.set(0,0,0);o3.scale.set(t>L(7)?2:.001,t>L(7)?.5:.001,t>L(7)?.7:.001);o3.updateMatrix();spark.setMatrixAt(i,o3.matrix)}spark.instanceMatrix.needsUpdate=true;
    demo.forEach((d,n)=>{const k=back(L(9)+.1+n*.3,L(9)+.8+n*.3,t)*(1-sm(L(10)-.4,L(10)+.3,t));d.g.visible=k>.01;d.g.scale.setScalar(Math.max(.01,k));const m=sm(L(9)+1.2,X(9),t);d.c.scale.setScalar(1-m*(n?.16:.66))});
    const r=clamp((t-L(10)-.6)/(X(10)-L(10)-1),0,1),x=mix(-10,26,r*r*(3-2*r)*.6+r*.4),out=sm(11,12.6,x);
    const ry=x<12?fy(x)-.35:x<23.6?mix(y12,-3.35,(x-12)/11.6):-3.2+Math.sin(Math.PI*clamp((x-23.6)/2.4,0,1))*1.2;
    roll.visible=t>L(10)+.1&&t<X(10)+1.5;roll.position.set(x,ry,mix(mix(0,4.6,out),2,sm(23.6,26,x)));roll.scale.setScalar(back(L(10)+.1,L(10)+.6,t)+.01);
    pud.scale.setScalar(.5+.5*sm(X(10)-.8,X(10)+.5,t));
    flw.forEach((g,i)=>{const k=back(X(10)-.6+i*.07,X(10)+i*.07,t);g.visible=t>L(3)+1.5;g.scale.setScalar(.7*sm(L(3)+1.5,L(3)+3,t)+.01+.7*k)});
    ghost.visible=t>X(10)+1.2;
    K.hud(t<L(6)?'돌방':'맨 밑바닥','',1);K.note('',0);
    const win=(a,b)=>sm(a,a+.4,t)*(1-sm(b,b+.4,t));
    K.lab('a','짚',-5.5,1.6,2.8,win(L(1)+1,L(1)+3.4));
    K.lab('b','왕겨',1.8,.6,2.8,win(L(1)+4.2,X(1)));
    K.lab('w','물길',0,-1.2,1,win(L(8)+.8,X(8)));
    K.lab('c','물에 잠기면',-4.8,1.9,3.5,win(L(9)+1,X(9)));
    K.lab('d','물이 빠지면',4.8,1,3.5,win(L(9)+1.4,X(9)));
    K.lab('g','처음 크기',0,5.4,2.5,sm(X(10)+1.6,X(10)+2.1,t));
  }}
export const cues=(L,X,DUR)=>[
  ...[...Array(15)].map((_,i)=>[L(0)+.5+i*.3,'thud',.14,110+i%5*12,.2]),
  [L(1)+.3,'whoosh',.14,.8,500,1800],[L(1)+2,'pop',.14,420],[L(1)+3.4,'whoosh',.1,2,1500,4000],
  [L(2)+.3,'whoosh',.18,1.8,200,900],[L(2)+3.4,'thud',.25,80,.4],
  [L(3)+.4,'rise',.1,2,300,900],[L(3)+2.2,'bell',.14,660,1.4],
  ...[0,.9,1.7,2.8,3.6,4.5,5.3].map((d,i)=>[L(4)+.4+d,'drip',.3,700+i%3*120]),
  [L(5)+1,'drip',.25,900],[X(5),'drip',.4,600],
  [L(6)+.5,'rise',.12,2.5,120,400],[L(7)+.3,'pop',.2,380],
  [L(8),'bell',.18,520,1.8],[L(8)+.5,'wind',.07,5,900,.5,1],
  [L(9)+.2,'pop',.2,440],[L(9)+.5,'pop',.2,560],[L(9)+3,'drip',.2,500],
  [L(10)+.2,'pop',.25,700],...[1.2,2.2,3.2,4.2,5.2].map((d,i)=>[L(10)+d,'drip',.2,650+i*70]),
  [X(10)-.4,'bell',.18,880,1],[X(10)+1.4,'bell',.12,440,1.6]];
