import {sm,mix,path,back,clamp} from './lib.js';
export default function(K,L,X,DUR){const {T,R,S,C}=K;
  const st=K.stage('sea',{sky:[[-14,'night'],[-9,'ice',46]],wave:.35,coast:false,color:0x245782});
  const V=(x,y,z)=>new T.Vector3(x,y,z),up=V(0,1,0);
  const rod=(r,mat,par)=>K.add(new T.CylinderGeometry(r,r,1,6),mat,0,0,0,par);
  const span=(m,a,b)=>{const d=b.clone().sub(a);m.scale.y=d.length();m.position.copy(a).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(up,d.normalize())};

  // 크레인: 바지선 위의 노란 철골
  const yel=K.std(0xf2b51d,.5,{emissive:0x5a3c00,emissiveIntensity:.6}),steel=K.std(0x2b333f,.5);
  const beam=(a,b,r=.6,m=yel)=>span(rod(r,m,S),V(...a),V(...b));
  K.box(26,5,22,0x7a2f2a,-55,-2,0);K.box(27,1,23,0x2b333f,-55,3,0);
  for(const x of[-58,-52])for(const z of[-3,3])beam([x,3,z],[x,88,z],.8);
  for(let i=0;i<12;i++){const y=4+i*7,s=i%2?1:-1;for(const z of[-3,3])beam([-55-3*s,y,z],[-55+3*s,y+7,z],.35);beam([-58,y,3],[-52,y,3],.35)}
  for(const z of[-2,2]){beam([-72,88,z],[8,88,z],.7);beam([-55,101,0],[6,88,z],.2,steel);beam([-55,101,0],[-72,88,z],.2,steel);beam([-55,88,z],[-55,101,0],.6)}
  for(let i=0;i<14;i++)beam([-55+i*4.4,88,i%2?2:-2],[-50.6+i*4.4,88,i%2?-2:2],.3);
  K.box(10,6,7,0x555c68,-70,82,0);K.box(6,5,6,0xe8eef5,-50,81,3);K.box(5,2,5,0x2b333f,0,85.6,0);
  const red=K.glow(0xff4030,8,8,89,0,S,.9);K.glow(0xffe2a0,10,-50,84,6,S,.8);

  // 백두산
  const pend=K.grp(0,0,0),mt=K.grp(0,-40,0,pend);
  const N=72,jit=[...Array(N)].map(()=>R());
  const nz=a=>1+.11*Math.sin(3*a+1)+.06*Math.sin(7*a)+.02*Math.sin(13*a+2);
  const surf=(pro,colf)=>{const rows=[];for(let i=0;i<pro.length-1;i++)for(let k=0;k<3;k++)rows.push([mix(pro[i][0],pro[i+1][0],k/3),mix(pro[i][1],pro[i+1][1],k/3)]);rows.push(pro[pro.length-1]);
    const P=rows.map(([r,y],i)=>[...Array(N)].map((_,j)=>{const a=j/N*6.2832,w=(jit[(j*7+i*13)%N]-.5),rim=Math.max(0,1-Math.abs(y-27)/6);return[r*(nz(a)+w*.03)*Math.cos(a),y+(y&&r?w*.5:0)+rim*(2.2*Math.max(0,Math.sin(5*a))+w*.6),r*(nz(a)+w*.03)*Math.sin(a)]}));
    const pos=[],col=[],c=new T.Color();for(let i=0;i<rows.length-1;i++)for(let j=0;j<N;j++){const q=(j+1)%N;for(const tri of[[P[i][j],P[i+1][j],P[i][q]],[P[i][q],P[i+1][j],P[i+1][q]]]){c.set(colf((tri[0][1]+tri[1][1]+tri[2][1])/3,j/N*6.2832,R()));tri.forEach(v=>{pos.push(...v);col.push(c.r,c.g,c.b)})}}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();return g};
  const mm=K.std(0xffffff,.85,{vertexColors:true,flatShading:true,side:T.DoubleSide,emissive:0x1b2a40,emissiveIntensity:.55});
  K.add(surf([[30,0],[25.5,4],[21.5,9],[18.5,14],[16.5,19],[14.5,24],[12.5,27],[9.5,25],[6,23],[0,23]],(y,a,w)=>y>14+3.5*Math.sin(5*a)+2*Math.sin(11*a)+w?(w<.08?0xdde8f6:0xfbfdff):y>7+w*2?(w<.5?0x6f6a73:0x857c80):(w<.5?0x3f5a48:0x4d6a50)),mm,0,0,0,mt);
  K.add(surf([[30,0],[23,-3],[13,-5.5],[0,-8]],(y,a,w)=>w<.33?0x6b4326:w<.66?0x855733:0x4f3220),mm,0,0,0,mt);
  const lake=K.add(new T.CircleGeometry(9,32),K.std(0x2f8fd0,.2,{emissive:0x14588a,emissiveIntensity:.7}),0,24.2,0,mt);lake.rotation.x=-Math.PI/2;
  K.pine(110,i=>{const a=R()*6.2832,h=R()*6.5,r=(30-h*1.22)*nz(a)-.5;return[r*Math.cos(a),r*Math.sin(a),2+R()*1.6,h]},0x24503c,mt);
  // 산허리를 감은 띠와 줄
  const band=K.std(0xd8452f,.6,{emissive:0x50140c});
  const ring=[...Array(48)].map((_,i)=>{const a=i/48*6.2832,r=22.4*nz(a);return V(r*Math.cos(a),9,r*Math.sin(a))});
  ring.forEach((p,i)=>span(rod(.55,band,mt),p,ring[(i+1)%48]));
  for(let i=0;i<4;i++){const p=ring[i*12+6];const a=(i*12+6)/48*6.2832,e=14.2*nz(a)+.8,m=V(e*Math.cos(a),30.5-40,e*Math.sin(a));span(rod(.4,band,pend),V(0,0,0),m);span(rod(.4,band,pend),m,V(p.x,p.y-40,p.z))}
  K.add(new T.TorusGeometry(2,.7,8,20),yel,0,0,0,pend);
  const cable=rod(.55,steel,S);

  // 산은 끝까지 물 위에 떠 있다(밑동 끝이 수면에서 9 위)
  const ts=L(1)+2.3,l3=L(3)+.3;
  const by=t=>{const p=clamp((t-L(1))/(ts-L(1)),0,1),d=t-ts;
    return 17-2*sm(0,L(0)+.35,t)+19*back(L(0)+.35,L(0)+1.15,t)-17*p*p+(d>0?1.8*Math.exp(-3.5*d)*Math.sin(15*d):0)+22*sm(l3,l3+3.4,t)};

  // 후드득 떨어지는 흙
  const M=420,dirt=[...Array(M)].map((_,i)=>{const a=R()*6.2832,r=Math.sqrt(R())*29;
    const born=i<220?L(0)+.45+R()*R()*3.5:i<270?ts+R()*.5:i<350?l3+R()*3:R()*DUR;
    return{x:r*nz(a)*Math.cos(a),z:r*nz(a)*Math.sin(a),y:-8*(1-r/30),born,s:.35+R()*R()*1.3,v:R()}});
  const dq=K.inst(new T.DodecahedronGeometry(1,0),K.std(0x8a5a34,.95,{emissive:0x2a1608}),M,()=>{});
  const sq=K.inst(new T.IcosahedronGeometry(1,0),K.std(0xe8f4ff,.4,{emissive:0x6088a8}),M,()=>{});
  dq.frustumCulled=sq.frustumCulled=false;const o=new T.Object3D();


  // 1 2 3 팻말
  const signs=['1','2','3'].map((s,i)=>{const g=K.grp(43,40-i*12.8,12);K.rbox(11.6,11.6,1.4,1.2,[0xff6b4a,0xffc02e,0x39b7e8][i],0,-5.8,0,g);const q=K.sign(s,9.6,9.6,'#fff8e6','#1d2b44',256);q.position.z=.85;q.material.emissive?.set(0x444444);g.add(q);g.li=K.glow(0xffe6a0,22,0,0,-2,g,0);return g});

  // 구름
  const cm=K.std(0xf2f6ff,.95,{emissive:0x56688c,emissiveIntensity:.7});
  const clouds=[[37,58,-6],[-30,66,-22],[30,76,-24]].map(([x,y,z])=>{const g=K.grp(x,y,z);for(let i=0;i<8;i++){const m=K.add(new T.IcosahedronGeometry(3.5+R()*2.5+(i>2&&i<6?2:0),1),cm,(i-3.5)*3.2,R()*2.5,R()*3,g);m.scale.y=.7}g.bx=x;return g});

  const boat=K.ship({kind:'fishing',len:15});boat.wake.visible=false;
  const birds=K.birds(7,0xf4f7ff);

  // 카메라를 낮게 두어 산 밑으로 하늘이 보이게 한다
  const cam=[[0,18,8,100,-2,27,0],[L(0)+2.6,-5,10,98,-2,36,0],[L(1),-15,12,106,-2,34,0],[ts+.2,-5,4.5,102,0,20,0],[L(2)+1.3,-30,6,100,0,21,0],[L(2)+4.8,20,6,108,7,21,0],[L(3),16,6,110,2,22,0],[l3+3.4,6,8,132,-4,45,0],[DUR,-20,10,142,-4,45,0]];
  return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),44);st.up(t);K.hud('','',0);K.note('',0);
    const b=by(t),sw=.014*Math.sin(t*1.4)+.055*Math.sin((t-l3)*2.1)*sm(l3+2,l3+3.6,t);
    pend.position.set(0,b+40,0);pend.rotation.z=sw;mt.rotation.y=.05*Math.sin(t*.5);
    span(cable,V(0,86,0),V(0,b+41,0));red.material.opacity=.5+.45*Math.sin(t*4);
    dirt.forEach((d,i)=>{const u=t-d.born;let y=-20,hit=9;if(u>0){const y0=by(d.born)+d.y;y=y0-16*u*u;hit=u-Math.sqrt(Math.max(0,y0)/16)}
      const on=u>0&&y>0;o.position.set(d.x*(1+Math.max(0,u)*.08),on?y:-30,d.z);o.rotation.set(u*4+i,u*3,0);o.scale.setScalar(on?d.s:.001);o.updateMatrix();dq.setMatrixAt(i,o.matrix);
      const sp=u>0&&hit>0&&hit<.6;o.position.y=sp?.4+Math.sin(hit/.6*3.14)*(2+d.v*3):-30;o.position.x+=sp?(d.v-.5)*hit*8:0;o.scale.setScalar(sp?d.s*(1-hit/.6)+.01:.001);o.updateMatrix();sq.setMatrixAt(i,o.matrix)});
    dq.instanceMatrix.needsUpdate=sq.instanceMatrix.needsUpdate=true;

    signs.forEach((g,i)=>{const a=L(2)+2.8+i*.85,k=back(a,a+.55,t)*(1-sm(L(3)+i*.12,L(3)+.5+i*.12,t));g.visible=k>.01;g.scale.setScalar(Math.max(.01,k));g.rotation.z=.07*Math.sin(t*2+i*2);g.rotation.y=(1-sm(a,a+.7,t))*5;g.li.material.opacity=.7*(1-sm(a+.2,a+1.2,t))});
    clouds.forEach((g,i)=>g.position.x=g.bx+22*(1-sm(l3,l3+3.4,t))*(i==1?-1:1)+Math.sin(t*.3+i)*2);
    boat.position.set(-30+t*.5,st.h(-30+t*.5,36,t),36);boat.rotation.z=.03*Math.sin(t*1.7);
    birds(t,14,48,-10,44,1.6);
    K.lab('a','백두산',0,b+36,0,sm(L(0)+1.4,L(0)+1.8,t)*(1-sm(L(1)-.4,L(1),t)))}}
export const cues=(L,X,DUR)=>[[0,'wind',.06,DUR,420,.8,1],[L(0)+.3,'rise',.18,.9,120,420],[L(0)+.45,'thud',.4,60,.7],...[...Array(9)].map((_,i)=>[L(0)+1.3+i*.22,'drip',.12,240+(i%3)*90]),[L(1),'whoosh',2.2,900,160],[L(1)+2.3,'clang',.35],[L(1)+2.35,'thud',.35,55,.6],[L(2)+2.8,'pop',.3,440],[L(2)+3.65,'pop',.3,554],[L(2)+4.5,'pop',.3,659],[L(3)+.3,'rise',.16,3.2,100,360],[L(3)+3.7,'clang',.2],[L(3)+4.4,'bell',.12,520,1.4]];
