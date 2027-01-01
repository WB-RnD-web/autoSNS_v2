import {sm,mix,path,back,clamp} from './lib.js';
export const need={};
export default function(K,L,X,DUR){const {T,R,S}=K;
  const NAVY=0x22356b,UNI=0x42598f;
  const city=K.grp(0,0,0),vil=K.grp(0,0,0);
  K.hills(26,230,380,22,60,0x86ab86);K.clouds(16,320,95,30,28,.9);
  // 도시
  K.cyl(600,600,.2,0xb9bcb4,0,-.24,0,city,64);
  K.box(400,.04,9,K.std(0x4b515c,.8),0,-.02,-4,city);
  for(let i=-20;i<=20;i++)K.box(4,.02,.2,0xf4f1e4,i*8,.03,-4.6,city);
  K.box(400,.14,.4,0xe6e2d6,0,0,.7,city);
  for(let i=0;i<9;i++){const x=-88+i*22+R()*4;city.add(K.apt({x,z:-48-(i%2)*16,w:16,d:9,floors:11+(i*5)%7}))}
  for(let i=0;i<14;i++){const x=-78+i*12,h=5+R()*6,c=[0xf0c9a0,0xbfd8e8,0xf3e2a9,0xd9c2e0,0xc4e0bd][i%5];K.box(9.5,h,6,c,x,0,-25,city);
    for(let j=0;j<3;j++)K.box(2,1.5,.2,0x5a7690,x-3+j*3,h-2.4,-21.9,city);K.box(9.7,.5,1,[0xd8452f,0x2d6fc4,0x2a8f7a][i%3],x,2.6,-21.6,city)}
  K.round(26,i=>[-75+i*6,-14-(i%2),1.3,0],[0x6fbf5a,0x8fd06a,0xf2b7c6],city);
  const pole=K.grp(11.5,0,3.2,city);K.cyl(.1,.1,3,0x6b7380,0,0,0,pole,8);const sg=K.sign('정류장',1.9,.8,'#2d6fc4','#fff');sg.position.set(0,3.2,0);pole.add(sg);
  // 시골
  K.cyl(600,600,.2,0x9ccb68,0,-.24,0,vil,64);
  K.box(400,.04,7,K.std(0xd3b184,.95),0,-.02,-2,vil);
  for(let i=-5;i<=5;i++)for(let j=0;j<3;j++){K.box(12,.06,7,[0x7fb84c,0xb7d96a,0x8fc9c0][(i+j+9)%3],i*13,0,-11-j*8,vil);K.box(12,.14,.5,0xa98a5c,i*13,0,-7.2-j*8,vil)}
  for(let i=0;i<9;i++)vil.add(K.house({x:-52+i*13+R()*3,z:-36-(i%2)*7,w:7,d:5,h:3,rh:2,wall:0xf3e6c8,roof:[0xd8573c,0x3f77c9,0x6d8f4a][i%3]}));
  K.round(30,i=>[-70+i*5,-44-R()*8,1.6,0],[0x5fae4f,0x8fd06a,0xf6bfd0],vil);
  K.round(10,i=>[(i<5?-30+i*4:12+(i-5)*5),-6.8,.8,0],[0xffc0d4,0xfff0f3],vil);
  const vp=K.grp(10,0,2.6,vil);K.cyl(.1,.1,2.6,0x8a6238,0,0,0,vp,8);const vs=K.sign('정류장',1.8,.75,'#8a6238','#fff');vs.position.set(0,2.8,0);vp.add(vs);
  // 버스
  const cap=(p,x,y,z,s=1)=>{const g=K.grp(x,y,z,p);K.cyl(.34,.3,.24,NAVY,0,0,0,g,18);K.box(.34,.06,.42,0x14214a,.3,0,0,g);K.cyl(.345,.345,.05,0xe8c45a,0,.05,0,g,18);g.scale.setScalar(s);return g};
  function mybus(color){const g=K.grp(0,0,0),near=K.grp(0,0,0,g);
    const body=K.std(color,.45,{emissive:color,emissiveIntensity:.12}),cream=K.std(0xfff0d2,.55),nb=body.clone(),nc=cream.clone(),gl=new T.MeshStandardMaterial({color:0xaee0ff,transparent:true,opacity:.22,depthWrite:false});
    nb.transparent=nc.transparent=true;
    K.box(11,.2,2.8,0x55504c,0,.5,0,g);K.box(11.2,.25,2.95,cream,0,3.15,0,g);
    K.box(11,1,.12,body,0,.7,-1.38,g);K.box(11,.35,.12,cream,0,2.82,-1.38,g);
    for(const x of[-5.4,-3.6,-1.8,0,1.8,3.6,5.4])K.box(.18,1.15,.14,cream,x,1.7,-1.38,g);
    K.box(.14,1.3,2.8,body,-5.45,.6,0,g);K.box(.14,.5,2.8,cream,-5.45,2.7,0,g);K.box(.14,1.1,2.8,body,5.45,.6,0,g);K.box(.14,.3,2.8,cream,5.45,2.9,0,g);
    for(const z of[-1.35,1.35])K.box(.14,1.3,.14,cream,5.45,1.7,z,g);
    K.box(8.1,1,.12,nb,-1.45,.7,1.38,near);K.box(8.1,.12,.14,nc,-1.45,1.68,1.39,near);K.box(.7,1,.12,nb,5.15,.7,1.38,near);
    K.box(11,.35,.12,nc,0,2.82,1.38,near);for(const x of[-5.4,-3.5,-1.6,.4])K.box(.18,1.05,.14,nc,x,1.8,1.39,near);
    K.box(7.9,1.05,.04,gl,-1.45,1.77,1.38,near);
    for(const x of[2.55,4.85])K.box(.14,2.3,.16,cream,x,.55,1.4,g);
    K.box(2.2,.15,.7,0x8d8880,3.7,.35,1.2,g);
    const door=[0,1].map(i=>{const d=K.grp(0,0,1.45,g);K.box(1.08,1.1,.08,body,0,.6,0,d);K.box(1.08,1.1,.05,gl,0,1.7,0,d);for(const x of[-.51,.51])K.box(.08,1.15,.1,cream,x,1.7,0,d);return d});
    for(let i=0;i<5;i++){const x=-4.4+i*1.35;K.box(.8,.25,.7,0x8a5a3c,x,1.05,-.9,g);K.box(.18,.8,.7,0x8a5a3c,x-.4,1.1,-.9,g)}
    for(const x of[-3.7,1.4])for(const z of[-1.3,1.3]){const w=new T.Mesh(new T.CylinderGeometry(.58,.58,.4,20),K.std(0x22252b,.9));w.rotation.x=Math.PI/2;w.position.set(x,.56,z);g.add(w);const h=new T.Mesh(new T.CylinderGeometry(.24,.24,.44,12),K.std(0xd5d8dd,.4));h.rotation.x=Math.PI/2;h.position.copy(w.position);g.add(h)}
    for(const z of[-.9,.9])K.box(.1,.25,.4,new T.MeshStandardMaterial({color:0xfff6c8,emissive:0xffe58a,emissiveIntensity:.8}),5.53,.9,z,g);
    g.door=o=>door.forEach((d,i)=>{d.scale.x=mix(1,.14,o);d.position.x=i?mix(4.26,4.72,o):mix(3.14,2.68,o)});
    g.cut=k=>{nb.opacity=nc.opacity=1-k;near.visible=k<.98;gl.opacity=.22*(1-k*.5)};
    return g}
  const bus=mybus(0x3f9a78);city.add(bus);
  const bsg=K.sign('시민자율버스',4.6,.75,'#fff6df','#1f6b52');bsg.position.set(-1.6,1.18,1.47);bus.add(bsg);
  const mk=(p,c)=>{const d=K.doll({color:c});p.add(d);return d};
  // 요금통
  const fare=K.grp(4.5,.65,.8,bus);K.cyl(.12,.14,.8,0x7a808a,0,0,0,fare,10);K.box(.7,.65,.6,K.std(0xf2b632,.35,{metalness:.3,emissive:0x8a5a00,emissiveIntensity:.3}),0,.8,0,fare);K.box(.4,.03,.09,0x222222,0,1.45,0,fare);
  const pas=[0xd8573c,0xe0a21c,0x8a5fb0,0x3f9fc9,0xe0708a,0x5a9a4a].map(c=>mk(city,c));
  const coins=pas.map(()=>{const m=new T.Mesh(K.coinG,K.coinM);city.add(m);m.scale.setScalar(1.3);return m});
  K.box(400,.04,5,K.std(0x4b515c,.8),0,-.02,-12,city);
  // 빈자리 표시
  const ringM=new T.MeshBasicMaterial({color:0xff8a1c,transparent:true});
  const ring=K.add(new T.TorusGeometry(.75,.11,8,40),ringM,3.7,.72,1.2,bus);ring.rotation.x=Math.PI/2;
  const beamM=new T.MeshBasicMaterial({color:0xffc21c,transparent:true,opacity:.5,depthWrite:false});
  const beam=K.grp(3.7,.65,1.2,bus);
  K.add(new T.CylinderGeometry(.26,.38,1.05,16),beamM,0,.55,0,beam);K.add(new T.SphereGeometry(.3,16,12),beamM,0,1.4,0,beam);K.add(new T.CylinderGeometry(.35,.31,.24,18),beamM,0,1.77,0,beam);
  // 벨과 스피커
  const bell=K.grp(.3,2.05,-1.15,bus);
  const disc=(r,d,m,z)=>{const q=K.add(new T.CylinderGeometry(r,r,d,32),m,0,0,z,bell);q.rotation.x=Math.PI/2;return q};
  disc(.75,.12,K.std(0xfff6e4,.5),0);
  const gold=K.std(0xffe27a,.35,{emissive:0x9a6a00,emissiveIntensity:.6});
  K.add(new T.CylinderGeometry(.13,.27,.36,20),gold,0,0,.42,bell);K.add(new T.SphereGeometry(.13,14,10),gold,0,.18,.42,bell);K.add(new T.SphereGeometry(.08,10,8),gold,0,-.25,.42,bell);const btnM=K.std(0xd8372c,.35,{emissive:0xff2a14,emissiveIntensity:0});const btn=disc(.48,.3,btnM,.18);const bg=K.glow(0xff7a3a,2.6,0,0,.1,bell,0);
  const sp=K.grp(-2.6,2.5,-1.15,bus);K.box(1.1,.7,.25,0x3a3f4a,0,-.35,0,sp);for(let i=0;i<4;i++)K.box(.85,.06,.04,0xc9ced6,0,-.25+i*.15,.14,sp);
  const waves=[0,1,2].map(()=>K.add(new T.TorusGeometry(.6,.05,8,40),new T.MeshBasicMaterial({color:0xfff2a0,transparent:true,depthWrite:false}),0,0,.3,sp));

  // 먼 길 버스와 사라지는 모자
  const far=[0xd8694a,0x4a78c0,0xe0a83a].map(c=>{const g=mybus(c);city.add(g);g.door(1);const d=mk(g,UNI);d.position.set(3.7,.6,1.15);const h=cap(g,3.7,2.33,1.15,1.15);return{g,d,h,pf:K.glow(0xffffff,3,3.7,2.6,1.6,g,0)}});
  // 서른여덟 명의 안내양: 계단에 네 줄로 서서 기념사진처럼
  const stand=K.grp(0,0,0,city);
  for(let r=1;r<4;r++)K.box(13,.55*r,1.2,[0,0xd9b98a,0xcfa976,0xc49a66][r],0,0,4.6-r*1.2,stand);
  const girls=[];[10,9,10,9].forEach((n,r)=>{for(let c=0;c<n;c++){const d=mk(city,UNI);d.rotation.y=-Math.PI/2;cap(d,0,1.73,0,1.15);d.position.set((c-(n-1)/2)*1.18,.55*r,4.6-r*1.2);girls.push({d,y:.55*r})}});
  // 법전
  const book=K.grp(0,3.9,2.4,city);
  K.box(10,6.2,.3,0x6e2f28,0,-3.1,-.1,book);
  for(const x of[-2.4,2.4])K.box(4.6,5.8,.18,K.std(0xfff5dc,.8,{emissive:0x6a5a3a,emissiveIntensity:.35}),x,-2.9,.12,book);
  K.box(.14,5.9,.4,0x8a6a48,0,-2.95,.1,book);
  const ttl=K.sign('법',1.6,1.1,'#fff5dc','#5a2a20');ttl.position.set(-2.4,2,.24);book.add(ttl);
  for(let p=0;p<2;p++)for(let j=0;j<9;j++){if(p&&j==4)continue;if(!p&&j<2)continue;const w=2.6+R()*1.2;K.box(w,.17,.04,0x8a7a66,(p?2.4:-2.4)-(3.8-w)/2,2.4-j*.58,.23,book)}
  const hiM=K.std(0xe2452f,.5,{emissive:0xb02010,emissiveIntensity:.6});const line=K.box(3.9,.44,.08,hiM,2.4,-.05,.27,book);const hg=K.glow(0xffb060,2.4,0,.15,.5,book,0);
  const bits=[...Array(36)].map(()=>({m:K.box(.13,.13,.06,hiM,0,0,0,book),a:R(),b:R(),c:R()}));
  const snow=K.fall(420,[34,18,26],new T.SphereGeometry(.07,6,4),new T.MeshBasicMaterial({color:0xffffff}));
  // 주인공
  const me=K.doll({color:NAVY,hat:NAVY});
  const arm=K.grp(0,1.15,0);K.cyl(.09,.1,.8,NAVY,0,0,0,arm,10);K.add(new T.SphereGeometry(.14,12,8),K.std(0xe2b984,.7),0,.88,0,arm);
  // 시골 버스
  const vb=mybus(0xf29a3a);vil.add(vb);vb.door(1);vb.cut(0);
  const va=mk(vb,UNI);va.position.set(3.7,.6,1.15);const vcap=cap(vb,3.7,2.33,1.15,1.55);
  const vg=K.glow(0xffe27a,2.6,3.7,2.5,1.7,vb,0);
  const dust=K.smoke(12,{color:0xe8d3ae});

  const cam=[[0,15,3.2,12,-1,1.8,-1],[L(0)+3.2,9,3.4,14,2,1.7,-.5],[L(0)+4.8,5,2.9,8.6,3.4,1.6,-.3],[L(1)-.2,4.4,2.9,9,3.5,1.6,-.3],[L(1)+.8,6.8,3.6,9.6,3.4,1.6,-.6],[L(1)+2.4,5.8,4.4,10.6,3,1.6,-1],[L(1)+4,5,7.5,13.5,2,1.6,-2.5],[L(2)-.7,3.5,7,13,1.5,1.7,-2.5],[L(2)+1,1,3,9.2,.3,1.8,-1.5],[X(2),-.6,2.9,8.8,0,1.8,-1.5],[L(3)+.6,0,6.5,17.5,0,1.4,2.2],[X(3),-2.5,6,16.5,0,1.4,2.2],[L(4)+.6,0,4.2,16,0,3,2],[L(5),.8,4,13.5,.5,3,2]];
  const vc=[[L(5)-.7,15,6,19,-4,1.6,0],[L(5)+3.8,7,3,10,4.4,1.7,0],[DUR,9.5,4.2,14,3.5,1.8,-1]];
  return t=>{const V=t>=L(5)-.7;city.visible=!V;vil.visible=V;
    const c=path(V?vc:cam,t);K.cam(c.slice(0,3),c.slice(3,6),44);
    K.sched([[0,'day'],[L(4)-1,'gray',1.6],[L(5)-.7,'day',.01]],t,3,90,700,34,0,0,0);
    K.hud(t<L(2)?'1982년':t<L(3)?'1984년':t<L(4)?'1989년 4월':t<L(5)-.7?'1989년 12월 30일':'그 뒤','',1);K.note('',0);
    // 큰 버스
    const ar=clamp(t/(L(0)+3),0,1),bx=mix(-19,0,1-(1-ar)*(1-ar))+60*Math.pow(sm(L(4)-.8,L(4)+1,t),2);
    bus.position.set(bx,Math.sin(t*11)*.012,-1.6);
    bus.door(sm(L(0)+3.1,L(0)+3.7,t)*(1-sm(L(2)+3.4,L(2)+4.1,t)));
    bus.cut(sm(L(2)+.2,L(2)+1,t)*(1-sm(L(3)-.9,L(3)-.2,t)));
    const e=sm(L(0)+3.8,L(0)+4.5,t)*(1-sm(L(1)-.3,L(1)+.2,t));ring.visible=beam.visible=e>.01;ringM.opacity=e;beamM.opacity=e*(.72+.16*Math.sin(t*5));ring.scale.setScalar(1+.08*Math.sin(t*5));
    K.lab('e','늘 서 있던 자리가 비었어요',3.6,3.9,-.2,e*sm(L(0)+4.4,L(0)+5,t));
    // 손님
    fare.visible=t>L(1)-.5&&t<L(2);
    pas.forEach((d,i)=>{const a=L(1)+.2+i*1.05,k=sm(a,a+.8,t),m=sm(a+1.05,a+1.55,t);
      const w=Math.max(0,i-Math.max(0,(t-L(1)-.2)/1.05)),sx=3.6+w*1.3,sz=.7+w*.3;
      let x=mix(sx,3.6,k),y=.6*sm(.4,1,k),z=mix(sz,-.45,k);x=mix(x,1.4-i*1.25,m);z=mix(z,-1.5,m);
      d.visible=t>L(1)-.3&&(t<L(2)+.2||(i>3&&t<L(4)-.8));d.position.set(x,y+Math.abs(Math.sin(t*9))*.1*(k>0&&k<1),z);
      const q=clamp((t-a-.7)/.5,0,1);coins[i].visible=q>0&&q<1;coins[i].position.set(mix(3.8,4.5,q),mix(2,2.15,q)+Math.sin(q*Math.PI)*1.1,mix(0,-.8,q));coins[i].rotation.set(t*9,t*6,0)});
    K.lab('f','요금은 직접!',4.6,3.8,-1,sm(L(1)+.9,L(1)+1.3,t)*(1-sm(X(1),X(1)+.4,t)));
    // 먼 버스
    far.forEach((q,i)=>{const a=L(1)+4.4+i*.8,k=sm(a,a+.7,t);q.g.visible=t>L(1)+.5&&t<L(2)+.2;q.g.position.set([8,-1,-10][i]-3.7+5*(t-a),0,-12);
      q.h.position.y=2.33+k*2;q.h.rotation.y=k*7;q.h.scale.setScalar(1.6*Math.max(.01,1-sm(a+.35,a+.7,t)));q.h.visible=t<a+.69;
      q.d.visible=t<a+.45;q.pf.material.opacity=.9*sm(a+.3,a+.5,t)*(1-sm(a+.5,a+.9,t))});
    // 벨
    const bk=back(L(2)+.8,L(2)+1.4,t);bell.visible=sp.visible=t>L(2)+.8&&t<L(3)-.4;bell.scale.setScalar(1.4*Math.max(.01,bk));
    const lit=sm(L(2)+1.7,L(2)+1.85,t);btnM.emissiveIntensity=lit*(1.3+.5*Math.sin(t*9));bg.material.opacity=lit*(.3+.15*Math.sin(t*9));btn.position.z=.18-.12*sm(L(2)+1.5,L(2)+1.7,t)*(1-sm(L(2)+1.8,L(2)+2.1,t));
    waves.forEach((w,i)=>{const p=((t*.9+i/3)%1);w.scale.setScalar(.4+p*2.2);w.material.opacity=(1-p)*sm(L(2)+4.6,L(2)+5,t)});
    K.lab('b','벨',.3,3.7,-2.4,sm(L(2)+1.8,L(2)+2.1,t)*(1-sm(L(2)+3.2,L(2)+3.5,t)));
    K.lab('s','이번 정류장은~',-2.6,3.8,-2.4,sm(L(2)+5,L(2)+5.4,t)*(1-sm(X(2),X(2)+.4,t)));
    // 모자
    const gone=sm(L(4)-.7,L(4)+.3,t);
    stand.visible=t>L(3)-.1&&gone<.99;stand.scale.y=Math.max(.01,sm(L(3)-.1,L(3)+.4,t)*(1-gone));
    girls.forEach((q,i)=>{const a=L(3)+.3+i*.09,k=back(a,a+.4,t)*(1-gone);q.d.visible=t>a&&gone<.99;q.d.scale.setScalar(Math.max(.01,k));q.d.position.y=q.y*(1-gone)+Math.pow(Math.max(0,Math.sin(t*3-i*.35)),4)*.14*sm(L(3)+4,L(3)+4.6,t)});
    K.lab('c','38명',0,4.9,1,sm(L(3)+3.8,L(3)+4.3,t)*(1-gone));
    // 법전
    const bo=back(L(4)+.1,L(4)+.9,t);book.visible=t>L(4)+.1&&!V;book.scale.setScalar(Math.max(.01,bo));book.rotation.set(-.08,Math.sin(t*.7)*.06,0);
    const er=sm(L(4)+3.2,L(4)+5.4,t),w=Math.max(.01,1-er);line.scale.x=w;line.position.x=2.4+1.95*(1-w);line.visible=er<.99;
    const edge=.45+3.9*er;hg.position.x=edge;hg.material.opacity=sm(L(4)+1.8,L(4)+2.4,t)*(1-sm(L(4)+5.4,L(4)+6,t))*.6;
    bits.forEach((q,i)=>{const a=L(4)+3.2+i/36*2.2,u=t-a;q.m.visible=u>0&&u<1.4;q.m.position.set(.45+3.9*(i/36)+(q.a-.3)*u*1.5,.17+u*(q.b*2),.4+u*q.c*1.5);q.m.rotation.z=u*5;q.m.scale.setScalar(Math.max(.01,1-u/1.4))});
    snow(t,.11,0,0,2,t>L(4)-.1&&!V?1:0);
    // 주인공
    if(!V){me.position.set(t<L(3)-1?10.3:7.6,0,3);me.rotation.y=Math.PI/2+.35*Math.sin(t*.5)+.5*clamp(-bx/20,-1,1);arm.visible=false}
    else{me.position.set(8,Math.abs(Math.sin(t*5))*.14*sm(L(5)+1.5,L(5)+2,t),2.2);me.rotation.y=2.5;arm.visible=true;arm.position.set(7.62,1.05+me.position.y,2.3);arm.rotation.z=mix(2.8,.7+.45*Math.sin(t*7),sm(L(5)+.8,L(5)+1.6,t))}
    // 시골 버스
    const a=clamp((t-L(5)+.7)/5,0,1),vx=mix(-19,0,1-(1-a)*(1-a));vb.position.set(vx,Math.abs(Math.sin(t*9))*.07*(1-a),-.9);
    vcap.position.y=2.2+Math.abs(Math.sin(t*5))*.05;vg.material.opacity=V?.45*sm(L(5)+1,L(5)+1.6,t)*(.7+.3*Math.sin(t*4)):0;
    dust(t,V?vx-6:0,V?.3:-30,-.9,{rise:2,size:1.8,wind:-5,a:V?.7*(1-a):0});
    K.lab('v','다시 탄 안내양',vx+3.7,4.1,.3,V?sm(L(5)+2.4,L(5)+2.9,t):0)}}
