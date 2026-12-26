import {sm,mix,path,back,clamp} from './lib.js';
// ── 요 녀석과 같이 쓰는 물건(모든 장면에서 같은 코드) ── 빨간 상자, 노란 테이프, 서울 딱지
const kit=K=>{const {T,R,S}=K,G={};
 G.tag=K.tex(256,176,(x,w,h)=>{x.fillStyle='#fffdf6';x.fillRect(0,0,w,h);x.fillStyle='#1c2430';x.textAlign='left';x.font='800 78px P';x.fillText('서울',18,80);let q=20;for(let i=0;i<26;i++){const b=2+(i*7%5)*1.4;x.fillRect(q,104,b,54);q+=b+4}x.fillStyle='#e0a21c';x.fillRect(190,20,46,46)});
 G.hero=(p=S,k=1)=>{const g=K.grp(0,0,0,p);g.scale.setScalar(k);g.rm=K.std(0xe62a22,.5,{emissive:0xd01a10,emissiveIntensity:.42});g.tm=K.std(0xffd42a,.5,{emissive:0xd89a00,emissiveIntensity:.3});K.rbox(1.4,1,1.05,.05,g.rm,0,0,0,g);K.box(.2,1.02,1.07,g.tm,-.28,-.01,0,g);K.box(1.42,1.02,.2,g.tm,0,-.01,-.1,g);
  g.lm=K.std(0xffffff,.8,{map:G.tag,emissive:0xffffff,emissiveMap:G.tag,emissiveIntensity:.25});const a=K.add(new T.PlaneGeometry(.66,.46),g.lm,.27,.66,.545,g);const b=K.add(new T.PlaneGeometry(.6,.36),g.lm,.32,1.02,.28,g);b.rotation.x=-Math.PI/2;g.ps=[a,b];return g};
 // 참기름 병
 G.bottle=(p=S,k=1)=>{const g=K.grp(0,0,0,p);g.scale.setScalar(k);const gl=K.std(0x2f9f5c,.2,{emissive:0x1f7a40,emissiveIntensity:.35}),oil=K.std(0x9a4f14,.25,{emissive:0x8a4208,emissiveIntensity:.35});K.cyl(.17,.17,.5,oil,0,0,0,g,20);K.cyl(.06,.17,.14,gl,0,.5,0,g,20);K.cyl(.055,.06,.14,gl,0,.64,0,g,14);K.cyl(.075,.075,.09,0xffffff,0,.77,0,g,14);
  const t=K.tex(256,128,(x,w,h)=>{x.fillStyle='#fff6df';x.fillRect(0,0,w,h);x.fillStyle='#b0301c';x.font='800 62px P';x.textAlign='center';x.fillText('참기름',w/2,86)});const m=new T.Mesh(new T.CylinderGeometry(.176,.176,.26,24,1,true,-1.0,2.0),new T.MeshStandardMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.3}));m.position.y=.24;g.add(m);return g};
 // 사람(얼굴 없는 나무 인형에 팔과 장갑). 앞은 +z, hold(1)이면 두 팔을 앞으로
 G.man=(o={},p=S)=>{const g=K.doll({color:o.color??0x2f6fd0,x:o.x||0,z:o.z||0,k:o.k||1.5,skin:o.skin||0xe9c9a4},p);
  if(o.hair!=null){const h=K.std(o.hair,.9);const a=K.add(new T.SphereGeometry(.325,20,14,0,6.3,0,1.75),h,0,1.55,-.02,g);a.rotation.x=-.35;K.add(new T.SphereGeometry(.15,14,10),h,0,1.7,-.32,g)}
  else{const c=K.std(o.cap??0x1d3a78,.7);K.add(new T.SphereGeometry(.33,20,12,0,6.3,0,1.5),c,0,1.56,0,g);const v=K.cyl(.26,.26,.05,c,0,1.6,.24,g,18);v.scale.z=1.1}
  if(o.vest!=null){const v=K.add(new T.CylinderGeometry(.365,.365,.5,18,1,true),K.std(o.vest,.7),0,.82,0,g);v.scale.z=.88}
  const am=K.std(o.color??0x2f6fd0,.8),gm=K.std(0xfaf6ea,.9);g.arms=[-1,1].map(s=>{const a=K.grp(s*.4,1.12,0,g);K.cyl(.095,.095,.56,am,0,-.56,0,a,10);K.add(new T.SphereGeometry(.125,12,10),gm,0,-.6,0,a);return a});
  g.hold=k=>g.arms.forEach((a,i)=>{const s=i?1:-1;a.rotation.set(-1.3*k,0,s*.1*(1-k))});g.hold(0);g.face=(dx,dz)=>g.rotation.y=Math.atan2(dx,dz);return g};
 // 보통 상자
 G.cardT=K.tex(128,128,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle='rgba(120,70,20,.22)';x.fillRect(0,0,w,5);x.fillRect(0,h-5,w,5);x.fillRect(0,0,5,h);x.fillRect(w-5,0,5,h);x.fillStyle='rgba(255,246,214,.85)';x.fillRect(w*.42,0,w*.16,h);x.fillStyle='#fffdf4';x.fillRect(14,20,34,24);x.fillStyle='#555';for(let i=0;i<5;i++)x.fillRect(18+i*6,34,3,8)});
 G.cardM=K.std(0xffffff,.9,{map:G.cardT});G.cc=[0xd9a262,0xc98d4c,0xe0b277,0xcf9a5c,0xbd8344,0xe6c08c,0xf1ead9,0xa9c4d6];
 G.cards=(n,f,p=S)=>K.inst(new T.BoxGeometry(1,1,1),G.cardM,n,(o,c,i)=>{c.setHex(G.cc[(i*5+(i>>2))%8]);f(o,c,i)},p);
 return G};
