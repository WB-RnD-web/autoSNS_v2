// 진짜처럼 보이게 하는 층 — 장면 파일(s_*.js)은 그대로 두고 모든 편에 한꺼번에 먹는다.
//   하늘빛(환경 조명과 구름) · 재질의 결 · 출렁이고 비치는 물 · 물건 밑 그늘 · 불빛 번짐
// 끄기: 환경 변수 STORY_LOOK=0(shot.js 가 ep.html?real=0 으로 부른다). 켜도 물건 자리 · 카메라 · 이름표는 안 바뀐다.
// 난수는 장면이 쓰는 K.R 을 건드리지 않는다(건드리면 이미 만든 편의 물건 자리가 달라진다). 시각(K.t)만 보고 정해진다(나눠 찍어도 이어진다).
import * as T from 'three';import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
const NOISE=`
float vn(vec3 x){vec3 i=floor(x),f=x-i;f=f*f*(3.-2.*f);vec3 a=fract(i*.3183099+.1)*17.,b=fract((i+1.)*.3183099+.1)*17.;vec4 xy=vec4(a.x*a.y,b.x*a.y,a.x*b.y,b.x*b.y),su=vec4(a.x+a.y,b.x+a.y,a.x+b.y,b.x+b.y);vec4 q=mix(fract(xy*a.z*(su+a.z)),fract(xy*b.z*(su+b.z)),f.z);vec2 r=mix(q.xy,q.zw,f.y);return mix(r.x,r.y,f.x);}
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn2(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+vec2(1,1)),f.x),f.y);}
vec3 vnd(vec2 x){vec2 i=floor(x),f=fract(x),u=f*f*(3.-2.*f),d=6.*f*(1.-f);float a=h12(i),b=h12(i+vec2(1,0)),c=h12(i+vec2(0,1)),e=h12(i+vec2(1,1)),k=a-b-c+e;return vec3(a+(b-a)*u.x+(c-a)*u.y+k*u.x*u.y,d*(vec2(b-a,c-a)+k*u.yx));}
`;
const G={t:{value:0},refl:{value:null},rm:{value:new T.Matrix4()},on:{value:0},hor:{value:new T.Color()},ry:{value:-1e9}};      // 물이 같이 쓰는 값

// ── 재질의 결: 물건에 붙은 자리(미터)로 얼룩 · 거칠기 · 잔 요철을 만든다. 그림 파일이 필요 없다 ──
function grain(sh){
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vOp;varying vec3 vLp;').replace('#include <begin_vertex>',`#include <begin_vertex>
{mat4 q=modelMatrix;vec3 of=vec3(0.);
#ifdef USE_INSTANCING
q=modelMatrix*instanceMatrix;of=instanceMatrix[3].xyz*.37;
#endif
vLp=position;vOp=position*vec3(length(q[0].xyz),length(q[1].xyz),length(q[2].xyz))+of;}`);
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vOp;varying vec3 vLp;float gN,gM,gF;'+NOISE)
  .replace('#include <color_fragment>',`#include <color_fragment>
{vec3 fw=fwidth(vOp);float w=max(fw.x,max(fw.y,fw.z));
 // 결의 크기를 화면에 맞춰 고른다(늘 열 점쯤 · 가까이서는 1미터에 열세 번보다 잘아지지 않는다). 두 크기를 섞어 넘겨 튀지 않게 한다
 float ww=max(w,.0085),L=log2(ww*9.),l=floor(L),k=L-l,s0=exp2(-l);float A=vn(vOp*s0)-.5,B=vn(vOp*s0*.5)-.5;gM=(vn(vOp*.45)-.5)*(1.-smoothstep(.25,.9,w*.45));
 float soft=smoothstep(.45,.95,roughness)*(1.-metalness),nat=smoothstep(.93,.99,roughness)*(1.-metalness),far=smoothstep(.02,.35,w);float e=mix(A,B,k)*1.15;
 gN=e*mix(.8,1.25,far*nat);gF=e*ww*mix(.55,3.2,nat*max(far,.35));}
{ diffuseColor.rgb*=1.+(gM*.26+gN*.34)*mix(.35,1.,smoothstep(.45,.95,roughness)*(1.-metalness));diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.05,1.,.90),clamp(gM*1.4+.2,0.,1.)*smoothstep(.45,.95,roughness)*(1.-metalness));}`)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+gM*.16+gN*.22,.05,1.);')
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{vec2 dH=vec2(dFdx(gF),dFdy(gF));vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);vec3 r1=cross(sy,normal),r2=cross(normal,sx);float de=dot(sx,r1);vec3 gr=sign(de)*(dH.x*r1+dH.y*r2);vec3 nn=abs(de)*normal-gr*GRAIN;float l=length(nn);if(l>1e-9)normal=nn/l;}`.replace('GRAIN','(.35+.65*smoothstep(.4,.95,roughness))'));
}
// 사람 인형: 머리칼 · 살빛 손 · 바지 · 신발을 자리로 칠한다(얼굴은 안 그린다)
const DOLL_B=`{float y=vLp.y,x=abs(vLp.x);vec3 cl=diffuseColor.rgb;float g=fract(dot(floor(vOp-vLp+.5),vec3(.731,.337,.519)));vec3 pant=mix(vec3(.035,.045,.075),mix(vec3(.10,.085,.07),vec3(.16,.16,.17),step(.66,g)),step(.33,g));
 if(x>.27&&y<.60&&y>.42)diffuseColor.rgb=vec3(.76,.53,.37);else if(y<.52)diffuseColor.rgb=mix(vec3(.02,.018,.016),pant,smoothstep(.095,.11,y));else diffuseColor.rgb=cl*(1.-.25*smoothstep(.012,.0,abs(vLp.x))*step(y,1.14)*step(0.,vLp.z));}`;
const DOLL_H=`{float n=vn(vLp*26.),y=vLp.y-HY;float g=fract(dot(floor(vOp-vLp+.5),vec3(.531,.737,.219)));vec3 hr=mix(vec3(.018,.014,.012),vec3(.36,.35,.34),step(.62,g));float e=smoothstep(.055,.085,y+.35*max(0.,-vLp.z-.02)+.06*(n-.5));diffuseColor.rgb=mix(diffuseColor.rgb,hr*(.75+.5*n),e);}`;

