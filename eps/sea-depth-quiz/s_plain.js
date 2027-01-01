// 줄: 0 물 빼기 1 들판과 배 2 얼음, 100m 3 44m·지도 4 중국까지 5 걸어가기 6 매머드 7 동해
import {sm,mix,path,back,clamp} from './lib.js';
export const need={map:true};
export default function(K,L,X,DUR){const {T,R,S}=K;
  const W=K.grp(0,0,0);
  const xr=z=>-14+7*Math.sin(z*.035);
  const H=(x,z)=>{let h=1.2+Math.sin(x*.07+1)*Math.cos(z*.09)+.6*Math.sin(x*.023-z*.031);h-=4.6*Math.exp(-(((x-xr(z))/6)**2));h+=6*sm(55,80,x);return mix(h,-14,sm(138,172,x))};
  // 바닥
  const tg=new T.PlaneGeometry(900,700,260,140);tg.rotateX(-Math.PI/2);tg.translate(0,0,-150);
  const P=tg.attributes.position,col=[];
  for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i);P.setY(i,H(x,z));const v=(.86+R()*.22)*(1-.4*Math.exp(-(((x-xr(z))/7)**2)));col.push(v,v,v)}
  tg.setAttribute('color',new T.Float32BufferAttribute(col,3));tg.computeVertexNormals();
  const gm=K.std(0x8a7d6c,.45,{vertexColors:true,metalness:.15});K.add(tg,gm,0,0,0,W).receiveShadow=true;
  const mud=new T.Color(0x7d7268),grass=new T.Color(0xc4ad5c);
  // 풀, 바위, 조개
  const tuft=[...Array(1800)].map(()=>{const x=-150+R()*205,z=-130+R()*195;return[x,z,.6+R()*.9,R()*6]});
  const tq=K.inst(new T.ConeGeometry(.55,2,4),K.std(0xffffff,.9),tuft.length,(o,c,i)=>{c.setHSL(.12+R()*.07,.65,.24+R()*.16)},W),o=new T.Object3D();
  K.inst(new T.DodecahedronGeometry(1,0),K.std(0x6b6863,.9),160,(o,c)=>{const x=-180+R()*230,z=-180+R()*230,s=.4+R()*R()*2;o.position.set(x,H(x,z),z);o.scale.set(s,s*.6,s);o.rotation.y=R()*6;c.setRGB(1,1,1)},W);
  // 바다(서해, 동해)
  const sea=K.water(425,650,110,0x5f8796);sea.position.set(-137,6,-175);W.add(sea);
  const east=K.water(460,700,60,0x0d3b78);east.position.set(368,1.6,-150);W.add(east);
  // 동쪽 산맥, 서쪽과 북쪽 먼 산
  const peak=(x,z,r,h,c,cap,g=W)=>{const m=K.grp(x,0,z,g);K.add(new T.ConeGeometry(r,h,7),K.std(c,.9,{flatShading:true}),0,h/2,0,m);if(cap)K.add(new T.ConeGeometry(r*.4,h*.4,7),K.std(0xf4f8ff,.6,{flatShading:true}),0,h*.81,0,m);return m};
  for(let i=0;i<46;i++)peak(94+(i%3)*13+R()*6,-380+i*11,13+R()*9,13+R()*16,[0x56664f,0x66705a,0x4d5c55][i%3],i%2==0);
  for(let i=0;i<22;i++){peak(-260-R()*60,-350+i*24,30+R()*20,16+R()*22,0x8b8a72,false);peak(-300+i*26,-390-R()*40,30+R()*25,20+R()*25,0x8793a0,true)}
  K.pine(260,i=>{const x=62+R()*30,z=-260+R()*330;return[x,z,3+R()*3,H(x,z)]},0x3f5a48,W);
  // 얼음 산
  const ice=K.grp(0,0,-175,W);
  [[0,0,50,80],[-48,8,36,54],[46,4,38,60],[-88,-4,28,34],[86,10,28,38],[18,26,22,32],[-24,28,20,28]].forEach(([x,z,r,h])=>{K.add(new T.ConeGeometry(r,h,6),K.std(0x86c6f0,.35,{flatShading:true,emissive:0x1d5f96,emissiveIntensity:.35,fog:false}),x,h/2,z,ice)});
  [[0,0,50,80],[-48,8,36,54],[46,4,38,60]].forEach(([x,z,r,h])=>K.add(new T.ConeGeometry(r*.37,h*.36,6),K.std(0xffffff,.6,{flatShading:true,emissive:0x8899aa,emissiveIntensity:.3,fog:false}),x,h*.83,z,ice));
  // 배
  const boat=K.ship({kind:'fishing',len:22,color:0x2f6f9e});boat.wake.visible=false;W.add(boat);
  // 욕조 마개와 소용돌이
  const plug=K.grp(-16,6,-8,W);K.cyl(6.5,5.2,3.6,0x2b2f36,0,0,0,plug,28);K.cyl(7.2,7.2,1,0xd8452f,0,3.4,0,plug,28);
  const steel=K.std(0xcfd5da,.3,{metalness:.7});K.add(new T.TorusGeometry(2,.45,8,24),steel,0,6,0,plug);
  for(let i=0;i<14;i++){const l=K.add(new T.TorusGeometry(1,.28,6,14),steel,0,9+i*1.55,0,plug);l.rotation.y=i%2*Math.PI/2}
  const foam=K.inst(new T.SphereGeometry(.55,6,4),new T.MeshBasicMaterial({color:0xf2fbff}),180,()=>{},W);
  // 물방울과 눈
  const drop=[...Array(420)].map(()=>[-110+R()*170,-90+R()*110,R()*70-35,15+R()*45,R()]);
  const dq=K.inst(new T.SphereGeometry(1,7,5),new T.MeshBasicMaterial({color:0xffffff}),420,(o,c)=>{c.setRGB(.08,.42,.95)},W);
  const snow=K.fall(600,[300,90,160],new T.SphereGeometry(.4,5,4),new T.MeshBasicMaterial({color:0xffffff}));
  // 물 높이 눈금
  const gauge=K.grp(27,0,-10,W);K.cyl(.45,.45,26,0x3d4752,0,0,0,gauge);
  for(let i=0;i<=12;i++)K.box(i%3?2:3.6,.28,.6,0xffffff,0,2+i*2,0,gauge);
  const mark=K.grp(0,23,0,gauge);K.add(new T.CylinderGeometry(2.8,2.8,1,24),K.std(0x2f8cff,.4,{emissive:0x1457b0,emissiveIntensity:.8}),0,0,0,mark);
  const ghost=K.add(new T.TorusGeometry(2.8,.18,6,32),new T.MeshBasicMaterial({color:0x2f8cff}),0,23,0,gauge);ghost.rotation.x=Math.PI/2;
  // 걷는 인형, 발자국, 표지
  const doll=K.doll({color:0xd8452f,hat:0x4a3020,k:3.4});W.add(doll);
  const WX=t=>mix(37,-52,clamp((t-L(5)-.3)/(X(5)+.4-L(5)-.3),0,1)),WZ=8;
  const fq=K.inst(new T.SphereGeometry(1,8,5),K.std(0x4a3626,1),52,()=>{},W);
  const sign=K.grp(44,H(44,1),1,W);K.cyl(.3,.3,7,0x6b4a2c,0,0,0,sign);const sg=K.sign('인천',7,3,'#2f6b4f','#fff',160);sg.position.set(0,7.5,.4);sign.add(sg);
  const splash=K.glow(0xdff4ff,7,0,0,0,W,0);
  // 매머드
  const mm=new T.MeshStandardMaterial({color:0x8a5a36,roughness:1,transparent:true,opacity:0,emissive:0x4a2a14,emissiveIntensity:.5});
  const tm=new T.MeshStandardMaterial({color:0xfff2d4,roughness:.5,transparent:true,opacity:0,emissive:0x776a50,emissiveIntensity:.4});
  const mam=(s)=>{const g=K.grp(0,0,0,W);g.scale.setScalar(s);g.rotation.y=Math.PI;
    const ball=(r,x,y,z,sx,sy,sz)=>K.add(new T.SphereGeometry(r,16,12),mm,x,y,z,g).scale.set(sx,sy,sz);
    ball(3,0,5,0,1.35,1,.85);ball(2,1.4,6.8,0,1.2,1,.9);ball(1.8,4.4,6.2,0,1,1.15,.9);ball(1.1,3.9,6.2,1.6,.3,1.2,.8);
    const tube=(pts,r,m)=>K.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),20,r,8),m,0,0,0,g);
    tube([[5.6,6,0],[6.8,4.6,0],[6.9,2.4,0],[7.8,1.2,0]],.55,mm);
    for(const z of[-1,1])tube([[5.4,4.9,z*.9],[7.3,3,z*1.5],[9.2,3.1,z*1.6],[9.8,4.8,z*.9]],.27,tm);
    g.legs=[[2.4,1.3],[2.4,-1.3],[-2.4,1.3],[-2.4,-1.3]].map(([x,z])=>{const l=K.grp(x,4.4,z,g);K.cyl(.85,.75,4.4,mm,0,-4.4,0,l,10);return l});return g};
  const m1=mam(2.5),m2=mam(1.7);
  const birds=K.birds(14,0x38424c);
  // 지도
  const map=K.map({lon:[112,138],lat:[28,44],w:80,h:1.6,sea:'#2f6da8',hl:{'South Korea':'#f0a64a','North Korea':'#e8c184','China':'#d9cda4','Japan':'#c4c4bc'}});
  const at=(a,b,y)=>{const p=map.at(a,b,0);return[p[0],y,p[2]]};
  const sh=new T.Shape([[41,121],[40,124.5],[38,126],[36,127],[34.3,127.5],[33,128],[30.5,126],[29,122.5],[31,120.5],[35,119],[37.5,117.5],[39.5,117.3]].map(([a,b])=>{const p=at(a,b,0);return new T.Vector2(p[0],-p[2])}));
  const om=new T.MeshStandardMaterial({color:0xa3b552,roughness:.9,transparent:true,opacity:0,side:T.DoubleSide});
  const over=K.add(new T.ShapeGeometry(sh),om,0,.9,0,S);over.rotation.x=-Math.PI/2;
  const bar=(a,b,h,c)=>{const g=K.grp(...at(a,b,1));K.box(2.6,h,2.6,K.std(c,.5,{emissive:c,emissiveIntensity:.25}),0,0,0,g);return g};
  const b44=bar(34.6,122.2,6.2,0x2f7fe0),b100=bar(34.6,124.2,14,0xe8602c);
  const way=K.route([at(36.8,121.5,2.4),at(36.3,123,2.6),at(36.9,125,2.6),at(37.45,126.7,2.4)],{color:0xffffff,w:.45});
  const g1=K.glow(0xfff0a0,7,...at(36.8,121.5,3),S,0),g2=K.glow(0xfff0a0,7,...at(37.45,126.7,3),S,0);

  const camA=[[0,8,23,58,-6,6,-8],[L(0)+1.4,0,27,56,-9,4,-8],[L(1),26,22,48,0,2,-4],[X(1),25,11,34,6,3,0],[L(2)+1.6,6,28,70,8,18,-100],[X(2)-.6,-8,32,74,6,21,-130],[L(3),-10,33,75,6,21,-130]];
  const camB=[[X(5),-44,13,40,-57,4,6],[L(6)+1.6,-20,18,32,-42,11,-48],[X(6),-40,17,28,-60,11,-48],[L(7),-36,24,44,-52,10,-46],[L(7)+1.8,42,70,92,190,0,-50],[X(7)-1.6,80,60,72,215,0,-40],[DUR,112,46,70,205,0,-35]];
  // 동해의 배, 섬, 물결 고리
  const es=K.ship({kind:'cargo',len:44,color:0xb8452f});W.add(es);
  [[262,-105,18,22],[278,-98,12,13],[248,-112,9,9]].forEach(([x,z,r,h])=>peak(x,z,r,h,0x4f6b4a,false));
  const rings=[0,1,2].map(()=>{const m=K.add(new T.TorusGeometry(1,.045,6,48),new T.MeshBasicMaterial({color:0x8fd4ff,transparent:true}),200,.6,-8,W);m.rotation.x=Math.PI/2;return m});
  const wlf=t=>{let w=mix(6,-1,sm(L(0)+.5,L(1)-.2,t));w=mix(w,6,sm(L(2)-.5,L(2)+1.2,t));return mix(w,-1,sm(L(2)+2.6,X(2)-1,t))};

  return t=>{const isMap=t>L(3)-.4&&t<L(5)-.4;
    W.visible=!isMap;map.visible=over.visible=b44.visible=b100.visible=isMap;
    if(isMap){const u=sm(L(4)-.3,L(4)+2,t),c=at(36,123.6,0),push=sm(L(3),L(5),t);
      K.cam([c[0]+mix(-5,4,push),mix(38,48,u),c[2]+mix(35,42,u)],[c[0]+mix(-1,1,u),0,c[2]+4],44);K.env('day','day',0,300,900,60)}
    else{let c=path(t<L(3)?camA:camB,t);if(t>L(3)&&t<X(5)+1.2){const x=WX(t),f=[x+9,13,42,x-5,4,7],u=sm(X(5)-.2,X(5)+1.2,t);c=f.map((v,i)=>mix(v,c[i],u))}K.cam(c.slice(0,3),c.slice(3,6),46);K.env('ice','ice',0,190,800,90,c[3],0,c[5])}
    const wl=wlf(t),gk=sm(L(1)-.3,L(1)+2.4,t);
    sea.up(t,.35);sea.position.y=wl;
    east.up(t,.45);east.position.y=mix(1.6,-.3,sm(L(7)+1.8,L(7)+4.2,t));
    gm.color.copy(mud).lerp(grass,gk);gm.roughness=mix(.35,.95,gk);gm.metalness=mix(.25,0,gk);
    tuft.forEach(([x,z,s,r],i)=>{const h=H(x,z),k=h>.2?back(L(1)+(i%50)*.03,L(1)+(i%50)*.03+.8,t):0;o.position.set(x,h+s*k*.8,z);o.rotation.set(0,r,.12*Math.sin(t*2+x*.2));o.scale.setScalar(Math.max(.001,s*k));o.updateMatrix();tq.setMatrixAt(i,o.matrix)});tq.instanceMatrix.needsUpdate=true;
    // 배
    const gy=H(9,4)+1.3,land=1-sm(gy-.4,gy+1.4,wl);
    boat.position.set(9,Math.max(gy,wl+.1*Math.sin(t*2)),4);boat.rotation.set(.24*land+.03*Math.sin(t*1.4)*(1-land),-.3,.04*land);
    boat.visible=t<L(3);
    es.position.set(205+(t-L(7))*2,east.position.y,-45);es.rotation.y=-.25;
    rings.forEach((m,i)=>{const k=(((t-L(7))*.45+i/3)%1+1)%1;m.visible=t>L(7)+4;m.scale.setScalar(2+k*26);m.material.opacity=(1-k)*.8;m.position.y=east.position.y+.8});
    // 마개
    const up=sm(L(0)-.1,L(0)+1.7,t);plug.visible=t<L(0)+2.6;plug.position.set(-16-up*up*14,6+up*up*55+(1-up)*.4*Math.sin(t*14),-8);plug.rotation.z=.35*up*Math.sin(t*5);
    const fa=sm(L(0)+.3,L(0)+1,t)*(1-sm(L(1)-.8,L(1)-.2,t));foam.visible=fa>.01;
    for(let i=0;i<180;i++){const r=1.5+(i%60)*.38,a=(i/60|0)*2.094+r*.3-t*4;o.position.set(-16+Math.cos(a)*r,wl+.45,-8+Math.sin(a)*r);o.rotation.set(0,0,0);o.scale.setScalar(Math.max(.001,fa*(1.3-r/30)));o.updateMatrix();foam.setMatrixAt(i,o.matrix)}foam.instanceMatrix.needsUpdate=true;
    birds(t,-6,22,-35,24,1.3);
    // 얼음과 눈
    const grow=sm(L(2)+1.5,X(2)-.5,t),rise=back(L(2)+.2,L(2)+1.6,t);
    ice.visible=t>L(2)+.2;ice.scale.set(1,Math.max(.02,rise*mix(.55,1,grow)),1);
    const da=sm(L(2)+1.6,L(2)+2.6,t)*(1-sm(X(2)-.8,X(2),t));dq.visible=da>.01;
    drop.forEach(([x,z,tx,ty,ph],i)=>{const k=(((t-L(2))*.3+ph)%1+1)%1;o.position.set(mix(x,tx,k),mix(wl,ty,k)+Math.sin(k*Math.PI)*22,mix(z,-150,k));o.scale.setScalar(Math.max(.001,da*mix(1.2,1.8,k)*Math.min(1,(1-k)*8)));o.updateMatrix();dq.setMatrixAt(i,o.matrix)});dq.instanceMatrix.needsUpdate=true;
    snow(t,.09,0,0,-120,isMap?0:sm(L(2)+.8,L(2)+2.5,t)*(1-.7*sm(L(3),L(5),t)));
    const ga=back(L(2)+.8,L(2)+1.5,t),p=sm(L(2)+2.8,X(2)-.9,t);
    gauge.visible=t>L(2)+.8&&t<L(3);gauge.scale.setScalar(1.4*Math.max(.01,ga));mark.position.y=mix(23,8,p);ghost.visible=p>.05;
    K.lab('g','바다 높이',27,mix(23,8,p)*1.4+3,-10,gauge.visible&&!isMap?sm(L(2)+1.4,L(2)+1.8,t):0);
    // 지도
    const k44=back(L(3)+.3,L(3)+1,t)*(1-sm(L(4)-.2,L(4)+.5,t)),k100=back(L(3)+1.7,L(3)+2.5,t)*(1-sm(L(4)-.2,L(4)+.5,t));
    [[b44,k44],[b100,k100]].forEach(([g,k])=>{g.visible=isMap&&k>.01;g.scale.set(1,Math.max(.01,k),1)});
    om.opacity=sm(L(3)+3.4,L(3)+5.2,t);
    const wk=sm(L(4)+3.2,L(4)+5.6,t);way.set(isMap?wk:0);
    g1.material.opacity=isMap?sm(L(4)+3,L(4)+3.4,t):0;g2.material.opacity=isMap?sm(L(4)+5.4,L(4)+5.8,t):0;
    const q44=at(34.6,122.2,8.5),q100=at(34.6,124.2,16.5);
    K.lab('a','서해 평균 44m',q44[0]-1,q44[1],q44[2],isMap?clamp(k44,0,1):0);
    K.lab('b','100m 넘게',q100[0]+1,q100[1],q100[2],isMap?clamp(k100,0,1):0);
    const cn=at(36,116.5,3),kr=at(36.4,128,3),la=isMap?sm(L(4)+.8,L(4)+1.3,t):0;
    K.lab('c','중국',...cn,la);K.lab('k','한반도',...kr,la);
    // 걷기
    const wx=WX(t),h=H(wx,WZ),wet=h<wl,walk=t>L(5)+.3&&t<X(5)+.4;
    doll.visible=t>L(5)-.5&&t<L(6)+.3;doll.position.set(wx,Math.max(h,wl-1.8)+(walk?.7*Math.abs(Math.sin(t*7)):0),WZ);doll.rotation.set(0,Math.PI,walk?.07*Math.sin(t*7):0);
    splash.position.set(wx,wl+.5,WZ+.5);splash.material.opacity=wet&&walk?.5+.3*Math.sin(t*14):0;
    for(let i=0;i<52;i++){const x=35-i*1.7,z=WZ+(i%2?1:-1),y=H(x,z),on=t>L(5)&&x>wx+1.5&&y>wl;o.position.set(x,y+.2,z);o.rotation.set(0,0,0);o.scale.set(on?.8:.001,on?.18:.001,on?.5:.001);o.updateMatrix();fq.setMatrixAt(i,o.matrix)}fq.instanceMatrix.needsUpdate=true;
    sign.visible=t>L(5)-.5&&t<L(7);
    K.lab('r','얕은 강',xr(-8),6,-8,walk&&!isMap?sm(L(5)+3,L(5)+3.5,t)*sm(-32,-27,wx):0);
    // 매머드
    const ma=sm(L(6)-.3,L(6)+1.2,t);mm.opacity=.62*ma;tm.opacity=.8*ma;
    [[m1,-28,-45],[m2,0,-56]].forEach(([g,x0,z],j)=>{const x=x0-(t-L(6))*2.6;g.visible=ma>.01;g.position.set(x,H(x,z)+.25*Math.abs(Math.sin(t*2.4+j)),z);g.legs.forEach((l,i)=>l.rotation.z=.25*Math.sin(t*2.4+j+(i==1||i==2?Math.PI:0)))});
    K.lab('e','동해',235,10,-70,isMap?0:sm(L(7)+1.8,L(7)+2.3,t));
    K.lab('f','100m 빠져도 그대로 바다',175,3,-10,isMap?0:sm(L(7)+4,L(7)+4.5,t)*(1-sm(DUR-1.4,DUR-.9,t)));
    if(t>L(2)+2.6&&t<L(3)-.4)K.hud('-'+Math.round(p*12)*10+'m','바다 높이',1);
    else if(isMap&&t>L(4))K.hud('2만 년 전','가장 추웠던 때',sm(L(4),L(4)+.5,t));
    else K.hud('','',0);
    K.note('',0)}}
