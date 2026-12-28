import {sm,mix,path,back,clamp} from './lib.js';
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
  const st=K.stage('village',{sky:[[0,'gold'],[X(0)+1,'dusk',5],[L(2)+2.4,'night',4]],open:44,ext:95,far:3200});
  // 우리 집과 마당
  const home=K.house({x:-30,z:-10,ry:.0,w:15,d:10,h:4.2,rh:4.2,roof:0x3f5f8a,wall:0xfaf3e2,chim:false});K.box(2.5,3.2,.4,0x7a4a2c,0,0,5,home);K.box(5,.5,2.2,0xb9b2a4,-30,0,-4.2);
  K.jars(6,i=>[-43+(i%3)*2,-13-(i/3|0)*2,1]);K.round(3,i=>[[-46,-20,8],[-14,-24,7],[36,-26,8]][i],[0x6aa84f]);
  // 학교와 장터
  const sc=K.grp(26,0,-32);K.box(26,8,8,0xf0e6d0,0,0,0,sc);K.box(28,1,10,0x8a4a3a,0,8,0,sc);K.box(5,4,9,0xf0e6d0,0,9,0,sc);K.box(6,.8,10,0x8a4a3a,0,13,0,sc);for(let i=0;i<8;i++)for(const y of[1.5,5])if(Math.abs(i-3.5)>.6||y>3)K.box(1.9,1.8,.3,0x7fa9c4,-11+i*3.15,y,4,sc);K.cyl(1.2,1.2,.3,0xffffff,0,10.4,4.4,sc,20).rotation.x=Math.PI/2;
  [[-4,-30,0xd8452f],[3,-33,0x2d6fc4],[-11,-33,0xe0a21c]].forEach(([x,z,c])=>{const g=K.grp(x,0,z);for(const a of[-2.2,2.2])for(const b of[-1.6,1.6])K.box(.2,3.6,.2,0x7a5a3a,a,0,b,g);const r=K.box(5.6,.3,4.4,c,0,3.6,0,g);r.rotation.x=.16;K.box(4.6,1.2,2.6,0xb98a56,0,0,0,g);for(let i=0;i<9;i++)K.add(new T.SphereGeometry(.42,10,8),K.std([0xe0572f,0xf0b429,0x6aa84f][i%3],.6),-1.7+(i%5)*.85,1.5,i<5?-.5:.5,g)});
  // 밭과 의원
  const fd=K.grp(-58,0,12);K.box(24,.4,18,0x8a6a44,0,0,0,fd);K.inst(new T.IcosahedronGeometry(.8,0),K.std(0x6fae4a,1,{flatShading:true}),54,(o,c,i)=>{o.position.set(-10+(i%9)*2.5,.9,-7+(i/9|0)*2.8);o.scale.set(1,.8,1)},fd);
  const cn=K.grp(50,0,-10);const cw=K.std(0xffd98a,.4,{emissive:0xffc04a,emissiveIntensity:.1});K.box(14,7,9,0xf6f3ea,0,0,0,cn);K.box(15,.8,10,0x5f8f7a,0,7,0,cn);for(const x of[-4.4,4.4])K.box(2.8,2.6,.3,cw,x,2.6,4.5,cn);K.box(2.6,4.4,.3,0x6b8a80,0,0,4.6,cn);const gc=new T.MeshStandardMaterial({color:0x2fae6a,emissive:0x2fae6a,emissiveIntensity:.5});K.box(3.4,1.1,.5,gc,0,9.6,3,cn);K.box(1.1,3.4,.5,gc,0,8.45,3,cn);const cg=K.glow(0x7affb0,16,50,10,-6,S,0);
  const G=[[[-30,.3,-3],[-18,.3,4],[-2,.3,-6],[12,.3,-14],[24,.3,-26]],[[-28,.3,-2],[-14,.3,-10],[-16,.3,-20],[-6,.3,-27]],[[-31,.3,-2],[-36,.3,5],[-42,.3,9],[-49,.3,11]],[[-27,.3,-1],[-8,.3,9],[14,.3,5],[34,.3,8],[49,.3,-3]],[[-47,.3,14],[-26,.3,14],[-8,.3,4],[-7,.3,-12],[-4,.3,-26]]].map(p=>curve(K,p));
  const cols=[0xffc21f,0xff9f2a,0xffd84a,0xffae1a,0xffcf3a],N=G.length,LX=u=>{const x=mix(-60,60,u);return[x,46+6*Math.sin(u*3.1),-10-10*u]};
  const rb=G.map((_,i)=>ribbon(K,70,3.6,cols[i],{e:.4})),pr=G.map(()=>prints(K,34,.85)),ex=[];
  G.forEach((g,i)=>[-1,1].forEach((s,j)=>{const m=ribbon(K,60,1.5,cols[(i+j+1)%5],{e:.6,shadow:false}),o=3.1*s,f=u=>{const h=head(g,u,.01),p=g(u);return[p[0]+Math.sin(h)*o,.04+(i*2+j)*.022,p[2]+Math.cos(h)*o]};ex.push([m,f,i*.35+j*.5])}));
  const T0=i=>.2+i*.42,ld=(i,u,t)=>sm(T0(i)+u*.7,T0(i)+1.9+u*.7,t);
  const sh=shoes(K,'blue',2.1),bb=shoes(K,'baby',1.25),lb=K.grp();K.rbox(2.2,1.1,1.5,.2,0xf2c14a,0,0,0,lb);K.box(2.3,.3,1.56,0xe0a21c,0,.55,0,lb);{const q=K.add(new T.TorusGeometry(.75,.12,8,20,Math.PI),K.std(0xd8452f,.7),0,1.05,0,lb);void q}
  // 댓돌 위의 신발
  const step=K.box(6.4,1,2.6,0xa9a398,-30,0,-3.4),rest=shoes(K,'blue',.8);rest.position.set(-29.6,1,-3.3);rest.rotation.y=-.95;rest.walk(0);rest.F.forEach((f,i)=>{f.position.x=0;f.position.y=0;f.rotation.z=0});
  const dl=K.glow(0xffc870,17,-30,5,-3,S,0),pt=new T.PointLight(0xffb860,0,46,1.5);pt.position.set(-24,7,4);S.add(pt);
  const ff=[...Array(16)].map(()=>[-44+R()*34,1+R()*7,-2+R()*14,R()*6.3]),fg=ff.map(()=>K.glow(0xffe98a,1.5,0,0,0,S,0));
  const wn=[];S.traverse(o=>{if(o.isGroup&&o.wm)wn.push(o.wm)});
  const cam=[[0,2,24,66,0,34,-10],[X(0)+.8,0,22,64,-4,12,-8],[L(1)+1.6,-30,13,40,-38,3,6],[X(1)-.6,-14,15,34,-16,2,-4],[L(2)+.5,-8,12,28,-8,3,-6],[L(2)+2.8,8,13,22,12,3,-16],[L(2)+4.2,8,10,34,14,3,2],[X(2),26,12,36,36,4,-2],[L(3)+2,6,46,84,-2,2,-8],[X(3)+.8,-4,64,82,-2,0,-6],[L(4)+2,-22,22,42,-26,4,-4],[X(4),-24,9,20,-28,3.2,-6],[L(5)+1.5,-25.6,5.2,8.4,-29,2,-4],[DUR,-26.4,4.2,5.4,-29.2,1.9,-4]];
  return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),46);st.up(t);K.note('',0);
    const nt=sm(L(1)+2,L(2)+3.5,t);
    G.forEach((g,i)=>{const f=u=>{const k=1-ld(i,u,t),a=g(u);a[1]+=i*.07;if(k<=0)return a;const b=LX((i+u)/N),e=Math.sin(k*3.14159);return[mix(a[0],b[0],k)+e*6*Math.sin(u*9+i),mix(a[1],b[1],k)+e*6,mix(a[2],b[2],k)+e*5*Math.cos(u*7)]};const moving=t<T0(i)+2.8;if(moving||!rb[i].ok||rb[i].ok!==1){rb[i].set(f,0,1,3.6,u=>1.15*(1-ld(i,u,t)))}
      rb[i].material.emissiveIntensity=.3+.5*sm(L(3)-1,L(3)+1.5,t)-.55*sm(L(4)+1,X(4)+1,t);const w=sm(T0(i)+2.4,T0(i)+3.6,t);pr[i].visible=w>0;if(w>0)pr[i].set(g,0,w,.24+i*.07,.75)});
    ex.forEach(([m,f,d])=>{const k=sm(L(3)-.4+d,L(3)+1.2+d,t);m.set(f,0,k);m.material.emissiveIntensity=.6-.45*sm(L(4)+1,X(4)+1,t)});
    // 신발이 다니던 길
    const legs=[[2,L(1)+.6,L(1)+2.6],[4,L(1)+2.9,X(1)+.7],[0,L(2)-.1,L(2)+3],[3,L(2)+3.5,X(2)+.9]];let on=null;for(const l of legs)if(t>l[1]-.25)on=l;
    const u=on?clamp((t-on[1])/(on[2]-on[1])):0,g=G[on?on[0]:2],p=g(u),vis=on?back(on[1]-.25,on[1]+.25,t)*(1-sm(on[2]+.1,on[2]+.45,t)):0,h=head(g,u,.02),run=on&&on[0]!=2&&on[0]!=4;
    sh.visible=vis>.01;sh.scale.setScalar(2.1*Math.max(.01,vis));sh.position.set(p[0],p[1]+.2+(run?.5*Math.abs(Math.sin(t*9)):0),p[2]);sh.rotation.y=h;sh.walk(u*62*(run?1.4:1));
    const lk=on&&on[0]==0?vis:0,bk=on&&on[0]==3?vis:0;lb.visible=lk>.01;lb.scale.setScalar(Math.max(.01,lk));lb.position.set(p[0],p[1]+4.2+.5*Math.sin(t*9),p[2]);lb.rotation.set(0,h,.15*Math.sin(t*9));
    bb.visible=bk>.01;bb.scale.setScalar(1.25*Math.max(.01,bk));bb.position.set(p[0]-Math.cos(h)*1.4,p[1]+2.7+.55*Math.abs(Math.sin(t*9)),p[2]+Math.sin(h)*1.4);bb.rotation.y=h;
    cw.emissiveIntensity=.1+1.7*nt;gc.emissiveIntensity=.4+.9*nt;cg.material.opacity=.5*nt;
    const off=sm(X(5)+.6,X(5)+2.4,t);wn.forEach((m,i)=>{const k=sm(L(1)+2+(i*.37%4),L(1)+2.8+(i*.37%4),t);m.emissiveIntensity=1.5*k*(m==home.wm?1-.75*off:1)});
    dl.material.opacity=.55*nt*(1-.6*off);pt.intensity=95*nt*(1-.45*off);step.visible=true;rest.visible=t>L(4)-1;
    fg.forEach((q,i)=>{const e=ff[i];q.position.set(e[0]+2*Math.sin(t*.5+e[3]),e[1]+1.2*Math.sin(t*.8+e[3]*2),e[2]+1.5*Math.cos(t*.4+e[3]));q.material.opacity=sm(L(4)-1,L(4)+1,t)*(.35+.4*Math.sin(t*2+e[3]*3))});
    K.hud('80,000km','환갑까지 걸은 길',sm(L(3)+2.6,L(3)+3.1,t)*(1-sm(L(4)-.6,L(4)-.2,t)));
    const lv=(id,tx,x,y,z,a,b)=>K.lab(id,tx,x,y,z,sm(a,a+.3,t)*(1-sm(b,b+.3,t)));lv('f','밭',-52,3.4,8,L(1)+1.7,X(1)-2.75);lv('m','장터',-4,5.6,-30,X(1)-1.6,X(1)+.6);lv('s','학교',26,14.4,-32,L(2)+1,L(2)+2.8);lv('c','의원',50,13.4,-8,L(2)+4.6,X(2)+.6)}}
export const cues=(L,X,DUR)=>[[0,'wind',.05,DUR,300,.8,2],...[...Array(5)].map((_,i)=>[.25+i*.42,'whoosh',.18,1.6,1300,220]),...[...Array(5)].map((_,i)=>[2.2+i*.42,'thud',.13,110+i*12,.25]),...[...Array(10)].map((_,i)=>[L(1)+.7+i*.5,'thud',.08,170+(i%2)*30,.1]),...[...Array(8)].map((_,i)=>[L(2)+.1+i*.36,'thud',.1,210+(i%2)*40,.09]),...[...Array(9)].map((_,i)=>[L(2)+3.6+i*.34,'thud',.1,190+(i%2)*40,.09]),[X(2)+.2,'bell',.14,784,1.2],...[...Array(6)].map((_,i)=>[L(3)+i*.5,'pop',.1,420+i*60]),[X(3)-.2,'bell',.24,880,2.2],[L(4)+.3,'whoosh',.1,2.4,700,200],[X(5)+.7,'tick',.2],[X(5)+1.2,'bell',.12,660,2.4]];
