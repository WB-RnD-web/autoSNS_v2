import {sm,mix,path,back,clamp} from './lib.js';
export default function(K,L,X,DUR){const {T,R,S,C}=K;
  K.ground(600,['#242c3a','#2b3342','#20283a'],50,'#283040');
  const road=K.box(12.6,.06,100,K.std(0x39414f,.22,{metalness:.45}),0,0,-14);road.castShadow=false;
  S.add(new T.HemisphereLight(0x9fb4e8,0x40382c,.55));
  // 낮은 집, 담, 뒤편 아파트
  const houses=[];
  [22,11,0,-11,-22,-33,-44,-55].forEach((z,i)=>[-1,1].forEach(s=>{const j=(i*2+(s>0?1:0))%5;
    const h=K.house({w:8,d:9,h:3.6+R()*1.4,rh:2,wall:[0xd9c3a0,0xc9b2a6,0xb9c2c9,0xd6b48a,0xc4c7b4][j],roof:[0x8a3f35,0x35506e,0x4a5a48,0x7a4a30,0x444a58][(j+2)%5],x:s*11.6,z});
    h.wm.emissiveIntensity=1.3;houses.push(h);
    K.box(.5,1.7,10,0x6d6a70,s*6.7,0,z);K.glow(0xffc978,3.4,s*7.2,2.3,z+1,S,.55)}));
  for(let i=0;i<5;i++){const a=K.apt({w:17,d:9,floors:7+(i*3)%4,x:(i-2)*24,z:-102-(i%2)*8});a.light(1)}
  [6,-12,-30].forEach(z=>[-1,1].forEach(s=>{K.cyl(.1,.15,6,0x2a303c,s*5.9,0,z,S,8);K.box(1.2,.12,.12,0x2a303c,s*5.4,5.9,z);K.glow(0xffd28a,4.5,s*4.9,5.8,z,S,.8);
    const c=new T.Mesh(new T.CircleGeometry(3.2,24),new T.MeshBasicMaterial({map:K.glowT,color:0xffb85c,transparent:true,opacity:.4,blending:T.AdditiveBlending,depthWrite:false}));c.rotation.x=-Math.PI/2;c.position.set(s*3.8,.1,z);S.add(c)}));
  const pl=new T.PointLight(0xffc27a,45,30,1.6);pl.position.set(-3,6,4);S.add(pl);
  const ml=new T.PointLight(0xffe0b0,0,20,1.5);ml.position.set(0,9,20);S.add(ml);
  // 빨랫줄과 겨울나무
  [-1,1].forEach(s=>K.cyl(.1,.12,5.8,0x8a8f98,s*6.2,0,-2,S,8));K.box(12.4,.06,.06,0xd8d8d8,0,5.65,-2);
  const cloth=[0xe0567a,0xf4f0e6,0x3f77c9,0xe0a21c,0x55a86a].map((c,i)=>{const g=K.grp(-4.4+i*2.2,5.65,-2);
    const m=K.std(c,.8,{emissive:c,emissiveIntensity:.25});K.box(1.3,1.6,.12,m,0,-1.75,0,g);if(i%2==0)K.box(2,.45,.11,m,0,-.6,0,g);return g});
  const trees=[[-5.8,-7],[5.8,-17],[-5.8,9]].map(([x,z])=>{const g=K.grp(x,0,z);K.cyl(.18,.34,4.4,0x6a5040,0,0,0,g,8);
    for(let i=0;i<11;i++){const b=K.grp(0,2.6+i*.22,0,g);b.rotation.set((R()-.5)*1.6,R()*6,(i%2?1:-1)*(.5+R()*.6));K.cyl(.03,.1,1.6+R(),0x7a5c48,0,0,0,b,6)}return g});
  // 비와 빗방울 튀김
  const O=new T.Object3D(),N=1300;
  const drops=[...Array(N)].map(()=>[-24+R()*48,-48+R()*82,R(),24+R()*8]);
  const rm=new T.MeshBasicMaterial({color:0xbfd8ff,transparent:true,opacity:.5,depthWrite:false});
  const rain=K.inst(new T.BoxGeometry(.035,1,.035),rm,N,()=>{});rain.frustumCulled=false;
  const sp=[...Array(90)].map(()=>[-6+R()*12,-35+R()*60,R()]);
  const splash=K.inst(new T.RingGeometry(.7,1,14).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xbfd8ff,transparent:true,opacity:.45,depthWrite:false}),90,()=>{});
  // 바람 줄기
  const wind=(color,dir,speed)=>{const n=14,M=28;const d=[...Array(n)].map((_,i)=>[R()*90,7+(i%7)*1.25+R(),4-R()*38,R()*6]);
    const q=K.inst(new T.SphereGeometry(1,8,6),new T.MeshBasicMaterial({color,transparent:true,opacity:.85,depthWrite:false,fog:false}),n*M,()=>{});q.frustumCulled=false;
    return (t,a,t0)=>{q.visible=a>.01;if(!q.visible)return;q.material.opacity=.88*a;
      d.forEach(([ph,y,z,w],i)=>{const head=(t-t0)*speed-ph*.6;for(let j=0;j<M;j++){const u=head-j*.65,x=dir*(((u%90)+90)%90-45);
        O.position.set(x,y+Math.sin(u*.17+w)*1.1,z+Math.cos(u*.11+w));O.rotation.set(0,0,dir*Math.cos(u*.17+w)*.18);const r=.28*(1-j/M)+.03;O.scale.set(.55,r,r);if(head<0)O.scale.setScalar(.001);O.updateMatrix();q.setMatrixAt(i*M+j,O.matrix)}});q.instanceMatrix.needsUpdate=true}};
  const warm=wind(0xff8410,1,17),cold=wind(0x3a9cff,-1,30);
  const wet=K.inst(new T.SphereGeometry(.14,8,6),new T.MeshBasicMaterial({color:0xffd9a0}),70,()=>{});wet.frustumCulled=false;
  const wd=[...Array(70)].map(()=>[R()*60,7+R()*8,3-R()*35]);
  const lf=[...Array(60)].map(()=>[R()*50,.5+R()*8,14-R()*34,R()*6]);
  const leaf=K.inst(new T.BoxGeometry(.35,.04,.22),K.std(0xc9883c,.8,{emissive:0x6a4018}),60,()=>{});leaf.frustumCulled=false;
  // 하늘에 뜨는 지도
  const P=(lon,lat)=>[(lon-116)/24*680,(47-lat)/16*520];
  const mt=K.tex(680,520,(x,w,h)=>{x.fillStyle='#2c78b8';x.fillRect(0,0,w,h);
    const poly=(p,c)=>{x.beginPath();p.forEach(([a,b],i)=>{const [u,v]=P(a,b);i?x.lineTo(u,v):x.moveTo(u,v)});x.closePath();x.fillStyle=c;x.fill();x.strokeStyle='#f4f8e8';x.lineWidth=3;x.stroke()};
    poly([[112,52],[141,52],[140,48],[135,43.5],[131,42.6],[129.8,41],[127.6,39.8],[128.4,38.6],[125,38],[125.3,39.5],[124.3,40],[121.2,38.9],[122,40.6],[119,39.5],[118,38.5],[119,37.2],[122.5,37.4],[119.5,35],[120.8,32.5],[122,31],[121,30],[112,30]],'#a9c58a');
    poly([[124.3,40],[126,41],[128,42],[130,42.8],[129.8,41],[127.6,39.8],[128.4,38.6],[126.7,37.8],[125,38],[125.3,39.5]],'#ffd36a');
    poly([[126.7,37.8],[128.4,38.6],[129.4,37],[129.4,35.5],[129,35.1],[127.5,34.6],[126.4,34.4],[126.5,36],[126.2,36.7]],'#ff8a1e');
    poly([[126.2,33.5],[126.9,33.55],[126.6,33.2],[126.2,33.25]],'#ffb23c');
    poly([[131,34.2],[132,35.4],[135,35.7],[137,37.4],[138.5,37.2],[140,39],[140,41],[141.5,41.4],[142,39.5],[141,38],[141,35.7],[139,35],[137,34.6],[135.7,33.5],[134,34.4]],'#a9c58a');
    poly([[129.7,33.4],[131,33.8],[132,32.8],[131,31.1],[130.2,31.3],[129.8,32.7]],'#a9c58a');
    poly([[140,42],[141.6,45.4],[145.5,43.3],[143,42],[140.4,41.5]],'#a9c58a');
    x.font='800 46px P';x.textAlign='center';x.lineWidth=8;x.strokeStyle='#fff';const [u,v]=P(132.3,38.6);x.strokeText('한반도',u,v);x.fillStyle='#1c2430';x.fillText('한반도',u,v)});
  const map=K.grp(0,15.5,-12),MW=21,MH=16;
  K.box(MW+.7,MH+.7,.4,0xf4ead2,0,-(MH+.7)/2,-.25,map);
  const face=new T.Mesh(new T.PlaneGeometry(MW,MH),new T.MeshBasicMaterial({map:mt,color:0xdddddd,fog:false}));face.position.z=.02;map.add(face);
  const M3=(lon,lat)=>new T.Vector3((P(lon,lat)[0]/680-.5)*MW,(.5-P(lon,lat)[1]/520)*MH,.35);
  const curve=new T.CatmullRomCurve3([M3(117.5,46),M3(121.5,44.5),M3(123.8,42),M3(126,39.6),M3(127.7,36.8)]);
  const tube=new T.Mesh(new T.TubeGeometry(curve,80,.3,8),new T.MeshBasicMaterial({color:0x1746ff,fog:false}));map.add(tube);
  const head=K.add(new T.ConeGeometry(.85,1.7,14),new T.MeshBasicMaterial({color:0x1746ff}),0,0,0,map);
  const flow=[0,1,2,3].map(()=>K.add(new T.SphereGeometry(.24,10,8),new T.MeshBasicMaterial({color:0xffffff}),0,0,0,map));
  const up=new T.Vector3(0,1,0);
  // 얼음
  const it=K.tex(256,1024,(x,w,h)=>{x.fillStyle='#a9d4f0';x.fillRect(0,0,w,h);
    for(let i=0;i<26;i++){const u=R()*w,v=R()*h;x.strokeStyle='rgba(255,255,255,.5)';x.lineWidth=5+R()*12;x.beginPath();x.moveTo(u,v);x.lineTo(u+30+R()*40,v-50-R()*60);x.stroke()}
    x.strokeStyle='#ffffff';x.lineWidth=2;for(let i=0;i<60;i++){let u=R()*w,v=R()*h;x.beginPath();x.moveTo(u,v);for(let j=0;j<4;j++){u+=(R()-.5)*60;v+=(R()-.5)*60;x.lineTo(u,v)}x.stroke()}});
  const iceM=K.std(0xffffff,.14,{map:it,metalness:.1,transparent:true,opacity:.8,emissive:0xffffff,emissiveMap:it,emissiveIntensity:.3,depthWrite:false});
  const ice=new T.Mesh(new T.PlaneGeometry(12.6,76).rotateX(-Math.PI/2).translate(0,0,-38),iceM);ice.position.set(0,.09,28);S.add(ice);
  const fr=[...Array(520)].map((_,i)=>[-6+R()*12,28-R()*(i<300?36:74),.04+R()*.09,R()*3]);
  const frost=K.inst(new T.OctahedronGeometry(1),K.std(0xf4fcff,.1,{emissive:0x8fc8ee,emissiveIntensity:.7}),520,()=>{});frost.frustumCulled=false;
  const icic=[];[-1,1].forEach(s=>{for(let i=0;i<90;i++)icic.push([s*(7.1+R()*.2),3.5,26-i*.75,.4+R()*.8])});
  for(let i=0;i<30;i++)icic.push([-6+i*.41,5.62,-2,.25+R()*.45]);
  const ici=K.inst(new T.ConeGeometry(.11,1,6).rotateX(Math.PI).translate(0,-.5,0),K.std(0xdff4ff,.1,{emissive:0x7ab8e0,emissiveIntensity:.6}),icic.length,()=>{});
  // 수도 계량기 통
  const box=K.grp(3,0,14),con=K.std(0x9ca3ad,.9);
  K.box(2.6,.14,2.6,0x3a3f48,0,0,0,box);
  for(const s of[-1,1]){K.box(.25,1.15,3,con,s*1.38,0,0,box);K.box(2.5,1.15,.25,con,0,0,s*1.38,box)}
  const pipe=K.std(0x3d8ad8,.35,{metalness:.5,emissive:0x123a66});
  const pp=K.cyl(.17,.17,2.5,pipe,0,0,0,box,12);pp.rotation.z=Math.PI/2;pp.position.set(0,.42,0);
  K.cyl(.55,.55,.55,K.std(0xc9a24a,.3,{metalness:.6,emissive:0x4a3810}),0,.14,0,box,24);
  K.cyl(.47,.47,.05,K.std(0xffffff,.5,{emissive:0x777777}),0,.69,0,box,24);
  const needle=K.grp(0,.77,0,box);K.box(.38,.03,.06,0xe0301c,.17,0,0,needle);
  K.box(.42,.02,.13,0x222222,0,.74,.22,box);
  const hinge=K.grp(0,1.17,-1.5,box),lm=K.std(0x56708c,.5,{metalness:.35,emissive:0x1a2a3c});
  K.box(3.1,.22,3.05,lm,0,0,1.52,hinge);K.box(.8,.12,.2,0x222a33,0,.22,2.6,hinge);
  const sg=K.sign('수 도',1.8,.8,'#f4f4ee','#1d4f8f',160);sg.rotation.x=-Math.PI/2;sg.position.set(0,.235,1.4);hinge.add(sg);
  // 헌 옷: 짜임 무늬 천
  const cloM=(base,line,plaid)=>{const tx=K.tex(128,128,(x,w,h)=>{x.fillStyle=base;x.fillRect(0,0,w,h);x.fillStyle=line;
      for(let v=0;v<h;v+=32)x.fillRect(0,v,w,7);if(plaid){x.globalAlpha=.6;for(let u=0;u<w;u+=32)x.fillRect(u,0,8,h);x.globalAlpha=1}
      x.strokeStyle='rgba(0,0,0,.2)';x.lineWidth=2;for(let u=4;u<w;u+=8){x.beginPath();for(let v=0;v<=h;v+=8)x.lineTo(u+((v/8)%2)*3,v);x.stroke()}},1.4,1.4);
    return K.std(0xffffff,1,{map:tx,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:.2})};
  const fab=[cloM('#a63d4c','#c76a72'),cloM('#34507c','#8fa6c8'),cloM('#80858c','#9da2a8'),cloM('#6d7c48','#d8cf9a',true),cloM('#b9812c','#8a5a20')];
  const rib=K.std(0xefe2c4,1,{emissive:0x554c38});
  const V3=(x,y,z=0)=>new T.Vector3(x,y,z);
  const tubeG=(pts,r,m,g)=>K.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V3(...p))),16,r,8),m,0,0,0,g);
  // 구겨진 옷 뭉치: 주름진 덩어리에 소매가 늘어진다
  const lump=new T.SphereGeometry(1,28,18),lp=lump.attributes.position;
  for(let i=0;i<lp.count;i++){const x=lp.getX(i),y=lp.getY(i),z=lp.getZ(i),n=1+.16*Math.sin(x*7+y*3)*Math.sin(z*6-x*2)+.09*Math.sin(y*11+z*8+x*5);lp.setXYZ(i,x*n,y*n,z*n)}
  lump.computeVertexNormals();
  const rags=[...Array(13)].map((_,i)=>{const hi=i>=8,a=hi?(i-8)/5*Math.PI*2+.4:i/8*Math.PI*2,r=hi?.66:.77;
    const to=[Math.cos(a)*r,hi?.74:.42,Math.sin(a)*r],m=fab[i%5],g=K.grp(0,0,0,box),b=K.add(lump,m,0,0,0,g);b.scale.set(.48,.3,.44);
    tubeG([[-.1,.2,.1],[.3,.34,.2],[.62,.22,.12],[.82,.06,.02]],.13,m,g);
    tubeG([[.77,.1,.04],[.9,0,-.01]],.15,rib,g);
    if(i%3==0){const c=K.add(new T.TorusGeometry(.17,.055,8,18),rib,-.12,.29,-.08,g);c.rotation.x=Math.PI/2}
    g.rotation.y=-a-Math.PI/2;return{g,to}});
  // 모양이 또렷한 옷: 바지, 체크 남방, 스웨터
  const wear=(type,m)=>{const g=K.grp(0,0,0,box),s=new T.Shape();
    if(type==='pants'){[[-.5,.8],[.5,.8],[.64,-.8],[.14,-.8],[0,.15],[-.14,-.8],[-.64,-.8]].forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y))}
    else{s.moveTo(-.33,.75);[[-.6,.7],[-1.18,0],[-.88,-.22],[-.55,.22],[-.58,-.75],[.58,-.75],[.55,.22],[.88,-.22],[1.18,0],[.6,.7],[.33,.75]].forEach(([x,y])=>s.lineTo(x,y));s.quadraticCurveTo(0,.32,-.33,.75)}
    K.add(new T.ExtrudeGeometry(s,{depth:.04,bevelThickness:.03,bevelSize:.03,bevelSegments:2}),m,0,0,-.02,g);
    const z=.06;
    if(type==='pants'){tubeG([[-.5,.75,z],[.5,.75,z]],.065,rib,g);tubeG([[0,.72,z],[0,.15,z]],.018,rib,g)}
    else{tubeG([[-1.16,0,z],[-.9,-.2,z]],.075,rib,g);tubeG([[1.16,0,z],[.9,-.2,z]],.075,rib,g);tubeG([[-.56,-.72,z],[.56,-.72,z]],.065,rib,g);
      if(type==='sweater')tubeG([[-.33,.75,z],[-.19,.59,z],[0,.53,z],[.19,.59,z],[.33,.75,z]],.065,rib,g);
      else{for(const q of[-1,1]){const c=K.add(new T.ConeGeometry(.17,.4,3),rib,q*.19,.57,z,g);c.rotation.z=Math.PI+q*.7;c.scale.z=.25}
        tubeG([[0,.45,z],[0,-.7,z]],.025,rib,g);for(let i=0;i<4;i++)K.add(new T.SphereGeometry(.055,10,8),rib,0,.3-i*.28,z+.02,g)}}
    return g};
  const pants=wear('pants',cloM('#3d5f8f','#4d72a4')),shirt=wear('shirt',fab[3]),sweat=wear('sweater',fab[0]);
  const doll=K.doll({color:0xe0567a,k:1.5});box.add(doll);doll.position.set(2.5,0,.2);doll.rotation.y=Math.PI;
  const done=K.glow(0xffd58a,6,0,1.5,0,box,0);
  const cam=[[0,-3,10,32,0,4,-6],[L(0)+3.8,1,6,19,0,3.6,-6],[L(1)+1.8,-13,13,23,2,7.5,-12],[X(1)-2,-9,12,22,1,8,-14],[L(2)+2.2,2.5,4,17,-1,6,-6],[X(2)+.3,1.5,3.6,14.5,-.5,6,-6],
    [L(3)+1.2,0,8,33,0,11.5,-12],[X(3),1.5,9,30,0,12,-12],[L(4)+1.4,-2,8,35,0,2.5,0],[X(4),-1,9,37,0,.8,2],[L(5)+.3,0,9,33,1,1,5],
    [L(5)+3.8,4,6.6,21.2,3.2,.8,14],[L(6),3,6.6,20,3,.8,14],[L(6)+2,3.1,6.5,19.8,3.1,.7,14],[L(6)+4.2,3.3,6.6,19,3.2,.5,14],[X(6),4.1,6.4,20.5,3.4,.7,14],[DUR,6,10,27,3,1,11]];
  return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),46);K.env('night','night',0,70,280,40,0,0,0);K.hud('','',0);K.note('',0);
    const south=sm(L(1),L(1)+1.2,t)*(1-sm(L(2),L(2)+.6,t));
    const north=sm(L(2)+.5,L(2)+1.1,t)*(1-.6*sm(L(3),L(3)+1,t))*(1-sm(L(4)-.8,L(4),t));
    const again=sm(L(4),L(4)+.8,t)*(1-sm(L(4)+3.4,L(4)+4,t));
    const north2=sm(L(4)+3.8,L(4)+4.6,t)*(1-sm(L(5)-.5,L(5)+.5,t));
    const lean=.08+.45*south+.35*again-1.05*sm(L(2)+.4,L(2)+1.8,t)*(1-.6*sm(L(3),L(3)+2,t))*(1-sm(L(4)-.8,L(4),t))-.5*north2;
    // 비: 뚝 그치면 새 방울이 안 생긴다
    const thick=sm(L(1)+1.5,L(1)+4,t),first=t<L(4)-.2,stop=first?L(2)+.1:L(4)+3.5,begin=first?-9:L(4)-.2;
    drops.forEach(([x,z,ph,v],i)=>{const d=(t*v+ph*26)%26,born=t-d/v,on=born<stop&&born>begin-.6&&(i<750||(first&&thick*N>i));
      O.position.set(x+lean*(13-d)*.45,26-d,z);O.rotation.set(0,0,lean*.45);const w=1+.8*thick*(first?1:0);O.scale.set(w,on?1.1+.4*thick:0,w);if(!on||O.position.distanceTo(C.position)<12)O.scale.setScalar(.001);O.updateMatrix();rain.setMatrixAt(i,O.matrix)});rain.instanceMatrix.needsUpdate=true;
    splash.visible=t<L(2)+.3||(t>L(4)&&t<L(4)+3.6);
    sp.forEach(([x,z,ph],i)=>{const u=(t*1.8+ph)%1;O.position.set(x,.11,z);O.rotation.set(0,0,0);O.scale.setScalar(.05+.45*u*(1-.3*u));O.updateMatrix();splash.setMatrixAt(i,O.matrix)});splash.instanceMatrix.needsUpdate=true;
    warm(t,Math.max(south,again*.7,.35*sm(L(5),L(5)+1,t)*(1-sm(L(5)+2.5,L(5)+3.5,t))),L(1)-1);
    cold(t,Math.max(north,north2*.8),t>L(4)?L(4)+3:L(2)-.3);
    wet.visible=south>.05;wd.forEach(([p,y,z],i)=>{const x=((p+t*11)%60)-30;O.position.set(x,y+Math.sin(t*2+i)*.4,z);O.scale.setScalar(south*(.4+.7*Math.abs(Math.sin(t*4+i*1.7))));O.updateMatrix();wet.setMatrixAt(i,O.matrix)});wet.instanceMatrix.needsUpdate=true;
    const lv=sm(L(2)+.4,L(2)+1,t)*(1-sm(L(3)+1,L(3)+3,t));leaf.visible=lv>.01;
    lf.forEach(([p,y,z,w],i)=>{const x=25-((p+(t-L(2))*19+500)%50);O.position.set(x,y+Math.sin(t*4+w)*.8,z);O.rotation.set(t*5+w,t*3,w);O.scale.setScalar(Math.max(.01,lv));O.updateMatrix();leaf.setMatrixAt(i,O.matrix)});leaf.instanceMatrix.needsUpdate=true;
    cloth.forEach((g,i)=>g.rotation.z=lean*.95+Math.sin(t*(Math.abs(lean)*5+2)+i)*.12*Math.abs(lean));
    trees.forEach((g,i)=>g.rotation.z=-lean*.17+Math.sin(t*4+i*2)*.02*Math.abs(lean));
    // 지도
    const mk=back(L(3),L(3)+.8,t)*(1-sm(L(4)-.6,L(4),t));map.visible=mk>.01;map.scale.setScalar(Math.max(.01,mk));map.position.y=15.5+.25*Math.sin(t*1.2);
    const pk=sm(L(3)+1,L(3)+3.6,t);tube.visible=head.visible=pk>.01;tube.geometry.setDrawRange(0,Math.floor(80*pk)*48);
    head.position.copy(curve.getPointAt(clamp(pk,.001,1)));head.quaternion.setFromUnitVectors(up,curve.getTangentAt(clamp(pk,.001,1)).normalize());
    flow.forEach((q,i)=>{const u=((t*.3+i/4)%1);q.visible=pk>.99&&t>L(3)+4;q.position.copy(curve.getPointAt(u));q.position.z+=.3});
    // 얼음
    const ik=sm(L(4)+4,X(4)+.6,t),front=28-76*ik;ice.visible=ik>.001;ice.scale.z=Math.max(.001,ik);iceM.opacity=.8-.45*sm(L(5),L(5)+2,t);
    fr.forEach(([x,z,s,r],i)=>{const k=(ik>0?clamp((z-front)/5,0,1):0)*(1-sm(L(5),L(5)+2,t));O.position.set(x,.12,z);O.rotation.set(0,r,0);const tw=1+.5*Math.max(0,Math.sin(t*3+i));O.scale.set(s*k*tw+.0001,s*k*.45*tw+.0001,s*k*.6+.0001);O.updateMatrix();frost.setMatrixAt(i,O.matrix)});frost.instanceMatrix.needsUpdate=true;
    icic.forEach(([x,y,z,h],i)=>{const k=ik>0?clamp((z-front)/14,0,1):0;O.position.set(x,y,z);O.rotation.set(0,0,0);O.scale.set(k+.001,h*k+.001,k+.001);O.updateMatrix();ici.setMatrixAt(i,O.matrix)});ici.instanceMatrix.needsUpdate=true;
    // 계량기
    const open=back(L(5)+3.6,L(5)+4.8,t)*(1-sm(L(6)+5.5,L(6)+6.2,t));hinge.rotation.x=-1.9*open;
    needle.rotation.y=-t*1.5;ml.intensity=22*sm(L(5)+1,L(5)+3,t);
    const dk=back(L(6)-.6,L(6),t);doll.visible=dk>.01;doll.scale.setScalar(1.5*Math.max(.01,dk));
    let hop=0;
    rags.forEach((q,i)=>{const a=L(6)+.35+i*.17,u=clamp((t-a)/.55,0,1),[x,y,z]=q.to;q.g.visible=t>a;
      q.g.position.set(mix(2,x,u),mix(2,y,u)+Math.sin(u*Math.PI)*1.1,mix(.2,z,u));
      const sq=t>a+.55?Math.sin((t-a-.55)*16)*Math.exp(-(t-a-.55)*7):0;q.g.scale.set(1+.2*sq,1-.3*sq,1+.2*sq);
      if(t>a-.11&&t<a+.11)hop=Math.sin((t-a+.11)/.22*Math.PI)});
    [[pants,2.1,.86,.95,.12,.2],[shirt,2.4,.96,-.6,-.12,-.1]].forEach(([g,d,y,rz,x,z])=>{const a=L(6)+d,u=sm(a,a+.65,t);g.visible=t>a;
      g.position.set(mix(2,x,u),mix(2.2,y,u)+Math.sin(u*Math.PI)*.9,mix(.3,z,u));g.rotation.set(mix(-.75,-Math.PI/2,u),0,rz*u);g.scale.setScalar(.95)});
    // 스웨터를 펼쳐 보이고 맨 위에 덮는다
    const su=sm(L(6)+2.8,L(6)+3.6,t),sk=back(L(6),L(6)+.5,t);sweat.visible=t>L(6);
    sweat.position.set(mix(-1.75,0,su),mix(2.1+.08*Math.sin(t*3),1.07,su)+Math.sin(su*Math.PI)*.8,mix(.2,.02,su));
    sweat.rotation.set(mix(-.75,-Math.PI/2,su),0,mix(.08*Math.sin(t*2),.08,su));sweat.scale.setScalar(Math.max(.01,sk)*1.05);
    K.lab('r','헌 옷',3+sweat.position.x,sweat.position.y+1.05,14+sweat.position.z,sm(L(6)+.5,L(6)+.9,t)*(1-sm(L(6)+5.2,L(6)+5.5,t)));
    doll.position.y=.25*hop;doll.rotation.z=.18*sm(L(6),L(6)+.5,t)*(1-sm(X(6),X(6)+.6,t));
    done.material.opacity=.7*sm(L(6)+6.2,L(6)+6.7,t)*(.8+.2*Math.sin(t*3));
    K.lab('s','물기 많은 남쪽 바람',-6,15,-10,sm(L(1)+.8,L(1)+1.2,t)*(1-sm(L(2)-.3,L(2),t)));
    K.lab('n','북쪽 찬 바람',1,9.5,-6,sm(L(2)+2,L(2)+2.4,t)*(1-sm(L(3)-.6,L(3)-.2,t)));
    K.lab('p','찬 바람 길',-6.5,21,-11,sm(L(3)+2.4,L(3)+2.8,t)*(1-sm(L(4)-1,L(4)-.6,t)));
    K.lab('m','수도 계량기',3,3.6,12.5,sm(L(5)+4.8,L(5)+5.2,t)*(1-sm(L(6),L(6)+.4,t)))}}
export const cues=(L,X,DUR)=>[[0,'wind',.08,L(2),900,.5,.5],[.6,'drip',.14,900],[2.4,'drip',.1,1100],[L(1),'whoosh',.2,1.8,200,900],[L(1)+3,'drip',.14,800],[L(1)+5,'drip',.12,1000],
  [L(2)+.5,'whoosh',.35,1.4,300,1800],[L(2)+1,'wind',.12,4,500,.4,1],[L(3),'pop',.3,480],[L(3)+1,'rise',.14,2.4,300,700],[L(3)+3.6,'bell',.12,660,1],
  [L(4)+.6,'drip',.14,900],[L(4)+2,'drip',.12,1100],[L(4)+4.2,'bell',.12,1200,1],[L(4)+5.4,'bell',.1,1500,1],[L(4)+6.8,'bell',.1,1800,1],
  [L(5)+.4,'whoosh',.15,2,200,700],[L(5)+3.6,'clang',.18],[L(5)+4.8,'pop',.2,600],...[...Array(12)].map((_,i)=>[L(6)+.8+i*.22,'pop',.1,260+i*22]),[L(6)+6.15,'thud',.3,120,.3],[L(6)+6.4,'bell',.14,780,1.4]];
