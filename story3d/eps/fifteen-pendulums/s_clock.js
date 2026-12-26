import {sm,mix,path,back,clamp} from './lib.js';
const PI=Math.PI;
// 벽시계(앞은 +z, 폭 1.5 높이 3). c.set(추 각도, 시, 분, 태엽)
function wallClock(K,p){const {T}=K,g=K.grp(0,0,0,p),w=K.std(0x6d3f22,.45),w2=K.std(0x8a5530,.45),dk=K.std(0x2a1a12,.8),br=g.brass=new T.MeshStandardMaterial({color:0xf0b23a,roughness:.22,metalness:.65,emissive:0xb06e0c,emissiveIntensity:.6});
 K.box(1.5,2.75,.12,dk,0,.1,-.2,g);for(const s of[-1,1]){K.box(.2,2.7,.5,w,s*.68,.12,0,g);K.box(.1,1.3,.06,w2,s*.53,.2,.24,g)}K.box(1.7,.2,.6,w2,0,0,0,g);K.box(1.2,.14,.5,w,0,-.14,0,g);K.box(1.7,.16,.6,w2,0,2.78,0,g);
 const sh=new T.Shape();sh.moveTo(-.85,0);sh.quadraticCurveTo(-.4,.06,0,.42);sh.quadraticCurveTo(.4,.06,.85,0);K.add(new T.ExtrudeGeometry(sh,{depth:.4,bevelEnabled:false}),w,0,2.94,-.2,g);K.add(new T.SphereGeometry(.09,16,12),br,0,3.42,0,g);
 K.box(1.2,.12,.3,w2,0,1.5,.06,g);K.box(1.2,1.2,.4,w,0,1.56,0,g);
 const f=K.tex(512,512,(x,a)=>{x.fillStyle='#fdf6e2';x.beginPath();x.arc(256,256,250,0,7);x.fill();x.fillStyle='#2b2018';x.textAlign='center';x.textBaseline='middle';x.font='800 66px P';for(let i=1;i<=12;i++){const q=i/12*2*PI;x.fillText(i,256+Math.sin(q)*188,260-Math.cos(q)*188)}for(let i=0;i<60;i++){const q=i/60*2*PI;x.beginPath();x.arc(256+Math.sin(q)*236,256-Math.cos(q)*236,i%5?2.5:6,0,7);x.fill()}for(const s of[-1,1]){x.beginPath();x.arc(256+s*62,318,15,0,7);x.fill()}});
 const d=new T.Mesh(new T.CircleGeometry(.54,48),K.std(0xffffff,.6,{map:f,emissive:0xffffff,emissiveMap:f,emissiveIntensity:.18}));d.position.set(0,2.16,.215);g.add(d);const rg=K.add(new T.TorusGeometry(.55,.045,12,48),br,0,2.16,.22,g);
 const hand=(l,r)=>{const h=K.grp(0,2.16,.24,g);const m=K.box(r,l,.02,0x1c1410,0,-.05,0,h);m.castShadow=false;return h};g.h=hand(.3,.05);g.m=hand(.44,.034);g.m.position.z=.255;K.add(new T.SphereGeometry(.035,12,10),br,0,2.16,.26,g);
 g.key=K.grp(.131,2.03,.24,g);const ks=K.cyl(.018,.018,.16,br,0,0,.08,g.key,10);ks.rotation.x=PI/2;ks.position.set(0,0,.08);for(const s of[-1,1])K.add(new T.TorusGeometry(.05,.016,8,18),br,s*.05,0,.17,g.key);g.key.visible=false;
 g.pen=K.grp(0,1.52,.08,g);pend(K,g.pen,1.0,br);g.set=(a,H=7,M=0)=>{g.pen.rotation.z=a;g.m.rotation.z=-M/60*2*PI;g.h.rotation.z=-(H+M/60)/12*2*PI};return g}
