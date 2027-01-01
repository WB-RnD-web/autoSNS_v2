import {sm,mix,path,back,clamp} from './lib.js';
export default function(K,L,X,DUR){const {T,R,S,C}=K;
  const V=(x,y,z=0)=>new T.Vector3(x,y,z);
  // 굴 길
  const cv=new T.CatmullRomCurve3([V(-15,-36),V(0,-36),V(11,-36),V(21,-32),V(29,-24),V(39,-21),V(49,-15),V(56,-8),V(63,-4)]);
  const near=(x,y)=>{for(let i=0;i<=60;i++){const p=cv.getPointAt(i/60);if(Math.hypot(p.x-x,p.y-y)<6)return true}return false};
  // 땅속 잘라 본 벽
  [[0,2.5,0xf4f8ff],[-2.5,10,0x9a6a45],[-12.5,9.5,0xb98557],[-22,6,0x8d8078],[-28,13,0x1c1b22],[-41,9,0x7d6d66],[-50,30,0x5a4640]].forEach(([y,h,c])=>K.box(280,h,12,K.std(c,.9,{emissive:c,emissiveIntensity:.12}),0,y-h,-6));
  K.box(280,2,90,0xf1f6ff,0,-2.05,-57);
  const rock=new T.DodecahedronGeometry(1,0);
  K.inst(rock,K.std(0xffffff,.8),420,(o,c)=>{let x,y;do{x=R()*170-75;y=-4-R()*62}while(near(x,y)||(y<-27&&y>-42));o.position.set(x,y,0);o.scale.set(.4+R()*.9,.3+R()*.6,.5);o.rotation.z=R()*6;const v=.3+R()*.35;c.setRGB(v,v*.75,v*.58)});
  K.inst(rock,K.std(0xffffff,.25,{metalness:.55,flatShading:true}),520,(o,c)=>{let x,y;do{x=R()*170-75;y=-28.8-R()*11.6}while(near(x,y)||Math.hypot(x,y+31)<3.2);o.position.set(x,y,.1);o.scale.set(.8+R()*1.2,.7+R()*.9,.6+R()*.7);o.rotation.set(R()*6,R()*6,R()*6);const v=.03+R()*.1;c.setRGB(v,v,v*1.35)});
  // 굴과 버팀목, 레일
  const tube=new T.Mesh(new T.TubeGeometry(cv,120,4.6,16),K.std(0x4a3326,1,{emissive:0x3a2214,emissiveIntensity:.5}));tube.scale.z=.08;S.add(tube);
  const wood=K.std(0xb87a3e,.8,{emissive:0x4a2a10,emissiveIntensity:.4});
  for(let i=1;i<12;i++){const u=i/12,p=cv.getPointAt(u),d=cv.getTangentAt(u),g=K.grp(p.x,p.y,.7);g.rotation.z=Math.atan2(d.y,d.x);K.box(.6,8.4,.5,wood,0,-4.2,0,g);K.box(2.6,.7,.7,wood,0,3.7,0,g);if(i%2){K.box(.6,.8,.5,new T.MeshBasicMaterial({color:0xffd27a}),0,2.6,.5,g);K.glow(0xffb550,5,0,3,1,g,.6)}}
  const railAt=u=>{const p=cv.getPointAt(u),d=cv.getTangentAt(u);return V(p.x+d.y*3,p.y-d.x*3,0)};
  for(const z of[1,3.4]){const c=new T.CatmullRomCurve3([...Array(50)].map((_,i)=>{const p=railAt(i/49);p.z=z;return p}));S.add(new T.Mesh(new T.TubeGeometry(c,140,.18,6),K.std(0xc7ced8,.3,{metalness:.6})))}
  // 눈 산: 두 쪽
  const snow=K.std(0xf5f9ff,.85,{flatShading:true,emissive:0x6a7fa8,emissiveIntensity:.18}),stone=K.std(0x8fa0bd,.9,{flatShading:true}),cut=K.std(0xa8714a,.9,{side:T.DoubleSide});
  const halves=[-1,1].map(s=>{const g=K.grp(0,0,0);
    const sh=new T.Shape();[[-4,0],[9,0],[52,-70],[-4,-70]].forEach(([a,b],i)=>i?sh.lineTo(a,b):sh.moveTo(a,b));
    const eg=new T.ExtrudeGeometry(sh,{depth:140,bevelEnabled:false});eg.rotateY(-Math.PI/2);eg.translate(s>0?140:0,.15,0);K.add(eg,[K.std(0xa8714a,.9),K.std(0xeaf2ff,.9,{emissive:0x55688c,emissiveIntensity:.18})],0,0,0,g);
    const half=(r,h,y,x,m,z)=>{const c=new T.Mesh(new T.ConeGeometry(r,h,9,1,false,s>0?0:Math.PI,Math.PI),m);c.position.set(x,y+h/2,z);c.scale.z=.4;c.castShadow=true;g.add(c)};
    half(36,42,0,0,stone,-3);half(20.6,23.4,18.9,0,snow,-3);
    const tri=new T.Shape();tri.moveTo(-14.4,0);tri.lineTo(14.4,0);tri.lineTo(0,42);const tg=new T.ShapeGeometry(tri);tg.rotateY(Math.PI/2);K.add(tg,cut,0,0,-3,g);
    for(const [x,r,h,z] of[[30,17,24,-6],[50,14,18,0]]){const c=K.add(new T.ConeGeometry(r,h,8),stone,s*x,h/2,z,g);c.scale.z=.5;const q=K.add(new T.ConeGeometry(r*.56,h*.56,8),snow,s*x,h*.73,z,g);q.scale.z=.52}
    const pts=[...Array(110)].map(()=>{const z=10+R()*36;return[s*(3+R()*75),z,2.5+R()*2.5,-(z-9)*1.63-.3]});
    K.pine(pts.length,i=>pts[i],0x2f7a62,g);
    for(let i=0;i<7;i++){const z=14+i%4*7+R()*3,h=K.house({w:6,d:5,h:3.5,rh:2.5,wall:[0xffe1b0,0xf2b7a0,0xcfe0f5][i%3],roof:[0xd8553f,0x3f6fb5,0xf4f8ff][(i+1)%3]});g.add(h);h.position.set(s*(8+i*8),-(z-9)*1.63+1,z);h.ry=0;h.rotation.y=-Math.PI/2+s*.2;h.wm.emissiveIntensity=1;K.box(8,3,7,0xeaf2ff,s*(8+i*8),-(z-9)*1.63-2,z,g)}
    return g});
  K.pine(70,i=>{const x=-100+R()*200;return[x,-22-R()*35,4+R()*5,0]},0x3b8570);
  for(let i=0;i<9;i++){const h=20+R()*26;K.add(new T.ConeGeometry(22+R()*12,h,8),K.std(0xb9cbe8,.9,{flatShading:true}),-120+i*30,h/2,-75-R()*20)}
  K.clouds(12,150,55,20,16,.8);
  const fall=K.fall(350,[140,60,50],new T.SphereGeometry(.22,6,5),new T.MeshBasicMaterial({color:0xffffff}));
  const chips=[...Array(50)].map(()=>({m:K.add(rock,snow,0,0,0),y:R()*40-4,vx:(R()-.5)*30,vy:R()*14,z:2+R()*16,s:.4+R()*1.1,d:R()*.8}));
  const beam=K.glow(0xffe29a,40,0,10,6,S,0);
  // 주인공 알갱이
  const hm=new T.MeshStandardMaterial({color:0x14141a,roughness:.3,metalness:.3,flatShading:true});
  const hero=K.add(new T.DodecahedronGeometry(1.7,0),hm,0,-31,2.4);
  const hg=K.glow(0xff8a1a,9,0,0,0,S,0),tw=K.glow(0xffffff,6,0,0,0,S,0);
  const rays=[0,1].map(i=>{const m=K.add(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0xffffff}),0,0,0);return m});
  const hl=new T.PointLight(0xff8a20,0,22,1.5);S.add(hl);
  // 붓
  const brush=K.grp(0,0,0),bh=K.grp(0,0,0,brush);bh.rotation.z=-.7;
  K.add(new T.ConeGeometry(.9,2,12),K.std(0xff7a12,.6,{emissive:0xc04a00}),0,1,0,bh).rotation.z=Math.PI;K.cyl(.9,.9,1.2,0xc9ced6,0,2,0,bh,14);K.cyl(.45,.65,6,0xe0a860,0,3.2,0,bh,12);
  // 수레
  const cart=K.grp(0,0,2.2),red=K.std(0x3f8fd8,.5,{emissive:0x123a66,emissiveIntensity:.5}),rim=K.std(0xffe08a,.5);
  K.box(4.6,.4,2.8,red,0,.9,0,cart);for(const z of[-1.3,1.3]){K.box(4.8,1.6,.3,red,0,1.2,z,cart);K.box(5,.3,.4,rim,0,2.7,z,cart)}for(const x of[-2.25,2.25])K.box(.3,1.6,2.6,red,x,1.2,0,cart);
  const wheels=[];for(const x of[-1.5,1.5])for(const z of[-1.5,1.5]){const w=K.grp(x,.75,z,cart);const c=K.add(new T.CylinderGeometry(.75,.75,.35,16),K.std(0x3a3f4a,.4,{metalness:.5}),0,0,0,w);c.rotation.x=Math.PI/2;K.box(1.1,.2,.42,rim,0,-.1,0,w);wheels.push(w)}
  // 생각 풍선
  const bubble=(col)=>{const g=K.grp(0,0,4);K.add(new T.CircleGeometry(4.6,40),new T.MeshBasicMaterial({color:col}),0,0,-1.2,g);K.add(new T.TorusGeometry(4.6,.3,8,48),new T.MeshBasicMaterial({color:0xffffff}),0,0,-1.1,g);return g};
  const b1=bubble(0xffd9a0);K.box(7,.6,2.4,0xc98a45,0,-3,0,b1);const dl=K.doll({color:0x6ab06a,k:1});b1.add(dl);dl.position.set(-1.6,-2,0);dl.scale.setScalar(2);K.rbox(3.6,1.2,2,.4,0xe0567a,1,-2.4,.3,b1);K.box(2.4,2.2,.2,new T.MeshBasicMaterial({color:0x26345c}),1.3,.3,-.9,b1);const warm=K.glow(0xff8a2a,6,0,-1.5,1,b1,.6);
  const b2=bubble(0xbfd8f4),ash=K.grp(0,0,.8,b2);ash.rotation.x=.55;K.cyl(2.6,2.6,3,K.std(0xf1ede6,.9,{emissive:0x555049,emissiveIntensity:.4}),0,-1.5,0,ash,28);K.cyl(2.65,2.65,.7,K.std(0xff7a12,.6,{emissive:0xc04a00}),0,-.35,0,ash,28);
  [[0,0],...[...Array(7)].map((_,i)=>[.9,i/7*6.283]),...[...Array(14)].map((_,i)=>[1.85,i/14*6.283])].forEach(([r,a])=>K.cyl(.26,.26,.06,0x5a5450,r*Math.cos(a),1.5,r*Math.sin(a),ash,10));
  const qm=K.sign('?',4.4,4.4,'#ff7a12','#ffffff',160);S.add(qm);
  // 나가는 빛
  const E=cv.getPointAt(1),door=K.grp(E.x,E.y,1);
  K.add(new T.CircleGeometry(4.4,40),new T.MeshBasicMaterial({color:0xfffbe8}),0,0,-.3,door);K.add(new T.TorusGeometry(4.6,.5,10,48),wood,0,0,0,door);
  const dg=K.glow(0xfff0b8,20,0,0,3,door,.8),flare=K.glow(0xffffff,10,0,0,6,door,0);

  const cam=[[0,-12,34,128,0,6,0],[2.4,4,26,104,0,0,0],[4.3,6,4,74,0,-20,0],[L(1)-.4,3,-27,21,0,-31.5,0],[X(1),-3,-29,16,0,-32,0],[L(2)+1,0,-30,28,2,-34,0],[L(3),3,-29,31,3,-34,0]];
  const run=[[L(3),.152],[L(3)+1.5,.19],[X(3),.4],[L(4)+1,.47],[X(4),.66],[L(5)+1,.76],[X(5),.96],[DUR,1]];
  return t=>{
    const u=t<L(3)?mix(.01,.152,sm(L(2)-.2,L(2)+.9,t)):clamp(path(run,t)[0],.152,1);
    const p=railAt(u),d=cv.getTangentAt(u),a=Math.atan2(d.y,d.x);
    const gone=sm(.95,.995,u);
    cart.position.set(p.x,p.y+.15,2.2);cart.rotation.z=a;cart.visible=gone<.98&&t>L(2)-.2;cart.scale.setScalar(Math.max(.01,1-gone));
    wheels.forEach(w=>w.rotation.z=-u*130);
    // 카메라
    let c=path(cam,t);
    const f=sm(L(3),L(3)+2,t);
    if(f>0){const near2=sm(L(4)+2.2,L(4)+3.6,t)*(1-sm(L(5)-.1,L(5)+1.3,t)),look=mix(mix(.12,.42,sm(L(4)-.5,L(4)+1.5,t)),.04,near2),dist=mix(mix(31,40,sm(L(4)-.5,L(4)+1.5,t)),18,near2);
      const lx=mix(p.x,E.x,look),ly=mix(p.y,E.y,look),F=[lx-4,ly+5,dist,lx,ly,0];c=c.map((v,i)=>mix(v,F[i],f))}
    const z=sm(X(5)-.8,DUR,t),Z=[E.x-2,E.y+1,17,E.x,E.y,0];c=[...c].map((v,i)=>mix(v,Z[i],z));
    const sh=(1-sm(1.5,3.5,t))*sm(.1,.5,t)*.7;
    K.cam([c[0]+Math.sin(t*47)*sh,c[1]+Math.sin(t*59)*sh,c[2]],[c[3],c[4],c[5]],44);
    K.env('day','day',0,300,900,70,c[3],c[4],0);K.hud('','',0);K.note('',0);
    // 산이 갈라진다
    const op=1.6*sm(.15,.6,t)+84*sm(.8,4.4,t);
    halves.forEach((g,i)=>{g.position.x=(i?1:-1)*op*(1+.25*sm(.6,1.6,t));g.visible=t<L(1)+.5});
    beam.material.opacity=sm(.2,.8,t)*(1-sm(2,3.6,t))*.8;beam.visible=t<4;
    chips.forEach(q=>{const k=t-.5-q.d;q.m.visible=k>0&&k<3;q.m.position.set(q.vx*k*.5,q.y+q.vy*k-12*k*k,q.z);q.m.scale.setScalar(q.s*Math.max(.01,1-k/3));q.m.rotation.set(k*4,k*3,0)});
    fall(t,.09,0,-2,0,1-sm(3.5,5,t));
    // 알갱이
    const hop=sm(L(2)+.3,L(2)+1.6,t),top=V(p.x-Math.sin(a)*3.2,p.y+Math.cos(a)*3.2+.15,2.4);
    const hp=hop<1?V(mix(0,top.x,hop),mix(-31,top.y,hop)+Math.sin(hop*Math.PI)*5,2.4):top;
    if(u>.152)hp.y+=Math.abs(Math.sin(t*9))*.3;
    hero.position.copy(hp);hero.visible=gone<.98;hero.scale.setScalar(Math.max(.01,(1-gone)*(1+.15*Math.sin(t*5)*sm(L(1),L(1)+.5,t)*(1-sm(L(2),L(2)+.3,t)))));
    hero.rotation.set(.4+hop*6.283,t*.6,hop*6.283);
    const paint=sm(L(1)+2.9,L(1)+4.5,t);
    hm.color.setHex(0x14141a).lerp(new T.Color(0xff7a12),paint);hm.emissive.setHex(0xff5200).multiplyScalar(.75*paint);
    hg.position.set(hp.x,hp.y,hp.z+1);hg.material.opacity=paint*(.6+.15*Math.sin(t*4))*(1-gone);
    hl.position.set(hp.x,hp.y+1,hp.z+3);hl.intensity=30*paint*(1-gone);
    const s0=sm(2.8,3.3,t)*(1-paint),pul=Math.pow(.5+.5*Math.sin(t*5.5),2);
    tw.position.set(hp.x+.6,hp.y+.7,hp.z+2);tw.material.opacity=s0*(.25+.7*pul);
    const big=mix(3,1,sm(4.5,7,t));
    rays.forEach((m,i)=>{m.visible=s0>.05;m.position.copy(tw.position);m.scale.set(i?.14:(.5+2*pul)*big,i?(.5+2*pul)*big:.14,.14)});
    const bi=sm(L(1)+2.2,L(1)+2.9,t),bo=sm(L(1)+4.7,L(1)+5.4,t);
    brush.visible=bi>0&&bo<1;brush.position.set(hp.x+mix(9,.6,bi)+bo*9+Math.sin(t*11)*1.1*bi*(1-bo),hp.y+mix(7,1,bi)+bo*7+Math.cos(t*11)*.4,4.5);
    // 풍선
    const k1=back(L(2)+1.5,L(2)+2.1,t)*(1-sm(L(3)-.3,L(3)+.1,t));
    b1.visible=k1>.01;b1.scale.setScalar(1.45*Math.max(.01,k1));b1.position.set(10,-29,4);warm.material.opacity=.45+.35*Math.sin(t*4);
    const k2=back(L(3)+.4,L(3)+1,t)*(1-sm(L(4)-.4,L(4),t));
    b2.visible=k2>.01;b2.scale.setScalar(Math.max(.01,k2));b2.position.set(p.x-2,p.y+9.6,4);ash.rotation.y=t*.7;
    const kq=back(L(3)+3.6,L(3)+4.2,t)*(1-sm(L(4)-.4,L(4),t));
    qm.visible=kq>.01;qm.scale.setScalar(Math.max(.01,kq));qm.position.set(p.x+6,p.y+12,5);qm.rotation.z=.15*Math.sin(t*4);
    // 빛
    const on=back(L(4),L(4)+.8,t);
    door.visible=on>.01;door.scale.setScalar(Math.max(.01,on)*(1+.45*z));
    dg.material.opacity=.7+.2*Math.sin(t*3);
    const fl=sm(L(5)+1.6,X(5),t);flare.material.opacity=.85*fl;flare.scale.setScalar(10+30*fl+24*z);
  };
}
export const cues=(L,X,DUR)=>[[.1,'thud',.45,55,1.2],[.8,'whoosh',2.4,100,700],[1.2,'thud',.3,70,.8],[3.4,'whoosh',1.8,900,200],[L(0)+3.4,'bell',.15,1200,.8],[L(1),'pop',.25,420],[L(1)+2.9,'whoosh',.5,600,1400],[L(1)+3.6,'whoosh',.5,700,1500],[L(1)+4.5,'bell',.2,880,1.2],[L(2)+.3,'pop',.35,520],[L(2)+1.6,'clang',.14],[L(2)+1.9,'bell',.12,660,1],[L(3)+.4,'pop',.22,330],...[...Array(16)].map((_,i)=>[L(3)+1+i*.9,'tick',.12]),[L(3)+3.6,'pop',.2,700],[L(4),'bell',.2,1040,1.5],[L(5),'whoosh',1,300,1200],[X(5)-2,'rise',2.4,300,900],[X(5),'bell',.25,1320,2]];
