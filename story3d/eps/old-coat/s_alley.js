import {sm,mix,path,back,clamp,key} from './lib.js';
// ── 여섯 장면이 같이 쓰는 것 ── 요 녀석(파란 겉옷, 빨간 단추 하나), 옷 산, 옷 뭉치, 사람
const kit=K=>{const {T,R,S}=K,G={},PI=Math.PI;
 // 겉옷: 밑단이 y 0, 키 1.9, 앞은 +z
 const PR=[[0,.68],[.35,.62],[.75,.54],[1.05,.51],[1.35,.55],[1.6,.54],[1.74,.42],[1.84,.25],[1.9,.21]],FL=.56;
 const rad=y=>{let i=0;while(i<PR.length-2&&y>PR[i+1][0])i++;const a=PR[i],b=PR[i+1];return mix(a[1],b[1],clamp((y-a[0])/(b[0]-a[0])))},fz=(y,x=0)=>FL*Math.sqrt(Math.max(0,rad(y)**2-x*x));
 const mesh=(p,ix)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g};
 const strip=(x0,x1,y0,y1,off,n=14)=>{const p=[],ix=[];for(let i=0;i<=n;i++){const y=mix(y0,y1,i/n);for(const x of[x0,x1])p.push(x,y,fz(y,x)+off);if(i<n){const a=i*2;ix.push(a,a+1,a+3,a,a+3,a+2)}}return mesh(p,ix)};
 const lapG=s=>{const Q=[[.03,1.46],[.27,1.6],[.36,1.72],[.3,1.86],[.1,1.9]].map(q=>[q[0]*s,q[1]]),p=[];Q.forEach(q=>p.push(q[0],q[1],fz(q[1],q[0])+.05));return mesh(p,s>0?[0,1,2,0,2,3,0,3,4]:[0,2,1,0,3,2,0,4,3])};
 const bodyG=new T.LatheGeometry(PR.map(q=>new T.Vector2(q[1],q[0])),30),armG=new T.CylinderGeometry(.18,.165,1.12,16);armG.translate(0,-.56,0);const cufG=new T.CylinderGeometry(.182,.182,.15,16),plG=strip(-.11,.11,.03,1.62,.014),lps=[lapG(-1),lapG(1)];
 G.arm=(m,d,p)=>{const a=K.grp(0,0,0,p);K.add(armG,m,0,0,0,a);K.add(new T.SphereGeometry(.195,16,12),m,0,0,0,a);K.add(cufG,d,0,-1.06,0,a);return a};
 G.coat=(o={},p=S)=>{const {color=0x2458dc,dark=0x12307f,k=1,red=true}=o,g=K.grp(0,0,0,p);g.scale.setScalar(k);const q=g.q=K.grp(0,0,0,g),m=g.m=K.std(color,.85,{emissive:color,emissiveIntensity:.2,side:T.DoubleSide}),d=g.d=K.std(dark,.8,{emissive:dark,emissiveIntensity:.25,side:T.DoubleSide});
  const b=K.add(bodyG,m,0,0,0,q);b.scale.z=FL;K.add(plG,d,0,0,0,q);lps.forEach(l=>K.add(l,d,0,0,0,q));const n=K.add(new T.TorusGeometry(.215,.06,8,20),d,0,1.89,0,q);n.rotation.x=PI/2;n.scale.set(1,.72,1);
  g.arms=[-1,1].map(s=>{const a=G.arm(m,d,q);a.position.set(s*.47,1.58,0);return a});g.sp=(a,b=a,fa=0,fb=fa)=>{g.arms[0].rotation.set(-fa,0,-a);g.arms[1].rotation.set(-fb,0,b)};g.sp(.2);
  for(const s of[-1,1]){const y=.72,w=K.box(.27,.1,.05,d,s*.31,y,fz(y,.31)+.015,q);w.rotation.y=s*.5}
  const bk=K.std(0x15161c,.35),rm=g.rm=K.std(0xf01a10,.4,{emissive:0xe80c06,emissiveIntensity:.42});g.by=[1.36,1.06,.76,.46];g.btn=g.by.map((y,i)=>{const r=red&&i==1,c=K.grp(0,y,fz(y)+.04,q),e=K.add(new T.CylinderGeometry(r?.115:.09,r?.115:.09,.05,20),r?rm:bk,0,0,0,c);e.rotation.x=PI/2;const h=r?K.std(0x8a0f08):K.std(0x55585f);for(const u of[-1,1])for(const v of[-1,1]){const z=K.add(new T.CylinderGeometry(.014,.014,.056,6),h,u*.028,v*.028,.001,c);z.rotation.x=PI/2}return c});g.red=g.btn[1];
  g.flap=(t,a=.5,w=7)=>g.sp(.35+a*(.5+.5*Math.sin(t*w)),.35+a*(.5+.5*Math.sin(t*w+1.3)));return g};
 // 납작한 옷(티셔츠, 바지)
 const cloth=P=>{const s=new T.Shape();P.forEach((q,i)=>i?s.lineTo(...q):s.moveTo(...q));s.closePath();const g=new T.ExtrudeGeometry(s,{depth:.08,bevelEnabled:false}),A=g.attributes.position;for(let i=0;i<A.count;i++){const x=A.getX(i),y=A.getY(i);A.setZ(i,A.getZ(i)+.1*Math.sin(x*3.4+y*2.1)+.07*Math.sin(y*4.7-x*1.6))}g.rotateX(-PI/2);g.computeVertexNormals();return g};
 G.teeG=cloth([[-.38,-.55],[.38,-.55],[.38,.15],[.6,-.02],[.8,.22],[.42,.58],[.16,.58],[0,.47],[-.16,.58],[-.42,.58],[-.8,.22],[-.6,-.02],[-.38,.15]]);G.panG=cloth([[-.34,.62],[.34,.62],[.44,-.7],[.1,-.7],[0,.18],[-.1,-.7],[-.44,-.7]]);
 G.cotG=cloth([[-.44,-1],[.44,-1],[.37,.2],[.66,-.36],[.88,-.24],[.5,.6],[.17,.68],[0,.56],[-.17,.68],[-.5,.6],[-.88,-.24],[-.66,-.36],[-.37,.2]]);
 G.cols=[0xb9a58c,0x8f9a86,0xc77d62,0xd9cbb0,0x7f7486,0xb8604e,0x9fa9b0,0xd3a75a,0x6f7f6a,0xe9e2d2,0xa5748a,0x59606a];
 G.cm=K.std(0xffffff,.92,{side:T.DoubleSide});G.lift=k=>{G.cm.emissive.setHex(0xffffff);G.cm.emissiveIntensity=k};
 // 옷 산: n벌, 바닥 반지름 r, 높이 h
 G.heap=(n,r,h,cols=G.cols,p=S,sz=1,gs=[G.teeG,G.panG])=>{const g=K.grp(0,0,0,p),f=u=>h*Math.pow(Math.max(0,1-Math.pow(u,1.25)),1.05),pr=[];for(let i=0;i<=14;i++)pr.push(new T.Vector2(Math.max(.001,r*(1-i/14)),Math.max(0,f(1-i/14)-.12)));K.add(new T.LatheGeometry(pr,34),K.std(new T.Color(cols[0]).multiplyScalar(.62).getHex(),1,{side:T.DoubleSide}),0,0,0,g);
  const up=new T.Vector3(0,1,0),v=new T.Vector3(),q1=new T.Quaternion(),q2=new T.Quaternion();for(const ge of gs)K.inst(ge,G.cm,n>>1,(o,c,i)=>{const u=Math.min(.99,Math.sqrt(R())),a=R()*6.283,dy=(f(Math.min(1,u+.02))-f(Math.max(0,u-.02)))/(.04*r);v.set(-dy*Math.cos(a)+(R()-.5)*.5,1,-dy*Math.sin(a)+(R()-.5)*.5).normalize();q1.setFromUnitVectors(up,v);q2.setFromAxisAngle(up,R()*6.283);o.position.set(Math.cos(a)*u*r,f(u)+.03+R()*.12,Math.sin(a)*u*r);o.quaternion.copy(q1).multiply(q2);o.scale.setScalar(sz*(.8+R()*.5));c.setHex(cols[(R()*cols.length)|0]).multiplyScalar(.82+R()*.36)},g);
  g.h=(x,z)=>f(Math.min(1,Math.hypot(x,z)/r));return g};
 // 움직이는 옷 뭉텅이: put(i,자리,각,크기)
 G.bits=(n,ge,cols,p=S)=>{const q=K.inst(ge,G.cm,n,(o,c,i)=>{o.scale.setScalar(.001);c.setHex(cols[i%cols.length])},p),o=new T.Object3D();q.put=(i,x,y,z,rx,ry,rz,s)=>{o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.scale.setScalar(Math.max(.001,s));o.updateMatrix();q.setMatrixAt(i,o.matrix);q.instanceMatrix.needsUpdate=true};return q};
 // 누른 뭉치
 const bT=K.tex(256,160,(x,w,h)=>{let y=0,i=0;while(y<h){const c='#'+new T.Color(G.cols[(i*5+3)%G.cols.length]).getHexString(),e=9+R()*13;x.fillStyle=c;x.fillRect(0,y,w,e+1);x.fillStyle='rgba(0,0,0,.28)';for(let u=0;u<w;u+=8)x.fillRect(u,y+e-2+Math.sin(u*.09+i)*1.6,8,2.4);for(let k=0;k<9;k++){x.fillStyle='rgba(0,0,0,.12)';x.fillRect(R()*w,y,2,e)}y+=e;i++}x.fillStyle='#f6eeda';for(const u of[.2,.5,.8])x.fillRect(w*u-5,0,10,h)}),bM=K.std(0xffffff,.95,{map:bT});
 G.bales=(n,f,p=S)=>K.inst(new T.BoxGeometry(2.4,1.6,1.6,1,1,1),bM,n,(o,c,i)=>{const v=.88+R()*.24;c.setRGB(v,v,v);f(o,c,i)},p);
 // 요 녀석이 낀 뭉치: 파란 층에 빨간 단추, 옆으로 소매
 G.bale=(p=S,k=1)=>{const g=K.grp(0,0,0,p);g.scale.setScalar(k);const cs=[0xb8604e,0xd9cbb0,0x8f9a86,0x2458dc,0xd3a75a,0x7f7486,0xe9e2d2];g.L=cs.map((c,i)=>{const w=K.std(c,.92,i==3?{emissive:0x2458dc,emissiveIntensity:.25}:{});return K.rbox(2.5+(i*7%5)*.04,i==3?.42:.25,1.66+(i*3%4)*.04,.1,w,(i%2-.5)*.05,i<4?i*.23:.88+(i-4)*.23+.0,0,g)});const st=K.std(0xf6eeda,.7);g.st=[-.72,.72].map(x=>K.box(.12,1.72,1.86,st,x,-.02,0,g));
  const m=K.std(0x2458dc,.85,{emissive:0x2458dc,emissiveIntensity:.25}),d=K.std(0x12307f,.8);g.sl=G.arm(m,d,g);g.sl.position.set(.98,.92,.62);const r=g.rb=K.add(new T.CylinderGeometry(.16,.16,.1,20),K.std(0xf01a10,.4,{emissive:0xe80c06,emissiveIntensity:.42}),.1,.9,.9,g);r.rotation.x=PI/2;g.wave=(t,a=.3)=>g.sl.rotation.set(-.6,0,1.75+a*Math.sin(t*4.2));g.wave(0);return g};
 // 사람(얼굴 없는 나무 인형에 팔). 앞은 +z. head: cap bun hair scarf straw
 G.man=(o={},p=S)=>{const c=o.color??0x4a7ab0,g=K.doll({color:c,k:o.k||1.35,x:o.x||0,z:o.z||0},p),h=o.head||'hair',hm=g.hm=K.std(o.hc??0x3a2b24,.85),sph=(r,a)=>K.add(new T.SphereGeometry(r,20,14,0,6.3,0,a),hm,0,1.55,-.02,g);
  if(h=='cap'){K.add(new T.SphereGeometry(.33,20,12,0,6.3,0,1.5),hm,0,1.56,0,g);const v=K.cyl(.25,.25,.05,hm,0,1.6,.24,g,18);v.scale.z=1.1}
  else if(h=='straw'){K.cyl(.12,.62,.24,hm,0,1.7,0,g,22)}
  else if(h=='scarf'){const a=sph(.36,1.95);a.rotation.x=-.42;const b=K.add(new T.ConeGeometry(.5,1.0,18,1,true),new T.MeshStandardMaterial({color:hm.color,roughness:.85,side:T.DoubleSide}),0,1.12,-.09,g);b.scale.z=.8}
  else{const a=sph(.33,1.75);a.rotation.x=-.36;if(h=='bun')K.add(new T.SphereGeometry(.14,14,10),hm,0,1.68,-.32,g)}
  if(o.apron!=null){const a=K.add(new T.CylinderGeometry(.372,.4,.62,18,1,true,-1.05,2.1),K.std(o.apron,.8,{side:T.DoubleSide}),0,.66,0,g);a.scale.z=.9}
  const am=K.std(o.sleeve??c,.8),sk=K.std(0xe9c9a4,.7);g.arms=[-1,1].map(s=>{const a=K.grp(s*.39,1.1,0,g);K.cyl(.095,.1,.52,am,0,-.52,0,a,10);K.add(new T.SphereGeometry(.115,12,10),sk,0,-.56,0,a);return a});
  g.hold=(k,u=k)=>{g.arms[0].rotation.set(-1.35*k,0,-.12*(1-k));g.arms[1].rotation.set(-1.35*u,0,.12*(1-u))};g.hold(0);g.face=(dx,dz)=>g.rotation.y=Math.atan2(dx,dz);return g};
 G.aim=(g,i,x,y,z)=>{g.updateWorldMatrix(true,false);const a=g.arms[i],v=g.worldToLocal(new T.Vector3(x,y,z)).sub(a.position).normalize();a.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),v)};
 G.sit=(g,c)=>{const m=K.add(new T.SphereGeometry(.62,20,12),K.std(c,.85),0,.42,.2,g);m.scale.set(1.12,.46,1);return g};
 G.pop=(g,k)=>{g.visible=k>.01;g.scale.setScalar(Math.max(.01,k)*(g.k0||1))};
 return G};
