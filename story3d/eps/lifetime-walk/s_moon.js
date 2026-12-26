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
export default function(K,L,X,DUR){const {T,R,S,C}=K;const st=K.stage('space',{ext:60});
  const COL=[0xff6f8f,0x4f9bff,0xffc21f,0x35c79a,0xb07af0];
  const mt=K.tex(1024,512,(x,w,h)=>{x.fillStyle='#d9d6cf';x.fillRect(0,0,w,h);for(let i=0;i<60;i++){x.globalAlpha=.10;x.fillStyle='#8f8d88';x.beginPath();x.ellipse(R()*w,h*.15+R()*h*.7,20+R()*80,14+R()*40,R()*3,0,7);x.fill()}for(let i=0;i<240;i++){const a=R()*w,b=R()*h,q=2+R()*R()*17;x.globalAlpha=.35;x.fillStyle='#a9a69f';x.beginPath();x.arc(a,b,q,0,7);x.fill();x.globalAlpha=.5;x.strokeStyle='#f5f3ec';x.lineWidth=q*.16;x.beginPath();x.arc(a+q*.08,b+q*.08,q,0,7);x.stroke()}});
  const moonM=e=>new T.MeshStandardMaterial({map:mt,roughness:1,emissive:0xffffff,emissiveMap:mt,emissiveIntensity:e});
  // ── 땅에서 하늘까지 ──
  const A=K.grp();{const g=K.ground(1500,['#2f4a4a','#39555a','#2a4244'],60,'#33504f');S.remove(g);A.add(g)}K.hills(22,420,900,60,190,0x2b3f5c,A);K.pine(90,i=>{const a=R()*6.28,d=46+R()*190;return[Math.cos(a)*d,-Math.abs(Math.sin(a)*d)-10,8+R()*9]},0x2f5a52,A);
  for(let i=0;i<9;i++){const h=K.house({x:-78+i*19+R()*6,z:-52-(i*17%40),w:10,d:8,h:4.4,rh:3.4,roof:[0x3f5f8a,0x8a4434,0x4a6a4a][i%3],chim:false},A);h.wm.emissiveIntensity=1.6;K.glow(0xffc870,9,h.position.x,3,h.position.z+5,A,.35)}
  const mA=K.add(new T.SphereGeometry(20,40,28),moonM(.75),62,104,-240,A);mA.castShadow=false;const mAg=K.glow(0xfff0c8,130,62,104,-246,A,.6);
  const ppl=COL.map((c,i)=>{const g=K.grp(-13+i*6.5,0,i%2?-1.5:.5,A);g.d=K.doll({color:c,k:2.3,hat:i%2?0x3a3f4a:null},g);return g});
  const g0=K.globe(1.9,{hl:{'South Korea':'#ff5a3c'}},A);g0.face(20,120);A.remove(g0);
  const tor=new T.TorusGeometry(2.55,.17,10,48);const gl=ppl.map((p,i)=>{const q=K.grp(p.position.x,6.6,p.position.z,A),e=g0.clone();q.add(e);q.e=e;for(const s of[-1,1]){const m=K.add(tor,new T.MeshBasicMaterial({color:COL[i],toneMapped:false}),0,s*.32,0,q);m.rotation.x=Math.PI/2}q.rotation.set(.42,0,-.35);return q});
  const lt=new T.PointLight(0xffd9a0,500,70,1.6);lt.position.set(0,13,14);A.add(lt);
  const f=curve(K,[[-34,1.7,-7],[-14,1.7,-8],[6,1.8,-8],[22,4,-9],[31,18,-16],[22,42,-34],[-4,74,-46],[-20,112,-44],[-4,152,-54],[20,196,-70],[14,246,-92],[-12,300,-100],[4,370,-120],[40,470,-190]]);
  const rb=COL.map(c=>ribbon(K,90,5,c,{p:A,h:.4,e:.6,face:true}));
  const cl=K.clouds(34,190,196,34,170,.9,A);cl.forEach(c=>c.material.color.setHex(0xa9bbe6));const pl=K.plane({len:26,color:0xe8eef8,y:0},A);const pg=[K.glow(0xff4a3a,7,0,0,0,A,0),K.glow(0xfff2c0,9,0,0,0,A,0)];
  // ── 우주 ──
  const B=K.grp(),E0=[-62,-34,-26],M0=[62,20,-34],ER=15,MR=14;
  const ea=K.globe(ER,{hl:{'South Korea':'#ff5a3c'}},B);ea.position.set(...E0);
  const mo=K.add(new T.SphereGeometry(MR,64,48),moonM(.32),...M0,B);const mgw=K.glow(0xfff4d6,54,...M0,B,.35);
  const arcs=[];for(let i=0;i<=26;i++){const a=2.2-i/26*4.1;arcs.push([M0[0]+Math.cos(a)*(MR+.8),M0[1]+Math.sin(a)*(MR+.8),M0[2]+4.4+i*.05])}
  const f2=curve(K,[[-55,-21,-19],[-44,-6,-10],[-22,10,2],[4,28,4],[28,37,-6],[43,38.6,-17],[50.5,35.6,-25],[M0[0]-8.6,M0[1]+11.9,M0[2]+4.2]]),f3=curve(K,arcs.map(q=>[q[0],q[1],q[2]-.2]));
  const seg=(fn,a,b,c,w)=>K.route([...Array(25)].map((_,i)=>fn(a+(b-a)*i/24)),{color:c,w},B);
  const CT=.9608;const r2=COL.map((c,i)=>{const a=i*.2/CT,b=Math.min(1,(i+1)*.2/CT);return seg(f2,a,b,c,.62)}),r3=seg(f3,0,.62,COL[4],.62);
  // 달 위에 선 다섯
  const mp=COL.map((c,i)=>{const a=Math.PI/2+(i-2)*-.155,g=K.grp(M0[0]+Math.cos(a)*MR,M0[1]+Math.sin(a)*MR,M0[2]+1.4,B);g.rotation.z=a-Math.PI/2;g.d=K.doll({color:c,k:1.15,hat:i%2?0x3a3f4a:null},g);g.s=shoes(K,'blue',.42,g);return g});
  // 마지막: 달 땅에서 본 지구
  const Q=K.grp();{const G=new T.PlaneGeometry(260,200,110,90);G.rotateX(-Math.PI/2);const P=G.attributes.position,cr=[...Array(46)].map(()=>[(R()-.5)*220,(R()-.5)*160-20,2+R()*9]);for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i);let y=1.1*Math.sin(x*.07)*Math.cos(z*.06)-(x*x+z*z)*.0011;for(const [a,b,r] of cr){const d=Math.hypot(x-a,z-b)/r;if(d<1.35&&Math.hypot(a,b-4)>r+9)y+=d<1?(d*d-1)*r*.22+.5:.5*(1.35-d)/.35}P.setY(i,y)}G.computeVertexNormals();const m=new T.Mesh(G,K.std(0xcfccc4,1,{emissive:0x2c2f38}));m.receiveShadow=true;Q.add(m)}
  const eb=K.globe(17,{hl:{'South Korea':'#ff5a3c'}},Q);eb.position.set(26,31,-120);const qp=COL.map((c,i)=>{const g=K.grp(-9+i*4.5,1,i%2?-1.6:.2,Q);g.d=K.doll({color:c,k:2,hat:i%2?0x3a3f4a:null},g);return g});
  const f4=curve(K,[[-34,.6,8],[-14,1.1,6],[4,1.3,4.6],[22,1,2],[34,2,-10],[30,9,-34],[8,18,-60],[4,28,-88],[20,33,-106]]),r4=COL.map(c=>ribbon(K,60,2.6,c,{p:Q,h:.25,e:.6}));
  const c1=L(4)-.25,c2=L(7)-.3;
  const cA=[[0,1,4.4,25,2,5.4,0],[X(0),-2,5,22,1,5.6,0],[L(1)+2,-5,7,27,-1,5,0],[L(1)+4.6,5,7.5,28,1,4.6,0],[X(1)+.4,0,8,33,1,4.8,0],[L(2)+1.4,0,10,46,4,9,-10],[X(2),2,40,72,8,62,-40],[L(3)-.3,6,150,60,4,176,-50],[L(3)+1.4,12,246,56,2,240,-70],[X(3),18,262,50,4,250,-80],[c1,22,276,46,6,268,-90]];
  const cB=[[c1,-28,-14,34,-56,-28,-22],[L(4)+2,-12,2,62,-40,-14,-18],[X(4),18,20,84,-14,2,-20],[L(5)-.6,40,24,62,34,18,-30],[L(5)+1.2,60,29,17,60,27.5,-34],[X(5)+.6,66,33,12,61,28.5,-34],[L(6)+.4,30,26,72,26,6,-30],[L(6)+3,6,12,132,2,-10,-30],[c2,2,8,124,4,-10,-30]];
  const cC=[[c2,-10,5,26,0,6,-8],[DUR,8,7.5,31,4,5.6,-10]];
  return t=>{const a=t<c1,q=t>=c2,b=!a&&!q;A.visible=a;B.visible=b;Q.visible=q;K.sky.visible=a;const c=path(a?cA:b?cB:cC,t);K.cam(c.slice(0,3),c.slice(3,6),46);K.note('',0);
    if(a){st.up(t);K.env('night','night',0,700,2600,90,0,0,0);K.hemi.intensity=1.7;K.sun.intensity=1.1;K.sky.visible=true}else{st.up(t);K.hemi.intensity=.75;K.sun.intensity=2.9;K.sun.position.set(50,60,90);if(q){K.sun.position.set(-60,70,50);K.hemi.intensity=.6}}
    // 땅
    const pr=t<L(3)?mix(0,.62,sm(L(2)+.2,L(3)+.6,t)):mix(sm(L(2)+.2,L(3)+.6,L(3))*.62,1,sm(L(3)-.6,c1+.6,t));
    if(a){rb.forEach((m,i)=>{const e=clamp(pr*1.02,0,1);m.set(f,i*.2,Math.min(e,(i+1)*.2+.002),3.2+2.6*sm(.1,.4,i*.2+.1))});
      ppl.forEach((g,i)=>{const k=back(L(1)+3.4+i*.35,L(1)+4.1+i*.35,t),h=t<L(1)+3?.12*Math.abs(Math.sin(t*3+i)):.55*Math.abs(Math.sin(t*5+i*1.3));const on=i==2?back(.1,.9,t):k;g.visible=on>.01;g.scale.setScalar(Math.max(.01,on));g.position.y=h;const z=(i==2?back(L(1)+.5,L(1)+1.3,t):back(L(1)+4+i*.35,L(1)+4.8+i*.35,t))*(1-sm(L(2)+.4+i*.25,L(2)+1.2+i*.25,t));gl[i].visible=z>.01;gl[i].scale.setScalar(Math.max(.01,z*(i==2?mix(1.7,1,sm(L(1)+3.2,L(1)+4,t)):1)));gl[i].position.y=6.9+h*.4+(i==2?1.3*(1-sm(L(1)+3.2,L(1)+4,t)):0);gl[i].e.rotation.y=t*.7+i});
      const px=mix(-62,66,clamp((t-L(3)-.4)/(c1+.4-L(3)-.4)));const py=240+11*clamp((t-L(3)-1.4)/4);pl.position.set(px,py,-14);pl.visible=t>L(3)-.2;pg[0].position.set(px,py+1,3);pg[1].position.set(px+17,py,-13);pg.forEach((m,i)=>m.material.opacity=pl.visible?(i?.8:.5+.5*Math.sin(t*8)):0);cl.forEach((m,i)=>m.material.opacity=.9);mA.rotation.y=.4;{const e=C.position;mA.position.set(e.x+66,e.y+82,e.z-250);mAg.position.set(e.x+66,e.y+82,e.z-256)}}
    // 우주
    const p2=t<L(5)?mix(.15,1,sm(c1-.8,L(5)+.3,t)):1;if(b){r2.forEach((m,i)=>{const s=i*.2/CT,e=Math.min(1,(i+1)*.2/CT);m.set((p2-s)/(e-s))});r3.set(sm(L(6)+2.6,X(6)-.3,t));ea.face(24,mix(118,170,sm(c1,c2,t)));mo.rotation.y=.3+t*.01;
      mp.forEach((g,i)=>{const k=back(L(5)+.5+i*.22,L(5)+1.1+i*.22,t);g.visible=k>.01;g.scale.setScalar(Math.max(.01,k)*1.25);const h=.7*Math.abs(Math.sin(t*3+i));g.d.position.y=.25+h;g.s.position.y=h;g.s.walk(t*1.2+i)})}
    if(q){r4.forEach((m,i)=>m.set(f4,i*.2,(i+1)*.2+.002));eb.face(28,125+(t-c2)*3);qp.forEach((g,i)=>g.position.y=1+1.6*Math.abs(Math.sin((t-c2)*2.1+i*.9)))}
    const km=t<L(2)?80000:a?Math.max(1000,pr*66000):t<L(5)+.3?p2*384400:mix(384400,400000,sm(L(6)+2.6,X(6)-.3,t));
    K.hud((Math.round(km/100)*100).toLocaleString('ko-KR')+'km',t<L(2)?'환갑까지 한 사람':'다섯 사람이 걸은 길',(sm(L(1)+1,L(1)+1.4,t)*(1-sm(L(2)-.3,L(2),t))+sm(L(2)+.5,L(2)+.9,t))*(1-sm(c2-.5,c2-.2,t)));
    const lb=sm(L(6)+1.4,L(6)+1.8,t)*(1-sm(c2-.5,c2-.2,t));K.lab('e','지구',E0[0],E0[1]+ER+2,E0[2],b?Math.max(lb,sm(c1+.6,c1+1,t)*(1-sm(X(4)-.4,X(4),t))):0);K.lab('m','달',M0[0]+3,M0[1]+MR+6,M0[2],b?lb:0)}}
export const cues=(L,X,DUR)=>[[0,'wind',.06,L(4),240,.8,1],[.2,'pop',.2,400],[L(1)+.5,'pop',.25,520],...[...Array(4)].map((_,i)=>[L(1)+3.5+[0,1,3,4][i]*.35,'pop',.22,420+i*70]),[L(2)+.2,'whoosh',.24,3.4,150,900],[L(2)+1,'rise',.14,5.5,130,520],[L(3)+.4,'whoosh',.14,2,200,1000],[L(3)+2,'wind',.08,3,150,.6,1],[L(4),'rise',.12,5.4,180,700],[L(5)+.3,'thud',.32,80,.6],[L(5)+.5,'bell',.28,880,2.2],...[...Array(5)].map((_,i)=>[L(5)+.6+i*.22,'pop',.18,440+i*70]),[L(6)+2.7,'whoosh',.14,3.4,220,900],[X(6)-.3,'bell',.2,1046,1.6],...[...Array(6)].map((_,i)=>[L(7)+.4+i*.75,'thud',.08,130+(i%2)*30,.16])];
