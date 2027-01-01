import {sm,mix,path,back,clamp} from './lib.js';
export const need={map:true};
export default function(K,L,X,DUR){const {T,R,S,C}=K;
  const V=(a,b,c)=>new T.Vector3(a,b,c),UP=V(0,1,0),o=new T.Object3D();
  const H=13,RB=18,hp=r=>H*(1-Math.pow(Math.min(r/RB,1),1.2));
  // 주인공: 주황 알갱이
  const hero=K.grp(0,0,0);K.add(new T.DodecahedronGeometry(1),K.std(0xff7a1a,.35,{emissive:0xff5a00,emissiveIntensity:.8,flatShading:true}),0,0,0,hero);K.glow(0xffa040,5,0,0,0,hero,.75);
  const lumpG=new T.DodecahedronGeometry(1),lumpM=K.std(0xffffff,.4,{flatShading:true,metalness:.25});
  const dark=(o,c)=>{const v=.012+R()*.035;c.setRGB(v,v,v*1.2)};

  // ── 산골 빈터 ──
  const hill=K.grp(0,0,0);
  K.cyl(320,320,2,0xeef3f8,0,-2.02,0,hill,48);
  K.add(new T.LatheGeometry([...Array(13)].map((_,i)=>{const r=RB*(1-i/12);return new T.Vector2(Math.max(.01,r),Math.max(0,hp(r)-.5))}),40),K.std(0x17181d,.8),0,0,0,hill);
  const heap=K.inst(lumpG,lumpM,450,(o,c)=>{const r=RB*1.02*Math.sqrt(R()),a=R()*6.283,s=.75+R()*.65;o.position.set(r*Math.cos(a),Math.max(.2,hp(r)-.45),r*Math.sin(a));o.scale.setScalar(s);o.rotation.set(R()*6,R()*6,R()*6);dark(o,c)},hill);heap.castShadow=false;
  [[-40,-112,46,34],[30,-130,60,48],[110,-100,55,36],[-120,-70,55,42],[-170,30,60,40],[170,0,60,45],[-95,-160,70,60],[100,-180,80,62]].forEach(([x,z,r,h])=>{K.cyl(0,r,h,0x7d8fa6,x,-1,z,hill,9);K.cyl(0,r*.42,h*.42,0xffffff,x,h*.58-.8,z,hill,9)});
  K.pine(40,i=>{const s=i%2?1:-1;return i<24?[-95+R()*190,-72-R()*30,5+R()*5,0]:[s*(56+R()*40),-60+R()*90,5+R()*5,0]},0x2f6b55,hill);
  const cl=[...Array(7)].map((_,i)=>{const g=K.grp(-150+i*50,48+(i%3)*8,-130,hill);for(let j=0;j<4;j++){const m=K.add(new T.SphereGeometry(5+R()*3,8,6),K.std(0xffffff,1,{emissive:0x8899aa,emissiveIntensity:.4}),j*6-9,R()*2,0,g);m.scale.y=.6;m.castShadow=false}return g});
  // 굴 입구와 수레
  K.add(new T.SphereGeometry(6,16,10,0,6.3,0,1.6),K.std(0xdfe8f0,.9),-37,0,9,hill);
  const arch=K.add(new T.CircleGeometry(3.4,20,0,Math.PI),new T.MeshBasicMaterial({color:0x07070a,side:2}),-29.6,0,9.5,hill);arch.rotation.y=.9;
  const rim=K.add(new T.TorusGeometry(3.6,.5,8,20,Math.PI),K.std(0x8a5a33,.8),-29.5,0,9.6,hill);rim.rotation.y=.9;
  K.inst(lumpG,lumpM,70,(o,c)=>{const r=3.6*Math.sqrt(R()),a=R()*6.3;o.position.set(-36+r*Math.cos(a),3*(1-r/3.8),-45+r*Math.sin(a));o.scale.setScalar(.5+R()*.4);dark(o,c)},hill).castShadow=false;
  for(const z of[-47.5,-45.8])K.box(16,.2,.25,0x5a5f68,-25,0,z,hill);K.box(2.6,1.5,2,0x9a6236,-28,.5,-46.6,hill);K.box(2.2,.6,1.6,0x191a20,-28,2,-46.6,hill);
  for(const z of[8,10])K.box(14,.15,.2,0x5a5f68,-25,0,z,hill);
  const cart=K.grp(-30,0,9,hill);K.box(3,1.4,2.4,0x9a6236,0,.7,0,cart);K.box(3.2,.25,2.6,0x4a4f58,0,2,0,cart);for(const x of[-1,1])for(const z of[-1.2,1.2]){const w=K.add(new T.CylinderGeometry(.55,.55,.3,14),K.std(0x2a2d33,.6),x,.55,z,cart);w.rotation.x=Math.PI/2}
  // 석탄 나르는 띠
  const b0=V(36,1,-18),b1=V(7,17,-5),bd=b1.clone().sub(b0),belt=K.box(1,1,1,0xe0a21c,0,0,0,hill);
  belt.geometry=new T.BoxGeometry(bd.length(),.5,2.4);belt.scale.set(1,1,1);belt.position.copy(b0).add(b1).multiplyScalar(.5);belt.quaternion.setFromUnitVectors(V(1,0,0),bd.clone().normalize());
  for(const k of[.25,.55,.85]){const p=b0.clone().lerp(b1,k);K.box(.5,p.y,.5,0x6d7480,p.x,0,p.z,hill)}
  const fl=K.inst(lumpG,lumpM,24,(o,c)=>dark(o,c),hill);fl.frustumCulled=false;
  [[-19,17,0xd8452f],[-15,20,0x2f8a5b],[24,8,0xe0a21c]].forEach(([x,z,c])=>hill.add(K.doll({color:c,hat:0xf2c230,x,z,k:1.1})));
  // 탄광 건물 다섯, 끝까지 켜진 것은 첫째
  const mines=[[-26,-52],[-54,-42],[-2,-66],[24,-58],[46,-40]].map(([x,z])=>{const g=K.grp(x,0,z,hill);
    K.box(11,5,7,0x9b5a45,0,0,0,g);K.box(12,.8,8,0xf4f7fb,0,5,0,g);
    const wm=new T.MeshStandardMaterial({color:0x33363d,emissive:0xffc45a,emissiveIntensity:2});for(const q of[-3.4,0,3.4])K.box(2,1.8,.2,wm,q,1.8,3.55,g);
    for(const s of[-1,1]){const l=K.box(.45,12,.45,0x39414f,8+s*2,0,0,g);l.rotation.z=s*.16}
    const wh=K.grp(8,12,0,g);K.add(new T.TorusGeometry(2,.22,8,20),K.std(0xd8452f,.6),0,0,0,wh);for(let j=0;j<3;j++){const s=K.add(new T.BoxGeometry(4,.18,.18),K.std(0xd8452f,.6),0,0,0,wh);s.rotation.z=j*1.047}
    return {g,wm,wh,li:K.glow(0xffc45a,16,0,3,5,g,.6)}});
  // 트럭
  K.box(120,.06,6,0xaab4c0,54,0,18,hill);
  const tr=K.grp(13,0,18,hill),blue=K.std(0x2f6fd0,.45);
  K.box(8.4,.5,2.6,0x2a2d33,0,.9,0,tr);K.box(5.4,.3,3.4,blue,-1.3,1.4,0,tr);
  for(const z of[-1.6,1.6])K.box(5.4,1.2,.2,blue,-1.3,1.7,z,tr);for(const x of[-3.9,1.3])K.box(.2,1.2,3.4,blue,x,1.7,0,tr);
  K.rbox(2.7,2.9,3.3,.4,blue,3,1.3,0,tr);K.box(.15,1.1,2.7,0xbfe4ff,4.36,2.8,0,tr);K.box(1.6,1,3.36,0xbfe4ff,3.3,2.9,0,tr);
  const wheels=[];for(const x of[-2.8,-.6,3])for(const z of[-1.6,1.6]){const w=K.grp(x,.85,z,tr);const m=K.add(new T.CylinderGeometry(.85,.85,.6,16),K.std(0x1c1e22,.8),0,0,0,w);m.rotation.x=Math.PI/2;K.box(1,.25,.66,0xcfd6de,0,-.12,0,w);wheels.push(w)}
  K.inst(lumpG,lumpM,60,(o,c)=>{o.position.set(-3.5+R()*4.4,1.9+R()*.4,(R()-.5)*2.7);o.scale.setScalar(.4+R()*.25);dark(o,c)},tr);

  hill.traverse(m=>{m.castShadow=false});tr.traverse(m=>{m.castShadow=!!m.isMesh});
  // ── 지도 ──
  const map=K.map({lon:[123,132.5],lat:[32.5,39.8],w:80,hl:{'South Korea':'#bfe08a'}});map.traverse(m=>{m.castShadow=false});
  const PL=[[37.2,128.75,1.15],[37.75,128.7,.8],[37.9,127.75,.6],[37.35,127.85,.9],[37.5,126.95,.7],[36.8,127.15,.7],[36.6,128.15,1],[36.35,127.4,.8],[36,129.2,.75],[35.85,128.55,.9],[35.8,127.1,.65],[35.15,126.85,.8],[35.25,128.95,.7],[34.85,127.45,.6]];
  const mg=K.grp(0,0,0);
  const piles=PL.map(([la,lo,k])=>{const p=V(...map.at(la,lo,1.2)),g=K.grp(p.x,p.y,p.z,mg);K.cyl(.1,2.5,2.4,0x191a20,0,0,0,g,11);
    const q=K.inst(lumpG,lumpM,14,(o,c)=>{const r=2.4*Math.sqrt(R()),a=R()*6.3;o.position.set(r*Math.cos(a),2.4*(1-r/2.5)+.1,r*Math.sin(a));o.scale.setScalar(.5+R()*.3);dark(o,c)},g);q.castShadow=false;
    return {g,p,k}});
  const cen=V(...map.at(36.3,127.9,0));mg.traverse(m=>{m.castShadow=false});
  // 연탄
  const holes=K.tex(256,256,(x,w,h)=>{x.fillStyle='#4a4d57';x.fillRect(0,0,w,h);x.fillStyle='#08080a';const dot=(r,n,a0)=>{for(let i=0;i<n;i++){const a=a0+i*6.283/n;x.beginPath();x.arc(128+r*Math.cos(a),128+r*Math.sin(a),13,0,7);x.fill()}};dot(28,4,.78);dot(64,8,0);dot(101,10,.3)});
  const side=K.std(0x2b2d35,.7,{emissive:0x0d0e12}),top=K.std(0xffffff,.7,{map:holes}),bm=[side,top,top],bg=new T.CylinderGeometry(1,1,.85,20);
  const NC=60,col=K.inst(bg,bm,NC,(o,c)=>c.setRGB(1,1,1),mg);col.frustumCulled=false;

  // ── 지구 ──
  col.castShadow=false;
  const gl=K.grp(0,0,0),globe=K.globe(20,{hl:{'South Korea':'#ff5a3c'}});globe.traverse(m=>{m.castShadow=false});gl.add(globe);globe.position.set(0,4,0);
  const n=V(.2,1,.42).normalize(),e1=V(0,-.3,1);e1.addScaledVector(n,-e1.dot(n)).normalize();const e2=n.clone().cross(e1);
  const ring=s=>{const a=s*6.283*2.15;return e1.clone().multiplyScalar(Math.cos(a)).addScaledVector(e2,Math.sin(a)).multiplyScalar(24).addScaledVector(n,mix(-4.5,4.5,s)).add(V(0,4,0))};
  const NR=240,ch=K.inst(bg,bm,NR,(o,c)=>c.setRGB(1,1,1),gl);ch.frustumCulled=false;ch.castShadow=false;
  const years=[...Array(7)].map((_,i)=>{const g=K.grp((i-3)*9.6,-14,32,gl);for(let j=0;j<4;j++){const m=K.add(bg,bm,0,1.3+j*2.6,0,g);m.scale.setScalar(3)}return g});

  const t1=L(1)-.1,gs=L(3)-1.1,tb=L(5)-.25,t6=L(6);
  const c0=[[0,-37,10,34,-21,5,5],[L(0)+1.7,-30,11,35,-17,4,6],[X(0)-.7,-9,24,37,-1,12,0],[t1,1,42,54,0,9,0]];
  const c5=[[tb,16,34,62,-6,6,-16],[L(5)+4,4,30,36,-18,6,-38],[L(5)+7,-14,18,-15,-24,6,-52],[X(5)-.2,-33,17,-19,-22,6,-52],[t6+.5,13,29,49,5,5,6],[t6+2.6,22,19,42,11,4,16],[t6+3.6,23,17,42,14,3,17],[DUR,38,22,54,31,2,16]];
  const h0=piles[0].p;
  const cm=[[t1,h0.x-8,h0.y+28,h0.z+32,h0.x-4,h0.y,h0.z+5],[L(1)+3.6,cen.x,45,cen.z+43,cen.x,0,cen.z+6],[L(2)+.8,cen.x+6,42,cen.z+46,cen.x,2,cen.z+4],[L(2)+3.6,cen.x+14,36,cen.z+82,cen.x,22,cen.z],[gs,cen.x-10,60,cen.z+128,cen.x,54,cen.z]];
  const cg=[[gs,12,14,62,0,3,0],[L(3)+2,0,20,74,0,-1,0],[L(4)-.3,-12,18,82,0,-2,0],[L(4)+1,0,6,100,0,-3,0],[tb,6,5,92,0,-3,0]];

  return t=>{
    const isMap=t>=t1&&t<gs,isG=t>=gs&&t<tb,isH=!isMap&&!isG;
    hill.visible=isH;map.visible=mg.visible=isMap;gl.visible=isG;
    const c=path(isH?(t<t1?c0:c5):isMap?cm:cg,t);K.cam(c.slice(0,3),c.slice(3,6),44);
    let hud=['','',0];
    if(isH){
      const g=sm(L(5)-1,L(5)+1,t)*(1-sm(t6-.5,t6+1.5,t));K.env('day','gold',g,110,480,55,0,0,0);
      cl.forEach((q,i)=>q.position.x=-150+i*50+t*.9);
      // 띠 위 석탄
      for(let i=0;i<24;i++){const u=(t*.22+i/24)%1;if(u<.8)o.position.copy(b0).lerp(b1,u/.8).y+=.8;else{const k=(u-.8)/.2;o.position.set(mix(b1.x,3.5,k),mix(b1.y+.8,hp(5),k*k),mix(b1.z,-3,k))}o.scale.setScalar(.6);o.rotation.set(i+t*(u>.8?5:0),i*2,0);o.updateMatrix();fl.setMatrixAt(i,o.matrix)}fl.instanceMatrix.needsUpdate=true;
      // 수레
      const ck=sm(0,L(0)+.9,t);cart.position.x=mix(-31,-22,ck);cart.visible=t<t1;
      // 알갱이
      const j0=L(0)+1.2,j1=j0+.8,r1=X(0)-.4;const A=Math.atan2(.5,-.87),on=(r,a,l)=>V(r*Math.cos(a),hp(r)+l,r*Math.sin(a));
      let p;const summit=V(0,H+.9,0);
      if(t<j0)p=V(cart.position.x,3+.25*Math.abs(Math.sin(t*9)),9);
      else if(t<j1){const k=(t-j0)/.8;p=V(cart.position.x,3,9).lerp(on(16.5,A,1),k);p.y+=Math.sin(k*Math.PI)*4}
      else if(t<r1){const k=sm(j1,r1,t);p=on(16.5*(1-k),A+Math.sin(k*6)*.25*(1-k),1);p.y+=Math.abs(Math.sin(k*19))*1.1*(1-k)}
      else{p=summit.clone();p.y+=Math.abs(Math.sin((t-r1)*4))*1.6*Math.exp(-(t-r1)*1.2)}
      const a2=Math.atan2(18,11.5),go=Math.max(0,t-(t6+3.5)),tx=13+1.7*go*go,sl=t6+.7,jm=t6+2;
      if(t>t6&&t<sl){p.x=Math.sin(t*16)*.4}
      else if(t>=sl&&t<jm){const k=(t-sl)/(jm-sl);p=on(14*k*k,a2,1)}
      else if(t>=jm){const k=clamp((t-jm)/.65,0,1),end=V(11.5,3.5,18);p=on(14,a2,1).lerp(end,k);p.y+=Math.sin(k*Math.PI)*4;if(k>=1){const u=t-jm-.65;p.y+=Math.abs(Math.sin(u*8))*1.5*Math.exp(-u*3.5);p.x+=tx-13}}
      hero.position.copy(p);hero.scale.setScalar(1.1);hero.rotation.set(t<r1||(t>sl&&t<jm+.6)?t*6:0,t*.7,0);
      tr.position.set(tx,go>0?Math.abs(Math.sin(t*14))*.07:0,18);wheels.forEach(w=>w.rotation.z=-(tx-13)/.85);
      mines.forEach((m,i)=>{const off=i?sm(L(5)+.9+i*.55,L(5)+1.15+i*.55,t):0,pulse=i?0:sm(L(5)+3.4,L(5)+4,t);m.wm.emissiveIntensity=2*(1-off)+.6*pulse;m.li.material.opacity=(1-off)*(.55+pulse*(.3+.15*Math.sin(t*3)));m.wh.rotation.z=i?0:t*1.8});


    }
    if(isMap){
      K.env('day','day',0,350,900,40,cen.x,0,cen.z);
      const shrink=sm(L(2)+1.2,X(2),t);
      piles.forEach((q,i)=>{const k=i?back(L(1)+.7+i*.24,L(1)+1.3+i*.24,t):1,s=Math.max(.01,q.k*1.7*k*(1-shrink));q.g.visible=s>.02;q.g.scale.set(s,s*(1+.25*Math.sin(clamp((t-L(1)-5)*5,0,Math.PI))),s)});
      let topY=cen.y;
      for(let i=0;i<NC;i++){const a=L(2)+.9+i*.08,k=sm(a,a+.7,t),q=piles[i%piles.length],y=cen.y+.7+i*1.36;
        const born=back(a-.5,a,t);o.position.set(mix(q.p.x,cen.x,k),mix(q.p.y+2.5*q.k,y,k)+Math.sin(k*Math.PI)*7,mix(q.p.z,cen.z,k));const s=t<a-.5?0:1.6*Math.max(.01,born);o.scale.set(s*1.6,s,s*1.6);o.rotation.set(Math.sin(k*Math.PI)*1.2,i,0);o.updateMatrix();col.setMatrixAt(i,o.matrix);if(k>.98)topY=Math.max(topY,y+.7)}
      col.instanceMatrix.needsUpdate=true;
      const ride=sm(L(2)+.8,L(2)+1.8,t),hs=piles[0].g.scale.x;
      hero.position.set(mix(h0.x,cen.x,ride),mix(h0.y+4.2*PL[0][2]+1,topY+2,ride)+Math.sin(ride*Math.PI)*6,mix(h0.z,cen.z,ride));hero.scale.setScalar(mix(1.4,2.4,ride));hero.rotation.set(0,t*1.5,0);
      const num=Math.round(217*sm(L(1)+2,L(1)+5.6,t));
      hud=[num+'만 톤'+(num>=217?' 넘게':''),'2025년 가을 쌓아 둔 석탄',sm(L(1)+2,L(1)+2.4,t)*(1-sm(L(2),L(2)+.5,t))];
    }
    if(isG){
      K.env('day','day',0,350,900,60,0,0,0);
      globe.face(36,128,(t-gs)*.12);
      const u=sm(gs+.1,L(3)+2.1,t);
      for(let i=0;i<NR;i++){const s=i/(NR-1),p=ring(s),d=ring(s+.002).sub(p).normalize();o.position.copy(p);o.quaternion.setFromUnitVectors(UP,d);o.scale.setScalar(s<=u?1.15:0);o.updateMatrix();ch.setMatrixAt(i,o.matrix)}ch.instanceMatrix.needsUpdate=true;
      const hp2=ring(u);hp2.addScaledVector(hp2.clone().sub(V(0,4,0)).normalize(),2.2);
      let cnt=0;years.forEach((g,i)=>{const a=L(4)+.3+i*.33,k=back(a,a+.4,t);g.visible=k>.01;g.scale.setScalar(Math.max(.01,k));if(t>a)cnt=i+1});
      const a0=L(4)+.3;
      if(t>a0-.5){const f=clamp((t-a0)/.33,-1.5,6),i=Math.floor(clamp(f,0,5)),k=clamp(f-i,0,1),top=j=>V((j-3)*9.6,-14+12,32);
        const p=f<0?hp2.clone().lerp(top(0).setY(-2),clamp(1+f/1.5,0,1)):top(i).lerp(top(i+1),k);p.y+=f<0?0:Math.sin(k*Math.PI)*3;hero.position.copy(p)}else hero.position.copy(hp2);
      hero.scale.setScalar(1.7);hero.rotation.set(t*2,t*3,0);

      hud=[cnt+'년'+(cnt==7?'쯤':''),'그때 셈으로 땔 양',cnt?1-sm(tb-.4,tb,t):0];
    }
    K.hud(...hud);K.note('',0);
    K.lab('m','마지막 탄광',-24,15,-52,isH?sm(L(5)+4,L(5)+4.5,t)*(1-sm(X(5),X(5)+.4,t)):0);
    K.lab('r','두 바퀴 넘게',0,28,0,isG?sm(L(3)+1.7,L(3)+2.1,t)*(1-sm(L(4)-.4,L(4),t)):0);
  }
}
export const cues=(L,X,DUR)=>[[0,'wind',.05,DUR,500,.6,1],[.2,'whoosh',.2,.9,200,900],[L(0)+1.2,'pop',.25,520],[L(0)+2.4,'tick',.15,700],[L(0)+3.2,'tick',.15,820],[L(0)+4,'tick',.15,940],[X(0)-.4,'bell',.2,880,.8],
  [L(1)-.3,'whoosh',.25,1,300,1400],...[...Array(13)].map((_,i)=>[L(1)+1+i*.24,'pop',.13,300+i*30]),[L(1)+5.6,'bell',.2,660,1.2],
  [L(2)+1,'rise',.14,5,200,800],...[...Array(12)].map((_,i)=>[L(2)+1.6+i*.4,'tick',.12,500+i*60]),
  [L(3)-1.1,'whoosh',.3,1.6,200,1600],[L(3)+2.1,'bell',.25,780,1.4],
  ...[...Array(7)].map((_,i)=>[L(4)+.3+i*.33,'pop',.2,380+i*60]),
  ...[1,2,3,4].map(i=>[L(5)+.9+i*.55,'tick',.2,300]),[L(5)+4,'bell',.14,440,1.6],
  [L(6)+.2,'pop',.25,700],[L(6)+.7,'whoosh',.2,1.2,900,250],[L(6)+2.65,'thud',.3,110,.4],[L(6)+2.7,'coin',.2],[L(6)+3.5,'horn',.18,220,.6],[L(6)+3.8,'rise',.1,2.5,80,200]];
