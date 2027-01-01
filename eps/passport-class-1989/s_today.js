import {sm,mix,path,back,clamp} from './lib.js';
export default function(K,L,X,DUR){const {T,R,S,C}=K;
  const V=(x,y,z)=>new T.Vector3(x,y,z),show=(g,k,s=1)=>{g.visible=k>.01;g.scale.setScalar(s*Math.max(.01,k))};
  const flat=m=>{m.castShadow=false;return m};
  // ── 바깥: 지금의 공항 ──
  K.ground(900,['#cfd3d6','#c6cbd0','#d6d9da'],60,'#c2c8cc');
  K.hills(18,330,460,25,60,0x7fae86);K.clouds(24,380,100,40,55,.9);
  K.round(70,i=>[(i%2?1:-1)*(92+R()*70),-60+R()*140,1.6+R()*1.4,0],[0x4f9a55,0x66ad52,0x3f8a5a]);
  const glass=K.tex(512,128,(x,w,h)=>{x.fillStyle='#8fd0ee';x.fillRect(0,0,w,h);x.fillStyle='#d8f1fb';for(let i=0;i<16;i+=3)x.fillRect(i*32+4,6,20,h-12);x.fillStyle='#fff';for(let i=0;i<=16;i++)x.fillRect(i*32-2,0,5,h);x.fillRect(0,62,w,5)});
  K.box(150,14,14,new T.MeshStandardMaterial({map:glass,roughness:.3,emissive:0x335566,emissiveIntensity:.35}),0,0,-90);
  K.box(160,2,20,0xffffff,0,14,-90);for(let i=-3;i<=3;i++)K.cyl(10,10,1.4,0xeef3f6,i*21,16,-90,S,20);
  K.cyl(2,3,32,0xf2f2ee,-70,0,-95);K.cyl(6,4,6,0x5a93b8,-70,32,-95);K.cyl(6.5,6.5,1,0xffffff,-70,38,-95);
  [[-46,-58,0],[48,-60,Math.PI]].forEach(([x,z,ry])=>K.plane({len:30,color:0x2f7fd0,x,z,ry,y:4}));
  const fly=[0,1,2,3,4].map(i=>K.plane({len:24,color:[0xe0562a,0x2f7fd0,0x1f9a78,0xe0a21c,0x7a55b8][i],y:30}));
  // ── 교실 ──
  const room=K.grp(0,0,0);const wall=K.std(0xd9cfb6,.9,{emissive:0x4a4436,emissiveIntensity:.5});
  const wb=(w,h,d,x,y,z,m=wall)=>flat(K.box(w,h,d,m,x,y,z,room));
  wb(9,11,.6,-7.5,0,34);wb(9,11,.6,7.5,0,34);wb(6,3.8,.6,0,7.2,34);wb(.6,11,30,-12.3,0,49);wb(.6,11,30,12.3,0,49);
  wb(25,.4,30,0,10.6,49);
  const wood=K.tex(256,256,(x,w,h)=>{x.fillStyle='#9a6c42';x.fillRect(0,0,w,h);x.fillStyle='#7c5432';for(let i=0;i<8;i++){x.fillRect(i*32,0,3,h);x.fillRect(i*32,(i*97)%256,32,3)}},3,3);
  wb(24,.12,28,0,0,48,new T.MeshStandardMaterial({map:wood,roughness:.8}));
  wb(.4,7.4,.8,-3.1,0,34,K.std(0x6a4528));wb(.4,7.4,.8,3.1,0,34,K.std(0x6a4528));wb(6.6,.4,.8,0,7.1,34,K.std(0x6a4528));
  const doors=[-1,1].map(s=>{const h=K.grp(s*2.95,.12,34,room);const m=K.std(0x8a5a34,.7,{emissive:0x2a1a0c,emissiveIntensity:.5});flat(K.box(2.93,7,.25,m,-s*1.47,0,0,h));flat(K.box(2,2.4,.08,0xbfd8e0,-s*1.47,3.8,.16,h));flat(K.box(2,2.2,.08,0x6e4426,-s*1.47,.8,.16,h));K.add(new T.SphereGeometry(.18,10,8),K.std(0xd9b04a,.3),-s*2.6,3.2,.28,h);return h});
  const spill=K.glow(0xfff1c0,16,0,4,33,room,0);
  const cals=[1989,1990,1991,1992].map(y=>K.tex(256,300,(x,w,h)=>{x.fillStyle='#fbf6e8';x.fillRect(0,0,w,h);x.fillStyle='#b9382c';x.fillRect(0,0,w,70);x.fillStyle='#222';x.textAlign='center';x.font='800 96px P';x.fillText(y,128,180);x.fillStyle='#999';for(let j=0;j<3;j++)for(let i=0;i<7;i++)x.fillRect(20+i*32,215+j*26,18,12)}));
  const calM=new T.MeshBasicMaterial({map:cals[0],color:0xeeeeee});const cal=K.add(new T.PlaneGeometry(3.8,4.5),calM,-6.2,5,34.35,room);
  wb(6,3.4,.2,6.8,3,34.4,K.std(0x2e4a3a,.9));
  const desk=(g)=>{const m=K.std(0xa9774a,.7,{emissive:0x2c1c0e,emissiveIntensity:.5}),l=K.std(0x3c3c40,.6);K.box(2.4,.18,1.3,m,0,1.5,0,g);for(const a of[-1,1])for(const b of[-1,1])K.box(.12,1.5,.12,l,a*1.05,0,b*.5,g);
    K.box(1.2,.15,1.1,m,0,.9,1.5,g);K.box(1.2,1,.15,m,0,1.4,2.05,g);for(const a of[-1,1])for(const b of[-1,1])K.box(.1,.9,.1,l,a*.5,0,1.5+b*.45,g)};
  const chairs=[];for(let j=0;j<3;j++)for(let i=0;i<4;i++){const x=[-7.6,-3.8,3.8,7.6][i],z=47-j*4;const g=K.grp(x,.12,z,room);desk(g);chairs.push({g,x,z})}
  // ── 식구들 ──
  const fam=[[-6,1.9,0x9a5fb0,0,0xf06a3a],[-3,2,0x56708a,1,0x2aa57a],[0,1.25,0xf2c230,1,0xe8486a],[3,2.05,0xe0567a,0,0x2f8fe0],[6,2.2,0x3f77c9,1,0xf2b01e]].map(([x,k,color,hat,bag],i)=>{
    const d=K.doll({color,hat:!!hat,k});const b=K.grp(0,0,0);K.rbox(1.2,1.5,.7,.2,K.std(bag,.5,{emissive:bag,emissiveIntensity:.2}),0,.25,0,b);K.box(.08,1,.08,0x333333,-.3,1.7,0,b);K.box(.08,1,.08,0x333333,.3,1.7,0,b);K.box(.7,.1,.12,0x333333,0,2.65,0,b);for(const a of[-.45,.45])K.cyl(.14,.14,.25,0x222222,a,0,0,b,8);b.scale.setScalar(k*.55);return{d,b,x,k,i}});
  // ── 사람 기둥과 아파트 ──
  const PER=10;
  const column=(x,N,base)=>{const g=K.grp(x,0,-30);const m=K.std(0xffffff,.6,{emissive:0x333333,emissiveIntensity:.4});
    const slab=K.inst(new T.CylinderGeometry(3.6,3.6,.3,28),K.std(base,.6),N+1,(o,c)=>{c.set(0xffffff)},g);
    const body=K.inst(new T.CylinderGeometry(.25,.6,1.6,10),m,N*PER,(o,c,i)=>{c.set([0xe0567a,0x3f77c9,0xf2b01e,0x2aa57a,0xf06a3a,0x8a62c0][(i*7+(i/PER|0))%6])},g);
    const head=K.inst(new T.SphereGeometry(.45,10,8),K.std(0xe8c496,.7,{emissive:0x4a3520,emissiveIntensity:.4}),N*PER,(o,c)=>{c.set(0xffffff)},g);
    const o=new T.Object3D();const put=(q,i,x,y,z,s)=>{o.position.set(x,y,z);o.scale.setScalar(Math.max(.001,s));o.updateMatrix();q.setMatrixAt(i,o.matrix)};
    return{g,set(n,t){for(let j=0;j<=N;j++)put(slab,j,0,j*3+.15,0,j<=Math.ceil(n-.001)&&n>.01?(j==0?1:clamp(n-j+1,0,1)):0);
      for(let i=0;i<N*PER;i++){const j=i/PER|0,a=(i%PER)/PER*6.283+j*.31,s=clamp(n-j,0,1),x=Math.sin(a)*2.9,z=Math.cos(a)*2.9,y=j*3+.3+(j<3?.12*Math.abs(Math.sin(t*3+i)):0);put(body,i,x,y+.8*s,z,s);put(head,i,x,y+1.9*s,z,s)}
      slab.instanceMatrix.needsUpdate=body.instanceMatrix.needsUpdate=head.instanceMatrix.needsUpdate=true}}};
  const c89=column(-11,1,0x8a8f98),c25=column(1,24,0xff8a3a);
  const sign=(txt,col)=>{const g=K.grp(0,0,0);const q=K.sign(txt,6,2.6,col,'#fff',160);q.position.y=1.8;g.add(q);K.box(.2,.6,.2,0x444444,-2,0,0,g);K.box(.2,.6,.2,0x444444,2,0,0,g);return g};
  const s89=sign('1989','#55606e'),s25=sign('2025','#e0561f');
  const apt=K.apt({w:10,d:8,floors:24,x:13,z:-30});
  const golds=[6,9,12,15,17].map(j=>{const g=K.grp(1,j*3+.3,-30+4.6);const m=K.std(0xffd23a,.4,{emissive:0xffb800,emissiveIntensity:.9});K.cyl(.35,.85,1.9,m,0,0,0,g,12);K.add(new T.SphereGeometry(.65,14,10),m,0,2.3,0,g);g.li=K.glow(0xffe066,9,0,1.5,.8,g,0);return g});
  // ── 되살아난 책상과 서류, 커다란 휴대폰 ──
  const paper=K.std(0xfaf6ea,.9,{emissive:0x555048,emissiveIntensity:.35});
  const items=[-6.5,0,6.5].map((x,i)=>{const g=K.grp(x,0,0);desk(g);for(let j=0;j<9+i*3;j++){const p=K.box(1.5,.17,1,j%5==4?0xe0b060:paper,(R()-.5)*.2,1.68+j*.19,0,g);p.rotation.y=(R()-.5)*.35}return{g,x}});
  const sheets=[...Array(30)].map(()=>({m:K.box(1.2,.05,.9,paper,0,0,0),a:R()*6.28,r:4+R()*5,y:R()*6}));
  const scr=K.tex(256,480,(x,w,h)=>{x.fillStyle='#eaf6ff';x.fillRect(0,0,w,h);x.fillStyle='#2f7fe0';x.fillRect(0,0,w,70);x.fillStyle='#fff';x.textAlign='center';x.font='800 38px P';x.fillText('여권 신청',128,49);x.fillStyle='#1f3566';x.fillRect(63,115,130,180);x.strokeStyle='#e8c86a';x.lineWidth=5;x.beginPath();x.arc(128,190,36,0,7);x.moveTo(92,190);x.lineTo(164,190);x.stroke();x.fillStyle='#ff6a3a';x.fillRect(38,350,180,70);x.fillStyle='#fff';x.fillText('신청',128,399)});
  const phoneMake=(w,h)=>{const g=K.grp(0,0,0);K.rbox(w,h,w*.1,w*.08,K.std(0x1c2130,.35),0,-h/2,0,g);const s=K.add(new T.PlaneGeometry(w*.88,h*.9),new T.MeshBasicMaterial({map:scr}),0,0,w*.056,g);return g};
  const big=phoneMake(4.6,8.6);const bigGl=K.glow(0x9fd8ff,18,0,0,-1,big,0);
  // ── 거실 ──
  const n0=S.children.length;
  const H=60;K.box(36,15,.5,K.std(0xf3d9b4,.9,{emissive:0x5a4630,emissiveIntensity:.4}),H,0,-4.5);K.box(30,.15,18,K.std(0xc79a6a,.8),H,0,4);K.box(11,.06,6,K.std(0x7fb8b0,.9),H,.15,2);
  K.box(6,5,.15,0xffffff,H+4,4.5,-4.15);K.box(5.5,4.5,.1,new T.MeshBasicMaterial({color:0x9ed6ff}),H+4,4.75,-4.02);K.box(.2,4.5,.1,0xffffff,H+4,4.75,-3.94);
  const sofa=K.std(0x4f8a72,.85,{emissive:0x17301f,emissiveIntensity:.5});K.rbox(9,1.6,3.2,.4,sofa,H-1,.2,-1.6);K.rbox(9,3.4,1,.4,sofa,H-1,1.2,-3.3);for(const a of[-5.2,3.2])K.rbox(1,2.6,3.4,.4,sofa,H+a,.2,-1.6);
  K.cyl(.1,.1,5,0x555555,H-7.5,0,-2.5);K.cyl(.7,1.3,1.4,0xffe1a0,H-7.5,5,-2.5);K.glow(0xffd58a,6,H-7.5,5.5,-2,S,.5);
  const pj=K.tex(128,128,(x,w,h)=>{x.fillStyle='#f4f8ff';x.fillRect(0,0,w,h);x.fillStyle='#4a78d0';for(let i=0;i<8;i++)x.fillRect(i*16,0,8,h)},2,1);
  const pm=new T.MeshStandardMaterial({map:pj,roughness:.8,emissive:0x222a3a,emissiveIntensity:.5}),skin=K.std(0xe8c496,.7,{emissive:0x4a3520,emissiveIntensity:.35});
  const sit=K.grp(H-2,1.8,-1.3);K.cyl(.7,1.05,2.4,pm,0,0,0,sit,20);const head=K.add(new T.SphereGeometry(.85,24,18),skin,0,3.2,0,sit);
  const limb=(r,m,par)=>K.add(new T.CylinderGeometry(r,r,1,12),m,0,0,0,par||S);
  const span=(q,a,b)=>{const d=b.clone().sub(a);q.scale.set(1,d.length(),1);q.position.copy(a).addScaledVector(d,.5);q.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())};
  for(const s of[-1,1]){const a=V(H-2+s*.55,2.1,-1),k=V(H-2+s*.7,2.1,.8),f=V(H-2+s*.8,.55,1.5);span(limb(.36,pm),a,k);span(limb(.3,pm),k,f);K.rbox(.75,.45,1.25,.2,skin,f.x,.18,f.z+.35);for(let i=0;i<4;i++)K.add(new T.SphereGeometry(.11,8,6),skin,f.x-.25+i*.17,.4,f.z+1,S)}
  const arm=limb(.25,pm),hand=K.add(new T.SphereGeometry(.34,14,10),skin,0,0,0);
  const small=phoneMake(2,3.5);small.position.set(H+1.2,3.6,.6);small.rotation.set(-.15,-.25,0);
  const pass=()=>{const g=K.grp(0,0,0);K.rbox(1.8,2.5,.22,.08,K.std(0x1f3566,.45,{emissive:0x101c40,emissiveIntensity:.6}),0,-1.25,0,g);const f=K.add(new T.PlaneGeometry(1.7,2.4),new T.MeshBasicMaterial({transparent:true,map:K.tex(170,240,(x,w,h)=>{x.strokeStyle='#f0d070';x.fillStyle='#f0d070';x.lineWidth=5;x.textAlign='center';x.font='800 40px P';x.fillText('여권',85,55);x.beginPath();x.arc(85,135,42,0,7);x.moveTo(43,135);x.lineTo(127,135);x.moveTo(85,93);x.lineTo(85,177);x.stroke();x.beginPath();x.ellipse(85,135,20,42,0,0,7);x.stroke();x.fillRect(55,205,60,10)})}),0,0,.13,g);g.li=K.glow(0xffe08a,6,0,0,-.4,g,.7);return g};
  const p1=pass(),p2=pass();
  // ── 창구 ──
  const W=-46;K.box(22,13,.6,K.std(0xbfe0ee,.9,{emissive:0x2a4450,emissiveIntensity:.4}),W,0,-5);K.box(9,3,2.2,K.std(0xd9a066,.7),W,0,-1.8);K.box(9.4,.25,2.6,0xfff3e0,W,3,-1.8);
  K.box(6,3.6,.15,K.std(0x35596e,.5),W,3.4,-4.6);for(const a of[-3.2,3.2])K.box(.2,4,.2,0xeeeeee,W+a,3.2,-2.6);
  const cs=K.sign('여권 창구',7,1.6,'#2463a8','#fff',160);cs.position.set(W,8.3,-2.5);S.add(cs);
  const me=K.doll({color:0x8a3fb8,hat:false,k:2});
  const sets=S.children.slice(n0);

  const cam=[[0,1,5.6,59.5,0,3.2,40],[L(1),0,4.6,53,0,3.5,34],[L(1)+1.7,0,4,46,0,3.6,20],[11,0,4.1,32,0,4.5,-20],[12.7,0,5,22,0,4,-20],[L(2)+2,-1,4.8,18,0,2.4,-3],[X(2),2,5,17.5,0,2.2,0],
    [L(3)+.8,-8,7,-12,-11,2.6,-30],[X(3),-17,8,-14,-10.5,2.6,-30],[L(4)+1,-3,10,8,-4,3.5,-30],[X(4),-1,13,20,-3,6,-30],[L(5)+.8,14,28,112,1,27,-30],[X(5),5,30,110,1,27,-30],
    [L(6)+1.5,-10,32,44,0,30,-30],[X(6),12,35,42,1,31,-30],[L(7)+1.2,5,8,19,0,2.6,0],[L(8),-1,7,17,0,2.8,0],[L(8)+3.5,-3,6,19,0,3.8,0],[X(8)+.6,2,6,18,0,3.8,0]];
  const cut1=X(8)+.7,cut2=X(9)+.6;
  return t=>{
    const c=t<cut1?path(cam,t):t<cut2?path([[cut1,H+5,6,19,H,2,0],[L(9)+2,H+1,5,16,H,2.1,0],[cut2,H+2.5,5,15.5,H+.6,2.5,0]],t):path([[cut2,W+6,7,19,W+2,3.6,0],[L(10)+3,W+1,6,16,W+1,3.6,0],[DUR,W+1.5,5.5,13.5,W+2,4,0]],t);
    K.cam(c.slice(0,3),c.slice(3,6),44);
    const tall=t>X(4)&&t<L(7)+.5;
    K.env('day','day',0,250,1000,t<12?26:tall?80:30,t<cut1?0:t<cut2?H:W,tall?30:0,t<12?45:t>L(3)&&t<L(7)?-30:0);
    K.film(1-sm(L(1)+.5,L(1)+2.1,t));K.hud('','',0);K.note('',0);
    sets.forEach(o=>o.visible=t>=cut1);
    // 교실
    room.visible=t<13;
    const yi=t<1.3?0:t<1.9?1:t<2.5?2:3;calM.map=cals[yi];const fl=[1.3,1.9,2.5].reduce((a,u)=>a*(t>=u&&t<u+.25?.2+.8*(t-u)/.25:1),1);cal.scale.y=fl;
    chairs.forEach((q,i)=>{const a=i==8?99:1.8+(i>8?i-1:i)*.4;const k=1-sm(a,a+.4,t);q.g.visible=k>.01;q.g.scale.setScalar(Math.max(.01,k));q.g.position.y=.12+(1-k)*2.5;q.g.rotation.y=(1-k)*3});
    const op=sm(L(1)+.2,L(1)+1.6,t);doors[0].rotation.y=op*1.9;doors[1].rotation.y=-op*1.9;spill.material.opacity=.7*op*(1-sm(L(1)+1.2,L(1)+2.6,t));
    fly.forEach((p,i)=>{const x=((i*62+t*11)%310)-155;p.position.set(x,27+i*5+sm(0,1,(x+155)/310)*8,-130-i*9);p.rotation.z=.07});
    // 식구
    fam.forEach(q=>{const on=t>10&&t<L(3)+.4,walk=sm(11,X(2)+1,t),z=mix(-11,2+(q.i%2)*.8,walk),hop=walk<.99?.22*Math.abs(Math.sin(t*5+q.i*1.3)):0;
      q.d.visible=q.b.visible=on;q.d.position.set(q.x,hop,z);q.b.position.set(q.x+.9*q.k*.55,0,z-1.2);q.b.rotation.z=.03*Math.sin(t*9+q.i)});
    // 기둥
    const keep=1-sm(L(7),L(7)+1,t);
    const a=back(L(3)+1,L(3)+1.8,t);c89.set(clamp(a,0,1),t);c89.g.visible=a>.01&&keep>.01;c89.g.scale.y=Math.max(.01,keep);
    const n=t<L(4)+.6?0:t<X(4)?sm(L(4)+.6,L(4)+1.4,t)+2*sm(L(4)+1.6,X(4),t):3+21*sm(X(4)+.1,L(5)+.7,t);
    c25.set(n,t);c25.g.visible=n>.01&&keep>.01;c25.g.scale.y=Math.max(.01,keep);
    const big_=mix(1,2.1,sm(X(4),L(5)+.8,t));
    const k89=back(L(3)+.3,L(3)+.9,t)*keep,k25=back(L(4)+.2,L(4)+.8,t)*keep;
    show(s89,k89,big_);s89.position.set(-11,3.3*clamp(a,0,1)+.2,-30);show(s25,k25,big_);s25.position.set(1,n*3+.5,-30);
    const ap=back(L(5)+.6,L(5)+1.7,t)*keep;apt.visible=ap>.01;apt.scale.set(1,Math.max(.01,ap),1);
    golds.forEach((g,i)=>{const k=back(L(6)+.2+i*.09,L(6)+.7+i*.09,t)*keep;show(g,k,1.6);g.li.material.opacity=.95*(.55+.45*Math.sin(t*6))});
    K.lab('a','121만 명 = 1층',-11,1,-25,sm(L(3)+3,L(3)+3.4,t)*(1-sm(X(3),X(3)+.5,t)));
    K.lab('b',Math.max(1,Math.round(n))+'층',8,n*3,-26,sm(X(4)+.2,X(4)+.6,t)*(1-sm(L(5)+2.2,L(5)+2.6,t)));
    K.lab('c','2,955만 명',-7,54,-28,sm(L(5)+2.4,L(5)+2.8,t)*(1-sm(X(5)+.5,L(6),t)));
    K.lab('d','같은 사람도 여러 번',-9,40,-28,sm(L(6)+1,L(6)+1.4,t)*(1-sm(X(6),X(6)+.4,t)));
    // 책상과 서류 → 휴대폰
    items.forEach((q,i)=>{const u=L(7)+.5+i*.6,f=sm(u,u+.6,t),m=sm(L(8)+.3+i*.35,L(8)+1.9+i*.35,t),k=1-m;
      q.g.visible=t>u&&k>.02&&t<cut1;q.g.position.set(q.x*(1-m),mix(4,0,f)+Math.sin(f*Math.PI)*.2+m*4.5,0);q.g.scale.set(1.5*Math.max(.01,k),1.5*Math.max(.01,k*k),1.5*Math.max(.01,k));q.g.rotation.y=m*7});
    sheets.forEach(q=>{const k=sm(L(8),L(8)+.8,t)*(1-sm(L(8)+1.6,L(8)+3,t)),r=q.r*(1-sm(L(8)+.5,L(8)+3,t)),an=q.a+t*3;q.m.visible=k>.02;q.m.scale.setScalar(Math.max(.01,k));q.m.position.set(Math.cos(an)*r,1+q.y+Math.sin(an)*.8,Math.sin(an)*r*.5);q.m.rotation.set(an,an*.7,0)});
    const ph=back(L(8)+2.2,L(8)+3.2,t);show(big,t<cut1?ph:0);big.position.set(0,5.4+.15*Math.sin(t*1.5),0);big.rotation.y=.25*Math.sin((t-L(8))*.6);bigGl.material.opacity=.7*(1-sm(L(8)+3,L(8)+4.5,t));
    // 거실
    const tap=Math.max(sm(L(9)+.8,L(9)+1.2,t)*(1-sm(L(9)+1.3,L(9)+1.6,t)),sm(L(9)+1.7,L(9)+2,t)*(1-sm(L(9)+2.2,L(9)+2.6,t)));
    const sh=V(H-1.25,3.7,-.9),hp=V(mix(H+.1,H+1.1,tap),mix(3,2.7,tap),mix(.9,.85,tap));span(arm,sh,hp);hand.position.copy(hp);head.rotation.z=.05*Math.sin(t*2);
    const r=sm(L(9)+2.2,L(9)+4,t);show(p1,t>cut1&&t<cut2?back(L(9)+2.2,L(9)+3,t):0,mix(.7,1.1,r));p1.position.set(H+1.2+r*1.3,3.8+r*2.6+.15*Math.sin(t*2),.9+r*.6);p1.rotation.y=(1-r)*6.28-.2;
    // 창구
    const w=sm(cut2,L(10)+2.6,t);me.visible=t>=cut2;me.position.set(mix(W+12,W+3.2,w),w<.99?.3*Math.abs(Math.sin(t*5)):.4*Math.abs(Math.sin((t-L(10)-5)*5))*sm(L(10)+5,L(10)+5.2,t)*(1-sm(L(10)+6.4,L(10)+6.8,t)),1);
    const g=sm(L(10)+4,L(10)+5.3,t);show(p2,t>=cut2?back(L(10)+3.2,L(10)+3.8,t):0,mix(.8,1,g));p2.position.set(mix(W,W+1.7,g),mix(4.5,3.4,g)+Math.sin(g*Math.PI)*2,mix(-1.4,1.4,g));p2.rotation.y=(1-g)*.6;
  }}
