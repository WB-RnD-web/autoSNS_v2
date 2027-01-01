import {sm,mix,path,back,clamp} from './lib.js';
export const need={map:true};
export default function(K,L,X,DUR){const {T,R,S}=K;
const V=(x,y,z)=>new T.Vector3(x,y,z);
const pop=(g,k)=>{g.visible=k>.01;g.scale.setScalar(Math.max(.01,k))};
const std=(c,e=.25)=>K.std(c,.7,{emissive:c,emissiveIntensity:e});
const flat=(tex,w,h,par,x,y,z)=>K.add(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}),x,y,z,par);
const room=K.grp(0,0,0),hall=K.grp(0,0,0),port=K.grp(0,0,0),world=K.grp(0,0,0);

/* 교실 */
const wood=K.tex(256,256,(x,w,h)=>{for(let i=0;i<8;i++){x.fillStyle=['#a87b4f','#9a6e44','#b08558'][i%3];x.fillRect(i*32,0,31,h);x.fillStyle='#6e4c2e';x.fillRect(i*32,(i*97)%256,32,3)}},5,6);
K.box(24,.4,30,K.std(0xffffff,.85,{map:wood}),0,-.4,3,room);
K.box(24,10,.4,0xd9cfb8,0,0,-10.7,room);
for(const s of[-1,1]){K.box(.4,10,30,0xcfc4ad,s*11.6,0,3,room);K.box(.5,2,30,0x7a5a3c,s*11.5,0,3,room)}
const winT=K.tex(256,256,(x,w,h)=>{x.fillStyle='#dfe6ec';x.fillRect(0,0,w,h);x.fillStyle='#f8f8f8';x.fillRect(0,200,w,56);x.fillStyle='#6d7470';for(let i=0;i<6;i++){const a=20+i*45;x.beginPath();x.moveTo(a,110+(i%3)*20);x.lineTo(a-26,210);x.lineTo(a+26,210);x.fill()}x.fillStyle='#5a4330';x.fillRect(0,0,w,14);x.fillRect(0,242,w,14);for(const q of[0,121,242])x.fillRect(q,0,14,h);x.fillRect(0,100,w,9)});
const win=(x,y,z,ry,w,h)=>{const m=K.add(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:winT}),x,y,z,room);m.rotation.y=ry};
for(const z of[-6,0,6]){win(-11.35,4.8,z,Math.PI/2,4,4);win(11.35,4.8,z,-Math.PI/2,4,4)}
win(-9.4,5,-10.45,0,2.6,3.6);
/* 난로 */
K.cyl(.9,1,1.7,0x2b2b2e,9.2,.3,-7,room,18);K.cyl(1.05,1.05,.18,0x3a3a3e,9.2,2,-7,room,18);K.cyl(.25,.25,8,0x343438,9.2,2.1,-7,room,10);
K.box(.8,.55,.1,new T.MeshBasicMaterial({color:0xffc060}),9.2,.8,-6,room);const fireG=K.glow(0xffa040,3,9.2,1.1,-5.8,room,.8);
K.cyl(.45,.55,.6,0xc8c8cc,9.2,2.2,-7,room,14);const kettle=K.smoke(8,{color:0xf0f0f0});
/* 칠판 */
const board=K.grp(-1.5,4.3,-9,room);
K.box(10.4,5.2,.3,0x8a6238,0,-2.6,0,board);K.box(9.9,4.7,.34,K.std(0x28483a,.95),0,-2.35,0,board);
const title=K.tex(1024,180,(x,w,h)=>{x.fillStyle='#fff';x.font='800 100px P';x.textAlign='center';x.textBaseline='middle';x.fillText('해외에서 조심할 일',w/2,h/2)});
const tm=flat(title,9,1.6,board,0,.9,.2);
const lines=[0,1,2].map(i=>K.box(1,.09,.02,new T.MeshBasicMaterial({color:0xe8efe8}),0,-.35-i*.65,.19,board));
const aisle=K.tex(1024,480,(x,w,h)=>{x.strokeStyle='#e8efe8';x.lineWidth=7;x.beginPath();x.moveTo(330,h);x.lineTo(450,130);x.lineTo(574,130);x.lineTo(694,h);x.stroke();x.strokeRect(450,40,124,90);for(let j=0;j<3;j++){const y=150+j*105,s=.7+j*.22;for(const d of[-1,1]){const cx=512+d*(150+j*75);for(let i=0;i<2;i++){const q=cx+d*i*90*s;x.beginPath();x.roundRect(q-35*s,y,70*s,85*s,18);x.stroke()}}}});
const am=flat(aisle,9.8,4.6,board,0,0,-.2);am.rotation.x=Math.PI;
/* 분필·지도 */
const mapG=K.grp(6.9,4.5,-9.6,room);K.box(5.8,4,.15,0x6e4c2e,0,-2,0,mapG);
flat(K.tex(512,340,(x,w,h)=>{x.fillStyle='#3a5668';x.fillRect(0,0,w,h);x.fillStyle='#d8c894';const P=a=>{x.beginPath();a.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.fill()};P([[30,50],[120,30],[170,80],[130,130],[100,150],[60,110]]);P([[120,160],[170,180],[160,250],[135,305],[110,220]]);P([[230,50],[330,25],[470,45],[480,110],[420,120],[405,180],[370,150],[340,185],[310,140],[260,120],[225,100]]);P([[240,130],[300,135],[320,185],[285,270],[260,210],[225,170]]);P([[400,230],[465,225],[475,275],[415,280]]);P([[438,95],[450,105],[432,135],[424,128]])}),5.5,3.7,mapG,0,0,.1);
const warnT=K.tex(128,128,(x,w,h)=>{x.fillStyle='#ffd21c';x.strokeStyle='#222';x.lineWidth=8;x.beginPath();x.moveTo(64,8);x.lineTo(122,114);x.lineTo(6,114);x.closePath();x.fill();x.stroke();x.fillStyle='#222';x.fillRect(57,44,14,40);x.fillRect(57,92,14,14)});
const warns=[[1.9,.55],[-.1,.9],[.9,-.3],[-1.8,.2]].map(p=>flat(warnT,1,1,mapG,p[0],p[1],.25));
/* 강사 */
const teach=K.doll({color:0x3a4252,k:1.6});teach.position.set(-8,0,-7.3);teach.rotation.y=-Math.PI/2;room.add(teach);
const stick=K.box(.08,2.8,.08,0xf1e2c0,-7.2,2,-7.2,room);
/* 책상과 학생 */
const deskAt=(x,z,par)=>{const g=K.grp(x,0,z,par);K.box(2.1,.15,1.1,0x8a5c36,0,1.3,0,g);for(const a of[-.9,.9])for(const b of[-.4,.4])K.box(.1,1.3,.1,0x4a3626,a,0,b,g);return g};
const chairAt=(x,z,par)=>{K.box(1.1,.12,.8,0x6e4c2e,x,.65,z,par);for(const a of[-.45,.45])K.box(.1,.65,.1,0x4a3626,x+a,0,z+.3,par);K.box(1.1,.7,.1,0x6e4c2e,x,.95,z+.45,par)};
const coat=[0x4a5a72,0x74584a,0x505c48,0x6a4a5e,0x3f4f60,0x80705a];
const kids=[],notes=[],drops=[];
[-4.6,-1.3,2].forEach((z,r)=>[-5.2,-1.8,1.8,5.2].forEach((x,c)=>{deskAt(x,z,room);chairAt(x,z+1.1,room);
 const d=K.doll({color:coat[(r*4+c)%6],k:.95});d.position.set(x,.6,z+1.05);d.rotation.y=Math.PI/2;room.add(d);kids.push(d);
 K.box(.8,.04,.6,0xf4efe0,x-.1,1.46,z,room);const pen=K.box(.07,.07,.55,0x222222,x+.2,1.52,z,room);notes.push([pen,x,z]);
 drops.push(K.add(new T.SphereGeometry(.16,10,8),std(0xbfe4ff,.6),x+.55,2.6,z+1.05,room));
 for(const s of[-.25,.25]){K.box(.22,.22,.8,0x333a48,x+s,.75,z+.6,room);K.box(.2,.7,.2,0x333a48,x+s,.15,z+.2,room);K.box(.32,.22,.7,0x3a281c,x+s,0,z+.05,room)}}));
