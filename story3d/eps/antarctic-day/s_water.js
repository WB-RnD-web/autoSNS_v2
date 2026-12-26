import {sm,mix,path,back,clamp} from './lib.js';
// 따라가는 대원(주황 옷, 빨간 털모자). 모든 장면에서 같은 모양
const hero=(K,p,c=0xf07a1c,hat=0xd8261c)=>{const T=K.T,g=K.doll({color:c},p),r=K.std(hat,.85);K.add(new T.SphereGeometry(.34,20,12,0,6.3,0,1.45),r,0,1.55,0,g);K.cyl(.36,.36,.13,r,0,1.53,0,g,20);K.add(new T.SphereGeometry(.12,12,10),K.std(0xfff6e8,.9),0,1.97,0,g);K.cyl(.29,.35,.17,0xfff0d8,0,1.17,0,g,18);
  g.arm=[-1,1].map(s=>{const a=K.grp(0,1.05,s*.33,g);K.add(new T.CapsuleGeometry(.095,.4,5,10),K.std(c,.75),0,-.24,0,a);K.add(new T.SphereGeometry(.11,10,8),K.std(0xe9c9a4,.7),0,-.52,0,a);a.rotation.x=-s*.25;return a});return g};
// 기지: 기둥 위에 뜬 세 갈래 파란 건물
const base=(K,x,y,z,k,ry)=>{const T=K.T,g=K.grp(x,y,z);g.scale.setScalar(k);g.rotation.y=ry;const b=K.std(0x1f5fa8,.5,{emissive:0x0c2a52,emissiveIntensity:.5}),o=K.std(0xf07a1c,.55,{emissive:0x5a2404,emissiveIntensity:.4}),w=K.std(0xf4f7fa,.6),st=K.std(0xd5dce3,.7);g.wm=K.std(0xcfeaff,.2,{emissive:0xffd27a,emissiveIntensity:.12});
  for(let i=0;i<3;i++){const h=K.grp(0,0,0,g);h.rotation.y=i*2.0944;K.rbox(24,6.6,8.6,1.5,b,14,3.4,0,h);K.rbox(24.3,.8,8.9,.3,w,14,6.3,0,h);K.rbox(2.6,6,7.6,1.2,o,26,3.7,0,h);for(let j=0;j<8;j++)for(const q of[4.5,7.5])K.box(1.5,1.3,8.8,g.wm,5+j*2.6,q,0,h);K.box(.3,3.6,5.6,g.wm,27.2,4.8,0,h);for(const a of[7,15,23])for(const s of[-2.8,2.8])K.cyl(.38,.5,5,st,a,-1.4,s,h,10)}
  K.cyl(7.4,7.4,7.4,b,0,3.2,0,g,6);K.cyl(4.2,5.4,2.2,w,0,10.6,0,g,24);K.cyl(4.3,4.3,1.1,g.wm,0,11.2,0,g,24);K.cyl(1,4.4,1,o,0,12.8,0,g,24);K.cyl(.12,.16,8,w,0,13.6,0,g,8);return g};