// ── 물: 잔물결(겹친 결)로 빛이 부서지고, 하늘과 물건이 비친다 ──
function water(sh){
  Object.assign(sh.uniforms,{wT:G.t,wR:G.refl,wM:G.rm,wO:G.on,wH:G.hor,wY:G.ry});
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;varying vec4 vR;uniform mat4 wM;').replace('#include <project_vertex>','#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;vR=wM*vec4(vW,1.);');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;varying vec4 vR;uniform float wT,wO,wY;uniform sampler2D wR;uniform vec3 wH;vec3 wN;float wC,wD;'+NOISE)
  .replace('#include <color_fragment>',`#include <color_fragment>
{wD=distance(cameraPosition,vW);vec2 p=vW.xz;float fw=max(length(dFdx(p)),length(dFdy(p)));vec2 g=vec2(0.);float hh=0.;vec2 wp=vec2(vn2(p*.05+wT*.03),vn2(p*.05+9.-wT*.025))*5.;
 vec3 a=vnd((p+wp)*vec2(.16,.27)+vec2(wT*.10,wT*.16)),b=vnd(mat2(.8,-.6,.6,.8)*(p+wp*.6)*vec2(.42,.70)+vec2(-wT*.22,wT*.30)),c=vnd(mat2(.6,.8,-.8,.6)*(p+wp*.2)*vec2(1.3,2.0)+vec2(wT*.55,-wT*.42)),d=vnd(mat2(.96,.28,-.28,.96)*p*vec2(4.2,6.0)+vec2(-wT*1.2,wT*.9));
 float f1=1.-smoothstep(.3,1.1,fw*.3),f2=1.-smoothstep(.3,1.1,fw*.7),f3=1.-smoothstep(.3,1.1,fw*2.),f4=1.-smoothstep(.3,1.1,fw*6.);
 g+=a.yz*.22*f1+b.yz*.20*f2+c.yz*.15*f3+d.yz*.075*f4;hh=a.x*.5+b.x*.3+c.x*.2;wC=1.-(f1+f2+f3+f4)*.25;wN=normalize(vec3(-g.x*WS,1.,-g.y*WS));
 vec3 deep=diffuseColor.rgb*diffuseColor.rgb*.40+diffuseColor.rgb*.42;diffuseColor.rgb=mix(deep,diffuseColor.rgb*.80+vec3(.0,.03,.025),smoothstep(.42,.80,hh)*.55);}`)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(.10,.34,wC);').replace('#include <metalnessmap_fragment>','float metalnessFactor=0.;')
  .replace('#include <normal_fragment_maps>','{vec3 up=normalize((viewMatrix*vec4(wN,0.)).xyz);normal=normalize(up+(normal-normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz))*.8);}')
  .replace('#include <opaque_fragment>',`{vec3 V=normalize(cameraPosition-vW);float nv=clamp(dot(wN,V),0.,1.),F=.02+.98*pow(1.-nv,5.);F=mix(F,F*.72,wC);vec3 body=reflectedLight.directDiffuse+reflectedLight.indirectDiffuse+totalEmissiveRadiance;body*=mix(vec3(1.),wH/max(max(wH.r,max(wH.g,wH.b)),.001),.75);
 vec3 rf=wH;if(wO>.5){vec2 uv=vR.xy/vR.w+wN.xz*vec2(.10,.16)*mix(1.,.35,wC)*mix(.55,1.,smoothstep(8.,60.,wD));rf=vec3(0.);float k=mix(.012,.05,smoothstep(20.,400.,wD));for(int i=-2;i<=2;i++){float e=float(i);rf+=texture2D(wR,clamp(uv+vec2(wN.x*.03*e,k*e+wN.z*.22*e),.002,.998)).rgb*(i==0?.32:abs(e)<1.5?.22:.12);}}else rf=reflectedLight.indirectSpecular/max(F,.05);
 outgoingLight=body*(1.-F)+min(rf,vec3(6.))*F+min(reflectedLight.directSpecular*1.6,vec3(9.));}
#include <opaque_fragment>`);
  sh.fragmentShader=sh.fragmentShader.replaceAll('WS','(1./(1.+wD*.0009))');
}
// 풀잎: 바람에 살랑인다. 밑동은 어둡고 끝은 밝다
function blade(sh){sh.uniforms.wT=G.t;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float wT;varying float gH;').replace('#include <begin_vertex>','#include <begin_vertex>\ngH=position.y;{vec3 o=instanceMatrix[3].xyz;float w=sin(wT*1.7+o.x*.35+o.z*.21)*.6+sin(wT*3.1+o.x*1.3)*.25;transformed.x+=w*.22*gH*gH;}').replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(0.,1.,0.);\n#ifdef USE_TANGENT\nvec3 objectTangent=vec3(1.,0.,0.);\n#endif').replace('#include <defaultnormal_vertex>','vec3 transformedNormal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float gH;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=mix(.42,1.32,gH);').replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;');}
const dull=m=>m.roughness>=.7&&m.metalness<.3&&!m.roughnessMap&&!m.userData.water;
function patch(m,sh){const u=m.userData;if(dull(m))sh.fragmentShader='#undef USE_ENVMAP\n'+sh.fragmentShader;else sh.fragmentShader=sh.fragmentShader.replace('#include <lights_fragment_maps>',T.ShaderChunk.lights_fragment_maps.replace('iblIrradiance += getIBLIrradiance( geometryNormal );',''));
  if(u.water)return water(sh);
  if(u.blade)return blade(sh);if(!OFF.grain)grain(sh);
  // 카메라가 사람 몸속을 지나가면 그 사람은 안 그린다(예전 인형은 속이 비어 저절로 안 보였는데, 새 인형은 팔다리가 기둥처럼 앞을 막는다)
  if(u.part)sh.vertexShader=sh.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
{mat4 dm=modelMatrix;
#ifdef USE_INSTANCING
dm=dm*instanceMatrix;
#endif
vec3 dc=(dm*vec4(0.,${u.part=='b'?'.9':(u.hy||0).toFixed(2)},0.,1.)).xyz-cameraPosition;float dk=length(dm[0].xyz);if(length(dc.xz)<.62*dk&&abs(dc.y)<1.35*dk)gl_Position=vec4(2.,2.,2.,1.);}`);
  if(u.part)sh.fragmentShader=sh.fragmentShader.replace('#include <roughnessmap_fragment>',(u.part=='b'?DOLL_B:DOLL_H.replace('HY',(u.hy||0).toFixed(3)))+'\n#include <roughnessmap_fragment>');}
Object.defineProperty(T.MeshStandardMaterial.prototype,'onBeforeCompile',{configurable:true,get(){const m=this,f=m._own;return function(sh,r){if(f)f.call(m,sh,r);if(REAL)patch(m,sh)}},set(f){this._own=f}});T.MeshStandardMaterial.prototype.customProgramCacheKey=function(){const u=this.userData;return (this._own?this._own.toString():'')+(REAL?'r'+(u.water?'w':'')+(dull(this)?'d':'')+(u.blade?'g':'')+(u.part||'')+(u.hy||''):'')};
// toneMapped:false(간판 · 빛나는 선)는 색을 그대로 둔다 — 알파 0 으로 표시해 두고 마지막 판에서 가른다
// 번지는 불빛(더하기 판)은 필름 색을 입히면 약해져서 그만큼 올려 준다
// 불빛은 예전엔 화면 색(sRGB)에서 더했고 이제 진짜 빛으로 더한다: 옅은 가장자리가 원판처럼 부풀지 않게 누른다
T.SpriteMaterial.prototype.onBeforeCompile=function(sh){if(REAL&&this.blending==T.AdditiveBlending)sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>','outgoingLight*=1.9;diffuseColor.a=pow(diffuseColor.a,1.75);\n#include <opaque_fragment>')};T.SpriteMaterial.prototype.customProgramCacheKey=function(){return REAL&&this.blending==T.AdditiveBlending?'add':''};
T.MeshBasicMaterial.prototype.onBeforeCompile=function(sh){if(REAL&&this.userData.beam){sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 bN,bV;varying float bL;').replace('#include <fog_vertex>','#include <fog_vertex>\nbN=normalMatrix*normal;bV=mvPosition.xyz;bL=uv.y;');sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 bN,bV;varying float bL;').replace('#include <opaque_fragment>','diffuseColor.a*=mix(.18,1.,pow(abs(dot(normalize(bN),normalize(bV))),1.6))*pow(clamp(bL,0.,1.),1.5)*2.4;\n#include <opaque_fragment>');return}if(REAL&&this.userData.sun){sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>','{float sat=1.-min(diffuse.r,min(diffuse.g,diffuse.b))/max(diffuse.r,.001);outgoingLight*=mix(5.,1.25,smoothstep(.55,.80,sat));}\n#include <opaque_fragment>');return}if(REAL&&this.toneMapped===false&&!this.transparent)sh.fragmentShader=sh.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\ngl_FragColor.a=0.;')};T.MeshBasicMaterial.prototype.customProgramCacheKey=function(){return !REAL?'':this.userData.beam?'beam':this.userData.sun?'sun':this.toneMapped===false&&!this.transparent?'raw':''};
let REAL=false;

// ── 하늘: 원래 색을 그대로 받아 구름과 해 둘레 빛을 더한다 ──
const SKYF=`varying vec3 p;uniform vec3 top,hor,sc,dir;uniform float gl,cl,tt,si;`+NOISE+`
float fb(vec2 q){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn2(q);q=mat2(1.6,1.2,-1.2,1.6)*q+3.1;a*=.5;}return s;}
void main(){vec3 n=normalize(p),D=normalize(dir);float y=max(n.y,0.);vec3 c=mix(hor,top,pow(smoothstep(-.03,.70,n.y),.72));vec3 L=sc*clamp(si/3.,.06,1.);float d=max(dot(n,D),0.);
 c+=sc*(pow(d,8.)*gl*.9+pow(d,60.)*gl*.9+pow(d,400.)*gl*1.2);
 if(cl>.01&&n.y>.004){vec2 q=n.xz/(n.y+.10)*1.15+vec2(tt*.006,tt*.002);float a=fb(q),b=fb(q+D.xz*.22+.02);float k=smoothstep(.53,.76,a)*smoothstep(.01,.16,n.y)*cl;float lit=clamp(.62+(a-b)*2.6,0.,1.);float lum=dot(sc,vec3(.33));vec3 dark=mix(hor,top,.35)*.80+L*.05,li=min(hor*.55+L*(.66+.6*pow(d,6.)),vec3(1.6));c=mix(c,mix(dark,li,lit),k*.88);}
 c+=sc*pow(d,2600.)*7.*step(.03,gl)*(1.-.0*y);
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
const srnd=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const jit=(x,y,z)=>{const s=Math.sin(x*12.9898+y*78.233+z*37.719)*43758.5453;return s-Math.floor(s)};
const N3=(x,y,z)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),f=t=>t*t*(3-2*t),u=f(x-i),v=f(y-j),w=f(z-k),m=(a,b,t)=>a+(b-a)*t;return m(m(m(jit(i,j,k),jit(i+1,j,k),u),m(jit(i,j+1,k),jit(i+1,j+1,k),u),v),m(m(jit(i,j,k+1),jit(i+1,j,k+1),u),m(jit(i,j+1,k+1),jit(i+1,j+1,k+1),u),v),w)};
// 잎 덩어리: 울퉁불퉁한 공 겉에 작은 잎을 꽂는다(반지름 1쯤)
function leafBall(seed=5,n=300){const r=srnd(seed),b=new T.IcosahedronGeometry(1,3),P=b.attributes.position,V=new T.Vector3(),Nn=[];for(let i=0;i<P.count;i++){V.fromBufferAttribute(P,i).normalize();const k=.80+.26*N3(V.x*2.2+seed,V.y*2.2,V.z*2.2);Nn.push(V.x,V.y,V.z);V.multiplyScalar(k);P.setXYZ(i,V.x,V.y,V.z)}b.setAttribute('normal',new T.Float32BufferAttribute(Nn,3));b.deleteAttribute('uv');
  const p=[],q=[],o=new T.Object3D(),c=new T.Vector3();for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,a=i*2.39996,e=Math.sqrt(1-y*y);V.set(Math.cos(a)*e,y,Math.sin(a)*e);const k=.86+.26*N3(V.x*2.2+seed,V.y*2.2,V.z*2.2);o.position.copy(V).multiplyScalar(k);o.lookAt(V.clone().multiplyScalar(4));o.rotateX((r()-.5)*1.5);o.rotateY((r()-.5)*1.5);o.rotateZ(r()*6.28);o.scale.setScalar(.10+.09*r());o.updateMatrix();for(const t of[[0,1.3,0],[-.62,0,.12],[0,-1.2,0],[0,1.3,0],[0,-1.2,0],[.62,0,.12]]){c.set(...t).applyMatrix4(o.matrix);p.push(c.x,c.y,c.z);q.push(V.x,V.y,V.z)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(q,3));return mergeGeometries([b.index?b.toNonIndexed():b,g])}