/* 머리 위 물음표와 느낌표 */
const markT=(ch,col)=>K.tex(128,160,(x,w,h)=>{x.font='800 140px P';x.textAlign='center';x.textBaseline='middle';x.lineWidth=14;x.strokeStyle='#222';x.strokeText(ch,w/2,h/2);x.fillStyle=col;x.fillText(ch,w/2,h/2)});
const qT=markT('?','#ffffff'),eT=markT('!','#ffe040');
const marks=kids.map(d=>[qT,eT].map(tx=>flat(tx,1,1.25,room,d.position.x,3.4,d.position.z)));
/* 내 자리(맨 뒤) */
const my=deskAt(0,4.7,room);chairAt(0,5.9,room);const myNote=K.box(.9,.05,.7,0xf4efe0,-.4,1.46,0,my);
/* 맨발 */
const skin=std(0xd9a47c,.12);
const ball=(x,y,z,sx,sy,sz,par,m)=>{const q=K.add(new T.SphereGeometry(1,20,14),m,x,y,z,par);q.scale.set(sx,sy,sz);return q};
const feet=[-1,1].map(s=>{const g=K.grp(-1.5+s*1.8,4,-8.2,room);ball(0,.3,0,.85,.8,.35,g,skin);ball(-s*.05,-1.2,0,.6,.65,.35,g,skin);ball(s*.25,-.45,0,.55,.9,.3,g,skin);
 [.36,.24,.21,.19,.17].forEach((r,i)=>ball(-s*(.68-i*.37),1.5-i*i*.035-i*.07,.15,r,r*1.2,r,g,skin));g.rotation.z=-s*.14;return g});
