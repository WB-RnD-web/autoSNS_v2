import {sm,mix,path,back,clamp} from './lib.js';
const PI=Math.PI;
// 이 편에서 같이 쓰는 물건: 호롱, 알전구, 사람, 초가
function props(K){const {T,S,R}=K,P={};
 // 불꽃: f.up(t,세기,기울기)
 P.flame=(k,p,gl=1)=>{const g=K.grp(0,0,0,p);const pr=[[0,0],[.05,.03],[.075,.1],[.06,.2],[.028,.32],[0,.42]].map(a=>new T.Vector2(...a));const geo=new T.LatheGeometry(pr,14);
  const mk=(c,s,o)=>{const m=new T.Mesh(geo,new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,toneMapped:false,depthWrite:false,blending:T.AdditiveBlending,fog:false}));m.scale.setScalar(s);g.add(m);return m};
  mk(0xff8a1c,1,.85);mk(0xffe9a0,.62,1);const q=K.glow(0xff9a3a,2.6*gl,0,.2,0,g,.75);
  g.up=(t,a=1,lean=0)=>{g.visible=a>.01;if(!g.visible)return;const f=1+.07*Math.sin(t*11)+.05*Math.sin(t*23.7);g.scale.set(k*a,k*a*f,k*a);g.rotation.z=lean+.05*Math.sin(t*5.3);q.material.opacity=.7*a*(.92+.08*Math.sin(t*17));};return g};
 // 하얀 호롱
 P.jar=(k,p)=>{const g=K.grp(0,0,0,p);g.scale.setScalar(k);const pr=[[.13,0],[.21,.05],[.24,.16],[.19,.27],[.07,.31],[.06,.35]].map(a=>new T.Vector2(...a));K.add(new T.LatheGeometry(pr,24),K.std(0xf4f1e8,.3,{emissive:0x6a4a2a,emissiveIntensity:.25}),0,0,0,g);K.cyl(.09,.09,.04,0x8d8578,0,.33,0,g,16);K.cyl(.025,.025,.09,0x3a2f28,0,.36,0,g,8);g.f=P.flame(1,g);g.f.position.y=.43;return g};
 // 알전구(둥근 유리, 검은 소켓). b.on(0~1)
 P.bulb=(k,p)=>{const g=K.grp(0,0,0,p);g.scale.setScalar(k);const pr=[[0,-1],[.2,-.97],[.38,-.86],[.5,-.66],[.52,-.46],[.44,-.24],[.28,-.04],[.17,.12],[.15,.26]].map(a=>new T.Vector2(...a));
  g.gm=new T.MeshStandardMaterial({color:0xdfeaf2,roughness:.08,metalness:.1,transparent:true,opacity:.5,emissive:0xffd27a,emissiveIntensity:0,depthWrite:false});const gl=K.add(new T.LatheGeometry(new T.SplineCurve(pr).getPoints(26),36),g.gm,0,0,0,g);gl.castShadow=false;gl.renderOrder=2;
  K.cyl(.2,.22,.34,0x24211f,0,.22,0,g,20);K.cyl(.1,.2,.14,0x24211f,0,.55,0,g,16);
  g.fm=new T.MeshBasicMaterial({color:0x7a6a5a,toneMapped:false});for(const s of[-1,1]){const w=K.add(new T.CylinderGeometry(.012,.012,.5,6),g.fm,s*.1,-.06,0,g);w.rotation.z=s*.28;w.castShadow=false}const co=new T.CatmullRomCurve3([...Array(13)].map((_,i)=>new T.Vector3(-.17+i*.0283,-.32+(i%2)*.09,0)));K.add(new T.TubeGeometry(co,40,.018,6),g.fm,0,0,0,g).castShadow=false;
  g.g1=K.glow(0xffe4a6,3.8,0,-.45,0,g,0);g.g2=K.glow(0xffb84a,9,0,-.45,0,g,0);g.g1.renderOrder=g.g2.renderOrder=4;const c0=new T.Color(0x7a6a5a),c1=new T.Color(0xfff6d8);
  g.op=.5;g.on=a=>{g.gm.emissiveIntensity=1.5*a;g.gm.opacity=g.op+(.86-g.op)*a;g.fm.color.copy(c0).lerp(c1,Math.min(1,a*2.2));g.g1.material.opacity=.95*a;g.g2.material.opacity=.5*a;g.g1.visible=g.g2.visible=a>.01};g.on(0);return g};
 // 얼굴 없는 나무 인형에 머리카락과 팔. 앞은 +z. arm[0] 왼팔, arm[1] 오른팔(rotation.x 가 -면 앞으로 든다)
 const KD={gran:[0xdfe6dc,0x8fa6b0,0xb4b8bd,.92],mom:[0xf2e6cf,0xc8506a,0x2a221e,1],dad:[0xe9e4d6,0,0x26211e,1.06],boy:[0x3f6fa8,0,0x26211e,.68],girl:[0xe8b23a,0xd8452f,0x2a221e,.64],man2:[0x7d8f5a,0,0x26211e,1.04],mom2:[0xe7efe9,0x3f8a7a,0x2a221e,.97],gramp:[0xf5f3ea,0,0xe4e4e0,.98]};
 P.man=(kind,p,kk=1)=>{const [c,sk,hr,k]=KD[kind],g=K.grp(0,0,0,p),G=K.grp(0,0,0,g);G.scale.setScalar(k*kk);const d=K.doll({color:c},G);d.children[1].material=K.std(0xe9c9a4,.7);const h=K.std(hr,.85);
  const cap=K.add(new T.SphereGeometry(.325,20,12,0,PI*2,0,PI*.52),h,0,1.53,-.02,G);cap.rotation.x=-.42;if(sk){K.cyl(.33,.56,.78,sk,0,.0,0,G,20)}if(/gran|mom/.test(kind)){K.add(new T.SphereGeometry(.13,12,10),h,0,1.44,-.33,G);if(kind=='gran'){const b=K.cyl(.02,.02,.5,0xc9a23a,-.25,1.44,-.36,G,6);b.rotation.z=PI/2;b.position.set(0,1.44,-.36)}}if(kind=='girl')for(const s of[-1,1])K.add(new T.SphereGeometry(.11,10,8),h,s*.32,1.42,-.08,G);
  if(kind=='gramp'){K.cyl(.5,.52,.03,0x2c2a28,0,1.74,0,G,24);K.cyl(.2,.24,.3,0x2c2a28,0,1.76,0,G,20)}
  g.arm=[-1,1].map(s=>{const a=K.grp(s*.36,1.12,0,G);const m=K.add(new T.CapsuleGeometry(.09,.4,5,10),K.std(c,.75),0,-.24,0,a);m.castShadow=true;K.add(new T.SphereGeometry(.1,12,10),K.std(0xe9c9a4,.7),0,-.5,0,a);a.rotation.z=s*.12;return a});g.G=G;return g};
 const straw=K.tex(256,256,(x,w,h)=>{x.fillStyle='#c9a457';x.fillRect(0,0,w,h);for(let i=0;i<1500;i++){x.globalAlpha=.3;x.fillStyle=['#8f6f34','#e6c987','#a98442'][i%3];x.fillRect(R()*w,R()*h,2,10+R()*26)}x.globalAlpha=.55;x.strokeStyle='#6f5526';x.lineWidth=3;for(let i=0;i<=8;i++){x.beginPath();x.moveTo(i*32,0);x.lineTo(i*32,h);x.stroke()}for(let i=0;i<=5;i++){x.beginPath();x.moveTo(0,i*51);x.lineTo(w,i*51);x.stroke()}},3,1);
 P.loaf=()=>{const g=new T.SphereGeometry(1,36,12,0,PI*2,0,PI/2),A=g.attributes.position;for(let i=0;i<A.count;i++){const x=A.getX(i),y=A.getY(i),z=A.getZ(i),f=(v,e)=>Math.sign(v)*Math.pow(Math.abs(v),e);A.setXYZ(i,f(x,.62),Math.pow(Math.max(0,y),.86),f(z,.7))}g.computeVertexNormals();return g};
 P.strawM=K.std(0xffffff,1,{map:straw,side:T.DoubleSide});
 // 띠살문: 촘촘한 세로 살에 가로띠 세 군데
 const lat=(bg,ln)=>K.tex(192,320,(x,w,h)=>{x.fillStyle=bg;x.fillRect(0,0,w,h);x.fillStyle=ln;for(const r of[[0,0,w,11],[0,h-11,w,11],[0,0,11,h],[w-11,0,11,h]])x.fillRect(...r);for(let i=1;i<8;i++)x.fillRect(11+i*(w-22)/8-2,0,4,h);for(const [q,n]of[[.1,3],[.44,5],[.83,3]])for(let i=0;i<n;i++)x.fillRect(0,q*h+i*13,w,4)});
 P.doorT=lat('#efe4cb','#5a3d26');P.doorE=lat('#ffffff','#3a2616');
 P.winT=K.tex(256,256,(x,w,h)=>{x.fillStyle='#9fb6c6';x.fillRect(0,0,w,h);x.fillStyle='#f3f1ea';for(const r of[[0,0,w,16],[0,h-16,w,16],[0,0,16,h],[w-16,0,16,h],[w/2-9,0,18,h]])x.fillRect(...r)});P.winE=K.tex(256,256,(x,w,h)=>{x.fillStyle='#ffffff';x.fillRect(0,0,w,h);x.fillStyle='#4a3a28';for(const r of[[0,0,w,16],[0,h-16,w,16],[0,0,16,h],[w-16,0,16,h],[w/2-9,0,18,h]])x.fillRect(...r)});
 // 별하늘: s(세기,도는 각도). 꼬리 n 겹
 P.stars=(n=1,cnt=1300,size=30,ax=[0,1,0])=>{const a=new Float32Array(cnt*3);for(let i=0;i<cnt;i++){const u=R()*2-1,q=R()*PI*2,e=Math.sqrt(1-u*u);a.set([Math.cos(q)*e*2600,u*2600,Math.sin(q)*e*2600],i*3)}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(a,3));const v=new T.Vector3(...ax).normalize(),L=[...Array(n)].map((_,i)=>{const m=new T.Points(g,new T.PointsMaterial({color:0xe6eeff,size:size*(1-.35*i/n),map:K.glowT,transparent:true,opacity:0,depthWrite:false,fog:false,blending:T.AdditiveBlending}));m.frustumCulled=false;m.renderOrder=-1;S.add(m);return m});return(o,ang=0,lag=0)=>L.forEach((m,i)=>{m.visible=o>.01;m.material.opacity=o*(i?.55*(1-i/n):1);m.position.copy(K.C.position);m.quaternion.setFromAxisAngle(v,ang-lag*i)})};
 // 초가(앞은 +z, 처마 높이 약 2.9). h.lit(세기,색)
 P.hut=(o={},p=S)=>{const {w=8,d=4.6,x=0,y=0,z=0,ry=0,roof=0,win=0}=o,g=K.grp(x,y,z,p);g.rotation.y=ry;const mud=K.std(0xe2cba4,.95),wd=K.std(0x6a472c,.85);K.box(w+1.8,2.45,d+2.2,K.std(0x9d9486,1),0,-2,0,g);K.box(w,2.4,d,mud,0,.45,0,g);
  for(let i=0;i<=4;i++)K.box(.2,2.45,.2,wd,-w/2+w*i/4,.45,d/2+.02,g);K.box(w+.2,.2,.24,wd,0,2.7,d/2+.02,g);K.box(w*.52,.14,1.05,K.std(0xa9764a,.7),-w*.0,.72,d/2+.6,g);
  g.dm=new T.MeshStandardMaterial({map:win?P.winT:P.doorT,emissive:0xffb050,emissiveMap:win?P.winE:P.doorE,emissiveIntensity:0,roughness:.9});for(const i of[0,1,2,3]){const m=K.add(new T.PlaneGeometry(w/4-.5,1.75),g.dm,-w/2+w*(i+.5)/4,1.72,d/2+.03,g);m.castShadow=false}
  const r=roof?K.add((()=>{const s=new T.Shape();s.moveTo(-d/2-1.2,0);s.lineTo(0,1.7);s.lineTo(d/2+1.2,0);s.lineTo(d/2+1.2,-.16);s.lineTo(0,1.5);s.lineTo(-d/2-1.2,-.16);const e=new T.ExtrudeGeometry(s,{depth:w+1.6,bevelEnabled:false});e.rotateY(PI/2);e.translate(-w/2-.8,0,0);return e})(),K.std(roof,.8,{flatShading:true}),0,2.95,0,g):K.add(P.loaf(),P.strawM,0,2.72,0,g);if(!roof)r.scale.set(w/2+1.2,2.1,d/2+1.25);
  if(roof){const s=new T.Shape();s.moveTo(-d/2,0);s.lineTo(0,1.45);s.lineTo(d/2,0);const e=new T.ExtrudeGeometry(s,{depth:w,bevelEnabled:false});e.rotateY(PI/2);K.add(e,mud,-w/2,2.8,0,g)}
  g.lit=(a,c=0xffb050)=>{g.dm.emissive.setHex(c);g.dm.emissiveIntensity=a};return g};
 // 나무 전봇대(키 h). top 은 전깃줄이 닿는 자리
 P.pole=(h=9,c=0x7a5638,p=S)=>{const g=K.grp(0,0,0,p),m=K.std(c,.9),w=K.std(0xf3efe4,.3);K.cyl(.19,.3,h+1.5,m,0,-1.5,0,g,12);for(const [y,l]of[[h-.7,2.6],[h-1.7,2]]){K.box(l,.22,.22,m,0,y,.16,g);for(const s of[-1,1]){K.cyl(.1,.14,.3,w,s*l*.44,y+.17,.16,g,10)}}g.h=h;return g};
 // 늘어진 전깃줄. w.set(0~1)
 P.wire=(a,b,sag=.8,r=.03,p=S,c=0x23211f)=>{const pt=[...Array(9)].map((_,i)=>{const k=i/8;return new T.Vector3(mix(a[0],b[0],k),mix(a[1],b[1],k)-sag*4*k*(1-k),mix(a[2],b[2],k))}),cv=new T.CatmullRomCurve3(pt),g=new T.TubeGeometry(cv,20,r,5),m=new T.Mesh(g,K.std(c,.6));m.frustumCulled=false;p.add(m);const n=g.index.count;m.set=k=>{m.visible=k>.01;g.setDrawRange(0,Math.floor(clamp(k)*20)*(n/20))};m.pt=k=>cv.getPoint(clamp(k));return m};
 // 누렁이
 P.dog=(k=1,p=S)=>{const g=K.grp(0,0,0,p),G=K.grp(0,0,0,g);G.scale.setScalar(k);const m=K.std(0xd29a52,.9);const b=K.add(new T.CapsuleGeometry(.24,.6,6,14),m,0,.55,0,G);b.rotation.z=PI/2;for(const x of[-.3,.3])for(const z of[-.13,.13])K.cyl(.07,.07,.42,m,x,0,z,G,8);g.head=K.grp(.52,.82,0,G);K.add(new T.SphereGeometry(.23,16,12),m,0,0,0,g.head);const s=K.add(new T.SphereGeometry(.12,12,10),K.std(0xf0dcb8,.9),.2,-.05,0,g.head);s.scale.set(1.25,.8,.9);K.add(new T.SphereGeometry(.045,8,8),K.std(0x2a221e,.5),.35,-.02,0,g.head);for(const q of[-1,1]){const e=K.add(new T.ConeGeometry(.09,.2,8),m,-.05,.22,q*.12,g.head);e.rotation.z=.2}g.tail=K.grp(-.52,.7,0,G);const t=K.cyl(.05,.06,.4,m,0,0,0,g.tail,8);return g};
 return P}
