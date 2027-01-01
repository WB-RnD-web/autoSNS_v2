import {sm,mix,path,back} from './lib.js';
export default function(K,L,X,DUR){const {T,R,S,C}=K;
  const NAVY=0x24386b;
  // 바깥: 눈 덮인 마을, 별, 달
  K.ground(300,['#c9d6ee','#dbe5f7','#b9c8e4'],40,'#c4d1ea');
  const basic=c=>new T.MeshBasicMaterial({color:c,fog:false});
  K.inst(new T.SphereGeometry(.22,5,4),basic(0xfff6d8),260,o=>{o.position.set((R()-.5)*240,7+R()*65,-90-R()*40);o.scale.setScalar(.4+R()*.8)});
  K.add(new T.SphereGeometry(3,24,16),basic(0xfff1c4),24,27,-70);K.glow(0xbfd2ff,18,24,27,-69,S,.6);
  [[-17,-12],[-29,-4],[-22,-27],[-7,-24],[8,-30],[21,-20],[17,-7],[31,-4],[-38,-22],[36,-30],[-15,8],[17,9]].forEach(([x,z],i)=>{
    const h=K.house({w:6+R()*2,d:5,h:2.8,rh:2,wall:0x8a7b6c,roof:0xeef4ff,x,z,ry:(R()-.5)*.5});h.wm.emissiveIntensity=i%3==0?1:.08});
  K.pine(34,i=>{const s=i%2?1:-1;return[s*(12+R()*38),-18-R()*30,3+R()*4,0]},0x3d5a66);
  // 안방
  const wm=K.std(0xd9bd8c,.9,{emissive:0x6a5030,emissiveIntensity:.3}),wood=K.std(0x6b4326,.8);
  K.box(12.6,.12,9.4,K.std(0xc9903f,.6,{emissive:0x4a2c0c,emissiveIntensity:.25}),0,0,0);
  K.box(6.4,6,.3,wm,-2.8,0,-4.65);K.box(1.2,6,.3,wm,5.4,0,-4.65);K.box(4.4,1.5,.3,wm,2.6,0,-4.65);K.box(4.4,1.6,.3,wm,2.6,4.4,-4.65);
  for(const x of[-6.15,6.15])K.box(.3,6,9.4,wm,x,0,0);
  for(const y of[1.42,4.36])K.box(4.7,.14,.5,wood,2.6,y,-4.55);
  for(const x of[.36,4.84])K.box(.14,3,.5,wood,x,1.45,-4.55);
  for(const x of[-6,6])K.box(.3,6.1,.3,wood,x,0,-4.45);
  K.box(12.3,.22,.34,wood,0,5.85,-4.45);
  // 서랍장과 자리끼
  K.box(2,1.3,1,wood,-4.6,.1,-3.8);for(const y of[.55,1])K.box(.5,.08,.06,0xd9a93c,-4.6,y,-3.27);
  K.rbox(1.6,.45,.9,.15,0xc8566a,-4.6,1.4,-3.8);
  K.cyl(.22,.18,.45,0xd8e4ea,-2.9,.12,2.2);
  // 이불
  K.rbox(4.4,.22,2.5,.1,0xf1e6d2,-.6,.12,.6);
  K.rbox(1,.3,1.4,.14,0xffffff,-1.8,.3,.6);
  const quilt=K.grp(.9,.34,.6);K.rbox(1.75,.68,2.3,.3,K.std(0xc8465c,.8,{emissive:0x501420,emissiveIntensity:.4}),-.875,0,0,quilt);
  K.rbox(.3,.72,2.34,.14,0xf7efe0,-1.7,0,0,quilt);
  const folded=K.rbox(1.2,.6,2.2,.25,0xc8465c,2.3,.12,.6);
  // 인형과 모자
  const body=K.grp(0,0,0),doll=K.doll({color:NAVY,k:1.25});body.add(doll);
  const hat=K.grp(0,0,0),hm=K.std(NAVY,.6,{emissive:0x142654,emissiveIntensity:.5});
  K.cyl(.29,.33,.3,hm,0,0,0,hat,20);K.cyl(.48,.48,.06,hm,0,0,0,hat,24);K.cyl(.335,.335,.08,0xe8c24a,0,.07,0,hat,20);
  // 벽 모자걸이: 긴 나무판에 못 셋
  K.rbox(2.6,.32,.14,.05,wood,-1.7,3.45,-4.45);
  for(const x of[-2.75,-1.7,-.65]){const p=K.cyl(.07,.07,.42,wood,x,0,0);p.rotation.x=Math.PI/2;p.position.set(x,3.6,-4.18);
    K.add(new T.SphereGeometry(.12,12,10),K.std(0xd9a93c,.4,{emissive:0x5a3c08,emissiveIntensity:.5}),x,3.6,-3.96)}
  // 전등
  K.cyl(.03,.03,1.5,0x333333,-.4,4.55,-1.6);K.cyl(.15,.55,.35,0x3d6b5a,-.4,4.3,-1.6);
  const bm=new T.MeshBasicMaterial({color:0xfff0c0});K.add(new T.SphereGeometry(.24,16,12),bm,-.4,4.25,-1.6);
  const halo=K.glow(0xffc870,3.6,-.4,4.2,-1.6,S,.8);
  const lamp=new T.PointLight(0xffc27a,30,22,1.4);lamp.position.set(-.4,4,-.8);S.add(lamp);
  const moon=new T.PointLight(0x8fb4ff,0,9,1.2);moon.position.set(-1,3.8,-2.8);S.add(moon);
  const mg=K.glow(0x9dbdff,2.6,-1.7,3.15,-4.35,S,0);
  const beam=new T.Mesh(new T.PlaneGeometry(5,1.2),new T.MeshBasicMaterial({color:0x8fb4ff,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));
  beam.position.set(.4,3.5,-4.3);beam.rotation.z=.16;S.add(beam);
  // 창밖의 꿈 버스
  const bus=K.grp(0,1.75,-6.1);
  const green=K.std(0x3fa37a,.5,{emissive:0x1c5a40,emissiveIntensity:.6}),cream=K.std(0xfff0cc,.5,{emissive:0x8a7a50,emissiveIntensity:.5});
  K.box(2.75,.75,1,green,-.725,.2,0,bus);K.box(.3,.75,1,green,1.95,.2,0,bus);K.rbox(4.25,.3,1.05,.12,cream,0,1.95,0,bus);
  K.box(4.1,1.75,.1,K.std(0xffdf94,.8,{emissive:0xffc860,emissiveIntensity:.65}),0,.2,-.5,bus);
  for(const x of[-2.05,-.95,.15,.65,1.8,2.05])K.box(.1,1.05,.1,cream,x,.95,.48,bus);
  const wheels=[-1.35,1.45].map(x=>{const g=K.grp(x,.2,.52,bus);const w=K.cyl(.33,.33,.2,0x20242c,0,-.1,0,g,18);w.rotation.x=Math.PI/2;w.position.set(0,0,0);K.add(new T.SphereGeometry(.11,8,6),cream,0,0,.12,g);return g});
  K.glow(0xfff0b0,1.8,2.2,.55,.5,bus,.9);
  const mini=(c,x,y,z)=>{const g=K.grp(x,y,z,bus);K.cyl(.16,.25,.6,K.std(c,.6,{emissive:c,emissiveIntensity:.25}),0,0,0,g,12);K.add(new T.SphereGeometry(.22,16,12),K.std(0xe3b77e,.7,{emissive:0x6a4520,emissiveIntensity:.3}),0,.8,0,g);K.cyl(.14,.17,.13,NAVY,0,.95,0,g,12);return g};
  const sit=mini(0xe0567a,-1.45,.52,.15),stuck=mini(0x3f77c9,1.22,.3,.55);stuck.rotation.z=-.22;
  [[0x8a6ac0,-.55,.66],[0x6a8f4a,-.15,.78],[0xc98a3a,.4,.7],[0x777f8c,.95,.55],[0xb85040,1.55,.62]].forEach(([c,x,y],i)=>mini(c,x,y,-.2+(i%2)*.15));
  const gs=K.glow(0xfff2a0,1.7,-1.45,1.35,.6,bus,0),gt=K.glow(0xfff2a0,1.9,1.25,1,.9,bus,0);
  // 지붕
  const roof=K.grp(0,0,0),snow=K.std(0xeef4ff,.85,{emissive:0x39486a,emissiveIntensity:.35});
  for(const s of[-1,1]){const g=K.grp(0,7.5,s*2.6,roof);g.rotation.x=s*.523;K.box(13.6,.25,6.1,wood,0,-.25,0,g);K.rbox(13.8,.4,6.2,.18,snow,0,0,0,g);
    for(let i=0;i<13;i++)K.add(new T.SphereGeometry(.28,10,8),snow,-6.4+i*1.07,.08,s*3.05,g)}
  K.rbox(13.9,.45,.7,.2,snow,0,8.9,0,roof);
  const sh=new T.Shape();sh.moveTo(-4.7,0);sh.lineTo(4.7,0);sh.lineTo(0,2.75);
  for(const x of[-6.15,6.15]){const m=K.add(new T.ShapeGeometry(sh),new T.MeshStandardMaterial({color:0xb99c70,side:T.DoubleSide}),x,6,0,roof);m.rotation.y=Math.PI/2}
  K.box(1,1.6,1,0x7a4a3a,-3.8,7.6,-1.6,roof);K.box(1.2,.25,1.2,snow,-3.8,9.2,-1.6,roof);
  const sm1=K.smoke(9,{color:0xcdd6e8});
  // 눈
  const flake=new T.MeshBasicMaterial({color:0xffffff});
  const out=K.fall(350,[22,11,5],new T.SphereGeometry(.045,5,4),flake);
  const wide=K.fall(700,[60,28,14],new T.SphereGeometry(.09,5,4),flake);

  const cam=[[0,.6,4,9.8,-.7,2,-2.5],[L(0)+1.3,-1,3.6,7,-1.4,2.3,-3.5],[L(0)+3.4,.3,4.8,8,-.6,1,-.5],[X(0)+.2,.1,4.6,8.2,-.5,1,-.5],
    [L(1)+1.4,2.4,3.1,2,2.6,2.7,-4.6],[X(1)-.2,2.8,3,1.4,2.6,2.7,-4.6],[L(2)+1,.4,4.6,9,-.6,1.3,-2],[L(2)+2.8,-.8,3.6,6.4,-1,2.6,-4],
    [L(2)+4.4,-.4,4.2,9.5,-.6,2.7,-3],[X(2),0,9,26,0,4,-2],[DUR,3,17,44,0,5,-4]];
  return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),44);K.env('night','night',0,70,300,30,0,0,0);
    K.hud('밤 1시','',1);K.note('',0);
    // 모자 벗어 걸고 눕기
    const take=sm(L(0)+.5,L(0)+1.6,t),walk=sm(L(0)+1.9,L(0)+3,t),lie=sm(L(0)+3,L(0)+4,t),cover=sm(L(0)+3.7,L(0)+4.7,t);
    const px=mix(-.9,.4,walk),pz=mix(-3.2,.6,walk),hop=Math.abs(Math.sin(walk*Math.PI*3))*.3*(walk<1?1:0);
    body.position.set(px,.12+hop+.43*lie,pz);body.rotation.z=Math.PI/2*lie;body.rotation.y=-Math.PI/2*(1-walk);
    const up=Math.sin(take*Math.PI);
    hat.position.set(mix(-.9,-1.7,take),mix(2.17+.02*Math.sin(t*2),3.08,take)+up*.7,mix(-3.2,-4.08,take));
    hat.scale.setScalar(1+.3*take);
    hat.rotation.set(1.15*take,0,up*.5+(t>L(0)+1.6?.1*Math.sin((t-L(0)-1.6)*7)*Math.exp(-(t-L(0)-1.6)*2):0));
    quilt.visible=cover>.01;quilt.scale.x=Math.max(.01,cover);quilt.scale.y=1+.03*Math.sin(t*1.7);
    folded.visible=cover<.5;
    // 불 끄기
    const off=sm(L(2)+.9,L(2)+1.05,t);
    lamp.intensity=mix(26,.6,off);halo.material.opacity=.55*(1-off);bm.color.set(off>.5?0x55524a:0xfff0c0);wm.emissiveIntensity=mix(.3,.04,off);
    const ml=sm(L(2)+1.3,L(2)+2.6,t);moon.intensity=14*ml;mg.material.opacity=.7*ml;beam.material.opacity=.11*ml;hm.emissiveIntensity=.5+.9*ml;
    // 꿈 버스
    bus.visible=t>L(1)-.6&&t<L(2)+.8;
    bus.position.x=path([[L(1)-.6,-3],[L(1)+1.6,2.2],[X(1),3],[L(2)+.8,10]].map(p=>[p[0],p[1]]),t)[0];
    bus.position.y=1.75+.07*Math.sin(t*3);wheels.forEach(w=>w.rotation.z=-t*4);
    const on=t>L(1)+1.8&&t<X(1),who=Math.floor((t-L(1)-1.8)/1.4)%2,p=.8+.2*Math.sin(t*8);
    const a=on&&who==0,b=on&&who==1;
    gs.material.opacity=a?.75*p:0;gt.material.opacity=b?.75*p:0;
    sit.scale.setScalar(a?1.35:1.15);stuck.scale.set(b?1.5:1.15,b?1.5+.06*Math.sin(t*10):1.15,1.15);

    // 지붕
    const r=sm(L(2)+4,L(2)+5.8,t);roof.visible=t>L(2)+4;roof.position.y=(1-back(L(2)+4,L(2)+5.8,t))*9;
    if(r>.9)sm1(t,-3.8,9.5,-1.6,{rise:5,size:1.3,wind:2,a:.5});else sm1(t,0,-50,0,{a:0});
    out(t,.09,1,0,-7.6,1);wide(t,.07,0,0,13,sm(L(2)+4.5,X(2),t));
  }}
export const cues=(L,X,DUR)=>[[0,'wind',.05,DUR,300,1,1.5],[L(0)+.5,'whoosh',.1,.6,300,900],[L(0)+1.6,'tick',.25,700],[L(0)+2.1,'thud',.08,160,.15],[L(0)+2.5,'thud',.08,150,.15],[L(0)+3.9,'thud',.2,90,.3],[L(0)+4,'flap',.12],
  [L(1)+.3,'horn',.08,180,.8],[L(1)+1.8,'bell',.1,660,.8],[L(1)+3.2,'pop',.14,420],[L(1)+4.6,'bell',.1,660,.8],[L(1)+6,'pop',.14,420],
  [L(2)+.9,'tick',.4,400],[L(2)+1.5,'bell',.07,880,2],[L(2)+5.3,'thud',.18,70,.5],[X(2)+.3,'bell',.1,520,2.5],[X(2)+1.6,'bell',.07,660,2.5]];
