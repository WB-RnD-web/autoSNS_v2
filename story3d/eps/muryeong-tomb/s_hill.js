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
export default function(K,L,X,DUR){const {T,R,S,C}=K;const P=parts(K);
  const st=K.stage('village',{open:40,sky:[[0,'gray'],[L(2)+.4,'day',3],[L(5)-.2,'gray',1.2],[L(5)+4.6,'night',1.6],[L(6)-.7,'day',1.4]]});const H=hill(K,P);
  const D=K.std(0x8a623e,1,{flatShading:true});
  // 문을 덮고 있던 흙
  const cover=K.add(new T.IcosahedronGeometry(1,3),D,0,0,-.4);const Nn=110,lp=[...Array(Nn)].map((_,i)=>[(R()-.5)*5.2,R()*3.5,.5+R()*1.2,.14+R()*.34,(R()-.5)*9,2+R()*4,R()*6]);const lumps=K.inst(new T.DodecahedronGeometry(1,0),K.std(0x7c5534,1,{flatShading:true}),Nn,()=>{});const ob=new T.Object3D();
  // 큰 삽
  const sv=K.grp();const iron=K.std(0x8b98a4,.35,{metalness:.7}),wood=K.std(0xb07a44,.7);const bs=new T.Shape();bs.moveTo(-.34,.8);bs.lineTo(.34,.8);bs.lineTo(.33,.2);bs.quadraticCurveTo(.2,-.06,0,-.1);bs.quadraticCurveTo(-.2,-.06,-.33,.2);const bg=K.add(new T.ExtrudeGeometry(bs,{depth:.04,bevelEnabled:true,bevelSize:.01,bevelThickness:.01}),iron,0,0,0,sv);K.cyl(.05,.05,1.9,wood,0,.78,.02,sv,12);K.cyl(.045,.045,.44,wood,.22,2.68,.02,sv,10).rotation.z=Math.PI/2;
  // 맨 처음 나온 벽돌
  const fb=K.grp();const bm=K.std(0xb09270,.9,{emissive:0x3a2a1a,emissiveIntensity:.5}),ft=K.tex(256,96,(x,w,h)=>{x.fillStyle='#b09270';x.fillRect(0,0,w,h);P.lotus(x,48,48,40,'#ecd0a0','#7a4a30');P.lotus(x,208,48,40,'#ecd0a0','#7a4a30');x.strokeStyle='#7a5a3c';x.lineWidth=5;for(let q=0;q<3;q++){x.beginPath();x.moveTo(98+q*20,12);x.lineTo(118+q*20,84);x.moveTo(118+q*20,12);x.lineTo(98+q*20,84);x.stroke()}});K.box(1.05,.4,.5,bm,0,-.2,0,fb);const fp=new T.Mesh(new T.PlaneGeometry(1.0,.37),K.std(0xffffff,.9,{map:ft,emissive:0xffffff,emissiveMap:ft,emissiveIntensity:.25}));fp.position.z=.255;fb.add(fp);
  const heap=K.add(new T.IcosahedronGeometry(1,3),D,.1,-.1,4.95);heap.scale.set(2.1,.42,1.1);const seam=K.glow(0xffb84a,5,0,1.3,-.5,S,0);
  const spark=K.glow(0xffe6a0,2,0,0,0,S,0);
  // 일하는 분들
  const men=[[-3.6,2.4,0x3f7fc4,0xe6d08a],[3.4,2.8,0xd8784a,0xe6d08a],[5.2,1.2,0x5a8a5a,0xe6d08a]].map(([x,z,c,h])=>{const g=K.doll({color:c,hat:h,x,z});g.x0=x;g.z0=z;const s=K.grp(.5,.2,.2,g);K.cyl(.035,.035,1.3,0xb07a44,0,.2,0,s,8);K.box(.3,.4,.05,0x8b98a4,0,-.15,0,s);g.sp=s;return g});
  // 물길
  const wt=K.water(1.6,20,12,0x5aa6d8);wt.position.set(-6.6,-.4,6);wt.rotation.y=.28;
  const rain=K.rain(900,[44,20,30]);const moon=K.glow(0xfff2c8,16,-26,30,-70,S,0),mn=K.add(new T.SphereGeometry(3,20,16),new T.MeshBasicMaterial({color:0xfff2d0,fog:false}),-26,30,-70);mn.castShadow=false;const lamp=K.glow(0xffc060,3.4,2.6,1.2,1.2,S,0),lb=K.grp(2.6,0,1.2);K.cyl(.13,.18,.12,0x3a3a40,0,0,0,lb);K.cyl(.12,.12,.32,K.std(0xffe2a0,.4,{emissive:0xffb040,emissiveIntensity:1.6}),0,.12,0,lb);K.cyl(.03,.14,.1,0x3a3a40,0,.44,0,lb);const ll=new T.PointLight(0xffb050,0,14,1.4);ll.position.set(2.4,1.4,2);S.add(ll);
  // 상차림: 수박, 북어, 막걸리
  const tb=K.grp(0,0,1.7);K.rbox(2.6,.12,1.2,.05,K.std(0x7a3f22,.45),0,.5,0,tb);for(const x of[-1.1,1.1])for(const z of[-.45,.45])K.cyl(.06,.05,.5,0x6a3219,x,0,z,tb,8);
  const wm=K.add(new T.SphereGeometry(.36,28,20),K.std(0xffffff,.45,{map:K.tex(256,128,(x,w,h)=>{x.fillStyle='#4f9a3e';x.fillRect(0,0,w,h);x.strokeStyle='#1f5a26';x.lineWidth=9;for(let i=0;i<9;i++){x.beginPath();for(let k=0;k<=8;k++)x.lineTo(i*28.4+8+(k%2)*8,k*16);x.stroke()}})}),-.75,.97,0,tb);K.cyl(.02,.03,.12,0x5a7a3a,-.75,1.3,0,tb,6);
  const fish=K.grp(.1,.68,.1,tb);K.cyl(.42,.38,.05,0xf4efe4,0,-.06,0,fish,24);for(let i=0;i<3;i++){const f=K.grp(0,.04+i*.05,(i-1)*.16,fish);const b=K.add(new T.SphereGeometry(.1,14,10),K.std(0xd8b476,.8),0,0,0,f);b.scale.set(4,.55,.8);const tl=K.add(new T.ConeGeometry(.1,.2,4),K.std(0xc49a5c,.8),-.46,0,0,f);tl.rotation.z=-Math.PI/2;K.add(new T.SphereGeometry(.02,6,5),K.std(0x2a2018,.5),.3,.045,.05,f)}
  const mk=K.grp(.85,.62,-.1,tb);K.cyl(.13,.2,.34,K.std(0xe9dfc8,.4),0,0,0,mk,20);K.cyl(.06,.12,.12,K.std(0xe9dfc8,.4),0,.34,0,mk,16);K.cyl(.075,.075,.05,0x9a6a3a,0,.46,0,mk,12);const cup=K.cyl(.17,.11,.12,K.std(0xd9b04a,.35,{metalness:.5}),.12,0,.36,mk,20);K.cyl(.15,.15,.02,0xfffaf0,.12,.1,.36,mk,20);
  const men2=[-3.1,-2.05,2.05,3.1].map((x,i)=>K.doll({color:[0xf0ede4,0x3f7fc4,0xd8784a,0x5a8a5a][i],x,z:2.1+(i%3?0:.5)}));
  const smk=K.smoke(22,{color:0xffffff});const eyes=[-1,1].map(s=>K.glow(0xffd870,.5,s*.19,2.02,-1.85,S,0));
  const top=H.br.filter(b=>b.j>=9).sort((a,b)=>b.y-a.y);
  const cam=[[0,1.0,1.45,8.6,.12,.75,4.8],[L(0)+2.4,.7,1.35,8.0,.1,.62,4.9],[L(1)+1,.15,1.35,7.1,0,.5,5],[X(1),-.15,1.45,7.4,0,.45,5],[L(2)+2,-3,4.6,15,0,1.2,-1],[X(2),2.5,5.6,17,0,1.2,-2],[L(3)-1,2,4.4,14,0,1.0,-1.5],[L(3)+1.4,1,2.4,8.6,0,1.1,-1.2],[X(3),-.6,2.1,7.2,0,1.05,-1.2],[L(4)+2.4,.3,1.7,4.6,0,1.05,-1.2],[X(4),.1,1.7,4.3,0,1.05,-1.2],[L(5)+1.5,-2.6,3.4,12.5,0,1.0,-1.5],[L(5)+4.6,-1.5,4.0,14,0,1.6,-2],[X(5),-.6,3.8,13.4,0,1.8,-3],[L(6)+.6,1.2,2.7,6.6,.1,.55,1],[X(6)-3,.5,2.3,5.2,.05,.5,1.2],[X(6)-1.6,0,2.7,8,0,.65,.6],[X(6),-.3,2.8,8.4,0,.75,0],[L(7)+1.2,.8,2.5,3.6,0,1.95,-1],[X(7)-1.5,.6,2.4,4.2,0,1.9,-1],[L(8)+1,.1,2.3,3.4,0,1.95,-1.2],[X(8)-.5,0,2.0,1.35,0,1.85,-3],[DUR,0,1.95,.7,0,1.85,-3]];
  return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),44);st.up(t);K.note('',0);
    K.hud(t<L(3)-.6?'첫째 겹':'둘째 겹',t<L(3)-.6?'흙':'벽돌 문',Math.max(sm(X(1)+.4,X(1)+1,t)*(1-sm(L(3)-1.1,L(3)-.7,t)),sm(L(3)+.6,L(3)+1.1,t)*(1-sm(L(5)-.4,L(5),t))));
    // 삽이 꽂힌다: 두 번 파고, 세 번째에 딱
    const hit=1.75,dig=u=>{const a=[0,.55,1.1,hit],k=[1.5,.12,1.4,.34];let v=k[0];for(let i=0;i<3;i++)if(u>=a[i])v=mix(k[i],k[i+1],i%2?sm(a[i],a[i+1],u):Math.pow(clamp((u-a[i])/(a[i+1]-a[i])),2.2));return u>hit?.34+.16*Math.exp(-(u-hit)*3)*Math.abs(Math.sin((u-hit)*13)):v};
    const away=sm(L(1)-.5,L(1)+.6,t);sv.visible=heap.visible=t<L(2)+.3;const gr=sm(L(4)+.2,L(4)+1,t)*(1-sm(X(4)-.2,L(5)+.3,t));seam.material.opacity=.45*gr*(1+.2*Math.sin(t*3));sv.position.set(.18+away*1.6,dig(t)+.1+away*1.2,5.05);sv.rotation.set(-.38,.25+away*.6,-.16-away*.5);spark.position.set(.15,.5,5.15);spark.material.opacity=.95*Math.exp(-Math.max(0,t-hit)*5)*(t>hit?1:0);spark.scale.setScalar(1.6+3*sm(hit,hit+.4,t));
    // 벽돌이 흙에서 나와 돌아선다
    const up=back(L(1)-.1,L(1)+.9,t),dn=sm(L(1)+1.2,L(1)+2,t);fb.visible=t<L(3);fb.position.set(mix(.1,0,up),mix(t<hit?-.22:.2,mix(.62,.5,dn),up),mix(4.75,5.1,up));fb.rotation.set(mix(-.5,.05,up),mix(.5,0,up)+.12*Math.sin(t*1.3)*up*(1-dn),mix(.2,0,up));
    // 흙이 걷힌다
    const cl=sm(X(2)+.1,L(3)-.1+1.6,t);cover.visible=cl<.99;cover.scale.set(3.5*(1+.3*cl),mix(4.3,.12,cl),1.9+.6*cl);
    for(let i=0;i<Nn;i++){const p=lp[i],a=X(2)+.2+p[6]*.28,k=clamp((t-a)/1.5),e=k*1.5;const first=i<16,h=clamp((t-hit)/.7);let x=p[0],y=p[1]*(1-.1*Math.abs(p[0])),z=p[2]*(1-p[1]*.12)+.7;if(first){x=(p[0]/5.2)*2.2+.1;y=.1+.1*(i%3)+(t>hit?1.2*(1+p[3])*h*(1-h)*2.4:0);z=5.0+.45*(i%3-.6)+h*.6;x+=h*p[4]*.12}else if(k>0){x+=p[4]*.42*e;z+=1.6*e+(i%3)*.5*e;y=Math.max(.08,y+p[5]*.5*e-4.9*e*e*.55)}ob.position.set(x,y,z);ob.scale.setScalar(p[3]*(first?.45:1)*(1-.45*k)*(1-sm(L(3)+1.5,L(3)+3.5,t)*(i%2)+.001));ob.rotation.set(p[6]+k*5,p[6]*2,k*4);ob.updateMatrix();lumps.setMatrixAt(i,ob.matrix)}lumps.instanceMatrix.needsUpdate=true;
    men.forEach((g,i)=>{const go=sm(L(5)+1.4,L(5)+4.2,t),in_=sm(L(2)-.6,L(2)+.4,t);g.visible=t>L(2)-.7&&go<.99;g.position.set(g.x0+(g.x0<0?-1:1)*go*13,.12*Math.abs(Math.sin(t*(go>0?9:3.2)+i*2)),g.z0+go*9);g.rotation.y=(g.x0<0?.8:-.8)*(1-go)+go*(g.x0<0?-1:1);g.sp.rotation.x=.5*Math.sin(t*3.2+i*2)*(1-go);g.scale.setScalar(Math.max(.01,in_))});
    const wk=sm(L(2)+1,L(2)+3,t);wt.visible=wk>.01;wt.up(t*2,.12);wt.position.y=mix(-.6,mix(.02,.16,sm(L(5)+1,L(5)+3,t)),wk);
    const rn=sm(L(5)+.1,L(5)+.7,t)*(1-sm(L(5)+4.6,L(5)+5.8,t));rain(t,0,0,2,rn);const dz=.55*(1-sm(L(1)+3,L(2)+2,t));
    const nt=sm(L(5)+4.8,L(5)+6,t)*(1-sm(L(6)-.8,L(6)-.2,t));moon.material.opacity=.8*nt;mn.visible=nt>.05;mn.scale.setScalar(Math.max(.01,nt));lamp.material.opacity=nt*(.85+.1*Math.sin(t*9));lb.visible=nt>.02;ll.intensity=26*nt;
    // 상을 차린다
    const T0=L(6)-.3,tk=back(T0,T0+.7,t),tg=sm(X(6)+.5,L(7)+.4,t);tb.visible=tk>.01&&tg<.99;tb.scale.setScalar(Math.max(.01,tk*(1-tg)));tb.position.x=-6*tg;const pop=(g,a)=>{const k=back(a,a+.5,t);g.visible=k>.01;g.scale.setScalar(Math.max(.01,k))};pop(wm,L(6)+1.5);pop(fish,L(6)+2.5);pop(mk,L(6)+3.4);
    men2.forEach((g,i)=>{const k=back(X(6)-2.9+i*.1,X(6)-2.3+i*.1,t),o=sm(L(7)-.5,L(7)+.6,t);g.visible=k>.01&&o<.99;g.scale.setScalar(Math.max(.01,k));g.rotation.set(-.62*Math.sin(Math.PI*clamp((t-(X(6)-2.1))/1.9)),Math.PI,0,'YXZ');g.position.x=[-3.1,-2.05,2.05,3.1][i]+(i<2?-5:5)*o});
    // 맨 위 벽돌을 뺀다, 하얀 김
    H.br.forEach(b=>{const q=top.indexOf(b);let k=0;if(q>=0&&q<19)k=sm(L(7)+.5+q*.16+(q>2?1.7:0),L(7)+1.5+q*.16+(q>2?1.7:0),t);const wv=gr*.13*Math.pow(.5+.5*Math.sin(t*2.6-b.j*.5-Math.abs(b.x)),3);b.g.position.set(b.x+k*(q%2?1.7:-1.7)*k,b.y-k*k*1.6,-1.02+wv+1.5*Math.min(1,k*1.6));b.g.rotation.z=k*(q%2?-1:1)*.8;b.g.visible=k<.98});
    const sm1=sm(L(7)+1.3,L(7)+2.2,t)*(1-sm(X(7)-.2,L(8)+1.4,t));smk(t,0,1.9,-.55,{rise:2.2,size:2.3,speed:.5,wind:.4,spread:1.1,a:sm1});smk.k=0;
    const ey=sm(L(8)+3,L(8)+4,t);eyes.forEach(g=>g.material.opacity=ey*(.75+.25*Math.sin(t*2)))}}