export default function(K,L,X,DUR){const {T,R,S,C}=K;const G=kit(K);const PI=Math.PI;
 // 밤의 물류센터 마당. 건물은 뒤쪽(z<0), 트럭은 엉덩이를 건물에 붙인다(z 0~19). 우리 트럭 자리는 x 0
 K.ground(1600,['#3d4a63','#45536e','#36435c'],80,'#414f6a');K.box(330,.1,90,K.std(0x56617a,.7),0,0,44);for(let i=-13;i<=13;i++){const b=K.box(.3,.04,22,K.std(0xffe9a0,.8,{emissive:0xffe08a,emissiveIntensity:.35}),i*8-4,.1,11.5);b.castShadow=false}
 const W=236,D=74,BH=13;const wall=K.std(0xe9eef6,.8,{emissive:0x8a98b8,emissiveIntensity:.22});
 // 벽(문 자리는 노란 불빛)
 K.box(W,BH-7.4,1,wall,0,7.4,-.6);const pill=K.inst(new T.BoxGeometry(2.4,7.4,1),wall,30,(o,c,i)=>o.position.set((i-14.5)*8+0,3.7,-.6));K.box(W,1.4,1.2,K.std(0x2f6fd0,.5,{emissive:0x1c4a9a,emissiveIntensity:.5}),0,BH-1.4,-.5);
 for(const s of[-1,1])K.box(1,BH,D,wall,s*W/2,0,-D/2);K.box(W,BH,1,wall,0,0,-D);
 const nm=K.sign('물류센터',34,5.4,'#1f4f9e','#ffffff',200);nm.position.set(0,BH+4.4,.4);S.add(nm);for(const x of[-14,14])K.box(.5,2.4,.5,0x44506a,x,BH,0);
 const fl=K.box(W,.4,D,K.std(0xcdd6e2,.7,{emissive:0xffe2b0,emissiveIntensity:.35}),0,1.3,-D/2);
 const roof=K.grp(0,BH,0);K.box(W+2,1,D+2,K.std(0x9fb0ca,.7,{emissive:0x5a6c90,emissiveIntensity:.25}),0,0,-D/2,roof);for(let i=0;i<9;i++)K.box(8,1.6,8,0xc4cfe0,-96+i*24,1,-26-(i%2)*22,roof);
 // 안쪽 벨트와 끝없는 상자
 const BZ=[-14,-24,-34,-44,-54,-64],bm=K.std(0x39455e,.6);BZ.forEach((z,i)=>{K.box(W-8,1.2,4.4,bm,0,2.2,z);K.box(W-8,.3,.4,K.std([0xffc62e,0x2fa8d8,0xe0568a][i%3],.5,{emissive:[0xc88a00,0x146a94,0x9a2a56][i%3],emissiveIntensity:.5}),0,3.3,z+2.2)});
 const N=560,iq=K.inst(new T.BoxGeometry(1,1,1),K.std(0xffffff,.9,{map:G.cardT,emissive:0xe0a058,emissiveMap:G.cardT,emissiveIntensity:.5}),N,(o,c,i)=>c.setHex(G.cc[(i*5+(i>>2))%8])),ob=new T.Object3D();
 // 줄지어 선 트럭
 const tG=new T.BoxGeometry(1,1,1),TP=[];for(let i=-14;i<=14;i++)if(Math.abs(i)>0)TP.push([i*8,i]);const cc=[0x2f7fd8,0xf0ede4,0x2a9f7a,0xe0a21c,0xd8508c,0x8a5ac4];const TM=[];const mk=(col,em,f,cf)=>{const q=K.inst(tG,K.std(col,.55,{emissive:em,emissiveIntensity:.3}),TP.length,(o,c,i)=>{f(o,TP[i][0],i);if(cf)c.setHex(cc[(i*5+2)%6])});TM.push([q,f]);return q};
 mk(0xffffff,0x8c9ac0,(o,x)=>{o.position.set(x,5.9,8);o.scale.set(5.3,7.2,15)});mk(0xffffff,0x303a50,(o,x)=>{o.position.set(x,4.2,17.8);o.scale.set(5,5.2,4)},1);mk(0x2a303d,0x10141c,(o,x)=>{o.position.set(x,1.6,9.6);o.scale.set(4,1.6,19)});mk(0x1d2c40,0x35507c,(o,x)=>{o.position.set(x,5.4,19.85);o.scale.set(4.4,1.9,.2)});const wq2=K.inst(new T.CylinderGeometry(1.1,1.1,4.9,16),K.std(0x171a21,.9),TP.length*2,(o,c,i)=>{o.rotation.z=PI/2;o.position.set(TP[i>>1][0],1.1,i%2?17.6:4)});
 const eg=TP.filter((_,i)=>i%3==0).map(([x])=>K.glow(0xffb84a,9,x,7.6,.8,S,.55));
 // 우리 트럭(앞은 +z). 짐칸은 오른쪽 벽이 없어 속이 보인다
 const tr=K.grp(0,0,0);const wh=K.std(0xfaf8f0,.55,{emissive:0xb8c4e0,emissiveIntensity:.16});K.box(4,.7,19,0x2d3340,0,1.3,9.6,tr);K.box(5.4,.3,15,wh,0,1.95,8,tr);const top=K.box(5.4,.3,15,wh,0,9.4,8,tr);K.box(.2,7.2,15,K.std(0xe6d6b8,.9,{emissive:0xffc070,emissiveIntensity:.18}),-2.6,2.2,8,tr);K.box(5.4,7.2,.25,wh,0,2.2,15.4,tr);const side=K.box(.2,7.2,15,wh,2.65,2.2,8,tr);K.box(.22,.7,15,K.std(0xffc62e,.5,{emissive:0xc88a00,emissiveIntensity:.3}),0,-1.6,0,side);
 K.rbox(5.2,5.4,4.2,.55,K.std(0x2f7fd8,.35,{emissive:0x14407c,emissiveIntensity:.4}),0,1.5,17.9,tr);K.box(4.4,2.1,.25,K.std(0x203448,.15,{metalness:.4,emissive:0x5a80b0,emissiveIntensity:.3}),0,4.1,19.95,tr);for(const z of[17.8,6,3.6,1.4])for(const x of[-2.1,2.1]){const w=K.add(new T.CylinderGeometry(.98,.98,.8,20),K.std(0x1c1f27,.9),x,.98,z,tr);w.rotation.z=PI/2}for(const x of[-1.8,1.8])K.glow(0xfff2c8,6,x,2.6,20.3,tr,.9);
 const bk=[-1.9,1.9].map(x=>K.glow(0xff4a30,4,x,2.6,-.2,tr,0));
 // 짐칸 속으로 들어온 벨트, 상자 벽, 일하는 두 사람
 K.box(1.9,.35,26,bm,-1.0,3.6,-7);for(const x of[-1.95,-.05])K.box(.14,.5,26,K.std(0xffc62e,.5,{emissive:0xc88a00,emissiveIntensity:.35}),x,3.6,-7);const rl=K.inst(new T.CylinderGeometry(.12,.12,1.7,8),K.std(0xaeb8c8,.4,{metalness:.4}),40,(o,c,i)=>{o.rotation.z=PI/2;o.position.set(-1.0,3.98,5.6-i*.62)});for(let i=0;i<5;i++)K.box(.3,2,.3,0x6a7488,-1,1.7,4.6-i*3.4);
 const wb=[];for(let i=0;i<4;i++)for(let j=0;j<5;j++)for(let k=0;k<2;k++)wb.push([-1.95+j*1.02,2.25+i*1.42,13.9-k*1.55,i,j,k]);const wq=G.cards(wb.length,(o,c,i)=>{const b=wb[i];o.position.set(b[0]+(b[3]%2)*.05,b[1]+.68,b[2]);o.scale.set(.98,1.36,1.5)},tr);
 const A=G.man({color:0x2f6fd0,vest:0xffc62e,cap:0x1d3a78,k:2.3}),B=G.man({color:0x2a9f7a,vest:0xffc62e,cap:0x22553f,k:2.3});
 const li=new T.PointLight(0xffe0b0,0,34,1.0);li.position.set(7,9,7);S.add(li);
 const H=G.hero(S,1.3);const mb=G.cards(3,()=>{});const bq=G.cards(9,()=>{});
 // 어디쯤 왔나 보는 전화기
 const phone=(mid)=>{const ph=K.grp(0,0,0);K.rbox(5.2,9.6,.5,.5,0x1b2130,0,0,0,ph);const sc=new T.Mesh(new T.PlaneGeometry(4.6,8.8),new T.MeshBasicMaterial({map:K.tex(460,880,(x,w,h)=>{x.fillStyle='#fbfaf5';x.fillRect(0,0,w,h);x.fillStyle='#2f6fd0';x.fillRect(0,0,w,150);x.fillStyle='#fff';x.font='800 64px P';x.textAlign='center';x.fillText('내 상자는',w/2,98);x.strokeStyle='#c4ccd8';x.lineWidth=12;x.beginPath();x.moveTo(76,250);x.lineTo(76,650);x.stroke();[['서울',250,'#9aa6b8'],[mid,450,'#e62a22'],['서울',650,'#c4ccd8']].forEach(([s,y,c],i)=>{x.fillStyle=c;x.beginPath();x.arc(76,y,i==1?44:28,0,7);x.fill();x.fillStyle=i==1?'#e62a22':'#7a8496';x.textAlign='left';x.font=`800 ${i==1?(mid.length>2?98:120):78}px P`;x.fillText(s,142,y+(i==1?42:28))})}),toneMapped:false}));sc.position.set(0,4.8,.27);ph.add(sc);return ph};
 const phs=['대전','옥천','곤지암'].map(phone);
 for(let i=0;i<15;i++){K.glow(0xffd08a,13,-112+i*16,BH-1,2.4,S,.7);const q=new T.Mesh(new T.CircleGeometry(9,24),new T.MeshBasicMaterial({map:K.glowT,color:0xffb85c,transparent:true,opacity:.34,blending:T.AdditiveBlending,depthWrite:false}));q.rotation.x=-PI/2;q.scale.set(1,1.7,1);q.position.set(-112+i*16,.16,25);S.add(q)}
 K.hills(14,420,800,60,170,0x33466a);
 const cam=[[0,34,16,54,4,5,6],[L(0)+3.6,24,12,40,0,5,4],[X(0)+.5,20,10,33,-4,5,2],[L(1)+2,12,8.6,31,-1,6.4,8],[L(1)+5.5,11.4,8.8,30.6,-1.4,6.5,8],[X(1)-.7,10.4,9,30.2,-1.9,6.6,8],[X(1)-.1,10.2,9.4,30.6,-1.9,6.4,7.4],[L(2)+2.5,46,62,84,0,2,-26],[X(2)+.9,30,68,86,-4,0,-32],[L(3)+2.0,21,10,14,-.5,5.2,6.2],[X(3)+.4,17.5,8.6,12,-.6,4.9,6.4],[L(4)+3,14.2,7.6,10.4,-.6,4.8,6.6],[X(4)+.4,14.8,7,4.6,-.4,4.8,7.2],[X(5)+.2,13,7.2,6.4,-.2,4.9,8],[L(6)+1.6,11.4,7.4,7.8,-.3,4.6,7.2],[X(6)-.4,10.6,7.4,1.6,-.9,4.3,1.6],[DUR,10.4,8,-4,-1,4.0,-5]];
 return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),44);const rf=sm(L(2)-.2,L(2)+1.7,t)*(1-sm(X(2)+.8,L(3)+.9,t));const near=sm(L(3)+.2,L(3)+1.6,t);K.env('night','night',0,320,1400,mix(70,130,rf)*(1-.72*near),0,0,mix(0,4,near));K.hemi.intensity=1.95;K.hud('','',0);K.note('',0);
  // 우리 트럭이 뒤로 들어온다
  const bkk=sm(0,L(0)+4.4,t);tr.position.z=26*(1-bkk);bk.forEach(g=>g.material.opacity=bkk<1?.5+.5*Math.sin(t*7):0);
  const op=sm(L(3)-.2,L(3)+1.4,t);side.position.y=2.2+3.6+7.6*op;side.visible=op<.99;top.visible=true;li.intensity=22*op;
  // 지붕을 들어 속을 본다
  roof.position.y=BH+58*rf;roof.position.z=-60*rf;nm.position.y=BH+4.4;nm.visible=near<.5;const sp=9;for(let i=0;i<N;i++){const r=i%6,s=r%2?1:-1,m=(i/6|0);const p=((m*2.45+(i*13%5)*.12+s*sp*t)%228+228)%228-114;ob.position.set(p,3.4+.75,BZ[r]+((i*7%5)-2)*.28);ob.rotation.set(0,(i%7-3)*.05,0);ob.scale.set(1.7+(i%3)*.3,1.3+(i%4)*.16,1.8);ob.updateMatrix();iq.setMatrixAt(i,ob.matrix)}iq.instanceMatrix.needsUpdate=true;
  // 오른쪽 트럭들은 짐을 다 받고 떠난다(그 자리가 비어야 우리 트럭 옆구리가 보인다)
  const lv=i=>{const n=TP[i][1];return n<1||n>9?0:150*Math.pow(sm(L(2)+.7+n*.16,L(2)+4.4+n*.16,t),1.5)};TM.forEach(([q,f])=>{for(let i=0;i<TP.length;i++){ob.rotation.set(0,0,0);f(ob,TP[i][0],i);const d=lv(i);ob.position.z+=d;if(d>148)ob.scale.setScalar(.001);ob.updateMatrix();q.setMatrixAt(i,ob.matrix)}q.instanceMatrix.needsUpdate=true});for(let i=0;i<TP.length*2;i++){const d=lv(i>>1);ob.rotation.set(0,0,PI/2);ob.scale.setScalar(d>148?.001:1);ob.position.set(TP[i>>1][0],1.1,(i%2?17.6:4)+d);ob.updateMatrix();wq2.setMatrixAt(i,ob.matrix)}wq2.instanceMatrix.needsUpdate=true;
  // 전화기
  phs.forEach((ph,i)=>{const a=L(1)+[.3,2.7,3.5][i],k=back(a,a+.7,t)*(1-sm(X(1)-.1,X(1)+.4,t)),o=[-1,0,1][i]*3.75+.9;ph.visible=k>.01;ph.scale.setScalar(Math.max(.01,k*.62));ph.position.set(5.9+o*.87,5.25+.1*Math.sin(t*1.7+i),22.6-o*.49);ph.rotation.set(-.05,.5+.05*Math.sin(t*.9+i),0)});
  // 상자 내리기: 한 사람이 3초에 하나. 둘이 번갈아
  const s0=L(3)+1.0,CY=3.0,back5=sm(L(5)+.2,L(5)+1.0,t)*(1-sm(X(5)-.2,X(5)+.5,t));const tH=L(6)+.5;
  const work=(g,k,ph0,side0)=>{const run=t>s0+ph0&&t<L(5)-.1,u=((t-s0-ph0)/CY%1+1)%1;const near0=[side0*1.35+.75,9.7],bel=[side0*.55+.75,5.6+side0*.8];let q=run?(u<.18?0:u<.45?sm(.18,.45,u):u<.62?1:1-sm(.62,.95,u)):0;const x=mix(near0[0],bel[0],q),z=mix(near0[1],bel[1],q);g.position.set(x,2.25+(run?.1*Math.abs(Math.sin(u*PI*6)):0),z);const turn=run?(u<.16?0:u<.42?sm(.16,.42,u):u<.66?1:1-sm(.66,.92,u)):0;g.rotation.set(0,mix(0,-PI/2-.5,turn),0);const has=run&&u>.1&&u<.58;g.hold(run?(u<.1?sm(0,.1,u):u<.6?1:1-sm(.6,.72,u)):.25);
   const a=g.rotation.y,bx=x+Math.sin(a)*1.85,bz=z+Math.cos(a)*1.85;ob.rotation.set(0,a,0);ob.scale.setScalar(.001);if(has){ob.position.set(bx,4.35,bz);ob.scale.set(1.5,1.15,1.15)}ob.updateMatrix();mb.setMatrixAt(k,ob.matrix)};
  work(A,0,0,1);work(B,1,1.5,-1);ob.scale.setScalar(.001);ob.updateMatrix();mb.setMatrixAt(2,ob.matrix);
  // 벨트에 올린 상자는 건물 안으로
  for(let i=0;i<9;i++){const e=s0+.58*CY+i*1.5,z=5.6-(t-e)*3.4;const on=t>e&&z>-19&&e<L(5);ob.position.set(-1.0,4.7,z);ob.rotation.set(0,.1*(i%3-1),0);ob.scale.setScalar(on?1:.001);if(on)ob.scale.set(1.5,1.1,1.2);ob.updateMatrix();bq.setMatrixAt(i,ob.matrix)}bq.instanceMatrix.needsUpdate=mb.instanceMatrix.needsUpdate=true;
  // 줄어드는 상자 벽
  for(let i=0;i<wb.length;i++){const b=wb[i],ord=(b[5]?0:20)+(3-b[3])*5+b[4];const gone=t>s0+ord*1.5*.62;const hide=gone&&t>s0;ob.position.set(b[0]+(b[3]%2)*.05,b[1]+.68,b[2]);ob.rotation.set(0,0,0);if(hide)ob.scale.setScalar(.001);else ob.scale.set(.98,1.36,1.5);ob.updateMatrix();wq.setMatrixAt(i,ob.matrix)}wq.instanceMatrix.needsUpdate=true;
  K.lab('h','3초에 하나',1.4,8.7,7,sm(X(4)-2.2,X(4)-1.8,t)*(1-sm(X(4)+.7,X(4)+1.1,t)));
  // 허리 펴기
  if(back5>.001){A.rotation.set(-.32*back5*(1+.25*Math.sin(t*5)),-1.1,0);A.arms.forEach((a,i)=>a.rotation.set(1.0*back5,0,(i?-.35:.35)*back5));B.rotation.set(.3*back5*Math.sin(t*3),-.7,0)}
  // 요 녀석: 할머니 상자를 살살 안아 벨트에
  H.visible=t>L(5)-.4;const g1=sm(tH,tH+.7,t),mv=sm(tH+.9,tH+2.3,t),dn=sm(tH+2.3,tH+3.1,t),go=Math.max(0,t-tH-3.4);const px=.9,pz=11.0;
  if(t>L(6)-.3){const an=mix(0,PI,sm(tH+.75,tH+1.7,t)),mx=mix(px,-1.0,mv),mz=mix(pz-1.9,7.5,mv);A.position.set(mx,2.25+.08*Math.abs(Math.sin(t*6))*(mv>0&&mv<1?1:0),mz);A.rotation.set((.3*sm(tH-.2,tH+.3,t)*(1-g1)),an,0);A.hold(sm(tH-.3,tH+.3,t)*(1-sm(tH+3.1,tH+3.7,t)));const hx=mx+Math.sin(an)*1.9,hz=mz+Math.cos(an)*1.9,f=g1;H.position.set(mix(mix(px,hx,f),-1.0,dn),mix(mix(2.25,3.95,f),4.1,dn),mix(mix(pz,hz,f),4.9,dn)-3.0*go);H.rotation.set(0,mix(PI/2-.5,PI/2,g1),0)}else{H.position.set(px,2.25,pz);H.rotation.set(0,PI/2-.5,0)}
  H.scale.setScalar(1.3+.18*Math.sin(clamp((t-L(6)-.05)/.8)*PI));A.visible=B.visible=mb.visible=wq.visible=t>L(3)-.4;if(t>L(6)-.3){B.position.set(-1.55,2.25,11.6);B.rotation.set(0,1.2,0)}}}
export const cues=(L,X,DUR)=>[[0,'wind',.08,DUR,130,1,1],...[...Array(6)].map((_,i)=>[.5+i*.72,'beep',.1,880]),[L(0)+4.4,'thud',.28,75,.5],[L(1)+.35,'pop',.2,480],[L(1)+2.75,'pop',.16,560],[L(1)+3.55,'pop',.16,640],[L(2)-.1,'whoosh',.24,2,120,700],[L(2)+1.6,'rise',.08,2.6,200,500],[L(3)+.1,'clang',.12],...[...Array(12)].map((_,i)=>[L(3)+2.7+i*1.5,'thud',.13,120-(i%3)*14,.2]).filter(c=>c[0]<L(5)),[L(5)+.4,'sad',.05],[L(6)+.5,'pop',.18,420],[L(6)+3.5,'thud',.16,140,.2],[L(6)+3.9,'whoosh',.1,1.2,200,900]];
