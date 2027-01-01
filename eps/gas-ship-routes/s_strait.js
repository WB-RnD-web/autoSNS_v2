import {sm,mix,path,back,clamp} from './lib.js';
export const need={map:true};
export default function(K,L,X,DUR){const {T,S,C}=K;
  const st=K.stage('space');
  const RR=30,g=K.globe(RR,{hl:{'South Korea':'#ff8a4c'}});
  const at=(la,lo,h=0)=>new T.Vector3(...g.at(la,lo,h));
  const Z=new T.Vector3(0,0,1);
  const basis=(o,p,f,n)=>{f=f.clone().addScaledVector(n,-f.dot(n)).normalize();o.position.copy(p);o.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(f,n,f.clone().cross(n)))};
  const stand=(o,la,lo,h=0)=>{const p=at(la,lo,h),n=p.clone().normalize(),s=at(la-1,lo,h).sub(p);s.addScaledVector(n,-s.dot(n)).normalize();o.position.copy(p);o.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(n.clone().cross(s),n,s))};
  const lit=(c,e=.45)=>K.std(c,.55,{emissive:c,emissiveIntensity:e});

  // 배 (gas면 둥근 탱크가 달린 가스 배)
  const hs=new T.Shape();[[-1.7,-.48],[1.1,-.48],[1.85,0],[1.1,.48],[-1.7,.48]].forEach((p,i)=>i?hs.lineTo(...p):hs.moveTo(...p));
  const hg=new T.ExtrudeGeometry(hs,{depth:.45,bevelEnabled:false});hg.rotateX(-Math.PI/2);
  const ship=(gas,par)=>{const s=K.grp(0,0,0,par);K.add(hg,lit(gas?0xd8452f:0x2f74c8),0,0,0,s);
    K.box(.5,.75,.75,lit(0xffffff),-1.3,.45,0,s);K.box(.18,.3,.18,lit(0xffb52a),-1.4,1.2,0,s);
    if(gas)for(const x of[-.6,.18,.96])K.add(new T.SphereGeometry(.37,20,14),lit(0xf6f8ff,.35),x,.55,0,s);
    else{K.box(2.2,.14,.7,lit(0x9a3a30),.1,.45,0,s);K.box(2.2,.1,.1,lit(0xe8e8e8),.1,.62,0,s)}
    K.glow(0xbfe4ff,1.8,-2.1,.15,0,s,.55);return s};

  // 카타르 → 우리나라 뱃길
  const WA=[[25.9,51.7],[26.3,53],[26,55],[26.6,56.5]];
  const WB=[[26.6,56.5],[25,58.5],[22,62],[13,69],[6,78],[5,83],[6,93],[5.5,97.5],[2.6,101.3],[1.2,104.3],[6,108],[14,113],[21,118],[26,122.5],[31,126],[34.6,128.6]];
  const curve=W=>{const P=[];for(let i=0;i<W.length-1;i++)for(let j=0;j<6;j++)P.push(at(mix(W[i][0],W[i+1][0],j/6),mix(W[i][1],W[i+1][1],j/6),.3));P.push(at(...W[W.length-1],.3));return new T.CatmullRomCurve3(P)};
  const tube=(c,r,col,op)=>{const m=new T.Mesh(new T.TubeGeometry(c,240,r,8,false),new T.MeshBasicMaterial({color:col,transparent:true,opacity:op}));g.add(m);return m};
  const cA=curve(WA),cB=curve(WB);
  const rA=tube(cA,.14,0xffe25a,1),rB=tube(cB,.22,0xffe25a,1),rDim=tube(cB,.09,0x8c98a8,.4);
  const beads=[...Array(10)].map(()=>K.glow(0xfff3b0,1.5,0,0,0,g,.9));
  const gs=[.12,.38,.63,.86].map(u=>({s:ship(true,g),u}));

  // 호르무즈: 붉은 고리, 먹구름
  const ring=new T.Mesh(new T.TorusGeometry(1.15,.09,10,48),new T.MeshBasicMaterial({color:0xff4a35,transparent:true}));g.add(ring);
  ring.position.copy(at(26.5,56.5,.25));ring.quaternion.setFromUnitVectors(Z,ring.position.clone().normalize());
  const hglow=K.glow(0xff5a3a,4,...g.at(26.5,56.5,.6),g,0);
  const cm=new T.MeshStandardMaterial({color:0x9298a8,emissive:0x3a3e4c,roughness:1,transparent:true,opacity:.75,depthWrite:false});
  const clouds=[[29,55.5],[29.4,57],[28.8,58.4],[29.8,59],[30,56.2]].map(([a,o],i)=>{const m=K.add(new T.SphereGeometry(.55+(i%3)*.15,16,12),cm,0,0,0,g);m.position.copy(at(a,o,1.1));return m});
  // 유조선들
  const tk=[[22.5,64,25.1,58.4],[21.5,66.5,24.2,60.3],[19.5,67,22.8,62.2],[29,49.8,27.7,51.3],[27.6,51.6,26.5,54.3]].map(([a,b,c,d])=>({s:ship(false,g),a,b,c,d,l:K.glow(0xff4a30,1.4,0,0,0,g,0)}));

  // 카타르: 같은 지구본에 카타르 땅만 노랗게 칠한 것을 겹쳐 둔다
  const gq=K.globe(RR,{hl:{'South Korea':'#ff8a4c','Qatar':'#ffee00'}});g.add(gq);gq.position.set(0,0,0);gq.quaternion.identity();gq.scale.setScalar(1.0015);gq.visible=false;
  // 가스 공장
  const fac=K.grp(0,0,0,g);stand(fac,25.5,53.5,.15);
  K.box(2.1,.12,1.1,K.std(0x8a909c,.8),0,0,0,fac);
  const tm=lit(0xf2f5fa,.3),crm=new T.MeshBasicMaterial({color:0x17151a});
  const tanks=[-.65,-.05].map(x=>{K.cyl(.08,.12,.3,0x666f7d,x,.1,-.15,fac);const q=K.grp(x,.45,-.15,fac);K.add(new T.SphereGeometry(.28,20,14),tm,0,0,0,q);
    const cr=K.grp(0,0,.285,q);[[-.03,.15,.6],[.03,.06,-.7],[-.02,-.04,.6],[.04,-.13,-.6]].forEach(([a,b,r])=>{K.add(new T.BoxGeometry(.04,.14,.03),crm,a,b,0,cr).rotation.z=r});return{q,cr,x}});
  const chim=K.grp(.8,.1,-.2,fac);K.cyl(.07,.1,1.25,0xd8d8d8,0,0,0,chim);
  const soot=[...Array(12)].map(()=>K.add(new T.SphereGeometry(.17,12,8),new T.MeshBasicMaterial({color:0x25232a,transparent:true,depthWrite:false}),0,0,0,fac));
  const flame=K.add(new T.ConeGeometry(.17,.55,12),new T.MeshBasicMaterial({color:0xffa42a}),.8,1.62,-.2,fac);
  const fgl=K.glow(0xff9a30,1.8,.8,1.65,-.2,fac,1);
  const wins=[...Array(5)].map((_,i)=>{const m=new T.MeshStandardMaterial({color:0x333844,emissive:0xffd060,emissiveIntensity:2});K.box(.19,.2,.12,m,-.7+i*.33,.12,.36,fac);return{m,gl:K.glow(0xffd680,.65,-.7+i*.33,.24,.46,fac,.8)}});
  const idle=ship(true,g);basis(idle,at(24.6,53.7,.15),at(24.6,54.7).sub(at(24.6,53.7)),at(24.6,53.7).normalize());idle.scale.setScalar(.36);

  // 우리 집
  const house=K.grp(0,0,0,g);stand(house,36.3,127.9,.1);const hb=K.grp(0,0,0,house);
  K.box(3,1.9,2.2,lit(0xfff0d8,.3),0,0,0,hb);
  const roof=K.add(new T.ConeGeometry(2.35,1.4,4),lit(0xd8503a,.3),0,2.6,0,hb);roof.rotation.y=Math.PI/4;roof.scale.z=.8;
  K.box(.35,.9,.35,lit(0x8a5a4a,.2),.9,2.4,-.3,hb);
  const wm=new T.MeshBasicMaterial({color:0xffc94a});for(const x of[-.85,.85])K.box(.75,.7,.08,wm,x,.65,1.12,hb);
  K.box(.55,1.15,.08,K.std(0x7a4a2c),0,0,1.12,hb);
  const hgl=[K.glow(0xffc25a,3,-.85,1,1.4,hb,.7),K.glow(0xffc25a,3,.85,1,1.4,hb,.7),K.glow(0xffa040,9,0,1.2,-.5,hb,.45)];
  const puffs=[0,1,2,3].map(()=>K.add(new T.SphereGeometry(.22,12,8),new T.MeshBasicMaterial({color:0xdde4f0,transparent:true,depthWrite:false}),0,0,0,hb));

  // 우리 둘레 바다의 불빛
  const sea=[[37.8,130.8],[34,130],[33,126.3],[35.5,124],[38,124],[36,132.5],[31.5,128.5],[30,124],[39.5,133],[32,134],[28,129],[25,123],[29,140],[22,134],[36,143],[18,127]].map(([a,o],i)=>({gl:K.glow(i%3?0xfff0a0:0x9fe8ff,2.4,...g.at(a,o,.6),g,0),d:K.add(new T.SphereGeometry(.18,10,8),new T.MeshBasicMaterial({color:0xffffff}),0,0,0,g),p:at(a,o,.4)}));
  const come=[[20,145,30.5,132.5],[19,127,31.5,126],[26,155,32.5,138]].map(([a,b,c,d])=>({s:ship(true,g),a,b,c,d}));
  // 지구를 한 바퀴: 바다 위에만 띄운 가스 배들
  const world=[[21,135],[29,170],[21,-150],[15,-118],[27,-62],[24,-38],[13,63],[11,88],[16,115]].map(([a,o])=>({s:ship(true,g),a,o}));

  // [시각, 위도, 경도, 거리, 기울기, 올려 보기]
  const cam=[[0,14,100,30,.15,2.5],[3.4,17,90,54,.12,5],[L(1)-.3,20,80,48,.15,4.5],[L(1)+3.2,26,56.3,12,.45,1.1],[X(1),26,56.6,10.5,.5,.95],[L(2)+2,24.8,58.8,15,.45,1.4],[X(2),25.3,58,13,.48,1.2],[L(3)+1.8,25.5,52.2,6.4,.62,.55],[X(3),25.5,52.2,5.8,.68,.45],[L(4)+.5,33,92,32,.45,3],[L(4)+1.9,36.5,128,17,.8,1.6],[X(4)+.3,36.5,128,15.5,.8,1.5],[L(5)+1.2,22,128,75,0,7],[L(6)-.2,22,128,72,0,7],[L(6)+2,32,129,28,.6,2.8],[DUR,33,129,33,.65,3]];

  return t=>{
    const c=path(cam,t),[la,lo,d,th,dr]=c;
    const spin=360*sm(L(5)+.7,L(6)+.3,t);
    g.face(la,lo-spin);g.updateMatrixWorld(true);
    K.cam([0,-d*Math.sin(th),RR+d*Math.cos(th)],[0,-dr,RR*(1-sm(60,74,d))],44);st.up(t);K.hud('','',0);K.note('',0);
    // 끊기는 뱃길
    const cut=L(0)+3.1,br=sm(cut,cut+2.4,t),n=rB.geometry.index.count,s0=Math.floor(br*240)*48;
    rB.geometry.setDrawRange(s0,n-s0);rB.visible=br<.999;rDim.visible=t>cut&&t<L(5);
    rA.visible=t<L(3);
    beads.forEach((b,i)=>{const u=(i/10+t*.07)%1;b.position.copy(cB.getPointAt(u));b.visible=u>br&&br<.99});
    gs.forEach((q,i)=>{const gone=cut+.25+q.u*2.1,k=1-sm(gone,gone+.35,t),u=1-((q.u+.035*Math.min(t,gone))%1),uu=clamp(1-u,0.01,.99);
      const p=cB.getPointAt(uu);basis(q.s,p,cB.getTangentAt(uu),p.clone().normalize());q.s.visible=k>.01;q.s.scale.setScalar(1.5*Math.max(.01,k)*(1+.35*Math.sin(Math.PI*(1-k))));});
    // 호르무즈
    const h=sm(cut-.1,cut+.3,t)*(1-sm(L(4),L(4)+.6,t));ring.visible=h>.01;ring.scale.setScalar((d<25?.8:1.5)*(1+.15*Math.sin(t*5)));ring.material.opacity=h;
    hglow.material.opacity=h*(.35+.3*Math.sin(t*5));
    clouds.forEach((m,i)=>{const k=back(L(2)+.8+i*.2,L(2)+1.5+i*.2,t)*(1-sm(L(3)-.2,L(3)+.5,t));m.visible=k>.01;m.scale.set(1.3*Math.max(.01,k),.8*Math.max(.01,k),Math.max(.01,k));m.position.copy(at(29.2+(i%2)*.5,58+i*.9+.3*Math.sin(t*.7+i),.9))});
    tk.forEach((q,i)=>{const u=clamp((t-L(1)+1.5-i*.15)/(L(2)+3.2-L(1)),0,1),p=1-(1-u)*(1-u),a=mix(q.a,q.c,p),o=mix(q.b,q.d,p),P=at(a,o,.2);
      basis(q.s,P,at(q.c,q.d).sub(at(q.a,q.b)),P.clone().normalize());const k=back(L(1)+i*.2,L(1)+.6+i*.2,t)*(1-sm(L(4),L(4)+.5,t));q.s.visible=k>.01&&!(i>2&&t>L(3));q.s.scale.setScalar(.37*Math.max(.01,k));
      q.l.position.copy(at(a,o,.6));q.l.scale.setScalar(.8);q.l.material.opacity=sm(L(2)+2.4+i*.3,L(2)+2.8+i*.3,t)*(.55+.45*Math.sin(t*6+i))*(q.s.visible&&k>.5?1:0)});
    // 카타르와 가스 공장
    gq.visible=t>L(3)+.2&&t<L(4)+.4;
    const fk=back(L(3)+.5,L(3)+1.3,t)*(1-sm(L(4),L(4)+.5,t));fac.visible=fk>.01;fac.scale.setScalar(.64*Math.max(.01,fk));idle.visible=false;
    const off=L(3)+(X(3)-L(3))*.5,fl=1-sm(off,off+.5,t),dm=sm(off,off+.9,t);
    tm.color.set(0xf2f5fa).lerp(new T.Color(0x6a6468),dm);tm.emissive.copy(tm.color);tm.emissiveIntensity=.3-.2*dm;
    tanks.forEach((q,i)=>{q.q.rotation.z=(i?-.45:.55)*dm;q.q.position.set(q.x+(i?.05:-.08)*dm,.45-.12*dm,-.15);q.cr.visible=dm>.2;q.cr.rotation.z=-q.q.rotation.z});
    chim.rotation.z=-.42*dm;
    soot.forEach((m,i)=>{const u=(t*.45+i/12)%1;m.visible=dm>.01;m.position.set((i%2?-.05:-.65)+u*.7,.6+u*1.7,-.15);m.scale.setScalar((.6+u*1.7)*Math.max(.01,dm));m.material.opacity=.9*dm*(1-u*u)});flame.visible=fl>.03;flame.scale.set(Math.max(.01,fl),Math.max(.01,fl*(1+.2*Math.sin(t*17))),Math.max(.01,fl));fgl.material.opacity=fl;
    wins.forEach((w,i)=>{const on=t<off+i*.1?1:0;w.m.emissiveIntensity=on*2;w.gl.material.opacity=on*.8});
    // 우리 집
    const hk=back(L(4)+.9,L(4)+1.7,t),small=1-.3*sm(X(4)+.2,L(5)+1,t);house.visible=hk>.01;house.scale.setScalar(Math.max(.01,hk)*small);
    hgl.forEach((q,i)=>q.material.opacity=(i<2?.7:.4)+.1*Math.sin(t*3+i));
    puffs.forEach((m,i)=>{const u=(t*.45+i/4)%1;m.position.set(.9+u*.8,3.4+u*2,-.3);m.scale.setScalar(.5+u*1.6);m.material.opacity=.7*(1-u)});
    // 한 바퀴
    world.forEach((q,i)=>{const k=back(L(5)+.3+i*.08,L(5)+1+i*.08,t)*(1-sm(L(6),L(6)+.5,t)),o=q.o+(t-L(5))*.7,P=at(q.a,o,.3);
      basis(q.s,P,at(q.a,o+1,.3).sub(P),P.clone().normalize());q.s.visible=k>.01;q.s.scale.setScalar(1.6*Math.max(.01,k))});
    // 둘레 바다
    sea.forEach((q,i)=>{const a=L(6)+.2+i*.18,k=sm(a,a+.3,t);q.gl.material.opacity=k*(.55+.45*Math.sin(t*5+i*2.3));q.d.visible=k>.01;q.d.position.copy(q.p);q.d.scale.setScalar(Math.max(.01,back(a,a+.5,t)))});
    come.forEach((q,i)=>{const p=sm(L(6)+.3+i*.4,DUR+.5,t),P=at(mix(q.a,q.c,p),mix(q.b,q.d,p),.2);basis(q.s,P,at(q.c,q.d).sub(at(q.a,q.b)),P.clone().normalize());q.s.visible=t>L(6)+.3+i*.4;q.s.scale.setScalar(.8)});
    const W=(a,o,l)=>g.localToWorld(at(a,o,l)),lab=(id,txt,a,o,l,k)=>{const p=W(a,o,l);K.lab(id,txt,p.x,p.y,p.z,k)};
    lab('q','카타르',25.2,51.2,1.3,Math.max(sm(.3,.7,t)*(1-sm(X(0),X(0)+.5,t)),sm(L(3)+.3,L(3)+.7,t)*(1-sm(X(3),X(3)+.3,t))));
    lab('k','우리나라',36.5,128,3,sm(.6,1,t)*(1-sm(X(0),X(0)+.5,t)));
    lab('h','호르무즈',26.6,56.5,2.3,sm(L(1)+3.6,L(1)+4,t)*(1-sm(L(3)-.3,L(3),t)));
  }}
export const cues=(L,X,DUR)=>[[.1,'whoosh',.25,1.4,200,900],[.4,'horn',.2,100,1.3],[L(0)+3.1,'thud',.35,70,.6],...[0,1,2,3].map(i=>[L(0)+3.6+i*.5,'pop',.18,520-i*60]),[L(1),'whoosh',.2,2.5,150,700],[L(1)+3.6,'bell',.18,660,1.2],[L(2)+1,'wind',.08,4,300,.6,1],...[0,1,2,3,4].map(i=>[L(2)+2.4+i*.3,'beep',.1,420]),[L(3),'pop',.25,600],[L(3)+(X(3)-L(3))*.5,'thud',.28,80,.5],[L(3)+(X(3)-L(3))*.5+.4,'sad',.18],[L(4)+.2,'whoosh',.3,1.5,200,1400],[L(4)+1.5,'pop',.3,480],[L(4)+2,'bell',.15,880,1.4],[L(5)+.8,'horn',.22,110,1.5],[L(5)+1.5,'whoosh',.15,4,200,800],...[...Array(12)].map((_,i)=>[L(6)+.3+i*.27,'drip',.14,700+(i%5)*110])];