export const cues=(L,X,DUR)=>[[0,'wind',.08,L(1),300,.2,1],[.5,'thud',.22,90,.3],[1.72,'clang',.5],[1.78,'thud',.3,70,.5],[2.2,'clang',.12],[L(1)+.1,'pop',.26,420],[L(1)+.9,'bell',.12,392,1.8],[L(2)+1.6,'thud',.12,100,.2],[L(2)+2.7,'thud',.1,95,.2],[L(2)+3.4,'drip',.12,600],[L(2)+4.2,'drip',.1,680],[X(2)+.3,'whoosh',.22,1.6,120,500],[L(3)+.2,'thud',.25,65,.8],[L(3)+1.4,'bell',.14,330,2.4],[L(5),'wind',.16,5.4,900,.5,1.4],[L(5)+.6,'thud',.24,46,1.4],[L(5)+5.4,'bell',.08,262,2.4],[L(6),'pop',.18,330],[L(6)+1.5,'pop',.2,440],[L(6)+2.5,'pop',.18,494],[L(6)+3.4,'pop',.18,554],[X(6)-1.6,'bell',.12,440,2],[L(7)+.7,'thud',.18,120,.25],[L(7)+1.4,'whoosh',.3,2.6,500,1800],[L(7)+2.6,'thud',.14,110,.25],[L(7)+3.1,'thud',.12,100,.25],[L(8)+1,'wind',.12,6,150,1,1],[L(8)+3.2,'bell',.2,196,3]];
