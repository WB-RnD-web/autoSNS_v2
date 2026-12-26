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

export default function(K,L,X,DUR){const {T,R,S,C}=K,P=props(K);const ld=land(K);K.clouds(12,900,190,120,330,.85);
 // 주인공 집과 마당 살림
 const home=P.hut({x:6,z:-8.5});home.lit(.05);K.jars(7,i=>[13+(i%3)*1.7,-3-(i/3|0)*1.8,.75+(i%3)*.16]);const smk=K.smoke(9,{color:0xe6e2da});K.cyl(.35,.45,3.6,0xb08a5f,11.3,0,-10,S,10);
 // 감나무
 const pt=K.grp(-15,0,-9);K.cyl(.22,.4,3.4,0x5f4532,0,0,0,pt,8);for(const [a,b]of[[.7,1.9],[-.8,1.7],[.15,2.2]]){const q=K.cyl(.1,.18,b,0x5f4532,0,3,0,pt,6);q.rotation.z=a}K.round(5,i=>[-15+[-1.7,1.6,0,.8,-.8][i],-9+[.2,.1,.8,-1,-.9][i],2,3.1+[0,.1,.9,.3,.5][i]],[0xc9782e,0xd99a3a]);K.inst(new T.SphereGeometry(.2,10,8),K.std(0xff6a1c,.5,{emissive:0x7a2400,emissiveIntensity:.4}),34,(q)=>{const a=R()*6.28,b=R()*3;q.position.set(-15+Math.cos(a)*2.6*(.5+R()*.5),3.6+b,-9+Math.sin(a)*2.3)});
 // 볏단
 K.inst(new T.ConeGeometry(.9,1.9,9),K.std(0xd9b45c,1),26,(q,c,i)=>{const x=24+(i%6)*3.4,z=2+(i/6|0)*4;q.position.set(x,H(x,z)+.9,z)});
 // 집 열 채(두 줄)와 떠오르는 알전구
 const RF=[0,0,0x4f7d96,0,0xb5553a,0,0x5b8a5a,0,0,0x4f7d96],ten=[...Array(10)].map((_,i)=>{const b=i>4,x=-26.5+(i%5)*13.2+(b?5.8:-.6)+(i%2)*.8,z=b?-50:-31,y=H(x,z)+.4;const h=P.hut({x,y,z,ry:(i%3-1)*.07,w:7.4,d:4.2,roof:RF[i]});h.lit(.03);const u=P.bulb(2.7,S);u.op=.82;u.on(0);u.rotation.z=PI;u.position.set(x,y+5.4,z);u.k=2.7;return{h,u,x,y,z}});
 // 산 너머에서 걸어오는 전봇대
 const Q=[[4,-142],[1,-126],[-3,-111],[-6,-96],[-9,-81],[-11,-66],[-12.5,-42],[-12,-22],[-9.5,-8]].map(([x,z],i)=>{const g=P.pole(10.5);const y=H(x,z);g.p=[x,y,z];g.a=L(0)-1.7+i*1.2;g.rotation.y=.15;return g});
 const LP=P.pole(9.5),lp=[-6.5,0,2.2];LP.position.set(...lp);
 const pts=[...Q.map(g=>[g.p[0],g.p[1]+10,g.p[2]+.16]),[lp[0],9,lp[2]+.16]];const wr=[];for(let i=0;i<pts.length-1;i++)for(const s of[-1,1])wr.push([i,P.wire([pts[i][0]+s*.9,pts[i][1],pts[i][2]],[pts[i+1][0]+s*.9,pts[i+1][1],pts[i+1][2]],1.1,.045)]);const eave=[3.1,3.1,-4.4],lw=P.wire([lp[0]+.6,8.6,lp[2]],eave,.5,.045);
 const bl=P.bulb(.62,S);bl.op=.8;bl.on(0);const BP=[3.1,2.62,-4.4];
 // 밧줄 당기는 사람들
 const men=[['dad',4.6,5.6],['man2',6.1,6.0],['mom2',7.6,6.2],['dad',9.1,6.7]].map(([k,x,z],i)=>{const g=P.man(k,S,1);g.q=[x,z];return g});const men2=[['man2',-7.9,1.0],['dad',-5.3,.9]].map(([k,x,z])=>{const g=P.man(k,S,1);g.position.set(x,0,z);g.rotation.y=x<-6.5?.8:-.7;g.arm.forEach(a=>a.rotation.x=-1.9);return g});const kids=[['boy',-1.2,-1.6],['girl',.1,-1.2],['gran',4.7,-2.9]].map(([k,x,z],i)=>{const g=P.man(k,S,1);g.position.set(x,0,z);g.rotation.y=-.9;return g});const dg=P.dog(1.1);dg.position.set(-2.8,0,-.6);dg.rotation.y=2.6;
 const rope=K.cyl(.045,.045,1,0xe6d3a0,0,0,0,S,6);rope.geometry.translate(0,0,0);const dst=K.smoke(10,{color:0xd9c49a});
 const T0=X(2)+.15,WR=T0+1.0;
 const pz=i=>Q[i].p,cm=(i,dt,dx,dy,dz)=>{const p=pz(i);return[Q[i].a+dt,p[0]+dx,p[1]+dy,p[2]+dz,p[0]+1,p[1]+5.2,p[2]-6]};
 const cam=[[0,...cm(0,0,8,6.5,19).slice(1)],cm(1,.3,9,7,20),cm(3,.3,9.5,8,21),cm(5,.3,10,9,22),cm(7,.3,11,10,24),[X(0)+4.6,10,14,22,-6,6,-24],[L(1)+.4,1.5,18.5,17,0,3.4,-34],[X(1)-1.4,-.5,17.5,13,.3,4.4,-36],[X(1)+.9,-1.5,14,20,-.5,3.6,-24],[L(2)+.5,1.6,4.8,23.5,-.6,3.6,0],[T0-.6,-1.4,3.9,21.5,-1.6,3.8,0],[WR+.6,-4.6,6.5,20,-5.6,7,-10],[WR+2.3,-3,6.3,17.2,-3,5.4,-8.5],[WR+5.4,2.2,2.6,3.4,2.9,2.4,-5],[DUR,2.45,2.42,1.7,3.0,2.4,-5]];
 return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),44);const s2=t>X(1);K.env('gold','day',.35,220,1500,s2?30:62,s2?0:c[3],0,s2?0:c[5]);K.sun.intensity=3.1;K.hud('','',0);K.note('',0);
  smk(t,11.3,3.6,-10,{rise:7,size:2,speed:.13,wind:3,spread:.3,a:.6});
  Q.forEach((g,i)=>{const k=back(g.a,g.a+.55,t),h=Math.abs(Math.sin(clamp((t-g.a-.35)/.5)*PI))*.5*(1-sm(g.a+.8,g.a+.85,t));g.visible=k>.01;g.position.set(g.p[0],g.p[1]-9*(1-Math.min(1,k))+h,g.p[2]);g.scale.set(1,Math.max(.01,k),1);g.rotation.z=.16*Math.sin((t-g.a)*7)*Math.exp(-Math.max(0,t-g.a)*2.2)});
  ten.forEach((q,i)=>{const a=L(1)+1.3+i*.27,k=back(a,a+.5,t)*(1-sm(X(1)+.8,X(1)+1.6,t));q.u.visible=k>.01;q.u.scale.setScalar(q.u.k*Math.max(.01,k));q.u.position.y=q.y+5.9+.25*Math.sin(t*1.8+i);const on=i==7?sm(X(1)-1.9,X(1)-1.5,t):0;q.u.on(on);q.h.lit(i==7?1.5*on*(1-sm(X(1)+.8,X(1)+1.6,t)):.03,0xffd890)});
  // 영차 영차: 세 번에 나눠 일어선다
  const a=L(2),e=T0,u=[[a+.1,a+.8,.3],[a+1.0,a+1.7,.36],[a+2.6,e,.34]].reduce((s,[p,q,w])=>s+w*sm(p,q,t),0),an=1.25*(1-u);LP.rotation.z=an;LP.visible=t>X(1);const tp=[lp[0]-Math.sin(an)*8.6,Math.cos(an)*8.6+.1,lp[2]+.1];
  const pull=Math.sin(t*6)*.12*(t>a&&t<e?1:0),gone=sm(e+.6,e+1.4,t),mk=s2;men.forEach((g,i)=>{g.visible=mk;g.position.set(g.q[0]+1.2*u,.0+(t>e+.3?.25*Math.abs(Math.sin(t*6+i)):0)*(1-sm(e+3,e+4,t)),g.q[1]);g.rotation.y=-1.25;g.G.rotation.x=-.32*(1-gone)+pull*.5;g.arm.forEach(q=>q.rotation.x=-1.45*(1-gone)-2.7*gone*(1-sm(e+3,e+4,t)))});men2.concat(kids).forEach((g,i)=>{g.visible=mk;g.G.position.y=t>e+.3?.22*Math.abs(Math.sin(t*6.5+i))*(1-sm(e+3,e+4,t)):0});kids.forEach((g,i)=>{if(i<2)g.arm.forEach(q=>q.rotation.x=-2.6*sm(e+.3,e+.7,t)*(1-sm(e+3,e+4,t)))});dg.tail.rotation.z=.7;dg.tail.rotation.x=.6*Math.sin(t*13);
  rope.visible=mk&&t<e+1;{const p=new T.Vector3(...tp),q=new T.Vector3(8.6+1.2*u,1.05,6.6),d=q.clone().sub(p);rope.position.copy(p).addScaledVector(d,.5);rope.scale.set(1,d.length(),1);rope.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())}
  dst(t-e,lp[0],.2,lp[2],{rise:1.6,size:1.5,speed:.5,wind:0,spread:1.3,a:.8*sm(e,e+.15,t)*(1-sm(e+1.2,e+2.2,t))});
  // 전깃줄이 산에서 처마까지
  const w=clamp((t-WR)/2.6)*pts.length;wr.forEach(([i,m])=>m.set(clamp(w-i)));lw.set(sm(WR+2.5,WR+3.3,t));const bk=back(WR+3.4,WR+3.95,t);bl.visible=bk>.01;bl.scale.setScalar(.62*Math.max(.01,bk));bl.position.set(...BP);bl.rotation.z=.35*Math.sin((t-WR-3.4)*5)*Math.exp(-Math.max(0,t-WR-3.4)*.9);bl.on(0)}}
