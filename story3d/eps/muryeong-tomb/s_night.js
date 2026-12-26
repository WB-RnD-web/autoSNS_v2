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
// 산비탈과 벽돌 문(밤 장면과 같은 모양)
function hill(K,P){const {T,R,S}=K;const H={};
  const gm=K.std(0x86ad5c,1,{flatShading:true}),dirt=K.std(0x8a623e,1,{flatShading:true}),dk=K.std(0x6d4b2e,1,{flatShading:true});
  const m=K.add(new T.IcosahedronGeometry(17,5),gm,0,-5.4,-18.4);m.scale.set(1.25,1,1);for(const[x,z,r]of[[-25,-20,9],[24,-23,10]]){const q=K.add(new T.IcosahedronGeometry(r,4),K.std(0x9cc06c,1,{flatShading:true}),x,-r*.42,z);}
  K.pine(16,i=>{const a=Math.PI*(1.08+.84*i/15);return[Math.cos(a)*(18+R()*3),-18.4+Math.sin(a)*(12+R()*3),7+R()*4,3+R()*2]});
  // 파낸 자리: 맨흙 바닥과 옆 흙벽
  const fl=K.add(new T.CircleGeometry(9,40),K.std(0xa07a50,1),0,.04,3);fl.rotation.x=-Math.PI/2;fl.scale.set(1.1,.9,1);
  for(const s of[-1,1]){const w=K.add(new T.IcosahedronGeometry(1,2),dirt,s*4.3,.7,-1.6);w.scale.set(1.9,2.9,2.6);w.rotation.y=s*.4;K.inst(new T.DodecahedronGeometry(1,0),dk,16,(o)=>{const k=.12+R()*.3;o.position.set(s*(3+R()*3.4),k*.4,.2+R()*3.4);o.scale.setScalar(k);o.rotation.set(R()*6,R()*6,0)})}
  // 벽돌 앞벽(둥근 문구멍)
  const A=1.05,U=1.5,sh=new T.Shape();sh.moveTo(-2.7,0);sh.lineTo(2.7,0);sh.lineTo(2.7,3.5);sh.lineTo(-2.7,3.5);sh.lineTo(-2.7,0);const ho=new T.Path();ho.moveTo(-A,0);ho.lineTo(-A,U);ho.absarc(0,U,A,Math.PI,0,true);ho.lineTo(A,0);ho.lineTo(-A,0);sh.holes.push(ho);
  H.wall=K.add(new T.ExtrudeGeometry(sh,{depth:.5,bevelEnabled:false}),P.wall(.42,.42),0,0,-1.3);K.box(5.9,.5,2.4,dirt,0,3.45,-2.3);
  // 문을 막은 벽돌
  H.br=[];const bt=[0x9a7c5e,0xa88a68,0x8c7054,0xb09270].map(c=>K.std(c,.95));for(let j=0;j<13;j++){const y=j*.2,yy=y+.1,hw=yy<U?A:Math.sqrt(Math.max(0,A*A-(yy-U)**2));if(hw<.18)continue;const n=Math.max(1,Math.round(hw*2/.52)),w0=hw*2/n,E=[-hw];for(let i=0;i<n;i++)E.push(-hw+w0*(i+(j%2&&n>1?.5:1)));if(j%2&&n>1)E.push(hw);for(let i=0;i<E.length-1;i++){const w=E[i+1]-E[i],x=(E[i]+E[i+1])/2;const g=K.grp(x,yy,-1.02);const q=K.box(w-.025,.178,.42,bt[(i*3+j*5)%4],0,-.09,0,g);H.br.push({g,x,y:yy,j,i,n})}}
  // 안은 캄캄한 굴
  const bl=new T.MeshBasicMaterial({color:0x0b0705});H.black=bl;K.box(2.9,3,.1,bl,0,0,-2.05);for(const s of[-1,1])K.box(.1,3,1.2,bl,s*1.12,0,-1.45);K.box(2.6,.1,1.2,bl,0,2.6,-1.45);
  return H}
