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
// 산골짜기: 가운데 개울, 층층이 논, 뒤쪽 산. H(x,z) 가 땅 높이
const CX=z=>-32+9*Math.sin(z*.024+.6);
const H=(x,z)=>{const u=Math.abs(x+12),n=2.2*Math.sin(x*.05+z*.03)+1.6*Math.sin(z*.07-x*.02);let q=Math.max(0,Math.min(6.999,(u-38)/8.5));const f=Math.floor(q);let y=(f+sm(.78,1,q-f))*1.5;y+=sm(92,128,u)*(u-92)*.42+n*2*sm(92,120,u);const b=sm(78,205,-z);y+=b*(52-24*Math.exp(-((x-6)**2)/900))+n*1.6*b;const d=Math.abs(x-CX(z));y+=3.4*sm(-38,-44,z)*sm(6,13,d)*(1-sm(60,75,u));y-=1.5*(1-sm(2.4,5.5,d))*(1-b);const r=Math.hypot(x-1,z-3);return y*sm(17,24,r)};
function land(K,o={}){const {T,S,R}=K,{gold=1,hills=1,clear=null}=o,g=new T.PlaneGeometry(420,420,150,150);g.rotateX(-PI/2);g.translate(-12,0,-60);const A=g.attributes.position,C=new Float32Array(A.count*3),c=new T.Color();
 const PC=gold?[0xe2bb48,0xd9ae3e,0xcaa85a,0xe8c65c,0xb7b45a]:[0x6f9a4a,0x7fa850,0x5f8c46,0x8ab35a,0x6b9450];
 for(let i=0;i<A.count;i++){const x=A.getX(i),z=A.getZ(i),y=H(x,z),u=Math.abs(x+12);A.setY(i,y);const e=Math.abs(H(x+1.4,z)-y)+Math.abs(H(x,z+1.4)-y),r=Math.hypot(x-1,z-3);let h=PC[Math.abs((Math.floor((x+40)/17)*7+Math.floor((z+200)/13)*5))%5];if(u>92||z<-92)h=[0x8f9a4c,0x9b954a,0x879650,0xa8914a][Math.abs(Math.floor(x/9)*3+Math.floor(z/8))%4];else if(e>.55)h=0x86944a;if(r<21)h=0xcdb083;c.setHex(h);const v=.93+.12*R();C.set([c.r*v,c.g*v,c.b*v],i*3)}
 g.setAttribute('color',new T.BufferAttribute(C,3));g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:1}));m.receiveShadow=true;S.add(m);
 const P=[],ix=[];for(let i=0;i<=60;i++){const z=120-i*4.2,x=CX(z);P.push(x-3.6,-.5,z,x+3.6,-.5,z);if(i<60){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}}const wg=new T.BufferGeometry();wg.setAttribute('position',new T.Float32BufferAttribute(P,3));wg.setIndex(ix);wg.computeVertexNormals();const wm=K.std(0x4f93c4,.18,{metalness:.3,side:T.DoubleSide});const w=new T.Mesh(wg,wm);S.add(w);
 K.ground(2600,['#8f9a5a','#a89a50','#7f9450'],60,'#98a05a').position.y=-3;if(hills)K.hills(20,430,900,90,220,gold?0xa08a4a:0x6f9460);
 const tr=[];while(tr.length<300){const x=-12+(R()-.5)*400,z=-255+R()*340,u=Math.abs(x+12);if(u<98&&z>-100)continue;if(Math.abs(x-6)<20&&z<-60&&z>-190)continue;if(clear&&Math.hypot(x-clear[0],z-clear[1])<13)continue;tr.push([x,z,5+R()*5,H(x,z)-.6])}K.round(200,i=>tr[i],gold?[0xd98a34,0xc4562c,0xe2b23e,0x7d9450]:[0x4f8a44,0x5f9a4a,0x477f42]);K.pine(100,i=>{const q=tr[200+i];return[q[0],q[1],q[2]*1.9,q[3]]},0x3f7048);
 return{m,wm}}

