import {sm,mix,path,back,clamp} from './lib.js';
export const need={map:true};
// 따라가는 대원(주황 옷, 빨간 털모자). 모든 장면에서 같은 모양
const hero=(K,p,c=0xf07a1c,hat=0xd8261c)=>{const T=K.T,g=K.doll({color:c},p),r=K.std(hat,.85);K.add(new T.SphereGeometry(.34,20,12,0,6.3,0,1.45),r,0,1.55,0,g);K.cyl(.36,.36,.13,r,0,1.53,0,g,20);K.add(new T.SphereGeometry(.12,12,10),K.std(0xfff6e8,.9),0,1.97,0,g);K.cyl(.29,.35,.17,0xfff0d8,0,1.17,0,g,18);
  g.arm=[-1,1].map(s=>{const a=K.grp(0,1.05,s*.33,g);K.add(new T.CapsuleGeometry(.095,.4,5,10),K.std(c,.75),0,-.24,0,a);K.add(new T.SphereGeometry(.11,10,8),K.std(0xe9c9a4,.7),0,-.52,0,a);a.rotation.x=-s*.25;return a});return g};
// 기지: 기둥 위에 뜬 세 갈래 파란 건물
const base=(K,x,y,z,k,ry)=>{const T=K.T,g=K.grp(x,y,z);g.scale.setScalar(k);g.rotation.y=ry;const b=K.std(0x1f5fa8,.5,{emissive:0x0c2a52,emissiveIntensity:.5}),o=K.std(0xf07a1c,.55,{emissive:0x5a2404,emissiveIntensity:.4}),w=K.std(0xf4f7fa,.6),st=K.std(0xd5dce3,.7);g.wm=K.std(0xcfeaff,.2,{emissive:0xffd27a,emissiveIntensity:.12});
  for(let i=0;i<3;i++){const h=K.grp(0,0,0,g);h.rotation.y=i*2.0944;K.rbox(24,6.6,8.6,1.5,b,14,3.4,0,h);K.rbox(24.3,.8,8.9,.3,w,14,6.3,0,h);K.rbox(2.6,6,7.6,1.2,o,26,3.7,0,h);for(let j=0;j<8;j++)for(const q of[4.5,7.5])K.box(1.5,1.3,8.8,g.wm,5+j*2.6,q,0,h);K.box(.3,3.6,5.6,g.wm,27.2,4.8,0,h);for(const a of[7,15,23])for(const s of[-2.8,2.8])K.cyl(.38,.5,5,st,a,-1.4,s,h,10)}
  K.cyl(7.4,7.4,7.4,b,0,3.2,0,g,6);K.cyl(4.2,5.4,2.2,w,0,10.6,0,g,24);K.cyl(4.3,4.3,1.1,g.wm,0,11.2,0,g,24);K.cyl(1,4.4,1,o,0,12.8,0,g,24);K.cyl(.12,.16,8,w,0,13.6,0,g,8);return g};
// 태극기
const flag=(K,x,y,z,h,p)=>{const T=K.T,g=K.grp(x,y,z,p);K.cyl(.05*h/6,.07*h/6,h,0xd8dee4,0,0,0,g,8);const tx=K.tex(480,320,(c,w,q)=>{c.fillStyle='#fff';c.fillRect(0,0,w,q);c.translate(w/2,q/2);const r=q/4,a=Math.atan2(q,w);c.save();c.rotate(a);c.fillStyle='#cd2e3a';c.beginPath();c.arc(0,0,r,Math.PI,0);c.fill();c.fillStyle='#0047a0';c.beginPath();c.arc(0,0,r,0,Math.PI);c.fill();c.fillStyle='#cd2e3a';c.beginPath();c.arc(-r/2,0,r/2,0,7);c.fill();c.fillStyle='#0047a0';c.beginPath();c.arc(r/2,0,r/2,0,7);c.fill();c.restore();
  // 네 모서리 괘: 건(왼쪽 위) 감(오른쪽 위) 이(왼쪽 아래) 곤(오른쪽 아래). 안쪽 줄부터
  c.fillStyle='#111';[[-1,-1,[1,1,1]],[1,-1,[0,1,0]],[-1,1,[1,0,1]],[1,1,[0,0,0]]].forEach(([sx,sy,b])=>{c.save();c.rotate(Math.atan2(sy*q,sx*w));b.forEach((s,i)=>{const u=r*1.5+i*r*.25;if(s)c.fillRect(u,-r/2,r*.167,r);else{c.fillRect(u,-r/2,r*.167,r*.46);c.fillRect(u,r*.04,r*.167,r*.46)}});c.restore()})});
  const f=new T.Mesh(new T.PlaneGeometry(h*.5,h*.333,14,1),new T.MeshStandardMaterial({map:tx,side:T.DoubleSide,roughness:.9,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:.35}));f.position.set(h*.255,h*.82,0);f.castShadow=true;g.add(f);const P=f.geometry.attributes.position;g.up=t=>{for(let i=0;i<P.count;i++){const u=P.getX(i)/(h*.5)+.5;P.setZ(i,Math.sin(u*7-t*5)*.035*h*u)}P.needsUpdate=true};return g};
