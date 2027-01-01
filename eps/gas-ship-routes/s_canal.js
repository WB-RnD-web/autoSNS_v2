import {sm,mix,path,back,clamp} from './lib.js';
export const need={map:true};
export default function(K,L,X,DUR){const {T,R,S,C}=K;
  const H=[3,10,17,24];
  // 땅, 산, 나무
  K.ground(900,['#5d8a48','#6f9c52','#527d42'],50,'#5d8a48');
  K.hills(34,430,660,60,150,0x3f6f4a);K.clouds(16,520,170,60,40,.8);
  const conc=K.std(0xcfc6b4,.9,{emissive:0x4a443a,emissiveIntensity:.3}),edge=K.std(0xf0e6cc,.8),grass=K.std(0x4f8a45,.95),mud=K.std(0xa9774a,.95,{emissive:0x3a2412,emissiveIntensity:.35});
  const bank=(x0,x1,h)=>{const w=x1-x0,x=(x0+x1)/2;K.box(w,h,4,conc,x,0,-11);K.box(w,.6,4.4,edge,x,h,-11);K.box(w,h-1,34,grass,x,0,-30);
    K.round(Math.round(w/4),i=>[x0+R()*w,-20-R()*26,2+R()*2.4,h-1],[0x2f6b38,0x3f8044,0x558f3c]);
    for(let a=x0+8;a<x1;a+=16){K.cyl(.2,.25,5,0x333a40,a,h,-12,S,6);K.glow(0xffd58a,4,a,h+5.4,-12,S,.85)}};
  bank(-330,-32,5);bank(-32,32,12);bank(32,96,19);bank(96,160,20);
  for(const [x,h] of[[0,.5],[64,.6],[128,.7]])K.box(64,h,19,conc,x,0,0);
  K.box(520,1.6,3,edge,-90,0,11);
  // 물
  const wm=new T.MeshStandardMaterial({color:0x2a9fd0,roughness:.2,metalness:.1,transparent:true,opacity:.66,depthWrite:false,emissive:0x0d4a6a,emissiveIntensity:.55});
  const water=(x0,x1,z0,z1,y)=>{const m=new T.Mesh(new T.BoxGeometry(x1-x0,1,z1-z0).translate(0,.5,0),wm);m.position.set((x0+x1)/2,y,(z0+z1)/2);S.add(m);return m};
  const sea=water(-330,-33,-9,9.4,0);sea.scale.y=H[0];
  const wa=water(-31,31,-9,9.4,0),wb=water(33,95,-9,9.4,0),wc=water(97,159,-9,9.4,0);wc.scale.y=H[2];
  const ripple=K.inst(new T.BoxGeometry(2.6,.12,.25),new T.MeshBasicMaterial({color:0xcff2ff,transparent:true,opacity:.7}),90,(o)=>{o.position.set(0,-9,0)});
  const rp=[...Array(90)].map(()=>[-150+R()*300,-8+R()*16,R()*6]);
  // 산 위 호수
  K.box(182,16,94,grass,251,0,-35);
  const lake=water(161,341,-81,12,16);
  K.box(184,28,5,mud,252,0,-84);K.box(5,28,100,mud,344,0,-35);K.box(184,3,7,grass,252,28,-85);K.box(7,3,102,grass,345,28,-35);
  K.pine(120,i=>i<80?[165+R()*185,-90-R()*40,9+R()*8,28]:[350+R()*40,-90+R()*100,9+R()*8,0],0x2c5e3a);
  K.box(190,28,45,grass,255,0,-108);
  // 갑문
  const gm=K.std(0xc4542f,.6,{emissive:0x58200f,emissiveIntensity:.45});
  const gate=(x,h)=>[-1,1].map(s=>{const p=K.grp(x,0,s*9.2);K.box(2.6,h,9.3,gm,0,0,-s*4.6,p);K.box(3,.7,9.3,edge,0,h,-s*4.6,p);for(let y=3;y<h-1;y+=4)K.box(2.8,.4,9.3,K.std(0x7a2f1c),0,y,-s*4.6,p);p.s=s;return p});
  const gates=[gate(-32,12),gate(32,19),gate(96,19),gate(160,26)];
  const open=(g,k)=>g.forEach(p=>{p.rotation.y=-p.s*k*Math.PI/2;p.scale.y=p.s>0?mix(1,.04,k):1});
  // 가스 배
  const slab=(h,y,col,g)=>{const s=new T.Shape();[[-28,-6],[19,-6],[28,0],[19,6],[-28,6]].forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));const geo=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false});geo.rotateX(-Math.PI/2);return K.add(geo,K.std(col,.6,{emissive:col,emissiveIntensity:.25}),0,y,0,g)};
  const gas=()=>{const g=K.grp();slab(2.8,-3,0xb3392c,g);slab(4.4,-.2,0x1d4670,g);slab(.4,4.2,0xe6e2d8,g);
    const tank=K.std(0xffb04a,.4,{emissive:0x8a4a10,emissiveIntensity:.45});
    for(const x of[-11,1,13]){K.add(new T.SphereGeometry(5.6,24,16),tank,x,6,0,g);K.add(new T.TorusGeometry(5.65,.25,6,28).rotateX(Math.PI/2),K.std(0xffffff),x,6,0,g)}
    K.box(6,10,10,K.std(0xf6f3ea,.6,{emissive:0x55524a,emissiveIntensity:.5}),-22,4.4,0,g);K.box(6.3,1.2,10.3,K.std(0x223344,.3,{emissive:0xffd58a,emissiveIntensity:.8}),-22,11.6,0,g);K.cyl(1.2,1.4,4,0xd8452f,-24,14.4,0,g,12);return g};
  const ship=gas();
  const mules=[-18,18,-18,18].slice(0,2).map(dx=>{const g=K.grp();K.box(5,2,2.4,0xf2c230,0,0,0,g);K.box(2,1.4,2.2,0x333a44,0,2,0,g);g.dx=dx;return g});
  const queue=[[-68,0],[-118,0],[-168,0],[-95,-1],[-218,0]].map(([x,z],i)=>{const g=gas();const front=K.grp();g.scale.setScalar(i==3?.001:.8);g.q=[x,z];return g}).filter((g,i)=>{if(i==3)g.visible=false;return i!=3});
  // 흘러내리는 물
  const ws=new T.Shape();ws.moveTo(0,0);ws.lineTo(-1,0);for(let i=9;i>=0;i--){const u=i/10;ws.lineTo(-u,1-u*u)}
  const wg=new T.ExtrudeGeometry(ws,{depth:4.2,bevelEnabled:false}).translate(0,0,6.5);
  const fm=new T.MeshBasicMaterial({color:0x58d2ff,transparent:true,opacity:.95});
  const falls=[32,96,160].map(x=>{const m=new T.Mesh(wg,fm);m.position.x=x-1.4;S.add(m);return m});
  const flow=K.inst(new T.SphereGeometry(1,8,6).scale(1.1,.22,.28),new T.MeshBasicMaterial({color:0xeefcff}),270,o=>{o.position.set(0,-9,0)});
  const fj=[...Array(270)].map((_,i)=>[R(),R(),i%3,.5+R()*.7]);
  // 가물면 드러나는 바닥
  K.box(180,.4,93,mud,251,16,-35);
  for(let i=0;i<16;i++){const m=K.add(new T.SphereGeometry(1,14,8),mud,175+R()*150,16,-65+R()*68);m.scale.set(8+R()*10,2+R()*2.2,5+R()*7)}
  K.box(182,1.3,.5,edge,251,23.6,-81.2);
  // 비와 구름, 해
  const rain=K.rain(900,[170,60,90]);
  const cl=K.grp(240,76,-40);const cm=K.std(0x7d8798,1,{emissive:0x333a48,emissiveIntensity:.5});for(let i=0;i<34;i++)K.add(new T.SphereGeometry(8+R()*8,12,9),cm,-75+R()*150,R()*7,-35+R()*60,cl);
  const sun=K.glow(0xffc25a,90,250,95,-220,S,0);
  // 물병 산
  const bp=[];for(let j=0;j<10;j++){const r=25*(1-j/10.6),d=3.1;for(let a=-r;a<=r;a+=d)for(let b=-r;b<=r;b+=d){const q=Math.hypot(a,b);if(q<=r&&(q>r-6.5||j>7))bp.push([a+R()*.9,j*3.1,b+R()*.9,(R()-.5)*.5,(R()-.5)*.5])}}
  const bm=new T.MeshStandardMaterial({color:0xbfeaff,roughness:.15,metalness:.2,emissive:0x3a7fa8,emissiveIntensity:.5});
  const body=K.inst(new T.CylinderGeometry(1.05,1.05,3.4,10),bm,bp.length,o=>{o.position.set(0,-9,0)});
  const cap=K.inst(new T.CylinderGeometry(.5,.5,.8,8).translate(0,2.1,0),K.std(0x1f6fe0,.5),bp.length,o=>{o.position.set(0,-9,0)});
  const o=new T.Object3D();
  // 하루에 지나는 배 36척
  const tp=[...Array(36)].map((_,i)=>[-108+(i%9)*9,27+(i/9|0)*9]);
  const th=K.inst(new T.BoxGeometry(6.5,1.8,3),K.std(0xffffff,.6),36,(o,c,i)=>{o.position.set(tp[i][0],-9,tp[i][1]);c.setRGB(1,.6,.1)});
  const td=K.inst(new T.SphereGeometry(1.5,12,8),K.std(0xffffff,.5),36,(o,c,i)=>{o.position.set(tp[i][0],-9,tp[i][1]);c.setRGB(1,.8,.3)});
  const col=new T.Color();
  // 지도
  const tube=(pts,r,color,par,op=1)=>{const cu=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)),false,'centripetal'),geo=new T.TubeGeometry(cu,200,r,8),m=new T.Mesh(geo,new T.MeshBasicMaterial({color,transparent:true,opacity:op}));par.add(m);return{cu,set(k){m.visible=k>.005;geo.setDrawRange(0,Math.floor(clamp(k,0,1)*200)*48)}}};
  const mini=K.grp();
  const px=(lo,la)=>[(lo+82.5)*116,(10.8-la)*116];
  const mt=K.tex(640,488,(x,w,h)=>{x.fillStyle='#3f9fd4';x.fillRect(0,0,w,h);
    const poly=(c,pts)=>{x.fillStyle=c;x.beginPath();pts.forEach((p,i)=>i?x.lineTo(...px(...p)):x.moveTo(...px(...p)));x.fill()};
    const north=[[-82.6,9.6],[-82.2,9],[-81.3,8.8],[-80.6,9.1],[-79.9,9.38],[-79.5,9.6],[-78.5,9.42],[-77.4,8.7]],south=[[-77.9,7.2],[-78.4,8.3],[-79,9.02],[-79.55,8.93],[-80,8.45],[-80.4,8.15],[-80,7.5],[-80.9,7.25],[-81.6,7.75],[-82.9,8.1]];
    poly('#a9c47a',[[-84,11],[-83.4,10.3],...north,[-76.8,8.2],[-76,9.4],[-75,10.8],[-75,6],[-77.4,6],...south,[-84,9]]);
    poly('#ffd23a',[...north,...south]);
    x.fillStyle='#fff';x.textAlign='center';x.font='800 58px P';x.fillText('대서양',...px(-79.3,10.2));x.fillText('태평양',...px(-79,7.25));
    x.fillStyle='#4a3500';x.font='800 36px P';x.fillText('파나마',...px(-81.1,8.25))});
  const flat=(w,h,m,z)=>{const q=new T.Mesh(new T.PlaneGeometry(w,h),m);q.position.z=z;mini.add(q);return q};
  flat(31.4,24.4,new T.MeshBasicMaterial({color:0xffffff,fog:false}),-.1);flat(30,22.9,new T.MeshBasicMaterial({map:mt,fog:false,toneMapped:false}),0);
  const at=(lo,la)=>{const p=px(lo,la);return[(p[0]/640-.5)*30,(.5-p[1]/488)*22.9,.6]};
  const can=tube([at(-79.95,9.45),at(-79.82,9.25),at(-79.68,9.12),at(-79.55,8.88)],.5,0xe8372c,mini);
  const dot=K.glow(0xffffff,4,0,0,0,mini,1);
  const big=K.grp(3000,0,0);const m2=K.map({lon:[-115,145],lat:[-48,55],w:200,hl:{Panama:'#ffd23a','South Korea':'#ff5a3c'},sea:'#2f79b8'});big.add(m2);
  const P=a=>a.map(([la,lo])=>m2.at(la,lo,2.8));
  const shortW=tube(P([[29,-93],[22,-85],[14,-80],[9,-80],[6,-82],[11,-95],[17,-112]]),.9,0xffd23a,big);
  const longW=tube(P([[29,-93],[25,-80],[20,-55],[0,-28],[-25,-5],[-39,20],[-30,50],[-8,80],[5,96],[2,104],[15,114],[28,124],[35,129]]),.8,0xfff6d8,big,.8);
  const boat=()=>{const g=K.grp(0,0,0,big);K.box(5,1.4,2.2,0xd8452f,0,0,0,g);for(const x of[-1,1])K.add(new T.SphereGeometry(1,10,8),K.std(0xffffff),x,1.8,0,g);return g};
  const b1=boat(),b2=boat();
  const eu=K.glow(0xfff07a,22,...m2.at(48,8,5),big,0),kr=K.glow(0xff8a5a,14,...m2.at(36,128,4),big,.8),pa=K.glow(0xffd23a,10,...m2.at(9,-80,4),big,.9);
  const put=(g,b,k)=>{const p=b.cu.getPointAt(k),d=b.cu.getTangentAt(k);g.position.set(p.x,p.y+.6,p.z);g.rotation.y=Math.atan2(-d.z,d.x)};
  const cam=[[0,-150,40,88,-52,8,0],[L(1)-.6,-92,48,122,-22,8,0],[X(1),-62,52,138,-10,8,0],[L(2)+1.2,-62,34,78,-12,7,0],[L(3),-38,22,68,0,9,0],[X(3)+.5,36,24,66,8,12,0],
    [L(4)+1,142,72,128,215,26,-25],[X(4),170,66,135,218,24,-25],[L(5)+2,62,50,114,80,13,0],[X(5),50,44,108,66,12,0],
    [L(6)+1,-30,44,142,0,13,30],[X(6)+.5,26,50,134,0,14,30],[L(7)+1.2,128,80,150,200,18,-20],[L(7)+3.6,140,78,145,205,17,-20],[L(7)+5.4,-70,82,138,-72,2,14],[L(8),-92,74,132,-76,2,12]];

  return t=>{
    const onMap=t>L(8)-.3;
    const wet=sm(L(4)-1.2,L(4),t)*(1-sm(L(7)+.6,L(7)+2,t));
    if(onMap){const k=sm(L(8)-.3,DUR,t);K.cam([3000+mix(-4,10,k),mix(142,156,k),mix(84,98,k)],[3000+mix(3,8,k),0,10],44);K.env('day','day',0,300,900,60,3000,0,0)}
    else{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),44);K.env('gold',wet>.01?'gray':'dusk',wet>.01?wet*.75:.3,260,1300,140,c[3],8,0)}
    // 수위와 문
    const la=mix(H[0],H[1],sm(L(2)+4,X(3),t)),lb=mix(H[1],H[2],sm(L(5)+1.5,X(5),t));wa.scale.y=la;wb.scale.y=lb;
    const lv=24.5-.8*sm(L(5),X(5),t)-6.9*sm(L(7)+.6,L(7)+4,t);lake.scale.y=lv-16;
    open(gates[0],1-sm(L(2)+2.4,L(2)+3.8,t));open(gates[1],sm(X(3)+.3,X(3)+1.6,t)*(1-sm(L(5)-.2,L(5)+1.2,t)));open(gates[2],0);open(gates[3],0);
    // 배
    let x=mix(-90,-62,clamp(t/L(2),0,1));x=mix(x,0,sm(L(2)-.2,L(2)+2.4,t));x=mix(x,64,sm(X(3)+1.4,L(4)+4,t));
    const y=x<=0?la:x<64?mix(la,lb,sm(20,44,x)):lb;
    ship.position.set(x,y+Math.sin(t*1.4)*.15,0);
    mules.forEach(g=>{const mx=x+g.dx;g.position.set(mx,mx<-32?5.6:mx<32?12.6:19.6,-10.5)});
    rp.forEach(([a,z,p],i)=>{const h=a<-32?H[0]:a<32?la:a<96?lb:H[2];o.position.set(a+Math.sin(t*.7+p)*3,h+.1,z);o.scale.setScalar(.5+.5*Math.sin(t*2+p*3));o.rotation.set(0,0,0);o.updateMatrix();ripple.setMatrixAt(i,o.matrix)});ripple.instanceMatrix.needsUpdate=true;
    queue.forEach((g,i)=>{const k=sm(L(7)+2+i*.8,L(7)+5.5+i*1.1,t);g.visible=k>.001;g.position.set(mix(g.q[0]-190,g.q[0],k),H[0]+Math.sin(t*1.3+i)*.2,0)});
    const fk=sm(L(5),L(5)+.8,t)*(1-sm(X(5)+.6,L(6)+1,t));
    const lvls=[[lb,la],[H[2],lb],[lv,H[2]]];
    falls.forEach((m,j)=>{const d=(lvls[j][0]-lvls[j][1])*fk;m.visible=d>.2;m.position.y=lvls[j][1];m.scale.set(14,Math.max(.01,d),1)});
    fj.forEach(([p,a,j,s],i)=>{const u=(p+t*.9)%1,[hi,lo]=lvls[j],d=hi-lo,on=fk>.01&&d>.3;o.rotation.set(0,0,Math.atan(2*u*d/14));o.position.set(30.6+[0,64,128][j]-14*u-(i%5?0:u*3),lo+d*(1-u*u)+.25,6.8+a*4);o.scale.setScalar(on?s*fk:.001);o.updateMatrix();flow.setMatrixAt(i,o.matrix)});flow.instanceMatrix.needsUpdate=true;
    rain(t,240,16,-30,wet);cl.visible=wet>.01;cl.scale.setScalar(Math.max(.01,wet));sun.material.opacity=.9*sm(L(7)+.8,L(7)+2.4,t);
    // 물병 산
    const gone=sm(L(7)-.2,L(7)+.7,t);
    bp.forEach(([a,h,b,rx,rz],i)=>{const s0=L(6)-.4+(i/bp.length)*2.4,k=sm(s0,s0+.5,t),on=t>s0&&gone<.99;o.position.set(a,on?h+1.7+(1-k)*24:-20,38+b);o.rotation.set(rx,0,rz);o.scale.setScalar(on?Math.max(.01,1-gone):.001);o.updateMatrix();body.setMatrixAt(i,o.matrix);cap.setMatrixAt(i,o.matrix)});body.instanceMatrix.needsUpdate=cap.instanceMatrix.needsUpdate=true;
    // 36척 → 32척 → 34척
    const n=t<L(7)+7.2?36:t<L(7)+9.8?32:34;
    tp.forEach(([a,z],i)=>{const k=back(L(7)+3.8+i*.04,L(7)+4.3+i*.04,t),lit=i<n;o.rotation.set(0,0,0);o.scale.setScalar(Math.max(.001,k));
      o.position.set(a,k>.01?2:-20,z);o.updateMatrix();th.setMatrixAt(i,o.matrix);o.position.y=k>.01?3.6:-20;o.updateMatrix();td.setMatrixAt(i,o.matrix);
      col.set(lit?0xff9d1f:0x4a4d55);th.setColorAt(i,col);col.set(lit?0xffe08a:0x666a73);td.setColorAt(i,col)});
    for(const q of[th,td]){q.instanceMatrix.needsUpdate=true;q.instanceColor.needsUpdate=true}
    // 작은 지도
    const mk=back(L(1)-.3,L(1)+.5,t)*(1-sm(L(2)-.4,L(2),t));mini.visible=mk>.01;
    mini.quaternion.copy(C.quaternion);mini.position.set(22,5,-60).applyQuaternion(C.quaternion).add(C.position);mini.scale.setScalar(Math.max(.01,mk));
    const ck=sm(L(1)+1,L(1)+3.2,t);can.set(ck);dot.position.copy(can.cu.getPointAt((t*.35)%1));dot.visible=ck>.99;

    // 큰 지도
    shortW.set(sm(L(8),L(8)+1.6,t));const lk=sm(L(8)+2.6,L(8)+5.6,t);longW.set(lk);
    b1.visible=onMap;put(b1,shortW,clamp((t-L(8))*.13,0,1));b2.visible=lk>.01;put(b2,longW,clamp(lk*.9,0,1));
    eu.material.opacity=sm(L(8)+6,L(8)+6.6,t)*(.6+.4*Math.sin(t*6));
    const kp=m2.at(36,128,8);K.lab('kr','우리나라',3000+kp[0],kp[1],kp[2],onMap?sm(L(8),L(8)+.5,t):0);
    const ap=m2.at(-38,22,6);K.lab('ar','빙 도는 길',3000+ap[0],ap[1],ap[2],sm(L(8)+4,L(8)+4.5,t));
    K.lab('lk','저수지',222,36,-35,sm(L(4)+1.4,L(4)+1.8,t)*(1-sm(X(4),X(4)+.4,t)));
    if(t>L(1)+1.8&&t<L(2)-.3)K.hud('80km','서울에서 천안쯤',sm(L(1)+1.8,L(1)+2.3,t));
    else if(t>L(5)+3&&t<L(6))K.hud('2억 리터','배 한 척 지날 때',sm(L(5)+3,L(5)+3.5,t));
    else if(t>L(6)+.8&&t<L(7))K.hud('1억 병','2리터 물병으로',sm(L(6)+.8,L(6)+1.3,t));
    else if(t>L(7)+4&&!onMap)K.hud('하루 '+n+'척',n==34?'12월':n==32?'줄이겠다던 수':'평소',sm(L(7)+4,L(7)+4.5,t));
    else K.hud('','',0);
    K.note('',0)}}
