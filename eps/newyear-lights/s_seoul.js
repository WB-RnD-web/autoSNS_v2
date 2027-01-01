import {sm,mix,path,back,clamp} from './lib.js';
export const need={map:true};
export default function(K,L,X,DUR){const {T,R,S,C}=K;
  const RR=100,GOLD=0xffcc55,V=(x,y,z)=>new T.Vector3(x,y,z),col=new T.Color(),o3=new T.Object3D();
  const basic=(c,m={})=>new T.MeshBasicMaterial({color:c,fog:false,...m});
  const add={transparent:true,depthWrite:false,blending:T.AdditiveBlending};
  const T0=L(0)+1.5,T9=X(0)+2.9,T10=L(1)+.7,T12=L(2)+.2,IN=L(2)-.85,OUT=X(2)+3.4;
  // 우주와 어두운 지구
  const space=K.grp(0,0,0);
  const g=K.globe(RR);space.add(g);
  g.traverse(o=>{const m=o.material;if(m&&m.color){o.material=m.clone();o.material.color.multiply(new T.Color(.75,.95,1.2));if(o.material.emissive){o.material.emissive.set(0x46546e);o.material.emissiveMap=o.material.map}}});
  K.add(new T.SphereGeometry(RR*1.025,64,40),basic(0x3a72d8,{...add,side:T.BackSide,opacity:.3}),0,0,0,space);
  K.inst(new T.SphereGeometry(1,5,4),basic(0xdfe8ff),500,o=>{const a=R()*6.283,y=R()*2-1,r=1500,q=Math.sqrt(1-y*y);o.position.set(Math.cos(a)*q*r,y*r,-Math.abs(Math.sin(a)*q*r)-200);o.scale.setScalar(.8+R()*1.8)},space);
  // 새해가 된 곳 [위도,경도,켜지는 때,점 수,퍼짐]
  const P=[[1.9,-157.4,-9,6,1.2],[-44,-176.5,.75,4,.8],
    [-37,175,T0,14,1.2],[-39.3,176,T0+.1,10,1.2],[-41.3,174.8,T0+.15,10,1],[-43.5,172.3,T0+.2,14,1.5],[-45.6,169.5,T0+.3,8,1.2],[-13.8,-173,T0,10,.7,9],[-21.2,-175.2,T0,10,1,10],
    [-17.8,178,T9,16,1.4],[-16.6,179.4,T9+.25,6,.8],[-8.5,179,T9+.9,4,.6],[7,171,T9+1.5,5,1.5],[53,158.6,T9+2.1,8,2],
    [-33.9,151,T10,26,1.5],[-37.8,145,T10+.35,18,1.5],[-35.3,149,T10+.6,8,1],[-42.9,147.3,T10+.9,6,1],[-22.3,166.4,T10+1.6,6,1],[-9.4,160,T10+2.5,6,1.5],
    [-34.9,138.6,L(1)+5.4,10,1.2],[-27.5,153,X(1)+2.4,12,1.4],[13.5,144.8,X(1)+2.9,4,.5],[-16.9,145.8,X(1)+2.7,7,1.2],[-9.4,147,X(1)+3.2,6,1.5],[43.2,132,X(1)+2.5,6,1],[-12.5,130.9,X(1)+3.6,8,1],
    [37.5,127,T12,30,.8],[35.2,129,T12+.15,12,.5],[35.9,128.6,T12+.2,8,.4],[35.2,126.9,T12+.25,8,.4],[36.4,127.4,T12+.2,10,.6],[37.6,128.5,T12+.3,6,.5],[33.4,126.5,T12+.4,6,.3],
    [35.7,139.7,T12+.3,30,1.2],[34.7,135.5,T12+.4,20,.9],[35.1,137,T12+.5,14,.8],[33.6,130.5,T12+.55,10,.8],[34.4,132.7,T12+.6,8,.8],[38.5,140.8,T12+.7,10,1.2],[43,141.5,T12+.8,10,1.2],[26.3,127.8,T12+.9,4,.3]];
  const D=[];P.forEach(([la,lo,on,n,sp])=>{for(let i=0;i<n;i++){const p=g.at(la+(R()-.5)*sp*2,lo+(R()-.5)*sp*2,.5);D.push({p,on:on+(i?R()*.9:0),s:i?.55+R()*.45:1.3,f:R()*6})}});
  const dots=K.inst(new T.SphereGeometry(1,8,6),basic(0xffd66b),D.length,(o,c,i)=>{o.position.set(...D[i].p);o.scale.setScalar(.01);c.setRGB(1,1,1)},g);dots.frustumCulled=false;
  const Z=V(0,0,1);
  const halos=P.map(([la,lo,on,n,sp,gs])=>({on,n,gl:K.glow(GOLD,gs||6+Math.sqrt(n)*2.4,...g.at(la,lo,2.5),g,0),ring:(()=>{const p=g.at(la,lo,1.1),m=K.add(new T.RingGeometry(.86,1,48),basic(GOLD,{...add,side:T.DoubleSide}),...p,g);m.quaternion.setFromUnitVectors(Z,V(...p).normalize());return m})()}));
  // 아메리칸사모아: 까만 점
  const asp=g.at(-14.3,-167.3,.8);const as=K.add(new T.SphereGeometry(1.7,16,10),basic(0x05070d),...asp,g);
  const asr=K.add(new T.RingGeometry(2.1,2.7,32),basic(0xb8c8f0,{side:T.DoubleSide,transparent:true}),...asp,g);asr.quaternion.setFromUnitVectors(Z,V(...asp).normalize());
  // 큰 이름표: 화면에 붙이고 점까지 선으로 잇는다
  const hudG=K.grp(0,0,0),TH=Math.tan(22*Math.PI/180),U=10*TH;
  function tag(text,px,bg,fg,edge){const cw=text.length*74+70,h=px/360*U;
    const map=K.tex(cw,128,(x,w,H)=>{x.clearRect(0,0,w,H);x.fillStyle=bg;x.beginPath();x.roundRect(5,5,w-10,H-10,40);x.fill();x.lineWidth=8;x.strokeStyle=edge;x.stroke();x.fillStyle=fg;x.font='800 76px P';x.textAlign='center';x.textBaseline='middle';x.fillText(text,w/2,H/2+4)});
    const top={transparent:true,depthTest:false,depthWrite:false};
    const ln=K.add(new T.PlaneGeometry(1,1),basic(edge,top),0,0,-10,hudG),pt=K.add(new T.CircleGeometry(.05,16),basic(edge,top),0,0,-10,hudG),bd=K.add(new T.PlaneGeometry(h*cw/128,h),basic(0xffffff,{...top,map}),0,0,-10,hudG);
    ln.renderOrder=20;pt.renderOrder=21;bd.renderOrder=22;
    return(la,lo,dx,dy,a)=>{ln.visible=pt.visible=bd.visible=a>.01;if(a<=.01)return;
      const p=g.localToWorld(V(...g.at(la,lo,1))).project(C),ax=p.x*U*16/9,ay=p.y*U,bx=clamp(p.x+dx,-.68,.62)*U*16/9,by=clamp(p.y+dy,-.4,.83)*U;
      pt.position.set(ax,ay,-10);bd.position.set(bx,by,-10);bd.scale.setScalar(.8+.2*a);
      ln.position.set((ax+bx)/2,(ay+by)/2,-10);ln.scale.set(Math.hypot(bx-ax,by-ay),.04,1);ln.rotation.z=Math.atan2(by-ay,bx-ax);
      ln.material.opacity=pt.material.opacity=bd.material.opacity=a}}
  const tNZ=tag('뉴질랜드',68,'#ffd45a','#14264a','#fff3c8'),tSam=tag('사모아',68,'#ffd45a','#14264a','#fff3c8'),tTon=tag('통가',48,'#ffe9a8','#14264a','#fff3c8'),tAs=tag('아메리칸사모아는 아직',52,'#111a30','#dfe7ff','#9fb4e8');
  // 불꽃
  function fire(parent,list,size){const N=56,dir=[...Array(N)].map(()=>{const a=R()*6.283,y=R()*2-1,q=Math.sqrt(1-y*y),r=.7+R()*.3;return[Math.cos(a)*q*r,y*r,Math.sin(a)*q*r]});
    const q=K.inst(new T.SphereGeometry(1,6,4),basic(0xffffff),N*list.length,(o,c)=>{o.scale.setScalar(.001);c.setRGB(1,1,1)},parent);q.frustumCulled=false;
    const gl=list.map(b=>K.glow(b[4],size*2.2,b[1],b[2],b[3],parent,0));
    return t=>{list.forEach(([on,x,y,z,c],j)=>{const a=t-on,live=a>0&&a<2.2,r=size*(1-Math.exp(-3.2*a));gl[j].material.opacity=live?.8*Math.max(0,1-a*1.5):0;
      for(let i=0;i<N;i++){const d=dir[i],k=live?size*.05*(1-a/2.2):.001;o3.position.set(x+d[0]*r,y+d[1]*r-size*.14*a*a,z+d[2]*r);o3.scale.setScalar(k);o3.updateMatrix();q.setMatrixAt(j*N+i,o3.matrix);col.set(i%5?c:0xffffff);q.setColorAt(j*N+i,col)}});
      q.instanceMatrix.needsUpdate=true;q.instanceColor.needsUpdate=true}}
  // 시드니 항구 (지구 위에 톡 솟는다)
  const syd=K.grp(0,0,0,space);const white=K.std(0xfff6e4,.5,{emissive:0x9a8660,emissiveIntensity:.7});
  K.box(17,.8,4,K.std(0x8a7358,.8,{emissive:0x3a2c18}),0,-1,0,syd);
  K.cyl(11,9,1,K.std(0x2f78c8,.4,{emissive:0x154070}),0,-2,0,syd,40).scale.z=.5;
  [[-6,3.6],[-4,4.8],[-1.8,3.8],[.2,2.6]].forEach(([x,h])=>{const m=K.add(new T.SphereGeometry(h,20,12,0,Math.PI*.62,0,Math.PI/2),white,x,-.2,0,syd);m.material.side=T.DoubleSide;m.scale.set(.6,1,.5);m.rotation.z=-.3});
  const arch=K.add(new T.TorusGeometry(4.2,.3,8,32,Math.PI),K.std(0xc9d2e0,.5,{emissive:0x55607a}),5,-.3,0,syd);arch.scale.y=.85;
  K.box(9.6,.3,1,0x9aa6bc,5,.8,0,syd);for(let i=-3;i<=3;i++)K.box(.15,Math.max(.2,Math.sqrt(17-i*i*1.6)*.85-1),.15,0xc9d2e0,5+i,.9,0,syd);
  const sydF=fire(syd,[0,1,2,3,4,5,6,7].map(i=>[T10+.3+i*.55,[-6,5,0,-3,7,-7,3,0][i],[9,11,14,8,9,12,8,13][i],1,[0xff6a8a,0xffd45a,0x6fd0ff,0x9dff8a][i%4]]),7);
  // 서울
  const city=K.grp(0,0,0);
  K.cyl(900,900,1,0x141c2e,0,-1.05,0,city,48);
  K.box(700,.1,46,K.std(0x1b3560,.25,{metalness:.5,emissive:0x0a1830}),0,0,48,city);
  const wall=K.std(0x46547a,.85,{emissive:0x1a2340,emissiveIntensity:.8});
  const A=[[-66,6,13],[-43,-4,15],[-19,8,12],[6,-2,16],[31,7,13],[56,-3,15],[80,6,11]],W=[];
  A.forEach(([x,z,fl],b)=>{const h=fl*3.1+2;K.box(18,h,9,wall,x,0,z,city);K.box(7,2.4,5,wall,x,h,z,city);
    for(let f=0;f<fl;f++)for(let i=0;i<5;i++)W.push({x:x-6.4+i*3.2,y:2+f*3.1,z:z+4.6,on:T12+.1+f*.17+b*.07+R()*.15,c:R()<.75?0xffd27a:0xfff0d0})});
  const wins=K.inst(new T.BoxGeometry(2.2,1.7,.15),basic(0xffffff),W.length,(o,c,i)=>{o.position.set(W[i].x,W[i].y,W[i].z);c.setRGB(.06,.09,.16)},city);
  const low=[];for(let i=0;i<150;i++)low.push([(R()-.5)*460,-30-R()*150,7+R()*16]);
  K.inst(new T.BoxGeometry(1,1,1),wall,150,(o,c,i)=>{const [x,z,h]=low[i];o.position.set(x,h/2-1,z);o.scale.set(8,h,8);c.setRGB(1,1,1)},city);
  const lw=K.inst(new T.BoxGeometry(1.4,1,.2),basic(0xffffff),600,(o,c,i)=>{const [x,z,h]=low[i%150];o.position.set(x-2.4+(i%4)*1.6,h-2-((i/150|0)%3)*2.2,z+4.1);c.setRGB(.2,.2,.3)},city);
  K.cyl(9,40,20,K.std(0x1d3a34,.9,{emissive:0x0a1a18}),-52,-1,-62,city,24);
  const ns=K.tower('namsan',{x:-52,z:-62,k:.27});city.add(ns);ns.position.y=17;
  const lt=K.tower('lotte',{x:48,z:-55,k:.16});city.add(lt);
  const nsG=K.glow(0x8fe0ff,26,-52,70,-60,city,0),ltG=K.glow(0xffe2a0,30,48,82,-52,city,0);
  K.glow(0x9ab8ff,40,-52,40,-75,city,.35);K.glow(0x9ab8ff,50,48,45,-70,city,.35);
  const moon=K.glow(0x6f8fd8,150,10,60,-200,city,.5);
  const seoulF=fire(city,[...Array(16)].map((_,i)=>[T12+.35+i*.34,[-20,28,-55,8,62,-35,42,0][i%8],[66,58,54,76,62,70,50,60][i%8],-12+(i%3)*8,[0xff6a8a,0xffd45a,0x6fd0ff,0x9dff8a,0xd59bff][i%5]]),15);
  // 마지막: 우리나라와 일본 위 작은 불꽃
  const endW=K.grp(0,0,0,space);
  const endF=fire(endW,[...Array(10)].map((_,i)=>[OUT+.4+i*.45,[-9,11,-3,18,4][i%5],[24,17,29,26,13][i%5],112,[0xff6a8a,0xffd45a,0x6fd0ff][i%3]]),5);
  // 한국 시계
  const ck=K.grp(0,0,0),inner=K.grp(0,0,0,ck);
  K.add(new T.CircleGeometry(2.2,48),basic(0x14264a),0,0,0,inner);
  K.add(new T.TorusGeometry(2.2,.16,10,64),basic(0xf0c25a),0,0,0,inner);
  for(let i=0;i<12;i++){const a=i*Math.PI/6,m=K.add(new T.PlaneGeometry(i?.09:.22,i%3?.22:.42),basic(0xffffff),Math.sin(a)*1.75,Math.cos(a)*1.75,.02,inner);m.rotation.z=-a}
  const hand=(w,l,c,z)=>{const h=K.grp(0,0,z,inner);K.add(new T.PlaneGeometry(w,l),basic(c),0,l/2-.2,0,h);return h};
  const hh=hand(.26,1.25,0xffffff,.05),mh=hand(.14,1.9,0xffd45a,.08);
  K.add(new T.CircleGeometry(.2,16),basic(0xf0c25a),0,0,.1,inner);
  const ckG=K.glow(GOLD,8,0,0,-.3,inner,0);
  const veil=K.grp(0,0,0),vg=K.glow(0x7d9ce0,22,0,0,0,veil,0);
  const HR=[[0,19.13],[.75,19.25],[T0,20],[X(0)+.5,20.12],[T9,21],[L(1)-.5,21.1],[T10,22],[L(1)+4,22.08],[L(1)+5.4,22.5],[X(1)+2.5,23],[X(1)+3.6,23.5],[IN,23.75],[T12,24],[DUR,24]];
  const hourAt=t=>{let i=0;while(i<HR.length-2&&t>HR[i+1][0])i++;const [a,x]=HR[i],[b,y]=HR[i+1];return mix(x,y,sm(a,b,t))};
  const GP=[[0,-24,188,250,-4],[T0,-27,182,212,-8],[X(0),-26,182,208,-8],[T9+.4,-21,177,186,-7],[L(1)-.4,-26,165,188,-5],[T10+.8,-34,152,157,-3],[X(1)+1,-32,150,155,-3],[X(1)+3.6,2,140,212,-4],[IN,36,128,122,0],[OUT,36,129,130,0],[OUT+2.2,33,133,188,-6],[DUR,29,135,232,-6]];
  const CP=[[IN,0,120,240,0,22,0],[T12,-14,30,150,0,30,0],[X(2),16,34,138,0,35,-5],[X(2)+1.6,22,55,160,0,35,-10],[OUT,0,230,330,0,0,-30]];
  const wp=(la,lo,h=1)=>g.localToWorld(V(...g.at(la,lo,h)));
  const win=(a,b,t)=>sm(a,a+.3,t)*(1-sm(b-.3,b,t));
  return t=>{const inCity=t>=IN&&t<OUT;space.visible=!inCity;city.visible=inCity;
    if(inCity){const c=path(CP,t);K.cam(c.slice(0,3),c.slice(3,6),44);K.env('night','night',0,260,1100,150,0,0,0)}
    else{const q=path(GP,t);g.face(q[0],q[1],0);K.cam([0,0,q[2]],[0,q[3],RR],44);K.env('night','night',0,2000,8000,120,0,0,0)}
    g.updateMatrixWorld(true);
    D.forEach((d,i)=>{const k=back(d.on,d.on+.45,t);o3.position.set(...d.p);o3.scale.setScalar(Math.max(.001,k*d.s*(.85+.25*Math.sin(t*3+d.f))));o3.updateMatrix();dots.setMatrixAt(i,o3.matrix)});dots.instanceMatrix.needsUpdate=true;
    halos.forEach((h,i)=>{const a=t-h.on;h.gl.material.opacity=sm(0,.4,a)*(.55+.1*Math.sin(t*2+i));
      const r=a>0&&a<1.8;h.ring.visible=r;if(r){h.ring.scale.setScalar(1+(3+Math.sqrt(h.n)*1.5)*sm(0,1.8,a));h.ring.material.opacity=1-a/1.8}});
    asr.material.opacity=.5+.4*Math.sin(t*3);asr.visible=t>T0;as.visible=true;
    const sk=back(T10+.1,T10+.8,t)*(1-sm(X(1)+1.2,X(1)+2,t));syd.visible=sk>.01;syd.scale.setScalar(Math.max(.01,sk)*1.1);
    syd.position.copy(wp(-33.9,151,2));syd.position.y+=5;syd.position.z+=3;sydF(t);
    W.forEach((w,i)=>{if(t>w.on){col.set(w.c).multiplyScalar(1+.5*(1-sm(w.on,w.on+.6,t)))}else col.setRGB(.06,.09,.16);wins.setColorAt(i,col)});wins.instanceColor.needsUpdate=true;
    for(let i=0;i<600;i++){const on=T12+.6+((i*37)%600)/600*3.4;if(t>on)col.setRGB(1,.78,.42);else if(i%11==0)col.setRGB(.55,.5,.4);else col.setRGB(.07,.1,.18);lw.setColorAt(i,col)}lw.instanceColor.needsUpdate=true;
    const lit=sm(T12,T12+.6,t);nsG.material.opacity=lit*(.8+.15*Math.sin(t*4));ltG.material.opacity=lit*.8;moon.material.opacity=.45+.3*lit;seoulF(t);endF(t);
    // 시계
    const h=hourAt(t);hh.rotation.z=-(h%12)/12*Math.PI*2;mh.rotation.z=-(h%1)*Math.PI*2;
    const big=win(IN+.2,X(2)+.8,t),pulse=Math.max(0,1-Math.abs(t-T12-.25)*2.5),cs=.25*(1+.3*big+.14*pulse);
    ck.quaternion.copy(C.quaternion);ck.position.set(mix(11,10.4,big)*.25,mix(4.8,4.3,big)*.25,-5).applyQuaternion(C.quaternion).add(C.position);
    inner.scale.setScalar(cs*.82);ckG.material.opacity=.9*pulse+.25*big;
    veil.position.set(0,0,-4).applyQuaternion(C.quaternion).add(C.position);
    const fl=Math.max(0,1-Math.abs(t-IN)/.55,1-Math.abs(t-OUT)/.55);vg.material.opacity=fl;veil.visible=fl>0;
    const m=Math.floor(h*60+.01),hr=Math.floor(m/60),mm=String(m%60).padStart(2,'0');
    K.hud((hr>=24?'밤 12':hr>=21?'밤 '+(hr-12):'저녁 '+(hr-12))+':'+mm,'한국 시각',1);K.note('',0);
    // 이름표는 매번 모두 불러야 지난 것이 남지 않는다
    const lab=(id,s,la,lo,a,up=4)=>{const p=wp(la,lo,3);K.lab(id,s,p.x,p.y+up,p.z,inCity?0:a)};
    C.updateMatrixWorld(true);hudG.position.copy(C.position);hudG.quaternion.copy(C.quaternion);
    const near=(a,b)=>inCity?0:win(a,b,t);
    tNZ(-41,174,-.34,.04,near(T0,X(0)+2.2));
    tSam(-13.8,-173,-.32,.08,near(T0+.1,X(0)+2.5));
    tTon(-21.2,-175.2,-.3,-.04,near(T0+.3,X(0)+.6));
    tAs(-14.3,-167.3,.3,-.4,near(T0+1.4,X(0)+2.5));
    lab('fiji','피지',-17.8,178,win(T9,L(1)-.4,t));
    lab('syd','시드니',-33.9,151,win(T10+.2,X(1)+1.2,t),-5);
    lab('kr','우리나라',37,127,sm(OUT+1,OUT+1.5,t),7);
    lab('jp','일본',35.5,139,sm(OUT+1.4,OUT+1.9,t),-4);
  }}