export const cues=(L,X,DUR)=>[[.2,'whoosh',.14,2,200,700],[L(0)+3,'horn',.12,180,.6],[L(0)+3.3,'whoosh',.14,.5,300,900],[L(0)+4.3,'bell',.1,660,1.2],
  ...[0,1,2,3,4,5].map(i=>[L(1)+1.35+i*1.05,'coin',.2]),...[0,1,2].map(i=>[L(1)+4.7+i*.8,'pop',.16,420+i*80]),
  [L(2)+.9,'pop',.25,520],[L(2)+1.7,'bell',.3,880,1.4],[L(2)+3.5,'whoosh',.18,.6,500,200],[L(2)+4.1,'thud',.2,110,.25],[L(2)+5,'bell',.14,660,.8],[L(2)+5.5,'bell',.14,520,1],
  ...[...Array(13)].map((_,i)=>[L(3)+.6+i*.33,'pop',.1,380+i*25]),[L(3)+4.6,'bell',.14,520,1.6],
  [L(4)-.2,'wind',.07,6,500,1,1],[L(4)+.2,'thud',.22,90,.4],[L(4)+3.2,'whoosh',.18,2,900,300],[L(4)+5.4,'drip',.15,700],
  [L(5),'horn',.14,220,.5],[L(5)+1,'bell',.1,780,.8],[L(5)+4.3,'pop',.2,600]];
