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
export default function(K,L,X,DUR){const {T,R,S,C}=K;const P=parts(K),M=tomb(K,P);
  const king=P.coffin(5,0xf0b440),queen=P.coffin(3,0xd3dae2);king.position.set(2.3,.7,-2);queen.position.set(-2.3,.7,-2);
  // 벽에 피는 연꽃
  const lt=K.tex(128,128,x=>P.lotus(x,64,64,60,'#ffe2ae','#b4543a'));const N=[];for(const s of[-1,1])for(let j=0;j<3;j++)for(let i=0;i<9;i++)N.push([s*4.96,1.5+j*1.75,-7.1+i*1.72,-s*Math.PI/2,i*.13+j*.12]);for(let j=0;j<4;j++)for(let i=-2;i<3;i++)if(!(i==0&&(j==1||j==2)))N.push([i*1.9,1.5+j*1.75,-7.94,0,1.3+Math.abs(i)*.15+j*.12]);
  const lm=new T.MeshStandardMaterial({map:lt,transparent:true,alphaTest:.3,roughness:.8,emissive:0xffffff,emissiveMap:lt,emissiveIntensity:.3}),lq=K.inst(new T.PlaneGeometry(1.3,1.3),lm,N.length,()=>{}),ob=new T.Object3D();lq.castShadow=false;
  const flowers=P.coinG&&K.inst(new T.CylinderGeometry(.09,.09,.02,6),K.std(0xf5c04a,.3,{metalness:.5,emissive:0x8a5a10,emissiveIntensity:.6}),90,(o,c,i)=>{o.position.set((R()-.5)*8.6,.72,-7+R()*10);o.rotation.set((R()-.5)*.3,R()*6,(R()-.5)*.3)});
  const smk=M.lamps.slice(1,3).map(()=>K.smoke(6,{color:0xcfc4b8}));
  const cut=L(5)-.35;
  const cam=[[0,.2,3.4,13.4,0,3.0,-2],[L(0)+2.6,0,4.2,8.6,0,3.6,-6],[X(0),-.6,4.8,7.4,.2,3.7,-6],[L(1)+1.8,1.6,4.8,6.6,-1.4,3.7,-7],[X(1)+.4,1.2,4.6,4.6,-1,3.9,-8],[L(2)+1.8,.5,4.7,-1.6,0,4.1,-8],[X(2),.2,4.4,-3.8,0,3.95,-8],[L(3)+1.6,-.4,4.7,-2.8,0,3.9,-8],[X(3),0,6.2,6.4,0,3.0,-5],[L(4)+2,.6,6.9,6.2,0,1.0,-3],[cut-.05,-.5,7.0,5.2,0,1.0,-3]];
  const cam2=[[cut-.05,.4,5.4,-7.2,.9,1.5,0],[X(5),-.4,5.6,-7.4,.3,1.7,2],[L(6)+2,-.2,5.4,-7.4,-.2,1.9,3],[X(6),.4,5.3,-7.2,-.2,1.6,2],[L(7)+3,.2,4.7,-6.4,0,2.0,5],[DUR,0,4.2,-4.6,0,2.4,8]];
  return t=>{const c=path(t<cut?cam:cam2,t);K.cam(c.slice(0,3),c.slice(3,6),t<cut?50:54);K.env('night','night',0,20,70,20,0,0,0);
    const dip=1-.96*Math.exp(-Math.pow((t-cut)/.22,2));                                  // 장면이 바뀌는 순간 살짝 어두워진다
    const dim=sm(L(3)+2.2,X(3)-1,t)*(1-sm(L(4)-.2,L(4)+1.4,t)),end=sm(L(7)+2.2,DUR-1.2,t),lit=sm(L(3)+.1,L(3)+1.4,t);
    K.sun.intensity=.12*dip;K.hemi.intensity=(mix(.95,.1,dim)*mix(1,.42,end)+(t<L(3)?.25:0))*dip;K.hemi.color.setHex(0xffe2c0);K.hemi.groundColor.setHex(0x7a5438);S.fog.color.setHex(0x1c120c);
    const yr=t<L(5)+2.4?523:t<L(6)-.2?526:t<L(7)+.6?529:Math.round(mix(529,1971,Math.pow(sm(L(7)+.6,X(7)-.7,t),1.15)));
    if(t<cut)K.hud('넷째 겹','제일 안쪽 방',sm(.7,1.4,t)*(1-sm(L(1)-.3,L(1)+.2,t)));else K.hud(yr+'년',t<L(5)+2.4?'왕':t<L(6)-.2?'왕비':t<L(7)+.6?'다시 연 문':'그대로 닫힌 문',sm(cut+.4,cut+.8,t));K.note('',0);
    // 연꽃이 차례로 핀다
    N.forEach((q,i)=>{const a=L(1)-.1+q[4]*1.3,k=back(a,a+.6,t)*(1-sm(L(2)-.2,L(2)+1.6,t));ob.position.set(q[0],q[1],q[2]);ob.rotation.set(0,q[3],0);ob.rotateZ(k*1.6);ob.scale.setScalar(Math.max(.001,k));ob.updateMatrix();lq.setMatrixAt(i,ob.matrix)});lq.instanceMatrix.needsUpdate=true;lq.visible=t>L(1)-.2&&t<L(2)+1.6;lm.emissiveIntensity=mix(.5,.12,sm(L(2),L(2)+2,t));
    // 등잔불: 하나씩 켜지고, 끝에는 하나씩 꺼진다
    let sum=0;M.lamps.forEach((l,i)=>{const on=sm(L(3)+.2+i*.32,L(3)+.6+i*.32,t)*(1-sm(L(7)+2.4+i*.42,L(7)+3+i*.42,t));sum+=on/5;l.on(on,t)});
    const fl=1+.05*Math.sin(t*9)+.04*Math.sin(t*14.3);
    // 문이 열리고 왕비가 들어온다
    const op=sm(L(6)-.4,L(6)+1,t),cl=clamp((t-L(7)-.2)/(X(7)-L(7)-1.2));const light=t<cut?0:Math.max(0,op*(1-cl));
    M.br.forEach(b=>{const th=(b.j+b.i*.18)/13,k=t<cut?1:(t<L(7)?1-sm(L(6)-.4+(12-b.j)*.05,L(6)+.1+(12-b.j)*.05,t):sm(th*.96-.05,th*.96+.03,cl));b.q.visible=k>.02;b.q.position.set(b.x,b.y+(1-k)*.5,8.2+(1-k)*(t<L(7)?1.6:.9))});if(t<cut)M.br.forEach(b=>b.q.visible=t>L(0)+4);
    M.l1.intensity=(16*sum*fl*mix(1,.3,dim)+(t<L(3)?9:0))*dip;M.l2.intensity=(20*sum*fl*mix(1,.07,dim)+(t<L(3)?15:0))*dip;M.door.intensity=60*light*dip;M.beam.material.opacity=.13*light;M.sky.color.setHex(t<cut?0x1a120c:0xfff4dc).multiplyScalar(t<cut?1:1-.97*sm(X(7)-1.2,X(7)-.2,t));
    if(t<cut){queen.visible=true;queen.position.set(-2.3,.7,-2);queen.rotation.y=0}else{const q=sm(L(6)+.5,X(6)-.1,t);queen.visible=t>L(6)+.1;queen.position.set(-2.3*sm(.45,.95,q),mix(.25,.7,sm(.35,.6,q))+.06*Math.abs(Math.sin(t*5))*(q>0&&q<1?1:0),mix(15,-2,q));queen.rotation.y=.22*Math.sin(Math.PI*sm(.4,1,q))}
    king.au.emissiveIntensity=.28+.5*sm(L(4)+2.4,L(4)+3,t)*(1-sm(X(4),X(4)+.5,t));queen.au.emissiveIntensity=.28+.5*sm(L(4)+3.2,L(4)+3.8,t)*(1-sm(X(4)+.2,X(4)+.7,t));
    smk.forEach((f,i)=>f(t,(i?1:-1)*4.7,4.0,-4.2,{rise:2.4,size:.9,speed:.3,wind:0,spread:.2,a:.4*sm(L(7)+3.2,L(7)+4,t)}));
    K.lab('k','왕',2.3,2.6,.6,sm(L(4)+2.6,L(4)+3,t)*(1-sm(cut-.6,cut-.3,t)));K.lab('q','왕비',-2.3,2.6,.6,sm(L(4)+3.3,L(4)+3.7,t)*(1-sm(cut-.6,cut-.3,t)))}}
export const cues=(L,X,DUR)=>[[0,'wind',.05,DUR,130,1.2,1.5],[.6,'whoosh',.1,2,110,300],...[...Array(9)].map((_,i)=>[L(1)+i*.26,'pop',.1,392+i*42]),[L(1)+2.4,'bell',.14,523,2.4],[L(2)+2,'drip',.12,560],...[0,1,2,3,4].map(i=>[L(3)+.2+i*.32,'pop',.12,300+i*50]),[L(3)+1.9,'bell',.12,330,3],[L(4)+2.5,'bell',.14,392,2.2],[L(4)+3.3,'bell',.14,523,2.2],[L(5)+.2,'bell',.1,262,2],[L(5)+2.4,'bell',.1,294,2],[L(6)-.3,'thud',.2,90,.4],[L(6)+.2,'whoosh',.14,2,200,700],[X(6),'thud',.22,64,.6],...[...Array(10)].map((_,i)=>[L(7)+.3+i*.4,'thud',.12,130-i*4,.18]),[X(7)-.6,'thud',.3,54,1],[X(7)-.2,'bell',.14,196,2]];
