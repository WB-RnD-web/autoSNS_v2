import {sm,mix,path,back,clamp} from './lib.js';
export default function(K,L,X,DUR){const {T,R,S}=K;
  const TL=L(0)+2.1,UP=TL+.7,T1=L(3)+4.4,T2=L(5)-.35;
  const st=K.stage('city',{sky:[[0,'night'],[L(1)+.1,'day',1],[L(3)+.3,'night',2.4]],open:52,cars:false});
  const NAVY=0x2b4486,CAP=0x1b2a5c;
  const em=(c,k=.25,r=.7)=>K.std(c,r,{emissive:new T.Color(c).multiplyScalar(k),emissiveIntensity:1});
  const hero=(hat,k,p=S)=>{const d=K.doll(hat?{color:NAVY,hat:CAP,k}:{color:NAVY,k});p.add(d);return d};
  const rod=(a,b,r,m,p)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A);const q=K.add(new T.CylinderGeometry(r,r,d.length(),8),m,0,0,0,p);q.position.copy(A).addScaledVector(d,.5);q.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return q};
  const cap=(p,s)=>{const g=K.grp(0,0,0,p);K.cyl(.4,.34,.34,em(CAP,.5),0,0,0,g,20);K.box(.42,.08,.5,em(0x10182f,.4),.45,0,0,g);K.box(.08,.1,.16,em(0xf2c14e,.6),.39,.15,0,g);g.scale.setScalar(s);return g};

  // 안방
  const room=K.grp(0,0,0);
  K.box(13,.2,9,em(0xc9984f,.08),0,0,22,room);
  const wm=em(0xd9ccae,.06,.95),wood=em(0x6a4528,.1);
  const bw=[-1,1].map(s=>{const g=K.grp(s*3.25,0,17.6,room);K.box(6.5,6.2,.25,wm,0,0,0,g);K.box(6.5,.3,.32,wood,0,0,0,g);K.box(6.5,.25,.32,wood,0,4.6,0,g);K.box(.2,6.2,.32,wood,-s*3.15,0,0,g);return g});
  K.box(2.8,2.2,.1,em(0x1d2e5e,.7),0,2,.16,bw[1]);for(const x of[-1.4,0,1.4])K.box(.12,2.3,.14,wood,x,1.95,.2,bw[1]);for(const y of[1.95,3.05,4.15])K.box(2.9,.12,.14,wood,0,y,.2,bw[1]);
  K.glow(0xeaf0ff,1.3,.6,3.6,.35,bw[1],.9);
  cap(bw[0],1.1).position.set(.6,3.1,.4);
  K.box(2.6,2.4,.9,wood,-1.6,.2,.6,bw[0]);K.box(2.4,.5,.8,em(0xd8452f,.2),-1.6,2.6,.6,bw[0]);K.box(2.3,.45,.8,em(0x3f8a6a,.2),-1.6,3.1,.6,bw[0]);
  const sw=[-1,1].map(s=>K.box(.25,6.2,9,wm,s*6.6,0,22,room));
  K.rbox(4.8,.2,2.8,.08,em(0xeee6d0,.12),-.6,.2,21.6,room);
  K.rbox(1,.35,1.6,.15,em(0xffffff,.15),-2.4,.4,21.6,room);
  const quilt=K.grp(.4,.42,21.6,room);K.rbox(2.9,.75,2.7,.3,em(0xc93f5c,.18),0,0,0,quilt);K.rbox(.6,.8,2.74,.2,em(0xf6efdc,.2),-1.2,0,0,quilt);
  const d0=hero(false,1.55,room);
  // 자명종
  const clk=K.grp(3.4,.2,23,room);const face=K.add(new T.CylinderGeometry(.85,.85,.5,28),em(0xd8452f,.45),0,1.05,0,clk);face.rotation.x=Math.PI/2;
  const dial=K.add(new T.CircleGeometry(.68,28),new T.MeshBasicMaterial({color:0xfff3c8}),0,1.05,.27,clk);
  const ink=new T.MeshBasicMaterial({color:0x222222});rod([0,1.05,.3],[0,1.62,.3],.035,ink,clk);rod([0,1.05,.3],[.34,.82,.3],.055,ink,clk);
  for(const s of[-1,1]){K.add(new T.SphereGeometry(.34,14,10),em(0xf2c14e,.4,.3),s*.55,1.95,0,clk);rod([s*.3,.4,0],[s*.6,0,0],.08,em(0xf2c14e,.3),clk)}
  const cg=K.glow(0xffe08a,3.6,0,1.1,.5,clk,.4);
  // 전등
  const lamp=K.grp(.3,0,21);room.add(lamp);K.cyl(.03,.03,3,0x222222,0,4.6,0,lamp,6);K.cyl(.2,.8,.45,em(0x3f7a68,.3),0,4.4,0,lamp,24);
  const bulbM=new T.MeshBasicMaterial({color:0x555555});K.add(new T.SphereGeometry(.27,16,12),bulbM,0,4.3,0,lamp);
  const bg=K.glow(0xffd58a,5,0,4.3,0,lamp,0);
  const lt=new T.PointLight(0xffd7a0,0,26,1.2);S.add(lt);

  // 옛날 버스(+x 앞, 문은 +z)
  const bus=K.grp(0,0,0);
  const green=em(0x2f9474,.3,.5),cream=em(0xf4e6bd,.3,.5),inner=em(0xffe2a8,.55,.9),dark=em(0x333a40,.1);
  K.box(14,.3,3.6,dark,0,.7,0,bus);
  K.box(14,1.4,.12,green,0,.8,-1.75,bus);K.box(14,1.45,.1,inner,0,2.2,-1.75,bus);
  for(const [x,w] of[[-1.85,10.3],[6.35,1.3]]){K.box(w,1.4,.14,green,x,.8,1.75,bus);K.box(w,.22,.18,cream,x,1.98,1.76,bus)}
  for(const x of[-6.9,-4.9,-2.9,-.9,1.1,6.9])K.box(.18,1.4,.16,cream,x,2.2,1.75,bus);
  for(const x of[3.3,5.7])K.box(.2,2.8,.2,cream,x,.8,1.75,bus);
  K.rbox(14.3,.75,3.85,.3,cream,0,3.6,0,bus);
  K.box(.14,2.8,3.6,green,-7,.8,0,bus);K.box(.14,1.4,3.6,green,7,.8,0,bus);for(const z of[-1.7,0,1.7])K.box(.14,1.4,.16,cream,7,2.2,z,bus);
  K.box(.25,.35,3.8,dark,7.1,.65,0,bus);
  const wheels=[];for(const x of[-4.6,1.6])for(const z of[-1.8,1.85]){const w=K.grp(x,.8,z,bus);K.add(new T.CylinderGeometry(.8,.8,.45,22).rotateX(Math.PI/2),K.std(0x1d1f24,.9),0,0,0,w);K.add(new T.CylinderGeometry(.38,.38,.5,14).rotateX(Math.PI/2),cream,0,0,0,w);K.box(.6,.1,.54,dark,0,-.05,0,w);wheels.push(w)}
  const hm=new T.MeshBasicMaterial({color:0x777766});const hg=[-1.2,1.2].map(z=>{K.add(new T.SphereGeometry(.28,12,10),hm,7.1,1.45,z,bus);return K.glow(0xfff0b8,4.5,7.4,1.45,z,bus,0)});
  const beam=new T.Mesh(new T.PlaneGeometry(12,6),new T.MeshBasicMaterial({map:K.glowT,color:0xffe9a8,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false}));beam.rotation.x=-Math.PI/2;beam.position.set(13,.15,0);bus.add(beam);
  // 빼곡한 손님
  const crowd=K.grp(0,0,0,bus);const COL=[0xd8452f,0xe0a21c,0x4f9a58,0x9a5a3a,0x8d929c,0xc8588a,0xf0e4cc,0x7a5ab0];
  const P=[];for(let r=0;r<3;r++)for(let i=0;i<13;i++)P.push([-6.5+i*.77+(r%2)*.35,1+R()*.28,[-1.15,-.15,.95][r],COL[(R()*COL.length)|0]]);
  const bodyG=new T.CylinderGeometry(.24,.37,1.3,10).translate(0,.65,0),headG=new T.SphereGeometry(.28,12,10);
  const bodies=K.inst(bodyG,em(0xffffff,.08),P.length,(o,c,i)=>{o.position.set(P[i][0],P[i][1],P[i][2]);c.set(P[i][3])},crowd);
  const heads=K.inst(headG,em(0xe2b988,.25),P.length,(o,c,i)=>{o.position.set(P[i][0],P[i][1]+1.55,P[i][2]);c.setRGB(1,1,1)},crowd);
  const o=new T.Object3D();
  const bulge=[[3.8,.95,1.3,0],[4.55,1.2,1.1,1],[5.25,.95,1.35,2],[4.1,1.45,.6,5],[5,1.55,.7,4],[3.85,.9,1.8,7],[5.3,1.0,1.85,3]].map(([x,y,z,c])=>{const g=K.grp(x,y,z,crowd);K.add(bodyG,em(COL[c],.25),0,0,0,g);K.add(headG,em(0xe2b988,.25),0,1.55,0,g);g.p=[x,y,z];return g});
  const bundle=K.add(new T.SphereGeometry(.55,16,12),em(0xe86a9a,.3),3.6,2.3,1.8,crowd);K.add(new T.ConeGeometry(.22,.4,8),em(0xe86a9a,.3),0,.6,0,bundle);
  const h1=hero(true,1.25,crowd);h1.rotation.y=-Math.PI/2;K.box(2.3,.15,1.2,dark,4.5,.65,2.2,crowd);
  const arms=[-1,1].map(s=>{const g=K.grp(0,0,0,crowd);rod([4.5+s*.3,2.2,2.45],[4.5+s*1.18,2.55,1.88],.13,em(NAVY,.4),g);K.add(new T.SphereGeometry(.17,10,8),em(0xe2b988,.3),4.5+s*1.18,2.55,1.88,g);return g});

  // 마당
  const yard=K.grp(0,0,0);
  K.box(18,.12,15,em(0xdfe6f0,.06),0,0,15,yard);
  const hs=K.house({w:9,d:5,h:3.8,rh:2.3,wall:0xd5c4a0,roof:0x3d4a63,x:-.5,z:9});yard.add(hs);
  const doorM=new T.MeshBasicMaterial({color:0xffcf7a});K.box(2,3.2,.2,doorM,0,.1,11.75,yard);for(const x of[-1.05,0,1.05])K.box(.12,3.3,.25,wood,x,.1,11.8,yard);
  K.glow(0xffc36a,4.5,0,1.8,12.2,yard,.45);
  const jarM=em(0x6e3620,.15,.35);for(let i=0;i<6;i++){const g=K.grp(-6+(i%3)*1.7,.1,13.5+(i/3|0)*1.6,yard),s=.85+(i%2)*.18;g.scale.setScalar(s);K.add(new T.SphereGeometry(.8,18,14).scale(1,.95,1),jarM,0,.72,0,g);K.cyl(.48,.55,.25,jarM,0,1.35,0,g,18);K.cyl(.55,.55,.14,em(0x3f2014,.15),0,1.58,0,g,18)}
  for(let i=0;i<22;i++){K.rbox(.8,.7+R()*.4,.7,.2,em(0x8b8f9a,.08),-8.6,0,8+i*.65,yard);K.rbox(.8,.7+R()*.4,.7,.2,em(0x8b8f9a,.08),8.6,0,8+i*.65,yard)}
  const d1=hero(false,1.6,yard),d2=hero(true,1.6,yard),fc=cap(yard,1.35);
  d1.rotation.y=d2.rotation.y=fc.rotation.y=-Math.PI/2;K.glow(0xffe29a,1.8,0,.2,0,fc,.55);
  const starM=new T.MeshBasicMaterial({color:0xfff3b0,fog:false});
  const stars=K.inst(new T.OctahedronGeometry(.14),starM,90,(q)=>{q.position.set(-18+R()*36,6+R()*9,1+R()*5);q.scale.set(.4+R()*.7,.7+R()*.9,.5)});
  const big=[[-6,7.6,6],[4.6,8.2,6],[-2.5,9.6,4],[7.5,6.4,5],[1.6,7.4,5]].map(p=>{const g=K.grp(...p);K.add(new T.OctahedronGeometry(.3).scale(.3,1.6,.3),starM,0,0,0,g);K.add(new T.OctahedronGeometry(.3).scale(1.6,.3,.3),starM,0,0,0,g);g.li=K.glow(0xfff1c0,2.2,0,0,0,g,.9);return g});

  // 차고
  const gar=K.grp(40,0,10);
  K.box(22,.12,11,em(0x6b707c,.1),0,0,.5,gar);K.box(20,6,.3,em(0x6d5a52,.12),0,0,-3.6,gar);
  for(let i=0;i<20;i++)K.box(.1,6,.1,wood,-9.5+i,0,-3.4,gar);
  K.box(21,.4,2.6,em(0x9a4a3a,.15),0,6,-2.6,gar);for(const x of[-10,10])K.box(.4,6,.4,wood,x,0,-1.6,gar);
  for(const x of[-5,3]){K.glow(0xffd28a,3,x,5.3,-2.5,gar,.9)}
  for(let i=0;i<3;i++)K.barrel([0xd8452f,0x1f5fa8,0xe0a21c][i],-9+i*1.1,.1,-2.4,gar,1);
  const d3=hero(true,1.25);
  const smoke=K.smoke(16,{color:0xf2f4f8});
  const snow=K.fall(450,[60,24,50],new T.SphereGeometry(.06,5,4),new T.MeshBasicMaterial({color:0xffffff}));

  const bxP=[[L(1)+.4,-30],[L(1)+3.6,-5],[X(1),2.5],[L(2)+2,4.5],[L(3),10],[L(3)+1.2,4],[T1,-16]];
  const camA=[[0,3.6,3.6,31.5,1.6,1.6,22],[TL-.2,2.2,4.8,33,.8,2,21.8],[UP+1,-.5,6,35,-.3,2.3,21],[L(1),0,6.2,35.5,0,2.3,20],[L(1)+2,0,6,23,-3,2.4,2],[L(1)+3.8,-1,4.6,17,-4,2.4,0],[X(1),9,4.4,16.5,3.5,2.3,0],
    [L(2)+2,13.5,3.6,11.5,8.3,2.2,1],[L(2)+4.2,12,4,13,8,2.3,1],[X(2)+.4,1,5.5,18,7,2.4,0],[L(3)+1.4,5,6.5,21,6,2.8,0],[T1,-6,13,36,-6,3.5,0]];
  const camY=[[T1,6,5,30,-.3,3,13],[L(4),1.8,3.3,24,0,2,15],[L(4)+2.6,.8,3.2,23,0,2,15],[T2,2,2.4,27,0,4.3,13]];
  const camG=[[T2,57,3.2,21,45.5,1.2,10.5],[L(5)+1.4,54,3.4,23,44,1.4,10],[L(5)+2.8,49,4.2,26,41,2.5,10],[DUR,47,3.2,20,44,2.4,11.5]];
  const AM=['새벽 4시','새벽 5시','아침 6시','아침 7시','아침 7시 반'];

  return t=>{
    const cut=t<T1?camA:t<T2?camY:camG,c=path(cut,t);K.cam(c.slice(0,3),c.slice(3,6),44);st.up(t);
    let h=sm(L(1)+.2,L(1)+1.4,t);if(t>L(3))h=1-sm(L(3)+.3,L(3)+2.4,t);
    K.hud(AM[Math.min(4,h*4.99|0)],'',1);K.note('1970년대 겨울',sm(L(3)+2,L(3)+2.6,t));
    // 안방
    const out=sm(L(1)+.35,L(1)+1.9,t);room.visible=t<L(1)+2;room.position.z=out*32;lamp.position.y=out*14;
    const on=t>TL;bulbM.color.set(on?0xfff4d0:0x555555);bg.material.opacity=on?.85:0;
    const ring=1-sm(UP,UP+.6,t);clk.position.y=.2+Math.abs(Math.sin(t*13))*.35*ring;clk.rotation.z=Math.sin(t*38)*.16*ring;cg.material.opacity=.25+.4*ring*Math.abs(Math.sin(t*9));
    const up=back(UP,UP+.55,t),j=sm(UP,UP+.8,t);
    d0.position.set(mix(2.2,.6,j),mix(.75,.2,j)+Math.sin(Math.PI*j)*1.1,21.6);d0.rotation.z=(1-up)*Math.PI/2;
    const q=sm(UP-.05,UP+.6,t);quilt.position.set(.4+q*1.7,.42-q*.15,21.6+q*.4);quilt.scale.set(1-q*.35,1-q*.45,1);
    const op=sm(L(1)-.1,L(1)+1.3,t);bw.forEach((g,i)=>g.position.x=(i?1:-1)*(3.25+op*13));sw.forEach((g,i)=>g.position.x=(i?1:-1)*(6.6+op*12));
    // 버스
    const inG=t>=T2;bus.visible=(t>L(1)&&t<T1)||inG;crowd.visible=!inG;
    const bx=inG?40:path(bxP,t)[0],shake=inG?sm(L(5)+.2,L(5)+.5,t):0;
    bus.position.set(bx,Math.abs(Math.sin(t*(inG?31:9)))*.05*(inG?shake:1),inG?10:0);bus.rotation.z=inG?0:.01*Math.sin(t*3.1);
    wheels.forEach(w=>w.rotation.z=inG?0:-bx/.8);
    const push=sm(L(2),L(2)+.8,t)*(1-sm(L(3),L(3)+1,t)),wob=Math.sin(t*5);
    bulge.forEach((g,i)=>{g.position.set(g.p[0]+Math.sin(t*4+i)*.05,g.p[1]+Math.abs(Math.sin(t*4.5+i*2))*.08,g.p[2]+push*(.35+.08*Math.sin(t*5+i)));g.rotation.x=push*(.22+(i%3)*.08);g.rotation.z=(i%3-1)*.14*push});
    bundle.position.set(3.55,2.35+wob*.06,1.75+push*.65);bundle.scale.setScalar(1+push*.2);
    h1.position.set(4.5,.8+Math.abs(wob)*.04,2.45+push*.1);
    if(!inG){P.forEach((p,i)=>{const y=p[1]+Math.max(0,Math.sin(t*4-p[0]*1.2+p[2]))*.09;o.position.set(p[0],y,p[2]);o.updateMatrix();bodies.setMatrixAt(i,o.matrix);o.position.y=y+1.55;o.updateMatrix();heads.setMatrixAt(i,o.matrix)});bodies.instanceMatrix.needsUpdate=heads.instanceMatrix.needsUpdate=true}
    // 마당
    yard.visible=t>=T1&&t<T2;hs.wm.emissiveIntensity=.8;
    const land=L(4)+2.2,walk=sm(L(4)+3.1,T2,t),zz=mix(12.6,15,sm(T1,L(4),t))+walk*3.5,hop=Math.abs(Math.sin(t*7))*.14*((t<L(4))||(walk>0&&walk<1)?1:0);
    d1.visible=t<land;d2.visible=t>=land;d1.position.set(0,.12+hop,zz);d2.position.set(0,.12+hop,zz);
    const press=sm(land,land+.15,t)*(1-sm(land+.15,land+.6,t));d2.scale.set(1.6*(1+press*.12),1.6*(1-press*.14),1.6*(1+press*.12));
    const fall=sm(L(4)+.8,land,t);fc.visible=t>L(4)+.4&&t<land;fc.position.set(Math.sin(t*4)*.2*(1-fall),mix(3.8,2.75,fall*fall),zz);
    stars.visible=t>=T1&&t<T2;big.forEach((g,i)=>{g.visible=stars.visible;g.scale.setScalar(1.5+.5*Math.sin(t*3+i*2));g.li.material.opacity=.65+.35*Math.sin(t*3+i*2)});
    // 차고
    gar.visible=inG;const lit=sm(L(5)+.5,L(5)+.7,t);hm.color.set(inG&&lit>.5?0xfffbe0:0x777766);hg.forEach(g=>g.material.opacity=inG?lit:0);beam.material.opacity=inG?.55*lit:0;
    smoke(t,32.6,.8,11.2,{rise:6,size:3.2,wind:-7,spread:1,a:inG?.85*sm(L(5)+.2,L(5)+1,t):0});
    const w=sm(L(5)+1.6,L(5)+3.6,t),s=sm(L(5)+3.8,L(5)+4.5,t);d3.visible=inG;d3.rotation.y=-Math.PI/2;
    d3.position.set(mix(48,44.5,w),.12+Math.abs(Math.sin(t*8))*.15*(w>0&&w<1?1:0)+s*.68+Math.sin(Math.PI*s)*.45,mix(15,12.9,w)-s*.55);
    // 빛
    if(t<T1){lt.position.set(.3,4.1,22);lt.intensity=on&&room.visible?22*(1-op):0}
    else if(!inG){lt.position.set(2.5,4.5,zz+3);lt.intensity=20}
    else{lt.position.set(45,5,15);lt.intensity=26}
    snow(t,.07,inG?42:0,0,inG?14:10,t>L(1)+1.5?.9:0)}}