const cross=K.grp(-1.5,4.1,-7.5,room);for(const a of[-1,1]){const b=K.add(new T.BoxGeometry(7,.55,.3),std(0xff3020,.7),0,0,a*.02,cross);b.rotation.z=a*.6}
/* 교육필증 */
const cdesk=K.grp(0,0,0,room);
K.box(9.6,.3,5.6,0x8a5c36,.8,1.7,10,cdesk);for(const x of[-3.7,5.3])for(const z of[7.5,12.5])K.box(.25,1.7,.25,0x4a3626,x,0,z,cdesk);
const cert=K.grp(-1.2,2.03,10,cdesk);cert.rotation.x=-Math.PI/2;
flat(K.tex(400,520,(x,w,h)=>{x.fillStyle='#fbf3dc';x.fillRect(0,0,w,h);x.strokeStyle='#8a6a30';x.lineWidth=14;x.strokeRect(14,14,w-28,h-28);x.lineWidth=3;x.strokeRect(34,34,w-68,h-68);x.fillStyle='#222';x.textAlign='center';x.font='800 70px P';x.fillText('교육필증',w/2,120);for(let i=0;i<5;i++)x.fillRect(70,180+i*48,260-(i%2)*60,8)}),3.4,4.4,cert,0,0,0);
const seal=flat(K.tex(256,256,(x,w,h)=>{x.strokeStyle='#d8261c';x.fillStyle='#d8261c';x.lineWidth=18;x.beginPath();x.arc(128,128,110,0,7);x.stroke();x.font='800 130px P';x.textAlign='center';x.textBaseline='middle';x.fillText('필',128,136)}),1.6,1.6,cert,.5,-1.2,.05);
const stamp=K.grp(0,0,0,cdesk);{const w=std(0xc89058,.3);K.cyl(.72,.72,.18,std(0xd8261c,.4),0,0,0,stamp,28);K.cyl(.78,.78,.42,w,0,.18,0,stamp,28);K.cyl(.22,.42,1.2,w,0,.6,0,stamp,18);ball(0,2.1,0,.48,.42,.48,stamp,w)}
const pass=K.grp(3.7,2.12,10,cdesk);pass.rotation.x=-Math.PI/2;K.box(1.5,2.1,.18,std(0x2f6a50,.4),0,-1.05,0,pass);K.box(.9,.18,.05,std(0xe0c060,.5),0,.4,.11,pass);K.box(.6,.1,.05,std(0xe0c060,.5),0,.1,.11,pass);
/* 청년과 서류 */
const young=K.doll({color:0x3f77c9,k:1.45});young.position.set(2.5,0,4.8);young.rotation.y=-Math.PI/2;room.add(young);
const papers=[...Array(28)].map((_,i)=>{const g=K.grp(0,0,0,room);K.box(1.5,.14,1.05,std([0xfbf6e8,0xeadcb4,0xf2f2f2,0xd9c59a][i%4],.2),0,0,0,g);K.box(.12,.15,1.07,0x7a4a30,(R()-.5)*.6,0,0,g);g.dx=(R()-.5)*.25;g.dr=(R()-.5)*.4;return g});

