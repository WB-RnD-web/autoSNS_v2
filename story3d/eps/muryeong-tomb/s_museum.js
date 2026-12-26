import {sm,mix,path,back,clamp} from './lib.js';
// 여러 장면에 똑같이 나오는 것들: 연꽃 벽돌, 돌짐승, 이름 돌, 엽전, 관
function parts(K){const {T,R,S}=K;const P={};
  const lotus=(x,cx,cy,r,c1,c2)=>{for(let i=0;i<8;i++){x.save();x.translate(cx,cy);x.rotate(i/8*6.2832);x.fillStyle=c1;x.beginPath();x.ellipse(0,-r*.6,r*.23,r*.4,0,0,7);x.fill();x.restore()}x.fillStyle=c2;x.beginPath();x.arc(cx,cy,r*.24,0,7);x.fill()};
  P.lotus=lotus;
  // 벽 무늬: 누운 벽돌 네 줄, 선 벽돌 한 줄(두 장이 만나 연꽃 한 송이)
  const wt=K.tex(512,512,(x,w,h)=>{x.fillStyle='#5a4636';x.fillRect(0,0,w,h);const C=['#8f745a','#977c62','#846a52','#8c755d'];for(let j=0;j<2;j++){const y0=j*256;for(let i=0;i<4;i++)for(let k=-1;k<4;k++){x.fillStyle=C[(i*3+k*5+j+9)%4];const X=k*128+(i%2)*64+3,Y=y0+i*34+3;x.fillRect(X,Y,122,29);x.strokeStyle='rgba(70,48,30,.42)';x.lineWidth=2.4;for(let q=0;q<5;q++){x.beginPath();x.moveTo(X+q*24+4,Y+2);x.lineTo(X+q*24+22,Y+27);x.moveTo(X+q*24+22,Y+2);x.lineTo(X+q*24+4,Y+27);x.stroke()}}
    for(let k=0;k<8;k++){x.fillStyle=C[(k*3+j)%4];x.fillRect(k*64+2,y0+139,60,114)}for(let k=0;k<4;k++)lotus(x,k*128+64,y0+196,50,'#cda97a','#6a3f2a')}});
  P.wall=(rx,ry,o={})=>{const t=wt.clone();t.needsUpdate=true;t.repeat.set(rx,ry);return new T.MeshStandardMaterial({map:t,roughness:.95,...o})};
  const ft=K.tex(256,256,(x,w,h)=>{x.fillStyle='#5a4636';x.fillRect(0,0,w,h);const C=['#7c634c','#856c54','#725843'];for(let j=0;j<4;j++)for(let k=-1;k<4;k++){x.fillStyle=C[(j*2+k+4)%3];x.fillRect(k*64+(j%2)*32+2,j*64+2,60,60)}});
  P.floor=(rx,ry,o={})=>{const t=ft.clone();t.needsUpdate=true;t.repeat.set(rx,ry);return new T.MeshStandardMaterial({map:t,roughness:.95,...o})};
  // 돌짐승: 앞은 +z, 길이 1.9, 키 1.3(뿔 빼고). 진짜는 이것의 넷에 하나
  P.beast=(p=S)=>{const g=K.grp(0,0,0,p);const st=K.std(0x8f9c88,.85,{emissive:0x2c2f28,emissiveIntensity:.5}),dk=K.std(0x7d8573,.9,{emissive:0x20231d,emissiveIntensity:.5}),ir=K.std(0x5a3a2a,.6,{metalness:.4,emissive:0x2a140a,emissiveIntensity:.6}),red=K.std(0xa84432,.85,{emissive:0x4a140c,emissiveIntensity:.5}),blk=K.std(0x23241f,.3);
    const ball=(m,x,y,z,a,b,c,q=g)=>{const e=K.add(new T.SphereGeometry(1,24,18),m,x,y,z,q);e.scale.set(a,b,c);return e};
    ball(st,0,.82,-.12,.62,.56,1.0);K.rbox(1.12,.74,1.5,.34,st,0,.42,-.15,g);
    g.head=K.grp(0,.98,.72,g);const h=g.head;K.rbox(.98,.82,.74,.34,st,0,-.42,.02,h);K.rbox(.7,.44,.46,.2,st,0,-.36,.4,h);
    for(const s of[-1,1]){ball(st,s*.29,.2,.27,.18,.17,.17,h);ball(blk,s*.3,.21,.4,.085,.095,.06,h);ball(blk,s*.14,-.03,.625,.05,.04,.03,h);const e=ball(dk,s*.45,.28,-.06,.1,.2,.13,h);e.rotation.z=-s*.5}
    // 웃는 빨간 입
    const lip=new T.TorusGeometry(.25,.034,10,26,2.3);const l=K.add(lip,red,0,.0,.6,h);l.rotation.z=Math.PI+.42;l.scale.set(1.05,.8,1.7);
    for(let i=0;i<4;i++)ball(dk,0,1.36-.05*Math.abs(i-1),.25-i*.32,.09,.11,.11);
    // 옆구리 날개 무늬
    for(const s of[-1,1])for(const[z,y,r]of[[.3,.86,.17],[-.52,.8,.19]]){const c=K.add(new T.TorusGeometry(r,.045,8,22,4.9),dk,s*.6,y,z,g);c.rotation.y=Math.PI/2;c.rotation.x=s*.2;const f=K.add(new T.TorusGeometry(r*1.7,.04,8,22,1.7),dk,s*.58,y-.1,z-.12,g);f.rotation.y=Math.PI/2}
    const leg=(x,z)=>{const q=K.grp(x,0,z,g);K.cyl(.2,.23,.5,st,0,0,0,q,14);ball(dk,0,.1,.12,.2,.1,.16,q);return q};leg(-.36,.5);leg(.36,.5);leg(.36,-.72);
    // 부러진 왼쪽 뒷다리(보는 쪽에서 왼쪽): 남은 밑동과 떨어진 토막
    const stump=K.cyl(.2,.19,.16,dk,-.36,.34,-.72,g,9);stump.rotation.z=.18;g.bit=K.grp(-1.02,.2,-.62,g);const b=K.cyl(.21,.2,.36,st,0,-.18,0,g.bit,12);const b2=K.cyl(.2,.2,.02,dk,0,.18,0,g.bit,9);g.bit.rotation.z=1.45;g.bit.rotation.y=.5;
    ball(dk,0,.86,-1.12,.09,.16,.1);
    // 쇠뿔: 나뭇가지 꼴
    g.horn=K.grp(0,.36,.0,h);const rod=(x,y,l,a,r=.045)=>{const q=K.grp(x,y,0,g.horn);q.rotation.z=a;K.cyl(r*.7,r,l,ir,0,0,0,q,8);return q};rod(0,0,.62,0,.06);rod(0,.22,.36,.85);rod(0,.22,.36,-.85);rod(0,.44,.28,.7);rod(0,.44,.28,-.7);rod(-.27,.45,.2,-.1,.035);rod(.27,.45,.2,.1,.035);
    return g};
  // 이름 돌: 납작한 네모 돌에 글씨가 빼곡하다. 빛 m.emissiveIntensity
  P.slab=(p=S,seed=1,cols=7,rows=8)=>{const g=K.grp(0,0,0,p);const mk=(bg,fg)=>K.tex(512,430,(x,w,h)=>{x.fillStyle=bg;x.fillRect(0,0,w,h);let s=seed*7919+13;const r=()=>(s=(s*16807)%2147483647)/2147483647;const cw=(w-60)/cols,ch=(h-50)/rows;if(bg!='#000'){x.strokeStyle='rgba(60,66,60,.5)';x.lineWidth=2;for(let i=0;i<=cols;i++){x.beginPath();x.moveTo(30+i*cw,20);x.lineTo(30+i*cw,h-20);x.stroke()}}x.strokeStyle=fg;x.lineWidth=4.2;x.lineCap='round';for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){if(i==0&&j>rows-3)continue;const X=30+i*cw+cw*.2,Y=26+j*ch+ch*.12,a=cw*.6,b=ch*.7;const n=2+(r()*3|0);for(let q=0;q<n;q++){const y=Y+b*(q+.3)/n;x.beginPath();x.moveTo(X+a*r()*.2,y);x.lineTo(X+a*(1-r()*.2),y);x.stroke()}x.beginPath();x.moveTo(X+a*(.3+r()*.4),Y);x.lineTo(X+a*.5,Y+b);x.stroke();if(r()<.6){x.beginPath();x.moveTo(X+a*.5,Y+b*.5);x.lineTo(X+a*(r()<.5?0:1),Y+b);x.stroke()}}});
    const face=new T.MeshStandardMaterial({map:mk('#8c968c','#2b302c'),roughness:.8,emissive:0xffffff,emissiveMap:mk('#000','#ffcf5a'),emissiveIntensity:0});g.fm=face;K.box(1.75,.2,1.46,K.std(0x7c877c,.85),0,0,0,g);const f=new T.Mesh(new T.PlaneGeometry(1.7,1.42),face);f.rotation.x=-Math.PI/2;f.position.y=.205;f.receiveShadow=true;g.add(f);return g};
  // 엽전(네모 구멍)
  const cs=new T.Shape();for(let i=0;i<18;i++){const a=i/18*6.2832;i?cs.lineTo(Math.cos(a)*.14,Math.sin(a)*.14):cs.moveTo(.14,0)}const ho=new T.Path();ho.moveTo(-.045,-.045);ho.lineTo(-.045,.045);ho.lineTo(.045,.045);ho.lineTo(.045,-.045);cs.holes.push(ho);P.coinG=new T.ExtrudeGeometry(cs,{depth:.03,bevelEnabled:false,curveSegments:14});P.coinG.rotateX(-Math.PI/2);P.coinM=K.std(0x9c8a4e,.45,{metalness:.5,emissive:0x4a3a10,emissiveIntensity:.5});
  P.coins=(n,w,d,p)=>K.inst(P.coinG,P.coinM,n,(o,c,i)=>{const a=R()*6.28,q=Math.sqrt(R());o.position.set(Math.cos(a)*q*w,(i%4)*.028,Math.sin(a)*q*d);o.rotation.set((R()-.5)*.35,R()*6,(R()-.5)*.35);const v=.8+R()*.5;c.setRGB(v,v,v)},p);
  // 관: 앞뒤 길이 6.6(+z 가 발치), 옻칠한 나무에 금꽃. n 은 덮개 널 수
  P.coffin=(n,col,p=S)=>{const g=K.grp(0,0,0,p);const w=K.std(0x4a2620,.35,{emissive:0x24100c,emissiveIntensity:.6}),au=K.std(col,.3,{metalness:.55,emissive:col,emissiveIntensity:.28});K.box(2.5,.22,7,w,0,0,0,g);K.box(2.2,1.05,6.6,w,0,.22,0,g);const A=n==5?[-.95,-.5,0,.5,.95]:[-.8,0,.8];A.forEach(x=>{const q=K.box(n==5?.52:.86,.16,6.9,w,x*1.02,1.27+(n==5?.34:.3)*(1-Math.abs(x)),0,g);q.rotation.z=-x*.5});
    const ros=K.add.bind(K);for(const s of[-1,1])for(let i=0;i<5;i++){const e=ros(new T.CylinderGeometry(.17,.17,.06,8),au,s*1.12,.75,-2.6+i*1.3,g);e.rotation.z=Math.PI/2;if(i%2){const r=ros(new T.TorusGeometry(.17,.03,8,18),au,s*1.18,.58,-2.6+i*1.3,g);r.rotation.y=Math.PI/2}}for(let i=0;i<3;i++){const e=ros(new T.CylinderGeometry(.17,.17,.06,8),au,-.7+i*.7,.75,3.32,g);e.rotation.x=Math.PI/2;const e2=ros(new T.CylinderGeometry(.17,.17,.06,8),au,-.7+i*.7,.75,-3.32,g);e2.rotation.x=Math.PI/2}
    K.inst(new T.SphereGeometry(.07,8,6),au,n*8,(o,c,i)=>{const x=A[i%n],j=i/n|0;o.position.set(x*1.02,1.45+(n==5?.34:.3)*(1-Math.abs(x)),-3.1+j*.886)},g);g.au=au;return g};
  // 나무뿌리 발
  P.roots=(n,f,p=S)=>{const m=K.std(0x8a6a48,1,{emissive:0x2a1c10,emissiveIntensity:.5});return[...Array(n)].map((_,i)=>{const[x,y,z,l]=f(i);const pts=[];for(let k=0;k<6;k++)pts.push(new T.Vector3((R()-.5)*.35*k/3,-l*k/5,(R()-.5)*.35*k/3));const q=K.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts),14,.022+R()*.03,5),m,x,y,z,p);q.w=R()*6;return q})};
  // 둥근 천장
  P.vault=(r,len,mat,p=S)=>{const g=new T.CylinderGeometry(r,r,len,36,1,true,-Math.PI/2,Math.PI);g.rotateX(-Math.PI/2);mat.side=T.DoubleSide;const m=new T.Mesh(g,mat);m.receiveShadow=true;p.add(m);return m};
  return P}
