import {sm,mix,path,back,clamp} from './lib.js';
export default function(K,L,X,DUR){const {T,R,S}=K;
  const st=K.stage('sea',{sky:[[0,'gold'],[L(3),'dusk',5],[L(4),'gray',1.5],[L(5),'dusk',3],[L(7)+3,'night',5]],wave:.45,coast:false});
  const lit=(c,e=.22)=>K.std(c,.65,{emissive:c,emissiveIntensity:e});
  const ball=(r,m,x,y,z,p)=>K.add(new T.SphereGeometry(r,24,16),m,x,y,z,p);

  // 모래밭과 물거품, 항구 마을
  K.box(260,2,80,K.std(0xd9b987,.95),0,-1,60);
  const foam=K.box(260,.12,1.2,lit(0xffffff,.3),0,.75,19.6);
  K.inst(new T.DodecahedronGeometry(.3),K.std(0xb59a72,.9),260,(o,c)=>{o.position.set(-60+R()*120,1.05,22+R()*50);o.scale.setScalar(.3+R()*.8);c.setRGB(.6+R()*.3,.5+R()*.3,.4+R()*.2)});
  const houses=[[30,26,0xd8573f],[39,31,0x3f77c9],[31,37,0x4f8f6a],[44,23,0xd99a2b],[-38,30,0x3f77c9],[-46,37,0xd8573f]].map(([x,z,c])=>K.house({w:6,d:5,h:3.4,rh:2,wall:0xefe6d4,roof:c,x,z,ry:x>0?-.4:.4}));
  houses.forEach(h=>h.position.y=1);
  K.pine(16,i=>[(i%2?1:-1)*(44+R()*24),24+R()*24,6+R()*4,1],0x2f5a48);

  // 방파제
  K.box(6,3.2,36,K.std(0xaab0b6,.9),16,-.6,3);
  K.inst(new T.DodecahedronGeometry(1.5),K.std(0x8a9198,.95),56,(o,c,i)=>{o.position.set(16+(i%2?3.7:-3.7)+R()*.6,.2+R()*.5,-15+(i>>1)*1.22);o.rotation.set(R()*3,R()*3,R()*3);c.setRGB(.55,.58,.62)});
  const snow=K.box(6.05,.3,36.05,lit(0xffffff,.35),16,2.6,3);
  // 작은 고깃배들
  const moored=[0,1,2].map(i=>{const g=K.ship({kind:'fishing',len:10,color:[0x2d6fc4,0xd8452f,0x2a8f7a][i]});g.position.set(27+i*3,0,12-i*11);g.wake.visible=false;return g});

  // 등대
  const lh=K.grp(16,2.6,-13);
  K.cyl(2.3,2.8,1,0x8a9198,0,0,0,lh,20);
  for(let i=0;i<5;i++)K.cyl(1.9-(i+1)*.14,1.9-i*.14,2.2,lit(i%2?0xd8372c:0xf6f2e8),0,1+i*2.2,0,lh,20);
  K.cyl(1.7,1.7,.4,0x2a303c,0,12,0,lh,20);
  const lampM=K.std(0x556070,.3,{emissive:0xffd76a,emissiveIntensity:0});
  K.cyl(.9,.9,1.6,lampM,0,12.4,0,lh,16);
  K.cyl(.1,1.4,1.2,0xd8372c,0,14,0,lh,16);
  const lg=K.glow(0xffdf8a,14,0,13.2,0,lh,0);
  const beamM=new T.MeshBasicMaterial({color:0xffe6a0,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
  const beam=K.grp(0,13.2,0,lh);
  for(const s of[-1,1]){const m=new T.Mesh(new T.ConeGeometry(2.6,30,20,1,true),beamM);m.rotation.z=s*Math.PI/2;m.position.x=s*15;beam.add(m)}

  // 들어오는 고깃배
  const boat=K.ship({kind:'fishing',len:22,color:0xe8f0f4});
  const birds=K.birds(14,0xffffff);

  // 부표와 온도계
  const buoy=K.grp(-12,0,8);
  K.cyl(.7,1.7,3,lit(0xe8502f),0,0,0,buoy,16);K.cyl(.15,.15,2,0x333333,0,3,0,buoy);ball(.45,lit(0xffd23a,.8),0,5.2,0,buoy);
  const th=K.grp(-6,0,8);
  K.rbox(3.4,11.6,.4,.3,lit(0xfff6e4,.3),0,1,-.9,th);
  ball(1.3,lit(0xe2352b,.5),0,2.3,0,th);
  const col=K.cyl(.48,.48,1,lit(0xe2352b,.6),0,2.5,0,th,14);
  K.cyl(.78,.78,9,K.std(0xcfeaff,.15,{transparent:true,opacity:.28,depthWrite:false}),0,3,0,th,18);
  for(let i=0;i<12;i++)K.box(.6,.09,.1,0x556070,1.2,3.4+i*.7,-.6,th);
  K.box(3.2,.2,1.8,lit(0x2a8f5a,.6),0,7.5,0,th);

  // 인형과 겉옷
  const man=K.grp(14.5,2.9,9);man.rotation.y=-.6;man.scale.setScalar(2.4);
  const wood=lit(0xd9a870),shirt=lit(0xf2e3c2),coatM=lit(0x2f6a9e,.25);
  for(const s of[-1,1])K.cyl(.11,.13,.6,lit(0x4a3a30),s*.15,0,0,man,10);
  K.cyl(.24,.32,.72,shirt,0,.58,0,man,16);
  ball(.28,wood,0,1.6,0,man);
  K.cyl(.2,.29,.2,lit(0xd8452f),0,1.76,0,man,16);
  const arms=[-1,1].map(s=>{const a=K.grp(s*.37,1.22,0,man),m=K.cyl(.095,.085,.6,shirt.clone(),0,-.6,0,a,10);ball(.1,wood,0,-.66,0,a);a.rotation.z=s*.18;return{a,m}});
  const coat=K.grp(0,.9,0,man);
  K.cyl(.33,.47,.86,coatM,0,-.43,0,coat,18);
  const col2=K.add(new T.TorusGeometry(.27,.09,8,20),coatM,0,.42,0,coat);col2.rotation.x=Math.PI/2;
  for(let i=0;i<3;i++)ball(.045,lit(0xffe29a,.6),0,.22-i*.22,.37+i*.04,coat);
  const warm=K.glow(0xffb050,12,14.5,6,7,S,0);

  // 얽힌 조각 넷
  const web=K.grp(0,0,14);
  const pc=[[-7,12],[7,12],[-6,5.5],[6,5.5]].map(([x,y])=>K.grp(x,y,0,web));
  [[0,0,1.6],[1.5,-.3,1.2],[-1.5,-.3,1.2],[.5,.8,1.2]].forEach(([x,y,r])=>ball(r,lit(0xffffff,.4),x,y,0,pc[0]));
  const tube=(pts,r,m,p)=>K.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(([x,y])=>new T.Vector3(x,y,0))),60,r,8),m,0,0,0,p);
  [[1.3,-2.6,.6],[0,-3.2,1.6],[-1.3,-2.2,.2]].forEach(([y,x0,x1],i)=>{const s=i==2?-1:1;tube([[x0,y],[(x0+x1)/2,y],[x1,y],[x1+.8,y+.25*s],[x1+1,y+.85*s],[x1+.5,y+1.2*s],[x1+.1,y+.85*s],[x1+.4,y+.6*s]],.22,lit(0x35c9c0,.55),pc[1])});
  [[.8,0x8fd8ff],[-.3,0x3f9fe8],[-1.4,0x1f67b8]].forEach(([y,c],i)=>tube([...Array(13)].map((_,j)=>[-2.8+j*.47,y+.4*Math.sin(j*1.57+i)]),.42,lit(c,.45),pc[2]));
  K.add(new T.ConeGeometry(2.6,3.6,7),lit(0x56705a),0,0,0,pc[3]);K.add(new T.ConeGeometry(1.15,1.6,7),lit(0xffffff,.45),0,1.03,0,pc[3]);
  const strings=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]].map(([a,b],i)=>({a,b,m:K.add(new T.CylinderGeometry(.09,.09,1,6),lit([0xff6a4a,0xffd23a][i%2],.8),0,0,0,web)}));
  const up=new T.Vector3(0,1,0),dv=new T.Vector3();

  // 찬 바람과 눈
  const WN=70,wd=[...Array(WN)].map(()=>[R()*80,3+R()*13,-4+R()*30,2+R()*4]);
  const wind=K.inst(new T.BoxGeometry(1,.08,.08),new T.MeshBasicMaterial({color:0xdff2ff,transparent:true,opacity:.75}),WN,()=>{});
  wind.frustumCulled=false;
  const dummy=new T.Object3D();
  const flakes=K.fall(900,[80,28,60],new T.IcosahedronGeometry(.14),new T.MeshBasicMaterial({color:0xffffff}));

  // 구슬 열 개
  const RAD=1.35,COL=i=>i<4?0xff8a1f:i<8?0xf6f4ee:0x2f74e0;
  const marb=[...Array(10)].map((_,i)=>{const g=K.grp(0,1+RAD,32),spin=K.grp(0,0,0,g),m=K.std(0x8fa2ad,.18,{metalness:.15,emissive:0x8fa2ad,emissiveIntensity:.25});ball(RAD,m,0,0,0,spin);K.add(new T.TorusGeometry(RAD*.99,.09,8,40),lit(0x66747e),0,0,0,spin);ball(.25,new T.MeshBasicMaterial({color:0xffffff}),-.45,.6,1.1,g);return{g,spin,m,tx:(i-4.5)*3.05+(i>3?.5:-.5)+(i>7?.5:0)}});
  const frost=[8,9].map(i=>{const g=K.grp(0,0,0,marb[i].g);for(let j=0;j<70;j++){const y=1-R()*1.3,a=R()*6.28,q=Math.sqrt(Math.max(0,1-y*y)),v=new T.Vector3(q*Math.cos(a),y,q*Math.sin(a));const s=K.add(new T.ConeGeometry(.16,.5,5),lit(0xeaf8ff,.7),v.x*RAD,v.y*RAD,v.z*RAD,g);s.quaternion.setFromUnitVectors(up,v)}K.glow(0x9fd8ff,6,0,0,0,g,.45);return g});
  const month=K.add(new T.TorusGeometry(1,.012,8,120),new T.MeshBasicMaterial({color:0xffd76a}),0,1.15,32);month.rotation.x=Math.PI/2;

  const cam=[[0,-17,7,35,-23,4,0],[X(0),-5,8,39,-10,4,0],[L(1)+1.2,-5,9,35,-7,6,6],[X(1),-3,8,32,-7,6.3,7],[L(2)+1.5,8,7.5,23,13,5.6,9],[X(2),10.5,6.8,20,14.2,5.4,9],[L(3)+1.4,0,10,43,0,8,13],[X(3)-.3,3,10,40,0,8,13],[L(4)+1.2,5,8,28,12.5,5.5,8],[L(4)+3.6,4,8.5,29,13,5.5,7],[L(4)+5.6,-5,10,42,8,9,-8],[L(5)+2.4,0,15,58,0,1,30],[L(6)+4,1.5,13,55,0,1.2,30],[L(7)+2,0,14,56,0,1.2,30],[L(7)+5.4,7,10,51,7,2,31],[DUR,-4,21,74,2,3,12]];

  return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),44);st.up(t);K.hud('','',0);K.note('',0);
    foam.position.z=19.6+.5*Math.sin(t*1.2);
    // 배와 새
    const p=sm(-6,L(2),t),bx=mix(-38,-1,p),bz=mix(3,-13,p),by=st.h(bx,bz,t)*.6;
    boat.position.set(bx,by,bz);boat.rotation.y=.3;boat.rotation.z=.02*Math.sin(t*1.3);boat.wake.material.opacity=.7*(1-sm(L(1),L(2),t));
    birds(t,bx-2,11,bz,8,1.2);
    moored.forEach((g,i)=>{g.position.y=.2*Math.sin(t*1.4+i);g.rotation.z=.03*Math.sin(t+i*2)});
    // 온도계
    const tk=back(L(1),L(1)+.9,t)*(1-sm(L(2)-.2,L(2)+.6,t));
    th.visible=tk>.01;th.scale.setScalar(Math.max(.01,tk));th.position.y=.2*Math.sin(t*1.5);
    const hh=mix(1,4.5,sm(L(1)+1,L(1)+3,t))+1.6*back(L(1)+3.6,L(1)+5,t);col.scale.y=hh;col.position.y=2.5+hh/2;
    buoy.position.y=-.3+.4*Math.sin(t*1.7);buoy.rotation.z=.08*Math.sin(t*1.3);
    K.lab('u','평소',-8.2,7.6,8,sm(L(1)+2,L(1)+2.4,t)*(1-sm(L(2)-.3,L(2),t)));
    K.lab('p','+1.8도',-3.6,9.6,8,sm(L(1)+5,L(1)+5.4,t)*(1-sm(L(2)-.3,L(2),t)));
    // 겉옷
    const off=sm(L(2)+4.6,L(2)+6,t)*(1-sm(L(4)+1.1,L(4)+1.9,t)),hop=Math.sin(off*Math.PI);
    coat.position.set(mix(0,.52,off)+hop*.35,mix(.9,.85,off)+hop*.55,mix(0,.38,off)+hop*.3);
    coat.scale.set(mix(1,.6,off),mix(1,.85,off),mix(1,.75,off));coat.rotation.z=hop*.7+off*.12;
    arms.forEach((a,i)=>{a.m.material.color.set(0xf2e3c2).lerp(coatM.color,1-off);a.m.material.emissive.copy(a.m.material.color);a.a.rotation.x=i?-1.35*off:0});
    const shiver=sm(L(4)+.4,L(4)+.7,t)*(1-sm(L(4)+2.4,L(4)+3,t));
    man.position.x=14.5+.12*Math.sin(t*40)*shiver;man.position.y=2.9+.25*Math.abs(Math.sin(t*5))*sm(L(2)+6,L(2)+6.3,t)*(1-sm(X(2),X(2)+.3,t));
    warm.material.opacity=.55*sm(L(2)+.5,L(2)+2,t)*(1-sm(L(3),L(3)+1,t));
    K.lab('j','제주·울산 25도',14.5,9.4,9,sm(L(2)+2,L(2)+2.4,t)*(1-sm(L(3)-.4,L(3),t)));
    // 얽힌 조각
    const wk=1-sm(L(4)-.1,L(4)+.7,t);web.visible=t>L(3)&&wk>.01;
    pc.forEach((g,i)=>{const k=back(L(3)+.3+i*.6,L(3)+1+i*.6,t)*wk;g.visible=k>.01;g.scale.setScalar(Math.max(.01,k));const s=sm(L(3)+4,L(3)+5,t);
      g.position.set([-7,7,-6,6][i]+Math.sin(t*1.3+i*2)*(.3+.6*s),[12,12,5.5,5.5][i]+Math.cos(t*1.1+i*1.7)*(.3+.5*s),0);g.rotation.y=.35*Math.sin(t*.8+i)});
    strings.forEach((q,i)=>{const k=sm(L(3)+2.6+i*.35,L(3)+3.3+i*.35,t),a=pc[q.a].position,b=pc[q.b].position;q.m.visible=k>.01;dv.subVectors(b,a);const len=dv.length();q.m.quaternion.setFromUnitVectors(up,dv.normalize());q.m.scale.set(wk,len*Math.max(.01,k),wk);q.m.position.copy(a).addScaledVector(dv,len*k/2)});
    // 찬 바람, 눈
    const cold=sm(L(4)+.3,L(4)+1,t)*(1-sm(L(5)-.5,L(5)+2.5,t));
    wind.visible=cold>.02;
    wd.forEach((w,i)=>{dummy.position.set(((w[0]+t*38)%80)-35,w[1]+Math.sin(t*3+i)*.3,w[2]);dummy.scale.set(w[3]*cold,cold,cold);dummy.updateMatrix();wind.setMatrixAt(i,dummy.matrix)});wind.instanceMatrix.needsUpdate=true;
    flakes(t,.22,4,0,14,Math.max(cold,.12*sm(L(7)+4,L(7)+5,t)));
    const pile=sm(L(4)+1,L(4)+4,t);snow.visible=pile>.01;snow.scale.y=Math.max(.01,pile);
    // 등대
    const on=sm(L(4)+4.2,L(4)+4.6,t);lampM.emissiveIntensity=3*on;lg.material.opacity=on*(.75+.25*Math.sin(t*4));beamM.opacity=.08*on;beam.rotation.y=(t-L(4))*1.1;
    houses.forEach((h,i)=>h.wm.emissiveIntensity=1.4*sm(L(4)+4+i*.2,L(4)+5+i*.2,t));
    // 구슬
    marb.forEach((q,i)=>{const a=L(5)+1+(9-i)*.34,k=sm(a,a+2.4,t),x=mix(q.tx-45,q.tx,k);
      const at=i<4?L(6)+.5+i*.4:i<8?L(6)+2.9+(i-4)*.35:L(6)+5.3+(i-8)*.5,n=sm(at,at+.35,t);
      q.g.visible=t>a;q.g.position.set(x,1+RAD+1.6*Math.sin(clamp((t-at)/.6,0,1)*Math.PI),32);q.spin.rotation.z=-(x-q.tx)/RAD;
      q.m.color.set(0x8fa2ad).lerp(new T.Color(COL(i)),n);q.m.emissive.copy(q.m.color);q.m.emissiveIntensity=i>3&&i<8?.3:.4});
    const gone=1-sm(L(7)-.3,L(7)+.2,t);
    K.lab('a','포근 4',-9.6,6.2,32,sm(L(6)+1.6,L(6)+2,t)*gone);
    K.lab('b','비슷 4',2.6,6.2,32,sm(L(6)+4,L(6)+4.4,t)*gone);
    K.lab('c','더 추움 2',13,6.2,32,sm(L(6)+6,L(6)+6.4,t)*gone);
    const mo=back(L(7)+.3,L(7)+1.8,t);month.visible=mo>.01;month.scale.set(17.5*Math.max(.01,mo),3.2*Math.max(.01,mo),12);
    K.lab('m','1월 한 달 평균',0,6.4,32,sm(L(7)+1,L(7)+1.4,t)*(1-sm(L(7)+4,L(7)+4.4,t)));
    frost.forEach((g,i)=>{const k=back(L(7)+4.4+i*.5,L(7)+5.6+i*.5,t);g.visible=k>.01;g.scale.setScalar(Math.max(.01,k))});
    K.lab('f','꽁꽁 추운 날',13,6.4,32,sm(L(7)+5.4,L(7)+5.8,t));
  };
}
export const cues=(L,X,DUR)=>[[0,'wind',.06,DUR,450,.8,1],[L(0)+1,'horn',.18,150,1.2],[L(0)+2.5,'flap',.12],[L(1),'pop',.25,420],[L(1)+1,'rise',.1,2,260,520],[L(1)+5,'bell',.15,660,1],
  [L(2)+2,'pop',.18,520],[L(2)+4.7,'flap',.3],[L(2)+6,'pop',.18,380],
  ...[0,1,2,3].map(i=>[L(3)+.4+i*.6,'pop',.18,340+i*60]),[L(3)+3,'rise',.08,2,300,500],
  [L(4)+.3,'whoosh',.4,1.2,200,1400],[L(4)+1.2,'flap',.3],[L(4)+2,'wind',.12,4,700,.5,1],[L(4)+4.2,'bell',.2,440,1.5],
  ...[...Array(10)].map((_,i)=>[L(5)+3.2+i*.34,'thud',.14,160+i*8,.2]),
  ...[...Array(10)].map((_,i)=>[i<4?L(6)+.5+i*.4:i<8?L(6)+2.9+(i-4)*.35:L(6)+5.3+(i-8)*.5,'pop',.2,i<4?620:i<8?500:330]),
  [L(7)+.3,'whoosh',.2,1,300,900],[L(7)+4.4,'bell',.14,1200,.8],[L(7)+4.9,'bell',.14,1400,.8],[L(7)+5.2,'whoosh',.2,1.4,250,1000]];
