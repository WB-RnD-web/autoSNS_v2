import {sm,mix,path,back,clamp} from './lib.js';
const THERMO=(K,p,o={})=>{const {T}=K,{H=16,W=4.8,lo=-50,hi=0,frame=0x9a5a2c,step=2,big=10}=o,ya=H*.17,yt=H*.075,g=K.grp(0,0,0,p),y=d=>ya+(clamp(d,lo-3,hi+3)-lo)/(hi-lo)*(H-ya-yt);
  K.rbox(W,H,H*.05,H*.025,K.std(frame,.6,{emissive:frame,emissiveIntensity:.35}),0,0,0,g);
  const cw=480,ch=Math.round(cw*H/W),tx=K.tex(cw,ch,(x,w,h)=>{x.fillStyle='#fff6df';x.fillRect(0,0,w,h);const Y=d=>h-(y(d)-H*.02)/(H*.96)*h;x.fillStyle='#26313f';x.textBaseline='middle';x.textAlign='right';for(let d=lo;d<=hi;d+=step){const b=d%big==0;x.fillRect(w*.60,Y(d)-(b?5:2),b?w*.30:w*.15,b?10:4);if(b){x.font=`800 ${w*.21}px P`;x.fillText((d<0?'-':'')+Math.abs(d),w*.375,Y(d)+4)}}});
  const f=new T.Mesh(new T.PlaneGeometry(W*.9,H*.96),new T.MeshStandardMaterial({map:tx,roughness:.9,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:.55}));f.position.set(0,H*.5,H*.0265);g.add(f);
  const R1=H*.018,red=K.std(0xf0281c,.3,{emissive:0xc01408,emissiveIntensity:.9}),z=H*.045;
  K.cyl(R1*1.5,R1*1.5,H-ya*.55-yt*.5,new T.MeshStandardMaterial({color:0xdff0ff,transparent:true,opacity:.35,roughness:.1,depthWrite:false}),0,ya*.55,z,g,18).castShadow=false;
  K.add(new T.SphereGeometry(H*.05,26,18),red,0,ya*.5,z,g);const c=K.cyl(R1,R1,1,red,0,0,0,g,16);c.geometry.translate(0,.5,0);c.position.set(0,ya*.5,z);
  g.y=y;g.set=d=>{c.scale.y=Math.max(.05,y(d)-ya*.5)};g.set(hi);return g};
// 손등이 보이는 손. 손가락은 -x 쪽, 소매는 +x 쪽 화면 밖으로 이어진다. grip=1 이면 고리를 감아쥔다
const HAND=(K,p,grip,col)=>{const {T}=K,g=K.grp(0,0,0,p),sk=K.std(0xf0c090,.7,{emissive:0x9a4a22,emissiveIntensity:.3}),tb=(P,r)=>{K.add(new T.TubeGeometry(new T.CatmullRomCurve3(P.map(q=>new T.Vector3(...q))),22,r,14),sk,0,0,0,g);for(const e of[P[0],P[P.length-1]])K.add(new T.SphereGeometry(r,16,12),sk,...e,g)};
  K.rbox(2.7,2.7,1.05,.48,sk,0,-1.35,0,g);const F=[[1.0,.40,1.5],[.34,.43,1.75],[-.36,.42,1.65],[-1.0,.36,1.3]];
  F.forEach(([y,r,l])=>{K.add(new T.SphereGeometry(r*1.16,16,12),sk,-1.05,y,.18,g);tb(grip?[[-.9,y,.1],[-1.0-l*.6,y*1.02,.22],[-1.0-l,y*1.02,-.35],[-.8-l*.8,y*1.02,-1.0]]:[[-.9,y,.05],[-1.0-l*.6,y*1.12,.02],[-1.0-l*1.25,y*1.22,-.12]],r)});
  tb(grip?[[.5,1.0,.05],[-.3,1.85,.2],[-1.35,2.0,-.05]]:[[.5,1.0,0],[0,2.0,.05],[-.75,2.75,-.05]],.46);
  const w=K.cyl(.98,.9,1.7,sk,0,0,0,g,24);w.geometry.translate(0,-.85,0);w.rotation.z=Math.PI/2;w.position.set(1.9,0,0);w.scale.z=.75;const cf=K.cyl(1.4,1.4,.75,K.std(0xfff4de,.95,{emissive:0x8a7a60,emissiveIntensity:.35}),0,0,0,g,28);cf.rotation.z=Math.PI/2;cf.position.set(3.05,0,0);const sv=K.cyl(2.3,1.45,34,K.std(col,.95,{emissive:col,emissiveIntensity:.25}),0,0,0,g,28);sv.rotation.z=Math.PI/2;sv.position.set(20,0,0);g.sk=sk;return g};
