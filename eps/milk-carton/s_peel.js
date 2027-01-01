import {sm,mix,path,back,clamp} from './lib.js';
export default function(K,L,X,DUR){const {T,R,S}=K;
  const st=K.stage('village',{sky:'day',open:34});
  const std=(c,r=.6,o={})=>K.std(c,r,o);
  // 평상과 부부
  K.box(6,.35,3.6,0xb9854e,-6.9,.65,4);
  for(const x of[-9.6,-4.2])for(const z of[2.6,5.4])K.box(.4,.7,.4,0x80562f,x,0,z);
  const wife=K.doll({color:0xe0567a,k:2}),man=K.doll({color:0x3f77c9,hat:0x24466f,k:2});
  wife.position.set(-8.2,1,4);man.position.set(-5.6,1,4.2);wife.rotation.y=man.rotation.y=-1.05;
  const show=(g,k,s=1)=>{g.visible=k>.01;g.scale.setScalar(s*Math.max(.01,k))};
  // 두루마리 화장지 (반지름 1)
  const sideT=K.tex(512,128,(x,w,h)=>{x.fillStyle='#fdfcf8';x.fillRect(0,0,w,h);x.fillStyle='#d8d4ca';for(let i=0;i<8;i++)for(let j=0;j<h;j+=14)x.fillRect(i*64,j,4,7);for(let i=0;i<300;i++)x.fillRect(R()*w,R()*h,3,3)});
  const endT=K.tex(256,256,(x)=>{const c=(r,f)=>{x.fillStyle=f;x.beginPath();x.arc(128,128,r,0,7);x.fill()};c(128,'#f6f3ec');x.strokeStyle='#cfc9bb';x.lineWidth=3;for(let r=56;r<124;r+=13){x.beginPath();x.arc(128,128,r,0,5.8);x.stroke()}c(44,'#b98a55');c(30,'#4c3420')});
  const roll=()=>{const g=K.grp(0,0,0),sp=K.grp(0,0,0,g);const geo=new T.CylinderGeometry(1,1,1.7,40);geo.rotateZ(Math.PI/2);
    const e=std(0xffffff,.8,{map:endT,emissive:0x333330});const m=new T.Mesh(geo,[std(0xffffff,.85,{map:sideT,emissive:0x2c2c2a}),e,e]);m.castShadow=true;sp.add(m);g.sp=sp;return g};
  const r0=roll(),r1=roll();r0.rotation.y=-Math.PI/2;r1.rotation.y=-.55;
  const strip=K.box(1,.07,3.3,std(0xfdfcf8,.9,{emissive:0x333330}),0,.04,3);
  // 우유팩
  const milkT=K.tex(256,384,(x,w,h)=>{x.fillStyle='#fbfbf6';x.fillRect(0,0,w,h);x.fillStyle='#2f7fd0';x.beginPath();x.moveTo(0,270);x.bezierCurveTo(80,220,170,320,256,255);x.lineTo(256,384);x.lineTo(0,384);x.fill();x.fillStyle='#1d5ea8';x.font='800 96px P';x.textAlign='center';x.fillText('우유',128,140);x.beginPath();x.arc(128,210,22,0,7);x.moveTo(108,200);x.lineTo(128,162);x.lineTo(148,200);x.fill()});
  const milk=K.grp(0,0,0),mm=std(0xffffff,.55,{map:milkT,emissive:0x282826});
  K.box(5.6,8.4,5.6,mm,0,0,0,milk);
  const sh=new T.Shape();sh.moveTo(-2.8,0);sh.lineTo(2.8,0);sh.lineTo(0,2);const rg=new T.ExtrudeGeometry(sh,{depth:5.6,bevelEnabled:false});rg.translate(0,0,-2.8);rg.rotateY(Math.PI/2);
  K.add(rg,std(0xeef1f4,.6,{emissive:0x222222}),0,8.4,0,milk);K.box(5.6,.8,.3,0x2f7fd0,0,10.2,0,milk);
  // 벗겨지는 비닐
  const filmT=K.tex(256,384,(x,w,h)=>{x.fillStyle='rgba(100,190,255,.62)';x.fillRect(0,0,w,h);x.strokeStyle='rgba(255,255,255,1)';x.lineWidth=18;x.strokeRect(0,0,w,h);x.lineWidth=16;for(const q of[60,110,300]){x.beginPath();x.moveTo(q,0);x.lineTo(q-90,h);x.stroke()}});
  const fm=new T.MeshStandardMaterial({map:filmT,transparent:true,roughness:.15,side:T.DoubleSide,depthWrite:false,emissive:0x35607a});
  const cloth=()=>{const geo=new T.PlaneGeometry(5.6,8.4,4,36);geo.translate(0,4.2,0);const P=geo.attributes.position,base=P.array.slice();const m=new T.Mesh(geo,fm);
    m.up=(p,t,sw=0)=>{const cut=8.4*(1-p),r=.7,A=2.3,Ln=r*A;for(let i=0;i<P.count;i++){const x=base[i*3],y0=base[i*3+1];let y=y0,z=0;if(y0>cut){const s=y0-cut;if(s<Ln){y=cut+r*Math.sin(s/r);z=r*(1-Math.cos(s/r))}else{y=cut+r*Math.sin(A)+(s-Ln)*Math.cos(A);z=r*(1-Math.cos(A))+(s-Ln)*Math.sin(A)}z+=Math.sin(t*7-s*1.3)*.13*s}P.setXYZ(i,x+Math.max(0,y0-cut)*sw,Math.max(.15,y),z)}P.needsUpdate=true;geo.computeVertexNormals()};return m};
  const film=cloth(),film2=cloth();milk.add(film,film2);film.position.z=2.87;film2.position.x=2.87;film2.rotation.y=Math.PI/2;
  // 나무와 종이 재료 알갱이
  const tree=K.grp(10.5,0,-2);K.pine(3,i=>[[0,2.6,-2.4][i],[0,1,1.5][i],[10,7,6][i],0],0x3f8a4a,tree);
  const ball=new T.IcosahedronGeometry(1,1),white=std(0xffffff,.95,{emissive:0x55544f});
  const hide=o=>o.scale.setScalar(.001);
  const chips=K.inst(ball,white,50,hide),drops=K.inst(ball,std(0x3fa9ff,.2,{emissive:0x1d5f99}),90,hide),puff=K.inst(ball,white,200,hide);
  const pd=[...Array(200)].map(()=>{const a=R()*6.28,b=Math.acos(2*R()-1),r=Math.cbrt(R());return[Math.sin(b)*Math.cos(a)*r*5,Math.cos(b)*r*2.8,Math.sin(b)*Math.sin(a)*r*3,.6+R()*.8]});
  const o=new T.Object3D(),put=(q,i,x,y,z,s)=>{o.position.set(x,y,z);o.scale.setScalar(Math.max(.001,s));o.updateMatrix();q.setMatrixAt(i,o.matrix)};
  // 두유팩
  const soyT=K.tex(256,400,(x,w,h)=>{x.fillStyle='#f1e2b8';x.fillRect(0,0,w,h);x.fillStyle='#5d9a46';x.fillRect(0,270,w,130);x.fillStyle='#3f7a30';x.font='800 96px P';x.textAlign='center';x.fillText('두유',128,140);x.fillStyle='#d9b45a';for(const [a,b] of[[96,210],[150,200],[128,240]]){x.beginPath();x.ellipse(a,b,26,20,.5,0,7);x.fill()}});
  const foilT=K.tex(256,384,(x,w,h)=>{x.fillStyle='#e6edf5';x.fillRect(0,0,w,h);for(let i=0;i<170;i++){const v=185+R()*70|0;x.fillStyle=`rgb(${v},${v+4},${v+12})`;const a=R()*w,b=R()*h;x.beginPath();x.moveTo(a,b);x.lineTo(a+R()*70-35,b+R()*70);x.lineTo(a+R()*70,b+R()*40-20);x.fill()}});
  const foil=std(0xffffff,.25,{map:foilT,metalness:.25,emissive:0xbbc6d2,emissiveMap:foilT,emissiveIntensity:.6,side:T.DoubleSide});
  const soyM=std(0xffffff,.55,{map:soyT,emissive:0x222220}),green=std(0xd9d3a8,.6);
  const soy=K.grp(8.6,0,1);K.box(4.4,7.4,.2,green,0,0,-1.5,soy);for(const x of[-2.1,2.1])K.box(.2,7.4,3,green,x,0,0,soy);K.box(4.4,.25,3.2,green,0,7.4,0,soy);K.box(4.4,.2,3.2,green,0,0,0,soy);
  const plane=(w,h,m,x,y,z,p,ry=0)=>{const q=K.add(new T.PlaneGeometry(w,h),m,x,y,z,p);q.rotation.y=ry;return q};
  plane(4,7.2,foil,0,3.8,-1.37,soy);plane(2.8,7.2,foil,-1.97,3.8,0,soy,Math.PI/2);plane(2.8,7.2,foil,1.97,3.8,0,soy,-Math.PI/2);
  const door=K.grp(2.2,0,1.6,soy);plane(4.4,7.6,soyM,-2.2,3.8,.04,door);plane(4.4,7.6,foil,-2.2,3.8,-.04,door,Math.PI);
  const spark=[...Array(6)].map(()=>K.glow(0xffffff,2.4,-1.6+R()*3.2,1+R()*5.5,-.8,soy,0));
  // 겹겹이 펼친 것: 비닐, 종이, 은박, 비닐
  const layers=[fm,std(0xf6e9c9,.9,{emissive:0x3a3424,side:T.DoubleSide}),foil,fm].map(m=>{const g=K.grp(0,0,0);plane(3.6,6.4,m,0,0,0,g);return g});
  // 손 닦는 종이
  const towels=[...Array(14)].map((_,i)=>K.box(3.4,.26,2.4,std(i%2?0xfffdf6:0xe9e4d6,.9,{emissive:0x333330}),7+(i%2)*.2,i*.3,5));
  // 펄프가 얇게 펴지는 띠
  const fg=K.grp(0,0,3);fg.rotation.y=-.55;
  const feed=K.add(new T.PlaneGeometry(1,1,4,30),std(0xffffff,.9,{emissive:0x44433f,side:T.DoubleSide}),0,0,0,fg);feed.frustumCulled=false;
  const FP=feed.geometry.attributes.position,fb=FP.array.slice();
  // 집집마다 우유팩
  const mini=K.inst(new T.BoxGeometry(1,1.7,1),mm,70,hide),mp=[...Array(70)].map(()=>[-24+R()*48,-8-R()*20,R()]);
  const fg2=K.grp(12,0,0);const flames=[[0,0,5,0xff5a1f],[-1.1,.4,3.4,0xff7a1f],[1.2,.3,3.8,0xff6a1f],[0,1,2.8,0xffc21f],[.4,1.5,1.8,0xffee70]].map(([x,z,h,c])=>{const g=K.grp(x,0,z,fg2);const geo=new T.ConeGeometry(h*.27,h,9);geo.translate(0,h/2,0);K.add(geo,new T.MeshBasicMaterial({color:c}),0,0,0,g);return g});
  for(const a of[-.6,.6]){const log=K.box(4,.55,.6,0x5a3820,0,0,1.2,fg2);log.rotation.y=a}
  const lost=K.box(1.6,2.8,1.6,mm,0,0,0);
  const cam=[[0,4,7,23,3,3.5,3],[L(1),0,7,23,-1,4,0],[L(2)+2,3,8,26,1.5,5,0],[L(3),4,7,21,0,4.2,1],[L(4)+2,-2,10,25,-.5,5,0],[L(5)+.8,6,8,25,2.5,4,1],[L(6)+2.5,11,8,21,4.5,4,1.5],[L(7)+2,5,9,26,3.5,3.8,3],[L(8)+1.5,2,9,27,2,4,2],[L(9)+.5,-1,10,27,0,5,0],[L(10),7,9,25,1,4,1],[X(10),4,9,26,2,3.5,2],[DUR,0,9,26,0,3.5,3]];
  const who=[0,1,1,0,1,0,1,0,1,0,1,0];
  return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3),44);st.up(t);K.hud('','',0);K.note('',0);
    [wife,man].forEach((d,w)=>{const on=who.some((v,i)=>v==w&&t>L(i)&&t<X(i));d.position.y=1+(on?Math.abs(Math.sin(t*7))*.35:0)});
    // 0: 풀리는 화장지
    const u=sm(-.6,X(0),t),x0=mix(17,2.5,u),gone=1-sm(L(1)-.2,L(1)+.5,t);
    show(r0,gone,2.8);r0.position.set(x0,2.8*gone,3);r0.sp.rotation.x=(17-x0)/2.8;
    strip.visible=gone>.01;strip.scale.set(Math.max(.01,19-x0),1,Math.max(.01,gone));strip.position.x=(19+x0)/2;
    // 1~2: 팩이 커진다
    const eat=sm(L(8)+2.8,L(8)+4.2,t),grow=.3*back(L(1),L(1)+.6,t)+.3*back(L(1)+1.6,L(1)+2.1,t)+.4*back(L(2),L(2)+.8,t);
    show(milk,grow*(1-eat));
    const tk=back(L(2)-.1,L(2)+.5,t)*(1-sm(L(3)-.6,L(3),t));show(tree,tk);
    for(let i=0;i<50;i++){const a=L(2)+.5+i*.055,k=clamp((t-a)/1.3,0,1);put(chips,i,mix(10.5,0,k)+Math.sin(i*7)*.8,mix(5+i%5,7,k)+Math.sin(k*3.14)*5,mix(-1,2,k)+Math.cos(i*3),k>0&&k<1?.38:0)}
    chips.instanceMatrix.needsUpdate=true;
    // 3~4: 비닐
    const p=.66*sm(X(2)-1,L(3)+2.4,t)*(1-sm(L(4),L(4)+1.3,t))+.9*sm(L(8)+1,L(8)+2.6,t);
    film.up(p,t,.75);film2.up(p,t+.7);
    const wet=sm(L(4)+1,L(4)+1.6,t)*(1-sm(L(5)-.3,L(5)+.2,t));
    for(let i=0;i<90;i++){const k=(t*.85+i*.618)%1,x=Math.sin(i*12.9)*2.6,z=Math.sin(i*4.7)*2.6,roof=8.6+2*(1-Math.abs(z)/2.8);let px=x,py,pz=z;
      if(k<.5)py=mix(18,roof,k*k*4);else{const q=(k-.5)*2,dz=z<-1?-1:1;px=x*(1+q*.9);pz=z+dz*q*4.5;py=roof+q*3-q*q*(roof+3)}
      put(drops,i,px,py,pz,.24*wet)}
    drops.instanceMatrix.needsUpdate=true;
    // 5~7: 두유팩
    const fall=sm(L(5),L(5)+.65,t),hop=Math.abs(Math.sin(clamp((t-L(5)-.65)*7,0,3.14)))*.7;
    soy.position.y=mix(24,0,fall*fall)+hop;show(soy,(t>L(5)?1:0)*(1-eat));
    door.rotation.y=2.15*back(L(6)+1,L(6)+2.2,t);
    spark.forEach((g,i)=>g.material.opacity=sm(L(6)+2,L(6)+2.6,t)*Math.max(0,Math.sin(t*4+i*2.1))*(1-eat));
    const off=sm(L(8)+1.4,L(8)+3,t);
    layers.forEach((g,i)=>{const a=L(7)+.2+i*.45,k=sm(a,a+.9,t),out=i==1?0:off;
      g.position.set(mix(8.6,3.6+i*3,k)+out*(i==0?-4:13),mix(3.8,3.5,k)+out*14+Math.sin(t*2+i)*.15*k,mix(1.5,6.5-i*.7,k));
      g.rotation.set(0,-.4*k+Math.sin(t*1.7+i)*.08,out*(i-1)*1.5);show(g,(t>a?1:0)*(i==1?1-eat:1-sm(.85,1,out)))});
    // 8~10: 펄프가 뭉게뭉게, 돌돌
    const wind=sm(L(9)+1.7,L(10)+1.6,t);
    for(let i=0;i<200;i++){const d=pd[i],a=L(8)+2.9+i*.014,k=sm(a,a+1.2,t),from=i%3==0?[8.6,4,1]:[0,5,0];
      const left=1-sm(i/200*.85,i/200*.85+.15,wind);
      put(puff,i,mix(from[0],3.6+d[0],k),mix(from[1],7+d[1],k)+Math.sin(t*1.8+i)*.25,mix(from[2],-3+d[2],k),(t>a?d[3]*back(a,a+.7,t):0)*left)}
    puff.instanceMatrix.needsUpdate=true;
    const go=sm(L(11)+.2,X(11),t),dist=2.7*go,RR=mix(.6,3.2,wind)*mix(1,.82,go),born=back(L(9)+1.3,L(9)+2,t);
    r1.position.set(-.52*dist,RR+Math.abs(Math.sin(go*12.56))*.5*(1-go),3+.85*dist);show(r1,born,RR);
    r1.sp.rotation.x=wind*14+dist/RR;
    feed.visible=born>.01&&t<L(10)+1.8;
    if(feed.visible){for(let i=0;i<FP.count;i++){const v=fb[i*3+1]+.5,x=fb[i*3];const y=mix(6.6,2*RR+.05,v)+Math.sin(v*3.14)*.8+Math.sin(t*6-v*9)*.2*Math.sin(v*3.14);FP.setXYZ(i,x*mix(1.3,1,v)*RR*1.6,y,mix(-7,0,v))}FP.needsUpdate=true;feed.geometry.computeVertexNormals()}
    towels.forEach((g,i)=>{const a=L(10)+2.4+i*.11,k=sm(a,a+.35,t);g.visible=t>a;g.position.y=i*.3+(1-k)*2.5});
    // 11: 불로 보냈어? 집집마다?
    const f=back(L(11),L(11)+.5,t)*(1-sm(L(11)+2.5,L(11)+3,t));show(fg2,f);flames.forEach((g,i)=>g.scale.set(1,1+.22*Math.sin(t*11+i*2.3),1));
    const q=sm(L(11)+.3,L(11)+1.9,t);lost.visible=q>0&&q<1;lost.position.set(mix(1,12,q),mix(5,1.5,q)+Math.sin(q*3.14)*6,mix(3,0,q));lost.rotation.z=-q*7;
    mp.forEach((m,i)=>{const a=L(11)+2.1+m[2]*1.4,k=back(a,a+.4,t);put(mini,i,m[0],1.2*k+Math.abs(Math.sin(t*5+i))*.8,m[1],t>a?1.4*k:0)});
    mini.instanceMatrix.needsUpdate=true;
    K.lab('q','화장지?',x0,6,3,sm(L(0)+1.3,L(0)+1.7,t)*gone);
    K.lab('v','비닐',5,5.5,5,sm(L(3)+1,L(3)+1.4,t)*(1-sm(L(4)-.3,L(4),t)));
    K.lab('al','알루미늄',layers[2].position.x,7.8,layers[2].position.z,sm(L(8),L(8)+.3,t)*(1-sm(L(8)+1.4,L(8)+1.9,t)));
    K.lab('pu','펄프',3.6,11,-3,sm(L(9),L(9)+.4,t)*(1-sm(L(9)+2.5,L(9)+3,t)))};
  }
