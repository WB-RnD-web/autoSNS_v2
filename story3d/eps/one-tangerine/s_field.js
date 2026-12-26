import {sm,mix,path,back,clamp} from './lib.js';
// ── 요 녀석(모든 장면에서 같은 코드) ── 반지름 1짜리 귤. 주인공만 진한 주황에 잎사귀 하나
const kitG=K=>{const {T,R}=K;const G={};
 const geo=new T.SphereGeometry(1,36,24),P=geo.attributes.position;
 for(let i=0;i<P.count;i++){let x=P.getX(i),y=P.getY(i),z=P.getZ(i);const r=Math.hypot(x,z);y=y*.82-Math.sign(y)*.13*Math.exp(-((r/.3)**2));P.setXYZ(i,x,y,z)}
 geo.computeVertexNormals();G.geo=geo;
 const skin=K.tex(512,256,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<2600;i++){x.fillStyle=i%3?'rgba(190,90,10,.22)':'rgba(255,255,220,.5)';x.beginPath();x.arc(R()*w,R()*h,.8+R()*1.3,0,7);x.fill()}});
 G.hm=K.std(0xff5c06,.36,{map:skin,emissive:0xff3c00,emissiveIntensity:.2});G.om=K.std(0xff9d2c,.5,{map:skin,emissive:0xff7a10,emissiveIntensity:.08});
 const gr=K.std(0x3f8f34,.7),gd=K.std(0x6f8a3c,.8);G.gr=gr;G.gd=gd;
 const lg=(l=1.9,w=.5,b=.55)=>{const g=new T.PlaneGeometry(1,1,6,12),q=g.attributes.position;for(let i=0;i<q.count;i++){const u=q.getX(i)*2,v=q.getY(i)+.5;const ww=w*Math.pow(Math.sin(Math.PI*Math.min(1,.04+v*.96)),.8);q.setXYZ(i,u*ww,b*Math.sin(v*2)*.9+Math.abs(u)*ww*.35,v*l)}g.computeVertexNormals();return g};G.leafG=lg;
 const lt=K.tex(64,128,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.strokeStyle='rgba(235,255,190,.95)';x.lineWidth=3;x.beginPath();x.moveTo(w/2,0);x.lineTo(w/2,h);x.stroke();x.lineWidth=1.4;x.globalAlpha=.6;for(let i=0;i<8;i++)for(const s of[-1,1]){x.beginPath();x.moveTo(w/2,h-i*15);x.lineTo(w/2+s*30,h-i*15-16);x.stroke()}});
 G.lm=K.std(0x37a02e,.45,{side:T.DoubleSide,map:lt,emissive:0x1f7a18,emissiveIntensity:.22});
 const star=(p,k=1)=>{K.cyl(.17*k,.2*k,.07,gr,0,.64,0,p,10);for(let i=0;i<5;i++){const a=i/5*6.28;const q=K.add(new T.ConeGeometry(.08*k,.26*k,5),gr,Math.cos(a)*.2*k,.69,Math.sin(a)*.2*k,p);q.rotation.set(Math.sin(a)*1.5,0,-Math.cos(a)*1.5)}};
 // hero=true 면 주인공
 G.one=(k,p,hero=false)=>{const g=K.grp(0,0,0,p);g.scale.setScalar(k);g.b=K.add(geo,hero?G.hm:G.om,0,0,0,g);star(g);if(hero){g.leaf=K.grp(0,.72,0,g);const q=K.add(lg(),G.lm,0,0,0,g.leaf);q.rotation.y=.9;g.leaf.q=q}return g};
 // 뭉치
 G.many=(n,f,p)=>K.inst(geo,G.om,n,(o,c,i)=>{f(o,c,i);const v=.9+R()*.16;c.setRGB(v,v*(.93+R()*.1),v)},p);
 return G};
