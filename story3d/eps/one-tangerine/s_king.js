import {sm,mix,path,back,clamp} from './lib.js';
// ── 요 녀석(모든 장면에서 같은 코드) ── 반지름 1짜리 귤. 주인공만 진한 주황에 잎사귀 하나
const kitG=K=>{const {T,R}=K;const G={};
 const geo=new T.SphereGeometry(1,36,24),P=geo.attributes.position;
 for(let i=0;i<P.count;i++){let x=P.getX(i),y=P.getY(i),z=P.getZ(i);const r=Math.hypot(x,z);y=y*.82-Math.sign(y)*.13*Math.exp(-((r/.3)**2));P.setXYZ(i,x,y,z)}
 geo.computeVertexNormals();G.geo=geo;
 const skin=K.tex(512,256,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<2600;i++){x.fillStyle=i%3?'rgba(190,90,10,.22)':'rgba(255,255,220,.5)';x.beginPath();x.arc(R()*w,R()*h,.8+R()*1.3,0,7);x.fill()}});
 G.hm=K.std(0xff5c06,.36,{map:skin,emissive:0xff3c00,emissiveIntensity:.2});G.om=K.std(0xff9d2c,.5,{map:skin,emissive:0xff7a10,emissiveIntensity:.08});
 const gr=K.std(0x3f8f34,.7),gd=K.std(0x6f8a3c,.8);G.gr=gr;G.gd=gd;
 const lg=(l=1.9,w=.5,b=.55)=>{const g=new T.PlaneGeometry(1,1,6,12),q=g.attributes.position;for(let i=0;i<q.count;i++){const u=q.getX(i)*2,v=q.getY(i)+.5;const ww=w*Math.pow(Math.sin(Math.PI*Math.min(1,.04+v*.96)),.8);q.setXYZ(i,u*ww,b*Math.sin(v*2)*.9+Math.abs(u)*ww*.35,v*l)}g.computeVertexNormals();return g};G.leafG=lg;
 const lt=K.tex(64,128,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.strokeStyle='rgba(235,255,190,.95)';x.lineWidth=3;x.beginPath();x.moveTo(w/2,0);x.lineTo(w/2,h);x.stroke();x.lineWidth=1.4;x.globalAlpha=.6;for(let i=0;i<8;i++)for(const s of[-1,1]){x.beginPath();x.moveTo(w/2,h-i*15);x.lineTo(w/2+s*30,h-i*15-16);x.stroke()}});
 G.lm=K.std(0x37a02e,.45,{side:T.DoubleSide,map:lt,emissive:0x1f7a18,emissiveIntensity:.22});
 const star=(p,k=1)=>{K.cyl(.17*k,.2*k,.07,gr,0,.64,0,p,10);for(let i=0;i<5;i++){const a=i/5*6.28;const q=K.add(new T.ConeGeometry(.08*k,.26*k,5),gr,Math.cos(a)*.2*k,.69,Math.sin(a)*.2*k,p);q.rotation.set(Math.sin(a)*1.5,0,-Math.cos(a)*1.5)}};
 // hero=true 면 주인공
 G.one=(k,p,hero=false)=>{const g=K.grp(0,0,0,p);g.scale.setScalar(k);g.b=K.add(geo,hero?G.hm:G.om,0,0,0,g);star(g);if(hero){g.leaf=K.grp(0,.72,0,g);const q=K.add(lg(),G.lm,0,0,0,g.leaf);q.rotation.y=.9;g.leaf.q=q}return g};
 // 뭉치
 G.many=(n,f,p)=>K.inst(geo,G.om,n,(o,c,i)=>{f(o,c,i);const v=.9+R()*.16;c.setRGB(v,v*(.93+R()*.1),v)},p);
 return G};
