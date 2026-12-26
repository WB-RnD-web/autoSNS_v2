import {sm,mix,path,back,clamp} from './lib.js';
export const need={map:true};
// 신발 한 켤레(blue 운동화, gomu 검정 고무신, baby 아기 신발). 앞은 +x. walk(걸은 거리)로 진짜 걷는다
const SHOE={blue:[0x2f6fd0,0xffffff,0x9cc4ff],gomu:[0x23262c,0x33373f,0x5a606b],baby:[0xe2473a,0xfff6e6,0xffd2c4]};
const loft=(T,P,ky,kz)=>{const N=18,v=[],ix=[];P.forEach(([x,w,h])=>{for(let j=0;j<=N;j++){const a=Math.PI*j/N;v.push(x,Math.pow(Math.sin(a),.62)*h*ky,Math.cos(a)*w*kz)}});for(let i=0;i<P.length-1;i++)for(let j=0;j<N;j++){const a=i*(N+1)+j,b=a+N+1;ix.push(a,a+1,b,b,a+1,b+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();return g};
const shoes=(K,kind,k,par)=>{const T=K.T,[c1,c2,c3]=SHOE[kind],gm=kind=='gomu',bb=kind=='baby',G=K.grp(0,0,0,par);G.scale.setScalar(k);
  const P=gm?[[-1.22,.03,.5],[-1.2,.24,.66],[-1.02,.37,.68],[-.6,.41,.6],[-.1,.41,.52],[.35,.45,.5],[.75,.46,.44],[1.05,.38,.36],[1.25,.22,.27],[1.36,.03,.2]]:[[-1.22,.03,.55],[-1.18,.27,.82],[-.98,.38,.92],[-.55,.4,.86],[-.15,.4,.78],[.2,.43,.64],[.6,.48,.52],[.95,.45,.42],[1.2,.3,.32],[1.34,.04,.16]];
  const up=K.std(c1,gm?.32:.7,{side:T.DoubleSide,emissive:c1,emissiveIntensity:gm?.12:.16}),so=K.std(c2,.6,{emissive:c2,emissiveIntensity:.12}),rm=K.std(c3,.6),dk=K.std(gm?0x8d7a66:0x1b2230,1);
  const ug=loft(T,P,1,1),sh=new T.Shape();P.forEach((p,i)=>i?sh.lineTo(p[0]*1.05,p[1]*1.12+.03):sh.moveTo(p[0]*1.05,p[1]*1.12+.03));[...P].reverse().forEach(p=>sh.lineTo(p[0]*1.05,-p[1]*1.12-.03));const sg=new T.ExtrudeGeometry(sh,{depth:.2,bevelEnabled:false});sg.rotateX(-Math.PI/2);
  const tg=new T.TorusGeometry(1,.13,10,30);tg.rotateX(Math.PI/2);const dg=new T.CircleGeometry(1,30);dg.rotateX(-Math.PI/2);
  const F=[-1,1].map(s=>{const g=K.grp(0,0,s*.56,G),f=K.grp(0,0,0,g);if(bb)f.scale.set(.82,1,1.12);K.add(ug,up,0,.14,0,f);K.add(sg,so,0,0,0,f);
    const ox=gm?-.36:-.62,lx=gm?.68:.42,lz=gm?.3:.27,oy=gm?.72:.98,t=K.add(tg,rm,ox,oy,0,f);t.scale.set(lx,.62,lz);t.rotation.z=gm?-.1:-.13;const d=K.add(dg,dk,ox,oy+.02,0,f);d.scale.set(lx,1,lz);d.rotation.z=t.rotation.z;
    if(!gm)for(let i=0;i<3;i++){const q=K.box(.07,.07,.52,c2,.06+i*.2,.86-i*.13,0,f);q.rotation.z=-.5}if(bb)K.add(new T.SphereGeometry(.17,12,10),K.std(0xffe08a,.7),.72,.66,0,f);return g});
  const st=o=>{const n=Math.floor(o),f=o-n;return[n+(f<.5?0:sm(.5,1,f))-o+.25,f<.5?0:Math.sin((f-.5)*6.2832)]};
  G.walk=(s,len=2.6)=>{[0,.5].forEach((q,i)=>{const [x,l]=st(s/(len*k)+q);F[i].position.x=x*len;F[i].position.y=l*.5;F[i].rotation.z=l*-.28*(1-2*0)})};G.F=F;return G};
// 띠처럼 놓이는 길. set(f,앞,뒤): f(0~1) 은 [x,y,z]
const ribbon=(K,n,w,col,o={})=>{const T=K.T,h=o.h??.18,v=new Float32Array((n+1)*12),ix=[];for(let i=0;i<n;i++){const a=i*4,b=a+4;ix.push(a,a+1,b, b,a+1,b+1, a+2,b+2,a+3, a+3,b+2,b+3, a,b,a+2, a+2,b,b+2, a+1,a+3,b+1, b+1,a+3,b+3)}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(v,3));g.setIndex(ix);
  const m=new T.Mesh(g,new T.MeshStandardMaterial({color:col,roughness:.6,emissive:col,emissiveIntensity:o.e??.32,side:T.DoubleSide,flatShading:true}));m.frustumCulled=false;m.castShadow=o.shadow??true;m.receiveShadow=true;(o.p||K.S).add(m);
  m.set=(f,a=0,b=1,W=w,tl=null)=>{m.visible=b-a>.0005;if(!m.visible)return;let sx=0,sz=1;for(let i=0;i<=n;i++){const u=a+(b-a)*i/n,p=f(u),q=f(Math.min(1,u+.004)),r=f(Math.max(0,u-.004)),tx=q[0]-r[0],tz=q[2]-r[2],l=Math.hypot(tx,tz);if(o.face){const ty=q[1]-r[1],L2=Math.hypot(tx,ty)||1,X=ty/L2*W/2,Y=tx/L2*W/2;v.set([p[0]-X,p[1]+Y,p[2]+h,p[0]+X,p[1]-Y,p[2]+h,p[0]-X,p[1]+Y,p[2],p[0]+X,p[1]-Y,p[2]],i*12);continue}if(l>1e-4){sx=-tz/l;sz=tx/l}const e=tl?tl(u):0,c=Math.cos(e),Y=-Math.sin(e)*W/2,X=sx*c*W/2,Z=sz*c*W/2,H=h*c,q2=Math.sin(e)*h,nx=sx*q2,nz=sz*q2;v.set([p[0]-X+nx,p[1]+H-Y,p[2]-Z+nz,p[0]+X+nx,p[1]+H+Y,p[2]+Z+nz,p[0]-X,p[1]-Y,p[2]-Z,p[0]+X,p[1]+Y,p[2]+Z],i*12)}g.attributes.position.needsUpdate=true;g.computeVertexNormals()};return m};
// 길 위의 발자국
const prints=(K,n,k,col=0xb46a12,par)=>{const T=K.T,sh=new T.Shape();for(let i=0;i<=20;i++){const a=i/20*6.2832,x=Math.cos(a),y=Math.sin(a)*(.36+.1*Math.cos(a)-.12*Math.max(0,.5-Math.abs(x)));i?sh.lineTo(x,y):sh.moveTo(x,y)}const g=new T.ShapeGeometry(sh);g.rotateX(-Math.PI/2);const m=K.inst(g,K.std(col,.9,{side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2}),n,()=>{},par),o=new T.Object3D();m.castShadow=false;
  m.set=(f,a,b,y=.22,w=1)=>{for(let i=0;i<n;i++){const u=(i+.5)/n,on=u>=a&&u<=b;if(on){const p=f(u),q=f(Math.min(1,u+.003)),r=f(Math.max(0,u-.003)),h=Math.atan2(-(q[2]-r[2]),q[0]-r[0]),e=Math.atan2(q[1]-r[1],Math.hypot(q[0]-r[0],q[2]-r[2])),s=i%2?w:-w;o.position.set(p[0]+Math.sin(h)*s,p[1]+y,p[2]+Math.cos(h)*s);o.rotation.set(0,h,e,'YZX')}o.scale.setScalar(on?k:.0001);o.updateMatrix();m.setMatrixAt(i,o.matrix)}m.instanceMatrix.needsUpdate=true};return m};
const curve=(K,P)=>{const c=new K.T.CatmullRomCurve3(P.map(a=>new K.T.Vector3(...a)));c.arcLengthDivisions=400;return u=>{const p=c.getPointAt(clamp(u));return[p.x,p.y,p.z]}};
const head=(f,u,e=.004)=>{const a=f(Math.max(0,u-e)),b=f(Math.min(1,u+e));return Math.atan2(-(b[2]-a[2]),b[0]-a[0])};
export default function(K,L,X,DUR){const {T,R,S,C}=K;const st=K.stage('space',{ext:60});const RD=20;
  const g=K.globe(RD,{sea:'#2f86cf',land:'#9cc876',hl:{'South Korea':'#ff6a3c','New Zealand':'#f2c14a','Uruguay':'#f2c14a','Spain':'#f2a03a','Germany':'#e9c84f','Mongolia':'#e8b06a','Greenland':'#eef5fa'}});
  // 우리나라 둘레만 또렷한 땅을 덧댄다
  {const lon=[118,146],lat=[30,46],w=60,m=K.map({lon,lat,w,names:['South Korea','North Korea','Japan'],hl:{'South Korea':0xff6a3c},land:0xa6cf7e});S.remove(m);const cy=38,kx=Math.cos(cy*Math.PI/180),k=w/(28*kx);
    Object.values(m.land).forEach(q=>{const A=q.geometry.attributes.position;for(let i=0;i<A.count;i++){const p=g.at(-A.getZ(i)/k+cy,A.getX(i)/(kx*k)+132,A.getY(i)*.09);A.setXYZ(i,...p)}A.needsUpdate=true;q.geometry.computeVertexNormals();g.add(q)})}
  // 서울에서 부산 쪽으로 곧장 — 지구를 도는 큰 원
  const rd=Math.PI/180,vv=(a,b)=>[Math.cos(a*rd)*Math.cos(b*rd),Math.cos(a*rd)*Math.sin(b*rd),Math.sin(a*rd)],s0=vv(37.5665,126.978),b0=vv(35.1796,129.0756),dt=s0[0]*b0[0]+s0[1]*b0[1]+s0[2]*b0[2];let u0=b0.map((x,i)=>x-dt*s0[i]);const un=Math.hypot(...u0);u0=u0.map(x=>x/un);
  const LAP=40030,ll=km=>{const a=km/LAP*6.283185,p=s0.map((s,i)=>Math.cos(a)*s+Math.sin(a)*u0[i]);return[Math.asin(p[2])/rd,Math.atan2(p[1],p[0])/rd]};
  const V3=a=>new T.Vector3(...a),pole=V3(g.at(...ll(0))).normalize().cross(V3(g.at(...ll(LAP/4))).normalize()).normalize();
  const P1=[],P2=[],N=96;for(let i=0;i<=N;i++){const q=ll(LAP*i/N);P1.push(g.at(...q,.22));P2.push(V3(g.at(...q,.3)).addScaledVector(pole,1.0).toArray())}
  const r1=K.route(P1,{color:0xffd21f,w:.3},g),r2=K.route(P2,{color:0xff8a2a,w:.3},g);
  const stick=(o,la,lo,k,ry=0,h=0)=>{const p=V3(g.at(la,lo,h)),up=p.clone().normalize();o.position.copy(p);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),up);o.rotateY(ry);o.scale.setScalar(k);g.add(o);return o};
  const hs=stick(K.house({w:9,d:7,h:5,rh:4,roof:0x3f5f8a}),38.3,129.5,.16,-1.3,.1);hs.wm.emissiveIntensity=1.2;const hg=K.glow(0xffe08a,5,...g.at(38.3,129.5,1),g,0);
  // 가는 길에 있는 것들
  const nzM=[[-41,173.5],[-43.4,170.6],[-39.2,175.6]].map(([a,b],i)=>{const o=K.grp();K.add(new T.ConeGeometry(.6,1.5,7),K.std(0x7d8f96,1,{flatShading:true}),0,.6,0,o);K.add(new T.ConeGeometry(.28,.66,7),K.std(0xffffff,.9),0,1.04,0,o);return stick(o,a,b,1)});
  for(const [a,b] of[[-64,-140],[-67,-118],[-65,-95]]){const o=K.grp();K.add(new T.OctahedronGeometry(.9,0),K.std(0xdff2ff,.4,{flatShading:true}),0,.2,0,o);stick(o,a,b,1)}
  const boat=stick(K.ship({kind:'fishing',len:22,wake:false}),-39.6,-49.5,.12,.6,.05);
  const wm=stick(K.windmill({h:16}),40.6,-6.4,.13,.4),de=stick(K.house({w:8,d:7,h:6,rh:6,wall:0xf6efe0,roof:0xc0452f}),53.9,10.2,.17,1.2);
  const tr=[];for(let i=0;i<46;i++)tr.push([58+R()*9,40+i*1.35+R()*2]);tr.forEach(([a,b],i)=>{const la=a-Math.max(0,(b-78)*.28);const o=K.grp();K.add(new T.ConeGeometry(.3,.95,6),K.std(i%3?0x3f7a52:0xe9f3f6,1,{flatShading:true}),0,.45,0,o);stick(o,la+(i%2?3.4:-3),b,.95)});
  [[47.4,110.6],[46.2,112.3],[48.9,118.6]].forEach(([a,b])=>{const o=K.grp();K.cyl(.42,.46,.4,0xfaf5ea,0,0,0,o,14);K.cyl(.06,.5,.28,0xe6d3b0,0,.4,0,o,14);K.box(.18,.28,.06,0xc0452f,0,0,.44,o);stick(o,a,b,1.15)});
  const cl=[...Array(26)].map((_,i)=>{const a=-60+R()*120,b=R()*360,p=g.at(a,b,1.5),q=K.glow(0xffffff,3+R()*3,...p,g,.16);q.material.blending=T.NormalBlending;return q});
  const SH={baby:shoes(K,'baby',1.15,g),gomu:shoes(K,'gomu',1.15,g),blue:shoes(K,'blue',1.2,g)},bk=shoes(K,'baby',.8,g);
  const sit=(o,km,h,back=0)=>{const lap=km>LAP+1,rr=lap?1:0,q=ll(km),q2=ll(km+60),p=V3(g.at(...q,h)),up=p.clone().normalize(),x=V3(g.at(...q2,h)).sub(p).normalize(),z=x.clone().cross(up).normalize();const m=new T.Matrix4().makeBasis(x,up,z);p.addScaledVector(pole,rr*1.0).addScaledVector(x,back);o.position.copy(p);o.quaternion.setFromRotationMatrix(m)};
  const KM=[[0,0],[.7,0],[X(0),9900],[L(1)+.4,11600],[X(1)-.9,20015],[X(1)+.6,20700],[L(2)+1.5,29900],[L(2)+2.2,30500],[X(2)-.3,31800],[L(3)+1.4,35200],[X(3),38600],[L(4)+1.2,39350],[L(5)+.7,40028],[L(6)+2.6,40032],[L(7)+1.7,80060],[L(7)+3,80600],[DUR,80600]];
  const kmAt=t=>{let i=0;while(i<KM.length-2&&t>KM[i+1][0])i++;const [a,x]=KM[i],[b,y]=KM[i+1];const k=clamp((t-a)/(b-a));return mix(x,y,i==0||y-x>30000?k*k*(3-2*k):k)};
  const smooth=t=>{let s=0;for(let i=-4;i<=4;i++)s+=kmAt(t+i*.11);return s/9};           // 구르는 빠르기를 고르게
  const cam=[[0,2,8,40,0,1,0],[X(0),4,9,58,0,-4,0],[L(1)+2,-2,6,56,0,-5,0],[X(1),3,5,48,0,-6,0],[L(2)+2,2,10,46,0,-3,0],[X(2),-2,10,44,0,-3,0],[L(3)+2,2,11,46,0,-3,0],[X(3),0,12,44,0,1,0],[L(4)+1.8,-8,21,31,.4,14.4,11],[L(5)+1,-4,20,22.5,1,15.2,12],[X(5)-1,3.4,19.6,21.5,1.2,15.3,12],[X(5)+.6,6,21,25,1,14.4,11.4],[L(6)+2.6,5,17,46,0,3,0],[L(6)+6,2,13,60,0,-4,0],[L(7)+1,0,20,68,0,-5,0],[DUR,-4,30,72,0,-5,0]];
  const EV=(()=>{const v=V3(g.at(...ll(0))).normalize().multiplyScalar(Math.cos(.55)).addScaledVector(pole,-Math.sin(.55));return[Math.asin(v.y)/rd,Math.atan2(-v.z,v.x)/rd]})();
  return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),44);st.up(t);K.note('',0);K.hemi.intensity=1.0;K.sun.position.set(40,60,90);K.sun.intensity=3;
    const km=kmAt(t),ks=smooth(t),q=ll(ks),end=sm(L(7)+1.2,L(7)+3.4,t);
    const lf=.72+.3*sm(12,-22,q[0]);const hm=sm(L(4)-.6,L(4)+1.8,t)*(1-sm(L(6)+1.2,L(6)+3.4,t));let lo=q[1]+6*(1-end),ln=EV[1];if(lo-ln>180)ln+=360;g.face(mix(mix(q[0]*lf,-16,hm),EV[0],end),mix(lo,ln,end));g.updateMatrixWorld(true);
    r1.set(Math.min(1,km/LAP));r2.set(clamp((km-LAP)/LAP));const ex=back(L(7)+1.7,L(7)+3,t);r1.scale.setScalar(1+.2*ex);r2.scale.setScalar(1+.3*ex);
    const ag=1+km/1365.4+.001,kd=ag<6.2?'baby':ag<16.4?'gomu':'blue';for(const n in SH){const o=SH[n];o.visible=n==kd;if(o.visible){sit(o,km,.45);o.walk(km/LAP*170);o.scale.setScalar((n=='blue'?1.2:1.15)*mix(1,.5,hm));if(km>40000&&km<40040)o.position.addScaledVector(o.position.clone().normalize(),.25*Math.abs(Math.sin(t*4)))}}
    const bb=back(L(6)+3.6,L(6)+4.3,t);bk.visible=bb>.01;bk.scale.setScalar(.8*Math.max(.01,bb));sit(bk,km,2.0+.18*Math.abs(Math.sin(t*6)),-.7);
    hg.material.opacity=.75*sm(L(4)+.4,L(4)+1.6,t)*(1-sm(L(6)+2,L(6)+3,t));hg.scale.setScalar(5+.6*Math.sin(t*3));wm.up&&wm.up(t);
    const w=new T.Vector3();const lb=(id,tx,la,lo,h,a,b)=>{w.set(...g.at(la,lo,h));g.localToWorld(w);const f=w.z>3?1:0;K.lab(id,tx,w.x,w.y,w.z,f*sm(a,a+.3,t)*(1-sm(b,b+.3,t)))};
    lb('nz','뉴질랜드',-39,175,2,X(0)-1.1,L(1)+.3);lb('uy','우루과이 앞바다',-37.6,-53,2.4,X(1)-1.6,X(1)+.5);lb('es','스페인',40.4,-4,3,L(2)+.7,L(2)+2.4);lb('de','독일',52.6,11,3,L(2)+2.8,X(2)+.5);lb('si','시베리아',63,75,2.4,L(3)+.5,L(3)+2.2);lb('mn','몽골',47.4,112,2.2,X(3)-1.4,X(3)+.5);lb('hm','우리 집',38.3,129.5,1.7,L(5)+.4,L(6)+1.6);
    K.hud(Math.round(km).toLocaleString('ko-KR')+'km','만 '+Math.floor(1+km/1365.4+.001)+'살',sm(.6,1,t))}}
export const cues=(L,X,DUR)=>[[0,'wind',.035,DUR,260,1,1.2],[.7,'whoosh',.2,3,150,800],[X(0)-1,'bell',.14,660,1],[L(1)+1,'whoosh',.18,3.4,140,760],[X(1)-1.2,'bell',.2,740,1.5],[X(1)+.1,'whoosh',.18,2.2,180,900],[L(2)+1,'bell',.15,830,1],[X(2)-.8,'bell',.15,880,1],[L(3)+.5,'wind',.08,4,700,.6,.8],[X(3)-1,'bell',.15,784,1],[L(4)+.3,'rise',.12,3.6,240,620],[L(5)+.6,'bell',.26,988,2],[L(5)+.7,'pop',.25,520],[L(6)+2.6,'whoosh',.2,5,140,900],[L(6)+3.7,'pop',.22,640],...[...Array(12)].map((_,i)=>[L(6)+3+i*.45,'thud',.08,200+(i%2)*40,.1]),[L(7)+1.7,'bell',.28,1046,2.2],[L(7)+1.8,'whoosh',.2,1.6,300,1500]];