// 아델리펭귄(앞은 +x, 키 0.84에 k를 곱한다)
const pen=(K,p,k=1,chick=false)=>{const T=K.T,g=K.grp(0,0,0,p);g.scale.setScalar(k);const B=K.std(chick?0x7f828b:0x20262f,.6),W=K.std(chick?0xa6a9b2:0xffffff,.7),e=(m,x,y,z,a,b,c)=>{const q=K.add(new T.SphereGeometry(1,18,14),m,x,y,z,g);q.scale.set(a,b,c);return q};
  g.body=e(B,0,.36,0,.17,.35,.19);g.bel=e(W,.055,.34,0,.145,.3,.155);g.hd=K.grp(.02,.7,0,g);const h=(m,x,y,z,r)=>{const q=K.add(new T.SphereGeometry(r,14,10),m,x,y,z,g.hd);return q};h(B,0,.03,0,.125);for(const s of[-1,1]){h(K.std(0xffffff,.5),.075,.055,s*.075,.036);h(K.std(0x10131a,.3),.095,.056,s*.086,.022)}K.add(new T.ConeGeometry(.04,.13,10),K.std(chick?0x3a3d44:0xb5532a,.6),.17,.02,0,g.hd).rotation.z=-1.57;
  g.fl=[-1,1].map(s=>{const f=K.grp(0,.52,s*.17,g),q=K.add(new T.SphereGeometry(1,12,8),B,0,-.16,s*.02,f);q.scale.set(.065,.19,.025);f.rotation.x=-s*.25;return f});for(const s of[-1,1])K.rbox(.17,.04,.1,.015,0xe58a5a,.06,0,s*.08,g);return g};
