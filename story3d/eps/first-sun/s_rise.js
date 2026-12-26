import {sm,mix,path,back,clamp} from './lib.js';
export default function(K,L,X,DUR){const {T,R,S,C}=K;
  const A=X(4)+3.45;                                       // 답이 눈으로 먼저 벌어지는 때
  const st=K.stage('sea',{sky:[[0,'gold'],[L(1)+1.1,'night',2.4],[A-.5,'gold',3.2]],wave:.5,coast:false,ext:80});const cl=S.children.filter(o=>o.isSprite),dT=new T.Color(0x5b74c8),dH=new T.Color(0xffa866),dF=new T.Color(0xf0b088);
  // 커다란 해(멀리 바다 끝) + 물 위 햇빛 길
  const sm1=new T.MeshBasicMaterial({color:0xff6a24,fog:false,toneMapped:false}),sun=new T.Mesh(new T.SphereGeometry(700,48,32),sm1);S.add(sun);
  const g1=K.glow(0xff8a3a,3300,0,0,0,sun,.75);
  const pt=K.tex(256,1024,(x,w,h)=>{for(let i=0;i<900;i++){const y=R()*h,k=.25+.75*(1-y/h),d=(R()+R()+R()-1.5)/1.5*w*.5*k;x.globalAlpha=.25+.6*R();x.fillStyle=R()<.5?'#ffd08a':'#ff9a4a';x.beginPath();x.ellipse(w/2+d,y,8+R()*22*k,1+R()*2.2,0,0,7);x.fill()}});
  const pg=new T.PlaneGeometry(150,900,1,24);pg.rotateX(-Math.PI/2);pg.translate(0,0,-470);const pth=K.grp(0,1,0),pm=new T.Mesh(pg,new T.MeshBasicMaterial({map:pt,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false}));pth.add(pm);
  // 별
  const n=700,a=new Float32Array(n*3);for(let i=0;i<n;i++){const q=R()*6.28,u=.06+R()*.9,e=Math.sqrt(1-u*u);a.set([Math.cos(q)*e*3000,u*3000,Math.sin(q)*e*3000],i*3)}
  const sg=new T.BufferGeometry();sg.setAttribute('position',new T.BufferAttribute(a,3));const stm=new T.PointsMaterial({color:0xffffff,size:42,map:K.glowT,transparent:true,depthWrite:false,fog:false}),stars=new T.Points(sg,stm);stars.frustumCulled=false;S.add(stars);
  // 바위섬: 울퉁불퉁하게 깎고 위쪽 평평한 데만 풀빛
  const rock=(h,r,top,x,z,sd,p)=>{let g=new T.CylinderGeometry(r*top,r,h,26,12);g.translate(0,h/2,0);const P=g.attributes.position;for(let i=0;i<P.count;i++){const X0=P.getX(i),y=P.getY(i),Z=P.getZ(i),q=Math.atan2(Z,X0),k=1+.13*Math.sin(q*5+sd+y*.18)+.1*Math.sin(q*9+sd*2+y*.5)+.09*Math.sin(y*1.3+q*3);P.setXYZ(i,X0*k,y+(y>h*.7?1.3*Math.sin(q*3+sd):0),Z*k)}g=g.toNonIndexed();g.computeVertexNormals();const N=g.attributes.normal,Q=g.attributes.position,c=new Float32Array(Q.count*3),o=new T.Color();for(let i=0;i<Q.count;i+=3){const y=(Q.getY(i)+Q.getY(i+1)+Q.getY(i+2))/3,v=.85+.3*Math.abs(Math.sin(i*1.7));if(N.getY(i)>.42&&y>h*.3||y>h*.93)o.setRGB(.2*v,.36*v,.12*v);else o.setRGB(.4*v,.3*v,.22*v);for(let j=0;j<3;j++)c.set([o.r,o.g,o.b],(i+j)*3)}g.setAttribute('color',new T.BufferAttribute(c,3));return K.add(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.95}),x,-2,z,p)};
  const foam=(r,p,x=0,z=0)=>{const q=new T.Mesh(new T.RingGeometry(r*.9,r*1.22,40),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.5,depthWrite:false}));q.rotation.x=-Math.PI/2;q.position.set(x,.75,z);p.add(q);return q};
  const isl=[K.grp(-38,0,-24),K.grp(0,0,-24),K.grp(38,0,-24)],[dok,hom,jeo]=isl;
  // 독도: 뾰족한 서도, 넓적한 동도와 하얀 등대, 지키는 사람들
  rock(29,12.5,.12,-9,-2,1,dok);rock(19,12.5,.55,12,0,4,dok);foam(13,dok,-9,-2);foam(13,dok,12,0);rock(5,2.6,.2,1.5,7,2,dok);
  K.cyl(1.1,1.35,6,0xffffff,14,17,-3,dok,16);K.cyl(1.25,1.25,.4,0x33404c,14,23,-3,dok,16);const lm=K.std(0xfff0b0,.5,{emissive:0xffe08a,emissiveIntensity:1.6});K.cyl(.7,.7,1.2,lm,14,23.3,-3,dok,12);K.cyl(.1,1,.9,0xd8372c,14,24.5,-3,dok,16);
  const gd=[0,1,2,3].map(i=>K.doll({color:0x3f78d8,hat:0x24407c,x:7.2+i*2.1,y:17.2,z:4.2-Math.abs(i-1.5)*.7,k:1.35},dok));
  // 호미곶: 푸른 곶과 등대
  rock(6,14,.86,0,0,7,hom);foam(14.5,hom);K.lighthouse({h:19,x:2,z:-1},hom).position.y=4;K.pine(7,i=>[-9+i*1.1-(i%2)*2,-3+(i%3)*2.6,6+i%3*1.6,4],0x3f7a52,hom);
  // 정동진: 모래밭과 기차
  {const c=K.cyl(15,16,4,0xe6cf98,0,-1.4,0,jeo,40);foam(16,jeo)}K.rail(27,0,1,0,jeo).position.y=2.6;const tr=K.train({kind:'steam',n:2,color:0x2f7f5a},jeo);tr.scale.setScalar(1.12);tr.position.set(6,2.9,1);K.pine(6,i=>[-11+i*4.4,-6-(i%2)*2,8+i%3*2,2.4],0x3f7a52,jeo);
  const boat=K.ship({kind:'fishing',len:24,wake:false}),bl=[-3,0,3,6].map(x=>K.glow(0xfff0b8,7,x-3,10,0,boat,0));
  const gull=K.birds(8);
  const cam=[[0,0,6,62,0,18,-60],[X(0),4,8,52,2,18,-60],[L(2),12,9,44,6,9,-12],[X(2),16,11,46,6,9,-14],[L(4),0,17,78,0,9,-24],[X(4)+2.6,2,15,70,0,9.5,-24],[L(5)+.4,-33,9,44,-37,14.5,-24],[L(6),-47,12,40,-37,15,-24],[L(7),-34,19.5,21,-29,20.5,-20],[DUR,-24,20.5,12,-27.5,21.6,-22]];
  return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),44);st.up(t);K.hud('','',0);K.note('',0);
    const up1=back(-.8,2.4,t)*(1-sm(L(1)+.8,L(1)+3.1,t)),up2=sm(A,A+2.2,t),k=t<A-.2?up1:up2;
    let dx=0,dz=-1;if(t>A-.3){dx=dok.position.x+1+10*sm(X(5),L(7),t)-C.position.x;dz=dok.position.z-C.position.z;const m=Math.hypot(dx,dz);dx/=m;dz/=m}
    const F=3400,sy=mix(-900,t<A?470:380+230*sm(A+2,DUR,t),k);sun.position.set(C.position.x+dx*F,sy,C.position.z+dz*F);sun.visible=sy>-740;sm1.color.setHex(0xff5a1c).lerp(K._c||(K._c=new T.Color(0xffa437)),clamp((sy+300)/900));g1.material.opacity=.75*clamp((sy+560)/500);
    const pk=clamp((sy+420)/520);pth.visible=pk>.01;pth.position.set(C.position.x,1,C.position.z);pth.rotation.y=Math.atan2(-dx,-dz);pm.material.opacity=.85*pk;pt.offset.y=(t*.012)%1;
    const U=K.sky.material.uniforms;U.dir.value.set(dx,.02,dz);U.gl.value=.02+.8*pk;U.top.value.lerp(dT,.8*pk);U.hor.value.lerp(dH,.85*pk);S.fog.color.lerp(dF,.6*pk);const ni=sm(L(1)+1.4,L(1)+3,t)*(1-sm(A,A+2,t));cl.forEach(q=>{q.material.opacity=.7-.55*ni;q.material.color.setRGB(1,mix(.86,.8,ni),mix(.76,1,ni))});K.hemi.intensity+=.7*ni;
    stm.opacity=sm(L(1)+2,L(1)+3.6,t)*(1-sm(A,A+1.6,t));stars.visible=stm.opacity>.01;
    isl.forEach((g,i)=>{const b=L(3)+.25+i*.55,u=back(b,b+1.1,t),dn=i?sm(A+.4,A+1.7,t):0;g.visible=u>.01&&dn<.99;g.position.y=mix(-34,0,u)-34*dn});
    tr.position.x=6+2.2*Math.sin((t-L(4))*1.1);
    const bx=mix(-34,14,sm(0,L(2),t))+60*sm(X(2)-.3,L(4),t);boat.position.set(bx,st.h(bx,-6,t)*.7-.4,mix(-26,-6,sm(X(0),L(2),t)));boat.rotation.z=.03*Math.sin(t*1.3);boat.visible=t<L(4);const on=sm(L(1)+2.2,L(1)+2.8,t);boat.lamps.forEach(m=>m.emissiveIntensity=.2+1.6*on);bl.forEach(q=>q.material.opacity=.7*on);
    const hp=t>L(7)?1:0;gd.forEach((d,i)=>{d.position.y=17.2+hp*.7*Math.abs(Math.sin((t-L(7))*3.2+i*.9));d.rotation.z=.08*Math.sin(t*1.7+i)});
    gull(t,-34,t>A+1?22:-60,-24,22,1.5);
    const lb=sm(L(3)+1.9,L(3)+2.4,t)*(1-sm(L(4)+.8,L(4)+1.2,t));K.lab('a','독도',-38,31,-24,lb);K.lab('b','호미곶',2,27,-24,lb);K.lab('c','정동진',38,18,-24,lb);
    K.ask(['독도','호미곶','정동진'],sm(L(4)+1.2,L(4)+1.9,t)*(1-sm(X(5)+.3,X(5)+.8,t)),t>A+1.2?0:-1);K.timer(1-(t-X(4))/3.3,t>X(4)?1:0)}}
export const cues=(L,X,DUR)=>{const A=X(4)+3.45;return[[0,'rise',.22,1.4,180,520],[.9,'bell',.3,520,2.4],[1.1,'bell',.2,784,2.2],[0,'wind',.06,DUR,420,.8,1],[L(1)+1,'whoosh',.3,1.9,160,900],[L(2)+.2,'horn',.14,150,1.1],...[0,1,2].map(i=>[L(3)+.35+i*.55,'thud',.26,90+i*20,.4]),[L(4)+1.4,'pop',.25,520],[L(4)+1.6,'pop',.25,620],[L(4)+1.8,'pop',.25,720],...[0,1,2,3,4,5].map(i=>[X(4)+.2+i*.52,'tick',.2]),[A,'rise',.2,1.6,200,600],[A+1.3,'bell',.3,660,2.2],[A+1.5,'bell',.22,990,2],[L(6)+.3,'flap',.16],...[0,1,2,3].map(i=>[L(7)+.5+i*.98,'pop',.1,420+i*60])]};
