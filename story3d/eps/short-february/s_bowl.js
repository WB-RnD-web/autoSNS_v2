// 밤, 등불 켠 옛날 안방. 쉰한 알로는 두 판이 안 차서 여섯 달이 한 알씩 떼어 준다. 이어서 밥 여섯 그릇에서 한 숟갈씩 덜어 한 그릇이 새로 생긴다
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
  const st=K.stage('room',{sky:'night',night:true,w:18,d:13,h:6,wall:'#d9c094'});
  const wood=K.std(0x6e4427,.6),brass=K.std(0xd9b25a,.35,{metalness:.5});
  // 이불장과 등잔, 창밖 달
  K.box(3.6,3.0,1.2,wood,-6.6,0,-5.7);for(const x of[-7.4,-5.8]){K.box(1.4,2.5,.08,K.std(0x8a5a34,.6),x,.2,-5.08);K.box(.1,.5,.1,brass,x+(x<-6.6?.55:-.55),1.3,-5.0)}for(let i=0;i<4;i++)K.rbox(3.2,.36,1.05,.12,K.std([0xc23b52,0x2f7a6a,0xe0a83a,0x3f5fa8][i],.9),-6.6,3.02+i*.37,-5.7);
  const moon=K.glow(0xfff3c8,1.5,5.0,3.0,-6.2,S,.4);K.add(new T.CircleGeometry(.32,24),new T.MeshBasicMaterial({color:0xfff6d6}),5.0,3.0,-6.28);
  const lampP=[7.4,0,-3.6];K.cyl(.1,.42,1.7,brass,...lampP,S,14);K.cyl(.42,.3,.3,brass,lampP[0],1.7,lampP[2],S,18);const fl=K.fire();
  const L1=new T.PointLight(0xffd9a0,30,26,1.35);L1.position.set(0,5,4.6);S.add(L1);
  // 서른 날짜리 여섯 달은 뒤쪽 선반에
  const GV=[4,6,8,9,11,12],gx=i=>(i-2.5)*2.42,shelf=K.grp(0,0,-2.4);K.box(15.2,.8,2.5,wood,0,0,0,shelf);K.box(15.4,.12,2.7,K.std(0x8a5a34,.55),0,.8,0,shelf);
  const gv=GV.map((m,i)=>{const g=tray(K,{n:30,tag:m+'월',p:shelf});g.position.set(gx(i),.92,0);g.scale.setScalar(.66);g.rotation.x=.22;return g});
  const jan=tray(K,{n:0,tag:'1월',c:0x5b86c4,bg:'#244f96'}),feb=tray(K,{n:0,tag:'2월',c:0xe0708e,bg:'#c22f58',gold:[22,23,24,25,26,27]});jan.k=feb.k=1.12;
  const JX=-2.3,FX=2.3,FZ=1.7;
  const fly=[...Array(6)].map(()=>{const m=egg(K,1);m.g=K.glow(0xffd76a,1.7,0,0,0,S,0);return m});
  const cold=K.glow(0x7fb0ff,5,FX,1.0,FZ,S,0),coldL=new T.PointLight(0x6a9cff,0,7,1.6);coldL.position.set(FX,3,FZ+1);S.add(coldL);
  // 밥상과 밥그릇
  const tb=K.grp(0,0,.5);K.cyl(3.5,3.5,.18,K.std(0x8a4f2a,.4),0,.8,0,tb,48);K.cyl(3.3,3.5,.12,K.std(0x6e3a1e,.5),0,.7,0,tb,48);for(let i=0;i<4;i++){const a=i*Math.PI/2+.78;K.cyl(.12,.2,.75,wood,Math.cos(a)*2.4,0,Math.sin(a)*2.4,tb,10)}
  const prof=[[.0,0],[.26,0],[.28,.07],[.44,.2],[.56,.42],[.6,.62],[.57,.62],[.52,.42],[.4,.22],[0,.14]].map(a=>new T.Vector2(...a)),bG=new T.LatheGeometry(prof,30),rG=new T.SphereGeometry(.555,26,14,0,6.3,0,1.571),gr=new T.SphereGeometry(.045,6,5);gr.scale(1,.7,1.7);
  const bM=K.std(0xf4f6f4,.3),band=K.std(0x3a66b0,.4),rM=K.std(0xfffcf2,.85),GP=[...Array(80)].map(()=>{const a=R()*6.28,q=Math.acos(1-R()*.93);return[Math.sin(q)*Math.cos(a)*.555,Math.cos(q)*.555,Math.sin(q)*Math.sin(a)*.555,R()*3,R()*3]});
  const bowl=(p)=>{const g=K.grp(0,0,0,p);K.add(bG,bM,0,0,0,g);const b=K.add(new T.TorusGeometry(.585,.022,8,36),band,0,.55,0,g);b.rotation.x=1.571;const r=K.grp(0,.5,0,g);K.add(rG,rM,0,0,0,r);K.inst(gr,rM,80,(o,c,i)=>{const q=GP[i];o.position.set(q[0],q[1],q[2]);o.rotation.set(q[3],q[4],0)},r);
    // k: 1이면 고봉밥, 0이면 빈 그릇
    g.fill=k=>{r.visible=k>.02;const y=mix(.17,.5,Math.min(1,k*1.4)),w=(y<.22?mix(.1,.38,(y-.14)/.08):y<.42?mix(.38,.5,(y-.22)/.2):mix(.5,.555,(y-.42)/.08))/.6;r.scale.set(w,Math.max(.02,k<.6?k*.32:mix(.19,1,(k-.6)/.4)),w);r.position.y=y};return g};
  const BP=[...Array(6)].map((_,i)=>{const a=Math.PI*(1.10-.24*i)+0;return[Math.cos(a)*2.55,Math.sin(a)*-1.9-.1]});
  const bs=BP.map(q=>{const g=bowl(tb);g.position.set(q[0],.98,q[1]);g.scale.setScalar(1.15);return g});const nb=bowl(tb);
  const scoop=BP.map(()=>{const g=K.grp(0,0,0);const m=K.add(new T.SphereGeometry(.2,14,10),rM,0,.1,0,g);m.scale.y=.75;const sp=K.add(new T.SphereGeometry(.26,18,10,0,6.3,1.6,1.5),K.std(0xd9b25a,.3,{metalness:.6,side:T.DoubleSide}),0,.12,0,g);sp.scale.set(1.15,.55,.9);const h=K.cyl(.045,.06,1.3,K.std(0xd9b25a,.3,{metalness:.6}),.88,0,0,g,8);h.rotation.z=-1.35;h.position.set(.88,.2,0);return g});
  const steam=K.smoke(12,{color:0xffffff});
  // 식구 여섯과 손님
  const fam=[[0xd98a3a,1.05],[0xf0ede4,1.15],[0x4f7a5a,1.2],[0x7a4a8c,.8],[0x2a8f9a,.7],[0xb5563a,.62]].map(([c,k],i)=>{const g=K.doll({color:c,k:k*1.05});const a=Math.PI*(1.10-.24*i);g.p=[Math.cos(a)*4.5,.5-Math.sin(a)*3.4];return g});
  const guest=K.doll({color:0x5a6472,hat:0x3a3f48,k:1.25});
  const pr=pair(K,L,X,[1,2,1,1,1,2,2,1,2,2,1,2,1],1.2);
  const OUT=L(6)+.1,IN=L(6)+1.3,sT=i=>L(8)+2.2+i*.62,dT=i=>L(9)+.2+i*.42;   // 상이 나오는 때, 한 숟갈 뜨는 때, 새 그릇에 담는 때
  const cam=[[0,-1.2,6.8,8.6,-.4,.2,1.2],[L(0)+3.4,.2,6.2,9.2,.4,.2,1.0],[X(0),2.0,5.6,8.8,1.8,.2,.8],[X(1),3.2,4.8,8.0,2.7,.3,.8],[L(2)+2,.9,5.8,10.4,.6,.5,-.4],[L(3),1.1,5.5,10,.9,.5,-.2],[X(3),1.8,4.9,9,1.5,.4,.6],[L(4)+3,.6,4.8,10,.7,.7,-.4],[X(4),3.0,4.5,8.2,2.9,.5,.8],[X(5)+.2,3.6,4.0,7.4,3.5,.5,1.1],[L(6)+3.6,-.2,4.9,10.2,-.6,.8,.6],[X(7),-1.4,4.6,9.8,-.7,.8,.6],[L(8)+3.4,-1.2,5.3,8.2,-.2,.8,.4],[X(8)+1,1.2,5.4,7.2,.3,.9,.3],[X(9)+.8,.4,4.4,6.0,.1,.95,1.0],[L(10)+3,1.5,2.9,4.9,.5,1.1,1.1],[X(10)+.4,.8,3.2,5.4,.4,1.1,1.0],[L(11)+2,2.2,4.4,8.8,1.4,1.0,.4],[X(11),1.6,4.4,8.4,1.0,.9,.6],[L(12)+1.6,.5,3.8,7.0,.1,.8,1.8],[DUR,-.1,3.2,6.0,.05,.8,1.9]];
  const POS=[[0,-5.3,.9,-6.5,1.6],[L(0)+3.2,5.1,.4,6.3,1.0,2],[L(5)-.3,6.0,.2,7.1,.9,.7],[L(6)-.2,-4.9,3.0,-3.8,3.8,1.6]];
  return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),44);st.up(t);K.hud('','',0);K.note('',0);fl(t,lampP[0],2.0,lampP[2],.32,1);
    pr.go(POS,t);
    // 판들
    const out=sm(OUT,OUT+1.3,t),bk=sm(L(12)-.5,L(12)+.7,t);shelf.position.z=-2.4;shelf.position.y=-3.2*out;shelf.visible=out<.99;
    const sad=sm(L(5)-.2,L(5)+.8,t)*(1-out),glad=sm(L(4)+1.2,L(4)+1.6,t)*(1-sm(X(4)-2.2,X(4)-1.8,t));
    jan.k=1.12;show(jan,1-out);jan.position.set(JX-7*out,.02+Math.abs(Math.sin(t*6))*.22*glad,FZ);
    show(feb,Math.max(1-out,bk));feb.position.set(t<L(8)?mix(FX,FX+1.2,sad)+7*out:mix(8,1.3,bk),t<L(8)?.02:.02+.98*bk,t<L(8)?mix(FZ,FZ+.4,sad):2.3);feb.k=t<L(8)?1.12:.66;feb.rotation.y=t<L(8)?-.16*sad:-.12;if(t>=L(8))feb.scale.setScalar(Math.max(.01,bk)*.66);
    gv.forEach((g,i)=>{const a=L(2)+1.5+i*.55;g.set(j=>j<29||(j==29&&t<a));g.position.y=.92+Math.abs(Math.sin(t*6+i*.5))*.2*glad+.25*Math.sin(Math.PI*clamp((t-a+.3)/.6))});
    // 쉰한 알이 쏟아져 앉고(1월 스물아홉, 2월 스물둘), 여섯 알이 날아온다
    const dr=(i)=>{const a=L(0)+.9+i*.085;return{s:t>a?1:0,y:(1-sm(a,a+.45,t))*4.2}};jan.set(j=>j<29?dr(j):false);feb.set(j=>j<22?dr(29+j):j<28?t>L(2)+2.55+(j-22)*.55:false);
    fly.forEach((m,i)=>{const a=L(2)+1.5+i*.55,u=sm(a,a+1.05,t),q=EP(22+i),sx=gx(i)+1.25*.66,sy=1.5,sz=-1.5;m.visible=t>a&&u<1;m.position.set(mix(sx,FX+q[0]*1.12,u),mix(sy,q[1]*1.12,u)+Math.sin(u*Math.PI)*2.1,mix(sz,FZ+q[2]*1.12,u));m.scale.setScalar(mix(.75,1.12,u));m.rotation.z=u*6;m.g.position.copy(m.position);m.g.material.opacity=m.visible?.8:0});
    cold.position.set(feb.position.x,1.0,feb.position.z);cold.material.opacity=.14*sad;coldL.intensity=13*sad;coldL.position.x=feb.position.x;L1.intensity=30-13*sad;
    // 밥상
    const tk=back(IN,IN+.8,t);tb.visible=tk>.01;tb.scale.setScalar(Math.max(.01,tk));
    const nk=back(L(9)-.7,L(9)-.1,t);show(nb,nk*1.15);const nx=mix(0,-1.15,bk);nb.position.set(nx,.98,1.55+.3*bk);let got=0;
    bs.forEach((g,i)=>{const u=sm(sT(i),sT(i)+.5,t);g.fill(1-.16*u);got+=sm(dT(i)+.6,dT(i)+.85,t)});nb.fill(got/6*.65);
    scoop.forEach((g,i)=>{const q=BP[i],a=sT(i),b=dT(i),d=sm(a-.25,a+.1,t),up=sm(a+.1,a+.6,t),mv=sm(b,b+.6,t),en=sm(b+.7,b+1,t),k=d*(1-en);g.visible=k>.01;g.scale.setScalar(Math.max(.01,k)*1.15);const x0=q[0],z0=q[1]+.5,y0=1.95;g.position.set(mix(x0,0,mv),y0+(1-d)*.6+up*.75+.05*Math.sin(t*4+i)*(up-mv)-mv*.55+Math.sin(mv*Math.PI)*.4,mix(z0,2.05,mv));g.rotation.y=.4-i*.16});
    steam(t,nx,1.9,2.05,{rise:1.5,size:.9,wind:0,spread:.25,speed:.4,a:.34*sm(X(9),X(9)+.8,t)});
    fam.forEach((g,i)=>{const k=back(IN+.5+i*.13,IN+1+i*.13,t);g.visible=k>.01;g.scale.setScalar(Math.max(.01,k)*[1.1,1.2,1.26,.84,.74,.65][i]);const h=sm(L(11)+.4,L(11)+.7,t)*(1-sm(X(11),X(11)+.4,t))*.18+sm(sT(i)-.2,sT(i),t)*(1-sm(sT(i)+.5,sT(i)+.7,t))*.2;g.position.set(g.p[0],Math.abs(Math.sin(t*6+i))*h,g.p[1])});
    const gi=sm(L(8)-.3,L(8)+1.5,t),go=sm(L(11)+1.4,L(11)+2.8,t);guest.visible=gi>.01;guest.position.set(mix(10.5,4.7,gi)+go*4.2,Math.abs(Math.sin(t*7))*.22*((gi<1?1:0)+(go>0&&go<1?1:0))+.02,mix(1.4,2.2,gi)+go*.6);guest.rotation.z=.34*sm(L(11)+.5,L(11)+.9,t)*(1-sm(L(11)+1.1,L(11)+1.4,t));
    const lb=sm(L(3)+1.2,L(3)+1.6,t)*(1-sm(X(3)-.1,X(3)+.2,t));K.lab('a','29일',JX,1.35,FZ-.5,lb);K.lab('b','28일',FX,1.35,FZ-.5,sm(L(3)+3.2,L(3)+3.6,t)*(1-sm(X(3)+.1,X(3)+.4,t)));
    K.lab('n','51일',0,1.5,FZ-.8,sm(L(0)+4.6,L(0)+5,t)*(1-sm(X(0)-.3,X(0),t)))}}
export const cues=(L,X,DUR)=>[...[...Array(12)].map((_,i)=>[L(0)+1.1+i*.36,'pop',.14,360+i*20]),[L(1)+.4,'drip',.2,420],...[0,1,2,3,4,5].map(i=>[L(2)+1.5+i*.55,'bell',.16,523+i*70,1]),...[0,1,2,3,4,5].map(i=>[L(2)+2.55+i*.55,'pop',.2,500+i*40]),[L(4)+1.3,'bell',.1,880,.8],[L(5),'sad',.12],[L(6)+.6,'whoosh',.18,1.2,120,500],[L(6)+2.3,'thud',.3,90,.4],[L(8),'tick',.2],[L(8)+.4,'tick',.2],[L(8)+.8,'tick',.2],...[0,1,2,3,4,5].map(i=>[L(8)+2.2+i*.62,'drip',.2,480+i*40]),...[0,1,2,3,4,5].map(i=>[L(9)+.8+i*.42,'pop',.2,300+i*45]),[X(9)+.3,'bell',.14,784,1.4],[L(11)+1.6,'tick',.2],[L(11)+2,'tick',.2],[L(12)+.4,'bell',.12,659,1.6],[X(12)+.3,'bell',.1,988,2]];
