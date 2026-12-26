import {sm,mix,path,back,clamp} from './lib.js';
// 코끼리(앞은 +x, 길이 6, 높이 3.8). 한 덩어리로 묶어서 여러 마리를 한꺼번에 찍는다. up=1 이면 코를 번쩍 든다
const ELE=(T,up=0,lo=0)=>{const G=[],add=(g,c,x,y,z,a=1,b=1,d=1,rx=0,ry=0,rz=0)=>{g=g.index?g.toNonIndexed():g;g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(a,b,d)));G.push([g,new T.Color(c)])};
  const s=(a,b)=>lo?new T.SphereGeometry(1,Math.max(6,a*.6|0),Math.max(4,b*.6|0)):new T.SphereGeometry(1,a,b),g1=0x9aa4b6,g2=0x7d879b;
  add(s(20,14),g1,-.45,2.2,0,2.1,1.38,1.28);add(s(18,12),g1,1.75,2.85,0,1.08,1.08,.98);
  for(const z of[-1,1]){add(s(16,10),g2,1.15,2.8,z*1.08,.95,1.12,.16,0,z*.42,0);add(s(8,6),0x20242e,2.42,3.15,z*.66,.13,.13,.13);add(new T.ConeGeometry(.15,1.15,lo?5:8),0xfff6e2,2.85,2.0,z*.46,1,1,1,0,0,-1.95);for(const x of[-1.75,.7])add(new T.CylinderGeometry(.46,.52,1.55,lo?7:12),g1,x,.77,z*.66)}
  add(new T.CylinderGeometry(.05,.1,1.3,5),g2,-2.62,2.0,0,1,1,1,0,0,-.3);
  const cv=new T.CatmullRomCurve3((up?[[2.5,2.7],[3.25,2.55],[3.75,3.25],[3.6,4.2],[4.0,4.8]]:[[2.5,2.7],[3.15,2.1],[3.3,1.2],[3.5,.55],[3.95,.4]]).map(p=>new T.Vector3(p[0],p[1],0))),n=lo?5:10,q=lo?6:10,tg=new T.TubeGeometry(cv,n,1,q),P=tg.attributes.position;
  for(let i=0;i<=n;i++){const c=cv.getPointAt(i/n),r=.44-.26*i/n;for(let j=0;j<=q;j++){const k=i*(q+1)+j;P.setXYZ(k,c.x+(P.getX(k)-c.x)*r,c.y+(P.getY(k)-c.y)*r,P.getZ(k)*r)}}add(tg,g1,0,0,0);
  const N=G.reduce((a,b)=>a+b[0].attributes.position.count,0),p=new Float32Array(N*3),m=new Float32Array(N*3),c=new Float32Array(N*3);let o=0;for(const [g,k] of G){const z=g.attributes.position.count;p.set(g.attributes.position.array,o*3);m.set(g.attributes.normal.array,o*3);for(let i=0;i<z;i++)c.set([k.r,k.g,k.b],(o+i)*3);o+=z}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(m,3));g.setAttribute('color',new T.BufferAttribute(c,3));return g};
const eleM=K=>K.std(0xffffff,.8,{vertexColors:true,emissive:0x4a5468,emissiveIntensity:.35});
// 뭉게구름 한 덩이(폭 w, 높이 h, 바닥 y 0). up(t, 눌린 만큼) 으로 몽글몽글 숨 쉰다
const PUF=[[0,.46,0,.42],[-.4,.36,0,.34],[.43,.38,-.02,.35],[-.76,.2,0,.23],[.8,.2,0,.22],[-.2,.66,-.04,.29],[.24,.7,0,.27],[0,.25,.32,.31],[-.36,.23,.3,.26],[.38,.24,.3,.27],[0,.28,-.32,.3],[-.36,.24,-.28,.26],[.38,.24,-.28,.26],[.62,.17,.22,.2],[-.6,.16,.22,.19],[.02,.5,.26,.24],[-.96,.1,.02,.13],[.99,.1,.02,.12],[.18,.16,.5,.19],[-.18,.15,.5,.18]];
const CLOUD=(K,w,h,p,o={})=>{const {T}=K,g=K.grp(0,0,0,p),k=w/2.12,m=K.std(o.col||0xffffff,1,{emissive:o.em||0xc4d6f0,emissiveIntensity:o.ei??.42,transparent:!!o.tr,opacity:o.op??1}),ob=new T.Object3D(),q=K.inst(new T.SphereGeometry(1,o.lo?12:22,o.lo?9:16),m,PUF.length,()=>{},g),v=h/1.0/k;
  g.m=m;g.q=q;g.up=(t,a=1)=>{PUF.forEach((e,i)=>{const r=e[3]*k*(1+.045*Math.sin(t*1.7+i*2.1));ob.position.set(e[0]*k*(1+.02*Math.sin(t+i)),e[1]*k*v,e[2]*k);ob.scale.set(r*1.08,r*Math.min(1.15,v+.15),r);ob.updateMatrix();q.setMatrixAt(i,ob.matrix)});q.instanceMatrix.needsUpdate=true};g.up(0);return g};
