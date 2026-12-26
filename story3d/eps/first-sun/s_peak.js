import {sm,mix,path,back,clamp} from './lib.js';
export default function(K,L,X,DUR){const {T,R,S,C}=K;
  const A=X(2)+3.5,cut1=X(4)+.35,cut2=X(5)+.9;
  // 마을 집 창에 불을 켜려고 집을 모아 둔다
  const HS=[],oh=K.house;K.house=(...a)=>{const g=oh(...a);HS.push(g);return g};const st=K.stage('village',{sky:[[0,'night'],[A-.6,'dusk',3],[L(7)-1,'gold',5]],open:36,far:3200});K.house=oh;
  for(let i=HS.length;i--;){const p=HS[i].position;if(p.z>40&&Math.abs(p.x)<62){HS[i].visible=false;HS.splice(i,1)}}
  const my=K.house({x:-17,z:60,w:11,d:8,h:4.4,rh:3,roof:0x3f5f8a,wall:0xf4ead6});my.rotation.y=.35;HS.push(my);const sk=K.smoke(10,{color:0xd8dcec}),mo=[K.doll({color:0xe0567a,x:-8.5,z:64,k:1.25}),K.doll({color:0x3f77c9,hat:0x2a3f66,x:-6.4,z:65,k:1.3})];
  HS.forEach(g=>g.wm.emissiveIntensity=2.2);const cl=S.children.filter(o=>o.isSprite&&o.scale.x>100);const wl=HS.map(g=>K.glow(0xffb040,17,g.position.x,3.4,g.position.z,S,.6));
  // 큰 산
  const PK=122,PZ=-300,hg=(x,z)=>{const y=h0(x,z);return y>PK-6?PK-6+6*(1-Math.exp(-(y-PK+6)/5)):y},h0=(x,z)=>{const dz=z-PZ,d=Math.hypot(x*.82,dz),q=Math.atan2(dz,x),b=Math.max(0,1-d/240),r=.74+.26*Math.sin(q*6+1.1+d*.012);return 136*Math.pow(b,1.2)*mix(r,1,b*b)+(1-b)*b*22*Math.sin(x*.055+1)*Math.cos(z*.05)-(b>0?0:2)};
  let G=new T.PlaneGeometry(640,560,110,96);G.rotateX(-Math.PI/2);G.translate(0,0,PZ);{const P=G.attributes.position;for(let i=0;i<P.count;i++)P.setY(i,hg(P.getX(i),P.getZ(i)))}G=G.toNonIndexed();G.computeVertexNormals();{const P=G.attributes.position,c=new Float32Array(P.count*3),o=new T.Color();for(let i=0;i<P.count;i+=3){const y=(P.getY(i)+P.getY(i+1)+P.getY(i+2))/3,q=.5+.5*Math.sin(i*2.3);if(y>84+18*Math.sin(P.getX(i)*.06))o.setRGB(.86,.9,.95);else o.setHex(y>48?0x75705f:0x5d6b47).multiplyScalar(.85+.25*q);for(let j=0;j<3;j++)c.set([o.r,o.g,o.b],(i+j)*3)}G.setAttribute('color',new T.BufferAttribute(c,3))}
  K.add(G,new T.MeshStandardMaterial({vertexColors:true,roughness:1}));
  K.pine(190,()=>{let x,z,y;for(let i=0;i<30;i++){x=(R()-.5)*420;z=PZ+(R()*1.0-.12)*210;y=hg(x,z);if(y>4&&y<82)break}return[x,z,9+R()*7,y-1]},0x3f6a4c);
  // 꼭대기: 돌 푯말과 해 보러 온 사람들
  const top=K.grp(0,PK-.9,PZ),sn=K.rbox(7,8.5,2.6,.9,K.std(0x9a9c9e,.95),6,-1,-1,top),tx=K.sign('가지산',5.6,2.5,'rgba(0,0,0,0)','#20262e');tx.material.transparent=true;tx.position.set(6,4.4,.42);top.add(tx);const tx2=K.sign('가지산',5.6,2.5,'rgba(0,0,0,0)','#20262e');tx2.material.transparent=true;tx2.position.set(6,4.4,-2.42);tx2.rotation.y=Math.PI;top.add(tx2);
  const dl=[[-7,1,0xe0567a],[-3,1.8,0x3f77c9],[1,1,0xe0a21c]].map(([x,z,c],i)=>K.doll({color:c,hat:i==1?0x2a3f66:null,x,y:.3,z,k:3.4},top));
  // 보기에 나온 것: 방파제, 등대
  const pr=K.grp(-30,0,16);K.box(26,1,13,K.std(0x2f86c4,.3),0,0,0,pr);K.box(22,3.2,4.4,K.std(0xd4d8dc,.9,{emissive:0x5a6068,emissiveIntensity:.5}),-1,.6,0,pr);K.cyl(.12,.16,5,0xe8eaec,9,3.8,0,pr,8);K.glow(0xffc060,9,9,9,0,pr,.9);K.inst(new T.TetrahedronGeometry(1.7,0),K.std(0xc4cad0,.9,{flatShading:true,emissive:0x59616a,emissiveIntensity:.5}),22,(o,c,i)=>{o.position.set(-11+(i%11)*2.1,1.4+(i%3)*.4,i<11?3.4:-3.4);o.rotation.set(i,i*2,i*.7)},pr);K.doll({color:0xe0a21c,x:6,y:3.8,z:0,k:2.8},pr);
  const lt=K.grp(34,0,4);K.add(new T.DodecahedronGeometry(1,1),K.std(0x7d8578,1,{flatShading:true}),0,.4,0,lt).scale.set(9,3,7);const lh=K.lighthouse({h:20},lt);lh.position.y=2.4;
  // 아파트와 100미터 자
  const ap=K.apt({w:44,d:13,floors:33,color:'#efe4d2',x:0,z:-4,lit:.05}),ru=K.ruler(100,10,-30,4,S,0xff5a3c),up=K.doll({color:0xe0567a,x:0,y:101,z:2,k:4.4}),dn=K.doll({color:0x3f77c9,hat:0x2a3f66,x:-9,y:0,z:14,k:4.4});
  // 해
  const sm1=new T.MeshBasicMaterial({color:0xff7a2a,fog:false,toneMapped:false}),sun=new T.Mesh(new T.SphereGeometry(430,40,28),sm1);S.add(sun);const sg=K.glow(0xff9a4a,2200,0,0,0,sun,.7);
  // 햇빛은 높은 데부터: HH 보다 높은 곳은 아침, 낮은 곳은 그늘
  const U={HH:{value:900},SH:{value:new T.Color(1,1,1)},WD:{value:5}},ob=s=>{s.uniforms.HH=U.HH;s.uniforms.SH=U.SH;s.uniforms.WD=U.WD;s.vertexShader='varying float vWy;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n#ifdef USE_INSTANCING\nvWy=(modelMatrix*instanceMatrix*vec4(transformed,1.)).y;\n#else\nvWy=(modelMatrix*vec4(transformed,1.)).y;\n#endif');s.fragmentShader='varying float vWy;uniform float HH,WD;uniform vec3 SH;\n'+s.fragmentShader.replace('#include <opaque_fragment>','float lt9=smoothstep(HH-WD,HH+WD,vWy);outgoingLight=mix(outgoingLight*SH,outgoingLight*vec3(1.1,.7,.4)+diffuseColor.rgb*vec3(.6,.2,.02),lt9);\n#include <opaque_fragment>')},seen=new Set();
  S.traverse(o=>{if(!o.isMesh||(!o.isInstancedMesh&&o.position.length()>520))return;(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(m.isMeshStandardMaterial&&!seen.has(m)){seen.add(m);m.onBeforeCompile=ob}})});
  const camA=[[0,3,4.6,86,-13,5,60],[X(0)-.2,1,5.5,88,-11,6.5,58],[L(1)+2.6,-5,13,102,-1,27,-120],[X(1),0,16,106,0,36,-150],[L(2)+1.5,0,17,104,0,38,-150],[A,0,18,98,0,38,-150],[A+2.2,-8,72,-120,0,108,PZ],[L(4)+1.4,-27,127.5,PZ+38,0,126.6,PZ],[cut1,-22,127,PZ+31,1.5,127,PZ]],camB=[[cut1,40,9,66,-4,30,-120],[cut2,33,8,58,-4,32,-120]],camC=[[cut2,-62,40,128,2,46,-4],[L(7)-.2,-50,47,136,2,47,-4],[L(7)+2.6,-26,60,132,1,64,-4],[DUR,16,56,138,1,60,-4]];
  return t=>{const c=path(t<cut1?camA:t<cut2?camB:camC,t);K.cam(c.slice(0,3),c.slice(3,6),t<A||t>=cut1&&t<cut2?50:46);st.up(t,t<cut1&&t>A+1.4?{at:[0,PK,PZ],ext:60}:{});K.hud('','',0);K.note('',0);
    cl.forEach(q=>{q.material.opacity=mix(.16,.5,sm(A,A+3,t))});
    const h1=mix(PK+26,PK-24,sm(A+.1,A+2.3,t)),h2=mix(PK-24,PK-34,sm(X(3),cut2,t)),h3=mix(118,52,sm(L(7)+.6,DUR-.4,t));U.HH.value=t<A?900:t<A+2.3?h1:t<cut2?h2:h3;U.WD.value=t<cut2?6:2.5;
    const dw=sm(A-.6,A+2.4,t);U.SH.value.setRGB(mix(1.25,.5,dw),mix(1.25,.56,dw),mix(1.2,.86,dw));
    // 해는 꼭대기에서만 보인다
    const pk=t<cut1,sx=pk?.63:.24,sz=pk?-.777:-.971,on=t>A+1.6&&(pk||t>L(7)-.2);sun.visible=on;const D0=3000,el=pk?mix(-420,470,sm(L(4)-.2,L(4)+4.4,t)):mix(-420,420,sm(L(7)+.2,DUR+1,t));sun.position.set(C.position.x+sx*D0,C.position.y+el,C.position.z+sz*D0);
    K.sky.material.uniforms.dir.value.set(sx,.04,sz);
    const no=1-sm(L(7),DUR,t)*.7;HS.forEach(g=>g.wm.emissiveIntensity=2.2*no);wl.forEach((g,i)=>g.material.opacity=.5*no*(.9+.1*Math.sin(t*2+i)));
    sk(t,-14.6,8.6,58,{rise:9,size:4,wind:3,spread:.5,a:.7});mo.forEach((d,i)=>{d.position.y=.22*Math.abs(Math.sin(t*2.2+i*1.3));d.rotation.y=i?.5:-.4});
    [pr,lt].forEach((g,i)=>{const b=L(2)+.3+i*1.15,k=back(b,b+.6,t)*(1-sm(A+.3,A+1,t));g.visible=k>.01;g.scale.setScalar(Math.max(.01,k)*1.25)});lh.up(t,1);
    dl.forEach((d,i)=>{d.position.y=.3+(t>A+2?1.5:.3)*Math.abs(Math.sin(t*3.4+i*1.1))});
    const z=t>=cut2;ap.visible=ru.visible=up.visible=dn.visible=z;ap.light(.5*(1-sm(L(7)+1,DUR,t)));ru.set(sm(cut2+.3,X(6)-.8,t));up.position.y=101+(t>L(7)+1.4?2.2*Math.abs(Math.sin(t*3.6)):0);dn.rotation.y=.25*Math.sin(t*1.2);
    K.lab('r','100m',-30,103,4,sm(X(6)-1,X(6)-.6,t)*(1-sm(L(7)+.2,L(7)+.6,t)));K.lab('u','꼭대기 층',0,112,2,sm(L(7)+1.6,L(7)+2,t)*(1-sm(DUR-.8,DUR-.5,t)));
    K.ask(['방파제 끝','등대 위','산꼭대기'],sm(L(2)+.1,L(2)+.8,t)*(1-sm(X(3)+.2,X(3)+.7,t)),t>A+1.4?2:-1);K.timer(1-(t-X(2))/3.3,t>X(2)?1:0)}}
export const cues=(L,X,DUR)=>{const A=X(2)+3.5;return[[0,'wind',.1,DUR,300,1,1],[L(0)+.4,'bell',.12,440,2],[L(2)+.35,'pop',.26,480],[L(2)+1.5,'pop',.26,560],[L(2)+2.8,'pop',.22,660],...[0,1,2,3,4,5].map(i=>[X(2)+.15+i*.54,'tick',.2]),[A,'rise',.24,2.1,200,640],[A+1.7,'bell',.32,660,2.4],[A+1.9,'bell',.22,990,2.2],[L(4)+1.2,'whoosh',.12,1.4,300,900],[L(4)+3.2,'bell',.2,784,2],[X(4)+.5,'wind',.12,2.6,260,.4,.6],[X(5)+1.2,'rise',.14,2.2,260,520],[X(6)-.8,'pop',.22,640],[L(7)+.6,'whoosh',.14,2.4,240,800],[L(7)+1.6,'bell',.24,784,1.8],[L(7)+2.6,'pop',.12,520]]};
