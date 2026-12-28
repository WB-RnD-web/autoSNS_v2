# 평화의 댐 — 진짜 지형 + 진짜 위성 사진 + 심은 나무. 쓰는 법: dam.py 장면 가로 세로 샘플 나갈파일
import bpy,sys,math,time,numpy as np
from PIL import Image
from scipy import ndimage as nd
WW,HH,SPP=map(int,sys.argv[1:4]); JOBS=sys.argv[4:]; WIN=any(j[0]=='F' for j in JOBS); T0=time.time()
M=.01; R=3.7535; N=3584; CX,CY=1757,1856   # 1칸=3.75m · 1단위=100m
WATER=182.; CREST=268.
rgb=np.asarray(Image.open('geo/may.png')).astype('f4')/255
H=nd.zoom(np.load('geo/h2.npy').astype('f4'),2,order=1); H=nd.gaussian_filter(H,1.2)
rng=np.random.default_rng(3)
# 물 자리: 낮고 어둡고 푸른 칸
lum=rgb.mean(2); wet=(H<196)&(rgb[...,1]<.36)&(rgb[...,1]-rgb[...,2]<.07); wet=nd.binary_opening(wet,iterations=2); wet=nd.binary_dilation(nd.binary_closing(wet,iterations=3),iterations=1)
dw=nd.distance_transform_edt(wet); H=np.where(wet,WATER-1-np.minimum(dw,8)*1.6,np.maximum(H,WATER+.8+np.minimum(nd.distance_transform_edt(~wet)*.35,6)))
H=nd.gaussian_filter(H,.8)
# 댐: 마루 줄기에서 멀어질수록 낮아지는 둑
px=lambda u,v:np.array([1760-260+u/2,1816-260+v/2]); A,B=px(562,452),px(452,752); d=(B-A)/np.linalg.norm(B-A); nrm=np.array([-d[1],d[0]])
if nrm[0]<0:nrm=-nrm                       # 동쪽(하류)이 +
yy,xx=np.mgrid[0:N,0:N].astype('f4'); P=np.stack([xx-A[0],yy-A[1]],-1); s=(P@d)*R; t=(P@nrm)*R; L=np.linalg.norm(B-A)*R
prof=np.where(t>0,CREST-np.maximum(t-6,0)/2.05,CREST-np.maximum(-t-6,0)/1.5); bench=np.where(t>6,np.where(((t-6)%62)<7,1,0),0)
prof=np.where((s>-40)&(s<L+40),prof,-999); damm=(prof>H+.5)&(np.abs(t)<230)
H2=np.where(damm,prof,H)
if WIN: up_=wet&(t<-100); H2=np.where(up_,WATER+.6,H2)
print('지형',H2.shape,round(time.time()-T0,1))
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
def grid(name,h,x0,y0,st,hole=None):
    ny,nx=h.shape; X=((np.arange(nx)*st+x0)-CX)*R*M; Y=-((np.arange(ny)*st+y0)-CY)*R*M; v=np.empty((ny*nx,3),'f4'); v[:,0]=np.tile(X,ny); v[:,1]=np.repeat(Y,nx); v[:,2]=(h.ravel()-WATER)*M
    i=np.arange(ny*nx).reshape(ny,nx); f=np.stack([i[1:,:-1],i[1:,1:],i[:-1,1:],i[:-1,:-1]],-1)
    if hole is not None: f=f[~hole]
    f=f.reshape(-1,4).astype('i4'); me=bpy.data.meshes.new(name); me.vertices.add(len(v)); me.vertices.foreach_set('co',v.ravel()); me.loops.add(f.size); me.loops.foreach_set('vertex_index',f.ravel()); me.polygons.add(len(f)); me.polygons.foreach_set('loop_start',np.arange(0,f.size,4,dtype='i4')); me.polygons.foreach_set('use_smooth',np.ones(len(f),bool)); me.update(calc_edges=True)
    o=bpy.data.objects.new(name,me); sc.collection.objects.link(o); return o
g=760; y0,x0=CY-g,CX-g; near=H2[y0:y0+2*g,x0:x0+2*g].copy(); near+=(nd.gaussian_filter(rng.normal(size=near.shape),1.5)*3)*(~damm&~wet)[y0:y0+2*g,x0:x0+2*g]
near[nd.binary_erosion(damm,iterations=2)[y0:y0+2*g,x0:x0+2*g]]-=14; G1=grid('near',near,x0,y0,1); far=H2[::4,::4]; fy,fx=np.mgrid[0:far.shape[0]-1,0:far.shape[1]-1]*4; hole=(fy>y0+4)&(fy<y0+2*g-8)&(fx>x0+4)&(fx<x0+2*g-8); far=far+nd.gaussian_filter(rng.normal(size=far.shape),1)*14*(~wet[::4,::4]); G2=grid('far',far,0,0,4,hole)
# ---- 재질
def N_(nt,t,**k):
    n=nt.nodes.new(t)
    for a,b in k.items():
        if a in n.inputs: n.inputs[a].default_value=b
        else: setattr(n,a,b)
    return n
