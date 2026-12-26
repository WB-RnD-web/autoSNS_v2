import {sm,mix,path,back,clamp} from './lib.js';
export default function(K,L,X,DUR){const {T,R,S,C}=K,DG=Math.PI/180;
  // 바다 쪽(-z)이 동쪽, 오른쪽(+x)이 남쪽, 왼쪽이 북쪽
  const st=K.stage('sea',{sky:[[0,'dusk'],[L(1)+3.2,'gold',3],[L(2)+.4,'day',4]],wave:.4,coast:false,ext:75,at:[0,0,30]}),cl=S.children.filter(o=>o.isSprite);
  K.cyl(230,236,4,0xe9d3a0,0,-2.9,258,S,90);const wet=K.cyl(233,239,3.6,0xc9b287,0,-2.75,258,S,90);
  K.pine(15,i=>[(i%2?-1:1)*(44+(i>>1)*7+(i%3)*3),44+(i%4)*9,11+i%4*3,1],0x3f7a52);
  // 북쪽에 튀어나온 곶과 등대(호미곶), 남쪽의 우체통(간절곶)
  const cape=new T.Mesh(new T.DodecahedronGeometry(1,1),K.std(0x8f9a6a,1,{flatShading:true}));cape.scale.set(15,4,17);cape.position.set(-28,-.3,24);cape.castShadow=cape.receiveShadow=true;S.add(cape);
  const li=K.grp(-27,3.2,16);const lh=K.lighthouse({h:15},li);
  const mb=K.grp(16.5,1,29);{const r=K.std(0xe0352b,.45);K.box(7.4,1.1,7.4,0xf1ece0,0,0,0,mb);K.rbox(5.8,9,5.8,.6,r,0,1.1,0,mb);const q=K.add(new T.CylinderGeometry(2.9,2.9,5.8,28,1,false,0,Math.PI),r,0,10.1,0,mb);q.rotation.set(Math.PI/2,0,Math.PI/2);K.box(4,.7,.2,0x2a1512,0,8.2,2.92,mb);K.box(3.2,2.6,.2,0xfff6df,0,4,2.92,mb)}
  // 푯말
  const post=(txt,x,z,w,ry)=>{const g=K.grp(x,1,z);g.rotation.y=ry;K.box(.45,6.4,.45,0x7a5230,0,0,0,g);K.rbox(w+.5,2.9,.35,.12,0x9a6a3c,0,4.2,.1,g);const s=K.sign(txt,w,2.5,'#f6e3b8','#3a2413');s.position.set(0,5.65,.32);g.add(s);return g};
  post('동쪽',0,44,6,0);post('남쪽',19.5,46,5,-.32);post('북쪽',-19.5,46,5,.32);
  const ma=K.doll({color:0xe0567a,x:-6.6,y:1.1,z:35.5,k:2.7}),pa=K.doll({color:0x3f77c9,hat:0x2a3f66,x:5.6,y:1.1,z:35.5,k:2.8});
  // 해 셋: 각도는 가운데(동쪽)에서 남쪽으로 +
  const pt=K.tex(128,512,(x,w,h)=>{for(let i=0;i<420;i++){const y=R()*h,k=.3+.7*(1-y/h),d=(R()+R()+R()-1.5)/1.5*w*.5*k;x.globalAlpha=.3+.6*R();x.fillStyle='#ffe0a0';x.beginPath();x.ellipse(w/2+d,y,4+R()*10*k,1+R()*1.6,0,0,7);x.fill()}});
  const mk=(an,c,r)=>{const m=new T.MeshBasicMaterial({color:c,fog:false,toneMapped:false}),q=new T.Mesh(new T.SphereGeometry(r,40,28),m);S.add(q);const g=K.glow(c,r*4.6,0,0,0,q,.7),dx=Math.sin(an*DG),dz=-Math.cos(an*DG);const pg=new T.PlaneGeometry(60,520,1,12);pg.rotateX(-Math.PI/2);pg.translate(0,0,-310);const pm=new T.MeshBasicMaterial({map:pt,color:c,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false}),p=new T.Mesh(pg,pm);p.rotation.y=-an*DG;S.add(p);
    return k=>{const v=k>.01;q.visible=p.visible=v;if(!v)return;const y=mix(-r*1.1,r*1.35,k);q.position.set(C.position.x+dx*3000,y,C.position.z+dz*3000);p.position.set(C.position.x,.9,C.position.z);pm.opacity=.7*k;g.material.opacity=.7*k;q.LX=q.position}};
  const win=mk(28,0xff6a2a,250),spr=mk(0,0xffb43c,250),smr=mk(-30,0xffe04a,250);
  const lp=(an,h=560)=>[C.position.x+Math.sin(an*DG)*3000,h,C.position.z-Math.cos(an*DG)*3000];
  // 아침 햇살이 닿는 금
  const W=K.grp(0,1.5,0),gr=f=>(q=>{q.wrapS=q.wrapT=T.ClampToEdgeWrapping;return q})(K.tex(64,4,(x,w,h)=>{const q=x.createLinearGradient(0,0,w,0);f.forEach(([a,c])=>q.addColorStop(a,c));x.fillStyle=q;x.fillRect(0,0,w,h)})),wm=[];
  const fl=(w,x,o,f)=>{const q=new T.PlaneGeometry(w,150,1,20);q.rotateX(-Math.PI/2);const m=new T.MeshBasicMaterial({map:gr(f),transparent:true,depthWrite:false,fog:false});m.o=o;wm.push(m);const e=new T.Mesh(q,m);e.position.x=x;W.add(e)};
  fl(8,0,1,[[0,'rgba(255,160,30,0)'],[.45,'rgba(255,190,50,1)'],[1,'rgba(255,190,80,0)']]);fl(60,34,.6,[[0,'rgba(255,205,90,1)'],[1,'rgba(255,205,90,0)']]);
  const sweep=(an,a,b,p0,p1,t)=>{const k=sm(a,b,t),v=sm(a-.3,a+.3,t)*(1-sm(b+.5,b+1.3,t)),e=mix(p0,p1,k);if(v<.01)return;W.visible=true;W.rotation.y=Math.PI/2-an*DG;W.position.set(Math.sin(an*DG)*e,1.5,-Math.cos(an*DG)*e);wm.forEach(m=>m.opacity=m.o*v)};
  const pj=(an,x,z)=>Math.sin(an*DG)*x-Math.cos(an*DG)*z;
  // 뼘 재는 손
  const hs=K.std(0xf2b983,.7,{emissive:0x7a4a22,emissiveIntensity:.3}),hand=()=>{const g=K.grp(0,0,0);const pm=K.add(new T.SphereGeometry(1,20,14),hs,0,-1.2,0,g);pm.scale.set(2.6,2.4,.8);[[-1.2,2.7,.86],[-.44,3.7,.8],[.04,4.1,.82],[.5,3.7,.78],[1.12,2.9,.7]].forEach(([a,l,w],i)=>{const f=K.add(new T.CapsuleGeometry(w,l,6,12),hs,0,0,0,g);const d=i==0||i==4?1.4:1.9;f.position.set(Math.sin(a)*(d+l/2)*1.05,-1+Math.cos(a)*(d+l/2)*.95,0);f.rotation.z=-a});return g},H=[-20,0,20].map(hand);
  const hop=(t,a)=>t>a?Math.max(0,1-(t-a)/1.8)*Math.abs(Math.sin((t-a)*5.5)):0;
  const cam=[[0,-26,17,92,-6,7,10],[X(0),0,10.5,78,0,8.5,0],[L(1)+2.4,0,10,77,1.5,8.6,0],[X(1),1,10,76,10,8.8,0],[L(2)+1.8,0,10,78,0,9,0],[X(2),0,10.5,80,0,9,0],[L(3)+1,1,17.5,80,1,6.4,10],[X(3),3,18.5,78,1,6.4,10],[X(4),-3,17.5,78,-1,6.6,10],[L(5)+1.6,0,9.5,78,0,9.6,0],[DUR,0,9.3,75,0,9.6,0]];
  return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),48);st.up(t);K.hud('','',0);K.note('',0);wet.position.y=-.95+.1*Math.sin(t*.9);
    cl.forEach(q=>q.material.opacity=.55);
    const w=sm(L(1)+3.1,L(1)+5.4,t)*(1-sm(L(4)-.3,L(4)+.9,t))+sm(L(5)+.2,L(5)+1.7,t),p=sm(L(2)+.2,L(2)+1.8,t)*(1-sm(L(3)-.6,L(3)+.7,t))+sm(L(4)+.2,L(4)+1.5,t)*(1-sm(L(5)-.4,L(5)+.8,t)),m=sm(L(2)+2.5,L(2)+4.2,t)*(1-sm(L(3)-.6,L(3)+.7,t))+sm(L(5)+.2,L(5)+1.7,t);win(w);spr(p);smr(m);
    W.visible=false;const a3=L(3)+1.2,b3=X(3)-.3,g3=pj(28,16.5,29),h3=pj(28,-27,16);sweep(28,a3,b3,g3+34,h3-4,t);const a4=L(4)+.6,b4=X(4)+.2,g4=pj(0,16.5,29),h4=pj(0,-27,16);sweep(0,a4,b4,h4+30,g4-4,t);
    const tk=(a,b,p0,p1,p)=>{const u=clamp((p0-p)/(p0-p1));let lo=0,hi=1;for(let i=0;i<14;i++){const q=(lo+hi)/2;q*q*(3-2*q)<u?lo=q:hi=q}return a+(b-a)*lo};
    const mg=hop(t,tk(a3,b3,g3+34,h3-4,g3))+hop(t,tk(a4,b4,h4+30,g4-4,g4)),lg=hop(t,tk(a3,b3,g3+34,h3-4,h3))+hop(t,tk(a4,b4,h4+30,g4-4,h4));const go=sm(L(5)+.1,L(5)+1.1,t);mb.position.y=1+3.4*mg-14*go;li.position.y=3.2+3.4*lg-24*go;cape.position.y=-.3-7*go;mb.visible=li.visible=cape.visible=go<.99;lh.up(t,0);
    const tn=.75*sm(L(1)+2.6,L(1)+3.4,t)*(1-sm(L(2),L(2)+.6,t));ma.rotation.y=pa.rotation.y=-tn;ma.position.y=1.1+.25*Math.abs(Math.sin(t*2.1))*sm(L(2),L(2)+.5,t);pa.position.y=1.1+.25*Math.abs(Math.sin(t*2.1+1))*sm(L(2),L(2)+.5,t);
    H.forEach((g,i)=>{const b=L(5)+3.1+i*.85,k=back(b,b+.55,t),an=(-19.6+i*19.2-.8)*DG;g.visible=k>.01;g.scale.setScalar(Math.max(.01,k)*1.02);g.position.set(C.position.x+Math.sin(an)*34,C.position.y+2.3,C.position.z-Math.cos(an)*34);g.rotation.y=-an});
    const f=sm(L(3)-.4,L(3)+.2,t),l5=sm(L(5)+1.4,L(5)+1.9,t)*(1-sm(DUR-.7,DUR-.4,t));
    K.lab('w','겨울 해',...lp(28,620),sm(L(1)+5,L(1)+5.5,t)*(1-f)+l5);K.lab('p','봄가을 해',...lp(0,620),sm(L(2)+1.5,L(2)+2,t)*(1-f));K.lab('s','여름 해',...lp(-30,620),sm(L(2)+3.9,L(2)+4.4,t)*(1-f)+l5);
    const l3=sm(L(3)+.9,L(3)+1.4,t)*(1-sm(X(4)+.2,X(4)+.6,t));K.lab('g','간절곶',mb.position.x,14.4,29,l3);K.lab('h','호미곶',-27,19.4,16,l3)}}
export const cues=(L,X,DUR)=>[[0,'wind',.09,DUR,380,.8,1],[L(0)+2.6,'pop',.14,420],[L(1)+3.2,'rise',.18,2,200,480],[L(1)+5.2,'bell',.22,587,2],[L(2)+.4,'rise',.12,1.3,260,520],[L(2)+1.7,'bell',.2,660,1.8],[L(2)+2.7,'rise',.12,1.3,300,620],[L(2)+4.1,'bell',.2,784,1.8],[L(3)+1.2,'whoosh',.18,2.6,180,700],[L(3)+3,'bell',.24,660,1.6],[X(3)-1.2,'pop',.2,420],[L(4)+.6,'whoosh',.16,1.8,180,700],[L(4)+1.9,'bell',.24,587,1.6],...[0,1,2].map(i=>[L(5)+3.2+i*.85,'pop',.28,460+i*90])];
