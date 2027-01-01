import {sm,mix,path,back,clamp} from './lib.js';
export default function(K,L,X,DUR){const {T,R,S}=K;
const H=1.2,NAVY=0x24386e,WOOD=0xe0b47e;
// 바깥: 논, 길, 시골 마을
K.ground(600,['#c2b05e','#a9b458','#cdb96c'],50,'#b7aa60');
K.box(400,.04,9,K.std(0x8d8476,1),0,0,0);
const move=[],add=(o,x,z,v=11)=>{o.position.x=x;o.position.z=z;move.push([o,x,v]);return o};
for(let i=0;i<36;i++){const g=K.grp(0,0,0);K.box(10,.12,7+R()*5,[0xd9c35c,0x9fbd55,0xc8a84e,0x86ad52][i%4],0,0,0,g);add(g,(i%12)*17+R()*4,-13-(i/12|0)*13)}
for(let i=0;i<34;i++){const g=K.grp(0,0,0),s=.8+R()*.8;K.cyl(.2*s,.3*s,2*s,0x7a5434,0,0,0,g,7);const c=[0x4f8f45,0x6aa548,0x3f7d4a][i%3];K.add(new T.IcosahedronGeometry(1.5*s,1),K.std(c,.9),0,2.8*s,0,g);add(g,R()*200,-9-R()*45)}
for(let i=0;i<12;i++){const h=K.house({w:6,d:5,h:2.8,rh:1.8,wall:[0xf1e6cf,0xe8d5b5,0xf7f0df][i%3],roof:[0xc4523a,0x3f6f9e,0x8a5a3a][i%3],x:0,z:0,ry:R()*.5});add(h,i*17+R()*6,-22-R()*30)}
for(let i=0;i<10;i++){const g=K.grp(0,0,0);K.cyl(.12,.18,8,0x5b4a3c,0,0,0,g,8);K.box(.15,.15,2,0x5b4a3c,0,7.4,0,g);K.box(20,.04,.04,0x333333,10,7.5,0,g);add(g,i*20,-7.5)}
for(let i=0;i<22;i++){const h=9+R()*11;const m=K.add(new T.ConeGeometry(h*1.7,h,9),K.std([0x7f9c8a,0x8fa89a,0x6f9078][i%3],1),0,h/2-.5,0);add(m,i*18,-135-R()*25,1.2)}
K.clouds(14,220,45,20,14,.8);
const sun=K.add(new T.SphereGeometry(3.2,24,16),new T.MeshBasicMaterial({color:0xfff0b0,fog:false}),14,10,-95);const sg=K.glow(0xffb050,26,14,10,-94,S,.6);
// 버스 안
const bus=K.grp(0,H,0);
const wallM=K.std(0xbfe0cc,.7,{emissive:0xff7a20,emissiveIntensity:0}),topM=K.std(0xf4ead2,.7,{emissive:0xff8a30,emissiveIntensity:0}),floorM=K.std(0xa9794f,.85,{emissive:0xff6a10,emissiveIntensity:0});
K.box(18,.22,5.4,floorM,0,-.2,0,bus);for(let i=-4;i<=4;i++)K.box(18,.02,.04,0x7d5636,0,.02,i*.55,bus);
K.box(18.2,.8,5.5,0x2f8a6a,0,-1,0,bus);
K.box(18,1.15,.2,wallM,0,0,-2.6,bus);K.box(18,.12,.34,0x8a5a38,0,1.15,-2.55,bus);K.box(18,.65,.25,topM,0,3.4,-2.6,bus);
for(let x=-9;x<=9;x+=3.6)K.box(.2,2.3,.22,topM,x,1.15,-2.6,bus);
K.box(.2,3.6,5.4,wallM,-9,0,0,bus);
K.box(.2,.6,5.4,wallM,9,0,0,bus);K.box(.25,.55,5.4,topM,9,3.45,0,bus);for(const z of[-2.6,2.6])K.box(.18,2.9,.14,topM,9,.6,z,bus);
K.box(18,.08,.08,0xd9dde2,0,3.25,-1.1,bus);
const straps=[...Array(11)].map((_,i)=>{const g=K.grp(-7.5+i*1.5,3.28,-1.1,bus);K.box(.05,.45,.05,0x6b4a33,0,-.45,0,g);K.add(new T.TorusGeometry(.13,.035,8,18),K.std(0xfff6e0,.5),0,-.58,0,g);return g});
const seat=K.std(0xb8453c,.8);
[-7.4,-5.6,-3.8,2.2,4,5.8,7.6].forEach((x,i)=>{K.box(1,.22,.9,seat,x,.45,-1.95,bus);K.box(.22,1,.9,seat,x-.55,.6,-1.95,bus);K.box(.8,.45,.7,0x555b66,x,0,-1.95,bus);
 if(i%3==0){const d=K.doll({color:[0xc9a23f,0x8d6fb0,0x6f8f5a][i/3|0],k:.85});bus.add(d);d.position.set(x,.3,-1.9);d.rotation.y=-.5}});
// 팔
const up=new T.Vector3(0,1,0),v=new T.Vector3();
const limb=(c,r=.09)=>{const m=K.add(new T.CylinderGeometry(r,r,1,10),K.std(c,.7,{emissive:c,emissiveIntensity:.15}),0,0,0,bus);return (a,b)=>{v.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const n=v.length();m.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);m.scale.y=n;m.quaternion.setFromUnitVectors(up,v.normalize())}};
// 안내양 인형, 주머니, 손
const me=K.doll({color:NAVY,hat:0x1a2750,k:1});bus.add(me);
const armR=limb(NAVY),armL=limb(NAVY);
const leather=K.std(0x8a5530,.6,{side:T.DoubleSide,emissive:0x2a1608});
const pouch=K.grp(0,0,0,bus);K.add(new T.CylinderGeometry(.25,.19,.26,24,1,true),leather,0,0,0,pouch);K.cyl(.19,.19,.02,0x5a3418,0,-.13,0,pouch,24);
K.add(new T.TorusGeometry(.25,.025,8,28),K.std(0xd9b36a,.4,{metalness:.5}),0,.13,0,pouch).rotation.x=Math.PI/2;
const coinGeo=new T.CylinderGeometry(.08,.08,.028,20),gold=K.std(0xffcf4a,.3,{metalness:.55,emissive:0x6a4200}),silver=K.std(0xe4e8ee,.3,{metalness:.55,emissive:0x333a44});
const inC=[...Array(22)].map((_,i)=>{const a=i*2.4,r=.15*Math.sqrt((i%11)/11),m=K.add(coinGeo,i%3?gold:silver,Math.cos(a)*r,0,Math.sin(a)*r,pouch);m.userData={y:-.02+(i/11|0)*.07+R()*.03,p:R()*6,rx:R()-.5,rz:R()-.5};return m});
const hand=K.grp(0,0,0,bus),hm=K.std(WOOD,.6,{emissive:0x3a2410});
K.rbox(.34,.07,.28,.03,hm,0,-.07,0,hand);for(let i=0;i<4;i++)K.rbox(.06,.06,.16,.025,hm,-.12+i*.08,-.055,.2,hand);K.rbox(.16,.06,.07,.025,hm,.22,-.05,.04,hand);
const ch=[...Array(6)].map((_,i)=>K.add(coinGeo,i%2?silver:gold,0,0,0,bus));
const glint=K.glow(0xfff2a0,1,0,0,0,bus,0);
// 차표
const paint=(x,ox,w,h,n)=>{x.fillStyle='#fff2cf';x.fillRect(ox,0,w,h);x.strokeStyle='#2f7a55';x.lineWidth=7;x.strokeRect(ox+9,9,w-18,h-18);x.fillStyle='#24543d';x.textAlign='center';x.font='800 38px P';['회','수','권'].forEach((c,j)=>x.fillText(c,ox+w/2,60+j*42));x.fillStyle='#c4453a';x.font=(n?'800 56px P':'800 28px P');x.fillText(n||'학생',ox+w/2,n?220:215)};
const strip=K.tex(1200,256,(x,w,h)=>{for(let i=0;i<10;i++){paint(x,i*120,120,h);x.fillStyle='#333';for(let y=4;y<h;y+=20)x.fillRect(i*120-2,y,4,11)}});
const oneT=K.tex(128,256,(x,w,h)=>paint(x,0,w,h));
const bm=map=>new T.MeshBasicMaterial({map,side:T.DoubleSide,color:0xeeeeee});
const W=6.2,PW=W/11,big=K.grp(0,1.9,1.8,bus);
const pcs=[...Array(11)].map((_,i)=>{const g=new T.PlaneGeometry(PW,1.5),u=g.attributes.uv;for(let j=0;j<u.count;j++)u.setX(j,(i+u.getX(j))/11);
 const a=K.add(g,bm(strip),0,0,0,big),b=K.add(new T.PlaneGeometry(PW,1.5),bm(K.tex(128,256,(x,w,h)=>paint(x,0,w,h,String(i+1)))),0,0,0,big);return[a,b]});