def arr_img(name,a,data=False):
    h,w=a.shape[:2]; im=bpy.data.images.new(name,w,h,float_buffer=False,is_data=data); q=np.ones((h,w,4),'f4'); q[...,:3]=a[::-1]; im.pixels.foreach_set(q.ravel()); im.update(); im.pack(); return im
# 위성 사진 손질: 어둡고 새파란 초록을 봄 산 색으로, 강둑과 길은 밝게
c=np.clip(rgb*1.12,0,1); mu=c.mean(2,keepdims=True); c=np.clip(mu+(c-mu)*1.25,0,1)*np.array([.86,.76,.62]); gr=nd.gaussian_filter(((rgb[...,1]>rgb[...,0]*1.25)&~wet).astype('f4'),1.2)
g0=rgb.mean(2,keepdims=True); yel=np.clip(g0/.16,.55,1.7)*np.array([.235,.300,.105]); c=c*(1-gr[...,None])+yel*gr[...,None]; m2=c.mean(2,keepdims=True); c=np.where(gr[...,None]<.4,(m2+(c-m2)*.62)*np.array([.86,.90,.80]),c)
pn=nd.gaussian_filter(rng.normal(size=(N,N)),7); pn/=pn.std(); BANK=(gr<.75)&~nd.binary_dilation(wet,iterations=2)&~damm&(H>WATER+2)&(H<CREST+90)&(pn>-.35)&(np.hypot(xx-(A+B)[0]/2,yy-(A+B)[1]/2)*R<1500)
if not WIN:
    k_=nd.gaussian_filter(BANK.astype('f4'),1.5)[...,None]; c=c*(1-k_)+np.array([.150,.205,.075])*k_
    f1=nd.gaussian_filter(rng.normal(size=(N,N)),.6); f1/=f1.std(); c=np.where((gr<.4)[...,None],c*(1+.20*np.clip(f1,-2,2))[...,None],c)
c+=nd.gaussian_filter(rng.normal(size=(N,N)),.7)[...,None]*.03*gr[...,None]; c=np.clip(c,0,1); c[wet]=[.20,.21,.17]
if WIN:
    j_=np.asarray(Image.open('geo/jan.png')).astype('f4')/255; mu=j_.mean(2,keepdims=True); mu=np.clip(mu+nd.gaussian_filter(rng.normal(size=(N,N)),.8)[...,None]*.10,0,1); c=np.clip(mu+(j_-mu)*.10,0,1)**1.25*np.array([.80,.755,.70]); c[wet&(t<-100)]=np.array([.74,.79,.86])*(1+.10*nd.gaussian_filter(rng.normal(size=(N,N)),4)[wet&(t<-100)][:,None]*8).clip(.75,1.1)
SAT=arr_img('sat',np.clip(c,0,1))
def mapped(nt):
    p=N_(nt,'ShaderNodeNewGeometry'); m=N_(nt,'ShaderNodeMapping'); e=N*R*M; m.inputs['Scale'].default_value=(1/e,1/e,0); m.inputs['Location'].default_value=(CX/N,1-CY/N,0); nt.links.new(p.outputs['Position'],m.inputs['Vector']); i=N_(nt,'ShaderNodeTexImage'); i.image=SAT; i.interpolation='Cubic'; nt.links.new(m.outputs[0],i.inputs[0]); return p,i
HAZE=(.40,.58,.82,1)
def finish(mt,surf,D=150.,mx=.80):   # 멀수록 뿌옇게
    nt=mt.node_tree; lp=N_(nt,'ShaderNodeLightPath'); a=N_(nt,'ShaderNodeMath',operation='MULTIPLY'); a.inputs[1].default_value=-1/D; nt.links.new(lp.outputs['Ray Length'],a.inputs[0]); b=N_(nt,'ShaderNodeMath',operation='EXPONENT'); nt.links.new(a.outputs[0],b.inputs[0]); c1=N_(nt,'ShaderNodeMath',operation='SUBTRACT'); c1.inputs[0].default_value=1; nt.links.new(b.outputs[0],c1.inputs[1]); k=N_(nt,'ShaderNodeMath',operation='MULTIPLY'); nt.links.new(c1.outputs[0],k.inputs[0]); q=N_(nt,'ShaderNodeMath',operation='MULTIPLY'); q.inputs[1].default_value=mx; nt.links.new(lp.outputs['Is Camera Ray'],q.inputs[0]); nt.links.new(q.outputs[0],k.inputs[1]); e=N_(nt,'ShaderNodeEmission'); e.inputs[0].default_value=HAZE; e.inputs[1].default_value=.95; mi=N_(nt,'ShaderNodeMixShader'); nt.links.new(k.outputs[0],mi.inputs[0]); nt.links.new(surf,mi.inputs[1]); nt.links.new(e.outputs[0],mi.inputs[2]); o=N_(nt,'ShaderNodeOutputMaterial'); nt.links.new(mi.outputs[0],o.inputs[0])