export default function(K,L,X,DUR){const {T,R,S,C}=K;const G=kitG(K);
 // ① 돌 창고(x=-300, 귤 크기 세상을 .12로 줄여 사람 크기로)  ② 옛날 귤밭(x=0)  ③ 궁궐 마당(x=300)
 const st=K.std(0x55585e,1,{flatShading:true}),WX=-300;
 K.ground(1600,['#a98b64','#c4a980','#b08f66','#9fae6a'],80,'#b3a06c');
 const W=K.grp(WX,0,0);K.box(26,.2,20,0x8a7356,0,-.05,0,W);
 const stone=(n,f)=>K.inst(new T.IcosahedronGeometry(1,0),st,n,(o,c,i)=>{const p=f(i);if(p[3])o.scale.setScalar(.01);else o.scale.set(.78+R()*.2,.56+R()*.12,.6);o.position.set(p[0],p[1],p[2]);o.rotation.set(R()*.6,R()*6,R()*.6);const v=.7+R()*.5;c.setRGB(v,v,v)},W);
 stone(260,i=>{const x=-13+(i%26)*1.02+((i/26|0)%2)*.5,y=.4+(i/26|0)*.82;return[x,y,-6.5,Math.abs(x-3.6)<2.5&&y>2.5&&y<6.3]});stone(130,i=>[-9.6,.4+(i/13|0)*.82,-6+(i%13)*1.02]);stone(130,i=>[11.4,.4+(i/13|0)*.82,-6+(i%13)*1.02]);
 K.box(24,.4,16,0x4a3524,0,8.4,0,W);for(let i=0;i<5;i++)K.box(.45,.5,15,0x6b4a34,-8.6+i*4.6,7.9,0,W);
 const sky=new T.MeshBasicMaterial({color:0xffffff}),win=new T.Mesh(new T.PlaneGeometry(3.6,3),sky);win.position.set(3.6,4.4,-6.75);W.add(win);K.box(3.9,.25,.8,0x6b4a34,3.6,2.75,-6.4,W);K.box(3.9,.25,.8,0x6b4a34,3.6,5.9,-6.4,W);for(const q of[-1.85,1.85])K.box(.25,3.2,.8,0x6b4a34,3.6+q,2.85,-6.4,W);K.box(.14,3,.14,0x6b4a34,3.6,2.9,-6.5,W);
 const beam=new T.Mesh(new T.CylinderGeometry(1.5,3.2,9.5,4,1,true),new T.MeshBasicMaterial({color:0xffe6b0,transparent:true,opacity:.16,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}));beam.position.set(1.9,3.1,-3.2);beam.rotation.set(.95,0,.32);W.add(beam);
 const wl=new T.PointLight(0xffe0b0,60,40,1.4);wl.position.set(2.6,6.2,2);W.add(wl);const lampG=K.glow(0xffcf7a,2.4,-4.5,6.6,-1,W,.8);K.cyl(.25,.4,.35,0x2c3036,-4.5,6.7,-1,W);const wl2=new T.PointLight(0xffa850,46,26,1.5);wl2.position.set(-4,5.6,2);W.add(wl2);
 // 노란 귤 상자
 const ym=K.std(0xf2b51f,.6),yd=K.std(0xd3940f,.7);const crate=(x,y,z,ry,p,full=true)=>{const g=K.grp(x,y,z,p);g.rotation.y=ry;K.box(4,.16,2.8,yd,0,0,0,g);for(const s of[-1,1]){for(let k=0;k<3;k++){K.box(4,.42,.14,ym,0,.1+k*.58,s*1.4,g);K.box(.14,.42,2.8,ym,s*2,.1+k*.58,0,g)}for(const q of[-1,1])K.box(.3,1.8,.3,ym,s*1.92,0,q*1.32,g);K.box(.1,1.6,.18,yd,s*.7,.1,1.4,g)}if(full){K.box(3.7,1.0,2.5,0xd97f1a,0,.15,0,g);G.many(40,(o,c,i)=>{o.position.set(-1.6+(i%8)*.46+R()*.08,1.45+R()*.12+(i>31?.12:0),-1.02+((i/8)|0)*.51);o.scale.setScalar(.3);o.rotation.set(R(),R()*6,R())},g)}return g};
 crate(0,0,1,.08,W);crate(-4.6,0,-.4,-.1,W);crate(-4.4,1.9,-.4,.06,W);crate(-5.2,0,-3.6,.1,W);crate(-5,1.9,-3.6,0,W);crate(-5,3.8,-3.6,.1,W);crate(6.8,0,-3.2,-.12,W);crate(7,1.9,-3.2,.05,W);crate(6.6,0,.6,.2,W);crate(-.6,0,-4,0,W);
 const hero=G.one(.42,W,true);hero.position.set(.35,1.98,1.45);
 const dust=K.fall(60,[9,6,7],new T.SphereGeometry(.03,5,4),new T.MeshBasicMaterial({color:0xffe9b8}));
 const flash=K.glow(0xffd98a,1,0,0,0,S,0);flash.material.depthTest=false;
 // ② 옛날 귤밭
 const dk=K.std(0x2f6b33,1,{flatShading:true}),lm=K.std(0x3f8f38,.6,{side:T.DoubleSide}),bark=K.std(0x6b5138,1),lf=G.leafG(.62,.17,.14);
 const tagT=K.tex(64,96,(x,w,h)=>{x.fillStyle='#fffaf0';x.fillRect(0,0,w,h);x.fillStyle='#2a2320';for(let i=0;i<4;i++)x.fillRect(22+(i%2)*6,16+i*17,20-(i%3)*5,6);x.fillStyle='#c8321e';x.fillRect(38,74,14,14)});
 const tagM=new T.MeshStandardMaterial({map:tagT,side:T.DoubleSide,roughness:.9,emissive:0xffffff,emissiveMap:tagT,emissiveIntensity:.25});
 const FR=[];const tree=(x,z,s,n,fr,main)=>{const g=K.grp(x,0,z);g.scale.setScalar(s);K.cyl(.22,.42,2.2,bark,0,0,0,g,9);for(const[a,b,c,k]of[[0,0,0,1],[-1.1,.4,.2,.72],[1.1,.3,.2,.74],[.1,1,0,.7]])K.add(new T.IcosahedronGeometry(1.7*k,2),dk,a,3.3+b,c,g);const on=(f)=>{const a=f?R()*3.1:R()*6.28,u=R()*1.6-.75,q=Math.sqrt(Math.max(0,1-u*u));return[Math.cos(a)*q*2.3,3.45+u*1.8,Math.sin(a)*q*1.9]};K.inst(lf,lm,n,(o,c)=>{o.position.set(...on());o.rotation.set(R()*1.4-.4,R()*6.28,R()-.5);o.scale.setScalar(.8+R()*.6);const v=.75+R()*.5;c.setRGB(v,v,v*.9)},g);
  if(main){for(let i=0;i<fr;i++){let p,a,u,tr=0;do{a=.3+R()*2.55;u=-.78+R()*1.45;const q=Math.sqrt(1-u*u);p=[Math.cos(a)*q*2.5,3.35+u*1.85,Math.sin(a)*q*2.15]}while(tr++<60&&FR.some(e=>Math.hypot(e.p[0]-p[0],e.p[1]-p[1])<.68));const o=K.grp(...p,g);const f=G.one(.27,o);const tg=K.grp(0,-.2,.22,o);const m=new T.Mesh(new T.PlaneGeometry(.34,.5),tagM);m.position.y=-.27;tg.add(m);K.cyl(.012,.012,.2,0xffffff,0,-.03,0,tg,5);FR.push({f,tg,p})}}else G.many(fr,o=>{o.position.set(...on(1));o.scale.setScalar(.27)},g);return g};
 const main=tree(0,-2,1.15,520,24,true);tree(-8.5,-7,1.1,300,20);tree(8.8,-8,1.2,300,20);tree(-15,-13,1.2,220,18);tree(16,-14,1.1,220,18);tree(0,-16,1.2,220,18);
 K.inst(new T.IcosahedronGeometry(1,0),st,150,(o,c,i)=>{o.position.set(-27+(i%50)*1.1+R()*.3,.35+(i/50|0)*.62,-11-(i%3)*.1);o.scale.set(.75,.48,.6);o.rotation.set(R(),R()*6,R());const v=.8+R()*.5;c.setRGB(v,v,v)});
 // 초가집
 for(const[x,z,r]of[[-19,-22,.3],[15,-25,-.3],[27,-20,-.6]]){const g=K.grp(x,0,z);g.rotation.y=r;K.box(7,2.4,5,0xd9c39a,0,0,0,g);K.box(1.2,1.8,.2,0x6b4a34,0,0,2.5,g);const c=K.add(new T.SphereGeometry(1,24,12,0,6.29,0,1.57),K.std(0xc9a55a,1),0,2.1,0,g);c.scale.set(4.8,2.5,3.7)}
 const HL=K.grp(0,0,0);K.hills(12,190,300,30,62,0x6f9a5a,HL);const cl=K.clouds(9,900,170,90,300,.85);
 // 갓 쓴 사람
 const gat=(g)=>{const m=K.std(0x17171c,.5);K.cyl(.78,.8,.05,m,0,1.66,0,g,28);K.cyl(.24,.3,.42,m,0,1.68,0,g,18)};const man=(col,x,z,p=S,k=1.25)=>{const g=K.doll({color:col,x,z,k},p);gat(g);K.box(.72,.1,.64,0x2a2a32,0,.86,0,g);return g};
 const off=man(0xb8322a,4.1,3.0);const book=K.grp(4.0,1.35,3.7);K.box(1.15,.07,.85,0x2d4f86,0,0,0,book);const pg=K.box(1.05,.06,.76,0xfffaf0,0,.07,0,book);for(let i=0;i<5;i++)K.box(.05,.02,.5,0x2a2320,-.36+i*.18,.13,0,book);book.rotation.set(.55,-.4,0);const br=K.grp(4.35,1.75,3.7);K.cyl(.045,.045,.8,0x8a5a34,0,0,0,br,8);K.cyl(.07,.01,.22,0x17171c,0,-.2,0,br,8);
 const own=K.doll({color:0xf0e6d0,x:-6,z:2.6,k:1.25});K.cyl(.33,.33,.12,0xffffff,0,1.62,0,own,18);const g1=man(0x2f4a7a,-9,1.2),g2=man(0x2f4a7a,-9,4.2);const spear=[g1,g2].map(g=>{const s=K.grp(.55,0,.2,g);K.cyl(.045,.045,3,0x8a5a34,0,0,0,s,8);K.add(new T.ConeGeometry(.13,.5,6),0?0:K.std(0xd7dee6,.3,{metalness:.3}),0,3.2,0,s);return s});
 const pk=G.one(.34,S);const gf=K.grp(-3.3,0,2.7);K.box(3,.7,1.9,0x9c2f22,0,0,0,gf);K.box(3.2,.12,2.1,0x6b1f18,0,.7,0,gf);const gm=K.std(0xf2c04a,.35,{metalness:.35,emissive:0x8a5a00,emissiveIntensity:.35});K.cyl(1.05,.8,.18,gm,0,1.05,0,gf,26);K.cyl(.3,.5,.3,gm,0,.8,0,gf,16);G.many(23,(o,c,i)=>{const lay=i<12?0:i<20?1:i<22?2:3,j=[i,i-12,i-20,0][lay],n=[12,8,2,1][lay],r=[.72,.45,.17,0][lay];o.position.set(Math.cos(j/n*6.28)*r,1.42+lay*.3,Math.sin(j/n*6.28)*r);o.scale.setScalar(.25)},gf);const gg=K.glow(0xffd98a,5,0,1.6,-.4,gf,.5);
 // ③ 궁궐
 const P=K.grp(300,0,0);K.hills(11,120,190,22,46,0x6a9a68,P);K.box(46,.12,40,0xcfc4ae,0,-.02,0,P);const red=K.std(0xb23a2a,.7),grn=K.std(0x2f7f6a,.7),tile=K.std(0x3a4149,.8);K.box(24,1.5,9,0xbab2a2,0,0,-13,P);K.box(8,.75,2.4,0xc9c2b4,0,0,-7.6,P);for(const x of[-10,-6,6,10])for(const z of[-9.4,-16])K.cyl(.45,.45,7,red,x,1.5,z,P,16);K.box(21.5,6.6,.5,0x9c3428,0,1.5,-16.4,P);K.box(22.5,.8,.7,grn,0,7.7,-9.4,P);K.box(22.5,.5,.8,0xe0a21c,0,8.5,-9.4,P);
 for(let k=0;k<6;k++){const w=28-k*2.0,d=13.5-k*2.1;K.box(w,.62,d,tile,0,9+k*.58,-13,P)}K.box(17.5,.7,.8,0xe9e4d8,0,12.4,-13,P);for(const s of[-1,1])for(const q of[-1,1]){const e=K.box(3.4,.5,1.4,tile,s*14.3,9.35,-13+q*6.2,P);e.rotation.z=s*.32}
 const gold=K.std(0xf2c04a,.35,{metalness:.35,emissive:0x8a5a00,emissiveIntensity:.35});const scr=K.tex(512,256,(x,w,h)=>{x.fillStyle='#2f6fa8';x.fillRect(0,0,w,h);x.fillStyle='#2f8a5b';for(const[a,b]of[[60,120],[160,70],[256,40],[352,70],[452,120]]){x.beginPath();x.moveTo(a-90,h);x.lineTo(a,b);x.lineTo(a+90,h);x.fill()}x.fillStyle='#e23b2e';x.beginPath();x.arc(420,50,24,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(92,50,24,0,7);x.fill()});K.box(7.6,4.2,.2,new T.MeshStandardMaterial({map:scr,emissive:0xffffff,emissiveMap:scr,emissiveIntensity:.4}),0,2,-15.6,P);
 K.box(3,.5,2.2,gold,0,1.5,-13.4,P);K.box(3,2.6,.35,gold,0,1.9,-14.5,P);K.rbox(2.2,.4,1.6,.15,0xc8321e,0,2,-13.3,P);const tray=K.grp(0,1.5,-10.2,P);K.cyl(1.9,1.5,.25,gold,0,.9,0,tray,28);K.cyl(.5,.9,.9,gold,0,0,0,tray,18);G.many(34,(o,c,i)=>{const lay=i<18?0:i<29?1:2,j=lay==0?i:lay==1?i-18:i-29,r=[1.25,.8,.35][lay],n=[18,11,5][lay];o.position.set(Math.cos(j/n*6.28)*r*(j%2?1:.62),1.42+lay*.46,Math.sin(j/n*6.28)*r*(j%2?1:.62));o.scale.setScalar(.34)},tray);
 const SC=[...Array(15)].map((_,i)=>{const x=-8+(i%5)*4,z=(i/5|0)*3.1-2.6;const g=man(0x7fb0c8,x,z,P,1.15);const pap=K.box(1.5,.05,1.05,0xfffaf0,x,.04,z+1.35,P);for(let k=0;k<4;k++)K.box(.06,.02,.6,0x2a2320,x-.45+k*.28,.09,z+1.35,P);const f=G.one(.36,P);return{g,x,z,f,pap,i}});
 // 카메라
 const A=[[0,WX+1.6,6.4,11.5,WX-.3,2.4,0],[X(0),WX+1.6,4.4,7.2,WX+.3,2.0,1.2],[L(1)+1,WX-1.4,3.9,6.2,WX+.3,1.95,1.2],[X(1)+.5,WX+.2,2.9,3.9,WX+.35,1.95,1.4]];
 const B=[[L(2)-.4,-5,2.6,11.5,0,3.6,-2],[X(2),-1.5,2.8,9.2,-.6,2.7,-1],[L(3)+2,1.6,3.0,10.2,.9,2.5,0],[X(3)+.6,-1.4,3.5,8.8,.5,2.5,-.5]];
 const D=[[L(4)-.2,-6.5,3.5,11.5,-1.2,2.4,.5],[L(4)+3,-3.6,2.9,10,-1.2,2.1,1],[X(4)+.3,-1,3.6,10.8,-1.4,2.2,1]];
 const E=[[L(5)-.2,300+7,7,13.5,300,3.8,-10],[L(5)+3.4,300+2,5.6,12.5,300,2.8,-7],[X(5)+.6,300-6,4.6,10.5,300-1,1.6,-1]];
 const F=[[L(6)-.2,-3.8,2.2,7,-1.4,1.55,0],[DUR,-6.6,3.6,12,-1.2,1.9,-1]];
 return t=>{const q=t<L(2)-.35?A:t<L(4)-.15?B:t<L(5)-.15?D:t<L(6)-.15?E:F;const c=path(q,t);K.cam(c.slice(0,3),c.slice(3,6),46);K.note('',0);
  const day=.5+.5*Math.cos((t-L(0))*3.9),in1=q==A;W.visible=in1;P.visible=q==E;HL.visible=q!=E&&!in1;
  if(in1){const d=t<X(0)+.4?day:1;K.env('gray','night',.55+.4*(1-d),60,400,16,WX,2,0);sky.color.setRGB(mix(.05,1,d),mix(.08,.93,d),mix(.25,.78,d));beam.material.opacity=.26*d;wl.intensity=9+19*d;lampG.material.opacity=.35+.55*(1-d);wl2.intensity=17}
  else{wl.intensity=wl2.intensity=0;q==F?K.env('gold','dusk',sm(L(6),L(6)+2.5,t)*.75,90,700,18,0,2,0):q==E?K.env('day','gold',.35,120,900,24,300,3,-4):K.env('gold','gold',0,90,700,18,0,2,0)}
  const wk=clamp((t-L(0))/(X(0)-L(0)));dust(t,.05,WX+2,.6,-1,in1?1:0);
  hero.rotation.set(.1,-.4+.1*Math.sin(t),.05*Math.sin(t*1.6)+(t>L(1)?.12*Math.sin(t*5)*sm(L(1),L(1)+.4,t)*(1-sm(L(1)+2,L(1)+2.6,t)):0));hero.leaf.rotation.z=.12*Math.sin(t*2.7);
  const fl=sm(X(1)-.1,L(2)-.4,t)*(1-sm(L(2)-.3,L(2)+.5,t));flash.visible=fl>.01;flash.material.opacity=fl;flash.scale.setScalar(1+26*fl);flash.position.set(...(in1?[WX+.35,2,1.6]:[c[0]*.5,3,c[2]-5]));
  // 세기: 하나씩 꼬리표
  const t0=L(3)+.9,dt=(X(3)+.2-t0)/FR.length;let cnt=0;FR.forEach((e,i)=>{const a=t0+i*dt,k=back(a,a+.35,t);if(t>a)cnt++;e.tg.visible=k>.01;e.tg.scale.setScalar(Math.max(.01,k));e.tg.rotation.z=.14*Math.sin(t*2+i);e.f.rotation.y=i;e.f.scale.setScalar(.27*(1+.35*Math.max(0,1-Math.abs(t-a-.15)*5)))});
  K.hud(cnt+'개','장부에 적는 중',q==B&&t>L(3)+.5?sm(L(3)+.5,L(3)+.9,t)*(1-sm(X(3)+.7,X(3)+1.05,t)):0);
  const old=q==B||q==D||q==F;[off,book,br].forEach(g=>g.visible=(q==B&&t>L(2)-1)||q==D);
  const wr=t>t0&&t<X(3)+.4;br.position.set(4.0+.3*Math.sin(t*3),1.72+.05*Math.sin(t*14)*(wr?1:0),3.72);br.rotation.set(.3,0,-.4+.15*Math.sin(t*13)*(wr?1:0));off.position.y=.05*Math.abs(Math.sin(t*3));off.rotation.y=0;
  const gk2=back(L(2)+1.6,L(2)+2.3,t)*(1-sm(L(3)-.3,L(3)+.3,t));gf.visible=q==B&&gk2>.01;gf.scale.setScalar(Math.max(.01,gk2));gg.material.opacity=.45+.15*Math.sin(t*3);
  // 주인이 하나 따면
  own.visible=q!=E&&(q!=B);const go=sm(L(4)-.2,L(4)+1.3,t),bk=sm(L(4)+2.3,L(4)+3,t);if(q==F)own.position.set(-1.7,.03*Math.sin(t*1.5),1.5);else own.position.set(mix(-6,-1.5,go)-.7*bk,.1*Math.abs(Math.sin(t*7))*(go<1&&go>0?1:0),mix(3,1.9,go)+.4*bk);
  const gk=sm(L(4)+1.9,L(4)+3,t);g1.visible=g2.visible=q==D;g1.position.set(mix(-12,-4.9,gk),.12*Math.abs(Math.sin(t*8))*(gk<1?1:0),1.4);g2.position.set(mix(-13,-4.4,gk),.12*Math.abs(Math.sin(t*8+1))*(gk<1?1:0),4.0);spear.forEach((s,i)=>s.rotation.z=-.62*sm(L(4)+2.9,L(4)+3.4,t));
  if(q==D){off.position.set(mix(4.1,1.4,gk),.12*Math.abs(Math.sin(t*8))*(gk<1&&gk>0?1:0),2.9);book.position.set(mix(4,1.2,gk),1.35,3.6);br.visible=false}else{off.position.x=4.1;off.position.z=3;book.position.set(4,1.35,3.7)}
  pk.visible=q==D&&t>L(4)+1.2;const up=sm(L(4)+1.2,L(4)+1.7,t),dn=sm(L(4)+3.2,L(4)+4,t);pk.position.set(mix(-1.2,own.position.x+.55,up),mix(2.7,1.9,up)-dn*1.6,mix(1.0,2.5,up)+.4*dn);
  // 나눠 주는 귤
  if(q==E)SC.forEach(e=>{const a=L(5)+1.3+e.i*.17,k=sm(a,a+1.1,t);e.f.visible=t>a;e.f.position.set(mix(0,e.x,k),mix(3.1,.36,k)+4.2*Math.sin(Math.PI*k)*(1-k*.2),mix(-10.2,e.z+.75,k)+.0);e.f.scale.setScalar(.36);const pp=back(L(5)+5+e.i*.05,L(5)+5.5+e.i*.05,t);e.pap.visible=true;e.g.position.y=.16*Math.abs(Math.sin((t-a-1.1)*5))*(t>a+1.1&&t<a+2.4?1:0)})}}
export const cues=(L,X,DUR)=>[[0,'wind',.05,DUR,260,.8,1],[L(1)+2.6,'bell',.12,660,1.4],[X(1),'whoosh',.18,1.2,300,2200],...[...Array(24)].map((_,i)=>[L(3)+.9+i*(X(3)+.2-L(3)-.9)/24,'pop',.12,380+(i%5)*40]),[L(4)+1.2,'pop',.2,520],[L(4)+2,'thud',.2,80,.4],[L(4)+3.1,'clang',.2],[L(4)+3.9,'sad',.12],[L(5)-.1,'bell',.16,392,2.2],...[...Array(15)].map((_,i)=>[L(5)+2.3+i*.17,'pop',.1,420+i*18]),[L(6)+.3,'wind',.09,5,200,1,1.5]];
