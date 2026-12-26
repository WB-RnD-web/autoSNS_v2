import {sm,mix,path,back,clamp} from './lib.js';
export default function(K,L,X,DUR){const {T,R,S,C}=K;
  K.ground(2400,['#8fae6a','#9ab874','#85a262'],70,'#8fae6a');
  const B=c=>new T.MeshBasicMaterial({color:c,fog:false});
  const snowGround=new T.Mesh(new T.CircleGeometry(1400,48),new T.MeshStandardMaterial({color:0xf2f6fa,roughness:.9,transparent:true,opacity:0}));snowGround.rotation.x=-Math.PI/2;snowGround.position.y=.15;S.add(snowGround);
  // 강
  K.box(46,.5,1100,K.std(0x3f8fc4,.3),0,0,50);
  // 산
  const mts=[];for(let i=0;i<8;i++)for(const s of[-1,1])mts.push([s*(215+R()*45),360-i*108+R()*30,125+R()*30,130+R()*100]);
  for(let i=0;i<9;i++)mts.push([-500+i*125,-640-R()*80,150,180+R()*110]);
  const mm=[0,1,2].map(()=>new T.MeshStandardMaterial({color:0x5b8a55,roughness:.95,flatShading:true}));
  const caps=new T.MeshStandardMaterial({color:0xffffff,roughness:.8,flatShading:true,transparent:true,opacity:0});
  mts.forEach(([x,z,r,h],i)=>{K.add(new T.ConeGeometry(r,h,9),mm[i%3],x,h/2-2,z);K.add(new T.ConeGeometry(r*.5,h*.5,9),caps,x,h*.75-1,z)});
  // 나무
  const tr=[];for(let i=0;i<2100;i++){const m=mts[(R()*16)|0],a=R()*Math.PI*2,f=.3+R()*.68,x=m[0]+Math.cos(a)*m[2]*f,z=m[1]+Math.sin(a)*m[2]*f;if(Math.abs(x)<60)continue;tr.push([x,Math.max(0,m[3]*(1-f)-3),z,9+R()*8,(R()*4)|0])}
  for(let i=0;i<500;i++){const s=R()<.5?-1:1;tr.push([s*(58+R()*80),0,-500+R()*900,7+R()*6,(R()*4)|0])}
  const trees=K.inst(new T.ConeGeometry(.45,1,7),K.std(0xffffff,.95),tr.length,(o,c,i)=>{const [x,y,z,h]=tr[i];o.position.set(x,y+h/2,z);o.scale.set(h*.85,h,h*.85);c.setRGB(.2,.4,.2)});
  const pal=[[0x3d7a3c,0x4f8c42,0x2f6a3a,0x5a9448],[0xd8452f,0xf08a1c,0xe8b820,0xa8442a],[0xe8f0f4,0xd5e2e8,0xf6fafc,0xc4d6de]].map(a=>a.map(h=>new T.Color(h)));
  const mpal=[0x5b8a55,0xa8743c,0xc9d4da].map(h=>new T.Color(h));const tc=new T.Color();
  const snow=K.fall(700,[500,220,500],new T.SphereGeometry(1.1,6,4),B(0xffffff));
  // 새
  const birds=K.birds(7,0xffffff);
  // 공사 터
  const lot=K.box(280,1,120,K.std(0xc9a878,.95),0,0,52);
  const trucks=[...Array(6)].map((_,i)=>{const g=K.truck({kind:'dump',color:[0xf0a81c,0xd8452f,0x2f6fc4][i%3]});g.scale.setScalar(2.6);return g});
  const cranes=[[-85,-22],[115,-30]].map(([x,z])=>{const g=K.crane({h:115});g.position.set(x,0,z);return g});
  // 댐
  const dc=[K.std(0xcfccc2,.9),K.std(0xbab6ac,.9)];
  const layers=[...Array(16)].map((_,i)=>{const g=K.grp(0,i*5,-60);const d=34-i*.9;K.box(360,5,d,dc[i%2],0,0,0,g);return g});
  const top=K.grp(0,80,-60);for(let i=0;i<34;i++){K.cyl(.35,.35,3+R()*5,0x7a4a2c,-165+i*10,0,(R()-.5)*14,top,6)}
  const ribs=[...Array(13)].map((_,i)=>K.box(5,1,4,K.std(0xa5a198,.9),-144+i*24,0,-43));
  // 아파트
  const apt=K.apt({w:30,d:16,floors:27,x:62,z:-18});
  // 계산 종이
  const paper=K.grp(0,1,48);
  const ptex=K.tex(512,320,(x,w,h)=>{x.fillStyle='#fbf6e6';x.fillRect(0,0,w,h);x.strokeStyle='#b9d0e6';x.lineWidth=2;for(let y=30;y<h;y+=26){x.beginPath();x.moveTo(0,y);x.lineTo(w,y);x.stroke()}x.strokeStyle='#d8776a';x.beginPath();x.moveTo(40,0);x.lineTo(40,h);x.stroke();x.strokeStyle='#55606e';x.lineWidth=3;for(let j=0;j<9;j++){const y=j<2?26+j*26:212+(j-2)*14;let px=60+R()*30;x.beginPath();x.moveTo(px,y);while(px<200+R()*260){px+=6;x.lineTo(px,y+(R()-.5)*10)}x.stroke()}});
  const sheet=K.add(new T.PlaneGeometry(140,82),new T.MeshBasicMaterial({map:ptex,fog:false,side:T.DoubleSide}),0,41,0,paper);
  const word=(txt,w,h,col,edge)=>{const map=K.tex(768,256,(x,cw,ch)=>{x.clearRect(0,0,cw,ch);x.font='800 180px P';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=22;x.strokeStyle=edge;x.strokeText(txt,cw/2,ch/2);x.fillStyle=col;x.fillText(txt,cw/2,ch/2)});return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,fog:false,depthWrite:false}))};
  const n200=word('200억 톤',118,39,'#d6322a','#ffffff');n200.position.set(0,46,1.5);paper.add(n200);
  // 여덟 시간 시계
  const clock=K.grp(-98,38,56);K.add(new T.CircleGeometry(21,40),B(0x4a2f1c),0,0,-.3,clock);K.add(new T.CircleGeometry(18.5,40),B(0xfff8e8),0,0,0,clock);
  for(let i=0;i<12;i++){const a=i*Math.PI/6;K.add(new T.CircleGeometry(1.1,10),B(0x333333),Math.sin(a)*15,Math.cos(a)*15,.2,clock)}
  const arc=K.add(new T.CircleGeometry(13.5,48,0,Math.PI*4/3),new T.MeshBasicMaterial({color:0xffb020,fog:false}),0,0,.1,clock);
  const hand=K.grp(0,0,.5,clock);K.add(new T.PlaneGeometry(2.2,14),B(0xd6322a),0,6,0,hand);
  // 부풀었다 줄어드는 그림: 댐과 63빌딩
  const bDam=K.grp(80,8,72);K.box(34,24,10,0xc2beb4,0,0,0,bDam);for(let i=-3;i<=3;i++)K.box(2,23,1,0x8f8b82,i*4.6,0,5.4,bDam);K.box(36,3,12,0xd6322a,0,24,0,bDam);
  // 물통 여덟 개
  const glass=new T.MeshStandardMaterial({color:0xdff4ff,transparent:true,opacity:.22,roughness:.1,depthWrite:false,side:T.DoubleSide}),waterM=new T.MeshStandardMaterial({color:0x1f7fe0,roughness:.25,emissive:0x0a3a7a,emissiveIntensity:.5,transparent:true,opacity:.9}),rim=K.std(0xe9edf2,.35,{metalness:.4});
  const tanks=[...Array(8)].map((_,i)=>{const g=K.grp(-112+i*32,1,60);const w=K.add(new T.CylinderGeometry(11.4,11.4,1,32),waterM,0,0,0,g);const shell=K.add(new T.CylinderGeometry(12.5,12.5,36,32,1,true),glass,0,18,0,g);for(const y of[.6,12,24,36]){const r=K.add(new T.TorusGeometry(12.6,.7,8,32),rim,0,y,0,g);r.rotation.x=Math.PI/2}return{g,w}});
  const n26=word('26억 톤',62,21,'#ffe04a','#10325c');S.add(n26);
  // 구름, 성금, 물음표
  K.clouds(22,900,300,70,120,.8);
  const dk=[...Array(34)].map((_,i)=>{const g=K.grp(0,0,0);const m=K.std(0x8a94a6,1,{emissive:0x252b36});for(let j=0;j<4;j++)K.add(new T.SphereGeometry(18+R()*14,12,9),m,(j-1.5)*24,R()*10,(R()-.5)*20,g).castShadow=false;g.scale.y=.55;return{g,x:-380+(i%9)*95+R()*40,y:145+R()*45,z:-260+(i/9|0)*55,s:i%2?1:-1}});
  const cs=[...Array(260)].map((_,i)=>{const u=i/260,r=30*(1-u)*Math.sqrt(R()),a=R()*6.28;return[Math.cos(a)*r,1.6+u*16,Math.sin(a)*r*.6-14,R()*.5-.25,R()*6]});
  const gold=K.inst(new T.CylinderGeometry(3,3,1,18),new T.MeshStandardMaterial({color:0xffd24a,emissive:0x8a5c00,metalness:.35,roughness:.3}),cs.length,(o,c,i)=>{c.setRGB(1,1,1)});const dum=new T.Object3D();
  const qm=K.grp(0,48,6),qM=K.std(0xffd23a,.5,{emissive:0xb07800});const hook=K.add(new T.TorusGeometry(10,3.4,12,32,Math.PI*1.5),qM,0,8,0,qm);hook.rotation.z=-Math.PI/2;K.cyl(3.4,3.4,8,qM,0,-10,0,qm,12);K.add(new T.SphereGeometry(4.4,18,12),qM,0,-18,0,qm);
  const CAM=[[0,0,150,560,0,40,0],[X(0),0,70,280,0,32,-60],[L(1)+1,-95,75,230,-20,18,20],[X(1),-110,80,200,-20,22,-30],[L(2),0,95,240,0,32,-60],[X(2)+1,15,85,240,0,38,-60],[L(3)+1,45,75,240,15,42,-50],[X(3),105,62,220,30,42,-40],[L(4)+1.5,20,140,340,0,40,-60],[X(4),-40,155,350,0,40,-60],[L(5)+.6,0,80,255,0,26,48],[X(5),12,72,232,0,28,48],[X(6),-8,70,225,0,28,48],[L(7)+1.5,0,105,335,0,14,60],[X(7),22,90,310,0,16,60],[L(9)+.5,-22,58,185,0,32,60],[X(9),32,50,168,0,33,60],[L(10)+1.5,40,55,275,0,40,-60],[DUR,-22,50,215,0,38,-60]];
  return t=>{const c=path(CAM,t);K.cam(c.slice(0,3),c.slice(3,6),44);
    K.film(.5);const gray=sm(L(10)-.6,L(10)+2.5,t);K.env('day','gray',gray,700,2600,330,0,0,0);
    // 계절
    const sp=clamp((t-L(4)-.8)/(L(5)-L(4)-1.3),0,1)*6,i0=Math.floor(sp)%3,i1=(i0+1)%3,f=sm(.45,1,sp-Math.floor(sp));
    for(let i=0;i<tr.length;i++){const j=tr[i][4];tc.copy(pal[i0][j]).lerp(pal[i1][j],f);trees.setColorAt(i,tc)}trees.instanceColor.needsUpdate=true;
    mm.forEach((m,i)=>{m.color.copy(mpal[i0]).lerp(mpal[i1],f).multiplyScalar(1-i*.08)});
    const wh=(i0==2?1-f:0)+(i1==2?f:0);caps.opacity=wh;snowGround.material.opacity=.9*wh;snowGround.visible=wh>.01;snow(t,14,0,0,0,wh);
    // 새
    birds(t,-20,118,60,70,t<L(1)+2?5:.01);
    // 트럭과 크레인
    lot.visible=t>L(1)-.3;
    trucks.forEach((g,i)=>{const inn=sm(L(1)-.3+i*.4,L(1)+2.6+i*.4,t),gone=sm(L(4)+.6+i*.25,L(4)+4+i*.25,t),x=i%2?-52:-30;g.visible=t>L(1)-.3+i*.4&&gone<.99;g.position.set(x,1.2,mix(330,-20+i*22,inn)+gone*380);g.rotation.y=gone>0?-Math.PI/2:Math.PI/2});
    cranes.forEach((g,i)=>{const a=back(L(1)+1+i*.5,L(1)+2+i*.5,t);g.visible=a>.01;g.scale.set(1,Math.max(.01,a),1);g.top.rotation.y=(i?2.4:.5)+.7*Math.sin(Math.min(t,L(4)+.5)*.6+i*2)});
    // 댐
    let hgt=0;layers.forEach((g,i)=>{const a=L(2)-.2+i*((L(3)-L(2))/16),k=sm(a,a+.45,t);g.visible=t>a;g.position.y=i*5+(1-k)*2;g.scale.x=Math.max(.01,k);hgt+=5*k});
    top.visible=hgt>79;ribs.forEach(r=>{r.visible=hgt>1;r.scale.y=Math.max(.01,hgt)});
    const ak=back(L(3)+1.2,L(3)+2.2,t)*(1-sm(L(4)-.2,L(4)+.6,t));apt.visible=ak>.01;apt.scale.set(1,Math.max(.01,ak),1);
    // 종이
    const po=back(L(5)-.1,L(5)+1,t),gone=sm(L(7)-.5,L(7)+.3,t);paper.visible=po>.01&&gone<.99;paper.scale.set(Math.max(.01,po*(1-gone)),Math.max(.01,po*(1-gone)),1);paper.rotation.x=-.18;
    const shake=sm(L(6),L(6)+.5,t)*(1-sm(L(6)+2.6,L(6)+3,t)),shr=sm(L(6)+2,L(6)+4.4,t);
    const pop=back(L(5)+1.2,L(5)+1.9,t)*(1+.03*Math.sin(t*4));n200.scale.set(Math.max(.01,pop*mix(1,.3,shr)*(1+.1*shake*Math.sin(t*17))),Math.max(.01,pop*mix(1,.24,shr)*(1-.1*shake*Math.sin(t*17))),1);n200.rotation.z=.09*shake*Math.sin(t*25)-.12*shr;n200.position.y=46-8*shr;
    const ck=back(L(5)+4.2,L(5)+4.9,t)*(1-sm(L(6)-.3,L(6)+.2,t));clock.visible=ck>.01;clock.scale.setScalar(Math.max(.01,ck));const h8=sm(L(5)+4.9,X(5),t);hand.rotation.z=-h8*Math.PI*4/3;arc.visible=h8>.98;
    const bk=back(L(6),L(6)+.8,t)*(1-gone);bDam.visible=bk>.01;bDam.scale.setScalar(Math.max(.01,bk*mix(1.05,.4,shr)));
    // 물통
    const solo=sm(L(9)-1.2,L(9),t),away=sm(L(10)-.4,L(10)+.8,t);
    tanks.forEach(({g,w},i)=>{const a=L(7)+.3+i*.3,d=sm(a,a+.4,t),keep=i==3,order=i<3?i:i-1,q=keep?0:sm(L(8)+order*.45,L(8)+.6+order*.45,t);
      g.visible=t>a&&q<.99&&!(keep&&away>.99);g.position.set(keep?mix(-16,0,solo):-112+i*32,1+(1-d*d)*120+q*90,60);const s=(1-q)*(keep?1-away:1);g.scale.setScalar(Math.max(.01,s));g.rotation.y=q*5;
      const fill=sm(a+.5,a+1.8,t)*33+.1;w.scale.y=fill*(1+.012*Math.sin(t*3+i));w.position.y=w.scale.y/2+.5});
    const n=back(L(9)+.4,L(9)+1.1,t)*(1-away);n26.visible=n>.01;n26.position.set(0,56+Math.sin(t*2),60);n26.scale.setScalar(Math.max(.01,n));n26.quaternion.copy(C.quaternion);
    // 흐려지는 하늘
    dk.forEach((d,i)=>{const k=sm(L(10)+.2+(i%5)*.3,L(10)+3.5+(i%5)*.3,t);d.g.visible=k>0;d.g.position.set(d.x+d.s*(1-k)*650+t*2,d.y,d.z)});
    const cv=sm(L(10)+1,L(10)+2.6,t);gold.visible=cv>0;cs.forEach((p,i)=>{const k=clamp((cv*1.3-i/cs.length)/.3,0,1);dum.position.set(p[0],p[1]+(1-k*k)*60,p[2]);dum.rotation.set(p[3],p[4],p[3]);dum.scale.setScalar(k>0?1:.001);dum.updateMatrix();gold.setMatrixAt(i,dum.matrix)});gold.instanceMatrix.needsUpdate=true;
    const qk=back(L(10)+2.4,L(10)+3.1,t);qm.visible=t>L(10)+2.4;qm.scale.setScalar(Math.max(.01,qk));qm.position.y=50+2*Math.sin(t*2);qm.rotation.y=sm(L(10)+4.6,L(10)+5.6,t)*Math.PI*2;
    // 글자
    const hh=sm(L(2),L(2)+.4,t)*(1-sm(L(4)-.2,L(4)+.3,t));K.hud(Math.round(hgt)+'m','댐 높이',hh);K.note('화천',sm(.6,1.2,t)*(1-sm(L(1)-.4,L(1),t)));
    K.lab('a','아파트 30층쯤',62,92,-10,sm(L(3)+2.4,L(3)+2.9,t)*(1-sm(L(4)-.4,L(4),t)));
    K.lab('w','물통 8개 = 200억 톤',0,48,60,sm(L(7)+4,L(7)+4.5,t)*(1-sm(L(8),L(8)+.4,t)));
    K.lab('g','금강산댐',0,41,60,sm(L(9)+.2,L(9)+.6,t)*(1-away))}}