export const cues=(L,X,DUR)=>[[.2,'horn',.3,95,1.8],[0,'wind',.05,DUR,450,.8,1],
  [L(1),'pop',.25,520],[L(1)+1.2,'rise',.1,1.8,300,700],
  [L(2)+.2,'whoosh',.14,2,150,500],[L(2)+3.7,'clang',.25],[L(2)+4.2,'rise',.14,4,120,360],
  [L(3)+.3,'bell',.14,520,1.4],[X(3)+.5,'clang',.18],[X(3)+2,'horn',.2,110,1.2],
  [L(4),'wind',.14,X(4)-L(4)+2,1800,.5,.8],[L(4)+.5,'drip',.2,900],[L(4)+1.4,'drip',.18,700],
  [L(5)+.2,'whoosh',.2,3,200,900],[L(5)+2.5,'whoosh',.16,3,180,700],
  ...[...Array(10)].map((_,i)=>[L(6)-.1+i*.23,'pop',.14,300+i*40]),
  [L(7)+1,'sad',.14],[L(7)+3,'horn',.18,90,1.2],[L(7)+4,'tick',.2,800],[L(7)+7.2,'thud',.25,90,.4],[L(7)+9.8,'pop',.25,600],
  [L(8)-.3,'whoosh',.2,1,200,1400],[L(8)+2.6,'rise',.12,3,250,600],[L(8)+6,'bell',.2,660,1.5]];
