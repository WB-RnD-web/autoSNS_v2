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
export default function(K,L,X,DUR){const {T,R,S,C}=K;const G=kitG(K),PI=Math.PI;
 const st=K.stage('room',{night:true,sky:'night'});const lamps=S.children.filter(o=>o.isPointLight);const L0=lamps[lamps.length-1];K.box(17,.2,9,K.std(0xe0b85c,.5),0,-.21,8.9);K.box(12.4,.2,12,K.std(0xf0e2c8,1,{emissive:0x6a5a40,emissiveIntensity:.35}),0,4.6,1);
 const pv=new T.Vector3(),pt=(g,a)=>{pv.set(...a);g.localToWorld(pv);return[pv.x,pv.y,pv.z]};
 const rod=(m,a,b)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b);m.position.copy(A).add(B).multiplyScalar(.5);const d=A.distanceTo(B);m.scale.set(1,d,1);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize())};
 // 창밖 밤눈
 const wx=2.88;const nt=K.tex(256,192,(x,w,h)=>{const q=x.createLinearGradient(0,0,0,h);q.addColorStop(0,'#16275c');q.addColorStop(1,'#4a68a8');x.fillStyle=q;x.fillRect(0,0,w,h);x.fillStyle='#fff3cf';x.beginPath();x.arc(196,46,17,0,7);x.fill();x.fillStyle='#e8f0ff';x.beginPath();x.moveTo(0,h);x.quadraticCurveTo(w*.3,h-52,w*.6,h-26);x.quadraticCurveTo(w*.85,h-44,w,h-20);x.lineTo(w,h);x.fill()});const wp=K.add(new T.PlaneGeometry(3,2.2),new T.MeshBasicMaterial({map:nt}),wx,2.6,-4.33);wp.castShadow=false;
 const SN=[...Array(70)].map(()=>[R(),R(),.5+R()*.7,R()*6]),so=new T.Object3D(),sn=K.inst(new T.SphereGeometry(.028,6,5),new T.MeshBasicMaterial({color:0xffffff}),70,()=>{});
 // 장롱, 이불, 사진, 달력
 const jr=K.std(0x7d4a2a,.4),gd=K.std(0xd9b060,.4,{metalness:.4,emissive:0x5a3a08,emissiveIntensity:.4});K.box(3.4,3.5,.9,jr,-3.9,0,-3.95);for(let i=0;i<2;i++){const x=-4.72+i*1.64;K.box(1.5,3.1,.06,K.std(0x9a6238,.4),x,.2,-3.47);K.add(new T.TorusGeometry(.3,.035,8,30),gd,x,2.3,-3.43);for(let k=0;k<6;k++){const a=k/6*6.28;K.add(new T.SphereGeometry(.09,10,8),gd,x+Math.cos(a)*.17,2.3+Math.sin(a)*.17,-3.43)}for(const y of[1.0,1.35])K.box(.9,.04,.03,gd,x,y,-3.42)}
 [[0xd8455a,2.9],[0x3f9a6a,2.8],[0xf0c04a,2.85]].forEach(([c,w],i)=>{K.rbox(w,.42,.86,.18,c,-3.9,3.5+i*.36,-3.95)});
 const fam=K.tex(256,200,(x,w,h)=>{x.fillStyle='#bcd6e8';x.fillRect(0,0,w,h);x.fillStyle='#8fb77a';x.fillRect(0,140,w,60);const p=(cx,c,cap)=>{x.fillStyle=c;x.beginPath();x.ellipse(cx,170,34,52,0,0,7);x.fill();x.fillStyle='#e9c9a4';x.beginPath();x.arc(cx,98,23,0,7);x.fill();if(cap){x.fillStyle='#22262f';x.fillRect(cx-20,68,40,15);x.beginPath();x.moveTo(cx-40,68);x.lineTo(cx,54);x.lineTo(cx+40,68);x.lineTo(cx,82);x.fill();x.strokeStyle='#ffc62e';x.lineWidth=4;x.beginPath();x.moveTo(cx,68);x.lineTo(cx+32,72);x.lineTo(cx+32,94);x.stroke()}else{x.fillStyle='#4a4a52';x.beginPath();x.arc(cx,92,24,PI,0);x.fill()}};p(66,'#9a5fb8',0);p(130,'#2c3550',1);p(194,'#7a6a5a',0)});
 K.box(1.9,1.5,.08,0x6b4028,-.35,2.2,-4.36);const fp=K.add(new T.PlaneGeometry(1.66,1.28),K.std(0xffffff,.8,{map:fam}),-.35,2.95,-4.3);fp.castShadow=false;
 // 밥상
 const TB=K.grp(0,0,.5);const tw=K.std(0x8a4a26,.4);K.cyl(2.1,2.1,.13,tw,0,.82,0,TB,44);const rim=K.add(new T.TorusGeometry(2.08,.07,10,60),K.std(0x6e3718,.4),0,.96,0,TB);rim.rotation.x=PI/2;for(let i=0;i<4;i++){const a=i/4*6.28+.78;K.cyl(.12,.09,.84,0x6e3718,Math.cos(a)*1.4,0,Math.sin(a)*1.4,TB,10)}
 const bt=K.tex(256,64,(x,w,h)=>{x.fillStyle='#d9a860';x.fillRect(0,0,w,h);for(let i=0;i<32;i++)for(let j=0;j<8;j++){x.fillStyle=(i+j)%2?'#b9853f':'#e8bd78';x.fillRect(i*8+1,j*8+1,6,6)}},3,1);
 const BX=-.55,FX=-.75;const BK=K.grp(BX,.95,-.72,TB);K.add(new T.LatheGeometry([[0,.02],[.7,.02],[.98,.34],[1.04,.4],[.95,.42],[.9,.34],[.64,.08],[0,.08]].map(a=>new T.Vector2(...a)),40),K.std(0xffffff,.85,{map:bt,side:T.DoubleSide,emissive:0xb07a30,emissiveIntensity:.45}),0,0,0,BK);G.many(21,(o,c,i)=>{const n=[9,7,4,1],l=i<9?0:i<16?1:i<20?2:3,j=i-[0,9,16,20][l],r=[.68,.46,.27,0][l];if(l==3){o.position.set(0,.02,0);o.scale.setScalar(.01);return}o.position.set(Math.cos(j/n[l]*6.28+l)*r,.3+l*.27,Math.sin(j/n[l]*6.28+l)*r);o.scale.setScalar(.25)},BK);
 const H0=[BX,2.17,-.22];           // 소쿠리 맨 위(세상 좌표)
 const HK=.33,PC=[FX,1.98,1.45],PT=[FX,1.0,1.45];   // 까는 자리, 내려놓는 자리
 const hero=G.one(HK,S,true);
 // 꽃처럼 벌어지는 껍질: 옆모습 곡선을 펴 간다
 const peel=K.grp(0,0,0);const NS=22,NV=8;const pg=new T.PlaneGeometry(1,1,NV,NS),pa=pg.attributes.position;const po=K.std(0xff5c06,.4,{emissive:0xff3c00,emissiveIntensity:.16}),pi=K.std(0xfff0d2,.9,{side:T.BackSide,emissive:0xffe0b0,emissiveIntensity:.12});po.side=T.BackSide;pi.side=T.FrontSide;for(let i=0;i<6;i++){const g=K.grp(0,0,0,peel);g.rotation.y=i/6*6.283;K.add(pg,po,0,0,0,g);K.add(pg,pi,0,0,0,g)}
 const tip=[0,0,0];const SM=PI*.985;const shape=u=>{const M=88,rr=[],yy=[];let r=0,y=-1;for(let i=0;i<=M;i++){rr.push(r);yy.push(y);const s=i/M*SM,th=s*(1-u)+u*(.10+.95*Math.pow(s/SM,3)),d=SM/M;r+=Math.cos(th)*d;y+=Math.sin(th)*d}for(let j=0;j<=NS;j++)for(let i=0;i<=NV;i++){const k=Math.round((1-j/NS)*M),s=k/M*SM,v=i/NV*2-1,rc=Math.max(0,Math.sin(s)),a=v*PI/6*(1-.02*u),w=rc*PI/6*v;const cr=rr[k],q=(j*(NV+1)+i);const x0=cr-rc*(1-Math.cos(a))*(1-u*.3),z0=mix(rc*Math.sin(a),w,u);pa.setXYZ(q,x0,(yy[k]+u*.12*v*v*rc)*mix(.82,1,u)+(1-mix(.82,1,u))*0,z0)}pa.needsUpdate=true;pg.computeVertexNormals();pg.computeBoundingSphere();tip[0]=rr[M];tip[1]=yy[M]};
 const lfT=K.grp(0,0,0);const lq=K.add(G.leafG(),G.lm,0,0,0,lfT);lq.rotation.y=.9;
 // 알맹이 열 쪽
 const sg=new T.SphereGeometry(1,16,14),sp=sg.attributes.position;for(let i=0;i<sp.count;i++){const x=sp.getX(i),y=sp.getY(i),z=sp.getZ(i);sp.setXYZ(i,.43+.42*x-.1*y*y*(1-x)*.5,.7*y,.26*z*(.45+.55*(x+1)/2))}sg.computeVertexNormals();
 const stx=K.tex(128,128,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.strokeStyle='rgba(255,250,235,.95)';x.lineWidth=2;for(let i=0;i<9;i++){x.beginPath();x.moveTo(R()*w,0);x.quadraticCurveTo(R()*w,h/2,R()*w,h);x.stroke()}});const sgm=K.std(0xff9218,.32,{map:stx,emissive:0xff6a00,emissiveIntensity:.18});const fl=K.grp(0,0,0);const SG=[...Array(10)].map((_,i)=>{const p=K.grp(0,0,0,fl);p.rotation.y=i/10*6.283;return K.add(sg,sgm,0,0,0,p)});
 const fly=[...Array(5)].map(()=>{const p=K.grp(0,0,0);p.scale.setScalar(HK);const q=K.add(sg,sgm,-.43,0,0,p);return p});
 // 할머니와 손주
 const skin=K.std(0xe9c9a4,.7);const per=(o)=>{const g=K.grp(0,0,0),c=K.std(o.c,.85),c2=K.std(o.c2,.85);K.add(new T.LatheGeometry([[0,0],[o.w,0],[o.w*1.06,.18],[o.w*.9,.55],[o.w*.62,o.h*.86],[o.w*.36,o.h],[0,o.h+.02]].map(a=>new T.Vector2(...a)),30),c,0,0,0,g);const v=K.add(new T.LatheGeometry([[o.w*.86,.62],[o.w*.65,o.h*.86],[o.w*.4,o.h*1.01]].map(a=>new T.Vector2(...a)),30,.45,5.4),c2,0,0,0,g);v.scale.set(1.05,1,1.05);v.material.side=T.DoubleSide;v.rotation.y=o.f;const hd=K.grp(0,o.h+o.r*.8,0,g);K.add(new T.SphereGeometry(o.r,26,20),skin,0,0,0,hd);const hm=K.std(o.hair,.9);const hr=K.add(new T.SphereGeometry(o.r*1.09,26,18,0,6.29,0,PI*.56),hm,0,.02,0,hd);hr.rotation.z=o.f==0?.55:-.55;if(o.bun)K.add(new T.SphereGeometry(o.r*.42,16,12),hm,-o.r*1.08,.12,0,hd);
  const am=[0,1].map(()=>{const a=K.add(new T.CylinderGeometry(o.a*.8,o.a,1,14),c,0,0,0,S);const h=K.grp(0,0,0);K.add(new T.SphereGeometry(o.a*1.05,16,12),skin,0,0,0,h).scale.set(1,.8,1);for(let k=0;k<4;k++){const f=K.add(new T.CapsuleGeometry(o.a*.27,o.a*.7,4,8),skin,o.a*1.0,.0,(k-1.5)*o.a*.5,h);f.rotation.z=PI/2-.35}const th=K.add(new T.CapsuleGeometry(o.a*.3,o.a*.5,4,8),skin,o.a*.45,o.a*.6,0,h);th.rotation.z=-.8;return{a,h}});g.hd=hd;g.reach=(i,p,s,ry=0)=>{const m=am[i],q=pt(g,s);rod(m.a,q,p);m.h.position.set(...p);m.h.rotation.y=ry};return g};
 const gm=per({c:0x9a5fb8,c2:0xe58aa8,w:1.02,h:1.72,r:.44,hair:0xd4d4da,bun:1,f:0,a:.17}),kd=per({c:0xffc62e,c2:0x3f8fd0,w:.72,h:1.12,r:.42,hair:0x2a2320,f:1,a:.13});
 // 임금님 모자와 일월 병풍
 const kc=K.grp(0,0,0,gm.hd);const kb=K.std(0x3a1420,.5,{emissive:0x2a0a12,emissiveIntensity:.5});K.cyl(.36,.47,.36,kb,0,.2,0,kc,26);K.cyl(.25,.33,.26,kb,-.06,.5,0,kc,24);K.cyl(.485,.485,.08,gd,0,.2,0,kc,26);for(const s of[-1,1]){const w=K.add(new T.SphereGeometry(1,16,12),kb,-.26,.74,s*.18,kc);w.scale.set(.05,.21,.15);w.rotation.x=s*.22}
 const scr=K.tex(512,256,(x,w,h)=>{x.fillStyle='#1f5fae';x.fillRect(0,0,w,h);x.fillStyle='#2f8f5a';for(const[a,b,c]of[[60,120,90],[160,80,100],[256,40,120],[352,80,100],[452,120,90]]){x.beginPath();x.moveTo(a-c,h);x.lineTo(a,b);x.lineTo(a+c,h);x.fill();x.strokeStyle='#1c6a40';x.lineWidth=4;x.stroke()}x.fillStyle='#e2342a';x.beginPath();x.arc(400,52,24,0,7);x.fill();x.fillStyle='#fff6e0';x.beginPath();x.arc(112,52,24,0,7);x.fill();x.fillStyle='#f4f8ff';for(let i=0;i<9;i++){x.beginPath();x.arc(i*64,h+6,38,PI,0);x.fill()}});const bf=K.grp(-2.9,0,-2.55);K.box(4.4,3.3,.12,gd,0,0,-.05,bf);const bp=K.add(new T.PlaneGeometry(4.1,3.0),K.std(0xffffff,.7,{map:scr,emissive:0xffffff,emissiveMap:scr,emissiveIntensity:.18}),0,1.65,.05,bf);bp.castShadow=false;const kg=K.glow(0xffd98a,5.4,0,2.3,.4,bf,0);
 // 이부자리
 const BD=K.grp(3.3,0,.9);K.rbox(2.9,.24,5,.1,0xf6efe2,0,0,0,BD);K.rbox(1.7,.42,.85,.2,0xfdf8ee,0,.24,-1.85,BD);const qt=K.tex(256,256,(x,w,h)=>{x.fillStyle='#d8455a';x.fillRect(0,0,w,h);x.fillStyle='#3f9a6a';x.fillRect(0,0,w,26);x.strokeStyle='#ffd98a';x.lineWidth=5;x.strokeRect(20,36,w-40,h-56);for(let i=0;i<3;i++)for(let j=0;j<3;j++){const a=60+i*68,b=60+j*68;for(let k=0;k<5;k++){x.fillStyle='#ffe6ee';x.beginPath();x.arc(a+Math.cos(k*1.257)*11,b+Math.sin(k*1.257)*11,8,0,7);x.fill()}x.fillStyle='#ffc62e';x.beginPath();x.arc(a,b,6,0,7);x.fill()}});const qg=new T.PlaneGeometry(3.5,4.3,34,34);qg.rotateX(-PI/2);const qp=qg.attributes.position,q0=qp.array.slice();const qm=K.add(qg,K.std(0xffffff,.95,{map:qt,side:T.DoubleSide}),0,.25,.95,BD);const sl=K.grp(0,.95,-1.75,BD);K.add(new T.SphereGeometry(.42,26,20),skin,0,0,0,sl);const sh=K.add(new T.SphereGeometry(.458,26,18,0,6.29,0,PI*.56),K.std(0x2a2320,.9),0,.02,-.02,sl);sh.rotation.x=-.95;
 const moon=new T.PointLight(0x9fc0ff,0,12,1.5);moon.position.set(3,3.2,-3.4);S.add(moon);
 const tP=L(2)+2.3,tD=L(3)-.5;     // 벗기기 시작, 상에 내려놓기
 const A=[[0,2.6,3.9,9.4,.2,1.5,-.3],[X(0),1.4,3.6,7.4,-.1,1.6,-.3],[L(1)+.7,.2,3.0,3.6,-.5,1.95,-.2],[X(1)+.5,-1.0,2.85,3.0,-.52,2.02,-.2]];
 const B=[[L(2)-.25,.5,3.5,6.0,-.6,1.75,.2],[tP,-.1,3.3,4.7,-.65,1.7,1.2],[tP+2.3,-.5,3.5,4.2,-.7,1.72,1.3],[L(3)-.3,-.6,3.5,4.5,-.75,1.4,1.2]];
 const D=[[L(3)-.25,-.3,3.2,6.2,-1.15,1.2,-.1],[X(3),-.9,2.8,5.2,-1.55,1.2,-.3],[X(4)+.5,-.2,3.2,6.2,-1.1,1.2,-.1]];
 const E=[[L(5)-.35,.4,2.9,6.8,-1.5,1.55,-.5],[X(5)+.6,-.6,3.0,6.3,-1.6,1.55,-.5]];
 const F=[[L(6)-.35,.4,3.0,5.8,-1.5,1.2,-.3],[L(6)+3.4,-.05,2.7,4.7,-1.75,1.3,-.4],[X(6)+.3,-.4,2.9,5.2,-1.6,1.25,-.4]];
 const Q=[[L(7)-.35,-.6,3.1,7.6,1.7,1.3,.1],[X(7),.1,3.4,7.8,1.7,1.45,-.4],[DUR,.7,4.0,8.6,1.5,1.7,-1]];
 const arcp=(a,b,u,h)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)+h*Math.sin(PI*u),mix(a[2],b[2],u)];
 return t=>{const m=t<L(2)-.25?A:t<L(3)-.25?B:t<L(5)-.35?D:t<L(6)-.35?E:t<L(7)-.35?F:Q;const c=path(m,t);K.cam(c.slice(0,3),c.slice(3,6),44);st.up(t);K.hud('','',0);K.note('',0);
  const nq=m==Q,dim=nq?sm(X(7)-1.2,X(7)+1.4,t):0;L0.intensity=mix(27,7,dim);K.hemi.intensity=mix(1.25,.62,dim);K.sun.intensity=.25;moon.intensity=nq?mix(6,14,dim):5;
  SN.forEach((s,i)=>{const y=1-((s[1]+t*.09*s[2])%1);so.position.set(wx-1.42+((s[0]*2.84+.12*Math.sin(t*.8+s[3])+2.84)%2.84),1.55+y*2.08,-4.29);so.scale.setScalar(.7+s[2]*.6);so.updateMatrix();sn.setMatrixAt(i,so.matrix)});sn.instanceMatrix.needsUpdate=true;
  // 자리
  const out=[L(3)+.9,L(4)+.3,L(4)+1.5,L(4)+2.7,L(6)+1.0],o4=out[4];
  // 할머니: 몸을 굽혀 가까이 간다
  const p0=sm(L(2)-.1,L(2)+.8,t),p1=sm(L(2)+.9,L(2)+2.1,t),dn=sm(tD-.9,tD,t);
  const bend=m==F?sm(o4+.4,o4+2.3,t)*(1-sm(o4+3.3,o4+4.3,t)):0;
  gm.position.set(nq?.95:-2.75,m==B?.22*p0*(1-p1):0,nq?-.5:.45);gm.rotation.set(0,m==D?.35:m==E?.22:m==F?.5+.25*bend:0,-(m==B?.26*p0*(1-.7*p1):m==D?.07:m==F?.26*bend:0));
  gm.hd.rotation.set(nq?.1:.05*Math.sin(t*.9),m==D?.35:0,nq?-.28:-.12+.05*Math.sin(t*1.4)-(m==F&&t>o4+3?.08*Math.abs(Math.sin((t-o4)*6)):0));
  // 손주: 귤 까는 동안 상을 돌아 할머니 옆으로 엉덩이를 끌고 온다
  const sc=clamp((t-L(2)-.6)/(L(3)-.8-L(2)-.6)),ph=mix(.66,2.36,sc*sc*(3-2*sc)),hop=m==B?.17*Math.abs(Math.sin(sc*PI*8)):0;
  let j=0;[0,1,2,3].forEach(k=>{const a=out[k]+(k?0.95:2.7);if(t>a)j=Math.max(j,Math.exp(-(t-a)*1.3)*Math.abs(Math.sin((t-a)*7)))});
  const up=m==F?sm(o4,o4+1.6,t)*(1-sm(o4+3.4,o4+4.4,t)):0;
  kd.visible=!nq;kd.position.set(2.8*Math.cos(ph)-(m==F?.05:0),hop+(m==D?.22*j:m==A?.05*Math.abs(Math.sin(t*2.4)):.28*up),.5-2.8*Math.sin(ph)+(m==F?.2:0));kd.rotation.set(0,mix(ph,m==F?1.2:1.4,sm(L(3)-.9,L(3)-.2,t)),m==B?.08*Math.sin(sc*PI*8):.12*up);kd.hd.rotation.set(.06*Math.sin(t*1.7),0,(m==D?.10*Math.sin(t*7)*j:0)-.05);
  BK.position.x=mix(BX,.65,m==A?0:m==B?sm(.42,.86,sc):1);
  gm.updateMatrixWorld(true);kd.updateMatrixWorld(true);
  TB.position.set(nq?-2:0,0,nq?1.2:.5);const tx=FX+(nq?-2:0),tz=nq?.7:0;BD.visible=nq;
  // 요 녀석: 집어 들기
  const hp=arcp(H0,PC,p1,.35);hero.visible=t<tP;hero.position.set(...hp);hero.rotation.set(.12*Math.sin(t*1.3),-.5+.35*Math.sin(t*.7)+p1*1.2,.07*Math.sin(t*2));hero.leaf.rotation.z=.16*Math.sin(t*2.3);
  // 껍질과 알맹이
  const op=t<tP;peel.visible=fl.visible=lfT.visible=!op;const u=sm(tP,tP+2.2,t);if(!op){shape(u*.97);const y=mix(PC[1],PT[1]+HK*.98,dn),z=mix(PC[2],PT[2],dn);const px=tx,pz=z+tz;const rot=.7+u*.25;for(const g of[peel,fl]){g.position.set(px,y,pz);g.scale.setScalar(HK);g.rotation.y=rot}fl.position.y=y-HK*.12*u;lfT.scale.setScalar(HK*mix(1,.8,u));lfT.rotation.y=rot;const tr=HK*tip[0]*(u<.02?0:1),ty=HK*tip[1]*mix(.82,1,u);lfT.position.set(px+Math.cos(rot)*tr,y+ty+.02,pz-Math.sin(rot)*tr)}
  // 쪽이 벌어지고 하나씩 나간다
  const sp1=sm(tP+1.4,tP+2.6,t);SG.forEach((s,i)=>{const gone=out.some((a,k)=>i==[2,9,5,7,0][k]&&t>=(k==4?L(6)-.35:a));s.visible=!gone;s.position.x=.05+.10*sp1;s.rotation.z=-.16*sp1});
  const kM=pt(kd.hd,[-.47,-.1,0]),gM=pt(gm.hd,[.49,-.1,0]),F0=[tx-.05,PT[1]+.5,PT[2]];let hand=null,khand=null;
  fly.forEach((f,k)=>{const a=out[k],slow=k==0?2.7:k==4?3.0:.95;const u=clamp((t-a)/slow),w=u*u*(3-2*u);f.visible=(k<4?m==D&&t>=a:m==F)&&u<1;const p=k<4?arcp(F0,kM,w,.3):arcp(pt(kd,[-.82,1.2,.12]),gM,w,.12);f.position.set(...p);f.rotation.set(.3,k==4?2.4:1.2,.15*Math.sin(t*3));f.scale.setScalar(HK*1.15*(1-.75*sm(.93,1,u)));if(f.visible){if(k<4)hand=p;else khand=p}});
  // 손
  const bob=.04*Math.sin(t*1.6),sR=[.45,1.32,.3],sL=[.45,1.32,-.25],R1=[-1.9,1.12,1.0],R2=[-1.95,1.12,.22];let h1=R1,h2=R2;const SH=pt(gm,sR);
  const hold=(p,q)=>{const d=[p[0]-q[0],p[1]-q[1],p[2]-q[2]],n=Math.hypot(...d);return p.map((v,i)=>v-d[i]/n*.24)};const yaw=(q,p)=>Math.atan2(-(p[2]-q[2]),p[0]-q[0]);
  if(m==B){const g=[hp[0]-.36,hp[1]-.05,hp[2]+.1];h1=arcp(R1,g,p0,.1);if(!op){const y=mix(PC[1],PT[1]+HK,dn),w=mix(.3,.62,u)+dn*.3,z=mix(PC[2],PT[2],dn);h1=[FX-w,y-.36+dn*.1,z+.32];h2=[FX-w,y-.36+dn*.1,z-.38]}else h2=arcp(R2,[hp[0]-.42,hp[1]-.25,hp[2]-.32],p1,.15)}
  if(m==D){const back1=(i,e)=>arcp(kM,F0,sm(i,e,t),.25);h1=hold(hand||(t<out[0]?F0:t<out[1]?back1(out[0]+2.75,out[1]-.05):t<out[2]?back1(out[1]+.95,out[2]):t<out[3]?back1(out[2]+.95,out[3]):kM),SH);if(!hand&&t>out[3]+.95)h1=arcp(h1,R1,sm(out[3]+1.0,out[3]+2.1,t),.15)}
  if(m==E){h1=[-1.75,1.14+bob,1.0];h2=[-1.9,1.14-bob,.1]}
  if(m==F){h1=[-1.75,1.12,.95];h2=[-2.0,1.1,.1]}
  if(nq){h1=[2.35,1.12+.16*Math.abs(Math.sin(t*1.7)),.7];h2=[1.9,.75,-.4]}
  gm.reach(0,h1,sR,m==D?yaw(SH,h1):m==B?-.1:0);gm.reach(1,h2,sL,m==B?.1:0);
  if(kd.visible){const th=kd.rotation.y+PI,ks=[-.28,.92,.22],kS=pt(kd,ks);const rest=pt(kd,[-.75,1.0+.25*j,.42]);const r=khand?hold(khand,kS):m==F?arcp(hold(gM,kS),rest,sm(o4+3.0,o4+3.9,t),.1):rest;kd.reach(0,r,ks,khand?yaw(kS,khand):th);kd.reach(1,pt(kd,[-.75,1.0+.25*j,-.42]),[-.28,.92,-.22],th)}else{kd.reach(0,[0,-3,0],[0,-4,0]);kd.reach(1,[0,-3,0],[0,-4,0])}
  // 임금님
  const kk=m==E?back(L(5)+.5,L(5)+1.2,t):0;kc.visible=kk>.01;kc.scale.setScalar(Math.max(.01,kk));kc.position.y=.1+.9*(1-Math.min(1,kk));bf.visible=kk>.01;bf.position.y=mix(-3.4,0,Math.min(1.03,kk));kg.material.opacity=.4*clamp(kk);
  // 잠자리
  if(nq){const br=.05*Math.sin(t*1.5);for(let i=0;i<qp.count;i++){const x=q0[i*3],z=q0[i*3+2],d=Math.abs(x);const f=Math.max(0,1-Math.pow(d/1.45,2));let y=.12+f*(.62+br*(1-Math.abs(z)/2.2))*(1-.45*sm(.2,1.6,z));if(d>1.42)y-=(d-1.42)*1.15;if(z>1.5)y-=(z-1.5)*.55;y+=.02*Math.sin(x*5)*Math.sin(z*4);qp.setY(i,y)}qp.needsUpdate=true;qg.computeVertexNormals();sl.position.y=.92+br*.3}}}
export const cues=(L,X,DUR)=>[[0,'wind',.03,DUR,300,.5,2],[L(1)+.3,'bell',.14,1046,1.3],[L(2)+.8,'pop',.16,360],...[...Array(6)].map((_,i)=>[L(2)+1.1+i*.72,'tick',.09]),[L(2)+2.4,'flap',.2],[L(2)+3.1,'flap',.2],[L(2)+3.8,'flap',.2],[L(3)+3.6,'pop',.28,620],[L(3)+3.75,'bell',.18,1318,1],...[0,1,2].map(i=>[L(4)+1.25+i*1.2,'pop',.22,560+i*70]),[L(5)+.5,'rise',.12,.7,400,1100],[L(5)+1.2,'bell',.24,784,2.4],[L(6)+4,'pop',.24,520],[L(6)+4.2,'bell',.16,1174,1.2],[X(7)+.6,'bell',.12,784,2.5],[X(7)+1.6,'bell',.1,1046,2.8]];
