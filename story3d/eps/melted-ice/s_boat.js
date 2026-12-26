import {sm,mix,back,clamp} from './lib.js';
// 점 밖으로 튀지 않는 카메라 길(멀리 뛰는 앞뒤에서 물속으로 들어가지 않게)
const path=(P,t)=>{const n=P.length;if(t<=P[0][0])return P[0].slice(1);if(t>=P[n-1][0])return P[n-1].slice(1);let i=0;while(t>P[i+1][0])i++;const b=P[i],c=P[i+1],h=c[0]-b[0],u=(t-b[0])/h,sl=(p,q,j)=>(q[j]-p[j])/(q[0]-p[0]),hm=(x,y)=>x*y<=0?0:2*x*y/(x+y);return b.slice(1).map((v,k)=>{const j=k+1,w=c[j],s1=sl(b,c,j),m0=i?hm(sl(P[i-1],b,j),s1)*h:0,m1=i+2<n?hm(s1,sl(c,P[i+2],j))*h:0,u2=u*u,u3=u2*u;return(2*u3-3*u2+1)*v+(u3-2*u2+u)*m0+(3*u2-2*u3)*w+(u3-u2)*m1})};
// y 0 은 65미터 차오른 물, 땅은 -50 (한강 가 땅이 바다보다 15미터쯤 높다)
export default function(K,L,X,DUR){const {T,R,S,C}=K;const G=-50;
  const gr=K.ground(3200,['#8f9a86','#9aa58c','#858f7c'],90,'#929c86');gr.position.y=G;
  const land=K.grp(0,G,0);K.hills(26,1000,1700,190,420,0x7a9c84,land);K.clouds(16,1100,210,150,380,.85);
  const near=K.water(560,560,100,0x2f86c4),far=K.water(5200,5200,50,0x2f7fba);far.position.y=-1.2;
  // 아파트: 앞의 동은 26층
  const A=K.apt({w:44,d:14,floors:26,x:0,z:-9});A.position.y=G;
  const cols=['#efe7da','#e4ebef','#eedfcb','#e6e9dc'];
  const P=[[-62,-34,24],[64,-40,22],[-120,-66,27],[-58,-96,16],[-150,-150,22],[-90,-190,28],[-210,-90,20],[-250,-210,26],[196,-130,25],[250,-60,21],[210,-220,29],[-20,-330,24],[-170,-300,18],[290,-190,23],[-330,-140,24],[340,-110,27],[-30,70,14],[90,95,15],[-120,60,13],[170,40,16],[-200,30,17],[240,60,14]];
  P.forEach(([x,z,f],i)=>{const g=K.apt({w:34,d:13,floors:f,x,z,color:cols[i%4],ry:(i%3-1)*.12});g.position.y=G});
  // 낮은 집과 가게, 길, 강
  const lo=[];for(let i=0;i<240;i++){const x=-420+R()*840,z=-420+R()*560;if(Math.abs(z-28)<26||Math.hypot(x-70,z+290)<120||P.some(p=>Math.abs(p[0]-x)<26&&Math.abs(p[1]-z)<18)||(Math.abs(x)<32&&Math.abs(z+9)<18))continue;lo.push([x,z,9+R()*9,6+R()*16])}
  K.inst(new T.BoxGeometry(1,1,1),K.std(0xffffff,.85),lo.length,(o,c,i)=>{const [x,z,w,h]=lo[i];o.position.set(x,G+h/2,z);o.scale.set(w,h,w);c.setHex([0xe8d8bf,0xd9a58c,0xc9d3da,0xf0ece2,0xb9c9a8][i%5])});
  K.box(1200,.3,18,0x474d55,0,G,28);for(let i=0;i<60;i++)K.box(6,.1,.5,0xffe39a,-300+i*10,G+.3,28);
  const cars=[...Array(14)].map((_,i)=>{const g=i%5==2?K.bus({color:0x2f6fc4}):K.car({color:[0xd33c33,0xf2f2ee,0x2d5fa8,0xe0a21c][i%4],taxi:i%4==3});g.scale.setScalar(1.5);return{g,p:i*41,s:i%2?1:-1}});
  // 남산 섬
  const NX=78,NZ=-300,nam=K.grp(NX,0,NZ);{const g=new T.SphereGeometry(1,40,18,0,6.2832,0,Math.PI/2);const m=K.add(g,K.std(0x5f9a55,1,{flatShading:true}),0,-50,0,nam);m.scale.set(118,104,92);
    K.round(150,i=>{const a=i*2.4,r=8+i/150*76;return[NX+Math.cos(a)*r*1.12,NZ+Math.sin(a)*r*.88,7+R()*4,-50+104*Math.sqrt(Math.max(0,1-(r/96)**2))-3]},[0x4f8f4a,0x6aa84f,0x7fb35a]);
    K.cyl(11,13,4,0xd8d0c0,0,51,0,nam,24);const t=K.tower('namsan',{k:.36});nam.add(t);t.position.y=54;
    const s=K.std(0xf6e7c2,1);const b=K.add(new T.CylinderGeometry(112,118,3,48),s,0,-.4,0,nam);b.scale.z=.78}
  const lot=K.tower('lotte',{x:250,z:-430,k:.42});lot.position.y=G;
  // 베란다와 낚시하는 분
  const V=K.grp(13,1.5,-2);K.box(10,.5,4.6,0xd9d2c4,0,0,2.2,V);K.box(9.4,4.6,.2,K.std(0xffe2a8,.6,{emissive:0xffc860,emissiveIntensity:.35}),0,.5,.12,V);K.box(.3,4.6,.3,0xffffff,0,.5,.2,V);
  for(let i=0;i<11;i++)K.box(.14,1.5,.14,0xf4f6f8,-4.8+i*.96,.5,4.3,V);K.box(10,.2,.3,0xf4f6f8,0,2,4.3,V);
  for(const x of[-4.2,-3.2]){K.cyl(.42,.32,.6,0xb5573a,x,.5,3.4,V,12);K.add(new T.IcosahedronGeometry(.6,1),K.std(x<-4?0xe0568a:0x5fa04a,1,{flatShading:true}),x,1.6,3.4,V)}
  const man=K.doll({color:0xe0a21c,hat:0xf3e2b0,k:1.7});V.add(man);man.position.set(1.6,.5,3.2);
  const rod=K.grp(2.2,2.6,3.6,V);const rs=K.add(new T.CylinderGeometry(.05,.12,7,8),K.std(0x8a5a34,.6),0,3.5,0,rod);
  const line=K.add(new T.CylinderGeometry(.035,.035,1,5),new T.MeshBasicMaterial({color:0xffffff}),0,0,0);
  const fs=new T.Shape();fs.moveTo(1,0);fs.quadraticCurveTo(.3,.6,-.6,.12);fs.lineTo(-1.15,.5);fs.lineTo(-1.15,-.5);fs.lineTo(-.6,-.12);fs.quadraticCurveTo(.3,-.6,1,0);const fish=K.add(new T.ExtrudeGeometry(fs,{depth:.3,bevelEnabled:true,bevelSize:.08,bevelThickness:.1}),K.std(0xff7a3c,.4,{emissive:0x7a2a08,emissiveIntensity:.4}),0,0,0);
  // 고깃배
  const B=K.ship({kind:'fishing',len:25,color:0x1f6fd0});const cap=K.doll({color:0xd8452f,hat:0xf7f3e6,k:1.7});B.add(cap);cap.position.set(6,3.1,0);
  const gull=K.birds(9),g2=K.birds(3);
  const CUT=L(4)-.15;
  const a=[[0,-17,4.6,25,-2,4,0],[X(0),-6,5.6,27,8,4,-2],[L(1)+.4,3,5,17,12.5,4.4,0],[X(1)+.7,8,4.6,17,14.5,4.6,0],[L(2)+.7,26,9,34,46,14,-120],[X(2),30,16,30,66,27,-280],[L(3)+.3,34,27,16,80,34,-290],[CUT,38,40,-4,92,34,-290]];const bp=[[0,-15,10],[X(0),20,10],[L(1)+.3,38,9],[L(2)-.2,40,-20],[X(2),44,-105],[CUT,58,-150]];
  const b=[[CUT,-120,62,190,10,-26,-40],[X(4)-1,-70,46,170,14,-4,-60],[L(5),-46,30,130,22,10,-80],[DUR,-16,16,78,40,16,-120]];
  return t=>{const w=t>=CUT,c=path(w?b:a,t);K.cam(c.slice(0,3),c.slice(3,6),w?46:44);K.env('day','day',0,500,3000,w?190:70,w?20:8,0,w?-30:-6);K.note('',0);
    const up=sm(CUT+.3,X(4)-.5,t),lv=w?mix(-67,0,up):0;near.position.y=lv;near.up(t,.42);far.position.y=lv-1.1;
    // 배
    const q0=path(bp,t),q1=path(bp,t+.05),bx=w?mix(6,60,sm(CUT,DUR,t)):q0[0],bz=w?28:q0[1],hy=near.h(bx,bz,t,.42);B.visible=!w||lv>G+2;B.position.set(bx,Math.max(lv,G+1)+hy*.5,bz);B.rotation.set(.03*Math.sin(t*1.1),w?.25*sm(L(5),DUR,t):Math.atan2(q0[1]-q1[1],q1[0]-q0[0]+.0001),.025*Math.sin(t*1.4));B.wake.visible=!w||up>.98;
    if(w)B.scale.setScalar(1.5);else B.scale.setScalar(1);
    cars.forEach((q,i)=>{const u=((q.p+t*15)%560)-280;q.g.position.set(q.s*u,G+.3,28+q.s*4.6);q.g.rotation.y=q.s>0?0:Math.PI;q.g.visible=w&&lv<G+6});
    // 낚시
    const hit=L(1)+.7,k=back(hit,hit+.8,t);rod.rotation.set(.95-.45*k+.03*Math.sin(t*2),0,-.12);man.position.y=.5+.14*Math.abs(Math.sin(t*5))*sm(hit,hit+.3,t);
    V.updateMatrixWorld(true);const tip=new T.Vector3(0,7,0);rod.localToWorld(tip);const bot=mix(-1.2,3.1,k)+.12*Math.sin(t*3);line.position.set(tip.x,(tip.y+bot)/2,tip.z);line.scale.set(1,Math.max(.1,tip.y-bot),1);
    fish.visible=k>.05;fish.position.set(tip.x,bot-1.1,tip.z);fish.rotation.set(0,.3+.5*Math.sin(t*5),Math.PI/2+.25*Math.sin(t*9));fish.scale.setScalar(1.05);line.visible=fish.visible||t<hit+1;
    gull(t,w?20:14,w?34:20,w?-20:-24,w?46:20,w?2.2:1.2);g2(t*1.2,60,60,-240,40,5);
    K.lab('n','남산',NX,128,NZ,sm(L(2)+1.6,L(2)+2,t)*(1-sm(CUT-.4,CUT-.1,t)));
    K.hud(Math.round(65*clamp((lv+65)/65))+'m','올라온 바닷물',sm(CUT+.1,CUT+.4,t)*(1-sm(DUR-.8,DUR-.3,t)));
    K.lab('s','17층',-2,1.5,-1.5,0)}}
export const cues=(L,X,DUR)=>[[0,'wind',.04,DUR,420,.6,1],[.3,'horn',.2,150,1.3],[L(1)+.7,'pop',.28,520],[L(1)+.8,'drip',.25,700],[L(1)+1.5,'flap',.2],[L(2)+.4,'whoosh',.16,2.4,200,900],[L(2)+1.7,'bell',.16,700,1.4],[L(3)+.2,'bell',.18,880,1.6],[L(4)+.1,'whoosh',.26,3.6,110,620],[L(4)+1,'rise',.13,X(4)-L(4)-1.5,140,420],[X(4)-.5,'drip',.2,520],[L(5)+.4,'horn',.16,130,1.4],[X(5),'whoosh',.12,1.5,240,900]];