// 솔잎 층: 아래 끝이 들쭉날쭉한 고깔 셋을 겹친다(바닥 0 · 높이 1 · 반지름 1)
function pineCone(){const L=[];for(let k=0;k<3;k++){const g=new T.ConeGeometry(1-.2*k,.62,26,3,true),P=g.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),r=Math.hypot(x,z);if(r<.001)continue;const a=Math.atan2(z,x),f=.76+.34*jit(Math.round(a*4.14),k,Math.round(y*9)),d=(r/(1-.2*k));P.setXYZ(i,x*f,y-.16*d*d*(f-.6),z*f)}g.translate(0,.31+k*.21,0);g.computeVertexNormals();L.push(g)}return mergeGeometries(L)}
const as=(g,type,parameters)=>{g.type=type;g.parameters=parameters;return g};
// 산: 골과 능선이 있는 고깔(바닥 -h/2 · 꼭대기 h/2 · ConeGeometry 와 자리가 같다). 색은 높이와 기울기로
function peak(r,h,seed,o={}){const {snow=0,seg=72,rows=26,rug=1,lean=1,sides=8}=o,lim=Math.cos(Math.PI/sides),sst=T.MathUtils.smoothstep,g=new T.ConeGeometry(r,h,seg,rows,true),P=g.attributes.position,C=new Float32Array(P.count*3),K=[];for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),v=(y+h/2)/h,a=Math.atan2(z,x),R=Math.hypot(x,z);const cx=Math.cos(a),cz=Math.sin(a);let n=0,amp=1,f=1.6;for(let k=0;k<4;k++){n+=amp*(1-Math.abs(2*N3(cx*f+seed,v*f*1.1+k*9,cz*f+seed*.7)-1));amp*=.5;f*=2.05}n=n/1.875-.62;const k0=1+n*1.15*rug*(1-.30*v),bx=(N3(v*2.6+seed,3.1,seed)-.5)*r*.42*v*lean,bz=(N3(v*2.6+seed,9.7,seed*1.3)-.5)*r*.42*v*lean,big=(N3(cx*1.1+seed*2.3,cz*1.1+5,seed)-.5)*lean,cap=v>.72?-(v-.72)*(v-.72)*h*1.05*lean:0,k=lim*Math.min(1.03,k0*(1+big*.5));let X=cx*R*k+bx,Y=y+cap+h*(.17*n*rug+.16*big)*Math.sin(Math.PI*Math.min(1,v+.10))*sst(v,0,.3),Z=cz*R*k+bz;
  // 원래 각진 고깔 안쪽에만 있게 한다(산자락이 넓어지면 길가의 나무와 집을 덮는다 — 12/31 택배 편)
  const w=Math.min(1,Math.max(0,(Y+h/2)/h)),mx=r*(1-w)*lim*(1+.3*sst(w,.45,.85)),q=Math.hypot(X,Z);if(q>mx&&w<.93){X*=mx/q;Z*=mx/q}P.setXYZ(i,X,Y,Z);K.push(v+n*.35)}
  g.computeVertexNormals();const Nn=g.attributes.normal;for(let i=0;i<=rows;i++){const a=i*(seg+1),b=a+seg;for(const c of[0,1,2]){const m=(Nn.array[a*3+c]+Nn.array[b*3+c])/2;Nn.array[a*3+c]=Nn.array[b*3+c]=m}}for(let i=0;i<P.count;i++){const st=Nn.getY(i),v=K[i];let c=.80+.34*v;const s=snow?T.MathUtils.smoothstep(v+(st-.55)*.35,snow-.07,snow+.07):0;C[i*3]=T.MathUtils.lerp(c*(1.0+.06*(1-st)),2.1,s);C[i*3+1]=T.MathUtils.lerp(c,2.05,s);C[i*3+2]=T.MathUtils.lerp(c*(.97),2.0,s)}g.setAttribute('color',new T.BufferAttribute(C,3));return g}
