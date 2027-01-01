import {sm,mix,path,key,back,clamp} from './lib.js';
export default function(K,L,X,DUR){const {T,R,S,C}=K;
  const glowM=(c,e,r=.85)=>K.std(c,r,{emissive:c,emissiveIntensity:e});
  // 바깥: 눈 덮인 밤
  K.ground(600,['#8fa0c4','#9aabcc','#8595ba'],40,'#8c9dc0');
  K.hills(26,90,170,14,38,0x5d6e98);
  K.pine(70,i=>{const x=-60+R()*120;return[x,-16-R()*40,4+R()*5,0]},0x2f5560);
  [[-22,-18],[-11,-28],[18,-20],[30,-30],[6,-36]].forEach(([x,z])=>{const h=K.house({w:7,d:5,h:3.4,rh:2.2,wall:0xb9a58c,roof:0xdfe8f8,x,z,ry:(R()-.5)*.5});h.wm.emissiveIntensity=1.4});
  K.glow(0xfff3c8,16,-30,30,-60,S,.9);K.add(new T.SphereGeometry(2.4,24,16),new T.MeshBasicMaterial({color:0xfff6d8}),-30,30,-60);
  const snow=K.fall(500,[80,30,18],new T.SphereGeometry(.09,6,4),new T.MeshBasicMaterial({color:0xeef4ff}));
  // 잘라 본 집
  K.box(9.4,.12,5.4,glowM(0x6b4d38,.14),-6,-.05,-.7);
  K.box(9.4,9.4,.4,glowM(0x8a6a52,.16),-6,0,-3.4);          // 부엌 뒷벽
  K.box(.4,9.4,4,glowM(0x6e5242,.14),-10.8,0,-1.4);
  const earth=glowM(0x9a6c4a,.18),stone=glowM(0x8d8079,.15),soot=glowM(0x2a1d18,.3);
  K.box(13.7,2.4,4.6,earth,4.2,0,-.9);                       // 방 밑 흙
  for(let i=0;i<70;i++)K.add(new T.DodecahedronGeometry(.13+R()*.22),stone,-2.2+R()*13,.3+R()*1.75,1.42);
  K.box(13.7,1.6,.4,soot,4.2,2.3,-2.4);                      // 고래(불길)
  for(let i=0;i<5;i++)K.rbox(.6,1.4,.8,.12,stone,.2+i*2.3,2.4,-1.6);
  const floor=[...Array(10)].map((_,i)=>{const m=K.std(0xd9a64e,.6,{emissive:0x6a3c12,emissiveIntensity:.3});K.box(1.37,.22,4.6,m,-2+i*1.37,4,-.9);return m});
  for(let i=0;i<10;i++)K.rbox(1.32,.24,4.6,.08,stone,-2+i*1.37,3.78,-.9);
  // 아궁이
  const brick=glowM(0xa4553c,.2);
  K.box(3,4,.4,soot,-3.75,0,-1.5);
  for(let j=0;j<8;j++){K.rbox(.5,.46,2.6,.06,brick,-5.1,j*.5,-.2);if(j<5)K.rbox(.3,.46,2.6,.06,brick,-2.55,j*.48,-.2)}
  K.box(2.2,.18,2.2,0x2b2b30,-3.75,0,0);
  // 안방
  K.box(11.6,5.4,.4,glowM(0xd8bd8e,.2),5.2,4.2,-3.4);
  K.box(.4,5.4,4.6,glowM(0xbfa176,.18),11.2,4.2,-.9);
  const wood=glowM(0x6a442a,.2);
  for(const x of[-10.8,-1.2,11.2])K.box(.5,9.6,.5,wood,x,0,-3);
  K.box(23,.4,.6,wood,.2,9.4,-3);
  K.rbox(24.4,.7,2.6,.2,glowM(0x49516a,.15),.2,9.8,-3.3);K.rbox(24.6,.55,2.8,.27,glowM(0xeef3ff,.28),.2,10.45,-3.3);
  const winM=new T.MeshBasicMaterial({color:0x1a2748});K.box(3.2,2.4,.1,winM,6.4,6,-3.16);
  for(const x of[4.8,5.85,6.95,8])K.box(.14,2.5,.14,wood,x,5.95,-3.05);for(const y of[5.95,7.15,8.35])K.box(3.35,.14,.14,wood,6.4,y,-3.05);
  const winG=K.glow(0xffc870,8,6.4,7.2,-2.6,S,0);
  K.box(2.6,2,1,glowM(0x7a3f26,.2),.9,4.2,-2.6);for(const x of[.3,1.5])K.add(new T.SphereGeometry(.14,10,8),glowM(0xe8c060,.5),x,5.2,-2.05);
  // 굴뚝
  K.box(1.1,10.5,1.1,brick,12.4,0,-2);K.box(1.4,.3,1.4,0xeef3ff,12.4,10.5,-2);const smk=K.smoke(14,{color:0xc8cfe0});
  // 부엌 살림
  K.jars(3,i=>[-9.6+i*1.1,-2.4,.55+.1*(i%2)]);
  K.box(2.8,.18,.7,wood,-7.6,5.4,-2.9);for(let i=0;i<3;i++)K.cyl(.34,.2,.4,0xf2eee4,-8.4+i*.8,5.58,-2.8);
  K.add(new T.SphereGeometry(.22,12,10),new T.MeshBasicMaterial({color:0xffe2a0}),-6,7.6,-2);const bulb=K.glow(0xffc870,4,-6,7.6,-2,S,.7);K.box(.05,1.8,.05,0x222222,-6,7.8,-2);

  // 연탄 (구멍 22개, 주인공은 주황 띠)
  const holes=[[0,0]];for(let i=0;i<7;i++){const a=i/7*Math.PI*2;holes.push([Math.cos(a)*.38,Math.sin(a)*.38])}for(let i=0;i<14;i++){const a=i/14*Math.PI*2;holes.push([Math.cos(a)*.73,Math.sin(a)*.73])}
  const disc=(r,m,x,y,z,p)=>{const d=K.add(new T.CircleGeometry(r,16),m,x,y,z,p);d.rotation.x=-Math.PI/2;return d};
  const coal=(band)=>{const g=K.grp(0,0,0);g.sl=[...Array(8)].map((_,i)=>{const m=K.std(0x1c1c22,.75,{emissive:0x000000});K.add(new T.CylinderGeometry(1,1,.202,40),m,0,.1+i*.2,0,g);return m});
    g.hm=new T.MeshBasicMaterial({color:0x040405});const rim=new T.MeshBasicMaterial({color:0x777786});holes.forEach(([x,z])=>{disc(.11,g.hm,x,1.614,z,g);const q=K.add(new T.RingGeometry(.11,.148,18),rim,x,1.612,z,g);q.rotation.x=-Math.PI/2});
    if(band)K.add(new T.CylinderGeometry(1.025,1.025,.34,40,1,true),K.std(0xff7a14,.5,{emissive:0xff6a00,emissiveIntensity:.65}),0,.8,0,g);return g};
  const low=coal(false),hero=coal(true),fresh=coal(false);low.position.set(-3.75,.18,0);
  const ghostM=new T.MeshBasicMaterial({color:0xff8a1c,transparent:true,opacity:.8,depthWrite:false});
  const ghost=K.grp(0,0,0);holes.forEach(([x,z])=>disc(.1,ghostM,x,0,z,ghost));
  const beamM=new T.MeshBasicMaterial({color:0xffa830,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false});
  const beams=K.grp(0,0,0);holes.forEach(([x,z])=>K.add(new T.CylinderGeometry(.04,.1,1.8,8,1,true),beamM,x,.9,z,beams));
  const hg=K.glow(0xff8a20,5,-3.75,3.5,.3,S,0),lg=K.glow(0xff5a10,3.4,-3.75,1.8,1.05,S,.6);
  // 연탄집게
  const metal=K.std(0xaab4c4,.35,{metalness:.5,emissive:0x39414f,emissiveIntensity:.6});
  const rod=(a,b,r,m,p)=>{const d=new T.Vector3(b[0]-a[0],b[1]-a[1],0),o=K.add(new T.CylinderGeometry(r,r,d.length(),10),m,(a[0]+b[0])/2,(a[1]+b[1])/2,0,p);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o};
  const tongs=()=>{const g=K.grp(0,0,0);g.a=[-1,1].map(s=>{const a=K.grp(0,3,0,g);rod([s*1.1,-3.45],[s*1.1,-1.5],.08,metal,a);rod([s*1.1,-1.5],[0,0],.08,metal,a);rod([0,0],[-s*.6,.9],.08,metal,a);rod([-s*.6,.9],[-s*.75,1.9],.15,wood,a);rod([s*1.1,-3.4],[s*.86,-3.4],.09,metal,a);return a});K.add(new T.SphereGeometry(.17,12,8),metal,0,3,0,g);g.open=o=>g.a.forEach((a,i)=>a.rotation.z=(i?1:-1)*o*.17);g.open(0);return g};
  const tg=tongs();
  // 방의 나무 인형과 이불
  const doll=K.doll({color:0x3f9a78,k:2}),dollK=doll.scale.x;
  K.rbox(1.5,.45,2,.2,glowM(0xf3efe6,.25),8.5,4.2,0);
  const quilt=K.grp(3.9,4.2,0);K.rbox(2.4,1.45,2.6,.55,glowM(0xc7486a,.25),1.2,0,0,quilt);for(let i=0;i<3;i++)K.box(.2,.06,2.2,glowM(0xffd76a,.35),.5+i*.7,1.44,0,quilt);
  K.rbox(6.4,.16,3,.06,glowM(0x3f6aa8,.2),6.4,4.21,0);
  const tg2=tongs();
  // 온기
  const warm=[...Array(34)].map(()=>K.glow(0xff8426,1.7,0,3.1,-.3,S,0));
  const rise=[...Array(20)].map(()=>K.glow(0xffa04a,1.1,0,4.5,0,S,0));
  const light=(c,x,y,z,d)=>{const l=new T.PointLight(c,0,d,1.4);l.position.set(x,y,z);S.add(l);return l};
  const fireL=light(0xff7a28,-3.75,3.8,2.2,16),roomL=light(0xffc27a,5,8.2,2.5,18),fill=light(0xbfd0ff,-2,9,13,45),kit=light(0xffc890,-6.5,6.8,2,16);

  const a3=L(3),pos=[[0,-7.6,.06,1.2],[1.5,-7.6,.06,1.2],[2.8,-7.6,5.4,1.2],[4.1,-3.75,5.8,0],[X(0)+.6,-3.75,4.3,0],[L(1)+2.6,-3.75,3.9,0],[a3-.1,-3.75,3.9,0],[a3+.35,-3.75,1.8,0],[DUR,-3.75,1.8,0]];
  const ang=[[0,.67],[L(2),.67],[L(2)+1.4,-.22],[L(2)+2.8,.24],[L(2)+4.2,-.15],[X(2),.1],[a3-.7,.07],[a3-.15,0],[DUR,0]];
  const shift=[[0,0],[L(1)+1.5,0],[L(2),.4],[L(2)+1.4,-.36],[L(2)+2.8,.28],[L(2)+4.2,-.2],[X(2),.12],[a3-.7,.08],[a3-.2,0],[DUR,0]];
  const cam=[[0,-7,3,10,-7.3,.5,1],[2.8,-6.4,6.6,13,-6,3.9,0],[X(0),-3.4,6.2,13,-3.7,2.7,0],[L(1)+1,-2.6,6.4,12.5,-3.6,2.4,0],[L(1)+4.8,-3.75,11,5,-3.75,4.3,.6],[L(2)+3,-3.3,10.8,4.4,-3.75,4.3,.6],[a3,-3.75,10,4.8,-3.75,2.6,.3],[a3+3.2,-1.8,7,8.6,-3.6,2.3,0],[L(4),-3.6,3.6,10,-3.6,1.4,0],[L(4)+2.4,-2.6,4,11,-2.6,1.6,0],[L(4)+5.6,3.4,7.2,19,2.6,4,0],[L(5),1,6.8,19.5,.4,3.8,0],[L(5)+4.2,-5,5.6,13,-5,2.4,0],[L(6)-.2,-3,6,14,-3,3.2,0],[L(6)+2,3.2,7.4,13,3,5.7,0],[X(6),2,7,11,1.8,5.8,0],[L(7)+1.2,-2.6,4.8,11,-3.7,1.9,0],[DUR,-4.6,4.3,8.2,-3.9,1.7,0]];
  const black=new T.Color(0x1c1c22),ash=new T.Color(0xe9e2d8),red=new T.Color(0xff3a08),dk=new T.Color(0x040405),hot=new T.Color(0xffc648),grey=new T.Color(0x77706a),tmp=new T.Color();
  const paint=(g,i,h,a)=>{const m=g.sl[i];m.color.copy(black).lerp(red,h*.45*(1-a)).lerp(ash,a);tmp.copy(red).multiplyScalar(h*(.95-i*.04)*(1-a));m.emissive.copy(ash).multiplyScalar(a*.3).add(tmp)};
  return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),44);K.env('night','night',0,70,320,30,0,0,0);K.hud('','',0);K.note('',0);
    snow(t,.07,0,0,-15,1);smk(t,12.4,11,-2,{rise:8,size:2.4,wind:3});
    const p=key(pos,t),an=key(ang,t)[0];p[0]+=key(shift,t)[0];hero.position.set(p[0],p[1],p[2]);hero.rotation.y=an;
    const die=sm(L(7)+.2,L(7)+4,t),weak=sm(L(5)+.3,L(5)+3,t),flick=1-weak*(.22+.14*Math.sin(t*9)*Math.sin(t*3.7));
    for(let i=0;i<8;i++){
      const h=Math.max(sm(a3+1+i*.3,a3+2.5+i*.3,t)*.2,sm(L(4)+i*.34,L(4)+1.2+i*.34,t))*flick;
      paint(hero,i,h,sm(L(7)+.3+i*.22,L(7)+2.2+i*.22,t));
      paint(low,i,(.55+.05*Math.sin(t*3+i))*(i>2?1:.8),die);}
    const lit=sm(a3,a3+.7,t);
    hero.hm.color.copy(dk).lerp(hot,lit*flick).lerp(grey,die);
    low.hm.color.copy(hot).multiplyScalar(.9+.1*Math.sin(t*4)).lerp(grey,die);
    ghost.position.set(-3.75,p[1]+1.63,0);ghost.visible=t>L(1)+.8&&t<a3+.1;ghostM.opacity=.9*sm(L(1)+.8,L(1)+1.8,t)*(.85+.15*Math.sin(t*5));
    const bk=sm(a3+.2,a3+1,t);beams.visible=bk>.01&&die<.99;beams.position.set(-3.75,p[1]+1.6,0);beams.scale.y=Math.max(.01,bk*(1-.8*sm(L(4)+.3,L(4)+2.3,t))*(1-.8*sm(L(7),L(7)+2,t))*(1+.12*Math.sin(t*8)));beamM.opacity=.55*bk*(1-sm(L(7)+.3,L(7)+2.2,t))*flick;
    hg.position.y=p[1]+1.9;hg.material.opacity=lit*(1-die)*flick*(.4+.06*Math.sin(t*6));lg.material.opacity=.5*(1-die);
    fireL.intensity=(12+14*lit)*(1-die*.75)*flick;fireL.color.set(die>.6?0xaab8e0:0xff7a28);
    // 집게
    const up=sm(a3+1.3,a3+3,t);tg.visible=up<.99;tg.position.set(p[0],p[1]+.8+(1-sm(.2,1.1,t))*3.5+up*9,p[2]);tg.open(Math.max(1-sm(1,1.35,t),sm(a3+.8,a3+1.3,t)));
    // 온기
    const wp=sm(L(4)+1.8,L(4)+5.6,t),front=mix(-2.6,11,wp),wa=(1-.45*weak)*(1-die);
    warm.forEach((g,i)=>{const x=-2.6+((i/34*13.6+t*2.2)%13.6);g.position.set(x,3.05+.4*Math.sin(x*1.7-t*4+(i%2)*1.6),-.2+(i%3)*.4);g.material.opacity=x<front&&wp>0?.75*wa:0});
    floor.forEach((m,i)=>{const h=sm(-.5,1,front-(-2+i*1.37))*(wp>0?1:0)*wa;m.emissive.setHex(0x6a3c12).lerp(red,h*.6);m.emissiveIntensity=.3+h*(.35+.12*Math.sin(t*3-i*.8))});
    rise.forEach((g,i)=>{const x=-1.5+(i*3.7)%12,u=(t*.35+i*.137)%1;g.position.set(x+.2*Math.sin(t*2+i),4.3+u*2.4,.4+(i%3)*.4);g.material.opacity=x<front&&wp>0?.4*wa*Math.sin(u*Math.PI):0});
    const w=sm(L(4)+4.6,L(4)+5.2,t);winM.color.setHex(0x1a2748).lerp(tmp.setHex(0xffd488),w);winG.material.opacity=.5*w;roomL.intensity=6+22*w;fill.intensity=110;kit.intensity=16;bulb.material.opacity=.65;
    // 새 연탄
    const nk=back(L(5)+3.6,L(5)+4.3,t);fresh.visible=nk>.01;fresh.scale.setScalar(Math.max(.01,nk));fresh.position.set(-6.7,.06+(1-sm(L(5)+3.6,L(5)+4.2,t))*2,.6);
    // 인형이 일어난다
    const q=sm(L(6)+.5,L(6)+1.5,t),s=sm(L(6)+1.3,L(6)+2.5,t),hop=sm(L(6)+2.6,X(6),t);
    quilt.scale.set(mix(1,.3,q),mix(1,.65,q),1);quilt.position.x=mix(3.9,6.8,q);quilt.position.z=-1.2*q;
    doll.position.set(mix(4.3,1.8,hop)+(1-s)*0,mix(4.85,4.3,s)+Math.abs(Math.sin(hop*Math.PI*3))*.5,.3);doll.rotation.z=-Math.PI/2*(1-s);
    const gone=1-sm(L(7),L(7)+.6,t);doll.visible=gone>.01;doll.scale.setScalar(dollK*Math.max(.01,gone));
    const tk=back(L(6)+2.4,L(6)+3,t)*gone;tg2.visible=tk>.01;tg2.scale.setScalar(.65*Math.max(.01,tk));tg2.position.set(doll.position.x-1.3,doll.position.y+.3,1);tg2.rotation.z=.12+.08*Math.sin(t*3);tg2.open(-.6);
    K.lab('a','밑불',-2.9,1.2,1.2,sm(L(1)+.4,L(1)+.8,t)*(1-sm(L(1)+2.6,L(1)+3,t)));
    K.lab('b','새 연탄',-6.7,2.3,.6,sm(L(5)+4.4,L(5)+4.8,t)*(1-sm(L(6)-.2,L(6)+.2,t)));
  }}
export const cues=(L,X,DUR)=>[[0,'wind',.06,DUR,300,1,1.5],[1.2,'clang',.2],[2.8,'whoosh',.8,200,700],[L(1)+.2,'pop',.14,360],[L(2)+.2,'tick',.25,500],[L(2)+1.4,'tick',.25,600],[L(2)+2.8,'tick',.25,700],[L(2)+4.2,'tick',.25,800],[L(3),'thud',.3,90,.4],[L(3)+.3,'bell',.2,760,1.4],[L(3)+.7,'rise',1.2,300,800],[L(4)+.3,'whoosh',2,150,500],[L(4)+2,'rise',3,180,420],[L(4)+4.7,'bell',.12,520,1.4],[L(5)+1,'wind',.08,2,600,.4,.8],[L(5)+3.7,'thud',.25,110,.3],[L(6)+.6,'flap',.2],[L(6)+2.4,'pop',.2,480],[L(6)+2.9,'clang',.12],[L(7)+.5,'sad',.14],[L(7)+3,'drip',.12,600]];
