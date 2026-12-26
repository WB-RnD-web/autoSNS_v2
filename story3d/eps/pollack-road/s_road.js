import {sm,mix,path,back,clamp} from './lib.js';
// 명태 한 마리의 모양: 길이 1, 머리가 +x, 등이 +y. hi 면 곱게(가까이 볼 것), 아니면 성기게(무더기). dry 면 말린 것(색은 재질 색으로 준다)
function codGeo(K,hi=1,dry=0){const {T}=K,P=[],C=[],I=[],V=(x,y,z,c)=>{P.push(x,y,z);C.push(...c);return P.length/3-1};
  let pr=[[.5,.006,.005,-.014],[.465,.03,.022,-.01],[.41,.054,.038,-.004],[.33,.076,.05,0],[.21,.093,.056,0],[.07,.09,.051,-.004],[-.09,.072,.04,-.002],[-.22,.049,.028,0],[-.33,.03,.017,.002],[-.41,.02,.01,.004],[-.45,.021,.006,.004]];
  if(hi){const q=[];pr.forEach((a,i)=>{q.push(a);const b=pr[i+1];if(b)q.push(a.map((v,j)=>(v+b[j])/2+(j==1||j==2?.0015:0)))});pr=q}
  const m=hi?16:7,bk=dry?[.6,.57,.55]:[.3,.29,.22],sd=dry?[.84,.82,.8]:[.6,.57,.46],be=dry?[1,1,1]:[.95,.94,.9],fn=dry?[.62,.58,.54]:[.33,.3,.23];
  pr.forEach(([x,h,w,y],i)=>{for(let j=0;j<=m;j++){const a=j/m*6.2832,s=Math.sin(a),k=s>.3?0:s>-.25?1:2,sp=k<2&&Math.sin(x*61+j*2.1)*Math.sin(x*33-j*1.3)>.22?.72:1;V(x,y+s*h,Math.cos(a)*w,(k==0?bk:k==1?sd:be).map(v=>v*sp))}});
  for(let i=0;i<pr.length-1;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j,b=a+m+1;I.push(a,b,a+1,b,b+1,a+1)}
  const tri=(a,b,c,k=fn)=>I.push(V(...a,k),V(...b,k),V(...c,k)),fin=(x0,x1,y,yt)=>{tri([x0,y,0],[x0-(x0-x1)*.42,yt,0],[x1,y*.8,0]);tri([x0-(x0-x1)*.42,yt,0],[x1-.012,yt*.8,0],[x1,y*.8,0])};
  fin(.2,.06,.08,.165);fin(.01,-.17,.075,.135);fin(-.2,-.33,.045,.09);fin(.03,-.16,-.08,-.13);fin(-.19,-.33,-.045,-.085);
  tri([-.43,.022,0],[-.56,.095,0],[-.525,0,0]);tri([-.43,.022,0],[-.525,0,0],[-.43,-.014,0]);tri([-.43,-.014,0],[-.525,0,0],[-.56,-.09,0]);
  for(const s of[-1,1]){tri([.2,.0,s*.055],[.075,-.045,s*.12],[.07,.012,s*.1]);const ball=(r,x,z,c)=>{const g=new (hi?T.IcosahedronGeometry:T.OctahedronGeometry)(r,hi?2:0),p=g.attributes.position,b=P.length/3;for(let i=0;i<p.count;i++)V(x+p.getX(i),.022+p.getY(i),z+p.getZ(i),c);for(let i=0;i<p.count;i++)I.push(b+i)};ball(.02,.392,s*.031,dry?[.75,.7,.62]:[.96,.93,.8]);ball(.013,.395,s*.0435,[.04,.04,.05]);if(hi)tri([.497,-.016,s*.007],[.43,-.034,s*.0365],[.435,-.022,s*.0375],[.12,.08,.07])}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g}