export const cues=(L,X,DUR)=>[[0,'wind',.07,DUR,400,.8,1],[L(0)+.6,'flap',.2],[L(0)+1.4,'flap',.16],[L(1),'horn',.16,200,.8],[L(1)+1.2,'thud',.25,80,.4],...[...Array(8)].map((_,i)=>[L(2)+i*((L(3)-L(2))/8),'thud',.18,70+i*6,.3]),[L(3)+1.3,'pop',.3,420],[L(4),'clang',.2],[L(4)+1,'wind',.1,5,300,1,1],[L(5),'whoosh',.25,1,200,800],[L(5)+1.3,'pop',.3,300],...[0,1,2,3].map(i=>[L(5)+4.9+i*.6,'tick',.2]),[L(6)+2,'sad',.2],[L(6)+2.2,'whoosh',.2,2,900,150],...[...Array(8)].map((_,i)=>[L(7)+.7+i*.3,'thud',.26,90,.35]),...[...Array(7)].map((_,i)=>[L(8)+i*.45,'pop',.22,600-i*40]),[L(9)+.4,'bell',.2,660,1.4],[L(10)+.4,'wind',.14,6,180,1,1],[L(10)+2.5,'pop',.25,330],[L(10)+4.6,'rise',.18,1.6,100,400]];
