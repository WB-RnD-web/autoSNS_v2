import {sm,mix,path,back,clamp} from './lib.js';
export const need={map:true};
export default function(K,L,X,DUR){const {T,R,S,C}=K;
  const m=K.map({lon:[90,250],lat:[-30,60],w:320,sea:'#3f93d8',hl:{'South Korea':'#ffb13d','Philippines':'#79cf6a'}});
  const sea=new T.Mesh(new T.PlaneGeometry(1400,1000),K.std(0x3f93d8,.9));sea.rotation.x=-Math.PI/2;sea.position.y=-2;S.add(sea);
  // 위도·경도 → 자리 (날짜 변경선 너머도 이어서 셈한다)
  const a=m.at(0,120,0),b=m.at(20,140,0);
  const P=(la,lo,y=0)=>[a[0]+(lo-120)*(b[0]-a[0])/20,a[1]+y,a[2]+la*(b[2]-a[2])/20];
  const V=(p)=>new T.Vector3(...p);
  const glowM=(c,o=1)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false});

  // 붉은 네모와 김
  const r0=P(5,190),r1=P(-5,240),rx=(r0[0]+r1[0])/2,rz=(r0[2]+r1[2])/2,rw=r1[0]-r0[0],rd=r1[2]-r0[2];
  const red=K.box(rw,1.2,rd,glowM(0xff4a2a,.75),rx,a[1],rz);red.castShadow=false;
  for(const [w,d,x,z] of [[rw,1,0,-rd/2],[rw,1,0,rd/2],[1,rd,-rw/2,0],[1,rd,rw/2,0]])K.box(w,2,d,glowM(0xffe0a0),rx+x,a[1],rz+z);
  const rg=K.glow(0xff5a20,70,rx,a[1]+4,rz,S,.5);
  const steam=[...Array(5)].map(()=>K.smoke(8,{color:0xffe6d8}));

  // 하늘 길과 비행기
  const pts=[P(1,212,5),P(8,196,17),P(13,175,21),P(16,154,18),P(15,132,11)];
  const road=K.route(pts,{color:0xffd23f,w:1.2});
  const plane=K.plane({len:13,color:0xffffff,y:0});
  const spark=[...Array(7)].map(()=>K.glow(0xffc040,9,0,0,0,S,0));
  const at=k=>{const v=road.pt(clamp(k,0,1));return Array.isArray(v)?v:[v.x,v.y,v.z]};

  // 뭉게구름 (앞의 6개는 줄어든다)
  const cm=K.std(0xffffff,.9,{emissive:0x8a95a5,emissiveIntensity:.45});
  const sph=new T.SphereGeometry(1,16,12);
  const clouds=[[10,127],[22,134],[9,141],[19,146],[14,135],[25,143],[8,163],[-8,152],[19,178],[-12,178],[10,197],[-15,128],[30,170],[44,160]].map(([la,lo],i)=>{
    const g=K.grp(...P(la,lo,9));
    [[0,0,0,3.4],[-3.1,-.6,.4,2.3],[3,-.5,-.3,2.5],[.8,1.8,-.4,2.3],[-1.4,1.2,.6,2]].forEach(([x,y,z,s])=>{const q=K.add(sph,cm,x,y,z,g);q.scale.setScalar(s);q.castShadow=false});
    return g});

  // 바람 바퀴
  function wheel(la,lo,rad,color,y){const g=K.grp(...P(la,lo,y)),spin=K.grp(0,0,0,g),mat=glowM(color,1);
    [1,.68,.38].forEach((f,j)=>{const r=rad*f,n=j==2?2:3,arc=Math.PI*2/n*.72;
      for(let i=0;i<n;i++){const h=K.grp(0,0,0,spin);h.rotation.y=-(i/n*Math.PI*2+j*.8);
        const q=new T.Mesh(new T.TorusGeometry(r,rad*.035*(1-j*.15),8,48,arc),mat);q.rotation.x=Math.PI/2;h.add(q);
        const c=new T.Mesh(new T.ConeGeometry(rad*.085*(1-j*.2),rad*.2*(1-j*.2),12),mat);
        c.position.set(r*Math.cos(arc),0,r*Math.sin(arc));c.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(-Math.sin(arc),0,Math.cos(arc)));h.add(c)}});
    const disc=new T.Mesh(new T.CircleGeometry(rad*1.08,48),glowM(color,.16));disc.rotation.x=-Math.PI/2;disc.position.y=-1;g.add(disc);
    return{g,spin,mat,disc}}
  const w1=wheel(15,135,18,0xffffff,8),w2=wheel(32,148.5,34,0xffe36a,4);

  // 연못, 돌과 물결
  const sp=P(15,135,8);
  const stone=K.add(new T.DodecahedronGeometry(6.5),K.std(0x77695a,.9,{emissive:0x2e261e,flatShading:true}),0,0,0);
  const pond=K.grp(...sp);
  const pw=new T.Mesh(new T.CircleGeometry(13,48),glowM(0x1c5aa6,.92));pw.rotation.x=-Math.PI/2;pond.add(pw);
  const pr=new T.Mesh(new T.TorusGeometry(13,.8,8,64),glowM(0xbfe8ff,.95));pr.rotation.x=Math.PI/2;pond.add(pr);
  const crown=new T.Mesh(new T.CylinderGeometry(1.45,1,1,28,1,true),new T.MeshBasicMaterial({color:0xf0fbff,transparent:true,opacity:.8,side:T.DoubleSide,depthWrite:false}));S.add(crown);
  const rings=[...Array(6)].map(()=>{const q=new T.Mesh(new T.TorusGeometry(1,.042,8,96),glowM(0xd6f6ff,0));q.rotation.x=Math.PI/2;q.position.set(...sp);S.add(q);return q});

  // 남쪽에서 올라오는 주황 바람
  const flow=new T.CatmullRomCurve3([P(19,131,5),P(26,126.5,6),P(33.4,126.3,6),P(37,127.6,6),P(42,131,6)].map(V));
  // 굵고 반투명한 화살표 두 줄 (안의 밝은 꺾쇠가 북쪽으로 흐른다)
  const atex=K.tex(128,64,(x,w,h)=>{x.fillStyle='#ff8a1f';x.fillRect(0,0,w,h);x.strokeStyle='#fff0b8';x.lineWidth=16;x.beginPath();x.moveTo(36,-4);x.lineTo(76,h/2);x.lineTo(36,h+4);x.stroke()},1,1);
  atex.wrapS=T.RepeatWrapping;
  const am=new T.MeshBasicMaterial({map:atex,transparent:true,opacity:.62,side:T.DoubleSide,depthWrite:false});
  const hm=new T.MeshBasicMaterial({color:0xff7a12,transparent:true,opacity:.78,side:T.DoubleSide,depthWrite:false});
  const NS=80,END=.86,OFF=[-3.3,3.3];
  const arrows=OFF.map(off=>{const pos=[],uv=[],idx=[],len=flow.getLength();
    for(let i=0;i<=NS;i++){const u=i/NS*END,pt=flow.getPointAt(u),d=flow.getTangentAt(u),hw=1.2*(.25+.75*sm(0,.3,i/NS));
      for(const s of[-1,1]){const o=off+s*hw;pos.push(pt.x-d.z*o,a[1]+3.5,pt.z+d.x*o);uv.push(u*len/6,(s+1)/2)}
      if(i<NS){const k=i*2;idx.push(k,k+1,k+2,k+1,k+3,k+2)}}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);
    const body=new T.Mesh(g,am);body.frustumCulled=false;S.add(body);
    const tri=new T.BufferGeometry();tri.setAttribute('position',new T.Float32BufferAttribute([4.6,0,0, 0,0,-2.6, 0,0,2.6],3));
    const head=new T.Mesh(tri,hm);S.add(head);return{off,g,body,head}});
  const wet=[...Array(20)].map(()=>{const q=K.add(new T.SphereGeometry(.3,8,6),glowM(0xe4f8ff),0,0,0);q.castShadow=false;q.userData=[R(),(R()<.5?-3.3:3.3)+(R()-.5)*2,R(),R()*6];return q});

  const view=(time,la,lo,d)=>{const p=P(la,lo);return[time,p[0],p[1]+d*.8,p[2]+d*.6,p[0],p[1],p[2]]};
  const cam=[view(0,8,183,235),view(X(0),8,174,215),view(L(1)+1,12,166,160),view(X(1),14,139,108),
    view(L(2)+3,15,137,95),view(L(3)+2,16,136,88),view(X(3),17,136,95),view(L(4)+1.7,16,135,82),view(L(4)+4.6,22,140,130),
    view(L(5)+2.5,29,144,150),view(L(6)+2,31,144,152),view(X(6),31,140,135),view(L(7)+2,31,129,78),view(DUR,33.5,128,60)];

  return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),44);K.env('day','day',0,500,1400,170);K.hud('','',0);K.note('',0);
    const pulse=.5+.5*Math.sin(t*3);
    red.material.opacity=.62+.2*pulse;rg.material.opacity=.3+.25*pulse;
    steam.forEach((s,i)=>s(t+i*1.7,rx+(i-2)*rw*.2,a[1]+2,rz+(i%2?3:-3),{rise:13,size:4.5,wind:-7,a:.6}));

    // 길: 0줄에서 그려지고 1줄에서 비행기가 간다
    const rk=sm(L(0)+.6,X(0),t)*(1-sm(L(2)+.3,L(2)+2,t));road.set(Math.max(.001,rk));
    const fk=sm(L(1),X(1)+.4,t),p=at(fk*.98),q=at(fk*.98+.02);
    plane.position.set(p[0],p[1]+2,p[2]);plane.rotation.y=Math.atan2(-(q[2]-p[2]),q[0]-p[0]);
    const pk=back(L(1)-.6,L(1),t)*(1-sm(L(2)+1,L(2)+2,t));plane.visible=pk>.01;plane.scale.setScalar(Math.max(.01,pk));
    spark.forEach((s,i)=>{const u=(t*.22+i/7)%1,v=at(u);s.position.set(...v);s.material.opacity=u<rk?.9*(1-sm(L(4),L(4)+1,t)):0});

    clouds.forEach((g,i)=>{const s=i<6?sm(L(2)+1.4+i*.3,L(2)+3.6+i*.3,t):0,gone=i<6?sm(L(3),L(3)+1.2,t):0,k=1-gone;
      g.position.y=a[1]+9+Math.sin(t*1.1+i)*.7-s*4;g.visible=k>.01;
      const puff=i<6?1+.12*Math.sin(t*2.5+i)*(1-s):1;
      const B=i<6?1.55:1.15;g.scale.set(Math.max(.01,(1-.35*s)*k)*puff*B,Math.max(.01,(1-.82*s)*k)*puff*B,Math.max(.01,(1-.35*s)*k)*puff*B)});

    const k1=back(L(3)+1,L(3)+2.4,t);w1.g.visible=k1>.01;w1.g.scale.setScalar(Math.max(.01,k1));
    const q1=sm(L(4)-.8,L(4),t),r1b=sm(L(4)+4,L(4)+5.5,t),w1a=1-q1+.4*r1b;
    w1.spin.rotation.y=-(t-L(3))*.85;w1.mat.opacity=w1a;w1.disc.material.opacity=.16*w1a;
    const k2=back(L(5)+1.7,L(5)+3.6,t);w2.g.visible=k2>.01;w2.g.scale.setScalar(Math.max(.01,k2));
    w2.spin.rotation.y=-(t-L(5))*(.28+.22*sm(L(6),L(6)+1,t));
    const dim=sm(L(7)-.3,L(7)+1,t);w2.mat.opacity=1-.55*dim;w2.disc.material.opacity=.16*(1-.6*dim);

    // 퐁!
    const hit=L(4)+1.9,fall=clamp((t-L(4)-.2)/1.7,0,1),sink=sm(hit,hit+.5,t);
    const pk2=back(L(4)-.5,L(4)+.2,t)*(1-sm(hit+1.6,hit+2.6,t));pond.visible=pk2>.01;pond.scale.setScalar(Math.max(.01,pk2));
    stone.visible=t>L(4)+.2&&t<hit+.5;stone.position.set(sp[0],sp[1]+mix(34,3,fall*fall)-sink*4,sp[2]);stone.rotation.set(t*2.2,t*1.6,0);stone.scale.setScalar(Math.max(.01,1-sink));
    const sc=clamp((t-hit)/1,0,1),ch=Math.sin(sc*Math.PI);crown.visible=sc>0&&sc<1;crown.scale.set(4+sc*6,Math.max(.01,ch*9),4+sc*6);crown.position.set(sp[0],sp[1]+ch*4.5,sp[2]);crown.material.opacity=.85*(1-sc*.6);
    rings.forEach((r,i)=>{const age=t-hit-i*1.25,rad=2+age*6.2,on=age>0&&rad<66;r.visible=on;if(on){r.scale.set(rad,rad,Math.min(rad,30));r.material.opacity=.95*(1-rad/66)*(1-sm(L(6),L(6)+1,t))}});

    // 남풍
    const grow=sm(L(7)-.2,L(7)+3.2,t);
    atex.offset.x=-((t*.8)%1);
    arrows.forEach(q=>{const n=Math.floor(grow*NS),u=n/NS*END,pt=flow.getPointAt(u),d=flow.getTangentAt(u);
      q.body.visible=q.head.visible=n>0;q.g.setDrawRange(0,n*6);
      q.head.position.set(pt.x-d.z*q.off,a[1]+3.55,pt.z+d.x*q.off);q.head.rotation.y=Math.atan2(-d.z,d.x)});
    wet.forEach(w=>{const [o,side,h,ph]=w.userData,u=(t*.14+o)%1,pt=flow.getPointAt(u),d=flow.getTangentAt(u);
      w.visible=u<grow*END;w.position.set(pt.x-d.z*side,a[1]+4.2+h,pt.z+d.x*side);w.scale.setScalar(.5+.8*Math.abs(Math.sin(t*4+ph)))});

    const lab=(id,txt,la,lo,y,s,e)=>K.lab(id,txt,...P(la,lo,y),sm(s,s+.4,t)*(1-sm(e,e+.4,t)));
    lab('hot','더워진 바다',3,206,9,L(0)+.3,L(1)+1);
    lab('ph','필리핀',10,123,6,L(1)+2,L(3)+.5);
    lab('hi','고기압',15,135,16,L(3)+3.6,X(3)+.8);
    lab('kr','우리나라',37,127.5,11,L(5)+.3,X(7)+2);
    lab('jj','제주도',32.5,124,8,L(7)+1.6,DUR)}}
export const cues=(L,X,DUR)=>[[0,'wind',.05,DUR,420,.8,.8],[L(0)+2.4,'rise',.12,2.6,220,660],[L(1),'whoosh',.18,2.2,300,1200],[L(1)+4,'bell',.1,620,1],
  ...[0,1,2,3,4,5].map(i=>[L(2)+1.6+i*.3,'pop',.12,520-i*45]),[L(3)+1,'whoosh',.25,1.4,200,900],[L(3)+3.6,'bell',.12,440,1.4],
  [L(4)+.4,'whoosh',.12,1.4,900,300],[L(4)+1.9,'drip',.4,500],[L(4)+1.9,'thud',.2,120,.3],[L(4)+3.15,'drip',.2,700],[L(4)+4.4,'drip',.14,820],
  [L(5)+1.7,'bell',.18,523,1.6],[L(5)+2,'whoosh',.22,1.8,160,700],[L(6)+.5,'tick',.15,700],[L(6)+1.3,'tick',.15,800],
  [L(7),'rise',.14,2.8,200,520],[L(7)+1.6,'pop',.2,600],...[0,1,2,3,4].map(i=>[L(7)+2.4+i*.5,'drip',.12,900+i*90])];
