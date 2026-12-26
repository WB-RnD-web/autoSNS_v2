import {sm,mix,path,back,clamp} from './lib.js';
export const need={map:true};
// 앞: 남극을 자른 모습, 한 칸이 100미터(평균 두께 21칸, 제일 두꺼운 데 48칸, 한라산 19.5칸). 뒤: 우리나라 지도, 한 칸이 11.9킬로미터
export default function(K,L,X,DUR){const {T,R,S,C}=K;const A=K.grp(),M=K.grp();const TOP=21;
  K.clouds(12,1500,260,200,420,.8);
  const bed=[[-170,0],[14,0],[34,-4],[52,-27],[98,-27],[116,-8],[230,-3]];
  const shp=(lo)=>{const s=new T.Shape();s.moveTo(-170,lo?-70:TOP);if(lo)s.lineTo(230,-70);else s.lineTo(230,TOP);[...bed].reverse().forEach(p=>s.lineTo(...p));s.closePath();return s};
  const uvs=(g,k)=>{const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/k,(p.getY(i)-TOP)/k);return g};
  const iT=K.tex(256,512,(x,w,h)=>{const q=x.createLinearGradient(0,0,0,h);q.addColorStop(0,'#e4f6ff');q.addColorStop(.25,'#a6dbf8');q.addColorStop(.6,'#5cb0ea');q.addColorStop(1,'#2a7ecb');x.fillStyle=q;x.fillRect(0,0,w,h);for(let i=0;i<26;i++){x.globalAlpha=.16+R()*.2;x.fillStyle=i%3?'#ffffff':'#3f8fcf';const y=R()*h;x.beginPath();x.moveTo(0,y);for(let j=0;j<=8;j++)x.lineTo(j*32,y+Math.sin(j*.785+i)*5);x.lineTo(w,y+4+R()*8);x.lineTo(0,y+4+R()*8);x.fill()}});
  const G1=new T.ExtrudeGeometry(shp(0),{depth:110,bevelEnabled:false});{const p=G1.attributes.position,u=G1.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/60,1+(p.getY(i)-TOP)/50)}
  K.add(G1,K.std(0xffffff,.45,{map:iT,emissive:0x2f86c8,emissiveIntensity:.16}),0,0,-112,A);
  const rT=K.tex(256,256,(x,w,h)=>{x.fillStyle='#7d6552';x.fillRect(0,0,w,h);for(let i=0;i<300;i++){x.globalAlpha=.25;x.fillStyle=i%2?'#5a4636':'#a48a70';x.beginPath();x.ellipse(R()*w,R()*h,4+R()*16,2+R()*7,R()*3,0,7);x.fill()}});
  const G2=uvs(new T.ExtrudeGeometry(shp(1),{depth:126,bevelEnabled:false}),40);K.add(G2,K.std(0xffffff,1,{map:rT}),0,0,-112,A);
  const snow=K.box(400,1.2,112,0xffffff,30,TOP-.2,-57,A);
  const fr=new T.Mesh(new T.ExtrudeGeometry(shp(0),{depth:13,bevelEnabled:false}),new T.MeshStandardMaterial({color:0x9fd6f7,transparent:true,opacity:.17,depthWrite:false,roughness:.1,emissive:0x4f9fd8,emissiveIntensity:.25}));fr.position.z=-1;fr.renderOrder=5;A.add(fr);
  const edge=K.box(400,.7,.7,new T.MeshBasicMaterial({color:0xffffff}),30,TOP-.3,11.8,A);
  for(let i=0;i<13;i++){const h=16+R()*26;const q=K.add(new T.ConeGeometry(h*1.1,h,6),K.std(0xe3f1fa,.8,{flatShading:true}),-150+i*30+R()*12,TOP+h/2-2,-75-R()*22,A);q.rotation.y=R()*3}
  K.inst(new T.OctahedronGeometry(1,0),K.std(0xaadaf5,.25,{flatShading:true}),40,(o,c,i)=>{const s=1.2+R()*3;o.position.set(-150+R()*360,TOP+s*.4,-8-R()*40);o.scale.set(s*.6,s,s*.6);o.rotation.y=R()*6},A);
  const sea=new T.Mesh(new T.PlaneGeometry(1600,500,60,20),K.std(0x2f7fba,.3));sea.rotation.x=-Math.PI/2;sea.position.set(0,-46,250);A.add(sea);
  const fall=K.fall(340,[150,70,90],new T.SphereGeometry(.22,5,4),new T.MeshBasicMaterial({color:0xffffff}));
  // 한라산
  const halla=()=>{const g=K.grp(0,0,0,A);const P=[[19,0],[15.5,2.4],[11.5,5.6],[8,9.6],[5.4,14],[3.6,18],[2.9,19.5],[2.2,19.3],[1.5,18.4],[0,18.2]].map(a=>new T.Vector2(...a));const ge=new T.LatheGeometry(P,40).toNonIndexed();ge.computeVertexNormals();const p=ge.attributes.position,cl=[],c=new T.Color();for(let i=0;i<p.count;i+=3){const y=(p.getY(i)+p.getY(i+1)+p.getY(i+2))/3;c.setHex(y<4?0x7fb35a:y<9.5?0x4f8f4a:y<14.5?0x7c8a52:0x8a7a6a);const k=.92+R()*.16;for(let j=0;j<3;j++)cl.push(c.r*k,c.g*k,c.b*k)}ge.setAttribute('color',new T.Float32BufferAttribute(cl,3));K.add(ge,new T.MeshStandardMaterial({vertexColors:true,roughness:1,emissive:0x24401c,emissiveIntensity:.35}),0,0,0,g);
    const lk=K.add(new T.CircleGeometry(1.7,24),K.std(0x2f7fe0,.1,{emissive:0x1f5fc0,emissiveIntensity:.5}),0,18.6,0,g);lk.rotation.x=-Math.PI/2;g.scale.z=.3;return g};
  const h1=halla(),h2=halla(),h3=halla();const puff=[K.smoke(12,{}),K.smoke(12,{}),K.smoke(12,{})];
  const rA=K.ruler(48,10,48.5,12.6,A);rA.position.y=-27;
  // ── 지도 ──
  const lon=[122.5,133.5],lat=[32,40.6],w=82,kk=w/(11*Math.cos(36.3*Math.PI/180)),KM=111.2/kk;
  const mp=K.map({lon,lat,w,h:.9,land:0xb9cf8c,sea:0x3f93cf,hl:{'South Korea':0xf0d27a}},M);const V=(la,lo,h=1.4)=>mp.at(la,lo,h);
  const kr=mp.land['South Korea'],HI=264/KM;const iM=K.std(0xcfeeff,.25,{emissive:0x5fb0e6,emissiveIntensity:.3});
  kr.geometry.computeBoundingBox();const gh=kr.geometry.boundingBox.max.y,blk=K.add(kr.geometry,[iM,iM],0,0,0,M);const cap=K.add(kr.geometry,K.std(0xffffff,.6,{emissive:0xbfe4fa,emissiveIntensity:.25}),0,0,0,M);
  const lines=[1,2,3,4].map(i=>{const m=K.add(kr.geometry,K.std(0x9ad2f4,.3,{emissive:0x3f8fd0,emissiveIntensity:.3}),0,0,0,M);return m});
  const sD=V(37.5665,126.978),dD=V(35.8714,128.6014),LD=237/KM;                       // 서울에서 대구
  const rd=K.grp(...dD,M);const rb=K.box(LD,.35,.9,new T.MeshBasicMaterial({color:0xff7a1f,toneMapped:false}),-LD/2,0,0,rd);for(let i=0;i<9;i++)K.box(LD/22,.1,.16,new T.MeshBasicMaterial({color:0xffffff}),-LD*(i+.5)/9,.33,0,rd);
  const e1=K.add(new T.SphereGeometry(.8,18,14),new T.MeshBasicMaterial({color:0xe23a2a}),0,.4,0,rd),e2=K.add(new T.SphereGeometry(.8,18,14),new T.MeshBasicMaterial({color:0xe23a2a}),-LD,.4,0,rd);
  const RY=Math.atan2(sD[2]-dD[2],-(sD[0]-dD[0]));
  const gi=K.add(new T.DodecahedronGeometry(1,1),K.std(0xf0faff,.3,{flatShading:true,emissive:0x8fccf0,emissiveIntensity:.35}),0,0,0,M),GP=V(36.2,132.2,0);const pool=K.add(new T.CylinderGeometry(1,1,.12,40),K.std(0x8fdcff,.1,{emissive:0x3f9fe0,emissiveIntensity:.5}),GP[0],.12,GP[2],M);
  const CUT=L(3)-.12;
  const a=[[0,-64,34,58,-20,16,0],[X(0),-34,17,64,-24,8,0],[L(1)+1.2,-14,17,52,-24,13,0],[X(1)+.4,-28,13,47,-25,9,0],[L(2)+.6,34,14,72,42,2,0],[X(2)-.8,76,2,88,71,-10,0],[CUT,82,-1,82,72,-10,0]];
  const b=[[CUT,10,46,52,3,-1,4],[X(3),16,34,56,3,0,3],[L(4)+1.5,28,24,62,3,6,2],[X(4),34,20,60,4,7,0],[L(5)+1,30,20,56,8,7,0],[X(5)+.6,20,17,60,9,7,0],[L(6)+1,16,24,58,13,4,0],[DUR,26,20,50,15,4,0]];
  return t=>{const w2=t>=CUT;A.visible=!w2;M.visible=w2;const c=path(w2?b:a,t);K.cam(c.slice(0,3),c.slice(3,6),44);
    if(w2)K.env('day','gold',.3,260,900,60,4,0,0);else K.env('ice','ice',0,220,1500,90,c[3],0,0);K.note('',0);fall(t,.12,C.position.x,C.position.y-40,C.position.z-50,w2?0:1);
    const d=(g,at,x,y0,i)=>{const k=sm(at,at+1.5,t),b2=1-Math.pow(1-k,2);g.visible=t>at&&!w2;g.position.set(x,mix(y0+46,y0,b2),5.5);const pp=clamp((t-at-1)/1.6);puff[i](t,x,TOP+1,6,{rise:9,size:10,spread:14,wind:2,a:(!w2&&pp>0&&pp<1)?.8*(1-pp):0})};
    d(h1,L(1)+.3,-24,0,0);d(h2,L(2)+1.1,75,-27,1);d(h3,L(2)+2.5,75,-7.5,2);
    rA.set(sm(L(2)+.4,L(2)+1.6,t));rA.visible=t>L(2)+.4;
    // 얼음 쌓기
    const g=sm(L(4)+.1,X(4)-.3,t),H=Math.max(.02,HI*g);blk.visible=cap.visible=g>.004;blk.scale.y=H/gh;blk.scale.x=blk.scale.z=1;blk.position.y=.05;cap.scale.set(1,.6/gh,1);cap.position.y=H-.3;
    lines.forEach((m,i)=>{const y=HI*(i+1)/5;m.visible=H>y+.3;m.scale.set(1.004,.28/gh,1.004);m.position.set(0,y,0)});
    // 서울에서 대구까지 놓인 길이 벌떡 일어선다
    const o=back(L(3)+1.2,L(3)+2,t),q=sm(L(5)-.2,L(5)+.8,t),r=back(L(5)+1.1,L(5)+2.3,t);rd.visible=o>.01;rd.scale.set(1,Math.max(.01,o),Math.max(.01,o));const E=V(35.6,130.2,.6);rd.position.set(mix(dD[0],E[0],q),mix(dD[1]+.2,.8,q),mix(dD[2],E[2]+5,q));rd.rotation.set(0,mix(RY,0,q),-r*Math.PI/2);
    rd.updateMatrixWorld(true);const pS=new T.Vector3(-LD,.4,0),pD=new T.Vector3(0,.4,0);rd.localToWorld(pS);rd.localToWorld(pD);const ls=sm(L(3)+1.8,L(3)+2.2,t)*(1-sm(L(4),L(4)+.5,t))+sm(L(5)+.6,L(5)+1,t)*(1-sm(L(6)-.1,L(6)+.3,t));K.lab('s','서울',pS.x,pS.y+2.2,pS.z,ls);K.lab('d','대구',pD.x+(q>.5?3.4:0),pD.y+(q>.5?.4:2.4),pD.z,ls);
    // 그린란드 몫: 열에 하나
    const gk=back(L(6)+.2,L(6)+1.1,t),ml=sm(X(6)-1.2,DUR,t),gr=HI*.34;gi.visible=gk>.01;gi.scale.set(gr*gk*(1-.35*ml)+.01,gr*.85*gk*(1-.5*ml)+.01,gr*gk*(1-.35*ml)+.01);gi.position.set(GP[0],gr*.55*gk*(1-.5*ml),GP[2]);const pr=gr*(1+1.5*ml);pool.visible=ml>.01;pool.scale.set(pr,1,pr);
    K.lab('g','그린란드 얼음',GP[0],gr*2,GP[2],sm(L(6)+.9,L(6)+1.3,t));K.lab('n','남극 얼음',4,HI+3,-2,sm(L(6)+.9,L(6)+1.3,t));
    K.lab('h','한라산',-24,mix(22,8,sm(L(1)+.3,L(1)+1.8,t))+0,12,0);
    const hu=sm(.6,1,t)*(1-sm(CUT-.4,CUT-.1,t)),h4=sm(L(4)+.1,L(4)+.5,t);if(w2)K.hud(Math.round(264*g/4)*4>=260?'260km':Math.round(264*g/4)*4+'km','쌓은 얼음 높이',h4);else K.hud(t<L(2)+.2?'2km':(Math.round(mix(21,47.8,sm(L(2)+.2,L(2)+1.6,t)))/10).toFixed(1)+'km',t<L(2)+.2?'얼음 평균 두께':'제일 두꺼운 얼음',hu)}}
export const cues=(L,X,DUR)=>[[0,'wind',.09,L(3),620,.5,.6],[L(1)+.3,'whoosh',.24,1.4,900,160],[L(1)+1.5,'thud',.4,62,.7],[L(2)+.4,'rise',.12,1.6,200,460],[L(2)+1.1,'whoosh',.2,1.3,900,160],[L(2)+2.3,'thud',.36,66,.6],[L(2)+3.7,'thud',.36,74,.6],[L(3)-.1,'whoosh',.18,1,300,1200],[L(3)+1.3,'pop',.22,520],[L(4)+.1,'rise',.2,X(4)-L(4)-.6,130,560],[X(4)-.4,'bell',.22,740,1.6],[L(5)-.1,'whoosh',.18,1,300,900],[L(5)+1.1,'whoosh',.24,1.1,200,1300],[L(5)+2.2,'thud',.3,110,.4],[L(6)+.3,'pop',.24,420],[X(6)-1,'drip',.24,560],[X(6)-.5,'drip',.2,680],[X(6),'drip',.22,620]];
