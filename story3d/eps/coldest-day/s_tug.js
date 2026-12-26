import {sm,mix,path,back,clamp} from './lib.js';
const THERMO=(K,p,o={})=>{const {T}=K,{H=16,W=4.8,lo=-50,hi=0,frame=0x9a5a2c,step=2,big=10}=o,ya=H*.17,yt=H*.075,g=K.grp(0,0,0,p),y=d=>ya+(clamp(d,lo-3,hi+3)-lo)/(hi-lo)*(H-ya-yt);
  K.rbox(W,H,H*.05,H*.025,K.std(frame,.6,{emissive:frame,emissiveIntensity:.22}),0,0,0,g);
  const cw=480,ch=Math.round(cw*H/W),tx=K.tex(cw,ch,(x,w,h)=>{x.fillStyle='#fff6df';x.fillRect(0,0,w,h);const Y=d=>h-(y(d)-H*.02)/(H*.96)*h;x.fillStyle='#26313f';x.textBaseline='middle';x.textAlign='right';for(let d=lo;d<=hi;d+=step){const b=d%big==0;x.fillRect(w*.60,Y(d)-(b?5:2),b?w*.30:w*.15,b?10:4);if(b){x.font=`800 ${w*.21}px P`;x.fillText((d<0?'-':'')+Math.abs(d),w*.375,Y(d)+4)}}});
  const f=new T.Mesh(new T.PlaneGeometry(W*.9,H*.96),new T.MeshStandardMaterial({map:tx,roughness:.9,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:.22}));f.position.set(0,H*.5,H*.0265);g.add(f);
  const R1=H*.018,red=K.std(0xf0281c,.3,{emissive:0xb01008,emissiveIntensity:.65}),z=H*.045;
  K.cyl(R1*1.5,R1*1.5,H-ya*.55-yt*.5,new T.MeshStandardMaterial({color:0xdff0ff,transparent:true,opacity:.35,roughness:.1,depthWrite:false}),0,ya*.55,z,g,18).castShadow=false;
  K.add(new T.SphereGeometry(H*.05,26,18),red,0,ya*.5,z,g);const c=K.cyl(R1,R1,1,red,0,0,0,g,16);c.geometry.translate(0,.5,0);c.position.set(0,ya*.5,z);
  g.y=y;g.set=d=>{c.scale.y=Math.max(.05,y(d)-ya*.5)};g.set(hi);return g};