// 한라산: 바다에서 보면 아주 넓고 완만한 방패 모양. 꼭대기만 작고 뭉툭하게 솟고(한쪽이 더 가파름), 눈은 꼭대기 언저리에만, 비탈에는 둥근 오름 몇 개
const halla=(K,x,z,w,h,p=K.S)=>{const {T}=K,PI=Math.PI,NX=230,NZ=30,P=[],c=[],I=[],q=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5;return s-Math.floor(s)},vn=(a,b)=>{const i=Math.floor(a),j=Math.floor(b),f=a-i,g=b-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return mix(mix(q(i,j),q(i+1,j),u),mix(q(i,j+1),q(i+1,j+1),u),v)},OR=[[-.62,.3,.034,.075],[-.43,.42,.042,.085],[-.3,.5,.03,.06],[.3,.44,.036,.075],[.47,.36,.046,.09],[.66,.28,.034,.08],[.8,.2,.03,.06],[-.8,.2,.032,.06]],low=new T.Color(0x86ad72),mid=new T.Color(0x47756f),sn=new T.Color(0xf3f8fc),d=new T.Color();
  for(let j=0;j<=NZ;j++)for(let i=0;i<=NX;i++){const s=i/NX*2-1,u=Math.sign(s)*Math.pow(Math.abs(s),1.45),v=j/NZ*2-1,r=Math.min(1,Math.hypot(u,v)),du=u-.03,e=Math.hypot(du/(du<0?.125:.07),v/.3);let y=.64*Math.pow(Math.cos(r*PI/2),1.1)+.36*Math.exp(-Math.pow(e,2.5))*(1-.12*vn(u*70+9,v*9));for(const m of OR)for(const k of[1,-1]){const b=Math.hypot((u-m[0])/m[2],(v-k*m[1])/.12);if(b<1)y+=m[3]*(1-b*b)}y+=.016*(vn(u*34+50,v*12+5)-.5)*(1-r);P.push(u*w,y*h,v*w*.45);const n=.6*vn(u*46+7,v*16)+.4*vn(u*120+3,v*40),f=clamp((y-.69-.2*(n-.5))*11);d.copy(low).lerp(mid,clamp(y*1.7-.1+.25*(n-.5))).lerp(sn,f*(.82+.18*n));c.push(d.r,d.g,d.b)}
  for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+NX+1;I.push(a,b,a+1,b,b+1,a+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(I);g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide,fog:false}));m.position.set(x,-4,z);p.add(m);return m};
