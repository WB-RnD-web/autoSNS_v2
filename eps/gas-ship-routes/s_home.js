import {sm,mix,path,back,clamp} from './lib.js';
export const need={map:true};
export default function(K,L,X,DUR){const {T,R,S}=K;
  // 무대마다 한 묶음으로 담아 번갈아 보여 준다
  const grab=f=>{const n=S.children.length,r=f(),g=new T.Group();S.children.slice(n).forEach(o=>g.add(o));S.add(g);return[r,g]};
  const lng=(len,p)=>{const g=K.ship({kind:'tanker',len,color:0x1f4f86});if(p)p.add(g);[-.2,-.04,.12,.28].forEach(x=>K.add(new T.SphereGeometry(len*.074,20,14),K.std(0xf4f1e8,.45,{emissive:0x554c3c,emissiveIntensity:.5}),len*x,len*.11,0,g));return g};
  const glowTube=(pts,r,col,sharp)=>{const cv=sharp?new T.CurvePath():new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));if(sharp)for(let i=1;i<pts.length;i++)cv.add(new T.LineCurve3(new T.Vector3(...pts[i-1]),new T.Vector3(...pts[i])));
    const m=K.add(new T.TubeGeometry(cv,240,r,8),new T.MeshBasicMaterial({color:col,transparent:true}),0,0,0);const n=m.geometry.index.count;m.castShadow=false;m.cv=cv;m.set=k=>{k=clamp(k,0,1);m.visible=k>.002;m.geometry.setDrawRange(0,Math.floor(n*k/48)*48)};return m};
  // 1. 지도
  const [M,mg]=grab(()=>{const map=K.map({lon:[36,144],lat:[-8,50],w:108,hl:{'South Korea':'#ff5a3c','Qatar':'#ffd23a'}});
    const pts=[[25.6,52],[26.4,56.4],[23,61],[15,66],[6,77],[5,81],[6,94],[3,100],[1,104.5],[9,110],[19,117],[27,124],[33,128],[35,129]].map(p=>map.at(p[0],p[1],.5));
    const route=K.route(pts,{color:0xffc52e,w:.45});
    const ships=[0,1,2].map(()=>{const g=lng(10);g.wake.visible=false;return g});
    const h=map.at(26.5,56.5,3),cl=K.grp(h[0],h[1],h[2]);[[0,0,0,2],[2,.3,.5,1.5],[-2,.1,.3,1.4]].forEach(a=>K.add(new T.SphereGeometry(a[3],12,9),K.std(0xd5dde6,.9),a[0],a[1],a[2],cl));
    const warn=K.glow(0xffa030,8,h[0],h[1]-1.5,h[2],S,0);
    return{map,route,ships,cl,warn,h,q:map.at(25.3,51.3,2),k:map.at(36.5,128,2),kg:K.glow(0xffd070,9,...map.at(36.5,128,2),S,.7)}});
  // 2. 항구
  const [P,pg]=grab(()=>{const st=K.stage('port',{sky:[[0,'dusk'],[L(2),'gold',3]]});const ship=lng(54);const lh=K.lighthouse({h:24,x:-34,z:-3});K.cyl(5,7,2,0x77736c,-34,-1,-3,S,12);const smk=K.smoke(8,{color:0xe8e4dc});return{st,ship,lh,smk}});
  // 3. 땅속
  const [U,ug]=grab(()=>{const st=K.stage('under',{depth:60,w:220,sky:'gold'});
    K.box(34,.5,9,0x3c424c,-25,0,-2);for(let i=0;i<8;i++)K.box(2,.1,.4,0xffe9a0,-40+i*4.4,.52,-.5);
    const cars=[K.bus({color:0x2f8a5b}),K.car({color:0xf0f0f0})];
    [[1,0xc8583c],[11,0x3f6f9a],[21,0x8a6a4a]].forEach(a=>K.house({w:7,d:5,h:4,rh:2.5,roof:a[1],x:a[0],z:-4}).wm.emissiveIntensity=1);
    const home=K.house({w:13,d:6,h:8,rh:4,wall:0xf3e4c8,roof:0xb8432f,x:39,z:-4});
    K.rbox(3.2,4,1.4,.3,0xf1f3f5,35,1.2,1);const fl=K.glow(0xff9a2a,7,35,2.6,2.4,S,0);
    const pts=[[-75,-10,1.6],[-50,-10,1.6],[-41,-12,1.6],[-9,-12,1.6],[-2,-8,1.6],[27,-8,1.6],[35,-8,1.6],[35,1.4,1.6]];
    const shell=glowTube(pts,1.25,0xb9c4cf,true);shell.material.opacity=.38;shell.material.depthWrite=false;
    const gas=glowTube(pts,.75,0xffc12e,true);const dots=[...Array(7)].map(()=>K.glow(0xffd24a,4.5,0,0,2,S,0));
    return{st,cars,home,fl,gas,dots}});
  // 4. 안방
  const [H,hg]=grab(()=>{const st=K.stage('room',{night:true});
    // 방 밖: 눈 덮인 밤 마을
    const gnd=new T.Mesh(new T.RingGeometry(8,400,64),K.std(0xaebbd6,.95));gnd.rotation.x=-Math.PI/2;gnd.position.y=.02;gnd.receiveShadow=true;S.add(gnd);
    [[-28,-22],[-15,-28],[-2,-24],[12,-30],[25,-21],[-22,-44],[4,-46],[30,-42],[-19,-6],[20,-7]].forEach((p,i)=>{const h=K.house({w:6,d:5,h:3.4,rh:2.4,wall:[0xd9c7a8,0xc9b8a0,0xb8a48c][i%3],roof:0xeef3fb,x:p[0],z:p[1],ry:(i%3-1)*.2});h.wm.emissiveIntensity=1.6;K.glow(0xffc672,4,p[0],2,p[1]+3.2,S,.55)});
    K.pine(46,i=>{const a=i%2?1:-1;return i<26?[a*(11+R()*30),-10-R()*28,3+R()*3,0]:[-55+R()*110,-50-R()*25,5+R()*4,0]},0x2f5a52);
    const tv=K.tv({x:-4,z:-3.4,ry:0});tv.scale.setScalar(.6);tv.screen.color.set(0x9fc4e8);
    K.rbox(3.2,.4,2.2,.2,0xd8586a,-2.6,.05,1);K.rbox(1,.45,1.8,.2,0xf4efe0,-4.3,.1,1);
    K.cyl(1,1,.12,0x8a5a32,1.8,.75,1,S,24);[[-.6,-.5],[.6,-.5],[-.6,.5],[.6,.5]].forEach(a=>K.cyl(.08,.08,.75,0x6a4222,1.8+a[0],0,1+a[1]));
    K.cyl(.32,.22,.25,0xffffff,1.5,.87,1);for(const x of[1.95,2.25])K.cyl(.14,.12,.16,0xf0a030,x,.87,1.2);
    const warm=new T.Mesh(new T.PlaneGeometry(13,10),new T.MeshBasicMaterial({map:K.glowT,color:0xff8a20,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false}));warm.rotation.x=-Math.PI/2;warm.position.y=.04;S.add(warm);
    const zz=[];for(let i=0;i<7;i++){const z=-3+i,a=i%2?5:-5;zz.push([a,.07,z],[-a,.07,z])}const coil=glowTube(zz,.07,0xffa53a,true);
    // 창문과 눈
    const win=K.grp(3,2.7,-4.3);K.box(3.8,2.8,.06,new T.MeshBasicMaterial({color:0x2b426c}),0,-1.4,0,win);
    const wood=K.std(0x8a5a34,.7,{emissive:0x2a1808});for(const x of[-1.9,0,1.9])K.box(.14,2.9,.14,wood,x,-1.45,.08,win);for(const y of[-1.45,0,1.35])K.box(3.95,.12,.14,wood,0,y,.08,win);
    const sg=new T.SphereGeometry(.055,8,6),fm=new T.MeshBasicMaterial({color:0xffffff});const fd=[...Array(90)].map(()=>[R()*3.6-1.8,R()*2.7,.4+R()*.5]);const flakes=K.inst(sg,fm,90,o=>{},win);
    const snow=K.fall(600,[40,18,14],new T.SphereGeometry(.09,6,4),fm);
    // 빛줄기와 지구본
    const G=[['Qatar',25,51,-7.6,5.2],['Australia',-25,134,-2.7,6.3],['United States of America',36,-98,2.7,6.3],['Canada',56,-108,7.6,5.2]].map((a,i)=>{const gl=K.globe(1.55,{hl:{[a[0]]:'#ffb020'}});gl.position.set(a[3],a[4],-1);gl.face(a[1],a[2]);
      const pts=[[0,.1,0],[a[3]*.35,a[4]*.75,.3],[a[3],a[4]-1.6,-1]];const beam=glowTube(pts,.13,0xffcf4a);const dots=[0,1,2].map(()=>K.glow(0xffe08a,1.3,0,0,0,S,0));return{gl,beam,dots,a}});
    // 연탄과 장작
    const coals=K.grp(-3.6,0,2.2);[[-.45,0,0],[.45,0,0],[0,.78,0]].forEach(p=>{const c=K.coal(p[0],p[1],p[2]);c.scale.setScalar(.56);coals.add(c);c.hot(.9)});K.glow(0xff6a20,3,0,1,.4,coals,.5);
    const logs=K.grp(3.9,0,2.2);[[-.55,.25],[0,.25],[.55,.25],[-.28,.7],[.28,.7],[0,1.15]].forEach(p=>{const l=K.add(new T.CylinderGeometry(.25,.25,1.5,12),K.std(0x7a4a28,.9,{emissive:0x241208}),p[0],p[1],0,logs);l.rotation.x=Math.PI/2;K.add(new T.CircleGeometry(.21,12),K.std(0xe8c48a,.9,{emissive:0x4a3218}),p[0],p[1],.76,logs)});
    return{st,warm,coil,win,flakes,fd,snow,G,coals,logs,fire:K.fire()}});
  const o=new T.Object3D();
  const mc=[[0,-28,42,40,-28,0,0],[L(0)+4,0,80,70,0,0,2],[X(0),18,62,54,16,0,0],[L(1)+1.8,-26,40,36,-27,0,-3],[L(2),-20,46,42,-20,0,-1]];
  const pc=[[L(2)-.4,20,24,88,-18,7,4],[X(2),18,15,66,0,6,6],[L(3),14,14,60,4,6,6]];
  const uc=[[L(3)-.4,-36,2,58,-36,-5,0],[L(3)+4,-16,3,54,-16,-5,0],[L(3)+6.5,12,4,52,12,-3,0],[X(3),28,6,42,29,0,0],[L(4),30,6,41,31,0,0]];
  const hc=[[L(4)-.3,8,4.5,9,0,.5,0],[X(4),-1,14,9,0,0,0],[L(5)+3,0,9,20,0,3,-1],[X(5),1.5,9,20,0,3.1,-1],[L(6)+2.5,-10,8,15,-2.5,3.6,-1],[X(6),-3,9,18,-.5,3.4,-1],[L(7)+1.8,-1,7,14,-.5,1.2,0],[L(7)+3.3,-5,4.5,9.5,-2.8,.9,1.5],[L(7)+5,4.5,4.5,10,2.8,.9,1.5],[X(7),1,8,15,0,1,0],[L(8)+2,2,5,10,2.2,2.2,-2.5],[DUR,0,15,34,0,1,-7]];
  return t=>{const seg=t<L(2)-.4?0:t<L(3)-.4?1:t<L(4)-.3?2:3;[mg,pg,ug,hg].forEach((g,i)=>g.visible=i==seg);K.hud('','',0);K.note('',0);
    const c=path([mc,pc,uc,hc][seg],t);K.cam(c.slice(0,3),c.slice(3,6),44);
    const win=(a,b)=>sm(a,a+.4,t)*(1-sm(b-.4,b,t));
    if(seg==0){K.env('day','gold',.45,300,900,60);
      M.route.set(sm(L(0)+.3,L(0)+4,t));
      M.ships.forEach((g,i)=>{const a=i?L(1)-4.5+i*2.4:L(0)+4.6,k=clamp((t-a)/8,0,1),p=M.route.pt(k),d=M.route.dir(k);g.visible=t>a&&k<1;g.position.set(p[0]??p.x,(p[1]??p.y)+.1,p[2]??p.z);g.rotation.y=Math.atan2(-(d[2]??d.z),d[0]??d.x)});
      const n=back(L(1),L(1)+.7,t);M.cl.visible=n>.01;M.cl.scale.setScalar(Math.max(.01,n));M.cl.position.x=M.h[0]+Math.sin((t-L(1))*1.1)*3;M.warn.material.opacity=sm(L(1),L(1)+.5,t)*(.45+.45*Math.sin(t*5));
      M.kg.material.opacity=.5+.3*Math.sin(t*3)}
    else if(seg==1){P.st.up(t);const k=sm(L(2)-2,X(2)+.5,t),x=mix(-80,4,k);P.ship.position.set(x,0,12);P.ship.wake.material.opacity=.7*(1-k);P.lh.up(t);P.smk(t,x-19,13,12,{rise:9,size:4,wind:-6})}
    else if(seg==2){U.st.up(t);U.cars[0].position.set(-42+((t*5)%34),.5,-3);U.cars[1].position.set(-9-((t*7)%32),.5,0);U.cars[1].rotation.y=Math.PI;
      const k=sm(L(3)+.2,X(3)-.8,t);U.gas.set(k);U.dots.forEach((d,i)=>{const u=clamp(k-i*.025,0,1),p=U.gas.cv.getPointAt(u);d.position.set(p.x,p.y,2.8);d.scale.setScalar(i?5:7.5);d.material.opacity=k>.005?.9-i*.11:0});
      const on=sm(X(3)-1,X(3)-.4,t);U.fl.material.opacity=on*(.75+.25*Math.sin(t*9));U.home.wm.emissiveIntensity=.1+1.8*on}
    else{H.st.up(t);K.env('dusk','dusk',0,60,300,30);
      const w=sm(L(4)+.4,X(4),t);H.coil.set(sm(L(4)+.3,L(4)+4,t));H.warm.material.opacity=w*(.5+.07*Math.sin(t*2));
      const away=1-sm(L(7)-.5,L(7)+.2,t),off=sm(L(6)+2.6,L(6)+3.2,t);
      H.G.forEach((q,i)=>{const a=L(5)+(i?3.2+i*.9:.8),k=back(a,a+.6,t)*away;q.gl.visible=k>.01;q.gl.scale.setScalar(Math.max(.01,k));q.gl.position.y=q.a[4]+.12*Math.sin(t*1.5+i);q.gl.face(q.a[1],q.a[2]+9*Math.sin(t*.6+i));
        const lost=i==0?off:0;q.beam.set(sm(a,a+1,t)*away);q.beam.material.color.set(lost>0?0x55585f:i==0&&t>L(6)+1.2&&Math.sin(t*14)>0?0xff4a30:0xffcf4a);q.beam.material.opacity=1-.7*lost;
        q.dots.forEach((d,j)=>{const u=1-((t*.45+j/3)%1),p=q.beam.cv.getPointAt(u);d.position.copy(p);d.material.opacity=sm(a+1,a+1.4,t)*away*(1-lost)})});
      const kc=back(L(7)+2.6,L(7)+3.3,t),kl=back(L(7)+4,L(7)+4.7,t);H.coals.visible=kc>.01;H.coals.scale.setScalar(Math.max(.01,kc));H.logs.visible=kl>.01;H.logs.scale.setScalar(Math.max(.01,kl));
      H.fire(t,3.9,.1,3.3,.42,sm(L(7)+4.3,L(7)+5,t));
      const s=sm(L(8)-.3,L(8)+.5,t);H.fd.forEach((f,i)=>{o.position.set(f[0]+.1*Math.sin(t+i),1.35-((f[1]+t*f[2])%2.7),.05);o.scale.setScalar(Math.max(.01,s));o.updateMatrix();H.flakes.setMatrixAt(i,o.matrix)});H.flakes.instanceMatrix.needsUpdate=true;H.flakes.visible=s>.01;
      H.snow(t,.08,0,0,-13,s)}
    K.lab('q','카타르',...M.q,seg==0?sm(L(0),L(0)+.5,t)*(1-sm(X(0)-.8,X(0)-.3,t)):0);
    K.lab('k','우리나라',M.k[0],M.k[1]+2,M.k[2],seg==0?sm(L(0)+2,L(0)+2.5,t)*(1-sm(L(1)-.2,L(1)+.3,t)):0);
    K.lab('h','호르무즈',M.h[0],M.h[1]+3,M.h[2],seg==0?sm(L(1),L(1)+.4,t):0);
    K.lab('r','큰길 밑',-25,-16,2,seg==2?win(L(3)+2.6,L(3)+5.4):0);
    K.lab('a','골목 밑',13,-12,2,seg==2?win(L(3)+4.8,L(3)+7.4):0);
    K.lab('b','보일러',35,7,2,seg==2?sm(X(3)-1.2,X(3)-.7,t):0);
    [['au','호주',1],['us','미국',2],['ca','캐나다',3]].forEach(a=>{const q=H.G[a[2]].a;K.lab(a[0],a[1],q[3],q[4]+2.1,-1,seg==3?win(L(5)+3.6+a[2]*.9,L(7)-.2):0)});
    K.lab('c','연탄',-3.6,2.2,2.2,seg==3?win(L(7)+3,L(7)+4.4)+win(X(7)-.8,L(8)):0);
    K.lab('w','장작',3.9,2.2,2.2,seg==3?win(L(7)+4.4,L(8)):0)}}