// 무덤방: 폭 10.4, 앞뒤 16(z -8 이 북쪽 벽, z 8 이 문 쪽), 둥근 천장
function tomb(K,P,o={}){const {T,R,S}=K;const g=K.grp(0,0,0,S),W=5.2,H=5.6,m={g};
  K.box(11.4,.4,17,P.floor(5,8),0,-.4,0,g);K.box(10.4,.7,12.2,P.floor(5,6),0,0,-1.9,g);
  for(const s of[-1,1])K.box(.5,H,16,P.wall(4,1.4),s*(W+.25),0,0,g);const v=P.vault(W,16,P.wall(4,4),g);v.position.set(0,H,0);
  const cap=(z,hole)=>{const sh=new T.Shape();sh.moveTo(-W,0);sh.lineTo(-W,H);sh.absarc(0,H,W,Math.PI,0,true);sh.lineTo(W,0);sh.lineTo(-W,0);if(hole){const q=new T.Path(),A=2.1,U=3.1;q.moveTo(-A,.02);q.lineTo(-A,U);q.absarc(0,U,A,Math.PI,0,true);q.lineTo(A,.02);q.lineTo(-A,.02);sh.holes.push(q)}return K.add(new T.ExtrudeGeometry(sh,{depth:.4,bevelEnabled:false}),P.wall(.25,.25),0,0,z,g)};
  cap(-8.4);cap(8,true);
  // 문을 막는 벽돌
  m.br=[];const bt=[0x9a7c5e,0xa88a68,0x8c7054,0xb09270].map(c=>K.std(c,.95));const A=2.1,U=3.1;for(let j=0;j<13;j++){const y=j*.4+.2,hw=y<U?A:Math.sqrt(Math.max(0,A*A-(y-U)**2));if(hw<.4)continue;const n=Math.max(1,Math.round(hw*2/1.05)),w0=hw*2/n,E=[-hw];for(let i=0;i<n;i++)E.push(-hw+w0*(i+(j%2&&n>1?.5:1)));if(j%2&&n>1)E.push(hw);for(let i=0;i<E.length-1;i++){const w=E[i+1]-E[i],x=(E[i]+E[i+1])/2,q=K.box(w-.05,.36,.7,bt[(i*3+j*5)%4],x,y-.18,8.2,g);m.br.push({q,x,y:q.position.y,j,i})}}
  // 등잔 다섯: 북쪽 하나, 양옆 둘씩
  const fs=new T.Shape();fs.moveTo(0,1.15);fs.bezierCurveTo(.12,.75,.62,.7,.62,.1);fs.bezierCurveTo(.62,-.5,-.62,-.5,-.62,.1);fs.bezierCurveTo(-.62,.7,-.12,.75,0,1.15);const ng=new T.ShapeGeometry(fs,20),sT=K.tex(128,256,(x,w,h)=>{const q=x.createRadialGradient(64,190,4,64,150,110);q.addColorStop(0,'rgba(12,8,6,.95)');q.addColorStop(.5,'rgba(16,10,8,.6)');q.addColorStop(1,'rgba(16,10,8,0)');x.fillStyle=q;x.fillRect(0,0,w,h)});
  m.lamps=[[0,3.9,-7.96,0],[-W+.04,3.7,-4.2,Math.PI/2],[W-.04,3.7,-4.2,-Math.PI/2],[-W+.04,3.7,2.4,Math.PI/2],[W-.04,3.7,2.4,-Math.PI/2]].map(([x,y,z,r],i)=>{const q=K.grp(x,y,z,g);q.rotation.y=r;const rim=new T.Mesh(ng,K.std(0xc8603a,.9,{emissive:0x4a1a0c,emissiveIntensity:.5}));rim.scale.set(1.22,1.18,1);rim.position.set(0,-.02,.015);q.add(rim);const nk=new T.Mesh(ng,new T.MeshBasicMaterial({color:0x1a100b}));nk.position.z=.03;q.add(nk);const so=new T.Mesh(new T.PlaneGeometry(1.7,2.8),new T.MeshBasicMaterial({map:sT,transparent:true,depthWrite:false}));so.position.set(0,1.35,.045);q.add(so);K.box(1.1,.12,.5,K.std(0x8c7054,.95),0,-.5,.2,q);const cup=K.add(new T.CylinderGeometry(.34,.2,.26,24),K.std(0xf2f0e6,.35,{emissive:0x3a3a34,emissiveIntensity:.5}),0,-.25,.32,q);K.cyl(.3,.3,.02,0x2a1a10,0,-.13,.32,q,20);K.cyl(.025,.03,.14,0x14100c,0,-.12,.32,q,6);const f=K.add(new T.SphereGeometry(.09,14,12),new T.MeshBasicMaterial({color:0xffe9a0,toneMapped:false}),0,.14,.32,q);f.castShadow=false;const gl=K.glow(0xffa83a,3.4,0,.15,.45,q,0);
    return{q,on:(k,t)=>{const w=1+.14*Math.sin(t*11+i*2)+.08*Math.sin(t*17+i);f.visible=k>.02;f.scale.set(Math.max(.01,k),Math.max(.01,2.1*k*w),Math.max(.01,k));f.position.y=.04+.12*k*w;gl.material.opacity=.85*k*(.9+.1*w)}}});
  g.traverse(o=>{if(o.isMesh)o.castShadow=false});
  // 불빛 둘과 문밖 빛
  m.l1=new T.PointLight(0xffb050,0,24,1.4);m.l1.position.set(0,4.6,-5.4);S.add(m.l1);m.l2=new T.PointLight(0xffb868,0,26,1.4);m.l2.position.set(0,5.2,2);S.add(m.l2);m.door=new T.PointLight(0xfff0d0,0,34,1.2);m.door.position.set(0,3,10);S.add(m.door);
  // 문밖: 짧은 복도와 하늘빛
  for(const s of[-1,1])K.box(.4,5.4,8,P.wall(2,1.3),s*2.35,0,12.4,g).castShadow=false;K.box(5,.4,8,P.floor(2,3),0,-.4,12.4,g);const cv=P.vault(2.15,8,P.wall(1,2),g);cv.position.set(0,3.1,12.4);m.sky=new T.MeshBasicMaterial({color:0xfff4dc,fog:false});K.box(30,20,.2,m.sky,0,-6,17,g).castShadow=false;
  // 빛줄기
  m.beam=new T.Mesh(new T.CylinderGeometry(2,3.6,15,20,1,true),new T.MeshBasicMaterial({color:0xffe6b0,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}));m.beam.rotation.x=Math.PI/2-.12;m.beam.position.set(0,2.6,2);g.add(m.beam);
  return m}