const sc=K.grp(0,0,0,big),steel=K.std(0xdfe5ec,.25,{metalness:.6,emissive:0x444a55}),red=K.std(0xe0483a,.4,{emissive:0x551008});
const halves=[1,-1].map(s=>{const g=K.grp(0,0,s*.03,sc);K.add(new T.ConeGeometry(.08,.8,4),steel,0,-.38,0,g).rotation.z=Math.PI;K.box(.09,.55,.05,steel,0,0,0,g);K.add(new T.TorusGeometry(.19,.055,8,24),red,0,.72,0,g);return g});
const cut=i=>L(4)+.8+i*.25;
// 견주는 두 장
const cmp=[1.05,.72].map((w,i)=>{const g=K.grp(i?1.05:-.35,.55,.9,bus);K.add(new T.PlaneGeometry(w,2.1),bm(oneT),0,1.05,0,g);K.box(w,.09,.09,i?0xe0483a:0x2f7a55,0,-.16,0,g);return g});
// 학생
const stu=K.grp(-2.3,0,.1,bus),uni=K.std(0x30333f,.8,{emissive:0x0c0d14});
K.cyl(.22,.38,1.15,uni,0,0,0,stu,18);const head=K.grp(0,1.43,0,stu);K.add(new T.SphereGeometry(.29,24,18),hm,0,0,0,head);
K.cyl(.26,.3,.17,0x17191f,0,.17,0,head,20);K.box(.24,.04,.34,0x0d0e12,.32,.17,0,head);K.box(.03,.07,.09,0xffd24a,.29,.22,0,head);
for(let i=0;i<3;i++)K.add(new T.SphereGeometry(.035,8,8),gold,.34-i*.03,.9-i*.22,0,stu);
const sArm=limb(0x30333f),sHand=K.add(new T.SphereGeometry(.11,16,12),hm,0,0,0,bus);
const tk=K.add(new T.PlaneGeometry(.26,.66),bm(oneT),0,0,0,bus);
// 저 앞 새까만 정류장
const stop=K.grp(60,0,.2);const cp=[...Array(54)].map((_,i)=>[(i/9|0)*.95+R()*.3,(i%9-4)*.55+R()*.2,1.05+R()*.2]);
K.box(7,1.1,6,0x9a948a,2.4,0,0,stop);
const dm=K.std(0xffffff,.9),cols=[0x222838,0x35303a,0x1d2430,0x453a34];
K.inst(new T.CylinderGeometry(.22,.4,1.15,10),dm,54,(o,c,i)=>{const [x,z,s]=cp[i];o.position.set(x,1.1+(i/9|0)*.16+.57*s,z);o.scale.setScalar(s);c.setHex(cols[i%4])},stop);
K.inst(new T.SphereGeometry(.3,12,10),dm,54,(o,c,i)=>{const [x,z,s]=cp[i];o.position.set(x,1.1+(i/9|0)*.16+1.42*s,z);o.scale.setScalar(s);c.setHex(cols[(i+1)%4])},stop);
K.cyl(.08,.08,4.1,0xeeeeee,-.6,0,-2.4,stop,10);K.add(new T.CylinderGeometry(.48,.48,.1,24),K.std(0xffc62e,.5,{emissive:0x7a5200}),-.6,4.3,-2.4,stop).rotation.z=Math.PI/2;
const lamp=new T.PointLight(0xff8a30,0,24,1.4);lamp.position.set(1,H+3,1.5);S.add(lamp);

