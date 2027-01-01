import {sm,mix,path,back,clamp} from './lib.js';
export default function(K,L,X,DUR){const {T,R,S}=K;
  const C3=c=>new T.Color(c),V=(x,y,z)=>new T.Vector3(x,y,z);
  // 땅, 산, 나무, 마을
  const tint=[];const season=(a,b,o={})=>{const m=K.std(a,.95,o);tint.push([m,C3(a),C3(b)]);return m};
  const speck=K.tex(256,256,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<900;i++){x.fillStyle=R()<.5?'#dfe4e2':'#f1f3ee';x.beginPath();x.arc(R()*w,R()*h,1+R()*4,0,7);x.fill()}},30,30);
  const gr=K.add(new T.CircleGeometry(900,64),season(0xdfe6ea,0x86b84e,{map:speck}),0,0,0);gr.rotation.x=-Math.PI/2;gr.receiveShadow=true;
  const mtm=season(0x8796a8,0x4f8a55),cap=season(0xf4f8fc,0x6ba45c);
  for(let i=0;i<17;i++){const x=-320+i*40+R()*20,z=-190-R()*90,h=35+R()*45;K.add(new T.ConeGeometry(h*1.1,h,7),mtm,x,h/2-2,z);K.add(new T.ConeGeometry(h*.36,h*.33,7),cap,x,h-2-h*.163,z)}
  const pm=season(0x46665a,0x2f7a3c),trunk=K.std(0x6b4c36,.9);
  for(let i=0;i<70;i++){const x=(i%2?1:-1)*(27+R()*90),z=-18-R()*80,h=5+R()*5;K.cyl(.25,.35,h*.3,trunk,x,0,z,S,6);K.add(new T.ConeGeometry(h*.28,h*.8,8),pm,x,h*.65,z)}
  const leaf=season(0xf2f6fa,0x55a63c),crowns=[];
  [[-24,-8],[25,-10],[-34,6],[34,3],[-19,-22],[18,-24]].forEach(([x,z])=>{K.cyl(.3,.55,4,trunk,x,0,z,S,7);crowns.push(K.add(new T.IcosahedronGeometry(2.8,1),leaf,x,5.6,z))});
  [[-44,-20],[-52,-2],[-38,-38],[44,-18],[55,-34],[40,-42],[-14,-52],[10,-58],[50,4],[-58,-40]].forEach(([x,z],i)=>K.house({w:8,d:5.5,h:3,rh:2.2,wall:0xe8dcc0,roof:i%3?0x4a5260:0xb08a4a,x,z,ry:(R()-.5)*.8}));
  K.jars(8,i=>[-30+(i%4)*2,-2+(i/4|0)*2.2,1]);
  K.clouds(12,200,60,20,18,.7);
  // 돌방 (가운데에 그대로 있고 언덕이 열리며 드러난다)
  const FY=2.4,RD=3.6;
  const stone=K.std(0xc4b59a,.85,{emissive:0x5a3d1c,emissiveIntensity:.45}),stone2=K.std(0xa99a82,.9,{emissive:0x3a2712,emissiveIntensity:.4}),arch=K.std(0xe6d5b0,.8,{emissive:0x7a5320,emissiveIntensity:.45});
  for(let j=0;j<3;j++)for(let i=0;i<8;i++)K.rbox(1.74,.76,6.8,.08,(i+j)%2?stone:stone2,-6.2+i*1.77,j*.8,0);
  for(let j=0;j<6;j++){const a=(j+.5)/6*Math.PI/2;for(let i=0;i<9;i++){const b=K.box(1.5,.94,.35,(i+j)%2?stone:stone2,0,0,0);b.position.set(-6.2+i*1.55+(j%2?.2:-.1),FY+Math.sin(a)*(RD+.15),-Math.cos(a)*(RD+.15));b.rotation.x=a}}
  for(let i=0;i<5;i++){const m=K.add(new T.TorusGeometry(RD-.1,.27,8,36,Math.PI*.6),arch,-6+i*3,FY,0);m.rotation.y=Math.PI/2}
  for(const s of[-1,1]){const m=K.add(new T.CircleGeometry(RD+.2,32,0,Math.PI),K.std(0x9c8a6e,.9,{side:T.DoubleSide,emissive:0x4a3014,emissiveIntensity:.5}),s*7,FY,0);m.rotation.y=Math.PI/2}
  const lights=[-4.5,0,4.5].map(x=>{const l=new T.PointLight(0xffc478,0,14,1.5);l.position.set(x,FY+2.7,1.2);S.add(l);return l});
  const lamps=[-4.5,-1.5,1.5,4.5].map(x=>K.glow(0xffc060,2.6,x,FY+2.9,-1.8,S,0));
  // 둥근 언덕 반쪽 둘
  const snowT=K.tex(512,256,(x,w,h)=>{x.clearRect(0,0,w,h);for(let i=0;i<520;i++){const py=Math.pow(R(),1.4)*h;x.fillStyle='rgba(250,253,255,'+(.55+R()*.4)+')';x.beginPath();x.ellipse(R()*w,py,5+R()*17,3+R()*8,0,0,7);x.fill()}});
  const grass=season(0x99a06a,0x58aa3a),snowM=new T.MeshStandardMaterial({map:snowT,transparent:true,depthWrite:false,roughness:.8,emissive:0x333a44});
  const soilT=K.tex(512,256,(x,w,h)=>{['#6f9444','#8a5f3a','#b98a4e','#a67a48','#8f8a84','#7b6a56'].forEach((c,i)=>{x.fillStyle=c;x.fillRect(0,[0,14,60,110,150,200][i],w,h)});for(let i=0;i<500;i++){x.fillStyle=R()<.5?'#6a4a30':'#d0ab72';x.beginPath();x.arc(R()*w,20+R()*h,1+R()*4,0,7);x.fill()}},1/20,1/9.5);soilT.offset.set(.5,0);
  const soilM=K.std(0xffffff,.95,{map:soilT,side:T.DoubleSide,emissive:0x2a1a0c});
  const face=new T.Shape();face.moveTo(-10,0);for(let i=0;i<=32;i++){const a=Math.PI*(1-i/32);face.lineTo(10*Math.cos(a),9.5*Math.sin(a))}
  const ring=new T.Shape();ring.absarc(0,FY,RD+.75,0,Math.PI,false);ring.absarc(0,FY,RD+.15,Math.PI,0,true);
  const warm=new T.MeshBasicMaterial({map:K.tex(128,256,(x,w,h)=>{const q=x.createLinearGradient(0,0,0,h);q.addColorStop(0,'#5a3418');q.addColorStop(.45,'#ffcf78');q.addColorStop(1,'#c98a48');x.fillStyle=q;x.fillRect(0,0,w,h);for(let i=0;i<7;i++){const y=h-i*i*1.2-i*18;x.fillStyle='#7a5432';x.fillRect(0,y-5,w,5);x.fillStyle='#ffe3ae';x.fillRect(0,y-9,w,4)}})}),doorM=K.std(0x8d8a86,.8,{emissive:0x222222}),frameM=K.std(0xc9c2b4,.85,{emissive:0x2a251c});
  const halves=[-1,1].map(s=>{const g=K.grp(0,0,0),ps=s<0?-Math.PI/2:Math.PI/2;
    for(const [m,k] of[[grass,1],[snowM,1.008]]){const d=K.add(new T.SphereGeometry(1,40,20,ps,Math.PI,0,Math.PI/2),m,0,0,0,g);d.scale.set(13*k,9.5*k,10*k)}
    const f=K.add(new T.ShapeGeometry(face),soilM,0,0,0,g);f.rotation.y=-Math.PI/2;
    const r=K.add(new T.ShapeGeometry(ring,32),K.std(0xd8ccb0,.9,{side:T.DoubleSide,emissive:0x554020}),-s*.06,0,0,g);r.rotation.y=-Math.PI/2;
    K.inst(new T.ConeGeometry(.12,.5,4),grass,260,(o,c)=>{const x=s*R()*.98,a=R()*Math.PI*2,q=Math.sqrt(1-x*x),y=Math.abs(Math.sin(a))*q,z=Math.cos(a)*q;o.position.set(x*13,y*9.5+.1,z*10);c.setRGB(1,1,1)},g);
    // 돌문 반쪽
    K.box(.7,3.7,1.8,frameM,s*1.65,0,9.6,g);K.box(2.25,.75,2.1,frameM,s*1.12,3.6,9.6,g);K.box(2.4,.3,2.3,stone2,s*1.2,4.35,9.6,g);
    K.add(new T.PlaneGeometry(1.3,3.6),warm,s*.65,1.8,10.09,g);
    const hinge=K.grp(s*1.3,0,10.25,g);K.box(1.28,3.55,.24,doorM,-s*.65,0,0,hinge);K.add(new T.TorusGeometry(.17,.05,6,16),K.std(0x3a3430,.5),-s*1,1.7,.18,hinge);for(const y of[.7,2.8])K.box(1.1,.12,.06,0x55504a,-s*.65,y,.14,hinge);
    g.hinge=hinge;g.s=s;return g});
  const doorGlow=K.glow(0xffb850,9,0,2,11,S,0);
  for(let i=0;i<7;i++){const m=K.box(2,.14,1.1,stone2,(i%2-.5)*.6,.02,11.5+i*1.5);m.rotation.y=(R()-.5)*.25}
  // 떨어지는 눈가루와 흙
  const slide=t=>11*sm(L(1)+.7,X(1)+1.7,t)*(1-sm(L(6)+.1,L(6)+2.3,t));
  const bits=[...Array(240)].map((_,i)=>{const z=(R()*2-1)*9.3,st=L(1)+.7+R()*3.3;return{z,st,s:i%2?1:-1,y:9.5*Math.sqrt(1-z*z/100)*(.45+R()*.55),vx:R()*1.6,k:.5+R()}});
  const bq=K.inst(new T.IcosahedronGeometry(.2,0),K.std(0xffffff,.9),240,(o,c,i)=>{if(i%3)c.setRGB(.95,.97,1);else c.setRGB(.35,.22,.12)});bq.frustumCulled=false;
  const o=new T.Object3D();
  // 버스와 길이 견주기
  const bus=K.bus({color:0x2f8fd8});
  const bar=(len,col,y,z)=>{const g=K.grp(0,y,z),m=new T.MeshBasicMaterial({color:col});K.box(len,.18,.18,m,0,0,0,g);for(const s of[-1,1])K.box(.22,1,.22,m,s*len/2,-.4,0,g);return g};
  const rb=bar(14,0xffd23a,FY+4.5,3.5),bb=bar(11,0x6fd0ff,4.1,8);
  // 얼음
  const iceM=new T.MeshStandardMaterial({color:0x5cc4ff,roughness:.12,metalness:.1,emissive:0x0b5fa8,emissiveIntensity:.65,transparent:true,opacity:.93});
  const edgeM=new T.LineBasicMaterial({color:0xffffff});
  const ice=(w,h,d)=>{const g=K.grp(0,0,0),geo=new T.BoxGeometry(w,h,d);K.add(geo,iceM,0,h/2,0,g);const e=new T.LineSegments(new T.EdgesGeometry(geo),edgeM);e.position.y=h/2;g.add(e);g.sp=K.glow(0xffffff,1.6,w*.4,h,d*.55,g,0);return g};
  const big=ice(3.4,2.7,2.7);
  const more=[[-3.3,0],[3.3,0],[-5.5,0],[5.5,0],[-3,1.72],[3,1.72]].map(p=>({g:ice(2,1.7,2.1),x:p[0],y:p[1]}));
  const out=ice(1.6,1.3,1.5);
  // 옛날 냉장고
  const fr=K.grp(4.4,FY,2.4),white=K.std(0xf4f7fa,.35,{emissive:0x6a727c}),gap=K.std(0x56616e,.7),grip=K.std(0x8a97a6,.3,{metalness:.5}),cordM=K.std(0x23262d,.6);
  K.rbox(2.3,3.9,1.3,.18,white,0,.15,0,fr);
  K.box(2.24,3.8,.06,gap,0,.2,.66,fr);
  K.rbox(2.14,1.35,.22,.08,white,0,2.6,.74,fr);K.rbox(2.14,2.25,.22,.08,white,0,.25,.74,fr);
  K.rbox(.18,.85,.22,.07,grip,-.72,2.8,.96,fr);K.rbox(.18,1.1,.22,.07,grip,-.72,1.25,.96,fr);
  for(const x of[-.85,.85])K.box(.3,.16,1,gap,x,0,0,fr);
  K.add(new T.TubeGeometry(new T.CatmullRomCurve3([V(1.1,.5,.2),V(1.6,.1,.6),V(2.2,.15,.9),V(2.35,.9,1)]),30,.09,8),cordM,0,0,0,fr);
  K.rbox(.9,.75,.45,.18,cordM,2.35,.85,1,fr);for(const x of[-.2,.2])K.box(.14,.55,.12,K.std(0xffd978,.3,{emissive:0x8a6a20}),2.35+x,1.58,1,fr);
  const cross=K.grp(5.2,FY+2.5,4.9),red=new T.MeshBasicMaterial({color:0xff2a1c});for(const s of[-1,1]){const m=K.add(new T.BoxGeometry(.3,5.8,.2),red,0,0,s*.02,cross);m.rotation.z=s*.7}
  const edge=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(2.32,3.92,1.32)),new T.LineBasicMaterial({color:0x3a4654}));edge.position.y=2.1;fr.add(edge);
  // 눈, 해, 새
  const flake=K.fall(650,[80,28,60],new T.SphereGeometry(.09,5,4),new T.MeshBasicMaterial({color:0xffffff}));
  const sunM=new T.MeshBasicMaterial({color:0xffd23a,fog:false}),sun=K.add(new T.SphereGeometry(4.5,24,16),sunM,23,24,-45),sg=K.glow(0xffc23a,30,23,24,-43,S,0);
  const birds=K.birds(9,0x2c3440);
  const cam=[[0,-21,12,33,0,5,0],[2.6,-9,6.5,28,0,3.5,6],[X(0),-2,4,22,0,2.6,9],[L(1)+.3,0,8,30,0,4,4],[X(1)+1,0,14,44,0,3.5,0],
    [L(2)+.6,-9,9,23,0,4,0],[L(2)+2.5,4,12,34,0,1.6,0],[X(2),-3,11,32,0,1.8,0],[L(3)+1.7,1.5,7.5,16.5,0,4,0],[X(3),-2.5,7.2,15.5,0,4,0],
    [L(4)+.9,8,7,16,3,4.1,0],[L(4)+2.9,6.5,7,16.5,2.8,4.1,0],[L(4)+4.6,-9,9,20,-1,3.8,0],[X(4)-.6,7,9.5,21,0,3,1],
    [L(5)+1.4,0,7,39,0,7,0],[L(5)+3,2,8,36,0,6.5,0],[X(5)+.6,-7,8.5,21,0,4.6,0],[L(6)+2.4,3,7,32,0,3.5,6],[DUR,0,3.4,20,0,2.6,9]];
  return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),44);
    K.sched([[0,'ice'],[L(5)+.6,'day',1.1]],t,3,90,650,45,0,0,0);
    const sum=sm(L(5)+.6,L(5)+1.9,t);
    tint.forEach(([m,a,b])=>m.color.copy(a).lerp(b,sum));
    snowM.opacity=1-sum;crowns.forEach((m,i)=>m.scale.setScalar(.65+.35*back(L(5)+.7+i*.1,L(5)+1.6+i*.1,t)));
    flake(t,.09,0,0,6,1-sum);
    sun.visible=sum>.01;sun.scale.setScalar(Math.max(.01,back(L(5)+.7,L(5)+1.7,t)));sg.material.opacity=sum*(.75+.15*Math.sin(t*3));
    birds(t,-6,17,-18,14,1.2);
    const d=slide(t);halves.forEach(g=>{g.position.x=g.s*d+(t>L(1)+.3&&t<L(1)+.75?Math.sin(t*60)*.07*g.s:0);g.hinge.rotation.y=g.s*1.75*sm(L(6)+2.7,L(6)+4.2,t)});
    doorGlow.material.opacity=t<L(1)?.3+.15*Math.sin(t*4):.85*sm(L(6)+2.8,L(6)+4,t);
    const lit=sm(L(1)+1,L(2)+.6,t);lights.forEach(l=>l.intensity=14*lit);lamps.forEach((g,i)=>g.material.opacity=lit*(.65+.1*Math.sin(t*7+i*2)));
    bits.forEach((b,i)=>{const u=t-b.st,y=b.y-5*u*u*b.k,on=u>0&&y>0;o.position.set(b.s*(slide(b.st)-b.vx*Math.min(u,1.3)),Math.max(0,y),b.z);o.rotation.set(u*4,u*3,0);o.scale.setScalar(on?b.k:.0001);o.updateMatrix();bq.setMatrixAt(i,o.matrix)});bq.instanceMatrix.needsUpdate=true;
    const bk=back(L(2)+1.5,L(2)+2.2,t)*(1-sm(L(3)-.2,L(3)+.6,t));bus.visible=bk>.01;bus.scale.setScalar(Math.max(.01,bk));bus.position.set(-18*sm(L(3)-.2,L(3)+.6,t),0,8);
    rb.visible=bb.visible=t>L(2)+2.3&&t<L(3);rb.scale.x=Math.max(.01,sm(L(2)+2.3,L(2)+3.1,t));bb.scale.x=Math.max(.01,sm(L(2)+2.3,L(2)+3.1,t));
    const fall=sm(L(3)+.5,L(3)+1.1,t);big.visible=t>L(3)+.5;big.position.set(0,FY+2*(1-fall*fall)+.25*Math.sin(clamp((t-L(3)-1.1)*3,0,1)*Math.PI),.2);
    const tw=(g,i)=>g.sp.material.opacity=Math.pow(.5+.5*Math.sin(t*3.2+i*1.9),4)*(.5+.5*sum);tw(big,0);
    more.forEach((m,i)=>{const a=L(4)+3.5+i*.28,k=sm(a,a+.45,t);m.g.visible=t>a;m.g.position.set(m.x,FY+m.y+2*(1-k*k),m.y?-.5:0);tw(m.g,i+1)});
    const go=sm(L(4)+5.8,L(4)+7.5,t);out.visible=t>L(4)+5.3&&t<L(5)+.4;out.position.set(1.8,FY*(1-go)+Math.sin(go*Math.PI)*1.3,2.3+go*6);tw(out,8);
    const gone=1-sm(L(4)+2.65,L(4)+2.95,t),fk=back(L(4),L(4)+.45,t)*gone;fr.visible=fk>.01;fr.scale.setScalar(1.25*Math.max(.01,fk));fr.position.set(4.8,FY,3);fr.rotation.y=.18;
    const xk=back(L(4)+1.2,L(4)+1.55,t)*gone;cross.visible=xk>.01;cross.scale.setScalar(Math.max(.01,xk));
    const lb=(id,s,x,y,z,a,b)=>K.lab(id,s,x,y,z,sm(a,a+.4,t)*(1-sm(b-.4,b,t)));
    lb('r','돌방',0,FY+5.4,3.5,L(2)+2.6,L(3));lb('b','버스',7,3,8.5,L(2)+2.6,L(3));lb('s','석빙고',0,FY+4.8,2,L(3)+1.3,L(4));lb('i','여름에도 얼음',0,FY+5,1,L(5)+2.2,L(6));
    K.hud(t>L(6)?'언덕 겉':'','',sm(L(6),L(6)+.5,t));K.note('',0)}}