export default function(K,L,X,DUR){const {T,R,S,C}=K;const P=parts(K);
  const st=K.stage('village',{open:40,sky:'night'}),H=hill(K,P);H.br.forEach(b=>b.g.visible=false);H.black.color.setHex(0xffb55a);
  const gl=K.glow(0xffb050,7,0,1.6,-.6,S,.8);
  // 발밑 땅속에 따로 차린 자리들
  const M=tomb(K,P),Y=-200;M.g.position.y=Y;for(const l of[M.l1,M.l2,M.door])l.position.y+=Y;M.br.forEach(b=>b.q.visible=false);
  const key1=new T.PointLight(0xffc070,0,34,1.3);S.add(key1);
  // 달
  const mn=K.add(new T.SphereGeometry(3,20,16),new T.MeshBasicMaterial({color:0xfff2d0,fog:false}),0,34,-80);mn.castShadow=false;const mg=K.glow(0xfff2c8,17,0,34,-80,S,.8);
  // 줄 전구
  const pole=[[-6.5,1],[6.5,1]].map(([x,z])=>K.cyl(.09,.12,5.4,0x6a4a30,x,0,z,S,8));const bulbs=[...Array(11)].map((_,i)=>{const k=i/10,x=mix(-6.5,6.5,k),y=5.3-1.1*Math.sin(Math.PI*k);const q=K.add(new T.SphereGeometry(.13,12,10),new T.MeshBasicMaterial({color:0xffe6a0}),x,y,1);q.castShadow=false;return[q,K.glow(0xffc060,2.4,x,y,1.05,S,.8)]});K.add(new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(-6.5,5.4,1),new T.Vector3(0,3.2,1),new T.Vector3(6.5,5.4,1)),24,.025,5),K.std(0x22242a,.8));
  // 구경꾼
  const side=s=>{const g=K.grp();const c=K.crowd(95,i=>{const r=i/10|0,k=i%10;return[s*(3.1+k*1.05+(r%2)*.5+R()*.3),4.6+r*1.15+R()*.4,.9+R()*.25]},[0x5b82b8,0xc8624a,0xd9b04a,0x4a9a86,0x8a6aa8,0xece6d6],g);return{g,c,s}};const cr=[side(-1),side(1)];
  const fsh=[...Array(8)].map((_,i)=>[K.glow(0xffffff,3.4,(i%2?1:-1)*(3.6+R()*7),2.0,5+R()*7,S,0),R()*3]);
  // 나르는 분들
  const car=[...Array(8)].map((_,i)=>{const g=K.doll({color:[0x3f7fc4,0xf0ede4,0xd8784a,0x5a8a5a][i%4],hat:i%2?0xe6d08a:null});const b=K.grp(0,.62,.62,g);if(i%3==2){const s=K.add(new T.SphereGeometry(.42,16,12),K.std(0xc0a070,1),0,.2,0,b);s.scale.set(1,1.1,.9);K.cyl(.1,.16,.18,0xc0a070,0,.6,0,b,10)}else{K.box(.95,.5,.6,0xb98a54,0,0,0,b);K.box(.7,.1,.4,K.std(0xf2c050,.3,{metalness:.5,emissive:0xc07a10,emissiveIntensity:.7}),0,.46,0,b)}K.glow(0xffc850,1.7,0,.5,.1,b,.5);return g});
  // 청동 숟가락과 장화
  const A=K.grp(100,Y,0);K.box(16,.4,12,P.floor(6,4.5),0,-.4,0,A);K.box(16,7,.4,P.wall(4,1.75),0,0,-3,A);const bz=K.std(0x7fa07a,.4,{metalness:.55,emissive:0x24382a,emissiveIntensity:.7});
  const sp1=K.grp(-.35,.12,1.1,A),sp2=K.grp(-.35,.12,1.1,A);const bow=K.add(new T.SphereGeometry(.42,24,16),bz,-1.15,0,0,sp1);bow.scale.set(1.35,.2,.85);const bin=K.add(new T.SphereGeometry(.34,24,16),K.std(0x58785a,.5,{metalness:.4}),-1.15,.05,0,sp1);bin.scale.set(1.35,.16,.85);K.rbox(1.0,.1,.17,.04,bz,-.35,-.05,0,sp1);K.rbox(1.75,.1,.17,.04,bz,1.05,-.05,0,sp2);K.rbox(.4,.1,.3,.05,bz,1.95,-.05,0,sp2);
  const bt=K.grp(0,0,0,A),bm=K.std(0x3f6a50,.5,{emissive:0x14241c,emissiveIntensity:.6});K.cyl(.75,.62,4.2,bm,0,.3,-.4,bt,22);K.rbox(1.25,.8,2.3,.35,bm,0,.02,.3,bt);K.box(1.3,.14,2.35,0x24302a,0,-.02,.3,bt);
  const crk=K.glow(0xffe08a,2.6,99.85,Y+.5,1.4,S,0);
  // 자루
  const B=K.grp(200,Y,0);K.box(32,.4,14,P.floor(11.2,5),0,-.4,0,B);K.box(32,8,.4,P.wall(8,2),0,0,-4,B);const bg=K.std(0xffffff,1,{side:T.DoubleSide,map:K.tex(256,256,(x,w,h)=>{x.fillStyle='#d8c090';x.fillRect(0,0,w,h);for(let i=0;i<32;i++)for(let j=0;j<32;j++){x.fillStyle=(i+j)%2?'rgba(120,88,44,.5)':'rgba(250,236,200,.4)';x.fillRect(i*8,j*8,7,7)}x.fillStyle='rgba(150,60,40,.7)';x.fillRect(60,120,10,110);x.fillRect(84,120,10,110)},4,2)});const pts=[[.1,.02],[1.25,.02],[1.5,.25],[1.5,.8],[1.42,1.4],[1.44,1.9],[1.34,2.3],[1.46,2.5],[1.6,2.45],[1.62,2.2]].map(q=>new T.Vector2(...q));const lg=new T.LatheGeometry(pts,40),la=lg.attributes.position;for(let i=0;i<la.count;i++){const a=Math.atan2(la.getZ(i),la.getX(i)),y=la.getY(i),n=1+.07*Math.sin(a*3+y*2.4)+.05*Math.sin(a*7-y*3.1);la.setXYZ(i,la.getX(i)*n,y+(y>1.8?.12*Math.sin(a*4+1):0),la.getZ(i)*n)}lg.computeVertexNormals();const sk=K.add(lg,bg,2.1,0,.2,B);const inn=K.add(new T.CircleGeometry(1.32,24),K.std(0x3a2614,1),2.1,2.05,.2,B);inn.rotation.x=-Math.PI/2;
  const NB=150,bp=[...Array(NB)].map((_,i)=>[-6+R()*5.6,R()*4.2-1.6,R()*6,R(),i%5]);const bits=K.inst(new T.BoxGeometry(1,1,1),K.std(0xffffff,.5,{metalness:.2,emissive:0x5a3a10,emissiveIntensity:.35}),NB,(o,c,i)=>{c.setHex([0xf5c04a,0x7a5a3a,0x4aa88a,0x9a7048,0xf0d070][i%5])},B);
  const rt=[...Array(9)].map((_,i)=>{const g=K.grp(-5+i*.55,.06,-.8+(i%3)*1.1,B);const q=[];for(let k=0;k<6;k++)q.push(new T.Vector3(-1+k*.4,.06+R()*.14,(R()-.5)*.9));K.add(new T.TubeGeometry(new T.CatmullRomCurve3(q),16,.035+R()*.03,5),K.std(0x8a6a48,1),0,0,0,g);g.x0=g.position.x;g.z0=g.position.z;return g});
  const br=K.grp(0,0,0,B);K.cyl(.06,.06,4.6,0xc49a5c,0,.9,0,br,8);K.add(new T.ConeGeometry(.75,1.3,9),K.std(0xd9b46a,1,{flatShading:true}),0,.6,0,br).scale.z=.4;
  // 이십 년도 더 지난 책상
  const D=K.grp(300,Y,0);K.box(26,.5,14,K.std(0x7a4a2a,.45),0,-.5,0,D);K.box(30,14,.4,K.std(0x5a6a5e,.95),0,-1,-7,D);
  const pg=K.tex(1024,760,(x,w,h)=>{x.fillStyle='#fbf4e2';x.fillRect(0,0,w,h);x.strokeStyle='#d08a6a';x.lineWidth=2;for(let j=0;j<9;j++)for(let i=0;i<14;i++)x.strokeRect(52+i*66,44+j*76,64,58)});const pp=new T.Mesh(new T.PlaneGeometry(8.4,6.2),K.std(0xffffff,.9,{map:pg}));pp.rotation.x=-Math.PI/2;pp.position.set(0,.02,.4);pp.receiveShadow=true;D.add(pp);for(let i=1;i<4;i++)K.box(8.4,.03,6.2,0xf0e6cc,.12*i,-.03-i*.004,.4-.1*i,D).rotation.y=.03*i;
  const ink=K.inst(new T.BoxGeometry(1,.012,.05),K.std(0x22305a,.7),14*5*3,()=>{},D),ip=[...Array(210)].map((_,i)=>{const n=i/3|0,c=n%14,r=n/14|0,skip=(n*7)%5==0;return[-3.5+c*.541+(R()-.5)*.08,-1.9+r*.62+((i%3)-1)*.12,skip?0:.16+R()*.2,(R()-.5)*1.6,n]});
  const pen=K.grp(0,0,0,D);const pb=K.std(0x1d2430,.25,{metalness:.3});K.cyl(.02,.09,.34,K.std(0xe0b848,.3,{metalness:.7}),0,.0,0,pen,10).rotation.x=Math.PI;K.cyl(.14,.12,2.0,pb,0,.34,0,pen,16);K.cyl(.145,.145,.1,K.std(0xe0b848,.3,{metalness:.7}),0,1.3,0,pen,16);
  const gs=K.grp(5.6,.1,-1.0,D);for(const s of[-1,1])K.add(new T.TorusGeometry(.55,.06,8,26),K.std(0x3a2a20,.4),s*.66,.05,0,gs).rotation.x=Math.PI/2;K.box(.3,.06,.08,0x3a2a20,0,.03,0,gs);for(const s of[-1,1])K.box(.06,.06,1.7,0x3a2a20,s*1.2,.03,-.8,gs);K.cyl(.7,.55,.8,K.std(0x8ab0b8,.4),-5.3,0,.4,D,22);K.cyl(.6,.6,.02,K.std(0x7a4a1a,.4),-5.3,.8,.4,D,22);K.add(new T.TorusGeometry(.3,.08,8,18),K.std(0x8ab0b8,.4),-6.05,.4,.4,D);const stm=K.smoke(7,{color:0xffffff},D);
  const ob=new T.Object3D(),cuts=[0,L(2)-.3,L(3)-.3,L(4)-.3,L(5)-.5,L(6)-.5,DUR+9];
  const cams=[[[0,1.2,2.2,7.4,0,1.5,-1],[X(0),0,4.6,15.5,0,1.6,-1],[L(1)+2,-1.5,7.2,21,0,1.0,0],[cuts[1],-3,7.6,21.5,0,1.1,0]],
    [[cuts[1],99.4,Y+3.6,6.6,99.9,Y+.5,.9],[cuts[2],99.9,Y+2.7,5.1,99.9,Y+.3,1]],
    [[cuts[2],5.6,3.4,11,.6,1.3,0],[cuts[3],-2.5,4.6,13,.4,1.2,0]],
    [[cuts[3],198.2,Y+4.6,9.4,199.4,Y+.9,0],[X(4)-1.5,199.6,Y+4.2,8.4,200.6,Y+1.2,.1],[cuts[4],200.6,Y+3.9,7.6,201.4,Y+1.6,.1]],
    [[cuts[4],.2,Y+5.6,-7.1,0,Y+1.6,3],[cuts[5],-.3,Y+4.8,-5.4,0,Y+1.9,5]],
    [[cuts[5],298.6,Y+6.4,6.6,299.7,Y-.1,.5],[L(6)+4,299.7,Y+5.0,4.9,299.9,Y-.1,.3],[DUR,300.6,Y+5.8,6.0,300.4,Y+.1,.1]]];
  return t=>{let s=0;while(t>=cuts[s+1])s++;const c=path(cams[s],t);K.cam(c.slice(0,3),c.slice(3,6),s==4?54:44);K.hud('','',0);K.note('',0);
    let dip=1;for(let i=1;i<6;i++)dip=Math.min(dip,1-.8*Math.exp(-Math.pow((t-cuts[i])/.11,2)));M.lamps.forEach(l=>l.on(0,t));
    st.up(t);const dawn=0;if(s!=0&&s!=2){const cx=[0,100,0,200,0,300][s];K.env('night','night',0,30,110,14,cx,Y,0);S.fog.color.setHex(0x1c140e);K.hemi.color.setHex(s==4?0xdfe8f4:0xffe6c8);K.hemi.groundColor.setHex(0x7a5a40);K.hemi.intensity=[0,.75,0,.85,.75,1.35][s];K.sun.intensity=s==5?1.5:.5;K.sun.color.setHex(0xfff0d8)}
    const hs=s==0||s==2;key1.position.set(hs?0:s==1?98:s==3?199:s==5?297:0,hs?4.4:Y+(s==5?7:5),hs?4:s==5?2:4.5);key1.intensity=hs?46:s==1?30:s==3?40:s==5?26:0;
    M.l1.intensity=0;M.l2.intensity=0;const day=s==4?sm(cuts[4],L(5)+2,t):0;M.door.intensity=70*day;M.door.color.setHex(0xfff0d0);M.beam.material.opacity=.16*day;M.sky.color.setHex(0xfff6e4);
    const night=t/DUR,mx=mix(-34,30,sm(0,L(4),t));mn.position.set(mx,31+9*Math.sin(Math.PI*sm(0,L(4),t)),-80);mg.position.copy(mn.position);
    gl.material.opacity=.75+.1*Math.sin(t*5);bulbs.forEach(([q,g],i)=>g.material.opacity=.75+.12*Math.sin(t*3+i));
    cr.forEach(o=>{const k=sm(L(1)-.6,L(1)+2.4,t);o.g.position.set(o.s*16*(1-k),0,5*(1-k));o.g.visible=k>.01;if(s==0||s==2)o.c.hop(t*(k<1?2:1),k<1?.2:.07)});
    fsh.forEach(([g,p],i)=>{const u=((t*.7+p+i*.37)%2.1);g.material.opacity=t>L(1)+1.6?Math.exp(-u*9):0});
    car.forEach((g,i)=>{const u=((t-L(3)+.6)*.2+i/8)%1,on=t>cuts[2]-.1||false;const far=s==0?false:on;g.visible=far&&u>=0;const q=path([[0,0,-1.6,0],[.22,0,1.2,.2],[.45,1.6,3.2,1.2],[.75,6.5,3.4,1.5],[1,13,4.6,1.5]],clamp(u));g.position.set(q[0],.12*Math.abs(Math.sin(t*8+i*2)),q[1]);g.rotation.y=q[2]});
    // 숟가락이 부러진다
    const hit=L(2)+3.0,fall=sm(L(2)+1.6,hit,t),off=sm(hit+.9,hit+1.7,t);bt.position.set(-.35+off*.9,mix(5.2,.3,fall*fall)+off*2.6,1.0);bt.visible=s==1;const kk=back(hit,hit+.35,t);sp1.rotation.set(0,.12*kk,.22*kk);sp1.position.set(-.35-.35*kk,.12+.02*kk,1.1+.1*kk);sp2.rotation.set(0,-.3*kk,-.02*kk);sp2.position.set(-.35+.4*kk,.12,1.1+.2*kk);crk.material.opacity=t>hit?.9*Math.exp(-(t-hit)*4):0;crk.scale.setScalar(2+3*sm(hit,hit+.4,t));
    // 자루로 쓸려 들어간다
    if(s==3){for(let i=0;i<NB;i++){const p=bp[i],a=L(4)+.7+(p[0]+6)*.18+p[3]*3.4,k=clamp((t-a)/1.1),e=k*k*(3-2*k);ob.position.set(mix(p[0],2.1+(p[3]-.5)*1.2,e),mix(.08,2.45,e)+2.2*Math.sin(Math.PI*e),mix(p[1],.2+(p[2]/6-.5)*1.1,e));const z=p[4]==1||p[4]==3?[.42,.07,.12]:[.16,.05,.16];ob.scale.set(...z.map(v=>v*(1-.98*sm(.93,1,k))));ob.rotation.set(k*6,p[2]+k*4,0);ob.updateMatrix();bits.setMatrixAt(i,ob.matrix)}bits.instanceMatrix.needsUpdate=true;
      rt.forEach((g,i)=>{const a=L(4)+2.6+i*.32,k=clamp((t-a)/1.2),e=k*k*(3-2*k);g.position.set(mix(g.x0,2.1,e),.06+mix(0,2.4,e)+2.2*Math.sin(Math.PI*e),mix(g.z0,.2,e));g.rotation.z=e*1.6;g.scale.setScalar(Math.max(.01,1-.75*e));g.visible=k<.98});
      const w=Math.sin(t*3.6);br.position.set(-3.4+1.5*w+1.6*sm(L(4),X(4),t),.05+.35*Math.max(0,-Math.cos(t*3.6)),2.1);br.rotation.z=-.28*w-.2;sk.scale.set(1+.03*Math.sin(t*7),1+.02*Math.sin(t*9),1+.03*Math.sin(t*7))}
    // 글이 써진다
    if(s==5){const u=sm(L(6)+.4,X(6),t)*70;ip.forEach((q,i)=>{const on=q[2]>0&&u>q[4]+(i%3)*.3;ob.position.set(q[0],.035,q[1]);ob.rotation.set(0,q[3],0);ob.scale.set(on?q[2]:.001,1,on?1:.001);ob.updateMatrix();ink.setMatrixAt(i,ob.matrix)});ink.instanceMatrix.needsUpdate=true;const n=Math.min(69,u|0),fx=u-n;const wr=u<69.5&&t>L(6)+.6?1:0;const dn=sm(X(6)+.1,X(6)+.8,t);pen.position.set(mix(-3.5+(n%14)*.541+fx*.3-.1,-.6,dn),mix(.38+.05*Math.sin(t*16)*wr,.2,dn),mix(-1.9+(n/14|0)*.62+.06*Math.sin(t*21)*wr,1.7,dn));pen.rotation.set(mix(.45,0,dn),0,mix(-.55,-1.52,dn));stm(t,-5.3,.9,.4,{rise:2.2,size:.9,speed:.28,wind:.3,spread:.3,a:.4})}
    K.hemi.intensity*=dip;K.sun.intensity*=dip;key1.intensity*=dip;M.door.intensity*=dip}}