export default function(K,L,X,DUR){const {T,R,S,C}=K,P=props(K);land(K);
 const home=P.hut({x:6,z:-8.5});K.jars(7,i=>[13+(i%3)*1.7,-3-(i/3|0)*1.8,.75+(i%3)*.16]);
 const RF=[0,0,0x4f7d96,0,0xb5553a,0,0x5b8a5a,0,0,0x4f7d96],ten=[...Array(10)].map((_,i)=>{const b=i>4,x=-26.5+(i%5)*13.2+(b?1.5:0)+(i%2)*.8,z=b?-50:-31;const h=P.hut({x,y:H(x,z)+.4,z,ry:(i%3-1)*.07,w:7.4,d:4.2,roof:RF[i]});return h});
 const LP=P.pole(9.5);LP.position.set(-6.5,0,2.2);const eave=[2.2,3.05,-5];[[-12,-22],[-9.5,-8]].forEach(([x,z])=>{const g=P.pole(10.5);g.position.set(x,H(x,z),z)});
 // 마당 한가운데로 늘인 줄과 알전구
 const BX=.2,BZ=.6,YB=4.35;P.wire([-6,8.6,2.2],[eave[0],eave[1]+.6,eave[2]],.2,.035);P.wire([-6.3,7.4,2.2],[8.6,5.6,3.4],1.1,.035);const p2=K.cyl(.12,.16,6,0x6a472c,8.6,0,3.4,S,10);const cord=K.cyl(.022,.022,1,0x23211f,0,0,0,S,6);cord.geometry.translate(0,-.5,0);const bg=K.grp(BX,5.55,BZ),bl=P.bulb(.82,bg);bl.position.y=-1.15;cord.position.set(0,0,0);bg.add(cord);cord.scale.y=.7;
 // 평상
 const ps=K.grp(BX+1.5,0,BZ+.1);K.box(2.6,.14,1.9,0xb07f4e,0,.42,0,ps);for(let i=0;i<6;i++)K.box(.03,.02,1.9,0x6a472c,-1.05+i*.42,.56,0,ps);for(const a of[-1,1])for(const b of[-1,1])K.box(.16,.42,.16,0x8a5f3a,a*1.15,0,b*.8,ps);
 // 사람들: [모습, 자리, 각도]
 const N=[['gran',1.55,.2],['mom',3.4,-1.9],['dad',-3.1,-1.6],['boy',-1.5,-1.5],['girl',-.55,-2.1],['gramp',-4.7,.1],['mom2',-4.3,-3.3],['man2',-1.9,-3.6],['mom',-6.2,-2.0],['boy',-3.2,.9],['girl',4.9,.3],['dad',5.2,-2.4],['mom2',.6,-3.9],['gran',-7.4,.3],['man2',6.7,-.6],['boy',3.4,1.6],['mom',-2.9,-5.1],['gramp',4.0,-4.2],['girl',-5.4,1.9],['dad',-.4,-5.4],['mom2',7.4,-3.4],['boy',-7.1,-4]].map(([k,x,z],i)=>{const g=P.man(k,S,1.05);const s=x<0?-1:1,far=9+Math.abs(x)*.9;g.q=[x,z,x+s*far*(x>-1&&x<1?0:1),z+(Math.abs(x)<1?-7:2-(i%3)*2),L(0)-2.1+(i%8)*.62];g.f=Math.atan2(BX-x,BZ+.4-z);g.rotation.y=g.f;
  const ln=K.grp(.36,.62,.52,g.G);const j=P.jar(.78,ln);g.j=j;K.cyl(.012,.012,.42,0x5a3b24,0,.3,0,ln,5).visible=false;g.arm[1].rotation.x=-1.05;g.off=X(1)-1.9+((i*7)%22)*.27;return g});
 const gran=N[0];const dg=P.dog(1.15);dg.position.set(-1.9,0,.9);dg.rotation.y=-.5;
 // 불빛: 전구, 호롱불들(둘로 뭉쳐서)
 const bp=new T.PointLight(0xffcf80,0,60,1.25);bp.position.set(BX,4.0,BZ+.1);bp.castShadow=true;bp.shadow.mapSize.set(1024,1024);bp.shadow.bias=-.004;bp.shadow.radius=2;S.add(bp);const fl=[[-4,-1],[4.2,-1]].map(([x,z])=>{const q=new T.PointLight(0xff9a48,0,13,1.4);q.position.set(x,1.6,z+1);S.add(q);return q});const fr=new T.PointLight(0xffc27a,0,30,1.2);fr.position.set(0,5,12);S.add(fr);
 const pool=new T.Mesh(new T.CircleGeometry(17,40),new T.MeshBasicMaterial({map:K.glowT,color:0xffc060,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false}));pool.rotation.x=-PI/2;pool.position.set(BX,.06,BZ);S.add(pool);
 // 별
 const stars=P.stars(1,1500,30);
 const puff=K.smoke(8,{color:0xffffff}),moth=[0,1,2].map(()=>K.glow(0xfff6dc,.22,0,0,0,S,0));
 const ON=L(2)+.12,BW=[L(3)+.75,L(3)+2.3,X(3)+.9];
 const cam=[[0,-3,3.6,17.5,.3,2.9,-2],[X(0),1.2,3.2,15,.2,2.8,-2],[L(1)-.5,1.2,3.0,11.5,.2,2.9,-1.5],[L(1)+2.2,-.5,2.7,6.6,.2,4.0,0],[X(1)-.6,-1.6,3.2,8.4,.1,3.5,-.5],[X(1)+3.2,-2.2,3.6,13,.1,3.7,-2],[ON-.6,-1.6,3.2,10.6,.15,3.9,-1],[ON+.35,-1.3,3.1,10.4,.15,3.9,-1],[ON+3.2,1.4,4.4,16.5,.1,3.3,-1.5],[L(3)-.9,2.6,3.6,12.5,.6,2.7,-.5],[L(3)+1,2.4,2.9,9.4,.85,2.35,.3],[X(3)+1,1.9,2.9,8.6,.85,2.4,.3],[DUR,1.2,4.0,11,.5,3,0]];
 return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),44);const nk=sm(0,X(1)+.4,t);K.env('dusk','night',Math.pow(nk,.7),70,1500,24,0,0,-2);K.hud('','',0);K.note('',0);
  const dead=sm(X(1)-1.5,X(1)+4,t),fk0=.26*sm(ON-1.7,ON-1.62,t)*(1-sm(ON-1.6,ON-1.5,t))+.2*sm(ON-1.4,ON-1.33,t)*(1-sm(ON-1.3,ON-1.1,t)),on=t<ON-.1?fk0:sm(ON-.1,ON+.42,t);
  const k=t<ON-.1?0:on;K.sun.intensity*=mix(1,.55,dead);K.hemi.intensity*=mix(mix(1,.72,dead),.95,k);stars(sm(L(1)-1,X(1)+2,t)*(1-.5*k),t*.004);
  // 전구
  let sw=.05*Math.sin(t*1.3);for(const b of BW)if(t>b)sw+=(b==BW[1]?-.3:-.22)*Math.sin((t-b)*3.4)*Math.exp(-(t-b)*.55);bg.rotation.z=sw;bg.rotation.x=.4*sw;bl.on(on);bp.intensity=58*k+4*fk0;fr.intensity=13*k;pool.material.opacity=.24*k;home.lit(.42*(1-k)*(1-sm(X(1)+1.5,X(1)+3.5,t))+.55*k,k>.5?0xffd890:0xff9a40);ten.forEach((h,i)=>h.lit(.4*(1-sm(X(1)-2,X(1)+2.5,t+i*.13)),0xff9a40));
  let lit=0;N.forEach((g,i)=>{const w=sm(g.q[4],g.q[4]+3.6,t),off=1-sm(g.off,g.off+.2,t);lit+=off*w;const hop=t>ON+.15?Math.abs(Math.sin((t-ON)*5.2+i*1.3))*.38*(1-sm(ON+4.2,ON+5.6,t)):0;let x=mix(g.q[2],g.q[0],w),z=mix(g.q[3],g.q[1],w),y=.09*Math.abs(Math.sin((t+i)*5))*(w<.99&&w>.01?1:0)+hop;
   if(i==0){const u=sm(X(2)+1.2,X(2)+3,t);x=mix(x,BX+1.35,u);z=mix(z,BZ+.15,u);y+=.56*sm(X(2)+1.7,X(2)+2.4,t);g.rotation.y=mix(g.f,-PI/2+.35,u)}else g.rotation.y=w<.97?Math.atan2(g.q[0]-g.q[2],g.q[1]-g.q[3])*(1-w)+g.f*w:g.f;g.position.set(x,y,z);
   g.G.rotation.x=-.16*sm(L(1),L(1)+1,t);g.arm[0].rotation.x=-2.7*sm(ON+.1,ON+.4,t)*(1-sm(ON+4.4,ON+5.4,t));g.arm[1].rotation.x=mix(-1.05,-.55,sm(ON+5,ON+6,t));g.j.f.up(t+i,off);g.j.visible=!(i==0&&t>X(2)+1);
   if(i==0){let b=0;for(const q of BW)b=Math.max(b,sm(q-.7,q-.1,t)*(1-sm(q+.35,q+.8,t)));const wu=t>BW[0]-1.5?1:0;g.G.rotation.z=0;g.G.rotation.x=wu*(-.28+.42*b)-.16*(1-wu)}});
  fl.forEach(q=>q.intensity=lit/N.length*17*(1+.04*Math.sin(t*11)));
  let pu=0,pb=0;for(const b of BW)if(t>b-.12&&t<b+.9){pu=1-sm(b+.3,b+.9,t);pb=t-b+.12}puff.vis=pu;puff(t*1.6,BX+.98-.55*clamp(pb/.45),2.3+.75*clamp(pb/.45),BZ+.12,{rise:.3,size:.6,speed:.9,wind:-.5,spread:.12,a:pu});
  dg.tail.rotation.z=.7;dg.tail.rotation.x=.6*Math.sin(t*(t>ON?15:6));dg.head.rotation.z=.35*sm(L(1),L(1)+1,t);dg.position.y=t>ON?.3*Math.abs(Math.sin(t*6))*(1-sm(ON+4,ON+5,t)):0;
  moth.forEach((m,i)=>{m.material.opacity=.8*sm(ON+2,ON+4,t);const a=t*(2.4+i*.5)+i*2;m.position.set(BX+Math.cos(a)*(.9+.2*i),4.0+.4*Math.sin(t*3+i),BZ+Math.sin(a)*.8)})}}