const cam=[[0,3.6,2.6,7.6,2.8,1.3,0],[L(0)+4,.4,2.4,5.6,.1,1.2,.2],[L(1)-.3,.2,2.4,5,0,1.15,.3],[L(1)+1,.15,2.3,3.2,0,.98,.45],[X(2),-.15,2.3,3,-.05,1,.5],
 [L(3)+1,-.8,2.5,6,-1.1,1.35,0],[L(3)+5.2,-1.3,2.1,4.4,-1.35,1.25,.3],[L(4),0,2.1,7.5,0,1.65,1.8],[X(4)+.6,.2,2.15,7.2,0,1.65,1.8],
 [L(5)+.6,-.2,2.35,6.7,-.2,1.5,.6],[X(5),-1.5,2.2,5.8,-.3,1.5,.6],[L(6)+1,-1,2.7,8.8,1.5,1.7,-2],[L(6)+3.2,.8,2.7,1.5,11,1.6,-.5],[DUR,4.2,2.6,.3,15,1.35,-.3]];
return t=>{
 const jolt=(a,p)=>t>a?p*Math.sin((t-a)*22)*Math.exp(-(t-a)*5):0;
 const J=jolt(L(2)+1,.13)+jolt(L(2)+3.6,.08),rum=Math.sin(t*13)*.006;
 bus.position.y=H+J+rum;
 const c=path(cam,t),fov=mix(44,32,sm(L(6)+2.5,DUR,t));K.cam([c[0],c[1]+H,c[2]],[c[3],c[4]+H+J*.3,c[5]],fov);
 const dk=sm(L(6),L(6)+4,t);K.env('day','dusk',dk*.8,70,420,16,0,0,0);
 move.forEach(([o,x0,s])=>{o.position.x=(((x0-s*t)%200)+200)%200-100});
 const sy=mix(11,1.5,sm(L(6),DUR,t));sun.position.y=sg.position.y=sy;sun.material.color.setRGB(1,mix(.94,.45,dk),mix(.7,.12,dk));sg.material.opacity=.4+.5*dk;
 wallM.emissiveIntensity=.22*dk;topM.emissiveIntensity=.25*dk;floorM.emissiveIntensity=.2*dk;lamp.intensity=30*dk;
 straps.forEach((g,i)=>g.rotation.z=.08*Math.sin(t*3+i*.3)+J*3);
 // 안내양
 const walk=sm(.2,L(0)+4.6,t),go=sm(L(6)+.5,L(6)+2.5,t),walking=walk<1;
 const laugh=t>L(5)+4.6&&t<X(5)?Math.abs(Math.sin(t*7))*.1:0;
 const side=sm(L(5)-.6,L(5),t)*(1-go);
 const mx=mix(mix(mix(5.2,0,walk),2.5,side),7.3,go),mz=mix(mix(0,.3,side),1.25,go);
 me.position.set(mx,(walking?Math.abs(Math.sin(t*6))*.07:0)+laugh,mz);
 const face=sm(L(0)+4.3,L(0)+5,t);
 me.rotation.y=mix(mix(mix(Math.PI,Math.PI*1.5,face),Math.PI*1.3,sm(L(3),L(3)+1,t)),Math.PI*2,go);
 me.rotation.z=walking?Math.sin(t*6)*.04:0;
 const hold=sm(L(1)-.3,L(1)+.5,t)*(1-sm(L(3)-.3,L(3)+.5,t));
 const px=mx+mix(.1,.34,face),py=.82+me.position.y,pz=mz+mix(.5,.46,face);
 pouch.position.set(px,py,pz);pouch.rotation.z=walking?Math.sin(t*6)*.22:Math.sin(t*2.5)*.03+J*1.5;
 const jing=Math.max(walking?.35:0,sm(L(1),L(1)+.3,t)*(1-sm(L(1)+2.6,L(1)+3,t)),Math.min(1,Math.abs(J)*14));
 inC.forEach(m=>{const u=m.userData,h=Math.abs(Math.sin(t*9+u.p))*jing;m.position.y=u.y+h*.2;m.rotation.set(u.rx*(.4+h*3),0,u.rz*(.4+h*3))});
 const hx=mx-.34,hy=1.04+me.position.y,hz=mz+.62;
 hand.visible=hold>.05;hand.position.set(mix(mx-.4,hx,hold),mix(.8,hy,hold),mix(mz+.3,hz,hold));
 armR([mx-.25,1.12+me.position.y,mz+.15],hand.visible?[hand.position.x,hand.position.y-.05,hand.position.z-.15]:[mx-.45,.7,mz+.2]);
 armL([mx+.25,1.12+me.position.y,mz+.15],[px+.08,py+.12,pz-.18]);
 ch.forEach((m,i)=>{const a=L(1)+2.4+i*.45,k=sm(a,a+.4,t),cx=hx-.07+(i%2)*.14,cy=hy+.015+(i/2|0)*.024;
  m.visible=t>a&&hold>.5;let y=mix(py+.15,cy,k)+Math.sin(Math.PI*k)*.3,rx=0;
  for(const [j,p] of[[L(2)+1,.34],[L(2)+3.6,.22]]){const u=(t-j-i*.015)/.75;if(u>0&&u<1){y+=Math.sin(Math.PI*u)*p*(.7+i*.08);rx=Math.sin(Math.PI*u)*(i%2?1.3:-1.1)}}
  m.position.set(mix(px,cx,k),y,mix(pz,hz,k));m.rotation.set(rx,0,rx*.5)});
 const gl=sm(L(2)+4.4,L(2)+4.6,t)*(1-sm(L(2)+5,L(2)+5.6,t));glint.position.set(hx,hy+.12,hz+.1);glint.material.opacity=gl;
 // 학생
 const sv=t>L(3)-.7,come=sm(L(3)-.7,L(3)+.7,t),p5=sm(L(5)-.6,L(5),t),sx=mix(mix(-6.5,-2.3,come),-1.75,p5),szz=mix(.1,.6,p5),yo=sv?0:-30;
 stu.visible=sv;stu.position.set(sx,come<1?Math.abs(Math.sin(t*7))*.07:0,szz);stu.rotation.y=-.5*p5;
 head.rotation.y=sm(L(3)+3.4,L(3)+4,t)*1.9*(1-p5)-p5*.7;head.rotation.z=p5*.1*Math.sin(t*2);
 const give=sm(L(3)+.5,L(3)+1.6,t),scr=sm(L(5)+1,L(5)+1.6,t)*(1-sm(L(6),L(6)+.5,t));
 let h1=[sx+mix(.3,.85,give),mix(.7,1.12,give),szz+mix(.25,.42,give)];
 if(p5>0)h1=[mix(sx+.45,sx-.27+Math.sin(t*14)*.04,scr),mix(.7,1.72+Math.sin(t*14)*.05,scr),szz+.25];
 h1[1]+=yo;sArm([sx+(p5>.5?-.22:.15),1.02+yo,szz+.22],h1);sHand.position.set(...h1);
 tk.visible=t>L(3)+.5&&t<L(4)-.2;const tg=back(L(3)+4.6,L(3)+5.4,t);
 tk.position.set(h1[0]+.14,h1[1]+.2+tg*.12,h1[2]+.08);tk.scale.setScalar(1+.35*tg);tk.rotation.z=-.12+Math.sin(t*3)*.04;
 K.lab('h','홀쭉…?',tk.position.x,tk.position.y+H+.6,tk.position.z,sm(L(3)+5.2,L(3)+5.6,t)*(1-sm(X(3),X(3)+.4,t)));
 // 열 장 → 열한 장
 const bk=back(L(4)-.6,L(4)+.2,t)*(1-sm(L(5)-.7,L(5)-.2,t));big.visible=bk>.02;big.scale.set(Math.max(.01,bk),Math.max(.01,Math.min(1,bk*1.3)),1);
 const G=.055,g=[...Array(10)].map((_,i)=>sm(cut(i),cut(i)+.2,t)*G),tot=g.reduce((a,b)=>a+b,0);let off=0;
 pcs.forEach(([a,b],i)=>{const done=t>L(4)+3.55+i*.07,u=clamp((t-L(4)-3.55-i*.07)/.4,0,1),x=-W/2+(i+.5)*PW+off-tot/2,y=Math.sin(Math.PI*u)*.3;
  a.position.set(x,y,0);b.position.set(x,y,.005);a.visible=!done;b.visible=done;if(i<10)off+=g[i]});
 const ci=clamp((t-cut(0))/.25,0,9),n=Math.floor(ci),fr=ci-n;
 const sxx=-W/2+PW*(1+n+sm(.45,1,fr))+G*(n-4.5);
 sc.visible=t<cut(9)+.35;sc.position.set(Math.min(sxx,W/2-PW+.25),.85-Math.sin(Math.PI*clamp(fr*2,0,1))*.2,.12);
 halves.forEach((h,i)=>h.rotation.z=(i?-1:1)*(.08+.34*Math.abs(Math.cos(t*Math.PI/.25))));
 const ly=1.9+1.25+H;
 K.lab('a','10장짜리',0,ly,1.8,sm(L(4),L(4)+.4,t)*(1-sm(L(4)+2.6,L(4)+3,t)));
 K.lab('b','11장!',0,ly,1.8,sm(L(4)+3.9,L(4)+4.3,t)*(1-sm(L(5)-.8,L(5)-.4,t)));
 cmp.forEach((q,i)=>{const k=back(L(5)-.3+i*.6,L(5)+.4+i*.6,t)*(1-sm(L(6)-.1,L(6)+.5,t));q.visible=k>.01;q.scale.setScalar(Math.max(.01,k));q.rotation.z=i?Math.sin(t*6)*.06*sm(L(5)+3,L(5)+3.5,t):0});
 const l5=sm(L(5)+1.2,L(5)+1.6,t)*(1-sm(L(6)-.4,L(6),t));
 K.lab('c','보통',-.45,2.95+H,.9,l5);K.lab('d','홀쭉',1.15,2.95+H,.9,l5);
 // 새까만 정류장
 stop.visible=t>L(6)-.5;stop.position.x=mix(50,12.5,sm(L(6),DUR-.6,t));
 K.hud('낮 1시','',1);K.note('',0)}}
