import {sm,mix,path,back,clamp} from './lib.js';
export default function(K,L,X,DUR){const {T,R,S,C}=K;
  K.ground(700,['#6b5a58','#76635c','#5f5258'],50,'#6b5a58');K.hills(22,170,240,20,50,0x3d4568);
  const glow=(c,e=.45,r=.6)=>K.std(c,r,{emissive:c,emissiveIntensity:e});
  // 마당과 세 길
  K.box(96,.3,30,glow(0xd9b98a,.25,.9),2,-.22,0);
  [[7,0xc9704a],[0,0x4f8fbf],[-7,0x6a9c62]].forEach(([z,c])=>{K.box(80,.1,5,glow(c,.3),3,.02,z);for(let x=-20;x<30;x+=10)K.box(.2,.04,5,0xfff4dd,x,.12,z)});
  K.box(.8,.06,20,glow(0xffffff,.6),-25.5,.12,0);
  for(let i=0;i<20;i++)K.box(.8,.07,1,glow(i%2?0xffffff:0x222222,.3),30,.12,-9.5+i);
  for(let i=0;i<13;i++){const x=-60+i*10+R()*3;K.house({w:7,d:6,h:4+R()*2,rh:2.5,wall:0xf0dfc0,roof:[0x49566e,0x8a4a3c][i%2],x,z:-30-R()*8}).wm.emissiveIntensity=1.3}
  K.round(22,i=>[-70+i*7,-44-R()*10,1.4+R()],[0x3f6b52,0x54785a]);
  for(const x of[-44,-22,0,22,46]){K.cyl(.18,.24,11,0x4a3a30,x,0,-16);K.glow(0xffd98a,6,x,11.2,-16,S,.8)}
  const bulbs=K.inst(new T.SphereGeometry(.28,8,6),new T.MeshBasicMaterial({color:0xffe9a8}),90,(o,c,i)=>{const u=(i%22.5)/22.5;o.position.set(-44+i,11-1.4*Math.sin(u*Math.PI),-16)});
  // 쌓여 있는 짐
  const cloth=[0xe0567a,0x3f77c9,0xe2a32a,0x3a9c74,0x9a5fc0];
  const cmap={},clothM=c=>cmap[c]||(cmap[c]=(()=>{const m=K.tex(256,256,(x,w,h)=>{x.fillStyle='#'+c.toString(16).padStart(6,'0');x.fillRect(0,0,w,h);x.fillStyle='#fff2c4';for(let i=0;i<8;i++)for(let j=0;j<8;j++){x.beginPath();x.arc(i*32+8+(j%2)*16,j*32+16,4,0,7);x.fill()}x.fillRect(0,h*.3,w,7);x.fillRect(0,h*.66,w,7)});return new T.MeshStandardMaterial({map:m,roughness:.85,emissive:0xffffff,emissiveMap:m,emissiveIntensity:.3,side:T.DoubleSide})})());
  const bg0=new T.SphereGeometry(1,24,16),bp=bg0.attributes.position,sq_=v=>Math.sign(v)*Math.pow(Math.abs(v),.55);
  for(let i=0;i<bp.count;i++){const x=sq_(bp.getX(i)),y=bp.getY(i),z=sq_(bp.getZ(i));bp.setXYZ(i,x*1.2,.5+(y>0?y*.75+.35*y*(1-Math.max(Math.abs(x),Math.abs(z))):y*.5),z*1.1)}bg0.computeVertexNormals();
  const folds=[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(a*.98,.55,b*.9),new T.Vector3(a*.78,1.75,b*.72),new T.Vector3(0,1.62,0)),12,.085,6));
  const bundle=(c,s,par)=>{const g=K.grp(0,0,0,par),m=clothM(c);K.add(bg0,m,0,0,0,g);folds.forEach(f=>K.add(f,glow(0xfff2c4,.3),0,0,0,g));for(const q of[-1,1]){const e=K.add(new T.SphereGeometry(1,12,8),m,q*.7,2.05,0,g);e.scale.set(.75,.16,.36);e.rotation.z=q*.5}K.add(new T.SphereGeometry(.32,12,8),m,0,1.75,0,g);g.scale.setScalar(s);return g};
  const deco=[...Array(14)].map((_,i)=>{const b=bundle(cloth[i%5],1.1+R()*.5);b.position.set(-12+i*3.3+R(),0,-14-R()*1.5);return b});
  // 보신각 종
  const bg=K.grp(-37,0,7);K.box(9,.8,9,0x9a9490,0,0,0,bg);for(const x of[-3.3,3.3])for(const z of[-3.3,3.3])K.cyl(.35,.35,6.4,glow(0xb8432f,.25),x,.8,z,bg);
  const roof=K.add(new T.ConeGeometry(7,2.8,4),K.std(0x34405a,.8),0,8.6,0,bg);roof.rotation.y=Math.PI/4;K.box(8,.4,8,glow(0x2f8a6a,.3),0,7,0,bg);
  const bell=K.grp(0,7,0,bg);K.add(new T.LatheGeometry([[0,0],[1,-.1],[1.6,-1.2],[1.8,-3.4],[2.1,-4.2],[1.9,-4.3]].map(p=>new T.Vector2(...p)),24),K.std(0x6f9478,.4,{metalness:.5,emissive:0x2c4636,side:T.DoubleSide}),0,0,0,bell);
  const log=K.add(new T.CylinderGeometry(.45,.45,4,12),glow(0x9a6a3a,.3),4.2,3.6,0,bg);log.rotation.z=Math.PI/2;
  const gold=()=>new T.MeshBasicMaterial({color:0xffd04a,transparent:true,depthWrite:false});
  const waves=[0,1,2,3].map(()=>{const m=K.add(new T.TorusGeometry(1,.035,8,48),gold(),-37,4,7);return m});
  // 금빛 고리
  const ring=K.grp(-29,0,7);const rb=K.grp(0,3.3,0,ring);const gm=glow(0xffc62e,.8,.3);
  K.add(new T.TorusGeometry(1.8,.34,14,40),gm,0,0,0,rb);K.add(new T.TorusGeometry(1,.2,12,32),gm,0,0,0,rb);K.add(new T.SphereGeometry(.4,16,12),gm,0,0,0,rb);K.glow(0xffd34a,7,0,0,0,rb,.55);
  const legs=(par,h,dx,c)=>[-1,1].map(q=>{const p=K.grp(q*dx,h,0,par);K.cyl(.2,.2,h,c,0,-h,0,p);K.box(1,.4,.9,glow(0xd8452f,.3),.2,-h,0,p);return p});
  const rl=legs(ring,1.6,.6,0xd99a20);
  const trail=[1,2,3,4].map(()=>K.add(new T.TorusGeometry(1.5,.12,8,32),gold(),0,3.3,7));
  // 화면 그림
  const screen=(w,h,f)=>new T.MeshBasicMaterial({map:K.tex(w,h,f)});
  const ball=(x,a,b,r)=>{x.fillStyle='#fff';x.beginPath();x.arc(a,b,r,0,7);x.fill();x.fillStyle='#222';for(let i=0;i<6;i++){x.beginPath();x.arc(a+(i?Math.cos(i*1.256)*r*.62:0),b+(i?Math.sin(i*1.256)*r*.62:0),r*.2,0,7);x.fill()}};
  const soccer=(w,h,bx,by,goal)=>screen(w,h,x=>{x.fillStyle='#2f9a55';x.fillRect(0,0,w,h);x.strokeStyle='#fff';x.lineWidth=8;x.strokeRect(w*.55,h*.25,w*.38,h*.5);x.lineWidth=2;for(let i=1;i<8;i++){x.beginPath();x.moveTo(w*(.55+i*.0475),h*.25);x.lineTo(w*(.55+i*.0475),h*.75);x.stroke()}ball(x,w*bx,h*by,Math.min(w,h)*.09);if(goal){x.fillStyle='#ffe23a';x.font=`800 ${Math.min(w,h)*.3|0}px P`;x.textAlign='center';x.fillText('골!',w*.3,h*.4)}});
  const tvTex=K.tex(512,288,(x,w,h)=>{['#f4f4f4','#ffe23a','#2fd6e0','#3fc45a','#e055c0','#e8402f','#2f5fe0'].forEach((c,i)=>{x.fillStyle=c;x.fillRect(i*w/7,0,w/7+1,h*.72)});for(let i=0;i<8;i++){const v=i*34|0;x.fillStyle=`rgb(${v},${v},${v})`;x.fillRect(i*w/8,h*.72,w/8+1,h*.28)}});
  const phTex=K.tex(256,448,(x,w,h)=>{const q=x.createLinearGradient(0,0,0,h);q.addColorStop(0,'#4a7df0');q.addColorStop(1,'#b05fd0');x.fillStyle=q;x.beginPath();x.roundRect(0,0,w,h,34);x.fill();x.fillStyle='#0c0d10';x.beginPath();x.roundRect(w*.3,-20,w*.4,48,18);x.fill();for(let j=0;j<5;j++)for(let i=0;i<4;i++){x.fillStyle=['#ff6b57','#ffd23a','#4ed17a','#fff','#39c6f0','#ff8fc0'][(i+j*3)%6];x.beginPath();x.roundRect(22+i*57,55+j*63,42,42,11);x.fill()}x.fillStyle='rgba(255,255,255,.4)';x.beginPath();x.roundRect(12,372,w-24,62,20);x.fill();x.fillStyle='#fff';x.fillRect(w*.3,h-9,w*.4,5)});
  const tvM=new T.MeshBasicMaterial({map:tvTex}),phUI=new T.MeshBasicMaterial({map:phTex,transparent:true});
  const rr=(w,h,r)=>{const s=new T.Shape(),a=-w/2,b=-h/2;s.moveTo(a+r,b);s.lineTo(-a-r,b);s.quadraticCurveTo(-a,b,-a,b+r);s.lineTo(-a,-b-r);s.quadraticCurveTo(-a,-b,-a-r,-b);s.lineTo(a+r,-b);s.quadraticCurveTo(a,-b,a,-b-r);s.lineTo(a,b+r);s.quadraticCurveTo(a,b,a+r,b);return s};
  const phoneBody=(w,h,par)=>{const g=K.grp(0,0,0,par);K.add(new T.ExtrudeGeometry(rr(w,h,.7),{depth:.4,bevelEnabled:false}),glow(0xd5dae4,.3,.3),0,0,-.25,g);K.add(new T.ShapeGeometry(rr(w-.14,h-.14,.64)),new T.MeshBasicMaterial({color:0x0c0d10}),0,0,.16,g);K.add(new T.PlaneGeometry(w-.46,h-.46),phUI,0,0,.19,g);return g};
  const walker=(isTv,z)=>{const g=K.grp(-29,0,z),body=K.grp(0,0,0,g),w=isTv?7:3,cy=isTv?5.55:4.9,frame=0x1b1e26;
    if(isTv){const sv=glow(0xc3c9d4,.3,.3);K.box(3.8,.3,1.4,sv,0,2.4,0,body);K.box(.8,.8,.35,sv,0,2.65,-.05,body);K.rbox(7,4.3,.45,.1,glow(0x0e1015,.1,.4),0,3.4,0,body);K.add(new T.PlaneGeometry(6.6,3.85),tvM,0,5.6,.25,body)}
    else phoneBody(3,5,body).position.y=4.9;
    const arms=[-1,1].map(q=>{const p=K.grp(q*(w/2+.1),cy,0,body);K.cyl(.17,.17,2,frame,0,-2,0,p);K.add(new T.SphereGeometry(.35,10,8),glow(0xffffff,.3),0,-2,0,p);return p});
    return {g,body,arms,l:legs(g,2.4,isTv?1.2:.75,frame)}};
  const tv=walker(true,-7),ph=walker(false,0);
  const pose=(o,t,move,sq)=>{const s=Math.sin(t*9)*move;o.l.forEach((p,i)=>{p.position.y=2.4-1.6*sq;p.scale.y=p.position.y/2.4;p.rotation.z=(i?1:-1)*s*.45});o.body.position.y=-1.6*sq+Math.abs(s)*.25;o.arms.forEach((p,i)=>{const q=i?1:-1;p.rotation.z=q*(.35+sq*.7+sq*.5*Math.sin(t*11+i*3));p.rotation.x=-sq*(.6+.4*Math.sin(t*11+i*3))})};
  // 보자기, 접히는 조각
  const mats=[[-28.8,-7,0xe0567a],[-22.8,0,0x3f77c9]].map(([x,z,c])=>K.box(3.6,.1,3.6,clothM(c),x,.14,z));
  const tiles=(map,nx,ny,w,h)=>[...Array(nx*ny)].map((_,i)=>{const a=i%nx,b=i/nx|0,g=new T.PlaneGeometry(w/nx*.96,h/ny*.96),uv=g.attributes.uv;for(let v=0;v<4;v++)uv.setXY(v,(a+uv.getX(v))/nx,(ny-1-b+uv.getY(v))/ny);const m=K.add(g,new T.MeshBasicMaterial({map,side:T.DoubleSide}),0,0,0,S);m.userData.off=[(a-(nx-1)/2)*w/nx,((ny-1)/2-b)*h/ny];return m});
  const outs=[tiles(tvTex,4,3,5.1,2.9),tiles(phTex,3,4,2.2,3.8)];
  const packed=[bundle(0xe0567a,1.4),bundle(0x3f77c9,1.4)];
  const tower=[...Array(13)].map((_,i)=>bundle(cloth[(i+1)%5],1));
  // 받는 집과 결승선
  [[-7,0x49566e],[0,0x8a4a3c]].forEach(([z,c])=>K.house({w:5,d:5,h:4,rh:2,wall:0xf6e6c6,roof:c,x:39,z}).wm.emissiveIntensity=1.5);
  const opened=bundle(0xe0567a,1.7),sheet=K.box(4.4,.12,4.4,clothM(0xe0567a),31,.15,-.8);
  const recv=K.grp(31,0,-4);K.rbox(7.2,5.6,.5,.1,glow(0x0e1015,.1),0,3.2,-.35,recv);K.add(new T.PlaneGeometry(6.6,5),new T.MeshBasicMaterial({color:0x1c2230}),0,6,0,recv);for(const x of[-2.4,2.4])K.box(.5,3.4,.5,0x9aa0ac,x,0,-.35,recv);
  const ins=tiles(tvTex,4,3,6.6,5);
  const man=K.doll({color:0x8a6fb0,k:2.3});man.position.set(34.5,0,7);
  const flag=K.grp(37,0,8);K.cyl(.14,.14,8,0xdddddd,0,0,0,flag);const fl=K.sign('1등',3.6,2.2,'#e0332a','#fff',160);fl.position.set(1.9,0,.1);flag.add(fl);
  const conf=K.inst(new T.BoxGeometry(.35,.5,.08),new T.MeshBasicMaterial(),120,(o,c,i)=>{c.setHSL((i*.137)%1,.9,.6)});
  const cr=[...Array(120)].map(()=>[R()*14-7,R(),R()*8-4,R()]);const dm=new T.Object3D();
  // 큰 화면 둘
  const pA=soccer(256,448,.15,.75),pB=soccer(256,448,.35,.65),pC=soccer(256,448,.55,.58);
  const ballT=K.tex(128,128,x=>ball(x,64,64,62));
  const pitch=(w,h,par,px,py,pz)=>{const g=K.grp(px,py,pz,par);K.add(new T.PlaneGeometry(w,h),screen(512,512*h/w|0,(x,W,H)=>{x.fillStyle='#2f9a55';x.fillRect(0,0,W,H);x.strokeStyle='#fff';x.lineWidth=12;x.strokeRect(W*.55,H*.25,W*.4,H*.5);x.lineWidth=3;for(let i=1;i<8;i++){x.beginPath();x.moveTo(W*(.55+i*.05),H*.25);x.lineTo(W*(.55+i*.05),H*.75);x.moveTo(W*.55,H*(.25+i*.0625));x.lineTo(W*.95,H*(.25+i*.0625));x.stroke()}}),0,0,0,g);
    const b=K.add(new T.CircleGeometry(Math.min(w,h)*.1,24),new T.MeshBasicMaterial({map:ballT}),0,0,.06,g),gs=K.sign('골!',w*.36,h*.18,'#ffe23a','#c8283c',200);gs.position.set(-w*.22,h*.33,.1);g.add(gs);
    g.set=k=>{b.position.set(mix(-w*.36,w*.25,k),mix(-h*.22,0,k)+Math.sin(k*Math.PI)*h*.18,.06);b.rotation.z=-k*9;gs.visible=k>=1};return g};
  const big=K.grp(-9,0,-19);K.rbox(19,11.4,.8,.4,glow(0x39435a,.3),0,1,0,big);const bs=pitch(18,10.2,big,0,6.7,.45);
  const big2=K.grp(9,0,-19);K.rbox(7.4,12.4,.8,.6,glow(0x222a3a,.3),0,.8,0,big2);const ps=pitch(6.6,11.4,big2,0,7,.45);
  const minis=[pA,pB,pC].map((m,i)=>{const g=K.grp(16.5+i*4.3,0,-18);K.rbox(3.4,6,.5,.3,0x222a3a,0,1,0,g);K.add(new T.PlaneGeometry(3,5.4),m,0,4,.3,g);return g});
  const pl=new T.PointLight(0xffd9a0,500,80,1.6);pl.position.set(-22,14,12);S.add(pl);const pl2=new T.PointLight(0xffd9a0,500,80,1.6);pl2.position.set(24,14,12);S.add(pl2);
  // 잘라 본 집
  const H=K.grp(500,0,0);K.box(31,1,10,glow(0x8a5a38,.25),0,-.9,0,H);
  K.box(15,11,.5,glow(0xf1d9a8,.4),-7.5,0,-5,H);K.box(15,11,.5,glow(0xbcd6ee,.3),7.5,0,-5,H);
  for(const x of[-15.2,0,15.2])K.box(.6,11,9,glow(0x6a4632,.2),x,0,-.5,H);
  for(const q of[-1,1]){const r=K.box(17.6,.8,10,glow(0x3f4c6a,.25),q*7.8,13,-.5,H);r.rotation.z=-q*.24}
  K.box(9,1.6,3,0x6a4632,-8,0,-2.5,H);K.rbox(8.6,5.6,.8,.3,0x3a2a20,-8,1.6,-2.8,H);
  const num=(n,bg,fg,w,h)=>screen(w,h,x=>{x.fillStyle=bg;x.fillRect(0,0,w,h);x.fillStyle=fg;x.font=`800 ${w*.34|0}px P`;x.textAlign='center';x.textBaseline='middle';x.fillText(n,w/2,h/2)});
  const s27=K.add(new T.PlaneGeometry(7.8,4.9),num('2027','#c8283c','#ffe23a',512,320),-8,4.4,-2.2,H);
  const hb1=pitch(7.8,4.9,H,-8,4.4,-2.35),hb2=pitch(4.1,6.3,H,9,4.5,-.15);
  const gran=K.doll({color:0xc9704a,k:3});H.add(gran);gran.position.set(-12.3,.1,2.5);
  const kid=K.doll({color:0x3a9c74,k:2.4});H.add(kid);kid.position.set(4,.1,2);
  K.rbox(4.6,7,.6,.4,0x222a3a,9,1,-.5,H);const s26=K.add(new T.PlaneGeometry(4.1,6.3),num('2026','#1d2c58','#cfe0ff',256,400),9,4.5,0,H);
  const fw=K.inst(new T.SphereGeometry(.18,6,4),new T.MeshBasicMaterial(),90,(o,c,i)=>{c.setHSL([.0,.6,.85][i/30|0],1,.5)},H);
  const hl=new T.PointLight(0xffd9a0,200,50,1.6);hl.position.set(500,10,8);S.add(hl);
  // 부산 할아버지
  const G=K.grp(-500,0,0);K.box(36,1,16,glow(0xc99a58,.25),0,-.9,0,G);K.box(36,15,.5,glow(0xe8d3a6,.3),0,0,-7,G);K.box(9,6,.2,glow(0x1d3560,.6),-10,4,-6.7,G);K.glow(0xfff0c0,4,-11,8,-6.4,G,.8);
  const gp=K.grp(-4,0,0,G);K.cyl(1.3,2.3,4.2,glow(0x8d96a8,.25),0,0,0,gp,18);const head=K.grp(0,4.2,0,gp);K.add(new T.SphereGeometry(1.5,24,18),glow(0xd9a868,.3),0,1.3,0,head);K.cyl(1.9,1.9,.25,0xf4f0e6,0,2.4,0,head,20);K.cyl(1,1.15,1,0xf4f0e6,0,2.6,0,head,20);
  const arm=K.box(3.2,.6,.6,glow(0x8d96a8,.25),2,3,1.2,gp);
  const radio=(par)=>{const g=K.grp(0,0,0,par);K.rbox(3.6,2.4,1.2,.3,glow(0x8a4a28,.3),0,-1.2,0,g);const d=K.add(new T.CircleGeometry(.75,20),glow(0x3a2418,.2),-.75,0,.65,g);K.box(1.3,.5,.1,glow(0xffd66a,1),.85,.1,.62,g);K.cyl(.05,.05,2,0xdddddd,1.4,1.1,0,g);return g};
  const rad=radio(G);rad.position.set(.2,3.4,1.5);
  const gph=K.grp(.2,3.6,1.5,G);phoneBody(2.4,4.2,gph);
  const last=K.sign('꼴찌',4,2,'#3a58b8','#fff',160);G.add(last);
  const rad2=radio(G);rad2.position.set(13,3,0);K.box(4,1.8,3,0x6a4632,13,0,0,G);
  const rod=(g,a,b,r,m)=>{const A=new T.Vector3(...a),d=new T.Vector3(...b).sub(A),o=K.add(new T.CylinderGeometry(r,r,d.length(),6),m,0,0,0,g);o.position.copy(A).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())};
  const posts=[[5,9],[9,11],[13,8.5]].map(([x,y])=>{const g=K.grp(x,0,-4,G),red=glow(0xe0483a,.45),wh=glow(0xf4f4f4,.4);
    for(let j=0;j<4;j++){const y0=y*j/4,y1=y*(j+1)/4,a=1.4-j*.27,b=a-.27,m=j%2?wh:red;for(const s of[-1,1])for(const f of[-.6,.6])rod(g,[s*a,y0,a*f],[s*b,y1,b*f],.11,m);rod(g,[-a,y0,a*.6],[b,y1,b*.6],.06,m);rod(g,[a,y0,a*.6],[-b,y1,b*.6],.06,m);rod(g,[-b,y1,b*.6],[b,y1,b*.6],.08,m)}
    K.cyl(.07,.07,1.6,0xdddddd,0,y,0,g);for(const s of[-1,1]){const d=K.add(new T.CylinderGeometry(.55,.55,.2,16),wh,s*.6,y+.3,.3,g);d.rotation.set(Math.PI/2,0,-s*.6)}
    g.li=K.glow(0x8fe0ff,4,0,y+1.6,.5,g,0);g.y=y;return g});
  const hop=bundle(0xe2a32a,.8,G);
  const gl=new T.PointLight(0xffd9a0,180,50,1.6);gl.position.set(-498,10,9);S.add(gl);

  const tb=X(1)-.7,tf=L(4)+2,tvGo=X(3)-1,tvEnd=L(5)+2.6,goal=L(7)+2.6,goal2=X(7)-1.6;
  const ck=[[tb,0],[tf,.29],[tvEnd,1.3],[L(6),2],[L(7),3],[goal,3.6],[goal2,13.6],[L(8),14.5]];
  const clock=t=>{if(t<=tb)return 0;for(let i=1;i<ck.length;i++)if(t<ck[i][0])return mix(ck[i-1][1],ck[i][1],(t-ck[i-1][0])/(ck[i][0]-ck[i-1][0]));return 14.5};
  const cam=[[0,-24,9,23,-31,4,-7],[L(0)+4.5,-25,11,29,-29.5,3,-2],[L(1),-26,10,31,-29,3,1],[L(1)+2,8,19,56,5,0,0],[L(1)+3.7,9,19,56,6,0,0],[tb+.3,-25,9,31,-33,3.5,4],[L(2)+1,-19,12,35,-26,1.5,0],[X(2),-20,11,33,-27,1.5,-1],
    [L(3)+1,-20,10,29,-28,2.5,-3],[L(3)+3.8,-22,11,30,-28,2.5,-3],[L(3)+5.4,34,11,22,35,3.5,-4],[X(3),34,11,21,34.5,3.5,-4],[L(4)+1,23,8,35,29,2.5,4],[X(4),39,9,33,30,3,3],
    [L(5)+.8,13,11,35,19,2.5,-4],[L(5)+3.2,27,11,21,27,4,-7],[X(5),31,11,20,28,4,-7],[L(6)+1.6,-12,10,30,-25,4,0],[X(6),-15,13,37,-25,6,0],[L(7)+1.2,-2,10,17,-1,5,-19],[L(7)+6,0,10,18,0,5,-19],[X(7),4,11,22,5,4.5,-19],[L(8),4,11,22,5,4.5,-19]];
  return t=>{
    const s8=L(8)-.3,s9=L(9)-.5;let c,cx=0;
    if(t<s8){c=path(cam,t)}else if(t<s9){const k=sm(s8,s9,t);cx=500;c=[mix(497,502,k),mix(9,8,k),mix(31,28,k),500,4,0]}
    else{const k=sm(L(9)+3.8,L(9)+5.6,t);cx=-500;c=[mix(-503,-494,k),8,mix(20,30,k),mix(-501.5,-495,k),3.8,0]}
    deco.forEach(b=>b.visible=t<L(7));bulbs.visible=t<L(7);
    K.cam(c.slice(0,3),c.slice(3,6),43);K.env(cx?'night':'dusk',cx?'night':'dusk',0,90,420,cx?30:55,cx,0,0);
    // 종
    const hit=clamp((t-tb+.6)/.6,0,1);log.position.x=t<tb?mix(4.2,5.6,sm(tb-1.4,tb-.6,t))-hit*3.4:mix(2.2,4.2,sm(tb,tb+.8,t));
    bell.rotation.z=t>tb?.09*Math.sin((t-tb)*6)*Math.exp(-(t-tb)*.6):0;
    waves.forEach((w,i)=>{const u=(t-tb-i*.45)/2.6;w.visible=u>0&&u<1;w.scale.setScalar(1+clamp(u,0,1)*16);w.material.opacity=.8*(1-clamp(u,0,1))});
    // 고리
    const rk=clamp((t-tb)/(tf-tb),0,1),after=sm(tf,tf+1.2,t),rx=mix(-29,30,rk)+after*1.6,run=t>tb&&t<tf+1?1:0,pop=back(L(1),L(1)+.7,t);
    ring.visible=pop>.01;ring.scale.setScalar(Math.max(.01,pop));ring.position.x=rx;rb.position.y=3.5+(run?Math.abs(Math.sin(t*9))*.5:.15*Math.sin(t*3));rl.forEach((p,i)=>p.rotation.z=run*(i?1:-1)*Math.sin(t*9)*.7);
    trail.forEach((m,i)=>{m.visible=run>0&&rx-(i+1)*1.6>-29;m.position.set(rx-(i+1)*1.6,rb.position.y,7);m.scale.setScalar(1-i*.14);m.material.opacity=.55-i*.12});
    // 선수들
    const inA=sm(L(0)+.1,L(0)+4.6,t),inB=sm(L(0)+1.2,L(0)+5.8,t);
    const sq=sm(L(2),L(2)+1,t),tsq=sq*(1-sm(tvGo-.7,tvGo,t)),go=sm(tvGo,tvEnd,t);
    const tx=t<tvGo?-33.5:mix(-33.5,28,go);tv.g.position.x=tx;tv.g.position.z=mix(-19,-7,inA);pose(tv,t,(t<L(0)+4.6||(t>tvGo&&t<tvEnd))?1:0,tsq);
    ph.g.position.x=-27;ph.g.position.z=mix(-17,0,inB);pose(ph,t,(t>L(0)+1.2&&t<L(0)+5.8)?1:0,sq*(.8+.1*Math.sin(t*3)));
    mats.forEach((m,i)=>{const k=sm(L(2)+1+i*.4,L(2)+2.2+i*.4,t);m.visible=k>.01;m.scale.set(Math.max(.01,k),1,Math.max(.01,k))});
    const pk=back(L(3)+.1,L(3)+.6,t);
    outs.forEach((set,j)=>{const F=j?[-23.8,6,1]:[-29.3,8,-5],E=j?[-22.8,1,0]:[-28.8,1,-7];set.forEach((m,i)=>{const a=L(3)+1.1+i*.1,u=sm(a,a+.8,t),o=m.userData.off;m.visible=t>L(3)+.1&&u<1;m.position.set(mix(F[0]+o[0]*pk,E[0],u),mix(F[1]+o[1]*pk,E[1],u)+Math.sin(u*Math.PI)*2,mix(F[2],E[2],u));m.rotation.set(-u*1.5,u*4,0);m.scale.setScalar(Math.max(.01,1-u*.7))})});
    const fill=sm(L(3)+2.7,L(3)+3.5,t);if(fill>.6)mats.forEach(m=>m.visible=false);
    packed.forEach((b,i)=>{b.visible=fill>.01;b.scale.setScalar(Math.max(.01,fill*1.4));b.position.set(i?-22.8:-28.8,0,i?0:-7)});
    if(t>tvGo-.8){const u=sm(tvGo-.8,tvGo,t);packed[0].position.set(mix(-28.8,tx,u),mix(0,7.7,u)+(t<tvEnd?Math.abs(Math.sin(t*9))*.3*u:0),-7)}
    tower.forEach((b,i)=>{const a=i<3?L(3)+4.6+i*.9:L(6)+.3+(i-3)*.55,k=sm(a,a+.45,t);b.visible=t>a;b.position.set(-22.8+Math.sin(i*2.1)*.15+Math.sin(t*2)*.012*i*i*.3,1.7+i*1.05+(1-k)*3,0)});
    // 받는 집
    const d0=L(3)+4,fly=sm(d0,d0+1.1,t),op=sm(d0+1.3,d0+1.8,t),rv=1-sm(L(4)+.6,L(4)+1.1,t);
    opened.visible=t>d0&&op<.95;opened.position.set(mix(17,31,fly),Math.sin(fly*Math.PI)*7,mix(-3,-.8,fly));opened.scale.setScalar(1.7*Math.max(.01,1-op));
    sheet.visible=op>.01&&rv>.01;sheet.scale.set(Math.max(.01,op),1,Math.max(.01,op));
    recv.visible=t>L(3)+3.8&&rv>.01;recv.scale.setScalar(Math.max(.01,rv));
    ins.forEach((m,i)=>{const a=d0+1.7+i*.06,u=sm(a,a+.7,t),o=m.userData.off;m.visible=t>a&&rv>.6;m.position.set(mix(31,31+o[0],u),mix(1,6+o[1],u)+Math.sin(u*Math.PI)*2,mix(-.8,-3.7,u));m.rotation.set((1-u)*1.5,(1-u)*4,0);m.scale.setScalar(.25+.75*u)});
    man.position.y=t>tf&&t<tf+3?Math.abs(Math.sin((t-tf)*7))*1.2:0;
    const fk=back(tf,tf+.8,t);flag.visible=fk>.01;flag.scale.set(1,Math.max(.01,fk),1);fl.position.y=mix(2,6.8,sm(tf+.2,tf+1.5,t));fl.rotation.y=.15*Math.sin(t*5);
    cr.forEach((a,i)=>{const t0=i<60?tf:goal,u=(t-t0)/3-a[1]*.3,on=u>0&&u<1;const bx=i<60?31:-9,bz=i<60?6:-17;dm.position.set(bx+a[0]*(i<60?1:1.5),(i<60?12:15)-u*12,bz+a[2]*.5);dm.rotation.set(t*4+a[3]*6,t*3+i,0);dm.scale.setScalar(on?1:.001);dm.updateMatrix();conf.setMatrixAt(i,dm.matrix)});conf.instanceMatrix.needsUpdate=true;
    // 큰 화면
    [[big,L(7)],[big2,L(7)+.3]].forEach(([g,a])=>{const k=back(a,a+.8,t);g.visible=k>.01;g.scale.setScalar(Math.max(.01,k))});
    const s0=L(7)+.6;bs.set(clamp((t-s0)/(goal-s0),0,1));ps.set(Math.pow(clamp((t-s0)/(goal2-s0),0,1),1.6));
    minis.forEach((g,i)=>{const a=X(7)-2.8+i*.35,k=back(a,a+.5,t);g.visible=k>.01;g.scale.setScalar(Math.max(.01,k))});
    // 집
    const ny=L(8)+1.5,nk=back(ny,ny+.5,t);s27.visible=s26.visible=t>ny;s27.scale.setScalar(Math.max(.01,nk));s26.scale.setScalar(Math.max(.01,nk));
    hb1.visible=hb2.visible=t<ny+.5;hb1.set(1);hb2.set(mix(.3,.8,sm(s8,ny+.5,t)));
    gran.position.y=.1+(t>ny&&t<ny+3?Math.abs(Math.sin(t*7))*.8:0);kid.rotation.z=.12*sm(L(8)+3.5,L(8)+4.2,t)*Math.sin(t*3);
    for(let i=0;i<90;i++){const g=i/30|0,u=((t-ny-g*.5)/1.8%1+1)%1,a=i*2.4,r=Math.sqrt((i%30)/30)*3.6*Math.sqrt(u);dm.position.set(-12.5+g*4.3+Math.cos(a)*r,8.6+Math.sin(a)*r*.7-u*u,-4.4);dm.rotation.set(0,0,0);dm.scale.setScalar(t>ny+g*.5?2.2*(1-u)+.01:.001);dm.updateMatrix();fw.setMatrixAt(i,dm.matrix)}fw.instanceMatrix.needsUpdate=true;
    // 할아버지
    const sw=L(9)+1.3,a1=1-sm(sw-.3,sw,t),a2=back(sw,sw+.6,t);
    rad.visible=a1>.01;rad.scale.setScalar(Math.max(.01,a1));gph.visible=a2>.01;gph.scale.setScalar(Math.max(.01,a2));
    head.rotation.z=.38*back(sw+.7,sw+1.4,t)+.04*Math.sin(t*2);
    K.lab('tw','중계탑',-491,14,-4,sm(L(9)+4.6,L(9)+5,t));
    const lk=back(L(9)+2.6,L(9)+3.2,t);last.visible=lk>.01;last.scale.setScalar(1.4*Math.max(.01,lk));last.position.set(-.3,7.8,0);
    const h0=L(9)+4.6,hu=clamp((t-h0)/.9,0,3.999),seg=hu|0,f=hu-seg,P=[[1,7],[5,10],[9,12],[13,9.5],[13,4.2]];
    hop.visible=t>h0;hop.position.set(mix(P[seg][0],P[seg+1][0],f),mix(P[seg][1],P[seg+1][1],f)+Math.sin(f*Math.PI)*2,mix(-3,seg==3?0:-3,f));
    posts.forEach((g,i)=>{const k=back(L(9)+4+i*.2,L(9)+4.5+i*.2,t);g.visible=k>.01;g.scale.setScalar(Math.max(.01,k));g.li.material.opacity=hu>i+.9?.9:0});
    const rk2=back(L(9)+4,L(9)+4.6,t);rad2.visible=rk2>.01;rad2.scale.setScalar(Math.max(.01,rk2));
    // 글
    if(t<s8&&t>L(1))K.hud(clock(t)<10?clock(t).toFixed(2)+'초':clock(t).toFixed(1)+'초','초시계',1);else K.hud('','',0);K.note('',0);
    const win=(a,b)=>sm(a,a+.4,t)*(1-sm(b-.4,b,t));
    const nm=Math.max(win(2.3,L(1)+1.2),win(tb+.4,L(3)+4.4));
    K.lab('tv','디지털 텔레비전',tx-2,11.8-1.6*tsq,tv.g.position.z,nm);
    K.lab('ph','휴대폰',-27,8.3-1.6*sq,ph.g.position.z,nm);
    K.lab('m','100m',34.5,6.5,7,win(L(1)+2,L(1)+3.8));
    K.lab('r','1초쯤 늦게',30,10,-7,win(tvEnd,X(5)+.5));
    K.lab('w','10초쯤 늦게',9,14.5,-19,win(goal2,L(8)-.3));
    K.lab('y','보는 곳마다 달라요',21,9,-18,win(X(7)-1.4,L(8)-.3));
  }}
