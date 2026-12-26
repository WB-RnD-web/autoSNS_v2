import {sm,mix,path,back,clamp,key} from './lib.js';
// 한 칸 1미터, y 0 은 지금 바닷물 높이. 용두산 꼭대기 49, 그 위에 부산타워 120
export default function(K,L,X,DUR){const {T,R,S,C}=K;const HX=34,HZ=-66;
  K.clouds(16,1300,230,160,420,.8);K.hills(22,1100,1800,170,380,0x6f9080);
  const near=K.water(520,520,104,0x2f80c0),far=K.water(5200,5200,50,0x2b76b4);
  // 부두와 땅
  const ld=K.std(0xb9b2a2,1);K.box(900,14,420,ld,0,-11,-203);K.box(900,.5,3,0xe0b23a,0,3,6);K.box(900,.12,20,0x6a7078,0,3,-14);for(let i=0;i<40;i++)K.box(5,.06,.4,0xffe39a,-200+i*10,3.13,-14);
  // 용두산: 둥근 언덕과 194계단
    const hp=[];for(let i=0;i<=10;i++)hp.push(new T.Vector2(1-.72*i/10,i/10));hp.push(new T.Vector2(.2,1.02),new T.Vector2(0,1.03));const hm=K.add(new T.LatheGeometry(hp,44).toNonIndexed(),K.std(0x6aa85a,1,{flatShading:true,side:T.DoubleSide}),HX,2,HZ);hm.geometry.computeVertexNormals();hm.scale.set(74,46,58);K.cyl(17,20,2,0xd8d0bf,HX,47,HZ,S,28);
  const ZF=-6,ZT=HZ+15,SL=(48.4-3)/(ZF-ZT);const NS=97;
  K.inst(new T.BoxGeometry(9,1,1.1),K.std(0xffffff,.9),NS,(o,c,i)=>{const u=i/(NS-1),y=mix(3.4,48.6,u);o.position.set(HX,y-2.6,mix(ZF,ZT,u));o.scale.set(1,5.4,1);const v=i%2?.93:.74;c.setRGB(v,v*.97,v*.9)});
  for(const s of[-1,1]){const w=K.box(1,3.2,Math.hypot(ZF-ZT,45)+1,K.std(0xe9dfc8,.9),HX+s*5.1,0,0);w.position.set(HX+s*5.1,26.4,(ZF+ZT)/2);w.rotation.x=Math.atan2(45.2,ZF-ZT)}
  const tr=[];for(let i=0;tr.length<170&&i<900;i++){const a=R()*6.28,r=Math.sqrt(R())*.97,x=Math.cos(a)*r,z=Math.sin(a)*r,y=2+46*Math.min(1,(1-r)/.72);const X0=HX+x*74,Z0=HZ+z*58;if(Math.abs(X0-HX)<11&&Z0>HZ||r<.34)continue;tr.push([X0,Z0,3.6+R()*2.6,y-1.4])}K.round(tr.length,i=>tr[i],[0x4f8f4a,0x6aa84f,0x82b85c,0x5a9a62]);
  // 부산타워
  const TW=K.grp(HX,49,HZ-2),wt=K.std(0xf6f4ee,.45,{emissive:0x8a8478,emissiveIntensity:.18});K.cyl(9,11,3,0xc9bfae,0,0,0,TW,8);K.cyl(6.4,8,8,0xe6dccb,0,3,0,TW,8);K.cyl(3.6,5,84,wt,0,11,0,TW,20);for(let i=0;i<6;i++)K.cyl(4.9-i*.2,4.9-i*.2,.7,0xd8372c,0,22+i*12,0,TW,20);
  K.cyl(9.4,4,5,wt,0,92,0,TW,8);K.cyl(9.4,9.4,5,K.std(0x2a4a6a,.2,{metalness:.5,emissive:0xffd27a,emissiveIntensity:.12}),0,97,0,TW,8);const tw=TW.children[TW.children.length-1];K.cyl(6,11.4,3,0xd8372c,0,102,0,TW,8);K.cyl(5,6,3.4,wt,0,105,0,TW,8);K.cyl(1,8,3.4,0xd8372c,0,108.4,0,TW,8);K.cyl(.3,.7,9,0xe9e4d8,0,111,0,TW,8);
  const lamp=K.glow(0xfff0b0,46,0,99.5,0,TW,0);const bT=K.tex(256,64,(x,w,h)=>{const q=x.createLinearGradient(0,0,w,0);q.addColorStop(0,'rgba(255,240,180,.95)');q.addColorStop(1,'rgba(255,240,180,0)');x.fillStyle=q;x.beginPath();x.moveTo(0,h*.44);x.lineTo(w,0);x.lineTo(w,h);x.lineTo(0,h*.56);x.fill()});
  const bm=K.grp(0,99.5,0,TW),bM=new T.MeshBasicMaterial({map:bT,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,fog:false,toneMapped:false});for(const s of[0,1])for(const q of[0,Math.PI/2]){const h=K.grp(0,0,0,bm);h.rotation.y=s*Math.PI;const p=new T.Mesh(new T.PlaneGeometry(210,44),bM);p.position.x=112;p.rotation.x=q;h.add(p)}
  // 뒤쪽 도시와 산동네
  const bl=[];for(let i=0;i<230;i++){const x=-400+R()*800,z=-26-R()*330;if(Math.hypot((x-HX)/84,(z-HZ)/70)<1||Math.abs(x+72)<40&&z>-60)continue;bl.push([x,z,12+R()*12,8+R()*R()*52])}
  const wT=K.tex(128,128,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle='#6f8ea8';for(let i=0;i<4;i++)for(let j=0;j<5;j++)x.fillRect(i*32+7,j*25+7,18,13)});
  K.inst(new T.BoxGeometry(1,1,1),K.std(0xffffff,.85,{map:wT}),bl.length,(o,c,i)=>{const [x,z,w,h]=bl[i];o.position.set(x,3+h/2,z);o.scale.set(w,h,w);c.setHex([0xe9d9c0,0xd9a48c,0xcfdbe2,0xf0ead8,0xbcd0c0][i%5])});
  for(const [x,z,r,h] of[[-250,-330,190,190],[270,-340,210,230],[20,-470,240,260],[-420,-300,160,150]]){K.add(new T.ConeGeometry(r,h,12,1),K.std(0x6f9c6a,1,{flatShading:true}),x,h/2,z);K.inst(new T.BoxGeometry(9,6,8),K.std(0xffffff,.8),110,(o,c)=>{const a=.2+R()*2.75,y=18+R()*h*.46,q=r*(1-y/h)+1;o.position.set(x+Math.cos(a)*q,y+1,z+Math.sin(a)*q);o.rotation.y=R();c.setHex([0xff9a7a,0x7fc4e8,0xffd66a,0x9ad8a4,0xf0a8c4,0xf5efe0][(R()*6)|0])})}
  // 자갈치시장
  const mk=K.grp(-72,3,-34);K.box(64,15,26,0xf0ead8,0,0,0,mk);K.box(66,2.4,28,0x2f7fb8,0,15,0,mk);for(let i=0;i<8;i++)K.box(5.4,4.2,.3,K.std(0x5f8fae,.3),-27+i*7.7,1,13.1,mk);const sg=K.sign('자갈치시장',40,7,'#1f5f9a','#fff');sg.position.set(0,10.4,13.3);mk.add(sg);
  const PC=[0xe2473a,0x2f8fd0,0xf2b632,0x3aa06a,0xe26aa0];const par=[...Array(11)].map((_,i)=>{const g=K.grp(-104+i*9.4,3.2,-1.5+(i%2)*3.4);K.cyl(.12,.12,4.6,0xd8d8d8,0,0,0,g,8);K.cyl(.2,3.9,1.5,K.std(PC[i%5],.7,{flatShading:true}),0,4.2,0,g,10);g.x0=g.position.x;g.z0=g.position.z;return g});
  par.forEach((g,i)=>{const q=K.grp(g.x0,3,g.z0+2.2);K.box(4.6,1.3,2,0x7a5a3a,0,0,0,q);K.box(4.4,.3,1.8,0xeaf6fc,0,1.3,0,q);for(let j=0;j<5;j++){const f=K.add(new T.SphereGeometry(.42,10,8),K.std([0x7f9fb8,0xe07a5a,0xb8c4cc][(i+j)%3],.3,{metalness:.3}),-1.7+j*.85,1.75,0,q);f.scale.set(.45,.4,1.7)}});
  // 빨간 고무 대야를 탄 아주머니들
  const RED=K.std(0xd6322a,.5,{emissive:0x4a0a06,emissiveIntensity:.4,side:T.DoubleSide});const tub=(c,sc,k)=>{const g=K.grp(),b=K.add(new T.CylinderGeometry(2.7,2.1,1.7,28,1,true),RED,0,.5,0,g);K.add(new T.CylinderGeometry(2.1,2.1,.2,28),RED,0,-.3,0,g);const r=K.add(new T.TorusGeometry(2.72,.17,8,32),RED,0,1.35,0,g);r.rotation.x=Math.PI/2;const d=K.doll({color:c,k:1.9});g.add(d);d.position.y=-.2;const s=K.add(new T.SphereGeometry(.35,16,10,0,6.3,0,1.75),K.std(sc,.8),0,1.55,-.04,d);s.rotation.x=-.25;const p=K.grp(1.1,2,.3,g);K.add(new T.CylinderGeometry(.09,.09,4.2,8),K.std(0xc79a63,.7),0,0,0,p);K.box(.7,1.2,.12,0xc79a63,0,-2.8,0,p);g.d=d;g.p=p;g.scale.setScalar(k);return g};
  const TB=[[0x7a4a9c,0xffd66a],[0x2a8f7a,0xff8fb0],[0xe08a2a,0xffffff],[0x3f6fc4,0xffd66a],[0xc4457a,0x9ad8f0]].map(([c,s],i)=>{const g=tub(c,s,1);g.x0=-58+i*13;g.z0=13+(i%2)*7;return g});
  // 계단에서 가위바위보 하는 둘
  const two=[K.doll({color:0xe0567a,k:2}),K.doll({color:0x3f77c9,hat:0x2a4a7a,k:2})];
  const B=[K.ship({kind:'fishing',len:26,color:0x1f6fd0,wake:false}),K.ship({kind:'fishing',len:22,color:0x2f9a6a,wake:false}),K.ship({kind:'fishing',len:24,color:0xe0a21c,wake:false})];const gull=K.birds(9);
  const LV=[[0,.2],[L(0)+1.1,.2],[X(1)-.6,7.4],[L(3)+.5,7.4],[L(4),17],[X(4)+.4,41],[L(5)+1.6,51],[L(6)-.1,57],[L(6)+1.3,65],[DUR,65]];
  const cam=[[0,-86,13,46,-52,9,-10],[X(0),-52,15,48,-40,9,-8],[L(1)+2,-34,16,50,-38,10,-6],[L(2)-.2,-34,15,43,-22,9.4,6],[X(2)+.9,-8,14,44,-10,10,8],[L(3)+1.4,-46,44,132,18,58,-60],[X(3)+1,-34,48,122,24,56,-60],[L(4)+1.2,14,44,42,32,31,-36],[X(4)+.9,25,64,26,33,41,-42],[L(5)+1.6,64,74,44,34,58,-62],[X(5)+.8,62,82,62,34,70,-66],[L(6)+1.2,20,100,132,30,96,-66],[X(6),-14,98,150,28,100,-66],[L(7)+1.4,-44,90,172,22,104,-70],[DUR,-70,84,186,16,106,-70]];
  return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),44);K.sched([[0,'day'],[L(4)+2,'gold',9],[L(6)-.4,'dusk',4]],t,3,420,3200,130,20,30,-20);K.note('',0);
    const lv=key(LV,t)[0];near.position.y=lv;near.up(t,.45);far.position.y=lv-1.1;const h=(x,z)=>lv+near.h(x,z,t,.45)*.5;
    TB.forEach((g,i)=>{const go=sm(L(3),X(4),t),x=g.x0+3*Math.sin(t*.5+i*2)+go*(58-i*6),z=g.z0+2.4*Math.cos(t*.6+i)+go*16*(i%2?1:.2),y=Math.max(3.4,h(x,z)+.3),f=sm(3.6,5.4,lv);g.position.set(x,y,z);g.rotation.set(.05*f*Math.sin(t*1.7+i),.4*Math.sin(t*.4+i)+.3,.06*f*Math.cos(t*1.9+i));g.p.rotation.set(.75*Math.sin(t*3+i)*f,0,-.35);g.d.position.y=-.2+.12*Math.abs(Math.sin(t*3+i))*(1-f)});
    par.forEach((g,i)=>{const f=sm(6.4,7.5,lv),d=sm(L(3),L(5),t);g.position.set(g.x0+f*2*Math.sin(t*.4+i)-d*26,Math.max(3.2,mix(3.2,lv-3.4+.2*Math.sin(t*1.6+i),f)),g.z0+d*(i%3)*10);g.rotation.z=.16*f*Math.sin(t*.9+i)});
    B.forEach((g,i)=>{const x=[-20,-112,84][i]+[4,3,-3][i]*Math.sin(t*.3+i)+[30,40,10][i]*sm(L(5),L(7),t),z=[42,30,26][i]+[-6,10,6][i]*sm(L(5),L(7),t);g.position.set(x,h(x,z)-.2,z);g.rotation.set(.03*Math.sin(t*1.2+i),[.25,-.3,2.9][i],.03*Math.cos(t+i));const n=sm(L(6)+1,L(7),t);g.lamps.forEach(m=>m.emissiveIntensity=.7+2*n)});
    // 물보다 몇 칸 위에서 한 칸씩 오른다
    const st=clamp((lv+5)/46,0,1),up=sm(L(3)+.6,L(3)+1,t);two.forEach((d,i)=>{const u=clamp(st+.03*i+.02*Math.sin(t*1.4+i*3)),y=mix(3.4,48.6,u);d.visible=t>L(3)-.4&&lv<46.5;d.position.set(HX-1.9+i*3.8,y+.35*Math.abs(Math.sin(t*4.2+i*1.57)),mix(ZF,ZT,u)+.3);d.rotation.y=Math.PI*.5*(i?-1:1)});
    gull(t,mix(-20,30,sm(L(3),L(6),t)),lv+26,-8,34,1.6);
    const on=sm(L(6)+1.3,L(7)+.4,t);lamp.material.opacity=.95*on;bM.opacity=.62*on;bm.rotation.y=.5+t*.75;bm.visible=on>.01;tw.material.emissiveIntensity=.12+1.6*on;
    K.hud(Math.floor(lv+.02)+'m','올라온 바닷물',sm(.5,.9,t));
    K.lab('y','용두산',HX-24,54,HZ+20,sm(L(3)+1.4,L(3)+1.8,t)*(1-sm(L(4)+.2,L(4)+.6,t)));K.lab('t','부산타워',HX+6,184,HZ,sm(L(6)+1.2,L(6)+1.6,t)*(1-sm(L(7)+.2,L(7)+.6,t)))}}
export const cues=(L,X,DUR)=>[[0,'wind',.05,DUR,380,.6,1],[.4,'horn',.2,140,1.3],[L(0)+1.3,'whoosh',.2,3.4,120,520],[L(1)+.6,'rise',.1,2.4,160,320],[L(2),'pop',.24,520],[L(2)+.4,'pop',.22,600],[L(2)+.8,'pop',.22,680],[L(2)+1.8,'drip',.2,560],[L(3)+.6,'whoosh',.24,3.4,100,560],...[...Array(14)].map((_,i)=>[L(4)+.3+i*.42,i%2?'tick':'pop',i%2?.2:.12,420+i*22]),[L(4)+.2,'rise',.12,X(4)-L(4),150,420],[L(5)+1.4,'drip',.3,420],[L(5)+1.7,'drip',.24,540],[L(6)-.2,'whoosh',.22,1.8,120,620],[L(6)+1.3,'bell',.2,560,1.8],[L(7)+.2,'horn',.22,118,1.6],[L(7)+2.2,'horn',.16,150,1.3]];
