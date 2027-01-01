import {sm,mix,path,back,clamp} from './lib.js';
export const need={map:true};
export default function(K,L,X,DUR){const {T,R,S}=K;
  // 지도 (0번 줄). 1단위 = 10m 세계는 W에 담는다
  const M=K.map({lon:[124,137],lat:[34,43],w:70,hl:{'South Korea':'#e8c65a','North Korea':'#8fae78'}});
  const U=M.at(37.5,130.87,1.4),D=M.at(38.36,130.9,1.4);
  const isle=K.cyl(.15,.9,1.4,0x6fbf6a,U[0],U[1]-.6,U[2],M,9);
  const dots=[...Array(11)].map((_,i)=>K.add(new T.SphereGeometry(.24,8,6),new T.MeshBasicMaterial({color:0xfff3a0}),mix(U[0],D[0],(i+1)/12),U[1]+.3,mix(U[2],D[2],(i+1)/12),M));
  const dg=K.glow(0xffe27a,9,D[0],D[1]+.6,D[2],M,0),dp=K.add(new T.CylinderGeometry(.3,.3,9,10),new T.MeshBasicMaterial({color:0xfff0a0,transparent:true,opacity:.7,depthWrite:false}),D[0],D[1]+4.5,D[2],M);

  const W=K.grp(0,0,0),B=-298.5,Z0=420;
  W.add(new T.HemisphereLight(0xaacdff,0x283858,1.1));
  const basic=(c,o={})=>new T.MeshBasicMaterial({color:c,fog:false,...o});
  const grad=(a,b)=>K.tex(16,256,(x,w,h)=>{const q=x.createLinearGradient(0,0,0,h);q.addColorStop(0,a);q.addColorStop(1,b);x.fillStyle=q;x.fillRect(0,0,w,h)});
  const plane=(w,h,m,x,y,z,flat)=>{const p=K.add(new T.PlaneGeometry(w,h),m,x,y,z,W);if(flat)p.rotation.x=-Math.PI/2;p.castShadow=false;return p};
  plane(2400,298.5,basic(0xffffff,{map:grad('#2870a8','#07183a')}),0,B/2,-262);
  plane(2400,298.5,basic(0xffffff,{map:grad('rgba(60,150,220,.14)','rgba(4,14,48,.4)'),transparent:true,depthWrite:false}),0,B/2,Z0);
  K.box(2400,200,Z0+262,K.std(0x4a3f45,1,{emissive:0x1c1418}),0,B-200,(Z0-262)/2,W);
  K.box(2400,5,Z0+264,K.std(0x9a8870,1,{emissive:0x2a2218}),0,B-5,(Z0-262)/2,W);
  K.inst(new T.DodecahedronGeometry(1,0),K.std(0x6b6470,1,{emissive:0x1a1820}),130,(o,c)=>{const s=3+R()*11;o.position.set((R()-.5)*1300,B+s*.2,-220+R()*560);o.scale.set(s,s*.7,s);o.rotation.set(R()*3,R()*3,0);c.setRGB(1,1,1)},W);
  const rip=K.tex(256,256,(x,w,h)=>{x.fillStyle='#163f70';x.fillRect(0,0,w,h);for(let i=0;i<90;i++){x.strokeStyle=R()<.3?'rgba(190,220,255,.55)':'rgba(70,130,190,.5)';x.lineWidth=1+R()*2;const a=R()*w,b=R()*h,l=10+R()*30;x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+l/2,b-4,a+l,b);x.stroke()}},200,60);
  const surf=basic(0xffffff,{map:rip,transparent:true,opacity:.4,depthWrite:false,side:T.DoubleSide,fog:true});
  plane(2400,Z0+262,surf,0,0,(Z0-262)/2,true);
  plane(6000,2800,basic(0x123560,{fog:true}),0,-.05,-1662,true);
  // 달, 달빛 길, 먼 섬, 오징어잡이 배
  K.add(new T.SphereGeometry(42,24,16),basic(0xfff4cf),250,175,-1500,W);K.glow(0xcfe0ff,330,250,175,-1490,W,.6);
  for(let i=0;i<34;i++){const p=plane(20+R()*55,3+R()*4,basic(0xdbe9ff,{transparent:true,opacity:.35,depthWrite:false}),250*(.15+i/40)+(R()-.5)*40,.02,-270-i*34,true)}
  [[-750,110,190],[-620,70,130],[820,60,160]].forEach(([x,h,r])=>K.cyl(r*.08,r,h,0x14233c,x,0,-1350,W,9));
  [[-190,-520],[130,-700],[-60,-900],[380,-480],[-420,-380]].forEach(([x,z])=>{const g=K.ship({kind:'fishing',len:22,x,z});g.wake.visible=false;g.scale.setScalar(1.3);W.add(g);K.glow(0xfff0c0,34,0,9,0,g,.9)});
  // 백두산: 바닥에서 꼭대기까지 274.4
  const P=[[175,0],[150,25],[122,60],[98,105],[78,150],[58,198],[42,232],[28,252],[19,267],[14,273],[9,274.4],[0,274.4]],pts=[];
  P.forEach((p,i)=>{const q=P[i+1];if(!q)return pts.push(new T.Vector2(...p));for(let j=0;j<4;j++)pts.push(new T.Vector2(mix(p[0],q[0],j/4),mix(p[1],q[1],j/4)))});
  const mg=new T.LatheGeometry(pts,72),mp=mg.attributes.position,col=[],C1=new T.Color();
  for(let i=0;i<mp.count;i++){const x=mp.getX(i),y=mp.getY(i),z=mp.getZ(i),a=Math.atan2(z,x),r=Math.hypot(x,z),f=r>14?1+(.09*Math.sin(7*a+y*.03)+.06*Math.sin(17*a-y*.08)+.04*Math.sin(31*a+y*.2))*clamp((r-14)/20,0,1):1;mp.setX(i,x*f);mp.setZ(i,z*f);
    const n=18*Math.sin(9*a)+11*Math.sin(23*a+1),rock=y>215&&y<272&&Math.sin(13*a+y*.05)>.72;C1.set(rock?0x766c78:y>180+n?0xf4f8ff:y>100+n*.7?0x857a80:0x3f7250);col.push(C1.r,C1.g,C1.b)}
  mg.setAttribute('color',new T.Float32BufferAttribute(col,3));mg.computeVertexNormals();
  const mt=K.grp(0,4,0,W);K.add(mg,new T.MeshStandardMaterial({vertexColors:true,roughness:.9,flatShading:true,emissive:0x17253a}),0,0,0,mt);
  for(let i=0;i<9;i++){const a=i/9*6.28+.3;K.cyl(.3,4.5,12+R()*2,K.std(0xeef4ff,.8,{emissive:0x33445a}),Math.cos(a)*16,262,Math.sin(a)*16,mt,6)}
  // 크레인과 줄
  const cr=K.grp(0,0,0,W);K.box(96,14,90,K.std(0x8a3a32,.7,{emissive:0x30100c}),240,-5,0,cr);
  const c0=K.crane({h:43});c0.position.set(240,9,0);c0.rotation.y=Math.PI;c0.scale.setScalar(8);cr.add(c0);
  const ring=K.add(new T.TorusGeometry(84,2.4,8,60),K.std(0xffc62e,.5,{emissive:0x6a4a00}),0,150,0,mt);ring.rotation.x=Math.PI/2;
  const cab=[[-84,0],[84,0],[0,84],[0,-84]].map(([x,z])=>({x,z,m:K.add(new T.CylinderGeometry(1.3,1.3,1,6),K.std(0xffd45a,.5,{emissive:0x80600a}),0,0,0,cr)}));
  const up=new T.Vector3(0,1,0),va=new T.Vector3(),vb=new T.Vector3();
  const link=(m,a,b)=>{va.set(...a);vb.set(...b).sub(va);const l=vb.length();m.position.copy(va).addScaledVector(vb,.5);m.scale.set(1,l,1);m.quaternion.setFromUnitVectors(up,vb.normalize())};
  // 자
  const ruler=(h,x,color,w,step)=>{const g=K.grp(x,0,0,W),m=basic(color);K.box(w,h,w,m,0,0,0,g);for(let y=0;y<=h+.1;y+=step)K.box(w*4,w*.5,w,m,0,Math.min(y,h-w*.5),0,g);K.box(w*6,w*.6,w,m,0,h-w*.6,0,g);return g};
  const r1=ruler(274.4,-205,0xffe060,3,27.44),r2=ruler(298.5,-235,0x7fe8ff,3,50),r3=ruler(24.1,23,0xffb020,1.3,4.82);
  const dash=[...Array(12)].map((_,i)=>K.box(1.2,.35,.35,basic(0xffffff),i*2,-24.3,0,W));
  // 물보라, 물결
  const dr=[...Array(360)].map(()=>({a:R()*6.28,r:40+R()*120,v:60+R()*170,o:15+R()*80,s:1.2+R()*3.5,d:R()*.5}));
  const drops=K.inst(new T.SphereGeometry(1,6,5),basic(0xdff2ff),360,o=>{o.scale.setScalar(.001)},W),o=new T.Object3D();
  const rings=[...Array(6)].map(()=>{const m=plane(2,2,basic(0xffffff),0,.3,0,true);m.geometry=new T.RingGeometry(.93,1,80);m.material=basic(0xcfeaff,{transparent:true,depthWrite:false,side:T.DoubleSide});return m});
  // 물고기
  const bub=[...Array(40)].map(()=>({x:(R()-.5)*200,z:(R()-.5)*180,p:R(),s:2+R()*4}));
  const bubs=K.inst(new T.SphereGeometry(1,10,8),basic(0xbfe6ff,{transparent:true,opacity:.75,depthWrite:false}),40,q=>{q.scale.setScalar(.001)},W);
  const fd=[...Array(90)].map((_,i)=>({c:i%3,a:R()*6.28,r:R()*30,y:R()*26,s:1.4+R()*1.4}));
  const fg=new T.SphereGeometry(1,8,6);fg.scale(2,.8,.5);
  const fish=K.inst(fg,K.std(0x9fd8e8,.5,{emissive:0x23586a}),90,o=>{},W);
  // 63빌딩 (옥상까지 24.9)
  const b=K.grp(0,0,0,W);
  // 금빛 유리창: 한 층이 .25, 옥상 바로 아래까지 같은 창이 이어진다
  const wt=K.tex(128,1024,(x,w,h)=>{x.fillStyle='#5a3608';x.fillRect(0,0,w,h);for(let j=0;j<100;j++)for(let i=0;i<8;i++){x.fillStyle=['#f2b535','#e5a228','#ffca4a','#f2b535','#fff0a8'][(R()*5)|0];x.fillRect(i*16+2,j*10.24+3,12,7)}},4,1);
  // 위로 좁아지는 몸통 (물 위로 나오는 꼭대기는 더 눈에 띄게 좁아진다)
  const br=y=>y<22.6?mix(3.7,2.3,y/24.9)*(1-.13*Math.sin(y/24.9*3.14)):mix(br(22.59),1.55,(y-22.6)/2.3);
  const bg=new T.CylinderGeometry(1,1,24.9,4,83);bg.rotateY(Math.PI/4);const bp=bg.attributes.position;for(let i=0;i<bp.count;i++){const f=br(clamp(bp.getY(i)+12.45,0,24.9));bp.setX(i,bp.getX(i)*f);bp.setZ(i,bp.getZ(i)*f*.65)}bg.computeVertexNormals();
  const side=new T.MeshStandardMaterial({map:wt,roughness:.35,metalness:.2,flatShading:true,emissive:0xffffff,emissiveMap:wt,emissiveIntensity:.8}),roof=K.std(0x8a6a30,.8,{emissive:0x3a2808});
  K.add(bg,[side,roof,roof],0,12.45,0,b);
  // 옥상 아래 물에 닿는 자리의 흰 물결
  const foam=K.add(new T.RingGeometry(br(24.1)+.02,br(24.1)+.2,4,1,Math.PI/4),basic(0xdff4ff,{transparent:true,opacity:.7,depthWrite:false,side:T.DoubleSide}),0,.02,0,W);foam.rotation.x=-Math.PI/2;foam.scale.y=.65;
  // 이층집 (8m), 갈매기
  const hs=K.grp(3.4,0,.2,W);K.box(1.3,.55,.9,K.std(0xf6ead2,.8,{emissive:0x6a5a44}),0,0,0,hs);
  const sh=new T.Shape();sh.moveTo(-.76,0);sh.lineTo(.76,0);sh.lineTo(0,.25);sh.closePath();
  const rg=new T.ExtrudeGeometry(sh,{depth:1.04,bevelEnabled:false});rg.translate(0,0,-.52);K.add(rg,K.std(0xe0503c,.7,{emissive:0x701c10}),0,.55,0,hs);
  for(const y of[.09,.34])for(const x of[-.4,0,.4])if(x||y>.2)K.box(.2,.15,.03,basic(0xffd870),x,y,.46,hs);
  K.box(.18,.26,.03,basic(0x7a4a2c),0,0,.46,hs);
  K.box(1.7,.09,1.2,K.std(0x8a6038,.8,{emissive:0x2a1808}),0,-.07,0,hs);
  const e8=ruler(.8,2.15,0xffe060,.07,.4);
  const wl=K.box(2400,1.4,1,basic(0x9fe4ff),0,-.7,Z0,W);
  const crown=K.add(new T.CylinderGeometry(1.3,1,1,64,1,true),basic(0xcfeaff,{transparent:true,opacity:.6,depthWrite:false,side:T.DoubleSide}),0,0,0,W);
  const gl=K.grp(0,0,0,W),wm=K.std(0xffffff,.7,{emissive:0x66707c});
  const part=(r,x,y,z,sx,sy,sz,m=wm,p=gl)=>{const q=K.add(new T.SphereGeometry(r,12,8),m,x,y,z,p);q.scale.set(sx,sy,sz);return q};
  part(.14,0,.22,0,1.5,1,.9);part(.085,.19,.36,0,1,1,1);part(.04,.29,.35,0,1.8,.7,.7,basic(0xffa020));part(.016,.23,.39,.075,1,1,1,basic(0x111111));part(.07,-.23,.24,0,1.8,.4,.8,K.std(0x8a96a4,.8));
  for(const z of[-.05,.05])K.cyl(.012,.012,.12,0xffa020,0,0,z,gl,6);
  const wings=[-1,1].map(s=>{const g=K.grp(0,.27,s*.09,gl);K.box(.22,.025,.36,K.std(0xaab6c4,.7,{emissive:0x3a4450}),0,0,s*.18,g);return{g,s}});

  const cam=[[L(1)-.35,0,80,780,0,110,0],[L(1)+4,-40,120,630,-30,95,0],[X(1),30,130,660,-25,100,0],[L(2)+1.6,0,150,750,0,170,0],[L(2)+5.5,-270,190,640,0,170,0],[X(2),-90,300,500,0,185,0],[L(3)-.3,30,170,700,0,165,0],[L(3)+2,15,360,590,0,15,0],[L(4),10,340,550,0,0,0],[X(4),-35,120,540,0,35,0],[L(5)+1.8,0,1,710,-30,-185,0],[L(5)+3.2,10,1,680,-25,-180,0],[L(5)+5.6,30,-2,135,9,-18,0],[X(5)+.3,-5,0,125,7,-17,0],[L(6)+1.6,0,14,150,-14,-6,0],[L(6)+4.4,12,0,82,0,-18,0],[X(6)+.6,18,1,90,0,-19,0],[L(7)+.5,4,2.3,12,.9,0,0],[L(7)+4,2.6,1.8,8.6,1,.1,0],[DUR,-1.8,1.6,8,.8,.15,0]];
  const ui=(id,s,x,y,z,a)=>K.lab(id,s,x,y,z,a);
  return t=>{const map=t<L(1)-.05;M.visible=map;W.visible=!map;K.hud('','',0);K.note('',0);
    if(map){const k=sm(L(0)+.8,L(1)-.6,t);K.cam([mix(-4,D[0]+1,k),mix(82,20,k),mix(62,D[2]+21,k)],[mix(0,D[0],k),0,mix(2,D[2]+3,k)],44);K.env('night','night',0,300,900,60);
      dots.forEach((d,i)=>{const s=back(L(0)+1+i*.24,L(0)+1.35+i*.24,t);d.visible=s>.01;d.scale.setScalar(Math.max(.01,s))});
      const on=sm(L(0)+4,L(0)+4.6,t);dg.material.opacity=on*(.75+.25*Math.sin(t*6));dg.scale.setScalar(9+2*Math.sin(t*5));dp.visible=on>.01;dp.scale.y=Math.max(.01,back(L(0)+4,L(0)+4.8,t));dp.position.y=D[1]+4.5*dp.scale.y}
    else{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),44);K.env('night','night',0,900,4200,300,0,0,0)}
    ui('u','울릉도',U[0]-2.4,U[1],U[2]+.5,map?sm(L(0)+.3,L(0)+.7,t):0);ui('d','제일 깊은 곳',D[0],D[1]+5,D[2],map?sm(L(0)+4.4,L(0)+4.9,t):0);
    surf.opacity=t<L(5)?.98:mix(mix(.98,.34,sm(L(5),L(5)+1.6,t)),.56,sm(X(6),L(7),t));
    wl.visible=t>L(5)+.8&&t<L(5)+4;
    const cu=(t-L(3)-.45)/2.2,cv=cu>0&&cu<1;crown.visible=cv;if(cv){const hh=Math.max(1,95*Math.sin(cu*3.14));crown.scale.set(120+cu*55,hh,120+cu*55);crown.position.y=hh/2;crown.material.opacity=.65*(1-cu*.6)}
    rip.offset.set(t*.012,t*.02);
    // 산: 매달려 들어오고, 풍덩
    const inX=mix(480,0,sm(L(1)-.05,L(1)+2.8,t)),k=sm(L(3)+.35,L(3)+4,t),base=mix(4,B,k),hang=t<L(3)+.3;
    const sway=hang?2.5*Math.sin(t*1.3):0;mt.position.set((hang?inX:0)+sway,base,0);ring.visible=t<L(3)+1;
    cr.position.x=inX+520*sm(X(4),L(5)+1,t);cr.visible=t<L(5)+1.2;
    const rel=sm(L(3)+.25,L(3)+1.4,t);cab.forEach(q=>{const ex=mix(q.x+sway,q.x*.15,rel),ey=mix(154,300,rel);link(q.m,[0,358,0],[ex,ey,q.z*(1-rel*.85)])});
    // 2,744m 자
    const g1=sm(L(1)+3.2,L(1)+5.4,t);r1.visible=g1>.01&&t<L(2)+1.3;r1.position.set(-205+inX,4,0);r1.scale.y=Math.max(.01,g1);
    const a1=1-sm(L(2)+.7,L(2)+1.2,t);ui('s0','바닷물 높이',-205,6,0,a1*sm(L(1)+3.2,L(1)+3.6,t)*(1-sm(L(2)+1,L(2)+1.6,t)));ui('s1','2,744m',-205,4+274.4*g1,0,a1*sm(L(1)+5.2,L(1)+5.6,t));
    // 2,985m, 241m
    const g2=sm(L(5)+1,L(5)+2.6,t),v2=t>L(5)+1&&t<L(5)+4.2;r2.visible=v2;r2.position.y=B;r2.scale.y=Math.max(.01,g2);ui('dp','깊이 2,985m',-235,-120,0,v2?sm(L(5)+1.3,L(5)+1.6,t):0);
    const g3=sm(L(5)+4.8,L(5)+6,t),v3=g3>.01&&t<L(6)+.3;r3.visible=v3;r3.position.y=-24.1;r3.scale.y=Math.max(.01,g3);dash.forEach((d,i)=>d.visible=v3&&i/12<g3*1.5);ui('g','물 241m',24,-10,0,v3?sm(L(5)+5.6,L(5)+6,t):0);
    // 물보라
    const t0=L(3)+.45;dr.forEach((p,i)=>{const u=t-t0-p.d-(i%3==2?2.7:0),y=p.v*u-75*u*u,small=i%3==2,r=(small?p.r*.25:p.r)+p.o*u,vis=u>0&&y>0;o.position.set(Math.cos(p.a)*r,small?y*.55:y,Math.sin(p.a)*r);const ds=vis?p.s*(small?.8:1.6):.001;o.rotation.set(0,0,0);o.scale.set(ds*.7,ds*2.2,ds*.7);o.updateMatrix();drops.setMatrixAt(i,o.matrix)});drops.instanceMatrix.needsUpdate=true;
    rings.forEach((m,i)=>{const u=t-t0-i*.75,vis=u>0&&u<4.5&&t<L(5);m.visible=vis;if(vis){m.scale.setScalar(40+u*75);m.material.opacity=.8*(1-u/4.5)}});
    const calm=t>L(3)+3&&t<L(5)+.5;bub.forEach((q,i)=>{const u=(t*.55+q.p)%1,s=calm?q.s*Math.sin(u*3.14):.001;o.rotation.set(0,0,0);o.position.set(q.x,.5,q.z);o.scale.set(Math.max(.001,s),Math.max(.001,s*.7),Math.max(.001,s));o.updateMatrix();bubs.setMatrixAt(i,o.matrix)});bubs.instanceMatrix.needsUpdate=true;
    // 물고기 떼
    fd.forEach((f,i)=>{const cx=[-150,120,45][f.c],cy=[-150,-90,-45][f.c],a=t*.25*(f.c==1?-1:1)+f.a*.5+f.c*2;o.position.set(cx+Math.cos(a)*(45+f.r),cy+f.y+Math.sin(t*2+i),Math.sin(a)*(45+f.r)+(f.c==2?40:100));o.rotation.set(0,-a+(f.c==1?1.57:-1.57),0);o.scale.setScalar(t<L(7)-1&&!(f.c==2&&t>L(5)+3)?f.s:.001);o.updateMatrix();fish.setMatrixAt(i,o.matrix)});fish.instanceMatrix.needsUpdate=true;
    // 63빌딩 날아와 톡
    const f1=sm(L(6)+.3,L(6)+2.8,t),f2=sm(L(6)+2.8,L(6)+4.1,t),u=t-L(6)-4.1,hop=u>0&&u<.7?Math.abs(Math.sin(u*9))*2.2*(1-u/.7):0;
    b.visible=t>L(6)+.2;b.position.set(mix(-75,0,f1),mix(mix(10,5,f1),-24.1,f2)+Math.sin(f1*3.14)*7+hop,mix(20,0,f1));b.rotation.z=-.25*(1-f1);
    ui('b','63빌딩',b.position.x,b.position.y+27,0,sm(L(6)+1,L(6)+1.4,t)*(1-sm(L(6)+4,L(6)+4.6,t)));
    // 빼꼼, 이층집, 갈매기
    const hk=back(L(7)+4.6,L(7)+5.4,t);hs.visible=hk>.01;hs.scale.setScalar(Math.max(.01,hk));hs.position.y=.012*Math.sin(t*1.7);
    const ek=sm(L(7)+3,L(7)+3.8,t);e8.visible=ek>.01;e8.scale.y=Math.max(.01,ek);
    foam.visible=t>L(7);foam.material.opacity=.6+.2*Math.sin(t*2.3);
    ui('n','63빌딩 옥상',-.9,1.75,0,sm(L(7)+2.2,L(7)+2.4,t));ui('r','8m',2.15,1,0,sm(L(7)+3.2,L(7)+3.6,t));ui('h','이층집',3.8,1.35,.2,sm(L(7)+5.2,L(7)+5.6,t));
    const gk=sm(L(7)+5.4,L(7)+7.6,t);gl.visible=t>L(7)+5.4;gl.scale.setScalar(1.35);gl.position.set(mix(-6,-.3,gk),mix(3.2,.8,gk)+Math.sin(gk*3.14)*.7,mix(-1,.3,gk));
    wings.forEach(w=>{w.g.rotation.x=w.s*(gk<1?Math.sin(t*13)*.7:-.05);w.g.scale.z=gk<1?1:.3});
    K.ask(['꼭대기까지 잠긴다','물 높이에 딱 맞는다','뾰족 나온다'],sm(L(2)+1.8,L(2)+2.4,t)*(1-sm(L(5)-.6,L(5)-.1,t)),t>L(4)+2.3?0:-1);
    K.timer(clamp(1-(t-X(2))/3.4,0,1),t>X(2)&&t<L(3)?1:0)}}