export const cues=(L,X,DUR)=>{const tb=X(1)-.7,tf=L(4)+2;return [
  ...[...Array(10)].map((_,i)=>[L(0)+.3+i*.5,'thud',.12,110,.2]),[tb,'bell',.5,180,3],[tb+.2,'whoosh',.15,1,300,1200],
  [L(2)+1.1,'flap',.2],[L(2)+1.6,'flap',.2],...[...Array(8)].map((_,i)=>[L(3)+.4+i*.45,'pop',.14,360+i*40]),
  [L(3)+5.5,'thud',.25,90,.3],[L(3)+6,'whoosh',.14,.8,400,1600],[tf,'bell',.25,880,1],[tf+.3,'coin',.2],
  [L(5)+2.6,'thud',.3,80,.4],...[...Array(10)].map((_,i)=>[L(6)+.7+i*.55,'pop',.13,300+i*40]),
  [L(7)+.2,'whoosh',.2,.7,300,1000],[L(7)+2.6,'horn',.18,330,.8],...[...Array(7)].map((_,i)=>[L(7)+3+i,'tick',.18]),[X(7)-1.6,'pop',.3,520],
  [L(8)+1.5,'pop',.3,600],[L(8)+1,'thud',.2,70,.5],[L(8)+1.6,'thud',.18,80,.5],
  [L(9)+1.3,'pop',.3,700],[L(9)+2,'sad',.14],...[0,1,2,3].map(i=>[L(9)+4.6+i*.9,'beep',.12,500+i*80])]};
