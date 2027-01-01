import {sm,mix,back,clamp} from './lib.js';
export const need={map:true};
export default function(K,L,X,DUR){const {T,R,S,C}=K;
  const st=K.stage('space');
  const RAD=400,LAT=1.9,LON=-157.4,T7=2.6,D0=1400,D1=60;
  const V=(x,y,z)=>new T.Vector3(x,y,z),Y=V(0,1,0),Z=V(0,0,1);

  // 캄캄한 지구: 지구본 무늬에서 테두리만 뽑아 희미하게
  const gl=K.globe(RAD,{});const ms=[];gl.traverse(o=>{if(o.isMesh&&o.material.map&&o.material.map.image)ms.push(o)});
  ms.forEach(o=>{const m=o.material.map,img=m.image;
    const tx=K.tex(2048,1024,(x,w,h)=>{x.drawImage(img,0,0,w,h);const a=x.getImageData(0,0,w,h).data,out=x.createImageData(w,h),b=out.data;
      const df=(i,j)=>Math.abs(a[i]-a[j])+Math.abs(a[i+1]-a[j+1])+Math.abs(a[i+2]-a[j+2]);
      for(let y=0;y<h;y++)for(let q=0;q<w;q++){const i=(y*w+q)*4,e=(q<w-3&&df(i,i+12)>24)||(y<h-3&&df(i,i+w*12)>24);
        b[i]=e?88:8+a[i]*.06;b[i+1]=e?135:16+a[i+1]*.078;b[i+2]=e?190:36+a[i+2]*.1;b[i+3]=255}
      x.putImageData(out,0,0)});
    tx.flipY=m.flipY;tx.offset.copy(m.offset);tx.repeat.copy(m.repeat);tx.wrapS=m.wrapS;tx.anisotropy=4;
    o.material=new T.MeshBasicMaterial({map:tx,fog:false})});
  gl.face(8,-170,0);gl.updateMatrixWorld(true);
  const at=(la,lo)=>gl.localToWorld(V(...gl.at(la,lo,0))).normalize();
  const n=at(LAT,LON),north=at(LAT+2,LON).sub(n).normalize();north.addScaledVector(n,-north.dot(n)).normalize();
  const east=V().crossVectors(north,n),P=n.clone().multiplyScalar(RAD),south=north.clone().negate();

  // 푸른 테두리 빛
  const vs='varying vec3 p;varying vec3 nn;varying vec3 vw;void main(){p=normalize(position);nn=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vw=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
  const add={transparent:true,depthWrite:false,blending:T.AdditiveBlending};
  S.add(new T.Mesh(new T.SphereGeometry(RAD*1.035,96,64),new T.ShaderMaterial({...add,side:T.BackSide,vertexShader:vs,
    fragmentShader:'varying vec3 nn;varying vec3 vw;void main(){float d=clamp(-dot(normalize(nn),normalize(vw))/.27,0.,1.);gl_FragColor=vec4(.2,.45,.9,d*d*.7);}'})));
  // 금빛 물결과 어둠 속을 더듬는 고리
  const U={uP:{value:n},uQ:{value:V(0,0,1)},uT:{value:-1},uA:{value:1},uS:{value:0},uC:{value:-1}};
  const rip=new T.Mesh(new T.SphereGeometry(RAD+1.5,160,100),new T.ShaderMaterial({...add,uniforms:U,
    vertexShader:'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=normalize(q.xyz);gl_Position=projectionMatrix*viewMatrix*q;}',
    fragmentShader:`uniform vec3 uP,uQ;uniform float uT,uA,uS,uC;varying vec3 w;
    void main(){float a=acos(clamp(dot(w,uP),-1.,1.));float v=0.;
    if(uT>0.){for(int i=0;i<4;i++){float k=uT-float(i)*.65;if(k>0.&&k<4.5){float r=k*.17;v+=exp(-pow((a-r)/.009,2.))*(1.-k/4.5);}}v+=exp(-a*a/.0016)*.7;}
    float b=acos(clamp(dot(w,uQ),-1.,1.));float s=(exp(-pow((b-.12)/.007,2.))+exp(-pow((b-.06)/.004,2.))*.6+exp(-pow(b/.012,2.))*.8)*uS;
    if(uC>=0.){for(int i=0;i<4;i++){float k=fract(uC*.6+float(i)*.25);s+=exp(-pow((a-(1.-k)*.8)/.008,2.))*k*.9;}}
    gl_FragColor=vec4(vec3(1.,.76,.25)*v*uA+vec3(.45,.75,1.)*s,1.);}`}));S.add(rip);
  const dot=K.glow(0xffc640,80,0,0,0,S,1),core=K.glow(0xfff4c8,30,0,0,0,S,1);
  dot.position.copy(n).multiplyScalar(RAD+14);core.position.copy(dot.position);

  // 섬 (y가 바깥쪽)
  const isl=K.grp(P.x,P.y,P.z);isl.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(east,n,south));
  const seaT=K.tex(512,512,(x,w,h)=>{const g=x.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);g.addColorStop(0,'rgba(38,130,150,1)');g.addColorStop(.2,'rgba(18,70,112,1)');g.addColorStop(.6,'rgba(10,34,70,.85)');g.addColorStop(1,'rgba(8,20,45,0)');x.fillStyle=g;x.fillRect(0,0,w,h)});
  const sea=new T.Mesh(new T.CircleGeometry(100,64),new T.MeshBasicMaterial({map:seaT,transparent:true,depthWrite:false}));sea.rotation.x=-Math.PI/2;sea.position.y=.4;isl.add(sea);
  const wv=[...Array(260)].map(()=>{const a=R()*6.283,r=14+R()*48;return[Math.cos(a)*r,Math.sin(a)*r,R()*6.28,.6+R()*2]});
  const waves=K.inst(new T.BoxGeometry(1,.06,.14),new T.MeshBasicMaterial({color:0x7fc4dc,transparent:true,opacity:.55}),260,(o,c,i)=>{o.position.set(wv[i][0],.6,wv[i][1]);c.setRGB(1,1,1)},isl);
  const mat=(c,e,k=.45)=>K.std(c,.85,{emissive:e,emissiveIntensity:k});
  const dome=(r,sy,m,x,y,z)=>{const q=K.add(new T.SphereGeometry(r,32,16),m,x,y,z,isl);q.scale.y=sy;return q};
  const foam=K.add(new T.RingGeometry(11.6,13,48),new T.MeshBasicMaterial({color:0xbfe8ee,transparent:true,opacity:.5,side:T.DoubleSide}),0,.65,0,isl);foam.rotation.x=-Math.PI/2;
  dome(12,.17,mat(0xe8cf8e,0x6a5228),0,0,0);dome(7,.3,mat(0x3f9a55,0x164a28),-1,.8,-1);
  for(let i=0;i<16;i++){const a=R()*6.28,r=2+R()*7;dome(.6+R()*.9,.8,mat(0x2f8a4c,0x0f3a20),Math.cos(a)*r,2,Math.sin(a)*r*.8)}
  const lg=new T.SphereGeometry(1,10,6);lg.translate(1,0,0);lg.scale(2.5,.12,.55);
  const palms=[[-6,1,10,-2],[-3,-4,13,-.8],[4,-3,11,1.6],[7,2,8,2.2],[1,-1,9,.6]].map(([x,z,h,bend],i)=>{
    const g=K.grp(x,1,z,isl);const cv=new T.CatmullRomCurve3([V(0,0,0),V(bend*.3,h*.45,0),V(bend,h,0)]);
    K.add(new T.TubeGeometry(cv,12,.38,7),mat(0x9a6c40,0x3a2410),0,0,0,g);const top=K.grp(bend,h,0,g);
    for(let j=0;j<8;j++){const q=K.add(lg,mat(j%2?0x3fae58:0x2f9350,0x175a2c,.6),0,0,0,top);q.rotation.order='YZX';q.rotation.set(0,j*.785+i,j%2?.12:-.3)}
    for(let j=0;j<3;j++)K.add(new T.SphereGeometry(.45,10,8),mat(0x7a4a22,0x2a1808),Math.cos(j*2.1)*.45,-.35,Math.sin(j*2.1)*.45,top);
    return top});
  const lamp=new T.PointLight(0xffc070,50,60,1.4);lamp.position.set(2,7,8);isl.add(lamp);
  const fire=K.glow(0xffa040,5,3,3,6,isl,.9);

  // 불꽃
  const BT=[9.9,11.2,12.4,13.7,15.6,17.1,18.6],BC=[0xffd45a,0xff6f91,0x6fe0ff,0xffb03a,0x9cff8a,0xff8ad0,0xffe27a],NP=90;
  const dirs=[...Array(NP)].map(()=>{const u=R()*2-1,a=R()*6.28,s=Math.sqrt(1-u*u),v=.75+R()*.3;return V(Math.cos(a)*s*v,u*v,Math.sin(a)*s*v)});
  const bursts=BT.map((b,i)=>{const p=V([-9,10,0,-12,11,-3,6][i],[17,19,22,18,17,21,19][i],[-3,-5,-8,-2,-4,-6,-2][i]);
    const q=K.inst(new T.SphereGeometry(.34,6,4),new T.MeshBasicMaterial({color:BC[i]}),NP*2,(o,c)=>{c.setRGB(1,1,1)},isl);q.frustumCulled=false;
    return{b,p,q,g:K.glow(BC[i],18,p.x,p.y,p.z,isl,0)}});
  const o=new T.Object3D();

  // 한국 시각 시계
  const ck=new T.Group();S.add(ck);
  const flat=(geo,m,z,par=ck)=>{const q=new T.Mesh(geo,m);q.position.z=z;q.renderOrder=20+z*100;q.frustumCulled=false;par.add(q);return q};
  const bm=(p)=>new T.MeshBasicMaterial({transparent:true,depthTest:false,depthWrite:false,fog:false,...p});
  const face=K.tex(512,512,(x,w,h)=>{x.translate(256,256);x.fillStyle='#f7f3e8';x.beginPath();x.arc(0,0,244,0,7);x.fill();x.lineWidth=16;x.strokeStyle='#d9a93c';x.stroke();
    x.strokeStyle='#1c2740';for(let i=0;i<60;i++){const a=i*Math.PI/30,big=i%5==0;x.lineWidth=big?9:3;x.beginPath();x.moveTo(Math.sin(a)*(big?196:212),-Math.cos(a)*(big?196:212));x.lineTo(Math.sin(a)*226,-Math.cos(a)*226);x.stroke()}
    x.fillStyle='#1c2740';x.textAlign='center';x.textBaseline='middle';x.font='800 52px P';[[12,0],[3,1],[6,2],[9,3]].forEach(([s,i])=>x.fillText(s,Math.sin(i*1.5708)*160,-Math.cos(i*1.5708)*160))});
  flat(new T.PlaneGeometry(2.6,2.6),bm({map:face}),0);
  const tag=K.tex(512,128,(x,w,h)=>{x.fillStyle='#16223e';x.beginPath();x.roundRect(30,8,452,112,56);x.fill();x.fillStyle='#ffe9b0';x.font='800 66px P';x.textAlign='center';x.textBaseline='middle';x.fillText('한국 시각',256,68)});
  flat(new T.PlaneGeometry(2.2,.55),bm({map:tag}),.01).position.y=-1.65;
  const hand=(w,l,c,z)=>{const g=new T.PlaneGeometry(w,l);g.translate(0,l/2-.14,0);return flat(g,bm({color:c}),z)};
  const hh=hand(.13,.78,0x1c2740,.02),mh=hand(.08,1.14,0x1c2740,.03),sh=hand(.035,1.18,0xd8372c,.04);
  flat(new T.CircleGeometry(.1,20),bm({color:0xd8372c}),.05);
  const flash=K.glow(0xffd45a,4,0,0,0,ck,0);flash.material.depthTest=false;

  const cd=south.clone().multiplyScalar(Math.cos(.34)).addScaledVector(n,Math.sin(.34));
  const tc=P.clone().addScaledVector(n,8);
  const spots=[[25,-105],[-20,-125],[35,-135],[-30,-90],[5,-85],[15,-140],[40,-100],[-12,-105]].map(([a,b])=>at(a,b));

  return t=>{
    gl.face(8,-170,-.7*Math.pow(1-clamp(t/T7,0,1),2));
    const q=sm(6.3,12.6,t)*(1-sm(19.4,24.8,t));
    const far=D0+60*(1-sm(0,T7,t))-70*sm(T7,6.5,t)-90*sm(24,DUR,t);
    const d=Math.exp(mix(Math.log(far),Math.log(D1-5*sm(12,19,t)),q));
    const k=clamp((d-D1)/(far-D1),0,1);
    const sa=.9*sm(22.5,DUR-1,t);
    const home=V(Math.sin(sa),0,Math.cos(sa));
    const w=sm(.3,1,q);
    const cl=cd.clone().applyAxisAngle(n,mix(-.3,.35,sm(10,21,t)));
    const dir=home.lerp(cl,w).normalize();
    const tg=tc.clone().lerp(V(0,-45,0),k);
    const pos=tg.clone().addScaledVector(dir,d);
    C.up.copy(Y).lerp(n,w).normalize();
    K.cam(pos.toArray(),tg.toArray(),40);st.up(t);K.hud('','',0);K.note('',0);

    const on=t>=T7,pk=on?back(T7,T7+.5,t):0,far1=1-sm(.55,.85,q);
    const beat=1+.12*Math.pow(1-(t%1),3);
    dot.visible=core.visible=on&&far1>.01;
    dot.scale.setScalar(Math.max(.01,pk*beat*d*.075));core.scale.setScalar(Math.max(.01,pk*d*.028));
    dot.material.opacity=far1;core.material.opacity=far1;
    rip.visible=q<.75;U.uT.value=on?(t<10?t-T7:((t-24)>0?(t-24)%3.4:-1)):-1;U.uA.value=far1;
    const si=Math.max(0,Math.floor((t-24)/1.4)),sf=clamp(((t-24)/1.4-si)*2.2,0,1);
    U.uQ.value.copy(spots[(si+7)%8]).lerp(spots[si%8],sm(0,1,sf)).normalize();U.uS.value=sm(24,25,t);
    U.uC.value=on?-1:t;if(!on){rip.visible=true;U.uA.value=1}

    isl.visible=q>.12;
    palms.forEach((p,i)=>{p.rotation.z=.07*Math.sin(t*1.7+i*1.3);p.rotation.x=.05*Math.sin(t*1.2+i)});
    wv.forEach((a,i)=>{const s=Math.max(.05,Math.sin(t*1.5+a[2]));o.position.set(a[0]+Math.sin(t*.6+a[2])*1.2,.6,a[1]);o.rotation.set(0,0,0);o.scale.set(a[3]*s,1,1);o.updateMatrix();waves.setMatrixAt(i,o.matrix)});waves.instanceMatrix.needsUpdate=true;
    foam.scale.setScalar(1+.04*Math.sin(t*1.8));
    fire.scale.setScalar(4.5+Math.sin(t*11)*.6+Math.sin(t*17)*.4);
    let flare=0;
    bursts.forEach(({b,p,q:m,g},i)=>{const a=t-b,live=a>-.7&&a<2.4;m.visible=live;g.material.opacity=a>0?.8*Math.max(0,1-a/.9):0;flare+=g.material.opacity;if(!live)return;
      for(let j=0;j<NP*2;j++){const v=dirs[j%NP],tail=j>=NP;
        if(a<0){const u=1+a/.7;o.position.set(p.x,mix(2,p.y,u*(2-u))-(j%12)*.25,p.z);o.scale.setScalar(j<12?1-(j%12)*.07:.001)}
        else{const u=Math.max(0,a-(tail?.12:0)),r=10*(1-Math.exp(-u*3.2));o.position.set(p.x+v.x*r,p.y+v.y*r-1.3*u*u,p.z+v.z*r);o.scale.setScalar(Math.max(.001,(tail?.7:1.3)*(1-a/2.4)*(.8+.2*Math.sin(t*20+j))))}
        o.updateMatrix();m.setMatrixAt(j,o.matrix)}
      m.instanceMatrix.needsUpdate=true});
    lamp.intensity=50+flare*60;

    C.updateMatrixWorld();
    const big=1-sm(T7+.7,T7+2.2,t);
    ck.position.set(mix(-4.75,-3.9,big),mix(1.75,1.25,big),-10).applyQuaternion(C.quaternion).add(C.position);ck.quaternion.copy(C.quaternion);
    const min=on?Math.floor((t-T7)/4):-5+Math.floor((t+.4)/.5)*(5/6);
    const mm=Math.min(min,on?60:0);
    mh.rotation.z=-mm/60*Math.PI*2;hh.rotation.z=-(7+mm/60)/12*Math.PI*2;
    const sec=on?Math.floor(t-T7):-6+Math.floor((t+.4)/.5);
    sh.rotation.z=-sec/60*Math.PI*2-.02*Math.sin((t%.5)*40)*Math.exp(-(t%.5)*12);
    ck.scale.setScalar(1+.6*big+(on?.16*Math.exp(-(t-T7)*3):.04*Math.exp(-((t+.4)%.5)*12)));
    flash.material.opacity=on?.9*Math.exp(-(t-T7)*1.6):0;

    const lp=P.clone().addScaledVector(n,16.5).addScaledVector(east,-3);
    K.lab('kiri','키리티마티섬',lp.x,lp.y,lp.z,sm(13,13.5,t)*(1-sm(19.4,20,t)));
  }}
export const cues=(L,X,DUR)=>[
  ...[.1,.6,1.1,1.6,2.1].map(a=>[a,'tick',.3,900]),
  [2.6,'bell',.45,392,3],[2.65,'bell',.2,784,2],[3.3,'rise',.07,2,300,700],
  ...[3.6,4.6,5.6].map(a=>[a,'tick',.14,900]),
  [6.4,'whoosh',.2,5,200,900],[8,'wind',.07,13,420,1.5,2],
  ...[9.9,11.2,12.4,13.7,15.6,17.1,18.6].flatMap((b,i)=>[[b-.6,'whoosh',.05,.6,500,1600],[b,'thud',i<3?.16:.11,80,.4],[b+.05,'pop',.14,420+i*60]]),
  [19.6,'whoosh',.18,4.6,800,180],
  ...[...Array(15)].map((_,i)=>[20.5+i,'tick',.22,i%2?760:900]),
  ...[25,27,29,31,33].map((a,i)=>[a,'drip',.08,620+i*40])
];
