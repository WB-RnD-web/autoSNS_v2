import {sm,mix,path,back,clamp} from './lib.js';
export default function(K,L,X,DUR){const {T,R,S,C}=K;
  K.ground(900,['#c9d3dd','#bfcad6','#d6dee6'],60,'#c5cfda');
  K.box(600,.06,36,0x8b929b,0,0,-14);
  for(let i=-20;i<21;i++)K.box(7,.04,.6,0xe8ebee,i*14,.06,-30);
  for(let i=0;i<30;i++){const m=K.cyl(1+R()*2,1.2+R()*2,.08,0xc4ced8,(R()-.5)*120,.03,-30+R()*32,S,9);m.scale.z=.4}
  K.hills(30,260,400,25,70,0xc3cfdb);K.clouds(16,320,90,30,26,.8);
  K.pine(90,i=>[(i<45?-1:1)*(55+R()*90),-70+R()*90,6+R()*7,0],0x4a6458);
  // 관제탑과 격납고
  K.cyl(3,4,30,0xd5d9de,-66,0,-70);K.cyl(7,5,6,0x47586a,-66,30,-70);K.cyl(7.6,7.6,1,0xffffff,-66,36,-70);
  for(const x of[60,92]){K.box(28,12,18,0x98a3ae,x,0,-74);const r=K.cyl(14,14,18,0xeef2f6,x,0,-74);r.rotation.x=Math.PI/2;r.position.set(x,12,-74);r.scale.z=.35}

  // 커다란 비행기 (앞은 +x)
  const pl=K.grp(0,0,-24),white=K.std(0xf1f3f5,.4,{metalness:.15}),blue=K.std(0x2d5c9e,.5),dark=K.std(0x1d2734,.3),steel=K.std(0x9aa3ad,.4,{metalness:.4});
  const along=(g,m,x,y,z)=>{const o=K.add(g,m,x,y,z,pl);o.rotation.z=-Math.PI/2;return o};
  along(new T.CylinderGeometry(4.2,4.2,44,32),white,0,8,0);
  const nose=K.add(new T.SphereGeometry(4.2,32,20),white,22,8,0,pl);nose.scale.x=1.8;
  along(new T.CylinderGeometry(1,4.2,15,32),white,-29.5,8,0).position.y=8.9;
  K.box(2.2,1,5,dark,27.2,9.3,0,pl);
  const flat=(pts,d,m)=>{const s=new T.Shape(pts.map(p=>new T.Vector2(p[0],p[1])));return K.add(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}),m,0,0,0,pl)};
  flat([[-24,11],[-34,23],[-39,23],[-35,10]],.8,blue).position.z=-.4;
  for(const s of[-1,1]){const w=flat([[5,0],[-13,s*19],[-18,s*19],[-9,0]],.6,steel);w.rotation.x=Math.PI/2;w.position.set(0,6.4,s*3);
    const h=flat([[-27,0],[-36,s*9],[-39,s*9],[-35,0]],.4,steel);h.rotation.x=Math.PI/2;h.position.set(0,9.4,s*1);
    along(new T.CylinderGeometry(1.7,1.4,6,20),blue,-3,4.2,s*10);along(new T.CylinderGeometry(1.3,1.3,.3,20),dark,.1,4.2,s*10)}
  for(let x=-18;x<=20;x+=2.4)if(Math.abs(x-12)>2)K.box(1,1.3,.35,dark,x,8.5,4.02,pl);
  K.box(43,.7,.25,blue,0,6.9,4.08,pl);
  K.box(3,4.4,.8,dark,12,5.9,3.9,pl);
  for(const [x,z] of[[17,0],[-6,3],[-6,-3]]){K.box(.6,4,.6,steel,x,1.4,z,pl);const w=K.cyl(1.4,1.4,1.2,dark,x,0,z,pl);w.rotation.x=Math.PI/2;w.position.y=1.4}
  // 접히는 계단
  const stA=K.grp(12,6,4.9,pl),stB=K.grp(3.6,-3.4,0,stA);
  for(const g of[stA,stB]){for(let i=0;i<5;i++)K.box(.85,.25,2.6,0xc7ced6,i*.72+.4,-i*.68-.4,0,g);
    for(const z of[-1.35,1.35]){const r=K.box(5,.2,.15,blue,1.8,.2,z,g);r.rotation.z=-.757;r.position.set(1.8,.1,z)}}

  // 책걸상과 인형
  const wood=K.std(0xb98550,.7,{emissive:0x3a2410,emissiveIntensity:.4}),leg=K.std(0x3b3f46,.5);
  const coat=[0x3f4a5c,0x7a4b3a,0x2f5d55,0x8a6d3b,0x5b4368,0x9c3f3f,0x35507c];
  const seats=[];for(let r=0;r<3;r++)for(let c=0;c<5;c++)seats.push({x:(c-2)*5,z:-6+r*6,empty:r==2&&c==2});
  seats.forEach((s,i)=>{
    s.desk=K.grp(s.x,0,s.z-1.7);K.box(3.4,.25,1.7,wood,0,1.75,0,s.desk);K.box(3,.5,.12,wood,0,1.2,-.6,s.desk);for(const x of[-1.5,1.5])for(const z of[-.65,.65])K.box(.15,1.75,.15,leg,x,0,z,s.desk);
    s.chair=K.grp(s.x,0,s.z);K.box(1.9,.22,1.5,wood,0,.9,0,s.chair);for(const x of[-.8,.8]){for(const z of[-.6,.6])K.box(.14,.9,.14,leg,x,0,z,s.chair);K.box(.14,1.7,.14,leg,x,.9,.7,s.chair)}K.box(1.9,.5,.16,wood,0,2.15,.72,s.chair);
    if(s.empty){K.box(1.7,.3,1.3,K.std(0xd8452f,.6,{emissive:0x7a1c10,emissiveIntensity:.6}),0,1.12,0,s.chair)}
    if(!s.empty){s.doll=K.doll({color:coat[i%7],hat:[0x3a2f2a,0x6a4a34,0x2c3444][i%3],k:2.1});
      s.bag=K.grp(s.x+2.15,0,s.z+.2);const bc=[0x8a3b2e,0x2e4a6b,0x6b5a2a,0x34353c][i%4];K.rbox(.8,1.7,1.7,.18,bc,0,0,0,s.bag);K.box(.12,.45,.12,leg,0,1.65,-.35,s.bag);K.box(.12,.45,.12,leg,0,1.65,.35,s.bag);K.box(.14,.14,.85,leg,0,2.05,0,s.bag);K.box(.84,1.72,.18,0xd9c9a0,0,0,.4,s.bag)}
  });
  const drop=i=>i<5?-2:.1+(i-5)*.18;   // 첫 줄은 처음부터 앉아 있고, 나머지 책걸상이 쿵쿵 떨어진다
  seats.forEach(s=>{if(s.doll)s.ds=s.doll.scale.x});

  // 눈 튀김
  const puff=K.inst(new T.IcosahedronGeometry(.3,0),K.std(0xffffff,.9),15*8,(o)=>{o.scale.setScalar(.001)});
  const dm=new T.Object3D();
  // 집채만 한 여권
  const pass=K.grp(12,0,-15);
  K.rbox(9.4,13,1.2,.4,K.std(0x1f4a38,.6,{emissive:0x0c241a,emissiveIntensity:.6}),0,0,0,pass);
  const pt=K.tex(512,720,(x,w,h)=>{x.fillStyle='#1f4a38';x.fillRect(0,0,w,h);x.strokeStyle=x.fillStyle='#f0d589';x.lineWidth=9;x.strokeRect(28,28,w-56,h-56);x.textAlign='center';x.font='800 130px P';x.fillText('여 권',256,190);
    x.beginPath();x.arc(256,390,120,0,7);x.stroke();for(const q of[40,85]){x.beginPath();x.ellipse(256,390,q,120,0,0,7);x.stroke()}for(const q of[-55,0,55]){x.beginPath();x.moveTo(150,390+q);x.lineTo(362,390+q);x.stroke()}x.font='800 66px P';x.fillText('PASSPORT',256,620)});
  K.add(new T.PlaneGeometry(8.7,12.2),new T.MeshStandardMaterial({map:pt,emissive:0xffffff,emissiveMap:pt,emissiveIntensity:.3}),0,6.5,.63,pass);
  // 천 원 세 장
  const bt=K.tex(512,240,(x,w,h)=>{x.fillStyle='#d5c8ea';x.fillRect(0,0,w,h);x.strokeStyle=x.fillStyle='#4b3a78';x.lineWidth=12;x.strokeRect(12,12,w-24,h-24);x.textAlign='center';x.font='800 120px P';x.fillText('1000',300,140);x.font='800 52px P';x.fillText('천 원',300,205);x.lineWidth=6;x.beginPath();x.arc(95,120,58,0,7);x.stroke();x.fillText('₩',95,140)});
  const bills=[-5,0,5].map(x=>K.add(new T.PlaneGeometry(4,1.9),new T.MeshStandardMaterial({map:bt,side:T.DoubleSide,emissive:0xffffff,emissiveMap:bt,emissiveIntensity:.3}),x,0,0,S));
  // 비행기보다 큰 칠판
  const bd=K.grp(0,0,-40);
  K.box(80,37,1.4,0x8a5a32,0,0,0,bd);K.box(76,33,.3,K.std(0x244c3b,.9,{emissive:0x102a1f,emissiveIntensity:.6}),0,2,.75,bd);K.box(70,1,2.4,0xa4713f,0,1.4,1.4,bd);
  const qt=K.tex(512,640,(x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle='#fffdf2';x.textAlign='center';x.textBaseline='middle';x.font='800 600px P';x.fillText('?',256,340)});
  const q=K.add(new T.PlaneGeometry(20,25),new T.MeshBasicMaterial({map:qt,transparent:true,depthWrite:false}),0,23,1.2,bd);q.castShadow=false;

  const mark=K.glow(0xffd58a,7,0,2,6,S,0);
  const snow=K.fall(600,[90,32,70],new T.IcosahedronGeometry(.11,0),new T.MeshBasicMaterial({color:0xffffff}));

  const cam=[[0,-9,7,23,0,6,-5],[2.8,5,10,22,0,1.5,-2],[X(0),13,9,19,0,1.5,-2],[L(1)+1.5,-13,8,17,-2,1,-1],[L(1)+3.4,19,10,10,12,5.5,-18],[L(2)+1.6,24,11,19,9,6,-16],[X(2),19,11,22,8,6,-16],
    [L(3)+1.2,3,13,10,0,2.5,-7],[X(3),-3,11,8,0,2.8,-7],[L(4)+2.6,0,20,70,0,7,-20],[X(4),-10,18,65,0,8,-20],[L(5)+2.8,6,11,24,0,.5,2],[DUR,.5,8.5,18,0,.3,5]];

  return t=>{const c=path(cam,t),hit=L(2)+1.1,sh=t>hit?.7*Math.exp(-(t-hit)*5)*Math.sin((t-hit)*38):0;
    K.cam([c[0],c[1]+sh,c[2]],[c[3],c[4]+sh*.5,c[5]],44);K.env('gray','gray',0,120,600,60,0,0,-10);K.film(1);K.hud('','',0);K.note('',0);
    snow(t,.07,0,0,0,1);
    const fall=(a,h)=>{const p=clamp((t-a)/.55,0,1),u=t-a-.55;return u<0?h*(1-p*p):1.1*Math.abs(Math.sin(u*9))*Math.exp(-u*6)};
    seats.forEach((s,i)=>{const a=drop(i);for(const g of[s.desk,s.chair]){g.visible=t>a;g.position.y=fall(a,24)}
      if(s.empty){s.chair.position.z=s.z+1*back(L(5)+2.6,L(5)+3.5,t);s.chair.rotation.y=.25*sm(L(5)+2.6,L(5)+3.5,t)}
      if(s.doll){const b=a+.55,dk=back(b,b+.35,t);s.doll.visible=dk>.01;s.doll.scale.setScalar(s.ds*Math.max(.01,dk));s.doll.position.set(s.x,.25+.05*Math.sin(t*2+i),s.z);s.doll.rotation.x=.14*sm(L(4)+1,L(4)+2,t)*(1-sm(L(5),L(5)+1,t));
        const g=L(1)+.2+i*.13,k=back(g,g+.45,t);s.bag.visible=k>.01;s.bag.scale.setScalar(Math.max(.01,k))}
      for(let j=0;j<8;j++){const u=t-a-.55,an=j*.785+i,on=u>0&&u<.8,r=1.4+u*4;dm.position.set(s.x+Math.cos(an)*r,.3+u*3-u*u*4,s.z-.8+Math.sin(an)*r*.7);dm.scale.setScalar(on?1-u/.8:.001);dm.updateMatrix();puff.setMatrixAt(i*8+j,dm.matrix)}});
    puff.instanceMatrix.needsUpdate=true;
    // 계단 접기
    const f1=sm(L(1)+2.7,L(1)+3.9,t),f2=sm(L(1)+3.7,L(1)+4.9,t);stB.rotation.z=f1*3.05;stA.rotation.z=f2*2.3;
    const pp=clamp((t-L(2)-.2)/.9,0,1);pass.visible=t>L(2)+.2;pass.position.y=.3+38*(1-pp*pp)+(t>hit?.8*Math.abs(Math.sin((t-hit)*8))*Math.exp(-(t-hit)*5):0);
    bills.forEach((m,i)=>{const a=L(3)-.2+i*.45,p=sm(a,a+1.3,t),x=(i-1)*5.6;m.visible=t>a&&t<L(4)+1.5;
      m.position.set(mix(x*1.6+3,x,p)+Math.sin(p*9)*(1-p)*2,mix(14,4.6,p)+Math.sin(p*Math.PI)*2+.15*Math.sin(t*2+i)*p,mix(4,-7,p));
      m.rotation.set(-.8+(1-p)*Math.sin(t*7+i)*.8,0,(1-p)*4*(i-1));
      m.scale.setScalar(1.3+.15*Math.sin(clamp((t-a-1.3)*7,0,Math.PI)))});
    const up=sm(L(4)+.2,L(4)+2.6,t);bd.visible=up>0;bd.position.set(up<1?.35*Math.sin(t*40)*up*(1-up)*3:0,-39*(1-up),-40);
    const qk=back(L(4)+2.4,L(4)+3.2,t);q.visible=qk>.01;q.scale.setScalar(Math.max(.01,qk)*(1+.04*Math.sin(t*3)));q.rotation.z=.08*Math.sin(t*1.7);
    mark.position.set(0,2,6+back(L(5)+2.6,L(5)+3.5,t));mark.material.opacity=sm(L(5)+2,L(5)+3.2,t)*(.45+.2*Math.sin(t*4));
  }}
export const cues=(L,X,DUR)=>[[0,'wind',.07,DUR,420,.6,1],
  ...[...Array(10)].map((_,i)=>[.1+i*.18+.55,'thud',.2,90+i%4*12,.25]),
  ...[...Array(7)].map((_,i)=>[L(1)+.3+i*.27,'pop',.14,300+i*30]),
  [L(1)+2.8,'whoosh',1,200,900],[L(1)+4.8,'clang',.2],
  [L(2)+.2,'whoosh',.9,900,150],[L(2)+1.1,'thud',.55,55,.8],
  ...[0,1,2].flatMap(i=>[[L(3)-.1+i*.45,'flap',.18],[L(3)+1.1+i*.45,'coin',.16]]),
  [L(4)+.2,'rise',.18,2.4,80,320],[L(4)+2.5,'pop',.4,240],
  [L(5)+2.7,'thud',.15,160,.2],[L(5)+3.2,'bell',.14,660,1.8]];