def mat(name): m=bpy.data.materials.new(name); m.use_nodes=True; m.node_tree.nodes.clear(); return m,m.node_tree
def bump(nt,sc_,st,dist=.02,det=8):
    n=N_(nt,'ShaderNodeTexNoise'); n.inputs['Scale'].default_value=sc_; n.inputs['Detail'].default_value=det; p=N_(nt,'ShaderNodeNewGeometry'); nt.links.new(p.outputs['Position'],n.inputs['Vector']); b=N_(nt,'ShaderNodeBump'); b.inputs['Strength'].default_value=st; b.inputs['Distance'].default_value=dist; nt.links.new(n.outputs['Factor' if 'Factor' in n.outputs else 0],b.inputs['Height']); return n,b
m,nt=mat('ground'); p,i=mapped(nt); n,b=bump(nt,9,.6,.05); bs=N_(nt,'ShaderNodeBsdfPrincipled'); bs.inputs['Roughness'].default_value=.95; nt.links.new(i.outputs[0],bs.inputs['Base Color']); nt.links.new(b.outputs[0],bs.inputs['Normal']); finish(m,bs.outputs[0]); G1.data.materials.append(m); G2.data.materials.append(m)
# 나무
m,nt=mat('leaf'); p,i=mapped(nt); oi=N_(nt,'ShaderNodeObjectInfo'); hs=N_(nt,'ShaderNodeHueSaturation'); mr=N_(nt,'ShaderNodeMapRange'); mr.inputs[3].default_value=.62; mr.inputs[4].default_value=1.5; nt.links.new(oi.outputs['Random'],mr.inputs[0]); nt.links.new(mr.outputs[0],hs.inputs['Value']); hh=N_(nt,'ShaderNodeMapRange'); hh.inputs[3].default_value=.475; hh.inputs[4].default_value=.515; w=N_(nt,'ShaderNodeTexWhiteNoise',noise_dimensions='1D'); nt.links.new(oi.outputs['Random'],w.inputs['W']); nt.links.new(w.outputs['Value'],hh.inputs[0]); nt.links.new(hh.outputs[0],hs.inputs['Hue']); nt.links.new(i.outputs[0],hs.inputs['Color']); bs=N_(nt,'ShaderNodeBsdfPrincipled'); bs.inputs['Roughness'].default_value=.8; nt.links.new(hs.outputs[0],bs.inputs['Base Color']); finish(m,bs.outputs[0]); LEAF=m
def tree(k):
    r=np.random.default_rng(k); pine=k%5==0; V=[];F=[];n0=0
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3,radius=1); o=bpy.context.object; me=o.data; b0=np.empty(len(me.vertices)*3,'f4'); me.vertices.foreach_get('co',b0); b0=b0.reshape(-1,3); f0=np.empty(len(me.loops),'i4'); me.loops.foreach_get('vertex_index',f0)
    if pine: parts=[((0,0,.55+.42*j),(.62-.125*j,.62-.125*j,.40)) for j in range(5)]
    else: parts=[((0,0,1.05),(.72,.72,.66))]+[((math.cos(a_)*.52*r.uniform(.8,1.15),math.sin(a_)*.52*r.uniform(.8,1.15),r.uniform(.62,1.35)),(r.uniform(.40,.58),)*2+(r.uniform(.36,.5),)) for a_ in np.arange(7)*.9+r.uniform(0,6)]
    for c_,s_ in parts:
        v=b0.copy(); q=np.zeros(len(v))
        for fr,am in((4,.10),(9,.085),(17,.07)): 
            for _ in range(4): q+=np.sin(v@r.normal(size=3)*fr+r.uniform(0,6))*am*.55
        v=v*(1+q)[:,None]*np.array(s_)+np.array(c_); V.append(v); F.append(f0+n0); n0+=len(v)
    bpy.data.objects.remove(o); v=np.concatenate(V)*r.uniform(.034,.055)*(.62 if WIN else 1); f=np.concatenate(F); me=bpy.data.meshes.new(f't{k}'); me.vertices.add(len(v)); me.vertices.foreach_set('co',v.ravel().astype('f4')); me.loops.add(len(f)); me.loops.foreach_set('vertex_index',f); me.polygons.add(len(f)//3); me.polygons.foreach_set('loop_start',np.arange(0,len(f),3,dtype='i4')); me.update(calc_edges=True); me.materials.append(LEAF); o=bpy.data.objects.new(f't{k}',me); sc.collection.objects.link(o); return o
TK=.45 if WIN else .95
forest=((gr>.75)&~damm&~nd.binary_dilation(wet,iterations=3)&(lum<.33))|(BANK&(not WIN))
K=10; st=1.75; ii,jj=np.meshgrid(np.arange(8,2*g-8,st),np.arange(8,2*g-8,st)); u=ii.ravel()+rng.uniform(-.9,.9,ii.size); v=jj.ravel()+rng.uniform(-.9,.9,ii.size); ok=forest[(v+y0).astype(int),(u+x0).astype(int)]&(rng.random(u.size)<TK); u,v=u[ok],v[ok]; z=nd.map_coordinates(near,[v,u],order=1); print('나무',len(u))
which=rng.integers(0,K,len(u))
for k in range(K):
    q=which==k; me=bpy.data.meshes.new(f'p{k}'); co=np.stack([(u[q]+x0-CX)*R*M,-(v[q]+y0-CY)*R*M,(z[q]-WATER)*M],-1).astype('f4'); me.vertices.add(len(co)); me.vertices.foreach_set('co',co.ravel()); me.update(); o=bpy.data.objects.new(f'p{k}',me); sc.collection.objects.link(o); o.instance_type='VERTS'; o.show_instancer_for_render=False; tr=tree(k); tr.parent=o
# 댐 겉면(따로 얹는 판)
def dam_mat():
    m,nt=mat('dam'); at=N_(nt,'ShaderNodeVertexColor',layer_name='c'); n,b=bump(nt,22,.35,.012,9); n2=N_(nt,'ShaderNodeTexVoronoi'); n2.inputs['Scale'].default_value=34; pp=N_(nt,'ShaderNodeNewGeometry'); nt.links.new(pp.outputs['Position'],n2.inputs['Vector']); mr=N_(nt,'ShaderNodeMapRange'); mr.inputs[3].default_value=.90; mr.inputs[4].default_value=1.09; mr.inputs[1].default_value=.25; mr.inputs[2].default_value=.75; nt.links.new(n.outputs[0],mr.inputs[0]); mx=N_(nt,'ShaderNodeVectorMath',operation='SCALE'); nt.links.new(at.outputs[0],mx.inputs[0]); nt.links.new(mr.outputs[0],mx.inputs['Scale']); bs=N_(nt,'ShaderNodeBsdfPrincipled'); bs.inputs['Roughness'].default_value=.9; nt.links.new(mx.outputs[0],bs.inputs['Base Color']); nt.links.new(b.outputs[0],bs.inputs['Normal']); finish(m,bs.outputs[0]); return m
q=.7; S_=np.arange(-20,L+20,q); T_=np.arange(-215,235,q); ss,tt=np.meshgrid(S_,T_); XY=A[None,None]+(ss[...,None]*d+tt[...,None]*nrm)/R; base=nd.map_coordinates(H,[XY[...,1],XY[...,0]],order=1)
def prof_(t):
    a=np.maximum(t-6,0); down=CREST-np.minimum(a,55)/1.88-np.maximum(a-62,0)/2.0; return np.where(t>0,down,CREST-np.maximum(-t-6,0)/1.5)
pz=prof_(tt)+np.where((np.abs(np.abs(tt)-5)<.7),1.3,0); ny,nx=pz.shape; vv=np.stack([(XY[...,0]-CX)*R*M,-(XY[...,1]-CY)*R*M,(pz+.8-WATER)*M],-1).reshape(-1,3).astype('f4')
i=np.arange(ny*nx).reshape(ny,nx); f=np.stack([i[1:,:-1],i[1:,1:],i[:-1,1:],i[:-1,:-1]],-1); keep=(pz>base-6)[:-1,:-1]&(pz>WATER-8)[:-1,:-1]; f=f[keep].reshape(-1,4); me=bpy.data.meshes.new('dam'); me.from_pydata([],[],[]); me.vertices.add(len(vv)); me.vertices.foreach_set('co',vv.ravel()); me.loops.add(f.size); me.loops.foreach_set('vertex_index',f.ravel().astype('i4')); me.polygons.add(len(f)); me.polygons.foreach_set('loop_start',np.arange(0,f.size,4,dtype='i4')); me.update(calc_edges=True)
col=np.ones((ny,nx,4),'f4'); up=tt<-6; road=np.abs(tt)<=6; dn=tt>6; ns=nd.gaussian_filter(rng.normal(size=(ny,nx)),(26,5)); ns/=ns.std(); pan=np.random.default_rng(5).normal(size=(80,400))[(tt//12).astype(int)%80,(ss//18).astype(int)%400]
col[...,:3]=np.array([.47,.455,.42])*(1+.05*np.clip(ns,-2,2)+.030*np.clip(pan,-2,2))[...,None]; col[dn&(((ss%18)<.75)|((tt%12)<.75)),:3]*=.80; col[dn&(tt>61)&(tt<68),:3]=[.42,.40,.37]; st_=nd.gaussian_filter1d(rng.normal(size=nx),1.5); st_=np.tile(st_/st_.std(),(ny,1)); wv=np.clip((CREST-pz)/70,0,1); col[up,:3]=(np.array([.36,.355,.335])*(1-.10*np.clip(st_,-1.6,1.6)*wv)[...,None])[up]; col[up&((ss%15)<1.0),:3]=[.24,.24,.235]; col[up&(pz<206),:3]*=.72; col[up&(np.abs(pz-225)<2.2),:3]=[.46,.45,.42]; col[road,:3]=[.17,.17,.18]; col[road&(np.abs(tt)<.7)&((ss%10)<5),:3]=[.75,.68,.35]; col[np.abs(np.abs(tt)-5)<.7,:3]=[.7,.69,.66]
cs=ss-298; ht=(tt-74)/92; hw=31
top_=.38; arch=np.where(ht>top_,np.abs(cs)<hw,np.abs(cs)<hw*np.sqrt(np.clip(1-((top_-ht)/top_)**2,0,1)))&(ht>0)&(ht<1)
rim=(~arch)&nd.binary_dilation(arch,iterations=6)&(ht<1.0); rin=arch&~nd.binary_erosion(arch,iterations=5)&(ht<.97)
mu_=np.asarray(Image.open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'mural_src.jpg')).convert('RGB')).astype('f4')/255; mu_=np.where(mu_<=.04045,mu_/12.92,((mu_+.055)/1.055)**2.4); mh,mw=mu_.shape[:2]
pic=np.stack([nd.map_coordinates(mu_[...,q_],[np.clip(ht,0,1)*(mh-1),np.clip((cs+hw)/(2*hw),0,1)*(mw-1)],order=1) for q_ in range(3)],-1)
col[arch,:3]=np.clip(pic**.86*1.45+.015,0,.9)[arch]; col[rin,:3]*=.45; col[rim,:3]=[.66,.62,.54]; col[rim&(((np.arctan2(cs,(top_-ht)*92)*12)%1)<.10)&(ht<top_),:3]=[.40,.37,.32]
ca=me.color_attributes.new('c','FLOAT_COLOR','POINT'); ca.data.foreach_set('color',col.ravel()); me.materials.append(dam_mat()); o=bpy.data.objects.new('dam',me); sc.collection.objects.link(o)
# 물
bpy.ops.mesh.primitive_plane_add(size=N*R*M*1.02,location=((N/2-CX)*R*M,-(N/2-CY)*R*M,0)); o=bpy.context.object; m,nt=mat('water'); n,b=bump(nt,16,.10,.02,5); bs=N_(nt,'ShaderNodeBsdfPrincipled'); bs.inputs['Base Color'].default_value=(.012,.055,.06,1); bs.inputs['Roughness'].default_value=.06; bs.inputs['IOR'].default_value=1.33; nt.links.new(b.outputs[0],bs.inputs['Normal']); finish(m,bs.outputs[0]); o.data.materials.append(m); o.location.z=-.04 if WIN else 0
# 하늘 + 구름
wd=bpy.data.worlds.new('w'); sc.world=wd; wd.use_nodes=True; nt=wd.node_tree; nt.nodes.clear(); tc=N_(nt,'ShaderNodeTexCoord'); sp=N_(nt,'ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Generated'],sp.inputs[0]); rp=N_(nt,'ShaderNodeValToRGB'); e=rp.color_ramp.elements; e[0].position=0; e[0].color=(.50,.68,.88,1); e[1].position=.6; e[1].color=(.025,.11,.40,1); x_=e.new(.16); x_.color=(.16,.38,.76,1); nt.links.new(sp.outputs['Z'],rp.inputs[0])
az=N_(nt,'ShaderNodeMath',operation='ADD'); az.inputs[1].default_value=.09; nt.links.new(sp.outputs['Z'],az.inputs[0]); cb=N_(nt,'ShaderNodeCombineXYZ'); 
for a_ in 'XY':
    dv=N_(nt,'ShaderNodeMath',operation='DIVIDE'); nt.links.new(sp.outputs[a_],dv.inputs[0]); nt.links.new(az.outputs[0],dv.inputs[1]); nt.links.new(dv.outputs[0],cb.inputs[a_])