// 각진 돌(다면체)을 잘게 나눠 울퉁불퉁하게: 겉모양(자리 · 크기)은 그대로다
function rock(g0,seed){const P0=g0.attributes.position,F=[],a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),n=new T.Vector3(),ix=g0.index;const at=(i,v)=>v.fromBufferAttribute(P0,ix?ix.getX(i):i);for(let i=0,m=ix?ix.count:P0.count;i<m;i+=3){at(i,a);at(i+1,b);at(i+2,c);n.copy(b).sub(a).cross(c.clone().sub(a)).normalize();const d=n.dot(a);if(d>1e-6&&!F.some(f=>f[0].dot(n)>.9999&&Math.abs(f[1]-d)<1e-4))F.push([n.clone(),d])}if(F.length<4)return null;
  const g=new T.IcosahedronGeometry(1,9),P=g.attributes.position,v=new T.Vector3();for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).normalize();let r=1e9,r2=1e9;for(const [m,d] of F){const k=m.dot(v);if(k>1e-3){const q=d/k;if(q<r){r2=r;r=q}else if(q<r2)r2=q}}const e=r*(1-.05*Math.exp(-(r2/r-1)*16)),f=2.1;let h=0,am=1,w=f;for(let k=0;k<4;k++){h+=am*(1-Math.abs(2*N3(v.x*w+seed,v.y*w+k*7,v.z*w)-1));am*=.5;w*=2.1}v.multiplyScalar(e*(1+.24*(h/1.875-.62)));P.setXYZ(i,v.x,v.y,v.z)}
  // 같은 자리 꼭짓점의 결을 모아 매끈하게
  g.deleteAttribute('normal');g.deleteAttribute('uv');const m=mergeVertices(g,1e-5);m.computeVertexNormals();return m}
// 사람 몸: 다리 · 신발 · 웃옷 · 팔(발바닥 0 · 어깨 1.2쯤 — 원래 인형과 키가 같다)
function body(det=1){const A=[],s=det?12:8,put=(g,x,y,z,rz=0,sc)=>{if(sc)g.scale(...sc);if(rz)g.rotateZ(rz);g.translate(x,y,z);A.push(g.index?g.toNonIndexed():g)};for(const q of[-1,1]){put(new T.CylinderGeometry(.145,.105,.52,s),q*.145,.33,0);put(new T.SphereGeometry(.13,s,8),q*.15,.065,.05,0,[.86,.55,1.35]);put(new T.CapsuleGeometry(.082,.44,3,s),q*.36,.84,.01,q*.13);put(new T.SphereGeometry(.085,s,8),q*.405,.53,.03)}
  put(new T.LatheGeometry([[0,.46],[.27,.47],[.29,.60],[.265,.78],[.30,1.00],[.27,1.14],[.13,1.23],[.095,1.27],[.09,1.36],[0,1.36]].map(a=>new T.Vector2(...a)),det?20:12),0,0,0,0,[1,1,.72]);A.forEach(g=>{for(const k of Object.keys(g.attributes))if(!['position','normal'].includes(k))g.deleteAttribute(k)});return mergeGeometries(A)}

// make() 다음, world() 전에 부른다: 나무 · 산 · 물 · 구름을 만드는 부분을 바꿔 끼운다
let OFF={};
export function install(K){REAL=true;OFF=K.off||{};K.real=true;const S=K.S;K.probe=new T.LightProbe();S.add(K.probe);const q0=K.sky.material,U=q0.uniforms;U.cl={value:0};U.tt=G.t;U.si={value:3};q0.fragmentShader=SKYF;q0.needsUpdate=true;K.skyU=U;
  const inst0=K.inst,std=K.std,clouds=K.clouds,balls=[leafBall(5),leafBall(11)].map(g=>as(g,'IcosahedronGeometry',{radius:1,detail:1}));
  K.clouds=(n,rad,...a)=>{const M=clouds(n,rad,...a);if(rad>=400){M.forEach(m=>m.layers.set(31));U.cl.value=1}return M};       // 먼 하늘 구름은 하늘 판에 그린다
  K.pine=(n,f,col=0x3f7a52,p=S)=>{const g=as(pineCone(),'ConeGeometry',{radius:1,height:1,radialSegments:7,heightSegments:1}),m=std(col,1,{side:T.DoubleSide}),inst=(...a)=>{const q=inst0(...a);q.userData.leaf=1;return q};const P=[...Array(n)].map((_,i)=>f(i));[[0.12,.66,1],[.38,.50,.74],[.62,.40,.50]].forEach(([y,hh,rr],k)=>inst(g,m,n,(o,c,i)=>{const q=P[i];o.position.set(q[0],(q[3]||0)+q[2]*y,q[1]);o.rotation.y=i*2.4+k;o.scale.set(q[2]*.3*rr,q[2]*hh,q[2]*.3*rr);const v=.72+.4*((i*37%17)/17);c.setRGB(v,v,v*.96)},p));const tg=new T.CylinderGeometry(.5,.6,1,7);tg.translate(0,.5,0);inst(tg,std(0x6b4a34,1),n,(o,c,i)=>{const q=P[i];o.position.set(q[0],q[3]||0,q[1]);o.scale.set(q[2]*.06,q[2]*.22,q[2]*.06)},p);return m};
  K.round=(n,f,cols,p=S)=>{const P=[...Array(n)].map((_,i)=>f(i));const ms=cols.map(c=>std(c,1,{side:T.DoubleSide})),inst=(...a)=>{const q=inst0(...a);q.userData.leaf=1;return q};const B=[[0,1.28,0,.54],[.36,1.02,.18,.40],[-.33,1.06,-.16,.40],[.05,.98,-.36,.36],[-.10,.95,.36,.36]];ms.forEach((m,j)=>{const Q=P.filter((_,i)=>i%ms.length==j);inst(balls[j%2],m,Q.length*5,(o,c,i)=>{const q=Q[i/5|0],b=B[i%5],k=q[2];o.position.set(q[0]+b[0]*k,(q[3]||0)+k*b[1],q[1]+b[2]*k);o.rotation.set(0,i*1.7,0);o.scale.setScalar(k*b[3]);const v=.80+.34*((i*29%13)/13);c.setRGB(v,v,v*.94)},p)});const tg=new T.CylinderGeometry(.42,.72,1,8);tg.translate(0,.5,0);inst(tg,std(0x6a4c38,1),n,(o,c,i)=>{const q=P[i];o.position.set(q[0],q[3]||0,q[1]);o.scale.set(q[2]*.13,q[2]*1.0,q[2]*.13)},p);return ms};
  K.peak=(r,h,seed,o={})=>as(peak(r,h,seed,o),'ConeGeometry',{radius:r,height:h,radialSegments:8,heightSegments:o.was||2});K.dollGeo=[body(1),body(0)].map(g=>as(g,'CapsuleGeometry',{radius:.34,length:.62}));
  K.waterMat=(col,o={})=>{const m=new T.MeshStandardMaterial({color:col,roughness:.12,metalness:0,...o});m.userData.water=1;return m};
}