export default function(K,L,X,DUR){const {T,R,S,C}=K;
  const st=K.stage('sea',{sky:'ice',wave:.22,coast:false,color:0x2c78ad});
  const snow=K.std(0xf3f7fb,.95),cliff=K.std(0xb9dcf0,.6,{flatShading:true});
  // 얼음 땅과 산
  K.cyl(150,168,12,cliff,95,-3.4,-205,S,34);K.cyl(150,150,.5,snow,95,8.4,-205,S,60);
  const hm=new T.MeshStandardMaterial({color:0xdfeaf5,roughness:1,flatShading:true}),rk=new T.MeshStandardMaterial({color:0x8fa3b8,roughness:1,flatShading:true});
  for(let i=0;i<26;i++){const x=-1300+i*104+R()*50,h=110+R()*150;K.add(new T.ConeGeometry(h*1.25,h,7),i%4?hm:rk,x,h/2-6,-1150-R()*260)}
  for(let i=0;i<9;i++){const s=K.add(new T.SphereGeometry(1,20,12),snow,30+i*22+R()*10,8,-250-R()*50);s.scale.set(26+R()*18,7+R()*9,20)}
  const B=base(K,72,10,-142,1,.75),F=flag(K,92,8.8,-112,15);
  // 갈라지는 바다 얼음
  const ZS=-3,PL=[];for(let i=0;i<22;i++)for(let j=0;j<13;j++){const x=-150+i*15+(j%2)*7.5+R()*3,z=-66+j*12.5+R()*3;if(z<-52&&x>-20)continue;PL.push([x,z,5.9+R()*2.6,R()*6,R()])}
  const pg=new T.CylinderGeometry(1,.96,1,7);const ice=K.inst(pg,K.std(0xffffff,.8,{flatShading:true}),PL.length,(o,c,i)=>{const v=.93+PL[i][4]*.07;c.setRGB(v*.97,v,v)}),io=new T.Object3D();
  const NB=70,bits=K.inst(new T.DodecahedronGeometry(1,0),K.std(0xe4f3fc,.5,{flatShading:true}),NB,()=>{}),bq=[...Array(NB)].map(()=>[R(),R(),R(),R()]);
  // 얼음 깨는 빨간 배
  const ship=K.ship({kind:'ferry',len:74,color:0xd8281c,wake:false}),smk=K.smoke(9,{color:0xe8e4de});K.box(9,1,6,0xf0a01c,-14,14.6,0,ship);K.cyl(.3,.4,9,0xf4f7fa,8,14,0,ship,8);
  const bow=t=>t<X(1)?mix(-20,9,t/X(1)):9+8*(1-Math.exp(-(t-X(1))/4));
  // 얼음판 위 구경꾼 펭귄
  const PP=[[13.6,9.4],[16.4,8.6],[18.6,10.6]],PS=PP.map(()=>{const g=pen(K,S,2.7);g.rotation.y=-2.5;return g});K.cyl(5.6,6.6,2.4,cliff,16.2,.2,9.8,S,8);K.cyl(5.6,5.6,.3,snow,16.2,2.5,9.8,S,8);
  // 해: 하늘을 옆으로 굴러간다
  const sunD=new T.Mesh(new T.SphereGeometry(1,28,18),new T.MeshBasicMaterial({color:0xfff6d0,fog:false,toneMapped:false})),sg=K.glow(0xffd98a,1,0,0,0,S,.9),sg2=K.glow(0xffb45a,1,0,0,0,S,.45);S.add(sunD);
  const gl=new T.Mesh(new T.PlaneGeometry(110,900),new T.MeshBasicMaterial({map:K.glowT,color:0xffd59a,transparent:true,opacity:.6,blending:T.AdditiveBlending,depthWrite:false,fog:false}));gl.rotation.x=-Math.PI/2;S.add(gl);
  const setSun=(ph,el,at,ext)=>{const d=[Math.cos(ph)*Math.cos(el),Math.sin(el),Math.sin(ph)*Math.cos(el)],p=C.position;sunD.position.set(p.x+d[0]*3600,p.y+d[1]*3600,p.z+d[2]*3600);sunD.scale.setScalar(150);sg.position.copy(sunD.position);sg.scale.setScalar(1500);sg2.position.copy(sunD.position);sg2.scale.setScalar(3600);
    K.sky.material.uniforms.dir.value.set(...d);const e=Math.max(el,.3),n=ext*3;K.sun.position.set(at[0]+Math.cos(ph)*Math.cos(e)*n,at[1]+Math.sin(e)*n,at[2]+Math.sin(ph)*Math.cos(e)*n);K.hemi.intensity=1.75;K.hemi.color.setHex(0xd4e6ff);K.hemi.groundColor.setHex(0xa9c3e2);K.sun.color.setHex(0xffe0b0);K.sun.intensity=2.6;gl.position.set(p.x+d[0]*420,.9,p.z+d[2]*420);gl.rotation.z=-ph-Math.PI/2};
  // 지구본
  const GP=[0,1500,0],TG=K.grp(...GP),G=K.globe(26,{hl:{'South Korea':'#ff4a2c'}},TG);TG.rotation.z=.75;K.clouds(12,230,1478,60,120,.8);G.face(-6,141);
  const v3=(a,b)=>new T.Vector3(...G.at(a,b,0)).normalize(),a0=v3(36.5,127.8),a1=v3(-74.6,164.2),an=a0.angleTo(a1),arc=[...Array(24)].map((_,i)=>{const k=i/23,p=a0.clone().multiplyScalar(Math.sin((1-k)*an)).addScaledVector(a1,Math.sin(k*an)).divideScalar(Math.sin(an));return p.multiplyScalar(26.3+3.4*Math.sin(k*Math.PI)).toArray()});
  const rt=K.route(arc,{color:0xff5a2c,w:.34},G),pl=K.plane({len:7,color:0xffffff},G),mm=new T.Matrix4();
  // 양쪽에 뜬 작은 세상: 왼쪽은 눈 오는 우리 동네, 오른쪽은 해 뜬 기지
  const isl=(x,y)=>{const g=K.grp(x,GP[1]+y,20);K.cyl(9.4,7,2.4,cliff,0,-2.4,0,g,14);K.cyl(9.5,9.4,.5,snow,0,-.3,0,g,30);return g},gK=isl(-27,-3.5),gA=isl(27,-8.5);
  const hs=K.house({w:8,d:6,h:4,rh:3,wall:0xf4e2c4,roof:0x3f5f8a,chim:false,ry:.35},gK);hs.wm.emissiveIntensity=1.6;hs.position.set(-1,.2,-1);for(const s of[-1,1]){const q=K.box(5.4,.5,7.4,snow,s*2.15,5.35,0,hs);q.rotation.z=-s*.64}for(const [x,z,h]of[[5.2,-2,7],[6.6,1.4,5]]){K.cyl(.3,.4,1.4,0x6b4a34,x,.2,z,gK,8);for(let i=0;i<3;i++)K.add(new T.ConeGeometry(h*(.3-.07*i),h*.42,9),i%2?snow:K.std(0x3f7a52,.9,{flatShading:true}),x,1.6+h*(.16+.24*i),z,gK)}
  const bb=base(K,0,0,0,.27,.75);gA.add(bb);bb.position.set(0,.2,-.5);
  const FN=60,fl=K.inst(new T.SphereGeometry(.26,6,5),new T.MeshBasicMaterial({color:0xffffff,toneMapped:false}),FN,()=>{},gK),fq=[...Array(FN)].map(()=>[R()*6.3,Math.sqrt(R())*8.6,R()]);
  const sn=K.grp(0,0,0,gA);K.add(new T.SphereGeometry(1.7,18,14),new T.MeshBasicMaterial({color:0xffe27a,toneMapped:false}),0,0,0,sn);K.glow(0xffc84a,11,0,0,0,sn,.9);
  // 주인공
  const H=hero(K,S),sled=K.grp(0,0,0,S);K.rbox(2.2,.16,1.1,.06,0xb06a34,0,.22,0,sled);for(const s of[-.45,.45])K.rbox(2.6,.1,.12,.04,0xd8281c,.1,.02,s,sled);K.rbox(.9,.75,.9,.06,0xe8c07a,-.5,.38,0,sled);K.rbox(.8,.6,.8,.06,0x6fb0e0,.45,.38,0,sled);const rope=K.cyl(.03,.03,1,0x6a4a2c,0,0,0,S,6);
  const c1=[[0,19,4.4,25,-16,8,-9],[L(1)+.5,22,5,27,-8,8,-9],[X(1),30,8,34,5,6,-9],[L(2)+1.5,46,16,-72,72,11,-141],[L(3),52,16,-86,73,11,-142]],c3=[[L(3)-.3,-10,1504,98,0,1495,0],[L(4),4,1500,86,0,1492.8,0],[L(5),12,1497,84,.5,1492.8,0]];
  const c5=[[L(5)-.3,50,46,-26,72,12,-142],[L(6)-.25,64,42,-24,72,12,-142]],c6=[[L(6)-.3,47.6,11,-93,56.5,10.4,-108],[DUR,48.4,11.6,-97,59,11.6,-116]];
  const hz=t=>mix(-99.5,-108,sm(L(6)-.4,DUR+2,t)*1.2);
  return t=>{const gb=t>L(3)-.22&&t<L(5)-.22,tl=t>=L(5)-.22&&t<L(6)-.22,cl=t>=L(6)-.22;const c=path(gb?c3:tl?c5:cl?c6:c1,t);K.cam(c.slice(0,3),c.slice(3,6),gb?40:tl?50:46);
    const at=gb?GP:tl?[72,9,-142]:cl?[56,9,-104]:t>L(2)?[60,6,-100]:[0,0,0],ext=gb?50:tl?80:cl?16:70;st.up(t,{at,ext,near:gb?400:300,far:4200});
    // 해 자리: 밤 열두 시엔 낮게, 하루를 돌 때는 오른쪽에서 왼쪽으로
    const day=clamp((t-L(5)-.4)/(X(5)-L(5)-.2)),ph=tl?-1.2-day*6.283:cl?-1.12:-1.95,el=tl?.36-.21*Math.cos(day*6.283):.15;
    if(gb){K.sky.material.uniforms.dir.value.set(-.6,.3,-.7);K.sun.position.set(GP[0]+40,GP[1]+60,GP[2]+120);K.hemi.intensity=1.8}else setSun(ph,el,at,ext);
    sunD.visible=sg.visible=!gb;sg2.visible=!gb&&!tl;gl.visible=!gb&&!tl;if(tl){const q=[72+Math.cos(ph)*54,24+9*(1-Math.cos(day*6.283)),-142+Math.sin(ph)*54];sunD.position.set(...q);sunD.scale.setScalar(5.2);sg.position.set(...q);sg.scale.setScalar(44);K.sky.material.uniforms.dir.value.set(0,-1,0)}
    const hr=Math.floor(day*24+.02)%24,ht=hr==0||hr==24?'밤 12시':hr<6?'새벽 '+hr+'시':hr<12?'아침 '+hr+'시':hr==12?'낮 12시':hr<18?'낮 '+(hr-12)+'시':hr<21?'저녁 '+(hr-12)+'시':'밤 '+(hr-12)+'시';
    if(tl)K.hud(ht,'해가 안 져요',1);else if(gb)K.hud('','',0);else K.hud('밤 12시','남극 장보고기지',cl?1:sm(.05,.4,t));K.note('',0);
    F.up(t);
    // 배와 얼음
    const bx=bow(t),rise=.9*Math.abs(Math.sin(t*1.25))*(1-sm(X(1),X(1)+2,t));ship.position.set(bx-37,.6+rise*.5,ZS);ship.rotation.z=.028*Math.sin(t*1.25)*(1-sm(X(1),X(1)+2,t));smk(t,bx-68,20,ZS,{rise:13,size:6,wind:-14});
    PL.forEach((q,i)=>{const s=q[1]>=ZS?1:-1,d=Math.abs(q[1]-ZS),u=clamp((bx-q[0]+3)/13),k=d<9.5?u:d<18?u*.35:0,e=k*k*(3-2*k);io.position.set(q[0]+e*2,.35+.1*Math.sin(t*.9+q[3])-(d<9.5?.25*e:0),q[1]+s*e*(d<9.5?12.5-d*.72:3));io.rotation.set(s*(d<9.5?Math.sin(u*3.14)*.75+e*.1:.05*e),q[3],0);const r=q[2]*(1-.34*(d<9.5?e:0));io.scale.set(r,1.15,r);io.updateMatrix();ice.setMatrixAt(i,io.matrix)});ice.instanceMatrix.needsUpdate=true;
    const on=1-sm(X(1)-.3,X(1)+1,t);bq.forEach((b,i)=>{const k=(t*.75+b[0])%1,s=i%2?1:-1;io.position.set(bx-1-b[1]*9+k*4,.6+9*b[3]*k*(1-k)*4*.55,ZS+s*(2.5+b[2]*2+k*8));io.rotation.set(t*3*b[1]+i,t*2+i,0);io.scale.setScalar(on*(.25+.75*b[2])+.001);io.updateMatrix();bits.setMatrixAt(i,io.matrix)});bits.instanceMatrix.needsUpdate=true;bits.visible=on>.01;
    PS.forEach((g,i)=>{const h=Math.abs(Math.sin(t*4.4+i*1.3))*.28*(1-sm(X(1),X(1)+.6,t));g.position.set(PP[i][0],2.8+h,PP[i][1]);g.hd.rotation.y=.5*Math.sin(t*1.7+i*2);g.fl.forEach((f,j)=>f.rotation.x=(j?-1:1)*-(.3+.7*Math.abs(Math.sin(t*5+i))))});
    // 지구본: 길, 비행기, 겨울 집, 여름 기지
    TG.visible=gb;if(gb){const k=sm(L(3)+.3,L(3)+4,t);rt.set(k);const kk=clamp(k,.02,.98),p=rt.pt(kk),d=rt.dir(kk),n=p.clone().normalize(),z=new T.Vector3().crossVectors(d,n).normalize(),y=new T.Vector3().crossVectors(z,d);mm.makeBasis(d,y,z);pl.quaternion.setFromRotationMatrix(mm);pl.position.copy(p).addScaledVector(n,1.2);pl.visible=k<.99;
      const w=back(L(4)+1.7,L(4)+2.3,t),v=back(L(4)+3.6,L(4)+4.2,t);gK.visible=w>.01;gK.scale.setScalar(Math.max(.01,w));gA.visible=v>.01;gA.scale.setScalar(Math.max(.01,v));
      fq.forEach((q,i)=>{const h=(1-(q[2]+t*.35)%1)*13;io.position.set(Math.cos(q[0])*q[1],h,Math.sin(q[0])*q[1]);io.rotation.set(0,0,0);io.scale.setScalar(1);io.updateMatrix();fl.setMatrixAt(i,io.matrix)});fl.instanceMatrix.needsUpdate=true;
      sn.position.set(6.5*Math.cos(t*1.3),10+1.2*Math.sin(t*1.3),2.5*Math.sin(t*1.3));sn.visible=v>.01;sn.scale.setScalar(Math.max(.01,v))}
    if(!gb){gK.visible=gA.visible=false}TG.updateWorldMatrix(true,true);const pk=G.localToWorld(a0.clone().multiplyScalar(26)),pa=G.localToWorld(a1.clone().multiplyScalar(26));
    K.lab('k','우리나라',pk.x-1,pk.y+1.5,pk.z,gb?sm(L(3)+.2,L(3)+.6,t)*(1-sm(L(4)+1,L(4)+1.4,t)):0);K.lab('a','장보고기지',pa.x+1,pa.y+3,pa.z,gb?sm(L(3)+3.4,L(3)+3.9,t)*(1-sm(L(4)+1,L(4)+1.4,t)):0);
    K.lab('w','우리는 겨울',-27,GP[1]+9,20,gb?sm(L(4)+2,L(4)+2.5,t):0);K.lab('s','거기는 여름',27,GP[1]+6.5,20,gb?sm(L(4)+4,L(4)+4.5,t):0);
    // 썰매 끄는 대원
    H.visible=sled.visible=rope.visible=tl||cl;const z=hz(t),sw=Math.sin(t*6);H.position.set(54.8,8.9+.05*Math.abs(sw),z);H.rotation.y=Math.PI/2-.15;H.rotation.z=.05*sw;H.arm[0].rotation.z=-.5;const wv=sm(X(6)-1.2,X(6)-.7,t);H.arm[1].rotation.z=mix(.5*sw,2.7+.3*Math.sin(t*9),wv);sled.position.set(54.4,8.92,z+2.9);sled.rotation.y=Math.PI/2-.1;rope.position.set(54.5,9.55,z+1.05);rope.scale.y=1.7;rope.rotation.set(1.2,0,.1);
  }}
export const cues=(L,X,DUR)=>[[.1,'bell',.16,440,2],[0,'wind',.05,DUR,420,.3,1],...[.5,1.7,3,4.3,5.5,6.8,8.1,9.4,10.7].flatMap(t=>[[t,'thud',.3,58,.7],[t+.12,'whoosh',.12,.6,900,5000]]),[L(1)+3.6,'horn',.18,105,1.8],[L(2)+.6,'whoosh',.08,1.6],[L(3)-.1,'whoosh',.1,1],[L(3)+.4,'rise',.07,3.4,260,620],[L(3)+4,'pop',.2,520],[L(4)+1.8,'pop',.22,420],[L(4)+3.7,'pop',.22,620],[L(5)+.3,'rise',.06,6,220,520],...[...Array(12)].map((_,i)=>[L(5)+.6+i*.58,'tick',.14]),...[...Array(12)].map((_,i)=>[L(6)+.2+i*.52,'thud',.07,170,.12])];
