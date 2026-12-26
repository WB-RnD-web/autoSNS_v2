// 해 질 녘 시골집 마당. 시저가 열흘을 일곱 판에 나눠 주고, 2월 판에는 네 해에 한 번 암탉이 금빛 알을 하나 놓는다. 스물여덟 알은 일곱 개씩 네 줄로 딱 맞는다. 설에 올 자동차 불빛이 마당으로 들어온다
import {T,sm,mix,path,back,clamp} from './lib.js';
// 달걀판: 하루가 달걀 한 알. 여섯 칸 다섯 줄이고 빈칸은 까맣게 보인다. 31번째 알은 가운데 위에 얹힌다
const O=new T.Object3D(),EP=i=>i<30?[(i%6-2.5)*.5,.44,((i/6|0)-2)*.5]:[0,.86,.25];
const eggG=new T.SphereGeometry(.205,14,11);eggG.scale(1,1.26,1);
const tray=(K,{n=30,tag='',c=0x6f8d9b,bg='#27435a',fg='#ffffff',gold=[],p}={})=>{const g=K.grp(0,0,0,p||K.S),m=K.std(c,.92);K.rbox(3.3,.2,2.8,.09,m,0,0,0,g);
  const lt=new T.Color(c).lerp(new T.Color(0xffffff),.28).getHex();const cup=new T.CylinderGeometry(.24,.17,.2,14,1,true);K.inst(cup,K.std(lt,.9,{side:T.DoubleSide}),30,(o,_,i)=>{const q=EP(i);o.position.set(q[0],.3,q[2])},g);
  const hole=new T.CircleGeometry(.2,14);hole.rotateX(-Math.PI/2);K.inst(hole,new T.MeshBasicMaterial({color:0x10171d}),30,(o,_,i)=>{const q=EP(i);o.position.set(q[0],.225,q[2])},g);
  const peg=new T.ConeGeometry(.085,.2,7);K.inst(peg,K.std(lt,.9),20,(o,_,i)=>o.position.set((i%5-2)*.5,.32,((i/5|0)-1.5)*.5),g);
  g.q=K.inst(eggG,K.std(0xffffff,.5),31,(o,k,i)=>{o.position.set(...EP(i));k.setHex(i==30||gold.includes(i)?0xffd23c:[0xe9b183,0xe2a573,0xefbd92][(i*7)%3]);if(i>=n)o.scale.setScalar(.001)},g);
  g.set=f=>{for(let i=0;i<31;i++){const q=EP(i),r=f(i),s=r===true?1:r===false||!r?0:(r.s??1);O.rotation.set(0,0,0);O.position.set(q[0]+(r.x||0),q[1]+(r.y||0),q[2]+(r.z||0));O.scale.setScalar(Math.max(.001,s));O.updateMatrix();g.q.setMatrixAt(i,O.matrix)}g.q.instanceMatrix.needsUpdate=true};
  if(tag){g.tag=K.grp(0,.1,1.5,g);g.tag.rotation.x=-.3;K.rbox(1.6,.78,.08,.03,K.std(0xffffff,.6),0,0,0,g.tag);const s=K.sign(tag,1.46,.66,bg,fg,150);s.position.set(0,.39,.05);g.tag.add(s)}return g};
const egg=(K,gold,p)=>{const m=K.add(eggG,K.std(gold?0xffd23c:0xe9b183,gold?.3:.5,gold?{emissive:0xa86a00,emissiveIntensity:.55}:{}),0,0,0,p||K.S);return m};
const show=(g,k)=>{g.visible=k>.01;g.scale.setScalar(Math.max(.01,k)*(g.k||1))};
// 부부: 아내 분홍, 남편 파랑에 모자. 말하는 쪽이 통통 뛴다
const pair=(K,L,X,W,k=1)=>{const a=K.doll({color:0xe0567a,k}),b=K.doll({color:0x3f77c9,hat:0x274a86,k});K.add(new T.SphereGeometry(.17,12,10),K.std(0x3a2a26,.7),0,1.74,-.2,a);const top=K.add(new T.SphereGeometry(.31,18,12,0,6.3,0,1.5),K.std(0x3a2a26,.7),0,1.54,-.02,a);
  const hop=(w,t)=>{for(let i=0;i<W.length;i++)if(W[i]==w&&t>L(i)&&t<X(i))return Math.abs(Math.sin((t-L(i))*6.5))*.15*sm(L(i),L(i)+.2,t)*(1-sm(X(i)-.25,X(i),t));return 0};
  // 자리: [시각, 아내x,z, 남편x,z] 다음 자리로 콩콩 뛰어간다
  return{a,b,go:(P,t,y=0)=>{let i=0;while(i<P.length-1&&t>=P[i+1][0])i++;const A=P[Math.max(0,i-1)],B=P[i],u=i?sm(B[0],B[0]+(B[5]||.9),t):1,d=Math.hypot(B[1]-A[1],B[2]-A[2]),r=u>0&&u<1?Math.abs(Math.sin(u*Math.PI*Math.max(2,Math.round(d/2))))*.45:0;
    a.position.set(mix(A[1],B[1],u),y+r+hop(1,t)*k,mix(A[2],B[2],u));b.position.set(mix(A[3],B[3],u),y+r+hop(2,t)*k,mix(A[4],B[4],u));a.rotation.z=hop(1,t)*.5;b.rotation.z=-hop(2,t)*.5}}};