const codMat=(K,c=0xffffff,o={})=>K.std(c,.5,{vertexColors:true,side:K.T.DoubleSide,...o});
// 움직이는 명태. wag(각도, 세기)로 몸을 흔든다. scarf 면 빨간 목도리(우리 동태), ice 면 살얼음
function cod(K,{len=2,color=0xffffff,scarf=0,ice=0,dry=0,em=0,p}={}){const {T}=K,g=K.grp(0,0,0,p||K.S),b=K.grp(0,0,0,g),ge=codGeo(K,1,dry),m=new T.Mesh(ge,codMat(K,color,em?{emissive:color,emissiveIntensity:em}:{}));m.castShadow=m.receiveShadow=true;m.frustumCulled=false;b.add(m);b.scale.setScalar(len);g.m=m;
  const A=ge.attributes.position,X=A.array.slice();g.wag=(ph,k=1)=>{for(let i=0;i<A.count;i++){const x=X[i*3],w=Math.max(0,.3-x);A.array[i*3+2]=X[i*3+2]+k*.32*Math.pow(w,1.35)*Math.sin(ph+x*5)}A.needsUpdate=true};
  if(scarf){const r=K.std(0xe0302a,.9,{emissive:0x5a0c08,emissiveIntensity:.5}),r2=K.std(0xc41f1c,.9,{emissive:0x4a0806,emissiveIntensity:.5}),wh=K.std(0xfff4e0,.9,{emissive:0x6a5a40,emissiveIntensity:.35});[.212,.24,.268].forEach((x,i)=>{const q=K.add(new T.TorusGeometry(.081,.021,10,26),i==1?r2:r,x,0,0,b);q.rotation.set(0,Math.PI/2,(i-1)*.1);q.scale.set(.76,1.13,1)});
    // 매듭과 뒤로 나부끼는 두 자락(흰 줄, 술)
    const e=K.grp(.236,.012,.074,b);K.add(new T.SphereGeometry(.036,14,10),r2,0,0,.004,e).scale.set(1,1,.75);[[.34,.27,0],[-.1,.21,.012]].forEach(([a,l,z])=>{const g2=K.grp(0,0,z,e);g2.rotation.z=a;K.rbox(l,.062,.016,.007,r,-l/2-.012,-.031,0,g2);for(const u of[.6,.78])K.box(.018,.064,.019,wh,-l*u-.012,-.032,0,g2);for(let k=0;k<5;k++)K.box(.034,.007,.008,wh,-l-.026,-.03+k*.0132,0,g2)});g.tail=e}
  if(ice){const im=K.std(0xe8f7ff,.15,{transparent:true,opacity:.85,emissive:0x9fd8ff,emissiveIntensity:.35});[[.33,.075,.02],[.12,.09,-.02],[.02,.085,.022],[-.08,.07,0],[-.2,.045,.01],[.28,-.02,.052],[.1,.02,.052],[-.05,-.01,.043],[-.18,.01,.03],[.4,.05,.01]].forEach(([x,y,z],i)=>{const q=K.add(new T.OctahedronGeometry(.017+.008*(i%3),0),im,x,y,z,b);q.rotation.set(i,i*2,i*3);q.castShadow=false})}
  return g}
