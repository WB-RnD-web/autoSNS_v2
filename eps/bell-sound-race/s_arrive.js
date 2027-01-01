import {sm,mix,path,back,clamp} from './lib.js';
export default function(K,L,X,DUR){const {T,R,S,C}=K;
  const st=K.stage('sea',{sky:'night',wave:.35,coast:false});
  const em=(c,e,k=.45)=>K.std(c,.8,{emissive:e,emissiveIntensity:k});
  const snow=em(0xdbe5f5,0x3a4a70,.5),gold=em(0xffd35a,0xffa51e,.9);
  // 눈 덮인 뭍, 방파제, 산
  K.box(150,2,115,snow,-57,-1,5);
  K.box(34,1.8,4,em(0x8791a3,0x222a3c),34,-.6,-18);
  [[-42,-42,19,17],[-70,-34,24,22],[-18,-52,17,12],[-95,-55,30,26]].forEach(([x,z,r,h])=>{
    K.add(new T.ConeGeometry(r,h,9),em(0x34486a,0x121c34),x,1+h/2,z);
    K.add(new T.ConeGeometry(r*.42,h*.42,9),snow,x,1+h*.8,z)});
  // 마을
  const hp=[[-17,-10],[-27,-2],[-14,-23],[-28,-18],[-40,-7],[1,-18],[11,-27],[-4,-31],[-39,10],[-22,13],[-52,2],[9,-13]];
  hp.forEach(([x,z],i)=>{const h=K.house({w:5.5+R()*2,d:4.5,h:3,rh:2,wall:0xc9b596,roof:i%3?0xdfe7f5:0x3c4658,x,z,ry:(R()-.5)*.5});h.position.y=1;h.wm.emissiveIntensity=1.3;
    K.glow(0xffc672,4,x,2.6,z+3,S,.45)});
  K.pine(46,i=>[-62+R()*70,-48+R()*14,3+R()*4,1],0x2c5a55);
  // 등대와 고깃배
  const lh=K.lighthouse({h:15,x:46,z:-18});lh.position.y=1;
  const beam=K.grp(46,16,-18);
  const bm=new T.Mesh(new T.ConeGeometry(4,36,20,1,true),new T.MeshBasicMaterial({color:0xfff0b8,transparent:true,opacity:.09,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));
  bm.rotation.z=Math.PI/2;bm.position.x=18;beam.add(bm);K.glow(0xfff0b8,9,0,0,0,beam,.8);
  const boats=[[27,-4,.4],[36,10,2.6],[58,-2,1.2],[24,-36,3],[55,-42,.2]].map(([x,z,ry])=>{const g=K.ship({kind:'fishing',len:11,color:0x2f6f9a,ry});g.wake.visible=false;g.position.set(x,0,z);K.glow(0xffdc90,6,0,4,0,g,.7);return g});
  // 할아버지 댁 (앞이 트인 창)
  const F=1.6,wall=em(0xcdb28a,0x5a4528,.35),wood=em(0x6b4428,0x2a180a,.4);
  K.box(10.6,.6,7,wood,0,1,0);K.box(10,.08,6.4,em(0xc4944e,0x5a3a14,.35),0,F-.06,0);
  K.box(10,4.6,.3,wall,0,F,-3.2);
  for(const s of[-1,1]){K.box(.3,4.6,6.4,wall,s*5,F,0);K.box(.45,4.7,.45,wood,s*4.9,F,3.3)}
  K.box(10.6,.4,.45,wood,0,F+4.3,3.3);
  const paper=em(0xf3e6c4,0x8a7440,.5);
  K.box(2.6,2,.1,paper,-2.4,F+1.6,-3);for(let i=-1;i<2;i++){K.box(.08,2,.08,wood,-2.4+i*.65,F+1.6,-2.93);K.box(2.6,.08,.08,wood,-2.4,F+2.6+i*.6,-2.93)}
  const tile=em(0x333c50,0x10162a,.4);
  for(const s of[-1,1]){const a=K.grp(0,F+5.5,s*2.05);a.rotation.x=s*.42;K.box(12,.3,4.6,tile,0,-.15,0,a);K.box(11.6,.22,3.6,snow,0,.15,-s*.35,a);
    for(let i=0;i<13;i++)K.box(.24,.18,4.6,tile,-5.7+i*.95,.12,0,a)}
  K.box(12.2,.4,.6,tile,0,F+6.35,0);
  const lamp=new T.PointLight(0xffc070,8,16,1.5);lamp.position.set(0,F+3.8,1);S.add(lamp);
  const lampG=K.glow(0xffc060,4,0,F+3.8,-.5,S,.3);
  // 라디오
  const rad=K.grp(1.5,F,-.4);
  K.rbox(2.3,1.5,.8,.2,em(0x8a5230,0x42200c,.5),0,0,0,rad);
  K.box(1.1,1,.06,em(0xd9c08a,0x5a4a20,.4),-.45,.25,.42,rad);
  for(let i=0;i<6;i++)K.box(1.1,.05,.04,wood,-.45,.34+i*.16,.47,rad);
  const dial=em(0xffe29a,0xffb430,1.2);K.box(.75,.5,.06,dial,.6,.7,.42,rad);K.box(.04,.46,.02,0xc0302a,.65,.72,.47,rad);
  for(const x of[.4,.82])K.add(new T.SphereGeometry(.13,12,8),em(0xf0e0c0,0x443820),x,.4,.46,rad);
  const ant=K.cyl(.025,.025,1.8,0xd8dde6,.8,1.4,0,rad,6);ant.rotation.z=-.45;
  const rg=K.glow(0xffc050,3,1.9,F+1,.4,S,.35);
  // 주무시는 할아버지
  K.rbox(1,.35,1.3,.15,em(0xf1ead8,0x55504a,.35),-3.5,F,1.2);
  const gp=K.grp(-.9,F+.5,1.2);const d=K.doll({color:0x9a7a5a,k:1.45});S.remove(d);gp.add(d);d.position.set(0,0,0);d.rotation.z=Math.PI/2;
  const quilt=K.rbox(2.2,.8,1.7,.35,em(0x3f77c9,0x18315e,.5),-1.45,F+.1,1.2);
  K.rbox(.45,.85,1.75,.2,em(0xe0567a,0x60182c,.45),-2.35,F+.1,1.2);
  K.add(new T.SphereGeometry(.56,20,14),em(0xe8bf8a,0x6a4524,.55),-3.15,F+.75,1.25);
  const hair=K.add(new T.SphereGeometry(.59,20,10,0,Math.PI*2,0,Math.PI*.42),em(0xf0f0f0,0x666670,.5),-3.15,F+.75,1.25);hair.rotation.z=Math.PI/2;
  // 옛날에 모여 앉았던 식구들
  const fam=[[-.8,-1.6,1.7,0x3f77c9],[1,-2.2,1.95,0x6a7a4a],[2.8,-1.9,1.75,0xe0567a],[3.9,-.4,1.55,0xe0a21c],[3.9,1.4,1.15,0xd8452f],[2.8,2.2,.9,0x2a9a8a],[-.1,0,.95,0xa06ac0]].map(([x,z,k,c])=>{
    const g=K.doll({color:c,k});g.position.set(x,F,z);g.rotation.y=Math.atan2(z+.4,1.5-x);g.gl=K.glow(0xffd070,2.4*k,x,F+1.4*k,z,S,0);g.k=k;return g});
  // 국밥 한 상
  const tb=K.grp(.8,F,2);K.cyl(1,1,.14,wood,0,.4,0,tb,24);K.cyl(.12,.12,.4,wood,0,0,0,tb,8);
  K.cyl(.55,.34,.42,em(0x3a3438,0x14100e),0,.54,0,tb,20);K.cyl(.48,.48,.04,em(0xf0e2c0,0x66543a,.5),0,.94,0,tb,20);
  const steam=K.smoke(9,{color:0xffffff});
  // 봇짐 멘 금빛 소리
  const ring=K.grp(0,0,0);const body=K.grp(0,0,0,ring);
  K.add(new T.TorusGeometry(1.25,.36,14,40),gold,0,0,0,body);
  K.add(new T.TorusGeometry(.68,.13,10,32),gold,0,0,0,body);
  const bun=K.grp(-1.25,.8,-.45,body);const bs=K.add(new T.SphereGeometry(.85,20,14),em(0xd8452f,0x6a1810,.6),0,0,0,bun);bs.scale.y=.82;
  for(const s of[-1,1]){const c=K.add(new T.ConeGeometry(.24,.8,8),bs.material,s*.28,.85,0,bun);c.rotation.z=-s*.8}
  const feet=[-1,1].map(s=>K.rbox(.6,.35,.8,.15,gold,s*.55,-2,0,ring));
  const rgl=K.glow(0xffc840,7,0,0,-.3,ring,.55);
  const trail=[...Array(14)].map(()=>K.glow(0xffd060,1.6,0,0,0,S,0));
  const way=[[0,-31,19,-23],[L(0)+1.4,-25,17,-13],[L(0)+3.2,-17,11,-3],[X(0),-9,4.2,4],[L(1)+.6,-5.3,2.35,5],[L(3)+1.5,-5.3,2.35,5],[DUR,-7,4.5,6]];
  const fall=K.fall(900,[90,35,80],new T.SphereGeometry(.09,5,4),new T.MeshBasicMaterial({color:0xffffff}));
  const cam=[[0,-19,16,2,-29,16.5,-21],[L(0)+2.6,-10,11,18,-18,10,-6],[X(0),-5,7,22,-7,4,0],[L(1)+1.2,-1.5,5.6,19,-1.6,3,0],[X(1),-1,5.4,16,-1,2.9,0],
    [L(2)+1.5,.5,6.3,15.5,.2,2.9,-.3],[X(2),1,6,14.6,.3,2.9,-.3],[L(3)+1.8,1.5,7,17,0,3,0],[X(3),12,20,52,5,4,-9],[DUR,18,31,76,8,2,-14]];
  return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),44);st.up(t);K.note('',0);
    const sec=Math.round(mix(930,972,sm(L(0),L(1),t)));
    const ha=sm(.3,.9,t)*(1-sm(L(2)-.6,L(2),t));K.hud(ha>0?`${sec/60|0}분 ${String(sec%60).padStart(2,'0')}초`:'',ha>0?'걸린 시간':'',ha);
    lh.up(t);beam.rotation.y=t*.8;
    boats.forEach((g,i)=>{g.position.y=st.h(g.position.x,g.position.z,t)*.6;g.rotation.z=.05*Math.sin(t*1.3+i*2)});
    const p=path(way,t),walk=1-sm(L(1),L(1)+.8,t),bye=sm(L(3)+2.6,L(3)+3,t);
    const hop=Math.abs(Math.sin(t*4))*(.6*walk+.5*bye);
    ring.position.set(p[0],p[1]+hop+.1*Math.sin(t*1.7),p[2]);
    ring.scale.setScalar(mix(2.4,.65,sm(L(0)+1,X(0),t)));
    body.rotation.z=.16*Math.sin(t*4)*walk+.2*Math.sin(t*5)*bye-.1;
    feet.forEach((f,i)=>f.position.y=-2+Math.max(0,Math.sin(t*4+i*Math.PI))*.6*walk);
    trail.forEach((q,i)=>{const u=Math.max(0,t-.22*(i+1)),a=path(way,u);q.position.set(a[0],a[1]-.6,a[2]);q.material.opacity=.6*(1-i/14)*walk});
    const on=sm(L(2),L(2)+.8,t);
    lamp.intensity=8+30*on;lampG.material.opacity=.25+.45*on;
    dial.emissiveIntensity=1+.6*on+.3*Math.sin(t*5);rg.material.opacity=.3+.3*on+.1*Math.sin(t*5);
    quilt.scale.y=1+.07*Math.sin(t*2);
    fam.forEach((g,i)=>{const a=L(2)+.5+i*.45,k=back(a,a+.6,t);g.visible=k>.01;const s=g.k*Math.max(.01,k);g.scale.set(s,s*.78,s);
      g.position.y=F+.04*Math.sin(t*2.2+i)*on;g.gl.material.opacity=.7*sm(a,a+.2,t)*(1-sm(a+.4,a+1.4,t))});
    const b=back(L(3)+.2,L(3)+1,t);tb.visible=b>.01;tb.scale.setScalar(Math.max(.01,b));
    steam(t,.8,F+1.1,2,{rise:2.2,size:.55,wind:.2,spread:.3,a:.6*clamp(b,0,1)});
    fall(t,.07,0,0,5,1);
    K.lab('z','쿨쿨…',-3.3,F+2.2+.15*Math.sin(t*2),1.2,sm(L(1)+2.4,L(1)+2.9,t)*(1-sm(L(2)-.3,L(2),t)));
  };
}
export const cues=(L,X,DUR)=>[[0,'wind',.07,DUR,420,1,1.6],[.3,'horn',.1,95,1.6],...[0,1,2,3,4,5,6].map(i=>[L(0)+.2+i*.7,'thud',.09,120,.2]),
  [L(0)+.4,'bell',.14,330,2],[L(1)+.2,'tick',.2],[L(1)+2.4,'whoosh',.08,1.4,200,500],[L(2),'pop',.2,420],...[0,1,2,3,4,5,6].map(i=>[L(2)+.5+i*.45,'pop',.12,360+i*40]),
  [L(3)+.2,'pop',.22,500],[L(3)+.6,'drip',.1,700],[L(3)+3,'horn',.12,110,1.6],[X(3)+.5,'bell',.2,220,3]];