n=N_(nt,'ShaderNodeTexNoise'); n.inputs['Scale'].default_value=1.15; n.inputs['Detail'].default_value=11; n.inputs['Roughness'].default_value=.56; n.inputs['Distortion'].default_value=.25; nt.links.new(cb.outputs[0],n.inputs['Vector']); r2=N_(nt,'ShaderNodeValToRGB'); r2.color_ramp.elements[0].position=.50; r2.color_ramp.elements[0].color=(0,0,0,1); r2.color_ramp.elements[1].position=.68; r2.color_ramp.elements[1].color=(.92,.92,.92,1); nt.links.new(n.outputs[0],r2.inputs[0]); mc=N_(nt,'ShaderNodeMixRGB'); nt.links.new(r2.outputs[0],mc.inputs[0]); nt.links.new(rp.outputs[0],mc.inputs[1]); mc.inputs[2].default_value=(.98,.96,.93,1); bg=N_(nt,'ShaderNodeBackground'); bg.inputs[1].default_value=1.0; nt.links.new(mc.outputs[0],bg.inputs[0]); wo=N_(nt,'ShaderNodeOutputWorld'); lp_=N_(nt,'ShaderNodeLightPath'); sm=N_(nt,'ShaderNodeMapRange'); sm.inputs[3].default_value=.62; sm.inputs[4].default_value=1.0; nt.links.new(lp_.outputs['Is Camera Ray'],sm.inputs[0]); nt.links.new(sm.outputs[0],bg.inputs[1]); nt.links.new(bg.outputs[0],wo.inputs[0])
from mathutils import Vector
def sun(az_,el,s,c_):
    l=bpy.data.lights.new('sun','SUN'); l.energy=s; l.color=c_; l.angle=.012; o=bpy.data.objects.new('sun',l); sc.collection.objects.link(o); a_,e_=math.radians(az_),math.radians(el); dr=Vector((math.sin(a_)*math.cos(e_),math.cos(a_)*math.cos(e_),math.sin(e_))); o.rotation_euler=dr.to_track_quat('Z','Y').to_euler()
