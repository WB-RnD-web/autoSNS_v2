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
  // ── 앞쪽: 우리나라 지도 ──
  const M=K.grp(),W=C2=>C2;const m=K.map({lon:[123.6,132.4],lat:[33.4,39.6],w:80,hl:{'South Korea':0xc9e08c},land:0xb9c2a4,sea:0x3a8fd0},M);
  const at=(la,lo,y=1.85)=>{const p=m.at(la,lo,y);return[p[0],y,p[2]]};
  const CT={seoul:[37.55,126.98],suwon:[37.24,127.02],cheonan:[36.80,127.13],dj:[36.33,127.42],chu:[36.21,127.99],dg:[35.87,128.58],gj:[35.80,129.15],busan:[35.19,129.05]};
  const f=curve(K,Object.values(CT).map(q=>at(...q)));
  const uOf=n=>{const p=at(...CT[n]);let b=0,d=1e9;for(let i=0;i<=400;i++){const q=f(i/400),e=Math.hypot(q[0]-p[0],q[2]-p[2]);if(e<d){d=e;b=i/400}}return b};
  const DU=[[0,0],[10,uOf('suwon')],[24,uOf('cheonan')],[57,uOf('chu')],[114,1]];
  const u4=d=>{for(let i=1;i<DU.length;i++)if(d<=DU[i][0])return mix(DU[i-1][1],DU[i][1],(d-DU[i-1][0])/(DU[i][0]-DU[i-1][0]));return 1};
  const side=(o,y)=>u=>{const h=head(f,u,.01),p=f(u);return[p[0]+Math.sin(h)*o,p[1]+y,p[2]+Math.cos(h)*o]};
  const r1=ribbon(K,140,1.25,0xffc21f,{h:.12,p:M}),r2=ribbon(K,140,1.25,0xff9a2a,{h:.12,p:M}),r3=ribbon(K,140,1.25,0xffdf5a,{h:.12,p:M}),r4=ribbon(K,40,1.25,0xff7a3a,{h:.12,p:M});
  const f2=side(1.5,0),f3=side(-1.5,0),f4=side(3,0),pr=prints(K,90,.3,0xb46a12,M);
  // 지도 위 장난감들
  const put=(g,n,dx,dz,k)=>{const p=at(...CT[n]);g.position.set(p[0]+dx,1.8,p[2]+dz);g.scale.setScalar(k);return g};
  put(K.house({w:10,d:8,h:5,rh:4,roof:0x3f5f8a,chim:false},M),'seoul',-2.9,-1.6,.3);put(K.apt({w:20,d:9,floors:9},M),'seoul',2.6,-2.6,.09);
  {const g=K.grp(0,0,0,M);K.box(9,4,4,0xcfc6b4,0,0,0,g);K.box(2.4,2.8,4.4,0x3a3028,0,0,0,g);K.box(7,2.4,3,0xb0462f,0,4,0,g);const r=K.cyl(1.4,6,2.4,0x44525c,0,6.4,0,g,4);r.rotation.y=Math.PI/4;r.scale.z=.6;put(g,'suwon',3.1,.6,.26)}
  {const g=K.grp(0,0,0,M);for(let i=0;i<3;i++){K.box(3.4,3.2,3,[0xf0e6d0,0xe2d2b4,0xf4ead6][i],i*4-4,0,0,g);K.box(3.8,.7,3.4,[0xb0462f,0x3f7a52,0x3f5f8a][i],i*4-4,3.2,0,g)}put(g,'cheonan',-3.3,.9,.3)}
  const tall=[[37.8,128.55,3.6],[37.45,128.75,3.2],[37.1,128.85,3],[36.85,128.4,3.1],[36.62,127.8,2.8],[36.55,128.25,2.6],[35.95,127.35,2.6],[35.6,127.65,3.2],[35.33,127.75,3.6],[36.6,129.1,2.4],[36.25,129.15,2.2],[35.55,128.95,2.2]];
  tall.forEach(([a,b,h],i)=>{const p=at(a,b);const q=K.add(new T.ConeGeometry(h*.62,h,7),K.std([0x6f9c6a,0x7da876,0x5f8f62][i%3],1,{flatShading:true}),p[0],1.8+h/2,p[2],M);q.rotation.y=i;K.add(new T.ConeGeometry(h*.2,h*.32,7),K.std(0xf6fafd,.9,{flatShading:true}),p[0],1.8+h*.85,p[2],M).rotation.y=i});
  const tr=[];for(let i=0;i<90;i++){const a=34.8+R()*2.9,b=126.7+R()*2.4,p=at(a,b);let ok=1;for(let j=0;j<=40;j++){const q=f(j/40);if(Math.hypot(q[0]-p[0],q[2]-p[2])<4.6)ok=0}if(ok)tr.push([p[0],p[2],.8+R()*.6,1.75])}K.round(tr.length,i=>tr[i],[0x6aa84f,0x5a9850],M);
  const lh=put(K.lighthouse({h:16},M),'busan',2.1,1.3,.17);for(let i=0;i<4;i++)put(K.apt({w:12,d:8,floors:7+i*3},M),'busan',-3.6-(i%2)*1.5,-.6+(i>>1)*1.7,.07);
  const s1=shoes(K,'blue',1.15,M);
  const boats=[[34.7,129.8],[36.6,130.2],[36.2,125.4],[34.3,125.2]].map(([a,b],i)=>{const g=K.ship({kind:['fishing','cargo','ferry','fishing'][i],len:i%3?40:22,wake:false},M);const p=at(a,b,0);g.position.set(...p);g.scale.setScalar(i%3?.1:.16);return[g,p]});
  // ── 뒤쪽: 바다 위에 놓은 길 ──
  const n0=S.children.length,st=K.stage('sea',{sky:[[0,'day'],[L(8)-1.5,'gold',5]],coast:false,wave:.8});const G=K.grp();
  const CUT=L(5)+2.1,V=9;const PL=46,gp=3.5;
  const plG=new T.BoxGeometry(3.05,.5,8),plk=K.inst(plG,K.std(0xffc21f,.6,{emissive:0xffc21f,emissiveIntensity:.25}),PL,()=>{},G),fl=K.inst(new T.SphereGeometry(.85,12,9),K.std(0xf2653a,.5),PL*2,()=>{},G),fp=K.inst(new T.SphereGeometry(1,10,6),K.std(0xb46a12,.9),PL*2,()=>{},G),ob=new T.Object3D();
  const baby=shoes(K,'baby',2.7,G),kid=shoes(K,'gomu',3,G);
  const eq=K.grp(0,0,0,G);for(let i=0;i<24;i++){const z=-150+i*9+(i>16?14:0);K.cyl(.35,1.5,3.2,i%2?0xffffff:0xe5332a,0,.4,z,eq,12)}K.box(.7,.5,130,0xe5332a,0,.9,-84,eq);K.box(.7,.5,60,0xe5332a,0,.9,42,eq);
  const pal=K.grp(16,-.6,-30,eq);{const q=K.add(new T.SphereGeometry(13,24,10,0,6.3,0,1.2),K.std(0xf0d79a,1),0,-6,0,pal);q.scale.y=.62;for(const [x,z,h] of[[-3,0,11],[3,2,9]]){const tk=K.cyl(.35,.6,h,0x8a6238,x,0,z,pal,8);tk.rotation.z=.12;for(let i=0;i<8;i++){const a=i*.785,l=K.add(new T.ConeGeometry(1.1,6.5,4),K.std(0x3f9a4f,.9,{flatShading:true}),x-h*.12+Math.cos(a)*2.6,h-.4,z+Math.sin(a)*2.6,pal);l.scale.z=.25;l.rotation.order='YXZ';l.rotation.set(0,-a,-1.95)}}}
  const nz=K.grp(0,0,-78,G);{for(let i=0;i<12;i++){const h=9+R()*9,q=K.add(new T.SphereGeometry(1,16,9,0,6.3,0,1.57),K.std([0x7fbf5a,0x6fb04f,0x92cc6a][i%3],1),-66+i*12,-1.5,8+R()*12,nz);q.scale.set(16,h,14)}for(let i=0;i<6;i++){const h=34+((i*7)%4)*7,x=-52+i*21;K.add(new T.ConeGeometry(h*.55,h,7),K.std(0x7d8f96,1,{flatShading:true}),x,h/2-3,-26,nz);K.add(new T.ConeGeometry(h*.55*.45,h*.45,7),K.std(0xffffff,.9,{flatShading:true}),x,h*.775-2.8,-26,nz)}
    const sp=[...Array(30)].map(()=>[-60+R()*120,16+R()*8]);K.inst(new T.IcosahedronGeometry(1.5,1),K.std(0xffffff,1),30,(o,c,i)=>{o.position.set(sp[i][0],7+R()*2.5,sp[i][1]);o.scale.set(1.2,.9,.9)},nz)}
  const shp=K.ship({kind:'ferry',len:44,color:0x2f6fc4},G);
  const sea=[...S.children.slice(n0)];
  const EQ=L(8)+1.3,NZ=X(8)+.2;
  const cA=[[0,-22,17,16,-9,2,-7],[L(0)+3,-16,13,15,-7,2,-5],[X(0),-18,12,13,-7,1.6,-4],[L(1)+1.4,-13,10,14,-6.5,2.4,-3],[X(1),-10,11,17,-6.5,2.4,1],[L(2)+1.4,-6,12,23,0,1,8],[X(2)+.4,0,14,27,4,.6,10],[X(3)-.4,17,12,34,12,1,19],[L(4)+.4,14,24,44,4,-1,8],[X(4),2,44,52,2,-4,6],[L(5),9,24,48,10,0,14],[CUT,15,8,38,12.5,1.6,18]];
  const cB=[[CUT,-26,9,24,4,3,-2],[X(5),-20,7,22,8,3,-4],[L(6)+1.5,-6,6.4,19,2,3,0],[X(6),9,6,17,1,3,0],[L(7)+2,13,8,19,0,2.4,-1],[X(7),0,10,27,3,3,-4],[L(8)+1,-9,12,34,7,3,-10],[L(8)+3.2,-4,10,32,5,6,-20],[X(8),3,11,36,6,5,-30],[DUR,7,15,46,8,5,-34]];
  return t=>{const B=t>=CUT;M.visible=!B;sea.forEach(o=>o.visible=B);const c=path(B?cB:cA,t);K.cam(c.slice(0,3),c.slice(3,6),B?48:44);K.note('',0);
    if(!B){K.env('day','day',0,300,900,55,2,0,6);
      const d=t<L(1)?mix(0,4,sm(L(0)+2,L(1),t)):t<L(2)?(t<L(1)+1.2?mix(4,10,sm(L(1),L(1)+1.2,t)):mix(10,30,sm(L(1)+1.7,X(1),t))):t<L(3)?mix(30,57,sm(L(2)-.4,L(2)+1.8,t)):mix(57,114,sm(L(3)-.6,X(3)-.7,t));
      const u=u4(d);r1.set(f,0,u);pr.set(f,0,u,.15,.3);
      const y=(t-L(4))/(X(4)+.3-L(4)),a=clamp(y*3.3),b=clamp(y*3.3-1),e=clamp(y*3.3-2),q=clamp(y*3.3-3);
      r2.set(f2,1-b,1);r3.set(f3,0,e);r4.set(f4,1-q*.19/.3*.3*1,1);
      let P=f(u),h=head(f,u,.01),dist=u*44;if(b>0){P=f2(1-b);h=head(f,1-b,.01)+Math.PI;dist=44+b*44}if(e>0){P=f3(e);h=head(f,e,.01);dist=88+e*44}if(q>0){P=f4(1-q*.19);h=head(f,1-q*.19,.01)+Math.PI;dist=132+q*8}if(t>L(5)){const k=sm(L(5),L(5)+1.2,t);P=f(1);P=[P[0]+k*.8,P[1]+.5*Math.abs(Math.sin(t*4))*k,P[2]+k*.5];h=-.6}
      s1.position.set(P[0],P[1]+.16,P[2]);s1.rotation.y=h;s1.walk(dist);
      const day=t<L(4)?d:mix(114,365,clamp(y));boats.forEach(([g,p],i)=>{g.position.set(p[0]+Math.sin(t*.12+i)*2,.1+.08*Math.sin(t*2+i),p[2]);g.rotation.y=i});
      K.hud(Math.round(day*3.74).toLocaleString('ko-KR')+'km',Math.round(day)+'일째',sm(L(0)+1.6,L(0)+2.1,t)*(1-sm(CUT-.6,CUT-.2,t)));
      const lb=(id,tx,n,a,b,dy=3.4)=>{const p=at(...CT[n]);K.lab(id,tx,p[0]+({busan:-.6,suwon:3.1,seoul:-2.9}[n]??-3.3),1.8+dy,p[2]+({seoul:-1.6}[n]??.6),sm(a,a+.3,t)*(1-sm(b,b+.3,t)))};
      lb('h','우리 집','seoul',L(0)+1.2,L(1)+.6,3.2);lb('s','수원',"suwon",L(1)+1,L(1)+3.2,2.6);lb('c','천안','cheonan',L(1)+3.4,L(2)-.1,2);
      const p=at(...CT.chu);K.lab('ch','추풍령',p[0],5.4,p[2]-1,sm(L(2)+1.3,L(2)+1.6,t)*(1-sm(L(3)-.3,L(3),t)));lb('b','부산','busan',X(3)-1,L(5)+.6,4.4);['eq','nz'].forEach(i=>K.lab(i,'',0,0,0,0));
    }else{st.up(t);['h','s','c','ch','b'].forEach(i=>K.lab(i,'',0,0,0,0));
      const run=(t<L(6)?0:(t-L(6)))*V,o=run%gp,sk=sm(L(6)-.2,L(6)+.6,t);
      for(let i=0;i<PL;i++){const x=(i-12)*gp-o,a=CUT+.35+Math.max(0,i-7)*.075,k=back(a,a+.45,t),yy=1.5+.32*Math.sin(t*1.5+(x+run)*.16)+(1-Math.min(1,k))*7;ob.rotation.set(0,0,.03*Math.sin(t*1.5+(x+run)*.16+1));ob.scale.setScalar(Math.max(.001,k));ob.position.set(x,yy,0);ob.updateMatrix();plk.setMatrixAt(i,ob.matrix);
        for(const s of[0,1]){ob.position.set(x,yy-.6,s?3.6:-3.6);ob.updateMatrix();fl.setMatrixAt(i*2+s,ob.matrix);const done=x<-1.5&&t>L(6);ob.scale.set(done?.62:.001,done?.06:.001,done?.3:.001);ob.position.set(x+(s?.8:-.8),yy+.27,s?1.1:-1.1);ob.updateMatrix();fp.setMatrixAt(i*2+s,ob.matrix);ob.scale.setScalar(Math.max(.001,k))}}
      [plk,fl,fp].forEach(q=>q.instanceMatrix.needsUpdate=true);
      const yR=1.78+.32*Math.sin(t*1.5+run*.16),big=back(L(8)+2.6,L(8)+3.3,t),fun=sm(L(7)+1.8,L(7)+2.6,t)*(1-sm(X(7)-.2,X(7)+.5,t)),bk=back(CUT+1.4,CUT+2.1,t);
      baby.visible=big<.5&&bk>.01;baby.scale.setScalar(2.7*Math.max(.01,bk*(1-big)));baby.position.set(0,yR+fun*1.5*Math.abs(Math.sin(t*7)),fun*1.9*Math.sin(t*3.4));baby.rotation.y=fun*.6*Math.cos(t*3.4)*-1;baby.walk(run*1.25+fun*4,2);
      kid.visible=big>.02;kid.scale.setScalar(3*Math.max(.01,big));kid.position.set(0,yR,0);kid.walk(run);
      eq.position.x=(EQ-t)*V*1.6;eq.visible=Math.abs(eq.position.x)<140;for(let i=0;i<eq.children.length;i++);eq.position.y=.3*Math.sin(t*1.5);
      nz.position.x=mix(190,12,sm(EQ-.2,NZ+.4,t));nz.visible=t>EQ-.2;
      shp.position.set(60-(t-L(6))*7.5,0,-46);shp.rotation.y=Math.PI;shp.visible=t<L(8);
      const km=t<EQ?mix(1365,4825,sm(L(6)+2,EQ,t)):mix(4825,10000,sm(EQ,X(8),t)),ag=Math.floor(1+km/1365.4+.001);
      K.hud(Math.round(km).toLocaleString('ko-KR')+'km','만 '+ag+'살',sm(L(6)+2,L(6)+2.5,t));
      K.lab('eq','적도',eq.position.x,9,-22,sm(L(8)+.6,L(8)+.9,t)*(1-sm(EQ+1,EQ+1.4,t)));K.lab('nz','뉴질랜드',nz.position.x-4,41,-100,sm(L(8)+4.2,L(8)+4.6,t))}}}
