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
 // 밤 고속도로. 트럭은 제자리(앞은 +x), 세상이 -x 로 흐른다
 const V=15,LEN=520;const loop=[];const put=(g,x)=>{loop.push([g,x]);return g};
 K.ground(2200,['#26344e','#2c3d5a','#223049','#304362'],90,'#2a3a56');K.box(2400,.1,30,K.std(0x3a4356,.55,{metalness:.2}),0,0,-3);
 const dm=K.std(0xffe9a0,.8,{emissive:0xffe08a,emissiveIntensity:.5});for(let i=0;i<LEN/13;i++)for(const z of[2.6,-3.4]){const b=K.box(5,.04,.28,dm,0,.12,z);b.castShadow=false;put(b,i*13)}for(const z of[9.6,-15.6]){K.box(2400,.05,.3,K.std(0xffffff,.8,{emissive:0xffffff,emissiveIntensity:.25}),0,.12,z)}K.box(2400,.9,.3,0x9aa6b8,0,.5,-17);
 for(let i=0;i<LEN/26;i++){const g=K.grp(0,0,-18.4);K.cyl(.14,.2,11,0x54607a,0,0,0,g,8);K.box(.24,.2,4.4,0x54607a,0,11,2,g);K.glow(0xffc66a,15,0,10.8,4,g,.85);put(g,i*26)}
 const snowT=K.std(0xeef4ff,.95,{emissive:0x8fa8d8,emissiveIntensity:.18}),grn=K.std(0x2f6a5a,.9,{emissive:0x1a4038,emissiveIntensity:.4}),cg=new T.ConeGeometry(1,1,8);for(let i=0;i<52;i++){const g=K.grp(0,0,-27-R()*46),h=7+R()*7;const a=K.add(cg,grn,0,h/2,0,g);a.scale.set(h*.3,h,h*.3);const b=K.add(cg,snowT,0,h*.8,0,g);b.scale.set(h*.21,h*.5,h*.21);put(g,i*LEN/52+R()*6)}
 for(let i=0;i<9;i++){const h=K.house({z:-44-R()*30,w:10,d:8,h:4.6,rh:3,roof:0xe9f1fb,wall:0xbfae98,chim:false});h.wm.emissiveIntensity=1.6;h.rotation.y=(R()-.5)*.6;put(h,i*LEN/9+R()*20)}
 K.hills(18,430,900,80,230,0x3a5078);const moon=K.add(new T.SphereGeometry(16,24,18),new T.MeshBasicMaterial({color:0xfff3cf,fog:false}),-170,170,-620);moon.castShadow=false;K.glow(0xffe9b0,150,-170,170,-620,S,.5);
 {const m=new T.PointsMaterial({color:0xffffff,size:3.2,sizeAttenuation:false,fog:false});const a=[];for(let i=0;i<260;i++){const q=R()*6.28,e=.12+R()*1.1;a.push(Math.cos(q)*Math.cos(e)*2400,Math.sin(e)*2400,Math.sin(q)*Math.cos(e)*2400)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));S.add(new T.Points(g,m))}
 // 큰 트럭: 짐칸 속이 보인다. 짐칸 x -9.5~5.5, y 2.2~9.4, z -2.7~2.7
 const tr=K.grp(0,0,0);const wh=K.std(0xfaf8f0,.55,{emissive:0xb8c4e0,emissiveIntensity:.16}),dk=0x2d3340;
 const X0=-9.5,X1=5.5,Y0=2.2,Y1=9.4,ZD=2.75,LX=X1-X0;
 K.box(19,.7,3.6,dk,-.2,1.3,0,tr);K.box(LX,.3,ZD*2,wh,(X0+X1)/2,Y0-.3,0,tr);K.box(LX,.3,ZD*2,wh,(X0+X1)/2,Y1,0,tr);K.box(LX,Y1-Y0,.2,K.std(0xd8c7a8,.9,{emissive:0xffc070,emissiveIntensity:.2}),(X0+X1)/2,Y0,-ZD+.1,tr);for(const x of[X0+.1,X1-.1])K.box(.25,Y1-Y0,ZD*2,wh,x,Y0,0,tr);
 const pn=K.box(LX,Y1-Y0,.18,wh,(X0+X1)/2,Y0,ZD,tr);const st=K.box(LX,.7,.2,K.std(0xffc62e,.5,{emissive:0xc88a00,emissiveIntensity:.3}),0,-1.6,.04,pn);
 const cb=K.std(0x2f7fd8,.35,{emissive:0x14407c,emissiveIntensity:.4});K.rbox(4.2,5.4,5.2,.55,cb,8.2,1.5,0,tr);K.box(.25,2.1,4.4,K.std(0x203448,.15,{metalness:.4,emissive:0x5a80b0,emissiveIntensity:.3}),10.25,4.1,0,tr);K.box(1.7,1.6,.1,K.std(0x203448,.15,{emissive:0x5a80b0,emissiveIntensity:.3}),8.7,4.4,2.6,tr);
 const ws=[];for(const x of[8.2,-3.6,-5.9,-8.2])for(const z of[-2.1,2.1]){const w=K.add(new T.CylinderGeometry(1.15,1.15,.8,22),K.std(0x1c1f27,.9),x,1.2,z,tr);w.rotation.x=PI/2;const h=K.add(new T.CylinderGeometry(.55,.55,.84,6),K.std(0xc9d0da,.4,{metalness:.5}),x,1.2,z,tr);h.rotation.x=PI/2;ws.push(h)}
 for(const z of[-1.8,1.8]){K.glow(0xfff2c8,7,10.6,2.6,z,tr,1);K.box(.2,.6,.9,K.std(0xffffff,.4,{emissive:0xfff0b8,emissiveIntensity:2}),10.3,2.3,z,tr);K.glow(0xff3a2a,3,-9.8,2,z,tr,.9)}
 const bm=new T.Mesh(new T.PlaneGeometry(26,10),new T.MeshBasicMaterial({map:K.tex(256,128,(x,w,h)=>{const q=x.createLinearGradient(0,0,w,0);q.addColorStop(0,'rgba(255,236,180,.85)');q.addColorStop(1,'rgba(255,236,180,0)');x.fillStyle=q;x.beginPath();x.moveTo(0,h*.36);x.lineTo(w,0);x.lineTo(w,h);x.lineTo(0,h*.64);x.fill()}),transparent:true,opacity:.6,blending:T.AdditiveBlending,depthWrite:false}));bm.rotation.x=-PI/2;bm.position.set(23,.2,0);tr.add(bm);
 const li=new T.PointLight(0xffe0b0,0,30,1.0);li.position.set(-2,8.0,8.5);S.add(li);
 // 짐칸을 꽉 채운 상자. 요 녀석 자리(hx,hy)는 비워 둔다
 const HX=-1.6,HY=Y0+2.45;const Bx=[];{const rows=[1.2,1.25,1.7,1.35,1.3];let y=Y0;rows.forEach((h,r)=>{for(let z=0;z<2;z++){let x=X0+.35;while(x<X1-.5){let w=Math.min(1.1+((r*7+Bx.length*5)%9)*.17,X1-.3-x);if(w<.7)break;const cx=x+w/2;if(!(z==0&&r==2&&x+w>HX-2.9&&x<HX+3.0))Bx.push([cx,y+h/2,z?-1.4:1.15,w-.06,h-.05,z?2.2:2.5]);x+=w}}y+=h})}
 const cq=G.cards(Bx.length,(o,c,i)=>{const b=Bx[i];o.position.set(b[0],b[1],b[2]);o.scale.set(b[3],b[4],b[5])},tr);
 const rice=K.rbox(2.5,1.62,2.3,.38,K.std(0xfffaf0,.9,{emissive:0x9a9080,emissiveIntensity:.15}),HX-2.05,HY,1.2,tr);const s1=K.sign('쌀',1.5,1.1,'#2a8f5a','#ffffff',160);s1.position.set(0,0,1.18);rice.add(s1);
 const shoe=K.rbox(2.2,1.3,2.2,.06,K.std(0x2f7fd8,.6,{emissive:0x14407c,emissiveIntensity:.25}),HX+2.0,HY,1.2,tr);const s2=K.sign('신발',1.6,.8,'#ffffff','#1f4f96',160);s2.position.set(0,0,1.13);shoe.add(s2);K.box(2.3,.3,2.3,0xf0ede4,0,.52,0,shoe);
 const hr=G.hero(tr,1.42);hr.rm.transparent=hr.tm.transparent=hr.lm.transparent=true;const bt=G.bottle(hr,1);bt.position.set(0,.08,.1);
 // 한 사람이 일 년에 받는 상자: 21개, 125개
 const one=G.man({color:0x2a9f7a,hair:0x3a2a22,k:2.3},tr);const U=1.12,P1=[],P2=[];for(let i=0;i<21;i++){const l=i<12?0:i<18?1:2,k=i<12?i:i<18?i-12:i-18;const nx=l==0?4:3;P1.push([(k%nx-(nx-1)/2)*1.25,l*U,((k/nx|0)-(l<1?1:.5))*1.2*(l<2?1:0)])}for(let i=0;i<125;i++)P2.push([(i%5-2)*U,(i/25|0)*U,((i/5|0)%5-2)*1.02]);
 const pq=G.cards(125,(o,c,i)=>{},tr);const ob=new T.Object3D();
 // 하루 천팔백만 상자: 사방에서 달리는 트럭 불빛
 const RD=[];for(let r=0;r<12;r++){const z=-30-r*(15+r*.9),k=r%2?1:-1;const b=K.box(2400,.08,9,K.std(0x3c465a,.6),0,.02+r*.004,z);b.castShadow=false;b.visible=false;RD.push([z,k,b])}
 const TN=432,tg=new T.BoxGeometry(1,1,1),tl=K.inst(tg,K.std(0xffffff,.5,{emissive:0x9aa8c8,emissiveIntensity:.6}),TN,(o,c,i)=>{}),tc=K.inst(tg,K.std(0xffffff,.5,{emissive:0x5a6a90,emissiveIntensity:.6}),TN,(o,c,i)=>c.setHex([0x2f7fd8,0xe0a21c,0x2a9f7a,0xd8508c,0xf0ede4][i%5])),th=K.inst(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({color:0xfff0b8}),TN,()=>{}),tb=K.inst(tg,K.std(0xffffff,.9,{map:G.cardT,emissive:0xc98a48,emissiveMap:G.cardT,emissiveIntensity:.5}),TN,(o,c,i)=>c.setHex(G.cc[i%6]));const all=[tl,tc,th,tb];
 const cam=[[0,17,6.4,24,1.5,4.2,0],[L(0)+3.4,8,6.6,23,-1,4.6,0],[X(0)+.4,-1,6.2,18,-1.6,4.9,0],[L(1)+2.2,-2.2,5.6,13.2,-1.7,4.3,0],[X(1)+.2,-1.2,5.2,11.6,-1.5,4.1,0],[L(2)+2.6,4,10.5,27,-1.6,9.0,0],[X(2)+.2,2,11.2,25.6,-1.6,9.4,0],[X(3)+.4,-7,12.4,27.5,-1.4,10.2,0],[L(4)+2.3,-26,38,52,0,-1,-34],[X(4)+.3,-14,42,54,3,-3,-37],[L(5)+.3,-12.5,24,34,1,1,-16],[L(5)+2.4,-9,6.6,14.5,-2.2,4.2,0],[X(5)+.2,-4.2,5.4,9.0,-1.7,4.0,.6],[DUR,-3.8,5.3,8.8,-1.7,4.0,.6]];
 return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),44);const wide=sm(L(4)-.3,L(4)+1.2,t)*(1-sm(X(4)+1.2,L(5)+1,t));K.env('night','night',0,260+300*wide,1500,30+60*wide,0,0,wide*-30);K.hemi.intensity=1.6;K.hud('','',0);K.note('',0);
  const o=V*t;loop.forEach(([g,x])=>{const k=((x-o)%LEN+LEN)%LEN;g.position.x=k-LEN/2;g.visible=!(wide>.35&&g.position.z<-22)});
  tr.position.y=.05*Math.sin(t*17)+.04*Math.sin(t*7.3);ws.forEach(w=>w.rotation.y=-o/1.15);
  // 옆벽이 위로 스르륵
  const op=sm(L(0)+3.0,X(0)+.7,t);pn.position.set((X0+X1)/2,mix((Y0+Y1)/2,Y1+.35,op),mix(ZD,ZD+3.4,op));pn.rotation.x=-PI/2*op*.94;li.intensity=17*op*(1-.4*wide);
  // 요 녀석
  const jg=Math.sin(t*9)*.03+.05*Math.max(0,Math.sin(t*2.6))**6;hr.position.set(HX,Y0+2.45+Math.abs(jg),1.75);hr.rotation.set(0,.06*Math.sin(t*2.1),.05*Math.sin(t*4.3));hr.scale.setScalar(1.42+.12*Math.sin(clamp((t-L(1)-2.6)/1.2)*PI));
  const xr=sm(L(5)+2.2,L(5)+3.0,t);hr.rm.opacity=hr.tm.opacity=1-.8*xr;hr.lm.opacity=1-xr;hr.ps.forEach(m=>m.visible=xr<.95);hr.rm.depthWrite=hr.tm.depthWrite=xr<.3;bt.visible=xr>.03;bt.rotation.z=.16*Math.sin(t*4.3)*xr;
  // 지붕 위에 쌓이는 한 사람 몫
  const on=back(L(2)+.5,L(2)+1.2,t),of=1-sm(L(4)+.4,L(4)+1.1,t);one.visible=on*of>.01;one.scale.setScalar(Math.max(.01,2.3*on*of));one.position.set(3.4,Y1+.3+.1*Math.abs(Math.sin(t*3)),.6);one.arms[0].rotation.z=-1.0-.4*Math.sin(t*5)*sm(L(3),L(3)+.5,t);one.arms[1].rotation.z=1.0+.4*Math.sin(t*5)*sm(L(3),L(3)+.5,t);
  for(let i=0;i<125;i++){const p=P2[i],q=i<21?P1[i]:null;let a=i<21?L(2)+3.0+i*.13:L(3)+.35+(i-21)*.028,u=clamp((t-a)/.5);let x=p[0],y=p[1],z=p[2];if(q){const m=sm(L(3)+.1,L(3)+.7,t);x=mix(q[0],p[0],m);y=mix(q[1],p[1],m);z=mix(q[2],p[2],m)}ob.position.set(-4.2+x,Y1+.3+.52+y+(1-u*u)*7,z);ob.rotation.set(0,(1-u)*2,0);const k=(u>0?1:0)*of;ob.scale.set(1.08*k||.001,1.06*k||.001,.98*k||.001);ob.updateMatrix();pq.setMatrixAt(i,ob.matrix)}pq.instanceMatrix.needsUpdate=true;pq.visible=t>L(2)+2.8&&of>.01;
  K.lab('y',t<L(3)-.1?'2010년':'요즘',-4.2,t<L(3)-.1?Y1+5.2:Y1+7.6,0,(t<L(3)-.1?sm(L(2)+3.2,L(2)+3.7,t)*(1-sm(L(3)-.5,L(3)-.2,t)):sm(L(3)+2.2,L(3)+2.8,t)*(1-sm(L(4)-.2,L(4)+.2,t))));
  // 온 나라의 트럭
  RD.forEach(([z,k,b])=>b.visible=wide>.35);all.forEach(q=>q.visible=wide>.02);if(wide>.02){for(let i=0;i<TN;i++){const r=i%12,[z,s]=RD[r],k=1.35*sm(r*.04,.5+r*.04,wide);const p=(((i/12|0)*13.4+(i*37%7)+s*(V+4+r%3*3)*t)%482+482)%482-241,zz=z+((i/12|0)%2?2.3:-2.3);const f=(m,x,y,w,h,d)=>{ob.position.set(p+s*x*1.35,y*k,zz);ob.rotation.set(0,0,0);ob.scale.set(w*k||.001,h*k||.001,d*k||.001);ob.updateMatrix();m.setMatrixAt(i,ob.matrix)};f(tl,-1.6,2.4,8.4,1.0,3.2);f(tb,-1.6,4.4,7.4,3.1,2.9);f(tc,4.6,2.9,3,3.6,3.1);f(th,6.3,1.9,.5,.9,2.8)}all.forEach(q=>q.instanceMatrix.needsUpdate=true)}}}
export const cues=(L,X,DUR)=>[[0,'wind',.12,DUR,150,1,1],[L(0)+3,'rise',.14,2.6,120,420],[X(0)+.7,'thud',.18,110,.3],[L(1)+2.7,'pop',.2,400],[L(2)+.6,'pop',.2,300],...[...Array(10)].map((_,i)=>[L(2)+3.2+i*.27,'pop',.12,300+i*22]),...[...Array(16)].map((_,i)=>[L(3)+.6+i*.18,'pop',.12,260+i*26]),[L(4)+.2,'whoosh',.24,2,180,900],[L(4)+2.6,'horn',.07,210,.6],[X(4)+.4,'horn',.05,260,.5],[L(5)+2.3,'rise',.08,.8,400,1200],[L(5)+3.4,'clang',.06]];
