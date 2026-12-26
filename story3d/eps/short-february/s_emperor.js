// 노을 진 로마 광장. 소문 속 황제가 2월 판에서 한 알을 훔친다. 소문이 틀렸다는 말에 날이 밝고, 훔친 알은 커다란 책 속으로 들어간다. 황제가 바꾼 것은 이름표뿐이다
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
  const mar=K.std(0xf1e8d8,.6),mar2=K.std(0xdccdb2,.8),roof=K.std(0xb8583a,.85);
  K.ground(1500,['#c9b98f','#b9b27e','#d6c8a0','#a9ad74'],60,'#c4b888');
  K.box(64,.12,54,new T.MeshStandardMaterial({roughness:.9,map:K.tex(512,512,(x,w,h)=>{x.fillStyle='#e6d9bd';x.fillRect(0,0,w,h);for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.fillStyle=['#e9dec5','#ddceaf','#e3d5b8','#d8c8a6'][(i*3+j*5)%4];x.fillRect(i*128+3,j*128+3,122,122)}},8,7)}),0,0,-6);
  // 신전
  const col=(x,z,h,r=.62)=>{K.cyl(r*.86,r,h,mar,x,0,z,S,18);K.box(r*2.5,.4,r*2.5,mar,x,h,z);K.box(r*2.5,.35,r*2.5,mar,x,0,z)};
  for(let i=0;i<4;i++)K.box(30-i*1.6,.55,14-i*1.6,mar2,0,.1+i*.55,-26);for(let i=0;i<6;i++){K.cyl(.75,.9,8.6,mar,-10+i*4,2.3,-21.6,S,20);K.box(2,.45,2,mar,-10+i*4,10.7,-21.6)}
  K.box(20,8.8,7,K.std(0xc9b592,.9),0,2.3,-27);K.box(24.5,1.5,11,mar,0,11.1,-25.6);const tri=new T.Shape();tri.moveTo(-13,0);tri.lineTo(0,5);tri.lineTo(13,0);tri.lineTo(-13,0);K.add(new T.ExtrudeGeometry(tri,{depth:11.6,bevelEnabled:false}),roof,0,12.6,-31.6);const tr2=new T.Shape();tr2.moveTo(-10.6,.5);tr2.lineTo(0,4.3);tr2.lineTo(10.6,.5);tr2.lineTo(-10.6,.5);K.add(new T.ShapeGeometry(tr2),mar,0,12.6,-19.9);
  for(const s of[-1,1]){for(let i=0;i<6;i++)col(s*22,-19+i*5,6.4);K.box(2.2,1,28,mar,s*22,6.8,-6.5);K.box(3,.3,29,roof,s*22,7.8,-6.5)}
  // 뾰족한 나무와 언덕
  const cy=new T.ConeGeometry(1.5,11,9);cy.translate(0,5.5,0);K.inst(cy,K.std(0x3f6b48,1,{flatShading:true}),34,(o,c,i)=>{const s=i%2?1:-1;o.position.set(s*(29+(i%5)*5),0,-38+(i/2|0)*3.4);const q=.75+R()*.6;o.scale.set(q,q,q)});
  K.hills(20,260,520,30,85,0x9aa56a);const cl=K.clouds(12,900,150,110,320,.8);
  // 받침대와 달걀판
  const ped=(x)=>{K.box(4.3,.35,3.4,mar2,x,.1,0);K.box(3.7,1.1,2.8,mar,x,.45,0);K.box(4.1,.25,3.2,mar2,x,1.5,0)};const FX=-6,JX=0,AX=6;[FX,JX,AX].forEach(ped);
  const mk=(x,o)=>{const g=tray(K,o);g.position.set(x,2.35,-.1);g.rotation.x=.55;g.scale.setScalar(1.12);return g};
  const feb=mk(FX,{n:29,tag:'2월',c:0xe0708e,bg:'#c22f58'}),jul=mk(JX,{n:31,tag:'7월'}),aug=mk(AX,{n:30,tag:'8월',bg:'#5b2f94'});
  // 8월 이름표 뒷면: 옛 이름
  const old=K.sign('옛 이름',1.46,.66,'#8a7a5c','#ffffff',150);old.position.set(0,.39,-.05);old.rotation.y=Math.PI;aug.tag.add(old);
  const wp=(g,i)=>{g.updateMatrixWorld();return g.localToWorld(new T.Vector3(...EP(i)))};const pF=wp(feb,28),pA=wp(aug,30);
  const em=king(K,0x6a3aa8,2.0),st=egg(K,1);st.scale.setScalar(1.25);const sg=K.glow(0xffd76a,2.6,0,0,0,S,0);
  const pr=pair(K,L,X,[2,1,2,1,2,1,2,1,2,1,1,2,1,2,1],1.5);
  // 책
  const bk=K.grp(0,0,5);const lea=K.std(0x7a3324,.7),pg=K.std(0xf7eeda,.9);const half=[-1,1].map(s=>{const g=K.grp(0,0,0,bk);const q=K.grp(s*1.75,0,0,g);K.rbox(3.6,.16,4.4,.06,lea,0,0,0,q);const p=K.box(3.3,.3,4.1,new T.MeshStandardMaterial({roughness:.95,map:K.tex(330,410,(x,w,h)=>{x.fillStyle='#f7eeda';x.fillRect(0,0,w,h);x.fillStyle='#a08a66';for(let i=0;i<13;i++)x.fillRect(32,36+i*27,w-64-(i*37%80),8)})}),0,.14,0,q);return g});
  const dust=K.smoke(12,{color:0xe8d8b4});
  const lt=new T.PointLight(0xffe2b0,60,26,1.4);lt.position.set(0,8,10);S.add(lt);
  const t0=L(4)+.2,T1=L(4)+1.9,T2=X(4)+1.3;                 // 살금살금 가서, 집고, 돌아온다
  const emP=[[0,3,-13],[L(0)+3.6,3,-3.4],[L(0)+4.8,3,1.1],[L(4)+.2,3,1.1],[T1-.8,0,3.5],[T1,-2.9,1.2],[T1+.8,-2.9,1.2],[T1+1.6,0,3.6],[T2,3,1.1],[DUR,3,1.1]];
  const cam=[[0,3.1,2.6,-4,3,2.5,-13],[L(0)+2.4,3.1,3.0,2.6,3,2.4,-6],[X(0),1.8,3.9,11.4,3.8,1.9,0],[X(1),3.2,4.2,11.0,4.8,1.8,0],[L(2)+2.6,.6,4.8,10.2,1.3,1.6,0],[L(2)+4,1.4,4.8,10.2,1.8,1.6,0],[X(2),4.6,4.6,10.2,4.6,1.6,0],[X(3),2.2,4.2,10.4,3.2,1.8,0],[T1,-3.8,4.2,10.4,-3.9,1.8,.3],[T1+.9,-3.0,4.1,10.4,-3.4,1.9,.3],[T2+.2,3.4,4.2,10.8,3.4,2,0],[X(5),4.8,4.4,10,4.4,1.8,0],[L(6)+2.2,-4.8,5.4,8.6,-5.6,1.4,0],[X(6),-5.6,5.0,7.8,-5.8,1.3,0],[L(7)+1.8,-6.2,4.0,14.2,-6.2,1.7,2.4],[X(8),-4.6,3.8,14.6,-5.4,1.8,2.4],[L(9)+2,.2,7.6,16.6,0,.5,3.4],[X(9),.9,8,16,.5,.4,3.4],[L(10)+1.6,5.4,4.9,10,4.9,1.7,0],[L(10)+3.6,4.9,4.8,9.6,4.7,1.6,0],[X(10)-.6,-5.0,5.2,8.8,-5.4,1.4,0],[L(11)+1.4,2.4,4.2,11.2,3.6,1.9,.3],[L(12)-.1,4.6,3.6,8.6,5.0,1.9,.2],[X(12)+.9,5.0,3.2,7.4,5.3,1.9,.2],[L(13)+1.6,1.0,3.5,10.8,1.9,1.7,1.6],[X(13),.4,3.6,11,1.7,1.7,1.6],[L(14)+2,-4.4,5.6,8.4,-5.4,1.5,0],[DUR,-5.2,4.6,5.8,-5.5,1.4,.4]];
  const POS=[[0,9.8,1.6,11.1,2.4],[L(4)+2,-9.6,1.4,-10.9,2.2,2.6],[L(7)-.3,-7.2,5.2,-4.6,5.2,1.2],[L(9)+.2,-5.6,4.4,-7.4,5.4,1],[L(10)-.1,-9.3,1.6,-10.7,2.6,1.4],[L(11)-.6,-.7,3.4,.9,4.2,2],[L(13)-.4,-1.9,4.2,.2,3.9,.8],[L(14)-.2,-8.9,2.2,-10,3.4,1.6]];
  return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),44);K.sched([[0,'gold'],[L(4)-.6,'dusk',1.6],[L(7),'day',1.6]],t,2,120,900,26,0,0,-2);K.hud('','',0);K.note('',0);cl.forEach((m,i)=>m.position.x+=0);
    pr.go(POS,t,.12);const jump=back(L(8),L(8)+.35,t)*(1-sm(L(8)+.35,L(8)+.8,t));pr.b.position.y+=jump*.9;for(const i of[2,3])pr.b.children[i].position.y=[1.705,1.83][i-2]+jump*.9;
    const bow=sm(L(13)+.5,L(13)+1.1,t)*(1-sm(X(13)-.3,X(13)+.3,t));pr.b.rotation.x=-.35*bow;pr.b.rotation.z-=.6*bow;
    // 황제
    let i=0;while(i<emP.length-2&&t>emP[i+1][0])i++;const A=emP[i],B=emP[i+1],u=sm(A[0],B[0],t),mv=Math.hypot(B[1]-A[1],B[2]-A[2])>.6?Math.sin(Math.min(1,Math.max(0,(t-A[0])/(B[0]-A[0])))*Math.PI):0,tip=t>t0&&t<T1;
    const mad=sm(L(3)+.3,L(3)+.5,t)*(1-sm(X(3)+.1,X(3)+.4,t)),nod=sm(L(11)+.4,L(11)+.6,t)*(1-sm(X(11),X(11)+.3,t));em.position.set(mix(A[1],B[1],u),.12+Math.abs(Math.sin(t*(tip?8:6)))*(tip?.12:.28)*mv+Math.abs(Math.sin(t*13))*.35*mad+Math.abs(Math.sin(t*7))*.2*nod+0,mix(A[2],B[2],u));em.rotation.z=(tip?.16*Math.sin(t*4):.05*Math.sin(t*2))+.34*sm(T1-.2,T1+.2,t)*(1-sm(T1+.5,T1+.9,t))+.22*Math.sin((t-L(2))*1.2)*sm(L(2)+1,L(2)+1.6,t)*(1-sm(X(2)-.3,X(2),t));em.rotation.x=.4*sm(L(13)+2.2,L(13)+2.8,t)*(1-sm(X(13)+.1,X(13)+.6,t));
    // 훔친 알
    const up=sm(T1+.15,T1+.7,t),put=sm(T2,T2+.6,t),out=sm(L(9)+1.4,L(9)+2.6,t),hx=em.position.x+.1,hy=em.position.y+4.5,hz=em.position.z;
    let p=[mix(pF.x,hx,up),mix(pF.y,hy,up),mix(pF.z,hz,up)];p=[mix(p[0],pA.x,put),mix(p[1],pA.y,put)+Math.sin(put*Math.PI)*.8,mix(p[2],pA.z,put)];p=[mix(p[0],0,out),mix(p[1],.6,out)+Math.sin(out*Math.PI)*3.2,mix(p[2],5,out)];
    st.visible=t>T1+.15&&out<.995;st.position.set(...p);st.rotation.set(t*3*(up-put)+out*9,0,.2*Math.sin(t*5));sg.position.set(...p);sg.material.opacity=st.visible?.75:0;
    feb.set(j=>j<28||(j==28&&t<T1+.15));aug.set(j=>j<30?true:t>L(10)+1.0?{y:2.6*(1-sm(L(10)+1,L(10)+1.6,t))}:false);
    jul.set(j=>j<30?true:t>L(2)+2.6?{y:2.6*(1-sm(L(2)+2.6,L(2)+3.2,t))}:false);
    // 이름표: 소문 속에서는 8월, 진짜 이야기에서는 옛 이름을 달고 있다가 뒤집힌다
    aug.tag.rotation.y=Math.PI*(sm(L(10)+.1,L(10)+.7,t)-sm(L(12)+.25,L(12)+1,t));aug.tag.position.y=.1+.7*(sm(L(12)+.1,L(12)+.4,t)-sm(L(12)+1,L(12)+1.3,t))+.35*(sm(L(10),L(10)+.3,t)-sm(L(10)+.6,L(10)+.9,t));
    // 책
    const bd=sm(L(9)+.1,L(9)+.75,t),bc=sm(L(9)+2.9,L(9)+3.7,t),bx=1-sm(L(10)+.2,L(10)+1.2,t);bk.visible=t>L(9)&&bx>.01;bk.position.set(0,mix(16,.12,bd*bd),5);bk.scale.setScalar(Math.max(.01,bx)*1.15);half[0].rotation.z=-bc*3.05;half[0].position.y=bc*.5;half[1].position.y=0;
    dust(t,0,.4,5,{rise:1.4,size:4,wind:0,spread:3.4,speed:.5,a:.8*sm(L(9)+.7,L(9)+.8,t)*(1-sm(L(9)+1.4,L(9)+2,t))+.6*sm(L(9)+3.5,L(9)+3.6,t)*(1-sm(L(9)+4,L(9)+4.8,t))});
    K.lab('j','31일',JX,4.7,-1,sm(L(2)+3.2,L(2)+3.5,t)*(1-sm(X(2)+.1,X(2)+.4,t)));K.lab('a',t<L(9)?'30일':'31일',AX,4.7,-1,sm(X(2)-1.6,X(2)-1.3,t)*(1-sm(L(4)-.2,L(4)+.1,t))+sm(L(10)+1.7,L(10)+2,t)*(1-sm(L(10)+4.2,L(10)+4.6,t)));
    K.lab('f','28일',FX,4.7,-1,sm(L(6)+1.8,L(6)+2.1,t)*(1-sm(X(6),X(6)+.3,t))+sm(X(10)-2,X(10)-1.7,t)*(1-sm(X(10)+.2,X(10)+.5,t)))}}
