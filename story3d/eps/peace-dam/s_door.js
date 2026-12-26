import {sm,mix,path,back,clamp} from './lib.js';
export default function(K,L,X,DUR){const {T,R,S,C}=K;
  K.ground(2000,['#a99a72','#b5a57c','#9c8e68'],60,'#a89972');
  const B=c=>new T.MeshBasicMaterial({color:c,fog:false});
  // 산
  const mc=[0x5c7a5a,0x6d8a62,0x4f6c55];
  for(let i=0;i<9;i++)for(const s of[-1,1]){const h=110+R()*100,r=110+R()*40;K.add(new T.ConeGeometry(r,h,9),K.std(mc[i%3],.95,{flatShading:true}),s*(330+R()*60),h/2-3,330-i*95)}
  for(let i=0;i<9;i++){const h=170+R()*70;K.add(new T.ConeGeometry(150,h,9),K.std(0x7d8796,.95,{flatShading:true}),-600+i*150,h/2-3,-430-R()*80)}
  const tr=[];for(let i=0;i<500;i++){const s=R()<.5?-1:1;tr.push([s*(195+R()*110),-10+R()*330,7+R()*8])}
  K.inst(new T.ConeGeometry(.45,1,7),K.std(0x3f6a48,.95),tr.length,(o,c,i)=>{const [x,z,h]=tr[i];o.position.set(x,h/2,z);o.scale.set(h*.85,h,h*.85);c.setRGB(1,1,1)});
  // 댐
  const lo=[0xb4bac2,0xa6acb4].map(c=>K.std(c,.95,{emissive:0x2c333e})),up=[0xf0e4c4,0xe6d8b4].map(c=>K.std(c,.9,{emissive:0x3a3422}));
  for(let i=0;i<25;i++)K.box(520,5,30,(i<16?lo:up)[i%2],0,i*5,-15.5);K.box(524,2,34,K.std(0xd8d2c4,.9),0,125,-15.5);
  for(let i=-10;i<=10;i++){if(Math.abs(i)<3)continue;K.box(4,80,3,K.std(0x8d929a,.95,{emissive:0x1c222c}),i*24,0,.5)}
  // 벽에 그린 돌문
  const art=K.tex(1024,1024,(x,w,h)=>{const arch=(m)=>{x.beginPath();x.moveTo(m,h);x.lineTo(m,w/2);x.arc(w/2,w/2,w/2-m,Math.PI,0);x.lineTo(w-m,h);x.closePath()};
    x.clearRect(0,0,w,h);arch(0);x.fillStyle='#9d8f7c';x.fill();
    x.strokeStyle='#6b5e50';x.lineWidth=7;for(let i=0;i<=12;i++){const a=Math.PI+i*Math.PI/12;x.beginPath();x.moveTo(512+Math.cos(a)*420,512+Math.sin(a)*420);x.lineTo(512+Math.cos(a)*512,512+Math.sin(a)*512);x.stroke()}for(let y=512;y<h;y+=85){x.beginPath();x.moveTo(0,y);x.lineTo(92,y);x.moveTo(w-92,y);x.lineTo(w,y);x.stroke()}
    x.save();arch(92);x.clip();const g=x.createLinearGradient(0,90,0,700);g.addColorStop(0,'#2f86e0');g.addColorStop(1,'#d4f0ff');x.fillStyle=g;x.fillRect(0,0,w,h);
    x.fillStyle='#fff';for(const [cx,cy] of[[330,300],[660,240],[560,400]])for(let i=0;i<5;i++){x.beginPath();x.arc(cx+i*26-52,cy+(i%2)*-14,32,0,7);x.fill()}
    const ridge=(col,pts)=>{x.fillStyle=col;x.beginPath();x.moveTo(0,h);pts.forEach(p=>x.lineTo(p[0],p[1]));x.lineTo(w,h);x.fill()};
    ridge('#7fa8d0',[[0,620],[240,430],[390,580],[560,390],[760,600],[900,500],[1024,590]]);ridge('#3f8a6a',[[0,640],[200,560],[430,760],[700,600],[1024,720]]);ridge('#2c6b45',[[0,760],[300,700],[500,830],[760,740],[1024,840]]);
    x.fillStyle='#4fb0ee';x.beginPath();x.moveTo(500,800);x.lineTo(530,800);x.lineTo(720,1024);x.lineTo(330,1024);x.fill();
    x.fillStyle='rgba(60,45,35,.85)';x.beginPath();x.moveTo(92,1024);x.lineTo(92,512);x.arc(512,512,420,Math.PI,Math.PI*1.5);x.arc(575,540,400,Math.PI*1.5,Math.PI,true);x.lineTo(175,1024);x.fill();x.restore();
    x.strokeStyle='#4a3f34';x.lineWidth=12;arch(92);x.stroke()});
  const paint=K.add(new T.PlaneGeometry(112,112),new T.MeshBasicMaterial({map:art,transparent:true,alphaTest:.4,color:0xfff0dc}),0,56,2.6);
  // 붓
  const brush=K.grp(64,45,9);K.box(5,34,5,0x9a5a2a,0,0,0,brush);K.box(12,7,7,K.std(0xc9ced4,.3,{metalness:.6}),0,34,0,brush);K.box(11,12,5,K.std(0x2f86e0,.5,{emissive:0x10406a}),0,41,0,brush);
  // 상
  const cup=K.grp(0,132,4),gm=K.std(0xffd23a,.35,{metalness:.35,emissive:0x8a5a00});
  K.cyl(9,3.5,12,gm,0,6,0,cup,24);K.cyl(1.6,1.6,6,gm,0,0,0,cup,12);K.cyl(6,7,3,gm,0,-3,0,cup,24);for(const s of[-1,1])K.add(new T.TorusGeometry(4.5,1,8,20),gm,s*9,13,0,cup);
  const spark=[...Array(10)].map((_,i)=>K.glow(0xffe9a0,9,Math.cos(i*.63)*24,162+Math.sin(i*.63)*17,8,S,0));
  // 버스
  const bus=K.bus({color:0xe8352a});bus.scale.setScalar(2.3);
  K.box(520,8,12,K.std(0x5a5650,.9),0,0,15);K.box(520,.3,.8,B(0xffe08a),0,8,19);
  // 앞마당 전망대, 저금통, 인형
  K.box(46,6,20,K.std(0xb08a5c,.9,{emissive:0x33200e}),0,0,100);
  const pig=K.grp(-6,6,101),pm=K.std(0xf58aa6,.4,{emissive:0x4a1a28});
  const bd=K.add(new T.SphereGeometry(3.2,28,20),pm,0,3.9,0,pig);bd.scale.set(1.2,1,1);for(const x of[-1.8,1.8]){K.cyl(.7,.6,1.4,pm,x,0,1,pig,10);K.add(new T.ConeGeometry(.9,1.7,10),pm,x*.9,7.1,.6,pig)}
  const sn=K.add(new T.CylinderGeometry(1.2,1.3,.9,20),K.std(0xf06f90,.4),0,3.6,3.3,pig);sn.rotation.x=Math.PI/2;for(const x of[-.4,.4])K.add(new T.CircleGeometry(.23,10),B(0x7a2a44),x,3.6,3.77,pig);for(const x of[-1.3,1.3])K.add(new T.SphereGeometry(.28,10,8),B(0x2a1a1a),x,5,2.9,pig);K.box(1.8,.2,.5,B(0x7a2a44),0,7,0,pig);
  const dolls=[[4,0x2d6fc4,0xffd23a,3.6],[10,0xd8452f,0x555a66,2.8]].map(([x,color,hat,k])=>{const g=K.doll({color,hat,k});g.position.set(x,6,100);return g});
  const bubble=txt=>{const map=K.tex(256,180,(x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle='#fff';x.beginPath();x.roundRect(8,8,240,130,44);x.fill();x.beginPath();x.moveTo(60,130);x.lineTo(46,176);x.lineTo(120,132);x.fill();x.fillStyle=txt;for(let i=0;i<3;i++){x.beginPath();x.arc(68+i*60,72,17,0,7);x.fill()}});const m=new T.Mesh(new T.PlaneGeometry(8,5.6),new T.MeshBasicMaterial({map,transparent:true,fog:false,depthWrite:false}));S.add(m);return m};
  const bubs=['#d8452f','#2d6fc4','#1f8a5b','#e08a1c'].map(bubble);const bp=[[11,19],[-15,20],[17,13],[-4,22]];
  // 떡국
  const bowl=K.grp(0,6,101);K.cyl(9,5,6,K.std(0xf4f1ea,.4,{emissive:0x5a564c}),0,0,0,bowl,40);K.cyl(9.1,8.6,.8,K.std(0x2d6fc4,.5),0,4.8,0,bowl,40);K.cyl(8.4,8.4,.2,K.std(0xf3dca0,.3,{emissive:0x8a6c34}),0,5.95,0,bowl,40);
  for(let i=0;i<26;i++){const a=i*2.4,r=1+((i*13)%26)/26*6,c=K.cyl(1.4,1.4,.5,K.std(0xffffff,.5,{emissive:0x77736a}),Math.cos(a)*r,6.1+(i%3)*.25,Math.sin(a)*r,bowl,18);c.scale.z=.75}
  for(let i=0;i<14;i++){const a=i*1.7,r=((i*5)%14)/14*7;K.box(1.6,.3,.4,i%2?0x2f8a4a:0xf0c020,Math.cos(a)*r,6.9,Math.sin(a)*r,bowl).rotation.y=a}
  const steam=K.smoke(14,{color:0xffffff});
  // 마을
  const hs=[];[[-62,62],[-92,44],[-84,96],[-122,70],[-150,110],[-58,128],[62,62],[92,44],[84,96],[122,70],[150,110],[58,128]].forEach(([x,z],i)=>{K.cyl(.5,.7,15,K.std(0x4a525c,.6),x,0,z,S,10);const b=K.add(new T.SphereGeometry(2,16,12),new T.MeshStandardMaterial({color:0xfff4dc,emissive:0xffc860,emissiveIntensity:0}),x,16,z);hs.push({b,i,gl:K.glow(0xffc070,30,x,16,z+2.5,S,0),fl:K.glow(0xffb050,34,x,1.5,z+3,S,0)})});
  const sun=K.glow(0xffa040,190,-190,160,-520,S,.9);
  const blk=new T.Mesh(new T.PlaneGeometry(60,40),new T.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0,depthTest:false,depthWrite:false,fog:false}));blk.renderOrder=999;S.add(blk);
  const CAM=[[0,0,32,360,0,58,0],[L(1),0,38,300,0,56,0],[X(1),60,36,200,0,52,0],[L(2)+1.4,215,50,95,0,52,0],[X(2)+.4,235,55,78,0,52,0],[L(3)+1.6,30,26,195,0,36,0],[L(3)+4.5,6,24,162,0,31,0],[L(3)+6.2,0,48,310,0,76,0],[X(3),-8,52,300,0,78,0],[L(4)+1,0,15,148,0,13,0],[X(4),-7,16,142,0,13,0],[X(4)+.4,-6,17,141,0,13,20],[L(5)+1.1,3,37,127,0,8,100],[L(5)+2.8,0,33,131,0,9,99],[X(5)+.6,0,60,285,0,30,20],[DUR,0,78,340,0,34,30]];
  return t=>{const c=path(CAM,t);K.cam(c.slice(0,3),c.slice(3,6),44);
    if(t<L(5))K.env('day','dusk',sm(L(3)+2,L(5),t),700,2400,260,0,0,40);else K.env('dusk','night',sm(L(5),X(5),t),700,2400,260,0,0,40);
    const set=sm(L(3),X(5),t);sun.position.y=170-set*170;sun.material.opacity=.9*(1-sm(L(5)+2,X(5),t));
    const bk=back(L(2)+.2,L(2)+1,t)*(1-sm(L(3)-.3,L(3)+.3,t));brush.visible=bk>.01;brush.scale.setScalar(Math.max(.01,bk));brush.position.set(56+4*Math.sin(t*3),24+16*Math.sin(t*2.2),9);brush.rotation.z=.6+.18*Math.sin(t*3);
    const go=sm(L(3)-.2,L(3)+2,t),away=sm(L(4)-1,L(4)+.2,t);bus.visible=t>L(3)-.2&&away<.99;bus.position.set(mix(-190,-12,go)+away*230,8.2,15);
    const ck=back(L(3)+5.2,L(3)+6,t)*(1-sm(L(4)-.4,L(4)+.2,t));cup.visible=ck>.01;cup.scale.setScalar(1.4*Math.max(.01,ck));cup.rotation.y=Math.sin(t*1.5)*.5;
    spark.forEach((g,i)=>g.material.opacity=ck*(.4+.6*Math.abs(Math.sin(t*4+i))));
    const pk=back(L(4)-.3,L(4)+.4,t)*(1-sm(L(5)-.4,L(5)+.2,t));pig.visible=pk>.01;pig.scale.setScalar(Math.max(.01,pk));pig.rotation.y=.25*Math.sin(t*.9);
    dolls.forEach((g,i)=>{g.visible=t>L(4)-.4;g.position.y=6+Math.abs(Math.sin(t*2+i*1.5))*.25;g.rotation.x=-.18});
    dolls.forEach((g,i)=>{const m=sm(L(5)-.3,L(5)+.3,t);g.position.x=(i?10:4)+m*(i?5:9)*(i?1:1)-(i?0:0);if(i===0)g.position.x=mix(4,-14,m)});
    bubs.forEach((b,i)=>{const a=L(4)+2.6+i*.8,k=back(a,a+.5,t)*(1-sm(L(5)-.4,L(5),t));b.visible=k>.01;b.scale.setScalar(Math.max(.01,k));b.position.set(bp[i][0],bp[i][1]+Math.sin(t*2+i)*.6,100);b.quaternion.copy(C.quaternion)});
    const bw=back(L(5),L(5)+.8,t);bowl.visible=bw>.01;bowl.scale.setScalar(Math.max(.01,bw));steam(t,0,13,101,{rise:13,size:4,wind:1,spread:4,a:.6*sm(L(5)+.4,L(5)+1.2,t)});
    hs.forEach(q=>{const a=L(5)+.8+q.i*.4,n=sm(a,a+.5,t);q.b.material.emissiveIntensity=1.6*n;q.gl.material.opacity=.75*n;q.fl.material.opacity=.35*n});
    blk.position.copy(C.position);blk.quaternion.copy(C.quaternion);blk.translateZ(-10);const f=sm(DUR-1.6,DUR-.05,t);blk.material.opacity=f;blk.visible=f>0;
    K.hud('','',0);K.note('',0)}}
export const cues=(L,X,DUR)=>[[0,'wind',.08,DUR,300,.8,1.6],[L(0)+2.5,'bell',.14,440,1.4],[L(1),'whoosh',.16,3,100,400],[L(2),'pop',.35,300],[L(2)+.4,'whoosh',.2,.8,300,900],[L(2)+1.6,'whoosh',.18,.8,900,300],[L(3)+1.8,'horn',.14,300,.6],[L(3)+5.2,'bell',.22,880,1.4],[L(4),'pop',.3,480],...[0,1,2,3].map(i=>[L(4)+2.6+i*.8,'pop',.18,500+i*60]),[L(4)+1.2,'coin',.14],[L(5),'pop',.3,360],...[...Array(12)].map((_,i)=>[L(5)+.8+i*.4,'tick',.14]),[X(5),'bell',.14,523,2.5]];
