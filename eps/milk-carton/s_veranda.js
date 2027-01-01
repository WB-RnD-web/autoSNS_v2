import {sm,mix,path,back,clamp} from './lib.js';
export default function(K,L,X,DUR){const {T,R,S,C}=K;
  const M=(c,e=.18,r=.65)=>K.std(c,r,{emissive:c,emissiveIntensity:e});
  const show=(g,k,s=1)=>{g.visible=k>.01;g.scale.setScalar(s*Math.max(.01,k))};
  const pop=(a,b,t)=>back(a,a+.6,t)*(1-sm(b-.5,b,t));
  // 바깥 세상 (베란다는 높은 층)
  K.cyl(800,800,1,0x8fb66a,0,-19,-150,S,48);
  K.box(300,.2,9,0x6b717c,0,-18,-38);
  for(let i=0;i<18;i++){const x=-420+i*50;K.add(new T.ConeGeometry(45+R()*30,35+R()*35,7),K.std(i%2?0x7f9fa8:0x6f9487,.9),x,-6,-260-R()*60)}
  K.round(80,i=>[-150+R()*300,-48-R()*8-(i%2)*85,1.2+R(),-18],[0x4f9a55,0x6fae4a,0x3f8a60]);
  K.clouds(14,420,90,30,40,.8);
  // 베란다
  K.box(24,.6,17,0xd9c3a0,0,-.6,3);
  for(let i=-11;i<=11;i+=2)K.box(.05,.02,17,0xb9a27e,i,0,3);
  for(let i=-24;i<=24;i++)K.box(.1,1.2,.1,0xf2f2ee,i*.95,0,-5.4);
  K.box(46,.18,.3,0x8a5a3a,0,1.2,-5.4);
  const sides=[];const side=o=>{sides.push([o,o.position.x]);return o};
  for(const x of[-10,10]){side(K.box(.6,8,.6,0xf4ead8,x,0,-5.4));side(K.box(.5,8,8,0xf4ead8,x*1.28,0,-2))}
  for(const [x,c] of[[-8.6,0xd8452f],[8.6,0xe0a21c],[7.3,0x8a4fb0]]){const g=side(K.grp(x,0,-4.4));K.cyl(.55,.4,.8,0xb86b45,0,0,0,g);K.add(new T.IcosahedronGeometry(.65,1),M(0x3f9a50),0,1.25,0,g);for(let i=0;i<5;i++)K.add(new T.SphereGeometry(.14,8,6),M(c,.4),R()-.5,1.4+R()*.7,.55,g)}
  const hill=K.box(30,12,18,0x7faa5c,38,-20,-50);
  const puddle=K.cyl(1,1,.04,new T.MeshStandardMaterial({color:0x6cc8ff,emissive:0x2478b0,roughness:.15}),1.7,1.2,.6,S,32);
  // 커튼
  const curt=[-1,1].map(s=>{const g=K.grp(s*10.5,0,-.6);for(let i=0;i<15;i++)K.cyl(.36,.46,7.4,M(i%2?0xf2b86a:0xe9a552,.22),-s*(i*.72+.3),0,i%2*.25,g,10);return g});
  // 우유팩 모양
  const flatT=K.tex(128,160,(x,w,h)=>{x.fillStyle='#fbfaf4';x.fillRect(0,0,w,h);x.fillStyle='#3b7fd4';x.fillRect(0,96,w,40);x.beginPath();x.arc(64,62,22,0,7);x.fill();x.strokeStyle='#b9b6aa';x.lineWidth=3;for(const q of[32,64,96]){x.beginPath();x.moveTo(q,0);x.lineTo(q,h);x.stroke()}x.strokeRect(2,26,124,132)});
  const flatM=new T.MeshStandardMaterial({map:flatT,emissive:0xffffff,emissiveMap:flatT,emissiveIntensity:.25,roughness:.6});
  const flat=(p,x=0,y=0,z=0)=>{const g=K.grp(x,y,z,p);K.add(new T.BoxGeometry(1.05,1.25,.07),flatM,0,0,0,g);return g};
  const tri=new T.Shape();tri.moveTo(-.4,0);tri.lineTo(.4,0);tri.lineTo(0,.38);const roofG=new T.ExtrudeGeometry(tri,{depth:.8,bevelEnabled:false});roofG.translate(0,0,-.4);
  const milk=(p=S)=>{const g=K.grp(0,0,0,p);K.box(.8,1.15,.8,M(0xfbfaf4,.25),0,0,0,g);K.box(.82,.4,.82,M(0x3b7fd4,.25),0,.2,0,g);K.add(roofG,M(0xf1f0e8,.2),0,1.15,0,g);K.box(.08,.16,.8,M(0x3b7fd4),0,1.48,0,g);return g};
  const soy=(p=S)=>{const g=K.grp(0,0,0,p);K.box(.8,1.35,.6,M(0xefe2b8,.25),0,0,0,g);K.box(.82,.45,.62,M(0x5a9a45,.25),0,.25,0,g);K.box(.66,.05,.46,K.std(0xe8eef4,.25,{metalness:.7,emissive:0x8a96a0}),0,1.35,0,g);K.cyl(.04,.04,.45,0xffffff,.2,1.35,0,g,8);return g};
  // 빨랫줄
  const lineY=[4.7,3.1],lineZ=[-3.8,-2.6];
  const ropes=lineY.map((y,j)=>K.box(19.6,.05,.05,0x6a6258,0,y,lineZ[j]));
  const hang=[...Array(20)].map((_,i)=>{const j=i/10|0,g=K.grp(-5.4+(i%10)*1.45+j*.6,lineY[j],lineZ[j]);flat(g,0,-.68,0);return g});
  // 빨래집게: 팩마다 둘 + 1번 줄에 우르르
  const N=80,clipP=[...Array(N)].map((_,i)=>{if(i<40){const h=hang[i>>1];return[h.position.x+(i%2?.35:-.35),h.position.y,h.position.z+.1]}const j=i%2,k=(i-40)/2|0;return[-6+k*.66,lineY[j]+.02,lineZ[j]+.1]});
  const cols=[0xff5a4c,0xffc21c,0x35b56a,0x3aa0ff,0xe96ab8];
  const clips=K.inst(new T.BoxGeometry(.18,.48,.22),K.std(0xffffff,.5,{emissive:0x333333}),N,(o,c,i)=>{o.position.set(...clipP[i]);c.set(cols[i%5])});
  clips.frustumCulled=false;const D=new T.Object3D();
  const basket=K.grp(4.6,0,-.2);K.add(new T.CylinderGeometry(1.2,.9,.9,20,1,true),K.std(0xb58248,.9,{side:T.DoubleSide}),0,.45,0,basket);K.cyl(.9,.9,.08,0x8a6236,0,0,0,basket);K.add(new T.TorusGeometry(1.2,.09,8,24),K.std(0x8a6236),0,.9,0,basket).rotation.x=Math.PI/2;
  // 방울
  const drops=K.inst(new T.SphereGeometry(.07,8,6),M(0x62c4ff,.6,.2),80,()=>{});drops.frustumCulled=false;
  // 부부
  const hus=K.doll({color:0x3f77c9,hat:0x24457a,k:1.15}),wife=K.doll({color:0xe0567a,k:1.1});
  const stool=K.box(3.1,1,1.6,0xa8744a,0,0,0);
  const huh=K.sign('?!',1.1,.9,'#ffd23c','#222');S.add(huh);
  // 손질대
  const desk=K.grp(1.7,0,.4);K.rbox(3.8,.25,1.8,.08,0xf4f4f0,0,.85,0,desk);for(const x of[-1.7,1.7])K.box(.2,.9,1.4,0xbfc6cc,x,0,0,desk);
  K.box(1.8,.08,1.2,0x9fb4c4,0,1.1,0,desk);
  const chrome=K.std(0xdfe6ee,.25,{metalness:.8,emissive:0x555d66});
  K.cyl(.1,.1,2.4,chrome,-1.3,1.1,-.5,desk);K.box(1.45,.18,.18,chrome,-.65,3.4,-.5,desk);
  const stream=K.cyl(.12,.17,2,new T.MeshStandardMaterial({color:0x8fd6ff,emissive:0x2a86c0,transparent:true,opacity:.7}),0,1.25,-.5,desk);
  const demo=milk(),demoF=flat(S);
  const sc=K.grp(0,0,0);const blades=[-1,1].map(s=>{const g=K.grp(0,0,s*.05,sc);K.box(.2,1.3,.08,chrome,0,0,0,g);K.add(new T.TorusGeometry(.3,.1,8,20),M(0xff6a2a),0,-.5,0,g);return g});
  const sunG=K.glow(0xffd25a,6,1.7,2,.4,S,0);
  const glove=K.grp(0,0,0);const gm=M(0xff8fa8,.25);K.rbox(1.7,.5,1.3,.22,gm,0,0,0,glove);for(let i=0;i<4;i++)K.rbox(.95,.36,.28,.14,gm,1.15,.05,-.48+i*.32,glove);K.rbox(.3,.34,.8,.14,gm,.4,.05,.85,glove);K.cyl(.45,.55,3,gm,-.7,.3,0,glove).rotation.z=.35;
  // 달력, 수거함, 요령 책
  const cal=K.grp(2.4,3.2,.2);K.rbox(3.6,3.2,.2,.1,M(0xffffff,.3),0,-1.6,0,cal);const s1=K.sign('2027년',3.4,.9,'#d8452f','#fff');s1.position.set(0,1,.13);const s2=K.sign('1월 1일',3.2,1.6,'#ffffff','#222');s2.position.set(0,-.4,.13);cal.add(s1,s2);
  for(const x of[-1,1])K.add(new T.TorusGeometry(.2,.05,8,16),chrome,x,1.6,.1,cal);
  const pg=K.grp(0,1.5,.2,cal);K.box(3.4,2.8,.03,M(0xfff6e0,.3),0,-2.9,0,pg);
  const bin=K.grp(-1.2,0,.6);K.add(new T.CylinderGeometry(1,.85,1.6,4,1,true),K.std(0x2f8f6a,.7,{side:T.DoubleSide,emissive:0x0f3a28}),0,.8,0,bin).rotation.y=Math.PI/4;const bs=K.sign('종이팩',1.3,.55,'#fff','#1f6a4a');bs.position.set(0,.85,.8);bin.add(bs);
  const binP=[...Array(6)].map(()=>milk());
  const book=K.grp(2.4,2.9,.6);const s3=K.sign('새 요령',1.7,2.2,'#2d6fc4','#fff'),s4=K.sign('안 말려도 OK',2.2,1,'#fffbe8','#1f6a3a');s3.position.x=-1.1;K.rbox(2.4,2.3,.1,.05,0xfffbe8,1.2,-1.15,-.08,book);s4.position.x=1.2;book.add(s3,s4);
  // 주민센터
  const office=K.grp(3.6,0,-1.8);K.box(3.6,2.4,1.6,M(0xf0e2c4),0,0,0,office);K.box(4,.35,1.9,M(0xc2553a),0,2.4,0,office);K.box(.8,1.2,.1,0x4a6a8a,0,0,.82,office);for(const x of[-1.2,1.2])K.box(.7,.6,.1,M(0x9fd4ff,.4),x,1,.82,office);const os=K.sign('주민센터',2.4,.55,'#1f5a9a','#fff');os.position.set(0,1.85,.84);office.add(os);
  const ask=K.sign('?',1.3,1.3,'#ffd23c','#222');S.add(ask);const carry=flat(S);
  // 봉투와 팩들
  const bagM=new T.MeshStandardMaterial({color:0xbfe6ff,emissive:0x305a70,transparent:true,opacity:.38,side:T.DoubleSide,depthWrite:false});
  const bags=[0,1].map(()=>{const g=K.grp(0,0,0);K.add(new T.CylinderGeometry(1.35,1.05,2.1,22,1,true),bagM,0,1.05,0,g);K.add(new T.TorusGeometry(1.35,.08,8,28),M(0x3aa0ff,.4),0,2.1,0,g).rotation.x=Math.PI/2;return g});
  const items=[...Array(12)].map((_,i)=>i%2?soy():milk());
  const bigSoy=soy(),bigMilk=milk();
  // 바깥 아파트, 빌라
  const apt=(x,z,w,f)=>{const g=K.apt({w,d:11,floors:f,x,z});g.position.y=-18;return g};
  const big=[[-52,-105,15],[-33,-90,17],[-14,-105,16],[4,-92,15]].map(a=>apt(a[0],a[1],15,a[2]));
  const mid=apt(27,-82,16,9);
  const lift=K.box(3.6,4,1,new T.MeshBasicMaterial({color:0xffc21c}),27,0,-76);const shaft=K.box(3,27,.4,0x55606e,27,-18,-76.5);const liftG=K.glow(0xffd25a,9,0,1.5,1,lift,.9);
  const bigG=big.map(g=>K.glow(0xffd25a,42,g.position.x,6,g.position.z+9,S,0));
  const villas=[[28,-44],[35,-50],[42,-44],[49,-52],[38,-58]].map(([x,z],i)=>{const h=K.house({w:7,d:6,h:i%2?4:6,rh:3,wall:[0xf4e4c8,0xe8b49a,0xd4e0ea][i%3],roof:[0xc2553a,0x3f6fa8,0x5a8a50][i%3],x,z});return h});
  // 벌금 동전, 안내 종이, 불
  const mix1=K.grp(1.8,0,0);K.add(new T.SphereGeometry(1.2,16,12),bagM,0,1.2,0,mix1);const m1=milk(mix1);m1.position.set(-.4,.4,0);m1.rotation.z=.6;K.cyl(.3,.3,.9,M(0x3f9a50),.5,.5,.1,mix1).rotation.z=-.7;K.add(new T.IcosahedronGeometry(.45,0),M(0xd8452f),.2,1.6,0,mix1);
  const coins=[...Array(10)].map(()=>{const m=K.add(new T.CylinderGeometry(.42,.42,.12,20),M(0xffc928,.4,.3),0,0,0);return m});
  const notes=[...Array(16)].map((_,i)=>{const g=K.grp(0,0,0);K.box(.9,.65,.04,M(0xfffdf0,.4),0,0,0,g);K.box(.6,.08,.05,0x3b7fd4,0,.4,0,g);K.box(.6,.08,.05,0x777777,0,.2,0,g);return g});
  // 회상 말풍선: 화면 앞에 떠 있는 납작한 그림 (벽돌 불구덩이 + 운반 띠)
  const memo=new T.Group();S.add(memo);const bub=new T.Group();memo.add(bub);
  const fm=c=>new T.MeshBasicMaterial({color:c,fog:false,toneMapped:false});
  const part=(geo,c,x,y,z,p=bub)=>{const m=new T.Mesh(geo,fm(c));m.position.set(x,y,z);p.add(m);return m};
  const rect=(w,h,c,x,y,z,p)=>part(new T.PlaneGeometry(w,h),c,x,y,z,p);
  const dot=(r,c,x,y,z,p)=>part(new T.CircleGeometry(r,28),c,x,y,z,p);
  const round=(w,h,r)=>{const s=new T.Shape(),a=w/2,b=h/2;s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);return new T.ShapeGeometry(s)};
  part(round(1.82,1.16,.22),0xfff6df,0,0,0);part(round(1.72,1.06,.18),0xe58a2c,0,0,.002);part(round(1.66,1,.16),0x33263c,0,0,.004);
  for(const [x,y,r] of[[-.9,-.62,.09],[-1.08,-.75,.055]]){dot(r+.022,0xe58a2c,x,y,0);dot(r,0xfff6df,x,y,.002)}
  const flameShape=new T.Shape();flameShape.moveTo(-.5,0);flameShape.quadraticCurveTo(-.55,.45,0,1);flameShape.quadraticCurveTo(.55,.45,.5,0);flameShape.lineTo(-.5,0);
  const flameG=new T.ShapeGeometry(flameShape);
  const flames=[[.2,.26,.46,0xe8321a],[.42,.3,.62,0xe8321a],[.64,.24,.44,0xe8321a],[.3,.2,.42,0xff7a10],[.53,.22,.46,0xff7a10],[.42,.16,.32,0xffd21c]].map(([x,w,h,c],i)=>{const m=part(flameG,c,x,-.22,.01+i*.002);m.userData={w,h};return m});
  for(let r=0;r<4;r++){rect(.68,.072,0xe8c9a0,.42,-.205-r*.072,.03);for(let i=0;i<4;i++)rect(.155,.06,(i+r)%2?0xb5482f:0x9c3a28,.165+i*.17+(r%2?.012:-.012),-.205-r*.072,.032)}
  rect(.74,.05,0x7a2e20,.42,-.155,.034);
  rect(.82,.09,0x6d7480,-.34,-.17,.036);rect(.82,.025,0xc5ccd6,-.34,-.12,.038);
  const rollers=[-.68,-.46,-.24,-.02].map(x=>{const g=new T.Group();g.position.set(x,-.17,.04);bub.add(g);dot(.04,0x23262e,0,0,0,g);rect(.06,.012,0xdfe6ee,0,0,.002,g);return g});
  for(const x of[-.66,-.08])rect(.05,.22,0x555c68,x,-.32,.034);
  const mm=new T.Group();bub.add(mm);rect(.17,.24,0xfbfaf4,0,.12,0,mm);rect(.17,.08,0x3b7fd4,0,.1,.002,mm);
  const roofS=new T.Shape();roofS.moveTo(-.085,0);roofS.lineTo(.085,0);roofS.lineTo(0,.08);part(new T.ShapeGeometry(roofS),0xe4e2d8,0,.24,0,mm);rect(.02,.035,0x3b7fd4,0,.325,0,mm);

  const cam=[[0,-2,4.6,15,-1.2,2.6,-2],[L(0)+3.6,0,4.8,14,.5,2.6,-2],[L(1)+1.2,3,4.6,8,2,3.6,-3],[X(1),1.5,4.6,8.5,1,3.5,-3],[L(2)+1.4,2.4,4,8,1.6,2.3,.4],[X(2),1.6,4.2,8.4,1.6,2.4,.4],[L(3)+1.2,2.6,4.4,8.5,2.6,3.5,-3],[X(3),2,4.4,9,2,3.4,-3],[L(4)+.9,-1,4.6,13.5,-.5,2.6,-2],[L(5),-.5,4.8,13,.8,2.6,-1],[L(5)+2,2.2,3.8,9.5,2.2,2.6,.2],[L(5)+4,2,3.9,9.8,2,2.6,.2],[L(5)+5.6,0,4.6,11,.6,2.2,.4],[L(5)+7.8,2,4,10,2.2,2.5,.4],[L(6)+1,2.2,3.8,7.8,1.7,2.2,.4],[L(7)+1.5,1,4,8.4,1.4,2.2,.4],[L(7)+4,1.6,5.4,8.2,1.5,1.7,.4],[L(8)+1,0,4.6,14,0,2.6,-2],[L(9)+2.5,1,6,12.5,1.6,1.6,-.5],[L(9)+7,2.5,5,12,2,2,-1],[L(10)+1,1,5.8,11.5,1,1.8,0],[X(11),-.5,5.2,12,.8,2,0],[L(12)+2,0,4.2,13.5,-1,3,-10],[L(13)+1.8,-1,4.2,13,-4,3.4,-10],[L(13)+3.8,2,4.2,13,7.5,2.6,-10],[X(13),2.4,4.2,13,7.5,2.6,-10],[L(14)+1.8,5,4.2,13,15.5,2,-10],[X(15),4.5,4.2,13,15,2,-10],[L(16)+.8,0,5,12.5,.8,2,-2],[L(17)+3,0,4.2,13.5,1.5,3,-10],[DUR,1,4.2,13,5,2,-10]];
  return t=>{const c=path(cam,t),fv=44-12*sm(L(13),L(13)+1.8,t)*(1-sm(L(16),L(16)+.8,t))-10*sm(L(17)+2.6,L(17)+4.2,t),Dd=9.5*.404/Math.tan(fv*Math.PI/360);K.cam(c.slice(0,3),c.slice(3,6),fv);
    const wide=sm(L(12),L(12)+2,t);sides.forEach(([o,x])=>o.position.x=x+Math.sign(x)*12*wide);K.env('gold','day',sm(L(3),L(12),t),90,700,26,0,0,0);K.hud('','',0);K.note('',0);
    // 커튼
    const op=sm(L(0)+1.7,L(0)+3.8,t);curt.forEach((g,i)=>{const s=i?1:-1;g.position.x=s*(10.5+op*1.5);g.scale.x=mix(1,.22,op);g.visible=t<L(12);g.rotation.y=Math.sin(t*2+i*2)*.02*(1-op)});
    // 부부
    const f=Dd/(c[2]-c[5]),px=c[0]+(c[3]-c[0])*f,py=c[1]+(c[4]-c[1])*f,z=c[2]-Dd,h=clamp(py-2.3,.1,2);
    stool.position.set(px-4.6,h/2,z);stool.scale.y=h;
    let who=-1;for(let i=0;i<18;i++)if(t>L(i)&&t<X(i))who=i;
    const hop=Math.abs(Math.sin(t*7))*.16,jump=i=>Math.max(0,Math.sin(clamp((t-L(i))/.8,0,1)*Math.PI))*.8;
    hus.position.set(px-5.3,h+(who>=0&&who%2==0?hop:0)+jump(4)+jump(8),z);wife.position.set(px-3.9,h+(who%2==1?hop:0),z+.2);hus.rotation.y=-1.25;wife.rotation.y=-1.8;
    const q=Math.max(pop(L(4),X(4)+.5,t),pop(L(8),X(8)+.5,t),pop(L(16),X(16),t));show(huh,q);huh.position.set(px-5.2,h+2.8+jump(4)+jump(8),z);
    // 빨래
    const stop=L(3)+1.2,wild=sm(L(8),L(8)+.3,t)*(1-sm(X(8),X(8)+.8,t)),wind=(t<stop?1:0)+wild*1.6;
    const fall=sm(L(9)+3,L(9)+4.2,t);
    hang.forEach((g,i)=>{g.rotation.x=Math.sin(t*(2.6+wild*6)+i*.7)*.38*wind;g.rotation.z=Math.sin(t*1.9+i)*.07*wind;g.position.y=lineY[i/10|0]-fall*(lineY[i/10|0]+1);g.visible=fall<.99});
    ropes.forEach(r=>r.visible=t<L(9)+4.5);
    for(let i=0;i<N;i++){const p=clipP[i],a=L(9)+1.3+(i*37%N)*.022,u=sm(a,a+.9,t),k=i<40?1:back(L(1)+.2+(i-40)*.06,L(1)+.7+(i-40)*.06,t);
      const tx=4.6+((i*13%17)/17-.5)*1.5,ty=.25+(i%9)*.09,tz=-.2+((i*7%11)/11-.5)*1.2;
      D.position.set(mix(p[0],tx,u),mix(p[1],ty,u*u)+Math.sin(u*Math.PI)*1.2+(t<L(2)&&i>=40?Math.abs(Math.sin(t*6+i))*.2*sm(L(1),L(1)+1,t):0),mix(p[2],tz,u));D.rotation.set(u*(i%5),0,u*(i%7)*1.3);D.scale.setScalar(t>L(10)?.001:Math.max(.001,k));D.updateMatrix();clips.setMatrixAt(i,D.matrix)}
    clips.instanceMatrix.needsUpdate=true;show(basket,pop(L(9)+.3,L(10),t));
    // 손질대와 시범 팩
    const dk=1-sm(L(9)-.4,L(9)+.4,t);desk.visible=dk>.01&&t>L(0)+1;desk.position.set(1.7+(1-dk)*14,0,.4);
    const rin=t>=L(7),press=sm(L(7)+3.3,L(7)+3.9,t),open=t>L(2)+3&&t<L(6),busy=t>L(5)&&t<L(6);
    demo.visible=dk>.5&&!open&&press<.95;demoF.visible=dk>.5&&!busy&&(open||press>=.95);
    const wet=sm(L(6),L(6)+.6,t)*(1-sm(L(7),L(7)+.5,t));
    demo.position.set(1.7,1.2+wet*1.1+(rin?.25*(1-sm(L(7)+2.8,L(7)+3.2,t)):0),.4);demo.scale.set(1.15+press*.4,1.15*(1-press*.92),1.15);demo.scale.multiplyScalar(1+wet*.3);
    const pk=sm(L(6)+.3,X(6),t)*(1-sm(L(7),L(7)+.6,t));puddle.visible=pk>.01;puddle.scale.set(Math.max(.01,pk)*1.4,1,Math.max(.01,pk)*.75);demo.rotation.y=rin?Math.sin(t*5)*.5*(1-sm(L(7)+2.4,L(7)+3,t)):.4;
    const fin=sm(L(7)+5,L(7)+5.6,t);
    if(open){demoF.position.set(1.7,2.1,.5);demoF.rotation.set(0,0,0);demoF.scale.set(back(L(2)+3,L(2)+3.6,t)*1.4,1.4,1)}else{demoF.position.set(1.7,1.25+fin*1.1+fin*Math.sin(t*3)*.1,.5);demoF.rotation.set(mix(-Math.PI/2,0,fin),0,0);demoF.scale.setScalar(1.3)}
    const cut=sm(L(2)+1.4,L(2)+1.7,t)*(1-sm(L(2)+3.4,L(2)+3.8,t));show(sc,cut,1.2);sc.position.set(1.9,mix(4,2.9,sm(L(2)+1.6,L(2)+3,t)),1.1);blades.forEach((b,i)=>b.rotation.z=(i?1:-1)*(.1+.45*Math.abs(Math.sin(t*9))));
    sunG.material.opacity=.7*sm(L(2)+3.4,L(2)+4,t)*(1-sm(L(3),L(3)+.5,t))+.8*sm(L(7)+5,L(7)+5.5,t)*(1-sm(L(8),L(8)+.4,t));
    const flow=(t>L(2)+.2&&t<L(2)+1.5)||(t>L(7)+.3&&t<L(7)+2.8);stream.visible=flow&&dk>.5;stream.scale.x=stream.scale.z=1+.2*Math.sin(t*30);
    const gk=sm(L(7)+2.6,L(7)+3.2,t)*(1-sm(L(7)+4.6,L(7)+5.3,t));glove.visible=gk>.01;glove.position.set(1.5,mix(mix(6,3,gk),1.25,press*(1-sm(L(7)+4.4,L(7)+5,t))),.5);
    // 물방울
    for(let i=0;i<80;i++){let x=0,y=-50,zz=0,s=1;const u=(t*1.3+i*.137)%1;
      if(i<20){if(t<stop&&op>.3){const g=hang[i];x=g.position.x+.2;y=g.position.y-1.3-u*u*2;zz=g.position.z+g.rotation.x*-1}}
      else if(i<50){if(wet>.5){x=1.7+((i*7)%30/30-.5)*1.5;y=2.4-u*u*1.15;zz=1.1+((i*3)%5)*.06;s=1.1}}
      else if(flow&&dk>.5){const a=i*2.4;x=1.7+Math.cos(a)*u*1.3;y=1.6+Math.sin(u*Math.PI)*.8;zz=.4+Math.sin(a)*u*.8}
      D.position.set(x,y,zz);D.rotation.set(0,0,0);D.scale.set(s,s*1.5,s);D.updateMatrix();drops.setMatrixAt(i,D.matrix)}
    drops.instanceMatrix.needsUpdate=true;
    // 2027년
    show(cal,pop(L(5)+.2,L(5)+4.4,t),1.3);pg.visible=t<L(5)+1.5;pg.rotation.x=-((Math.max(0,t-L(5))*2.2)%1)*2.6;
    const bk=pop(L(5)+4,L(6),t);show(bin,bk);
    binP.forEach((g,i)=>{const a=L(5)+4.6+i*.25,u=sm(a,a+.8,t);g.visible=u>0&&u<1&&bk>.5;g.position.set(mix(-3+i*1.1,-1.2,u),mix(4.5,.6,u)+Math.sin(u*Math.PI),.6);g.rotation.z=u*6;g.scale.setScalar(.8)});
    show(book,pop(L(5)+6.4,L(6)+.2,t),1.45);book.rotation.y=Math.sin(t*1.4)*.12;
    // 주민센터
    const ok=pop(L(9)+4.6,L(10),t);show(office,ok);const u=sm(L(9)+5.4,L(9)+7.4,t);carry.visible=ok>.5;carry.position.set(mix(-.5,2.2,u),1+Math.abs(Math.sin(u*Math.PI*3))*.9,.2);carry.rotation.z=Math.sin(u*18)*.2;
    show(ask,pop(L(9)+6.8,L(10),t));ask.position.set(3.6,3.7+Math.sin(t*4)*.15,-1.4);ask.rotation.z=Math.sin(t*3)*.15;
    // 봉투
    const two=sm(L(11),L(11)+.8,t),gone=L(12);
    show(bags[0],pop(L(10)+.3,gone,t));bags[0].position.set(mix(0,1.5,two),0,0);
    show(bags[1],pop(L(10)+1.4,L(11)+1,t));bags[1].position.set(3.6+two*3,two*5,0);
    const sh=1-sm(L(11),L(11)+.4,t);
    show(bigMilk,pop(L(10)+.5,L(11)+.5,t),1.3);bigMilk.position.set(mix(1.5,0,sh),2.4+Math.sin(t*3)*.1,0);bigMilk.rotation.y=t*.7;
    show(bigSoy,pop(L(10)+1,L(11)+.7,t),1.3);bigSoy.position.set(mix(1.5,3.6,sh),2.4+Math.cos(t*3)*.1,0);bigSoy.rotation.set(.45,t*.8,0);
    items.forEach((g,i)=>{const a=L(11)+.6+i*.27,v=sm(a,a+.75,t),sx=i%2?5.5:-2.5,tx=1.5+((i*5%7)/7-.5)*1.3;g.visible=t>a&&t<gone-.2;g.position.set(mix(sx,tx,v),mix(2.5,.1+(i>>1)*.22,v)+Math.sin(v*Math.PI)*2.2,((i*3%5)/5-.5)*.8*v);g.rotation.z=(1-v)*5+Math.sin(i)*.4*v});
    // 창밖
    big.forEach((g,i)=>{const r=sm(L(12)+.3+i*.3,L(12)+2+i*.3,t),on=sm(L(13)+.2+i*.25,L(13)+.6+i*.25,t);g.position.y=-18-(1-r)*55;g.visible=r>.01;g.light(on);bigG[i].material.opacity=.3*on*(.8+.2*Math.sin(t*3+i))*(1-sm(L(14),L(14)+1,t))});
    const mr=sm(L(12)+1.4,L(12)+3,t),mon=sm(L(13)+2.3,L(13)+2.9,t);mid.position.y=-18-(1-mr)*40;mid.visible=mr>.01;mid.light(mon);
    lift.visible=shaft.visible=mon>.1;lift.position.y=-15+10*(1-Math.cos((t-L(13))*1.7));
    const hr=sm(L(14),L(14)+.8,t);hill.visible=hr>.01;hill.position.y=-26+(hr-1)*14;
    villas.forEach((g,i)=>{const k=back(L(14)+.3+i*.2,L(14)+1+i*.2,t);show(g,k,1.4);g.position.y=-8+(t>L(15)+1.5?Math.abs(Math.sin(t*4+i))*.7*(1-sm(L(15)+3,L(15)+4,t)):0);g.wm.emissiveIntensity=sm(L(15)+3.5,L(15)+4,t)});
    K.lab('a','300세대부터',-22,24,-90,sm(L(13)+.4,L(13)+.8,t)*(1-sm(L(13)+2,L(13)+2.4,t)));
    K.lab('b','승강기 있으면 150세대',27,14,-80,sm(L(13)+2.7,L(13)+3.2,t)*(1-sm(L(14),L(14)+.5,t)));
    K.lab('c','빌라·단독주택은 빠짐',37,7,-48,sm(L(15)+1,L(15)+1.5,t)*(1-sm(X(15),X(15)+.3,t)));
    // 벌금? 알려 주기
    show(mix1,pop(L(16)+.2,L(17)+2.4,t));mix1.rotation.z=Math.sin(t*5)*.05;
    const away=sm(L(17)+.4,L(17)+2,t);
    coins.forEach((m,i)=>{const a=t*1.8+i*.628;show(m,pop(L(16)+1+i*.08,L(17)+2,t));m.position.set(1.8+Math.cos(a)*(2+away*8),2.3+Math.sin(a*2)*.3+away*7,Math.sin(a)*(1.2+away*3));m.rotation.set(Math.PI/2,0,a*3)});
    notes.forEach((g,i)=>{const a=L(17)+1+i*.11,v=sm(a,a+1.6,t);g.visible=t>a&&t<L(17)+5.5;g.position.set(mix(10,-3+(i%6)*1.4,v)+sm(L(17)+4,L(17)+5.5,t)*14,1.6+(i%4)*.85+Math.sin(t*3+i)*.25,-1.5+(i%3)*.5);g.rotation.set(Math.sin(t*2+i)*.3,0,(1-v)*4+Math.sin(t*2.5+i)*.2)});
    const fk=back(L(17)+3.5,L(17)+4.1,t)*(1-sm(DUR-.6,DUR-.1,t));memo.visible=fk>.01;
    const half=3*Math.tan(fv*Math.PI/360);memo.position.copy(C.position);memo.quaternion.copy(C.quaternion);
    bub.position.set(.5*half,.3*half,-3);bub.scale.setScalar(half*Math.max(.01,fk)*1.05);
    flames.forEach((m,i)=>{const {w,h}=m.userData;m.scale.set(w,h*(.78+.3*Math.abs(Math.sin(t*7+i*1.9))),1);m.rotation.z=.1*Math.sin(t*5+i)});
    const run=sm(L(17)+3.8,DUR-.9,t);mm.position.set(mix(-.67,-.03,run),-.108+Math.abs(Math.sin(t*9))*.008,.045);rollers.forEach(g=>g.rotation.z=-t*5);
  }}