// 금관 쓴 임금 인형(황제 보라, 시저 붉은색)
const king=(K,color,k)=>{const g=K.doll({color,k}),m=K.std(0xffc93a,.3,{metalness:.5,emissive:0x8a5a00,emissiveIntensity:.4});const s=K.add(new T.TorusGeometry(.36,.06,8,26),m,0,.86,0,g);s.rotation.set(1.57,.7,0);const w=K.add(new T.TorusGeometry(.29,.055,8,24),m,0,1.66,0,g);w.rotation.x=1.45;for(let i=0;i<12;i++){const a=i/12*6.28,q=K.add(new T.ConeGeometry(.06,.2,5),m,Math.cos(a)*.31,1.74,Math.sin(a)*.31,g);q.rotation.set(Math.sin(a)*.5,0,-Math.cos(a)*.5)}return g};
export default function(K,L,X,DUR){const {S,R}=K;
  const st=K.stage('village',{sky:[[0,'gold'],[L(3)-.6,'dusk',3],[L(7)+.6,'night',5]],open:34});
  // 우리 집: 뒤에 크게
  const hs=K.house({x:1,z:-15,w:15,d:8,h:4.6,rh:3.2,wall:0xf4ead6,roof:0x3f5f8a,chim:true});K.box(16.5,.5,3,K.std(0x8a5a34,.7),1,0,-10);for(const x of[-6,-1.4,3.4,8])K.cyl(.16,.18,4.6,0x6e4427,x,0,-9,S,10);K.box(17,.25,3.4,K.std(0x35507c,.8),1,4.6,-9.4);
  const hl=K.glow(0xffc670,13,1,3,-8.4,S,0),hp=new T.PointLight(0xffc070,0,34,1.4);hp.position.set(1,4,-6);S.add(hp);const chS=K.smoke(14,{color:0xdfe3ea});
  K.jars(8,i=>[13.6+(i%4)*1.75,-9.5-(i/4|0)*1.7,.8+((i*5)%3)*.18]);
  // 감나무
  K.cyl(.25,.5,5,0x5f4632,-14,0,-10,S,8);for(let i=0;i<7;i++){const q=K.cyl(.05,.16,3.6,0x5f4632,-14,3.6+i*.25,-10,S,6);q.rotation.set(Math.cos(i*1.7)*.9,0,Math.sin(i*1.7)*.9);K.add(new T.SphereGeometry(.3,12,9),K.std(0xff7a24,.5,{emissive:0x7a2a00,emissiveIntensity:.4}),-14-Math.sin(i*1.7)*2.3,5.0+i*.24,-10+Math.cos(i*1.7)*2.3)}
  // 멍석과 달걀판
  K.box(18.4,.12,8.6,new T.MeshStandardMaterial({roughness:1,map:K.tex(256,256,(x,w,h)=>{x.fillStyle='#d9b56c';x.fillRect(0,0,w,h);for(let i=0;i<16;i++)for(let j=0;j<16;j++){x.fillStyle=(i+j)%2?'#cfa659':'#e2c27e';x.fillRect(i*16+1,j*16+1,14,14)}},9,4)}),0,.02,-1.2);
  const MN=[1,2,4,6,8,9,11,12],pos=i=>[((i%4)-1.5)*4.3,-3.1+(i/4|0)*3.9];const tr=MN.map((m,i)=>{const f=m==2;const g=tray(K,{n:29,tag:m+'월',...(f?{c:0xe0708e,bg:'#c22f58',gold:[22,23,24,25,26,27]}:m==1?{c:0x5b86c4,bg:'#244f96'}:{})});const p=pos(i);g.position.set(p[0],.15,p[1]);g.scale.setScalar(1.12);return g});const feb=tr[1],[FX,FZ]=pos(1);
  // 시저가 나눠 주는 열 알: [판, 칸]
  const G=[[0,29],[2,29],[3,29],[4,29],[5,29],[6,29],[7,29],[0,30],[4,30],[7,30]],gt=G.map((_,i)=>L(1)+1.5+i*.45);const gf=G.map(()=>egg(K,1));
  const cs=king(K,0xb5322e,1.9);
  // 등불
  const lan=K.grp(FX-2.35,.14,FZ+.9);K.box(.7,.1,.7,0x3a2a20,0,0,0,lan);const lm=new T.MeshStandardMaterial({color:0xffe2a8,emissive:0xffb050,emissiveIntensity:0});K.box(.52,.8,.52,lm,0,.1,0,lan);for(const a of[-1,1])for(const b of[-1,1])K.box(.07,.86,.07,0x3a2a20,a*.28,.08,b*.28,lan);K.box(.72,.1,.72,0x3a2a20,0,.92,0,lan);const lg=K.glow(0xffb860,4,FX-2.35,.7,FZ+.9,S,0),lp=new T.PointLight(0xffb060,0,11,1.5);lp.position.set(FX-1.6,2.0,FZ+2.0);S.add(lp);
  // 암탉
  const hen=K.grp(0,0,0);const wf=K.std(0xf7f1e4,.8),rd=K.std(0xe0322e,.6);const bd=K.add(new T.SphereGeometry(.62,20,16),wf,0,.86,0,hen);bd.scale.set(1.2,.95,.9);const nk=K.add(new T.SphereGeometry(.34,16,12),wf,.62,1.42,0,hen);nk.scale.set(.85,1.25,.85);for(let i=0;i<3;i++)K.add(new T.SphereGeometry(.12,10,8),rd,.5+i*.13,1.9-Math.abs(i-1)*.06,0,hen);const bkk=K.add(new T.ConeGeometry(.1,.3,8),K.std(0xf2a32c,.5),1.0,1.46,0,hen);bkk.rotation.z=-1.57;K.add(new T.SphereGeometry(.09,8,8),rd,.92,1.26,0,hen);for(const s of[-1,1]){K.add(new T.SphereGeometry(.045,8,8),K.std(0x1a1a1a,.4),.86,1.55,s*.19,hen);const w=K.add(new T.SphereGeometry(.4,14,10),K.std(0xe9dfc8,.9),-.08,.92,s*.5,hen);w.scale.set(1.15,.7,.3);K.cyl(.05,.05,.36,0xf2a32c,.05,0,s*.2,hen,6)}for(let i=0;i<4;i++){const q=K.add(new T.ConeGeometry(.13,.75,7),wf,-.74,1.25+i*.03,(i-1.5)*.16,hen);q.rotation.z=.75}
  const ge=egg(K,1);ge.scale.setScalar(1.4);const gg=K.glow(0xffd76a,3.2,0,0,0,S,0);
  // 일곱 칸 네 줄짜리 판
  const BD=K.grp(0,0,7.4);BD.rotation.x=.2;const bt=K.tex(980,700,(x,w,h)=>{x.fillStyle='#fffaf0';x.fillRect(0,0,w,h);x.fillStyle='#e0567a';x.fillRect(0,0,w,118);x.font='800 74px P';x.textAlign='center';'월화수목금토일'.split('').forEach((s,i)=>{x.fillStyle='#fff';x.fillText(s,(i+.5)*140,86)});for(let j=0;j<4;j++)for(let i=0;i<7;i++){x.fillStyle=(i+j)%2?'#f6e7d2':'#fdf3e4';x.fillRect(i*140+4,118+j*145.5+4,132,137)}});K.rbox(8.0,.2,5.8,.1,K.std(0xc22f58,.7),0,0,0,BD);const bp=K.add(new T.PlaneGeometry(7.7,5.5),new T.MeshStandardMaterial({map:bt,roughness:.9}),0,.215,0,BD);bp.rotation.x=-1.571;
  const gp=d=>[((d%7)-3)*1.1,.47,-2.75+.93+((d/7|0)+.5)*1.143],BE=[...Array(28)].map((_,d)=>{const m=egg(K,0);m.material=d%7==6?K.std(0xf0563e,.5,{emissive:0x7a1408,emissiveIntensity:.5}):K.std(d>=22?0xffd23c:0xe9b183,.5,{emissive:d>=22?0x6a4a00:0x4a2c14,emissiveIntensity:.45});m.w=new T.Vector3();return m});BD.updateMatrixWorld();BE.forEach((m,d)=>m.w.copy(BD.localToWorld(new T.Vector3(...gp(d)))));
  const sg=K.glow(0xff5a3a,2.6,BE[6].w.x,BE[6].w.y+.2,BE[6].w.z,S,0);
  // 아이들이 타고 오는 차
  const car=K.car({color:0xf4f6f8,ry:Math.PI});car.scale.setScalar(1.25);const cg=[-.6,.6].map(z=>K.glow(0xfff0c0,3,2.4,.8,z,car,0));const kids=[[0xe0a21c,1.15],[0x2a8f7a,1.2],[0xf08aa8,.72],[0x6fb4e8,.6]].map(([c,k])=>{const g=K.doll({color:c,k});g.k=k;return g});
  // 화로와 프라이팬
  const br=K.grp(-7.6,0,5.6);K.cyl(.95,.7,.9,K.std(0x4a4d54,.6,{metalness:.3}),0,0,0,br,24);const cm=new T.MeshStandardMaterial({color:0xff6a2a,emissive:0xff4a10,emissiveIntensity:1.2});K.cyl(.78,.78,.05,cm,0,.88,0,br,20);const pan=K.grp(0,1.05,0,br);K.cyl(1.05,.9,.2,K.std(0x2b2e35,.45,{metalness:.4}),0,0,0,pan,32);K.cyl(.93,.93,.03,K.std(0x44484f,.4),0,.18,0,pan,32);K.rbox(1.5,.12,.26,.05,0x7a4a2c,1.6,.12,0,pan);
  const fr=[-.4,.4].map((x,i)=>{const g=K.grp(x,.21,i?-.14:.14,pan);const w=K.cyl(.46,.48,.05,0xffffff,0,0,0,g,20);w.scale.z=.86;const y=K.add(new T.SphereGeometry(.18,16,10),K.std(0xffb81c,.35),0,.06,0,g);y.scale.y=.7;return g});const ce=[0,1].map(()=>egg(K));const stm=K.smoke(10,{color:0xffffff}),bl=new T.PointLight(0xff9a50,0,12,1.5);bl.position.set(-7.6,2.6,7);S.add(bl);
  const pr=pair(K,L,X,[2,1,2,1,1,2,1,2,1,2,1,2,1],1.35);
  const POS=[[0,-10.4,1.4,-11.8,2.0],[L(2)-.4,-5.6,1.4,-6.9,1.9,.9],[L(5)+1,-6.4,5.8,-7.6,5.2,.8],[L(7)+.4,-5.6,6.8,-7.0,6.4,.8],[L(8)-.3,-1.1,8.2,1.0,8.2,1.4],[L(9)+.1,-9.4,4.4,-6.0,3.9,1.6],[X(11)+.7,-1.1,3.6,1.1,3.6,1.6]];
  const cam=[[0,-6,6.8,12.4,-1.8,.6,-1.4],[X(0),-1.6,6.4,12.2,.4,.6,-1.6],[L(1)+3,1.4,6.8,12.6,.9,.6,-1.8],[X(1)+1.2,.4,6.4,11.6,0,.6,-1.6],[X(2),-2.4,4.8,4.6,FX-.3,.4,FZ+.2],[X(3),-3.8,3.9,3.9,FX-.4,.6,FZ+.1],[L(4)+1.8,-3.0,4.1,4.9,FX-.1,.9,FZ+.1],[X(4)+.8,-1.8,3.9,4.4,FX,.9,FZ+.2],[X(5),-1.6,4.6,6.0,-1.4,.7,-1.6],[L(6)+2.2,-.6,8.9,15.4,-.2,.1,8.3],[X(6)-.6,.3,8.6,15.2,0,.1,8.2],[L(7)+3,1.4,6.4,15.0,2.4,.7,4.4],[X(7)+1.7,1.0,4.8,15.6,3.2,1.5,1],[L(8)+2,0,3.6,15.8,.4,1.7,3],[X(8),-.6,3.4,15.4,.2,1.7,3],[L(9)+1.6,-6.8,4.6,11.2,-7.4,1.1,5.4],[L(10)+.8,-7.0,4.3,10.6,-7.5,1.35,5.5],[X(11)+.9,-7.0,4.1,10.0,-7.4,1.3,5.5],[L(12)+2,-1.6,4.2,15.6,.2,2.4,-2],[DUR,-.6,6.2,20.5,.6,3.2,-4]];
  return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),44);st.up(t);K.hud('','',0);K.note('',0);pr.go(POS,t,.05);
    const nt=sm(L(3)-.6,L(3)+2.4,t),n2=sm(L(6),L(7)+3,t);hs.wm.emissiveIntensity=.2+2.0*nt;hl.material.opacity=.26*nt;hp.intensity=24*nt;chS(t,5,10,-16,{rise:9,size:3.4,wind:4,spread:.6,speed:.12,a:.6});
    // 시저
    const ck=sm(L(1)-.3,L(1)+.9,t),co=sm(L(3)+2.8,L(3)+4.2,t);cs.visible=ck>.01&&co<.99;cs.position.set(mix(13,.2,ck)+co*14,Math.abs(Math.sin(t*6.5))*.3*((ck<1||co>0)?1:0)+.05,-7.2);cs.rotation.x=.42*sm(L(3)+.8,L(3)+1.5,t)*(1-sm(L(3)+2.3,L(3)+2.8,t));cs.rotation.z=.12*Math.sin(t*5)*sm(L(1)+1.4,L(1)+1.6,t)*(1-sm(L(1)+6,L(1)+6.4,t));
    gf.forEach((m,i)=>{const [b,s]=G[i],q=EP(s),p=pos(b),a=gt[i],u=sm(a,a+.95,t);m.visible=t>a&&u<1;m.position.set(mix(.2,p[0]+q[0]*1.12,u),mix(3.4,.15+q[1]*1.12,u)+Math.sin(u*Math.PI)*2.4,mix(-7,p[1]+q[2]*1.12,u));m.rotation.x=u*7});
    const go=(b,s)=>{const k=G.findIndex(g=>g[0]==b&&g[1]==s);return k>=0&&t>gt[k]+.95};const lift=d=>sm(L(6)+.5+d*.05,L(6)+1.5+d*.05,t);
    tr.forEach((g,i)=>{if(i==1)g.set(j=>j<28&&lift(j)<=0);else g.set(j=>j<29||go(i,j));g.position.y=.15+.18*Math.abs(Math.sin(t*7+i))*((i!=1&&t>gt[0]&&t<X(1)+1.2)?sm(gt[Math.min(9,i)],gt[Math.min(9,i)]+1,t)*(1-sm(X(1)+.6,X(1)+1.2,t)):0)});
    const lk=sm(L(3)+.5,L(3)+1.4,t);lm.emissiveIntensity=2.2*lk;lg.material.opacity=.75*lk*(.92+.08*Math.sin(t*9));lp.intensity=34*lk*(1-.6*n2);
    // 암탉이 와서 한 알을 놓고, 도로 품고 간다
    const hq=EP(28),hx=FX+hq[0]*1.12,hz=FZ+hq[2]*1.12,h1=sm(L(4)-.2,L(4)+1.5,t),sit=sm(L(4)+1.5,L(4)+1.8,t),off=sm(L(4)+2.6,L(4)+3.1,t),h2=sm(L(5)+.2,L(5)+.7,t),aw=sm(L(5)+1.0,X(5)+1.3,t);hen.visible=t>L(4)-.3&&aw<.99;
    let px=mix(6,hx+1.3,h1),py=.1+Math.abs(Math.sin(t*9))*.28*(h1<1||aw>0?1:0),pz=mix(1.4,hz+.6,h1);const on=sit-off;px=mix(px,hx,on);py=mix(py,.72,on)+Math.sin(Math.PI*clamp(on))*0;pz=mix(pz,hz,on);px+=aw*12;pz+=aw*2.4;hen.position.set(px,py,pz);hen.rotation.y=aw>0?-.2:Math.PI+.5-.9*off;hen.rotation.z=.12*Math.sin(t*12)*on;hen.scale.setScalar(1.05);
    const gv=t>L(4)+2.2&&aw<.99;ge.visible=gv;ge.position.set(mix(hx,px+(aw>0?-.1:.35),h2),mix(.15+hq[1]*1.12+.05,py+1.62,h2)+Math.sin(h2*Math.PI)*.5,mix(hz,pz,h2));ge.scale.setScalar(1.35);gg.position.copy(ge.position);gg.material.opacity=gv?.75:0;
    // 네 줄로 맞춰 선다
    bp.material.emissive.setHex(0x55483a);bp.material.emissiveIntensity=.7*nt;const bk=back(L(6)-.2,L(6)+.5,t)*(1-sm(L(7)+4.6,L(7)+5.4,t));BD.visible=bk>.01;BD.scale.setScalar(Math.max(.01,bk));BD.position.y=.35;
    BE.forEach((m,d)=>{const u=lift(d),q=EP(d),s=bk*mix(1.12,1.5,u)*(d==6?1+.35*sm(L(7)+.6,L(7)+1.1,t)+.07*Math.sin(t*7)*sm(L(7)+1,L(7)+1.4,t):1);m.visible=u>0&&bk>.05;m.scale.setScalar(Math.max(.01,s));m.position.set(mix(FX+q[0]*1.12,m.w.x*bk,u),mix(.15+q[1]*1.12,m.w.y*bk+.35+.12,u)+Math.sin(u*Math.PI)*2.4,mix(FZ+q[2]*1.12,7.4+(m.w.z-7.4)*bk,u))});
    sg.position.y=BE[6].position.y+.2;sg.material.opacity=.85*sm(L(7)+.6,L(7)+1.1,t)*(1-sm(L(7)+4.2,L(7)+4.8,t));K.lab('s','설',BE[6].w.x,1.6,BE[6].w.z,sm(L(7)+.9,L(7)+1.3,t)*(1-sm(X(7)-.8,X(7)-.5,t)));
    // 차가 들어온다
    const cv=sm(L(7)+1.4,X(7)+1.6,t);car.visible=cv>0;car.position.set(mix(46,11.5,cv),.05,mix(1,3.6,cv));car.wh.forEach(w=>w.rotation.y=cv*70);car.hl.emissiveIntensity=3;cg.forEach(g=>g.material.opacity=.5);
    kids.forEach((g,i)=>{const a=X(7)+1.4+i*.35,k=back(a,a+.4,t),u=sm(a+.3,a+2.4,t);show(g,k);g.position.set(mix(9.6,[3.6,6.4,4.9,7.4][i],u),.05+Math.abs(Math.sin(t*7+i*1.3))*.3*(u<1?1:.35+.3*Math.sin(t*.7+i)),mix(4.2,[.9,1.4,3.0,3.4][i],u))});
    // 달걀 두 알
    show(br,sm(L(7)+4,L(7)+4.3,t));cm.emissiveIntensity=1.2+.3*Math.sin(t*11);bl.intensity=22*sm(L(6),L(7),t);ce.forEach((m,i)=>{const a=L(11)+.35+i*.65,k=sm(L(10)-.2,L(10)+.2,t),u=sm(a,a+.5,t);m.visible=k>.01&&u<1;m.scale.setScalar(1.6*Math.max(.01,k));m.position.set(-7.6+(i?.45:-.45),mix(2.75+.08*Math.sin(t*5+i),1.4,u*u),5.6);m.rotation.z=.4*Math.sin(t*6+i)*(1-u)});fr.forEach((g,i)=>show(g,back(L(11)+.8+i*.65,L(11)+1.1+i*.65,t)));pan.position.y=1.05+.05*Math.abs(Math.sin(t*14))*sm(L(11)+1,L(11)+1.4,t);
    stm(t,-7.6,1.5,5.6,{rise:2.2,size:1.3,wind:.4,spread:.4,speed:.5,a:.55*sm(L(11)+.8,L(11)+1.4,t)})}}
export const cues=(L,X,DUR)=>[[0,'wind',.05,DUR,260,1,2],[L(1)+.2,'horn',.12,196,.8],...[...Array(10)].map((_,i)=>[L(1)+2.4+i*.45,'pop',.18,380+i*28]),[L(3)+.6,'bell',.12,440,2],[L(4)+.3,'tick',.2],[L(4)+.7,'tick',.2],[L(4)+1.1,'tick',.2],[L(4)+1.6,'flap',.2],[L(4)+2.2,'pop',.3,640],[L(4)+2.7,'bell',.2,988,1.6],[L(5)+1.1,'flap',.2],...[...Array(7)].map((_,i)=>[L(6)+1.4+i*.2,'pop',.14,420+i*30]),[X(6)+.2,'bell',.18,784,1.6],[L(7)+.7,'bell',.14,660,1.2],[L(7)+2,'whoosh',.14,2.6,90,300],[X(7)+.9,'horn',.14,330,.35],[X(7)+1.6,'pop',.15,520],[X(7)+2,'pop',.15,600],[L(11)+.8,'pop',.25,330],[L(11)+1.45,'pop',.25,390],[L(11)+1,'wind',.12,3,3000/2,.2,1.5],[L(12)+3,'bell',.1,880,2]];