export default function(K,L,X,DUR){const {T,R,S,C}=K,P=props(K);
 // 방: 노란 장판, 도배한 벽, 낮은 천장, 여닫이 띠살문 두 짝(뒷벽 오른쪽)
 const wt=K.tex(256,256,(x,a,b)=>{x.fillStyle='#efe2c6';x.fillRect(0,0,a,b);x.globalAlpha=.22;x.fillStyle='#a8915a';for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.beginPath();x.arc(i*64+32,j*64+(i%2)*32,4,0,7);x.fill();x.fillRect(i*64+31,j*64+(i%2)*32,2,18)}},3,2),wm=K.std(0xffffff,1,{map:wt}),bn=K.std(0x9a8a58,1),wd=K.std(0x8a5f3a,.8);
 K.box(9.6,.2,6.4,K.std(0xd9a748,.55),0,-.2,.2);K.box(5.95,2.95,.16,wm,-1.72,0,-2.9);K.box(.85,2.95,.16,wm,4.37,0,-2.9);K.box(2.75,.75,.16,wm,2.58,2.2,-2.9);K.box(.16,2.95,6.4,wm,-4.7,0,.2);K.box(.16,2.95,6.4,wm,4.72,0,.2);const ce=K.box(9.6,.1,6.4,K.std(0xe3d3b0,1),0,2.95,.2);ce.castShadow=false;
 K.box(5.95,.24,.03,bn,-1.72,0,-2.8);K.box(.85,.24,.03,bn,4.37,0,-2.8);K.box(.03,.24,6.4,bn,-4.6,0,.2);K.box(.03,.24,6.4,bn,4.62,0,.2);
 for(const x of[1.22,3.96])K.box(.12,2.2,.24,wd,x,0,-2.86);K.box(2.85,.13,.24,wd,2.59,2.1,-2.86);K.box(2.85,.1,.24,wd,2.59,0,-2.86);
 const dm=new T.MeshStandardMaterial({map:P.doorT,emissive:0x6f93e0,emissiveMap:P.doorE,emissiveIntensity:.5,roughness:.9,side:T.DoubleSide});const door=[0,1].map(i=>{const s=i?-1:1,g=K.grp(i?3.9:1.28,.1,-2.86);K.add(new T.PlaneGeometry(1.3,2),dm,s*.655,1,0,g);return g});
 // 천장에 매단 메주
 K.box(2.2,.07,.07,wd,-3.3,2.72,-1.9);for(let i=0;i<4;i++){const x=-4.1+i*.52;K.cyl(.012,.012,.42,0xcaa75e,x,2.32,-1.9,S,5);K.rbox(.3,.36,.24,.06,0x9a6a3c,x,1.98,-1.9)}
 // 문 밖: 달밤의 산골(전깃불 없음)
 const gm=K.std(0x4a6a86,1);const gd=new T.Mesh(new T.PlaneGeometry(900,900,20,20),gm);gd.rotation.x=-PI/2;gd.position.set(0,-1.2,-455);S.add(gd);K.hills(13,300,420,60,120,0x22365c).fog=true;
 const far=[[4,-16,.1],[12,-24,-.2],[-1.5,-33,.2],[20,-38,-.3],[7,-46,0],[15,-60,.1],[27,-66,0]].map(([x,z,r])=>{const h=P.hut({x,y:-1.2+(-z-14)*.075,z,ry:r-.12,w:7});h.lit(.5,0xff8a30);return h});K.round(26,i=>[-14+(i*37%60),-20-(i*23%60),3+(i%3),-1.2],[0x2f4a44,0x35503f]);const moon=K.add(new T.SphereGeometry(9,24,16),new T.MeshBasicMaterial({color:0xfff3cf,fog:false,toneMapped:false}),66,74,-330);K.glow(0xbfd2ff,80,66,74,-326,S,.5);
 // 등잔대와 호롱
 const wk=K.std(0x5a3b24,.8);const st=K.grp(0,0,.35);K.cyl(.34,.4,.08,wk,0,0,0,st,24);K.cyl(.045,.055,.78,wk,0,.08,0,st,10);K.cyl(.26,.2,.06,wk,0,.86,0,st,24);const jar=P.jar(.92,st);jar.position.y=.92;const FY=.92+.43*.92;
 // 세간: 반닫이와 이불, 책상과 공책, 반짇고리
 K.rbox(1.7,.85,.75,.04,0x7a4528,-3.75,0,-2.3);for(const q of[-.5,0,.5])K.box(.16,.16,.03,K.std(0xd9a53a,.3,{metalness:.6}),-3.75+q,.35,-1.91);[[0xd8452f,.85],[0x3f8a7a,1.09],[0xe8c25a,1.33],[0xe58aa0,1.57]].forEach(([c,y],i)=>K.rbox(1.45,.23,.62,.1,c,-3.75+(i%2)*.05,y,-2.3));
 const dk=K.grp(-1.15,0,.75);K.box(1.05,.06,.62,K.std(0x9a6a40,.7),0,.36,0,dk);for(const a of[-1,1])for(const b of[-1,1])K.box(.06,.36,.06,wd,a*.45,0,b*.24,dk);const nb=K.box(.52,.03,.36,0xfffaf0,0,.42,0,dk);for(let i=0;i<4;i++)K.box(.4,.005,.012,0x7a8fb0,0,.452,-.11+i*.07,dk);const pc=K.cyl(.014,.014,.26,0xe0a21c,.14,.45,.05,dk,6);pc.rotation.set(.9,0,.6);
 const bk=K.cyl(.26,.2,.2,0xc4884a,1.15,0,1.05,S,20);[[0xd8452f,-.08],[0x2d6fc4,.09]].forEach(([c,x])=>{const q=K.cyl(.06,.06,.13,c,1.15+x,.2,1.05,S,12);q.rotation.z=.3});
 // 식구
 const fam=[['gran',-1.5,-.55,.62,-3.2],['mom',1.45,-.25,.62,3.4],['girl',.75,-1.15,.8,2.4],['boy',-.72,-1.05,.8,-2.6],['dad',-2.45,.1,.62,-4.2]].map(([k,x,z,s,fx],i)=>{const g=P.man(k,S,s);g.q=[x,z,fx,L(1)+.15+i*.55];g.rotation.y=Math.atan2(0-x,.9-z);return g});const boy=fam[3];
 // 성냥 든 손(할머니 소매)
 const hd=K.grp(0,0,0);const sl=K.add(new T.CapsuleGeometry(.11,1.5,6,12),K.std(0xdfe6dc,.8),.85,-.18,0,hd);sl.rotation.z=PI/2-.25;K.add(new T.SphereGeometry(.115,14,12),K.std(0xe9c9a4,.7),0,.03,0,hd);const mt=K.grp(-.02,.08,0,hd);mt.rotation.z=.85;K.box(.035,.46,.035,0xe9cf9a,0,0,0,mt);K.add(new T.SphereGeometry(.042,10,8),K.std(0xb0302a,.7),0,.48,0,mt);const mf=P.flame(.75,mt,1.1);mf.position.y=.44;
 const mb=K.grp(-.52,1.2,.62);K.box(.5,.16,.3,0xc7402f,0,0,0,mb);K.box(.51,.1,.02,0x3a2622,0,.03,.155,mb);K.box(.3,.005,.2,0xffe9b0,0,.162,0,mb);
 const sp=[...Array(14)].map((_,i)=>{const g=K.glow(i%2?0xffd27a:0xff8a3a,.12,0,0,0,S,0);g.a=R()*6.28;g.v=.5+R()*.9;return g});
 // 그림자 강아지(벽)
 const shT=f=>K.tex(512,512,(x)=>{x.filter='blur(5px)';x.fillStyle='#1c0f06';x.beginPath();f(x);x.fill()});
 const up=shT(x=>{x.moveTo(60,420);x.quadraticCurveTo(70,300,130,250);x.quadraticCurveTo(110,170,92,92);x.quadraticCurveTo(150,120,190,190);x.quadraticCurveTo(230,180,262,196);x.quadraticCurveTo(330,232,452,250);x.quadraticCurveTo(482,262,470,286);x.quadraticCurveTo(400,304,300,300);x.quadraticCurveTo(250,330,236,420)}),lo=shT(x=>{x.moveTo(0,230);x.quadraticCurveTo(120,250,240,250);x.quadraticCurveTo(262,268,240,286);x.quadraticCurveTo(120,330,0,310)});
 const smt=m=>new T.MeshBasicMaterial({map:m,transparent:true,opacity:0,depthWrite:false});const dog=K.grp(0,0,-2.79),d1=new T.Mesh(new T.PlaneGeometry(2.3,2.3),smt(up)),jp=K.grp(-.12,-.2,.01,dog),d2=new T.Mesh(new T.PlaneGeometry(1.5,1.5),smt(lo));d2.position.set(.66,-.06,0);dog.add(d1);jp.add(d2);dog.renderOrder=3;
 const pl=new T.PointLight(0xffa24a,0,16,1.5);pl.castShadow=true;pl.shadow.mapSize.set(1024,1024);pl.shadow.bias=-.004;pl.shadow.radius=3;S.add(pl);const fil=new T.PointLight(0xff9a50,0,9,1.6);fil.position.set(0,2.2,3.4);S.add(fil);const mo=new T.PointLight(0x7f9fe8,0,12,1.4);mo.position.set(2.6,1.9,-2.1);S.add(mo);
 const smk=K.smoke(12,{color:0xb9c2d4});
 const ST=1.75,LI=3.5,BL=X(4)-.55;
 const cam=[[0,.95,1.62,2.5,.05,1.38,.4],[LI+.4,.35,1.5,2.35,0,1.32,.3],[L(1)+.6,.1,1.62,3.3,0,1.2,0],[X(1),-.3,2.05,5.7,-.1,1.1,-.8],[L(2),-.5,2.0,5.3,-.4,1.3,-1.4],[X(2)+1.2,-.9,1.8,4.3,-.8,1.5,-2.6],[L(3)-.6,-.2,1.8,4.6,.1,1.35,-2.2],[L(3)+2.2,1.7,1.65,2.6,2.3,1.45,-2.6],[L(3)+4.2,2.55,1.68,-.9,2.95,1.95,-5.4],[X(3)-2.5,2.6,1.7,-1.1,3.05,2.0,-5.7],[X(3)+.1,2.0,1.66,1.35,1.75,1.6,-2.6],[BL-.1,.95,1.57,3.05,.35,1.33,-.2],[BL+.8,.92,1.57,3.05,.32,1.33,-.2],[DUR,1.0,1.75,3.6,.5,1.35,-.6]];
 return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),44);K.env('night','night',0,60,620,14,0,0,0);K.hud('','',0);K.note('',0);
  const m=sm(ST,ST+.25,t)*(1-sm(LI+.55,LI+.9,t)),j=sm(LI-.15,LI+.5,t)*(t<BL?1:1-sm(BL,BL+.75,t)),lit=Math.max(m*.75,j),fk=1+.05*Math.sin(t*11)+.03*Math.sin(t*23.7);
  K.sun.intensity=.25;K.hemi.intensity=.42+.35*lit;K.hemi.color.setHex(0x5f78b8);K.hemi.groundColor.setHex(0x3a2a22);
  // 성냥: 갑에 대고 긋고, 심지로 가져가고, 흔들어 끈다
  const a=sm(.0,1.2,t),b=sm(ST-.28,ST,t),d=sm(ST+.5,LI,t),e=sm(LI+.4,LI+1.3,t);hd.visible=e<.99;hd.position.set(mix(mix(mix(.75,-.2,a),.28,b),.36,d)+e*1.6,mix(mix(1.02,1.0,a),1.08,d)+e*.1-.1*Math.sin(PI*clamp((t-ST)/(LI-ST))) ,mix(.78,.42,d)+e*.6);mf.up(t,m,-.5+.2*Math.sin(t*3));
  mb.position.y=1.2-1.4*sm(ST+.4,ST+1.2,t);mb.visible=t<ST+1.2;
  sp.forEach(g=>{const u=t-ST;g.visible=u>0&&u<.7;if(g.visible){g.position.set(-.02+Math.cos(g.a)*g.v*u,1.4+Math.sin(g.a)*g.v*u-1.6*u*u,.78);g.material.opacity=1-u/.7}});
  const lean=t>BL-.8&&t<BL+.3?-.5*sm(BL-.8,BL-.1,t):0;jar.f.up(t,j,lean+.08*Math.sin(t*2.2));
  pl.intensity=(j*11+m*5)*fk;if(j>.4)pl.position.set(.04*Math.sin(t*9),FY+.3,.35);else pl.position.set(.02,1.5,.62);fil.intensity=3.2*lit*fk;mo.intensity=2.6*(1-.75*lit)+3*sm(L(3)+1.6,L(3)+3,t)*(1-sm(X(3),L(4),t));
  fam.forEach((g,i)=>{const k=sm(g.q[3],g.q[3]+1.1,t);g.visible=k>.001;const x=mix(g.q[2]*1.25,g.q[0],k);g.position.set(x,.1*Math.abs(Math.sin(k*PI*3))+.012*Math.sin(t*1.7+i),g.q[1]);g.G.rotation.z=.02*Math.sin(t*1.1+i*2)});
  // 아이 손이 그림자 강아지를 만든다
  const h=sm(L(2)-.3,L(2)+.7,t)*(1-sm(L(3)+.2,L(3)+1.2,t)),bark=Math.max(0,Math.sin((t-L(2))*4.6))**2*(Math.sin((t-L(2))*1.15)>-.35?1:0);boy.arm.forEach((q,s)=>{q.rotation.x=-2.35*h;q.rotation.z=(s?1:-1)*(.12-.5*h)+.15*h*bark});
  dog.visible=h>.01;dog.position.x=-1.6+1.75*Math.sin((t-L(2))*.62)*1.0+.2;dog.position.y=1.92+.05*Math.sin(t*4.6);dog.scale.x=Math.cos((t-L(2))*.62)>=0?1:-1;d1.material.opacity=d2.material.opacity=Math.min(.95,.86*h*fk);jp.rotation.z=-.1-.42*bark;
  // 문이 열린다
  const o=sm(L(3)+1.4,L(3)+3.2,t)*(1-sm(X(3)+.4,L(4)+.7,t));door[0].rotation.y=1.9*o;door[1].rotation.y=-1.9*o;far.forEach((q,i)=>q.dm.emissiveIntensity=.55+.12*Math.sin(t*3+i));
  const s=t>BL?1-sm(BL+2.6,BL+4,t):0;smk(t,0,FY+.12,.35,{rise:.8,size:.2,speed:.3,wind:.2,spread:.04,a:.6*s*sm(BL,BL+.4,t)})}}
