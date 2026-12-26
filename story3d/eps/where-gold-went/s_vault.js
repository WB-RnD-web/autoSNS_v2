import {sm,mix,path,back,clamp} from './lib.js';
export const need={map:true};
export default function(K,L,X,DUR){const {T,R,S}=K;
  const gold=new T.MeshStandardMaterial({color:0xffc22e,roughness:.24,metalness:.45,emissive:0xa86a00,emissiveIntensity:.5}),red=K.std(0xe0261c,.6,{emissive:0x8a0a05,emissiveIntensity:.5}),goldF=gold.clone();goldF.flatShading=true;
  const bandG=(k=1,n=40)=>new T.LatheGeometry([[.8,-.26],[.97,-.26],[1.06,-.14],[1.08,0],[1.06,.14],[.97,.26],[.8,.26],[.8,-.26]].map(v=>new T.Vector2(v[0]*k,v[1]*k)),n);
  const barG=(k=1)=>{const g=new T.CylinderGeometry(.62*k,.8*k,.5*k,4);g.rotateY(Math.PI/4);g.scale(1.9,1,1);return g};
  const steel=K.std(0x8894a2,.4,{metalness:.45}),dk=K.std(0x4a5562,.5,{metalness:.35}),ob=new T.Object3D();
  // 금고: 둥근 문과 통로
  const V=K.grp(0,600,0),ws=new T.Shape();ws.moveTo(-22,0);ws.lineTo(22,0);ws.lineTo(22,20);ws.lineTo(-22,20);ws.lineTo(-22,0);const ho=new T.Path();ho.absarc(0,5,4.2,0,Math.PI*2,false);ws.holes.push(ho);
  const wg=new T.ExtrudeGeometry(ws,{depth:1.4,bevelEnabled:false,curveSegments:40});K.add(wg,K.std(0x9aa0a4,.8),0,0,0,V);K.box(44,.3,30,K.std(0x6d7278,.6),0,-.3,14,V);K.add(new T.TorusGeometry(4.3,.38,14,50),steel,0,5,1.5,V);
  K.box(14.6,.3,60,K.std(0x7a8088,.35),0,-.3,-30,V);K.box(14.6,.4,60,K.std(0x5a626c,.8),0,11,-30,V);for(const s of[-1,1])K.box(.4,11.2,60,K.std(0x7d8792,.7),s*7.2,0,-30,V);K.box(14.6,11.2,.4,K.std(0x7d8792,.7),0,0,-58,V);
  const door=K.grp(-4.5,5,1.7,V),dd=K.grp(4.5,0,0,door);const c0=K.add(new T.CylinderGeometry(4.15,4.0,1.5,50),steel,0,0,.3,dd);c0.rotation.x=Math.PI/2;K.add(new T.TorusGeometry(3.3,.18,12,44),dk,0,0,1.05,dd);for(let i=0;i<12;i++){const a=i/12*6.283,b=K.cyl(.22,.22,.35,dk,Math.cos(a)*3.72,Math.sin(a)*3.72-.17,1.05,dd,12);b.rotation.x=Math.PI/2}
  const wh=K.grp(0,0,1.7,dd);K.add(new T.TorusGeometry(1.5,.16,12,36),K.std(0xc99a44,.35,{metalness:.5}),0,0,0,wh);for(let i=0;i<3;i++){const b=K.box(3,.3,.24,K.std(0xc99a44,.35,{metalness:.5}),0,-.15,0,wh);b.geometry.translate(0,0,0);b.position.y=0;b.rotation.z=i*1.047}const hb=K.cyl(.5,.5,.9,dk,0,-.45,-.1,wh,18);hb.rotation.x=Math.PI/2;
  // 선반과 금괴
  const sh=K.std(0x3f4853,.5,{metalness:.3}),BP=[];for(const s of[-1,1]){for(let l=0;l<4;l++){K.box(2.8,.18,54,sh,s*5.6,.5+l*2.5,-30,V);for(let b=0;b<11;b++){const z0=-6-b*4.6;[[0,4],[1,3],[2,2]].forEach(([r,n])=>{for(let i=0;i<n;i++)BP.push([s*5.5,.94+l*2.5+r*.52,z0+(i-(n-1)/2)*1.02,s,l,b,r])})}}for(let b=0;b<12;b++)for(const x of[4.3,6.9])K.box(.14,10.6,.14,sh,s*x,0,-3.6-b*4.6,V)}
  const mine=p=>p[3]==1&&p[4]==1&&p[5]==3;K.inst(barG(.98),goldF,BP.length,(o,c,i)=>{const p=BP[i];o.position.set(p[0],p[1],p[2]);const v=.82+R()*.3;c.setRGB(v,v,v)},V);
  BP.filter(mine).forEach(p=>{const q=K.add(barG(1.04),red,p[0]-.4,p[1],p[2],V);q.scale.x=.07;if(p[6]==2){for(const s of[-1,1]){const b=K.add(new T.TorusGeometry(.2,.05,8,18),red,p[0]-.4,p[1]+.3,p[2]+s*.2,V);b.rotation.set(Math.PI/2,0,0);b.scale.set(.75,1.1,1)}}});
  const tag=K.sign('한국',2.2,.9,'#fff6dc','#b0301e',200);tag.rotation.y=-Math.PI/2;tag.position.set(4.1,2.9,-19.8);V.add(tag);
  const vl=[[0,9,-8],[0,9,-26],[0,9,-44]].map(([x,y,z])=>{const l=new T.PointLight(0xffe0ac,0,40,1.4);l.position.set(x,y,z);V.add(l);K.box(5,.15,1.2,new T.MeshBasicMaterial({color:0xfff0cf}),x,10.8,z,V);return l});
  const ol=new T.PointLight(0xdfe8ff,120,60,1.4);ol.position.set(5,614,18);S.add(ol);const spill=K.glow(0xffd070,20,0,5,-3,V,0);

  // 지구본
  const G0=K.grp(0,1200,0),gl=K.globe(20,{hl:{'South Korea':'#ff5a3c','United Kingdom':'#ffd23c'}},G0);const SE=[37.5,127],LO=[51.5,-.1];
  const vec=(a,h=0)=>new T.Vector3(...gl.at(a[0],a[1],h)),arc=(a,b,h,n=14)=>{const p=vec(a).normalize(),q=vec(b).normalize(),w=Math.acos(clamp(p.dot(q),-1,1))||.001;return[...Array(n)].map((_,i)=>{const u=i/(n-1),r=20.2+h*Math.sin(u*Math.PI);return p.clone().multiplyScalar(Math.sin((1-u)*w)/Math.sin(w)*r).add(q.clone().multiplyScalar(Math.sin(u*w)/Math.sin(w)*r)).toArray()})};
  const rt=K.route(arc(SE,LO,4),{color:0xffd23c,w:.2},gl),up=new T.Vector3(0,1,0);
  const stand=(a,h=0)=>{const g=K.grp(...gl.at(a[0],a[1],h),gl);g.quaternion.setFromUnitVectors(up,vec(a).normalize());return g};
  const trav=K.add(barG(1.5),goldF,0,0,0,gl),lon=stand(LO),kor=stand(SE);const lb=[[-1,0],[1,0],[0,1]].map(([x,y])=>K.add(barG(1.25),goldF,0,.35+y*.65,x*.75,lon));const kb=K.add(barG(2.1),goldF,0,.55,0,kor),kg=K.glow(0xffe09a,9,0,1,0,kor,0);
  const CT=[[40,-74],[34,-118],[19,-99],[-23,-46],[-34,-58],[48,2],[41,12],[52,13],[55,37],[41,29],[30,31],[6,3],[-26,28],[25,55],[24,46],[28,77],[19,73],[13,80],[23,90],[13,100],[-6,107],[31,121],[23,114],[35,139],[-33,151],[-37,145],[45,-75],[47,8],[59,18],[1,104],[4,-74],[-12,-77],[9,38],[33,-7],[50,30],[43,77]];
  const ND=216,DP=[...Array(ND)].map((_,i)=>{const c=CT[i%36],j=i<36?0:1,a=[c[0]+(R()-.5)*15*j,c[1]+(R()-.5)*19*j],p=vec(SE).normalize(),q=vec(a).normalize();return{p,q,w:Math.acos(clamp(p.dot(q),-1,1)),d:i<36?i*.05:2.2+R()*4.5,s:i<36?1:.62,k:R()*6}});const rings=K.inst(bandG(1,16),gold,ND,()=>{},gl),qq=new T.Quaternion();
  const stars=K.inst(new T.SphereGeometry(.22,5,4),new T.MeshBasicMaterial({color:0xffffff}),240,o=>{const a=R()*6.28,b=R()*2-1,r=170;o.position.set(Math.cos(a)*r*Math.sqrt(1-b*b),b*r,-Math.abs(Math.sin(a)*r*Math.sqrt(1-b*b))-20);o.scale.setScalar(.6+R()*1.6)},G0);

  // 먼 나라 새색시
  const B=K.grp(300,600,0);K.cyl(170,170,.4,K.std(0x86b45e,1),0,-.4,0,B,50);for(const [x,z,r] of[[-90,-120,60],[-10,-140,75],[80,-125,62],[140,-90,55]])K.add(new T.SphereGeometry(r,24,14),K.std(0x7aa858,1),x,-r*.62,z,B);
  for(let i=0;i<9;i++){const g=K.grp(-52+i*13,0,-46-(i%3)*9,B);K.box(7,6,6,0xfaf3e4,0,0,0,g);const r=K.add(new T.ConeGeometry(5.6,3.6,4),K.std(0xd9693f,.8),0,7.8,0,g);r.rotation.y=Math.PI/4;K.box(1.3,2.4,.2,0x7a4a2c,-1.4,0,3.05,g);K.box(1.3,1.3,.2,0x8fc4e8,1.5,2.4,3.05,g)}
  K.box(5,.08,40,0xf2e6cc,0,0,8,B);const ar=K.add(new T.TorusGeometry(5.2,.3,12,40,Math.PI),K.std(0xffffff,.7),0,4,-2.4,B);for(const x of[-5.2,5.2])K.cyl(.3,.3,4,0xffffff,x,0,-2.4,B);
  K.inst(new T.IcosahedronGeometry(.42,1),K.std(0xffffff,.9),190,(o,c,i)=>{const u=i/190,a=u*Math.PI;if(i%3){o.position.set(Math.cos(a)*5.2+R()*.7-.35,4+Math.sin(a)*5.2+R()*.7-.35,-2.4+R()*.9-.45)}else o.position.set((i%2?1:-1)*(5.2+R()*.6-.3),R()*4,-2.4+R()*.8-.4);o.scale.setScalar(.7+R()*.8);c.setHex([0xff8fae,0xffffff,0xffc3d2,0x7fb85a,0xffe08a][i%5])},B);
  const white=K.std(0xf3efe8,.8),veil=new T.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.5,side:T.DoubleSide,roughness:1,depthWrite:false});
  const bd=K.doll({color:0xf3efe8,k:3,x:-1.6,z:.6,skin:0xd8a27a},B);K.cyl(.36,.95,1.0,white,0,0,0,bd,30);K.add(new T.SphereGeometry(.325,18,12,0,6.3,0,1.6),K.std(0x5a3422,.7),0,1.55,-.04,bd);const vl2=K.add(new T.CylinderGeometry(.34,.85,1.7,30,1,true,Math.PI*.5+.5,Math.PI-1),veil,0,.98,-.05,bd);vl2.castShadow=false;const cr=K.add(new T.TorusGeometry(.3,.05,8,26),K.std(0xffb6c8,.8),0,1.74,-.02,bd);cr.rotation.x=Math.PI/2-.15;
  const arm=K.grp(.3,1.04,.12,bd),sk2=K.std(0xd8a27a,.7);arm.rotation.z=.25;K.add(new T.CapsuleGeometry(.1,.42,6,12),white,0,-.26,0,arm);const hg=K.grp(0,-.56,0,arm);hg.scale.setScalar(1.5);K.add(new T.SphereGeometry(.15,18,14),sk2,0,-.05,0,hg).scale.set(1,.95,.55);
  [[-.105,.2],[-.035,.25],[.035,.24],[.1,.18]].forEach(([x,l])=>K.add(new T.CapsuleGeometry(.036,l,6,12),sk2,x,-.16-l/2,0,hg));const tb=K.add(new T.CapsuleGeometry(.038,.14,6,12),sk2,.17,-.1,0,hg);tb.rotation.z=.8;
  const bring=K.grp(-.035,-.25,0,hg);K.add(bandG(.06,30),gold,0,0,0,bring).scale.y=1.5;const tw=[K.glow(0xfff2c0,1.1,-.035,-.25,.1,hg,0),K.glow(0xffffff,.42,-.01,-.23,.12,hg,0)];
  const gm=K.doll({color:0x2b3654,k:3.2,x:1.7,z:.1,skin:0xd8a27a},B);K.add(new T.SphereGeometry(.32,18,12,0,6.3,0,1.5),K.std(0x3a2618,.7),0,1.56,-.03,gm);K.add(new T.SphereGeometry(.06,12,8),K.std(0xff8fae,.8),-.12,.98,.29,gm);
  const petal=K.inst(new T.SphereGeometry(.14,6,4),K.std(0xffb6c8,.9),90,()=>{},B),PT=[...Array(90)].map(()=>[R()*24-12,R(),-1.6-R()*8,R()*6]);

  // 창가의 손
  const H=K.grp(600,600,0);K.box(44,.3,26,K.std(0xb07a4a,.55),0,-.3,0,H);K.box(60,26,.4,K.std(0xf1e2c4,1),0,-2,-10,H);K.box(13,10,.2,new T.MeshBasicMaterial({color:0xbfe2ff}),-2,2.4,-9.7,H);for(const x of[-8.5,-2,4.5])K.box(.45,10.6,.6,0xffffff,x,2.1,-9.5,H);for(const y of[2,7,12.2])K.box(13.6,.45,.6,0xffffff,-2,y,-9.5,H);
  const wf=K.inst(new T.SphereGeometry(.11,5,4),new T.MeshBasicMaterial({color:0xffffff}),60,()=>{},H),WF=[...Array(60)].map(()=>[R()*12.4-8.2,R(),.5+R()*.6]);
  const skin=K.std(0xd8aa7c,.62),jt=K.std(0xc08e60,.6);
  const fin=(p,x,z,ln,rr,bend,m=1)=>{const g=K.grp(x,0,z,p);let q=g;g.j=[];[.44,.32,.24].forEach((f,i)=>{const l=ln*f,h=K.grp(i?ln*[.44,.32][i-1]:0,0,0,q);h.rotation.z=-bend[i];K.add(new T.SphereGeometry(rr*(i==1?1.24*m:1.1),16,12),jt,0,0,0,h);const c=K.add(new T.CapsuleGeometry(rr*(1-.08*i),l*.72,6,14),skin,l/2,0,0,h);c.rotation.z=Math.PI/2;g.j.push(h);q=h});return g};
  const h1=K.grp(-1.5,.62,1.2,H);K.add(new T.SphereGeometry(1,24,18),skin,-1.7,.1,0,h1).scale.set(1.95,.52,1.45);K.rbox(2.6,.8,2.5,.36,skin,-1.0,-.4,0,h1);
  fin(h1,.3,-1.02,2.5,.3,[.05,.18,.12]);fin(h1,.45,-.34,2.85,.32,[.03,.16,.12]);const F3=fin(h1,.4,.36,2.7,.31,[.03,.12,.12],1.16);fin(h1,.15,1.02,2.1,.27,[.06,.2,.14]);const th=fin(h1,-1.9,1.3,2.3,.34,[.1,.12,.1]);
  const pale=K.add(new T.CylinderGeometry(.318,.318,.36,26),K.std(0xf0d2aa,.65),.62,0,0,F3.j[0]);pale.rotation.z=Math.PI/2;
  const sl=K.add(new T.CylinderGeometry(1.15,1.3,3.2,24),K.std(0x8a3d4a,.95),-4.9,.15,0,h1);sl.rotation.z=Math.PI/2;for(let i=0;i<5;i++){const e=K.add(new T.TorusGeometry(1.16,.13,8,24),K.std(0xa04c5a,.95),-3.4-i*.26,.15,0,h1);e.rotation.y=Math.PI/2}
  // 빨간 실 한 가닥
  const cv=new T.CatmullRomCurve3([...Array(26)].map((_,i)=>{const u=i/25,a=u*15,r=.35+u*.75;return u<.86?new T.Vector3(3.6+Math.cos(a)*r,.07+u*.06,2.9+Math.sin(a)*r*.8):new T.Vector3(3.6+Math.cos(12.9)*1+(u-.86)*7,.07,2.9+Math.sin(12.9)*.8+(u-.86)*3)}));K.add(new T.TubeGeometry(cv,200,.07,8),red,0,0,0,H);
  // 털장갑
  const kt=K.tex(256,256,(x,w,h)=>{x.fillStyle='#2f7d5c';x.fillRect(0,0,w,h);x.fillStyle='rgba(0,0,0,.13)';for(let j=0;j<16;j++)for(let i=0;i<16;i++){x.beginPath();x.ellipse(i*16+5,j*16+8,3,8,.5,0,7);x.ellipse(i*16+12,j*16+8,3,8,-.5,0,7);x.fill()}x.fillStyle='#fff4dc';x.fillRect(0,96,w,14);x.fillRect(0,150,w,14);for(let i=0;i<8;i++){x.beginPath();x.moveTo(i*32,130);x.lineTo(i*32+16,116);x.lineTo(i*32+32,130);x.lineTo(i*32+16,144);x.fill()}},4,1);
  const km=new T.MeshStandardMaterial({map:kt,roughness:1}),kp=K.std(0x2f7d5c,1),kc=K.std(0xfff4dc,1);const glove=(p,x,z)=>{const g=K.grp(x,.66,z,p),b=K.add(new T.LatheGeometry([...Array(33)].map((_,i)=>{const u=i/32,y=-2.6+u*6.3;return new T.Vector2(i==32?.001:u<.72?mix(.86,1,sm(0,.3,u)):Math.sqrt(Math.max(0,1-((u-.72)/.28)**2)),y)}),36),km,0,0,0,g);b.rotation.z=-Math.PI/2;b.scale.set(.88,1,1.74);const q=K.add(new T.CapsuleGeometry(.54,1.7,8,18),kp,-.72,0,1.72,g);q.rotation.set(0,-.3,Math.PI/2,'YXZ');for(let i=0;i<4;i++){const e=K.add(new T.TorusGeometry(1.4,.2,10,30),kc,-2.5-i*.3,.02,0,g);e.rotation.y=Math.PI/2;e.scale.set(1.1,.66,1)}return g};
  const gv=glove(H,0,1.2),g2=glove(H,6.6,-5);g2.rotation.y=.35;

  const v=(t,x,y,z,a,b,c)=>[t,x,600+y,z,a,600+b,c],g=(t,x,y,z,a,b,c)=>[t,x,1200+y,z,a,1200+b,c],b=(t,x,y,z,a,q,c)=>[t,300+x,600+y,z,300+a,600+q,c],h=(t,x,y,z,a,q,c)=>[t,600+x,600+y,z,600+a,600+q,c];
  const cuts=[[0,[v(0,3.4,6.2,9.4,.1,4.3,1),v(X(0)-.4,.8,5.2,17.6,0,3.7,0),v(X(0)+2.4,0,5.2,18.8,0,4,0),v(L(1)+.4,0,5.2,9,0,4.2,-14),v(X(1)+.8,.6,5.0,-6,.2,4.0,-30),v(L(2)+2.4,-1.8,5.0,-15.2,4.4,3.1,-19.8),v(X(2)+.9,-.4,4.7,-17.4,5.0,3.0,-19.9)]],
   [L(3)-.15,[g(L(3)-.15,-10,6,60,0,-3.5,0),g(X(3)+.6,6,8,52,0,-3.2,0)]],
   [L(4)-.15,[g(L(4)-.15,8,6,46,0,-2.4,0),g(L(4)+3,2,3,37,0,-1.4,0),g(X(4)+.8,-4,4,39,0,-1.6,0)]],
   [L(5)-.15,[g(L(5)-.15,0,4,44,0,-2.6,0),g(X(5)+.6,0,8,58,0,-3.6,0),g(X(6)+.9,0,5,55,0,-3.4,0)]],
   [L(7)-.15,[b(L(7)-.15,5,5.8,17,.2,3.4,0),b(L(7)+2.4,-2.4,5.4,12.6,0,3.4,0),b(X(7)-1.4,-4.2,4.9,7.6,-.3,3.7,1.4),b(X(7)+2,-3.5,4.7,6.4,-.4,3.75,1.8)]],
   [L(8)-.15,[h(L(8)-.15,-2.4,6.0,8.2,-1.0,-.4,1.2),h(X(8)+.6,-.2,5.0,6.8,-.7,-.2,1.5),h(X(8)+2.2,.4,5.2,7.2,-.4,-.3,1.5),h(L(9)+2,2.4,6.2,9.0,1.4,-.5,1.4),h(X(9)+.6,1.6,7.0,10.4,.6,-.3,.8),h(L(10)+3,-.8,6.4,10.6,-.4,-.4,.6),h(DUR,-1.4,5.6,11.6,-.6,.2,-.2)]]];
  const cut=t=>{let c=cuts[0];for(const q of cuts)if(t>=q[0])c=q;return path(c[1],t)};
  const wp=(p,a,h)=>{const q=new T.Vector3(...gl.at(a[0],a[1],h));gl.updateWorldMatrix(true,false);return q.applyMatrix4(gl.matrixWorld)};
  return t=>{const c=cut(t);K.cam(c.slice(0,3),c.slice(3,6),42);const m=t<L(3)-.15?0:t<L(7)-.15?1:t<L(8)-.15?2:3;V.visible=m==0;G0.visible=m==1;B.visible=m==2;H.visible=m==3;K.note('',0);
    const lit=sm(X(0)+1.0,X(0)+2.6,t);
    if(m==0){K.env('night','day',0,60,400,30,0,600,-10);K.hemi.intensity=mix(.7,1.1,lit);K.sun.intensity=.15}else if(m==1){K.env('night','day',0,400,2600,40,0,1200,0);K.hemi.color.setHex(0xffffff);K.hemi.intensity=1.5;K.sun.color.setHex(0xfff2dc);K.sun.intensity=1.9}else if(m==2){K.env('day','day',0,120,900,26,300,600,0);K.sun.intensity=2.1;K.hemi.intensity=1.15}else{K.env('gold','day',.4,120,900,18,600,600,0);K.sun.intensity=1.5;K.hemi.intensity=1.1}
    K.film(m?0:.9*(1-lit));
    // 문
    const tn=sm(.5,X(0)+.2,t),op=sm(X(0)+.3,X(0)+2.9,t);wh.rotation.z=-tn*5;door.rotation.y=-op*1.95;vl.forEach((l,i)=>l.intensity=mix(4,75,sm(X(0)+1.0+i*.35,X(0)+1.5+i*.35,t)));spill.material.opacity=.4*op*(1-sm(L(1)-.6,L(1)+.6,t));if(m==0){ol.position.set(5,614,18);ol.intensity=mix(120,60,lit)}else if(m==1){ol.position.set(-14,1222,46);ol.intensity=170}else if(m==2)ol.intensity=0;else{ol.position.set(596,610,6);ol.intensity=55}ol.color.setHex(m==3?0xfff0d0:0xf0f0ff);
    // 지구본
    const f4=sm(L(4)-.15,L(4)+2,t),gx=t<L(4)-.15?[46,64+4*Math.sin((t-L(3))*.3)]:t<L(5)-.15?[mix(42,36,f4),mix(100,127,f4)]:[mix(34,22,sm(L(5),L(6),t)),mix(118,14,sm(L(5)+.6,X(6)+2.2,t))];gl.face(gx[0],gx[1]);
    const r3=sm(L(3)+.4,X(3)-1.2,t);rt.set(t<L(4)-.15?r3:0);trav.visible=t<L(4)-.15&&r3<.995;const tp=rt.pt(Math.max(.001,r3));trav.position.copy(tp);trav.quaternion.setFromUnitVectors(up,tp.clone().normalize());const bk=back(X(3)-1.4,X(3)-.7,t);lon.scale.setScalar(Math.max(.01,bk));lon.visible=bk>.01&&t<L(4)+1;
    const dr=clamp((t-L(4)-3.0)/.55);kb.position.y=.55+(1-dr*dr)*14;kor.visible=t>L(4)+2.9&&t<L(5)+1.2;kor.scale.setScalar(1-sm(L(5)-.1,L(5)+1.1,t)+.001);kg.material.opacity=.55*sm(L(4)+3.4,L(4)+3.8,t)*(.8+.2*Math.sin(t*4));
    if(m==1)for(let i=0;i<ND;i++){const d=DP[i],u=clamp((t-L(5)-.4-d.d)/1.9),e=u*u*(3-2*u),r=20.35+5*Math.sin(e*Math.PI),n=d.p.clone().multiplyScalar(Math.sin((1-e)*d.w)/Math.sin(d.w)).add(d.q.clone().multiplyScalar(Math.sin(e*d.w)/Math.sin(d.w))).normalize();ob.position.copy(n).multiplyScalar(r+.2);ob.quaternion.setFromUnitVectors(up,n);qq.setFromAxisAngle(up,t+d.k);ob.quaternion.multiply(qq);ob.scale.setScalar(u>0?d.s*(1+.22*Math.sin(t*3+d.k)):.0001);ob.updateMatrix();rings.setMatrixAt(i,ob.matrix)}rings.instanceMatrix.needsUpdate=true;
    const a3=m==1&&t<L(4)-.15?1:0,ps=wp(0,SE,1.2),pl=wp(0,LO,2.6);K.lab('s','서울',ps.x,ps.y,ps.z,a3*sm(L(3)+.2,L(3)+.6,t));K.lab('l','런던',pl.x,pl.y,pl.z,a3*sm(X(3)-1.4,X(3)-1,t));
    K.hud('2026년 12월','13년 만에',m==1?sm(L(4)+.4,L(4)+.9,t)*(1-sm(L(5)-.8,L(5)-.3,t)):0);
    // 새색시
    if(m==2){const k=sm(L(7)+1.6,X(7)-.8,t);const ax=mix(-.4,-1.75,k)+.03*Math.sin(t*2);arm.rotation.x=ax;hg.rotation.x=mix(0,-Math.PI-ax+.15,k);bd.position.y=.06*Math.abs(Math.sin(t*2.2));bd.rotation.y=.12*Math.sin(t*.8);gm.position.y=.06*Math.abs(Math.sin(t*2.2+1));const s=Math.max(0,Math.sin(t*3.1));tw[0].material.opacity=.35+.35*s;tw[1].material.opacity=.9*s*s;for(let i=0;i<90;i++){const p=PT[i];ob.position.set(p[0]+Math.sin(t+p[3]),11*(1-((p[1]+t*.09)%1)),p[2]);ob.rotation.set(t+p[3],p[3],0);ob.scale.set(1,.35,1);ob.updateMatrix();petal.setMatrixAt(i,ob.matrix)}petal.instanceMatrix.needsUpdate=true}
    // 손과 장갑
    if(m==3){const w=sm(L(8)+1.0,L(8)+1.6,t)*(1-sm(X(8)+1.2,X(8)+1.8,t));F3.j[0].rotation.z=-.03+.14*w*Math.max(0,Math.sin((t-L(8))*3));th.rotation.y=mix(-.75,-.3,sm(X(9),L(10)+.8,t));const u=sm(L(10)+.5,X(10)-1.6,t),pt=Math.sin(clamp((t-X(10)+1.6)/.7)*Math.PI);gv.position.set(mix(12,-1.5,u),.66+1.6*Math.sin(u*Math.PI)*(1-u),1.2);gv.scale.set(1-.04*pt,1+.08*pt,1+.03*pt);gv.visible=t>L(9);
      for(let i=0;i<60;i++){const p=WF[i];ob.position.set(p[0]+.2*Math.sin(t+i),12-((p[1]+t*.1*p[2])%1)*9.6,-9.52);ob.rotation.set(0,0,0);ob.scale.setScalar(1);ob.updateMatrix();wf.setMatrixAt(i,ob.matrix)}wf.instanceMatrix.needsUpdate=true}}}
export const cues=(L,X,DUR)=>[...[...Array(5)].map((_,i)=>[.7+i*.42,'tick',.2]),[X(0)+.3,'rise',.18,2.4,60,150],[X(0)+.5,'thud',.3,48,.9],[X(0)+1.0,'clang',.12],[X(0)+1.35,'clang',.1],[X(0)+1.7,'clang',.08],[X(0)+1.6,'bell',.14,660,2],[L(3)+.4,'whoosh',.2,2.6,160,500],[X(3)-1.1,'coin',.24],[L(4)+3.5,'thud',.24,90,.4],[L(4)+3.6,'bell',.14,880,1.6],...[...Array(9)].map((_,i)=>[L(5)+.6+i*.22,'coin',.1]),...[...Array(8)].map((_,i)=>[L(6)+.4+i*.55,'bell',.05,700+(i*5%8)*110,.8]),[X(7)-.4,'bell',.14,1175,2],[L(10)+.7,'flap',.14],[X(10)-1.5,'pop',.16,300]];