export const cues=(L,X,DUR)=>[[0,'wind',.07,L(2),190,.5,1],[.6,'bell',.12,247,2.6],[L(1)-.3,'rise',.07,2.4,180,420],[L(1)+1.8,'tick',.3],[L(1)+2.3,'tick',.24],[L(1)+3.0,'tick',.3],[L(1)+3.8,'tick',.26],[L(2)+1.6,'whoosh',.16,1.3,120,400],[L(2)+3.0,'clang',.4],[L(2)+3.02,'thud',.3,70,.4],[L(3),'thud',.12,110,.2],[L(3)+.6,'thud',.12,100,.2],[L(3)+1.2,'thud',.12,110,.2],[L(3)+1.8,'thud',.12,100,.2],[L(3)+2.5,'thud',.12,110,.2],[L(3)+3.4,'thud',.12,100,.2],...[0,1,2,3,4,5].map(i=>[L(4)+.4+i*1.05,'whoosh',.12,.7,500,1500]),[L(4)+2,'coin',.12],[L(4)+3.2,'coin',.1],[L(4)+4.6,'coin',.1],[L(5)-.3,'wind',.1,5,240,1.2,1.4],[L(5)+.6,'bell',.18,330,3.6],[L(6)+.7,'tick',.12],...[...Array(12)].map((_,i)=>[L(6)+1.1+i*.55,'tick',.1])];