sun(232,30,5.2,(1,.86,.66))

import os,json
from bpy_extras.object_utils import world_to_camera_view as w2c
def W3(s_,t_,z_): q=A+(s_*d+t_*nrm)/R; return Vector(((q[0]-CX)*R*M,-(q[1]-CY)*R*M,(z_-WATER)*M))
# 꽉 찼을 때 자리를 보여 주는 맑은 판
gv=[W3(-900,-3,WATER),W3(L+1400,-3,WATER),W3(L+1400,-2600,WATER),W3(-900,-2600,WATER)]; gm=bpy.data.meshes.new('ghost'); gm.from_pydata([tuple(v) for v in gv],[],[(0,1,2,3)]); GH=bpy.data.objects.new('ghost',gm); sc.collection.objects.link(GH); m,nt=mat('ghost'); tr_=N_(nt,'ShaderNodeBsdfTransparent'); em=N_(nt,'ShaderNodeEmission'); em.inputs[0].default_value=(.16,.62,.95,1); em.inputs[1].default_value=.9; mi=N_(nt,'ShaderNodeMixShader'); mi.inputs[0].default_value=.42; nt.links.new(tr_.outputs[0],mi.inputs[1]); nt.links.new(em.outputs[0],mi.inputs[2]); o_=N_(nt,'ShaderNodeOutputMaterial'); nt.links.new(mi.outputs[0],o_.inputs[0]); gm.materials.append(m); GH.hide_render=True; GH.visible_shadow=False
# 겨울에 밀려오는 물
def surge():
    m,nt=mat('surge'); at=N_(nt,'ShaderNodeVertexColor',layer_name='c'); n,b=bump(nt,26,.6,.03,6); bs=N_(nt,'ShaderNodeBsdfPrincipled'); bs.inputs['Roughness'].default_value=.22; nt.links.new(at.outputs[0],bs.inputs['Base Color']); nt.links.new(b.outputs[0],bs.inputs['Normal']); finish(m,bs.outputs[0]); return m
