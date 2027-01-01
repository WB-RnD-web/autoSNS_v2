import {sm,mix,path,back,clamp} from './lib.js';
export const need={map:true};
export default function(K,L,X,DUR){const {T,R,S,C}=K;
  const st=K.stage('port',{sky:[[0,'gold'],[L(1)-1.5,'day',3],[L(5)-2.4,'night',2.6]]});
  const stageObjs=S.children.slice();
  const H=(x,z,t)=>st.h?st.h(x,z,t)*.4:0;
  const red=K.std(0xf0141e,.55,{emissive:0x8a0008,emissiveIntensity:.6}),gold=K.std(0xffd24a,.4,{emissive:0x7a5200,emissiveIntensity:.5});
  // 빨간 댕기
  const ribbon=(par,x,y,z,k=1)=>{const g=K.grp(x,y,z,par);g.scale.setScalar(k);
    for(const s of[-1,1]){const o=K.add(new T.TorusGeometry(.55,.24,8,18),red,s*.65,0,0,g);o.scale.set(1.15,.75,1);o.rotation.z=s*.35;
      const tl=K.grp(s*.2,-.2,.05,g);tl.rotation.z=s*.3;K.box(.55,2.3,.16,red,0,-2.3,0,tl);K.box(.57,.22,.18,gold,0,-2,0,tl)}
    K.add(new T.SphereGeometry(.42,12,10),red,0,0,.1,g);return g};
  // 밤색 가발
  const hair=K.std(0x7a4526,.5,{emissive:0x2a1408,emissiveIntensity:.5}),wig=K.grp(0,0,0);
  const cap=K.add(new T.SphereGeometry(1.9,24,14,0,Math.PI*2,0,Math.PI*.55),hair,0,1.6,0,wig);cap.scale.y=.95;
  for(let i=0;i<22;i++){const a=.75+i/21*(Math.PI*2-1.5),x=Math.sin(a)*1.7,z=Math.cos(a)*1.7;K.add(new T.CapsuleGeometry(.34,1.6,4,8),hair,x,.9,z,wig);K.add(new T.SphereGeometry(.42,8,8),hair,x*1.06,0,z*1.06,wig)}
  ribbon(wig,1.5,2.3,1.35,.85);
  // 나무 상자
  const wood=K.std(0xd59a55,.85,{emissive:0x4a2c10,emissiveIntensity:.35}),dark=K.std(0x8a5a2c,.9),crate=K.grp(0,3,-6);
  K.box(6,.4,5.4,wood,0,0,0,crate);
  for(const s of[-1,1]){K.box(6,3.6,.3,wood,0,.4,s*2.55,crate);K.box(.3,3.6,4.8,wood,s*2.85,.4,0,crate);for(const q of[-1,1])K.box(.45,4,.45,dark,s*2.9,0,q*2.6,crate);K.box(6.1,.35,.35,dark,0,1.9,s*2.7,crate)}
  const lid=K.grp(0,0,0,crate);K.box(6.3,.5,5.7,wood,0,0,0,lid);K.box(6.4,.52,.6,dark,0,0,0,lid);
  const peek=K.grp(0,0,0,crate);ribbon(peek,.6,4,2.95,1);ribbon(peek,-.6,4,-2.95,1).rotation.y=Math.PI;ribbon(peek,3.25,4,0,1).rotation.y=Math.PI/2;
  const cg=K.glow(0xff5040,9,0,4,0,crate,0);
  // 부두와 크레인
  K.box(30,4,15,K.std(0x9b9a96,.9),0,-1,-8.5);
  for(let i=0;i<6;i++)K.cyl(.5,.6,1,0x33363d,-12+i*4.8,3,-1.6,S,10);
  const org=K.std(0xf08a1c,.5);
  for(const x of[-12.5,12.5])for(const z of[-14,-3])K.box(1,24,1,org,x,3,z);
  for(const z of[-14,-3])K.box(26,1.2,1.2,org,0,26,z);
  for(const x of[-2,2])K.box(.8,1,35,org,x,27,2);
  const troll=K.box(5,1.4,3,K.std(0x2d3340,.5),0,25.8,-6),rope=K.cyl(.12,.12,1,0x222222,0,0,-6,S,6),hook=K.add(new T.TorusGeometry(.7,.22,8,16),K.std(0x333a44,.35),0,10,-6);
  // 화물선
  const mkShip=(hc)=>{const g=K.grp(0,0,0),s=new T.Shape();s.moveTo(-25,-6);s.lineTo(15,-6);s.quadraticCurveTo(25,-4,28,0);s.quadraticCurveTo(25,4,15,6);s.lineTo(-25,6);s.closePath();
    const eg=(d,y,m)=>{const q=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});q.rotateX(-Math.PI/2);K.add(q,m,0,y,0,g)};
    eg(2.4,-1.2,K.std(0xb8342a,.6));eg(3.8,1.2,K.std(hc,.5));eg(.4,5,K.std(0xc9b79a,.9));
    K.box(7,8,10,0xf4f1ea,-19,5.4,0,g);K.box(5,2.6,11,0xf4f1ea,-19,13.4,0,g);K.box(5.2,1,11.1,0x27425e,-19,14,0,g);K.cyl(1.3,1.5,5,0xe0a21c,-21,16,0,g,14);
    const col=[0x1f8a5b,0x2d6fc4,0xe0a21c,0x8a4fb0,0xd8683a];
    [-11,-6.5,8,12.5,17].forEach((x,i)=>{for(const z of[-2.6,2.6])K.box(4.1,2.6,4.8,col[(i+(z>0?2:0))%5],x,5.4,z,g)});
    for(let i=0;i<5;i++){const w=K.add(new T.CircleGeometry(2+i*.9,16),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.28-i*.045,depthWrite:false}),-30-i*6,.5+i*.02,0,g);w.rotation.x=-Math.PI/2;w.scale.x=2}
    g.lamps=[K.glow(0xffe2a0,7,-19,16,0,g,0),K.glow(0xffe2a0,5,25,8,0,g,0),K.glow(0xffe2a0,4,-8,9,-5.5,g,0)];return g};
  const ship=mkShip(0x1f3f6e);K.box(6.6,2.6,6,0xeef0f2,0,5.4,0,ship);
  const others=[0x7a2f2a,0x23303f,0x2a6a5a].map(c=>mkShip(c));
  const smk=K.smoke(10,{color:0xdfe3e8}),gulls=K.birds(9,0xffffff),gulls2=K.birds(5,0xffffff);
  // 지구본
  const G=1500,globe=K.globe(40,{hl:{'South Korea':'#ff5a3c','United States of America':'#ffd060'}});globe.position.set(0,G,0);
  const V=(la,lo,h)=>new T.Vector3(...globe.at(la,lo,h));
  const way=k=>[mix(36,36,k)+13*Math.sin(Math.PI*k),mix(128,237,k)];
  const tube=new T.TubeGeometry(new T.CatmullRomCurve3([...Array(61)].map((_,i)=>V(...way(i/60),1.2))),120,.55,6,false);
  const line=new T.Mesh(tube,new T.MeshBasicMaterial({color:0xff1e24}));globe.add(line);
  const mini=mkShip(0x1f3f6e);globe.add(mini);mini.scale.setScalar(.17);
  const tag=K.grp(0,0,0);ribbon(tag,0,0,0,1.7);const tg=K.glow(0xffffff,9,0,0,-1,tag,.5);
  globe.face(20,215,0);globe.updateMatrixWorld(true);const U=V(36,237,0).applyMatrix4(globe.matrixWorld);
  // 차단기와 막힌 상자
  const bar=K.grp(0,0,0);bar.position.set(U.x-3,U.y-8,U.z+13);
  K.box(2.4,8,2.4,0x3a404c,10,0,1,bar);
  const arm=K.grp(10,6.6,2.6,bar);for(let i=0;i<10;i++)K.box(2.2,1.4,.8,K.std(i%2?0xffffff:0xe0252a,.6,{emissive:i%2?0x555555:0x70080a}),-1.1-i*2.2,-.7,0,arm);
  const lamp=K.add(new T.SphereGeometry(1.1,12,10),new T.MeshStandardMaterial({color:0xff3020,emissive:0xff2010}),10,9,1,bar),lg=K.glow(0xff3a2a,9,10,9,2,bar,0);
  const cbox=K.grp(0,0,-2,bar);K.box(12,8.4,5,K.std(0xb99a6c,.85,{emissive:0x3a2a14,emissiveIntensity:.5}),0,0,0,cbox);K.box(12.3,.5,5.3,0x6e5636,0,8.2,0,cbox);
  const csign=K.sign('중국 가발',11,3.8,'#fff6df','#a01015');csign.position.set(0,3,2.6);cbox.add(csign);
  // 수평선의 도시
  const winT=[0,1,2,3].map(()=>K.tex(64,128,(x,w,h)=>{x.fillStyle='#000';x.fillRect(0,0,w,h);for(let j=0;j<11;j++)for(let q=0;q<4;q++)if(R()<.65){x.fillStyle=R()<.8?'#ffd888':'#cfe4ff';x.fillRect(5+q*15,6+j*11,9,7)}}));
  const city=[...Array(28)].map((_,i)=>{const m=new T.MeshStandardMaterial({color:0x2a3450,emissive:0xffffff,emissiveMap:winT[i%4],emissiveIntensity:0}),h=24+R()*34+(i>8&&i<19?26:0),x=80+(i-13.5)*18,z=560+R()*30;
    const b=K.box(15,h,12,m,x,0,z);const g=K.glow(0xffc870,30,x,5,z-10,S,0);return{b,m,g,o:i==13?0:R()}});
  // 먼바다에서는 항구 쪽 산과 높은 것을 치운다
  const tall=stageObjs.filter(o=>{if(o.isLight||o===K.sky)return false;const y=new T.Box3().setFromObject(o).max.y;return y>7&&y<1500});
  const a=L(0);
  return t=>{K.hud('','',0);K.note('',0);
    tall.forEach(o=>o.visible=t<L(4)-.4);
    const inGlobe=t>=13.4&&t<L(4)-.4,sea=t>=L(4)-.4;
    // 배
    let sx=0,sz=10,ry=0;
    if(!sea){const d=sm(L(1)-1.2,13.6,t);sz=10+130*d;ry=-Math.PI/2*sm(L(1)-.8,L(1)+2,t)}
    else{const turn=sm(L(5)-1.6,L(5)+.6,t);sx=-40+48*sm(L(4)-.4,L(5)+.5,t);sz=260+55*sm(L(5)-1,DUR+1,t);ry=-Math.PI/2*turn}
    const sy=H(sx,sz,t);ship.position.set(sx,sy,sz);ship.rotation.y=ry;
    const night=sm(L(5)-2,L(5),t);ship.lamps.forEach(q=>q.material.opacity=.9*night);
    others.forEach((g,i)=>{const x=sx-(i+1)*52-8*sm(L(5),DUR,t),z=260+(i+1)*30;g.visible=sea;g.position.set(x,H(x,z,t),z);g.rotation.y=0;g.scale.setScalar(Math.max(.01,back(L(4)+i*.5,L(4)+.8+i*.5,t)));g.lamps.forEach(q=>q.material.opacity=.9*night)});
    smk(t,sx-21*Math.cos(ry),sy+22,sz+21*Math.sin(ry),{rise:10,size:4,wind:-7});
    // 가발과 상자, 크레인
    const wk=sm(a-.4,a+.6,t);wig.visible=t<a+1.35;wig.position.set(0,mix(10,3.5,wk*wk),-6);wig.rotation.y=mix(2.5,0,sm(a-.5,a+.8,t));
    const lk=sm(a+.8,a+1.35,t);lid.visible=t>a+.75;lid.position.y=mix(11,4,lk*lk);
    peek.visible=t>a+1.3;peek.scale.setScalar(1);
    const up=sm(a+2.3,a+3.1,t),mv=sm(a+3.1,a+4.3,t),dn=sm(a+4.3,a+5.3,t);
    const cz=mix(-6,10,mv),cy=mix(mix(3,17,up),8,dn);
    if(t<a+5.3){crate.position.set(0,cy,cz);crate.rotation.y=.05*Math.sin(t*3)*up*(1-dn)}else{crate.position.set(sx,sy+8,sz);crate.rotation.y=ry}
    const hy=t<a+5.4?(t<a+2.3?mix(23,9.4,sm(a+1.4,a+2.2,t)):cy+6.4):mix(14.4,23,sm(a+5.4,a+6,t));
    const tz=t<a+5.3?cz:10;troll.position.z=tz;hook.position.set(0,hy,tz);rope.position.set(0,(hy+26)/2,tz);rope.scale.y=Math.max(.1,26-hy);
    cg.material.opacity=sea?.25+.35*night:0;
    gulls.visible=true;gulls(t,sx-4,sy+24,sz-(sea?-10:22),14,.8);gulls2(t+3,sx+12,sy+19,sz-8,9,.6);
    // 지구본
    globe.visible=inGlobe;tag.visible=inGlobe&&t<L(3)+.6;bar.visible=inGlobe&&t>L(3)-.3;
    const turn=sm(13.6,L(2)+5,t),fin=sm(L(3)-.4,L(3)+1,t);
    globe.face(mix(mix(30,28,turn),20,fin),mix(mix(148,190,turn),215,fin),0);globe.scale.setScalar(mix(.55,1,back(13.4,14.5,t)));globe.updateMatrixWorld(true);
    const draw=sm(L(2)+1,L(2)+5.6,t);tube.setDrawRange(0,Math.floor(draw*120)*36);
    const mk=.04+.52*sm(L(2)+1.2,L(3),t)+.12*sm(L(3),L(4),t),p=V(...way(mk),1.6),n=p.clone().normalize(),f=V(...way(mk+.01),1.6).sub(p).normalize(),sd=new T.Vector3().crossVectors(f,n).normalize(),f2=new T.Vector3().crossVectors(n,sd);
    mini.position.copy(p);mini.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(f2,n,sd));mini.visible=inGlobe&&t<L(3)+.4;
    const w=p.clone().applyMatrix4(globe.matrixWorld);tag.position.set(w.x,w.y+6+.6*Math.sin(t*3),w.z+4);tg.material.opacity=.35+.2*Math.sin(t*4);
    const down=sm(L(3)+.9,L(3)+1.8,t),hit=t>L(3)+2.3?Math.exp(-(t-L(3)-2.3)*3)*Math.sin((t-L(3)-2.3)*18):0;
    arm.rotation.z=-Math.PI/2*(1-down);
    const come=sm(L(3)+.2,L(3)+2.3,t);cbox.position.x=mix(-30,-2,come)-.9*Math.abs(hit);cbox.position.y=.6*Math.abs(Math.sin(come*Math.PI*5))*(1-come);cbox.rotation.z=.06*hit;
    const blink=t>L(3)+1.8?.5+.5*Math.sin(t*8):0;lg.material.opacity=blink;lamp.material.emissiveIntensity=.2+2*blink;
    // 도시 불빛
    city.forEach(c=>{c.b.visible=sea&&t>L(5)-.4+c.o*3.6;const on=sm(L(5)-.4+c.o*3.6,L(5)+c.o*3.6,t);c.m.emissiveIntensity=1.8*on;c.g.material.opacity=sea?.8*on:0});
    // 카메라
    if(inGlobe){const c=path([[13.4,0,G+14,200,0,G-2,0],[15.4,0,G+8,142,0,G-7,0],[L(3)-.5,6,G+10,132,0,G-6,0],[L(3)+1.4,U.x-7,U.y+3,U.z+68,U.x-4,U.y-5,U.z+10],[L(3)+4.2,U.x-5,U.y+2,U.z+62,U.x-3,U.y-4,U.z+11],[L(4),U.x+1,U.y+2,U.z+57,U.x-2,U.y-4,U.z+11]],t);
      K.cam(c.slice(0,3),c.slice(3),40)}
    else if(!sea){const c=path([[0,6,13,11,0,6,-6],[a+1.4,4.5,14,11,0,6.5,-6],[a+3,25,23,34,0,11,-2],[a+5.4,28,21,48,0,9,8]],t);
      const s=sm(L(1)-1.3,L(1)+.5,t),far=sm(L(1),12,t),rise=sm(11.8,13.4,t);
      const pos=[mix(c[0],sx-mix(30,46,far),s),mix(c[1],mix(24,40,far),s)+150*rise*rise,mix(c[2],sz+mix(46,88,far),s)],look=[mix(c[3],sx,s),mix(c[4],7,s),mix(c[5],sz-12,s)];
      K.cam(pos,look,44)}
    else{const q=sm(L(5)-1.6,L(5)+.8,t),push=sm(L(5),DUR,t);
      K.cam([mix(sx+24,sx-mix(30,23,push),q),mix(23,mix(27,23,push),q),mix(sz-52,sz-mix(48,38,push),q)],[mix(sx-14,sx+2,q),mix(6,12,q),mix(sz+10,sz+42,q)],44)}
    st.up(t);
    if(inGlobe)K.env('day','day',0,2000,8000,80,0,G,0);
    if(sea)K.env('day','night',night,250,1900,70,sx,0,sz);
    const wp=(la,lo)=>V(la,lo,3).applyMatrix4(globe.matrixWorld);
    const kr=wp(37,127),us=wp(40,250);
    K.lab('kr','한국',kr.x,kr.y+3,kr.z,inGlobe?sm(14.2,14.8,t)*(1-sm(L(3)-.5,L(3),t)):0);
    K.lab('us','미국',inGlobe&&t>L(3)?U.x+8:us.x,inGlobe&&t>L(3)?U.y+5:us.y,inGlobe&&t>L(3)?U.z+14:us.z,inGlobe?sm(L(2)+4,L(2)+4.6,t):0);
  }}
export const cues=(L,X,DUR)=>[[0,'wind',.05,DUR,420,.8,1],[L(0)+.5,'pop',.3,480],[L(0)+1.3,'thud',.25,140,.3],[L(0)+2.3,'rise',.9,200,420],[L(0)+2.4,'clang',.12],[L(0)+5.3,'thud',.3,80,.5],[L(1)-.9,'horn',.28,105,1.6],[L(1)+.8,'flap',.12],[11.9,'whoosh',1.5,200,1400],[13.6,'pop',.25,620],[L(2)+1,'rise',3.6,300,700],
  [L(3)+1.8,'clang',.35],[L(3)+2.3,'thud',.3,90,.4],[L(3)+2.8,'beep',.14,440],[L(3)+3.3,'beep',.14,440],[L(4),'horn',.25,90,1.4],...[0,1,2].map(i=>[L(4)+.2+i*.5,'pop',.18,360+i*60]),[L(5),'bell',.14,660,1.4],...[0,1,2,3,4,5].map(i=>[L(5)+.4+i*.55,'tick',.15]),[X(5)+.4,'horn',.25,98,1.8]];