/* 호텔 복도 */
K.box(7.4,.4,30,0xb8786c,0,-.4,-3,hall);K.box(2.6,.02,30,0xe09088,0,0,-3,hall);
K.box(.4,6,30,0xe4d4b0,-3.8,0,-3,hall);K.box(.4,6,16.4,0xe4d4b0,3.8,0,-8.8,hall);K.box(.4,6,10,0xe4d4b0,3.8,0,6.7,hall);K.box(.4,2,2.3,0xe4d4b0,3.8,4,.55,hall);
K.box(.2,4,2.3,new T.MeshBasicMaterial({color:0x1a1410}),5.6,0,.55,hall);K.box(7.4,6,.4,0xd4c29c,0,0,-18,hall);
for(const s of[-1,1])for(const z of[-12,-7,-3.5,4]){if(s>0&&z==4)continue;K.box(.12,4,2.1,std(0xb88458,.2),s*3.58,0,z,hall);ball(s*3.45,1.9,z+.7,.13,.13,.13,hall,std(0xffd860,.6))}
for(const z of[-9.5,-1.8])for(const s of[-1,1]){ball(s*3.45,4.2,z,.22,.35,.22,hall,new T.MeshBasicMaterial({color:0xffe8b0}));K.glow(0xffd890,2.2,s*3.3,4.2,z,hall,.7)}
const door=K.grp(3.6,0,-.55,hall);K.box(.18,4,2.2,std(0xe0ac70,.25),0,0,1.1,door);ball(-.2,1.9,1.9,.13,.13,.13,door,std(0xffd860,.6));
const stripe=K.tex(256,64,(x,w,h)=>{x.fillStyle='#f4f4f4';x.fillRect(0,0,w,h);x.fillStyle='#35588e';for(let i=0;i<12;i++)x.fillRect(i*22,0,10,h)});
const paj=K.grp(0,0,0,hall);paj.scale.setScalar(1.25);const pm=K.std(0xffffff,.8,{map:stripe,emissive:0x333333});
K.add(new T.CylinderGeometry(.45,.72,1.7,24),pm,0,1.55,0,paj);ball(0,2.85,0,.52,.52,.52,paj,std(0xe2bc8c,.3));
{const c=K.add(new T.ConeGeometry(.5,1,20),pm,.15,3.55,0,paj);c.rotation.z=-.35;ball(.42,4,0,.16,.16,.16,paj,std(0xffffff))}
const legs=[-.25,.25].map(s=>{const g=K.grp(s,.8,0,paj);K.add(new T.CylinderGeometry(.17,.17,.7,12),pm,0,-.35,0,g);ball(0,-.7,.15,.22,.12,.34,g,std(0xc85a50));return g});

/* 김포공항 */
K.box(500,.4,300,0x8f969c,0,-.45,-60,port);K.box(500,.02,18,0x55595f,0,-.04,0,port);
for(let i=-12;i<13;i++)K.box(6,.02,.4,0xf0f0f0,i*11,0,-6,port);
for(let i=0;i<14;i++){const x=-170+i*27;K.add(new T.ConeGeometry(26,16+(i*7)%14,7),K.std(0x6f7f74,1),x,7,-150-(i%3)*15,port)}
K.box(34,7,8,0xd8d0c0,-14,0,-30,port);for(let i=0;i<10;i++)K.box(2.2,2.6,.1,0x4a6278,-29+i*3.3,2,-25.9,port);
{const s=K.sign('김포공항',14,2.8,'#2a4a70','#fff',160);s.position.set(-14,8.6,-26);port.add(s)}
K.cyl(1.6,2,15,0xd8d0c0,8,0,-32,port,12);K.cyl(3,2.4,3,0x4a6278,8,15,-32,port,12);
const plane=K.grp(0,0,0,port),white=std(0xf2f3f5,.18),blue=std(0x2f5f9e,.3);
const tube=(r1,r2,h,m,x,y)=>{const q=K.add(new T.CylinderGeometry(r1,r2,h,28),m,x,y,0,plane);q.rotation.z=-Math.PI/2;return q};
tube(2.3,2.3,24,white,0,4.3);ball(12,4.3,0,4,2.3,2.3,plane,white);tube(2.3,.5,8,white,-16,4.3);tube(2.32,2.32,24,blue,0,4.3).scale.set(1,1,1.005);
plane.children[plane.children.length-1].geometry=new T.CylinderGeometry(2.33,2.33,24,28,1,true,0,Math.PI*2);plane.children[plane.children.length-1].visible=false;
for(const z of[-2.28,2.28]){K.box(27,.4,.12,blue,0,4,z,plane);for(let i=0;i<14;i++)if(i!=11)K.box(.6,.75,.14,0x35475c,-11+i*1.55,4.8,z,plane)}
for(const s of[-1,1]){const w=K.add(new T.BoxGeometry(5,.35,15),white,-2.5,3.1,s*8.6,plane);w.rotation.y=-s*.4;const e=K.add(new T.CylinderGeometry(1,1,3.4,18),blue,.2,2.2,s*7,plane);e.rotation.z=Math.PI/2;K.add(new T.BoxGeometry(3,.25,6),white,-17,4.6,s*3,plane)}
{const f=K.add(new T.BoxGeometry(4,7,.35),blue,-17.5,8.6,0,plane);f.rotation.z=.45}
for(const[x,z]of[[9,0],[-3,2.6],[-3,-2.6]]){K.box(.25,2,.25,0x444444,x,.6,z,plane);const w=K.add(new T.CylinderGeometry(.7,.7,.6,18),K.std(0x222222,.8),x,.7,z,plane);w.rotation.x=Math.PI/2}
K.box(2.2,3,.08,0x20262e,6.4,3.6,2.33,plane);const pdoor=K.box(2.2,3,.14,white,6.4,3.6,2.4,plane);
const stairs=K.grp(6.4,0,0,port);for(let i=0;i<12;i++){const h=3.6-i*.3;K.box(4.4,h,.62,i%2?0xf1ead6:0xdcd0ae,0,0,2.7+i*.62,stairs)}
for(const s of[-2.25,2.25]){const r=K.add(new T.BoxGeometry(.14,.14,8.2),std(0x9a6a40),s,3.25,6,stairs);r.rotation.x=.45;for(let i=0;i<12;i+=3)K.box(.1,1.4,.1,0x777777,s,3.6-i*.3,2.7+i*.62,stairs)}
const wavers=[...Array(7)].map((_,i)=>{const d=K.doll({color:[0x74584a,0x4a5a72,0xe0567a,0x505c48,0x3f77c9,0x6a4a5e,0x80705a][i],k:i==3?1.4:1.9});d.position.set(-6+i*3.6,0,13+(i%2)*1.6);port.add(d);
 const a=K.grp(d.position.x+.8,i==3?1.8:2.5,d.position.z,port);K.box(.25,1.5,.25,0xe2bc8c,0,0,0,a);return[d,a]});