if WIN:
    O_=np.array([-770.,360.]); U_=np.array([-.406,.914]); V_=np.array([.914,.406])
    ry,rx=np.mgrid[1400:1800:.5,1350:1680:.5].astype('f4'); SX=(rx-CX)*R; SY=-(ry-CY)*R; AL=(SX-O_[0])*U_[0]+(SY-O_[1])*U_[1]
    n1=nd.gaussian_filter(rng.normal(size=rx.shape),12); n1/=n1.std(); n2=nd.gaussian_filter(rng.normal(size=rx.shape),2.5); n2/=n2.std(); n3=nd.gaussian_filter(rng.normal(size=rx.shape),6); n3/=n3.std()
    sv=np.stack([SX*M,SY*M,SX*0-.05],-1).reshape(-1,3); i_=np.arange(rx.size).reshape(rx.shape); sf=np.stack([i_[1:,:-1],i_[1:,1:],i_[:-1,1:],i_[:-1,:-1]],-1).reshape(-1,4); sm_=bpy.data.meshes.new('surge'); sm_.vertices.add(len(sv)); sm_.vertices.foreach_set('co',sv.ravel().astype('f4')); sm_.loops.add(sf.size); sm_.loops.foreach_set('vertex_index',sf.ravel().astype('i4')); sm_.polygons.add(len(sf)); sm_.polygons.foreach_set('loop_start',np.arange(0,sf.size,4,dtype='i4')); sm_.polygons.foreach_set('use_smooth',np.ones(len(sf),bool)); sm_.update(calc_edges=True); sm_.color_attributes.new('c','FLOAT_COLOR','POINT'); SO=bpy.data.objects.new('surge',sm_); sc.collection.objects.link(SO); sm_.materials.append(surge())
    # 물에 밀려오는 얼음장
    NI=1500; io=np.where(rng.random(NI)<.55,rng.gamma(2.,9,NI)-10,rng.uniform(0,330,NI)); ic=rng.uniform(-125,125,NI); sz=np.stack([rng.uniform(3,11,NI),rng.uniform(2.5,8,NI),rng.uniform(.5,1.1,NI)],-1)/2; ph=rng.uniform(0,6.28,(NI,3)); cube=np.array([[x,y,z] for x in(-1,1) for y in(-1,1) for z in(-1,1)],'f4'); fc=np.array([[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]])
    jag=1+rng.uniform(-.35,.25,(NI,8,1)); im_=bpy.data.meshes.new('ice'); im_.from_pydata([(0,0,0)]*(NI*8),[],(fc[None]+np.arange(NI)[:,None,None]*8).reshape(-1,4).tolist()); IO=bpy.data.objects.new('ice',im_); sc.collection.objects.link(IO); m,nt=mat('ice'); bs=N_(nt,'ShaderNodeBsdfPrincipled'); ge=N_(nt,'ShaderNodeNewGeometry'); n,b=bump(nt,60,.55,.012,7); a1=N_(nt,'ShaderNodeMath',operation='MULTIPLY'); a1.inputs[1].default_value=.62; nt.links.new(ge.outputs['Random Per Island'],a1.inputs[0]); a2=N_(nt,'ShaderNodeMath',operation='ADD'); a3=N_(nt,'ShaderNodeMath',operation='MULTIPLY'); a3.inputs[1].default_value=.38; nt.links.new(n.outputs[0],a3.inputs[0]); nt.links.new(a1.outputs[0],a2.inputs[0]); nt.links.new(a3.outputs[0],a2.inputs[1]); rr=N_(nt,'ShaderNodeValToRGB'); e_=rr.color_ramp.elements; e_[0].position=.10; e_[0].color=(.20,.32,.36,1); e_[1].position=.85; e_[1].color=(.80,.83,.85,1); x9=e_.new(.42); x9.color=(.52,.64,.70,1); nt.links.new(a2.outputs[0],rr.inputs[0]); nt.links.new(rr.outputs[0],bs.inputs['Base Color']); nt.links.new(b.outputs[0],bs.inputs['Normal']); bs.inputs['Roughness'].default_value=.38; finish(m,bs.outputs[0]); im_.materials.append(m)