export default function(K,L,X,DUR){const {T,R,S,C}=K;
  const st=K.stage('room',{h:5.2}),A=X(1)+3.35;
  const wood=K.std(0x8a4f26,.45,{emissive:0x3a1a08,emissiveIntensity:.35}),brs=K.std(0xf0c24a,.3,{metalness:.45,emissive:0x7a5208,emissiveIntensity:.45});
  // 장롱, 이불, 달력, 액자, 텔레비전
  const jr=K.grp(-3.9,0,-3.7);K.rbox(3.4,3.6,1.2,.08,wood,0,0,0,jr);for(const s of[-1,1]){K.box(1.5,3.1,.08,0x6b3a1c,s*.8,.25,.62,jr);for(let i=0;i<3;i++)K.add(new T.OctahedronGeometry(.24,0),K.std(0xf4efe0,.3,{emissive:0xb8d8d0,emissiveIntensity:.4}),s*.8,.85+i*.95,.68,jr).scale.z=.2;K.cyl(.09,.09,.08,brs,s*.16,1.8,.66,jr,14)}
  [0xe0567a,0x3fa07a,0xf0c24a].forEach((c,i)=>K.rbox(2.6,.36,1.05,.16,c,-3.9,3.6+i*.34,-3.7));
  const tv=K.tv({x:4.6,z:-2.2,ry:-.9});tv.scale.setScalar(.72);K.rbox(2.6,.7,1.9,.08,wood,4.6,0,-2.2).rotation.y=-.9;tv.position.y=.7;
  // 밥상과 그 위의 물건
  const tb=K.grp(0,0,1);K.cyl(2.75,2.65,.2,wood,0,.95,0,tb,48);const rm=K.add(new T.TorusGeometry(2.75,.09,8,48),brs,0,1.15,0,tb);rm.rotation.x=Math.PI/2;for(let i=0;i<4;i++){const a=i*1.571+.78;K.cyl(.13,.1,.98,wood,Math.cos(a)*1.9,0,Math.sin(a)*1.9,tb,10)}
  const TY=1.16;
  // 숟갈
  const sil=K.std(0xe9edf2,.18,{metalness:.55,emissive:0x8a94a4,emissiveIntensity:.35,side:T.DoubleSide}),sp=K.grp(-1.3,TY,1.35);{const b=K.add(new T.SphereGeometry(1,30,14,0,6.2832,Math.PI*.5,Math.PI*.5),sil,-.75,.36,0,sp);b.scale.set(.82,.36,.58);const hd=K.rbox(2.6,.07,.2,.035,sil,1.3,.36,0,sp);hd.rotation.z=.07;K.rbox(.5,.075,.3,.04,sil,2.45,.46,0,sp)}
  const wm=new T.MeshStandardMaterial({color:0x49a8f0,roughness:.08,metalness:.1,emissive:0x1f78d8,emissiveIntensity:.45,transparent:true,opacity:.92}),wt=K.add(new T.SphereGeometry(1,30,10,0,6.2832,0,Math.PI*.5),wm,-.75,.3,0,sp);wt.castShadow=false;
  // 주전자
  const kt=K.grp(.9,TY,-.55);{const m=K.std(0xf2c53a,.3,{metalness:.3,emissive:0x7a5a08,emissiveIntensity:.4});const pf=[[0,0],[.62,0],[.78,.2],[.8,.5],[.66,.82],[.42,.98],[.4,1.04]].map(p=>new T.Vector2(...p));K.add(new T.LatheGeometry(pf,32),m,0,0,0,kt);K.cyl(.42,.44,.08,m,0,1.02,0,kt,28);K.add(new T.SphereGeometry(.1,14,10),K.std(0x2a2420,.5),0,1.18,0,kt);const s=K.add(new T.TubeGeometry(new T.CatmullRomCurve3([[.66,.35,0],[1.0,.5,0],[1.12,.85,0],[1.3,.98,0]].map(p=>new T.Vector3(...p))),14,.11,10),m,0,0,0,kt);const h=K.add(new T.TorusGeometry(.56,.05,10,26,Math.PI),K.std(0x2a2420,.5),0,1.0,0,kt)}
  // 대야
  const bn=K.grp(-1.25,TY,-.75);{const m=K.std(0xd8452f,.35,{emissive:0x6a1208,emissiveIntensity:.4,side:T.DoubleSide});const pf=[[0,.02],[.95,.02],[1.35,.75],[1.5,.78]].map(p=>new T.Vector2(...p));K.add(new T.LatheGeometry(pf,40),m,0,0,0,bn)}
  // 방에 든 구름: 창문으로 들어오는 덩어리와 온 방의 뿌연 안개
  const cl=CLOUD(K,2.6,1.9,S),WN=[2.9,2.0,-4.3],N=80,mist=K.clouds(N,1,0,0,1,.5).map((m,i)=>{m.renderOrder=5;m.material.depthTest=false;return[m,-5.6+R()*11.2,.5+R()*4.2,-3.8+R()*8.2,3.4+R()*2.6,R(),R()*6.28]});
  // 흩어진 잔 물방울
  const ND=420,dm=new T.MeshStandardMaterial({color:0x7cc6ff,roughness:.1,emissive:0x2f8ae8,emissiveIntensity:.6}),dr=K.inst(new T.SphereGeometry(1,10,8),dm,ND,()=>{}),dp=[...Array(ND)].map(()=>[-5.4+R()*10.8,.6+R()*4.1,-3.6+R()*7.6,R(),.035+R()*.025,R()*6.28]),ob=new T.Object3D();dr.castShadow=false;
  // 꼬마 코끼리
  const el=K.add(ELE(T,1),eleM(K));el.scale.setScalar(.25);
  // 돋보기: 굵은 머리카락과 구름 방울
  const mg=K.grp(0,0,0);{const rg=K.add(new T.TorusGeometry(1.55,.15,14,56),K.std(0xf4bd3c,.3,{metalness:.35,emissive:0x7a5208,emissiveIntensity:.5}),0,0,0,mg);const gl=new T.Mesh(new T.CircleGeometry(1.5,48),new T.MeshBasicMaterial({color:0xf4fbff}));gl.position.z=-.12;mg.add(gl);const h=K.cyl(.17,.22,1.9,wood,0,0,0,mg,18);h.geometry.translate(0,-.95-1.7,0);h.position.set(0,0,0);h.rotation.z=.75;
    const hr=K.add(new T.CylinderGeometry(.4,.4,2.72,26,14),K.std(0x4a3a34,.4,{emissive:0x2a1c16,emissiveIntensity:.5}),-.42,0,.1,mg);hr.rotation.z=.12;hr.scale.z=.3;for(let i=0;i<9;i++){const q=K.box(.8,.025,.02,0x6a5044,-.42+.17-i*.043,-1.2+i*.3,.235,mg);q.rotation.z=.12+(i%2?.12:-.1);q.castShadow=false}}
  const bd=[[.55,.3],[.95,-.45],[.45,-.75]].map(([x,y])=>{const q=K.add(new T.SphereGeometry(.1,18,14),new T.MeshStandardMaterial({color:0x49a8f0,roughness:.1,emissive:0x1f78d8,emissiveIntensity:.6}),x,y,.12,mg);q.scale.z=.5;return q});
  // 빨간 공과 창밖의 구름
  const ball=K.add(new T.SphereGeometry(.34,22,16),K.std(0xe8352a,.4,{emissive:0x7a0c06,emissiveIntensity:.4}));
  const out=CLOUD(K,26,17,S);out.position.set(6,12,-52);const oh=K.hills(10,60,90,10,20,0x7fae78);
  const cam=[[0,2.2,3.0,3.6,2.7,2.5,-4.4],[L(0)+2.2,1.2,3.3,7.4,1.6,2.3,-2.6],[X(0)-.3,0,3.5,9.6,0,2.0,-.6],[L(1)+2.4,-.6,4.3,8.6,0,1.35,.6],[X(1),0,4.5,8.4,0,1.55,.6],[A,0,4.4,8.2,0,1.6,.7],[A+1.8,-.6,3.9,6.6,-.7,1.2,1.2],[L(2),-.9,3.5,5.7,-.8,1.05,1.2],[X(2),-.7,3.3,5.6,-.7,1.1,1.2],[L(3)+1.4,-.4,3.4,6.0,-.45,1.35,1.0],[L(3)+4.2,0,3.4,9.4,0,2.2,-.4],[X(3),.4,3.3,9.6,0,2.2,-.4],[L(4)+.8,.3,3.0,8.7,.1,2.25,1],[X(4),-.2,2.9,8.3,.1,2.2,1],[L(5)+.8,.6,2.9,9.4,.2,2.0,-.4],[X(5),1.4,3.0,9.0,.6,2.0,-.6],[L(6)+2.4,.8,3.6,9.4,1.2,3.4,-4],[L(6)+4.6,1.2,5.6,9.2,2.6,7.2,-10],[DUR,1.6,6.6,7.6,3.4,9.6,-10]];
  return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),t<L(5)?46:46);st.up(t);K.hud('','',0);K.note('',0);
    // 들어온다, 찬다, 빨려 들어간다
    const inn=sm(-1.0,L(0)+2.4,t),gone=sm(L(0)+3.4,L(0)+5.2,t),cy=mix(WN[1],2.1,inn),sq=1-.45*Math.sin(Math.PI*sm(-.4,1.4,t));cl.visible=gone<.99;cl.up(t*1.6);cl.position.set(mix(WN[0],.2,inn),cy,mix(-6.2,.2,inn));cl.scale.set(sq*(1+.8*gone),(2-sq)*(1+.4*gone),1+.8*gone);cl.m.transparent=true;cl.m.opacity=1-gone;
    const SX=sp.position.x-.75,SY=TY+.5,SZ=sp.position.z;
    mist.forEach(([m,x,y,z,s,r,p])=>{const a=L(0)+1.8+r*2.6,k=sm(a,a+1.6,t),b=A+r*1.1,q=clamp((t-b)/1.15),e=q*q,an=p+q*7,rd=(1-e);m.visible=k>.01&&q<1;const tx=SX+(x-SX)*rd*Math.cos(q*2.4)-(z-SZ)*rd*Math.sin(q*2.4),tz=SZ+(z-SZ)*rd*Math.cos(q*2.4)+(x-SX)*rd*Math.sin(q*2.4);m.position.set(mix(1.5,tx,k)+.25*Math.sin(t*.5+p),mix(2.4,mix(y,SY,e),k),mix(-1,tz,k));const g=s*(.4+.6*k)*mix(1,.12,e);m.scale.set(g,g*.75,1);m.material.opacity=k*mix(.4*(1-.62*sm(L(1)+3,L(1)+4.6,t)),.75,e)});
    // 숟갈, 주전자, 대야가 톡톡
    const Q=[[sp,L(1)+4.4],[kt,L(1)+5.6],[bn,L(1)+6.9]];Q.forEach(([g,b],i)=>{const k=back(b,b+.5,t)*(i?1-sm(A+1.5,A+2.0,t):1-sm(L(5)-.3,L(5)+.2,t));g.visible=k>.01;g.scale.setScalar(Math.max(.01,k)*[1.0,1,.68][i])});
    const wf=sm(A+.5,A+2.1,t)*(1-sm(L(3)+2.4,L(3)+3.6,t));wt.visible=wf>.02;wt.scale.set(.76*(.6+.4*wf),.02+.13*wf,.53*(.6+.4*wf));wt.position.y=.16+.17*wf+.008*Math.sin(t*9);
    // 꼬마 코끼리가 숟갈을 들여다본다
    const ek=back(L(3)+.2,L(3)+.8,t)*(1-sm(L(4)-.2,L(4)+.2,t));el.visible=ek>.01;el.scale.setScalar(.25*Math.max(.01,ek));el.position.set(.55,TY+.02+.16*Math.abs(Math.sin((t-L(3))*4))*sm(L(3)+.7,L(3)+1,t),1.0);el.rotation.set(0,Math.PI+.25,.12*Math.sin(t*3));
    // 물이 잔 방울로 흩어져 온 방에 뜬다. 아주 천천히 내려온다
    const f0=L(3)+2.6,sink=.055*(clamp((t-L(5))/1)*.5+Math.max(0,Math.min(t,X(5))-L(5)-1)),jg=sm(L(6)+2.6,L(6)+3.4,t),up=.16*jg*Math.abs(Math.sin(t*3.2));dr.visible=t>f0;const near=t>L(4)-.3&&t<X(4)+.5;
    dp.forEach((e,i)=>{const a=f0+e[3]*1.1,k=1-Math.pow(1-clamp((t-a)/1.5),3),s=k<=0||near&&e[2]>-.5&&Math.abs(e[0])<2.6?.0001:e[4]*(.5+.5*k);ob.position.set(mix(SX,e[0],k)+.05*Math.sin(t*.7+e[5]),mix(TY+.45,e[1],k)+Math.sin(k*Math.PI)*.6-sink*3+up,mix(SZ,e[2],k));ob.scale.setScalar(s);ob.updateMatrix();dr.setMatrixAt(i,ob.matrix)});dr.instanceMatrix.needsUpdate=true;
    const mk=back(L(4)+.05,L(4)+.7,t)*(1-sm(L(5)-.4,L(5)+.1,t));mg.visible=mk>.01;mg.scale.setScalar(Math.max(.01,mk)*1.05);mg.position.set(.1+.06*Math.sin(t*1.2),2.75+.05*Math.sin(t*1.7),2.6);mg.rotation.y=.12*Math.sin(t*.9);bd.forEach((q,i)=>{q.position.y=[.3,-.45,-.75][i]+.06*Math.sin(t*2+i*2);q.scale.setScalar(1+.12*Math.sin(t*4+i)*sm(L(4)+1,L(4)+1.4,t))});
    K.lab('h','머리카락',-.62,4.35,2.6,sm(L(4)+.9,L(4)+1.2,t)*(1-sm(X(4)+.2,X(4)+.5,t)));K.lab('d','구름 방울',1.0,3.42,2.7,sm(L(4)+1.7,L(4)+2,t)*(1-sm(X(4)+.2,X(4)+.5,t)));
    // 공은 통, 방울은 그대로
    const bt=(t-L(5)-1.0)%2.4,bo=t>L(5)+.3&&t<X(5)+.9;ball.visible=bo;const by=bt<0?4.6:bt<.55?4.6-3.08*(bt/.55)**2:1.52+1.1*Math.exp(-1.6*(bt-.55))*Math.abs(Math.sin((bt-.55)*5.6));ball.position.set(.6,by,1.6);
    out.up(t);out.position.set(6+Math.sin(t*.3)*1.5,mix(-12,11.5,sm(L(6)-.5,L(6)+1.5,t)),-52);
    K.ask(['한 숟갈','한 주전자','한 대야'],sm(L(1)+3.6,L(1)+4.3,t)*(1-sm(X(2)-.4,X(2)+.1,t)),t>A+2.0?0:-1);K.timer(1-(t-X(1))/3.3,t>X(1)?1:0)}}
