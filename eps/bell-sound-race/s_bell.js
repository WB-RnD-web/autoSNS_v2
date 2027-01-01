import {sm,mix,path,back,clamp} from './lib.js';
export const need={map:true};
export default function(K,L,X,DUR){const {T,R,S}=K;
const city=K.grp(0,0,0);
const lit=(c,e=.35)=>K.std(c,.7,{emissive:c,emissiveIntensity:e});
const snowM=K.std(0xe8eefc,.9,{emissive:0x55658c,emissiveIntensity:.35});
const gnd=K.add(new T.CircleGeometry(800,48),K.std(0x8f9bb8,.95),0,-.05,0,city);gnd.rotation.x=-Math.PI/2;gnd.receiveShadow=true;
// 뒤쪽 건물과 산
const wins=[0,1,2].map(()=>K.tex(128,256,(x,w,h)=>{x.fillStyle='#000';x.fillRect(0,0,w,h);for(let j=0;j<12;j++)for(let i=0;i<5;i++)if(R()<.45){x.fillStyle=['#ffd98a','#fff0cc','#bfdcff'][(R()*3)|0];x.fillRect(i*25+7,j*21+6,13,11)}}));
const bm=wins.map((m,i)=>new T.MeshStandardMaterial({color:[0x36415c,0x473e55,0x32495a][i],emissive:0xffffff,emissiveMap:m,emissiveIntensity:.9}));
const bld=(x,z,w,h)=>{K.box(w,h,11,bm[(R()*3)|0],x,0,z,city);K.box(w+.6,.8,11.6,snowM,x,h,z,city)};
for(let r=0;r<3;r++)for(let x=-130+r*7;x<230;x+=17)bld(x+R()*3,-30-r*26-R()*5,10+R()*4,9+R()*14+r*9);
for(let i=0;i<7;i++){bld(-46-R()*8,-18+i*13,11,10+R()*16);bld(168+R()*10,-18+i*13,11,10+R()*16)}
K.inst(new T.ConeGeometry(1,1,7),K.std(0x2b3a5c,.95),16,(o,c,i)=>{const h=60+R()*60;o.position.set(-600+i*85,h/2,-380-R()*60);o.scale.set(80+R()*40,h,60);c.setRGB(1,1,1)},city);
city.add(K.tower('namsan',{x:-70,z:-160,k:.5}));
K.pine(26,i=>[-30+i*7+R()*2,-17-R()*4,5+R()*3,0],0x2f5d55,city);
// 종각
const red=lit(0xa8342a,.3),green=lit(0x2f7a68,.35),tile=K.std(0x3a4560,.6,{side:T.DoubleSide,flatShading:true,emissive:0x141c30});
K.box(25,.8,16,lit(0x8a8f9c,.15),0,0,0,city);K.box(23,.5,14,lit(0xa4a8b4,.15),0,.8,0,city);
for(const x of[-10.5,10.5])for(const z of[-5.5,5.5]){K.cyl(.6,.7,10,red,x,1.3,z,city,14);K.box(1.8,.7,1.8,green,x,10.6,z,city)}
for(const z of[-5.5,5.5])K.box(23,1.3,.9,green,0,11.2,z,city);
for(const x of[-10.5,10.5])K.box(.9,1.3,12,green,x,11.2,0,city);
K.box(.8,.8,11,red,0,11.4,0,city);
for(let i=-10;i<=10;i++)K.box(.45,.45,.5,lit(0xe8a23a,.5),i*1.1,11.65,6,city);
const roof=(pts,y,mat)=>{const g=new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),4);g.rotateY(Math.PI/4);const m=K.add(g,mat,0,y,0,city);m.scale.set(21,7,13);return m};
roof([[1,.14],[.82,.02],[.62,.16],[.44,.42],[.27,.9]],12.4,tile);
roof([[.67,.14],[.62,.18],[.44,.445],[.27,.93]],12.5,new T.MeshStandardMaterial({color:0xeef2ff,emissive:0x4a5878,side:T.DoubleSide,flatShading:true}));
K.box(9,1.2,4.6,tile,0,18.4,0,city);K.box(9.4,.5,5,snowM,0,19.6,0,city);
const sg=K.sign('보신각',6,1.7,'#17244a','#ffd76a',200);sg.position.set(0,11.8,6.35);city.add(sg);
// 청동 종
const bell=K.grp(0,11,0,city);const bronze=K.std(0x9a7a45,.35,{metalness:.65,emissive:0x4a3514,emissiveIntensity:.7,side:T.DoubleSide});
K.add(new T.LatheGeometry([[3.7,-9],[3.55,-8.2],[3.35,-6],[3.15,-4],[2.8,-2.3],[2,-1.3],[.9,-.9],[0,-.85]].map(p=>new T.Vector2(p[0],p[1])),40),bronze,0,0,0,bell);
const gold=K.std(0xd9ae58,.35,{metalness:.6,emissive:0x6a4a14});
for(const[r,y]of[[3.7,-8.9],[3.52,-7.8],[3.17,-4.1],[2.85,-2.6]]){const q=K.add(new T.TorusGeometry(r,.14,8,48),gold,0,y,0,bell);q.rotation.x=Math.PI/2}
for(let i=0;i<8;i++){const a=i*Math.PI/4+.39;for(let j=0;j<3;j++)for(let k=0;k<2;k++){const b=a+k*.14-.07;K.add(new T.SphereGeometry(.17,8,6),gold,Math.sin(b)*(3+j*.08),-3-j*.4,Math.cos(b)*(3+j*.08),bell)}}
const med=K.add(new T.CylinderGeometry(.9,.9,.2,24),gold,0,-6.2,3.4,bell);med.rotation.x=Math.PI/2;
K.add(new T.TorusGeometry(.6,.25,8,20),gold,0,-.5,0,bell);
const hitG=K.glow(0xffe9a0,9,-3.6,4.8,1,city,0);
// 통나무(당목)
const log=K.grp(0,4.8,0,city);const lg=K.add(new T.CylinderGeometry(.85,.85,6.4,18),lit(0x9a6030,.35),0,0,0,log);lg.rotation.z=Math.PI/2;
for(const x of[-2.6,2.6]){const q=K.add(new T.TorusGeometry(.9,.14,8,24),gold,x,0,0,log);q.rotation.y=Math.PI/2}
for(const x of[-2,2])K.cyl(.09,.09,6,0xd8c69a,x,.7,0,log,6);
const hits=[.7,3.5,L(1)+.1,L(4)+.3,L(4)+4.2,X(4)-1.2];
// 물결
const wt=K.tex(8,128,(x,w,h)=>{const q=x.createLinearGradient(0,0,0,h);q.addColorStop(0,'rgba(255,200,80,0)');q.addColorStop(.75,'rgba(255,200,80,.55)');q.addColorStop(1,'rgba(255,240,180,1)');x.fillStyle=q;x.fillRect(0,0,w,h)});
const addM=o=>new T.MeshBasicMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,...o});
const waves=[];hits.forEach(s=>{for(let j=0;j<3;j++){const w=K.add(new T.CylinderGeometry(1,1,1,72,1,true),addM({map:wt}),0,3,0,city);const f=K.add(new T.RingGeometry(.95,1,96),addM({color:0xffc850}),0,.2+j*.03,0,city);f.rotation.x=-Math.PI/2;w.castShadow=f.castShadow=false;waves.push({w,f,s:s+j*.28,a:1-j*.27})}});
// 지붕에서 털리는 눈
const pf=[...Array(90)].map(()=>[(R()-.5)*30,(R()-.5)*4+7,R(),R()]);
const puff=K.inst(new T.SphereGeometry(.22,6,4),snowM,90,(o,c)=>{c.setRGB(1,1,1)},city);const po=new T.Object3D();
// 100m 길
K.box(98,.08,10,lit(0x53607e,.2),63,0,0,city);
for(let x=25;x<100;x+=25){K.box(.4,.1,10,snowM,x,.02,0,city);K.cyl(.15,.15,1.6,0xffd76a,x,0,-5.6,city,8)}
for(let x=20;x<=110;x+=15){K.cyl(.12,.18,6,0x202a40,x,0,-8,city,8);K.add(new T.SphereGeometry(.45,10,8),new T.MeshBasicMaterial({color:0xffdfa0}),x,6.2,-8,city);K.glow(0xffb85c,5,x,6.2,-8,city,.7)}
const shine=g=>g.traverse(o=>{if(o.isMesh&&o.material.color){o.material=o.material.clone();if(o.material.emissive){o.material.emissive.copy(o.material.color);o.material.emissiveIntensity=.45}}});
const doll=K.doll({color:0x35c08c,k:4});doll.position.set(100,0,0);doll.rotation.y=Math.PI;city.add(doll);shine(doll);
const s50=K.sign('50m',5,2.4,'#2a5fb0','#ffffff',200);s50.position.set(50,4,-5.4);city.add(s50);for(const x of[48,52])K.cyl(.14,.14,3,0x39435c,x,0,-5.5,city,8);
K.glow(0xffe2a0,9,100,3,-1,city,.45);
for(const x of[102.6,108.4])K.cyl(.18,.18,4,0x39435c,x,0,-2.5,city,8);
const s100=K.sign('100m',7,3,'#d23c30','#ffffff',200);s100.position.set(105.5,5,-2.4);city.add(s100);
// 옛날 안방
const room=K.grp(124,0,-2,city);const wall=lit(0xe8d3a6,.35),wood=lit(0x70452a,.3);
K.box(18,.5,10,lit(0xd9a24e,.35),0,0,0,room);K.box(18,10,.5,wall,0,.5,-5,room);
for(const x of[-9,9]){K.box(.5,10,4,wall,x,.5,-3,room);K.box(.8,10.2,.8,wood,x,.5,-.8,room)}
K.box(19.5,.9,1.6,tile,0,10.5,-4.8,room);K.box(19.7,.4,1.8,snowM,0,11.4,-4.8,room);
K.box(5.4,4.4,.2,new T.MeshBasicMaterial({color:0x223a6a}),.3,4.6,-4.7,room);
for(const x of[-2.4,.3,3])K.box(.25,4.6,.3,wood,x,4.5,-4.55,room);for(const y of[4.5,6.7,9])K.box(5.6,.25,.3,wood,.3,y,-4.55,room);
const gp=K.doll({color:0xe9e1cc,hat:0x3a3030,k:3.5});room.add(gp);gp.position.set(-4,.2,-1.2);gp.rotation.y=-.5;shine(gp);
K.rbox(6.4,.9,4,.4,lit(0xc9405a,.35),-4,.5,.8,room);K.rbox(6.5,.3,1,.12,lit(0xf4ead2,.3),-4,1.35,-.3,room);
K.box(5.6,.35,3,wood,3.6,1.6,-1,room);for(const x of[1.2,6])K.box(.35,1.1,2.4,wood,x,.5,-1,room);
const radio=K.grp(3.6,1.95,-1,room);K.rbox(4.8,3,1.8,.45,lit(0x8a4a24,.4),0,0,0,radio);
K.box(2.3,2.2,.1,lit(0xead9ac,.35),-.9,.4,.95,radio);for(let i=0;i<7;i++)K.box(2.3,.09,.08,wood,-.9,.6+i*.3,1.02,radio);
const dial=K.box(1.5,.9,.12,new T.MeshBasicMaterial({color:0xffc04a}),1.35,1.5,.95,radio);K.box(.08,.8,.05,0xc03020,1.5,1.55,1.04,radio);
for(const x of[.9,1.8]){const q=K.cyl(.3,.3,.3,gold,x,.55,.95,radio,14);q.rotation.x=Math.PI/2}
K.cyl(.05,.05,3,0xd0d4dc,1.9,2.9,-.3,radio,6).rotation.z=-.4;
const dg=K.glow(0xffb040,4,1.35,2,1.3,radio,.8);K.glow(0xffc878,11,-1,8,-3,room,.55);
const pl=new T.PointLight(0xffb560,0,40,1.4);S.add(pl);
const bl=new T.PointLight(0xffc070,0,45,1.3);S.add(bl);
// 출발선과 구경꾼
const start=K.grp(15,.15,-7,city);K.box(2,.1,16,new T.MeshBasicMaterial({color:0xffffff}),0,0,8,start);
const tip=K.glow(0xffffff,4,15,.6,0,city,0);
const folk=[...Array(16)].map((_,i)=>{const g=K.doll({color:[0xe0567a,0x3f77c9,0xe0a21c,0x7a5ab0][i%4],k:1.5});g.position.set((i<8?-31+i*2.4:15+(i-8)*2.6),0,-10-(i%3)*1.8);g.rotation.y=-Math.PI/2;city.add(g);return g});
const snow=K.fall(600,[150,45,90],new T.SphereGeometry(.11,5,4),new T.MeshBasicMaterial({color:0xffffff}));
// 지도
const mp=K.map({lon:[123,132],lat:[33,39.5],w:70,sea:'#1b3a66',hl:{'South Korea':'#5fa878'}});
const mg=K.grp(0,0,0);const A=mp.at(37.57,126.98,2.2),B=mp.at(35.18,129.08,2.2);
const line=(a,b,c,w)=>{const g=K.grp(a[0],a[1],a[2],mg),dx=b[0]-a[0],dz=b[2]-a[2];g.rotation.y=Math.atan2(-dz,dx);const m=K.box(1,.5,w,new T.MeshBasicMaterial({color:c}),.5,0,0,g);m.castShadow=false;g.len=Math.hypot(dx,dz);return g};
const far=line(A,B,0xffc43a,1.1);const C1=[A[0]+2.2,A[1],A[2]-1.4],C2=[C1[0]+1.6,A[1],C1[2]+1.8];const near=line(C1,C2,0xffffff,1);
const pin=(p,c)=>{const g=K.grp(p[0],p[1],p[2],mg);K.cyl(.25,.25,3,0xffffff,0,0,0,g,8);K.add(new T.SphereGeometry(1.2,16,12),lit(c,.8),0,3.6,0,g);g.gl=K.glow(c,8,0,3.6,0,g,.7);return g};
const pa=pin(A,0xffc43a),pb=pin(B,0xff6a4a);