export const need={map:true};
export default function(K,L,X,DUR){const {T,R,S}=K,PI=Math.PI,rn=(a,b)=>a+(b-a)*R();
  const m=K.map({lon:[122,164],lat:[32,62],w:180,h:.75,land:0xcbd9a6,sea:0x2f7fb8,hl:{'South Korea':0xf08a3a}});K.clouds(12,700,150,120,300,.7);
  for(const [la,lo,r,h] of[[37.5,130.87,.75,1.3],[37.24,131.87,.36,.8]]){const p=m.at(la,lo,0);K.add(new T.ConeGeometry(r,h,7),K.std(0xf08a3a,.9,{flatShading:true}),p[0],h/2,p[2])}
  // 물결 조각과 얼음
  const wv=[...Array(260)].map(()=>[rn(-110,110),rn(-100,100),rn(.6,2.2),R()*6.28]),WV=K.inst(new T.BoxGeometry(1,.03,.09),new T.MeshBasicMaterial({color:0xbfe4fb,transparent:true,opacity:.6}),260,()=>{}),ob=new T.Object3D();WV.castShadow=WV.receiveShadow=false;
  const O=m.at(54,152,0),ic=[...Array(300)].map((_,i)=>{const p=m.at(rn(52.3,59),rn(143.5,157),0);const d=Math.hypot(p[0]-O[0],p[2]-O[2]);const f=d<17?17/Math.max(d,.1):1;return[O[0]+(p[0]-O[0])*f,O[2]+(p[2]-O[2])*f,rn(.5,2.3),R()*6.28,R()]}),IC=K.inst(new T.CylinderGeometry(1,1.08,1,7),K.std(0xf6fbff,.55,{flatShading:true,emissive:0x7fb6e0,emissiveIntensity:.18}),300,()=>{});
  // 고깃배와 그물
  const bx=O[0],bz=O[2],bt=K.ship({kind:'fishing',len:21,color:0x2f7fc4,ry:0});bt.wake.visible=false;const b2=[[-25,-9,0xc4502e,.5],[7,-20,0x2a8f7a,-.5],[-19,17,0xe0a21c,2.7]].map(([x,z,c,r])=>{const g=K.ship({kind:'fishing',len:12,color:c,ry:r});g.wake.visible=false;g.q=[bx+x,bz+z];return g});
  const lo=codGeo(K,0),mat=codMat(K,0xeef4f4),net=K.grp(),NC=70;K.inst(lo,mat,NC,(o,c,i)=>{const y=i/NC*2-1,a=i*2.4,r=Math.sqrt(1-y*y)*(.55+.45*R());o.position.set(y*2.6,Math.sin(a)*r*1.5,Math.cos(a)*r*1.5);o.rotation.order='YZX';o.rotation.set(R()*6,R()*6,rn(-.5,.5));o.scale.setScalar(1.35)},net);const nm=new T.Mesh(new T.IcosahedronGeometry(1,2),new T.MeshBasicMaterial({color:0xffb03a,wireframe:true}));nm.scale.set(3.3,1.95,1.95);net.add(nm);
  const rope=K.cyl(.07,.07,1,K.std(0xffb03a,.8));
  // 얼음 덩이에 든 명태
  const im=K.std(0x9fdcff,.12,{transparent:true,opacity:.5,emissive:0x3f9fe0,emissiveIntensity:.3,depthWrite:false}),fz=codMat(K,0x8fa8bc),blk=(p,w=1.5,h=.62,d=1.0)=>{const g=K.grp(0,0,0,p);const q=new T.Mesh(lo,fz);q.position.y=h*.5;q.rotation.x=1.35;q.scale.setScalar(w*.84);g.add(q);const b=K.rbox(w,h,d,.08,im,0,0,0,g);b.castShadow=false;b.renderOrder=2;return g};
  const ib=[...Array(10)].map((_,i)=>{const g=blk(S,2.1,.95,1.35);g.children[0].rotation.x=.35;g.children[0].scale.setScalar(2.0);return g});
  // 뱃길과 화물선
  const RP=[[53.2,151.2],[50,148.5],[47.4,145.6],[46.05,143.4],[45.72,142.0],[45.1,140.5],[43,137.6],[40,134],[37.9,131.5],[36.2,130.3],[34.95,129.35]].map(a=>m.at(a[0],a[1],.4)),rt=K.route(RP,{color:0xffe14a,w:.34}),kS=.445;
  const sh=K.ship({kind:'cargo',len:17,color:0xf2f4f6});sh.boxes.visible=false;const dk=[];for(let i=0;i<7;i++)for(let j=0;j<2;j++){const g=blk(sh,1.18,.6,1.16);g.position.set(-4.0+i*1.27,1.42,(j-.5)*1.3);dk.push(g)}
  const gl=K.glow(0xffe9a0,16,0,2,0,sh,.35);
  // 옛날 명태 떼의 흐릿한 그림자
  const gm=codMat(K,0xd8f2ff,{transparent:true,opacity:0,emissive:0x9fdcff,emissiveIntensity:.8,depthWrite:false}),GN=90,gq=[...Array(GN)].map((_,i)=>[i*2.4,2.6+rn(0,13),rn(-.2,1.6),rn(1.2,2.1),rn(.7,1.2)]),GH=K.inst(lo,gm,GN,()=>{});GH.castShadow=GH.receiveShadow=false;
  // 부산항, 시장, 대관령
  const B=m.at(35.3,129.0,1.1),D=m.at(37.75,128.5,1.1),land=K.grp();const stl=[0xd8452f,0xf0ede4,0x2d6fc4].map((c,i)=>{const g=K.grp(B[0]-4.6+i*1.7,B[1],B[2]-1.2+i*.25,land);K.box(1.4,.8,1.0,0xe9dcc4,0,0,0,g);const q=K.box(1.6,.1,1.3,c,0,.95,.1,g);q.rotation.x=.25;const f=new T.Mesh(lo,mat);f.scale.setScalar(1.1);f.position.set(0,.98,.55);f.rotation.x=1.3;g.add(f);return g});const cr=K.crane({h:16});cr.scale.setScalar(.09);cr.rotation.y=.4;cr.position.set(B[0]+.9,B[1],B[2]-1.4);
  const ms=[[0,0,4.6,5.2],[-3,1.4,3.6,3.8],[2.7,-1.6,3.8,4.2],[-1.6,-3,3.4,3.6]].map(([x,z,r,h])=>{const g=K.grp(D[0]+x,D[1],D[2]+z,land);K.add(new T.ConeGeometry(r*.72,h,8,2),K.std(0x7d8a86,1,{flatShading:true}),0,h/2,0,g);K.add(new T.ConeGeometry(r*.42,h*.58,8,1),K.std(0xffffff,.9,{flatShading:true}),0,h*.72,0,g);return g});
  const tr=K.route([[B[0]-.4,1.35,B[2]-1.6],[B[0]-1.6,1.35,B[2]-6],[B[0]-1.2,1.35,B[2]-11],[D[0]+.8,1.35,D[2]+4.6]],{color:0xffffff,w:.16}),tk=K.truck({kind:'dump',color:0x2f6fd0,load:0xdfeefa});tk.scale.setScalar(.3);for(let i=0;i<5;i++){const f=new T.Mesh(lo,mat);f.scale.setScalar(5.2);f.position.set(-1.2,2.4+i*.3,(i-2)*.5);f.rotation.x=1.3;tk.add(f)}
  const me=cod(K,{len:3.4,color:0xa4ccf4,scarf:1,ice:1,em:.12});const fo=K.cyl(3.1,3.4,1.1,K.std(0xf6fbff,.5,{flatShading:true}),0,-.4,0,S,9);
  const F=[bx+7.5,bz+11];fo.position.x=F[0];fo.position.z=F[1];
  // 배가 간 만큼
  const go=t=>path([[L(3)+4.6,0],[L(4)-.2,.14],[X(4)+.1,kS-.05],[L(5)-.1,kS+.015],[X(5)+.3,.6],[L(6)+.4,.64],[X(6)+1.2,.86],[L(7)+2.3,.995],[DUR,.996]],t)[0];
  const lb=(id,s,la,lon,y,a,b,t)=>{const p=m.at(la,lon,y);K.lab(id,s,p[0],p[1],p[2],sm(a,a+.3,t)*(1-sm(b,b+.3,t)))};
  return t=>{const k=clamp(go(t)),p=rt.pt(k),d=rt.dir(Math.max(.001,k)),hy=Math.atan2(-d.z,d.x);
    // 배를 따라가는 카메라: 뒤에서, 위에서, 옆에서
    const off=(b,s,h)=>[p.x-d.x*b-d.z*s,h,p.z-d.z*b+d.x*s];const a1=off(17,7,13);
    const cm=[[0,26,150,96,2,0,4],[L(0)+1.6,22,146,94,0,0,3],[X(0),bx+18,40,bz+44,bx+1,0,bz+2],[L(1)+3,bx+22,17,bz+30,bx+2,1,bz+1],[X(1),bx+4,13,bz+30,bx+1,-1.4,bz+3],[L(2)+1.8,bx-16,11.5,bz+20,bx-7,3,bz],[L(2)+4.2,bx-3,11,bz+19,bx+2.5,3.6,bz+1],[X(2)-.4,F[0]+3,8.4,F[1]+13,F[0]-1.2,1.3,F[1]-2.2],[L(3)+.3,F[0]+5,11,F[1]+16,F[0]-1.6,.8,F[1]-1.5],[L(3)+3.4,30,134,106,-12,0,20],[X(3)-1.6,28,130,104,-12,0,20]];
    const e3=sm(X(3)-1.4,L(4)+2,t),e4=sm(L(5)-1.5,L(5)+3.3,t),e5=sm(L(6)-.4,L(6)+2.2,t),e6=sm(X(6)+.3,L(7)+1.9,t),c=path(cm,t),q=[...c.slice(0,3),...c.slice(3,6)];const lr=(A,B,w)=>A.map((v,i)=>mix(v,B[i],w));
    const v1=[...a1,p.x+d.x*9,0,p.z+d.z*9];let w=lr(q,v1,e3);
    // 동해에 들어서면 북쪽이 위로 오게 돌아선다: [보는 곳, 남쪽에서 돈 각, 높이 각, 거리]
    if(e4>0){const ox=w[0]-w[3],oy=w[1]-w[4],oz=w[2]-w[5],D0=Math.hypot(ox,oy,oz),ev=sm(L(7)+1.5,DUR,t),es=m.at(38.3,133.6,0),e4t=Math.pow(e4,1.7),e4d=Math.pow(e4,.6),kr=m.at(36.35,128.2,0);
      let s=lr([w[3],w[4],w[5],Math.atan2(ox,oz),Math.asin(oy/D0),D0],[es[0],0,es[2],0,1.0,82],e4).map((v,i,a)=>i<3?mix([w[3],w[4],w[5]][i],[es[0],0,es[2]][i],e4t):i==5?mix(D0,82,e4d):v);s=lr(s,[p.x-.5,.6,p.z+1.2,.12,.72,16.5],e5);s=lr(s,[kr[0],0,kr[2]+2,0,1.0,45-4*ev],e6);const h=Math.cos(s[4])*s[5];w=[s[0]+h*Math.sin(s[3]),s[1]+Math.sin(s[4])*s[5],s[2]+h*Math.cos(s[3]),s[0],s[1],s[2]]}K.cam(w.slice(0,3),w.slice(3,6),42);const dist=Math.hypot(w[0]-w[3],w[1]-w[4],w[2]-w[5]);K.env('ice','day',sm(L(4),L(5)+2,t),200,1100,clamp(dist*.62,20,105),w[3],0,w[5]);K.hud('','',0);K.note('',0);
    for(let i=0;i<260;i++){const v=wv[i],s=.5+.5*Math.sin(t*1.2+v[3]);ob.position.set(v[0]+t*.35,.05,v[1]);ob.rotation.set(0,.3,0);ob.scale.set(Math.max(.01,v[2]*s),1,1);ob.updateMatrix();WV.setMatrixAt(i,ob.matrix)}WV.instanceMatrix.needsUpdate=true;
    for(let i=0;i<300;i++){const v=ic[i];ob.position.set(v[0]+.7*Math.sin(t*.25+v[3]),-.12+.07*Math.sin(t*1.3+v[3]),v[1]+.5*Math.cos(t*.2+v[3]));ob.rotation.set(.03*Math.sin(t+v[3]),v[3]+t*.03*(v[4]-.5),.03*Math.cos(t*.8+v[3]));ob.scale.set(v[2]*(1+.4*v[4]),.55+.3*v[4],v[2]);ob.updateMatrix();IC.setMatrixAt(i,ob.matrix)}IC.instanceMatrix.needsUpdate=true;
    // 고깃배, 그물이 올라온다
    const bob=.18*Math.sin(t*1.3);bt.position.set(bx,bob-.15,bz);bt.rotation.x=.03*Math.sin(t*1.1);bt.rotation.y=.04*Math.sin(t*.4);b2.forEach((g,i)=>{g.position.set(g.q[0]+Math.sin(t*.3+i)*1.2,.14*Math.sin(t*1.5+i)-.1,g.q[1]);g.rotation.z=.03*Math.sin(t+i)});
    const N0=L(2)+.1,n1=sm(N0,N0+2.2,t),n2=sm(N0+2.2,N0+3.1,t),nx=mix(bx-20,bx-12.5,n1)+n2*3.6,ny=mix(-2.6,5.4,sm(N0+.8,N0+2.3,t))-.9*n2;net.visible=t>N0-1&&t<L(3)+3;net.position.set(nx,ny,bz);net.rotation.x=.12*Math.sin(t*5);net.scale.setScalar(Math.max(.01,1-n2*.45));const rx=bx-6,ry=9.2,dx=rx-nx-2,dy=ry-ny-1.2,rl=Math.hypot(dx,dy);rope.visible=net.visible&&t>N0;rope.position.set((rx+nx+2)/2,(ry+ny+1.2)/2,bz);rope.scale.y=Math.max(.01,rl);rope.rotation.z=-Math.atan2(dx,dy);
    ib.forEach((g,i)=>{const a=N0+2.7+i*.17,s=back(a,a+.4,t);g.visible=s>.01&&t<L(4);g.scale.setScalar(Math.max(.01,s));g.position.set(bx+.6+(i%5)*2.25-(i>4?0:0),3.05+bob+1.6*(1-sm(a,a+.35,t)),bz+(i>4?1:-1)*(i%5==4?.6:1.05))});
    // 우리 동태는 얼음 위에서 깡충거린다
    const hp=sm(X(2)-2.6,X(2)-2.1,t),on=t<L(3)+4;fo.position.y=-.45+.08*Math.sin(t*1.2);if(on){const h=Math.abs(Math.sin(t*4.6))*1.3*hp*(1-sm(X(2)+.6,X(2)+1,t));me.scale.setScalar(1);me.position.set(F[0],1.3+h,F[1]);me.rotation.set(0,-.5+.5*Math.sin(t*1.4)*hp,.25*h);me.wag(t*(hp?12:5),.9)}
    // 뱃길과 화물선
    rt.set(sm(L(3)+1.0,L(3)+5.2,t)*1.0);rt.visible=t>L(3)+1&&t<L(7)+4.5;const ss=back(L(3)+4,L(3)+4.6,t),sc=ss*mix(1.35,1,e3)*mix(1,.5,e6)*(1-.22*sm(kS-.1,kS-.03,k)*(1-sm(kS+.05,kS+.12,k)));sh.visible=ss>.01;sh.scale.setScalar(Math.max(.01,sc));sh.position.set(p.x,.2+.08*Math.sin(t*1.7),p.z);sh.rotation.y=hy;sh.rotation.x=.025*Math.sin(t*1.3);sh.wake.material.opacity=.7*sm(L(3)+4.8,L(3)+6,t)*(1-sm(L(7)+1.8,L(7)+2.6,t));gl.material.opacity=.28*(1-e3);
    if(!on){me.scale.setScalar(.95*sc);const y=.2+2.75*sc;me.position.set(p.x+d.x*1.2*sc*0,y,p.z);me.rotation.set(0,hy+PI/2*.0,.05*Math.sin(t*3));me.wag(t*4,.5)}me.tail.rotation.z=.4*Math.sin(t*5);
    // 옛날 떼 그림자
    const ga=sm(L(5)+.6,L(5)+2,t)*(1-sm(X(6)+.6,X(6)+1.6,t));gm.opacity=.62*ga;GH.visible=ga>.01;if(GH.visible){for(let i=0;i<GN;i++){const v=gq[i],a=v[0]+t*.38*v[4]*(6/(4+v[1])),r=4.2+v[1];ob.position.set(p.x+Math.cos(a)*r,.35+v[2]*(1+.0*e5)+.3*Math.sin(t*1.6+i),p.z+Math.sin(a)*r);ob.rotation.set(0,-a-PI/2,.12*Math.sin(t*2+i));ob.scale.setScalar(v[3]);ob.updateMatrix();GH.setMatrixAt(i,ob.matrix)}GH.instanceMatrix.needsUpdate=true}
    // 부산과 대관령
    const la=t>L(6);land.visible=cr.visible=la;stl.forEach((g,i)=>{const s=back(L(7)+1.7+i*.25,L(7)+2.1+i*.25,t);g.visible=s>.01;g.scale.setScalar(Math.max(.01,s))});ms.forEach((g,i)=>{const s=back(L(7)+3.0+i*.12,L(7)+3.5+i*.12,t);g.visible=s>.01;g.scale.setScalar(Math.max(.01,s))});
    const u=sm(L(7)+3.3,DUR-.3,t);tr.set(sm(L(7)+3,L(7)+4.4,t));tr.visible=t>L(7)+3;const tp=tr.pt(u*.93),td=tr.dir(Math.max(.01,u*.93));tk.visible=t>L(7)+2.9;tk.position.set(tp.x,1.35,tp.z);tk.rotation.y=Math.atan2(-td.z,td.x);
    lb('o','오호츠크해',53.6,150,2,L(0)+1.2,X(0)-.8,t);lb('k','우리나라',38.6,127.4,3,L(0)+.1,L(0)+1.5,t);lb('s','동태 집',53.4,151.2,2,L(3)+1.6,X(3)-1.2,t);lb('b','부산',35.1,129.1,3,L(3)+3.4,X(3)-1.2,t);lb('e','동해',40.6,134.6,2,L(5)+.5,L(6)-.1,t);lb('b2','부산',35.3,131.2,.6,L(7)+1.3,DUR-.5,t);lb('d','대관령',38.0,128.5,7,L(7)+3.6,DUR-.5,t)}}
