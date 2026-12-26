import {sm,mix,path,back,clamp} from './lib.js';
export const need={map:true};
export default function(K,L,X,DUR){const {T,R,S,C}=K;
  const A=X(1)+3.4,AZ=60*Math.PI/180,D=[Math.sin(AZ),-Math.cos(AZ)];          // 하짓날 해가 뜨는 쪽(북동쪽)
  const m=K.map({lon:[125.5,132.5],lat:[33.4,39.1],w:70,h:1,land:0xa9c186,sea:0x2f9fd0,hl:{'South Korea':0x9fcf62,'North Korea':0x9fcf62}});
  const P={hom:m.at(36.0775,129.569,1.5),gan:m.at(35.3592,129.3608,1.5),jeo:m.at(37.691,129.034,1.5)},pr=p=>p[0]*D[0]+p[2]*D[1];
  // 여름 산과 나무
  const rg=[];for(let i=0;i<54;i++){const la=35.2+R()*3.2,lo=128.2+(la>36.7?.25*(la-36.7)*-1+.42:.05)+(R()-.5)*.85;rg.push([m.at(la,lo),.9+R()*1.6])}
  const cg=new T.ConeGeometry(1,1,7);cg.translate(0,.5,0);K.inst(cg,K.std(0xffffff,1,{flatShading:true}),54,(o,c,i)=>{const [p,h]=rg[i];o.position.set(p[0]-1.4,1.4,p[2]);o.scale.set(h*1.15,h*1.5,h*1.15);c.setHex([0x4f9a50,0x5fae58,0x448a4c][i%3])});
  K.round(90,i=>{const p=m.at(34.9+R()*3,126.8+R()*1.9);return[p[0],p[2],.7+R()*.6,1.4]},[0x6cb84e,0x57a548,0x8cc858]);
  // 표시 셋(앞 장면과 같은 모양)
  const ic={};let lh;{const g=ic.hom=K.grp(...P.hom);lh=K.lighthouse({h:6.2},g)}
  {const g=ic.gan=K.grp(...P.gan),r=K.std(0xe0352b,.45);K.box(2.9,.5,2.9,0xf1ece0,0,0,0,g);K.rbox(2.3,4,2.3,.25,r,0,.5,0,g);const q=K.add(new T.CylinderGeometry(1.15,1.15,2.3,24,1,false,0,Math.PI),r,0,4.5,0,g);q.rotation.set(Math.PI/2,0,Math.PI/2);K.box(1.6,.3,.1,0x2a1512,0,3.6,1.16,g);K.box(1.3,1.1,.1,0xfff6df,0,1.7,1.16,g)}
  let stk;{const g=ic.jeo=K.grp(...P.jeo);K.box(9.4,1.78,3.6,0xf0d894,P.jeo[0]-1.2,0,P.jeo[2]+.4);K.rail(22,-1.2,0,0,g).scale.setScalar(.42);const t=K.train({kind:'steam',n:2,color:0x2f7f5a},g);t.scale.setScalar(.42);t.position.set(.6,.42,0);stk=[.6+4*.42,.42+5.4*.42]}
  for(const n of['hom','gan'])K.cyl(1.9,2.6,1.5,0x9fcf62,P[n][0],0,P[n][2]);
  const sk=K.smoke(9,{color:0xffffff});
  // 해수욕장 양산과 돛단배, 구경 나온 사람들
  const par=(x,z,c)=>{const g=K.grp(x,1.5,z);K.cyl(.05,.05,1.5,0xffffff,0,0,0,g,6);const a=K.add(new T.ConeGeometry(.95,.55,10),K.std(c,.7,{flatShading:true}),0,1.6,0,g);a.rotation.z=.12;return g};
  [[-3.6,2.4,0xe8453a],[-1.6,2.7,0xf6c22e],[.4,2.6,0x3a86d8],[2.3,2.3,0xf07ab0]].forEach(([a,b,c])=>par(P.jeo[0]+a-.4,P.jeo[2]+b-.4,c));par(P.gan[0]-2.6,P.gan[2]+1,0x3a86d8);par(P.hom[0]-2.6,P.hom[2]+1.2,0xf6c22e);
  const dl=[0xe0567a,0x3f77c9,0xe0a21c,0x2a8f7a].map((c,i)=>K.doll({color:c,k:.85,x:P.jeo[0]-3+i*1.7,y:1.8,z:P.jeo[2]+1.2}));
  const sail=[[36.6,130.6,0xffffff],[35.5,130.3,0xffe08a],[37.4,130.1,0xffffff],[38.1,130.6,0xff9a8a]].map(([a,b,c])=>{const p=m.at(a,b,0),g=K.grp(p[0],.2,p[2]);K.box(2.4,.5,.9,0x8a4a2c,0,0,0,g);K.cyl(.05,.05,3.4,0xffffff,0,.4,0,g,6);const s=new T.Shape();s.moveTo(.1,.8);s.lineTo(1.5,.9);s.lineTo(.1,3.7);s.closePath();const e=new T.Mesh(new T.ShapeGeometry(s),new T.MeshStandardMaterial({color:c,side:T.DoubleSide,roughness:.8}));e.castShadow=true;g.add(e);return g}),gu=K.birds(5);
  const spot=Object.fromEntries(Object.keys(P).map(k=>{const q=K.glow(0xffc04a,12,P[k][0],3.4,P[k][2],S,0);q.renderOrder=12;q.material.depthTest=false;return[k,q]}));
  // 새벽 그늘과 아침 금
  const W=K.grp(0,1.6,0);W.rotation.y=-(AZ-Math.PI/2);const fl=(w,x,mt,o)=>{const q=new T.PlaneGeometry(w,320,1,1);q.rotateX(-Math.PI/2);const e=new T.Mesh(q,mt);e.position.x=x;e.renderOrder=o;W.add(e);return e},bm=(c,a,map)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:a,depthTest:false,depthWrite:false,fog:false,...(map?{map}:{})});
  const gr=f=>(q=>{q.wrapS=q.wrapT=T.ClampToEdgeWrapping;return q})(K.tex(64,4,(x,w,h)=>{const q=x.createLinearGradient(0,0,w,0);f.forEach(([a,c])=>q.addColorStop(a,c));x.fillStyle=q;x.fillRect(0,0,w,h)})),NS=[];
  NS.push(fl(300,-153,bm(0x2a2a78,1),10),fl(6,0,bm(0xffffff,1,gr([[0,'rgba(42,42,120,1)'],[1,'rgba(42,42,120,0)']])),10));const gold=fl(5,1.2,bm(0xffffff,1,gr([[0,'rgba(255,170,40,0)'],[.4,'rgba(255,214,70,1)'],[1,'rgba(255,214,110,0)']])),11);
  const rt=gr([[0,'rgba(255,246,190,1)'],[1,'rgba(255,220,110,0)']]),ray=[...Array(17)].map((_,i)=>{const q=new T.PlaneGeometry(1,.55);q.rotateX(-Math.PI/2);const e=new T.Mesh(q,bm(0xffffff,.8,rt));e.position.z=-46+i*5.6;e.renderOrder=11;W.add(e);return e});
  const ts=new T.Mesh(new T.SphereGeometry(4.6,36,24),new T.MeshBasicMaterial({color:0xffb21e,toneMapped:false,fog:false}));S.add(ts);K.glow(0xffc83a,24,0,0,0,ts,.6).material.depthTest=false;
  const G=pr(P.gan),H=pr(P.hom),J=pr(P.jeo);
  const edge=t=>{const q=[[0,J+44],[A-.2,J+30],[A+1.7,J-.6],[L(3)+.3,J-2.2],[L(3)+2.6,H-1.2],[L(3)+3.4,H-1.8],[L(3)+5.2,G-1.2],[DUR,G-9]];let i=0;while(i<q.length-2&&t>q[i+1][0])i++;return mix(q[i][1],q[i+1][1],sm(q[i][0],q[i+1][0],t))};
  const cam=[[0,24,20,34,5,2,6],[L(1)+.7,15,10,27,3.6,3.4,11],[L(1)+2.5,20,10,15,5.2,3.4,2],[L(1)+4.4,14,11,-3,.6,3,-17.5],[X(1)+1.3,13,46,41,7,0,-3.6],[A+1.6,13,44,39,7,0,-3.8],[X(2),10,27,13,1.6,1,-13],[L(3)+2.4,13,37,35,6,0,-4],[X(3),12,37,37,6,0,-2],[L(4)+1.4,9,8.5,-2.5,.2,3.2,-17.6],[DUR,11,8,-4.5,.2,3.4,-17.6]];
  return t=>{const c=path(cam,t);K.cam(c.slice(0,3),c.slice(3,6),44);K.env('day','day',0,300,900,60);K.hud('','',0);K.note('',0);lh.up(t,0);
    // 묻기 전에는 환한 여름 낮, 묻고 나면 새벽으로
    const e=edge(t),dk=sm(X(1)-.2,X(1)+1.2,t);NS.forEach((q,i)=>q.material.opacity=(i?1:1)*.5*dk);W.visible=dk>.01;gold.material.opacity=dk;W.position.set(D[0]*e,1.6,D[1]*e);ray.forEach((q,i)=>{const u=((t*.42+i*.37)%1);q.scale.x=9;q.position.x=5+16*(1-u);q.material.opacity=.8*Math.sin(u*Math.PI)*dk});
    const ks=1-sm(L(4)-.5,L(4)+.3,t);ts.position.set(Math.max(29,D[0]*(e+24)-2),5.5,Math.max(-22,D[1]*(e+24)+3));ts.visible=t>A-1.5&&ks>.01;ts.scale.setScalar(Math.max(.01,ks));
    const hit={jeo:A+1.6,hom:L(3)+2.4,gan:L(3)+5.1},say={gan:L(1)+.7,hom:L(1)+2.4,jeo:L(1)+4.1};
    for(const n in ic){const h=hit[n],j=t>h?Math.max(0,1-(t-h)/1.6)*Math.abs(Math.sin((t-h)*6)):0,s=say[n],b=t>s?Math.max(0,1-(t-s)/1)*Math.abs(Math.sin((t-s)*7)):0,z=n=='jeo'&&t>L(4)+.6?.35*Math.abs(Math.sin((t-L(4))*5)):0;ic[n].position.y=1.5+j*2.2+b*1.1+z;spot[n].material.opacity=.6*sm(h-.2,h+.5,t)*(1-sm(L(4)-.2,L(4)+.6,t))}
    sk(t,P.jeo[0]+stk[0],ic.jeo.position.y+stk[1],P.jeo[2],{rise:4.5,size:2.2,wind:-3,spread:.4,a:t>A+1.6||t<X(1)+1?.8:0});
    dl.forEach((d,i)=>{d.position.y=1.8+(t>A+1.8?.7:.12)*Math.abs(Math.sin(t*4+i*1.1))});sail.forEach((g,i)=>{g.rotation.z=.07*Math.sin(t*1.5+i);g.position.y=.15+.12*Math.sin(t*1.3+i*2)});gu(t,34,9,-16,8,.8);
    const o=1-sm(X(1),X(1)+.4,t),q=n=>sm(say[n]-.2,say[n]+.1,t)*(1-sm(say[n]+1.35,say[n]+1.6,t))*o,rk=n=>sm(hit[n]+.5,hit[n]+.9,t)*(1-sm(DUR-.8,DUR-.5,t)),af=t>X(1)+1;
    K.lab('g',af?'3등':'간절곶',P.gan[0]-(af?1.4:0),7.7,P.gan[2],Math.max(q('gan'),rk('gan')*(1-sm(L(4)-.2,L(4)+.2,t))));K.lab('h',af?'2등':'호미곶',P.hom[0]+(af?1.6:0),8.6,P.hom[2],Math.max(q('hom'),rk('hom')*(1-sm(L(4)-.2,L(4)+.2,t))));K.lab('j',af?'1등':'정동진',P.jeo[0],t>L(4)?6.2:5.4,P.jeo[2],Math.max(q('jeo'),t>X(2)-.2||t<A?rk('jeo'):0));
    K.ask(['간절곶','호미곶','정동진'],sm(X(1)-.5,X(1)+.2,t)*(1-sm(X(2)-.8,X(2)-.3,t)),t>A+1.7?2:-1);K.timer(1-(t-X(1))/3.2,t>X(1)?1:0)}}
export const cues=(L,X,DUR)=>{const A=X(1)+3.4;return[[0,'wind',.06,DUR,620,1,1],[L(0)+.4,'flap',.12],[L(1)+.7,'pop',.26,480],[L(1)+2.4,'pop',.26,560],[L(1)+4.1,'pop',.26,640],[X(1)-.4,'pop',.2,760],...[0,1,2,3,4,5].map(i=>[X(1)+.15+i*.52,'tick',.2]),[A,'whoosh',.22,1.7,200,900],[A+1.6,'bell',.32,784,2.2],[A+1.8,'horn',.14,330,.8],[L(3)+2.4,'bell',.22,660,1.6],[L(3)+5.1,'bell',.22,523,1.6],[L(4)+.8,'horn',.14,330,.5],[L(4)+1.6,'horn',.12,392,.7],[L(4)+2.4,'pop',.12,600]]};