function pend(K,p,l,br){const {T}=K;K.cyl(.016,.016,l,br,0,-l,0,p,10);const d=K.add(new T.CylinderGeometry(.23,.23,.05,40),br,0,-l,0,p);d.rotation.x=PI/2;K.add(new T.TorusGeometry(.17,.012,8,40),br,0,-l,.028,p);return d}
export default function(K,L,X,DUR){const {T,R,S,C}=K;const st=K.stage('room',{w:14,d:13,sky:'dusk',night:true,ext:11});
 const CX=-1.6,CZ=-6.15,CY=.42,c=wallClock(K,S);c.position.set(CX,CY,CZ);c.scale.setScalar(1.15);
 // 세간: 장롱과 이불, 텔레비전
 const wr=K.std(0x7a3f26,.45);K.box(3,3,1.2,wr,-5.2,0,-5.7);for(const x of[-5.95,-4.45]){K.box(1.36,2.6,.06,0x935032,x,.2,-5.08);K.box(.08,.5,.08,c.brass,x+(x<-5?.55:-.55),1.3,-5.02)}[0xd8566a,0xf2ead8,0x3f7f9a,0xe8b84a].forEach((q,i)=>K.rbox(2.4,.3,1,.12,q,-5.2,3+i*.3,-5.7));
 const tv=K.tv({x:4.6,z:-5.2});tv.scale.setScalar(.8);tv.rotation.y=-.35;
 // 시계에서 빠져나오는 가름대와 추 열네 개
 const Z0=CZ+.09,RY=CY+1.52*1.15,gap=.5,rail=K.box(.12,.12,1,0x8a5530,CX,RY-.02,0);const P=[...Array(14)].map((_,i)=>{const g=K.grp(CX,RY,Z0+(i+1)*gap);pend(K,g,1.0,c.brass);g.scale.setScalar(1.15);return g});
 // 의자와 꼬마
 const ch=K.grp(0,0,0);ch.scale.setScalar(1.12);const _=0,w=K.std(0xb98048,.7);K.box(.9,.08,.8,w,0,.92,0,ch);for(const x of[-.38,.38])for(const z of[-.33,.33])K.box(.08,.92,.08,w,x,0,z,ch);for(const x of[-.38,.38])K.box(.08,1,.07,w,x,1,.36,ch);K.box(.84,.2,.06,w,0,1.7,.36,ch);
 const kid=K.doll({color:0x3f77c9,k:.92}),hr=K.add(new T.SphereGeometry(.32,20,12,0,2*PI,0,PI*.5),K.std(0x2a221e,.9),0,1.55,.03,kid),arm=K.grp(-.3,1.12,-.05,kid);hr.rotation.x=.35;K.add(new T.CapsuleGeometry(.09,.52,5,10),K.std(0x3f77c9,.75),0,.3,0,arm);K.add(new T.SphereGeometry(.1,12,10),K.std(0xe9c9a4,.7),0,.64,0,arm);arm.rotation.x=-.5;
 const W=PI,A=.27,cam=[[0,CX+.5,1.35,CZ+1.75,CX+.05,1.0,CZ,44],[2.0,CX+1.5,1.7,CZ+2.9,CX+.1,1.2,CZ+.3,44],[5.4,2.5,2.8,-.3,CX,1.4,-3.7,45],[X(0)+1.6,3.1,3.2,2.0,CX,1.2,-3.0,46],[L(1)-.4,.6,3.0,4.6,CX,1.4,-3.0,44],[L(1)+2.2,-2.2,2.4,.6,CX+.35,1.9,CZ,44],[X(1),-3.0,2.6,-1.5,CX+.25,2.1,CZ,44],[DUR,-2.9,2.7,-2.7,CX+.2,2.45,CZ,44]];
 return t=>{const q=path(cam,t);K.cam(q.slice(0,3),q.slice(3,6),q[6]);st.up(t);K.hud('','',0);K.note('',0);
  const wi=sm(L(1)+3.2,DUR,t),a=A*Math.cos(W*t);c.set(a,7+wi*1.2,10+wi*72);
  // 2.5초부터 하나씩 걸어 나오고, 인사할 때 도로 들어간다
  const g0=2.0,out=clamp((t-g0)/2.6)*(1-sm(L(1)-.7,L(1)+1.1,t)),n=out*14.4;rail.visible=out>.005;rail.scale.z=Math.max(.02,n*gap+.12);rail.position.z=Z0+(n*gap+.12)/2;
  P.forEach((g,i)=>{const k=clamp((n-i-.15)*1.3);g.visible=k>.02;if(!g.visible)return;g.scale.setScalar(1.15*Math.max(.02,k<1?k*(1.25-.25*k):1));const lag=(i+1)*.42*sm(g0,g0+3.4,t);g.rotation.z=A*1.25*Math.cos(W*t-lag)});
  const sl=sm(L(1)+1.0,L(1)+2.0,t),h=sm(L(1)+2.1,L(1)+2.75,t);ch.position.set(mix(5.2,CX+.66,sl),0,CZ+1.0);ch.rotation.y=-.12;kid.position.set(mix(6.2,CX+.66,sl),h*1.1+.55*Math.sin(PI*h)+(h>0?0:.12*Math.abs(Math.sin(t*9))*(sl<1?1:0)),CZ+mix(2.2,.95,h));kid.visible=sl>.01;ch.visible=sl>.01;
  const wd=clamp((t-L(1)-3.1)/.4),tw=Math.floor((t-L(1)-3.1)/.62)+sm(.1,.5,((t-L(1)-3.1)%.62+.62)%.62);c.key.visible=h>.98;c.key.rotation.z=-tw*PI*.5;arm.rotation.z=.27+.1*Math.sin(tw*PI)*wd;arm.rotation.x=-.5-.08*wd}}
export const cues=(L,X,DUR)=>{const o=[];for(let i=0;i<DUR-.3;i++)o.push([i+.02,i%2?'tick':'pop',i%2?.42:.13,...(i%2?[]:[190])]);for(let i=0;i<14;i++)o.push([2.05+i*.186,'bell',.11,293.66*[1,1.12246,1.25992,1.49831,1.68179][i%5]*2**(i/5|0),1]);o.push([L(1)-.6,'whoosh',.16,1.5,400,2200],[L(1)+1.1,'whoosh',.1,.8,200,900],[L(1)+2.75,'thud',.16,120,.3]);for(let i=0;i<12;i++){const s=L(1)+3.25+i*.62;if(s<DUR-.4)for(let j=0;j<4;j++)o.push([s+j*.07,'tick',.2])}return o};
