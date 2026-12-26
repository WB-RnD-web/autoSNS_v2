// 아침 안방. 벽 달력의 2월 칸에서 날짜가 달걀로 튀어나와 달걀판에 앉는다. 열두 판을 늘어놓으니 2월 판만 두 칸이 빈다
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
export default function(K,L,X,DUR){const {S}=K;
  const st=K.stage('room',{sky:[[0,'day'],[L(9),'gold',2.5]],w:17,d:13,h:6.4});
  // 달력
  const CX=-3.9,CY=3.35,CZ=-6.28,CW=4.6,CH=4.9,cell=d=>{const k=d+1;return[CX-CW/2+.35+(k%7+.5)*.557,CY+CH/2-2.02-(k/7|0)*.6]};
  const cal=K.grp(CX,CY,CZ);K.box(CW+.2,CH+.2,.08,K.std(0xd8c9a8,.8),0,-CH/2-.1,0,cal);
  const ct=K.tex(920,980,(x,w,h)=>{x.fillStyle='#fffdf7';x.fillRect(0,0,w,h);x.fillStyle='#e0567a';x.fillRect(0,0,w,235);x.fillStyle='#fff';x.textAlign='center';x.font='800 190px P';x.fillText('2월',w/2,185);x.font='800 54px P';'일월화수목금토'.split('').forEach((s,i)=>{x.fillStyle=i?i==6?'#2d6fc4':'#333':'#d8261c';x.fillText(s,70+(i+.5)*111.4,310)});x.font='800 64px P';for(let d=0;d<30;d++){const k=d+1,X=70+(k%7+.5)*111.4,Y=404+(k/7|0)*120;if(d<28){x.fillStyle=k%7?k%7==6?'#2d6fc4':'#333':'#d8261c';x.fillText(d+1,X,Y+22)}else{x.strokeStyle='#d8261c';x.lineWidth=7;x.setLineDash([14,11]);x.beginPath();x.arc(X,Y,44,0,7);x.stroke();x.setLineDash([])}}});
  const cp=K.add(new T.PlaneGeometry(CW,CH),new T.MeshStandardMaterial({map:ct,roughness:.9}),0,0,.06,cal);cp.castShadow=false;K.cyl(.09,.09,.3,0x7a4a2c,0,CH/2+.05,.05,cal);
  // 달걀판 열두 개
  const ND=[31,28,31,30,31,30,31,31,30,31,30,31],SC=.68,PX=i=>[((i%4)-1.5)*2.65+.6,((i/4|0)-1)*2.7+.1];
  const tr=ND.map((n,i)=>{const g=tray(K,{n,tag:(i+1)+'월',...(i==1?{c:0xe0708e,bg:'#c22f58'}:{})});const p=PX(i);g.position.set(p[0],0,p[1]);g.k=SC;return g});const feb=tr[1],FX=PX(1);
  const fly=[...Array(28)].map(()=>egg(K));
  const hol=[28,29].map(i=>{const q=EP(i);return K.glow(0xff3a5a,1,FX[0]+q[0]*SC,.5,FX[1]+q[2]*SC,S,0)});
  // 프라이팬
  const missG=[28,29].map(d=>{const p=cell(d);return K.glow(0xff2a3a,1.1,p[0],p[1],CZ+.35,S,0)});
  const pan=K.grp(FX[0]+.1,0,-3.5);K.cyl(1.0,.85,.22,K.std(0x2b2e35,.45,{metalness:.4}),0,0,0,pan,32);K.cyl(.88,.88,.03,K.std(0x44484f,.4),0,.2,0,pan,32);const hd=K.rbox(1.5,.12,.26,.05,0x7a4a2c,1.55,.14,0,pan);
  const fr=[-.36,.36].map((x,i)=>{const g=K.grp(x,.24,i?-.12:.12,pan);const w=K.cyl(.43,.45,.05,0xffffff,0,0,0,g,20);w.scale.z=.86;const y=K.add(new T.SphereGeometry(.17,16,10),K.std(0xffb81c,.35),0,.06,0,g);y.scale.y=.7;return g});
  // 황제: 보라 옷에 금관
  const em=king(K,0x6a3aa8,1.25);
  const eg=K.glow(0xffd76a,5,FX[0],1.5,-3.9,S,0);
  const pr=pair(K,L,X,[1,2,1,2,1,2,1,2,1,2,1],1.12);
  const [x1,z1]=PX(0),[x4,z4]=PX(3);
  const POS=[[0,-6.9,-3.4,-6.9,-1.8],[L(1)+.2,-6.4,-3.2,-6.6,-1.6],[L(2),-6.9,1.4,-7.1,-.6],[L(3)+.3,-6.2,2.6,-7,.8],[L(4),-5.6,-1.6,-6.7,-.4],[L(6)-.2,-5.4,-3.6,-3.9,-4.4],[X(7)+.1,-1.75,-4.3,.35,-4.3,1.3],[L(9)+1.6,-3.7,-4.6,2.4,-4.6,.9]];
  const cam=[[0,-3.7,3.3,-.7,-3.8,3.15,-6.3],[2.3,-4.3,3.2,1.9,-4.1,2.5,-6.3],[X(0)+.4,-4.8,3.2,2.3,-4.2,2.4,-6.3],[X(1),-3.2,3.5,2.7,-4.1,2.4,-6.3],[L(2)+1.6,-1.6,4.6,5.6,-2.3,1.2,-3.6],[X(2),0,7.6,11.6,-.4,-.4,-1],[X(3),1.6,8.6,11.6,-.2,-.5,-.6],[L(4)+1.4,x1+.3,4.3,z1+5.2,x1-.3,-.1,z1+.1],[X(4),x1+.9,3.9,z1+4.9,x1-.2,-.1,z1+.1],[L(5)+1.2,x4-.9,4.4,z4+5,x4-.3,-.2,z4],[X(5),x4-.2,4.1,z4+4.8,x4-.2,-.2,z4],[L(6)+1,FX[0]+.5,4.0,FX[1]+4.3,FX[0]+.05,-.05,FX[1]+.1],[X(6)+.7,FX[0]+.9,3.4,FX[1]+3.6,FX[0]+.25,.0,FX[1]+.15],[L(7)+1.8,FX[0]+.2,5.1,FX[1]+3.9,FX[0],-.05,FX[1]-.9],[X(7),FX[0]-.3,4.9,FX[1]+3.9,FX[0],0,FX[1]-1],[L(8)+3,FX[0]-.9,3.0,FX[1]+4.7,FX[0],.95,FX[1]-1.6],[X(8),FX[0]+.1,2.7,FX[1]+4.5,FX[0],.95,FX[1]-1.6],[L(9)+2.5,FX[0]+1.4,2.7,FX[1]+5.0,FX[0]+.1,.72,FX[1]-1],[X(9)+.3,FX[0]+.7,2.5,FX[1]+4.8,FX[0],.75,FX[1]-1],[DUR,FX[0]-1.6,2.9,FX[1]+4.6,FX[0],.65,FX[1]-1]];
  const V=new T.Vector3();
  return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),44);st.up(t);K.hud('','',0);K.note('',0);
    pr.go(POS,t);cal.rotation.z=.012*Math.sin(t*2.2);
    fly.forEach((m,i)=>{const p=cell(i),a=-.55+i*.09,o=back(a,a+.35,t),b=L(2)+.7+i*.055,u=sm(b,b+.8,t),q=EP(i),tx=FX[0]+q[0]*SC,tz=FX[1]+q[2]*SC;m.visible=o>.01&&u<1;m.scale.setScalar(Math.max(.01,o)*mix(1.05,SC,u));
      m.position.set(mix(p[0],tx,u),mix(p[1]+.03*Math.sin(t*5+i),q[1]*SC,u)+Math.sin(u*Math.PI)*1.6,mix(CZ+.12+.2*o,tz,u));m.rotation.set(0,0,.25*Math.sin(t*4+i*1.3)*(1-u))});
    tr.forEach((g,i)=>{const a=i==1?L(2)+.2:L(2)+2.2+i*.24,k=back(a,a+.5,t);show(g,k);if(i==1)g.set(j=>j<28&&t>=L(2)+1.5+j*.055);else if(i==0)g.set(j=>j<30?true:t>X(4)-2.0?{y:(1-sm(X(4)-2,X(4)-1.4,t))*2.6+.12*Math.abs(Math.sin((t-X(4)+1.4)*6))*(1-sm(X(4)-1.4,X(4)-.4,t))}:false);
      g.rotation.z=i==3?.05*Math.sin((t-L(5))*9)*(sm(L(5)+1.6,L(5)+1.9,t)-sm(L(5)+2.4,L(5)+3,t)):0});
    hol.forEach((g,i)=>{const k=sm(L(6)+1.4,L(6)+2,t)*(1-sm(X(7)-.3,X(7)+.3,t));g.visible=k>.01;g.scale.setScalar(1.1+.3*Math.sin(t*6+i));g.material.opacity=.9*k});
    const pk=back(L(7)+1.9,L(7)+2.4,t)*(1-sm(L(8)+.3,L(8)+.9,t));show(pan,pk);pan.position.y=.42;pan.rotation.x=.42;missG.forEach((g,i)=>{g.material.opacity=(.55+.35*Math.sin(t*7+i))*sm(1.7+i*.25,2.1+i*.25,t)*(1-sm(L(2)+.4,L(2)+1,t))});fr.forEach((g,i)=>show(g,back(L(7)+2.5+i*.3,L(7)+2.9+i*.3,t)));pan.rotation.y=.25+.1*Math.sin(t*9)*(1-sm(X(7)-1,X(7),t));
    const ek=back(L(9)+1.8,L(9)+2.4,t);em.visible=ek>.01;em.position.set(FX[0]+.4*Math.sin((t-L(10))*1.6)*sm(L(10),L(10)+.6,t),mix(-2.4,0,ek)+Math.abs(Math.sin(t*5))*.12*sm(L(10),L(10)+.3,t),FX[1]-1.75);em.rotation.z=.16*Math.sin(t*3)*sm(L(10),L(10)+.5,t);eg.material.opacity=.6*sm(L(9)+1.5,L(9)+2,t);
    feb.position.y=.05*Math.abs(Math.sin(t*11))*sm(L(10)+.4,L(10)+.8,t)}}
export const cues=(L,X,DUR)=>[...[...Array(14)].map((_,i)=>[.05+i*.16,'pop',.22,300+i*34]),[X(1)-.4,'whoosh',.14,.8,200,900],...[...Array(12)].map((_,i)=>[L(2)+1.4+i*.13,'pop',.12,420+i*22]),...[...Array(11)].map((_,i)=>[L(2)+2.3+i*.24,'thud',.13,110+i*6,.2]),[X(4)-1.4,'pop',.3,620],[X(4)-1.35,'bell',.12,880,.9],[L(5)+1.7,'tick',.3],[L(6)+1.5,'drip',.25,520],[L(6)+1.9,'drip',.25,440],[L(7)+1.9,'clang',.16],[L(7)+2.5,'pop',.25,360],[L(7)+2.8,'pop',.25,420],[L(8)+2.6,'bell',.14,660,1],[L(9)+1.7,'whoosh',.25,.7,120,700],[L(9)+1.9,'horn',.16,196,.9],[L(10)+.4,'tick',.25],[L(10)+1,'tick',.25],[L(10)+1.6,'tick',.25]];
