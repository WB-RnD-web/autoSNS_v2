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
 // 눈 온 저녁, 나란한 두 동네. 할머니 동네는 왼쪽(x -20), 딸네 동네는 오른쪽(x 26). 길은 z 8
 K.ground(1200,['#f4f7fb','#e2eaf3','#ffffff','#d6e1ee'],70,'#eaf0f7');
 const road=K.box(1400,.08,8.4,K.std(0x8d97a6,.6),0,0,8.4);K.inst(new T.BoxGeometry(3,.05,.25),K.std(0xffe9a0,.8),90,(o,c,i)=>o.position.set(-400+i*9,.1,8.4));for(const s of[-1,1])K.inst(new T.SphereGeometry(1,8,6),K.std(0xffffff,1),120,(o,c,i)=>{o.position.set(-300+i*5+R()*3,-.2,8.4+s*(4.9+R()*.5));o.scale.set(1.8+R()*1.6,.55+R()*.4,.8)});
 const RF=[0x3f5f8a,0xc05238,0x4a7a5a,0x7a5a4a,0xc4702a];const hs=[];const house=(x,z,w,i,ry=0)=>{const h=K.house({x,z,w,d:6.4,h:4,rh:2.6,roof:RF[i%5],wall:[0xf7ecd6,0xfdf7ea,0xf0dcc4][i%3],ry,chim:i%2==0});const sn=new T.Shape();sn.moveTo(-w/2-.4,0);sn.lineTo(0,2.75);sn.lineTo(w/2+.4,0);sn.lineTo(w/2-.6,0);sn.lineTo(0,2.0);sn.lineTo(-w/2+.6,0);const q=K.add(new T.ExtrudeGeometry(sn,{depth:7.6,bevelEnabled:false}),K.std(0xffffff,.95),0,4.35,-3.8,h);hs.push(h);return h};
 house(-20,-4,9,1);house(-33,-6,8.5,0,.1);house(-44,-3,8,2,-.1);house(-27,-19,9,4);house(-41,-21,9,3);house(-13,-20,8,2);
 house(27,-4,9,3);house(39,-6,8.5,4,-.1);house(51,-3,8,0);house(33,-19,9,2);house(47,-21,9,1);house(21,-20,8,0);
 // 뒤쪽 산과 나무
 K.hills(20,420,820,70,190,0xb9c9dc);const tree=(n,f)=>{const P=[...Array(n)].map((_,i)=>f(i));K.inst(new T.ConeGeometry(1,1,8),K.std(0x3f7a5a,.9),n,(o,c,i)=>{o.position.set(P[i][0],P[i][2]*.55,P[i][1]);o.scale.set(P[i][2]*.3,P[i][2],P[i][2]*.3)});K.inst(new T.ConeGeometry(1,1,8),K.std(0xffffff,.95),n,(o,c,i)=>{o.position.set(P[i][0],P[i][2]*.82,P[i][1]);o.scale.set(P[i][2]*.2,P[i][2]*.52,P[i][2]*.2)})};
 tree(70,i=>[-80+R()*190,-34-R()*70,5+R()*5]);tree(9,i=>[-6+(i%5)*5.5,-8-R()*14,4+R()*3]);tree(60,i=>[-330+R()*230,-40-R()*180,9+R()*8]);
 const lamps=[];for(const x of[-36,-8,14,42]){K.cyl(.1,.14,6,0x55606e,x,0,3.2,S,8);K.box(.2,.14,1.6,0x55606e,x,6,3.9);lamps.push(K.glow(0xffd98a,6,x,5.8,4.6,S,.8))}
 // 멀리 대전
 const DJ=[-250,-190];{const m=K.std(0x46587a,.8,{emissive:0xffd58a,emissiveIntensity:.9,emissiveMap:K.tex(120,192,(x,w,h)=>{x.fillStyle='#000';x.fillRect(0,0,w,h);for(let j=0;j<12;j++)for(let i=0;i<6;i++)if(R()<.6){x.fillStyle='#ffe2a0';x.fillRect(i*20+4,j*16+4,12,8)}})});K.inst(new T.BoxGeometry(1,1,1),m,34,(o,c,i)=>{const h=16+R()*40,a=R()*6.28,d=12+R()*52;o.position.set(DJ[0]+Math.cos(a)*d,h/2,DJ[1]+Math.sin(a)*d*.6);o.scale.set(10+R()*6,h,10)});K.glow(0xffd070,190,DJ[0],20,DJ[1],S,.55)}
 const rt=K.route([[-16,1,9],[-50,1.5,9],[-96,2,-8],[-120,2,-60],[-170,2,-90],[-196,2,-140],[DJ[0]+18,3,DJ[1]+26]],{color:0xffc21f,w:.95});
 // 주인공, 할머니, 딸, 기사님, 트럭
 const H=G.hero(S,3);H.rm.transparent=H.tm.transparent=H.lm.transparent=true;const bt=G.bottle(H,1);bt.position.set(0,.08,.12);
 const gm=G.man({color:0xb45fc4,vest:0xf2dcea,hair:0xf3f1ec,k:1.55}),da=G.man({color:0x1fa392,hair:0x4a3226,k:1.5,x:25,z:1.6}),dv=G.man({color:0x2f6fd0,vest:0xffc62e,k:1.55});
 const tk=K.truck({kind:'box',color:0x2f7fd8,load:0xfdfbf4,z:8.4,ry:PI});tk.scale.setScalar(1.3);K.box(.06,2.6,2.2,0x232833,-4.31,1.35,0,tk);const drs=[-1,1].map(s=>{const g=K.grp(-4.42,1.3,s*1.22,tk);K.box(.1,2.7,1.2,0xf2efe6,0,0,-s*.6,g);return g});const hl=[-.8,.8].map(z=>K.glow(0xfff0c0,3,4.4,1.3,z,tk,.8));
 // 얼음판
 const ice=K.add(new T.CircleGeometry(3.1,30),K.std(0xbfe6fb,.08,{metalness:.25,emissive:0x8fd0f0,emissiveIntensity:.35}),-11.4,.13,8);ice.rotation.x=-PI/2;ice.scale.set(1.35,.8,1);const gl=[0,1,2,3].map(i=>K.glow(0xffffff,1.6,-13.6+i*1.5,.4,7.2+(i%2)*1.6,S,0));
 // 갈림길 팻말
 const sg=K.grp(-15.5,0,14.6);K.cyl(.16,.2,5.2,0x7a4a2c,0,0,0,sg,10);const bd=(txt,y,dir,col)=>{const s=new T.Shape();[[-2,-.62],[1.6,-.62],[2.4,0],[1.6,.62],[-2,.62]].forEach((p,i)=>i?s.lineTo(p[0]*dir,p[1]):s.moveTo(p[0]*dir,p[1]));const g=K.grp(dir*.7,y,0,sg);K.add(new T.ExtrudeGeometry(s,{depth:.16,bevelEnabled:false}),K.std(col,.7),0,0,.1,g);const q=K.sign(txt,3.1,1.0,'rgba(0,0,0,0)','#ffffff',150);q.material.transparent=true;q.position.set(-dir*.1,0,.3);g.add(q)};bd('옆 동네',4.4,1,0x2a8f6a);bd('대전',3.0,-1,0xd2571f);
 const snow=K.fall(380,[90,34,60],new T.SphereGeometry(.09,5,4),new T.MeshBasicMaterial({color:0xffffff}));
 const Y=2.95,T5=L(5)+1.7;
 const cam=[[0,-9,4.6,21,-11,3,8],[1.7,-3,6,24,-3,3.4,5],[2.9,2,13,40,-14,3,0],[4.6,24,50,86,-86,0,-62],[X(0)+.4,34,56,92,-104,0,-74],[X(1)-3.0,14,32,62,-56,2,-26],[X(1)-1.1,-8,9,27,-17,2.8,5],[X(1)+.5,-11,5,19.5,-15.4,2.5,6.6],[L(2)+1,-12.5,3.6,13.6,-16.6,2.2,5],[L(2)+3.4,-10,4,14.4,-13,2.4,4],[L(2)+5.2,17,5,16.4,24,2.6,1],[X(2)-.1,19,4.6,14.6,25.2,2.4,1],[L(3)+1.0,-6,4.6,17.5,-11,1.8,7.6],[X(3)-.2,-8.4,3.9,15.2,-12,1.7,7.4],[L(4)+1.3,-14.7,3.1,11.4,-15.6,1.6,6.8],[X(4)-.5,-14.6,2.9,10.9,-15.5,1.6,6.8],[L(5)+1.5,-9.6,4.2,17.2,-17.2,2.1,7],[X(5)-.6,-11.4,4.8,18.6,-20.6,2.3,7],[L(6)+.4,-8,4.9,24,-18.5,2.6,8],[DUR,-10,6.6,28.4,-25,2.6,5]];
 return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),44);K.sched([[0,'day'],[L(1)+1,'gold',4],[L(2)+1,'dusk',5]],t,3,260,1500,t>2.6&&t<X(1)-1?150:44,c[3],0,c[5]);K.hud('','',0);K.note('',0);if(t>L(2)){K.hemi.intensity*=1.35;K.sun.intensity*=1.5}
  snow(t,.09,c[3],0,c[2]-39,1);
  const nt=sm(L(2),L(2)+4,t);hs.forEach(h=>h.wm.emissiveIntensity=.35+1.1*nt);lamps.forEach(g=>g.material.opacity=.3+.6*nt);
  // 0~1줄: 옆 동네로 뛰다가 휙 딸려 갔다가 돌아온다
  const u=clamp(t/2.55),hopx=mix(-17,-1.5,u),hopy=t<2.55?2.3*Math.abs(Math.sin(u*PI*3)):0;const go=sm(2.75,5.6,t),bk=sm(L(1)+.7,X(1)-1.5,t),q=go*(1-bk);
  rt.set(t<X(1)+.6?Math.max(.001,sm(2.7,4.9,t)):0);rt.material.transparent=true;rt.material.opacity=1-sm(X(1)-.4,X(1)+.4,t);
  const ph=sm(X(1)-.3,X(1)+.3,t);
  let q0=null;if(t<X(1)+.45){const p=rt.pt(q),b=sm(2.55,3.1,t),k=mix(3,24,Math.sqrt(q));H.scale.setScalar(k*(1-.55*sm(X(1)-1.4,X(1),t)));H.position.set(mix(hopx,p.x,b),mix(hopy,p.y+(1-q)*1.4*Math.abs(Math.sin(t*5))*(q>.01?1:0),b),mix(8.4,p.z,b));q0=[H.position.clone(),H.scale.x];H.rotation.set(0,mix(.35,-.5,b)+(bk>.98?1.0*Math.sin((t-X(1)+1.5)*3):0),t<2.55?-.22*Math.cos(u*PI*6):.12*Math.sin(t*9)*(q>.02&&q<.98?1:0))}
  K.lab('a','옆 동네',27,9.4,-3,sm(.25,.55,t)*(1-sm(2.6,2.9,t)));K.lab('d','대전',DJ[0],72,DJ[1],sm(4.2,4.8,t)*(1-sm(X(1)-2.6,X(1)-2.1,t)));
  // 할머니
  const sl=sm(L(3)+.3,L(3)+1.5,t),bk2=sm(X(3)-.5,X(3)+.5,t),w=Math.sin(Math.min(1,clamp((t-L(3)-1.3)/2.6))*PI);const gx=mix(-16.4,-12.6,sl*(1-bk2)),gz=mix(5.4,7.6,sl*(1-bk2))+.55*bk2;gm.position.set(gx+.35*w*Math.sin(t*5.2),.06,gz);gm.rotation.set(-.12*w,.45*(1-sl*(1-bk2)),.26*w*Math.sin(t*5.2));gm.visible=t>X(1)-2.6;
  gl.forEach((g,i)=>g.material.opacity=sm(L(3)-.3,L(3)+.4,t)*(1-sm(X(3)+.4,X(3)+.9,t))*(.4+.6*Math.abs(Math.sin(t*3+i*1.7))));
  // 딸은 옆 동네 문 앞에서 손을 흔든다
  da.hold(0);da.arms[1].rotation.set(0,0,2.5+.35*Math.sin(t*7));da.rotation.y=-.3;K.lab('b','딸네 집',25.5,8.6,-1,sm(L(2)+5.2,L(2)+5.6,t)*(1-sm(X(2)-.1,X(2)+.2,t)));
  // 상자 속 참기름
  const xr=sm(L(4)+.5,L(4)+1.3,t)*(1-sm(X(4)+.1,X(4)+.7,t));H.rm.opacity=1-.8*xr;H.tm.opacity=1-.8*xr;H.lm.opacity=1-xr;H.rm.depthWrite=H.tm.depthWrite=xr<.3;H.ps.forEach(m=>m.visible=xr<.95);bt.visible=xr>.03;bt.rotation.z=.12*Math.sin(t*4)*xr;
  // 기사님이 받아서 트럭 뒤로
  const inn=sm(L(5)-.9,L(5)+.7,t),wk=sm(T5+.3,T5+2.0,t),lift=sm(T5+2.0,T5+2.9,t),out=sm(T5+3.2,T5+4.2,t);const dx=mix(-19.6,-14.6,inn)+mix(0,-5.6,wk),dz=mix(11,9.0,inn)-.5*wk;dv.visible=t>L(5)-1.2&&t<L(6)+.2;dv.position.set(dx-3.2*out*0,.06+.12*Math.abs(Math.sin(t*8))*(inn<1&&inn>0||wk>0&&wk<1?1:0),dz+2.6*out);
  if(wk<=0)dv.face(gx-dx,gz-dz);else dv.rotation.y=mix(Math.atan2(gx+14.6,gz-9),-PI/2,sm(T5+.2,T5+.8,t));
  gm.hold(t<T5?1:1-sm(T5,T5+.5,t));dv.hold(sm(T5-.7,T5-.1,t)*(1-out));
  if(t>=X(1)-.5){const f=(m,y=1.02)=>{const a=m.rotation.y,s=m.scale.x;return[m.position.x+Math.sin(a)*.86*s,m.position.y+(y-.3)*s,m.position.z+Math.cos(a)*.86*s,a]};const A=f(gm),B=f(dv),k=sm(T5-.05,T5+.25,t);const lx=B[0]-3.0*lift,ly=B[1]+1.0*Math.sin(Math.min(1,lift*1.6)*PI/2)*sm(0,.4,lift);
   H.visible=t<T5+3.0;H.scale.setScalar(.92);H.position.set(mix(A[0],lx,k),mix(A[1],ly,k),mix(A[2],B[2],k));H.rotation.set(0,k<.5?A[3]:B[3],gm.rotation.z*(1-k));if(q0){const e=sm(X(1)-.45,X(1)+.4,t);H.position.lerpVectors(q0[0],H.position,e);H.position.y+=1.6*Math.sin(e*PI);H.scale.setScalar(mix(q0[1],.92,e))}}else H.visible=true;
  {const k=back(X(5)+.1,X(5)+.8,t);sg.visible=k>.01;sg.scale.setScalar(Math.max(.01,k))}
  // 트럭
  const g=Math.pow(sm(L(6)-.2,DUR+1.2,t),1.6);tk.position.x=-26.2-34*g;tk.position.y=.06+.03*Math.sin(t*21)*(g>0?1:0);tk.visible=t>X(1)-1.8;const cl=sm(L(6)-1.1,L(6)-.4,t);drs.forEach((d,i)=>d.rotation.y=(i?1:-1)*2.1*(1-cl));hl.forEach(h=>h.material.opacity=.85*sm(L(6)-.6,L(6)-.2,t))}}
export const cues=(L,X,DUR)=>[[0,'wind',.05,DUR,420,1,1],[.1,'pop',.3,420],[.85,'pop',.3,480],[1.7,'pop',.3,540],[X(5)+.15,'pop',.2,330],[2.65,'whoosh',.32,1.8,250,2200],[4.3,'bell',.16,784,1.4],[L(1)+.7,'whoosh',.24,2.6,300,1800],[X(1)-.9,'thud',.24,90,.4],[X(1)+.1,'pop',.16,300],[L(2)+4.7,'bell',.14,1046,1],[L(3)+1.2,'whoosh',.14,.9,500,2600],[L(3)+2.2,'whoosh',.1,.8,500,2600],[L(4)+.6,'rise',.1,.8,400,1200],[L(4)+1.4,'clang',.07],[L(5)+1.6,'pop',.2,360],[L(5)+4.3,'thud',.25,80,.4],[L(6)-.5,'clang',.12],[L(6)+.1,'horn',.12,240,.5],[L(6)+.8,'whoosh',.14,2.4,120,600]];