export const cues=(L,X,DUR)=>[[0,'wind',.08,L(5),500,.5,1],[.3,'whoosh',.14,2,200,900],[L(0)+3.4,'bell',.12,620,1.2],
  [L(1)+.4,'thud',.35,60,.8],[L(4)+1.25,'thud',.25,200,.2],[L(1)+.8,'rise',.12,3,80,220],[L(1)+1.6,'thud',.18,90,.4],[L(1)+2.7,'thud',.14,80,.4],
  [L(2)+.3,'bell',.16,520,1.6],[L(2)+1.6,'pop',.25,330],[L(2)+1.9,'horn',.12,180,.5],[L(2)+2.5,'tick',.2,900],
  [L(3),'whoosh',.18,.7,300,1200],[L(3)+1.1,'thud',.35,110,.4],[L(3)+1.3,'bell',.14,880,1.2],
  [L(4)+.2,'pop',.28,420],[L(4)+1.35,'sad',.14],[L(4)+2.7,'whoosh',.18,.5,400,1600],...[0,1,2,3,4,5].map(i=>[L(4)+3.95+i*.28,'thud',.18,140+i*14,.2]),[L(4)+5.9,'whoosh',.12,1.2,300,700],
  [L(5)+.5,'whoosh',.3,1.2,200,2400],[L(5)+1.4,'bell',.15,660,1.5],[L(5)+2.6,'bell',.08,1320,.8],[L(5)+3.7,'bell',.08,1100,.8],
  [L(6)+.2,'rise',.1,1.8,220,80],[L(6)+2.3,'thud',.35,60,.7],[L(6)+2.8,'rise',.1,1.4,90,150],[L(6)+4,'bell',.16,440,1.8]];