export const cues=(L,X,DUR)=>{const T0=L(0)+1.5,T9=X(0)+2.9,T10=L(1)+.7,T12=L(2)+.2,OUT=X(2)+3.4;
  return[...[...Array(Math.floor(DUR))].map((_,i)=>[i+.2,'tick',i>T12&&i<T12+6?.05:.1]),
    [.75,'bell',.2,1180,.8],[T0,'bell',.38,392,2.4],[T0+.1,'bell',.16,588,2],
    [T9,'bell',.25,523,1.8],[T9+.9,'pop',.12,620],[T9+1.5,'pop',.12,700],[T9+2.1,'pop',.12,560],
    [T10,'bell',.3,440,2],...[0,1,2,3,4,5].map(i=>[T10+.35+i*.6,'thud',.14,120+i%3*25,.35]),...[0,1,2,3,4,5].map(i=>[T10+.45+i*.6,'pop',.1,800+i%3*140]),
    [L(1)+5.4,'bell',.15,660,1],[X(1)+2.5,'bell',.16,740,1],[X(1)+2.9,'pop',.12,900],[X(1)+3.6,'bell',.14,830,1],
    [L(2)-1.4,'whoosh',.18,1.1,200,1800],[L(2)-.9,'rise',.14,1.1,200,700],
    [T12,'bell',.55,262,4],[T12+.05,'bell',.25,392,3.5],...[...Array(12)].map((_,i)=>[T12+.2+i*.2,'pop',.08,420+i*50]),
    ...[...Array(12)].map((_,i)=>[T12+.4+i*.45,'thud',.16,90+i%4*20,.4]),
    [OUT-.5,'whoosh',.2,1.3,300,1600],[OUT+1,'bell',.18,523,2.5],[OUT+1.4,'bell',.14,659,2.5]]};
