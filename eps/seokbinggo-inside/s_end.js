import {sm,mix,path,back} from './lib.js';
export default function(K,L,X,DUR){const {T,R,S}=K;
  const st=K.stage('village',{sky:'dusk',open:48});
  const white=K.std(0xf4f8ff,.9,{emissive:0x4a5a78,emissiveIntensity:.35});
  const flat=(r,mat,x,y,z)=>{const m=new T.Mesh(new T.CircleGeometry(r,64),mat);m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.receiveShadow=true;S.add(m);return m};
  flat(58,K.std(0xdfe7f2,.95,{transparent:true,opacity:.82}),0,.03,0);
  // 닫힌 석빙고 언덕
  const H=K.grp(0,0,-34);
  const dome=(th,mat,a,b,c)=>{const m=K.add(new T.SphereGeometry(1,56,18,0,Math.PI*2,0,th),mat,0,0,0,H);m.scale.set(a,b,c);m.receiveShadow=true;return m};
  dome(Math.PI/2,K.std(0x87905a,1,{emissive:0x2a2e18,emissiveIntensity:.4}),20,11,14);
  const capM=K.std(0xf4f8ff,.9,{emissive:0x4a5a78,emissiveIntensity:.35,transparent:true,opacity:0});
  const cap=dome(1.18,capM,20.25,11.3,14.25);
  const flakes=[...Array(300)].map(()=>{const ph=Math.sqrt(R())*1.2,th=R()*Math.PI*2;return{p:[20*Math.sin(ph)*Math.cos(th),11*Math.cos(ph),14*Math.sin(ph)*Math.sin(th)],a:.6+ph*4+R()*2.5,s:.6+R()*1}});
  const q=K.inst(new T.SphereGeometry(1,10,8),white,300,()=>{},H),o=new T.Object3D();
  const stone=K.std(0xa9a49a,.9,{emissive:0x35322c,emissiveIntensity:.4});
  for(const x of[-2.6,2.6])K.box(1.4,4.2,3,stone,x,0,14,H);
  K.box(7.4,1.1,3.4,stone,0,4.2,14,H);K.box(7.6,.45,3.6,white,0,5.3,14,H);
  K.box(3.8,4.2,.4,K.std(0x5a3b24,.8,{emissive:0x24160c,emissiveIntensity:.5}),0,0,14.6,H);
  for(const y of[1,3])K.box(3.8,.22,.1,0x2b2b2e,0,y,14.85,H);
  // 얼음 뜨던 철: 새끼줄 감은 얼음덩이가 문 앞으로
  const iceM=K.std(0xbfeaff,.12,{transparent:true,opacity:.85,emissive:0x3f8fc0,emissiveIntensity:.55});
  const ice=[0,1,2].map(i=>{const g=K.grp(0,0,-15.5);K.rbox(2.8,2.2,2.4,.2,iceM,0,.35,0,g);K.box(.22,2.32,2.52,0xc99a4a,0,.3,0,g);K.box(3.2,.35,2.8,0x6b4626,0,0,0,g);K.glow(0x9fdcff,5,0,1.6,1.4,g,.35);return g});
  // 집과 노란 창
  const homes=[[-19,-6,.35],[19,-5,-.35],[-27,11,.7],[27,10,-.7],[-33,-22,.3],[33,-21,-.3]].map(([x,z,ry],i)=>{const h=K.house({w:8,d:6,h:3.4,rh:2.4,wall:0xe9dcc3,roof:0x4a4f5c,x,z,ry});const g=K.glow(0xffc15a,7,x+Math.sin(ry)*3.8,2,z+Math.cos(ry)*3.8,S,0);return{h,g,a:.3+i*.45}});
  // 장독과 눈 모자
  const jp=i=>[-8.6+(i%4)*1.9+(i/4|0)*.6,5+(i/4|0)*2.3,i<4?1:.8];
  K.jars(7,jp);
  const jcap=[...Array(7)].map((_,i)=>{const [x,z,s]=jp(i);const m=K.add(new T.SphereGeometry(.6,16,10),white,x,1.5*s,z);m.userData.s=s;return m});
  // 우물
  const W=K.grp(1,0,10);
  const sm1=K.std(0x8f8c86,.95,{emissive:0x2c2a26,emissiveIntensity:.4});
  for(let j=0;j<3;j++)for(let i=0;i<16;i++){const a=(i+j*.5)/16*Math.PI*2;const b=K.rbox(.72,.47,.45,.12,sm1,Math.cos(a)*1.95,j*.5,Math.sin(a)*1.95,W);b.rotation.y=-a+Math.PI/2}
  const water=new T.Mesh(new T.CircleGeometry(1.75,40),K.std(0x2e6f96,.15,{metalness:.3,emissive:0x174a66,emissiveIntensity:.6}));water.rotation.x=-Math.PI/2;water.position.y=.95;W.add(water);
  const wood=K.std(0x8a5a32,.8,{emissive:0x2e1c0e,emissiveIntensity:.5,side:T.DoubleSide});
  for(const x of[-2.6,2.6])K.box(.3,6,.3,wood,x,0,0,W);
  K.box(5.8,.3,.35,wood,0,6,0,W);K.box(5.8,.14,.4,white,0,6.3,0,W);
  const B=K.grp(0,4,0,W);
  K.add(new T.CylinderGeometry(1.05,.85,.9,24,1,true),wood,0,.45,0,B);
  for(const y of[.15,.75]){const h=K.add(new T.TorusGeometry(y>.5?1.03:.9,.06,8,32),K.std(0x34343a,.6),0,y,0,B);h.rotation.x=Math.PI/2}
  const skin=K.tex(256,128,(x,w,h)=>{x.fillStyle='#3f9a3c';x.fillRect(0,0,w,h);x.strokeStyle='#123f1c';x.lineWidth=11;for(let i=0;i<11;i++){x.beginPath();for(let y=0;y<=h;y+=8)x.lineTo(i*w/11+10+((y/8)%2?6:-6),y);x.stroke()}});
  K.add(new T.SphereGeometry(.92,32,24),K.std(0xffffff,.35,{map:skin,emissive:0xffffff,emissiveMap:skin,emissiveIntensity:.25}),0,.95,0,B);
  K.cyl(.05,.07,.25,0x5a4a20,0,1.83,0,B,8);
  for(const x of[-.98,.98]){const r=K.box(.07,1.9,.07,0xd9b473,x*.5,.8,0,B);r.rotation.z=x*.5}
  const rope=K.cyl(.05,.05,1,0xd9b473,0,0,0,W,8);
  const rip=[0,1,2].map(()=>{const m=new T.Mesh(new T.TorusGeometry(1,.035,6,48),new T.MeshBasicMaterial({color:0xdff6ff,transparent:true,depthWrite:false}));m.rotation.x=Math.PI/2;m.position.y=.98;W.add(m);return m});
  // 여름 기억의 동그란 빛
  const add=(c)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:0,depthWrite:false});
  const grass=flat(1,add(0x74c94a),1,.09,10),sun=flat(1,add(0xffe27a),1,.12,10);sun.material.blending=T.AdditiveBlending;
  const ring=new T.Mesh(new T.TorusGeometry(1,.035,8,96),add(0xfff0a8));ring.rotation.x=Math.PI/2;ring.position.set(1,.25,10);S.add(ring);
  const flowers=[...Array(36)].map((_,i)=>{const a=R()*6.28,r=2.6+R()*2.8;const g=K.grp(1+Math.cos(a)*r,0,10+Math.sin(a)*r);K.cyl(.04,.04,.45,0x2f8a2f,0,0,0,g,6);K.add(new T.SphereGeometry(.17,10,8),K.std([0xffe14a,0xff6f91,0xffffff][i%3],.6,{emissive:[0x806a10,0x80283a,0x666666][i%3]}),0,.5,0,g);g.userData.r=r;return g});
  const halo=K.glow(0xffd36a,13,1,2.5,8,S,0);
  const warm=new T.PointLight(0xffc060,0,18,1.4);warm.position.set(1,5,13);S.add(warm);
  const snow=K.fall(1100,[90,42,100],new T.SphereGeometry(.07,6,5),new T.MeshBasicMaterial({color:0xffffff}));
  const cam=[[0,10,14,26,0,5,-30],[L(0)+4,3,11,11,0,5,-30],[X(0)-.6,-4,10,7,0,3.5,-26],[L(1)+1,3,9,24,.8,1.8,10],[X(1),-1.5,8.2,22.5,.8,1.6,10],[L(2)+1.6,-4,10,28,-1,1.8,4],[L(2)+5,0,21,42,0,7,-22],[DUR,3,38,56,0,23,-50]];
  return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),44);st.up(t);K.hud('','',0);K.note('',0);
    capM.opacity=sm(2,8.5,t);cap.visible=capM.opacity>.01;
    flakes.forEach((f,i)=>{const k=back(f.a,f.a+.7,t);o.position.set(f.p[0],f.p[1]+mix(2.5,0,sm(f.a,f.a+.6,t)),f.p[2]);const s=f.s*Math.max(.001,k);o.scale.set(s*1.15,s*.26,s*1.15);o.updateMatrix();q.setMatrixAt(i,o.matrix)});q.instanceMatrix.needsUpdate=true;
    jcap.forEach((m,i)=>{const s=m.userData.s,k=.55+.45*sm(1+i*.3,9,t);m.scale.set(s*k*1.1,s*k*.45,s*k*1.1)});
    homes.forEach(v=>{const k=sm(v.a,v.a+.4,t);v.h.wm.emissiveIntensity=.05+1.8*k;v.g.material.opacity=.6*k});
    ice.forEach((g,i)=>{const a=L(0)+4.9+i*.55,k=back(a,a+.5,t)*(1-sm(X(0)+.1,X(0)+.8,t));g.visible=k>.01;g.scale.setScalar(1.7*Math.max(.01,k));g.position.x=[-7.5,7.5,13][i]+mix(9,0,sm(a,a+1.8,t))});
    const m=sm(L(1)-.3,L(1)+1.5,t)*(1-sm(L(2)-.4,L(2)+1.6,t)),r=Math.max(.01,6*m);
    for(const d of[grass,sun,ring]){d.visible=m>.01;d.scale.set(r,r,d===ring?1:r)}
    grass.material.opacity=.95*m;sun.material.opacity=.18*m;ring.material.opacity=m;halo.material.opacity=.38*m;warm.intensity=45*m;
    flowers.forEach(g=>{const k=m*sm(g.userData.r-.5,g.userData.r+.3,r);g.visible=k>.01;g.scale.setScalar(Math.max(.01,k))});
    const d=sm(L(1)+2,X(1)-1.6,t),by=mix(4.2,.45,d)+(d>=1?.08*Math.sin(t*2.4):0)-1.9*sm(L(2)+.5,L(2)+3,t);
    B.position.y=by;B.rotation.z=.07*Math.sin(t*2.2)*(1-d);B.visible=t>L(1)-.3&&by>-1.2;
    const top=Math.max(.95,by+2.2);rope.position.y=B.visible?top:1;rope.scale.y=6-rope.position.y;
    const hit=L(1)+2+(X(1)-3.6-L(1))*.65;
    rip.forEach((p,i)=>{const u=((t-hit)*.7+i/3)%1,on=t>hit&&t<L(2)+2;p.visible=on;const s=1.05+Math.max(0,u)*.65;p.scale.set(s,s,1);p.material.opacity=on?.85*(1-u):0});
    snow(t,.06,0,0,0,1)}}
export const cues=(L,X,DUR)=>[[0,'wind',.09,DUR,300,1.5,2],[L(0)+.3,'bell',.08,420,1.8],...[0,1,2].map(i=>[L(0)+5.4+i*.55,'thud',.16,90,.3]),[L(1),'rise',.08,1.4,300,720],[L(1)+1.2,'bell',.14,660,1.4],[L(1)+4.4,'drip',.3,520],[L(1)+4.8,'drip',.2,700],[L(2),'whoosh',.14,1.4,900,250],[L(2)+3,'bell',.09,520,2],[X(2)+1,'bell',.12,390,2.4]];
