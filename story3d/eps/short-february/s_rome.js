// 옛 로마 언덕길. 3월 판부터 12월 판까지 열 개가 봄, 여름, 가을 길을 따라 놓이고, 그 너머 눈밭에는 판도 이름표도 없는 날들이 묻혀 있다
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
  K.ground(1600,['#a9b66e','#c0bf7c','#97a862','#cbbd84'],70,'#adb572');
  const G=5.8,MX=i=>i*G,SN=59;                                   // 달 사이 거리, 눈밭이 시작하는 자리
  // 길과 눈밭
  const rd=new T.Mesh(new T.PlaneGeometry(108,6.4,54,4),K.std(0xd9c79c,1));rd.rotation.x=-Math.PI/2;rd.position.set(8,.05,0);rd.receiveShadow=true;S.add(rd);
  const sg=new T.PlaneGeometry(170,240,85,60);sg.rotateX(-Math.PI/2);const sp=sg.attributes.position;for(let i=0;i<sp.count;i++){const x=sp.getX(i),z=sp.getZ(i),e=clamp((x+85-5*Math.sin(z*.13)-3*Math.sin(z*.31))/9);sp.setY(i,-.6+e*(.95+.13*Math.sin(x*.35)*Math.cos(z*.3)))}sg.computeVertexNormals();const sn=new T.Mesh(sg,K.std(0xf4f8fc,1));sn.position.set(SN+85-5,0,0);sn.receiveShadow=true;S.add(sn);
  // 철마다 다른 나무
  const row=(n,a,b,cols,s=4)=>K.round(n,i=>[a+(b-a)*(i+R())/n,-(9+(i*7%5)*5+R()*4),s*(.7+R()*.6)],cols);
  row(20,-28,14,[0xff9cc2,0xffb4d2,0xff86b2],4.4);row(18,15,33,[0x4f9a4a,0x6bb35a,0x3f8646],5);row(20,34,56,[0xe08a2c,0xd4552c,0xe8b23c],4.8);
  const bare=K.std(0x7a6a5c,1);for(let i=0;i<26;i++){const x=62+R()*62,z=-(9+R()*26),h=3.5+R()*3;const g=K.grp(x,0,z);K.cyl(.1,.24,h,bare,0,0,0,g,6);for(let j=0;j<5;j++){const q=K.cyl(.03,.09,h*.45,bare,0,h*(.4+j*.12),0,g,5);q.rotation.set(Math.cos(j*2.4)*.8,0,Math.sin(j*2.4)*.8)}K.add(new T.SphereGeometry(.4,8,6),K.std(0xffffff,1),0,h,0,g).scale.y=.45}
  const cy=new T.ConeGeometry(1.2,10,8);cy.translate(0,5,0);K.inst(cy,K.std(0x44704c,1,{flatShading:true}),34,(o,c,i)=>{o.position.set(-34+i*4.9,0,-40-(i*7%5)*4);const q=.8+R()*.6;o.scale.set(q,q,q)});
  // 물길 다리(로마 수도교)
  const aq=K.std(0xd8c09a,.9),N=22,az=-62,ax=i=>-60+i*9;K.inst(new T.BoxGeometry(2.2,17,3),aq,N,(o,c,i)=>o.position.set(ax(i),8.5,az));K.box(200,3.4,3.2,aq,35,20.6,az);const ar=new T.Shape();ar.moveTo(-4.5,0);ar.lineTo(-4.5,5.2);ar.lineTo(4.5,5.2);ar.lineTo(4.5,0);ar.lineTo(3.4,0);ar.absarc(0,0,3.4,0,Math.PI,false);ar.lineTo(-4.5,0);K.inst(new T.ExtrudeGeometry(ar,{depth:3,bevelEnabled:false}),aq,N-1,(o,c,i)=>o.position.set(ax(i)+4.5,15.6,az-1.5));
  K.hills(24,430,640,40,105,0x9aae78,K.grp(35,0,0));for(let i=0;i<7;i++){const q=K.add(new T.ConeGeometry(40+R()*22,24+R()*22,8),K.std(0xeaf1f8,1,{flatShading:true}),84+i*30,8,-84-(i%3)*22);q.rotation.y=R()*6}const st0=K.clouds(14,900,150,120,320,.8);
  // 달걀판 열 개
  const MN=[3,4,5,6,7,8,9,10,11,12],ND=[31,30,31,30,31,30,30,31,30,30];const tr=MN.map((m,i)=>{const g=tray(K,{n:ND[i],tag:m+'월'});g.k=1.3;return g});
  // 눈에 묻힌 이름 없는 날들
  const lost=[...Array(56)].map((_,i)=>{const m=egg(K);m.position.set(64+R()*24,.44+R()*.12,-6+R()*10.5);m.rotation.set(R()*1.2,R()*6,R()*1.4);m.scale.setScalar(1.75);return m});
  const post=K.grp(72,.25,-1.4);K.cyl(.12,.14,2.9,0x8a6238,0,0,0,post,8);K.rbox(3.0,1.5,.14,.05,K.std(0x8a5a30,.8),0,2.15,.06,post);K.rbox(2.7,1.2,.14,.05,K.std(0xd9a865,.8),0,2.3,.1,post);const kg=king(K,0x2f8560,1.75);const won=K.cash(0,0,0,S,1.5);
  const nw=[1,2].map((m,i)=>{const g=tray(K,{n:0,tag:m+'월',...(i?{c:0xe0708e,bg:'#c22f58'}:{c:0x5b86c4,bg:'#244f96'})});g.k=1.6;return g});const NX=[79.2,85.2];
  const snow=K.fall(420,[46,22,36],new T.SphereGeometry(.09,5,4),new T.MeshBasicMaterial({color:0xffffff}));const puff=K.smoke(14,{color:0xffffff});
  // 책과 리본
  const bk=K.grp(-15,.1,.2);bk.scale.setScalar(1.35);bk.rotation.x=.18;const lea=K.std(0x7a3324,.7);const page=(w)=>new T.MeshStandardMaterial({roughness:.95,map:K.tex(330,410,(x,W,H)=>{x.fillStyle='#f7eeda';x.fillRect(0,0,W,H);x.fillStyle='#a08a66';for(let i=0;i<13;i++)x.fillRect(32,36+i*27,W-64-((i*37+w*50)%90),8)})});
  const half=[-1,1].map((s,i)=>{const g=K.grp(0,0,0,bk),q=K.grp(s*1.75,0,0,g);K.rbox(3.6,.16,4.4,.06,lea,0,0,0,q);K.box(3.3,.3,4.1,page(i),0,.14,0,q);return g});
  const rb=K.grp(0,0,0,bk);const rm=K.std(0xe0364a,.5);K.box(.42,.06,4.5,rm,1.75,.74,0,rb);K.box(3.7,.06,.42,rm,1.75,.75,0,rb);for(const s of[-1,1]){const q=K.add(new T.TorusGeometry(.42,.13,8,20),rm,1.75+s*.42,1.05,0,rb);q.scale.y=.62;q.rotation.z=s*.35}K.add(new T.SphereGeometry(.2,12,10),rm,1.75,1.0,0,rb);
  const pap=K.box(1.0,.03,1.3,K.std(0xffffff,.8),0,0,0);
  const pr=pair(K,L,X,[1,2,1,2,1,1,2,1,2,1,2,1,2],1.35);
  const cam=[[0,-14.0,4.8,7,-14.2,.9,0],[X(0),-12.8,5.0,9,-13.0,1.0,0],[X(1),-11.8,3.9,9.9,-11.9,1.4,.4],[L(2)+2.4,-14.4,5,7.6,-13.7,.8,0],[X(2),-12.8,4.6,9,-12.4,1.1,.2],[X(3),-11.4,3.6,9.4,-11.6,1.5,.6],[X(4)+.3,-10.8,4.0,10.2,-10.8,1.7,.4],[L(5)+2.6,18,21,35,21,-2.5,-4],[X(5)+.5,22,22,38,25.6,-2.5,-5],[L(6)+1.2,12,12,23,11,-.6,-1],[X(6)+.2,10.5,8,19.6,10.5,-.2,0],[X(7)+.8,41,7.6,18.6,42.4,.4,0],[L(8)+1.6,50,6.8,16.4,52,1.0,0],[X(8)+.3,57,6.4,16,60,1.4,-.4],[L(9)+2.2,68,6.2,14.2,71,1.2,-1],[X(9)+.9,74,7.2,14.8,75,1.0,-1],[L(10)+1.4,75.6,3.9,10.2,74.2,1.5,.4],[X(10),75.2,3.9,10.4,74.2,1.5,.4],[L(11)+3.4,77,7.4,16.4,79,.9,0],[X(11),79,7.2,15.4,80.4,.7,0],[DUR,80,5.8,13.2,81,.9,.2]];
  const CX=t=>path(cam,t)[3];
  return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),44);const cx=c[3];K.sched([[0,'day'],[L(7)+3,'gold',2.4],[L(8)-.4,'ice',2.2]],t,2,140,1000,t>L(5)&&t<L(6)+1?44:24,cx,0,0);K.hud('','',0);K.note('',0);
    // 부부는 카메라보다 조금 앞서 콩콩 뛰어간다
    if(t<L(5)+.6)pr.go([[0,-9.6,1.4,-8.0,2.0]],t);else if(t<X(8)-.1){const x=cx+3.6;pr.go([[0,x-1.0,6.7,x+1.0,7.0]],t);const h=Math.abs(Math.sin(t*7))*.4*sm(L(7),L(7)+.4,t)*(1-sm(X(8)-.5,X(8)-.1,t));pr.a.position.y+=h;pr.b.position.y+=Math.abs(Math.sin(t*7+1))*.4*sm(L(7),L(7)+.4,t)*(1-sm(X(8)-.5,X(8)-.1,t))}else{const x0=path(cam,X(8)-.1)[3]+3.6;pr.go([[0,x0-1,6.7,x0+1,7],[X(8)-.1,67.4,2.4,69.4,2.7,1.8],[L(10)-.7,70.4,1.2,74.4,1.4,.9],[L(11)+2.6,72.9,2.2,74.9,2.6,1.2]],t,.3)}
    // 책: 덮여 있다가 펼쳐지고, 리본이 톡 얹힌다
    const op=sm(.3,1.7,t)-sm(L(2)-.2,L(2)+.5,t)+sm(L(2)+4.4,L(2)+5.3,t);half[0].rotation.z=-3.05*(1-op);half[0].position.y=.5*(1-op);bk.visible=t<L(6)+3;const rk=back(L(2)+.8,L(2)+1.4,t)*(1-sm(L(2)+4.2,L(2)+4.6,t));show(rb,rk);rb.position.y=(1-sm(L(2)+.8,L(2)+1.3,t))*1.2;
    const w=t-L(4)-.5,pk=back(L(3)+.8,L(3)+1.3,t);pap.visible=pk>.01&&w<3.2;pap.scale.setScalar(Math.max(.01,pk));const fl=Math.max(0,w);pap.position.set(-8.0+fl*4.6,2.7+.06*Math.sin(t*5)+fl*1.7+.5*Math.sin(fl*4),2.9-fl*2);pap.rotation.set(1.1+fl*3.1,fl*2,.1*Math.sin(t*3)+fl*1.3);
    tr.forEach((g,i)=>{const a=L(5)+1.3+i*.27,k=back(a,a+.45,t);show(g,k);g.position.set(MX(i),.08+(1-sm(a,a+.4,t))*2.2,0);const n=t>L(7)&&t<X(8)?Math.max(0,1-Math.abs(cx-MX(i))/3):0;g.rotation.z=.05*Math.sin(t*10)*n});
    lost.forEach((m,i)=>{m.rotation.z+=0});post.rotation.z=-.06+.03*Math.sin(t*1.7);
    snow(t,.09,cx,0,0,sm(L(8)-.6,L(8)+1.4,t));
    nw.forEach((g,i)=>{const a=L(11)+3.6+i*.8,k=back(a,a+.4,t);show(g,k);g.position.set(NX[i],.42+(1-sm(a,a+.4,t))*3,.6);g.rotation.z=.04*Math.sin((t-a)*16)*Math.max(0,1-(t-a)/1.2)});
    const pa=t<L(11)+4.4?0:1,pt=L(11)+4+pa*.8;puff(t,NX[pa],.3,1,{rise:1.2,size:3.2,wind:0,spread:2.8,speed:.6,a:.8*sm(pt,pt+.1,t)*(1-sm(pt+.3,pt+.8,t))});
    const kk=back(L(11)+.8,L(11)+1.4,t);kg.visible=kk>.01;kg.position.set(mix(90,82.2,sm(L(11)+.8,L(11)+2.4,t)),.3+Math.abs(Math.sin(t*6))*.25*(1-sm(L(11)+2.2,L(11)+2.6,t))+Math.abs(Math.sin(t*6))*.25*sm(L(11)+3.5,L(11)+3.7,t)*(1-sm(L(11)+5,L(11)+5.4,t)),-2.4);const wk=back(L(10)+.5,L(10)+.9,t)*(1-sm(L(11)-.3,L(11),t));won.visible=wk>.01;won.scale.setScalar(1.5*Math.max(.01,wk));won.position.set(76.4,1.7+.12*Math.sin(t*4),1.8);won.rotation.set(.7,.4*Math.sin(t*2.4),.1);
    K.lab('w','이름 없는 날들',72,4.9,-1.4,sm(L(9)+.7,L(9)+1.1,t)*(1-sm(L(10)+1,L(10)+1.4,t)))}}
export const cues=(L,X,DUR)=>[[.3,'flap',.3],[1.3,'flap',.2],[L(2)+.9,'pop',.3,560],[L(2)+1.2,'bell',.14,990,1.2],[L(3)+.9,'flap',.2],[L(4)+.5,'whoosh',.3,1.4,300,1800],...[...Array(10)].map((_,i)=>[L(5)+1.6+i*.27,'thud',.2,90+i*9,.25]),...[...Array(8)].map((_,i)=>[L(7)+.4+i*.72,'tick',.2]),[X(7)+.2,'bell',.1,520,1.4],[L(8)-.4,'wind',.12,X(11)-L(8),420,1.5,2],[L(9)+.8,'drip',.2,600],[L(10)+.6,'pop',.12,300],[L(11)+4,'thud',.35,80,.4],[L(11)+4.8,'thud',.35,92,.4],[L(12)+.3,'bell',.14,740,1.2]];