// 풀 심기: 위에서 내려다본 판(색 · 높이)을 한 장 찍어서, 풀색 땅이 바로 보이는 자리에만 심는다. 길 · 마당 · 물건 밑에는 안 난다
const pool=(o,v,bx)=>{const m=o.material,h={};if(!m||!m.isMeshStandardMaterial||m.map||m.transparent||m.vertexColors||o.isInstancedMesh)return 0;m.color.getHSL(h);if(!(h.h>.48&&h.h<.66&&h.s>.28&&m.roughness<=.5))return 0;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();o.updateWorldMatrix(true,false);bx.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld).getSize(v);const e=m.emissiveIntensity*(m.emissive.r+m.emissive.g+m.emissive.b);
  if(v.x>60&&v.z>25&&v.y<Math.min(v.x,v.z)*.04+2)return e<.02?2:0;return /^(Circle|Plane|Shape)Geometry$/.test(o.geometry.type)&&Math.min(v.x,v.z)>8&&v.y<.6?e<.12?2:1:0};      // 물로 볼 판인가: 2 물 재질로 바꾼다 · 1 풀만 안 심는다
function meadow(K,r,WT){const S=K.S,C=K.C,M=[],bx=new T.Box3(),v=new T.Vector3();S.updateMatrixWorld(true);
  S.traverse(o=>{if(!o.isMesh||o.isInstancedMesh)return;const m=o.material;if(!m||!m.isMeshStandardMaterial||m.userData.water||m.transparent)return;if(!/^(Plane|Circle|Buffer|Ring)Geometry$/.test(o.geometry.type))return;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();bx.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld).getSize(v);if(v.x>40&&v.z>40)M.push(o)});if(!M.length)return;
  const A=(window.CAM||[]).filter(a=>a[4]<60);if(!A.length)return;
  let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const a of A)for(const d of[0,55]){x0=Math.min(x0,a[0]+a[2]*d-14);x1=Math.max(x1,a[0]+a[2]*d+14);z0=Math.min(z0,a[1]+a[3]*d-14);z1=Math.max(z1,a[1]+a[3]*d+14)}const cx=(x0+x1)/2,cz=(z0+z1)/2,ex=Math.min(150,Math.max(x1-x0,z1-z0)/2);
  const n=1024,top=400,cam=new T.OrthographicCamera(-ex,ex,ex,-ex,1,800);cam.position.set(cx,top,cz);cam.up.set(0,0,-1);cam.lookAt(cx,0,cz);cam.updateMatrixWorld();
  const mk=(f)=>new T.ShaderMaterial({side:T.DoubleSide,uniforms:f.u||{},vertexShader:'varying float y;varying vec2 q;varying vec3 vc;uniform mat3 mt;void main(){vec4 p=vec4(position,1.);\n#ifdef USE_INSTANCING\np=instanceMatrix*p;\n#endif\np=modelMatrix*p;y=p.y;q=uv;\n#ifdef USE_COLOR\nvc=color;\n#else\nvc=vec3(1.);\n#endif\ngl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:f.s,vertexColors:!!f.c});
  const dark=mk({s:'varying float y;void main(){gl_FragColor=vec4(0.,0.,0.,y);}'}),keep=new Map(),hid=[];const G0=new Set(M);
  S.traverse(o=>{if(o.isSprite||o.isPoints||o.isLine){if(o.visible){o.visible=false;hid.push(o)}return}if(!o.isMesh)return;keep.set(o,o.material);const m=o.material;if(o==K.sky||(m.transparent&&m.opacity<.9)||o.userData.leaf){if(o.visible){o.visible=false;hid.push(o)}return}
    if(G0.has(o)){const c=m.color,t=m.map;o.material=mk({c:m.vertexColors,u:{c:{value:c},m:{value:t},h:{value:t?1:0},mt:{value:t?(t.updateMatrix(),t.matrix):new T.Matrix3()}},s:'varying float y;varying vec2 q;varying vec3 vc;uniform vec3 c;uniform sampler2D m;uniform float h;uniform mat3 mt;void main(){vec3 a=c*vc;if(h>.5)a*=texture2D(m,(mt*vec3(q,1.)).xy).rgb;gl_FragColor=vec4(a,y);}'})}else o.material=dark});
  const cut=new T.MeshBasicMaterial({color:0,depthTest:false,depthWrite:false,side:T.DoubleSide,toneMapped:false}),CT=WT.map(o=>{const q=new T.Mesh(o.geometry,cut);q.matrixAutoUpdate=false;q.matrix.copy(o.matrixWorld);q.renderOrder=1e6;q.frustumCulled=false;S.add(q);return q});
  const rt=new T.WebGLRenderTarget(n,n,{type:T.FloatType,minFilter:T.NearestFilter,magFilter:T.NearestFilter});const cc=r.getClearColor(new T.Color()),ca=r.getClearAlpha(),bg=S.background,ov=r.shadowMap.enabled;S.background=null;r.shadowMap.enabled=false;r.setClearColor(0,0);r.setRenderTarget(rt);r.clear();r.render(S,cam);const px=new Float32Array(n*n*4);r.readRenderTargetPixels(rt,0,0,n,n,px);r.setRenderTarget(null);r.setClearColor(cc,ca);S.background=bg;r.shadowMap.enabled=ov;rt.dispose();
  CT.forEach(q=>S.remove(q));cut.dispose();keep.forEach((m,o)=>{if(o.material!=m){if(o.material!=dark)o.material.dispose();o.material=m}});hid.forEach(o=>o.visible=true);dark.dispose();
  const rn=srnd(4711),P=[],green=(i)=>{const a=px[i],b=px[i+1],c=px[i+2];return b>.03&&b>a*1.04&&b>c*1.35};const MAX=42000;
  const NEAR=A.length*1800,LOW=A.filter(a=>a[4]<9);
  // 카메라 코앞의 풀은 작고 촘촘하게(그대로 두면 풀잎 하나가 사람만 해져서 종이 오린 것 같다): 앞 판은 넓게, 뒤 판은 낮게 지나가는 카메라 둘레만 더 심는다
  for(let k=0,m=0;k<420000+NEAR&&P.length<MAX+(k<420000?0:16000);k++){let x=cx+(rn()*2-1)*ex,z=cz+(rn()*2-1)*ex,u=rn();if(k>=420000){if(!LOW.length)break;const a=LOW[m++%LOW.length],R=1+8*Math.sqrt(rn()),w=rn()*6.2832;x=a[0]+R*Math.cos(w);z=a[1]+R*Math.sin(w)}let d=1e9,nr=1e9;for(const a of A){const X=x-a[0],Z=z-a[1],f=X*a[2]+Z*a[3];if(f<-3)continue;const side=Math.abs(X*a[3]-Z*a[2]);if(side>f*1.05+7)continue;const D=Math.hypot(X,Z);d=Math.min(d,D);nr=Math.min(nr,Math.hypot(D,a[4]))}if(nr<.9||d>85||u>Math.min(1,(14/(d+4))**1.35))continue;
    const i=Math.floor((x-cx+ex)/(2*ex)*n),j=Math.floor((ex-(z-cz))/(2*ex)*n);if(i<2||j<2||i>n-3||j>n-3)continue;const q=(j*n+i)*4;if(!green(q)||!green(q+8)||!green(q-8)||!green(q+8*n)||!green(q-8*n))continue;const y=px[q+3];if(Math.abs(px[q+11]-px[q-5])>8*ex/n*1.2)continue;P.push([x,y,z,px[q],px[q+1],px[q+2],d,rn(),rn(),.34+.66*T.MathUtils.smoothstep(nr,1.5,11)])}
  if(P.length<200)return;
  const g=new T.BufferGeometry(),ps=[];for(let i=0;i<7;i++){const a=i*2.4,rr=.05+.10*(i%3),w=.028,h=.62+.38*((i*37%7)/6),bx2=Math.cos(a)*rr,bz=Math.sin(a)*rr,lx=Math.cos(a*1.7)*.24,lz=Math.sin(a*1.7)*.24,c=Math.cos(a+1.2)*w,s=Math.sin(a+1.2)*w;ps.push(bx2-c,0,bz-s,bx2+c,0,bz+s,bx2+lx*.4+c*.7,h*.6,bz+lz*.4+s*.7, bx2-c,0,bz-s,bx2+lx*.4+c*.7,h*.6,bz+lz*.4+s*.7,bx2+lx*.4-c*.7,h*.6,bz+lz*.4-s*.7, bx2+lx*.4-c*.7,h*.6,bz+lz*.4-s*.7,bx2+lx*.4+c*.7,h*.6,bz+lz*.4+s*.7,bx2+lx,h,bz+lz)}g.setAttribute('position',new T.Float32BufferAttribute(ps,3));g.computeVertexNormals();
  const mt=new T.MeshStandardMaterial({color:0xffffff,roughness:1,side:T.DoubleSide});mt.userData.blade=1;const q=new T.InstancedMesh(g,mt,P.length),o=new T.Object3D(),c=new T.Color();P.forEach((p,i)=>{const k=1+Math.min(2.2,p[6]*.035);o.position.set(p[0],p[1]-.01,p[2]);o.rotation.set(0,p[7]*6.28,0);o.scale.set(k*p[9],(.13+.15*p[8])*(1+p[6]*.012)*p[9]**.8,k*p[9]);o.updateMatrix();q.setMatrixAt(i,o.matrix);const e=.82+.42*p[7];c.setRGB(p[3]*e*(1+.18*p[8]),p[4]*e,p[5]*e*.9);q.setColorAt(i,c)});q.receiveShadow=true;q.castShadow=false;q.frustumCulled=false;S.add(q);K.grass=q}

// 다 지은 장면을 훑어서 그림 그리는 함수를 돌려준다: paint() 를 부르면 한 장이 나온다
const AMB=.58;
export function painter(K,r){const S=K.S,C=K.C,sz=r.getDrawingBufferSize(new T.Vector2()),W=sz.x,H=sz.y;
  const bx=new T.Box3(),v=new T.Vector3(),wet=[],flat=[];
  S.traverse(o=>{if(!o.isMesh)return;const m=o.material;
    if(m&&m.isMeshBasicMaterial){const t=o.geometry.type;if(m.blending==T.AdditiveBlending&&t=='ConeGeometry'&&m.transparent)m.userData.beam=1;else if(/^(Sphere|Circle)Geometry$/.test(t)&&m.fog===false&&!m.map&&!o.isInstancedMesh&&m.color.r>.7&&m.color.r>m.color.b*1.2){if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();if(o.geometry.boundingSphere.radius*o.getWorldScale(v).x>8)m.userData.sun=1}m.needsUpdate=true;return}
    if(!m||!m.isMeshStandardMaterial)return;
    if(!m.userData.water){const w=pool(o,v,bx);if(w)flat.push(o);if(w>1)o.material=K.waterMat(m.color)}
    if(o.material.userData.water)wet.push(o)});
  // 각진 재질(flatShading)을 쓰는 것들: 돌 · 산이면 매끈한 모양으로 바꾼다. 다른 모양이 섞여 쓰면 그 재질은 그대로 둔다
  const FL=new Map();S.traverse(o=>{const m=o.isMesh&&o.material;if(m&&m.isMeshStandardMaterial&&m.flatShading)(FL.get(m)||FL.set(m,[]).get(m)).push(o)});const RK=new Map();let sd=1;
  for(const [m,L] of FL){const ok=o=>{const t=o.geometry.type,p=o.geometry.parameters||{};return /^(Icosahedron|Dodecahedron|Octahedron)Geometry$/.test(t)?(p.detail||0)<=1:t=='ConeGeometry'||t=='CylinderGeometry'||t=='BoxGeometry'||t=='SphereGeometry'||t=='ExtrudeGeometry'};if(!L.every(ok))continue;
    for(const o of L){const g=o.geometry,p=g.parameters||{};let n=RK.get(g);if(n===undefined){n=null;if(/hedronGeometry$/.test(g.type))n=rock(g,sd++*3.1);else if(g.type=='ConeGeometry'&&!p.openEnded&&p.radialSegments<=14&&p.radius>4&&p.height>4&&!o.isInstancedMesh)n=peak(p.radius,p.height,sd++*2.7,{seg:56,rows:20,rug:.4,lean:0,sides:p.radialSegments});RK.set(g,n)}if(n)o.geometry=n}
    m.flatShading=false;m.needsUpdate=true}
  if(!(K.off||{}).grass)meadow(K,r,[...new Set([...wet,...flat])]);
  const area=o=>{if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();o.updateWorldMatrix(true,false);bx.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld).getSize(v);return v.x*v.z};
  const shown=o=>{for(let q=o;q;q=q.parent)if(!q.visible)return false;return true};
  // 하늘빛: 하늘 색이 바뀔 때만 다시 굽는다. 아래 반쪽은 땅에서 올라오는 빛
  const pm=new T.PMREMGenerator(r),es=new T.Scene(),eu={top:K.skyU.top,hor:K.skyU.hor,sc:K.skyU.sc,dir:K.skyU.dir,gl:K.skyU.gl,gr:{value:new T.Color()}};es.add(new T.Mesh(new T.SphereGeometry(50,24,16),new T.ShaderMaterial({side:T.BackSide,uniforms:eu,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;uniform vec3 top,hor,sc,dir,gr;uniform float gl;void main(){vec3 n=normalize(p);vec3 c=mix(hor,top,smoothstep(-.02,.7,n.y));float d=max(dot(n,normalize(dir)),0.);c+=sc*(pow(d,8.)*gl+pow(d,40.)*gl*1.5);c=mix(gr,c,smoothstep(-.12,.02,n.y));gl_FragColor=vec4(c,1.);}'})));let ek='',et=null;
  // 퍼진 하늘빛은 같은 하늘 식을 사방 600군데서 읽어 아홉 숫자로 줄인다
  const DR=[...Array(600)].map((_,i)=>{const y=1-2*(i+.5)/600,q=Math.sqrt(1-y*y),a=i*2.399963;return new T.Vector3(Math.cos(a)*q,y,Math.sin(a)*q)}),ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},BS=DR.map(d=>{const b=[0,0,0,0,0,0,0,0,0];T.SphericalHarmonics3.getBasisAt(d,b);return b});
  const probe=()=>{const c=K.probe.sh.zero().coefficients,e=eu,a=new T.Color(),sd=e.dir.value.clone().normalize(),g=e.gl.value;DR.forEach((n,i)=>{a.copy(e.hor.value).lerp(e.top.value,ss(-.02,.7,n.y));const d=Math.max(0,n.dot(sd)),k=Math.pow(d,8)*g+Math.pow(d,40)*g*1.5;a.r+=e.sc.value.r*k;a.g+=e.sc.value.g*k;a.b+=e.sc.value.b*k;const w=ss(-.12,.02,n.y),G2=e.gr.value;a.setRGB(G2.r+(a.r-G2.r)*w,G2.g+(a.g-G2.g)*w,G2.b+(a.b-G2.b)*w);const b=BS[i];for(let j=0;j<9;j++){c[j].x+=a.r*b[j];c[j].y+=a.g*b[j];c[j].z+=a.b*b[j]}});c.forEach(v=>v.multiplyScalar(4*Math.PI/600));const o=T.SphericalHarmonics3.prototype.getIrradianceAt.call(K.probe.sh,new T.Vector3(0,1,0),new T.Vector3());K.probe.up=.3*o.x+.59*o.y+.11*o.z};
  const env=(fl)=>{const L=K.hemi,k=[eu.top.value,eu.hor.value,eu.sc.value,L.groundColor,L.color].map(c=>c.getHexString()).join()+eu.gl.value.toFixed(3)+eu.dir.value.toArray().map(x=>x.toFixed(2)).join()+fl;if(k==ek)return;ek=k;const o=et;eu.gr.value.copy(L.groundColor).multiplyScalar(.55);const sv=[eu.top.value.clone(),eu.hor.value.clone(),eu.gl.value];if(fl){eu.top.value.copy(L.color).multiplyScalar(.75);eu.hor.value.copy(L.color).multiplyScalar(.6);eu.gl.value=0}et=pm.fromScene(es,.02,.1,100);probe();eu.top.value.copy(sv[0]);eu.hor.value.copy(sv[1]);eu.gl.value=sv[2];S.environment=et.texture;if(o)o.dispose()};
  // 비침: 물 높이에 거울을 놓고 반대쪽에서 한 번 더 찍는다(반쪽 크기)
  const rt=new T.WebGLRenderTarget(W>>1,H>>1,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter}),mc=new T.PerspectiveCamera(),pl=new T.Plane(),cp=new T.Vector4(),qv=new T.Vector4(),bias=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);
  const mirror=y=>{const e=new T.Matrix4().makeScale(1,-1,1);e.elements[13]=2*y;mc.matrixAutoUpdate=false;mc.projectionMatrix.copy(C.projectionMatrix);const dir=new T.Vector3();C.getWorldDirection(dir);mc.position.copy(C.position);mc.position.y=2*y-C.position.y;const tg=C.position.clone().add(dir);tg.y=2*y-tg.y;const up=new T.Vector3(0,1,0).applyQuaternion(C.quaternion);up.y*=-1;mc.up.copy(up);mc.matrixAutoUpdate=true;mc.near=C.near;mc.far=C.far;mc.fov=C.fov;mc.aspect=C.aspect;mc.updateProjectionMatrix();mc.lookAt(tg);mc.updateMatrixWorld();mc.matrixWorldInverse.copy(mc.matrixWorld).invert();
    G.rm.value.copy(bias).multiply(mc.projectionMatrix).multiply(mc.matrixWorldInverse);
    pl.setFromNormalAndCoplanarPoint(new T.Vector3(0,1,0),new T.Vector3(0,y+.02,0)).applyMatrix4(mc.matrixWorldInverse);cp.set(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant);const pj=mc.projectionMatrix.elements;qv.x=(Math.sign(cp.x)+pj[8])/pj[0];qv.y=(Math.sign(cp.y)+pj[9])/pj[5];qv.z=-1;qv.w=(1+pj[10])/pj[14];cp.multiplyScalar(2/cp.dot(qv));pj[2]=cp.x;pj[6]=cp.y;pj[10]=cp.z+1;pj[14]=cp.w;
    const vis=wet.map(o=>o.visible);wet.forEach(o=>o.visible=false);const sp=K.sky.position.clone();K.sky.position.copy(mc.position);const au=r.shadowMap.autoUpdate;r.setRenderTarget(rt);r.clear();r.render(S,mc);r.setRenderTarget(null);r.shadowMap.autoUpdate=au;K.sky.position.copy(sp);wet.forEach((o,i)=>o.visible=vis[i])};
  // 마지막 판: 그늘(깊이로 어림) → 번짐 → 필름 색
  const hd=new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,samples:OFF.msaa?0:4,depthTexture:new T.DepthTexture(W,H,T.FloatType)}),ao=new T.WebGLRenderTarget(W>>1,H>>1,{depthBuffer:false}),dn=new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,depthBuffer:false});
  const bl=new UnrealBloomPass(new T.Vector2(W>>1,H>>1),.30,.55,1.35);bl.highPassUniforms.smoothWidth.value=.7;bl.blendMaterial.colorWrite=false;      // 햇빛 받은 눈이나 흰 판은 안 번지고 불빛만 번진다
  const VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const am=new T.ShaderMaterial({uniforms:{d:{value:hd.depthTexture},pi:{value:C.projectionMatrixInverse},pr:{value:C.projectionMatrix},px:{value:new T.Vector2(1/W,1/H)}},vertexShader:VS,fragmentShader:`varying vec2 u;uniform sampler2D d;uniform mat4 pi,pr;uniform vec2 px;vec3 P(vec2 q){vec4 c=pi*vec4(q*2.-1.,texture2D(d,q).x*2.-1.,1.);return c.xyz/c.w;}
  float H(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  void main(){float z0=texture2D(d,u).x;if(z0>=.99999){gl_FragColor=vec4(1.);return;}vec3 p=P(u);vec3 a=P(u+vec2(px.x,0.))-p,b=p-P(u-vec2(px.x,0.)),c=P(u+vec2(0.,px.y))-p,e=p-P(u-vec2(0.,px.y));vec3 dx=abs(a.z)<abs(b.z)?a:b,dy=abs(c.z)<abs(e.z)?c:e;vec3 n=normalize(cross(dx,dy));
  float D=-p.z,R=clamp(D*.055,.12,9.);float s=0.,w=0.,j=H(gl_FragCoord.xy)*6.2831;for(int i=0;i<12;i++){float k=(float(i)+.5)/12.,an=j+float(i)*2.39996;vec2 o=vec2(cos(an),sin(an))*sqrt(k)*R*vec2(pr[0][0],pr[1][1])*.5/D;vec3 q=P(u+o)-p;float l=length(q);float f=max(dot(q,n)-.02*R-.0006*D,0.)/(l+1e-4);s+=f*smoothstep(1.7*R,.35*R,l);w+=1.;}
  float A=clamp(1.-1.75*s/w,0.,1.);gl_FragColor=vec4(mix(A,1.,smoothstep(300.,900.,D)));}`});
  const cm=new T.ShaderMaterial({uniforms:{c:{value:hd.texture},a:{value:ao.texture},d:{value:hd.depthTexture},px:{value:new T.Vector2(2/W,2/H)},nf:{value:new T.Vector2()}},vertexShader:VS,fragmentShader:`varying vec2 u;uniform sampler2D c,a,d;uniform vec2 px,nf;float Z(vec2 q){float z=texture2D(d,q).x*2.-1.;return 2.*nf.x*nf.y/(nf.y+nf.x-z*(nf.y-nf.x));}
  void main(){vec4 t=texture2D(c,u);float z=Z(u),s=0.,w=0.;for(int i=-2;i<2;i++)for(int j=-2;j<2;j++){vec2 q=u+(vec2(float(i),float(j))+.5)*px;float k=max(0.,1.-abs(Z(q)-z)/(z*.03+.05))+.001;s+=texture2D(a,q).r*k;w+=k;}float o=s/w;float l=dot(t.rgb,vec3(.3,.6,.1));o=mix(o,1.,smoothstep(.9,2.2,l));t.a=clamp(t.a,0.,1.);vec3 q=t.rgb*mix(vec3(1.),mix(vec3(.62,.60,.70)*o,vec3(1.),o),t.a);gl_FragColor=vec4(min(q,vec3(24.))*1.,t.a);}`});
  const fm=new T.ShaderMaterial({uniforms:{c:{value:dn.texture},b:{value:null},ex:{value:1}},vertexShader:VS,fragmentShader:`varying vec2 u;uniform sampler2D c,b;uniform float ex;vec3 F(vec3 v){return (v*(v+.0245786)-.000090537)/(v*(.983729*v+.4329510)+.238081);}
  vec3 aces(vec3 q){const mat3 I=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777),O=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);q*=ex/.6;return clamp(O*F(I*q),0.,1.);}
  vec3 S(vec3 q){return mix(q*12.92,1.055*pow(max(q,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,q));}
  void main(){vec4 t=texture2D(c,u);vec3 g=texture2D(b,u).rgb;vec3 q=S(aces(t.rgb*1.04+g));{float l=dot(q,vec3(.299,.587,.114));q=mix(vec3(l),q,1.17);q=mix(q,q*q*(3.-2.*q),.24*smoothstep(.10,.40,l));q=max(q,0.);}vec3 raw=S(min(t.rgb,vec3(1.)));vec2 e=u-.5;q*=1.-.22*smoothstep(.34,.98,length(e*vec2(1.,.86))*1.25);q=mix(raw,q,t.a);float n=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));gl_FragColor=vec4(q+(n-.5)/255.,1.);}`});
  const fq=new FullScreenQuad(),pass=(m,t)=>{fq.material=m;r.setRenderTarget(t);fq.render(r)};
  const off=K.off||{};return()=>{G.t.value=K.t||0;C.updateMatrixWorld();S.updateMatrixWorld();G.hor.value.copy(K.skyU.hor.value);K.skyU.si.value=K.sun.intensity;
    const h0=K.hemi.intensity,ae=r.autoClear,inside=!K.sky.visible||K.inside;env(inside?1:0);K.hemi.intensity=h0*.34;{const c=K.hemi.color,u=.3*c.r+.59*c.g+.11*c.b;K.amb=u/Math.max(K.probe.up,.01);S.environmentIntensity=h0*.38;K.probe.intensity=h0*Math.min(1.6,Math.max(.38,K.amb*AMB))}r.autoClear=true;
    // 제일 넓게 보이는 물 하나에만 거울을 놓는다. 나머지 물은 하늘빛만 받는다
    let best=null,ba=0;for(const o of wet){if(!shown(o))continue;const a=area(o);if(a>ba){ba=a;best=o}}let y=null;if(best){for(const o of wet)if(shown(o)&&area(o)>ba*.01){const Y=o.getWorldPosition(v).y;if(o!=best&&Math.abs(Y-best.getWorldPosition(new T.Vector3()).y)<2.5&&Y>(y??-1e9))y=Y}const Yb=best.getWorldPosition(v).y;y=Math.max(y??-1e9,Yb);if(C.position.y>y+.05&&!off.mirror){G.refl.value=rt.texture;G.on.value=0;mirror(y);G.on.value=1;r.shadowMap.autoUpdate=false}else G.on.value=0}
    r.setRenderTarget(hd);r.render(S,C);r.shadowMap.autoUpdate=true;
    am.uniforms.pi.value=C.projectionMatrixInverse;am.uniforms.pr.value=C.projectionMatrix;if(!off.ao)pass(am,ao);cm.uniforms.nf.value.set(C.near,C.far);pass(cm,dn);
    fm.uniforms.b.value=null;if(!off.bloom)bl.render(r,null,dn,0,false);fm.uniforms.b.value=bl.renderTargetsHorizontal[0].texture;fm.uniforms.ex.value=r.toneMappingExposure;pass(fm,null);
    K.hemi.intensity=h0;r.autoClear=ae};
}
