import {sm,mix,path,back,clamp} from './lib.js';
// 바다에 가라앉히는 콘크리트 통(다음 장면과 같은 모양). 길이는 x, 두 찻길 구멍은 막아 두었다
export function seg(K,len,p){const g=K.grp(0,0,0,p),c=K.std(0xb9bcb8,.85),d=K.std(0x9a9d99,.9),o=K.std(0xe07a2a,.6),k=K.std(0x3a4048,.8);
  K.box(len,5,13,c,0,0,0,g);for(let i=0;i<9;i++)K.box(.35,5.1,13.2,d,-len/2+len*(i+.5)/9,-.02,0,g);
  for(const s of[-1,1]){K.box(.5,5.3,13.4,d,s*len/2,-.1,0,g);for(const z of[-3.2,3.2]){K.box(.3,3.4,5,o,s*(len/2+.25),.8,z,g);K.box(.4,3.4,.3,k,s*(len/2+.3),.8,z,g);K.box(.4,.3,5,k,s*(len/2+.3),2.3,z,g)}}
  for(const x of[-.36,.36]){K.box(2.2,1.2,2.2,k,len*x,5,0,g);K.cyl(.5,.5,1.4,0xe6b23a,len*x,5.6,0,g,12)}return g}
export default function(K,L,X,DUR){const {T,R,S,C}=K;
  // 바닥 높이, 뻘 밑 높이, 굴 가운데 높이. x 는 바다 폭, 가운데가 제일 깊다
  const ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
  const fy=x=>mix(-24+.7*Math.sin(x*.13)+.4*Math.sin(x*.37),4.2,ss(98,146,Math.abs(x)));
  const gy=x=>fy(x)-mix(4.2,2.4,ss(98,146,Math.abs(x)))-.6*Math.sin(x*.09+1);
  const ty=x=>-47+52*(Math.min(175,Math.abs(x))/175)**2,H=4.2;
  const xs=(a,b,d=3)=>{const o=[];for(let x=a;x<b;x+=d)o.push(x);o.push(b);return o};
  const slab=(top,bot,a,b,mat,dep=70,z=0)=>{const s=new T.Shape(),P=xs(a,b);P.forEach((x,i)=>i?s.lineTo(x,top(x)):s.moveTo(x,top(x)));P.reverse().forEach(x=>s.lineTo(x,bot(x)));const m=new T.Mesh(new T.ExtrudeGeometry(s,{depth:dep,bevelEnabled:false}),mat);m.position.z=z-dep;m.receiveShadow=true;S.add(m);return m};
  const ribbon=(ya,za,yb,zb,a,b,mat)=>{const P=xs(a,b),p=[],ix=[],u=[];P.forEach((x,i)=>{p.push(x,ya(x),za,x,yb(x),zb);u.push(x/12,0,x/12,1);if(i){const j=i*2;ix.push(j-2,j-1,j,j-1,j+1,j)}});const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();mat.side=T.DoubleSide;const m=new T.Mesh(g,mat);m.receiveShadow=true;S.add(m);return m};
  const spk=(base,cols,n,s0,s1,rep,band)=>{const t=K.tex(512,512,(x,w,h)=>{x.fillStyle=base;x.fillRect(0,0,w,h);if(band)for(let i=0;i<9;i++){x.globalAlpha=.28;x.fillStyle=cols[i%cols.length];x.beginPath();const y=i*58+10;x.moveTo(0,y);for(let q=0;q<=w;q+=32)x.lineTo(q,y+9*Math.sin(q/w*6.283+i));for(let q=w;q>=0;q-=32)x.lineTo(q,y+18+9*Math.sin(q/w*6.283+i));x.fill()}for(let i=0;i<n;i++){x.globalAlpha=.3;x.fillStyle=cols[i%cols.length];const X=R()*w,Y=R()*h,s=s0+R()*(s1-s0);x.beginPath();x.moveTo(X+s,Y);for(let k=1;k<6;k++)x.lineTo(X+Math.cos(k*1.05)*s*(.7+R()*.5),Y+Math.sin(k*1.05)*s*(.5+R()*.4));x.fill()}});t.repeat.set(1/rep,1/rep);return t};
  const mud=new T.MeshStandardMaterial({map:spk('#8d7b62',['#7a6850','#a08d70','#6d5c47'],260,3,9,30),roughness:1}),rock=new T.MeshStandardMaterial({map:spk('#7d7080',['#6a5e70','#93858f','#5b5062','#a3937f'],170,8,26,46,1),roughness:1});
  slab(fy,gy,-167,167,mud);slab(gy,x=>ty(x)+H,-167,167,rock);slab(x=>Math.abs(x)<167?ty(x)-H:.8,()=>-160,-270,270,rock);
  for(const s of[-1,1])K.box(100,1.2,130,0x86b85c,s*217,-.3,-135);
  // 굴 안: 밝은 벽, 찻길, 등
  const wall=new T.MeshStandardMaterial({color:0xfff2d8,emissive:0xffe2ae,emissiveIntensity:.75,roughness:.8});ribbon(x=>ty(x)-H,-10,x=>ty(x)+H,-10,-170,170,wall);
  ribbon(x=>ty(x)-H+.12,0,x=>ty(x)-H+.12,-10,-172,172,K.std(0x4a5058,.9,{emissive:0x2a2c30,emissiveIntensity:.6}));ribbon(x=>ty(x)-H+.7,-9.9,x=>ty(x)-H+1.5,-9.9,-170,170,K.std(0x3f8f7a,.7,{emissive:0x1d5a4a,emissiveIntensity:.7}));
  for(const q of[1,-1])ribbon(x=>ty(x)+q*H+(q>0?1:-1),.25,x=>ty(x)+q*H,.25,-168,168,K.std(0xd8d3c6,.8,{emissive:0x6a665c,emissiveIntensity:.35}));
  K.inst(new T.BoxGeometry(3.6,.3,.9),new T.MeshBasicMaterial({color:0xfff6d8}),46,(o,c,i)=>{const x=-162+i*7.2;o.position.set(x,ty(x)+H-.4,-4.6);o.rotation.z=Math.atan2(ty(x+1)-ty(x-1),2)});
  K.inst(new T.BoxGeometry(2.4,.05,.24),new T.MeshBasicMaterial({color:0xffffff}),52,(o,c,i)=>{const x=-164+i*6.4;o.position.set(x,ty(x)-H+.2,-4.6);o.rotation.z=Math.atan2(ty(x+1)-ty(x-1),2)});
  // 바닷물: 뒤쪽 판, 앞쪽 유리 같은 물, 겉물
  const bk=new T.Mesh(new T.PlaneGeometry(300,30,8,4),new T.MeshBasicMaterial({map:K.tex(16,256,(x,w,h)=>{const q=x.createLinearGradient(0,0,0,h);q.addColorStop(0,'#8fe0f0');q.addColorStop(.35,'#3fa9d6');q.addColorStop(1,'#1a5f9c');x.fillStyle=q;x.fillRect(0,0,w,h)}),fog:false}));bk.position.set(0,-14.6,-66);S.add(bk);
  const fs=new T.Shape();{const P=xs(-141,141);P.forEach((x,i)=>i?fs.lineTo(x,Math.min(-.1,fy(x))):fs.moveTo(x,Math.min(-.1,fy(x))));fs.lineTo(141,0);fs.lineTo(-141,0)}
  const glass=new T.Mesh(new T.ShapeGeometry(fs),new T.MeshBasicMaterial({color:0x2f9ad0,transparent:true,opacity:.26,depthWrite:false}));glass.position.z=.05;S.add(glass);
  const rim=K.box(282,.5,.5,new T.MeshBasicMaterial({color:0xdff6ff}),0,-.35,.1);rim.castShadow=false;
  const W=K.water(286,68,46,0x2f86c4);W.position.set(0,0,-34);W.material.transparent=true;const F=K.water(300,120,44,0x2f86c4);F.position.z=60;F.material.transparent=true;
  const far=new T.Mesh(new T.PlaneGeometry(6000,3000,40,20),K.std(0x2f7fba,.35,{metalness:.2}));far.rotation.x=-Math.PI/2;far.position.set(0,-.6,-1568);S.add(far);K.hills(15,900,1500,70,210,0x6f9c8a);K.clouds(16,900,150,130,330);
  for(const s of[-1,1])for(let i=0;i<4;i++){const m=K.add(new T.ConeGeometry(46+i*9,26+i*12,8,2),K.std(s<0?0x7fae6a:0x6aa35c,1,{flatShading:true}),s*(196+i*26),10,-120-i*24);m.rotation.y=i}
  // 왼쪽 항구, 오른쪽 섬
  for(let i=0;i<5;i++){K.house({x:-152-i*13,z:-24-(i%2)*14,w:9,d:7,h:4.6,roof:[0x3f5f8a,0xa8493a,0x4a6a4a][i%3]}).position.y=i<2?4:1;K.house({x:154+i*13,z:-26-(i%2)*13,w:8,d:7,h:4,roof:[0xc4622a,0x3f5f8a,0xa8493a][i%3]}).position.y=i<2?4:1}
  const lh=K.lighthouse({x:-147,z:-8,h:15});lh.position.y=3.4;K.pine(26,i=>[(i%2?1:-1)*(150+R()*70),-44-R()*22,8+R()*7,1.6]);
  // 배, 버스, 차
  const boat=K.ship({kind:'fishing',len:27,wake:false});const mk=()=>{const b=K.bus({color:0xf2a51e});b.scale.setScalar(1.3);K.glow(0xfff2c0,5,6,1,.7,b,.9);K.glow(0xfff2c0,5,6,1,-.7,b,.9);return b};const bus=mk(),gh=mk();K.glow(0xffe9a0,26,0,2,0,gh,.55);
  const deep=new T.Mesh(new T.PlaneGeometry(420,190),new T.MeshBasicMaterial({color:0x0d5a92}));deep.rotation.x=-Math.PI/2;deep.position.set(0,-13,24);S.add(deep);const lane=K.box(420,.2,7,new T.MeshBasicMaterial({color:0xffd98a}),0,-12.6,-4);lane.castShadow=false;const dash=K.inst(new T.BoxGeometry(3,.1,.4),new T.MeshBasicMaterial({color:0x7a5a20}),40,(o,c,i)=>o.position.set(-160+i*8,-12.3,-4));
  const cars=[...Array(9)].map((_,i)=>{const g=K.car({color:[0xd33c33,0xf2f2ee,0x2d5fa8,0x3a8a5a,0xffffff,0xe0a21c][i%6]});g.scale.setScalar(1.25);g.hl.emissiveIntensity=2;return g});
  const put=(g,x,dir,z)=>{g.position.set(x,ty(x)-H+.15,z);g.rotation.set(0,dir>0?0:Math.PI,dir*Math.atan2(ty(x+1)-ty(x-1),2))};
  // 물고기, 물풀, 꽃게, 조개
  const f1=K.fish(46,{color:0xf2a03a,size:1}),f2=K.fish(60,{color:0xd6eef6,size:.8});
  K.inst(new T.ConeGeometry(.35,1,5),K.std(0xffffff,.9),90,(o,c,i)=>{const x=-95+R()*190,h=1.6+R()*4;o.position.set(x,fy(x)+h/2-.2,-8-R()*48);o.scale.set(1+R(),h,1+R());o.rotation.z=(R()-.5)*.4;c.setHex([0x3aa86a,0x2f8f7a,0x7ab84a][i%3])});
  K.inst(new T.SphereGeometry(1,10,6),K.std(0xffffff,.6),70,(o,c,i)=>{const x=-60+R()*120;o.position.set(x,fy(x)+.05,-1.5-R()*20);o.scale.set(.5+R()*.3,.22,.4);o.rotation.y=R()*6;c.setHex([0xf0e2c8,0xc9a98a,0x9a7a6a][i%3])});
  const crab=K.grp(0,0,0);{const r=K.std(0xd8452f,.55,{emissive:0x5a1408,emissiveIntensity:.5}),b=K.add(new T.SphereGeometry(1,22,14),r,0,1.1,0,crab);b.scale.set(1.75,.62,1.15);for(const s of[-1,1]){for(let i=0;i<4;i++){const l=K.grp(s*1.35,1,.75-i*.5,crab);const a=K.cyl(.12,.16,1.5,r,0,0,0,l,8);a.rotation.z=-s*1.15;const e=K.cyl(.05,.13,1.35,r,s*1.35,.62,0,l,8);e.rotation.z=s*2.75;l.k=i}
    const c=K.grp(s*1.5,1.3,1,crab);const a=K.cyl(.2,.22,1.2,r,0,0,0,c,8);a.rotation.z=-s*.9;const h=K.add(new T.SphereGeometry(.62,14,10),r,s*1.15,1,.1,c);h.scale.set(.8,1.25,.6);K.add(new T.ConeGeometry(.24,.9,8),r,s*.9,1.9,.1,c).rotation.z=s*.25;K.add(new T.ConeGeometry(.2,.8,8),r,s*1.5,1.85,.1,c).rotation.z=-s*.25;K.cyl(.07,.07,.6,r,s*.45,1.5,.8,crab,8);K.add(new T.SphereGeometry(.17,10,8),K.std(0x1c1a1a,.3),s*.45,2.2,.8,crab)}}
  const apt=K.apt({w:22,d:10,floors:8});const pipe=seg(K,50,S);const silt=[-22,-8,8,22].map(()=>K.smoke(8,{color:0xb8a585}));
  const foam=K.inst(new T.SphereGeometry(1,6,5),new T.MeshBasicMaterial({color:0xffffff}),70,()=>{}),ob=new T.Object3D(),fr=[...Array(70)].map(()=>[R(),R(),R()]);
  const knife=K.glow(0xffffff,16,0,0,0,S,0);
  const c0=L(1)+.35,c1=L(1)+1.15,D0=L(1)+1.1,D1=X(1)+1.5;const bx=t=>-34+6.6*(t-L(2)+.6);
  const kids=[...S.children];const f1v=v=>{kids.forEach(o=>{if(o.isInstancedMesh&&o!==foam&&o!==dash)o.visible=v})};
  const A=[[0,17,17,44,0,-3,-12],[L(1)-.2,11,18,54,0,-3,-9],[D0+.2,8,17,78,0,-9,-4],[L(2)-.1,5,-3,104,0,-27,0],[L(2)+1.9,-9,-36,56,-11,-42.5,0],[X(2)-.9,2,-35,60,-1,-42.5,0],[L(3)+1.4,-4,8,244,0,-24,0],[X(3)+.3,8,6,238,2,-24,0]];
  const B=[[L(4)-.35,62,-26,40,66,-39,-4],[X(4)+.5,92,-18,42,95,-31,-4]];
  const D=[[L(5)-.25,25,9,42,1,1,-9],[L(5)+1.6,22,2,40,4,-3,-12],[X(5)-.6,15,-13,42,13,-16,-20],[L(6)-.2,2,-19,30,-3,-22.5,-6],[L(6)+1.3,-10,-19.4,17,-15,-23.4,-3],[X(6)-1.2,-11,-22,24,-15,-26,-2],[X(6)+.3,-8,-28,40,-12,-33,0],[L(7)+1,4,-15,58,2,-20,-8],[DUR,-6,-13,54,0,-20,-9]];
  return t=>{const c=t<L(4)-.35?path(A,t):t<L(5)-.25?path(B,t):path(D,t);
    if(t>=L(4)-.35&&t<L(5)-.25){const x=bx(t);c[0]=x+8+mix(6,-8,sm(L(4),L(5),t));c[3]=x+3;c[1]=ty(x)+9;c[4]=ty(x)-1.5;c[2]=44}
    K.cam(c.slice(0,3),c.slice(3,6),44);K.env('day','day',0,400,3400,t<L(3)||t>L(5)?95:190,c[3],-10,-10);
    W.up(t,.5);F.up(t,.5);W.material.opacity=mix(.36,.94,sm(c0,D0,t));F.material.opacity=W.material.opacity;
    const dk=sm(D0,D1,t);F.position.y=-100*dk*dk;F.visible=dk<.99;glass.visible=rim.visible=t>c0;
    const k=sm(c0,c1,t);knife.position.set(mix(-70,70,k),1.5,.5);knife.material.opacity=k>0&&k<1?1:0;
    for(let i=0;i<70;i++){const q=fr[i],x=-72+144*(i+.5)/70,on=x<mix(-72,72,k)&&t<D1?1:0,a=(t*1.3+q[0])%1;ob.position.set(x,.3+Math.sin(a*3.14)*(1.5+2.5*q[1]),.4+a*1.6);ob.scale.setScalar(Math.max(.001,on*(1-dk)*(.25+.35*q[2])*(1-a*.6)));ob.updateMatrix();foam.setMatrixAt(i,ob.matrix)}foam.instanceMatrix.needsUpdate=true;foam.visible=t<D1;
    boat.position.set(0,W.h(0,-10,t,.5)*.6-.2,-10);boat.rotation.set(.03*Math.sin(t*1.1),.12,.025*Math.sin(t*.9));
    gh.visible=deep.visible=lane.visible=dash.visible=t<D0-.05;const gx=mix(-26,40,clamp((t+.2)/(L(1)+.8)));gh.position.set(gx,-12.4,-4);f1v(t>=D0-.05);
    const x=bx(t);put(bus,x,1,-2.7);bus.visible=x>-160&&x<160;
    cars.forEach((g,i)=>{const s=i%2?-1:1,u=((i*37+t*8.4)%330+330)%330-165;const q=s>0?u:-u;put(g,q,s,s>0?-2.7:-7.2);g.visible=!(s>0&&Math.abs(q-x)<16)});
    lh.up(t,0);f1(t,-20,-12,-34,24,9);f2(t*.9+5,34,-10,-42,26,10);
    const a5=back(L(5)+1.5,L(5)+2.6,t)*(1-sm(X(6)+.2,X(6)+1,t));apt.visible=a5>.01&&t>L(5)-.2;apt.scale.set(.92,Math.max(.01,.92*a5),.92);apt.position.set(20,fy(20)-.3,-34);
    const cx=mix(-8,-20,sm(L(6)-.6,X(6)+.6,t));crab.position.set(cx,fy(cx)-.1+.12*Math.abs(Math.sin(t*9)),-3.4);crab.rotation.y=.25*Math.sin(t*1.7);crab.children.forEach(l=>{if(l.k!=null)l.rotation.x=.4*Math.sin(t*11+l.k*1.7)});crab.scale.setScalar(1.15);
    const p=sm(L(7)+.2,X(7)-.1,t);pipe.visible=t>L(7)-.3;pipe.position.set(1,mix(-5.4,fy(0)-.3,p),-15);pipe.rotation.z=.012*Math.sin(t*1.5)*(1-p);
    silt.forEach((f,i)=>f(t+i*.7,-22+i*15,-23.6,-7,{rise:4,size:6,wind:(i-1.5)*3,spread:3,speed:.3,a:.55*sm(X(7)-.4,X(7)+.1,t)}));
    const lb=(id,s,x,y,z,a,b)=>K.lab(id,s,x,y,z,sm(a,a+.4,t)*(1-sm(b,b+.35,t)));lb('a','대천항',-150,14,-10,L(3)+2.2,X(3));lb('b','원산도',152,14,-10,L(3)+3.0,X(3));lb('c','아파트 8층',20,fy(20)+23,-28,L(5)+3,X(5)+.2);
    const dm=25*sm(L(5)+.8,X(5)-1.2,t);const h=sm(L(5)+.9,L(5)+1.4,t)*(1-sm(X(5)+.5,X(5)+.9,t));K.hud(Math.round(dm)+'m','바닷물 속',h);K.note('',0)}}
export const cues=(L,X,DUR)=>[[0,'wind',.05,DUR,420,.6,1.2],[.2,'horn',.16,130,1.3],[1.2,'whoosh',.12,1.6,120,700],[L(1)+.35,'whoosh',.35,.9,600,5000],[L(1)+1.15,'thud',.3,60,.8],[L(1)+1.5,'whoosh',.25,2,90,900],[L(2)+.2,'bell',.12,784,1.2],[L(3)+2.2,'pop',.14,520],[L(3)+3,'pop',.14,620],[L(4)+.2,'whoosh',.1,2,200,1200],...[0,1,2,3,4,5].map(i=>[L(5)+1+i*.55,'drip',.12,520+i*60]),[L(5)+1.6,'thud',.2,80,.4],...[0,1,2,3,4,5,6,7].map(i=>[L(6)+.3+i*.28,'tick',.1]),[L(7)+.3,'whoosh',.14,2,100,600],[X(7)-.1,'thud',.34,52,.8]];