const c1=[[0,-7,6,33,-1.5,7.5,0],[3.2,5,10,43,0,8.5,0],[L(1)-.2,6,20,56,30,5,-3],[L(1)+1.8,55,20,50,74,3,0],[L(1)+4.2,92,9,27,101,4.5,0],[X(1),97,7,22,102,4.5,0],[L(2)+1,113,12,35,113,4,-2],[L(2)+3,118,10,27,120,4,-2],[X(2),123,9,21,123,3.8,-2]];
const c2=[[L(4)-.5,36,12,32,8,6,0],[L(4)+4,22,9,37,7,6,0],[X(4)-2,9,13,42,10,6,0],[DUR,32,14,28,12,3,1]];
return t=>{const map=t>=L(3)-.15&&t<L(4)-.5;city.visible=!map;mp.visible=mg.visible=map;K.hud('','',0);K.note('',0);
if(map){const u=sm(L(3),L(4),t),mx=(A[0]+B[0])/2,mz=(A[2]+B[2])/2;K.cam([mix(mx-9,mx+3,u),mix(52,43,u),mz+mix(40,33,u)],[mx,0,mz+4],44);K.env('day','day',0,300,900,60);
 K.lab('d','',0,0,0,0);K.lab('g','',0,0,0,0);K.lab('s','',0,0,0,0);
 snow(t,.07,0,0,0,0);pl.intensity=bl.intensity=0;
 near.scale.x=near.len*Math.max(.01,sm(L(3)+.3,L(3)+1,t));far.scale.x=far.len*Math.max(.01,sm(L(3)+1.7,L(3)+3.4,t));
 const q=t>L(3)+4.3?1:0;[pa,pb].forEach((g,i)=>{const k=back(L(3)+i*1.6,L(3)+.6+i*1.6,t);g.visible=k>.01;g.scale.setScalar(Math.max(.01,k)*(1+q*.3*Math.max(0,Math.sin(t*7+i*Math.PI))))});
 K.lab('n','종 앞 100m',C1[0]+.6,3,C1[2],sm(L(3)+.8,L(3)+1.2,t));K.lab('f','부산 안방 · 800리',B[0],6,B[2],sm(L(3)+3,L(3)+3.4,t));return}
K.lab('n','',0,0,0,0);K.lab('f','',0,0,0,0);
const c=path(t<L(3)?c1:c2,t);K.cam(c.slice(0,3),c.slice(3,6),44);K.env('night','night',0,100,650,60,c[3],0,0);
snow(t,.07,c[3],0,-22,1);
let d=.6,sh=0,fl=0;hits.forEach(s=>{const u=t-s;if(u>-1&&u<0){const v=u+1;d=v<.7?mix(.6,3.6,sm(0,.7,v)):mix(3.6,0,((v-.7)/.3)**2)}else if(u>=0&&u<1.2)d=.9*sm(0,.4,u);if(u>=0){sh+=.06*Math.sin(u*10)*Math.exp(-u*1.1);fl+=Math.exp(-u*3.5)}});
log.position.x=-6.8-d;bell.rotation.z=sh;hitG.material.opacity=clamp(fl,0,1);bl.position.set(3,6,10);bl.intensity=45+clamp(fl,0,1)*150;
waves.forEach(q=>{const u=t-q.s,on=u>0&&u<5;q.w.visible=q.f.visible=on;if(!on)return;const r=3.8+u*28;const a=q.a*(1-u/5);q.w.scale.set(r,5.5,r);q.f.scale.set(r,r,1);q.w.material.opacity=a*.8;q.f.material.opacity=a});
pf.forEach((p,i)=>{const u=t-.7-p[2]*.4;po.position.set(p[0]+u*(p[3]-.5)*3,13-u*u*4,p[1]+u*2);po.scale.setScalar(u>0&&po.position.y>0?1:.001);po.updateMatrix();puff.setMatrixAt(i,po.matrix)});puff.instanceMatrix.needsUpdate=true;
const arr=hits[2]+100/28;const h=t-arr;doll.position.y=h>0&&h<1.5?Math.abs(Math.sin(h*6))*1.6*(1-h/1.5):0;
const rk=back(L(2)-.1,L(2)+.8,t);room.visible=rk>.01;room.scale.setScalar(Math.max(.01,rk));
const on=sm(L(2)+1.6,L(2)+2,t);dial.material.color.setHex(on>.5?0xffc04a:0x4a3a20);dg.material.opacity=on*(.65+.25*Math.sin(t*6));
pl.position.set(123,7,3);pl.intensity=rk>.01?60*clamp(rk,0,1):0;
const sl=sm(L(4)+5,L(4)+6.3,t);start.visible=sl>0;start.scale.z=Math.max(.01,sl);tip.position.z=-7+16*sl;tip.material.opacity=sl>0&&sl<1?1:0;
folk.forEach((g,i)=>{const k=t>L(3)?back(L(4)+1.6+i*.07,L(4)+2.1+i*.07,t):0;g.visible=k>.01;g.scale.setScalar(Math.max(.01,k));g.position.y=Math.max(0,Math.sin(t*5+i*1.7))*.5});
K.lab('d','100m 앞',100,8.6,0,sm(L(1)+4.2,L(1)+4.6,t)*(1-sm(L(2)-.3,L(2),t)));
K.lab('g','부산 할아버지',120,8.5,-2,sm(L(2)+1,L(2)+1.4,t)*(t<L(3)?1:0));
K.lab('s','출발선',15,2,6,sm(L(4)+6.2,L(4)+6.6,t))}}
export const cues=(L,X,DUR)=>[
 ...[.7,3.5,L(1)+.1,L(4)+.3,L(4)+4.2,X(4)-1.2].flatMap((s,i)=>[[s,'thud',.25,80,.4],[s+.02,'bell',i?.25:.45,150,2.8]]),
 [.9,'whoosh',.15,1.2,200,900],[0,'wind',.04,DUR,400,1,1],[L(1)+3.8,'pop',.2,520],[L(2),'pop',.3,360],[L(2)+1.7,'beep',.08,660],
 [L(3)+.3,'tick',.2],[L(3)+1.7,'rise',.15,1.7,200,700],[L(3)+4.4,'bell',.1,660,1],[L(4)+5,'whoosh',.25,1.2,400,1800]];