export default function(K,L,X,DUR){const {T,R,S,C}=K;
  const st=K.stage('village',{sky:[[0,'night']],open:40,ext:26,near:300});
  S.traverse(o=>{if(!o.isMesh)return;const y=o.geometry.type;if(y=='ExtrudeGeometry'||y=='IcosahedronGeometry')o.material.color.set(0xeaf1f8);else if(o.isInstancedMesh&&y=='BoxGeometry')o.visible=false});
  K.ground(2600,['#c3d2e6','#e8f0fa','#d2deee'],70,'#dbe6f3').position.y=.3;
  // 대문: 널문 두 짝, 쇠 장식, 눈 덮인 기와지붕, 양옆 돌담
  const wd=K.tex(512,512,(x,w,h)=>{x.fillStyle='#8a5530';x.fillRect(0,0,w,h);for(let i=0;i<5;i++){x.fillStyle=['#935c35','#855029','#986139','#7f4c28','#8f5832'][i];x.fillRect(i*w/5+3,0,w/5-6,h);x.fillStyle='#4a2a14';x.fillRect(i*w/5-3,0,6,h)}for(let i=0;i<70;i++){x.strokeStyle=i%2?'rgba(60,30,10,.35)':'rgba(255,210,150,.16)';x.lineWidth=2;x.beginPath();const a=R()*w,b=R()*h;x.moveTo(a,b);x.bezierCurveTo(a+5,b+60,a-5,b+120,a+3,b+200);x.stroke()}}),wm=new T.MeshStandardMaterial({map:wd,roughness:.85,emissive:0xffffff,emissiveMap:wd,emissiveIntensity:.16}),irn=K.std(0x39414f,.35,{metalness:.55,emissive:0x1c2636,emissiveIntensity:.6}),bm=K.std(0x5a3218,.8,{emissive:0x5a3218,emissiveIntensity:.15}),snw=K.std(0xf4f8ff,.9,{emissive:0x7f9ccc,emissiveIntensity:.35});
  const D=[-1,1].map(s=>{const g=K.grp(s*9.2,.3,0);const m=K.add(new T.BoxGeometry(9.1,13,.6),wm,-s*4.6,6.5,-.3,g);for(const y of[1.6,11.4])for(let i=0;i<6;i++)K.add(new T.SphereGeometry(.24,14,10),irn,-s*(1.1+i*1.4),y,.05,g);return g});
  for(const s of[-1,1])K.box(1.3,14.2,1.4,bm,s*9.9,.3,-.2);K.box(22,1.4,1.6,bm,0,13.6,-.2);const rf=K.box(27,.9,6.4,K.std(0x39465c,.8),0,15.2,-.4);K.inst(new T.CylinderGeometry(.42,.42,6.6,12).rotateX(1.57),K.std(0x46556e,.8),27,(o,c,i)=>o.position.set(-13+i,15.4,-.4));K.rbox(27.4,1.1,6,.5,snw,0,16.2,-.6);
  for(const s of[-1,1]){K.inst(new T.DodecahedronGeometry(1,0),K.std(0x8a8f9c,.95,{flatShading:true,emissive:0x2c3a58,emissiveIntensity:.4}),84,(o,c,i)=>{o.position.set(s*(11.6+(i%14)*1.75),.9+(i/14|0)*1.35,-.4+R()*.3);o.scale.set(1.05,.8,.9);o.rotation.set(R()*6,R()*6,R()*6);const v=.8+R()*.35;c.setRGB(v,v,v)});K.rbox(26,1,2.6,.45,snw,s*23.6,8.4,-.4)}
  // 도깨비 얼굴 같은 문고리
  const RX=2.6,RY=6.9,rg=K.grp(RX,RY,.1),pl=K.cyl(1.25,1.35,.3,irn,0,0,0,rg,30);pl.rotation.x=Math.PI/2;for(let i=0;i<10;i++){const a=i*.628;K.add(new T.SphereGeometry(.12,10,8),irn,Math.cos(a)*1.05,Math.sin(a)*1.05,.32,rg)}K.add(new T.SphereGeometry(.42,18,14),irn,0,0,.42,rg);
  const rm=K.std(0x39414f,.3,{metalness:.55,emissive:0x1c2636,emissiveIntensity:.6}),hoop=K.grp(0,-.1,.62,rg);K.add(new T.TorusGeometry(1.55,.27,16,48),rm,0,-1.5,0,hoop);const ey=K.grp(0,.62,.42,rg);for(const s of[-1,1]){K.add(new T.SphereGeometry(.36,18,14),K.std(0xffffff,.4,{emissive:0xffffff,emissiveIntensity:.4}),s*.46,0,0,ey);K.add(new T.SphereGeometry(.17,12,10),K.std(0x14181f,.4),s*.46,0,.26,ey).q=s}
  // 손 둘
  const hg=HAND(K,S,1,0xd8452f),hf=HAND(K,S,0,0xd8452f),hl=HAND(K,S,1,0x2f7ac0);hl.scale.x=-1;const warm=new T.Color(0xf0a070),cold=new T.Color(0xd9d2dc),pale=new T.Color(0xf0c090);
  // 물방울, 얼음꽃
  const wt=new T.MeshStandardMaterial({color:0x8fd0ff,roughness:.05,metalness:.1,transparent:true,opacity:.85,emissive:0x3f9ae0,emissiveIntensity:.5}),ND=16,drop=K.inst(new T.SphereGeometry(.17,12,9),wt,ND,()=>{}),dp=[...Array(ND)].map((_,i)=>[(i%4)*.66-1.1+(R()-.5)*.62,(i>>2)*.64-1.0+(R()-.5)*.6,.52,.5+R()*.85]),ob=new T.Object3D();
  const im=K.std(0xe2f4ff,.08,{emissive:0x7cc6f6,emissiveIntensity:.75,flatShading:true}),NI=54,ice=K.inst(new T.OctahedronGeometry(1,0),im,NI,()=>{}),ip=[...Array(NI)].map((_,i)=>{const a=Math.PI+(R()-.5)*2.2,u=R();return i<30?[-1.55*Math.cos(a)*0-1.55+Math.cos(R()*6.28)*.55,-1.6+(R()-.5)*2.6,.5+R()*.5,.2+R()*.26,R()*6,R()*6,u]:[-1.6-u*2.4,-1.6+(R()-.5)*2.5,.75+R()*.35,.13+R()*.17,R()*6,R()*6,u]});
  // 온기 알갱이
  const NH=70,hm=new T.MeshBasicMaterial({color:0xffa02a}),h1=K.inst(new T.SphereGeometry(.16,10,8),hm,NH,()=>{}),h2=K.inst(new T.SphereGeometry(.16,10,8),hm,8,()=>{}),hp=[...Array(NH)].map(()=>[R(),R()*6.28,R(),(R()-.5)*2.2]);
  const pf=K.clouds(12,1,0,0,1,1),t1=THERMO(K,S,{H:6.6,W:2.4,lo:-20,hi:10,frame:0x5a6a80}),t2=THERMO(K,S,{H:6.6,W:2.4,lo:-20,hi:10,frame:0xa8652f}),sg=[['쇠',RX-4.9,'#39465c'],['나무',RX+7.0,'#8a4a1c']].map(([s,x,b])=>{const q=K.sign(s,1.9,1.15,b,'#fff',200);q.position.set(x,6.9,1.6);S.add(q);return q}),plank=K.box(9.4,.22,.3,K.std(0xffc93a,.4,{emissive:0xb07a10,emissiveIntensity:.8}),0,0,0);
  const lt=new T.PointLight(0xffb45e,130,34,1.6);lt.position.set(-7.2,11.2,4.4);S.add(lt);{const g=K.grp(-7.6,9.4,2.2);K.cyl(.75,.75,1.8,K.std(0xffe2a6,.8,{emissive:0xffb040,emissiveIntensity:1.1}),0,0,0,g,20);K.cyl(.85,.85,.18,0x5a3218,0,1.8,0,g,20);K.cyl(.85,.85,.18,0x5a3218,0,-.15,0,g,20);K.box(.08,2.4,.08,0x3a2412,0,1.9,0,g);K.glow(0xffb45e,6,0,.9,.4,g,.5)}
  const mn=K.add(new T.SphereGeometry(20,30,20),new T.MeshBasicMaterial({color:0xfff6da,fog:false}),-120,150,-320);mn.castShadow=false;K.glow(0xdfe8ff,130,-120,150,-315,S,.6);
  const snow=K.fall(240,[44,28,22],new T.SphereGeometry(.07,5,4),new T.MeshBasicMaterial({color:0xffffff})),hot=new T.Color(0xff7a1a),irc=new T.Color(0x39414f);
  const A=X(3)+3.3,G1=L(0)+2.9,off=L(1)+3.0;
  const cam=[[0,-6,8.6,19,-1,7.6,0],[L(0)+2.2,1.2,6.6,14.2,2.4,5.9,0],[X(0)-.3,3.4,6.0,11.6,3.4,5.6,0],[L(1)+1.6,.6,6.3,11.8,3.2,5.5,0],[X(1),1.8,6.6,13.4,3.6,5.7,0],[L(2)+1.4,5.0,7.0,14.4,5.0,5.9,0],[X(2),4.2,7.0,15,4.6,5.9,0],[L(3)+2.4,1.6,7.0,17.4,2.6,6.2,0],[X(3),3.4,7.4,16.6,2.7,6.3,0],[A,1.8,7.4,15.8,2.7,6.3,0],[X(4)-.2,3.8,6.9,15.0,2.7,6.2,0],[L(5)+1.4,2.6,6.8,17.2,2.0,5.6,0],[X(5)-.2,1.0,6.9,16.4,2.0,5.6,0],[L(6)+1.4,.6,5.6,9.2,1.4,4.6,0],[X(6),2.8,5.5,8.6,1.6,4.6,0],[L(7)+1.0,2.6,6.4,10.8,2.6,5.0,0],[DUR,1.6,6.2,10.0,2.6,5.0,0]];
  const puts=(q,n,f)=>{for(let i=0;i<n;i++){ob.rotation.set(0,0,0);ob.scale.setScalar(1);f(i);ob.updateMatrix();q.setMatrixAt(i,ob.matrix)}q.instanceMatrix.needsUpdate=true};
  return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),44);st.up(t);K.hud('','',0);K.note('',0);snow(t,.09,c[3],-2,c[2]-18,1);
    // 오른손이 문고리를 잡고 쩍 붙는다. 입김에 떨어진다
    const stk=t>G1&&t<off?1:0,pull=stk*Math.max(0,Math.sin((t-G1)*5.2))*sm(G1+.5,G1+1,t)*(1-sm(L(1)-.3,L(1)+.2,t)),in1=sm(L(0)+.2,G1,t),o1=sm(off,off+1.0,t);
    hg.visible=t<L(2)+.4;const gx=RX+3.55+pull*.35,gy=RY-1.7;hg.position.set(gx+(1-in1)*13+o1*2.4,gy-(1-in1)*2+o1*.5,1.25+pull*.55+o1*1.6+(1-in1)*1.2);hg.rotation.set(0,-.24,-.13-pull*.05+.03*Math.sin(t*22)*stk*(1-sm(L(1),L(1)+.4,t)));
    hoop.rotation.set(-pull*.22,0,pull*.07+.05*Math.sin(t*6)*(1-sm(off,off+2,t))*sm(off,off+.1,t));D.forEach((d,i)=>d.rotation.y=(i?-1:1)*.022*pull*(1+Math.sin(t*50)*.5));rg.position.z=.1+pull*.1;
    // 나무 문짝은 척 짚고 훌쩍 뗀다
    const s=L(2)+.1,ph=(t-s)/.95,pat=t>s?Math.abs(Math.cos(Math.PI*ph)):1,in2=back(s,s+.5,t)*(1-sm(X(2)+.1,X(2)+.8,t));
    // 온기 장면: 왼손은 쇠, 오른손은 나무
    const f5=sm(L(5)-.7,L(5)+.3,t),e5=sm(X(5)-.1,X(5)+.9,t),sk=sm(L(5)+.9,L(5)+2.6,t),e7=sm(L(7)-.5,L(7)+.1,t);
    hf.visible=t>s&&t<X(2)+1||t>L(5)-.8&&t<X(5)+1;if(t<L(4)){hf.position.set(RX+5.5+(1-clamp(in2))*12,RY-1.2,.62+pat*1.5);hf.rotation.set(0,-.2,-.16+pat*.05);hf.sk.color.copy(pale)}else{hf.position.set(RX+5.6+(1-f5)*13+e5*14,RY-1.2,.64);hf.rotation.set(0,-.2,-.16);hf.sk.color.copy(warm)}
    hl.visible=t>L(5)-.8&&t<L(7)+.2;hl.position.set(RX-3.55-(1-f5)*13-e7*13,RY-1.7,1.25);hl.rotation.set(0,.24,.13);hl.sk.color.copy(warm).lerp(cold,sk);hl.sk.emissive.setHex(0x9a4a22).lerp(cold,sk*.2);
    // 온기가 옮겨 간다
    const fl=sm(L(5)+.5,L(5)+.9,t)*(1-sm(X(5)-.3,X(5)+.3,t));h1.visible=h2.visible=fl>.01;const spd=mix(1.15,.55,sm(L(5)+4,X(5),t));puts(h1,NH,i=>{const q=hp[i],k=(q[0]+t*spd*(.7+.5*q[2]))%1,a=Math.PI+q[3]*(1-k)*.4+k*(q[3]>0?1:-1)*2.6,rr=k>.45?(k-.45)/.55:0,x0=RX-3.6+(k/.45)*2.05,y0=RY-1.7+q[3]*.8;ob.position.set(k<.45?x0:RX+Math.cos(Math.PI-(q[3]>0?1:-1)*rr*2.9)*1.55,k<.45?y0:mix(y0,RY-1.6+Math.sin(Math.PI-(q[3]>0?1:-1)*rr*2.9)*1.55,Math.min(1,rr*3)),k<.45?2.0:1.15);ob.scale.setScalar(fl*(1.15-.5*k))});
    puts(h2,8,i=>{const k=(i/8+t*.035)%1;ob.position.set(RX+4.7-i%4*.95,RY-1.6-k*2.4+(i>3?1.5:0),.75);ob.scale.setScalar(fl*.95*Math.sin(Math.PI*k)**.5)});
    const ho=sm(L(5)+.9,L(5)+4.5,t);rm.emissive.setHex(0x1c2636).lerp(hot,ho*.85);rm.emissiveIntensity=mix(.6,.95+.15*Math.sin(t*8),ho);rm.color.copy(irc).lerp(hot,ho*.7);
    // 물이 얼어 풀이 된다
    const wet=(t<off+.2?in1:0)+sm(L(6)-.4,L(6)+.3,t)*(1-sm(L(7)-.6,L(7)-.2,t)),fz=sm(L(6)+1.6,L(6)+3.0,t),m6=t>L(5);drop.visible=wet>.01;const H=m6?hl:hg;H.updateMatrixWorld();puts(drop,ND,i=>{const e=dp[i];ob.position.set(e[0],e[1],e[2]).applyMatrix4(H.matrixWorld);ob.scale.set(1,1.15,.6).multiplyScalar(Math.max(.001,e[3]*wet*(m6?1.15-fz:1)))});
    const ig=t<L(4)?sm(G1,G1+.35,t)*(1-sm(L(1)+1.4,off,t)):sm(L(6)+1.4,L(6)+3.4,t)*(1-sm(L(7)-.8,L(7)-.4,t));ice.visible=ig>.01;puts(ice,NI,i=>{const e=ip[i],sd=t<L(4)?-1:1,k=clamp(ig*1.6-e[6]*.6)*(sd<0?(i%3?0:.75):.8);ob.position.set(RX+sd*e[0],RY+e[1],.7+e[2]);ob.rotation.set(e[4],e[5],0);ob.scale.set(e[3]*k+.0005,e[3]*1.9*k+.0005,e[3]*k+.0005)});
    // 입김
    const bk=sm(L(1)+.1,L(1)+.6,t)*(1-sm(off+.6,off+1.4,t));pf.forEach((m,i)=>{const k=(t*.62+i/12)%1,w=.5+.5*Math.sin(t*4.4);m.visible=bk>.01;m.position.set(mix(-2.6,RX+2.2,k),mix(3.6,RY-1.2,k)+.4*Math.sin(i*2.1),mix(6.2,2.4,k));const z=mix(.9,4.2,k);m.scale.set(z*1.3,z,1);m.material.opacity=bk*.85*Math.sin(Math.PI*k)*(.55+.45*w)});
    // 온도계 둘
    const tk=back(L(3)+.5,L(3)+1.1,t)*(1-sm(X(4)+.1,X(4)+.7,t)),lok=sm(A,A+.35,t);[[t1,RX-2.6,1],[t2,RX+4.6,-1]].forEach(([g,x,q])=>{g.visible=tk>.01;g.scale.setScalar(Math.max(.01,tk));g.position.set(x,3.1,1.5);const w=mix(6,-9,sm(L(3)+1.6,L(3)+5,t))+q*3.4*Math.sin((t-L(3))*2.3)*sm(L(3)+1.6,L(3)+2.4,t);g.set(mix(w,-12,lok))});
    const pk=back(A+.35,A+.8,t)*(1-sm(X(4)+.1,X(4)+.5,t));plank.visible=pk>.01;plank.scale.x=Math.max(.01,pk);plank.position.set(RX+1,3.1+t1.y(-12),2.05);
    sg.forEach((q,i)=>{const k=back(L(3)+1.0+i*.4,L(3)+1.5+i*.4,t)*(1-sm(X(4)+.1,X(4)+.6,t));q.visible=k>.01;q.scale.setScalar(Math.max(.01,k))});
    // 욕심쟁이 얼굴
    const fk=back(L(7)+.1,L(7)+.6,t);ey.visible=fk>.01;ey.scale.setScalar(Math.max(.01,fk));ey.position.y=.62;const jp=sm(L(7)+.2,L(7)+.5,t);hoop.scale.set(1+.10*jp*Math.sin(t*9),1+.16*jp*Math.abs(Math.sin(t*9)),1);rg.rotation.z=.09*jp*Math.sin(t*5);
    K.ask(['쇠','나무','똑같다'],sm(X(3)-2.6,X(3)-1.9,t)*(1-sm(X(4)-.7,X(4)-.2,t)),t>A+.4?2:-1);K.timer(1-(t-X(3))/3.2,t>X(3)?1:0)}}