export const cues=(L,X,DUR)=>{const ON=L(2)+.12,c=[[0,'wind',.05,ON,300,1,.4]];for(let i=0;i<22;i++)c.push([Math.max(.1,L(0)-1.6+(i%8)*.62+(i%3)*.4+i*.09),'thud',.07,130+(i%5)*14,.14]);
 for(let i=0;i<22;i++){const t=X(1)-1.9+((i*7)%22)*.27;c.push([t-.05,'whoosh',.09,.28,700,4200],[t+.05,'drip',.07,700+((i*5)%9)*60])}
 for(let i=0;i<Math.floor((ON-2)/1.7);i++)for(let k=0;k<4;k++)c.push([.6+i*1.7+k*.07,'tick',.05]);
 c.push([ON-1.7,'tick',.3],[ON-1.62,'tick',.22],[ON-1.5,'tick',.3],[ON-1.4,'tick',.16],[ON-.02,'tick',.5],[ON,'thud',.3,90,.5]);[[0,523],[.08,659],[.16,784],[.26,1047],[1.1,784],[1.4,1047],[1.75,1319],[2.6,1047],[2.9,1319],[3.3,1568]].forEach(([d,f])=>c.push([ON+d,'bell',.26,f,2.2]));
 for(let i=0;i<26;i++)c.push([ON+.3+i*.15,'pop',.07,260+((i*7)%9)*45]);for(const b of[L(3)+.75,L(3)+2.3,X(3)+.9])c.push([b-.15,'whoosh',.3,.6,600,4200],[b+.5,'tick',.1]);c.push([X(3)+2.3,'bell',.12,1175,1.5]);return c}