def front(T): x_=min(max((T-.5)/5.7,0),1); return 640*(47/640)**(x_**1.12)
def hgt(D_,a1,a3,T): return 5.6/(1+np.exp(-np.clip(D_/5,-30,30)))+2.4*np.exp(-((D_-8)/11)**2)*(1+.30*a3)+np.clip(D_/900,0,1)*6+(D_>0)*(.7*np.sin(D_*.07+T*3+a1*1.5)+.45*a3)
def set_surge(k,T):
    af=front(T); D_=AL-af+n1*9; h_=hgt(D_,n1,n3,T)+(D_>-3)*.35*n2; z=(h_-1.4)*M; v=np.stack([SX*M,SY*M,z],-1).astype('f4'); sm_.vertices.foreach_set('co',v.ravel()); fo=np.clip(np.exp(-((D_-4)/12)**2)*1.2+np.exp(-np.clip(D_,0,None)/60)*.55*(n2>.1)+np.clip(n2-1.2,0,1)*.35*(D_>0),0,1)[...,None]; cc=np.ones((*SX.shape,4),'f4'); cc[...,:3]=np.array([.105,.115,.095])*(1-fo)+np.array([.78,.81,.82])*fo; sm_.color_attributes['c'].data.foreach_set('color',cc.ravel()); sm_.update()
    al=af+io+3*np.sin(T*2+ph[:,0]); px_=O_[0]+al*U_[0]+ic*V_[0]; py_=O_[1]+al*U_[1]+ic*V_[1]; gi=np.clip(((CY-py_/R)-1400)/.5,0,SX.shape[0]-1).astype(int); gj=np.clip(((px_/R+CX)-1350)/.5,0,SX.shape[1]-1).astype(int); D2=D_[gi,gj]; pzz=h_[gi,gj]-1.4+.25; ok=wet[np.clip((CY-py_/R).astype(int),0,N-1),np.clip((px_/R+CX).astype(int),0,N-1)]&(D2>-14); pzz=np.where(D2<1,np.maximum(pzz,.9),pzz); pzz=np.where(ok,pzz,-60)
    tl=.75*np.exp(-np.abs(D2-3)/16)+.06; ax=np.sin(ph[:,1]+T*2.2)*tl; ay=np.cos(ph[:,2]+T*1.9)*tl; az_=ph[:,0]+T*.25; q=cube[None]*sz[:,None]*jag; x,y,z=q[...,0],q[...,1],q[...,2]; ca_,sa_=np.cos(ax)[:,None],np.sin(ax)[:,None]; y,z=y*ca_-z*sa_,y*sa_+z*ca_; ca_,sa_=np.cos(ay)[:,None],np.sin(ay)[:,None]; x,z=x*ca_+z*sa_,-x*sa_+z*ca_; ca_,sa_=np.cos(az_)[:,None],np.sin(az_)[:,None]; x,y=x*ca_-y*sa_,x*sa_+y*ca_
    im_.vertices.foreach_set('co',(np.stack([x+px_[:,None],y+py_[:,None],z+pzz[:,None]],-1)*M).astype('f4').ravel()); im_.update()