export const cues=(L,X,DUR)=>[[0,'wind',.05,DUR,420,.8,1],...[...Array(6)].map((_,i)=>[L(0)+1+i*.48,'pop',.12,360+i*45]),[L(0)+4.2,'bell',.18,660,1.4],
  [L(1),'whoosh',.18,1.6,200,700],[L(1)+2.8,'clang',.14],[L(1)+5.3,'bell',.12,780,.8],[L(2)+2,'pop',.18,420],
  ...[0,1,2].map(i=>[X(2)+.2+i,'tick',.22]),[L(3)+.25,'clang',.2],[L(3)+.5,'thud',.55,55,1.2],[L(3)+.55,'whoosh',.45,2,150,1400],[L(3)+3.2,'thud',.3,70,.8],[L(3)+3.4,'drip',.2,500],
  [L(4)+.3,'drip',.18,800],[L(4)+2.3,'bell',.3,880,1.4],[L(5)+.3,'whoosh',.2,1.8,100,500],[L(5)+4.8,'rise',.12,1.2,300,800],
  [L(6)+.4,'whoosh',.25,2,300,900],[L(6)+4.1,'thud',.35,90,.5],[L(6)+4.15,'pop',.2,300],[L(7)+.4,'bell',.18,990,1],[L(7)+3,'tick',.2],[L(7)+4.6,'pop',.28,520],[L(7)+7.5,'pop',.2,900],[L(7)+7.8,'drip',.15,1100]];