export default function(K,L,X,DUR){const {T,R,S,C}=K;const G=kitG(K);
 // 세상은 귤 크기로 잰다(귤 반지름 1). 나무 키 75, 한라산은 저 멀리
 K.ground(5200,['#7fa561','#a9c98a','#8ab36a','#94b070'],260,'#8fb06a');
 halla(K,90,-2900,3400,480);
 K.hills(9,1700,2300,70,150,0x7fa86c);const cl=K.clouds(12,2600,620,260,760,.9),cx=cl.map(m=>m.position.x);
 // 귤나무: 짙은 잎 덩어리 + 잎 수백 장 + 귤
 const dk=K.std(0x2f6b33,1,{flatShading:true}),lmI=K.std(0x3f8f38,.6,{side:T.DoubleSide}),bark=K.std(0x6b5138,1),lf=G.leafG(3.6,.95,.8);
 const tree=(x,z,s,n=650,fr=46,cy=33*s)=>{const g=K.grp(x,0,z),rx=30*s,ry=26*s;K.cyl(2.4*s,4*s,30*s,bark,0,0,0,g,9);for(const[a,b,c,k]of[[0,0,0,1],[-13,5,4,.72],[13,4,3,.74],[2,12,0,.72],[3,-8,8,.7],[-6,2,-10,.8]])K.add(new T.IcosahedronGeometry(23*s*k,2),dk,a*s,cy+b*s,c*s,g).castShadow=true;
  const on=()=>{const a=R()*6.28,u=R()*1.7-.8,q=Math.sqrt(Math.max(0,1-u*u));return[Math.cos(a)*q*rx,cy+u*ry,Math.sin(a)*q*rx*.95]};
  K.inst(lf,lmI,n,(o,c)=>{const p=on();o.position.set(...p);o.rotation.set(R()*1.4-.4,R()*6.28,R()*1.2-.6);o.scale.setScalar(.9+R()*.7);const v=.75+R()*.5;c.setRGB(v,v,v*.9)},g);
  G.many(fr,o=>{const p=on();o.position.set(p[0]*1.03,p[1]-1,p[2]*1.03);o.scale.setScalar(1.5*s+.35)},g);return g};
 tree(-4,-31,1.05,1000,34,48);const BX=84,BZ=30;tree(BX-50,-34,1.05,700,64);tree(BX+52,-40,1,600,56);
 K.round(64,i=>{const s=i%2?1:-1,r=i>>1,row=r%4,c=r>>2;return[BX+s*(56+row*62+R()*8),-110-c*66-R()*10,38+R()*6,-15]},[0x3a7a3a,0x448643,0x357034]);
 G.many(420,(o,c,i)=>{const s=i%2?1:-1,r=(i>>1)%32,row=r%4,cc=r>>2,a=R()*3.14,u=R()*1.1-.35;o.position.set(BX+s*(56+row*62)+Math.cos(a)*24,37+u*20,-110-cc*66+Math.sin(a)*24);o.scale.setScalar(2.1)});
 // 까만 돌담
 K.inst(new T.IcosahedronGeometry(1,0),K.std(0x4b4e54,1,{flatShading:true}),190,(o,c,i)=>{const s=i%2?1:-1,j=i>>1,lay=j%3,k=(j/3)|0;o.position.set(BX+s*(31+R()*1.5),2.4+lay*3.7,-4-k*7.4-(lay%2)*3+R()*2);o.scale.set(3.9+R(),2.7+R()*.5,4.2);o.rotation.set(R(),R()*6,R());const v=.8+R()*.5;c.setRGB(v,v,v)});
 for(const[x,z,r,q]of[[BX-150,-560,0xd9702a,.3],[BX+165,-640,0x3f6fa8,-.4]]){const h=K.house({x,z,ry:q,w:9,d:7,h:3.6,rh:2,wall:0xf4ead6,roof:r,chim:false});h.scale.setScalar(16)}
 // 가지와 요 녀석
 const TY=40,tw=K.std(0x5d7a34,.8);const br=new T.CatmullRomCurve3([[-17,56,-15],[-9,52,-8],[-3,47.6,-1.6],[0,44.6,0]].map(a=>new T.Vector3(...a)));K.add(new T.TubeGeometry(br,20,.3,8),bark,0,0,0,S);
 for(const[u,r,q]of[[.98,.4,1],[.9,2.6,1.1],[.82,-1,1.2],[.7,1.8,1.2],[.6,-2,1.3],[.5,.6,1.3]]){const p=br.getPointAt(u),m=K.add(G.leafG(2.6,.7,.7),G.lm,p.x,p.y,p.z);m.rotation.set(.35,r,0);m.scale.setScalar(q)}
 const twig=K.cyl(.085,.1,1,tw,0,0,0,S,8);       // 가지에 남는 쪽
 const hero=G.one(1.12,S,true);const spike=K.cyl(.05,.1,1,tw,0,.66,0,hero,8);const bit=K.cyl(.05,.09,1,tw,0,0,0,S,8);
 // 목장갑 낀 손
 const gl=K.std(0xf3efe6,.95),rd=K.std(0xd8402e,.8);const rod=(a,b,r,m,p)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),q=K.add(new T.CapsuleGeometry(r,A.distanceTo(B),6,14),m,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,p);q.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize());return q};
 const hand=K.grp(0,0,0,S);K.rbox(2.3,.6,2.1,.28,rd,0,-1.62,0,hand);for(let i=0;i<4;i++){const z=-.8+i*.53;rod([-1.05,-1.25,z],[-1.5,-.62,z],.27,rd,hand);rod([-1.5,-.62,z],[-1.42,.02,z*.9],.25,gl,hand)}rod([.5,-1.2,1.1],[1.25,-.55,1.05],.3,rd,hand);rod([1.25,-.55,1.05],[1.3,.0,.75],.27,gl,hand);rod([1.1,-1.6,-.1],[5,-3.4,-1.6],.95,gl,hand);rod([5,-3.4,-1.6],[13,-7,-5],1.25,K.std(0x3f6fb8,.85),hand);
 // 전정가위(위에서 내려다보면 벌어진 것이 보인다)
 const sc=K.grp(0,0,0,S),bl=K.std(0xe3e9ef,.25,{metalness:.35}),hd=K.std(0xe23b2e,.45);
 const half=s=>{const g=K.grp(0,0,0,sc);const sh=new T.Shape();sh.moveTo(.35,-.26*s);sh.lineTo(-2.9,.02*s);sh.quadraticCurveTo(-1.6,.42*s,.35,.3*s);sh.closePath();const e=new T.ExtrudeGeometry(sh,{depth:.11,bevelEnabled:false});e.rotateX(Math.PI/2);K.add(e,bl,0,s>0?.12:0,0,g);rod([.2,.05,0],[1.7,.05,-.62*s],.17,hd,g);const t=K.add(new T.TorusGeometry(.68,.18,10,26),hd,2.35,.05,-.86*s,g);t.rotation.x=Math.PI/2;t.scale.x=1.25;return g};
 const h1=half(1),h2=half(-1);K.cyl(.17,.17,.34,0xffd23c,0,-.05,0,sc,14);
 // 바구니
 const bas=K.grp(BX,0,BZ);const wt=K.tex(256,128,(x,w,h)=>{x.fillStyle='#c98f4e';x.fillRect(0,0,w,h);for(let j=0;j<8;j++)for(let i=0;i<16;i++){x.fillStyle=(i+j)%2?'#e2b06c':'#a8703a';x.fillRect(i*16+1,j*16+1,14,13)}},5,1);
 const bg=new T.LatheGeometry([[0,.2],[5.3,.2],[6.6,5.2],[6.9,5.4],[6.5,5.6]].map(a=>new T.Vector2(...a)),40);K.add(bg,K.std(0xffffff,.9,{map:wt,side:T.DoubleSide}),0,0,0,bas);K.add(new T.TorusGeometry(6.7,.32,8,40),K.std(0xb87c3e,.9),0,5.4,0,bas).rotation.x=Math.PI/2;
 G.many(64,(o,c,i)=>{const r=i<22?2.1*Math.sqrt(i/1.6)*.98:1.95*Math.sqrt((i-22)/3.6),a=i*2.399;o.position.set(Math.cos(a)*Math.min(i<22?4.5:5.5,r),i<22?3.7:4.9+(1-(r/5.6)**2)*1.1,Math.sin(a)*Math.min(i<22?4.5:5.5,r));o.scale.setScalar(1.05);o.rotation.set(R()-.5,R()*6,R()-.5);if(i>=22&&r>5.4)o.scale.setScalar(.01)},bas);
 const pk=G.one(1.1,bas),ps=K.cyl(.045,.11,1.15,tw,0,.62,0,pk,8);const nb=G.one(1.1,bas);const hurt=K.add(new T.SphereGeometry(.42,18,12),K.std(0x8a4a16,.9),-.72,.42,.35,nb);hurt.castShadow=false;
 const birds=K.birds(7,0x4a5560);
 const cut1=L(1)+.25,cut2=L(2)+.25,put=L(4)+.5;
 const A=[[0,2.4,44.6,6.8,.3,40.0,0],[L(1),1.4,43.9,6.2,.3,39.9,0],[X(1),2.4,42.9,5.5,.2,39.6,0],[X(2)+1,-1.6,42.9,5.4,.1,38.7,0]];
 const B=[[L(3)-.2,BX+3,11.4,BZ+8.6,BX,6,BZ],[X(3)+.5,BX-2.4,10,BZ+7.8,BX+.2,6.1,BZ]];
 const D=[[L(4)-.2,BX+7,11,BZ+22,BX,8,BZ-10],[L(4)+3.2,BX-3,10.5,BZ+33,BX-3,8.2,BZ-40],[X(4)+.6,BX-9,11,BZ+37,BX-5,9,BZ-40]];const F=[[L(5)-.2,BX+4,11.6,BZ+13,BX,6.4,BZ],[X(5)+.6,BX-3.6,9.8,BZ+8.6,BX,6.7,BZ]];const H=[[L(6)-.2,BX-4,12,BZ+26,BX-22,16,BZ-40],[L(6)+2.6,BX+4,14,BZ+44,BX-42,26,-34],[X(6)+.6,BX-24,30,BZ+22,BX-49,33,-34]];
 const E=[[L(7)-.25,BX+5,19,BZ+9,BX,5.6,BZ],[DUR,BX+1.5,13.2,BZ+6,BX,6.2,BZ]];
 return t=>{const q=t<L(3)-.15?A:t<L(4)-.2?B:t<L(5)-.2?D:t<L(6)-.2?F:t<L(7)-.2?H:E;const c=path(q,t);K.cam(c.slice(0,3),c.slice(3,6),t<L(3)-.15?40:44);
  K.env('day','day',0,1900,9500,q==A?26:q==D||q==H?84:22,...(q==A?[0,40,0]:q==D||q==H?[BX-10,16,BZ-24]:[BX,4,BZ]));K.hud('','',0);K.note('',0);cl.forEach((m,i)=>m.position.x=cx[i]+t*5);birds(t,BX,90,-160,90,7);
  // 자르기
  const n1=t>cut1,n2=t>cut2,dr=sm(cut1,cut1+.5,t);
  const inH=t<L(3)-.15;                                    // 아직 나무 앞
  hero.position.set(.05*Math.sin(t*1.7),TY-.75*dr+(n1?.05*Math.sin(t*2.4):0),0);hero.rotation.set(0,-.35,.03*Math.sin(t*1.7));
  const top=hero.position.y+.75;const sl=n2?.16:1.55;spike.scale.y=sl;spike.position.y=.66+sl/2;
  twig.scale.y=n1?1.9:2.0;twig.position.set(0,44.6-.95,0);twig.visible=inH;if(n1){twig.position.y=44.6-.7;twig.scale.y=1.4}
  bit.visible=n2&&t<cut2+1.4;const u=t-cut2;bit.scale.y=1.4;bit.position.set(-1.6*u,top+.95+2.4*u-5*u*u,.9*u);bit.rotation.set(u*5,0,u*7);
  const op=.13+.42*Math.abs(Math.sin(t*3.2)),k1=sm(cut1-.3,cut1,t),k2=sm(cut2-.3,cut2,t);let a=t<cut1-.3?op:t<cut1+.5?mix(op,.01,k1):t<cut2-.3?.4:mix(.4,.01,k2);
  if(t>cut1+.5&&t<cut2-.3)a=mix(.01,.4,sm(cut1+.5,cut1+1,t));if(t>cut2+.35)a=mix(.01,.4,sm(cut2+.35,cut2+.7,t));
  const near=sm(-.5,.8,t),ex=sm(cut2+.7,cut2+1.6,t),bk=sm(cut1+.5,cut1+1.1,t)*(1-sm(cut2-.9,cut2-.35,t));sc.visible=inH;
  sc.position.set(1.75+4.6*(1-near)+1.5*bk+6*ex+.1*Math.sin(t*2),mix(42.75,top+.42,sm(cut1+.7,cut2-.4,t))+1.6*(1-near)+ex*2,.1+.9*(1-near)+.6*bk);sc.rotation.set(.1,-.12-.3*(1-near),.06);h1.rotation.y=a;h2.rotation.y=-a;
  hand.visible=inH;hand.position.set(hero.position.x,hero.position.y+.18,0);
  // 바구니에서 콕콕
  const sB=t>=L(3)-.15&&t<L(4)-.2;pk.visible=nb.visible=sB;const jab=Math.max(0,Math.sin((t-L(3)-.7)*4.2))**2*(t>L(3)+.7&&t<L(3)+3.7?1:0);
  pk.position.set(-1.45+.32*jab,7.05,.9);pk.rotation.set(.1,.3,-.98-.22*jab);nb.position.set(1.35+.12*jab,7.0,.9);nb.rotation.set(0,0,-.1-.1*jab);nb.scale.set(1.1*(1-.1*jab),1.1*(1+.06*jab),1.1);const hk=sm(L(3)+1.1,X(3)-.4,t);hurt.scale.setScalar(Math.max(.01,.35+.75*hk));hurt.visible=hk>.01;
  K.lab('k','콕!',BX-.1,9.1,BZ+1.4,jab>.45?1:0);
  // 요 녀석이 바구니로 퐁
  if(!inH){const f=clamp((t-put)/.75),y=mix(26,7.45,f*f),bo=t>put+.75?1.1*Math.abs(Math.sin((t-put-.75)*6))*Math.exp(-(t-put-.75)*3):0;hero.visible=t>=put;hero.position.set(BX+.2,y+bo,BZ+.6);hero.rotation.set(.18,-.5+.12*Math.sin(t*1.3),.05*Math.sin(t*2.1));spike.scale.y=.14;spike.position.y=.73}else hero.visible=true;
  hero.scale.setScalar(inH?1.12:1.3);hero.leaf.rotation.z=.12*Math.sin(t*3.1)+(t>L(5)&&t<X(5)+.5?.4*Math.max(0,Math.sin((t-L(5))*5)):0);
  K.lab('h','요 녀석',hero.position.x,8.75,hero.position.z,t>L(5)?sm(L(5)+.9,L(5)+1.3,t)*(1-sm(X(5),X(5)+.4,t)):0)}}
export const cues=(L,X,DUR)=>[[0,'wind',.05,DUR,420,.6,1],...[0,.98,1.96].map(u=>[.5+u,'tick',.3]),[L(1)+.22,'clang',.24],[L(1)+.24,'tick',.6],[L(2)+.22,'clang',.24],[L(2)+.24,'tick',.6],...[0,1.5].map(u=>[L(3)+1.05+u,'pop',.24,260]),[L(4)+1.25,'thud',.3,90,.4],[L(4)+1.3,'pop',.25,420],[L(4)+2.4,'whoosh',.1,1.8,200,1200],[L(5)+1,'bell',.12,1046,.9],[L(6)+.6,'whoosh',.1,2,200,1400],[L(7)+1,'bell',.1,784,1.2]];