export const cues=(L,X,DUR)=>[[L(0)+1.7,'whoosh',.25,1.6,200,1200],...[0,1,2,3,4,5].map(i=>[L(1)+.3+i*.3,'pop',.14,420+i*60]),[L(2)+.3,'drip',.2,900],[L(2)+1.7,'tick',.25],[L(2)+2.1,'tick',.25],[L(2)+2.5,'tick',.25],[L(2)+3.5,'bell',.1,700,1],[L(3)+1.2,'thud',.25,110,.3],[L(4),'pop',.25,700],[L(5)+.3,'flap',.2],[L(5)+1,'flap',.2],[L(5)+2.4,'bell',.15,620,1],[L(5)+4.8,'pop',.15,400],[L(5)+6.7,'pop',.2,520],[L(6)+.3,'drip',.25,600],[L(6)+1,'drip',.2,720],[L(7)+.3,'whoosh',.14,2.4,900,2400],[L(7)+3.6,'thud',.35,80,.4],[L(7)+5.3,'bell',.18,880,1.2],[L(8),'whoosh',.2,.8,300,1500],...[0,1,2,3,4,5,6,7].map(i=>[L(9)+2.2+i*.2,'tick',.18]),[L(9)+4.7,'pop',.2,360],[L(9)+6.9,'pop',.2,760],[L(10)+.5,'pop',.2,480],[L(10)+1,'pop',.2,560],...[...Array(12)].map((_,i)=>[L(11)+1.3+i*.27,'pop',.14,300+i*35]),[L(12)+.4,'rise',.15,2,120,420],[L(13)+.3,'bell',.16,520,1.2],[L(13)+2.4,'bell',.16,660,1.2],[L(14)+.4,'pop',.2,330],[L(14)+.8,'pop',.2,390],[L(14)+1.2,'pop',.2,450],[L(16)+1,'coin',.25],[L(16)+1.5,'coin',.2],[L(17)+.5,'whoosh',.2,1,400,1800],[L(17)+1.2,'flap',.2],[L(17)+3.8,'whoosh',.3,1.6,100,500]];
