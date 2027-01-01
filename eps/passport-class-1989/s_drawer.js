// 줄: 0 "처음 만든 여권, 아직 서랍에?" 1 "맨 처음 찍힌 도장은 어느 나라?" 2 "가 보고 싶은 데도 좋아요" 3 "목도리 꼭 두르시고요. 또 올게요"
import {sm,mix,path,back,clamp} from './lib.js';
export default function(K,L,X,DUR){const {T,R,S}=K;
  const warm=(c,e=.18,r=.7)=>K.std(c,r,{emissive:c,emissiveIntensity:e});
  S.add(new T.HemisphereLight(0xffdfb4,0x70482e,.9));
  const light=(x,y,z,i,d)=>{const p=new T.PointLight(0xffb866,i,d,1.5);p.position.set(x,y,z);S.add(p)};
  light(-4.6,4.4,-1,22,16);light(1,6.5,3,30,22);light(5.5,4,1,10,12);
  // 방: 마루, 벽, 뚫린 창문
  const floorT=K.tex(512,512,(x,w,h)=>{for(let i=0;i<10;i++){x.fillStyle=['#a86f3f','#b57a47','#9d6538'][i%3];x.fillRect(i*51.2,0,52,h);x.fillStyle='#6d4327';x.fillRect(i*51.2,0,2,h);x.fillRect(i*51.2,(i*137)%512,52,3)}},2,2);
  K.box(18,.4,17,new T.MeshStandardMaterial({map:floorT,roughness:.6}),0,-.4,3.4);
  const wall=warm(0xd9b98c,.1,.95);
  K.box(9.8,9,.3,wall,-4.1,0,-5.15);K.box(3.4,9,.3,wall,7.3,0,-5.15);K.box(4.8,1.8,.3,wall,3.2,0,-5.15);K.box(4.8,3.6,.3,wall,3.2,5.4,-5.15);
  for(const s of[-9.15,9.15])K.box(.3,9,17,wall,s,0,3.4);
  const wood=warm(0x6e3f22,.12,.5);
  K.box(5.2,.2,.7,wood,3.2,1.68,-4.95);K.box(5.2,.2,.4,wood,3.2,5.35,-5);for(const x of[.8,5.6])K.box(.2,3.6,.4,wood,x,1.75,-5);
  for(const x of[.55,5.85]){for(let i=0;i<3;i++)K.cyl(.14,.24,4.3,warm(0xb8453a,.2,.9),x+(x<3?-1:1)*i*.3,1.3,-4.75,S,8)}
  K.box(5.6,.1,.1,wood,3.2,5.65,-4.7);
  // 창밖: 눈 내리는 밤 마을
  const snowM=warm(0xdfe8f6,.15,.9);K.box(140,.5,80,snowM,0,-2,-46);
  for(let i=0;i<12;i++){const h=K.house({w:4+R()*2,d:4,h:2.4+R(),rh:1.6,wall:0xc9b9a6,roof:0xe8eef8,x:-18+i*3.8+R()*2,z:-20-(i%3)*7,ry:R()*.6-.3});h.position.y=-1.5;h.wm.emissiveIntensity=1.6}
  K.pine(26,i=>[-30+i*2.4+R()*2,-38-R()*10,4+R()*4,-1.5],0x42665a);
  for(let i=0;i<7;i++)K.glow(0xffd28a,3,-12+i*4.5,.4,-18-(i%3)*6,S,.6);
  K.glow(0xfff2cc,9,-6,13,-45,S,.8);
  const snow=K.fall(520,[40,18,22],new T.SphereGeometry(.09,5,4),new T.MeshBasicMaterial({color:0xffffff}));
  // 등불
  for(const [x,y,z] of[[-4.9,2.4,-2]]){K.cyl(.3,.4,.15,wood,x+.2,y,z,S,14);K.cyl(.07,.07,1.1,0xc8a050,x+.2,y,z,S,8);K.cyl(.45,.75,.8,new T.MeshStandardMaterial({color:0xffe0a0,emissive:0xffb850,emissiveIntensity:.9}),x+.2,y+1,z,S,20);K.glow(0xffb95c,4.5,x+.2,y+1.3,z+.3,S,.55)}
  // 서랍장
  const dm=warm(0x8a512c,.14,.5),brass=K.std(0xe2b858,.3,{metalness:.6,emissive:0x5a4010});
  K.box(4.8,1.5,1.6,dm,-2.6,.1,-1.8);K.box(4.8,.12,1.6,dm,-2.6,2.3,-1.8);for(const x of[-4.9,-.3])K.box(.2,.7,1.6,dm,x,1.6,-1.8);K.box(4.8,.7,.1,dm,-2.6,1.6,-2.55);
  for(const y of[.2,.9]){K.box(4.3,.6,.08,warm(0xa56535,.15),-2.6,y,-.98);K.box(.7,.12,.12,brass,-2.6,y+.25,-.9)}
  const dr=K.grp(-2.6,0,0);K.box(4.3,.08,1.5,warm(0xc08a55,.2),0,1.62,-1.75,dr);for(const x of[-2.1,2.1])K.box(.1,.42,1.5,dm,x,1.65,-1.75,dr);K.box(4.3,.42,.1,dm,0,1.65,-2.45,dr);K.box(4.4,.68,.12,warm(0xa56535,.15),0,1.6,-.95,dr);K.box(.8,.13,.15,brass,0,1.88,-.85,dr);
  // 여권
  const tex=f=>new T.MeshBasicMaterial({map:K.tex(320,440,f),color:0xe8e0d4});
  const cover=tex((x,w,h)=>{x.fillStyle='#1f5a45';x.fillRect(0,0,w,h);x.strokeStyle='#e8c56a';x.lineWidth=6;x.strokeRect(20,20,w-40,h-40);x.fillStyle='#e8c56a';x.textAlign='center';x.font='800 84px P';x.fillText('여 권',w/2,130);x.beginPath();x.arc(w/2,240,58,0,7);x.stroke();x.beginPath();x.ellipse(w/2,240,26,58,0,0,7);x.moveTo(w/2-58,240);x.lineTo(w/2+58,240);x.stroke();x.font='800 38px P';x.fillText('PASSPORT',w/2,375)});
  const page=tex((x,w,h)=>{x.fillStyle='#f3e3b8';x.fillRect(0,0,w,h);x.strokeStyle='#7fa58c';x.lineWidth=2;for(let j=0;j<16;j++){x.beginPath();for(let i=0;i<=w;i+=8)x.lineTo(i,85+j*20+Math.sin(i*.05+j)*6);x.stroke()}x.lineWidth=8;x.strokeRect(14,14,w-28,h-28);x.fillStyle='#2f6a50';x.textAlign='center';x.font='800 40px P';x.fillText('사증 VISAS',w/2,62)});
  const pp=K.grp(0,0,0),geo=new T.PlaneGeometry(1.6,2.2);
  K.add(geo,cover,.8,0,-.03,pp).rotation.y=Math.PI;K.add(geo,page,.8,0,0,pp);
  const green=warm(0x1f5a45,.3);K.box(1.72,2.36,.04,green,.82,-1.18,-.07,pp);
  const lid=K.grp(0,0,.04,pp);K.box(1.72,2.36,.008,green,.82,-1.18,0,lid);K.add(geo,cover,.8,0,.008,lid);K.add(geo,page,.8,0,-.008,lid).rotation.y=Math.PI;
  const mark=K.add(new T.PlaneGeometry(1.25,1.25),new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:K.tex(256,256,(x,w,h)=>{x.strokeStyle=x.fillStyle='#d32f27';x.lineWidth=12;x.beginPath();x.arc(128,128,112,0,7);x.stroke();x.lineWidth=4;x.beginPath();x.arc(128,128,94,0,7);x.stroke();x.textAlign='center';x.font='800 40px P';x.fillText('입 국',128,75);x.font='800 110px P';x.fillText('?',128,166);x.font='800 30px P';x.fillText('첫 도장',128,205)})}),.8,0,.06,pp);mark.rotation.z=-.2;
  const stp=K.grp(.8,0,0,pp),sh=K.grp(0,0,0,stp);stp.rotation.x=-1.05;sh.rotation.x=Math.PI/2;K.cyl(.55,.55,.25,0xc0392b,0,0,0,sh,24);K.cyl(.18,.25,.6,wood,0,.25,0,sh,14);K.add(new T.SphereGeometry(.33,16,12),wood,0,1,0,sh);
  const flash=K.glow(0xffe29a,3.4,.8,0,.3,pp,0);
  // 전기밥솥과 상
  const cx=1.9,cz=-.9;K.cyl(1.35,1.35,.14,wood,cx,.85,cz,S,32);for(const a of[0,1,2,3])K.cyl(.1,.07,.85,wood,cx+Math.cos(a*1.57+.8)*1,0,cz+Math.sin(a*1.57+.8)*1,S,8);
  K.cyl(.85,.78,.9,warm(0xf3ead8,.2,.3),cx,1,cz,S,32);K.cyl(.87,.87,.12,0xc0453a,cx,1.75,cz,S,32);
  const dome=K.add(new T.SphereGeometry(.85,32,12,0,7,0,Math.PI/2),K.std(0xd5d9de,.25,{metalness:.55,emissive:0x333333}),cx,1.87,cz);dome.scale.y=.55;
  K.box(.55,.14,.3,0x333a44,cx,2.3,cz);K.box(.6,.42,.1,0x333a44,cx,1.15,cz+.82);K.glow(0xff5a30,.5,cx,1.36,cz+.95,S,.9);
  const steam=K.smoke(8,{color:0xfff6e8});
  // 목도리 두르는 인형
  const doll=K.grp(5.9,0,-3);doll.scale.setScalar(1.25);K.cyl(.42,.8,1.7,warm(0x3f77c9,.2),0,0,0,doll,20);K.add(new T.SphereGeometry(.55,24,18),warm(0xe8c49a,.2),0,2.22,0,doll);K.cyl(.38,.48,.34,warm(0x4a3a30,.2),0,2.62,0,doll,20);
  const red=warm(0xe03a32,.35,.9),scarf=K.grp(0,0,0,doll),ring=K.add(new T.TorusGeometry(.43,.17,10,28),red,0,1.72,0,scarf);ring.rotation.x=Math.PI/2;
  const tail=K.box(.3,.85,.14,red,-.22,.85,.62,scarf);for(let i=0;i<3;i++)K.box(.31,.07,.16,0xfff0d8,-.22,.95+i*.14,.62,scarf);
  // 가 보고 싶은 곳
  const place=(x,y,z,c)=>{const g=K.grp(x,y,z);K.cyl(1,.55,.4,warm(c,.3),0,-.4,0,g,24);K.glow(0xffe0a0,3.6,0,.4,-.3,g,.4);return g};
  const p1=place(-3.8,5.4,-3,0xf0d27a);K.cyl(.08,.14,1.3,0x8a5a30,0,0,0,p1,8);for(let i=0;i<6;i++){const a=i*1.047,l=K.add(new T.SphereGeometry(.5,10,8),warm(0x2fa35a,.3),Math.cos(a)*.4,1.3,Math.sin(a)*.4,p1);l.scale.set(1,.16,.35);l.rotation.y=-a}
  const p2=place(-.6,6.1,-3.6,0xdfb46a);K.add(new T.ConeGeometry(.75,1.1,4),warm(0xf2c25a,.35),-.15,.55,0,p2);K.add(new T.ConeGeometry(.45,.65,4),warm(0xd9a445,.35),.55,.33,.35,p2);
  const p3=place(6.6,5,-3,0x8fc77a);K.add(new T.ConeGeometry(.9,1.3,20),warm(0x5d7fb8,.3),0,.65,0,p3);K.add(new T.ConeGeometry(.38,.55,20),warm(0xffffff,.4),0,1.04,0,p3);for(const s of[-.65,.65])K.add(new T.SphereGeometry(.2,10,8),warm(0xff9ab8,.4),s,.2,.55,p3);
  // 작은 비행기
  const pl=K.plane({len:20,color:0xffffff});pl.rotation.order='YZX';
  const red1=K.glow(0xff4030,.8,0,0,0,S,0),grn=K.glow(0x50ff90,.8,0,0,0,S,0),head=K.glow(0xfff2c0,1.6,0,0,0,S,0);
  const t0=L(1)+3.1,out=L(3)+.4;
  const P=(t0,x,y,z)=>[t0,x,y,z,0,0,0];
  const fly=[P(t0,-1,3.6,1.4),P(t0+1.3,-1.2,4.9,1.4),P(X(1)+.6,2.2,4.6,1.2),P(L(2)+1.6,5,4,-1.5),P(L(2)+2.9,0,4.8,-3),P(L(2)+4,-4.6,4,-.8),P(L(2)+5.2,-1.5,3.6,1.5),P(L(2)+6.3,1.9,3.3,-.6),P(out,4.4,4,-.8),P(out+1.3,3,3.8,-3.4),P(out+2.3,2.6,3.9,-7),P(out+4.6,0,5.4,-16),P(DUR,3,8,-34)];
  const at=t=>path(fly,clamp(t,t0,DUR)).slice(0,3);
  const trail=K.inst(new T.SphereGeometry(.055,6,5),new T.MeshBasicMaterial({color:0xffd978}),40,(o,c)=>{c.setRGB(1,1,1)});const o=new T.Object3D();
  const cam=[[0,-2.6,6,6,-2.6,1.8,-.5],[L(0)+1.4,-2.7,5.6,5.2,-2.6,2.1,0],[X(0),-2,4.2,7.6,-2,3,.5],[L(1)+1.4,-1.3,3.9,6.5,-1.7,3.3,1],[t0,-1.8,4,6.8,-1.7,3.3,1],[X(1),-.6,4.6,8.6,-.6,3.6,0],[L(2)+1.8,0,5,10.5,0,3.2,-1.5],[L(2)+4.6,-1.4,4.8,9.8,-.5,3.3,-1.5],[L(3),2,4.4,8.4,2.4,2.8,-2],[out+2.6,2.8,4.1,6,3.2,3.2,-5],[DUR,3.4,3.9,5.5,3.6,3,-7]];
  return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),44);K.env('night','night',0,45,220,18,0,0,-1);K.hud('','',0);K.note('',0);
    snow(t,.07,0,-1.5,-17,1);
    const d=sm(L(0)+.1,L(0)+1.1,t);dr.position.z=1.6*d+.05*Math.sin(d*25)*(1-d);
    // 여권: 떠올라 펼쳐지고, 나중엔 서랍장 위로 비켜 선다
    const up=sm(L(0)+.9,L(0)+2.1,t),op=sm(L(0)+3,L(0)+4,t),aside=sm(L(2)+.2,L(2)+1.8,t),s=mix(mix(.85,1.05,up),.7,aside);
    pp.scale.setScalar(s);pp.rotation.set(mix(-Math.PI/2,-.12,up),0,0);lid.rotation.y=-Math.PI*op;
    pp.position.set(mix(mix(-3.3,mix(-1.8-.85,-1.8,op),up),-1.8,aside),mix(mix(1.98,3.3,up),3.25,aside)+Math.sin(t*1.5)*.06*up*(1-aside),mix(mix(-.2,1,up),-1.4,aside));
    const hit=L(1)+1.7,sk=sm(hit-.8,hit,t),lift=sm(hit+.2,hit+.9,t);stp.visible=t>hit-.9&&t<hit+1;const away=mix(1.8,0,sk*sk)+lift*1.6;stp.position.set(.8,away*.85,.1+away*.5);stp.scale.setScalar(.75*Math.max(.01,1-sm(hit+.6,hit+1,t)));
    mark.visible=t>=hit;mark.scale.setScalar(1+.35*(1-sm(hit,hit+.3,t)));flash.material.opacity=t>hit?.9*(1-sm(hit,hit+.8,t)):0;
    steam(t,cx,2.45,cz,{rise:1.4,size:.45,wind:.2,spread:.2,a:.35});
    // 비행기
    const a=at(t),b=at(t+.08),q=at(t-.08),dx=b[0]-q[0],dy=b[1]-q[1],dz=b[2]-q[2],born=back(t0,t0+.8,t);
    pl.visible=born>.01;pl.scale.setScalar(.12*Math.max(.01,born));pl.position.set(...a);pl.rotation.set(0,Math.atan2(-dz,dx),clamp(Math.atan2(dy,Math.hypot(dx,dz)+1e-4),-.5,.5));
    const blink=(t*1.6)%1<.5?1:.15,n=Math.hypot(dx,dz)||1,sx=-dz/n*.8,sz=dx/n*.8,far=1+sm(out+2,DUR,t)*1.8,on=t>t0?1:0;
    red1.position.set(a[0]+sx,a[1],a[2]+sz);grn.position.set(a[0]-sx,a[1],a[2]-sz);head.position.set(...a);
    red1.material.opacity=on*blink;grn.material.opacity=on*(1.15-blink);head.material.opacity=on*sm(out,out+2,t)*(.4+.5*blink);red1.scale.setScalar(.8*far);grn.scale.setScalar(.8*far);head.scale.setScalar(1.4*far);
    for(let i=0;i<40;i++){const u=t-.1-i*.09;o.position.set(...at(u));o.scale.setScalar(u>t0?1-i/42:.001);o.updateMatrix();trail.setMatrixAt(i,o.matrix)}trail.instanceMatrix.needsUpdate=true;
    [p1,p2,p3].forEach((g,i)=>{const s0=L(2)+.5+i*1.5,k=back(s0,s0+.6,t)*(1-sm(L(3)-.2,L(3)+.5,t));g.visible=k>.01;g.scale.setScalar(1.15*Math.max(.01,k));g.rotation.y=Math.sin(t*.7+i)*.4;g.position.y=[5,5.7,5.2][i]+Math.sin(t*1.4+i*2)*.12});
    // 목도리
    const w=sm(L(3)+.2,L(3)+1.1,t);scarf.visible=t>L(3)+.15;ring.position.y=mix(4,1.72,w);ring.rotation.z=(1-w)*7;tail.visible=w>.95;
    doll.position.y=t>L(3)+2.6&&t<X(3)+1.5?Math.abs(Math.sin((t-L(3))*5))*.18:0;doll.rotation.z=Math.sin(t*4)*.05*sm(X(3)-1.8,X(3)-1,t)}}
export const cues=(L,X,DUR)=>[[0,'wind',.05,DUR,420,1,1.5],[L(0)+.2,'whoosh',.2,.8,200,700],[L(0)+1.05,'thud',.25,120,.25],[L(0)+1.4,'rise',.08,1.1,300,700],[L(0)+2.6,'flap',.25],[L(1)+1.7,'thud',.45,90,.35],[L(1)+1.75,'bell',.15,880,1.2],[L(1)+3.1,'pop',.25,620],[L(1)+3.3,'whoosh',.14,1.2,400,1400],
  [L(2)+.5,'pop',.2,440],[L(2)+2,'pop',.2,520],[L(2)+3.5,'pop',.2,660],[L(2)+6.3,'drip',.15,900],[L(3)+1.7,'pop',.2,380],[L(3)+1.4,'whoosh',.16,1.6,300,1000],[X(3)+.2,'bell',.14,660,1.8],[X(3)+1.6,'bell',.1,990,2]];