export const cues=(L,X,DUR)=>[[.3,'rise',.12,3,200,600],[L(0)+4,'bell',.15,660,1.2],[L(0)+4.6,'pop',.2,420],[L(1),'wind',.08,4,500,.5,.8],[L(1)+.3,'pop',.2,360],[L(1)+2.7,'pop',.18,440],
  [L(2)+.3,'horn',.25,105,1.8],[X(2)-.2,'thud',.15,80,.4],[L(3)+.3,'rise',.12,7,150,700],[L(3)+2.8,'drip',.15,500],[L(3)+5,'drip',.15,650],[X(3)-.9,'whoosh',.2,.8,200,900],[X(3)-.6,'bell',.14,520,1.2],
  [L(4)+.4,'rise',.08,4,200,420],[L(5)+.8,'pop',.18,300],[L(5)+4.1,'pop',.22,420],[L(5)+5,'pop',.22,480],[L(5)+5.9,'pop',.22,540],[L(6)+1.3,'beep',.08,500],[L(6)+2.8,'thud',.18,90,.4],[L(6)+3.4,'bell',.12,700,1],
  [L(7)+2.6,'thud',.18,120,.3],[L(7)+4,'thud',.18,100,.3],[L(7)+4.4,'pop',.14,240],[L(8),'wind',.07,DUR-L(8),350,1,1.5],[L(8)+1,'bell',.1,880,1.8],[L(8)+3.5,'bell',.1,660,2]];