export default function(K,L,X,DUR){const {T,R,S,C}=K;
  const snow=K.std(0xf3f7fb,.95),V=(...a)=>new T.Vector3(...a);
  // 자른 땅: 왼쪽은 눈 덮인 바위, 오른쪽은 바다
  const rock=K.tex(512,512,(x,w,h)=>{x.fillStyle='#8c8478';x.fillRect(0,0,w,h);for(let i=0;i<260;i++){x.fillStyle=['#7b7368','#9b9386','#6e675e','#a8a094'][i%4];x.globalAlpha=.55;x.beginPath();x.ellipse(R()*w,R()*h,8+R()*34,5+R()*16,R()*3,0,7);x.fill()}},3,2);
  K.box(90,60,104,K.std(0xffffff,1,{map:rock}),-45,-56,-47.5);K.box(90.4,2.2,104.4,snow,-45,3.9,-47.5);for(let i=0;i<9;i++){const s=K.add(new T.SphereGeometry(1,18,12),snow,-6-i*9+R()*4,6,-14-R()*60);s.scale.set(7+R()*8,1.6+R()*2.4,7+R()*6)}
  const deep=K.tex(16,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#5fc0ec');g.addColorStop(.45,'#2378b8');g.addColorStop(1,'#0c3464');x.fillStyle=g;x.fillRect(0,0,w,h)});
  const dm=new T.MeshBasicMaterial({map:deep});const bk=new T.Mesh(new T.PlaneGeometry(160,40,8,8),dm);bk.position.set(76,-20,-29);S.add(bk);K.box(160,12,36,K.std(0xa89878,1,{map:rock}),76,-46+8,-11);
  const wm=new T.MeshStandardMaterial({color:0x4db4e6,transparent:true,opacity:.22,roughness:.2,depthWrite:false});const wb=K.add(new T.BoxGeometry(160,34,35),wm,79,-17.3,-11.6);wb.castShadow=wb.receiveShadow=false;
  const W=K.water(160,35,40,0x3c9fdc);W.position.set(80,0,-11.5);W.material.transparent=true;W.material.opacity=.82;
  const far=new T.Mesh(new T.PlaneGeometry(5000,2400,40,40),K.std(0x3c8fc8,.4));far.rotation.x=-Math.PI/2;far.position.set(0,-.35,-1229);far.receiveShadow=true;S.add(far);
  const hm=new T.MeshStandardMaterial({color:0xdfeaf5,roughness:1,flatShading:true}),rk=new T.MeshStandardMaterial({color:0x8fa3b8,roughness:1,flatShading:true});for(let i=0;i<24;i++){const h=90+R()*130;K.add(new T.ConeGeometry(h*1.25,h,7),i%4?hm:rk,-1100+i*96+R()*50,h/2-6,-1000-R()*200)}
  const berg=K.std(0xe6f3fb,.7,{flatShading:true});for(const [x,z,s]of[[60,-120,14],[130,-180,24],[28,-220,18],[-170,-260,30]]){const q=K.add(new T.DodecahedronGeometry(1,0),berg,x,s*.2,z);q.scale.set(s*1.5,s*.9,s)}
  K.clouds(12,900,170,120,320,.85);const F1=K.fish(26,{color:0xb9d6e6,size:.85}),F2=K.fish(14,{color:0xf2a03a,size:.7});
  K.inst(new T.ConeGeometry(.35,1,5),K.std(0x4f9a6a,.9),40,(o,c,i)=>{const h=1.5+R()*3;o.position.set(4+R()*46,-30+h/2,-20+R()*24);o.scale.set(1.4,h,1.4)});
  // 기지
  const B=base(K,-44,8.6,-52,1,-.75);
  // 소금 빼는 기계, 소금 더미, 유리컵
  const M=K.grp(-11,6.1,-1),teal=K.std(0x2a9d8f,.5),wh=K.std(0xf4f7fa,.5);K.rbox(8.4,5.6,5,.7,teal,0,0,0,M);K.rbox(8.8,.7,5.4,.3,wh,0,5.4,0,M);K.cyl(.9,.9,2.2,wh,2.2,6,0,M,18);
  const port=K.add(new T.CylinderGeometry(1.45,1.45,.3,30),K.std(0x57c4f2,.2,{emissive:0x1b7fc0,emissiveIntensity:.7}),1.9,3,2.5,M);port.rotation.x=Math.PI/2;K.add(new T.TorusGeometry(1.5,.2,10,30),wh,1.9,3,2.65,M);const fan=K.grp(1.9,3,2.72,M);for(let i=0;i<3;i++){const q=K.box(.3,1.2,.06,wh,0,0,0,K.grp(0,0,0,fan));q.parent.rotation.z=i*2.094}
  const lp=[0,1,2].map(i=>K.add(new T.SphereGeometry(.28,12,10),new T.MeshStandardMaterial({color:0xffd23c,emissive:0xffb21c,emissiveIntensity:.5}),-2.8+i*.95,4.4,2.55,M));
  const ch=K.box(2.2,.5,1.6,wh,-4.8,2.2,.6,M);ch.rotation.z=.4;const salt=K.add(new T.ConeGeometry(2.3,2.5,24),K.std(0xffffff,1),-17.6,6.1,1);const SN=26,sb=K.inst(new T.BoxGeometry(.3,.3,.3),K.std(0xffffff,.9),SN,()=>{}),io=new T.Object3D(),sq=[...Array(SN)].map(()=>[R(),R()-.5,R()-.5]);
  K.cyl(.32,.32,2.6,wh,4.9,3.4,1.6,M,12).rotation.z=1.2;const gx=-3.4,cup=K.add(new T.CylinderGeometry(1.75,1.35,4.4,30,1,true),new T.MeshStandardMaterial({color:0xe8f7ff,transparent:true,opacity:.34,roughness:.05,side:T.DoubleSide,depthWrite:false}),gx,8.4,1.2);K.cyl(1.36,1.36,.25,K.std(0xd6eefa,.2),gx,6.12,1.2,S,30);const cw=K.add(new T.CylinderGeometry(1.6,1.3,3.6,30),K.std(0x7fd2f7,.1,{emissive:0x2a9fdc,emissiveIntensity:.35}),gx,8,1.2);const jet=K.cyl(.16,.16,1,K.std(0x8fdcff,.1,{emissive:0x3aa8e0,emissiveIntensity:.5}),gx,6.4,1.2,S,10);
  // 끌어 올리는 관, 돌려보내는 관
  const P1=K.route([[25,-9.6,5.4],[16,-10.4,5.4],[5,-10,5.4],[-1,-7,5.4],[-3,0,5.4],[-6,5.4,5.4],[-8.5,8,3]],{color:0x8fd4f4,w:.95}),P2=K.route([[-7,9.6,3],[-1,9.4,4.6],[6,7.2,4.6],[14,4.6,4.4],[19,2.6,4],[21,.6,3.4]],{color:0xffc98a,w:.6});for(const p of[P1,P2]){p.material.transparent=true;p.material.opacity=.55;p.material.depthWrite=false}
  const mouth=K.add(new T.CylinderGeometry(1.7,1.2,2.4,20,1,true),K.std(0xf0a01c,.5,{side:T.DoubleSide}),26,-9.5,5.4);mouth.rotation.z=-1.5;
  const N1=34,N2=18,dr=K.inst(new T.SphereGeometry(.62,12,10),new T.MeshStandardMaterial({color:0x1f86dc,emissive:0x1f7fe0,emissiveIntensity:.8}),N1+N2,()=>{});
  // 겨울 얼음: 물 뜨는 자리만 둥글게 비운다
  const pool=new T.Mesh(new T.CircleGeometry(6.9,40),new T.MeshStandardMaterial({color:0x3f9fdc,transparent:true,opacity:.8,roughness:.15,emissive:0x0c4a78,emissiveIntensity:.6}));pool.rotation.x=-Math.PI/2;pool.position.set(22,-.5,1);S.add(pool);const sh=new T.Shape(),a0=Math.asin(5/7);sh.moveTo(0,29);sh.lineTo(0,-6);sh.lineTo(22-4.9,-6);sh.absarc(22,-1,7,Math.PI+a0,-a0,true);sh.lineTo(150,-6);sh.lineTo(150,29);sh.closePath();const ig=new T.ExtrudeGeometry(sh,{depth:3.4,bevelEnabled:false,curveSegments:30});ig.rotateX(-Math.PI/2);ig.translate(0,-3.1,0);const ice=K.add(ig,new T.MeshStandardMaterial({color:0xdff1fb,roughness:.5,transparent:true,opacity:.96}),.02,0,.1);
  const ifar=new T.Mesh(new T.PlaneGeometry(5000,2400,30,30),new T.MeshStandardMaterial({color:0xe4f1fa,roughness:1,transparent:true,opacity:0}));ifar.rotation.x=-Math.PI/2;ifar.position.set(0,.05,-1229);S.add(ifar);
  const mist=K.smoke(14,{color:0xffffff}),sno=K.fall(260,[90,50,60],new T.SphereGeometry(.17,5,4),new T.MeshBasicMaterial({color:0xffffff}));
  const pl=new T.PointLight(0xffd9a0,0,70,1.3);pl.position.set(20,14,10);S.add(pl);const pg=K.glow(0xffcf8a,7,-5.6,14.6,0,S,0);K.cyl(.18,.22,8,0x5a6470,-5.6,6,0,S,8);K.add(new T.SphereGeometry(.6,14,10),new T.MeshStandardMaterial({color:0xfff2cf,emissive:0xffd890,emissiveIntensity:1}),-5.6,14.4,0);
  // 물범
  const seal=K.grp(0,0,0,S),sk=K.std(0x6d7a88,.5,{emissive:0x20262e,emissiveIntensity:.4}),lt=K.std(0xaeb9c4,.55),blk=K.std(0x0e1116,.15),e=(m,x,y,z,a,b,c)=>{const q=K.add(new T.SphereGeometry(1,24,18),m,x,y,z,seal);q.scale.set(a,b,c);return q};e(sk,0,-3.6,0,1.75,4.3,1.6);e(lt,0,-3.4,.35,1.4,3.7,1.4);e(sk,0,.7,0,1.35,1.35,1.3);for(const s of[-1,1]){e(lt,s*.36,.45,1.15,.48,.4,.42);e(blk,s*.6,1.05,1.02,.25,.29,.2);const w=e(K.std(0xffffff,.2),s*.53,1.15,1.2,.06,.06,.05);w.castShadow=false;const f=e(sk,s*1.75,-3,.3,.35,1.35,.6);f.rotation.z=s*.6;for(let i=0;i<3;i++){const h=K.box(.9,.03,.03,0xf2f4f6,s*.95,.32+i*.13,1.4,seal);h.rotation.z=s*(-.15+i*.16)}}e(blk,0,.68,1.5,.2,.15,.14);for(const s of[-1,1]){const f=e(sk,s*.7,-7.9,0,.5,1.1,.3);f.rotation.z=s*.4}
  // 주인공과 물통
  const H=hero(K,S);H.scale.setScalar(2.5);const bu=K.grp(0,0,0,S);K.add(new T.CylinderGeometry(1.15,.85,1.9,26,1,true),K.std(0xd8dde4,.35,{metalness:.35,side:T.DoubleSide}),0,.95,0,bu);K.cyl(.86,.86,.1,0xb8c0c8,0,0,0,bu,26);const hd=K.add(new T.TorusGeometry(1.1,.07,8,24,Math.PI),K.std(0x8a929c,.4),0,1.9,0,bu);
  const cb=K.add(new T.BoxGeometry(2.6,2.6,2.6),new T.MeshStandardMaterial({color:0xbfe6fa,roughness:.15,transparent:true,opacity:.85}),-20.4,7.4,1.2);cb.rotation.y=.5;const pud=K.add(new T.CylinderGeometry(2.2,2.2,.08,30),K.std(0x8fd4f4,.1),-20.4,6.16,1.2);
  const tl=L(5)+.2,q2=L(2)+2.6;
  const cam=[[0,-33,11,17,-26,10,0],[L(1),-31,11.4,16,-24.6,9.4,1],[L(2)+1.4,-29,12,17,-23,8.6,1],[q2+1.8,7,5,47,8,-4.6,-2],[X(3),13,1,46,7,-4.6,0],[L(4)+1,-6,11.4,21,-8.4,8,0],[X(4)+.4,-8,12,22,-9,8,0],[L(5)+2.6,16,12,52,15,-3,-6],[L(6)+2,13,9,42,14,-3,-2],[L(7)+1,19,7.4,30,21.4,-2.4,0],[DUR,24,6.6,25,22,-1.6,0]];
  return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),44);const w=sm(tl,tl+3,t);K.env('ice','night',w,260,3600,70,c[3],0,-4);K.hemi.intensity=mix(1.8,1.7,w);
    K.hud(t<tl+.6?'아침':'겨울',t<tl+.6?'해는 그대로':'해 없는 계절',1);K.note('',0);dm.color.setScalar(mix(1,.5,w));B.wm.emissiveIntensity=mix(.12,1.8,w);
    W.up(t,.35*(1-w));W.visible=w<.98;F1(t,40,-13,-14,16,14,.3);F2(t,14,-20,-13,9,7,.4);
    // 기지개, 빈 물통
    const st=sm(L(0)+.4,L(0)+1.3,t)*(1-sm(X(0),X(0)+.6,t)),pk=sm(L(1)+.2,L(1)+1,t)*(1-sm(L(2)+.2,L(2)+.9,t));H.position.set(-25,6.1+.12*Math.abs(Math.sin(t*2)),1);H.rotation.y=-.5;H.rotation.z=.08*Math.sin(t*3)*st;H.arm.forEach((a,i)=>{a.rotation.z=mix(.15,2.9,st)+pk*1.4;a.rotation.x=(i?-1:1)*mix(.25,.5,st)});
    const tp=sm(L(1)+1.4,L(1)+2.4,t)*(1-sm(X(1)+.2,X(1)+.8,t));bu.position.set(-22.9,mix(6.1,9.2,pk),2.4);bu.rotation.z=-2.4*tp+.12*Math.sin(t*14)*tp;hd.rotation.x=.9;
    const ic=back(L(2)+.2,L(2)+.8,t),ml=sm(L(2)+1.2,L(2)+3.2,t);cb.visible=ic>.01;cb.scale.set(Math.max(.01,ic),Math.max(.01,ic*(1-.55*ml)),Math.max(.01,ic));cb.position.y=6.1+1.3*(1-.55*ml);pud.visible=ml>.01;pud.scale.set(Math.max(.01,ml),1,Math.max(.01,ml));
    // 물 끌어 올리기
    const k1=sm(L(3)-.7,L(3)+1.2,t);P1.set(k1);mouth.visible=k1>.05;const r2=sm(L(6)+.6,L(6)+2.2,t);P2.set(r2);
    for(let i=0;i<N1+N2;i++){const a=i<N1,u=a?(i/N1+t*.11)%1:((i-N1)/N2+t*.13)%1,on=a?(u<k1*.98&&t>L(3)?1:0):(u<r2*.98?1:0),p=(a?P1:P2).pt(u);io.position.copy(p);io.rotation.set(0,0,0);io.scale.setScalar(on?(a?1:.7)*(.75+.3*Math.sin(i*2.3)):.001);io.updateMatrix();dr.setMatrixAt(i,io.matrix)}dr.instanceMatrix.needsUpdate=true;
    const go=sm(L(3)+1.6,L(3)+2.2,t);fan.rotation.z=-t*6*go;lp.forEach((m,i)=>m.material.emissiveIntensity=.2+1.6*go*(.5+.5*Math.sin(t*6-i*1.4)));M.position.y=6.1+.05*Math.sin(t*30)*go*(1-w);
    const sk2=sm(L(4)+.8,X(4)+.6,t);salt.visible=sk2>.01;salt.scale.set(.3+.7*sk2,Math.max(.01,sk2),.3+.7*sk2);salt.position.y=6.1+1.25*sk2;sq.forEach((q,i)=>{const u=(q[0]+t*.9)%1,on=t>L(4)+.5&&t<tl;io.position.set(-16.2-u*1.2+q[1]*.8,8.6-u*u*2.2,.8+q[2]*1.2);io.rotation.set(t*4+i,t*3,0);io.scale.setScalar(on?1:.001);io.updateMatrix();sb.setMatrixAt(i,io.matrix)});sb.instanceMatrix.needsUpdate=true;
    const f=sm(L(4)+2.4,X(4)+.3,t);cw.visible=f>.01;cw.scale.y=Math.max(.01,f);cw.position.y=6.3+1.8*f;jet.visible=t>L(4)+2.2&&t<X(4)+.5;jet.scale.y=3.9;jet.position.y=8.4;
    // 겨울: 얼음이 덮는다
    const g=sm(tl+.6,tl+3.6,t);ice.visible=g>.01;ice.scale.y=Math.max(.02,g);pool.visible=g>.5;ifar.material.opacity=g;ifar.visible=g>.01;sno(t,.16,c[3],-6,-14,w);pl.intensity=330*w;pg.material.opacity=.9*w;mist(t,22,.6,0,{rise:9,size:5.5,wind:-3,spread:1.6,a:.75*sm(L(6)+1.6,L(6)+3,t)*(1-.55*sm(L(7),L(7)+1,t))});
    // 물범이 헤엄쳐 와서 고개를 내민다
    const u=sm(L(6)+2.6,L(7)+1.1,t),pop=back(L(7)+1,L(7)+1.8,t);seal.visible=u>.01;seal.position.set(mix(58,22.4,u),mix(-17,-6.2,u*u)+5.9*pop+.25*Math.sin(t*1.8),mix(-6,1,u));seal.rotation.z=1.35*(1-sm(.6,1,u))+.06*Math.sin(t*2)*u;seal.rotation.y=(.35*Math.sin((t-L(7))*1.1))*pop;
  }}
export const cues=(L,X,DUR)=>[[0,'wind',.045,DUR,420,.6,1],[1,'bell',.14,660,1.4],[1.5,'bell',.12,880,1.2],[L(1)+1.5,'whoosh',.08,.6],[L(1)+2,'clang',.08],[L(2)+.3,'pop',.2,340],...[...Array(5)].map((_,i)=>[L(2)+1.4+i*.34,'drip',.16,700+i*90]),[L(2)+2.8,'whoosh',.12,1.6],[L(3)-.5,'rise',.08,2,160,420],...[...Array(16)].map((_,i)=>[L(3)+.4+i*.3,'drip',.15,500+(i*173)%700]),...[...Array(7)].map((_,i)=>[L(4)+.9+i*.8,'tick',.12]),[L(4)+2.4,'rise',.07,3.4,300,900],[L(5)+.3,'wind',.13,7,260,1.5,2],...[...Array(6)].map((_,i)=>[L(5)+1.2+i*.5,'clang',.035]),...[...Array(8)].map((_,i)=>[L(6)+1.2+i*.4,'drip',.12,620+i*50]),[L(7)+1.1,'whoosh',.14,.6],[L(7)+1.3,'pop',.26,300],[L(7)+2.6,'whoosh',.07,.8]];
