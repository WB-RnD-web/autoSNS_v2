import {sm,mix,path,back,clamp} from './lib.js';
export const need={map:true};
export default function(K,L,X,DUR){const {T,R,S,C}=K;
  K.ground(2600,['#8d9488','#9aa093','#838b80'],80,'#8f968a');
  K.hills(44,1300,1900,110,280,0x6f8276);K.clouds(34,1500,480,90,190,.75);
  const city=K.grp(0,0,0),vg=K.grp(0,0,0);
  const put=o=>{city.add(o);return o};
  // 63빌딩과 높이 자
  const t63=put(K.tower('63',{x:0,z:-40}));
  t63.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.color.set(0xffc44a);o.material.emissive&&o.material.emissive.set(0x7a5208);o.material.metalness=.2;o.material.roughness=.35}});
  [[-380,-150,170],[-290,-300,190],[-180,-330,160],[170,-300,185],[260,-190,165],[360,-330,200],[440,-120,155],[-470,-330,175]].forEach(([x,z,h],i)=>{K.box(34,h,30,[0x8fa6bd,0xc9b9a4,0x9fb8b0][i%3],x,0,z,city);for(let y=130;y<h-6;y+=10)K.box(35,3,31,0x3c4a5c,x,y,z,city);K.box(18,8,16,0xd8d2c4,x,h,z,city)});
  for(let i=0;i<10;i++)K.box(5,25,5,i%2?0xffffff:0x39424e,58,i*25,-30,city);
  const mark=K.box(34,3,8,0xe5332a,48,123.5,-30,city);
  // 국회의사당
  const na=K.grp(-200,0,40,city);
  K.box(130,6,76,0xcfc8b8,0,0,0,na);K.box(112,24,58,0xe6dfcf,0,6,0,na);K.box(124,4,70,0xd8d0bd,0,30,0,na);
  for(let i=0;i<12;i++)for(const z of[-33,33])K.cyl(2,2,24,0xf4efe2,-55+i*10,6,z,na,10);
  K.cyl(27,28,10,0xdcd5c4,0,34,0,na,32);
  K.add(new T.SphereGeometry(26,36,18,0,Math.PI*2,0,Math.PI/2),K.std(0x4f9d8c,.5),0,44,0,na);
  K.cyl(1,3,9,0xe8e2d2,0,69,0,na,10);
  // 아파트와 건물들
  [[-95,-10],[-95,-90],[90,-10],[140,-10],[190,-60],[95,-110],[150,-130],[-60,-150],[20,-160],[-200,-90],[240,10]].forEach(([x,z],i)=>put(K.apt({w:30,d:14,floors:12+(i*5)%7,x,z})));
  const spots=[];for(let x=-600;x<=600;x+=52)for(let z=-620;z<=20;z+=56){const near=(Math.abs(x)<290&&z>-190)||(Math.abs(x+200)<100&&z>-50);if(!near&&R()<.82)spots.push([x+R()*14,z+R()*14,22+R()*16,18+R()*55])}
  K.inst(new T.BoxGeometry(1,1,1),K.std(0xffffff,.85),spots.length,(o,c,i)=>{const [x,z,w,h]=spots[i];o.position.set(x,h/2,z);o.scale.set(w,h,w*.8);const p=[[.72,.70,.66],[.55,.60,.68],[.78,.66,.56],[.62,.68,.62]][i%4];c.setRGB(p[0],p[1],p[2])},city);
  // 길과 차
  for(const z of[55,110]){K.box(900,.6,16,0x3d434c,0,0,z,city);for(let i=0;i<40;i++)K.box(9,.2,.8,0xffe08a,-440+i*22,.6,z,city)}
  for(let i=0;i<22;i++){const g=i%5==0?K.bus({color:0x2f6fc4}):K.car({color:[0xffb020,0xd8452f,0xf2f2f2,0x2456b8][i%4],taxi:i%4==0});put(g);g.scale.setScalar(2.2);g.position.set(-260+i*25,.7,i%2?59:106);g.rotation.y=i%2?0:Math.PI}
  // 한강과 다리
  K.box(1800,.8,150,0x34505e,0,0,235,city);
  for(const bx of[105,-75]){K.box(18,3,230,0xc9c4b8,bx,9,225,city);
    for(let i=0;i<6;i++){K.box(12,9,6,0x8d8a82,bx,0,130+i*38,city)}
    for(let i=0;i<5;i++)for(const s of[-9,9]){const a=K.add(new T.TorusGeometry(19,1.3,8,20,Math.PI),K.std(0xd8552f,.6),bx+s,11,149+i*38,city);a.rotation.y=Math.PI/2}}
  // 밀려오는 물
  const wat=K.water(2200,2200,90,0x3f8fc2);city.add(wat);
  const foamM=K.std(0xeef6f8,.6);
  const roll=K.add(new T.CylinderGeometry(1,1,2200,14),foamM,0,0,0,city);roll.rotation.z=Math.PI/2;
  const NF=260,fs=[...Array(NF)].map(()=>[(R()-.5)*900,R(),R(),R()]);
  const foam=K.inst(new T.IcosahedronGeometry(1,0),foamM,NF,(o,c,i)=>{c.setRGB(.93,.97,1)},city);
  const dum=new T.Object3D();
  // 댐이 있는 골짜기
  const mm=[0x6f9072,0x5f8268,0x829c78];
  for(let i=0;i<9;i++)for(const s of[-1,1]){const h=110+R()*90;K.add(new T.ConeGeometry(100+R()*30,h,8),K.std(mm[i%3],.95),s*(215+R()*40+(i%3)*25),h/2-6,230-i*75,vg)}
  for(let i=0;i<8;i++){const h=150+R()*100;K.add(new T.ConeGeometry(130,h,8),K.std(0x8aa0a8,.95),-420+i*120,h/2-6,-520-R()*80,vg)}
  const damM=K.std(0xc2c0b8,.9,{emissive:0x45423c});
  K.box(290,88,22,damM,0,0,-110,vg);K.box(294,4,28,0x6a727c,0,88,-110,vg);
  for(let i=0;i<13;i++)K.box(5,88,5,K.std(0x8f8d88,.9,{emissive:0x2e2c28}),-132+i*22,0,-97,vg);
  const qm=K.grp(0,126,-108,vg),qM=K.std(0xffd23a,.5,{emissive:0xb07800});
  const hook=K.add(new T.TorusGeometry(13,4.2,12,32,Math.PI*1.5),qM,0,10,0,qm);hook.rotation.z=-Math.PI/2;
  K.cyl(4.2,4.2,10,qM,0,-13,0,qm,12);K.add(new T.SphereGeometry(5.4,18,12),qM,0,-24,0,qm);
  K.box(34,.6,420,0x57819a,0,0,110,vg);
  const tr=[];for(let i=0;i<420;i++){const s=i%2?1:-1;tr.push([s*(32+R()*130),-80+R()*370,6+R()*9])}
  K.inst(new T.ConeGeometry(.42,1,7),K.std(0x4f7a52,.95),tr.length,(o,c,i)=>{const [x,z,h]=tr[i];o.position.set(x,h/2,z);o.scale.set(h*.9,h,h*.9);c.setRGB(.9,.95+.1*(i%3),.9)},vg);
  // 옛날 텔레비전 (카메라 앞에 붙는다)
  const tv=new T.Group();S.add(tv);const fr=new T.Group();tv.add(fr);
  const B=c=>new T.MeshBasicMaterial({color:c,fog:false});
  const pl=(w,h,m,x,y,z,p=fr)=>{const q=new T.Mesh(new T.PlaneGeometry(w,h),m);q.position.set(x,y,z);p.add(q);return q};
  const CX=-.6,HW=4.3,HH=2.45;const scr=new T.Group();scr.position.set(CX,.7,0);tv.add(scr);scr.add(fr);
  const wall=B(0x5a4636);pl(60,30,wall,0,HH+15,-.03);pl(60,30,wall,0,-HH-15,-.03);pl(30,HH*2,wall,-HW-15,0,-.03);pl(30,HH*2,wall,HW+15,0,-.03);
  const dot=B(0x6b5542);for(let i=-9;i<=9;i++)for(let j=-5;j<=6;j++){const x=i*1.1+(j%2)*.55,y=j*1.1;if(Math.abs(x)>HW+.8||Math.abs(y)>HH+.8)pl(.18,.18,dot,x,y,-.02).rotation.z=Math.PI/4}
  const wood=B(0x8a4f28),wood2=B(0x6e3c1d),trim=B(0xd9c39a);
  pl(HW*2+2.6,.6,wood,.8,HH+.4,0);pl(HW*2+2.6,.7,wood,.8,-HH-.45,0);pl(.5,HH*2+1,wood,-HW-.25,0,.001);pl(1.9,HH*2+1,wood2,HW+1.05,0,.001);
  pl(HW*2,.1,trim,0,HH+.05,.01);pl(HW*2,.1,trim,0,-HH-.05,.01);pl(.1,HH*2,trim,-HW-.05,0,.01);pl(.1,HH*2,trim,HW+.05,0,.01);
  const knobs=[1.3,.2].map(y=>{const g=new T.Group();g.position.set(HW+1.05,y,.03);fr.add(g);const d=new T.Mesh(new T.CircleGeometry(.42,28),trim);g.add(d);pl(.12,.6,wood2,0,.05,.01,g);return g});
  for(let i=0;i<6;i++)pl(1.2,.09,trim,HW+1.05,-.8-i*.24,.02);
  pl(HW*2+4,.35,B(0x3d2414),.8,-HH-1.0,.02);for(const x of[-HW,HW+1.6])pl(.35,2.4,B(0x3d2414),x,-HH-2.2,.02);
  const lines=K.tex(16,256,(x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle='rgba(0,0,0,.55)';for(let y=0;y<h;y+=6)x.fillRect(0,y,w,2)});
  const scan=pl(HW*2,HH*2,new T.MeshBasicMaterial({map:lines,transparent:true,opacity:.35,depthWrite:false,fog:false}),0,0,.005);
  const flash=pl(HW*2,HH*2,new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false,fog:false}),0,0,.008);
  // 텔레비전 속 지도
  const mg=new T.Group();scr.add(mg);
  pl(30,22,B(0x3f7fb5),0,0,-3,mg);
  const map=K.map({lon:[123,132],lat:[35,40.4],w:11,sea:'#3f7fb5',hl:{'North Korea':'#d9785a','South Korea':'#f1dc9a'}});
  mg.add(map);map.rotation.x=Math.PI/2;map.position.set(0,0,-2);map.scale.set(1,.04,1);
  const at=(la,lo,h)=>{const p=map.at(la,lo,h);return Array.isArray(p)?p:[p.x,p.y,p.z]};
  const pDam=at(38.6,127.8,.1),pSeoul=at(37.55,126.98,.1);
  const sD=[pDam[0],-pDam[2]],sS=[pSeoul[0],-pSeoul[2]];
  const dam=new T.Group();dam.position.set(sD[0],sD[1],-.7);mg.add(dam);
  pl(1.3,.8,B(0xffffff),0,.3,0,dam);pl(1.45,.18,B(0xd8372c),0,.78,.01,dam);for(let i=-2;i<=2;i++)pl(.07,.66,B(0x8a8f98),i*.25,.3,.01,dam);
  const ringM=new T.MeshBasicMaterial({color:0xffd23a,transparent:true,depthWrite:false,fog:false});
  const ring=new T.Mesh(new T.RingGeometry(.8,.95,36),ringM);ring.position.set(sD[0],sD[1]+.3,-.72);mg.add(ring);
  const pool=new T.Mesh(new T.CircleGeometry(1,36),new T.MeshBasicMaterial({color:0x1f6fd8,transparent:true,opacity:.7,depthWrite:false,fog:false}));pool.position.set(sS[0],sS[1],-.68);mg.add(pool);
  const seoul=new T.Mesh(new T.CircleGeometry(.18,20),B(0xd8372c));seoul.position.set(sS[0],sS[1],-.6);mg.add(seoul);
  const drops=[...Array(16)].map(()=>{const q=new T.Mesh(new T.CircleGeometry(.17,14),B(0x2f8cff));mg.add(q);return q});
  // 별
  const sh=new T.Shape();for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=i%2?.36:.8;sh[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}
  const star=new T.Mesh(new T.ShapeGeometry(sh),B(0xffd23a));star.position.set(-6,2.7,.1);tv.add(star);
  const sg=K.glow(0xffd76a,3,-6,2.7,.12,tv,0);

  const SW=L(7)+3.2;
  const A=[[0,70,150,575,-10,95,0],[L(1),40,140,520,-10,90,0],[X(1),130,340,680,-20,30,-60],[L(2)+.5,110,250,560,20,20,30],[X(2),170,140,440,50,15,110],[L(3)+.8,-120,115,270,-198,38,40],[X(3)+.5,-160,95,215,-200,40,40],[L(4)+1.4,-70,175,420,-10,100,-40],[X(4),25,185,385,5,140,-40],[L(6),-10,185,420,0,140,-40],[SW,30,185,440,0,140,-40]];
  const Bp=[[SW,-30,95,450,0,55,-100],[L(8),0,68,330,0,55,-110],[DUR,30,30,155,0,78,-110]];
  return t=>{const val=t>=SW,c=path(val?Bp:A,t);K.cam(c.slice(0,3),c.slice(3,6),44);
    if(val)K.env('day','gold',sm(SW,L(8)+1,t),500,2400,400,0,0,-40);else K.env('gray','gray',0,800,2800,450,0,0,0);K.film(val?0:.5*sm(L(5)-.3,L(5)+1.2,t));
    city.visible=!val;vg.visible=val;
    const lv=3+5*sm(0,L(1),t)+8*sm(L(2),X(2),t)+23*sm(L(3)-1.5,L(3)+.5,t)+86*sm(L(4),X(4)-.1,t);
    const edge=t<L(1)?mix(290,90,t/L(1)):mix(90,-950,sm(L(1),L(2)+1.5,t));
    wat.position.set(0,lv,edge+1100);wat.up(t,1.6);
    roll.visible=edge>-900;roll.position.set(0,lv,edge);roll.scale.set(10+2*Math.sin(t*5),1,10+2*Math.sin(t*5));
    fs.forEach((f,i)=>{const u=(t*(.8+f[1])+f[2])%1,on=edge>-900;dum.position.set(f[0]+6*Math.sin(t+i),lv+Math.sin(u*Math.PI)*(5+f[3]*14),edge+8-u*22);dum.scale.setScalar(on?1.2+f[3]*4*(1-u):.001);dum.rotation.set(u*4,i,0);dum.updateMatrix();foam.setMatrixAt(i,dum.matrix)});foam.instanceMatrix.needsUpdate=true;
    mark.scale.setScalar(Math.max(.01,back(L(4)+.4,L(4)+1.2,t)));mark.visible=t>L(4)+.4;
    // 텔레비전
    const k=sm(L(5)-.3,L(5)+2.4,t),out=sm(L(8),L(8)+2.6,t);tv.visible=k>0&&out<1;
    tv.position.copy(C.position);tv.quaternion.copy(C.quaternion);tv.translateZ(-10);
    const s=(mix(2.5,1,k)+.07*sm(L(6),SW,t))+out*1.8;scr.scale.set(s,s,1);
    knobs[0].rotation.z=-sm(SW-.3,SW+.2,t)*1.6;knobs[1].rotation.z=.3*Math.sin(t*.7);
    lines.offset.y=t*.08;scan.visible=out<.05;
    flash.material.opacity=.85*Math.max(0,1-Math.abs(t-SW)/.35)+.85*Math.max(0,1-Math.abs(t-L(6)+.1)/.3);
    const mo=t>L(6)-.1&&!val;mg.visible=mo;
    dam.scale.setScalar(Math.max(.01,back(L(6)+.7,L(6)+1.5,t)));dam.visible=ring.visible=t>L(6)+.7;
    const pu=(t*.9)%1;ring.scale.setScalar(.7+pu*1.1);ringM.opacity=1-pu;
    seoul.scale.setScalar(1+.3*Math.sin(t*5));
    const zm=1+.18*sm(L(6),SW,t);mg.scale.set(zm,zm,1);mg.position.set(.25*Math.sin((t-L(6))*.45),-.3*sm(L(6),SW,t),0);
    const fl=sm(L(6)+2.2,L(6)+4,t);drops.forEach((d,i)=>{const u=((t*.45+i/16)%1);d.visible=fl>0&&u<fl;d.position.set(mix(sD[0],sS[0],u)+.14*Math.sin(u*14),mix(sD[1],sS[1],u),-.65)});
    const pg=sm(L(6)+3.8,SW,t);pool.visible=pg>0;pool.scale.setScalar(Math.max(.01,pg*1.3*(1+.06*Math.sin(t*4))));
    const qk=back(L(8)+2.6,L(8)+3.4,t);qm.visible=t>L(8)+2.6;qm.scale.setScalar(Math.max(.01,qk));qm.position.y=146+3*Math.sin(t*2);qm.rotation.y=.35*Math.sin(t*1.3);
    const st=back(L(7)+.2,L(7)+.9,t)*(1-out);star.visible=st>.01;star.scale.setScalar(Math.max(.01,st));star.rotation.z=.2*Math.sin(t*2);sg.material.opacity=.7*clamp(st,0,1);
    // 글자
    const hu=sm(L(4),L(4)+.5,t)*(1-sm(L(5)-.4,L(5),t));K.hud(Math.round(lv)+'m','차오른 물 높이',hu);
    K.note('1986년 텔레비전',sm(L(5)+.3,L(5)+.8,t)*(1-sm(L(7)-.4,L(7),t)));
    K.lab('a','63빌딩 절반 125m',52,134,-30,sm(L(4)+2.4,L(4)+2.9,t)*(1-sm(L(5)-.3,L(5),t)));
    tv.updateMatrixWorld(true);

    const scrW=(x,y)=>{const v=new T.Vector3(x,y,-.6);mg.localToWorld(v);return v};
    const a=scrW(sD[0],sD[1]+1),b=scrW(sS[0],sS[1]-.1),lb=(mo&&t<L(7))?1:0;
    K.lab('b','금강산댐',a.x,a.y,a.z,lb*sm(L(6)+2,L(6)+2.4,t));K.lab('s','서울',b.x,b.y,b.z,lb*sm(L(6)+.6,L(6)+1,t));}}
export const cues=(L,X,DUR)=>[[0,'wind',.07,DUR,300,.8,1],[.1,'whoosh',.3,2.5,120,700],[L(1),'whoosh',.2,2,200,900],[L(2)+.3,'rise',.14,3,110,260],[L(3)+.6,'thud',.25,80,.6],[L(4),'rise',.2,X(4)-L(4),90,420],[X(4),'thud',.35,60,.8],[L(5),'tick',.3],[L(5)+1.6,'clang',.12],[L(6),'beep',.15,700],[L(6)+1.4,'pop',.3,420],[L(6)+3.5,'whoosh',.18,2,150,600],[L(7)+.3,'bell',.2,880,1.2],[L(7)+3.2,'tick',.3],[L(8)+.2,'whoosh',.18,2,100,500],[L(8)+2.9,'pop',.25,330]];