CLIP={'C':(6.02,((600,-95,182),(-60,-40,118)),((40,20,208),(-560,150,92)),26),'D':(7.10,((-590,275,222),(5,-35,34)),((-470,205,180),(5,-35,34)),27),'F':(6.25,((-752,318,30),(-985,820,17)),((-762,340,21),(-985,820,17)),22)}
def mix(a,b,k): return tuple(x+(y-x)*k for x,y in zip(a,b))
FP={'C':10,'D':5,'F':12}; cd=bpy.data.cameras.new('c'); cd.sensor_fit='VERTICAL'; cd.sensor_height=36; cd.clip_end=1000; cd.clip_start=.02; co=bpy.data.objects.new('c',cd); sc.collection.objects.link(co); sc.camera=co
r=sc.render; r.engine='CYCLES'; r.resolution_x,r.resolution_y=WW,HH; r.resolution_percentage=100; cy=sc.cycles; cy.device='CPU'; cy.samples=SPP; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.05; cy.use_denoising=True; cy.denoiser='OPENIMAGEDENOISE'; cy.max_bounces=4; cy.diffuse_bounces=2; cy.glossy_bounces=2; cy.transparent_max_bounces=6; r.use_persistent_data=True; sc.view_settings.view_transform='Khronos PBR Neutral'; sc.view_settings.look='None'; sc.view_settings.exposure=.1 if WIN else .35; r.image_settings.file_format='PNG'; print('준비',round(time.time()-T0,1),flush=True)
for j in JOBS:
    nm,sel,od=j.split(':'); dur,a,b,lens=CLIP[nm]; FPS=FP[nm]; n=round(dur*FPS); os.makedirs(od,exist_ok=True); cd.lens=lens
    for f in (range(n) if sel=='all' else map(int,sel.split(','))):
        k=f/(n-1); e=k*k*(3-2*k)*.35+k*.65; T=f/FPS; p_=Vector(mix(a[0],b[0],e))*M; q_=Vector(mix(a[1],b[1],e))*M; co.location=p_; co.rotation_euler=(q_-p_).to_track_quat('-Z','Y').to_euler(); J={}
        if nm=='D':
            g_=min(max((T-1.0)/1.6,0),1); g_=g_*g_*(3-2*g_); GH.hide_render=g_<=0; GH.location.z=(CREST-5-WATER)*g_*M; J={'ghost':[*w2c(sc,co,W3(L*.36,-10,WATER+(CREST-5-WATER)*g_))][:2],'물':[*w2c(sc,co,W3(L*.5,-140,WATER))][:2],'g':g_}
        else: GH.hide_render=True
        if nm=='F': set_surge(k,T)
        r.filepath=f'{od}/{f:04d}.png'; t1=time.time(); bpy.ops.render.render(write_still=True); json.dump(J,open(f'{od}/{f:04d}.json','w'),ensure_ascii=False); print('장',nm,f,round(time.time()-t1,1),flush=True)