export default function(K,L,X,DUR){const {T,R,S,C}=K;const P=parts(K);
  // 환한 전시실
  const fl=K.box(120,.4,80,K.std(0xd9d2c6,.35),0,-.4,-6);const wl=K.std(0xf1ece2,.95),tl=K.std(0x2f6a72,.9);K.box(120,18,.6,wl,0,0,-24);K.box(34,13,.5,tl,0,0,-23.4);for(const s of[-1,1]){K.box(.6,18,80,wl,s*34,0,-6);for(let i=0;i<4;i++){const q=K.box(7,7,.3,[0xe6b866,0xb8573f,0x6a9a78,0x4a6fa0][(i+(s>0?2:0))%4],s*(21+(i%2)*8.4),4,-23.5);K.box(7.8,7.8,.2,0x6a4a30,q.position.x,3.6,-23.6)}}
  for(let i=-2;i<3;i++){const q=K.box(3,.2,26,new T.MeshBasicMaterial({color:0xfffaf0}),i*12,16.5,-8);q.castShadow=false}
  // 무덤 바닥과 같은 꼴의 자리(방 하나, 앞으로 복도 하나)
  const F=K.grp(0,0,-7);const base=K.std(0x3a4148,.6),br=P.floor(5,6),br2=P.floor(2,4);K.box(11.4,.5,14.4,base,0,0,0,F);K.box(5.2,.5,10,base,0,0,12,F);K.box(10.8,.12,13.8,br,0,.5,0,F);K.box(4.6,.12,9.9,br2,0,.5,11.9,F);
  const edge=K.std(0xffd98a,.4,{emissive:0xffb84a,emissiveIntensity:1});for(const[w,d,x,z]of[[11.4,.12,0,-7.2],[.12,14.4,-5.7,0],[.12,14.4,5.7,0],[3.2,.12,-4.1,7.2],[3.2,.12,4.1,7.2],[.12,9.8,-2.6,12],[.12,9.8,2.6,12],[5.2,.12,0,17]])K.box(w,.1,d,edge,x,.56,z,F).castShadow=false;
  const king=P.coffin(5,0xf0b440,F),queen=P.coffin(3,0xd3dae2,F);king.position.set(2.5,.62,-1.4);queen.position.set(-2.5,.62,-1.4);
  const b=P.beast(F);b.position.set(0,.62,9.6);b.bit.visible=false;const s1=P.slab(F,1),s2=P.slab(F,5);s1.position.set(1.0,.62,13.6);s2.position.set(-1.0,.62,13.6);P.coins(30,.4,.34,K.grp(.42,.86,13.3,F));
  // 관 조각
  const NC=170,cp=[...Array(NC)].map((_,i)=>{const lay=i%5,x=lay<4?(i%4-1.5)*.58:(R()-.5)*2.1,z=-3.0+((i*7)%22)/21*6,y=lay<3?.35+lay*.36:1.3;return{to:[2.5+x,.62+y,-1.4+z],fr:[2.5+(R()-.5)*9.5,.7+R()*.12,-1.4+(R()-.5)*11],r:R()*6,d:R(),g:i%9==0}});const chips=K.inst(new T.BoxGeometry(.56,.34,.5),K.std(0xffffff,.5,{emissive:0x24100c,emissiveIntensity:.5}),NC,(o,c,i)=>{c.setHex(cp[i].g?0xf0b440:[0x5a2f26,0x6a3a2c,0x4a2620][i%3])},F);
  // 고르는 책상
  const D=K.grp(0,0,60);K.box(26,.4,15,K.std(0xf4f1ea,.5),0,-.4,0,D);K.box(60,16,.5,K.std(0xcfe0e0,.95),0,-3,-9,D);K.box(16,3.2,.4,K.std(0x8fb4b4,.8),4,3.4,-8.6,D);for(let i=0;i<9;i++)K.box(1.1,1.0+R()*1.2,.5,[0xd8a05a,0x5a8a9a,0xb8573f,0xe8dcc0][i%4],-2.5+i*1.6,3.5,-8.3,D);
  for(let i=0;i<5;i++){const g=K.grp(-1.6+i*1.75,0,.6,D);K.box(1.6,.1,4.2,K.std(0xfffdf8,.6),0,0,0,g);for(const s of[-1,1])K.box(.06,.24,4.2,0xa8c0c0,s*.8,0,0,g);for(const s of[-1,1])K.box(1.6,.24,.06,0xa8c0c0,0,0,s*2.1,g)}
  const bag=K.grp(-5.0,.0,.2,D);const sm0=K.std(0xffffff,1,{side:T.DoubleSide,map:K.tex(256,256,(x,w,h)=>{x.fillStyle='#d8c090';x.fillRect(0,0,w,h);for(let i=0;i<32;i++)for(let j=0;j<32;j++){x.fillStyle=(i+j)%2?'rgba(120,88,44,.5)':'rgba(250,236,200,.4)';x.fillRect(i*8,j*8,7,7)}},4,2)});const lg=new T.LatheGeometry([[.1,.02],[1.2,.02],[1.45,.3],[1.42,1.1],[1.36,1.9],[1.2,2.4],[1.35,2.6],[1.5,2.4]].map(q=>new T.Vector2(...q)),36),la=lg.attributes.position;for(let i=0;i<la.count;i++){const a=Math.atan2(la.getZ(i),la.getX(i)),y=la.getY(i),n=1+.07*Math.sin(a*3+y*2.4)+.05*Math.sin(a*7-y*3.1);la.setXYZ(i,la.getX(i)*n,y,la.getZ(i)*n)}lg.computeVertexNormals();K.add(lg,sm0,0,1.3,0,bag).rotation.z=-1.35;bag.position.y=.2;
  const NP=200,CO=[0xf5c04a,0x3f9a8a,0x7a4a30,0xd8dde2,0x4a7ac0],pc=[...Array(NP)].map((_,i)=>{const k=i%5,n=i/5|0;return{k,fr:[-3.6+R()*2.0,.12+R()*.5,-1.2+R()*3.4],to:[-1.6+k*1.75-.56+(n%5)*.28,.2,-1.1+(n/5|0)*.46],d:n/40,r:R()*6}});const pcs=K.inst(new T.DodecahedronGeometry(.12,0),K.std(0xffffff,.4,{metalness:.2}),NP,(o,c,i)=>c.setHex(CO[i%5]),D);
  // 금동 신발: 겉면을 작은 금판으로 쪼개 두고, 떨어진 조각이 날아와 붙는다
  const SH=K.grp(2.2,1.0,2.6,D),NU=44,NA=30,SW=.66;const surf=(u,q)=>{const e=u<.07?Math.sqrt(1-Math.pow(1-u/.07,2)):u>.8?Math.sqrt(Math.max(0,1-Math.pow((u-.8)/.2,2))):1;const w=SW*(.86+.2*Math.sin(Math.PI*clamp((u-.25)/.75)))*e,h=(u<.36?1.15:mix(1.15,.46,sm(.36,.68,u)))*(u>.8?.35+.65*e:u<.07?.5+.5*e:1),lift=.55*Math.pow(clamp((u-.72)/.28),2);const c=Math.cos(q),n=Math.sin(q);return[w*Math.sign(c)*Math.pow(Math.abs(c),.72),(n>0?h*Math.pow(n,.8):-.05*Math.pow(-n,.4))+lift,-2.3+u*4.7]};
  const Q=[];for(let i=0;i<NU;i++)for(let j=0;j<NA;j++){const u0=i/NU,u1=(i+1)/NU,q0=j/NA*6.2832,q1=(j+1)/NA*6.2832,um=(u0+u1)/2,qm=(q0+q1)/2;if(um>.08&&um<.4&&Math.sin(qm)>.86)continue;Q.push({v:[surf(u0,q0),surf(u1,q0),surf(u1,q1),surf(u0,q1)],uv:[[u0,q0],[u1,q0],[u1,q1],[u0,q1]],miss:um>.7-.06*Math.sin(qm*3)||(um<.12&&Math.cos(qm)>0),d:R(),fr:[(R()-.5)*2.6,-.72,-1.6-R()*2.2+(R()<.5?3.4:0)],r:R()*6})}
  const sg=new T.BufferGeometry(),sp=new Float32Array(Q.length*18),su=new Float32Array(Q.length*12),IX=[0,1,2,0,2,3];Q.forEach((q,i)=>{q.c=[0,1,2].map(k=>(q.v[0][k]+q.v[1][k]+q.v[2][k]+q.v[3][k])/4);IX.forEach((m,k)=>{su[i*12+k*2]=q.uv[m][0]*7;su[i*12+k*2+1]=q.uv[m][1]/6.2832*5})});sg.setAttribute('position',new T.BufferAttribute(sp,3));sg.setAttribute('uv',new T.BufferAttribute(su,2));
  const gt=K.tex(256,256,(x,w,h)=>{x.fillStyle='#e9b84a';x.fillRect(0,0,w,h);x.strokeStyle='#8a5a14';x.lineWidth=7;x.beginPath();for(let k=0;k<=6;k++){const a=k/6*6.2832;x.lineTo(128+118*Math.cos(a),128+118*Math.sin(a))}x.stroke();P.lotus(x,128,128,74,'#fff0b0','#a8701c')});const shoe=new T.Mesh(sg,new T.MeshStandardMaterial({map:gt,roughness:.35,metalness:.35,side:T.DoubleSide,emissive:0x7a5010,emissiveIntensity:.35}));shoe.castShadow=true;shoe.frustumCulled=false;SH.add(shoe);
  const shine=K.glow(0xffe090,6,2.2,1.8,62.4,S,0);
  // 구경 온 분들
  const V=[[-8.5,3,0xe0567a,1],[-9.7,4.6,0x3f77c9,1],[8.6,2,0x5a8a5a,1],[9.6,3.8,0xd9b04a,1],[8.4,9,0x8a6aa8,.7],[-7.2,10,0xd8784a,.68],[-6.3,11.4,0x4a9a86,.62],[7.2,11,0xece6d6,1]].map(([x,z,c,k])=>{const g=K.doll({color:c,k:k*1.55,x,z:z-7});g.x0=x;g.z0=z-7;g.k0=k*1.55;return g});
  const kids=[...Array(9)].map((_,i)=>K.doll({color:i?[0x3f77c9,0xf0ede4][i%2]:0xc8624a,hat:i?0xffd84a:null,k:i?1.05:1.6,z:-15.6}));
  const spot=new T.PointLight(0xffd9a0,0,16,1.3);spot.position.set(0,6,6.5);S.add(spot);const ob=new T.Object3D();
  const c1=L(1)-.3,c2=L(2)-.35;
  const A1=[[0,-3.6,4.4,67.4,-2.4,.6,60.4],[X(0),2.4,5.0,67.8,1.6,.2,60.8],[c1,3.0,4.8,67.4,2.0,.3,61]],A2=[[c1,4.4,3.7,67.9,2.2,1.0,62.5],[X(1)-1.5,1.0,3.9,67.4,2.2,1.05,62.5],[c2,.4,3.7,67.0,2.2,1.1,62.5]];
  const A3=[[c2,10.5,7.5,4.6,2.3,1.0,-8.2],[X(2)-.6,8.0,6.2,3.6,2.3,1.2,-8.2],[L(3)+2.2,9.5,13.5,20,0,-.6,-2],[X(3)-1.2,-6,15.5,19.5,0,-.8,-1.5],[L(4)+.6,-2.4,3.4,11.6,0,1.3,1.6],[X(4)+.9,.8,2.5,7.4,0,1.6,1.5],[L(5)+1.8,6,5.2,17,0,1.2,-1],[X(5),1.5,4.6,17,0,1.3,-1],[L(6)+1.6,.2,2.9,9.4,0,1.35,2],[DUR,0,2.6,7.4,0,1.55,2]];
  return t=>{const c=path(t<c1?A1:t<c2?A2:A3,t);K.cam(c.slice(0,3),c.slice(3,6),44);const dz=t<c2;K.env('day','day',0,90,260,dz?16:30,0,0,dz?60:-2);K.note('',0);
    let dip=1;for(const a of[c1,c2])dip=Math.min(dip,1-.6*Math.exp(-Math.pow((t-a)/.1,2)));const ev=sm(L(6)-.4,L(6)+1.6,t);
    K.sun.intensity=mix(1.7,.12,ev)*dip;K.sun.color.setHex(0xfff2dc);K.hemi.intensity=mix(1.25,.42,ev)*dip;K.hemi.color.setHex(0xfff8ee);K.hemi.groundColor.setHex(0xb8a890);S.fog.color.setHex(0xe8e2d6);spot.intensity=mix(4,46,ev);
    // 자루에서 나와 제 칸으로
    if(t<c2){pc.forEach((p,i)=>{const a=.5+p.d*3.6+p.k*.12,k=clamp((t-a)/1.1),e=k*k*(3-2*k);ob.position.set(mix(p.fr[0],p.to[0],e),mix(p.fr[1],p.to[1],e)+1.6*Math.sin(Math.PI*e),mix(p.fr[2],p.to[2],e)+.6*0);ob.rotation.set(p.r+k*5,p.r,0);ob.scale.setScalar(1.05);ob.updateMatrix();pcs.setMatrixAt(i,ob.matrix)});pcs.instanceMatrix.needsUpdate=true}pcs.visible=t<c2;SH.visible=t>c1-.1&&t<c2+.1;
    if(SH.visible){const wh=sm(X(1)-1.2,X(1)-.4,t);SH.rotation.y=1.25+.3*Math.sin((t-c1)*.4);SH.position.y=1.0+.06*Math.sin(t*1.4);Q.forEach((q,i)=>{const k=q.miss?clamp((t-L(1)-2.2-q.d*3.6)/1.0):1,e=k*k*(3-2*k),a=(1-e)*q.r,ca=Math.cos(a),sa=Math.sin(a),z=mix(1.25,1,e);const o=[mix(q.fr[0],q.c[0],e),mix(q.fr[1],q.c[1],e)+1.1*Math.sin(Math.PI*e)*(q.miss?1:0),mix(q.fr[2],q.c[2],e)];IX.forEach((m,k2)=>{const v=q.v[m],dx=(v[0]-q.c[0])*z,dy=(v[1]-q.c[1])*z,dz=(v[2]-q.c[2])*z,n=i*18+k2*3;sp[n]=o[0]+dx*ca-dy*sa;sp[n+1]=o[1]+dx*sa+dy*ca;sp[n+2]=o[2]+dz})});sg.attributes.position.needsUpdate=true;sg.computeVertexNormals();shine.material.opacity=.45*wh*(1-sm(c2-.3,c2,t))}else shine.material.opacity=0;
    // 관 조각이 제자리로
    const done=sm(X(2)-1.3,X(2)-.7,t);king.visible=done>.5;chips.visible=t>c2-.1&&done<.98;if(chips.visible){cp.forEach((p,i)=>{const a=L(2)+.3+p.d*3.2,k=clamp((t-a)/1.0),e=k*k*(3-2*k);ob.position.set(mix(p.fr[0],p.to[0],e),mix(p.fr[1],p.to[1],e)+1.5*Math.sin(Math.PI*e),mix(p.fr[2],p.to[2],e));ob.rotation.set((1-e)*p.r,(1-e)*p.r*1.7,0);ob.scale.setScalar(1-.3*done);ob.updateMatrix();chips.setMatrixAt(i,ob.matrix)});chips.instanceMatrix.needsUpdate=true}
    king.au.emissiveIntensity=.28+.9*done*(1-sm(X(2),X(2)+1,t));
    K.hud(Math.min(13,1+Math.floor(12.99*clamp((t-L(2)-.3)/(X(2)-L(2)-2))))+'년','관 조각 제자리 찾기',sm(L(2),L(2)+.4,t)*(1-sm(L(3)-.5,L(3)-.1,t)));
    // 둘러보는 분들
    V.forEach((g,i)=>{const k=sm(L(3)+.6+i*.22,L(3)+2.2+i*.22,t),o=sm(L(6)-1.2+i*.1,L(6)+1.2+i*.1,t),s=g.x0<0?-1:1;g.visible=k>.01&&o<.99;g.position.set(g.x0+s*(9*(1-k)+12*o),.1*Math.abs(Math.sin(t*(k<1||o>0?8:2.2)+i)),g.z0+.5*Math.sin(t*.5+i));g.rotation.y=-s*(1.1-.5*(i%3)*.4)+(o>0?s*2.2*o:0);g.scale.setScalar(Math.max(.01,g.k0))});
    kids.forEach((g,i)=>{const x=mix(20,-26,clamp((t-L(5)+.4)/9.5))+i*1.75;g.visible=t>L(5)-.4&&t<L(6)+1.6;g.position.set(x,.16*Math.abs(Math.sin(t*6+i*1.3)),-15.6);g.rotation.y=-1.2});b.head.rotation.x=.03*Math.sin(t*.8);b.head.rotation.z=.05*Math.sin(t*.6)*sm(L(4),L(4)+1,t);
    K.lab('b','문지기',0,3.9,2.6,sm(L(4)+1,L(4)+1.5,t)*(1-sm(X(4)+.3,X(4)+.8,t)))}}
export const cues=(L,X,DUR)=>[[.3,'whoosh',.1,1.4,300,900],...[...Array(12)].map((_,i)=>[.8+i*.36,'tick',.12]),[1.6,'coin',.12],[3.1,'coin',.1],...[...Array(9)].map((_,i)=>[L(1)+2.8+i*.42,'pop',.08,520+i*40]),[X(1)-.8,'bell',.2,784,2.6],...[...Array(11)].map((_,i)=>[L(2)+.6+i*.36,'thud',.09,150-i*3,.15]),[X(2)-1.2,'thud',.22,70,.6],[X(2)-.9,'bell',.16,392,2.6],[L(3)+1.2,'rise',.06,2,240,420],[L(4)+.8,'bell',.18,523,3],[L(6)+.2,'bell',.1,330,3],[X(6),'bell',.12,262,3]];