export const cues=(L,X,DUR)=>{const A=X(1)+3.35;return[[0,'whoosh',.22,2.6,180,700],[0,'wind',.05,DUR,360,.8,1],[.9,'pop',.18,300],[L(0)+3.4,'whoosh',.14,2,300,800],[L(1)+4.5,'pop',.26,620],[L(1)+5.7,'pop',.26,520],[L(1)+7,'pop',.26,420],...[0,1,2,3,4,5].map(i=>[X(1)+.2+i*.52,'tick',.2]),[A,'whoosh',.34,2,900,200],[A+.6,'rise',.2,1.4,240,900],[A+2.05,'drip',.4,900],[A+2.2,'bell',.3,880,2.2],[L(2)+.3,'drip',.3,1100],[L(3)+.35,'pop',.2,360],[L(3)+2.7,'rise',.16,1.2,500,1200],...[0,1,2,3,4].map(i=>[L(3)+3+i*.28,'drip',.14,900+i*120]),[L(4)+.2,'pop',.22,560],[L(4)+1.8,'bell',.14,1174,1],[L(5)+1.55,'thud',.26,170,.25],[L(5)+2.2,'thud',.14,190,.2],[L(5)+3.95,'thud',.26,170,.25],[L(6)+2.8,'bell',.12,523,1.6],[L(6)+3.4,'whoosh',.1,2.4,260,600]]};