const cooker=(par,k)=>{const g=K.grp(0,0,0,par);K.cyl(.85,.75,1.15,std(0xf2e6d0,.25),0,0,0,g,28);K.cyl(.87,.87,.28,std(0xd86a78,.3),0,.45,0,g,28);K.box(.55,.35,.12,0x333333,0,.2,.79,g);
 const lid=K.grp(0,1.15,-.82,g);ball(0,0,.82,.87,.45,.87,lid,std(0xe8e8ea,.25));ball(0,.47,.82,.22,.16,.22,lid,std(0x333333));g.lid=lid;g.scale.setScalar(k);return g};
const man=K.grp(0,0,0,port);{const d=K.doll({color:0x80705a,k:1.6});d.rotation.y=-Math.PI/2;man.add(d)}
const held=[-1.45,1.45].map(x=>{const g=cooker(man,.85);g.position.set(x,.8,.35);K.box(.6,.2,.2,0x80705a,x*.55,1.9,.3,man);return g});
const hero=cooker(port,1.7);hero.position.set(8.6,0,15);
const rice=K.cyl(.72,.72,.1,std(0xffffff,.7),0,1.1,0,hero,24);
const steam=[...Array(46)].map((_,i)=>{const s=new T.Sprite(new T.SpriteMaterial({map:K.glowT,color:0xf8f6f0,transparent:true,depthWrite:false,depthTest:false,opacity:0}));port.add(s);s.a=R()*6.28;s.r=R();return s});

/* 지구본 */
const GR=10,gl=K.globe(GR,{hl:{'Japan':'#ff6a40','South Korea':'#ffd23c'}});world.add(gl);gl.position.set(0,0,0);gl.face(36,133);
const dests=[[35.7,139.7,1],[34.7,135.5,1],[33.6,130.4,1],[43,141.3,1],[35.2,137,1],[25,121,0],[14,100,0],[37,-122,0],[49,2,0],[1,104,0]];
const routes=dests.map(([la,lo,j],i)=>{const a=V(...gl.at(37.5,127,0)),b=V(...gl.at(la,lo,0));
 const pts=[...Array(33)].map((_,n)=>{const k=n/32;return a.clone().lerp(b,k).normalize().multiplyScalar(GR+.12+Math.sin(Math.PI*k)*(j?.5+i*.07:.8))});
 const c=new T.CatmullRomCurve3(pts),m=K.add(new T.TubeGeometry(c,64,j?.085:.025,8),new T.MeshBasicMaterial({color:j?0xfff0a0:0xffffff}),0,0,0,gl);
 const p=ball(0,0,0,j?.13:.07,j?.13:.07,j?.13:.07,gl,new T.MeshBasicMaterial({color:0xffffff}));return{m,c,p,j}});