export const cues=(L,X,DUR)=>{const A=X(3)+3.3,G=L(0)+2.9,o=L(1)+3.0;return[[0,'wind',.08,DUR,260,.6,1],[L(0)+.6,'whoosh',.14,1.4,300,700],[G,'clang',.26],[G+.05,'pop',.22,300],...[0,1,2].map(i=>[G+1.35+i*1.2,'thud',.2,120,.25]),[L(1)+.3,'whoosh',.14,1.1,900,500],[L(1)+1.7,'whoosh',.14,1.1,900,500],[o,'pop',.26,640],...[0,1,2,3].map(i=>[L(2)+.58+i*.95,'thud',.18,170,.15]),[L(3)+.6,'pop',.2,460],[L(3)+.9,'pop',.2,560],...[0,1,2,3,4,5].map(i=>[X(3)+.2+i*.52,'tick',.2]),[A+.4,'bell',.28,784,2],[L(5)+.9,'rise',.16,2.4,220,520],[L(5)+4.6,'drip',.12,700],[L(6)+.2,'drip',.2,1200],[L(6)+1.7,'clang',.14],[L(6)+2.3,'bell',.14,1568,1.2],[L(7)+.15,'pop',.28,360],[L(7)+1.0,'clang',.16],[L(7)+1.7,'clang',.14]]};