export default function(K,L,X,DUR){const {T,R,S}=K,G=kit(K),PI=Math.PI;
 // 겨울 아침 골목: 길은 x 쪽으로 뻗고, 담 앞에 초록 통이 섰다
 K.ground(900,['#c9c2b4','#b7b0a2','#d8d2c6'],80,'#c4bdaf');K.box(300,.06,11,K.std(0x8b8d92,.9),0,0,7);K.box(300,.16,3.4,K.std(0xd3ccbe,.95),0,0,-.4);K.inst(new T.BoxGeometry(2.4,.02,.2),K.std(0xf4efe2,.9),40,(o,c,i)=>o.position.set(-100+i*5,.08,7));
 const wt=K.tex(256,128,(x,w,h)=>{x.fillStyle='#e6d6c0';x.fillRect(0,0,w,h);for(let j=0;j<8;j++)for(let i=0;i<9;i++){x.fillStyle=['#c98263','#bd7455','#d39274','#c67d5e'][(R()*4)|0];x.fillRect(i*32-(j%2)*16+2,j*16+2,28,12)}},40,1);
 K.box(160,3,.5,K.std(0xffffff,.95,{map:wt}),0,0,-3.4);K.box(160,.24,.9,0x6d5a50,0,3,-3.4);
 const RF=[0x3f6f9a,0xb5573f,0x5c7a5a,0x8a5a44,0xc9803a];for(let i=0;i<13;i++)K.house({x:-62+i*10.4,z:-10-(i%3)*1.4,w:8,d:7,h:4.6+(i%2)*2.6,rh:2,roof:RF[i%5],wall:[0xf7ecd6,0xf0d8c0,0xfdf8ec][i%3],chim:i%3==0});for(let i=0;i<6;i++)K.apt({x:-75+i*30,z:-46-(i%2)*12,w:20,d:10,floors:7+(i%3)*3,color:['#efe2cf','#e2d3c0','#f3ead9'][i%3]});K.hills(18,560,760,60,120,0x9db09a);K.clouds(9,700,150,60,240,.8);
 for(let i=0;i<7;i++){K.cyl(.12,.17,8,0x8d8578,-45+i*15,0,-1.7,S,8);K.box(1.8,.12,.14,0x5a544c,-45+i*15,7.2,-1.7)}for(const y of[7.35,6.9])K.box(110,.035,.035,0x33383f,0,y,-1.7);
 // 감나무(까치밥 몇 알)
 const bt=K.std(0x6b5142,1);const tr=K.grp(-7.6,0,-5.6);K.cyl(.16,.3,4.6,bt,0,0,0,tr,8);for(let i=0;i<9;i++){const a=K.cyl(.03,.1,2.6,bt,0,0,0,K.grp(0,3+i*.18,0,tr),6);a.parent.rotation.set(.9*Math.sin(i*2.1),i*.7,.9*Math.cos(i*1.7));if(i%2)K.add(new T.SphereGeometry(.2,12,10),K.std(0xff7a1c,.5,{emissive:0xff5a0c,emissiveIntensity:.3}),0,2.6,0,a.parent)}
 // 초록 통. 입(뚜껑)은 앞 위쪽
 const bin=(x,z)=>{const g=K.grp(x,0,z),m=K.std(0x159a55,.45,{emissive:0x0a6a38,emissiveIntensity:.3}),d=K.std(0x0c6a3c,.5);K.rbox(2.9,2.5,2.3,.12,m,0,.2,0,g);K.box(2.9,1.1,.9,m,0,2.7,-.7,g);K.rbox(3.1,.26,2.5,.1,d,0,3.72,0,g);for(const s of[-1,1])K.box(.16,1.1,1.5,m,s*1.37,2.65,.35,g);K.box(2.6,1.05,.1,0x0a1a14,0,2.68,-.2,g);K.box(2.6,.2,2.1,0x0c4a2c,0,0,0,g);g.lid=K.grp(0,2.7,1.12,g);K.rbox(2.56,1.02,.1,.04,K.std(0x1fb868,.45,{emissive:0x0a6a38,emissiveIntensity:.3}),0,0,0,g.lid);K.box(.9,.12,.14,0xf6eeda,0,.72,.08,g.lid);const s=K.sign('헌 옷',1.9,.86,'#fffaf0','#0c6a3c',200);s.position.set(0,1.62,1.17);g.add(s);const u=K.sign('수거함',1.5,.46,'rgba(0,0,0,0)','#fffaf0',120);u.material.transparent=true;u.position.set(0,.8,1.18);g.add(u);return g};
 const B=bin(0,-.6),more=[-22,-11,11,22,33].map(x=>bin(x,-.6));
 const H=G.coat({k:1.35});const bag=[...Array(5)].map((_,i)=>K.add(new T.SphereGeometry(.7,14,10),K.std([0xe9dcc0,0xcfd8de,0xe6c9a8][i%3],.9),0,0,0));
 // 헌 옷 업체 분, 구청 분
 const wk=G.man({color:0xf0a01e,head:'cap',hc:0x1d5a3a,k:1.5}),of=G.man({color:0x4a5a78,k:1.45});const pad=K.box(.7,.9,.06,0xfffaf0,0,-.1,0,of.arms[1]);pad.position.set(0,-.62,.12);pad.rotation.x=1.2;
 // 어머니와 아들, 바늘
 const mo=G.man({color:0xd98a9a,head:'bun',hc:0x2b211d,apron:0xfff3dc,k:1.5}),so=G.man({color:0x2a3040,head:'hair',hc:0x1d1a1a,k:1.3});K.rbox(.6,.62,.3,.08,0x7a4a2c,0,.72,-.42,so);
 const nd=K.grp(0,0,0);const nn=K.cyl(.012,.035,1.25,K.std(0xe9eef4,.15,{metalness:.7,emissive:0x9fb0c0,emissiveIntensity:.35}),0,0,0,nd,8);nn.rotation.x=PI/2;nn.position.set(0,0,.62);const th=new T.Mesh(new T.BufferGeometry(),new T.MeshBasicMaterial({color:0xff4a2c}));th.frustumCulled=false;S.add(th);const TP=[...Array(14)].map(()=>new T.Vector3());const thG=new T.CylinderGeometry(.018,.018,1,5);const TH=[...Array(13)].map(()=>K.add(thG,th.material));
 // 장롱
 const wd=K.grp(0,0,1.6);const wm=K.std(0x6b2f1e,.35),w2=K.std(0x8a4028,.35),pr=K.std(0xf3efe4,.2,{emissive:0xbfe0d8,emissiveIntensity:.35});K.box(5,.4,2,wm,0,0,0,wd);K.box(5.2,.35,2.1,wm,0,4.7,0,wd);K.box(5,4.4,.15,0x3a1a12,0,.35,-.9,wd);for(const s of[-1,1])K.box(.18,4.4,1.9,wm,s*2.42,.35,0,wd);K.cyl(.05,.05,4.8,0xd9b45a,0,0,0,wd,10).rotation.z=PI/2;wd.children[wd.children.length-1].position.set(0,4.15,0);const dr=[-1,1].map(s=>{const g=K.grp(s*2.4,.38,.95,wd);K.box(2.36,4.3,.14,w2,-s*1.18,0,0,g);for(let i=0;i<5;i++){const q=K.add(new T.CylinderGeometry(.2-.02*i,.2-.02*i,.04,6),pr,-s*(1.18+.5*Math.sin(i*2)),.9+i*.6,.09,g);q.rotation.x=PI/2}K.add(new T.SphereGeometry(.1,10,8),pr,-s*2.15,2.1,.14,g);return g});
 const tk=K.truck({kind:'dump',color:0x2a9a6a,load:0xf1e3c4});tk.scale.setScalar(1.15);const hv=K.glow(0xffffff,7,0,2,0,S,0);
 const TX=t=>mix(-60,-1.2,1-Math.pow(1-clamp((t-(X(5)-.6))/2.6),2.4))+(t>L(6)+2.0?Math.pow(t-L(6)-2.0,2)*3.2:0);
 const cam=[[0,2.6,3.6,9.4,.4,2.9,0],[1.5,1.2,3.2,8.2,.2,2.5,0],[X(0)-.3,-2.6,3.4,10.4,0,2.4,0],[L(1)+1.4,2.2,4.8,15,1.4,2.3,0],[X(1),5,5.8,18.5,3.4,2.2,0],[L(2)+.8,2.4,4.2,12,0,3.0,1],[X(2),-1.4,3.6,10,0,2.7,2],[L(3)+1.5,-.7,3.0,7.6,0,2.5,2.6],[X(3)-.5,.2,2.9,7.0,0,2.55,2.6],[L(4)+1.5,1.4,3.6,10.6,0,1.9,2.4],[X(4),-1.8,3.2,9.6,0,1.9,2.4],[L(5)+.7,-1.6,4.6,14.6,0,2.2,1.6],[X(5)-.7,1.4,4.2,13.2,0,2.2,1.8],[L(6)+.6,1,6,18.5,-1,1.8,4],[L(6)+2.2,3,6,18.5,1,1.8,5],[DUR,17,6.5,19,17,1.8,5]];
 return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),44);K.env('day','gold',.35,120,900,34,c[3],0,2);K.hud('','',0);K.note('',0);
  // 꿀꺽: 겉옷이 날아와 통 입으로
  const e=sm(.12,1.0,t),gu=sm(.85,1.35,t),out=back(L(2)+.1,L(2)+1.1,t);let x,y,z,s=1.35,ry=0,rz=0,sy=1;
  if(t<L(2)){x=mix(3.7,0,e);y=mix(1.5,2.25,e)+1.0*Math.sin(PI*e);z=mix(2.6,1.6,e);rz=mix(-.7,.15,e);y=mix(y,1.6,gu);z=mix(z,-.6,gu);s*=1-.85*gu;H.flap(t,1.7,13)}
  else{y=mix(2.9,1.35,out)+(1-out)*0+1.2*Math.sin(PI*clamp((t-L(2)-.1)/1.0));x=0;z=mix(0,2.6,out);s*=Math.max(.05,out);ry=(1-sm(L(2)+.2,X(2)-.2,t))*-6.28;H.sp(.25+.12*Math.sin(t*2.2),.25+1.9*sm(L(2)+1.6,L(2)+2.2,t)*(1-sm(X(2)-.3,X(2)+.3,t))+.25*Math.sin(t*9)*sm(L(2)+1.8,L(2)+2.2,t)*(1-sm(X(2)-.3,X(2)+.2,t)))}
  const inW=sm(L(5)+.1,L(5)+1.0,t),ow=sm(X(5)-1.0,X(5)-.2,t),dc=sm(L(5)+1.1,L(5)+1.9,t)*(1-sm(X(5)-1.5,X(5)-.8,t)),j=sm(L(6)+.5,L(6)+1.4,t);
  if(t>L(5)){y=mix(1.35,1.1,inW);z=mix(2.6,1.6,inW);z=mix(z,3.4,ow);if(j>0){x=mix(0,TX(t)-1.6,j);y=mix(1.35,2.4,j)+2.2*Math.sin(PI*j);z=mix(3.4,6.4,j);H.flap(t,.8*(1-j)+.3,9)}}
  H.visible=!(t>1.36&&t<L(2)+.1);H.position.set(x,y+(t>L(2)+1&&t<L(5)?.07*Math.sin(t*1.8):0),z);H.scale.setScalar(s);H.rotation.set(0,ry,rz);H.rm.emissiveIntensity=.42+.3*sm(L(3)+1,L(3)+2,t)*(1-sm(X(3)+.4,X(3)+1,t))*(.6+.4*Math.sin(t*6));
  const lid=sm(.1,.5,t)*(1-sm(1.3,1.5,t))+.55*Math.max(0,Math.sin((t-1.5)*9))*Math.exp(-(t-1.5)*2.4)*(t>1.5?1:0)+sm(L(2)-.2,L(2)+.1,t)*(1-sm(L(2)+.9,L(2)+1.3,t));B.lid.rotation.x=lid*1.25;
  const g1=t>1.3?Math.exp(-(t-1.3)*3.2)*Math.sin((t-1.3)*15):0;B.scale.set(1+.13*g1,1-.12*g1,1+.13*g1);B.rotation.z=.03*Math.sin(t*7)*sm(X(0)-2.2,X(0)-1.8,t)*(1-sm(X(0),X(0)+.4,t));
  more.forEach((b,i)=>G.pop(b,back(L(1)+1.9+i*.28,L(1)+2.5+i*.28,t)*(1-sm(L(2)-.3,L(2)+.3,t))));
  const pk=back(L(1),L(1)+.5,t)*(1-sm(L(2)-.4,L(2),t)),qk=back(L(1)+1.9,L(1)+2.4,t)*(1-sm(L(2)-.4,L(2),t));wk.k0=1.5;of.k0=1.45;G.pop(wk,pk);wk.position.set(-2.5,.16+.12*Math.abs(Math.sin(t*5))*(t<X(1)?1:0),1.0);wk.rotation.y=.8;wk.hold(.2,.75+.2*Math.sin(t*5));G.pop(of,qk);of.position.set(3.0,.16,1.4);of.rotation.y=-.6;of.hold(0,.8);
  // 단추 달기
  const mk=back(L(4)-.05,L(4)+.5,t)*(1-sm(L(5)-.3,L(5)+.1,t)),sk=back(L(4)+.4,L(4)+.95,t);mo.k0=1.5;so.k0=1.3;G.pop(mo,mk);mo.position.set(-2.2,.1,2.9);mo.rotation.y=1.15;mo.hold(.25,.95+.12*Math.sin(t*6));G.pop(so,sk*(1-sm(L(6)+1.2,L(6)+1.7,t)));const old=sm(X(5)-1.6,X(5)-1.2,t);so.position.set(mix(2.2,3.9,sm(L(5)-.3,L(5)+.4,t)),.1+.34*Math.abs(Math.sin(t*8))*(t<X(4)?1:0),2.7);so.rotation.y=mix(-.5,-.9,inW);so.hold(.2+.5*ow);so.hm.color.setHex(0x1d1a1a).lerp(new T.Color(0xd9d9dc),old);
  const nk=sm(L(4)+.5,L(4)+.9,t)*(1-sm(X(4)-.4,X(4),t)),ph=(t-L(4))*4.4,rx=H.position.x,ry2=H.position.y+1.06*1.35,rz2=H.position.z+.45;nd.visible=nk>.01;nd.position.set(rx-.08+.12*Math.cos(ph*.5),ry2+.1*Math.sin(ph*.5),rz2+.12+.28*(1+Math.sin(ph)));nd.rotation.set(.25,-.5,0);
  const hx=nd.position.x-1.25*Math.sin(.5)*.98,hz=nd.position.z+1.25*Math.cos(.5)*.95,hy=nd.position.y-.3;for(let i=0;i<14;i++){const k=i/13;TP[i].set(mix(hx,rx-1.2,k),mix(hy,ry2-.2,k)-.55*Math.sin(PI*k),mix(hz,rz2+.2,k))}TH.forEach((m,i)=>{const a=TP[i],b=TP[i+1];m.visible=nk>.01;m.position.copy(a).add(b).multiplyScalar(.5);m.scale.y=a.distanceTo(b)*1.05;m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.clone().sub(a).normalize())});
  // 장롱
  const wk2=back(L(5)-.1,L(5)+.55,t)*(1-sm(L(6)-.1,L(6)+.5,t));wd.k0=1;G.pop(wd,wk2);dr.forEach((d,i)=>d.rotation.y=(i?1:-1)*mix(1.9,0,dc));
  // 트럭
  const X0=TX(t);tk.visible=t>X(5)-.7;tk.position.set(X0,.06,6.4);tk.wh.forEach(w=>w.rotation.y=-X0/.6);bag.forEach((b,i)=>{b.visible=tk.visible;b.position.set(X0-3.6+(i%3)*1.05,1.95+(i>2?.5:0),6.0+(i%2)*.8);b.scale.set(1,.8,1)})}}
export const cues=(L,X,DUR)=>[[.05,'whoosh',.25,.8,300,900],[1.3,'thud',.45,70,.5],[1.5,'clang',.16],[1.95,'thud',.2,90,.3],[L(1)+.1,'pop',.2,420],...[0,1,2,3,4].map(i=>[L(1)+1.9+i*.28,'pop',.16,360+i*60]),[L(2)+.15,'pop',.35,520],[L(2)+.2,'whoosh',.16,1,300,900],[L(3)+1.3,'bell',.2,1046,1.2],...[0,1,2].map(i=>[L(4)+1.0+i*1.35,'tick',.2]),[L(5)+.1,'thud',.2,80,.4],[L(5)+1.8,'thud',.25,64,.5],[X(5)-1.3,'clang',.07],[X(5)-.5,'wind',.08,3,220,.6,1],[L(6)+1.4,'thud',.22,90,.3],[L(6)+1.7,'horn',.1,220,.4]];