export const cues=(L,X,DUR)=>[[1.3,'flap',.2],[1.9,'flap',.2],[2.5,'flap',.2],[2.6,'thud',.2,90,.4],...[...Array(11)].map((_,i)=>[1.8+i*.4,'pop',.12,620-i*25]),
  [L(1)+.2,'whoosh',.3,1.6,200,2000],[L(1)+1,'bell',.25,660,2],[L(1)+1.3,'bell',.18,880,2],[11,'whoosh',.2,2,300,1200],[L(2)+.3,'wind',.04,5,500,.6,1],
  [L(3)+.3,'pop',.25,420],[L(3)+1,'thud',.25,100,.3],[L(4)+.2,'pop',.25,500],[X(4)+.1,'rise',.2,L(5)+.6-X(4),200,900],[L(5)+.7,'bell',.3,780,1.6],[L(5)+.9,'thud',.25,70,.5],
  ...[0,1,2,3,4].map(i=>[L(6)+.2+i*.09,'pop',.14,700+i*70]),...[0,1,2].map(i=>[L(7)+1+i*.6,'thud',.25,110,.3]),
  [L(8)+.3,'whoosh',.25,2,300,1800],[L(8)+2.3,'pop',.35,400],[L(8)+2.8,'bell',.2,900,1],
  [L(9)+1.2,'beep',.12,900],[L(9)+2,'beep',.12,1100],[L(9)+2.4,'bell',.2,1000,1.4],[L(10)+.4,'tick',.15],[L(10)+3.2,'pop',.25,520],[L(10)+5.2,'bell',.25,820,1.6]];