return t=>{K.film(1);K.hud('','',0);K.note('',0);
 const tHall=L(6)-.5,tBack=L(7)-.3,tPort=L(10)+1.3,tGl=L(11)-.5,tRet=L(12)-.4;
 const sc=t<tHall?0:t<tBack?1:t<tPort?0:t<tGl?2:t<tRet?3:2;
 room.visible=sc==0;hall.visible=sc==1;port.visible=sc==2;world.visible=sc==3;
 let c;
 const tRun=L(6)+2.7;
 if(t<tHall)c=path([[0,1.5,7.5,14,0,2.6,-4],[L(1),-.5,5,9,-1.5,3.8,-9],[X(1),-3,4.6,4.5,-2,4.2,-9],[L(2)+.8,2,4.8,7,2.5,4,-9],[X(2),4,4.6,4,3.6,4,-9],[L(3)+1,8.5,6.2,6,-1,1.6,-2],[X(3),7,4.8,3,-2,2,-2],[L(4)+1,0,5.2,9,-1,3.8,-9],[L(5),-1,4.4,5.5,-1.5,3.9,-9],[tHall,-2.5,4.2,4,-1.5,3.9,-9]],t);
 else if(t<tBack)c=path([[tHall,0,3.8,9.5,0,1.9,-3],[L(6)+2.4,-1.2,3.2,7.2,.6,1.8,-.5],[tBack,-2,3.1,6.6,1.6,1.8,0]],t);
 else if(t<L(8)-.4)c=path([[tBack,6,7,13,-.5,1.8,-2],[L(7)+3,2,6.4,12,-1,2.2,-3],[L(8)-.4,-1.5,6,11,-1.2,2.4,-3.5]],t);
 else if(t<L(9)-.4)c=path([[L(8)-.4,.8,9.4,17.4,0,2,10.6],[X(8),-.4,8.4,16,-.1,2,10.6]],t);
 else if(t<tPort)c=path([[L(9)-.4,4,4.6,13,.8,2,4.6],[L(9)+5,1.5,6,13,.7,2.8,4.6],[X(9),-2.5,5.6,13.5,.5,3,4.6],[tPort,-1,5,14,0,2.6,4.6]],t);
 else if(t<tGl)c=path([[tPort,24,8,32,4,4,0],[L(10)+3.5,19,8,38,9,5,0],[tGl,14,9,42,21,8,-4]],t);
 else if(t<tRet)c=path([[tGl,3,1.5,GR+10,.3,0,GR],[L(11)+2,.6,.3,GR+4.6,.7,0,GR],[tRet,0,.2,GR+4.1,.8,0,GR]],t);
 else c=path([[tRet,16,6.5,27,6.4,3.4,4],[X(12),9,5.2,23,6.4,2.8,8],[L(13)+1,8,6.6,24.5,7.8,1.4,14],[DUR,8.2,6,22,8.2,1.8,15]],t);
 K.cam(c.slice(0,3),c.slice(3,6),sc==1?48:44);
 if(sc==3)K.env('day','day',0,300,900,40);else K.env('gray','gray',0,80,420,sc==2?45:22,sc==2?6:0,0,sc==2?6:0);
 if(sc==0){
  fireG.material.opacity=.65+.2*Math.sin(t*9)*Math.sin(t*5.3);kettle(t,9.2,2.9,-7,{rise:3,size:.8,wind:.3});
  const talk=[0,1,2,4,5].some(i=>t>L(i)&&t<X(i));teach.position.y=talk?.12*Math.abs(Math.sin(t*5)):0;stick.rotation.z=-.7+(talk?.15*Math.sin(t*3):0);
  const w=Math.max(.001,sm(L(1)+.3,L(1)+3,t));tm.scale.x=w;tm.position.x=-4.5+4.5*w;title.repeat.x=w;tm.visible=t>L(1)+.3;
  if(t<L(1)){const q=sm(.9,X(0),t);lines.forEach((m,i)=>{const k=clamp(q*3-i,0,1);m.visible=k>0;m.scale.x=Math.max(.01,k*(6-i));m.position.x=-3.5+k*(6-i)/2})}
  else lines.forEach((m,i)=>{const k=sm(L(1)+3.2+i*.7,L(1)+4+i*.7,t);m.visible=k>.01;m.scale.x=Math.max(.01,k*(7-i*1.3));m.position.x=-3.8+k*(7-i*1.3)/2});
  board.rotation.x=Math.PI*(sm(L(4)+.3,L(4)+1.7,t)-sm(L(7)-.5,L(7)+.7,t));
  pop(mapG,back(L(2),L(2)+.6,t)*(1-sm(L(4)-.3,L(4)+.3,t)));
  warns.forEach((m,i)=>{const s=L(2)+1.4+i*1.1;pop(m,back(s,s+.4,t)*(1+.12*Math.sin(t*6+i)))});
  const wr=sm(L(3)-.2,L(3)+.3,t)*(1-sm(L(4),L(4)+.5,t));
  kids.forEach((d,i)=>{d.rotation.z=-wr*(.16+.07*Math.sin(t*8+i*1.7));const[p,x,z]=notes[i];p.position.x=x+.1+wr*.3*Math.sin(t*14+i);p.position.z=z+wr*.15*Math.sin(t*9+i*2);
   const s=L(3)+2+(i*5%12)*.2,k=.6*back(s,s+.3,t)*(1-sm(L(4),L(4)+.3,t));drops[i].visible=k>.01;drops[i].scale.set(Math.max(.01,k),Math.max(.01,k*1.5),Math.max(.01,k));drops[i].position.y=2.7-.3*sm(s,s+2,t)});
  feet.forEach((g,i)=>{const s=L(5)+.1+i*.7,k=sm(s,s+.35,t);g.visible=k>.01&&t<L(7)-.3;g.position.z=mix(-4,-8.2,k);g.scale.setScalar(mix(1.8,1.1,k))});
  pop(cross,t<L(7)-.3?back(L(5)+1.8,L(5)+2.2,t):0);
  const laugh=sm(L(7)-.3,L(7)+.3,t)*(1-sm(L(8)-.7,L(8)-.4,t));
  kids.forEach((d,i)=>{d.position.y=.6+laugh*.14*Math.abs(Math.sin(t*5+i*1.3))*(1-sm(L(7)+2,L(7)+3,t));d.rotation.y=Math.PI/2+laugh*.45*Math.sin(t*1.8+i*2.1)*(1-sm(L(7)+2.8,L(7)+3.5,t));
   const a=L(7)+.5+(i*5%12)*.12,b=L(7)+3.3+(i*7%12)*.08,on=t<L(8)-.4;
   pop(marks[i][0],on?back(a,a+.4,t)*(1-sm(b-.15,b,t)):0);pop(marks[i][1],on?back(b,b+.4,t):0);marks[i].forEach(m=>m.position.y=3.4+.1*Math.sin(t*3+i))});
  cdesk.visible=t>L(8)-.4&&t<L(9)-.4;
  pop(cert,back(L(8)-.3,L(8)+.4,t));
  const hit=L(8)+2.2,come=sm(hit-.9,hit,t),away=sm(hit+.5,hit+1.4,t),on=come*(1-away);
  stamp.position.set(mix(1.5,-.7,on),2.05+1.2*(Math.sin(Math.PI*come)+Math.sin(Math.PI*away)),mix(10.3,11.2,on));seal.visible=t>=hit;
  cert.position.y=2.03+(t>hit?.1*Math.exp(-(t-hit)*8)*Math.abs(Math.sin((t-hit)*30)):0);
  pop(pass,back(L(8)+3.6,L(8)+4.2,t));
  const nine=t>L(9)-.4;young.visible=nine;young.position.y=nine&&t<X(9)?.1*Math.abs(Math.sin(t*3)):0;young.rotation.z=.08*sm(L(9)+6,L(9)+7,t);myNote.visible=!nine;
  const mo=sm(L(10)-.3,L(10)+1,t);
  papers.forEach((g,i)=>{const s=L(9)+.4+i*.29,d=sm(s,s+.25,t),st=i>>1;g.visible=t>s;
   g.position.set(mix(g.dx,-2.8+st*.45,mo),mix(1.46+i*.145+1.8*(1-d*d),st*.3+(i%2)*.15,mo),mix(4.7,4.9,mo));g.rotation.y=g.dr*(1-mo)+Math.PI/2*mo;g.scale.set(mix(1,1.8,mo),1,mix(1,.35,mo))});
 }
 if(sc==1){const w=sm(tHall,L(6)+2.1,t),run=sm(tRun,tRun+.8,t),walking=t<L(6)+2.1||run>0&&run<1;
  paj.position.set(mix(0,5,run),walking?.12*Math.abs(Math.sin(t*(run>0?18:6))):0,mix(-6,.55,w));paj.rotation.y=Math.PI/2*sm(tRun-.3,tRun,t);paj.rotation.z=-.25*Math.sin(Math.PI*run)+(t>L(6)+2.1&&run==0?.1*Math.sin(t*20):0);
  legs.forEach((g,i)=>g.rotation.x=walking?.5*Math.sin(t*(run>0?18:6)+i*Math.PI):0);paj.visible=run<1;
  door.rotation.y=1.7*sm(L(6)+2,L(6)+2.5,t)*(1-sm(tRun+.85,tRun+1.15,t));}
 if(sc==2){const ret=t>=tRet;
  const p=ret?0:sm(L(10)+2.2,tGl+.3,t),u=Math.max(0,p-.3);plane.position.set(30*p*p,30*u*u,0);plane.rotation.z=.22*sm(.3,.6,p);
  pdoor.position.x=6.4-(ret?2.3*sm(tRet+.2,tRet+1,t):0);
  stairs.position.z=ret?0:3*sm(L(10)+1.8,L(10)+2.8,t);
  wavers.forEach(([d,a],i)=>{d.visible=a.visible=!ret;d.position.y=.25*Math.abs(Math.sin(t*4+i));a.position.y=(i==3?1.8:2.5)+d.position.y;a.rotation.z=-.5+.5*Math.sin(t*7+i)});
  man.visible=ret;const q=sm(tRet+1,X(12)+.8,t),z=mix(2.8,11.5,q),mv=q>0&&q<1;
  man.position.set(6.4,3.6*clamp((10-z)/7.4,0,1)+(mv?.15*Math.abs(Math.sin(t*6)):0),z);man.rotation.z=mv?.09*Math.sin(t*6):0;
  const hk=back(L(13)-.3,L(13)+.5,t);held[1].visible=hk<.01;hero.visible=ret&&hk>.01;hero.scale.setScalar(1.7*Math.max(.01,hk));
  const op=L(13)+1.8;hero.lid.rotation.x=-1.9*back(op,op+.6,t);rice.visible=t>op;
  steam.forEach((s,i)=>{const a=op+.1+i*.095,age=t-a;s.visible=ret&&age>0;if(!s.visible)return;const k=sm(0,3,age);
   s.position.set(8.6+Math.cos(s.a)*s.r*k*7+Math.sin(t*2+i)*.2,2.2+age*(.7+s.r*.8),15+k*(1+s.r*2.5));s.scale.setScalar(1+k*(3.5+s.r*3)+sm(X(13)-1,DUR,t)*4);s.material.opacity=.65*sm(0,.4,age)});
 }
 if(sc==3){gl.updateMatrixWorld(true);const jp=gl.localToWorld(V(...gl.at(37.5,139,.6)));K.lab('jp','일본',jp.x,jp.y+.5,jp.z,sm(L(11)+1.8,L(11)+2.2,t));routes.forEach((r,i)=>{const s=L(11)+.2+(r.j?i*.35:(i-5)*.35+.15),k=sm(s,s+1.4,t);r.m.geometry.setDrawRange(0,Math.floor(64*k)*48);r.p.visible=k>.01;r.p.position.copy(r.c.getPoint(k<1?k:(t*.35+i*.2)%1))})}
}}
export const cues=(L,X,DUR)=>[[0,'wind',.05,L(5),300,1,1],[L(0)+.2,'thud',.2,90,.4],...[0,1,2,3,4,5].map(i=>[L(0)+2+i*.45,'tick',.12,900]),
...[...Array(9)].map((_,i)=>[L(1)+.4+i*.3,'tick',.15,1200]),[L(2),'flap',.2],...[0,1,2,3].map(i=>[L(2)+1.4+i*1.1,'pop',.18,420+i*60]),
...[...Array(10)].map((_,i)=>[L(3)+.2+i*.4,'tick',.08,1600]),[L(3)+2.4,'drip',.15,700],[L(4)+.3,'whoosh',.3,.9,200,1400],
[L(5)+.35,'thud',.3,120,.2],[L(5)+1.05,'thud',.3,110,.2],[L(5)+1.9,'beep',.2,220],
[L(6)+.3,'tick',.12,500],[L(6)+.9,'tick',.12,500],[L(6)+2.7,'whoosh',.25,.6,300,1600],[L(6)+3.85,'thud',.4,80,.3],
[L(7)+.6,'pop',.14,420],[L(7)+1.2,'pop',.14,480],[L(7)+3.4,'bell',.12,760,.8],
[L(8),'flap',.2],[L(8)+2.2,'thud',.55,65,.5],[L(8)+3.6,'bell',.15,700,1],
...[...Array(14)].map((_,i)=>[L(9)+.65+i*.58,'thud',.18,130+i*6,.15]),[L(10)-.3,'whoosh',.25,1,200,1200],
[L(10)+2.2,'rise',.18,X(10)-L(10)-1,80,420],[L(10)+3.5,'whoosh',.25,2,150,900],
...[0,1,2,3,4].map(i=>[L(11)+.2+i*.35,'pop',.18,500+i*70]),[L(12)+.1,'clang',.15],...[...Array(7)].map((_,i)=>[L(12)+1.2+i*.55,'thud',.14,140,.12]),
[L(13)+.1,'pop',.3,300],[L(13)+1.8,'clang',.2],[L(13)+2,'wind',.2,DUR-L(13)-2,1400,.8,.5],[L(13)+2.2,'whoosh',.25,2.5,400,1800]];