export const cues=(L,X,DUR)=>[[0,'wind',.05,DUR,300,1,1],...[0,1,2,3,4,5,6,7].map(i=>[L(0)+.4+i*.55,'coin',.08]),
 ...[0,1,2,3,4,5,6,7,8].map(i=>[L(1)+.2+i*.24,'coin',.11]),...[0,1,2,3,4,5].map(i=>[L(1)+2.8+i*.45,'coin',.2]),
 [L(2)+1,'thud',.35,80,.3],[L(2)+1.65,'coin',.25],[L(2)+3.6,'thud',.25,90,.25],[L(2)+4.2,'coin',.2],[L(2)+4.5,'bell',.12,900,.8],
 [L(3)+.6,'flap',.2],[L(3)+3.5,'pop',.15,340],[L(3)+4.8,'pop',.2,520],[L(4)-.5,'whoosh',.18,.6,300,1600],
 ...[...Array(10)].map((_,i)=>[L(4)+.8+i*.25,'tick',.3,1800]),...[0,2,4,6,8,10].map(i=>[L(4)+3.6+i*.07,'pop',.14,400+i*40]),
 [L(5),'pop',.2,420],[L(5)+.6,'pop',.2,600],[L(5)+4.6,'bell',.08,700,.8],[L(6)+.5,'whoosh',.1,2,200,700],[L(6)+2.8,'horn',.15,220,.8]];
