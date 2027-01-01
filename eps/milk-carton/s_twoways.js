// 줄: 0 다시 던져 봐 1 헹구고 눌러 봉투에 2 어디로 가나 3 화장지 쪽 4 거봐 5 억울해서 어째 6 베란다 넓다 7 댓글 8 한편 9 인사
import {sm,mix,path,back,clamp} from './lib.js';
export default function(K,L,X,DUR){const {T,R,S}=K;
  const V=(x,y,z)=>new T.Vector3(x,y,z);
  const glowStd=(c,r=.7,e=.22)=>K.std(c,r,{emissive:c,emissiveIntensity:e});
  const pop=(g,a,t,s=1)=>{const k=back(a,a+.5,t);g.visible=k>.01;g.scale.setScalar(s*Math.max(.01,k));};
  const outG=K.grp(0,0,0),verG=K.grp(200,0,0),roomG=K.grp(400,0,0);
  const into=(g,o)=>{g.add(o);return o};

  // ───── 밖: 공장 앞 두 갈래 길
  const gr=into(outG,K.ground(140,['#8a9a55','#98a45c','#7d8d4c'],30,'#8a9a55'));
  const road=(pts,w,y)=>{const c=new T.CatmullRomCurve3(pts.map(p=>V(p[0],0,p[1]))),v=[],ix=[];
    for(let i=0;i<=60;i++){const p=c.getPointAt(i/60),d=c.getTangentAt(i/60),nx=-d.z*w/2,nz=d.x*w/2;v.push(p.x-nx,y,p.z-nz,p.x+nx,y,p.z+nz);if(i<60){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();
    const m=K.add(g,K.std(0x8d7f78,.95,{side:T.DoubleSide}),0,0,0,outG);m.castShadow=false;return c};
  road([[0,16],[0,7],[0,-1.5]],4.4,.05);
  const rc=road([[0,-1],[4,-5],[8,-11],[11,-18],[13,-25]],4,.08);
  road([[0,-1],[-5,-6],[-11,-15],[-17,-28],[-22,-40]],4,.11);
  const fac=K.factory({x:-8,z:-92,ry:-Math.PI/2});outG.add(fac);fac.updateMatrixWorld(true);
  const tops=(fac.tops||[]).slice(0,3).map(p=>fac.localToWorld(V(p.x??p[0],p.y??p[1],p.z??p[2]??0)));
  const fsm=tops.map(()=>K.smoke(10,{color:0xf0d0c0}));
  K.round(46,i=>[(i%2?1:-1)*(27+R()*45),-70+R()*80,1.6+R()*1.8,0],[0x6f8a3c,0xb5792f,0x8c9a3a],outG);
  K.inst(new T.SphereGeometry(.16,8,6),glowStd(0xffd36a),160,(o,c,i)=>{const s=i%2?1:-1;o.position.set(s*(3+R()*18),.1,4+R()*8-(i%3?0:12));c.setRGB(1,.6+R()*.4,.3+R()*.4)},outG);
  // 작은 불빛
  K.cyl(1.5,1.8,.7,0x4a3a34,-22,0,-40,outG,12);const fire=K.fire();const fg=K.glow(0xff8a3a,6,-22,2,-40,outG,.5);
  // 두루마리
  const spiral=K.tex(256,256,(x,w,h)=>{x.fillStyle='#fffaf0';x.fillRect(0,0,w,h);x.strokeStyle='#d9cdb8';x.lineWidth=5;for(let r=34;r<126;r+=13){x.beginPath();x.arc(128,128,r,0,6.29);x.stroke()}});
  const mkRoll=(r,parent)=>{const g=K.grp(0,0,0,parent),sp=K.grp(0,0,0,g);
    const body=K.add(new T.CylinderGeometry(r,r,r*1.35,36,1,true),glowStd(0xfdf7ee,.85,.28),0,0,0,sp);body.rotation.z=Math.PI/2;
    for(const s of[-1,1]){const c=K.add(new T.CircleGeometry(r,36),new T.MeshStandardMaterial({map:spiral,emissive:0xffffff,emissiveMap:spiral,emissiveIntensity:.25}),s*r*.675,0,0,sp);c.rotation.y=s*Math.PI/2;
      const h=K.add(new T.CircleGeometry(r*.26,24),K.std(0x9a7450,.9),s*(r*.675+.02),0,0,sp);h.rotation.y=s*Math.PI/2}
    for(let i=0;i<10;i++){const a=i/10*6.283,d=K.add(new T.BoxGeometry(r*1.3,.05*r,.05*r),K.std(0xe6dccb,.9),0,Math.cos(a)*r,Math.sin(a)*r,sp);d.rotation.x=a}
    g.sp=sp;return g};
  const big=mkRoll(4.6,outG);big.position.set(16,4.6,-30);big.rotation.y=-1;
  K.glow(0xfff2d0,17,16,5,-32,outG,.45);
  // 우유팩
  const mkPack=parent=>{const g=K.grp(0,0,0,parent),w=glowStd(0xfdfbf4,.6,.3),b=glowStd(0x3f8fe0,.5,.25);
    K.box(1.3,2.1,1.3,w,0,0,0,g);K.box(1.33,.75,1.33,b,0,.35,0,g);
    const sh=new T.Shape();sh.moveTo(-.65,0);sh.lineTo(.65,0);sh.lineTo(0,.62);sh.closePath();const rg=new T.ExtrudeGeometry(sh,{depth:1.3,bevelEnabled:false});rg.translate(0,0,-.65);
    K.add(rg,w,0,2.1,0,g);K.box(.1,.3,1.3,b,0,2.66,0,g);
    const d=K.add(new T.CircleGeometry(.3,24),b,0,1.6,.67,g);d.scale.y=1.25;return g};
  const pack=mkPack(outG);
  K.rbox(2.6,.8,2.2,.15,glowStd(0x9fb4bd,.4,.15),0,0,2,outG);
  // 수도
  const metal=K.std(0xd5dde4,.25,{metalness:.6,emissive:0x45505a});
  K.cyl(.14,.18,5.2,metal,-1.7,0,1.4,outG,10);K.box(1.9,.22,.22,metal,-.8,5,1.4,outG);K.cyl(.18,.18,.45,metal,.05,4.65,1.4,outG,10);
  const stream=K.add(new T.CylinderGeometry(.13,.2,1,10),new T.MeshStandardMaterial({color:0x9fd8ff,emissive:0x3a88c0,transparent:true,opacity:.8}),0,4,1.6,outG);
  const dropG=new T.SphereGeometry(.09,8,6),dropM=glowStd(0xaee0ff,.2,.6);
  const drops=K.inst(dropG,dropM,40,(o,c)=>{c.setRGB(1,1,1)},outG),dr=[...Array(40)].map(()=>[R()*6.28,.5+R(),R()]);
  // 손
  const hand=K.grp(0,0,2,outG),skin=glowStd(0xf0bd8c,.7,.2);
  K.rbox(1.9,.5,1.5,.22,skin,0,0,0,hand);for(let i=0;i<4;i++)K.rbox(.38,.4,1.1,.18,skin,-.68+i*.45,.02,1.2,hand);
  K.rbox(.45,.4,.9,.18,skin,-1.15,0,.35,hand).rotation.y=-.6;K.cyl(.55,.65,3,skin,0,.3,-.4,hand,14);
  // 봉투
  const bag=K.grp(2.9,0,2.3,outG);
  const prof=[[0,0],[.95,0],[1.15,.5],[1.1,1.4],[1.2,2]].map(p=>new T.Vector2(p[0],p[1]));
  K.add(new T.LatheGeometry(prof,28),K.std(0x58b27a,.7,{side:T.DoubleSide,emissive:0x1f5a38,emissiveIntensity:.5}),0,0,0,bag);
  const sg=K.sign('종이팩',1.7,.75,'#fff8e6','#1f6b42',140);sg.position.set(0,1.05,1.18);bag.add(sg);
  for(let i=0;i<3;i++){const f=K.box(1.1,.14,1.3,glowStd([0xfdfbf4,0x8fbdf0,0xfdfbf4][i],.6),(i-1)*.25,1.55+i*.13,0,bag);f.rotation.set(.15*(i-1),i,.2*(i-1))}
  const inbag=mkPack(bag);
  // 트럭
  const truck=K.grp(0,0,0,outG),tm=glowStd(0x2f9e8f,.5,.25);
  K.box(4.6,.45,2.7,tm,-1.2,.85,0,truck);for(const z of[-1.3,1.3])K.box(4.6,.55,.14,tm,-1.2,1.3,z,truck);K.box(.14,.55,2.7,tm,-3.45,1.3,0,truck);
  K.rbox(2.2,2.3,2.7,.35,tm,2.35,.85,0,truck);K.box(.08,.9,2.2,glowStd(0xffe2a8,.2,.6),3.47,2,0,truck);
  const wheels=[];for(const x of[-2.5,-.7,2.4])for(const z of[-1.35,1.35]){const w=K.add(new T.CylinderGeometry(.65,.65,.45,16),K.std(0x22252c,.8),x,.65,z,truck);w.rotation.x=Math.PI/2;K.add(new T.BoxGeometry(.7,.47,.16),K.std(0xd5dde4,.5),0,0,0,w);wheels.push(w)}
  for(const z of[-.9,.9])K.glow(0xfff0c0,2,3.6,1.3,z,truck,.8);
  // 겹 벗기기, 펄프, 화장지
  const Q=V(5,0,-26);
  const big2=mkPack(outG);
  const films=[1,-1].map(s=>{const g=K.grp(Q.x,0,Q.z,outG);const m=new T.Mesh(new T.PlaneGeometry(3,5.6,8,14),new T.MeshStandardMaterial({color:0xbfeaff,emissive:0x4a90b0,transparent:true,opacity:.55,side:T.DoubleSide,depthWrite:false}));g.add(m);
    const p=m.geometry.attributes.position;g.base=Float32Array.from(p.array);g.m=m;g.s=s;return g});
  const pg=new T.IcosahedronGeometry(.55,1),pulp=K.inst(pg,glowStd(0xfffaf0,.95,.35),90,(o,c)=>{c.setRGB(1,1,1)},outG),pd=[...Array(90)].map(()=>[R()*6.28,R()*2-1,.4+R(),R()]);
  const newRoll=mkRoll(2.6,outG);
  const sheet=K.box(2.6,.08,1,glowStd(0xfffaf0,.9,.3),0,0,0,outG);
  const dots=[...Array(14)].map((_,i)=>K.add(new T.SphereGeometry(.18,10,8),new T.MeshBasicMaterial({color:0xffc27a}),0,0,0,outG));
  const obj=new T.Object3D();

  // ───── 베란다
  K.box(24,.4,11,glowStd(0xd9b98c,.8,.12),0,-.4,0,verG);
  for(let i=-11;i<=11;i+=2)K.box(.05,.02,11,0xb8976c,i,0,0,verG);
  K.box(24,1.2,.4,glowStd(0xf2e6d0),0,0,-4.6,verG);
  for(let i=-12;i<=12;i+=4)K.box(.22,6.6,.22,glowStd(0xf7f4ec),i,1.2,-4.6,verG);
  K.box(24,.25,.3,glowStd(0xf7f4ec),0,3,-4.6,verG);K.box(24,.4,.4,glowStd(0xf7f4ec),0,7.8,-4.6,verG);
  for(const x of[-12.2,12.2])K.box(.4,8.2,11,glowStd(0xf3e3c8),x,0,0,verG).castShadow=false;
  K.box(60,1,30,0x8fa66a,0,-14,-40,verG);
  for(let i=0;i<7;i++){const a=K.apt({w:10,d:8,floors:8+(i*3)%7,x:-48+i*16,z:-58-(i%2)*12,ry:0});a.position.y=-13;verG.add(a)}
  const lines=[-2.2,0].map((z,j)=>{const y=5.3+j*.5;for(const x of[-8,8])K.cyl(.1,.12,y,metal,x,0,z,verG,8);K.box(16,.05,.05,0x6a7078,0,y,z,verG);
    return [...Array(9)].map((_,i)=>{const g=K.grp(-7+i*1.75,y,z,verG);K.box(.16,.55,.2,glowStd([0xff6b5a,0xffc93a,0x4fb6e8,0x7ccf6a][(i+j)%4]),0,-.42,0,g);return g})});
  for(const [x,z,s] of[[-10,-3,1.2],[9.8,-2.8,1.5],[10.6,.2,.9]]){K.cyl(.7*s,.5*s,1*s,0xb5603a,x,0,z,verG,14);for(let i=0;i<6;i++)K.add(new T.IcosahedronGeometry(.55*s,1),glowStd(0x4f9a4a),x+Math.cos(i)*.4*s,1.4*s+(i%3)*.35*s,z+Math.sin(i*2)*.4*s,verG)}
  const chair=K.grp(2.4,0,.6,verG),wood=glowStd(0xa8673a,.6,.25);
  K.rbox(2,.25,1.6,.1,wood,0,.9,0,chair);for(const x of[-.85,.85])for(const z of[-.65,.65])K.box(.18,.9,.18,wood,x,0,z,chair);
  for(const x of[-.85,.85])K.box(.18,2,.18,wood,x,1.1,-.7,chair);K.rbox(2,.6,.2,.08,wood,0,2.5,-.7,chair);
  const sun=K.glow(0xffd98a,14,-6,7,-7,verG,.6);
  K.cyl(.7,.6,.9,wood,4.8,0,.8,verG,16);const cup=K.cyl(.32,.26,.5,glowStd(0xffffff),4.8,.9,.8,verG,14);

  // ───── 저녁 밥상
  K.box(22,.4,14,glowStd(0xd9a85e,.6,.12),0,-.4,0,roomG);
  const wall=glowStd(0xf3ddb4,.95,.34);
  K.box(22,10,.4,wall,0,0,-6,roomG).castShadow=false;for(const x of[-11,11])K.box(.4,10,14,wall,x,0,0,roomG).castShadow=false;
  K.box(22,.5,.2,0x8a5a34,0,0,-5.75,roomG);
  K.box(4.6,3.6,.2,0x6a4026,6,2.8,-5.75,roomG);K.box(4,3,.1,new T.MeshBasicMaterial({color:0xf08a5a}),6,3.1,-5.6,roomG);K.box(.14,3,.1,0x6a4026,6,3.1,-5.5,roomG);K.glow(0xffe0a0,2.2,6.9,5.2,-5.4,roomG,.8);
  K.box(4,2.4,1.6,glowStd(0x7a4a2c,.6),-7,0,-4.6,roomG);for(let i=0;i<3;i++)K.rbox(3.4,.5,1.4,.2,glowStd([0xd8452f,0x3f8f7a,0xe0a21c][i]),-7,2.4+i*.5,-4.6,roomG);
  K.glow(0xffdca0,8,0,7.8,-3,roomG,.55);
  const TX=.8;
  K.cyl(3,3,.25,glowStd(0x8a4a2a,.4),TX,1,0,roomG,40);for(let i=0;i<4;i++)K.cyl(.14,.12,1,0x6a3820,TX+Math.cos(i*1.57+.78)*2.2,0,Math.sin(i*1.57+.78)*2.2,roomG,8);
  const bowl=(x,z,r,c,inC,dome)=>{const g=K.grp(x,1.25,z,roomG);K.cyl(r,r*.65,r*.8,glowStd(c,.4),0,0,0,g,24);
    if(dome){const m=K.add(new T.SphereGeometry(r*.9,20,10,0,6.29,0,1.57),glowStd(inC,.9,.3),0,r*.8,0,g);m.scale.y=.75}else K.cyl(r*.88,r*.88,.04,glowStd(inC,.5,.3),0,r*.8,0,g,24);return g};
  bowl(TX-1.3,.9,.55,0xffffff,0xfffdf4,true);bowl(TX+1,1.1,.55,0xffffff,0xfffdf4,true);bowl(TX-.1,1.7,.55,0x6a4030,0xd89a3c);
  bowl(TX-1.8,-.6,.45,0xe8eef0,0xc8402c);bowl(TX+1.9,-.3,.45,0xe8eef0,0x4f8a3c);bowl(TX+.9,-1.5,.45,0xe8eef0,0xe8c04a);
  const pot=bowl(TX-.3,-.3,1.1,0x3a3a40,0xc8702c);for(let i=0;i<7;i++)K.rbox(.35,.25,.35,.07,glowStd(i%2?0xfff4dc:0x5aa04a),Math.cos(i*2.4)*.6,.86,Math.sin(i*2.4)*.6,pot);
  const steam=K.smoke(12,{color:0xffffff});
  const rr=mkRoll(1.2,roomG);
  const toss=mkPack(roomG);
  const bubbles=[[-2.4,5,-2,0xffffff],[1,6,-2.5,0xffe59a],[4.2,4.6,-1.5,0xbfe6ff]].map(([x,y,z,c])=>{const g=K.grp(x,y,z,roomG);K.rbox(2.6,1.5,.4,.5,glowStd(c,.8,.4),0,-.75,0,g);const tl=K.add(new T.ConeGeometry(.35,.7,8),glowStd(c,.8,.4),-.5,-1,0,g);tl.rotation.z=Math.PI;
    g.d=[-.65,0,.65].map(dx=>K.add(new T.SphereGeometry(.18,12,8),K.std(0x55606e),dx,0,.25,g));return g});
  const dry=K.grp(.3,0,-4.6,roomG);K.box(9,.07,.07,0x6a5040,0,5,0,dry);
  const dp=[...Array(5)].map((_,i)=>{const g=K.grp(-3.4+i*1.7,5,0,dry),p=mkPack(g);p.scale.set(.75,.75,.3);p.position.y=-2.15;K.box(.18,.5,.25,glowStd(0xff6b5a),0,-.3,.1,g);return g});

  // ───── 부부
  const mkP=(color,hat)=>{const g=K.grp(0,0,0),d=K.doll(hat?{color,hat,k:1.5}:{color,k:1.5});g.add(d);
    d.traverse(o=>{if(o.material&&o.material.emissive){o.material=o.material.clone();o.material.emissive.copy(o.material.color);o.material.emissiveIntensity=.25}});
    g.arm=[-1,1].map(s=>{const a=K.grp(s*.62,1.75,.05,g);K.cyl(.14,.16,1.05,glowStd(color),0,-1.05,0,a,10);K.add(new T.SphereGeometry(.22,12,10),glowStd(0xe8c090),0,-1.15,0,a);return a});return g};
  const wife=mkP(0xe0567a,false),man=mkP(0x3f77c9,true);

  const camO=[[0,-4.8,4,11,-1.6,2.4,2],[L(1),1,5.6,14,-.8,2,2],[X(1)+.3,1.5,6,15,.6,1.8,1],[L(2)+1.3,-2,12,21,3,1,-10],[L(3)+.8,-6,5,18,7,-.6,-20],[L(3)+3,2,6.5,-15,8,1.3,-26],[L(4)-1,1.5,6.2,-14.5,8,1.2,-26],[L(4)+.6,-6,5,18,7,-.6,-20],[22.5,-6.5,5.3,19,7,-.6,-20]];
  const camV=[[22.5,-5,4.6,16,-1,2.7,-1],[L(6),0,4.4,15,0,2.4,0],[31.2,3.5,4.2,11.5,.8,2.1,0]];
  const camR=[[31.2,-6,5,11.5,-2.6,.9,1],[L(7)+2.8,-3.5,5.5,12.5,-1.2,1.1,0],[L(7)+5.6,1.5,7,15.5,.8,2,-1],[L(8)+.8,-4,4.6,13,-1,1.8,-2.5],[X(8),-2,4.8,13.5,-.4,1.8,-2.5],[L(9)+1,2,10.5,10,.8,1.4,0],[L(9)+3.4,-2,6,12.5,-.8,1.9,.5],[DUR,-3,5.5,12,-1,2,.5]];

  return t=>{const sec=t<22.68?0:t<31.2?1:2,ox=sec*200;
    outG.visible=sec==0;verG.visible=sec==1;roomG.visible=sec==2;
    const fov=sec==0?mix(44,34,sm(L(2)+1.7,L(3)+.8,t)*(1-sm(L(3)+1,L(3)+3,t)*(1-sm(L(4)-1,L(4)+.6,t)))):44;
    const c=path([camO,camV,camR][sec],t);K.cam([c[0]+ox,c[1],c[2]],[c[3]+ox,c[4],c[5]],fov);
    K.env(sec==2?'dusk':'gold','dusk',sec==0?.45:0,70,340,sec==0?45:18,ox+(sec==0?4:0),0,sec==0?-12:0);
    K.hud('','',0);K.note('',0);
    // 부부
    const talk=who=>{for(let i=who;i<10;i+=2)if(t>L(i)&&t<X(i))return Math.abs(Math.sin((t-L(i))*6))*.22;return 0};
    const wv=sec==2?sm(L(9)+1.6,L(9)+2.2,t):0;
    [[wife,1],[man,0]].forEach(([g,w])=>g.arm.forEach((a,i)=>{const s=i?1:-1;a.rotation.z=s*mix(.3,2.5+.45*Math.sin(t*7+w),i==(w?0:1)||t>L(9)+3?wv:0)}));
    let wx=-3.4,wz=2.8,mx=-5.3,mz=2.4,my=0;
    if(sec==1){wx=-4.6;wz=1.6;const k=sm(L(6)+.8,L(6)+2.6,t);mx=mix(-2.4,2.4,k);mz=mix(1.8,.7,k);my=mix(0,1.1,sm(L(6)+2.5,L(6)+3,t))+Math.sin(k*Math.PI*4)**2*.15*(k<1)}
    if(sec==2){wx=-3.3;wz=2.2;mx=-5.2;mz=1.8}
    wife.position.set(ox+wx,talk(1),wz);man.position.set(ox+mx,my+talk(0),mz);

    // ── 밖
    const fl=sm(L(0),L(0)+.5,t)*(1-sm(L(1),L(1)+1,t));
    fire(t,-22,.7,-40,sec==0?1.7+fl*.9:.01,sec==0?1:0);fg.material.opacity=.4+.2*fl;
    fsm.forEach((s,i)=>s(t+i*2,tops[i].x,sec==0?tops[i].y:-60,tops[i].z,{rise:16,size:5,wind:6,a:sec==0?.7:0}));
    big.sp.rotation.x=t*.15;
    // 팩: 뚝 → 휘청 → 헹굼 → 꾹 → 쏙
    const press=sm(L(1)+1.9,L(1)+2.5,t),fly=sm(L(1)+3.1,L(1)+4,t);
    const drop=sm(.1,.8,t),bounce=t>.8?Math.abs(Math.sin((t-.8)*9))*Math.exp(-(t-.8)*4)*1.2:0;
    const swing=fl*sm(L(0)+1,L(0)+1.5,t)*Math.sin((t-L(0)-1)*5);
    pack.position.set(mix(0,2.9,fly)-Math.max(0,swing)*.6,mix(.8+mix(9,0,drop*drop)+bounce,2,fly)+Math.sin(fly*Math.PI)*2.6,mix(2,2.3,fly));
    pack.rotation.set(0,(1-drop)*6+.25*(1-press),swing*.3+Math.sin(t*18)*.06*sm(L(1),L(1)+.3,t)*(1-sm(L(1)+1.5,L(1)+1.8,t)));
    pack.scale.set(1.1*(1+.15*press)*(1-.25*fly),1.1*mix(1,.13,press),1.1*(1+.15*press)*(1-.25*fly));pack.visible=fly<.99;
    const wat=sm(L(1),L(1)+.25,t)*(1-sm(L(1)+1.5,L(1)+1.75,t));
    stream.visible=wat>.01;stream.scale.set(wat,1.2,wat);stream.position.set(.05,4.05,1.45);
    dr.forEach((d,i)=>{const p=(t*1.8+d[2])%1;obj.position.set(Math.cos(d[0])*p*1.8*d[1],3.6+p*1.6-p*p*4,1.7+Math.sin(d[0])*p*1.5);obj.scale.setScalar(Math.max(.001,wat*(1-p*.6)));obj.updateMatrix();drops.setMatrixAt(i,obj.matrix)});drops.instanceMatrix.needsUpdate=true;
    const hin=sm(L(1)+1.4,L(1)+1.9,t),hout=sm(L(1)+2.8,L(1)+3.3,t);hand.visible=hin>0&&hout<1;
    hand.position.set(hout*3,mix(8,.8+2.9*mix(1,.13,press),hin)+hout*5,2);
    dots.forEach((d,i)=>{const k=(i+.5)/14;d.visible=fl>.05&&k<sm(L(0)+.4,L(0)+1.6,t);d.position.set(mix(0,-22,k),mix(3.6,2,k)+Math.sin(k*Math.PI)*9,mix(2,-40,k));d.scale.setScalar(1+.5*Math.max(0,Math.sin(t*8-i*.7)))});
    // 봉투와 트럭
    const run=sm(L(2)+1.7,L(3)+3,t),u=mix(.14,.66,run),p=rc.getPointAt(u),d=rc.getTangentAt(u),ry=Math.atan2(-d.z,d.x);
    truck.position.copy(p);truck.position.y=Math.abs(Math.sin(t*11))*.05*(run>0&&run<1);truck.rotation.y=ry;wheels.forEach(w=>w.rotation.y=-run*50);
    const load=sm(L(2)+.2,L(2)+1.4,t),bx=p.x-1.4*Math.cos(ry),bz=p.z+1.4*Math.sin(ry);
    bag.position.set(mix(2.9,bx,load),mix(0,1.3,load)+Math.sin(load*Math.PI)*4,mix(2.3,bz,load));
    const jig=Math.sin(clamp((t-L(1)-4)*9,0,9.42))*.14;bag.scale.set(1+jig,1-jig,1+jig);
    inbag.visible=fly>=.99;inbag.position.set(0,1.75,0);inbag.scale.set(.85,.15,.85);inbag.rotation.set(.1,.4,.12);
    // 벗기기 → 펄프 → 화장지
    const T0=L(3)+2.7;
    const out=sm(T0,T0+.8,t),gone=sm(T0+2.1,T0+2.7,t);
    big2.visible=out>0&&gone<1;big2.position.set(mix(bx,Q.x,out),mix(2,.3,out)+Math.sin(out*Math.PI)*4,mix(bz,Q.z,out));big2.scale.setScalar(Math.max(.01,mix(.6,1.5,out)*(1-gone)));big2.rotation.y=(1-out)*5;
    const peel=sm(T0+.9,T0+2.3,t);
    films.forEach(g=>{g.visible=t>T0+.85&&peel<1;const a=g.m.geometry.attributes.position;
      for(let i=0;i<a.count;i++){const x=g.base[i*3],y=g.base[i*3+1],h=(y+2.8)/5.6,b=clamp(peel*2-(1-h),0,1);a.setXYZ(i,x+Math.sin(y*2+t*8)*.25*b,y-b*b*1.2,g.s*(b*2.4+Math.sin(x*2+t*7)*.2*b))}
      a.needsUpdate=true;g.m.geometry.computeVertexNormals();const fa=clamp(peel*2-1,0,1);g.scale.setScalar(.75);g.position.set(Q.x-fa*2.6*(g.s>0?1:-.6),2.4+fa*1.4,Q.z+g.s*1.1);g.m.rotation.z=fa*g.s*1.5});
    const burst=sm(T0+1.9,T0+2.8,t),wind=sm(T0+3.2,T0+5.4,t);
    const rad=mix(.25,1,wind),RX=Q.x+3.4,RZ=Q.z+1;
    pd.forEach((q,i)=>{const gather=clamp(wind*1.8-q[3]*.8,0,1),r=burst*q[2]*1.2;
      obj.position.set(mix(Q.x+Math.cos(q[0]+t*.4)*r,RX,gather),mix(1.9+q[1]*r*.8+Math.sin(t*2+i)*.1,.5,gather),mix(Q.z+Math.sin(q[0]+t*.4)*r*.7,RZ,gather));
      obj.scale.setScalar(Math.max(.001,back(T0+1.9+q[3]*.3,T0+2.5+q[3]*.3,t)*(1-sm(.7,1,gather))*(.35+q[2]*.35)));obj.updateMatrix();pulp.setMatrixAt(i,obj.matrix)});pulp.instanceMatrix.needsUpdate=true;
    newRoll.visible=t>T0+3.1;const hop=Math.abs(Math.sin(clamp((t-T0-5.4)*5,0,9.42)))*.9;
    newRoll.position.set(RX,1.82*rad+hop,RZ);newRoll.scale.setScalar(.7*rad);newRoll.rotation.y=-1.1;newRoll.sp.rotation.x=wind*18;
    sheet.visible=wind>.02&&wind<.97;sheet.position.set((Q.x+RX)/2,.25,RZ);sheet.rotation.y=Math.PI/2;sheet.scale.set(.5,1,3.4);
    K.lab('f','태우는 곳',-22,7,-40,sec==0?sm(L(2),L(2)+.4,t)*(1-sm(L(2)+1.4,L(2)+1.9,t)):0);
    K.lab('r','화장지 되는 곳',16,11,-30,sec==0?sm(L(2)+.4,L(2)+.8,t)*(1-sm(L(3)+.3,L(3)+.7,t)):0);

    // ── 베란다
    lines.forEach((ln,j)=>ln.forEach((g,i)=>{g.rotation.z=.22*Math.sin(t*2.2+i*.7+j);pop(g,22.6+i*.07+j*.2,t)}));
    pop(chair,L(6)+.1,t);chair.position.y=(1-sm(L(6)+.1,L(6)+.7,t))*3;
    pop(cup,L(6)+3.3,t);sun.material.opacity=.45+.2*Math.sin(t*1.4)+.3*sm(L(6)+3,L(6)+3.5,t);

    // ── 밥상
    const rk=sm(31.3,32,t);rr.position.set(400*0+5.4,1.2+(1-rk)*4+Math.abs(Math.sin(clamp((t-32)*6,0,9.42)))*.5*Math.exp(-Math.max(0,t-32)),1.2);
    rr.rotation.set(0,-1.1,wv*Math.sin(t*5)*.08);
    const tk=sm(L(7)+3,L(7)+4.6,t);toss.visible=tk>0&&tk<1;toss.position.set(mix(-3,9,tk),2.5+Math.sin(tk*Math.PI)*4.5,mix(2,-3,tk));toss.rotation.set(tk*7,tk*4,tk*9);toss.scale.setScalar(.8);
    bubbles.forEach((g,i)=>{const a=L(7)+4.8+i*.4,k=back(a,a+.5,t)*(1-sm(L(8)-.3,L(8),t));g.visible=k>.01;g.scale.setScalar(Math.max(.01,k));g.position.y=[5,5.8,4.5][i]+Math.sin(t*2+i)*.2;g.d.forEach((q,j)=>q.position.y=Math.max(0,Math.sin(t*6-j))*.22)});
    const dk=back(L(8),L(8)+.6,t)*(1-sm(L(9)-.3,L(9),t));dry.visible=dk>.01;dry.scale.set(1,Math.max(.01,dk),1);dp.forEach((g,i)=>g.rotation.z=.16*Math.sin(t*3+i));
    pop(pot,L(9)+.1,t);
    steam(t,sec==2?400+TX-.3:0,sec==2?2.3:-60,-.3,{rise:sec==2?3.4:1,size:.9+.5*sm(L(9),L(9)+1,t),wind:.3,spread:.5,a:sec==2?.25+.3*sm(L(9),L(9)+.8,t):0});
  };
}
export const cues=(L,X,DUR)=>[[.75,'thud',.25,120,.3],[L(0)+.4,'rise',.1,1.2,200,500],[L(0)+1.2,'whoosh',.15,.5,300,900],
  [L(1)+.1,'drip',.2,700],[L(1)+.4,'drip',.18,820],[L(1)+.8,'drip',.2,640],[L(1)+1.2,'drip',.16,760],[L(1)+2.3,'thud',.35,90,.3],[L(1)+3.1,'whoosh',.18,.6,400,1200],[L(1)+4,'pop',.3,420],
  [L(2)+.3,'whoosh',.2,.8,300,900],[L(2)+1.4,'thud',.25,100,.3],[L(2)+1.8,'horn',.15,240,.5],
  [L(3)+2.7,'pop',.25,500],[L(3)+3.6,'flap',.25],[L(3)+4.1,'flap',.2],[L(3)+4.6,'pop',.2,300],[L(3)+4.9,'pop',.18,380],[L(3)+5.9,'rise',.12,2,250,800],[L(3)+8.1,'bell',.2,660,1.2],
  [22.6,'whoosh',.12,.6,400,1000],[L(6)+.7,'thud',.25,140,.3],[L(6)+3.3,'pop',.2,600],
  [32,'thud',.2,160,.3],[L(7)+3,'whoosh',.2,.9,300,1100],[L(7)+4.8,'pop',.2,500],[L(7)+5.2,'pop',.2,580],[L(7)+5.6,'pop',.2,660],[L(8),'pop',.25,440],[L(9)+.2,'pop',.25,360],[L(9)+2,'bell',.15,520,1.6],[L(9)+3.6,'bell',.12,780,1.8]];