export const cues=(L,X,DUR)=>[[0,'wind',.05,DUR,420,.8,1],[L(0),'pop',.4,200],[L(0)+.4,'whoosh',2.6,900,150],[L(0)+1.4,'drip',.2,500],[L(0)+2.2,'drip',.18,380],
  [L(1),'thud',.3,80,.6],...[0,1,2,3,4].map(i=>[L(1)+.5+i*.28,'pop',.1,380+i*60]),[L(2)-.4,'whoosh',1.5,200,900],[L(2)+.4,'rise',.1,1.4,120,360],
  ...[0,1,2,3,4,5,6,7].map(i=>[L(2)+2+i*.7,'drip',.12,600+i*70]),[L(2)+3,'tick',.15,700],[X(2)-1,'bell',.15,440,1],
  [L(3)+.3,'pop',.25,420],[L(3)+1.7,'pop',.3,560],[L(3)+3.5,'rise',.12,1.6,200,500],[L(4)+.2,'bell',.12,330,1.4],[L(4)+3.2,'whoosh',2,300,1000],[L(4)+5.5,'bell',.18,660,1],
  ...[...Array(10)].map((_,i)=>[L(5)+.5+i*.72,'thud',.13,130,.15]),[L(5)+4,'drip',.25,300],[L(5)+4.5,'drip',.2,360],
  ...[0,1,2,3,4,5].map(i=>[L(6)+.6+i*1.1,'thud',.25,55,.5]),[L(6)+1.5,'horn',.12,140,1.2],
  [L(7),'whoosh',1.6,200,1200],[L(7)+2,'bell',.18,260,2],[L(7)+4.5,'rise',.12,2,300,90]];
