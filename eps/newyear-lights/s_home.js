import {sm,mix,path,back,clamp} from './lib.js';
export const need={map:true};
export default function(K,L,X,DUR){const {T,R,S,C}=K;
  // 금빛 지구 (마을 하늘 높이 둔다)
  const GY=1000,GR=30,gl=K.globe(GR,{hl:{'South Korea':'#ffb43a'}});gl.position.set(0,GY,0);
  const skin=new T.Mesh(new T.SphereGeometry(GR*1.008,64,48),new T.MeshBasicMaterial({color:0xffb22e,transparent:true,opacity:.28,blending:T.AdditiveBlending,depthWrite:false,fog:false}));gl.add(skin);
  K.inst(new T.SphereGeometry(.26,6,5),new T.MeshBasicMaterial({color:0xffe39a,fog:false}),800,(o,c)=>{const la=Math.asin(R()*2-1)*180/Math.PI,lo=R()*360-180;o.position.set(...gl.at(la,lo,.4));o.scale.setScalar(.5+R())},gl);
  const halo=K.glow(0xffc450,100,0,GY,-24,S,.55);
  // 눈 덮인 마을
  K.ground(900,['#8091b8','#8c9dc4','#7586ae'],50,'#7c8db4');
  K.hills(30,190,280,18,44,0x8797bd);
  K.pine(90,i=>{const a=R()*6.28,r=55+R()*90;let x=Math.cos(a)*r,z=Math.sin(a)*r;if(z>0&&Math.abs(x)<30)x+=x<0?-35:35;return[x,z,5+R()*6,0]},0x2f4c55);
  const snow=K.std(0xeef3ff,.9,{emissive:0x56648a,emissiveIntensity:.35});
  // 주인공 집: 앞이 훤히 트인 창
  const wall=K.std(0xb98a62,.9,{emissive:0x3a2416,emissiveIntensity:.5}),wood=K.std(0x5a3824,.8),inner=K.std(0xf1d29c,.9,{emissive:0xffb455,emissiveIntensity:0});
  K.box(13,1.2,7.4,wall,0,0,.3);
  K.box(13,1.4,.5,wall,0,4.9,4);
  for(const s of[-1,1]){K.box(2.3,3.7,.5,wall,s*5.35,1.2,4);K.box(.5,5.1,7,wall,s*6.25,1.2,.4);K.box(.3,3.9,.35,wood,s*4.2,1.1,4.3);
    K.box(1.3,3.5,.14,K.std(0xfff0cf,.9,{emissive:0xc99a58,emissiveIntensity:.35}),s*4.95,1.3,4.35);for(const y of[2.2,3.1,4])K.box(1.3,.07,.06,wood,s*4.95,y,4.45)}
  K.box(12.4,5.1,.4,inner,0,1.2,-3);
  K.box(8.7,.25,.4,wood,0,4.85,4.3);K.box(8.7,.25,.9,wood,0,1.08,4.45);
  const tri=new T.Shape();tri.moveTo(-5.4,0);tri.lineTo(5.4,0);tri.lineTo(0,3.6);tri.closePath();
  const rg=new T.ExtrudeGeometry(tri,{depth:15,bevelEnabled:false});rg.translate(0,0,-7.5);rg.rotateY(Math.PI/2);
  K.add(rg,snow,0,6.2,.4);K.box(15.2,.3,10.9,wood,0,6,.4);
  K.cyl(.5,.75,4.2,K.std(0xa5654a,.9,{emissive:0x4a281c,emissiveIntensity:.5}),8.3,0,3,S,14);K.cyl(.75,.75,.3,0x4a3228,8.3,4.2,3,S,14);K.cyl(.45,.7,.28,snow,8.3,4.5,3,S,14);
  // 상과 두 사람
  K.box(2.4,.22,1.5,0x8a4a26,0,2,2.2);for(const s of[-1,1])K.box(.18,.8,1.2,0x6b351c,s*.95,1.2,2.2);
  for(const [x,c] of[[-.6,0xffffff],[.55,0xffe0b0]]){K.cyl(.34,.22,.28,c,x,2.22,2.3,S,16);}
  K.cyl(.22,.22,.12,0xff8a2a,0,2.22,1.8,S,12);
  const wife=K.doll({color:0xe0567a,k:1.45}),man=K.doll({color:0x3f77c9,hat:true,k:1.5});
  wife.position.set(-2.4,1.2,1.8);wife.rotation.y=-.45;man.position.set(2.4,1.2,1.8);man.rotation.y=Math.PI+.45;
  const lamp=new T.PointLight(0xffb865,0,18,1.5);lamp.position.set(0,4.5,2);S.add(lamp);
  const wg=K.glow(0xffb556,13,0,3,4.8,S,0);
  const spill=new T.Mesh(new T.CircleGeometry(7,32),new T.MeshBasicMaterial({map:K.glowT,color:0xffb050,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false}));spill.rotation.x=-Math.PI/2;spill.position.set(0,.08,8);S.add(spill);
  // 장독과 눈 모자
  const JP=[[-7.6,6,1.1],[-5.7,6.6,.85],[-8.8,8,.9],[-6.8,8.2,.7],[-9.4,5.6,.8]];
  K.jars(JP.length,i=>JP[i]);
  JP.forEach(([x,z,k])=>{const m=K.add(new T.SphereGeometry(.68*k,18,10),snow,x,1.5*k,z);m.scale.y=.42});
  // 눈사람
  K.add(new T.SphereGeometry(1,20,14),snow,8,.9,7);K.add(new T.SphereGeometry(.65,18,12),snow,8,2.2,7);K.cyl(.45,.5,.6,0x2a2f3c,8,2.7,7,S,14);
  // 이웃집
  const HP=[[-18,-4],[18,-3],[-13,-20],[12,-22],[-30,-16],[29,-18],[0,-34],[-25,-38],[23,-40],[-44,-4],[43,-2],[-12,-52],[14,-56],[-40,-34],[40,-36],[-52,-22],[54,-24],[2,-74],[-30,-66],[33,-68]];
  const hs=HP.map(([x,z],i)=>{const h=K.house({w:8,d:6,h:4,rh:2.8,wall:[0xc9a27c,0xb7876a,0xd6bd98][i%3],roof:0xe6edff,x,z,ry:(R()-.5)*.5});h.wm.emissiveIntensity=0;return{h,x,z,g:K.glow(0xffbe62,9,x,2.4,z+4,S,0)}});
  const sm0=K.smoke(10,{color:0xdfe5f2}),smk=[0,1,4,6].map(()=>K.smoke(7,{color:0xc5cce0}));
  const fall=K.fall(700,[90,45,80],new T.SphereGeometry(.09,5,4),new T.MeshBasicMaterial({color:0xffffff}));
  // 별
  K.inst(new T.SphereGeometry(.35,5,4),new T.MeshBasicMaterial({color:0xcfd8ff,fog:false}),220,(o)=>{o.position.set((R()-.5)*700,45+R()*170,-320-R()*60);o.scale.setScalar(.4+R())});
  const SP=[9,60,-130],star=K.add(new T.OctahedronGeometry(1.3),new T.MeshBasicMaterial({color:0xfff6d0,fog:false}),...SP),sg=K.glow(0xffe9a8,16,...SP,S,0);
  const ray=[0,1].map(i=>K.add(new T.BoxGeometry(i?.22:13,i?13:.22,.2),new T.MeshBasicMaterial({color:0xfff0c0,transparent:true,opacity:.8,fog:false,blending:T.AdditiveBlending,depthWrite:false}),...SP));
  // 지구에서 마을로 넘어갈 때의 눈구름
  const veil=new T.Mesh(new T.PlaneGeometry(6,4),new T.MeshBasicMaterial({color:0x172142,transparent:true,opacity:0,depthTest:false,depthWrite:false,fog:false}));veil.renderOrder=999;S.add(veil);
  const CUT=1.55;
  const sc=[[0,0,GY+6,135,0,GY,0],[1,0,GY+8,100,0,GY+3,0],[CUT,0,GY+16,35,0,GY+12,20]];
  const vc=[[CUT,7,32,58,0,1,-6],[3.1,4,10,27,0,2.6,0],[X(0),1,5.6,19,0,2.3,0],[L(1),-1.5,5,17.5,0,2.3,0],[X(1),3,25,52,0,3,-16],[17,1,31,68,0,23,-52],[DUR,0,33,73,0,26,-55]];
  return t=>{const sp=t<CUT,c=path(sp?sc:vc,t);K.cam(c.slice(0,3),c.slice(3,6),44);
    if(sp)K.env('night','night',0,1500,5000,40,0,GY,0);else K.env('night','night',0,100,480,40,0,0,0);
    K.hud('','',0);K.note('',0);
    gl.visible=sp;halo.visible=sp;if(sp)gl.face(36,155-28*sm(0,CUT,t));
    K.lab('y','2027',0,GY+35,0,1-sm(.7,1.2,t));
    veil.position.copy(C.position);veil.quaternion.copy(C.quaternion);veil.translateZ(-1.5);
    const v=.85*sm(CUT-.22,CUT,t)*(1-sm(CUT,CUT+.25,t));veil.material.opacity=v;veil.visible=v>.005;
    const on=sm(1.8,2.3,t);inner.emissiveIntensity=.75*on;lamp.intensity=22*on;wg.material.opacity=.28*on;spill.material.opacity=.5*on;
    wife.position.y=1.2+.14*Math.max(0,Math.sin(t*3.1))*sm(3.8,4.2,t)*(1-sm(8.5,9,t));
    man.position.y=1.2+.14*Math.max(0,Math.sin(t*3.1+2.4))*sm(4.4,4.8,t)*(1-sm(8.5,9,t));
    hs.forEach((q,i)=>{const a=L(1)+.1+i*.22,k=sm(a,a+.3,t);q.h.wm.emissiveIntensity=1.8*k;q.g.material.opacity=.6*k});
    sm0(t,8.3,5,3,{rise:4.5,size:1.7,wind:1.4,spread:.6,a:sp?0:.8});
    [0,1,4,6].forEach((j,i)=>smk[i](t+i*2,hs[j].x+2,7,hs[j].z,{rise:9,size:2.4,wind:3,spread:1,a:sp?0:.45}));
    fall(t,.07,0,0,0,sp?0:1);
    const s=back(14.2,15,t),tw=1+.22*Math.sin(t*5);star.visible=s>.01;star.scale.setScalar(Math.max(.01,s*tw));star.rotation.y=t;
    sg.material.opacity=clamp(s,0,1)*(.7+.3*Math.sin(t*5));ray.forEach(r=>{r.visible=s>.01;r.scale.setScalar(Math.max(.01,s*tw))})}}
export const cues=(L,X,DUR)=>[[0,'bell',.2,392,2.5],[.8,'whoosh',1.4,200,1400],[0,'wind',.05,DUR,400,.8,1.5],[1.9,'pop',.28,420],[2,'bell',.1,660,1.4],[4.1,'drip',.08,700],[4.7,'drip',.08,560],[7,'bell',.09,330,2],
  ...[...Array(12)].map((_,i)=>[L(1)+.1+i*.36,'pop',.12,360+(i%5)*60]),[14.3,'bell',.16,1046,1.8],[15.4,'bell',.09,523,2.2],[17,'bell',.06,392,2.4],[18.4,'bell',.04,330,1.2]];
