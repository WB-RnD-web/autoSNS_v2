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
  const st=K.stage('village',{sky:[[0,'gold'],[1.5,'day',9]],open:44,ext:95,far:3200});
  // 우리 집과 마당
  const home=K.house({x:-30,z:-10,ry:.0,w:15,d:10,h:4.2,rh:4.2,roof:0x3f5f8a,wall:0xfaf3e2,chim:false});K.box(2.5,3.2,.4,0x7a4a2c,0,0,5,home);K.box(5,.5,2.2,0xb9b2a4,-30,0,-4.2);
  K.jars(6,i=>[-43+(i%3)*2,-13-(i/3|0)*2,1]);K.round(3,i=>[[-46,-20,8],[-14,-24,7],[36,-26,8]][i],[0x6aa84f]);
  // 학교와 장터
  const sc=K.grp(26,0,-32);K.box(26,8,8,0xf0e6d0,0,0,0,sc);K.box(28,1,10,0x8a4a3a,0,8,0,sc);K.box(5,4,9,0xf0e6d0,0,9,0,sc);K.box(6,.8,10,0x8a4a3a,0,13,0,sc);for(let i=0;i<8;i++)for(const y of[1.5,5])if(Math.abs(i-3.5)>.6||y>3)K.box(1.9,1.8,.3,0x7fa9c4,-11+i*3.15,y,4,sc);K.cyl(1.2,1.2,.3,0xffffff,0,10.4,4.4,sc,20).rotation.x=Math.PI/2;
  [[-4,-30,0xd8452f],[3,-33,0x2d6fc4],[-11,-33,0xe0a21c]].forEach(([x,z,c])=>{const g=K.grp(x,0,z);for(const a of[-2.2,2.2])for(const b of[-1.6,1.6])K.box(.2,3.6,.2,0x7a5a3a,a,0,b,g);const r=K.box(5.6,.3,4.4,c,0,3.6,0,g);r.rotation.x=.16;K.box(4.6,1.2,2.6,0xb98a56,0,0,0,g);for(let i=0;i<9;i++)K.add(new T.SphereGeometry(.42,10,8),K.std([0xe0572f,0xf0b429,0x6aa84f][i%3],.6),-1.7+(i%5)*.85,1.5,i<5?-.5:.5,g)});
  // 땅에 있던 구불구불한 길 다섯 가닥
  const G=[[[-30,.3,-3],[-18,.3,4],[-2,.3,-6],[12,.3,-14],[24,.3,-26]],[[-28,.3,-2],[-14,.3,-10],[-16,.3,-20],[-6,.3,-27]],[[-34,.3,-2],[-44,.3,6],[-34,.3,16],[-14,.3,18],[2,.3,12]],[[-26,.3,0],[-8,.3,10],[14,.3,4],[30,.3,10],[44,.3,-2]],[[24,.3,-24],[38,.3,-18],[30,.3,-6],[12,.3,-4],[-4,.3,2]]].map(p=>curve(K,p));
  const cols=[0xffc21f,0xff9f2a,0xffd84a,0xffae1a,0xffcf3a];
  const N=G.length,LX=u=>{const x=mix(-62,62,u);return[x,24+5*Math.sin(u*3.1),-4-8*u]};
  const rb=G.map((_,i)=>ribbon(K,70,4.4,cols[i])),pr=G.map(()=>prints(K,34,.95));
  const T0=[.15,1.5,2.6,L(1)+.2,L(1)+2.2];                                  // 가닥마다 땅에서 벗겨지는 때
  // 하루치 길(집 앞에서 옆으로 곧게)
  const A=-30,B=30,Z=8,day=u=>[mix(A,B,u),.3,Z+1.2*Math.sin(u*6)];
  const road=ribbon(K,90,4.6,0xffc21f),rp=prints(K,60,1.05);
  const more=ribbon(K,60,3,0xff8fb0,{e:.25}),mf=u=>[mix(A,58,u),.3,Z-7];
  const far=curve(K,[[30,.3,8],[46,.6,4],[62,5,-24],[58,16,-80],[18,34,-170],[-40,64,-310],[10,110,-520],[120,190,-900],[60,300,-1500]]),fr=ribbon(K,170,4.6,0xffc21f),fp=prints(K,200,1.2);
  const sh=shoes(K,'blue',2.3);
  // 전화기와 사람들
  const ph=K.grp(-12,0,-2);K.rbox(9,18,1,.9,0x20242e,0,0,0,ph);K.rbox(8,16.4,.3,.5,new T.MeshBasicMaterial({color:0xeaf4ff}),0,.8,.5,ph);const scr=K.grp(0,9,.72,ph);
  const fsh=prints(K,8,1.05,0x2f6fd0,ph);fsh.rotation.x=Math.PI/2;fsh.position.set(0,9,.75);
  const cr=K.crowd(260,i=>{const c=i%26,r=i/26|0;return[-40+c*3.3+(r%2)*1.6,-9-r*3.1,1.25]});
  const sg=K.grp(B+3.5,0,Z-4.4);K.box(.8,6.4,.8,0x7a5230,0,0,0,sg);const pl=K.box(9,3.6,.6,0xa9713c,0,5,0,sg);const tx=K.sign('십 리',8.6,3.2,'#a9713c','#fff8e0');tx.position.set(0,6.8,.36);sg.add(tx);
  const cam=[[0,-22,7,32,-6,8,2],[2.4,-14,15,48,-2,13,-6],[L(1),0,17,62,0,15,-8],[X(1)+.3,8,19,70,0,17,-10],[L(2)+1,-26,13,42,-22,5,2],[L(3)+.4,-22,11,46,-15,7,-4],[X(3),-10,19,54,-8,6,-8],[L(4)+.5,-14,8,30,-14,4,6],[X(4)-.6,10,9,32,14,4,6],[L(5)+.6,-34,17,30,8,2,-1],[X(5)-.6,-26,20,34,14,1,-1],[L(6)+.9,21,6.4,22,25.4,1.2,8],[L(6)+3,22,6.6,23,26,1.6,8],[X(6)+.6,24,12,40,26,4,3],[L(7)+1.4,-6,70,74,2,-3,-6],[L(8)+1,-10,34,78,14,2,-20],[L(8)+4,-2,46,104,14,5,-90],[DUR,-6,62,126,20,4,-200]];
  return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),46);st.up(t);K.note('',0);
    const dn=sm(L(2)-.8,L(2)+.9,t);                                         // 하늘에서 내려와 하루치 길이 된다
    G.forEach((g,i)=>{const f=u=>{const k=sm(T0[i]+u*.9,T0[i]+1.7+u*.9,t),a=g(u),b=LX((i+u)/N),e=Math.sin(k*3.14159);const q=[mix(a[0],b[0],k)+e*6*Math.sin(u*9+i),mix(a[1],b[1],k)+e*8+k*1.2*Math.sin(t*1.6+(i+u)*2.2),mix(a[2],b[2],k)+e*5*Math.cos(u*7)];if(dn>0){const d=day(clamp((i+u)/N));return[mix(q[0],d[0],dn),mix(q[1],d[1],dn),mix(q[2],d[2],dn)]}return q};
      const on=t<L(2)+1;rb[i].visible=pr[i].visible=on;if(on){rb[i].set(f,0,1,4.4,u=>1.15*sm(T0[i]+u*.9,T0[i]+1.7+u*.9,t)*(1-dn));pr[i].visible=t<T0[i]+3.2;if(pr[i].visible)pr[i].set(f,0,1,.24,.9)}});
    // 신발이 하루치를 걷는다
    const wk=sm(L(4)-.2,X(4)+.3,t)*.94,u=wk+ (t>L(8)?0:0);road.visible=t>L(2)+.95;if(road.visible)road.set(day);rp.visible=t>L(4)-.3;if(rp.visible)rp.set(day,0,wk,.23,1.15);
    const go=sm(L(8)+2.6,DUR+3,t),p=go>0?far(go*.55):day(wk),k=back(L(2)+.8,L(2)+1.5,t);sh.visible=k>.01;sh.scale.setScalar(2.3*Math.max(.01,k));
    sh.position.set(p[0],p[1]+.2+(t<L(4)?.35*Math.abs(Math.sin(t*3)):0),p[2]);sh.rotation.y=go>0?head(far,go*.55):0;sh.walk(go>0?60+go*230:wk*60);
    // 전화기, 무리
    const h=back(L(3)+.6,L(3)+1.5,t)*(1-sm(L(4)-.4,L(4)+.3,t));ph.visible=h>.01;ph.scale.setScalar(Math.max(.01,h));ph.rotation.y=.18*Math.sin(t*1.1);
    const mv=(t*.55)%1;fsh.set(v=>[0,0,mix(6.5,-6.5,(v+mv)%1)],0,1,0,1.3);
    const cw=sm(L(3)+1.6,L(3)+2.6,t)*(1-sm(L(4)-.4,L(4)+.4,t));cr.m.forEach(m=>{m.visible=cw>.01;m.position.y=(cw-1)*4});if(cw>.01)cr.hop(t,.7);
    // 더 많이 나온 조사: 분홍 길이 더 멀리 갔다가 접힌다
    const mo=sm(L(5)+.3,L(5)+1.7,t)*(1-sm(X(5)-1.5,X(5)-.2,t));more.set(mf,0,mo);
    const sk=back(L(6)+2.9,L(6)+3.6,t)*(1-sm(L(8)+1,L(8)+2,t));sg.visible=sk>.01;sg.scale.setScalar(Math.max(.01,sk));
    const e=sm(L(8)+1.6,DUR+.5,t);fr.set(far,0,e);fp.visible=e>0;if(e>0)fp.set(far,0,e,.23,1.15);
    const ha=sm(L(4)-.3,L(4)+.2,t)*(1-sm(L(8)+.4,L(8)+.9,t)),km=t>L(6);K.hud(km?'3.7km':Math.round(wk/.94*5700).toLocaleString('ko-KR')+'걸음',km?'한 걸음 65cm로 쳐서':'하루에 걷는 만큼',ha);
    K.lab('a','집',-30,10.4,-10,sm(.6,1,t)*(1-sm(L(1)-.6,L(1)-.2,t)));K.lab('w','한 걸음 65cm',26.4,3.6,10.6,sm(L(6)+.7,L(6)+1,t)*(1-sm(L(6)+2.6,L(6)+3,t)));K.lab('m','더 많이 나온 조사',44,4,Z-7,sm(L(5)+1.2,L(5)+1.6,t)*(1-sm(X(5)-1.6,X(5)-1.2,t)));}}
export const cues=(L,X,DUR)=>[[0,'wind',.05,DUR,420,.6,1],[.15,'whoosh',.3,1.8,200,1300],[1.5,'whoosh',.22,1.6,240,1500],[2.6,'whoosh',.2,1.6,260,1600],[L(1)+.2,'whoosh',.18,1.6,240,1500],[L(1)+2.2,'whoosh',.18,1.6,260,1700],[L(1)+4.6,'bell',.2,784,1.4],[L(2)+.6,'thud',.25,90,.4],[L(2)+.9,'pop',.25,420],[L(3)+.7,'pop',.28,360],[L(3)+1.7,'rise',.1,1.2,200,500],...[...Array(13)].map((_,i)=>[L(4)+.1+i*.32,'thud',.13,150+(i%2)*30,.12]),[L(5)+.4,'whoosh',.14,1.3,300,1500],[L(6)+.7,'tick',.3],[L(6)+3,'pop',.28,500],[L(7)+.4,'sad',.1],...[...Array(16)].map((_,i)=>[L(8)+2+i*.42,'pop',.13,300+i*34]),[L(8)+1.6,'rise',.12,6,120,620]];