export const cues=(L,X,DUR)=>{const TL=L(0)+2.1,UP=TL+.7,T1=L(3)+4.4;return [
  ...[0,1,2,3,4,5,6,7,8,9,10,11].map(i=>[.1+i*.22,'bell',.12,i%2?1250:1100,.15]),
  [TL,'tick',.5,900],[TL+.02,'pop',.25,700],[UP,'whoosh',.4,300,1500],[UP+.6,'thud',.2,100,.3],
  [L(1),'whoosh',1.2,200,1800],[L(1)+.4,'rise',1,300,900],[L(1)+1.8,'horn',.25,150,.9],[L(1)+5.5,'thud',.15,80,.4],
  [L(2)+.1,'pop',.3,420],[L(2)+.5,'pop',.25,520],[L(2)+.9,'thud',.25,90,.3],[X(2)-.4,'bell',.12,660,1],
  ...[0,1,2,3,4,5,6,7].map(i=>[L(3)+.3+i*.25,'tick',.25,1500-i*100]),[L(3)+2.5,'bell',.15,520,1.6],[T1,'wind',.07,8,500,.6,1],
  [L(4)+.8,'whoosh',1.2,900,300],[L(4)+2.2,'thud',.35,140,.3],[L(4)+2.25,'pop',.25,350],
  ...[0,1,2,3].map(i=>[L(4)+3.4+i*.45,'thud',.1,180,.1]),
  [L(5)+.1,'thud',.4,55,1],[L(5)+.3,'rise',1.2,60,160],[L(5)+.6,'tick',.3,700],[L(5)+1,'thud',.2,60,.6],
  ...[0,1,2,3].map(i=>[L(5)+1.8+i*.45,'thud',.1,180,.1]),[L(5)+4.4,'pop',.25,500],[L(5)+5,'horn',.2,160,.8]]};
