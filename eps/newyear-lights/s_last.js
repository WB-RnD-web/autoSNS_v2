import {sm,mix,path,back,clamp} from './lib.js';
export const need={map:true};
// 한국 시각(1월 1일 몇 시) 시간표
const clockKeys=(L,DUR)=>[[0,.6],[.08,1],[1,14],[6.5,14.1],[12.4,18.4],[L(1)+.5,19],[L(2)-.6,19.6],[L(2)+1.6,20],[L(3),20.2],[L(4)+.9,21],[DUR,21.5]];
const lerp=(K,x,i,o)=>{if(x<=K[0][i])return K[0][o];for(let n=1;n<K.length;n++)if(x<=K[n][i])return mix(K[n-1][o],K[n][o],(x-K[n-1][i])/(K[n][i]-K[n-1][i]||1));return K[K.length-1][o]};

export default function(K,L,X,DUR){const {T,R,S,C}=K;
  const st=K.stage('space',{});
  const RR=100,CK=clockKeys(L,DUR),when=h=>h<=CK[0][1]?-10:lerp(CK,h,1,0);
  const g=K.globe(RR,{});
  const seen=new Set();g.traverse(o=>{const m=o.material;if(m&&m.color&&!seen.has(m)){seen.add(m);m.color.multiplyScalar(.5)}});
  const V=(a)=>new T.Vector3(...a);
  const nor=(la,lo)=>V(g.at(la,lo,0)).normalize();
  const pos=(la,lo,h=0)=>nor(la,lo).multiplyScalar(RR+h);
  const frame=(la,lo)=>{const n=nor(la,lo),no=nor(la+.5,lo).sub(n);no.addScaledVector(n,-no.dot(n)).normalize();const s=no.clone().negate(),e=new T.Vector3().crossVectors(n,s);return{n,s,no,e}};
  const spot=(la,lo,h=.1)=>{const f=frame(la,lo),q=K.grp(0,0,0,S);q.position.copy(f.n).multiplyScalar(RR+h);q.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(f.e,f.n,f.s));return q};
  const add=(o={})=>new T.MeshBasicMaterial({map:K.glowT,transparent:true,depthWrite:false,blending:T.AdditiveBlending,...o});

  // ── 새해가 된 곳: 금빛 점 수천 개
  const near=(la,lo,a,b,d)=>nor(la,lo).angleTo(nor(a,b))<d*Math.PI/180;
  const dots=[];
  const hourAt=(la,lo)=>{lo=((lo+540)%360)-180;
    if(la>18&&la<50&&lo>78&&lo<123)return 1;if(la>7&&la<33&&lo>68&&lo<90)return 3.5;
    if(la>-17&&la<-11&&lo>-175&&lo<-171.3)return -4;if(la>15&&la<26&&lo>-163&&lo<-152)return 19;
    const w=clamp(lo+5*Math.sin(la*.11)+3*Math.sin(la*.29+lo*.07),-179.9,179.9);return clamp(9-Math.round(w/15),-4,21)};
  const push=(la,lo,size,br)=>{const h=hourAt(la,lo);dots.push({la,lo,size,br,t0:when(h+(h>-1&&h<19?(R()-.5)*.7:0))+R()*.25,ph:R()*6.28,isl:near(la,lo,-13,-171,11)||near(la,lo,0,-177,9)})};
  for(let i=0;i<2800;i++){const la=Math.asin(1-2*(i+.5)/2800)*180/Math.PI+(R()-.5)*5,lo=((i*137.508)%360)-180+(R()-.5)*8;push(la,lo,8+R()*8,.17)}
  [[39.9,116],[31,121],[23,113],[37.5,127],[35.7,139.7],[13.7,100.5],[1.3,104],[-6,107],[28.6,77],[19,73],[25,67],[35.7,51.4],[24.7,46.7],[55.7,37.6],[41,29],[30,31],[-1.3,36.8],[-26,28],[6.5,3.4],[52,13],[48.8,2.3],[41.9,12.5],[40.4,-3.7],[51.5,-.1],[-23.5,-46.6],[-34.6,-58.4],[4.6,-74],[-12,-77],[40.7,-74],[25.8,-80],[43.7,-79],[41.9,-87.6],[19.4,-99],[39.7,-105],[34,-118],[37.8,-122],[49,-123],[61,-150],[-33.9,151],[-36.8,174.7]]
    .forEach(c=>{for(let i=0;i<26;i++)push(c[0]+(R()-.5)*(R()*13),c[1]+(R()-.5)*(R()*17),1.2+R()*1.8,.95)});
  const dm=new T.InstancedMesh(new T.PlaneGeometry(1,1),add(),dots.length);dm.frustumCulled=false;S.add(dm);
  const o=new T.Object3D(),col=new T.Color(),Z=new T.Vector3(0,0,1);
  dots.forEach((d,i)=>{d.n=nor(d.la,d.lo);d.p=d.n.clone().multiplyScalar(RR+.3+(i%7)*.02);d.q=new T.Quaternion().setFromUnitVectors(Z,d.n);dm.setColorAt(i,col.setRGB(0,0,0))});
  const veil=new T.Mesh(new T.SphereGeometry(RR+.45,96,64),new T.MeshBasicMaterial({color:0xffb640,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false}));S.add(veil);

  // ── 불꽃
  const fw=(q,list)=>{const N=48,m=new T.InstancedMesh(new T.PlaneGeometry(1,1),add(),list.length*N);m.frustumCulled=false;q.add(m);
    for(let i=0;i<list.length*N;i++)m.setColorAt(i,col.setRGB(0,0,0));
    return t=>{const iq=q.quaternion.clone().invert().multiply(C.quaternion);
      list.forEach((b,j)=>{const [t0,x,y,z,c,s]=b,a=t-t0;for(let i=0;i<N;i++){const k=j*N+i,yy=1-2*(i+.5)/N,r=Math.sqrt(1-yy*yy),an=i*2.4,e=(1-Math.exp(-a*3))*s*(i%3?1:.6);
        let f=0;o.quaternion.copy(iq);
        if(a>=0&&a<1.9){o.position.set(x+Math.cos(an)*r*e,y+yy*e-a*a*.7,z+Math.sin(an)*r*e);f=(1-a/1.9)*(.8+.3*Math.sin(t*20+i));o.scale.setScalar(s*.2)}
        else if(a<0&&a>-.6&&i<6){const u=1+(a-i*.04)/.6;o.position.set(x,y*clamp(u,0,1),z);f=.8;o.scale.setScalar(s*.13)}
        else{o.position.set(0,0,0);o.scale.setScalar(.001)}
        o.updateMatrix();m.setMatrixAt(k,o.matrix);m.setColorAt(k,col.set(c).multiplyScalar(f*1.5))}});
      m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}};

  // ── 뉴욕 빌딩 숲
  const ny=spot(40.7,-74);
  const winT=K.tex(64,128,(x,w,h)=>{x.fillStyle='#27365a';x.fillRect(0,0,w,h);for(let j=0;j<15;j++)for(let i=0;i<5;i++){x.fillStyle=R()<.6?['#ffd98a','#fff1cf','#bfe0ff'][(R()*3)|0]:'#16203a';x.fillRect(4+i*12,4+j*8,8,5)}});
  const bg=new T.BoxGeometry(1,1,1);bg.translate(0,.5,0);
  const blds=[...Array(90)].map((_,i)=>{const x=(i%15-7)*2.3+(R()-.5),z=((i/15|0)-3)*2.6+(R()-.5);return{x,z,w:1.2+R()*.7,h:2+R()*5+7*Math.max(0,1-Math.abs(x)/12)*R()}});
  const bm=new T.InstancedMesh(bg,new T.MeshBasicMaterial({map:winT}),blds.length);bm.frustumCulled=false;ny.add(bm);
  K.box(1.3,15,1.3,new T.MeshBasicMaterial({map:winT}),0,0,-2,ny);K.cyl(.05,.25,4,new T.MeshBasicMaterial({color:0xffe2a0}),0,15,-2,ny,8);
  const nyf=fw(ny,[...Array(12)].map((_,i)=>[1.3+i*.75,((i*7)%11-5)*2.8,13+(i*5)%7,-4+(i%3)*2,[0xff5a6a,0xffd45a,0x5ac8ff,0x8aff8a,0xff8ae0][i%5],4.6]));

  // ── 섬
  const trunk=K.std(0x8a6238,.9,{emissive:0x3a2410,emissiveIntensity:.5});
  const island=(la,lo,dim)=>{const q=spot(la,lo,.15);
    const sand=K.std(0xe8cf94,.9,{emissive:0x8a6a30}),green=K.std(0x3f9a4c,.9,{emissive:0x1d5a2a}),win=new T.MeshBasicMaterial({color:0x10151f});
    K.cyl(5.2,5.8,.6,sand,0,0,0,q,28).scale.z=.7;
    const h=K.add(new T.SphereGeometry(3.6,20,12,0,6.29,0,1.57),green,0,.5,-.3,q);h.scale.set(1,.7,.65);
    const palms=[[-4,1.2],[-2.6,2.4],[3.7,1.6],[4.4,-.4],[-.3,-1.4],[1.8,-.9]].map((p,i)=>{const w=K.grp(p[0],p[1]<0?2:.5,p[1],q);K.cyl(.12,.22,2.2,trunk,0,0,0,w,7);for(let j=0;j<6;j++){const a=K.grp(0,2.2,0,w);a.rotation.y=j*1.047;const c=K.add(new T.ConeGeometry(.34,1.8,4),green,.75,-.1,0,a);c.rotation.z=-1.85;c.scale.z=.3}return w});
    const gl=[];[[-1.6,2.6],[.4,2.9],[2.2,2.5]].forEach(p=>{K.box(1,.8,.8,K.std(0xf1e6d2,.8,{emissive:0x4a4438}),p[0],.6,p[1],q);const r=K.add(new T.ConeGeometry(.85,.7,4),K.std(0xc4503a,.8,{emissive:0x501a10}),p[0],1.75,p[1],q);r.rotation.y=.785;K.box(.4,.35,.05,win,p[0],.8,p[1]+.42,q);gl.push(K.glow(0xffc96a,2.6,p[0],1,p[1]+.7,q,0))});
    const halo=new T.Mesh(new T.PlaneGeometry(19,15),add({color:0xffb642,opacity:0}));halo.rotation.x=-Math.PI/2;halo.position.y=.1;q.add(halo);
    return{q,set(t,k){sand.emissiveIntensity=mix(.12,.65,k);green.emissiveIntensity=mix(.25,.9,k);win.color.setRGB(mix(.02,1,k),mix(.03,.78,k),mix(.07,.35,k));gl.forEach((s,i)=>s.material.opacity=k*(.8+.15*Math.sin(t*3+i)));halo.material.opacity=.75*k;palms.forEach((p,i)=>p.rotation.z=.07*Math.sin(t*1.5+i*1.3))}}};
  const samoa=island(-13.5,-176,false),amer=island(-14.5,-167,true);
  const f1=fw(samoa.q,[...Array(5)].map((_,i)=>[L(2)+2.4+i*1.35,(i%3-1)*3,7+(i%2)*2,-1,[0x5ac8ff,0xffd45a][i%2],4]));
  const f2=fw(amer.q,[...Array(7)].map((_,i)=>[L(2)+1.8+i*.8,(i%3-1)*2.8,7+(i*2)%4,-1,[0xff5a6a,0xffd45a,0x8aff8a][i%3],4.4]));
  // 날짜 금
  const dl=[[14,-180],[4,-168],[-6,-170],[-14,-171.6],[-22,-171],[-32,-178],[-45,-180]].map(p=>pos(p[0],p[1],.7));
  const line=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(dl),160,.16,6),new T.MeshBasicMaterial({color:0x9ff0ff,transparent:true,opacity:.8}));S.add(line);

  // ── 하와이
  const hs=K.std(0xe8cf94,.9,{emissive:0x8a6a30,emissiveIntensity:.6}),hgr=K.std(0x4fae5c,.9,{emissive:0x2f7a3a,emissiveIntensity:.8});
  const hw=[[25,-165,2.1],[22.8,-160.8,2.6],[20.2,-156.6,2.5],[16.6,-151.6,4.1]].map(p=>{const q=spot(p[0],p[1],.1),s=p[2];K.cyl(s*1.15,s*1.3,.5,hs,0,0,0,q,20);K.cyl(s*.2,s*.95,s*.9,hgr,0,.4,0,q,14);K.cyl(s*.1,s*.45,s*.6,hgr,s*.55,.4,s*.3,q,10);return K.glow(0xffc44a,s*6,0,s*.9,0,q,0)});
  const hq=spot(20.8,-157.3,0),f3=fw(hq,[...Array(6)].map((_,i)=>[L(1)+.7+i*.75,(i%3-1)*7,8+(i%2)*4,0,[0xffd45a,0xff8ae0,0x5ac8ff][i%3],5.5]));

  // ── 텅 빈 두 섬: 모래, 풀, 새, 파도
  const flats=[[2.2,-178.6],[-1.8,-175.2]].map((p,k)=>{const q=spot(p[0],p[1],.15);
    const sand=K.std(0xe6d3a2,.95,{emissive:0x6a5a34,emissiveIntensity:.6});
    K.cyl(3,3.5,.35,sand,0,0,0,q,30).scale.z=k?.72:.6;
    K.inst(new T.ConeGeometry(.12,.35,5),K.std(0x6f9a4a,1,{emissive:0x33502a}),90,(d)=>{const a=R()*6.28,r=Math.sqrt(R())*2.3;d.position.set(Math.cos(a)*r,.5,Math.sin(a)*r*.6);d.scale.setScalar(.6+R()*.8)},q);
    const rings=[0,1,2].map(i=>{const m=new T.Mesh(new T.TorusGeometry(1,.012,4,60),new T.MeshBasicMaterial({color:0xcfefff,transparent:true,depthWrite:false}));m.rotation.x=Math.PI/2;m.position.y=.08;q.add(m);return m});
    const birds=[...Array(9)].map(()=>{const b=K.grp(0,0,0,q);const wm=new T.MeshBasicMaterial({color:0xf4f7ff,side:T.DoubleSide});const w=[-1,1].map(s=>{const h=K.grp(0,0,0,b);const P=(x,y,z)=>new T.Vector3(x,y,z*s),a=P(.22,0,0),c=P(-.16,0,0),m=P(.2,.22,.55),n=P(-.1,.22,.55),e=P(-.22,.08,1.15);h.add(new T.Mesh(new T.BufferGeometry().setFromPoints([a,c,m,c,n,m,m,n,e]),wm));return h});const body=new T.Mesh(new T.SphereGeometry(.14,8,6),wm);body.scale.set(2.4,1,1);b.add(body);const head=new T.Mesh(new T.SphereGeometry(.12,8,6),wm);head.position.set(.36,.07,0);b.add(head);return{b,w,a:R()*6.28,r:1.6+R()*3,y:1.4+R()*2.6,v:.35+R()*.35}});
    const pin=K.add(new T.SphereGeometry(.42,16,12),new T.MeshBasicMaterial({color:0x6c7c9c}),0,2.6,0,q);K.cyl(.04,.04,2.3,new T.MeshBasicMaterial({color:0xaab6cc}),0,.3,0,q,6);
    const gl=K.glow(0xffc23a,7,0,2.6,0,q,0);const halo=new T.Mesh(new T.PlaneGeometry(11,8),add({color:0xffb642,opacity:0}));halo.rotation.x=-Math.PI/2;halo.position.y=.12;q.add(halo);
    return{q,up(t,on){rings.forEach((m,i)=>{const u=(t*.22+i/3+k*.17)%1;m.scale.set(3.2+u*2.4,(3.2+u*2.4)*(k?.74:.63),1);m.material.opacity=.55*(1-u)});
      birds.forEach((d,i)=>{const a=d.a+t*d.v;d.b.position.set(Math.cos(a)*d.r,d.y+.3*Math.sin(t*1.3+i),Math.sin(a)*d.r*.7);d.b.rotation.y=-a-Math.PI/2;const f=.55*Math.sin(t*7+i*1.7);d.w[0].rotation.x=f;d.w[1].rotation.x=-f});
      pin.material.color.set(0x6c7c9c).lerp(col.set(0xffd257),on);pin.scale.setScalar(1+.35*on+.08*Math.sin(t*3));gl.material.opacity=on;halo.material.opacity=.7*on;sand.emissive.set(0x6a5a34).lerp(col.set(0xc08a20),on)}}});

  // 태평양 잔물결
  const waves=[...Array(420)].map(()=>({la:-26+R()*40,lo:-190+R()*36,ph:R()*6.28,l:.5+R()*1.3}));
  const wm=new T.InstancedMesh(new T.PlaneGeometry(1,.09),new T.MeshBasicMaterial({color:0x7fb8e8,transparent:true,opacity:.4,depthWrite:false}),waves.length);wm.frustumCulled=false;S.add(wm);
  waves.forEach(w=>{const f=frame(w.la,w.lo);w.p=f.n.clone().multiplyScalar(RR+.2);w.e=f.e;w.q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(f.e,f.no,f.n))});

  // ── 화면에 붙는 한국 시계와 2027
  const ui=K.grp(0,0,0,S),ov=(geo,color,order,par,extra={})=>{const m=new T.Mesh(geo,new T.MeshBasicMaterial({color,transparent:true,depthTest:false,depthWrite:false,...extra}));m.renderOrder=order;par.add(m);return m};
  ov(new T.CircleGeometry(.85,48),0x14213f,100,ui);ov(new T.RingGeometry(.82,.93,48),0xffd36a,101,ui);
  for(let i=0;i<12;i++){const a=i*Math.PI/6,m=ov(new T.PlaneGeometry(.045,i%3?.09:.17),0xffffff,102,ui);m.position.set(Math.sin(a)*.69,Math.cos(a)*.69,0);m.rotation.z=-a}
  const hand=(w,l,c,n)=>{const geo=new T.PlaneGeometry(w,l);geo.translate(0,l/2-.06,0);return ov(geo,c,n,ui)};
  const hh=hand(.1,.48,0xffffff,103),mh=hand(.055,.72,0xffd36a,104);ov(new T.CircleGeometry(.07,16),0xff6a4a,105,ui);
  const yr=ov(new T.PlaneGeometry(4.2,1.4),0xffffff,106,S,{map:K.tex(768,256,(x,w,h)=>{x.font='800 200px P';x.textAlign='center';x.textBaseline='middle';x.lineWidth=16;x.strokeStyle='#5a3600';x.strokeText('2027',w/2,h/2);x.fillStyle='#ffe28a';x.fillText('2027',w/2,h/2)})});

  // 카메라: [t, 위도, 경도, 보는 높이(중심에서), 거리, 기울기, 내림]
  const cam=[[0,36,-42,70,210,.2,6],[1.2,40.7,-74,105,78,.92,0],[4,40.7,-74,106,58,1.08,0],[8.4,40.7,-74,106,48,1.18,0],[10.6,40,-78,105,58,1.1,0],
    [12,30,-118,20,260,.1,10],[L(1)+.8,20.5,-157,101,64,.65,0],[X(1)+1.2,20,-158,101,52,.8,0],[18.6,2,-166,100,120,.35,0],[L(2)+1,-14,-171.5,101.5,37,.78,0],[L(2)+4.4,-14,-171.5,102,32,.92,0],[X(2)+1,-14,-171.5,101.5,36,.85,0],
    [31.8,-7,-175,100,62,.55,0],[L(3)+1,.2,-176.9,101,32,.92,0],[X(3)+1,.2,-176.9,101,24,1.05,0],[L(4)+1.2,.2,-176.9,101,27,.95,0],[L(4)+4,1,-178,100,100,.45,0],[X(4)+1.5,8,-188,0,375,0,4],[DUR,18,-255,0,390,0,4]];
  const clockS=(h)=>{const d=((h%24)+24)%24,hr=Math.floor(d),mn=Math.floor((d-hr)*6)*10;return (hr<6?'새벽 ':hr<12?'오전 ':hr<18?'낮 ':hr<21?'저녁 ':'밤 ')+((hr%12)||12)+':'+String(mn).padStart(2,'0')};

  return t=>{
    const [la,lo,r,d,tilt,off]=path(cam,t),f=frame(la,lo);
    const tg=f.n.clone().multiplyScalar(r).addScaledVector(f.no,-off),cp=tg.clone().addScaledVector(f.n,Math.cos(tilt)*d).addScaledVector(f.s,Math.sin(tilt)*d);
    K.cam(cp.toArray(),tg.toArray(),44);st.up(t);g.rotation.set(0,0,0);
    const h=lerp(CK,t,0,1),far=sm(90,250,cp.length()-RR),all=sm(L(4)+.9,L(4)+4,t),sync=sm(X(4),X(4)+5,t);
    dm.material.opacity=mix(.55,1,far);
    dots.forEach((q,i)=>{const k=sm(q.t0,q.t0+.45,t),fl=k*(1-sm(q.t0+.3,q.t0+1.2,t));
      const tw=mix(Math.sin(t*2.6+q.ph),Math.sin(t*2.6),sync);
      o.position.copy(q.p);o.quaternion.copy(q.q);
      const hide=q.isl?all:1;o.scale.setScalar(Math.max(.01,q.size*(k+fl*.9)*(1+.1*tw)*hide));o.updateMatrix();dm.setMatrixAt(i,o.matrix);
      const b=k*hide*(q.br*(1+.25*tw)+fl*.7)*(q.br<.5?1+all*.3:1);dm.setColorAt(i,col.setRGB(b,b*.7,b*.24))});
    dm.instanceMatrix.needsUpdate=true;dm.instanceColor.needsUpdate=true;
    veil.material.opacity=all*(.27+.05*Math.sin(t*2.6)*sync);veil.visible=all>.01;

    ny.visible=t<12.3;
    blds.forEach((b,i)=>{const k=back(.2+(i%15)*.04,.8+(i%15)*.04,t)*(1-sm(11,12.2,t));o.position.set(b.x,0,b.z);o.quaternion.identity();o.scale.set(b.w,Math.max(.01,b.h*k),b.w);o.updateMatrix();bm.setMatrixAt(i,o.matrix)});bm.instanceMatrix.needsUpdate=true;
    if(ny.visible)nyf(t);
    const hk=sm(L(1)+.5,L(1)+.8,t),hv=1-sm(18.4,20,t);hw.forEach((s,i)=>{s.material.opacity=hk*(.75+.2*Math.sin(t*3+i));s.parent.visible=hv>.01;s.parent.scale.setScalar(Math.max(.01,hv))});f3(t);
    const vis=t>14&&t<L(4)+4.5;samoa.q.visible=amer.q.visible=line.visible=vis;
    samoa.set(t,1);amer.set(t,back(L(2)+1.6,L(2)+2.3,t));f1(t);f2(t);
    line.material.opacity=.75+.2*Math.sin(t*2);
    const on=sm(L(4)+.9,L(4)+2.2,t);flats.forEach(q=>{q.q.visible=t>16&&t<L(4)+5;q.up(t,on)});
    wm.visible=vis;waves.forEach((w,i)=>{o.position.copy(w.p).addScaledVector(w.e,Math.sin(t*.7+w.ph)*1.2);o.quaternion.copy(w.q);o.scale.set(w.l*(.6+.4*Math.sin(t*1.8+w.ph)),1,1);o.updateMatrix();wm.setMatrixAt(i,o.matrix)});wm.instanceMatrix.needsUpdate=true;

    ui.position.set(5.75,2.55,-10).applyQuaternion(C.quaternion).add(C.position);ui.quaternion.copy(C.quaternion);
    hh.rotation.z=-(h%12)/12*Math.PI*2;mh.rotation.z=-(h%1)*Math.PI*2;
    const yk=back(X(4)+.3,X(4)+1.3,t);yr.visible=yk>.01;yr.position.set(0,3.15,-10).applyQuaternion(C.quaternion).add(C.position);yr.quaternion.copy(C.quaternion);yr.scale.setScalar(Math.max(.01,yk));
    K.hud(clockS(h+.001),'한국 시각 · 1월 1일',sm(.95,1.15,t)*(1-sm(X(4),X(4)+.6,t)));K.note('',0);
    const lab=(id,s,a,b,hh2,k)=>{const p=pos(a,b,hh2);K.lab(id,s,p.x,p.y,p.z,k)};
    lab('ny','뉴욕',40.7,-74,19,sm(1.3,1.7,t)*(1-sm(10.5,11,t)));
    lab('hw','하와이',20.2,-156.6,8,sm(L(1)+.6,L(1)+1,t)*(1-sm(17.2,17.8,t)));
    lab('am','아메리칸사모아',-14.5,-167,7,sm(L(2)+.3,L(2)+.8,t)*(1-sm(31,31.6,t)));
    lab('sm','사모아',-13.5,-176,7,sm(L(2)+3,L(2)+3.5,t)*(1-sm(31,31.6,t)));
    lab('hl','하울랜드섬',2.2,-178.6,5,sm(L(3)+2.6,L(3)+3,t)*(1-sm(L(4)+2.6,L(4)+3,t)));
    lab('bk','베이커섬',-1.8,-175.2,5,sm(L(3)+1.6,L(3)+2,t)*(1-sm(L(4)+2.6,L(4)+3,t)));
  };
}
export const cues=(L,X,DUR)=>{const CK=clockKeys(L,DUR),w=h=>lerp(CK,h,1,0);
  return [
    ...[1,2,3.5,4,5.5,6,7,8,9,12,13].map((h,i)=>[w(h),'bell',.07,[660,740,587,880,698,784,622,932,830,554,740][i],.6]),
    [w(14),'bell',.35,520,2],[.1,'whoosh',1,300,1400],
    ...[...Array(11)].map((_,i)=>[1.5+i*.75,'pop',.14,260+(i*83)%300]),[2.2,'thud',.18,70,.4],[4.6,'thud',.15,80,.4],
    ...[15,16,17,18].map((h,i)=>[w(h),'bell',.14,[698,622,784,587][i],1]),
    [w(19),'bell',.3,590,2],...[0,1,2,3].map(i=>[L(1)+.8+i*.75,'pop',.13,420+i*60]),
    [17,'whoosh',2.5,200,900],...[18.2,18.9,19.6].map(s=>[s,'tick',.15,900]),
    [L(2)+1.6,'bell',.45,440,3],...[0,1,2,3,4,5].map(i=>[L(2)+1.9+i*.85,'pop',.14,350+(i*97)%250]),
    [28,'wind',.1,19,420,1.5,2],...[30,32,34].map(s=>[s,'whoosh',1.4,150,500]),
    ...[...Array(13)].map((_,i)=>[L(3)+i,'tick',.18,i%2?700:900]),
    [L(4)+.9,'bell',.5,260,5],[L(4)+3.5,'rise',.1,3.5,200,700],
    ...[0,1,2,3,4].map(i=>[X(4)+.3+i*.12,'bell',.1,[523,659,784,1046,1318][i],2.5]),
    ...[...Array(5)].map((_,i)=>[X(4)+2.4+i*1.2,'bell',.09,784,1])
  ];
};