export const cues=(L,X,DUR)=>[[.2,'horn',.18,165,1.4],[1.4,'tick',.2],[1.9,'tick',.2],[2.4,'tick',.2],[L(0)+3.6,'bell',.12,700,1],[L(1)+.4,'pop',.18,420],[L(2)+2.7,'pop',.3,620],[X(2)-1.5,'drip',.2,380],...[0,1,2,3,4].map(i=>[L(3)+.4+i*.24,'thud',.16,95,.18]),...[0,1,2,3,4].map(i=>[L(4)+.3+i*.33,'tick',.22]),[L(4)+2.1,'pop',.3,520],[L(4)+2.3,'whoosh',.2,1.6,200,900],[X(4)+1.8,'coin',.3],[L(5)+.5,'pop',.15,360],[L(6)+1.9,'sad',.14],[L(7)+1.2,'clang',.12],[L(7)+1.3,'bell',.16,880,1.4],[L(8),'whoosh',.25,.5,300,1600],[L(8)+.8,'thud',.2,120,.25],[L(9)+.7,'thud',.5,55,.8],[L(9)+1.4,'whoosh',.2,1.1,300,900],[L(9)+3.6,'thud',.35,75,.5],[L(10)+.2,'flap',.2],[L(10)+1.5,'pop',.3,620],[X(10)-1.9,'bell',.12,620,1],[L(12)+.3,'flap',.3],[L(12)+1,'bell',.2,988,1.4],[L(13)+.9,'thud',.12,100,.25],[L(14)+1.4,'rise',.1,1.6,240,520]];
