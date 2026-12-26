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
  // 복도: 폭 4.4, 옆벽 3.4 위로 둥근 천장. 카메라는 문 쪽(+z)에서 안(-z)을 본다
  const W=4.4,H=3.2,Z0=-9,Z1=13,LEN=Z1-Z0,ZC=(Z0+Z1)/2;const G=K.grp();
  const fl=K.box(W+1,.4,LEN,P.floor(2,9),0,-.4,ZC,G);for(const s of[-1,1])K.box(.5,H,LEN,P.wall(5,.8),s*(W/2+.25),0,ZC,G);const v=P.vault(W/2,LEN,P.wall(1.8,5),G);v.position.set(0,H,ZC);
  // 안쪽 방으로 가는 입구: 어둠 속에 금빛
  const bk0=new T.MeshBasicMaterial({color:0x140c08});K.box(40,30,.3,bk0,0,-6,Z0-7,G);K.box(W+3,.4,8,bk0,0,-.42,Z0-4,G);for(const s of[-1,1])K.box(.5,9,8,bk0,s*(W/2+.5),0,Z0-4,G);K.box(W+3,.4,8,bk0,0,6,Z0-4,G);const deep=K.glow(0xffb050,9,0,1.8,Z0-3,G,.5);
  G.traverse(o=>{if(o.isMesh)o.castShadow=false});
  const roots=P.roots(46,i=>[(R()-.5)*3.7,H+1.9-Math.abs((i%9)-4)*.12,-5.5+R()*7.5,.7+R()*1.5]);
  const b=P.beast();b.position.set(0,0,0);b.scale.setScalar(1.15);
  const s1=P.slab(S,1),s2=P.slab(S,5);s1.position.set(1.02,0,3.9);s2.position.set(-1.02,0,3.9);
  const co=P.coins(30,.42,.36,K.grp(.42,.24,3.55));
  // 견주어 볼 어른 장화
  const boot=K.grp(2.9,0,.5);const bm=K.std(0x2f4a3a,.6,{emissive:0x101c16,emissiveIntensity:.6});for(const z of[-.32,.32]){K.cyl(.34,.3,2.0,bm,0,.1,z,boot,18);K.rbox(.62,.42,1.1,.18,bm,0,0,z*1.0,boot).rotation.y=0;}
  const li=new T.PointLight(0xffc890,60,26,1.5);S.add(li);const l2=new T.PointLight(0xffa860,40,20,1.6);l2.position.set(0,3.4,-5);S.add(l2);const l3=new T.PointLight(0xffe0b0,0,9,1.4);l3.position.set(0,3,4.2);S.add(l3);
  const l4=new T.PointLight(0xffd8a0,0,7,1.4);l4.position.set(-1.7,1.9,.7);S.add(l4);const eg=[-1,1].map(s=>K.glow(0xffe6a0,.5,s*.34,1.4,1.42,S,0));const horn=K.glow(0xff9a4a,2.4,0,2.0,.8,S,0),lip=K.glow(0xff4a30,1.5,0,1.05,1.7,S,0),leg=K.glow(0xffd070,2.2,-.9,.5,-.8,S,0);
  const dust=K.inst(new T.SphereGeometry(.009,5,4),new T.MeshBasicMaterial({color:0xffe2b0,transparent:true,opacity:.6}),120,()=>{}),dp=[...Array(120)].map(()=>[R()*4-2,R()*4.5,R()*16-5,R()*6]),ob=new T.Object3D();
  const cam=[[0,.4,1.6,8.8,0,1.1,0],[X(0),.25,1.7,5.6,0,.95,0],[L(1)+.6,-.2,1.55,4.9,0,.95,0],[X(1),.35,1.35,3.9,.02,.95,.2],[L(2)+1,-.5,1.7,5.7,.5,.85,.3],[L(2)+2.8,-.4,1.75,5.3,.45,.9,.3],[L(2)+4.2,.6,2.3,4.4,0,1.15,.5],[X(2),-.4,1.5,3.4,0,1.1,.7],[L(3)+1.2,-1.5,1.8,4.2,0,.8,0],[X(3)-.4,-1.95,1.75,2.2,-.45,.3,-.6],[X(4)-.4,-1.8,1.5,2.0,-.5,.3,-.6],[L(5)+.6,-.8,1.5,5.2,0,1.0,0],[X(5)+1,0,1.7,7.4,0,1.05,0],[L(6)+2.2,.2,3.5,8.0,0,.3,3.3],[X(6),.35,3.6,6.3,.1,.1,3.8],[L(7)+1,1.05,3.0,5.7,1.0,.1,3.9],[X(7),1.0,2.7,5.2,1.0,.1,3.85],[L(8)+1.5,.95,2.6,6.6,.6,-.15,3.4],[X(8),.6,2.5,7.2,.2,.1,2.8],[L(9)+1,-1.0,3.0,5.9,-1.0,-.05,3.9],[X(9)-.8,-1.0,2.8,5.6,-1.0,0,3.85],[DUR,-.1,2.6,5.2,0,1.6,-3]];
  return t=>{const u=(a,d)=>sm(a,a+.4,t)*(1-sm(a+d,a+d+.5,t));const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),44);K.env('night','night',0,14,60,14,0,0,2);K.sun.intensity=.25;K.hemi.intensity=.8;K.hemi.color.setHex(0xffe2c0);K.hemi.groundColor.setHex(0x6a4a34);S.fog.color.setHex(0x1c120c);
    K.hud('셋째 겹','문 뒤 복도',sm(.6,1.4,t)*(1-sm(L(1)-.4,L(1)+.2,t)));K.note('',0);
    // 손전등이 어둠을 밀고 들어온다
    const on=sm(0,2.2,t);li.position.set(Math.sin(t*.5)*.5,2.6,mix(9.5,5.2,on)+Math.sin(t*.3)*.3);const low=sm(L(6),L(6)+1.5,t);li.intensity=mix(mix(12,30,on),13,low)*(1+.03*Math.sin(t*9));l2.intensity=mix(6,26,on);l4.intensity=10*u(L(3)+1.6,X(4)-L(3)-1.6);deep.material.opacity=.35+.12*Math.sin(t*1.3);
    b.head.rotation.x=.03*Math.sin(t*.7);const eyes=(1-sm(1.4,3,t))+.55*sm(L(5),L(5)+1,t)*(1-sm(L(6)-.4,L(6)+.3,t));eg.forEach((g,i)=>{g.material.opacity=.95*eyes;g.position.set((i?1:-1)*.345,1.385,1.36)});
    roots.forEach(q=>{q.rotation.z=.05*Math.sin(t*.8+q.w)});
    const bk=back(L(2)+.2,L(2)+.9,t)*(1-sm(L(2)+3.1,L(2)+3.7,t));boot.visible=bk>.01;boot.scale.setScalar(Math.max(.01,bk));boot.position.set(1.6,0,-.1);
    horn.material.opacity=.6*u(L(2)+3.4,2);lip.material.opacity=.5*u(L(2)+5.6,2);leg.material.opacity=.4*u(L(3)+2.6,X(4)-L(3)-2.6);
    b.bit.position.y=.2+.0*t;
    // 돌과 엽전: 말할 때 자리에 톡 앉는다(처음부터 거기 있었지만 빛이 닿으며 드러난다)
    const q=sm(L(6)-.2,L(6)+1,t);l3.intensity=7*q;const r1=u(L(7)+.6,X(8)-L(7)-.6),r2=u(L(9)+.4,DUR-L(9));s1.fm.emissiveIntensity=1.5*r1;s2.fm.emissiveIntensity=1.5*r2;
    for(let i=0;i<120;i++){const p=dp[i];ob.position.set(p[0]+Math.sin(t*.4+p[3])*.2,(p[1]+t*.05)%4.5,p[2]);ob.updateMatrix();dust.setMatrixAt(i,ob.matrix)}dust.instanceMatrix.needsUpdate=true;
    K.lab('a','무령왕',1.02,.35,3.3,sm(L(8)+.5,L(8)+.9,t)*(1-sm(X(8)+.1,X(8)+.5,t)));K.lab('b','땅 문서',-1.02,.55,3.5,sm(L(9)+1,L(9)+1.4,t)*(1-sm(X(9)-.3,X(9)+.1,t)))}}
export const cues=(L,X,DUR)=>[[0,'wind',.08,DUR,140,1,1.5],[.5,'whoosh',.12,1.6,120,420],[1.8,'thud',.22,60,.7],[L(2)+.2,'thud',.2,110,.3],[L(2)+.45,'thud',.16,100,.3],[L(2)+3.5,'clang',.08],[L(2)+5.7,'pop',.16,520],[L(3)+2.8,'thud',.22,80,.4],[L(3)+3.1,'drip',.12,700],[L(4)+2,'drip',.1,620],[L(5)+.6,'bell',.12,330,2.6],[L(6)+1.4,'thud',.16,90,.3],[L(6)+4.4,'coin',.16],[L(6)+4.8,'coin',.12],[L(7)+.6,'rise',.08,1.4,260,520],[L(7)+2.8,'bell',.16,392,2.4],[L(8)+.4,'bell',.14,523,2.2],[L(9)+.5,'rise',.07,1.2,240,480],[X(9)-.4,'drip',.1,660]];