export default function(K,L,X,DUR){const {T,R,S,C}=K;
  const st=K.stage('mountain',{sky:[[0,'ice']],open:44,ext:46,near:420});
  S.traverse(o=>{if(!o.isMesh)return;const y=o.geometry.type;if(y=='IcosahedronGeometry')o.material.color.set(0xeef3f9);else if(y=='ConeGeometry'&&o.isInstancedMesh)o.material.color.set(0x7fa8a0);else if(y=='ConeGeometry'&&o.geometry.parameters.heightSegments==2)o.material.color.set(0xcfdcea);else if(y=='ConeGeometry'&&o.geometry.parameters.heightSegments==3)o.material.color.set(0x8fa6bf)});
  K.ground(2600,['#b4c8de','#dbe6f2','#c3d3e6'],70,'#c6d6e8').position.y=.03;
  // 두 집: 왼쪽 소한네(파랑), 오른쪽 대한네(빨강)
  const HX=15,HZ=-13,BL=0x3f77c9,RD=0xd8452f,snw=K.std(0xf8fbff,.9,{emissive:0xb8cce8,emissiveIntensity:.25}),dk=K.std(0x6b3f22,.7),irn=K.std(0x2b2f38,.35,{metalness:.5});
  const HS=(x,roof,name)=>{const g=K.house({x,z:HZ,w:14,d:9,h:6.4,rh:4.2,wall:0xf0dfc0,roof,chim:false,door:0x6b3f22}),sh=new T.Shape();[[-6.3,.65],[0,4.18],[6.3,.65],[6.0,1.3],[0,4.75],[-6.0,1.3]].forEach((q,i)=>i?sh.lineTo(...q):sh.moveTo(...q));K.add(new T.ExtrudeGeometry(sh,{depth:10.5,bevelEnabled:false}),snw,0,6.38,-5.25,g);
    K.box(3.8,4.6,.3,0x8a5a34,0,0,4.55,g);K.box(3.2,4.2,.3,dk,0,0,4.65,g);K.box(.1,4.2,.34,0x3f2412,0,0,4.66,g);const s=K.sign(name,4.6,1.4,x<0?'#2458b0':'#c23420','#fff',200);s.position.set(0,5.55,4.85);g.add(s);g.wm.emissiveIntensity=1.1;
    g.ring=K.grp(.55,3.1,4.86,g);const p=K.cyl(.34,.34,.08,irn,0,0,0,g.ring,20);p.rotation.x=Math.PI/2;K.add(new T.TorusGeometry(.42,.075,10,30),irn,0,-.36,.12,g.ring);return g};
  const h1=HS(-HX,0x35609c,'소한네'),h2=HS(HX,0xb8402c,'대한네');
  // 사람: 큰 대한이, 작은 소한이. 털모자와 목도리
  const PL=(c,k)=>{const g=K.doll({color:c,k});K.add(new T.SphereGeometry(.33,18,10,0,6.283,0,1.5),K.std(c,.9),0,1.55,0,g);K.add(new T.SphereGeometry(.1,10,8),snw,0,1.92,0,g);const s=K.add(new T.TorusGeometry(.27,.085,10,22),K.std(0xfff2d8,.9),0,1.27,0,g);s.rotation.x=1.57;return g};
  const da=PL(RD,2.5),so=PL(BL,1.7),DX=-HX+2.85,DZ=HZ+5.9;
  // 문고리를 잡은 짧은 팔
  const arm=K.add(new T.CapsuleGeometry(.1,.46,5,10),K.std(RD,.8),-.56,1.0,-.2,da);arm.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(-.64,-.04,-.33).normalize());K.add(new T.SphereGeometry(.13,12,9),K.std(0xe9c9a4,.7),-.9,.97,-.37,da);
  // 얼음덩이
  const ic=new T.MeshStandardMaterial({color:0xa8dcff,roughness:.05,metalness:.1,transparent:true,opacity:.5,emissive:0x5ab4f0,emissiveIntensity:.35,flatShading:true}),bg=K.grp(0,0,0),blk=K.add(new T.IcosahedronGeometry(1,1),ic,0,0,0,bg);blk.scale.set(1.75,3.0,1.5);blk.position.y=2.4;const cr=K.inst(new T.OctahedronGeometry(1,0),K.std(0xe6f6ff,.1,{emissive:0x8fcdf6,emissiveIntensity:.5,flatShading:true}),14,(o,c,i)=>{const a=i*2.4;o.position.set(Math.cos(a)*1.5,.4+(i%5)*.85,Math.sin(a)*1.25);o.scale.set(.3,.62,.3);o.rotation.set(Math.sin(a),a,-Math.cos(a))},bg);
  // 마당과 눈사람 자리. 왼쪽 24, 오른쪽 23
  const fen=K.std(0x9a7a58,.9),yard=x=>{for(const s of[-1,1])K.box(.35,.8,13.4,fen,x+s*9.4,0,2.6);K.box(18.8,.8,.35,fen,x,0,9.3);for(let i=0;i<7;i++)K.rbox(.6,.25,.6,.1,snw,x-9+i*3,.8,9.3)};yard(-HX);yard(HX);
  const slot=(s,i)=>[s*HX+(i%6-2.5)*2.95,-2.4+(i/6|0)*3.35],SQ=[];{let a=0,b=0;const p='LRLLRLRRLRLRRLLRLRRLLRLRLRRLLRLRRLRLLRRLRLRLRL';for(const q of p)SQ.push(q=='L'?[-1,a++]:[1,b++]);}
  const N=SQ.length,hd=[];[[new T.SphereGeometry(.92,16,12),snw,.8,1],[new T.SphereGeometry(.62,16,12),snw,2.0,1]].forEach(e=>hd.push(e));hd.push([new T.ConeGeometry(.13,.55,8).rotateX(1.57),K.std(0xf08a1c,.6),2.02,.78],[new T.TorusGeometry(.56,.19,8,20).rotateX(1.57),K.std(0xffffff,.8),1.64,0],[new T.CylinderGeometry(.34,.4,.5,14),K.std(0xffffff,.8),2.72,0]);
  const SM=hd.map((e,j)=>K.inst(e[0],e[1],N,(o,c,i)=>{if(j>2)c.setHex(SQ[i][0]<0?BL:RD)})),ob=new T.Object3D(),NG=N*3,ey=K.inst(new T.SphereGeometry(.085,8,6),K.std(0x20242e,.5),NG,()=>{});
  // 마흔일곱 해: 가운데 줄 선 눈덩이
  const bl=K.inst(new T.SphereGeometry(.62,14,10),snw,N,()=>{}),bp=i=>[(i%4-1.5)*1.55,-6+(i/4|0)*1.5];
  const e1=THERMO(K,S,{H:11,W:3.9,lo:-6,hi:4,step:1,big:2,frame:BL}),e2=THERMO(K,S,{H:11,W:3.9,lo:-6,hi:4,step:1,big:2,frame:RD});
  const plank=K.box(9.6,.3,.5,K.std(0xffc93a,.4,{emissive:0x8a5a00,emissiveIntensity:.5}),0,0,0);
  const snow=K.fall(220,[60,34,50],new T.SphereGeometry(.1,5,4),new T.MeshBasicMaterial({color:0xffffff}));
  const A=X(3)+2.9,DT=(L(4)-.25-A)/N,at=i=>A+i*DT*.96;
  const cam=[[0,5,5.4,6.5,-8,3.0,-7],[L(0)+2.6,-6,5.2,5.6,-12.4,3.0,-7],[X(0),-9.4,4.8,3.6,-12.8,2.9,-7],[L(1)+1.4,-6.6,5.4,8.2,-11.0,3.0,-6],[X(1),-7.6,5.6,9.6,-10.6,3.1,-6],[L(2)+1.2,-1,9,15,-3,2.6,-4],[L(2)+3.4,7,7,16,0,1.2,1],[X(2),4,9,18,0,.8,1],[L(3)+3,0,22,32,0,.2,.4],[A,0,22.5,31.5,0,.2,.6],[L(4),0,21,29.5,0,.2,.8],[L(4)+.9,2,19,28,2,.4,1.4],[L(4)+2.8,17,12,26,14.5,.6,3],[X(4),18,11,24,15.5,.6,3.4],[L(5)+1.6,1.4,8.8,26,0,4.6,2],[X(5),-1.2,8.2,24.4,0,4.5,2],[L(6)+2.4,-9.6,4.9,3.6,-13.0,2.4,-7],[DUR,-12.6,4.1,-.4,-14.0,2.3,-8]];
  return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),44);st.up(t);K.hud('','',0);K.note('',0);snow(t,.12,c[3],-2,c[2]-33,1);
    // 놀러 가서 언다
    const w=clamp((t+.6)/(L(0)+2.8+.6)),go=t<L(0)+2.8?Math.abs(Math.sin(t*7))*.55:0,fz=back(L(0)+3.4,L(0)+4.1,t),bigK=1+.22*sm(L(1)+.6,L(1)+1.3,t)*(1-sm(X(1)+.2,X(1)+.8,t)),sh=t>L(0)+4.1?.03*Math.sin(t*46)*(.35+.65*(1-sm(L(1)-.4,L(1)+.6,t))):0;
    da.position.set(mix(4,DX,w)+sh,go,mix(-3.4,DZ,w));da.rotation.y=mix(-1.1,0,sm(.9,1,w));da.scale.setScalar(2.5*bigK);bg.visible=fz>.01;bg.position.set(DX+sh,0,DZ);bg.scale.setScalar(Math.max(.01,fz)*bigK);arm.visible=true;
    const sk=back(L(1)+2.2,L(1)+2.8,t);so.visible=sk>.01;so.position.set(-HX+6.0,.35*Math.abs(Math.sin(t*5))*(t<X(1)+.4?1:0),DZ+1.6);so.scale.setScalar(1.7*Math.max(.01,sk)*(1-.12*sm(L(1)+2.9,L(1)+3.5,t)));so.rotation.y=-.5;
    K.lab('d1','대한 큰 추위',DX,2.5*bigK*2.15,DZ,sm(L(1)+.8,L(1)+1.1,t)*(1-sm(X(1)+.1,X(1)+.4,t)));K.lab('s1','소한 작은 추위',-HX+6.0,3.7,DZ+1.6,sm(L(1)+2.8,L(1)+3.1,t)*(1-sm(X(1)+.1,X(1)+.4,t)));
    // 마흔일곱 해가 굴러 나와 눈사람이 된다
    for(let i=0;i<N;i++){const b=bp(i),a=at(i),[sx,k]=SQ[i],p=slot(sx,k),q0=back(L(2)+2.2+i*.055,L(2)+2.7+i*.055,t),u=clamp((t-a+.42)/.42),e=u*u*(3-2*u);ob.rotation.set(0,0,0);ob.position.set(mix(b[0],p[0],e),.6+4.2*Math.sin(Math.PI*u),mix(b[1],p[1],e));ob.scale.setScalar(u>=1?.0001:Math.max(.0001,q0));ob.updateMatrix();bl.setMatrixAt(i,ob.matrix);
      const s=back(a,a+.3,t),gn=1-sm(L(6)+.1,L(6)+.9,t),j=i==N-1&&t>L(4)?.8*Math.abs(Math.sin(t*5.5))*(1-sm(X(4),X(4)+.4,t)):0,wv=1+.05*Math.sin(t*3+i);hd.forEach((h,m)=>{ob.position.set(p[0],h[2]*Math.max(.01,s)*wv+j,p[1]+h[3]*s);ob.scale.setScalar(Math.max(.0001,s*gn));ob.updateMatrix();SM[m].setMatrixAt(i,ob.matrix)});for(let m=0;m<3;m++){ob.position.set(p[0]+[-.2,.2,0][m],([2.16,2.16,1.0][m])*Math.max(.01,s)*wv+j,p[1]+[.56,.56,.9][m]*s);ob.scale.setScalar(Math.max(.0001,s*gn));ob.updateMatrix();ey.setMatrixAt(i*3+m,ob.matrix)}}
    [bl,...SM,ey].forEach(q=>q.instanceMatrix.needsUpdate=true);
    K.lab('l1','소한네 24',-HX,3.6,-1.8,sm(L(4)+.1,L(4)+.4,t)*(1-sm(X(4),X(4)+.3,t)));K.lab('l2','대한네 23',HX,3.6,-1.8,sm(L(4)+.1,L(4)+.4,t)*(1-sm(X(4),X(4)+.3,t)));
    const sl=slot(1,23);K.lab('emp','빈자리',sl[0],1.2,sl[1],sm(L(4)+2.4,L(4)+2.8,t)*(1-sm(X(4),X(4)+.3,t)));
    // 온도계 둘이 거의 나란하다
    const ek=back(L(5)-.1,L(5)+.6,t)*(1-sm(X(5)+.2,X(5)+.8,t));[[e1,-3.0,-1.0],[e2,3.0,-1.1]].forEach(([g,x,v])=>{g.visible=ek>.01;g.scale.setScalar(Math.max(.01,ek));g.position.set(x,0,4);g.set(mix(3.6,v,sm(L(5)+.5,L(5)+1.9,t))+.12*Math.sin(t*6)*(1-sm(L(5)+1.6,L(5)+2.2,t)))});
    const pk=back(L(5)+2.6,L(5)+3.2,t)*(1-sm(X(5)+.1,X(5)+.5,t));plank.visible=pk>.01;plank.scale.set(Math.max(.01,pk),1,1);plank.position.set(0,e1.y(-1.05),5.1);plank.rotation.z=-.012;
    K.lab('t1','소한 영하 1.0도',-3.0,11.3,4,sm(L(5)+1.8,L(5)+2.1,t)*(1-sm(X(5)+.1,X(5)+.3,t)));K.lab('t2','대한 영하 1.1도',3.0,11.3,4,sm(L(5)+2.3,L(5)+2.6,t)*(1-sm(X(5)+.1,X(5)+.3,t)));
    h1.ring.rotation.z=.16*Math.sin(t*9)*sm(L(6)+2.6,L(6)+3.1,t);
    K.ask(['소한네','대한네','비슷비슷'],sm(L(3)+3.6,L(3)+4.3,t)*(1-sm(L(4)+1.9,L(4)+2.3,t)),t>L(4)-.05?2:-1);K.timer(1-(t-X(3))/2.8,t>X(3)?1:0)}}
export const cues=(L,X,DUR)=>{const A=X(3)+2.9,D=(L(4)-.25-A)/47;return[[0,'wind',.06,DUR,420,.6,1],...[0,1,2,3,4,5,6].map(i=>[.2+i*.45,'thud',.12,170,.15]),[L(0)+3.4,'clang',.26],[L(0)+3.7,'bell',.2,1318,1.4],[L(1)+.7,'rise',.14,.6,200,420],[L(1)+2.3,'pop',.24,700],...[0,1,2,3,4,5,6,7].map(i=>[L(2)+2.3+i*.33,'pop',.1,420+i*30]),...[0,1,2,3,4].map(i=>[X(3)+.2+i*.52,'tick',.2]),...[...Array(24)].map((_,i)=>[A+i*2*D,'pop',.17,340+i*22]),[L(4)+.05,'bell',.28,784,2],[L(5),'pop',.22,420],[L(5)+2.7,'tick',.24],[L(6)+2.8,'clang',.14],[L(6)+3.6,'clang',.12]]};
