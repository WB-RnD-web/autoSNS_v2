import {sm,mix,path,back,clamp} from './lib.js';
export default function(K,L,X,DUR){const {T,R,S,C}=K;
  K.ground(900,['#4a4652','#534e5a','#45414d'],50,'#4a4652');
  const NAVY=0x22366e,A=K.grp(),B=K.grp(),G=K.grp(),W=K.grp(),Y=K.grp();
  const glowM=c=>new T.MeshBasicMaterial({color:c});
  const capM=K.std(0x1b2a5c,.5,{emissive:0x14245a,emissiveIntensity:.6});
  const cap=(g,y)=>{K.cyl(.27,.31,.2,capM,0,y,0,g,16);K.cyl(.33,.33,.05,capM,.1,y,0,g,16);K.box(.06,.07,.14,0xf2c84b,.29,y+.06,0,g)};
  const hero=(p,x,y,z,k=1)=>{const g=K.grp(x,y,z,p);g.add(K.doll({color:NAVY}));cap(g,1.68);g.scale.setScalar(k);return g};

  // 버스
  const bus=(p)=>{const g=K.grp(0,0,0,p);
    const lo=K.std(0x2f9470,.45,{transparent:true,emissive:0x0f3a2a,emissiveIntensity:.5}),up=K.std(0xf3e7c6,.55,{transparent:true,emissive:0x4a4232,emissiveIntensity:.5}),roof=K.std(0xf3e7c6,.55,{transparent:true,emissive:0x4a4232,emissiveIntensity:.4});
    const far=K.std(0x2f9470,.5,{emissive:0x0f3a2a,emissiveIntensity:.5}),dk=K.std(0x2a2c33,.7);
    K.box(12,.3,3.2,dk,0,.75,0,g);
    for(const [x,w] of [[-1.95,8.1],[4.95,2.1]]){K.box(w,.95,.12,lo,x,1,1.62,g);K.box(w,.16,.14,up,x,1.95,1.63,g)}
    K.box(12,.95,.12,far,0,1,-1.62,g);
    for(const x of[-5.93,-3.9,-1.9,.1,2.03,3.97,5.93]){K.box(.16,1.55,.14,up,x,1.95,1.62,g);K.box(.16,1.55,.14,up,x,1.95,-1.62,g)}
    K.box(12,.3,.14,up,0,3.2,1.62,g);K.box(12,.3,.14,far,0,3.2,-1.62,g);
    K.rbox(12.3,.38,3.45,.16,roof,0,3.48,0,g);
    K.box(.14,1.2,3.2,lo,6,.8,0,g);K.box(.14,1.2,3.2,far,-6,.8,0,g);
    for(const z of[-1.55,0,1.55]){K.box(.14,1.5,.12,up,6,2,z,g);K.box(.14,1.5,.12,up,-6,2,z,g)}
    K.box(1.8,.14,.7,dk,3,.55,1.75,g);
    const door=K.grp(3,0,1.72,g);const dm=K.std(0xd9a441,.5,{emissive:0x5a3d0a,emissiveIntensity:.6});
    for(const x of[-.86,0,.86])K.box(.12,2.45,.1,dm,x,.8,0,door);for(const y of[.8,1.9,3.13])K.box(1.82,.12,.1,dm,0,y,0,door);K.box(1.8,1.1,.06,dm,0,.8,0,door);
    const wheels=[];for(const x of[-4,4.6])for(const z of[-1.55,1.55]){const w=K.grp(x,.7,z,g);const a=K.cyl(.7,.7,.45,0x17181c,0,-.225,0,w,20);a.rotation.x=Math.PI/2;a.position.set(0,0,0);K.box(.7,.14,.5,0xc9ced6,0,-.07,0,w);wheels.push(w)}
    const hl=[-1.1,1.1].map(z=>{K.box(.12,.3,.4,glowM(0xfff1c0),6.08,1.25,z,g);return K.glow(0xfff0c0,3,6.3,1.4,z,g,.9)});
    K.box(.1,.25,.35,glowM(0xff4030),-6.08,1.3,1.2,g);
    return {g,door,wheels,hl,mats:[lo,up],roof}};

  // ── 거리
  K.box(500,.05,13,K.std(0x333844,.6),0,0,0,A);K.box(500,.3,5,0x77727a,0,0,-9,A);K.box(500,.3,4,0x77727a,0,0,8.5,A);
  const loop=[],LEN=240,put=(g,x)=>{loop.push([g,x]);return g};
  for(let i=0;i<30;i++){put(K.box(4,.03,.22,0xffe39a,0,.05,-3.6,A),i*8)}
  const EM=[0,1,2].map(()=>K.tex(128,256,(x,w,h)=>{x.fillStyle='#000';x.fillRect(0,0,w,h);for(let j=0;j<14;j++)for(let i=0;i<6;i++)if(R()<.5){x.fillStyle=['#ffd98a','#ffeabc','#ffc870'][(R()*3)|0];x.fillRect(i*21+5,j*18+5,12,11)}}));
  const names=['국밥','약국','다방','분식','철물','미용실','양복점','문구'],scol=['#c8432f','#1f7a55','#8a4aa0','#2766a8','#c26a18','#2a8478','#7a4a2c','#b83a58'];
  for(let i=0;i<22;i++){const h=8+R()*12,g=K.grp(0,0,-17,A);K.box(9.8,h,8,new T.MeshStandardMaterial({color:[0x8a5f55,0x6f6478,0x9a7a5c,0x58687a][i%4],roughness:.9,emissive:0xffffff,emissiveMap:EM[i%3],emissiveIntensity:.9}),0,0,0,g);
    const s=K.sign(names[i%8],7.5,1.6,scol[i%8],'#fff',160);s.position.set(0,3.6,4.15);g.add(s);K.box(8,2.4,.2,glowM(0xffd493),0,.3,4.05,g);put(g,i*(LEN/22))
    const b=K.grp(0,0,-32,A);K.box(9,16+R()*16,7,new T.MeshStandardMaterial({color:0x554e6a,emissive:0xffffff,emissiveMap:EM[(i+1)%3],emissiveIntensity:.7}),0,0,0,b);put(b,i*(LEN/22)+5)}
  for(let i=0;i<12;i++){const g=K.grp(0,0,-7,A);K.cyl(.1,.14,6,0x2c3038,0,0,0,g,8);K.box(.5,.2,.9,glowM(0xffe3a0),0,6,.3,g);K.glow(0xffbe60,4.5,0,6,.3,g,.7);put(g,i*20+3)}
  const b=bus(A);
  // 손님(몸, 머리)
  const N=36,cols=[0xc9574a,0xd99a3a,0x8a6a9e,0x5f8f5a,0xb0784e,0xd87890,0x8a8f98,0xcdbb8a];
  const bodies=K.inst(new T.CapsuleGeometry(.28,.66,4,10),K.std(0xffffff,.7,{emissive:0x332820,emissiveIntensity:.5}),N,(o,c,i)=>{c.set(cols[(i*5)%8])},b.g);
  const heads=K.inst(new T.SphereGeometry(.26,12,10),K.std(0xe8bd8a,.7,{emissive:0x4a3018,emissiveIntensity:.5}),N,()=>{},b.g);
  bodies.frustumCulled=heads.frustumCulled=false;
  const P=[...Array(N)].map((_,i)=>{const a=i<33?[-5.3+(i/3|0)*.87+R()*.15,[-.95,0,.95][i%3]]:[2.45+(i-33)*.55,1.48];
    const e=i<33?[-5.45+(i/3|0)*.6,[-1.1,-.3,.5][i%3]]:[1.05,[-1.1,-.3,.5][i-33]];return {a,e,h:.9+R()*.18}});
  // 운전석
  const drv=K.grp(5.1,1.05,-.35,b.g);drv.add(K.doll({color:0x6b6f78}));cap(drv,1.68);
  const wheel=K.grp(5.6,2.15,-.35,b.g);wheel.rotation.z=.55;const rim=K.grp(0,0,0,wheel);const tor=K.add(new T.TorusGeometry(.46,.08,8,24),K.std(0x17181c,.5),0,0,0,rim);tor.rotation.y=Math.PI/2;K.box(.08,.08,.9,0xf2c84b,0,-.04,0,rim);
  // 감색 안내양
  const me=hero(b.g,3,.7,1.95,1.12);
  const arms=[-1,1].map(s=>{const a=K.box(.72,.15,.15,NAVY,s*.55,1.08,0,me);K.add(new T.SphereGeometry(.11,8,8),K.std(0xe8bd8a,.7),s*.94,1.15,0,me);a.rotation.z=s*.12;return a});
  const ring=[0,1,2,3].map(()=>K.add(new T.TorusGeometry(1,.07,8,32),new T.MeshBasicMaterial({color:0xfff2a8,transparent:true,depthWrite:false}),1.6,2,2,b.g));
  const gap=K.glow(0xffe9a0,3.6,3,2,1.2,b.g,0);
  const patch=K.add(new T.BoxGeometry(2,.04,2.4),new T.MeshBasicMaterial({color:0xffe45a,transparent:true,opacity:0,depthWrite:false}),3,1.09,.4,b.g);
  const dust=[...Array(14)].map((_,i)=>K.add(new T.SphereGeometry(.2,8,6),new T.MeshBasicMaterial({color:0xe8d8bc,transparent:true,depthWrite:false}),3,1,2,b.g));
  // 쌀자루
  const sack=K.grp(-3.8,0,5,A);
  const NG=700,GP=[...Array(NG)].map((_,i)=>{const a=(R()-.5)*3.3,r=.7+R()*.35;return [Math.sin(a)*r,(i/NG)*2.9+.15,Math.cos(a)*r]});
  const core=K.cyl(.9,.9,1,K.std(0xf3e8c8,.8,{emissive:0x6a5c3c,emissiveIntensity:.5}),0,.1,0,sack,24);
  const rice=K.inst(new T.SphereGeometry(.14,7,5),K.std(0xfff6dc,.6,{emissive:0x8a7c55,emissiveIntensity:.5}),NG,()=>{},sack);rice.frustumCulled=false;
  const weave=K.tex(128,128,(x,w,h)=>{x.fillStyle='#e2cb98';x.fillRect(0,0,w,h);x.fillStyle='#b99c66';for(let i=0;i<w;i+=8){x.fillRect(i,0,2,h);x.fillRect(0,i,w,2)}},6,3);
  const burlap=K.std(0xffffff,.95,{map:weave,side:T.DoubleSide,emissive:0x2e2410,emissiveIntensity:.6});
  const prof=[[.95,0],[1.3,.3],[1.28,1.6],[1.2,3],[1.24,3.6]].map(p=>new T.Vector2(p[0],p[1]));
  K.add(new T.LatheGeometry(prof,24,Math.PI*.55,Math.PI*.9),burlap,0,0,0,sack);
  K.add(new T.LatheGeometry(prof.slice(0,2),24),burlap,0,0,0,sack);
  const rimS=K.add(new T.TorusGeometry(1.26,.24,10,32),burlap,0,3.6,0,sack);rimS.rotation.x=Math.PI/2;
  const word=K.sign('쌀',1.2,1.2,'#e2cb98','#3a1d06',128);word.position.set(0,.75,1.34);sack.add(word);

  // ── 내려다본 도시
  const road=K.std(0x2a2e3a,.8);
  for(const x of[-80,-48,48,80])K.box(9,.2,240,road,x,0,0,B);for(const z of[-78,-46,46,78])K.box(260,.24,9,road,0,0,z,B);
  const spots=[];for(let x=-120;x<=120;x+=9)for(let z=-110;z<=100;z+=9){if([-80,-48,48,80].some(v=>Math.abs(x-v)<8)||[-78,-46,46,78].some(v=>Math.abs(z-v)<8)||Math.hypot(x,z)<43)continue;spots.push([x,z,3+R()*9])}
  K.inst(new T.BoxGeometry(6.4,1,6.4),new T.MeshStandardMaterial({color:0xffffff,emissive:0x2a2030}),spots.length,(o,c,i)=>{const [x,z,h]=spots[i];o.position.set(x,h/2,z);o.scale.set(1,h,1);c.set([0x8a6a6a,0x6a6a8a,0x9a8466,0x5a7480][i%4])},B);
  K.inst(new T.BoxGeometry(2,.2,2),glowM(0xffd58a),spots.length,(o,c,i)=>{const [x,z,h]=spots[i];o.position.set(x+1,h+.1,z)},B);
  const mini=[...Array(32)].map((_,i)=>{const g=K.grp(0,0,0,B);K.box(9,1.6,3.4,0x2f9470,0,.5,0,g);K.box(8.6,1,3.5,glowM(0xffdf90),0,2.1,0,g);K.box(9.2,.5,3.6,0xf3e7c6,0,3.1,0,g);
    const m=K.grp(1.5,0,2.4,g);K.cyl(.6,.8,3.2,NAVY,0,0,0,m,10);K.cyl(1.2,1.3,.9,glowM(0x3f66e0),0,3.4,0,m,14);K.glow(0x6a90ff,5,0,4,0,m,.6);K.glow(0xffd070,8,5,1.5,0,g,.8);return g});
  K.cyl(20,20,.5,0x4f9a58,0,0,0,B,48);K.box(14,.1,20,0x66b56a,0,.5,0,B);
  for(let i=0;i<6;i++){const q=K.add(new T.TorusGeometry(21+i*3,1.5,6,64),K.std(i%2?0xd9d4c8:0xc4beb2,.9),0,.6+i*1.1,0,B);q.rotation.x=Math.PI/2}
  const CN=3200,crowd=K.inst(new T.CylinderGeometry(.55,.65,.8,7),new T.MeshStandardMaterial({color:0x2a4296,emissive:0x121f5e}),CN,(o)=>{const i=(R()*6)|0,a=R()*6.283,r=21+i*3+(R()-.5)*1.6;o.position.set(Math.cos(a)*r,2.4+i*1.1,Math.sin(a)*r)},B);

  // ── 차고
  K.box(90,30,1,0x4a4d5a,0,0,-9,G);for(let x=-20;x<=20;x+=8)K.box(.6,14,.6,0x343743,x,0,-8.3,G);K.box(44,.6,1,0x343743,0,9,-8,G);
  const b2=bus(G);b2.door.position.x=4.8;
  K.box(6.6,.35,5,0x8a5a34,4.6,2.05,3,G);for(const x of[1.6,7.6])for(const z of[.8,5.2])K.box(.3,2.1,.3,0x5f3d22,x,0,z,G);
  K.cyl(.03,.03,5,0x222222,4.6,7.6,2.5,G,6);K.cyl(.3,1.1,.8,0x2f6b55,4.6,7,2.5,G,16);const lg=K.glow(0xffd48a,4,4.6,6.9,2.5,G,.9);
  const me2=hero(G,9,0,2.6,2.4);me2.rotation.y=Math.PI;
  const arm2=K.box(2,.34,.34,NAVY,7.8,3.1,2.9,G);arm2.rotation.z=-.5;
  const bag=K.grp(6.8,3.9,2.9,G);const bagM=K.std(0x8a5f36,.8,{emissive:0x2a1a0a});
  K.add(new T.SphereGeometry(.7,16,12),bagM,0,0,0,bag);K.cyl(.4,.22,.5,bagM,0,.6,0,bag,12);K.cyl(.27,.27,.12,0xf2c84b,0,.6,0,bag,12);
  const pile=K.pile(110,{what:'coin',rad:2.4,h:1.5});

  // ── 그림자 벽
  const wallT=K.tex(512,256,(x,w,h)=>{const q=x.createRadialGradient(w*.55,h*.55,10,w*.55,h*.55,w*.55);q.addColorStop(0,'#f2c27a');q.addColorStop(.6,'#a8764c');q.addColorStop(1,'#33283a');x.fillStyle=q;x.fillRect(0,0,w,h)});
  K.add(new T.BoxGeometry(44,20,1),new T.MeshBasicMaterial({map:wallT}),0,8,-.5,W);K.box(44,.5,5,0x3a2a24,0,0,2,W);
  const sm2=new T.MeshBasicMaterial({color:0x1d1420,transparent:true,opacity:.82});
  const shape=new T.Shape();shape.moveTo(-.95,0);shape.lineTo(.95,0);shape.lineTo(.62,3.4);shape.quadraticCurveTo(0,4.3,-.62,3.4);shape.closePath();
  const shad=[...Array(6)].map((_,i)=>{const g=K.grp(0,.5,.05+i*.004,W);K.add(new T.ShapeGeometry(shape),sm2,0,0,0,g);const hd=K.grp(0,4.5,0,g);K.add(new T.CircleGeometry(.72,24),sm2,0,0,0,hd);
    K.add(new T.PlaneGeometry(1.25,.5),sm2,0,.72,.001,hd);K.add(new T.PlaneGeometry(.6,.16),sm2,.8,.52,.002,hd);g.hd=hd;return g});

  // ── 눈 오는 마당
  K.cyl(120,120,.06,K.std(0xdfe8f5,.9,{emissive:0x26304a}),0,0,0,Y,48);
  K.box(16,8,5,0x4c5266,0,0,-14,Y);K.box(17,.6,6,0xeef3fb,0,8,-14,Y);K.box(5,5.4,.2,glowM(0xffcf80),0,0,-11.4,Y);K.glow(0xffc070,11,0,3,-11,Y,.55);
  for(const [x,z] of[[-17,-9],[17,-11],[-25,-24],[24,-27],[-12,-30],[13,-32]]){const h=K.house({w:8,d:6,h:4,rh:2.4,wall:0x8a7a70,roof:0xe8eef8,x,z});h.wm.emissiveIntensity=.8;Y.add(h)}
  K.pine(16,i=>[(i%2?1:-1)*(14+R()*22),-18-R()*22,6+R()*4,0],0x2c4a48,Y);
  const me3=hero(Y,0,0,-9,1.9);me3.rotation.y=-Math.PI/2;
  const lan=[...Array(18)].map((_,i)=>{const s=i%2?1:-1,z=-9+(i/2|0)*1.5,g=K.grp(s*3.6,0,z,Y);K.cyl(.07,.09,1.1,0x2a2e3a,0,0,0,g,6);const m=K.box(.45,.55,.45,new T.MeshStandardMaterial({color:0x666666,emissive:0xffb448}),0,1.1,0,g);return {m,l:K.glow(0xffbe58,3,0,1.4,0,g,0)}});
  const prints=[...Array(20)].map((_,i)=>K.cyl(.22,.22,.03,0x8c9ab8,i%2?.35:-.35,.07,-10+i*.65,Y,10));
  const snow=K.fall(700,[50,22,40],new T.SphereGeometry(.07,5,4),glowM(0xffffff));

  const l1=new T.PointLight(0xffc47a,0,30,1.4),l2=new T.PointLight(0xffd9a0,0,40,1.3);S.add(l1,l2);
  const o=new T.Object3D();
  const set=(m,i,x,y,z,sy=1)=>{o.position.set(x,y,z);o.scale.set(1,sy,1);o.updateMatrix();m.setMatrixAt(i,o.matrix)};
  const ramp=(t,a)=>{const u=Math.max(0,t-a);return u<2?u*u/4:u-1};
  const camA=[[0,13,5,19,0,2.2,0],[L(0)+2.6,6,3.2,11.5,2.3,2,0],[X(0),4.5,3,10.5,2.4,2,0],[L(1)+1.2,2,6,16,0,1.8,0],[X(1),-3,5,14,0,2,0],[L(2)+1.6,9,3.8,6.5,4.8,2.3,0],[L(2)+4,12,4,13,1.5,2,0],[L(3),1,15,9,-.5,1,0],[X(3)-.5,4,11,8,1,1.2,0],[L(4)+.6,3.8,2.8,8,3,2,0],[X(4),6.5,3.6,11,2.4,2,0],[L(5)+.8,-2,5,18,-2,2,1],[X(5),-5.5,4.4,16,-2.8,2.2,2],[L(6),-6,6,18,-2,2,1]];
  const camB=[[L(6)-.4,-70,26,92,-48,0,40],[L(6)+3.6,-15,120,135,0,0,0],[L(6)+5.8,0,75,82,0,2,0],[L(7),12,58,62,0,3,0]];
  const camG=[[L(7)-.4,7,6,20,-3,2.2,-2],[L(7)+2.4,3,5.5,21,0,2.2,-1],[L(7)+4,5,8,16,4.8,2.9,2.5],[L(8),6.5,6.6,13,5,3,2.8]];
  const camW=[[L(8)-.4,-4,4.5,21,-2,4,0],[L(9),2.5,4.6,16,1,4,0]];
  const camY=[[L(9)-.5,2,4,14,0,2.6,-6],[L(9)+3.5,8,7,17,0,1.6,-2],[L(9)+6,3,9,20,0,1.6,-3],[DUR,0,10,21,0,1.2,-4]];
  const tB=L(6)-.4,tG=L(7)-.4,tW=L(8)-.4,tY=L(9)-.5;

  return t=>{
    const sc=t<tB?0:t<tG?1:t<tW?2:t<tY?3:4;[A,B,G,W,Y].forEach((g,i)=>g.visible=i==sc);
    const c=path([camA,camB,camG,camW,camY][sc],t);K.cam(c.slice(0,3),c.slice(3,6),44);
    if(sc==0)K.env('dusk','dusk',0,60,260,34,0,0,0);else if(sc==1)K.env('dusk','night',sm(tB,L(6)+5,t),180,600,160,0,0,0);else K.env('night','night',0,60,250,34,0,0,0);
    K.hud(t<tG?'저녁 7시':t<tY?'밤 11시 반':'밤 12시 반','',1);K.note('',0);

    // 거리
    const a1=L(1)+1.2,a2=L(5)-1.6,u=clamp(1-t/3,0,1),dist=-14*u*u+3*(ramp(t,a1)-ramp(t,a2));
    loop.forEach(([g,x])=>{g.position.x=(((x-dist+120)%LEN)+LEN)%LEN-120});
    b.wheels.forEach(w=>w.rotation.z=-dist/.7);
    const slow=sm(L(1),L(1)+1,t),xr=slow*(1-.0*t);
    b.mats.forEach(m=>{m.opacity=1-.86*xr;m.depthWrite=m.opacity>.95});b.roof.opacity=1-.95*xr;b.roof.depthWrite=b.roof.opacity>.95;
    const steer=sm(L(2)+1.4,L(2)+2.4,t)*(1-sm(L(4)-.6,L(4)+.4,t));
    rim.rotation.x=-1.9*steer;
    const lean=back(L(2)+2.6,L(2)+3.8,t)*(1-sm(L(4)-.8,L(4)+.2,t));
    const drop=L(5)+2.7,q=t-drop,jolt=q>0?Math.exp(-q*4)*Math.sin(q*18):0;
    b.g.rotation.x=-.13*lean;b.g.rotation.y=-.05*lean;b.g.position.y=Math.sin(t*9)*.015*sm(a1,a1+1,t)*(1-sm(a2,a2+2,t))-.08*jolt;
    const settle=sm(drop,drop+.3,t);
    P.forEach((p,i)=>{const s=L(3)+.3+(3.8-p.a[0])*.14+(i%3)*.05,k=back(s,s+.9,t),x=mix(p.a[0],p.e[0],k),z=mix(p.a[1],p.e[1],k),hop=Math.sin(clamp((t-s)/.9,0,1)*Math.PI)*.22,sq=p.h*(1-.07*settle),sway=Math.sin(t*2+i)*.03;
      set(bodies,i,x+sway,1.05+.61*sq+hop,z,sq);set(heads,i,x+sway*1.6,1.05+1.46*sq+hop,z)});
    bodies.instanceMatrix.needsUpdate=heads.instanceMatrix.needsUpdate=true;
    patch.material.opacity=.8*sm(L(3)+1.8,L(3)+2.6,t)*(1-sm(L(4)+.6,L(4)+.9,t));
    const shut=sm(L(4)+.75,L(4)+1,t);b.door.position.x=mix(4.95,3,shut);b.door.visible=shut>.01;
    const inside=sm(L(4)+.1,L(4)+.9,t);me.position.set(3,mix(.7,1.05,inside),mix(1.98,1.2,inside)-.0);
    const k1=L(0)+3.4,k2=L(0)+3.9;
    me.rotation.z=.04*Math.sin(t*3)*(1-inside);
    const tap=[k1,k2].reduce((s,k)=>s+Math.max(0,1-Math.abs(t-k)/.14),0);
    arms[0].rotation.z=-.12-.7*tap;arms[0].position.y=1.16+.2*tap;
    ring.forEach((r,i)=>{const s=[k1,k1+.14,k2,k2+.14][i],p=(t-s)/.8;r.visible=p>0&&p<1;r.scale.setScalar(.2+Math.max(0,p)*1.7);r.material.opacity=clamp(1-p,0,1)});
    gap.material.opacity=.75*sm(L(3)+1.8,L(3)+2.8,t)*(1-sm(L(4)+.6,L(4)+1.2,t))*(.85+.15*Math.sin(t*6));
    const d=(t-L(4)-1)/.9;dust.forEach((m,i)=>{m.visible=d>0&&d<1;const an=i*.45;m.position.set(3+Math.cos(an)*(.8+d*1.8),.9+Math.abs(Math.sin(an))*d*1.4,2+d*(.3+(i%3)*.3));m.scale.setScalar(.5+clamp(d,0,1)*1.6);m.material.opacity=.8*clamp(1-d,0,1)});
    const sk=back(L(5),L(5)+.6,t);sack.visible=sk>.01;sack.scale.setScalar(Math.max(.01,sk));
    sack.position.y=2*sm(L(5)+1.3,L(5)+2.3,t)*(1-sm(drop-.22,drop,t));
    const pack=1-.36*sm(drop,drop+.35,t);
    GP.forEach((p,i)=>set(rice,i,p[0],.1+p[1]*pack+(q>0?Math.abs(jolt)*.12*p[1]:0),p[2]));rice.instanceMatrix.needsUpdate=true;
    core.scale.y=3*pack;

    // 도시
    mini.forEach((g,i)=>{const lane=i%8,dir=i%2?1:-1,v=[-80,-48,48,80,-78,-46,46,78][lane],s=(((i*67+t*9*dir)%220)+220)%220-110;
      if(lane<4){g.position.set(v,.2,s);g.rotation.y=-dir*Math.PI/2}else{g.position.set(s,.25,v);g.rotation.y=dir>0?0:Math.PI}});
    crowd.count=Math.floor(CN*sm(L(6)+.8,X(6)-1.6,t));
    K.lab('n','안내양 약 5만 명',0,14,0,sc==1?sm(L(6)+4.4,L(6)+5,t):0);

    // 차고
    const arr=sm(tG,L(7)+2.2,t);b2.g.position.set(mix(-26,-6,arr),0,-3.5);b2.wheels.forEach(w=>w.rotation.z=-mix(-26,-6,arr)/.7);
    const off=1-sm(L(7)+2.5,L(7)+2.7,t);b2.hl.forEach(h=>h.material.opacity=.95*off);
    const pour=sm(L(7)+3,X(7)+.6,t);
    pile.set(sc==2?pour:0,4.6,2.4,3,3.5);
    bag.rotation.z=2.1*sm(L(7)+2.6,L(7)+3.2,t);bag.position.y=3.9+.1*Math.sin(t*14)*pour*(1-pour);bag.scale.set(1,mix(1.15,.75,pour),1);
    lg.material.opacity=.85;

    // 그림자
    const mv=sm(tW,tY,t)*1.8;
    shad.forEach((g,i)=>{g.position.x=-8+i*3.1+mv;g.scale.set(1,1.45+(i%3)*.12,1);g.rotation.z=-.07;const last=i==0;g.hd.position.x=last?.35*sm(L(8)+4,L(8)+5.5,t):0;g.hd.position.y=4.5-(last?.5*sm(L(8)+4,L(8)+5.5,t):0)});

    // 마당
    const wk=clamp((t-tY)/(DUR-tY-1.5),0,1),z=mix(-10,3,wk),step=wk<1?1:0;
    me3.position.set(0,Math.abs(Math.sin(t*5))*.14*step,z);me3.rotation.z=Math.sin(t*5)*.04*step;
    prints.forEach((p,i)=>p.visible=-10+i*.65<z-.5);
    lan.forEach((q,i)=>{const n=sm(L(9)+.8+i*.11,L(9)+1+i*.11,t)*(1-.75*sm(L(9)+6+(17-i)*.1,L(9)+6.4+(17-i)*.1,t));q.l.material.opacity=.85*n;q.m.material.emissiveIntensity=n*1.6});
    snow(t,.08,0,0,0,sc==4?1:0);

    if(sc==0){l1.position.set(1,3,.2);l1.intensity=14*slow;l2.position.set(4,4,7);l2.intensity=22}
    else if(sc==2){l1.position.set(4.6,6,3);l1.intensity=38;l2.position.set(-2,7,4);l2.intensity=18+20*off}
    else if(sc==4){l1.position.set(0,4,-9);l1.intensity=30;l2.position.set(3,6,z+4);l2.intensity=22}
    else{l1.intensity=0;l2.intensity=0}
  };
}
export const cues=(L,X,DUR)=>[[.2,'horn',.2,110,1],[L(0)+3.4,'thud',.35,160,.2],[L(0)+3.9,'thud',.35,160,.2],[L(1),'whoosh',.15,1.2,200,700],[L(1)+1.3,'wind',.08,8,200,1,1],
  [L(2)+1.4,'tick',.25,500],[L(2)+2.7,'whoosh',.25,.9,150,800],[L(3)+.4,'pop',.18,260],[L(3)+.7,'pop',.18,300],[L(3)+1,'pop',.18,340],[L(3)+1.3,'pop',.18,380],[L(3)+2.2,'bell',.12,700,1],
  [L(4)+.97,'thud',.5,90,.4],[L(4)+1,'clang',.2],[L(5),'pop',.25,400],[L(5)+1.4,'rise',.12,1,200,500],[L(5)+2.7,'thud',.45,70,.5],
  [L(6),'whoosh',.2,1.6,200,900],[L(6)+3.8,'rise',.14,3.5,200,800],[L(6)+7.3,'bell',.2,520,1.4],
  [L(7),'horn',.15,90,.9],[L(7)+2.6,'tick',.25,300],...[...Array(12)].map((_,i)=>[L(7)+3.2+i*.22,'coin',.16]),
  [L(8),'wind',.06,8,300,1,1],[L(8)+4.2,'sad',.14],[L(9)-.4,'wind',.08,DUR-L(9),600,1,1.5],...[...Array(9)].map((_,i)=>[L(9)+.8+i*.22,'tick',.14,700+i*40]),[L(9)+6,'bell',.12,440,2]];
