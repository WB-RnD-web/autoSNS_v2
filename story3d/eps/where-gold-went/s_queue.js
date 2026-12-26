import {sm,mix,path,back,clamp} from './lib.js';
export default function(K,L,X,DUR){const {T,R,S}=K;
  const st=K.stage('city',{sky:[[0,'gray'],[L(8)-1,'gold',4]],road:false,cars:false,open:44});
  const gold=new T.MeshStandardMaterial({color:0xffc22e,roughness:.24,metalness:.45,emissive:0xa86a00,emissiveIntensity:.5}),red=K.std(0xe0261c,.6,{emissive:0x8a0a05,emissiveIntensity:.5});
  const bandG=(k=1,n=40)=>new T.LatheGeometry([[.8,-.26],[.97,-.26],[1.06,-.14],[1.08,0],[1.06,.14],[.97,.26],[.8,.26],[.8,-.26]].map(v=>new T.Vector2(v[0]*k,v[1]*k)),n);
  const snowM=K.std(0xeef3f8,1),stone=K.std(0xb9b2a4,.85),dk=K.std(0x3c4654,.8);
  // 눈 덮인 은행 앞
  const sn=new T.Mesh(new T.CircleGeometry(64,40),snowM);sn.rotation.x=-Math.PI/2;sn.position.y=.06;sn.receiveShadow=true;S.add(sn);
  const bk=K.grp(0,0,-20);K.box(26,11,12,stone,0,0,0,bk);K.box(27.5,1.2,13.5,K.std(0x8f887c,.8),0,11,0,bk);K.box(27.8,.5,13.8,snowM,0,12.2,0,bk);
  for(const x of[-10,-6,6,10])K.cyl(.7,.8,8.2,0xd8d2c4,x,1,7.4,bk,18);K.box(26,1,4,stone,0,0,8,bk);K.box(26.5,1,4.6,stone,0,9.1,7.4,bk);
  const lit=new T.MeshStandardMaterial({color:0xffe2a6,emissive:0xffcf80,emissiveIntensity:.9});K.box(5.6,6.4,.3,lit,0,1,6.1,bk);K.box(.25,6.4,.4,dk,0,1,6.15,bk);for(const x of[-8,8])K.box(3,4.4,.3,lit,x,2.6,6.1,bk);
  const s1=K.sign('은행',7,2.3,'#24568f','#ffffff',200);s1.position.set(0,10.6,9.85);bk.add(s1);
  for(const [x,n,c] of[[-26,'양복점',0x8a6a52],[27,'식당',0x6d7a86],[-41,'다방',0x7a7468],[42,'문방구',0x8a7a5a]]){const g=K.grp(x,0,-18+Math.abs(x)*.18);K.box(13,8,9,c,0,0,0,g);K.box(13.4,.5,9.4,snowM,0,8,0,g);for(let i=0;i<11;i++)K.box(11,.34,.1,K.std(i%2?0x7d858d:0x90989f,.6),0,.3+i*.42,4.6,g);const s=K.sign(n,8,1.6,'#5a4a3c','#e8dcc4',150);s.position.set(0,6.3,4.75);g.add(s)}
  for(let i=0;i<9;i++){if(i==4)continue;K.cyl(.1,.14,7,0x6a6f76,-48+i*12,0,-9.4,S,8);K.box(1.6,.2,.4,0x6a6f76,-48+i*12+.6,6.9,-9.4)}
  // 줄: 문 앞에서 구불구불
  const NQ=430,way=i=>{const row=(i/43|0),k=i%43,x=(row%2?1:-1)*(k-21)*1.16;return i<5?[(i%2?.8:-.8),-9.2+i*1.1]:[x+(i%3-1)*.12,-3.4+row*2.7+(i%2)*.24]};
  const PP=[...Array(NQ)].map((_,i)=>way(i)),ks=PP.map((_,i)=>.88+((i*7)%6)*.05);
  const bG=new T.CapsuleGeometry(.38,.6,3,8);bG.translate(0,.68,0);const hG=new T.SphereGeometry(.3,9,7);hG.translate(0,1.52,0);const capG=new T.SphereGeometry(.33,9,5,0,6.3,0,1.5);capG.translate(0,1.56,0);const gG=new T.SphereGeometry(.13,7,5);gG.translate(.32,.95,.34);
  const W=K.std(0xffffff,.85),col=[0x4a5f80,0x7a4a42,0x5a6a52,0x8a7352,0x6a5a78,0x9a8f80,0x38424e],cc=[0x8a3a34,0x3a4a60,0xcfc6b4,0x4f5a48,0x9a7a4a];
  const Q=[K.inst(bG,W,NQ,(o,c,i)=>c.setHex(col[(i*5)%7])),K.inst(hG,W,NQ,(o,c,i)=>c.setHex([0xe9c9a4,0xf0d4b4,0xdab890][i%3])),K.inst(capG,W,NQ,(o,c,i)=>c.setHex(cc[(i*3)%5])),K.inst(gG,gold,NQ,()=>{})],ob=new T.Object3D();
  const lone=K.doll({color:0x4a5160,k:1.15,x:-19.4,z:-9});const bag=K.grp(-18.2,0,-8.4);K.rbox(1.1,.8,.4,.08,K.std(0x5a3a22,.6),0,.02,0,bag);K.box(.4,.12,.1,0x3a2414,0,.82,0,bag);
  const snow=K.fall(520,[80,30,50],new T.SphereGeometry(.11,5,4),new T.MeshBasicMaterial({color:0xffffff}));
  // 반지 산
  const NM=520,MT=[...Array(NM)].map((_,i)=>{const u=i/NM,rr=(1-u)*11+.4,a=i*2.399,d=Math.sqrt(R())*rr;return[Math.cos(a)*d,u*9.5+.5,Math.sin(a)*d,R()*3,R()*3,.9+R()*.5]});const mt=K.inst(bandG(1.25,10),gold,NM,(o,c)=>{const v=.8+R()*.35;c.setRGB(v,v,v)});
  const mg=K.glow(0xffd070,40,0,6,8,S,0),ball=K.add(new T.SphereGeometry(1,24,18),new T.MeshBasicMaterial({color:0xfffdf0,toneMapped:false}),0,0,0);

  // 은행 안(가까이 보는 자리)
  const IN=K.grp(0,600,0);K.box(40,.2,30,K.std(0x8f8676,.8),0,-.2,0,IN);K.box(40,16,.4,K.std(0xcbbfa6,.95),0,0,-9,IN);K.box(40,3.4,.3,K.std(0x7a5636,.8),0,0,-8.8,IN);
  for(const x of[-11,11]){K.box(6,6,.3,K.std(0xaec4d6,.4,{emissive:0x9fb6c9,emissiveIntensity:.5}),x,5,-8.75,IN);K.box(.2,6,.4,K.std(0x5a3a22),x,5,-8.7,IN);K.box(6.4,.3,.5,K.std(0x5a3a22),x,4.8,-8.7,IN)}
  const cs=K.sign('금 모으는 곳',7,1.5,'#f4ead2','#8a2a1c',180);cs.position.set(0,8.6,-8.5);IN.add(cs);
  const desk=K.std(0x9a6438,.5);K.box(26,3,5,desk,0,0,0,IN);K.box(27,.3,5.8,K.std(0xb87a46,.4),0,3,0,IN);
  const il=new T.PointLight(0xffdca8,120,46,1.5);il.position.set(2,12,9);IN.add(il);
  const brass=K.std(0xc99a44,.35,{metalness:.5,emissive:0x5a3a08,emissiveIntensity:.35});
  const sc=K.grp(0,3.3,0,IN);K.cyl(1.1,1.3,.35,brass,0,0,0,sc,28);K.cyl(.14,.2,4,brass,0,.3,0,sc,14);K.add(new T.SphereGeometry(.28,16,12),brass,0,4.4,0,sc);
  const beam=K.grp(0,4.1,0,sc);K.box(6.4,.16,.2,brass,0,-.08,0,beam);const pans=[-1,1].map(s=>{const g=K.grp(s*3.1,0,0,beam);for(const a of[0,2.1,4.2]){const w=K.cyl(.02,.02,2.5,brass,Math.cos(a)*.6,-2.45,Math.sin(a)*.6,g,5);w.rotation.z=Math.cos(a)*.24;w.rotation.x=-Math.sin(a)*.24}K.cyl(1.35,.95,.22,brass,0,-2.62,0,g,30);return g});
  for(let i=0;i<4;i++)K.cyl(.3,.32,.5-.06*i,K.std(0x9aa2aa,.4,{metalness:.5}),-.5+(i%2)*.8,-2.4,-.3+(i>>1)*.7,pans[1],16);
  // 접시에 오르는 반지: 돌반지(빨간 실), 결혼반지 한 쌍
  const mk=(p,k,th)=>{const g=K.grp(0,0,0,p),h=K.grp(0,0,0,g);K.add(bandG(k),gold,0,0,0,h);if(th){for(const z of[-.09,0,.09]){const c=K.add(new T.TorusGeometry(.36*k,.05,8,18),red,.94*k,0,z*k,h)}for(const s of[-1,1]){const b=K.add(new T.TorusGeometry(.24*k,.05,8,16),red,1.42*k,.06,s*.26*k,h);b.rotation.x=Math.PI/2;const e=K.cyl(.045,.045,.7*k,red,1.45*k,-.68*k,s*.16*k,h,6);e.rotation.x=s*.35}}g.h=h;return g};
  const pr=[mk(pans[0],.62,1),mk(pans[0],.5,0),mk(pans[0],.5,0)];
  // 새색시와 보따리
  const br=K.doll({color:0x3f9a62,k:2.3,x:-4.6,y:0,z:-3.4},IN);br.position.y=2.2;K.cyl(.4,.92,1.0,K.std(0xc9283c,.8),0,.0,0,br,22);K.add(new T.SphereGeometry(.33,16,12,0,6.3,0,1.7),K.std(0x2a201c,.7),0,1.55,-.03,br);K.add(new T.SphereGeometry(.13,10,8),K.std(0x2a201c,.7),0,1.5,-.36,br);
  const bun=K.grp(-3.4,3.3,.4,IN);const cloth=K.add(new T.CylinderGeometry(1.9,1.8,.1,28),K.std(0xd8455a,.9),0,.05,0,bun);const flaps=[0,1,2,3].map(i=>{const h=K.grp(0,.1,0,bun);h.rotation.y=i*Math.PI/2+.4;const f=K.box(1.7,.06,1.7,K.std([0xe0566a,0xc93a50][i%2],.9),0,0,0,h);f.geometry.translate(1.1,0,0);return h});
  const jew=[...Array(9)].map((_,i)=>{const g=mk(bun,.4+(i%3)*.08,0);g.position.set(Math.cos(i*2.4)*(.3+i*.08),.3+(i%3)*.18,Math.sin(i*2.4)*(.3+i*.08));g.h.rotation.set(i,i*2,0);return g});const keep=mk(IN,.42,0),kg=K.glow(0xffe09a,2.2,-4.6,4.75,-1.8,IN,.6);
  // 할아버지 마고자
  const gp=K.doll({color:0x6d8f86,k:2.7,x:4.4,y:2.0,z:-3.2,hat:0x4a4038},IN);K.add(new T.SphereGeometry(.2,12,10),K.std(0xf4f2ec,.9),0,1.38,.2,gp).scale.set(1,1.2,.7);K.box(.06,.72,.05,K.std(0x4f6d66,.9),0,.36,.31,gp);const but=[.88,.66,.44].map((y,i)=>K.add(new T.SphereGeometry(.085,14,10),gold,.0,y,.36,gp));const dish=K.grp(1.2,3.3,1.0,IN);K.cyl(1.5,1.1,.24,K.std(0xf1ece0,.4),0,0,0,dish,30);const fb=K.add(new T.SphereGeometry(.26,18,14),gold,0,0,0,IN);
  // 통장
  const pb=K.grp(0,3.3,1.2,IN),paper=K.tex(512,360,(x,w,h)=>{x.fillStyle='#fbf6e6';x.fillRect(0,0,w,h);x.strokeStyle='#9fb4a0';x.lineWidth=3;for(let i=0;i<8;i++){x.beginPath();x.moveTo(20,60+i*38);x.lineTo(w-20,60+i*38);x.stroke()}x.fillStyle='#7a8a9a';for(let i=0;i<4;i++){x.fillRect(36,76+i*38,110,14);x.fillRect(200,76+i*38,130,14)}x.fillStyle='#b0301e';x.font='800 40px P';x.fillText('금값',36,254);x.fillText('58,000원',250,254)});
  const pL=K.grp(0,0,0,pb),pR=K.grp(0,0,0,pb);const pm=new T.MeshStandardMaterial({map:paper,roughness:.9});const cov=K.std(0x2f6a4a,.7);
  for(const [g,s] of[[pL,-1],[pR,1]]){K.box(5.2,.1,3.7,cov,s*2.6,0,0,g);const q=new T.Mesh(new T.PlaneGeometry(5,3.5),pm);q.rotation.x=-Math.PI/2;q.position.set(s*2.55,.12,0);g.add(q)}

  // 손: 나무 인형의 큰 손
  const HD=K.grp(0,600,200);K.box(40,.3,24,K.std(0x8a5a34,.55),0,-.3,0,HD);K.box(60,24,.4,K.std(0x5a4a3c,1),0,-2,-13,HD);const bwin=K.box(12,9,.3,K.std(0xcfe0ee,.5,{emissive:0xb9cedf,emissiveIntensity:.8}),-9,3,-12.6,HD);K.box(.4,9,.5,K.std(0x4a3020),-9,3,-12.4,HD);K.box(12,.4,.5,K.std(0x4a3020),-9,7.2,-12.4,HD);
  const hl=new T.PointLight(0xffe2b8,60,40,1.5);hl.position.set(-3,9,7);HD.add(hl);
  const skin=K.std(0xd8aa7c,.62),jt=K.std(0xc08e60,.6);
  const fin=(p,x,z,ln,rr,bend,m=1)=>{const g=K.grp(x,0,z,p);let q=g;[.44,.32,.24].forEach((f,i)=>{const l=ln*f,h=K.grp(i?ln*[.44,.32][i-1]:0,0,0,q);h.rotation.z=-bend[i];K.add(new T.SphereGeometry(rr*(i==1?1.24*m:1.1),16,12),jt,0,0,0,h);const c=K.add(new T.CapsuleGeometry(rr*(1-.08*i),l*.72,6,14),skin,l/2,0,0,h);c.rotation.z=Math.PI/2;q=h});return g};
  const h1=K.grp(-1.5,.62,1.2,HD);K.add(new T.SphereGeometry(1,24,18),skin,-1.7,.1,0,h1).scale.set(1.95,.52,1.45);K.rbox(2.6,.8,2.5,.36,skin,-1.0,-.4,0,h1);
  fin(h1,.3,-1.02,2.5,.3,[.05,.18,.12]);fin(h1,.45,-.34,2.85,.32,[.03,.16,.12]);const F3=fin(h1,.4,.36,2.7,.31,[.03,.12,.12],1.16);fin(h1,.15,1.02,2.1,.27,[.06,.2,.14]);const th=fin(h1,-1.9,1.3,2.3,.34,[.1,.12,.1]);th.rotation.y=-.75;
  const sl=K.add(new T.CylinderGeometry(1.15,1.3,3.2,24),K.std(0x8a3d4a,.95),-4.9,.15,0,h1);sl.rotation.z=Math.PI/2;for(let i=0;i<5;i++){const e=K.add(new T.TorusGeometry(1.16,.13,8,24),K.std(0xa04c5a,.95),-3.4-i*.26,.15,0,h1);e.rotation.y=Math.PI/2}
  const rg=mk(HD,.42,0);rg.h.rotation.z=Math.PI/2;
  const h2=K.grp(0,0,0,HD);K.add(new T.SphereGeometry(1,22,16),skin,1.35,1.15,2.9,h2).scale.set(1.15,.7,1.35);const p1=fin(h2,.85,2.1,2.3,.27,[.25,.35,.3]);p1.position.y=1.35;p1.rotation.y=1.95;const p2=fin(h2,1.7,2.0,2.1,.28,[.3,.1,.1]);p2.position.y=.75;p2.rotation.y=2.25;
  const sl2=K.add(new T.CylinderGeometry(1.15,1.35,3.4,24),K.std(0x8a3d4a,.95),2.0,1.35,5.4,h2);sl2.rotation.set(Math.PI/2+.05,0,-.22);

  const I=(t,x,y,z,a,b,c)=>[t,x,600+y,z,a,600+b,c],H=(t,x,y,z,a,b,c)=>[t,x,600+y,200+z,a,600+b,200+c];
  const cuts=[[0,[[0,-26,2.6,14,3,6.2,-14],[X(0),-10,3.6,17,1,5.6,-14],[L(1)+1.6,-13.5,2.4,.5,-18.9,2.1,-10],[X(1)+.3,-15,2.2,-1.4,-18.9,1.9,-10],[L(2)+1.9,-8,3.2,6,4,2.0,-5],[X(2)+.8,8,2.6,3.6,-6,1.6,-4.2]]],
   [L(3)-.15,[I(L(3)-.15,-5.6,8.6,10,-1.4,5.4,0),I(X(3)+.4,-4.4,8.0,7.6,-2.0,4.9,0)]],
   [L(4)-.15,[H(L(4)-.15,-4.4,8.6,7.6,-1.0,.2,1.4),H(X(4),-1.4,7.4,6.4,-.2,.2,1.6),H(X(4)+2.6,.4,6.6,6.2,.8,.5,1.4)]],
   [L(5)-.15,[I(L(5)-.15,-6.6,8.4,10,-3.8,4.6,-1),I(X(5)+.5,-4.4,8.2,7.2,-3.8,4.2,-1)]],
   [L(6)-.15,[I(L(6)-.15,2.4,7.4,8.0,4.0,5.6,-3),I(L(6)+2.6,3.2,6.4,5.0,4.2,5.0,-3),I(X(6)+1,.8,8.2,9.2,2.4,4.2,-1)]],
   [L(7)-.15,[I(L(7)-.15,-2.6,10,8.6,0,3.1,1.4),I(X(7)+.5,2.0,9.6,7.6,.6,3.1,1.4)]],
   [L(8)-.15,[[L(8)-.15,13,2.2,3.4,-4,1.6,-4],[L(8)+2,15,8,18,-2,1.6,-4],[X(8)+.6,22,25,42,0,2,2],[L(9)+3,-8,13,46,0,6,2],[X(9)+1,-17,10,42,0,5,3],[L(10)+1,-12,9,40,0,5.2,4],[DUR,-3,8,34,0,5.4,6]]]];
  const cut=t=>{let c=cuts[0];for(const q of cuts)if(t>=q[0])c=q;return path(c[1],t)};
  return t=>{const c=cut(t),far=c[1]>300;K.cam(c.slice(0,3),c.slice(3,6),42);st.up(t,far?{ext:14,at:[c[3],600,c[5]],near:60,far:900}:{ext:46,at:[0,0,0],near:60,far:900});if(far){K.sun.intensity=.9;K.hemi.intensity=1.1}K.film(.48);K.note('',0);
    snow(t,.13,far?0:c[0]*.5,0,c[2]-37,far?0:1);
    // 줄
    const n1=sm(L(2)-.2,X(2)+.6,t)*46,n2=sm(L(8)-.4,X(8)+.8,t)*NQ;
    for(let i=0;i<NQ;i++){const on=i<Math.max(n1,n2)&&!far,p=PP[i];ob.position.set(p[0]+.05*Math.sin(t*1.4+i),.06+.05*Math.abs(Math.sin(t*2.2+i*1.7)),p[1]);ob.rotation.set(0,Math.sin(i*3.1)*.5+(t>L(9)?0:Math.PI),0);ob.scale.setScalar(on?ks[i]*back(0,1,clamp(Math.max(n1,n2)-i)):.0001);ob.updateMatrix();for(const q of Q)q.setMatrixAt(i,ob.matrix)}Q.forEach(q=>q.instanceMatrix.needsUpdate=true);
    // 저울
    const ds=[L(3)+.7,L(3)+2.7,L(3)+3.1],w=ds.reduce((a,d)=>a+back(d+.35,d+.9,t),0)/3,drop=(g,d,x,z,y0)=>{const u=sm(d,d+.4,t);g.visible=t>d;g.position.set(x,mix(1.6,y0,u*u),z);g.h.rotation.set(1.2*(1-u),t*3*(1-u),.25)};
    beam.rotation.z=mix(-.16,.10,w)+.015*Math.sin(t*3);pans.forEach(g=>g.rotation.z=-beam.rotation.z);drop(pr[0],ds[0],-.45,.3,-2.15);drop(pr[1],ds[1],.55,.35,-2.2);drop(pr[2],ds[2],.35,-.4,-2.12);
    sc.position.set(t>L(5)-.15&&t<L(6)-.15?6:t>L(6)-.15&&t<L(7)-.15?-5.4:0,3.3,0);
    // 손
    const pull=sm(L(4)+1.2,X(4)+.2,t),out=sm(X(4)+.5,X(4)+2.0,t),wg=Math.sin(t*5.5)*.05*pull*(1-out);
    const rx=mix(mix(-.02,.62,pull)+wg,2.5,out);rg.position.set(-1.1+rx,.62-.02*rx+out*1.0,1.56);rg.h.rotation.set(Math.sin(t*5.5)*.25*pull*(1-out),0,Math.PI/2+.06);h2.position.set(-1.35+rx,.35+out*1.0+(1-sm(L(4),L(4)+1.1,t))*2.4,1.66+(1-sm(L(4),L(4)+1.1,t))*2.6);
    // 보따리
    const op=sm(L(5)+.8,L(5)+2.2,t),b5=t>L(5)-.2&&t<L(6)-.15;flaps.forEach((f,i)=>f.children[0].rotation.z=mix(2.5,.05,op)+.02*i);bun.visible=b5;br.visible=b5;jew.forEach((g,i)=>{const k=back(L(5)+1.6+i*.12,L(5)+2.1+i*.12,t);g.visible=k>.01;g.scale.setScalar(Math.max(.01,k));g.position.y=.3+(i%3)*.18+.7*Math.sin(clamp((t-L(5)-1.6-i*.12)/.5)*Math.PI)});keep.visible=b5;keep.position.set(-4.6,4.75+.05*Math.sin(t*3),-1.9);keep.h.rotation.set(1.35,0,.25*Math.sin(t*1.4));kg.material.opacity=.4;kg.visible=b5;
    // 금단추
    const b6=t>L(6)-.2&&t<L(7)-.15,pop=L(6)+3.0,u=clamp((t-pop)/1.1);gp.visible=b6;but[0].visible=t<pop;fb.visible=b6&&t>pop;fb.position.set(mix(4.4,1.2,u),mix(4.38,3.72,u)+Math.sin(u*Math.PI)*2.2+.5*Math.abs(Math.sin(clamp((t-pop-1.1)/.5)*Math.PI)),mix(-2.2,1.0,u));dish.visible=b6;
    pr.forEach((g,i)=>g.visible=g.visible&&!(t>L(7)));
    // 통장
    const b7=t>L(7)-.2&&t<L(8)-.15,o7=sm(L(7)+.1,L(7)+1.3,t);pb.visible=b7;pL.rotation.z=-mix(Math.PI-.05,0,o7);sc.visible=!b7;
    // 반지 산
    const f9=sm(L(9),X(9)-1,t),su=sm(L(10)+.6,DUR-.9,t);mt.visible=f9>0;for(let i=0;i<NM;i++){const m=MT[i],k=clamp((f9*1.25-i/NM)/.25),a=su*(3+i%5);const e=1-su;ob.position.set((m[0]*Math.cos(a)-m[2]*Math.sin(a))*e,mix(m[1]+(1-k*k)*36,6.5,su),(m[0]*Math.sin(a)+m[2]*Math.cos(a))*e+4);ob.rotation.set(m[3]+(1-k)*8,m[4],su*6);ob.scale.setScalar(k>0?m[5]*(1-.75*su):.0001);ob.updateMatrix();mt.setMatrixAt(i,ob.matrix)}mt.instanceMatrix.needsUpdate=true;
    mg.position.set(0,7,6);mg.material.opacity=.3*f9+.55*su;ball.position.set(0,6.5,4);const bs=2.6*su*su;ball.visible=bs>.02;ball.scale.setScalar(Math.max(.01,bs));
    K.hud('6천만 개','한 돈짜리 반지로 치면',sm(L(9)+2.6,L(9)+3.2,t)*(1-sm(X(9)+.6,X(9)+1.2,t)));}}
export const cues=(L,X,DUR)=>[[0,'wind',.08,DUR,300,1,1],[L(3)+1.1,'coin',.26],[L(3)+3.1,'coin',.2],[L(3)+3.5,'coin',.18],[X(4)+.7,'bell',.16,990,1.4],[L(5)+1.7,'coin',.16],[L(5)+2.2,'coin',.14],[L(5)+2.6,'coin',.12],[L(6)+3.0,'pop',.22,420],[L(6)+4.1,'coin',.26],[L(7)+.6,'flap',.2],[L(7)+2.4,'coin',.16],...[...Array(6)].map((_,i)=>[L(8)+.4+i*.5,'thud',.08,120+i*8,.2]),...[...Array(12)].map((_,i)=>[L(9)+.6+i*.36,'coin',.1+.01*(i%3)]),[L(10)+.7,'rise',.2,2.2,180,620]];