export const cues=(L,X,DUR)=>[[.1,'whoosh',.2,2,200,900],[L(0)+1.4,'pop',.2,600],[L(1),'pop',.3,300],[L(1)+1.6,'pop',.3,360],[L(2),'thud',.3,80,.4],[L(2)+1,'rise',.1,2.5,300,700],
  [X(2)-.9,'whoosh',.25,1.8,300,1500],[L(3)+1.2,'flap',.25],[L(3)+2.2,'flap',.2],[L(4)+1.2,'drip',.2,900],[L(4)+2,'drip',.18,1100],[L(4)+2.9,'drip',.2,800],[L(4)+3.8,'drip',.18,1000],
  [L(5)+.65,'thud',.4,65,.6],[L(6)+1,'whoosh',.2,1,400,1200],[L(6)+2.2,'bell',.15,1200,1],[L(7)+.3,'pop',.18,400],[L(7)+.75,'pop',.18,470],[L(7)+1.2,'pop',.18,540],[L(7)+1.65,'pop',.18,610],
  [L(8)+1.4,'whoosh',.3,1.4,300,1600],[L(8)+3,'pop',.25,250],[L(8)+3.4,'pop',.2,300],[L(8)+3.8,'pop',.2,350],[L(8)+4.2,'pop',.2,400],[L(9)+2,'rise',.14,3.5,300,900],[L(10)+1.7,'bell',.2,660,1.2],
  ...[...Array(6)].map((_,i)=>[L(10)+2.6+i*.25,'tick',.15]),[L(11)+.2,'thud',.2,90,.3],[L(11)+1.2,'thud',.18,90,.3],[L(11)+2.3,'pop',.2,500],[L(11)+2.8,'pop',.18,580],[X(11),'bell',.15,520,1]];