export const cues=(L,X,DUR)=>[[0,'wind',.04,L(5),500,.6,.6],...[...Array(9)].map((_,i)=>[L(0)+3+i*.38,'thud',.1,160+(i%2)*30,.12]),[L(1)+1.1,'bell',.16,660,1],[X(1)-.6,'bell',.16,740,1],[L(2)+1.3,'bell',.16,830,1],[X(3)-.9,'bell',.22,988,1.6],[X(3)-.4,'horn',.12,120,1.2],[L(4)+1,'whoosh',.16,.9,250,1200],[L(4)+2,'whoosh',.16,.9,300,1400],[L(4)+3,'whoosh',.12,.6,350,1500],[L(5)+.3,'wind',.09,DUR-L(5)-.3,380,1.4,1],...[...Array(18)].map((_,i)=>[L(5)+2.5+i*.17,'pop',.15,280+i*26]),...[...Array(14)].map((_,i)=>[L(6)+1+i*.5,'thud',.07,230+(i%2)*40,.09]),[L(6)+1.2,'horn',.09,105,1.8],...[...Array(8)].map((_,i)=>[L(7)+2+i*.45,'pop',.12,520+(i%3)*90]),[L(8)+1.3,'bell',.22,880,1.4],[L(8)+2.7,'pop',.25,400],[X(8)-.3,'bell',.2,660,1.6]];
