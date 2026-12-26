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
export default function(K,L,X,DUR){const {T,R,S,C}=K;
  const gr=K.ground(2200,['#dfe7ee','#ffffff','#e4ecf2'],70,'#f3f6f9'),hm=K.hills(26,420,900,70,230,0xffffff);K.clouds(16,1000,210,140,360,.8);
  // 학교 가는 신작로
  const f=curve(K,[[-62,.05,46],[-40,.05,34],[-22,.05,18],[-26,.05,-4],[-6,.05,-22],[20,.05,-28],[26,.05,-48],[14,.05,-70],[16,.05,-86]]);
  ribbon(K,160,8,0xb39670,{h:.1,e:.04,shadow:false}).set(f);
  const gold=ribbon(K,160,2.2,0xffc21f,{h:.22}),gold2=ribbon(K,160,2.2,0xffa52a,{h:.22}),off=o=>u=>{const h=head(f,u,.01),p=f(u);return[p[0]+Math.sin(h)*o,p[1],p[2]+Math.cos(h)*o]},fa=off(1.6),fb=off(-1.6);
  const near=(x,z,d)=>{for(let j=0;j<=50;j++){const q=f(j/50);if(Math.hypot(q[0]-x,q[2]-z)<d)return 1}return 0};
  const ps=[];for(let i=0;i<420&&ps.length<170;i++){const a=R()*6.28,d=34+R()*240,x=Math.cos(a)*d,z=Math.sin(a)*d-40;if(z>-16||near(x,z,13)||Math.abs(x-16)<34&&z<-70&&z>-130||x>10&&x<90&&z>-24||z>-10&&x<-20&&x>-90)continue;ps.push([x,z,8+R()*10])}
  const pm=K.pine(ps.length,i=>ps[i],0x3f7a52);
  for(let i=0;i<9;i++){const p=off(-7.5)(i/8.4+.02);K.cyl(.18,.26,9,0x6b5a48,p[0],0,p[2],S,8);K.box(2.4,.18,.18,0x6b5a48,p[0],8.2,p[2])}
  // 논두렁
  for(let i=0;i<7;i++){const q=K.box(20,.16,13,[0xe6dcc0,0xefe8d4][i%2],-76+(i%4)*2-(i>3?28:0),0,-46+(i%4)*17);q.rotation.y=.2}
  // 학교
  const sc=K.grp(16,0,-100);const wa=K.std(0xe9d9b8,.9,{emissive:0x4a3a1c,emissiveIntensity:.35}),wn=K.std(0xffd98a,.4,{emissive:0xffb84a,emissiveIntensity:.7});K.box(46,8,12,wa,0,0,0,sc);{const sh=new T.Shape();sh.moveTo(-7.4,0);sh.lineTo(0,6);sh.lineTo(7.4,0);const q=K.add(new T.ExtrudeGeometry(sh,{depth:49,bevelEnabled:false}),K.std(0x8a4434,.8,{emissive:0x2a120c}),-24.5,8,0,sc);q.rotation.y=Math.PI/2}for(let i=0;i<9;i++)if(i!=4)K.box(3,3.4,.4,wn,-19.4+i*4.85,2.4,6,sc);K.box(4.4,6,.6,0x6b4228,0,0,6,sc);K.box(7,1,5,0x8a4434,0,6.4,8,sc);for(const x of[-3,3])K.cyl(.25,.25,6.4,0xe9d9b8,x,0,10,sc,8);
  K.cyl(.16,.2,17,0xd8dde2,30,0,10,sc,8);const bell=K.grp(-9,14,4,sc);K.box(3.4,.4,2,0x8a4434,0,3.4,0,bell);for(const x of[-1.4,1.4])K.box(.3,3.6,.3,0x6b4228,x,0,0,bell);const bl=K.cyl(.45,1,1.5,0xe0a92a,0,1.5,0,bell,16);
  // 버스와 운동화
  const bus=K.bus({color:0x2f8f6a}),bs=shoes(K,'blue',1.5,bus);bs.position.set(.3,3.3,0);const car=K.car({color:0xd8452f});car.scale.setScalar(1.25);
  // 책보 멘 아이들
  const kids=[0x2f5fa8,0xc4622a,0x7a4a8c,0x3f7a52,0xd8a22a].map((c,i)=>{const g=K.grp(),d=K.doll({color:c,k:1.7},g);d.position.y=.5;g.K=1.35;const bx=K.rbox(.55,.72,1,.12,[0xe8504a,0xf2c14a,0x5aa0d8,0xf0ede4,0x6ac08a][i],-.62,2.1,0,g);bx.rotation.x=.5;const s=K.add(new T.TorusGeometry(.74,.09,8,24),K.std([0xe8504a,0xf2c14a,0x5aa0d8,0xf0ede4,0x6ac08a][i],.8),0,2.1,0,g);s.rotation.set(1.05,0,0);s.scale.set(1,1,1);g.sh=shoes(K,'gomu',.46,g);return g});
  const big=shoes(K,'gomu',2.2);
  // 지구본: 서울에서 로스앤젤레스
  const GB=K.globe(62,{sea:'#2f86cf',land:'#a4cf7e',hl:{'South Korea':'#ff5a3c','United States of America':'#f2c14a'}});const rd=Math.PI/180;const v3=(a,b,h)=>new T.Vector3(...GB.at(a,b,h));const A=v3(37.57,126.98,0).normalize(),B=v3(34.05,-118.24,0).normalize(),ang=A.angleTo(B);const arc=(k,h)=>A.clone().multiplyScalar(Math.sin((1-k)*ang)).addScaledVector(B,Math.sin(k*ang)).multiplyScalar((62+h)/Math.sin(ang));
  const ar=K.route([...Array(41)].map((_,i)=>arc(i/40,.7).toArray()),{color:0xffd21f,w:1.1},GB);const as=shoes(K,'gomu',5.4,GB);{const q=GB.children[0].material;q.emissive=new T.Color(0xffffff);q.emissiveMap=q.map;q.emissiveIntensity=.42}
  // 우물
  const wl=K.grp(34,0,14);K.cyl(3,3.2,2.6,K.std(0xa9a59a,1,{flatShading:true}),0,0,0,wl,12);K.cyl(2.4,2.4,.1,0x1d3550,0,2.56,0,wl,20);for(const x of[-2.9,2.9])K.cyl(.22,.26,7,0x6b4a30,x,0,0,wl,8);{const q=K.cyl(.2,5,2.4,0xb08a4a,0,6.8,0,wl,4);q.rotation.y=.785;q.scale.z=.75}const rope=K.cyl(.06,.06,1,0xd8c49a,0,0,0,wl,6),bk=K.cyl(.75,.6,1.1,0x8a5a32,0,0,0,wl,14);
  const hw=K.house({x:68,z:-6,ry:-.35,w:15,d:9,h:5,rh:5,roof:0xb0894a,wall:0xeadcbc,chim:false});K.jars(5,i=>[56+(i%3)*2.2,-10-(i/3|0)*2.2,1.1]);
  const wf=curve(K,[[37,.06,17],[46,.06,21],[56,.06,14],[64,.06,4],[67,.06,-.5]]),wr=ribbon(K,60,3,0xffc21f,{h:.2}),wp=prints(K,34,.8);
  const lady=[0xe0567a,0x5a8fd0].map((c,i)=>{const g=K.grp(),d=K.doll({color:c,k:1.9},g);const j=K.grp(0,3.55,0,g);const b=K.add(new T.SphereGeometry(.78,16,12),K.std(0x7a4a2c,.5),0,.62,0,j);b.scale.y=.85;K.cyl(.46,.4,.3,0x6b3f24,0,1.18,0,j,16);K.cyl(.42,.42,.16,0xf0ede4,0,-.1,0,j,14);return g});
  const lamp=K.glow(0xffc860,11,34,6.2,16,S,0),wl2=new T.PointLight(0xffb050,0,60,1.4);wl2.position.set(38,7,18);S.add(wl2);
  const sn=K.fall(420,[150,60,130],new T.SphereGeometry(.2,5,4),new T.MeshBasicMaterial({color:0xffffff}));
  const cW=new T.Color(0xffffff),cG=new T.Color(0x9fcf62),hW=new T.Color(0xc6d6e8),hG=new T.Color(0x7fb070),pW=new T.Color(0x9fc0b0),pG=new T.Color(0x3f7a44);
  const S0=L(3)+1.5,S1=X(4)-.2,KP=t=>t<S0?mix(.13,.74,clamp((t-L(1)-.6)/(S0-L(1)-.6))):.74+(t-S0)*.42;
  const F=(t,dx,dy,dz,lx,ly,lz)=>{const p=f(KP(t)-.02);return[t,p[0]+dx,dy,p[2]+dz,p[0]+lx,ly,p[2]+lz]};
  const cam=[[0,-34,11,66,-26,3,14],[X(0)-1.6,-28,13,64,-24,3,6],F(L(1)+1,9,4.6,16,1,1.9,0),F(L(2)+1,13,4.4,13,-1,2.4,0),F(L(2)+3.4,15,6.5,14,0,2.4,-2),[X(2)-1,8,12,28,2,3,-26],[X(2)+.8,8,20,34,0,2,-28],[L(3)+2.4,6,34,40,2,0,-32],[X(3),0,38,34,4,0,-40],[X(4),4,26,20,10,3,-60],[L(5)+1.6,6,20,28,9,40,-160],[L(5)+4,8,20,24,10,44,-160],[X(5),10,20,16,10,48,-160],[L(6)+1,34,15,62,46,5,10],[DUR,44,12,54,49,4.6,8]];
  return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),46);const n1=sm(L(5)-1.2,L(5)+1.4,t),n2=sm(X(5),L(6)+1.5,t);if(t<L(6)-.8)K.env('ice','dusk',n1*.85,260,1500,110,0,0,-20);else K.env('dusk','night',n2*.55,260,1500,70,46,0,6);K.note('',0);
    // 여섯 해 사이에 겨울과 여름이 오간다
    const yr=6*clamp((t-S0)/(S1-S0)),w=t>S0&&t<S1?.5+.5*Math.cos(yr*6.2832):1;gr.material.color.copy(cG).lerp(cW,w);hm.color.copy(hG).lerp(hW,w);pm.color.copy(pG).lerp(pW,w*.6);sn(t,.13,C.position.x,C.position.y-26,C.position.z-55,w>.35?w:0);
    // 버스
    const bu=.02+.98*clamp((t-.2)/(L(1)+.8)),bp=fa(clamp(bu*.62)),bh=head(f,clamp(bu*.62),.02);bus.visible=car.visible=t<L(1)+1.4;const bz=1-sm(L(1)+.6,L(1)+1.4,t);bus.scale.setScalar(Math.max(.01,bz*1.15));bus.position.set(bp[0],.15,bp[2]);bus.rotation.y=bh;const cu=clamp(bu*.62-.17),cp=fa(Math.max(0,cu));car.position.set(cp[0],.15,cp[2]);car.rotation.y=head(f,Math.max(.01,cu),.02);car.visible=car.visible&&bu*.62>.18;car.scale.setScalar(Math.max(.01,bz*1.25));
    // 아이들
    const go=u=>{const k=u%2;return k<1?[k,1]:[2-k,-1]},kp=KP(t);
    kids.forEach((g,i)=>{const [u,s]=go(Math.max(0,kp-i*.045+.05)),p=f(u),a=back(L(1)+.5+i*.2,L(1)+1.2+i*.2,t)*(1-sm(L(6)-.8,L(6),t));g.visible=a>.01;g.scale.setScalar(1.35*Math.max(.01,a));const h=head(f,u,.01)+(s<0?Math.PI:0);g.position.set(p[0]+Math.sin(h)*(i%2?1.1:-1.1),.2+.22*Math.abs(Math.sin(t*5.5+i)),p[2]+Math.cos(h)*(i%2?1.1:-1.1));g.rotation.y=h;g.sh.walk(kp*180+i,2.2)});
    {const [u,s]=go(kp+.12),p=f(u),h=head(f,u,.01)+(s<0?Math.PI:0),a=back(L(1)-.1,L(1)+.7,t)*(1-sm(L(5)-.4,L(5)+.2,t));big.visible=a>.01;big.scale.setScalar(2.2*Math.max(.01,a));big.position.set(p[0],.2,p[2]);big.rotation.y=h;big.walk(kp*180)}
    // 오가는 길이 노랗게
    gold.set(fa,0,sm(L(3)+.1,L(3)+1.5,t));gold2.set(fb,1-sm(L(3)+1.3,L(3)+2.7,t),1);bl.rotation.z=.5*Math.sin(t*6)*(t>X(2)-1&&t<L(3)+3?1:0);
    // 지구본
    const gu=sm(X(4)+.1,L(5)+2,t)*(1-sm(X(5)+.4,L(6)+.2,t));GB.visible=gu>.01;GB.position.set(10,mix(-110,58,gu),-215);GB.face(45,-171);GB.updateMatrixWorld(true);const k=sm(L(5)+1.4,X(5)-1.6,t);ar.set(k);{const p=arc(k,1.5),q=arc(Math.min(1.02,k+.02),1.5),up=p.clone().normalize(),x=q.sub(p).normalize(),z=x.clone().cross(up).normalize();as.position.copy(p);as.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,up,z));as.walk(k*130)}
    const wv=(a,b)=>GB.localToWorld(v3(a,b,3)),pa=wv(37.6,127),pb=wv(34,-118.2),la=sm(L(5)+1.4,L(5)+1.8,t)*(1-sm(X(5)+.2,X(5)+.5,t));K.lab('se','서울',pa.x,pa.y,pa.z,la);K.lab('la','로스앤젤레스',pb.x,pb.y,pb.z,la*sm(X(5)-3.4,X(5)-3,t));
    // 우물
    const by=1.4+2.2*(.5+.5*Math.sin(t*1.6));bk.position.y=by+.55;rope.scale.y=6.9-by-1.1;rope.position.y=(6.9+by+1.1)/2;const wk=sm(L(6)-.2,X(6)-.2,t);wr.set(wf,0,wk);wp.visible=t>L(6)-.4;if(wp.visible)wp.set(wf,0,wk,.27,.75);
    lady.forEach((g,i)=>{const u=clamp(wk*1.02-i*.2),p=wf(u);g.position.set(p[0],.15+.12*Math.abs(Math.sin(t*5+i)),p[2]);g.rotation.y=head(wf,u,.02);g.visible=t>X(5)-.5});
    lamp.material.opacity=.8*n2;wl2.intensity=160*n2;hw.wm.emissiveIntensity=1.6*n2;wn.emissiveIntensity=.7+.8*n1;
    const km=t<S0?8:t<L(4)-.2?mix(8,1600,sm(S0,L(4)-.2,t)):mix(1600,9600,sm(L(4)-.2,X(4)-.3,t));K.hud(Math.round(km).toLocaleString('ko-KR')+'km',t<S0?'하루에 오간 길':km<1601?'한 해 동안':km<9600?'해가 갈수록':'여섯 해 동안',sm(L(3)+.8,L(3)+1.2,t)*(1-sm(X(5)+.3,X(5)+.7,t)));
    const kq=f(.86);K.lab('sc','학교',16,15.5,-92,sm(X(2)-1.6,X(2)-1.2,t)*(1-sm(L(3)+2.6,L(3)+3,t)));K.lab('we','우물',34,9.4,14,sm(L(6)+.5,L(6)+.9,t)*(1-sm(DUR-1.2,DUR-.9,t)))}}
export const cues=(L,X,DUR)=>[[0,'wind',.07,DUR,360,.8,1.2],[.6,'horn',.1,330,.35],[L(1)+.7,'whoosh',.14,1.2,200,900],...[...Array(16)].map((_,i)=>[L(1)+1+i*.6,'thud',.09,170+(i%3)*26,.1]),[X(2)-.9,'bell',.2,1175,1.2],[X(2)-.3,'bell',.17,1175,1.2],[L(3)+.2,'whoosh',.12,1.3,260,1200],[L(3)+1.4,'whoosh',.12,1.3,300,1300],...[...Array(6)].map((_,i)=>[L(3)+2.5+i*1.2,'pop',.14,360+i*50]),[X(4)-.3,'bell',.2,880,1.4],[X(4)+.2,'rise',.12,2.6,110,420],[L(5)+1.4,'whoosh',.14,3.4,200,900],[X(5)-1.6,'bell',.24,988,1.8],...[...Array(5)].map((_,i)=>[L(6)+.3+i*.75,'drip',.14,700+(i%2)*160]),[L(6)+.4,'clang',.05]];