export const cues=(L,X,DUR)=>{const ST=1.75,LI=3.5,BL=X(4)-.55,c=[[0,'wind',.05,DUR,260,.6,1.2],[ST-.25,'whoosh',.3,.35,1800,7000],[ST,'whoosh',.26,1.1,300,2400],[ST+.05,'flap',.3],[LI-.1,'whoosh',.14,.8,240,1500],[LI+.1,'bell',.1,523,1.8],[LI+.9,'flap',.14]];
 for(let i=0;i<5;i++)for(let k=0;k<3;k++)c.push([L(1)+.3+i*.55+k*.3,'thud',.09,120+i*12,.16]);
 for(let k=0;k<4;k++)c.push([X(2)+.35+k*1.366,'pop',.13,k%2?300:260],[X(2)+.53+k*1.366,'pop',.1,k%2?250:220]);c.push([L(3)+1.4,'whoosh',.16,1.5,200,1200],[L(3)+3.1,'thud',.12,110,.25],[BL-.6,'whoosh',.3,.9,500,3600],[BL+.05,'thud',.08,70,.4],[BL+.9,'bell',.07,392,2]);
 // 풀벌레
 for(let i=0;i<Math.floor(DUR/1.7);i++)for(let k=0;k<4;k++)c.push([.4+i*1.7+k*.07,'tick',.05]);return c}