export const cues=(L,X,DUR)=>{const T0=X(2)+.15,WR=T0+1,c=[[0,'wind',.09,X(0)+6,420,.8,2]];for(let i=0;i<9;i++)if(i)c.push([L(0)-1.3+i*1.2,'thud',.34,88-i*2,.4],[L(0)-.9+i*1.2,'thud',.14,120,.2],[L(0)-1.6+i*1.2,'whoosh',.09,.35,300,1800]);
 for(let i=0;i<10;i++)c.push([L(1)+1.35+i*.27,'pop',.13,330+i*22]);c.push([X(1)-1.85,'bell',.24,784,1.8],[X(1)-1.7,'bell',.14,1175,1.6]);
 for(const q of[.1,1.0,2.6])c.push([L(2)+q,'rise',.07,.7,90,150],[L(2)+q+.65,'thud',.12,100,.2]);c.push([T0,'thud',.55,58,.8],[T0+.05,'whoosh',.18,.7,200,1200],[WR,'whoosh',.14,2.6,500,2600]);for(let i=0;i<10;i++)c.push([WR+.12+i*.26,'tick',.22],[WR+.12+i*.26,'pop',.07,520+i*40]);c.push([WR+3.4,'pop',.26,620],[WR+3.6,'bell',.08,1047,.8]);return c}
