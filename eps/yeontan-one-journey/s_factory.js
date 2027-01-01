import {sm,mix,path,back,clamp} from './lib.js';
export default function(K,L,X,DUR){const {T,R,S,C}=K;
const o=new T.Object3D(),col=new T.Color(),TAU=Math.PI*2;
const put=(q,i,x,y,z,s,ry=0)=>{o.position.set(x,y,z);o.scale.setScalar(Math.max(.001,s));o.rotation.set(ry,ry*1.7,0);o.updateMatrix();q.setMatrixAt(i,o.matrix)};
const steel=K.std(0x8d97a3,.35,{metalness:.6,emissive:0x1c2026}),iron=K.std(0x454b55,.45,{metalness:.5}),wood=K.std(0x8a5c34,.8),yel=K.std(0xe0a62c,.5,{emissive:0x3a2604});

// 공장 안: 바닥, 벽돌 벽, 창, 기둥, 등, 톱니, 관, 석탄 더미
K.box(170,1,50,K.std(0xffffff,.95,{map:K.tex(256,256,(x,w,h)=>{x.fillStyle='#6b5444';x.fillRect(0,0,w,h);for(let i=0;i<900;i++){x.fillStyle=R()<.5?'#5b463a':'#7b6252';x.fillRect(R()*w,R()*h,4,4)}x.strokeStyle='#4a392e';x.lineWidth=3;x.strokeRect(0,0,w,h)},22,7)}),40,-1,8);
const brick=K.tex(256,256,(x,w,h)=>{x.fillStyle='#3d2a22';x.fillRect(0,0,w,h);for(let j=0;j<8;j++)for(let i=-1;i<4;i++){x.fillStyle=['#8a4a35','#7a4030','#93553c'][(R()*3)|0];x.fillRect(i*64+(j%2)*32+2,j*32+2,60,28)}},16,4);
K.box(170,36,1,K.std(0xffffff,.95,{map:brick}),40,0,-15);
for(const x of[-18,-2,14,26,63,74,88]){K.box(6,6,.3,new T.MeshBasicMaterial({color:0xe8906a}),x,11,-14.4);for(const d of[-1,1])K.box(.2,6,.2,iron,x+d,11,-14.2);K.box(6.2,.25,.2,iron,x,14,-14.2)}
for(const x of[-10,7,21,31,53,69,82]){K.box(1,22,1,iron,x,0,-12.5);K.box(2,.6,2,yel,x,0,-12.5)}
K.box(170,.8,.8,iron,40,19,-12);K.cyl(.5,.5,170,0x9a6a3a,0,0,0,K.grp(125,17.4,-13),12).parent.rotation.z=Math.PI/2;
for(const x of[-6,7,21,31,56,70]){K.cyl(.06,.06,9,0x222222,x,15,-7);K.cyl(.3,1.4,1,0x2e5548,x,14,-7,S,18);K.glow(0xffc872,6,x,13.8,-7,S,.85)}
const gears=[[-7,8,2.6],[-3.6,11.4,1.4],[20,9,2.2],[62,9,3],[66,12,1.5]].map(([x,y,r],i)=>{const g=K.grp(x,y,-13.6);const m=new T.Mesh(new T.TorusGeometry(r,.35,8,32),yel);g.add(m);for(let k=0;k<12;k++){const a=k/12*TAU,b=K.box(.55,.55,.5,yel,0,0,0,g);b.position.set(Math.cos(a)*(r+.45),Math.sin(a)*(r+.45),0);b.rotation.z=a}for(let k=0;k<3;k++)K.add(new T.BoxGeometry(r*2,.3,.3),yel,0,0,0,g).rotation.z=k*Math.PI/3;g.sp=(i%2?-1:1)*1.4/r;return g});
const lumpG=new T.DodecahedronGeometry(1,0),coalM=K.std(0x24242a,.55,{metalness:.25,flatShading:true});
for(const [x,z,r] of[[-13,-8,5],[8,-10,3.5],[21,-9,3],[68,-9,4.5]])K.inst(lumpG,coalM,130,(q)=>{const a=R()*TAU,d=Math.sqrt(R())*r;q.position.set(x+Math.cos(a)*d,(1-d/r)*r*.75*R()**.3,z+Math.sin(a)*d*.7);q.rotation.set(R()*3,R()*3,0);q.scale.setScalar(.35+R()*.45)});
// 끝의 열린 문
K.box(.3,13,11,new T.MeshBasicMaterial({color:0xffc0a8}),100,0,0);K.glow(0xffb090,22,98,6,0,S,.7);

// 연탄(구멍 22개)
const HOLES=[];[[3,.14,.3],[7,.36,0],[12,.59,.26]].forEach(([n,r,a0])=>{for(let i=0;i<n;i++){const a=a0+i/n*TAU;HOLES.push([Math.cos(a)*r,Math.sin(a)*r])}});
const sh=new T.Shape();sh.absarc(0,0,.75,0,TAU);HOLES.forEach(([x,z])=>{const p=new T.Path();p.absarc(x,-z,.085,0,TAU,true);sh.holes.push(p)});
const bG=new T.ExtrudeGeometry(sh,{depth:1.4,bevelEnabled:false,curveSegments:20});bG.rotateX(-Math.PI/2);
const bM=[K.std(0x3d3d47,.75,{emissive:0x0e0e12}),K.std(0x26262d,.8,{emissive:0x08080b})];
const briq=(p)=>{const g=K.grp(0,0,0,p);const m=new T.Mesh(bG,bM);m.castShadow=m.receiveShadow=true;g.add(m);g.scale.setScalar(2.2);return g};
const hero=briq(S);const band=new T.Mesh(new T.CylinderGeometry(.762,.762,.3,40,1,true),K.std(0xff7a14,.5,{emissive:0xff6200,emissiveIntensity:.75,side:T.DoubleSide}));band.position.y=.7;hero.add(band);
const bandGlow=K.glow(0xff8a20,3.4,0,.7,0,hero,0);
const rings=HOLES.map(([x,z])=>{const m=new T.Mesh(new T.RingGeometry(.083,.115,18),new T.MeshBasicMaterial({color:0xffa030}));m.rotation.x=-Math.PI/2;m.position.set(x,1.408,z);hero.add(m);return m});
HOLES.forEach(([x,z])=>{const m=new T.Mesh(new T.CircleGeometry(.086,18),new T.MeshBasicMaterial({color:0x050506}));m.rotation.x=-Math.PI/2;m.position.set(x,1.403,z);hero.add(m)});

// 찍는 틀과 쇠기둥
K.cyl(3.6,4,2,0x50565f,0,0,0,S,36);K.cyl(3.7,3.7,.25,yel,0,1.7,0,S,36);
const ms=new T.Shape();ms.absarc(0,0,2.15,0,TAU);const mh=new T.Path();mh.absarc(0,0,1.69,0,TAU,true);ms.holes.push(mh);
const mg=new T.ExtrudeGeometry(ms,{depth:3.7,bevelEnabled:false,curveSegments:32});mg.rotateX(-Math.PI/2);const mold=K.add(mg,steel,0,2,0);
const fill=K.cyl(1.66,1.66,1,0x232328,0,2,0,S,32);
for(const x of[-5.4,5.4])K.box(.6,16,.6,steel,x,0,-7);K.box(12,1.2,1.4,yel,0,15.4,-7);
const pis=K.grp(0,17,0);K.cyl(1.64,1.64,1.3,steel,0,0,0,pis,32);K.cyl(2,2,.5,yel,0,1.3,0,pis,32);K.cyl(.7,.7,14,iron,0,1.8,0,pis,16);HOLES.forEach(([x,z])=>K.cyl(.14,.11,1.5,steel,x*2.2,-1.5,z*2.2,pis,8));
// 가루 통과 홈통
const ch=K.grp(-5,9.6,-.6);ch.rotation.z=-.5;K.box(5.6,.25,2,steel,0,0,0,ch);for(const z of[-1,1])K.box(5.6,.8,.15,yel,0,0,z,ch);
K.cyl(2.4,1,2.6,0x6a7078,-7.8,10.8,-.8,S,4);K.box(.5,11,.5,iron,-8.6,0,-1.6);
const pw=K.inst(lumpG,coalM,420,()=>{});const PW=[...Array(420)].map(()=>[R(),R()*TAU,Math.sqrt(R())*1.4,R()-.5,.1+R()*.14]);
const seed=K.add(new T.IcosahedronGeometry(.42,1),K.std(0xff8010,.4,{emissive:0xff6a00,emissiveIntensity:1}),0,0,0);const sg=K.glow(0xff8a20,3,0,0,0,seed,.9);
const dust=K.inst(lumpG,new T.MeshBasicMaterial({color:0x55504c,transparent:true,opacity:.75}),70,()=>{});const DU=[...Array(70)].map((_,i)=>[i/70*TAU,3+R()*4,R()*2,.15+R()*.3]);

// 양팔 저울
K.box(5,.8,3,wood,14,0,0);K.box(.8,4.6,.8,iron,14,.8,-1.2);const beam=K.grp(14,2.6,0);K.box(8.4,.4,.6,yel,0,-.2,0,beam);K.cyl(.6,.6,1,iron,14,1.9,0).rotation.set(0,0,0);
const needle=K.grp(14,5.4,-.7);K.box(.18,3,.12,K.std(0xff4030,.4,{emissive:0x801808}),0,0,0,needle);K.box(.15,.8,.15,0xffffff,14,8.6,-.8);
const pans=[-1,1].map(d=>{const g=K.grp(14+d*3.9,3.5,0);K.cyl(2.3,2,.35,steel,0,-.35,0,g,32);g.st=K.cyl(.22,.22,1,iron,0,-1.4,0,g,10);return g});
const baby=K.grp(0,0,0);const cloth=K.std(0x8fcbea,.9,{emissive:0x1c3c50}),white=K.std(0xffffff,.9,{emissive:0x505050}),skin=K.std(0xffd2ac,.8,{emissive:0x5a3420}),dark=new T.MeshBasicMaterial({color:0x2a1810}),lip=new T.MeshBasicMaterial({color:0xc8404a}),blush=new T.MeshBasicMaterial({color:0xff8f88});
const bb=K.add(new T.CapsuleGeometry(.95,1.5,8,24),cloth,-.45,.95,0,baby);bb.rotation.z=Math.PI/2;
// 속싸개 주름: 비스듬히 여민 흰 깃
for(const [x,a,r] of[[-1.35,.45,.99],[-.55,-.5,1],[.2,.55,.99],[.55,-.55,.97]]){const f=K.grp(x,.95,0,baby);f.rotation.z=a;const q=K.add(new T.TorusGeometry(r,.075,8,36),white,0,0,0,f);q.rotation.y=Math.PI/2;q.scale.x=1.02;f.scale.y=.91}
const head=K.grp(1.55,1.45,.15,baby);head.rotation.set(-.35,-.12,-.12);
K.add(new T.SphereGeometry(1,32,24),skin,0,0,0,head);
K.add(new T.SphereGeometry(1.08,32,20,0,TAU,0,Math.PI*.62),white,0,0,0,head).rotation.x=-Math.PI/2;
K.add(new T.TorusGeometry(1,.1,10,40),white,0,0,.4,head);
for(let i=0;i<20;i++){const a=i/20*TAU;K.add(new T.SphereGeometry(.16,10,8),white,Math.cos(a)*1.04,Math.sin(a)*1.04,.38,head)}
for(const x of[-.34,.34]){K.add(new T.SphereGeometry(.12,14,10),dark,x,.08,.93,head);K.add(new T.SphereGeometry(.04,8,6),new T.MeshBasicMaterial({color:0xffffff}),x+.04,.13,1.04,head);const c=K.add(new T.SphereGeometry(.17,14,10),blush,x*1.6,-.22,.82,head);c.scale.z=.4}
K.add(new T.SphereGeometry(.09,10,8),skin,0,-.1,1,head);
K.add(new T.TorusGeometry(.17,.045,8,18,Math.PI),lip,0,-.34,.95,head).rotation.z=Math.PI;
K.add(new T.TorusGeometry(.14,.04,8,18,Math.PI*1.5),K.std(0x6a4028,.8),.06,.55,.86,head);

// 뭉치는 작업대
K.cyl(3.6,3.6,.4,wood,28,1.6,0,S,32);K.cyl(1,1.4,1.6,iron,28,0,0);
const GN=700,GR=[...Array(GN)].map(()=>{const a=R()*TAU,r=Math.sqrt(R())*.73,y=R()*1.4;return{x:Math.cos(a)*r*2.2,y:y*2.2,z:Math.sin(a)*r*2.2,o:r>.55&&Math.abs(y-.7)<.18,a:R()*TAU,d:2+R()*3.5,h:R()*5,s:.17+R()*.1}});
const gr=K.inst(lumpG,new T.MeshStandardMaterial({color:0xffffff,roughness:.55,flatShading:true,emissive:0x111114}),GN,(q,c,i)=>{if(GR[i].o)c.setRGB(1,.3,.01);else c.setRGB(.025,.025,.035)});
const glue=K.grp(0,0,0);K.cyl(.9,.9,1.8,0xf4f0e4,0,0,0,glue,20);K.cyl(.92,.92,.8,0x3a9a6a,0,.4,0,glue,20);K.cyl(.4,.5,.5,0xd8452f,0,1.8,0,glue,14);K.box(.12,1.6,.12,wood,.2,2,0,glue);

// 벽 지도
K.box(17,15,.4,wood,42,4,-14.2);K.box(16,14,.3,K.std(0x9fc3cf,.9,{emissive:0x2a4650}),42,4.5,-13.9);
const P=[[126.1,37.7],[126.7,37.9],[127.1,38.3],[128,38.3],[128.4,38.6],[129.1,37.7],[129.4,37.1],[129.4,36],[129.6,36],[129.3,35.3],[128.6,34.9],[127.7,34.9],[127.3,34.5],[126.5,34.3],[126.3,34.8],[126.5,35.6],[126.7,36],[126.2,36.7],[126.8,36.9],[126.6,37.4]].map(([a,b])=>[42+(a-127.85)*2.6,11.5+(b-36.45)*3]);
const ks=new T.Shape();P.forEach(([x,y],i)=>i?ks.lineTo(x,y):ks.moveTo(x,y));K.add(new T.ShapeGeometry(ks),K.std(0xe6d8a8,.9,{emissive:0x665a30}),0,0,-13.72);
const inside=(x,y)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [a,b]=P[i],[d,e]=P[j];if((b>y)!=(e>y)&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c};
const FP=[];while(FP.length<400){const x=37+R()*10,y=4.8+R()*13.4;if(inside(x,y))FP.push([x,y,R()])}
const fs=new T.Shape();[[-.16,-.14],[.16,-.14],[.16,.2],[.09,.2],[.09,.03],[0,.11],[0,.03],[-.16,.12]].forEach(([x,y],i)=>i?fs.lineTo(x,y):fs.moveTo(x,y));
const fac=K.inst(new T.ExtrudeGeometry(fs,{depth:.1,bevelEnabled:false}),new T.MeshBasicMaterial({color:0xffffff}),400,(q,c)=>c.setRGB(1,.4,.05));
const keep=FP.map((p,i)=>i%25==7);const kg=FP.filter((p,i)=>keep[i]).map(p=>K.glow(0xffb030,1.8,p[0],p[1],-13.4,S,0));
K.box(4,6.6,4,wood,51.5,0,-6);K.box(4.4,.4,4.4,yel,51.5,6.6,-6);

// 벨트와 트럭
K.box(11,.5,4,0x2a2a30,54.8,2.7,0);for(const x of[50,54,58])K.box(.5,2.7,3.4,iron,x,0,0);
const slats=[...Array(14)].map(()=>K.box(.15,.06,3.8,steel,0,3.18,0));
const truck=K.grp(0,0,0);const blue=K.std(0x2f78c4,.45,{emissive:0x0c2a4a});
K.box(11.4,.6,7.6,blue,66.2,1.8,0,truck);for(const z of[-3.7,3.7])K.box(11.4,1.1,.3,blue,66.2,2.4,z,truck);for(const x of[60.6,71.8])K.box(.3,1.1,7.6,blue,x,2.4,0,truck);
K.rbox(4,5,7,.6,blue,74.4,1.8,0,truck);K.box(.2,1.8,5.6,new T.MeshStandardMaterial({color:0xbfe4ff,emissive:0x35566a,roughness:.2}),76.4,4.4,0,truck);for(const z of[-2.4,2.4])K.glow(0xfff0b0,2.5,76.7,3,z,truck,.8);
const wheels=[];for(const x of[62.5,69,74.5])for(const z of[-3.6,3.6]){const w=K.grp(x,1.4,z,truck);K.add(new T.CylinderGeometry(1.4,1.4,.9,20),K.std(0x17171a,.9),0,0,0,w).rotation.x=Math.PI/2;K.box(1.6,.25,1,steel,0,-.12,0,w);wheels.push(w)}
const slots=[[62.6,-1.8],[69.6,-1.8],[62.6,1.8],[69.6,1.8],[66.1,-1.8],[66.1,1.8]].map(([x,z])=>{const g=briq(truck);return{g,x,z}});

const l1=new T.PointLight(0xffc27a,130,34,1.6),l2=new T.PointLight(0xffa858,110,34,1.6),l3=new T.PointLight(0xffd8a0,60,30,1.6);l3.position.set(42,15,-6);S.add(l1,l2,l3);
C.near=.02;

const slam=L(1)+2.55;
const CK=[[0,3,13,11,-2.5,7,0],[L(0)+2.4,6,13,10,-.6,5.6,0],[X(0),3,13.5,9,0,4.6,0],[L(1)+.6,4,9,19,0,7,0],[slam,2,8.5,16,0,5,0],[X(1)+.3,-2,9,15,0,5,0],[L(2)+1,-6,8,11,0,3.6,0],[X(2)-.3,4,7.5,11,0,3.5,0],
[L(3)+1,0,12,1.5,0,5.08,.42],[X(3),0,11.3,1.2,0,5.08,.42],
[L(4)+.3,11.5,8.8,15.5,13.4,4.6,0],[L(5)-.1,16,8.8,15.5,13.8,4.6,0],[L(5)+.9,25,9.5,15,28,4.4,0],[X(5),32,8,13,28,3.8,0],[L(6)+.5,42,11,13,43,10.2,-12],[X(6),43.5,10.5,9,43,10.2,-12],[L(7),54,11,23,61,4,0],[L(7)+2.8,62,12,23,67,4,0],[DUR,64,12,23,68,4,0]];
const hop=(p,a,b,h,u,t)=>{const k=sm(a,b,t);return[mix(p[0],u[0],k),mix(p[1],u[1],k)+Math.sin(k*Math.PI)*h,mix(p[2],u[2],k)]};

return t=>{
const drv=X(7)-.7,dx=t>drv?3.6*(t-drv)**2:0;
const c=path(CK,t),sk=t>slam?Math.exp(-(t-slam)*6)*Math.sin((t-slam)*45)*.35:0;
K.cam([c[0]+dx*.85,c[1]+sk,c[2]],[c[3]+dx*.85,c[4]+sk,c[5]],44);C.near=.02;C.updateProjectionMatrix();
const lx=c[3]+dx*.85;K.env('dusk','dusk',0,90,320,28,lx,3,0);
l1.position.set(lx+3,11,8);l2.position.set(lx-7,10,-5);l1.intensity=130;
gears.forEach(g=>g.rotation.z=t*g.sp);

// 0: 가루와 알갱이
const fh=mix(.3,3.6,sm(0,X(0),t));fill.visible=t<slam;fill.scale.y=t<slam-.15?fh:mix(fh,3,sm(slam-.15,slam,t));
PW.forEach((p,i)=>{const u=(t*.85+p[0])%1,born=t*.85+p[0]-u,on=t<X(0)-.4||born<(X(0)-.4)*.85;const ex=Math.cos(p[1])*p[2],ez=Math.sin(p[1])*p[2];
let x,y,z;if(u<.5){const k=u*2;x=mix(-7.2,-2.6,k);y=mix(11.2,8.7,k)+.1;z=-.6+p[3]*1.5}else{const k=(u-.5)*2;x=mix(-2.6,ex,k);y=mix(8.8,2+fh,k*k);z=mix(-.6+p[3]*1.5,ez,k)}put(pw,i,x,y,z,on&&t<slam?p[4]:0,u*7+i)});pw.instanceMatrix.needsUpdate=true;
const a=L(0)+1.7,b=L(0)+3.4;let s;if(t<a){const k=sm(0,a,t);s=[mix(-7,-2.6,k),mix(11.6,9.2,k),.1]}else s=hop([-2.6,9.2,.1],a,b,1.4,[.3,2.2+fh,.5],t);
if(t>b)s=[.3,2.2+fh+Math.abs(Math.sin((t-b)*7))*Math.exp(-(t-b)*3),.5];seed.position.set(...s);seed.rotation.set(t*3,t*2,0);seed.visible=t<slam-.1;sg.material.opacity=.7+.3*Math.sin(t*8);

// 1: 쿵
let py=17;if(t>L(1)-.7)py=mix(17,9.3,sm(L(1)-.7,L(1)+.9,t));if(t>L(1)+.9)py=mix(9.3,10.2,sm(L(1)+.9,L(1)+2.2,t));if(t>slam-.22)py=mix(10.2,5.08,sm(slam-.22,slam,t));if(t>X(1)+.6)py=mix(5.08,18,sm(X(1)+.6,L(2)+.5,t));
pis.position.set(t>L(1)+1.9&&t<slam-.22?Math.sin(t*50)*.06:0,py,0);
const du=t-slam;dust.visible=du>0&&du<1.4;DU.forEach((d,i)=>{const r=2+d[1]*(1-Math.exp(-du*3));put(dust,i,Math.cos(d[0])*r,5.4+d[2]*du-du*du*2,Math.sin(d[0])*r,d[3]*(1-du/1.4)*2,i)});dust.instanceMatrix.needsUpdate=true;
mold.position.y=mix(2,-1.8,sm(L(2)-.4,L(2)+.7,t));mold.visible=t<L(2)+.8;

// 주인공
let p=[0,2,0];
if(t>L(4)-.4){const d=1.1*sm(L(4)+.4,L(4)+.9,t);p=hop([0,2,0],L(4)-.4,L(4)+.5,4,[10.1,3.5-d,0],t)}
const bd=L(4)+3;const tilt=1.1*back(L(4)+.45,L(4)+1,t)*(1-sm(bd+.2,bd+.55,t))+(t>bd+.4?.4*Math.exp(-(t-bd-.4)*2)*Math.sin((t-bd-.4)*9):0);
pans.forEach((g,i)=>{const d=i?1:-1;g.position.y=3.5+d*tilt;g.st.scale.y=Math.max(.2,1+d*tilt);g.st.position.y=-.35-g.st.scale.y});beam.rotation.z=Math.atan(tilt/3.9);needle.rotation.z=tilt*.55;
if(t>L(4)+.5&&t<L(5)-.2)p=[10.1,3.5-tilt,0];
baby.visible=t>bd-.5;baby.position.set(17.9,mix(13,3.5+tilt,sm(bd-.5,bd+.2,t)),0);
if(t>=L(5)-.2)p=hop([10.1,3.5,0],L(5)-.2,L(5)+.6,5,[28,2,0],t);
if(t>=L(6)-.15)p=hop([28,2,0],L(6)-.15,L(6)+.8,8,[51.5,7,-6],t);
if(t>=L(7)-1.1)p=hop([51.5,7,-6],L(7)-1.1,L(7)-.1,2,[51.5,3.2,0],t);
if(t>=L(7)-.1)p=[mix(51.5,59,sm(L(7)-.1,L(7)+1.9,t)),3.2,0];
if(t>=L(7)+1.9)p=hop([59,3.2,0],L(7)+1.9,L(7)+2.9,4,[66.1,5.5,0],t);
hero.position.set(p[0]+dx,p[1],p[2]);
const br=L(5)+.8,bk=sm(br,br+.8,t)*(1-sm(L(5)+3.6,L(5)+5,t)),broken=t>br&&t<L(5)+5;
hero.visible=t>=slam&&!broken;
hero.rotation.y=t>L(2)+.7&&t<L(3)-.3?(t-L(2)-.7)/(L(3)-L(2)-1)*TAU:0;
const bn=back(L(2)+2.8,L(2)+3.5,t);band.visible=t>L(2)+2.8;const bs=mix(2.4,1,bn);band.scale.set(bs,1,bs);
bandGlow.material.opacity=(t>L(2)+2.8?Math.max(0,1-(t-L(2)-3.1)*.6):0)*.8+(t>L(5)+5?Math.max(0,1-(t-L(5)-5))*.9:0);
const n=Math.floor(clamp((t-L(3)-2.2)/2.2,0,1)*22+.001);rings.forEach((m,i)=>m.visible=i<n&&t<L(4)-.4);

// 5: 풀 없이 뭉치기
gr.visible=broken;GR.forEach((g,i)=>{const an=g.a+t*1.8*bk,r=g.d*bk;put(gr,i,28+g.x+Math.cos(an)*r,2+g.y+g.h*bk*.8,g.z+Math.sin(an)*r*.7,g.s,bk*5+i)});gr.instanceMatrix.needsUpdate=true;
const gk=back(L(5),L(5)+.5,t),away=sm(L(5)+1.9,L(5)+2.9,t);glue.visible=t>L(5)&&away<.99;glue.scale.setScalar(Math.max(.01,gk));glue.position.set(31+away*9,2+Math.sin(away*Math.PI)*7,1.5);glue.rotation.z=(t<L(5)+1.9?Math.sin(t*14)*.15:0)-away*8;

// 6: 공장 지도
const off=L(6)+4.6;let lit=0;
FP.forEach((f,i)=>{const on=t>L(6)+.2+f[2]*.9,gone=!keep[i]&&t>off+f[2]*1.2;if(on&&!gone)lit++;const big=keep[i]?1+.9*sm(off+.6,off+1.4,t):1;
o.position.set(f[0],f[1],-13.6);o.rotation.set(0,0,0);o.scale.setScalar(on?(gone?.6:big):.001);o.updateMatrix();fac.setMatrixAt(i,o.matrix);fac.setColorAt(i,gone?col.setRGB(.12,.1,.09):col.setRGB(1,keep[i]?.5:.22,.02))});
fac.instanceMatrix.needsUpdate=true;fac.instanceColor.needsUpdate=true;kg.forEach((g,i)=>g.material.opacity=sm(off+.8,off+1.5,t)*(.6+.3*Math.sin(t*4+i)));

// 7: 싣기
slats.forEach((s,i)=>s.position.x=49.6+((i*.75+t*4)%10.4));
slots.forEach((q,i)=>{const a=L(7)-1.2+i*.45;const v=hop([59,3.2,0],a,a+.7,4,[q.x,2.4,q.z],t);q.g.visible=t>a-.1;q.g.position.set(...v)});
truck.position.x=dx;wheels.forEach(w=>w.rotation.z=-dx/1.4);

if(t>L(3)+2.2&&t<L(4)-.6)K.hud(n+'개','연탄 구멍',1);
else if(t>L(6)+.4&&t<L(7)-.8)K.hud(t<off+.6?'400곳':'16곳',t<off+.6?'1960년대 연탄 공장':'2025년',1);
else K.hud('','',0);
K.note('',0);
K.lab('kg','3.6kg',10.1,7.3-tilt,0,sm(L(4)+1,L(4)+1.4,t)*(1-sm(L(5)-1,L(5)-.7,t)));
K.lab('bb','갓난아기',18,7.2,0,sm(bd+.3,bd+.7,t)*(1-sm(L(5)-1,L(5)-.7,t)));
}}
export const cues=(L,X,DUR)=>[[.2,'rise',.08,2.5,200,400],...[...Array(12)].map((_,i)=>[L(0)+i*.35,'tick',.08,500+i*30]),[L(0)+3.4,'pop',.25,520],
[L(1),'rise',.14,2.3,90,300],[L(1)+2.55,'thud',.55,60,.7],[L(1)+2.56,'clang',.35],[X(1)+.7,'whoosh',.15,.8,200,900],[L(2),'pop',.3,330],[L(2)+2.9,'bell',.2,660,1.2],
[L(3)+.2,'whoosh',.2,1,300,1400],...[...Array(11)].map((_,i)=>[L(3)+2.25+i*.2,'tick',.14,700+i*40]),
[L(4)+.2,'thud',.3,90,.4],[L(4)+3.2,'pop',.3,440],[L(4)+3.6,'bell',.18,520,1],[L(5)+.7,'whoosh',.2,1,200,900],[L(5)+2,'pop',.25,220],[L(5)+3.6,'rise',.14,1.4,200,700],[L(5)+5,'thud',.3,110,.4],
...[...Array(8)].map((_,i)=>[L(6)+.5+i*.3,'tick',.1,900]),[L(6)+4.6,'sad',.14],[L(6)+6,'bell',.15,780,1],
...[...Array(6)].map((_,i)=>[L(7)-.5+i*.45,'thud',.18,130,.2]),[L(7)+2.9,'pop',.3,600],[X(7)-.6,'horn',.18,220,.8],[X(7)-.4,'whoosh',.18,2,100,500]];
