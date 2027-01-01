import {sm,mix,path,back,clamp} from './lib.js';
export const need={map:true};
export default function(K,L,X,DUR){const {T,R,S}=K;
  const st=K.stage('sea',{sky:'dusk',wave:.45,coast:false});
  const V=(x,y,z)=>new T.Vector3(x,y,z),UP=V(0,1,0);
  const rope=(col,r,p=S)=>K.add(new T.CylinderGeometry(r,r,1,6),K.std(col,.8),0,0,0,p);
  const tie=(m,a,b)=>{const d=b.clone().sub(a);m.position.copy(a).addScaledVector(d,.5);m.scale.y=d.length();m.quaternion.setFromUnitVectors(UP,d.normalize())};
  // 지도
  const MY=600,map=K.map({lon:[122,131],lat:[33,39.5],w:90,hl:{'South Korea':'#e9b45c'},sea:'#3d6f9c'});map.position.y=MY;
  K.add(new T.PlaneGeometry(1500,1500).rotateX(-Math.PI/2),K.std(0x3d6f9c,.9),0,MY-1.6,0);
  const sp=map.at(35.66,126.1,.3),P=V(sp[0],MY+sp[1],sp[2]);
  const pin=K.grp(P.x,P.y,P.z);K.add(new T.ConeGeometry(1.2,3.4,16).rotateX(Math.PI),K.std(0xff4a32,.4,{emissive:0x8a1c10}),0,2,0,pin);K.add(new T.SphereGeometry(1.3,16,12),K.std(0xff4a32,.4,{emissive:0x8a1c10}),0,4.3,0,pin);
  const ringM=()=>new T.MeshBasicMaterial({color:0xffe28a,transparent:true,depthWrite:false});
  const mr=[0,1,2].map(()=>K.add(new T.TorusGeometry(1,.07,6,48).rotateX(Math.PI/2),ringM(),P.x,P.y+.2,P.z));
  // 고깃배
  const boat=K.grp(0,0,10);
  const hs=new T.Shape();hs.moveTo(-11,-4.5);hs.lineTo(6,-4.5);hs.quadraticCurveTo(11,-3,13,0);hs.quadraticCurveTo(11,3,6,4.5);hs.lineTo(-11,4.5);
  const hull=(h,y,col)=>K.add(new T.ExtrudeGeometry(hs,{depth:h,bevelEnabled:false}).rotateX(-Math.PI/2),K.std(col,.6,{emissive:col,emissiveIntensity:.18}),0,y,0,boat);
  hull(.9,-.4,0xa8372c);hull(1.6,.5,0x2f6fa8);hull(.1,2.1,0xb98a58);
  for(const z of[-4.4,4.4])K.box(17,.55,.25,0xf1ead8,-2.5,2.2,z,boat);
  K.rbox(4.6,3.4,5.4,.4,0xf3efe4,6,2.2,0,boat);K.rbox(5.2,.5,6,.2,0xd8452f,6,5.6,0,boat);
  for(const z of[-1.7,0,1.7])K.box(.1,1.2,1.2,K.std(0x22384c,.3,{emissive:0xffc76a,emissiveIntensity:.6}),3.66,3.8,z,boat);
  K.cyl(.22,.28,8.5,0x6b4a2e,-9,2.2,-3.6,boat,8);tie(rope(0x6b4a2e,.18,boat),V(-9,10.4,-3.6),V(-3,10.4,0));
  K.glow(0xffd28a,4,6,7,0,boat,.8);
  const drag=[-3,3].map(()=>rope(0x3a2c20,.09));
  const floats=[...Array(8)].map(()=>K.add(new T.SphereGeometry(.6,12,8),K.std(0xff8a2a,.5,{emissive:0x8a3a08}),0,0,0));
  // 섬, 해, 곶
  const isl=K.grp(-85,0,-170);[[0,26,14],[22,16,8],[-20,14,7]].forEach(([x,r,h])=>{const m=K.add(new T.SphereGeometry(1,20,10,0,7,0,Math.PI/2),K.std(0x3c4a3c,.9),x,-.5,0,isl);m.scale.set(r,h,r*.7)});
  K.pine(18,i=>[-18+i*2.2,(R()-.5)*8,3+R()*2,9+Math.sin(i)*2],0x243a2a,isl);
  const sun=K.add(new T.CircleGeometry(30,48),new T.MeshBasicMaterial({color:0xffb04a,fog:false}),16,22,-260);K.glow(0xff7a30,150,16,22,-258,S,.6);
  const cape=K.cyl(14,16,3,0xd2a870,20,-1.5,-55,S,40);cape.scale.set(4.3,1,1.7);
  const grass=K.cyl(14,14.4,.2,0x8f8a3c,22,1.3,-59,S,40);grass.scale.set(3.9,1,1.3);
  for(let i=0;i<34;i++){const m=K.add(new T.DodecahedronGeometry(1,0),K.std(0x7a6458,.9),-36+i*3.4,.7,-31.5-(i%2)*44+R()*2);m.scale.set(.8+R()*1.3,.5+R()*.8,.8+R())}
  K.pine(46,i=>{const x=i<20?-34+i*1.5:30+(i-20)*1.8;return[x,-66-R()*9,3+R()*4,1.4]},0x3f5a2c);
  for(let i=0;i<150;i++){const m=K.add(new T.ConeGeometry(.3,1.2,4),K.std(i%2?0xc2a040:0x7f8a34,.9),-34+R()*105,1.8,-50-R()*24);m.rotation.z=(R()-.5)*.5}
  const ml=new T.PointLight(0xffd0a0,0,90,1.4);ml.position.set(4,20,-16);S.add(ml);
  // 매머드 (그림자 → 털북숭이)
  const mats=[],M=(col,em=.22)=>{const m=K.std(col,.95);mats.push({m,c:new T.Color(col),em});return m};
  const fur=M(0x8c5028,.3),fur2=M(0x73401f,.3),ivory=M(0xfff0cc,.35),dark=M(0x1c120c,0);
  const mam=K.grp(50,1.5,-45);mam.scale.setScalar(2.6);
  const ball=(r,m,x,y,z,p,sx=1,sy=1,sz=1)=>{const b=K.add(new T.SphereGeometry(r,20,14),m,x,y,z,p);b.scale.set(sx,sy,sz);return b};
  ball(2,fur,0,3.3,0,mam,1.3,1,.95);ball(1.45,fur,.9,4.25,0,mam);ball(1.4,fur,-1.3,3.1,0,mam);
  const legs=[[1.5,.95],[1.5,-.95],[-1.6,.95],[-1.6,-.95]].map(([x,z])=>{const g=K.grp(x,2.7,z,mam);K.cyl(.62,.55,2.7,fur2,0,-2.7,0,g,12);K.cyl(.6,.66,.3,dark,0,-2.7,0,g,12);return g});
  tie(K.add(new T.CylinderGeometry(.12,.2,1,6),fur2,0,0,0,mam),V(-2.6,3.8,0),V(-3.3,1.9,0));
  const head=K.grp(2.5,4.1,0,mam);ball(1.25,fur,.3,0,0,head);ball(.85,fur,.2,.95,0,head);
  for(const z of[-1.2,1.2]){ball(.75,fur2,-.35,0,z,head,.6,1.1,.25);ball(.11,dark,1.3,.25,z*.73,head)}
  const chain=(pts,r0,r1,n,m)=>{const cv=new T.CatmullRomCurve3(pts.map(p=>V(...p)));K.inst(new T.SphereGeometry(1,10,8),m,n,(o,c,i)=>{const k=i/(n-1);o.position.copy(cv.getPoint(k));o.scale.setScalar(mix(r0,r1,k));c.setRGB(1,1,1)},head)};
  chain([[1.1,-.1,0],[2,-1.1,0],[2.15,-2.5,0],[2.4,-3.4,0],[3.1,-3.6,0]],.62,.22,34,fur);
  for(const s of[-1,1])chain([[.9,-.8,s*.6],[1.9,-2.2,s*1],[3.4,-2.6,s*1.3],[4.5,-1.7,s*1],[4.5,-.7,s*.55]],.3,.07,40,ivory);
  const NF=1100,tf=[...Array(NF)].map(()=>{const a=R()*6.283,u=R()*1.7-.8,c=Math.sqrt(1-u*u);return{p:V(Math.cos(a)*c*2.62-.1,3.3+u*2,Math.sin(a)*c*1.92),s:.7+R()*.8,r:R()-.5}});
  const furM=M(0xffffff,0);mats[mats.length-1].c.set(0xffffff);
  const tq=K.inst(new T.ConeGeometry(.12,1.35,4).rotateX(Math.PI),furM,NF,(o,c,i)=>{o.position.copy(tf[i].p);const v=.7+R()*.7;c.setRGB(.27*v,.12*v,.045*v)},mam);
  const dm=new T.Object3D();
  // 이빨 화석 (매머드 어금니: 한 덩어리 몸, 윗면 주름, 굵은 뿌리)
  const tooth=K.grp(0,0,0);
  const toothM=new T.MeshStandardMaterial({vertexColors:true,roughness:.75,emissive:0x5a420e,emissiveIntensity:.55});
  const paint=(g,fn)=>{const p=g.attributes.position,col=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const c=fn(p,i);col.set([c.r,c.g,c.b],i*3)}g.setAttribute('color',new T.BufferAttribute(col,3));g.computeVertexNormals();return g};
  const cSide=new T.Color(0xe0b866),cSpot=new T.Color(0xb8893f),cHi=new T.Color(0xfff3c4),cLo=new T.Color(0x8c6428),cRoot=new T.Color(0xcf9c50);
  const spot=(x,y,z)=>clamp(.5+.5*Math.sin(x*4.3+y*2.1)*Math.sin(z*5.1-y*3.7+x),0,1);
  const crown=paint(new T.BoxGeometry(2,2,2,120,16,48),(p,i)=>{
    const a=p.getX(i),b=p.getY(i),c=p.getZ(i),n=Math.pow(a**6+b**6+c**6,1/6),u=a/n,v=b/n,w=c/n;
    const x=u*2.15,z=w*1.08*(1-.16*u*u),top=sm(.5,.78,v)*(1-sm(.72,.9,Math.abs(w)))*(1-sm(.82,.94,Math.abs(u)));
    const h=Math.cos(6.283*(x/.4+.2*Math.sin(z*5+x*1.3)+.07*Math.sin(z*14+x*4)));
    const y=v*.95-(v>0?.22*u*u:0)+top*h*.13;
    p.setXYZ(i,x,y+.2,z);
    const col=cSide.clone().lerp(cSpot,spot(x,y,z)*.7);
    if(v<.6)col.lerp(cSpot,sm(.6,1,Math.cos(6.283*x/.55))*.5);
    return col.lerp(h>0?cHi:cLo,top*sm(0,.55,Math.abs(h)))});
  K.add(crown,toothM,0,0,0,tooth);
  for(const [x,bend,len] of[[-1.3,-1.3,2.3],[.05,-.8,2.6],[1.35,.5,2.3]]){
    const g=new T.CylinderGeometry(.66,.17,len,16,10).translate(0,-len/2,0);
    paint(g,(p,i)=>{const px=p.getX(i),py=p.getY(i),pz=p.getZ(i),k=-py/len;p.setXYZ(i,px+bend*k*k,py,pz*1.2);return cRoot.clone().lerp(cSpot,spot(px*2,py,pz*2)).lerp(cLo,k*.25)});
    K.add(g,toothM,x,-.4,0,tooth)}
  const tg=K.glow(0xffd070,8,0,0,0,S,0);
  // 갑판의 그물과 물고기
  const netT=K.tex(128,128,(x,w,h)=>{x.clearRect(0,0,w,h);x.strokeStyle='#e8d9a8';x.lineWidth=7;for(let i=-128;i<=256;i+=32){x.beginPath();x.moveTo(i,0);x.lineTo(i+128,128);x.moveTo(i,128);x.lineTo(i+128,0);x.stroke()}},5,3);
  const netM=new T.MeshBasicMaterial({map:netT,transparent:true,alphaTest:.3,side:T.DoubleSide});
  const dnet=K.add(new T.SphereGeometry(2.6,20,14),netM,0,0,0),dr=rope(0x3a2c20,.1);
  const fishG=new T.SphereGeometry(1,12,8),tailG=new T.ConeGeometry(.35,.6,4).rotateZ(-Math.PI/2);
  const fish=[...Array(26)].map((_,i)=>{const g=K.grp(0,0,0),m=K.std([0xb8ccd8,0x7fa6c4,0xe0b47a][i%3],.3,{metalness:.3,emissive:0x23303a});const b=K.add(fishG,m,0,0,0,g);b.scale.set(.75,.28,.2);K.add(tailG,m,-.95,0,0,g);
    let x,z;do{x=-9+R()*11;z=-3.5+R()*7}while(Math.hypot(x+3,z-.5)<2.8);g.u={x,z,a:R()*6.3};return g});
  // 바닷속
  const UY=-600,U=K.grp(0,UY,0);
  K.add(new T.PlaneGeometry(600,300),new T.MeshBasicMaterial({fog:false,map:K.tex(16,256,(x,w,h)=>{const q=x.createLinearGradient(0,0,0,h);q.addColorStop(0,'#4fb3c4');q.addColorStop(.5,'#1c6288');q.addColorStop(1,'#0a2a45');x.fillStyle=q;x.fillRect(0,0,w,h)})}),0,20,-60,U);
  const sand=K.std(0xb89a6a,.95,{emissive:0x2a2a22});K.box(300,8,110,sand,0,-8,-5,U);
  for(let i=0;i<60;i++){const x=(R()-.5)*90,z=-40+R()*55,m=K.add(new T.DodecahedronGeometry(.4+R()*1.3,0),K.std(0x55707a,.9),x,.2,z<3&&z>-6?z-12:z,U);m.scale.y=.6}
  const weed=[...Array(26)].map((_,i)=>{const g=K.grp(-44+i*3.5,0,-10-R()*16,U);K.add(new T.ConeGeometry(.5,4+R()*6,6).translate(0,3,0),K.std(0x2f8a5a,.8,{emissive:0x0c3020}),0,0,0,g);return g});
  for(let i=0;i<7;i++){const m=K.add(new T.CylinderGeometry(1,4,50,12,1,true),new T.MeshBasicMaterial({color:0x9fe8e0,transparent:true,opacity:.07,depthWrite:false,blending:T.AdditiveBlending,fog:false}),-36+i*12,20,-18-(i%3)*6,U);m.rotation.z=.25}
  const school=K.fish(50,{color:0xc8e4ee,size:.9});
  const bub=[...Array(24)].map(()=>{const b=K.add(new T.SphereGeometry(.2,8,6),new T.MeshBasicMaterial({color:0xd8f6ff,transparent:true,opacity:.6}),0,0,0,U);b.u=[R(),R(),R()];return b});
  const unet=K.grp(0,0,0,U);const bag=K.add(new T.SphereGeometry(4.2,24,16,0,6.283,.95,Math.PI-.95).rotateZ(-Math.PI/2),netM,0,0,0,unet);bag.scale.set(1.5,.9,1);
  K.add(new T.TorusGeometry(3.45,.18,8,32).rotateY(Math.PI/2),K.std(0xd8a040,.6,{emissive:0x503808}),3.7,0,0,unet).scale.y=.9;
  const ur=[0,1].map(()=>rope(0xd8c48a,.12,U));
  // 물을 내려다볼 때 물결 고리
  const wr=[0,1,2,3].map(()=>K.add(new T.TorusGeometry(1,.035,6,64).rotateX(Math.PI/2),ringM(),-9,.7,-21));
  const wg=K.glow(0xffe08a,9,-9,.8,-21,S,0);
  const shore=[[L(3)-.3,4,13,42,12,9,-45],[X(3)+1,0,13,9,1,9,-45],[L(4)+2.4,-7,13,-3,-2,9,-45],[X(4),-11,13,-2,-3,9,-44],[L(5)+1.6,14,15,5,-5,7,-36],[L(5)+3.4,18,12,0,-6,6,-32]];
  const mouth=V(0,0,0);
  return t=>{
    const T1=4.6,T2=L(1)-.1,T3=12.5,T4=L(3)-.3;
    const bx=-18*(1-sm(3,11.5,t));
    boat.position.set(bx,.15*Math.sin(t*1.3),10);
    drag.forEach((r,i)=>{const s=i?1:-1;tie(r,V(bx-10.5,2.6,10+s*3),V(bx-24,-.5,10+s*5))});
    floats.forEach((f,i)=>f.position.set(bx-15-(i>>1)*3.4,.25+.25*Math.sin(t*2+i),10+(i%2?1:-1)*(4+(i>>1)*.5)));
    // 지도
    pin.position.y=P.y+mix(25,0,sm(.3,1.4,t))+(t>1.4?Math.abs(Math.sin((t-1.4)*4))*Math.exp(-(t-1.4)*1.5)*3:0);
    mr.forEach((r,i)=>{const k=(t*.8+i/3)%1;r.scale.setScalar(1+k*7);r.material.opacity=t>1.3?1-k:0});
    // 매머드
    const walk=sm(L(3)-.6,X(3)+1.6,t),near=sm(L(5)-.2,L(5)+2.4,t);
    mam.visible=t>=T4;
    mam.position.set(mix(48,5,walk)-near*4,1.5+Math.abs(Math.sin(walk*22))*.3*(walk<1?1:0),mix(-45,-38,near));
    mam.rotation.y=Math.PI+.35*sm(L(4),L(4)+2,t)+.65*near;
    const moving=(walk>0&&walk<1)||(near>0&&near<1);
    legs.forEach((g,i)=>g.rotation.z=moving?Math.sin(walk*22+near*14+(i==1||i==2?Math.PI:0))*.3:0);
    head.rotation.z=-.42*sm(L(5)+1,L(5)+2.6,t)+.025*Math.sin(t*1.5);
    const br=sm(L(4)+.3,L(4)+1.5,t),uw=t>=L(5)+3.4;
    ml.intensity=220*br;furM.emissive.setRGB(.09*br,.04*br,.012*br);
    mats.forEach(q=>{q.m.color.setRGB(.012,.008,.016).lerp(q.c,br);if(q.m!==furM)q.m.emissive.copy(q.c).multiplyScalar(q.em*br)});
    tf.forEach((f,i)=>{const k=back(L(4)+.6+(i%40)*.025,L(4)+1.2+(i%40)*.025,t);dm.position.copy(f.p);dm.position.y-=.3;dm.rotation.set(f.r*.4,0,f.r*.6+.05*Math.sin(t*2+i));dm.scale.setScalar(f.s*(.35+.75*Math.max(0,k)));dm.updateMatrix();tq.setMatrixAt(i,dm.matrix)});tq.instanceMatrix.needsUpdate=true;
    // 바닷속 그물
    const nx=mix(-24,3,sm(T2,11.3,t)),ny=3.4+sm(11.4,T3+.3,t)*24;
    unet.position.set(nx,ny,0);unet.rotation.z=.35*sm(11.3,12,t);
    ur.forEach((r,i)=>tie(r,V(nx+5.5,ny+(i?3:-2.5),i?0:1),V(nx+28,ny+26,0)));
    weed.forEach((g,i)=>g.rotation.z=.15*Math.sin(t*1.4+i));
    bub.forEach((b,i)=>{const k=(t*.12+b.u[0])%1;b.position.set(i<14?nx-4+b.u[1]*7:(b.u[1]-.5)*60,i<14?ny+k*14:k*26,(b.u[2]-.5)*8);b.scale.setScalar(.5+b.u[2])});
    school(t,8,UY+14,-14,14,4);
    // 갑판
    const deck=t>=T3&&t<L(2)+.6,lift=sm(L(2)-.2,L(2)+1.2,t);
    dnet.visible=dr.visible=deck;const open=sm(13,13.5,t),gone=sm(14.6,16,t);
    dnet.position.set(bx-3,8.4+gone*14,10);dnet.scale.set(1-.45*open,1.15+.3*open,1-.45*open);tie(dr,V(bx-3,11+gone*14,10),V(bx-3,30,10));
    fish.forEach((g,i)=>{const a=13+i*.035,k=sm(a,a+.55,t),u=g.u;g.visible=t>=a&&t<T2+100;g.position.set(bx+mix(-3,u.x,k),mix(7,2.45,k*k)+(k>=1?Math.abs(Math.sin(t*5+i))*.35*Math.exp(-(t-a)*.35):0),10+mix(0,u.z,k));g.rotation.set(Math.PI/2*(1-.6*Math.sin(t*9+i)*Math.exp(-(t-a)*.5)),u.a,0)});
    // 이빨
    const drop=clamp((t-13.3)/.55,0,1),bounce=t>13.85?Math.abs(Math.sin((t-13.85)*9))*Math.exp(-(t-13.85)*5)*1.2:0;
    const down=sm(T4-.2,T4+.8,t),hi=lift*(1-down);
    const pulse=[3,4.6,7].reduce((a,d)=>a+Math.max(0,1-Math.abs(t-L(2)-d)*3),0);
    let s=1.35+hi*.25+pulse*.14;
    tooth.visible=true;tooth.rotation.set(.42-.05*hi,.4+hi*(t-L(2))*.85,.12*hi);
    if(t<T3){ // 모래 위 → 그물 속
      const got=sm(10.3,11,t);tooth.position.set(mix(3,nx,got),UY+mix(2.2,ny-1,got),mix(3,0,got));s=1.6;tooth.rotation.set(.65,.35+got*.5,got*.2)}
    else{tooth.visible=t>13.2;tooth.position.set(bx-3,mix(10,6.1,drop*drop)+bounce+hi*(2.6+.25*Math.sin(t*2)),10.5)}
    const fly=sm(L(4)+3.4,L(4)+5,t);
    if(fly>0){mam.updateMatrixWorld(true);mouth.set(.95,-.85,-1.3);head.localToWorld(mouth);tooth.position.lerp(mouth,fly);tooth.position.y+=Math.sin(fly*Math.PI)*8;s=mix(s,.8,fly);tooth.rotation.set(.5*fly,.35+(1-fly)*8,0);tooth.visible=t<L(5)+.8}
    if(uw){tooth.visible=true;s=2.3;tooth.position.set(0,UY+5.8,3);tooth.rotation.set(.28,.1+(t-L(5)-3.4)*.25,.1)}
    tooth.scale.setScalar(s);

    tg.position.copy(tooth.position);tg.position.z-=1.5;
    tg.material.opacity=uw||t<T3?.5+.3*Math.sin(t*6):fly>0?(t<L(5)+.8?.6:0):.5*hi+.2*pulse;
    wr.forEach((r,i)=>{const k=(t*.35+i/4)%1;r.scale.setScalar(1+k*11);r.material.opacity=(1-k)*sm(L(5)+2,L(5)+3,t)});
    wg.material.opacity=sm(L(5)+2.5,L(5)+4,t)*(.6+.3*Math.sin(t*4));
    // 카메라
    if(t<T1){const c=path([[0,4,MY+105,70,0,MY,2],[2,P.x+12,MY+62,P.z+48,P.x+3,MY,P.z],[T1,P.x+2,MY+17,P.z+17,P.x,MY+1,P.z]],t);K.cam(c.slice(0,3),c.slice(3),44)}
    else if(t<T2){const k=sm(T1,T2,t);K.cam([bx+mix(-38,13,k),mix(40,12,k),mix(75,40,k)],[bx+mix(-4,-2,k),mix(2,3,k),10],44)}
    else if(t<T3){const k=sm(T2,T3-1.4,t);K.cam([mix(-10,7,k),UY+13,mix(35,24,k)],[mix(-7,3,k),UY+mix(4,8,sm(11.3,T3,t)),0],44)}
    else if(uw){const k=sm(L(5)+3.4,DUR,t);K.cam([mix(-6,3,k),UY+mix(17,14,k),mix(26,21,k)],[0,UY+4.4,2],44)}
    else if(t<T4){const k=sm(L(2)-.3,L(2)+1.8,t),o=sm(L(2),T4,t);K.cam([bx+mix(2,-3+mix(-4,4,o),k),mix(17,11,k),mix(29,28,k)],[bx-3,mix(3.8,7.5,k),10],44)}
    else{const c=path(shore,t);K.cam(c.slice(0,3),c.slice(3),44)}
    st.up(t);
    K.hud('1996년','전북 부안',sm(L(0),L(0)+.5,t)*(1-sm(L(1)-.5,L(1),t)));K.note('',0);
    K.lab('t','이빨',tooth.position.x,tooth.position.y+1.5*tooth.scale.x+.6,tooth.position.z,sm(L(1)+1.4,L(1)+1.8,t)*(1-sm(16.4,16.8,t))*(t>=T3&&t<13.8?0:1));
    K.lab('s','상왕등도',P.x,P.y+6.5,P.z,sm(1.5,2,t)*(1-sm(T1-.3,T1,t)));
    K.lab('m','어금니',mouth.x,mouth.y-2.6,mouth.z,sm(L(4)+5,L(4)+5.3,t)*(1-sm(L(5)+.2,L(5)+.7,t)));
    K.ask(['고래','매머드','상어'],sm(L(2)+1.6,L(2)+2.2,t)*(1-sm(L(5)-.5,L(5),t)),t>L(4)+2?1:-1);
    K.timer(clamp(1-(t-X(2))/3.5,0,1),t>X(2)&&t<X(2)+3.5?1:0);
  };
}
export const cues=(L,X,DUR)=>[[0,'wind',.07,DUR,400,.8,1],[.2,'whoosh',.2,1.5,200,1200],[1.4,'pop',.3,480],[4.6,'whoosh',.25,.8,300,1500],[5.4,'horn',.18,120,1.2],
  [L(1),'whoosh',.2,1,150,600],[L(1)+.6,'drip',.15,500],[10.4,'thud',.25,90,.4],[11.4,'rise',.14,1.4,200,600],[13.1,'whoosh',.2,.5,400,1600],[13.85,'thud',.55,60,.7],[14.2,'pop',.14,420],
  [L(2)+.3,'rise',.12,1,300,700],[L(2)+3,'pop',.22,420],[L(2)+4.6,'pop',.22,520],[L(2)+7,'pop',.22,620],
  ...[0,1,2,3].map(i=>[X(2)+i*.87,'tick',.2,900]),
  ...[0,1,2,3,4,5].map(i=>[L(3)+i*.65,'thud',.28+i*.04,55,.4]),
  [L(4)+.6,'rise',.18,1.3,200,900],[L(4)+2,'bell',.3,660,1.5],[L(4)+3.4,'whoosh',.25,1.4,300,1400],[L(4)+5,'pop',.3,560],
  [L(5)+.3,'thud',.22,55,.4],[L(5)+1.2,'thud',.2,55,.4],[L(5)+3,'drip',.2,600],[L(5)+4.2,'drip',.18,450],[L(5)+5,'bell',.1,440,1.8]];
