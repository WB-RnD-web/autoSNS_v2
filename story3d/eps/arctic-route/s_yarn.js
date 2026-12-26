import {sm,mix,path,back,clamp} from './lib.js';
export const need={map:true};
const BUSAN=[35,129.3],SEA=[[31.5,126.5],[24.5,119.5],[14.5,112.5],[6,107],[1.5,104.4],[3.4,100],[6.2,95]],SUEZ=[[5.4,80.3],[10.5,60],[12.4,48],[12.6,43.3],[20,38.6],[28,33.7],[31.6,32.4],[34,24],[36.9,11.5],[36,-5.6]],CAPE=[[-12,70],[-33,36],[-36,20],[-20,5],[2,-11],[16,-19],[28,-17]],EU=[[37,-10],[43.6,-10.4],[48.8,-6],[50.4,0],[52,3.6]];
const NORTH=[BUSAN,[38,132],[41.4,140.6],[45,150],[53,162.5],[61,177],[66,190.8],[69.5,181],[70.8,170],[73.5,152],[76,128],[78,104],[76,80],[72.6,56],[72.8,36],[71.6,22],[66,6.5],[60,2.2],[55,3],[52,3.6]];
export default function(K,L,X,DUR){const {T,R,S,C}=K,V=T.Vector3;
  // 방: 짙은 초록 벽, 책장, 나무 탁자
  const wood=K.tex(512,512,(x,w,h)=>{x.fillStyle='#b9824c';x.fillRect(0,0,w,h);for(let i=0;i<90;i++){x.strokeStyle=['rgba(120,72,34,.28)','rgba(226,176,118,.30)'][i%2];x.lineWidth=1+R()*4;const y=R()*h;x.beginPath();x.moveTo(0,y);x.bezierCurveTo(w*.3,y+R()*16-8,w*.7,y+R()*16-8,w,y);x.stroke()}x.fillStyle='rgba(90,50,22,.5)';for(let i=0;i<4;i++)x.fillRect(0,i*h/4,w,3)},3,2);
  K.box(110,3,76,K.std(0xffffff,.55,{map:wood}),0,-3,10);K.box(420,.5,300,0x4a3426,0,-34,0);
  K.box(260,110,1,0x35665a,0,-34,-40);K.box(260,15,1.6,0xe9dcc2,0,-34,-39.6);
  for(const y of[7,20]){K.box(50,1.1,8,0x7a4e2c,39,y,-35)}
  K.inst(new T.BoxGeometry(1,1,1),K.std(0xffffff,.85),54,(o,c,i)=>{const r=i%2,h=6.5+R()*3.6;o.scale.set(1.35,h,5.4);o.position.set(17+(i>>1)*1.62,(r?21.1:8.1)+h/2,-35);c.setHex([0xb5523c,0xd9a441,0x55788f,0xe8dcc4,0x7d9a63,0x6d4c6b,0xc98a5a][(i*5+(i>>2))%7])});
  const win=K.grp(-34,6,-39);K.box(24,28,.6,K.std(0xffe9c0,.6,{emissive:0xffd890,emissiveIntensity:1.0}),0,0,0,win);for(const q of[-12,0,12])K.box(1.1,29,1.6,0xf3e8d2,q,-.5,0,win);for(const q of[-.8,13.5,27.6])K.box(25,1.1,1.6,0xf3e8d2,0,q,0,win);for(const s of[-1,1])K.inst(new T.CylinderGeometry(1.2,1.4,33,10),K.std(0xc9674a,.95),5,(o,c,i)=>{o.position.set(s*(10+i*1.9),14,2.2);const v=.86+.14*(i%2);c.setRGB(v,v,v)},win);
  // 털실 결
  const ply=(a,b)=>K.tex(64,64,(x,w,h)=>{x.fillStyle=a;x.fillRect(0,0,w,h);x.strokeStyle=b;x.lineWidth=13;for(let i=-2;i<4;i++){x.beginPath();x.moveTo(i*32,h+8);x.lineTo(i*32+40,-8);x.stroke()}});
  const ym=(a,b,rx)=>{const m=ply(a,b);m.repeat.set(rx,1);m.needsUpdate=true;return K.std(0xffffff,.95,{map:m})};
  const ball=(r,a,b,p=S,seed=0)=>{const g=K.grp(0,0,0,p);K.add(new T.SphereGeometry(r*.95,26,18),K.std(b,.95),0,0,0,g);K.inst(new T.TorusGeometry(r*.93,r*.085,7,30),K.std(a,.95),24,(o,c,i)=>{o.rotation.set((i*2.4+seed)%6.28,(i*1.13+seed)%6.28,i*.7);const s=.9+(i%5)*.03;o.scale.setScalar(s);const v=.82+.25*((i*7%5)/5);c.setRGB(v,v,v)},g);return g};
  // 지구본
  const G=K.grp(0,14.6,0),g=K.globe(10,{sea:'#f1e4c6',land:'#a3b98c',hl:{'South Korea':'#e8842a','North Korea':'#a3b98c',Russia:'#c7cfae',Greenland:'#f7f7f2',Canada:'#b7c39f'}},G);g.children.forEach(c=>{if(c.isSprite)c.visible=false});
  K.add(new T.SphereGeometry(10.06,48,10,0,6.3,0,.17),K.std(0xfdfefe,.7),0,0,0,g);
  const br=K.std(0xc9973f,.28,{metalness:.65});K.add(new T.TorusGeometry(11.1,.34,12,90),br,0,0,0,G);for(const s of[-1,1])K.add(new T.SphereGeometry(.7,16,12),br,0,s*11.1,0,G);
  K.cyl(.6,.9,3.2,br,0,.9,0,S,20);K.cyl(5.4,6.2,1,K.std(0x6d3f22,.45),0,0,0,S,48);K.cyl(1.7,2.4,.7,br,0,1,0,S,32);
  const arc=(P,h)=>{const o=[];P.forEach((p,i)=>{const a=new V(...g.at(p[0],p[1])).normalize();if(i){const b=new V(...g.at(P[i-1][0],P[i-1][1])).normalize(),n=Math.max(1,Math.round(b.angleTo(a)/.13));for(let j=1;j<=n;j++)o.push(b.clone().lerp(a,j/n).normalize().multiplyScalar(10+h).toArray())}else o.push(a.multiplyScalar(10+h).toArray())});return o};
  const mkr=(P,a,b,h=.13)=>{const r=K.route(arc(P,h),{color:0xffffff,w:.15,glow:false},g);r.material=ym(a,b,170);r.castShadow=true;return r};
  const red=mkr([BUSAN,...SEA,...SUEZ,...EU],'#d8352b','#a81f1c'),blu=mkr(NORTH,'#2f74d0','#1c4f9c'),cape=K.route(arc([SEA[6],...CAPE,EU[0]],.1),{w:.02,glow:false},g);cape.visible=false;
  const near=(r,p)=>{const q=new V(...g.at(p[0],p[1]));let b=0,d=1e9;for(let i=0;i<=300;i++){const e=r.pt(i/300).distanceTo(q);if(e<d){d=e;b=i/300}}return b};
  const NB=46,bead=K.inst(new T.SphereGeometry(.2,12,8),K.std(0xe07a1f,.9),NB,()=>{},g),ob=new T.Object3D();
  const rb=ball(.95,0xd8352b,0xa81f1c,g),bb=ball(.95,0x2f74d0,0x1c4f9c,g,2);
  const len=r=>r.geometry.parameters.path.getLength(),LR=len(red),LB=len(blu),up=new V(),ax=new V(),z=new V(),m4=new T.Matrix4();
  const roll=(b,r,k,ln,s)=>{const p=r.pt(k),d=r.dir(k);up.copy(p).normalize();ax.crossVectors(up,d).normalize();b.position.copy(p).addScaledVector(up,.8*s);b.quaternion.setFromAxisAngle(ax,k*ln/.95);b.scale.setScalar(Math.max(.01,s));b.visible=s>.01};
  // 부산 신항을 떠난 파란 배
  const ship=K.ship({len:3.3,color:0x2f74d0,wake:false},g);
  const sail=(r,k,rev)=>{const p=r.pt(k),d=r.dir(k).multiplyScalar(rev);up.copy(p).normalize();z.crossVectors(d,up).normalize();d.crossVectors(up,z);m4.makeBasis(d,up,z);ship.quaternion.setFromRotationMatrix(m4);ship.position.copy(p).addScaledVector(up,.12)};
  // 탁자 위에 편 두 실
  const line=(z0,x1,a,b)=>{const P=[...Array(31)].map((_,i)=>[mix(-10,x1,i/30),.2,z0+Math.sin(i*1.1)*.13]);const r=K.route(P,{color:0xffffff,w:.2,glow:false});r.material=ym(a,b,(x1+10)*4.5);r.castShadow=true;return r};
  const l1=line(18.2,10,'#d8352b','#a81f1c'),l2=line(23.4,4,'#2f74d0','#1c4f9c'),t1=ball(1.15,0xd8352b,0xa81f1c),t2=ball(1.15,0x2f74d0,0x1c4f9c,S,2);
  const pins=[18.2,23.4].map(z0=>{K.cyl(.09,.09,1.3,0xb9bec6,-10,0,z0,S,8);return K.add(new T.SphereGeometry(.36,16,12),K.std(0xf4c63a,.35),-10,1.5,z0)});
  const ks=new T.Shape();[[-.36,.98],[-.1,.8],[.18,.92],[.5,1.12],[.62,1.0],[.36,.66],[.14,.42],[.1,.26],[.3,.02],[.44,-.3],[.48,-.62],[.34,-.86],[.02,-.96],[-.22,-1.04],[-.34,-.9],[-.26,-.56],[-.3,-.24],[-.14,-.02],[-.4,.1],[-.3,.36],[-.5,.62]].forEach((p,i)=>i?ks.lineTo(...p):ks.moveTo(...p));
  const kg=new T.ExtrudeGeometry(ks,{depth:.16,bevelEnabled:true,bevelSize:.04,bevelThickness:.04,bevelSegments:2});kg.rotateX(-Math.PI/2);
  const five=[...Array(5)].map((_,i)=>{const p=K.grp(4.75+i*1.26,.04,23.4);const m=K.add(kg,K.std([0x3f8f55,0xf3ead0][i%2],.9),0,0,0,p);m.scale.set(1.04,1.6,1.12);return p});
  // 바구니와 뜨개바늘
  const bk=K.grp(-17.5,0,11);K.inst(new T.TorusGeometry(4.2,.42,8,40),K.std(0xc79355,.9),9,(o,c,i)=>{o.rotation.x=Math.PI/2;o.position.y=.4+i*.56;o.scale.setScalar(.86+i*.02);const v=i%2?.82:1.05;c.setRGB(v,v,v)},bk);K.cyl(3.7,3.4,4.4,0x9a6a38,0,.1,0,bk,30);
  [[-1.6,0xe9a23a,0xb87416,.6],[1.7,0xf0e6d2,0xcdbf9f,.2],[.2,0x5f9a78,0x3d6e54,-1.6],[.3,0xd87a92,0xa94f69,1.9]].forEach(([x,a,b,zz],i)=>{const q=ball(1.9,a,b,bk,i);q.position.set(x,5.2+(i%2)*.5,zz)});
  for(const s of[-1,1]){const n=K.cyl(.12,.12,13,0xd9dde2,s*.9,4,1,bk,8);n.rotation.z=s*.3;K.add(new T.SphereGeometry(.38,12,10),K.std(0xc0392b,.5),0,6.6,0,n)}
  // 뭐가 들었는지 모르는 상자
  const cr=K.grp(0,0,0),bx=K.box3(0x2f74d0,0,-1.3,0,cr),qs=K.sign('?',2.3,2.3,'#fff3cf','#c0392b');qs.position.set(0,.1,1.3);cr.add(qs);const lk=K.glow(0xffd98a,7,6.3,0,0,cr,.9),lp=new T.PointLight(0xffd08a,0,14,1.6);lp.position.set(7,0,1);cr.add(lp);
  const kv=near(red,SEA[2]),ks2=near(red,SEA[4]),kz=near(red,SUEZ[6]);
  const RK=[[0,.035],[L(1)-.6,kv],[L(1)+2.2,ks2],[L(1)+5.3,kz],[X(1)+.9,1]],BK=[[L(4)+.6,.004],[L(4)+2.2,near(blu,NORTH[5])],[L(4)+4,near(blu,NORTH[9])],[X(4)+.7,1]];
  const F=[[0,33,130],[L(1)-.6,14,114],[L(1)+2.2,4,104],[L(1)+5.3,24,48],[X(1)+1.2,24,66],[X(2),20,64],[L(3)+2,-14,52],[L(3)+3.9,-14,18],[X(3)-.5,2,16],[L(4)+.7,40,132],[L(4)+2.3,56,160],[L(4)+4,70,140],[X(4)+.5,66,62],[L(5)+1,62,70],[L(6)-1.2,46,104],[L(6)+1.5,49,97],[X(6)-.4,49,101],[L(7)+1.6,32,129],[DUR,30,131]];
  const cm=[[0,3.6,17.0,17.6,-.2,14.0,10],[3,3.0,16.4,18.6,-.3,13.7,10],[L(1)-.8,2.2,15.6,21,-.4,13.6,9],[L(1)+2,-2.6,16.6,26,0,13.4,6],[L(1)+5.2,-4,17.2,34,0,12.2,0],[L(2)+1,-1,18.4,39,0,11.8,0],[X(2),3,18,37,0,11.8,0],[L(3)+3,4,13,36,0,12,0],[X(3)-.2,3,13.6,34,0,12.2,0],[L(4)+1.5,2.8,17.6,22,0,13.8,7],[L(4)+3.6,1.5,20,27,0,13.4,4],[X(4)-.1,0,20,35,0,12.2,0],[L(5)+2.6,.8,21,37.5,.4,0,23.4],[L(5)+4.0,.8,20.4,37,.6,0,23.4],[X(5)-.7,6.6,9.6,31.6,6.2,0,23.0],[X(5)+.1,6.8,9.6,31.8,6.2,0,23.0],[L(6)+1.4,-4,19,33,0,11.6,0],[X(6)-.4,4,19.4,32,0,11.8,0],[L(7)+1.8,3.6,17.4,23.5,.4,13.3,9],[L(7)+4,2,16,25,.2,13.4,12],[DUR,1,15.8,23.6,0,13.5,12]];
  return t=>{const c=path(cm,t);K.cam(c.slice(0,3),c.slice(3,6),40);K.env('gold','gold',0,90,420,34,0,6,8);K.sun.position.set(34,62,64);K.sun.intensity=2.5;K.hud('','',0);K.note('',0);
    const f=path(F,t);g.face(f[0],f[1]);g.updateWorldMatrix(true,true);
    // 빨간 실
    const k=path(RK,t)[0],up1=t<L(5)+.6;red.set(k);roll(rb,red,k,LR,1-sm(X(1)+2,X(1)+2.8,t));red.position.y=0;red.material.emissive.setHex(0xff5a3a);red.material.emissiveIntensity=.55*sm(L(2)+.2,L(2)+1,t)*(1-sm(X(2),X(2)+.8,t))*(.7+.3*Math.sin(t*5));
    // 아프리카 밑으로 도는 주황 매듭
    const q=sm(L(3)+.7,X(3)-1.2,t);bead.visible=q>.01;for(let i=0;i<NB;i++){const a=back(i/NB*.92,i/NB*.92+.08,q);ob.position.copy(cape.pt((i+.5)/NB));ob.scale.setScalar(Math.max(.001,a));ob.updateMatrix();bead.setMatrixAt(i,ob.matrix)}bead.instanceMatrix.needsUpdate=true;
    // 파란 실
    const kb=t<L(4)-.2?0:path(BK,t)[0];blu.set(kb);roll(bb,blu,Math.max(.004,kb),LB,back(L(4)+.1,L(4)+.7,t)*(1-sm(L(5)+.9,L(5)+1.6,t)));
    // 탁자에 펴기
    const p0=sm(L(5)+.2,L(5)+1.0,t)*(t<L(6)+2?1:0),u=sm(L(5)+1.4,L(5)+4.0,t)*20,u1=Math.min(20,u),u2=Math.min(14,u);
    l1.set(p0*u1/20);l2.set(p0*u2/14);for(const [b,x,z0] of[[t1,-10+u1+.6,18.2],[t2,-10+u2+.6,23.4]]){b.visible=p0>.01;b.position.set(x,1.1,z0);b.rotation.z=-x/1.1;b.scale.setScalar(Math.max(.01,p0*(b==t2?1-sm(L(5)+3.6,L(5)+4.0,t):1)))}
    pins.forEach(e=>e.position.y=1.4);
    five.forEach((e,i)=>{const a=L(5)+4.0+i*.42,s=back(a,a+.45,t);e.visible=s>.01&&t<L(6)+2;e.scale.setScalar(Math.max(.01,s));e.position.y=.04+2.4*(1-sm(a,a+.35,t))+.12*Math.max(0,Math.sin((t-a)*3))*sm(a+.5,a+1,t)});
    // 배가 다녀온다
    const go=sm(L(6)+1.9,L(6)+5.0,t),bk2=sm(L(6)+5.3,X(6)+.5,t),ks=clamp(go-bk2,.02,.985),sc=back(L(6)-.2,L(6)+.5,t);ship.visible=sc>.01;sail(blu,ks,bk2>.001?-1:1);ship.scale.setScalar(Math.max(.01,sc)*(1+.12*sm(L(7),L(7)+1.4,t)));
    // 상자가 내려온다
    const h=sm(L(7)+1.3,L(7)+3.4,t),w=Math.max(0,Math.sin((t-L(7))*1.9))**6;cr.visible=h>.01;cr.position.set(mix(0,.2,h),mix(14.9,13.7,h)+Math.sin(h*3.14)*1.4+Math.sin(t*1.7)*.05,mix(11,15.5,h));cr.scale.setScalar(Math.max(.01,mix(.03,.42,h)));cr.rotation.set(.05,-.42+(1-h)*2.4+Math.sin(t*.8)*.08,Math.sin(t*21)*.05*w*h);lk.material.opacity=h*(.35+.5*w);lp.intensity=h*(4+14*w);
    const s=(id,tx,la,lo,a,b)=>{const v=new V(...g.at(la,lo,.6)).applyMatrix4(g.matrixWorld);K.lab(id,tx,v.x,v.y,v.z,sm(a,a+.3,t)*(1-sm(b,b+.3,t)))};
    s('a','부산',37.5,129,1.0,4.6);s('b','싱가포르',4,104,L(1)+1.9,L(1)+3.6);s('c','수에즈 운하',31,32.4,L(1)+4.9,X(1)+.6);s('d','유럽',54,5,X(1)+1.3,X(2)-.2);s('e','부산',37.5,129,X(1)+1.3,X(2)-.2);s('f','아프리카 끝',-34,20,L(3)+2.9,X(3)-.6);s('g','북극 바다',77,120,L(4)+3.7,X(4)-.2);
    K.lab('h','2만 km',-6.5,.7,18.2,sm(L(5)+2.4,L(5)+2.7,t)*(1-sm(L(5)+4.4,L(5)+4.7,t)));K.lab('i','6천 km',7.2,1.5,22.0,sm(L(5)+5.9,L(5)+6.2,t)*(1-sm(X(5)+.1,X(5)+.4,t)));
  }}
export const cues=(L,X,DUR)=>[[.1,'thud',.16,150],[.5,'whoosh',.1,3,200,500],[2.4,'tick',.12],[4.2,'tick',.12],[L(1)+1.9,'pop',.2,480],[L(1)+4.9,'pop',.2,560],[X(1)+.9,'thud',.2,170],[L(2)+.3,'bell',.14,660],[L(3)+.8,'rise',.1,3,220,420],[L(3)+2.9,'pop',.18,430],[L(4)+.2,'pop',.24,620],[L(4)+.8,'whoosh',.14,3,260,700],[L(4)+3.6,'wind',.14,2.2,900],[X(4)+.7,'thud',.18,190],[L(5)+1.4,'whoosh',.14,2.4,200,600],...[0,1,2,3,4].map(i=>[L(5)+4.3+i*.42,'pop',.22,420+i*70]),[L(5)+6.2,'bell',.16,880],[L(6)-.1,'pop',.2,700],[L(6)+1.9,'horn',.16,150,1.2],[X(6)+.4,'bell',.16,740],[L(7)+1.3,'whoosh',.16,1.4,300,900],[L(7)+3.6,'thud',.14,220],[L(7)+4.2,'thud',.16,200],[L(7)+7,'thud',.18,180]];