export const cues=(L,X,DUR)=>{const N0=L(2)+.1;return[[0,'wind',.09,X(2),500,1,1.5],[L(0)+.4,'pop',.16,420],[L(0)+1.2,'pop',.18,560],[X(0)-1.6,'whoosh',.2,1.6,250,1000],[L(1)+.6,'thud',.16,80,.4],[L(1)+3.4,'thud',.13,95,.4],[N0+.9,'rise',.14,1.4,220,520],[N0+2.2,'whoosh',.3,.8,300,1600],...[...Array(10)].map((_,i)=>[N0+2.75+i*.17,'clang',.05+.01*(i%3)]),...[...Array(4)].map((_,i)=>[X(2)-2.2+i*.68,'pop',.18,420+i*40]),[L(3)+1,'rise',.13,4,240,760],[L(3)+4.1,'horn',.26,110,1.6],[X(4)-1.2,'horn',.14,140,1.2],[L(5)+.1,'bell',.22,660,1.8],[L(5)+1.0,'bell',.12,880,1.8],[L(6),'wind',.08,X(6)-L(6)+1.6,300,1,1.2],[L(6)+3,'bell',.1,523,2],[L(7)+1.6,'horn',.22,120,1.3],...[...Array(3)].map((_,i)=>[L(7)+1.75+i*.25,'pop',.18,440+i*60]),[L(7)+3.1,'thud',.2,90,.4],[L(7)+3.5,'whoosh',.16,1.4,300,1200]]};
