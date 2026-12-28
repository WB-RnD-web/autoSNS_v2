# 여의도 물 차오르기 — 진짜 건물(Overture/OSM) + 진짜 지형 + 위성 사진. seoul.py 장면 가로 세로 샘플 파일 물높이(m)
import bpy,sys,math,time,json,numpy as np
from PIL import Image
from scipy import ndimage as nd
WW,HH,SPP=map(int,sys.argv[1:4]); JOBS=sys.argv[4:]; LEVEL=0; T0=time.time()
M=.01; LAT0,LON0=37.5198,126.9402; W=40075016.686; KC=math.cos(math.radians(LAT0)); BASE=12.
def merc(la,lo): return lo/360*W, math.asinh(math.tan(math.radians(la)))/(2*math.pi)*W
OX,OY=merc(LAT0,LON0); rng=np.random.default_rng(5)
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
def N_(nt,t,**k):
    n=nt.nodes.new(t)
    for a,b in k.items():
        if a in n.inputs: n.inputs[a].default_value=b
        else: setattr(n,a,b)
    return n
def arr_img(name,a,data=False):
    h,w=a.shape[:2]; im=bpy.data.images.new(name,w,h,float_buffer=False,is_data=data); q=np.ones((h,w,4),'f4'); q[...,:3]=a[::-1]; im.pixels.foreach_set(q.ravel()); im.update(); im.pack(); return im
HAZE=(.40,.58,.82,1)
def finish(mt,surf,D=150.,mx=.80):   # 멀수록 뿌옇게
    nt=mt.node_tree; lp=N_(nt,'ShaderNodeLightPath'); a=N_(nt,'ShaderNodeMath',operation='MULTIPLY'); a.inputs[1].default_value=-1/D; nt.links.new(lp.outputs['Ray Length'],a.inputs[0]); b=N_(nt,'ShaderNodeMath',operation='EXPONENT'); nt.links.new(a.outputs[0],b.inputs[0]); c1=N_(nt,'ShaderNodeMath',operation='SUBTRACT'); c1.inputs[0].default_value=1; nt.links.new(b.outputs[0],c1.inputs[1]); k=N_(nt,'ShaderNodeMath',operation='MULTIPLY'); nt.links.new(c1.outputs[0],k.inputs[0]); q=N_(nt,'ShaderNodeMath',operation='MULTIPLY'); q.inputs[1].default_value=mx; nt.links.new(lp.outputs['Is Camera Ray'],q.inputs[0]); nt.links.new(q.outputs[0],k.inputs[1]); e=N_(nt,'ShaderNodeEmission'); e.inputs[0].default_value=HAZE; e.inputs[1].default_value=.95; mi=N_(nt,'ShaderNodeMixShader'); nt.links.new(k.outputs[0],mi.inputs[0]); nt.links.new(surf,mi.inputs[1]); nt.links.new(e.outputs[0],mi.inputs[2]); o=N_(nt,'ShaderNodeOutputMaterial'); nt.links.new(mi.outputs[0],o.inputs[0])
def mat(name): m=bpy.data.materials.new(name); m.use_nodes=True; m.node_tree.nodes.clear(); return m,m.node_tree
def bump(nt,sc_,st,dist=.02,det=8):
    n=N_(nt,'ShaderNodeTexNoise'); n.inputs['Scale'].default_value=sc_; n.inputs['Detail'].default_value=det; p=N_(nt,'ShaderNodeNewGeometry'); nt.links.new(p.outputs['Position'],n.inputs['Vector']); b=N_(nt,'ShaderNodeBump'); b.inputs['Strength'].default_value=st; b.inputs['Distance'].default_value=dist; nt.links.new(n.outputs['Factor' if 'Factor' in n.outputs else 0],b.inputs['Height']); return n,b

def ground(tag,shrink,hole=None,dz=0):
    d=json.load(open(f'geo/s{tag}.json')); H=np.load(f'geo/s{tag}.npy'); rgb=np.asarray(Image.open(f'geo/s{tag}.png')).astype('f4')/255; k=2**d['z']; r=W/k/256; X0=d['x0']*W/k-W/2; Y0=W/2-d['y0']*W/k; bad=(H<-30)|(H>900); H=H[tuple(nd.distance_transform_edt(bad,return_distances=False,return_indices=True))]
    H=nd.gaussian_filter(nd.minimum_filter(H,shrink),shrink*.6) if shrink>1 else H
    ny,nx=H.shape; X=(X0+(np.arange(nx)+.5)*r-OX)*KC; Y=(Y0-(np.arange(ny)+.5)*r-OY)*KC
    return H+dz,X,Y,rgb,(X0,Y0,r*nx)
def mesh(name,v,f,smooth=True):
    me=bpy.data.meshes.new(name); me.vertices.add(len(v)); me.vertices.foreach_set('co',v.astype('f4').ravel()); me.loops.add(f.size); me.loops.foreach_set('vertex_index',f.astype('i4').ravel()); me.polygons.add(len(f)); me.polygons.foreach_set('loop_start',np.arange(0,f.size,f.shape[1],dtype='i4')); me.polygons.foreach_set('use_smooth',np.full(len(f),smooth)); me.update(calc_edges=True); o=bpy.data.objects.new(name,me); sc.collection.objects.link(o); return o
def terr(tag,shrink,hole=None,dz=0):
    H,X,Y,rgb,(x0,y0,ext)=ground(tag,shrink,hole,dz); ny,nx=H.shape; v=np.stack([np.tile(X,ny),np.repeat(Y,nx),H.ravel()-BASE],-1)*M; i=np.arange(ny*nx).reshape(ny,nx); f=np.stack([i[1:,:-1],i[1:,1:],i[:-1,1:],i[:-1,:-1]],-1)
    if hole is not None: f=f[~((X[None,:-1]>hole[0])&(X[None,1:]<hole[1])&(Y[1:,None]>hole[2])&(Y[:-1,None]<hole[3]))]
    o=mesh('g'+tag,v,f.reshape(-1,4)); gr=nd.gaussian_filter(((rgb[...,1]>rgb[...,0]*1.12)&(rgb.mean(2)<.27)&(rgb[...,1]>=rgb[...,2]*1.12)).astype('f4'),1.)[...,None]
    c=np.clip(rgb*1.25,0,1); g0=rgb.mean(2,keepdims=True); yel=np.clip(g0/.17,.6,1.7)*np.array([.225,.290,.110]); c=c*(1-gr)+yel*gr; im=arr_img('t'+tag,np.clip(c,0,1)); m,nt=mat('g'+tag); p=N_(nt,'ShaderNodeNewGeometry'); mp=N_(nt,'ShaderNodeMapping'); e=ext*KC*M; mp.inputs['Scale'].default_value=(1/e,1/e,0); mp.inputs['Location'].default_value=((OX-x0)*KC*M/e,1-(y0-OY)*KC*M/e,0); nt.links.new(p.outputs['Position'],mp.inputs['Vector']); i_=N_(nt,'ShaderNodeTexImage'); i_.image=im; i_.interpolation='Cubic'; nt.links.new(mp.outputs[0],i_.inputs[0]); n,b=bump(nt,9 if tag=='n' else 1.2,.5,.05 if tag=='n' else .5); bs=N_(nt,'ShaderNodeBsdfPrincipled'); bs.inputs['Roughness'].default_value=.95; nt.links.new(i_.outputs[0],bs.inputs['Base Color']); nt.links.new(b.outputs[0],bs.inputs['Normal']); finish(m,bs.outputs[0],D=230,mx=.80); o.data.materials.append(m); return H,X,Y
Hn,Xn,Yn=terr('n',5); terr('f',1,(Xn[0]+150,Xn[-1]-150,Yn[-1]+150,Yn[0]-150),-4)
gz=lambda x,y: nd.map_coordinates(Hn,[[(Yn[0]-y)/(Yn[0]-Yn[1])],[(x-Xn[0])/(Xn[1]-Xn[0])]],order=1,mode='nearest')[0]-BASE
# ---- 건물
A=json.load(open('geo/yeouido_building.json')); V=[];L_=[];ST=[];UV=[];MI=[];COL=[]; nv=0; n_=0
WALL=[(.62,.58,.52),(.70,.67,.62),(.55,.52,.48),(.48,.33,.25),(.60,.42,.32),(.66,.63,.60),(.42,.42,.43)]; ROOF=[(.13,.30,.20),(.15,.33,.24),(.40,.39,.37),(.48,.46,.43),(.30,.30,.30),(.16,.31,.22)]
def poly(P,z0,z1,mi,wc,rc,taper=None):
    global nv,n_
    k=len(P); zs=[z0,z1] if taper is None else [z0+(z1-z0)*a for a,_ in taper]; sc_=[1,1] if taper is None else [b for _,b in taper]; cx,cy=P.mean(0); seg=np.r_[0,np.cumsum(np.hypot(*(np.roll(P,-1,0)-P).T))]
    for z,s in zip(zs,sc_):
        for x,y in P: V.append(((cx+(x-cx)*s)*M,(cy+(y-cy)*s)*M,z*M))
    for j in range(len(zs)-1):
        a=nv+j*k
        for i in range(k):
            q=(i+1)%k; ST.append((n_,4)); L_.extend((a+i,a+q,a+k+q,a+k+i)); UV.extend((seg[i],zs[j],seg[i+1],zs[j],seg[i+1],zs[j+1],seg[i],zs[j+1])); COL.extend([(*wc,1)]*4); MI.append(mi); n_+=4
    a=nv+(len(zs)-1)*k; ST.append((n_,k)); L_.extend(range(a,a+k)); UV.extend([0,0]*k); COL.extend([(*rc,1)]*k); MI.append(3); n_+=k; nv+=k*len(zs)
from shapely.geometry import Polygon
TOP={}
for nm,h,fl,mh,ring in A:
    P=np.array([((merc(la,lo)[0]-OX)*KC,(merc(la,lo)[1]-OY)*KC) for lo,la in ring[:-1]]); pg=Polygon(P)
    if len(P)<3 or pg.area<25: continue
    if not pg.exterior.is_ccw: P=P[::-1]
    cx,cy=P.mean(0); ar=pg.area; apt=bool(nm and nm.endswith('동') and nm[:-1].isdigit())
    if not h: h=fl*3.2 if fl else (rng.uniform(38,50) if apt else rng.uniform(7,14) if ar<350 else rng.uniform(12,24) if ar<1500 else rng.uniform(10,20))
    z=min(gz(x,y) for x,y in P[:: max(1,len(P)//4)]); wc=WALL[rng.integers(7)]; rc=ROOF[rng.integers(6)]
    if nm=='63빌딩': poly(P,z,z+h,2,(1,1,1),(.35,.27,.15),[(0,1.22),(.08,1.14),(.18,1.075),(.30,1.03),(.45,1.0),(1,.985)]); poly(P.mean(0)+(P-P.mean(0))*.55,z+h,z+h+6,1,(.5,.42,.28),(.4,.35,.25)); TOP[nm]=(cx,cy,z+h); continue
    if nm=='국회의사당':
        poly(P,z,z+26,1,(.62,.60,.55),(.55,.54,.50)); TOP[nm]=(cx,cy,z+60); bpy.ops.mesh.primitive_uv_sphere_add(segments=64,ring_count=32,radius=1,location=(cx*M,cy*M,(z+27)*M)); o=bpy.context.object; o.scale=(.33,.33,.27); bpy.ops.object.shade_smooth(); DOME=o; continue
    glass=h>70 and not apt and (rng.random()<.8 or h>150)
    if glass: poly(P,z,z+h,0,[(.10,.17,.22),(.07,.12,.17),(.16,.22,.25),(.12,.14,.16)][rng.integers(4)],(.33,.33,.33)); 
    else: poly(P,z,z+h,1,[(.62,.58,.51),(.58,.56,.53),(.66,.61,.52),(.55,.50,.44)][rng.integers(4)] if apt or h>30 else wc,rc if h<40 else (.45,.44,.42))
    if h>45 and ar>250:   # 옥상 기계실
        q=P.mean(0)+(P-P.mean(0))*.38; poly(q,z+h,z+h+5.5,1,(.55,.54,.52),(.4,.4,.4))
    if nm: TOP[nm]=(cx,cy,z+h)
me=bpy.data.meshes.new('b'); me.vertices.add(len(V)); me.vertices.foreach_set('co',np.array(V,'f4').ravel()); me.loops.add(n_); me.loops.foreach_set('vertex_index',np.array(L_,'i4')); me.polygons.add(len(ST)); me.polygons.foreach_set('loop_start',np.array([a for a,_ in ST],'i4')); me.polygons.foreach_set('material_index',np.array(MI,'i4')); me.polygons.foreach_set('use_smooth',np.zeros(len(ST),bool)); me.update(calc_edges=True); u=me.uv_layers.new(name='uv'); u.data.foreach_set('uv',np.array(UV,'f4')); ca=me.color_attributes.new('c','FLOAT_COLOR','CORNER'); ca.data.foreach_set('color',np.array(COL,'f4').ravel()); B_=bpy.data.objects.new('b',me); sc.collection.objects.link(B_); print('건물 면',len(ST),{k:tuple(round(x) for x in v) for k,v in TOP.items() if k in('63빌딩','국회의사당','Three IFC','파크원 타워1')})
def facade(name,px,py,fr,frame,glass,rough,metal,gold=False):
    m,nt=mat(name); uv=N_(nt,'ShaderNodeUVMap'); s=N_(nt,'ShaderNodeSeparateXYZ'); nt.links.new(uv.outputs[0],s.inputs[0]); ms=[];cell=[]
    for ax,per,(a,b) in(('X',px,fr[0]),('Y',py,fr[1])):
        d_=N_(nt,'ShaderNodeMath',operation='DIVIDE'); d_.inputs[1].default_value=per; nt.links.new(s.outputs[ax],d_.inputs[0]); fl=N_(nt,'ShaderNodeMath',operation='FLOOR'); nt.links.new(d_.outputs[0],fl.inputs[0]); cell.append(fl); f_=N_(nt,'ShaderNodeMath',operation='FRACT'); nt.links.new(d_.outputs[0],f_.inputs[0]); g1=N_(nt,'ShaderNodeMath',operation='GREATER_THAN'); g1.inputs[1].default_value=a; nt.links.new(f_.outputs[0],g1.inputs[0]); g2=N_(nt,'ShaderNodeMath',operation='LESS_THAN'); g2.inputs[1].default_value=b; nt.links.new(f_.outputs[0],g2.inputs[0]); mu=N_(nt,'ShaderNodeMath',operation='MULTIPLY'); nt.links.new(g1.outputs[0],mu.inputs[0]); nt.links.new(g2.outputs[0],mu.inputs[1]); ms.append(mu)
    k=N_(nt,'ShaderNodeMath',operation='MULTIPLY'); nt.links.new(ms[0].outputs[0],k.inputs[0]); nt.links.new(ms[1].outputs[0],k.inputs[1]); cb=N_(nt,'ShaderNodeCombineXYZ'); nt.links.new(cell[0].outputs[0],cb.inputs[0]); nt.links.new(cell[1].outputs[0],cb.inputs[1]); wn=N_(nt,'ShaderNodeTexWhiteNoise'); nt.links.new(cb.outputs[0],wn.inputs['Vector']); mr=N_(nt,'ShaderNodeMapRange'); mr.inputs[3].default_value=.93 if name=='gold' else .7; mr.inputs[4].default_value=1.07 if name=='gold' else 1.3; nt.links.new(wn.outputs['Value'],mr.inputs[0]); vc=N_(nt,'ShaderNodeVertexColor',layer_name='c'); gl=N_(nt,'ShaderNodeVectorMath',operation='SCALE'); nt.links.new(mr.outputs[0],gl.inputs['Scale'])
    if glass is None: nt.links.new(vc.outputs[0],gl.inputs[0])
    else: gl.inputs[0].default_value=glass
    mx=N_(nt,'ShaderNodeMixRGB'); nt.links.new(k.outputs[0],mx.inputs[0]); 
    if frame is None: nt.links.new(vc.outputs[0],mx.inputs[1])
    else: mx.inputs[1].default_value=(*frame,1)
    nt.links.new(gl.outputs[0],mx.inputs[2]); bs=N_(nt,'ShaderNodeBsdfPrincipled'); nt.links.new(mx.outputs[0],bs.inputs['Base Color']); r_=N_(nt,'ShaderNodeMapRange'); r_.inputs[3].default_value=.75; r_.inputs[4].default_value=rough; nt.links.new(k.outputs[0],r_.inputs[0]); nt.links.new(r_.outputs[0],bs.inputs['Roughness']); m_=N_(nt,'ShaderNodeMath',operation='MULTIPLY'); m_.inputs[1].default_value=metal; nt.links.new(k.outputs[0],m_.inputs[0]); nt.links.new(m_.outputs[0],bs.inputs['Metallic']); finish(m,bs.outputs[0],D=230,mx=.80); return m
me.materials.append(facade('glass',1.6,3.9,((.05,.95),(.10,.97)),(.20,.22,.24),None,.07,.55)); me.materials.append(facade('wall',3.4,3.0,((.18,.82),(.30,.82)),None,(.055,.07,.085),.15,.1)); me.materials.append(facade('gold',1.5,3.9,((.05,.95),(.22,.98)),(.36,.21,.07),(1.0,.66,.24),.13,.86))
m,nt=mat('roof'); vc=N_(nt,'ShaderNodeVertexColor',layer_name='c'); n,b=bump(nt,40,.4,.02); bs=N_(nt,'ShaderNodeBsdfPrincipled'); bs.inputs['Roughness'].default_value=.9; nt.links.new(vc.outputs[0],bs.inputs['Base Color']); nt.links.new(b.outputs[0],bs.inputs['Normal']); finish(m,bs.outputs[0],D=230,mx=.80); me.materials.append(m)
m,nt=mat('dome'); bs=N_(nt,'ShaderNodeBsdfPrincipled'); bs.inputs['Base Color'].default_value=(.30,.42,.36,1); bs.inputs['Roughness'].default_value=.5; finish(m,bs.outputs[0],D=170); DOME.data.materials.append(m)
# ---- 물: 누런 흙탕물
bpy.ops.mesh.primitive_plane_add(size=600,location=(0,0,LEVEL*M)); o=o_water=bpy.context.object; m,nt=mat('water'); pg_=N_(nt,'ShaderNodeNewGeometry'); pp=N_(nt,'ShaderNodeMapping'); FLOW=pp; nt.links.new(pg_.outputs['Position'],pp.inputs['Vector']); prev=None
for sc_,st,ds,det in((3.2,.55,.10,3),(14,.50,.028,4),(60,.35,.006,4)):
    n=N_(nt,'ShaderNodeTexNoise'); n.inputs['Scale'].default_value=sc_; n.inputs['Detail'].default_value=det; nt.links.new(pp.outputs[0],n.inputs['Vector']); b=N_(nt,'ShaderNodeBump'); b.inputs['Strength'].default_value=st; b.inputs['Distance'].default_value=ds; nt.links.new(n.outputs[0],b.inputs['Height'])
    if prev: nt.links.new(prev.outputs[0],b.inputs['Normal'])
    prev=b
n=N_(nt,'ShaderNodeTexNoise'); n.inputs['Scale'].default_value=.5; n.inputs['Detail'].default_value=6; n.inputs['Distortion'].default_value=1.2; nt.links.new(pp.outputs[0],n.inputs['Vector']); rp=N_(nt,'ShaderNodeValToRGB'); rp.color_ramp.elements[0].position=.35; rp.color_ramp.elements[0].color=(.075,.082,.045,1); rp.color_ramp.elements[1].position=.68; rp.color_ramp.elements[1].color=(.19,.15,.08,1); nt.links.new(n.outputs[0],rp.inputs[0]); bs=N_(nt,'ShaderNodeBsdfPrincipled'); nt.links.new(rp.outputs[0],bs.inputs['Base Color']); bs.inputs['Roughness'].default_value=.10; bs.inputs['IOR'].default_value=1.33; nt.links.new(prev.outputs[0],bs.inputs['Normal']); finish(m,bs.outputs[0],D=230,mx=.80); o.data.materials.append(m)
# 하늘 + 구름
wd=bpy.data.worlds.new('w'); sc.world=wd; wd.use_nodes=True; nt=wd.node_tree; nt.nodes.clear(); tc=N_(nt,'ShaderNodeTexCoord'); sp=N_(nt,'ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Generated'],sp.inputs[0]); rp=N_(nt,'ShaderNodeValToRGB'); e=rp.color_ramp.elements; e[0].position=0; e[0].color=(.50,.68,.88,1); e[1].position=.6; e[1].color=(.025,.11,.40,1); x_=e.new(.16); x_.color=(.16,.38,.76,1); nt.links.new(sp.outputs['Z'],rp.inputs[0])
az=N_(nt,'ShaderNodeMath',operation='ADD'); az.inputs[1].default_value=.09; nt.links.new(sp.outputs['Z'],az.inputs[0]); cb=N_(nt,'ShaderNodeCombineXYZ'); 
for a_ in 'XY':
    dv=N_(nt,'ShaderNodeMath',operation='DIVIDE'); nt.links.new(sp.outputs[a_],dv.inputs[0]); nt.links.new(az.outputs[0],dv.inputs[1]); nt.links.new(dv.outputs[0],cb.inputs[a_])
n=N_(nt,'ShaderNodeTexNoise'); n.inputs['Scale'].default_value=1.15; n.inputs['Detail'].default_value=11; n.inputs['Roughness'].default_value=.56; n.inputs['Distortion'].default_value=.25; nt.links.new(cb.outputs[0],n.inputs['Vector']); r2=N_(nt,'ShaderNodeValToRGB'); r2.color_ramp.elements[0].position=.47; r2.color_ramp.elements[0].color=(0,0,0,1); r2.color_ramp.elements[1].position=.62; r2.color_ramp.elements[1].color=(.92,.92,.92,1); nt.links.new(n.outputs[0],r2.inputs[0]); mc=N_(nt,'ShaderNodeMixRGB'); nt.links.new(r2.outputs[0],mc.inputs[0]); nt.links.new(rp.outputs[0],mc.inputs[1]); mc.inputs[2].default_value=(.98,.96,.93,1); bg=N_(nt,'ShaderNodeBackground'); bg.inputs[1].default_value=1.0; nt.links.new(mc.outputs[0],bg.inputs[0]); wo=N_(nt,'ShaderNodeOutputWorld'); lp_=N_(nt,'ShaderNodeLightPath'); sm=N_(nt,'ShaderNodeMapRange'); sm.inputs[3].default_value=.62; sm.inputs[4].default_value=1.0; nt.links.new(lp_.outputs['Is Camera Ray'],sm.inputs[0]); nt.links.new(sm.outputs[0],bg.inputs[1]); nt.links.new(bg.outputs[0],wo.inputs[0])
from mathutils import Vector
def sun(az_,el,s,c_):
    l=bpy.data.lights.new('sun','SUN'); l.energy=s; l.color=c_; l.angle=.012; o=bpy.data.objects.new('sun',l); sc.collection.objects.link(o); a_,e_=math.radians(az_),math.radians(el); dr=Vector((math.sin(a_)*math.cos(e_),math.cos(a_)*math.cos(e_),math.sin(e_))); o.rotation_euler=dr.to_track_quat('Z','Y').to_euler()
sun(212,32,4.6,(1,.87,.68))

CAMS={'half':((70,-455,196),(-8,40,168),27),'dry':((620,-760,430),(-520,420,40),27),'wide':((470,-600,360),(-430,330,45),27),'north':((130,-520,205),(40,200,170),27)}
WATER_O=o_water
cd=bpy.data.cameras.new('c'); cd.sensor_fit='VERTICAL' if HH>WW else 'HORIZONTAL'; cd.sensor_height=36; cd.clip_end=1000; co=bpy.data.objects.new('c',cd); sc.collection.objects.link(co); sc.camera=co
r=sc.render; r.engine='CYCLES'; r.resolution_x,r.resolution_y=WW,HH; r.resolution_percentage=100; cy=sc.cycles; cy.device='CPU'; cy.samples=SPP; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.05; cy.use_denoising=True; cy.denoiser='OPENIMAGEDENOISE'; cy.max_bounces=5; cy.diffuse_bounces=2; cy.glossy_bounces=3; r.use_persistent_data=True; sc.view_settings.view_transform='Khronos PBR Neutral'; sc.view_settings.look='None'; sc.view_settings.exposure=.12; r.image_settings.file_format='PNG'
from bpy_extras.object_utils import world_to_camera_view as w2c
def pins(out):
    d={k:[*w2c(sc,co,Vector((v[0]*M,v[1]*M,v[2]*M)))][:2] for k,v in {**TOP,'물':(2,4,float(WATER_O.location.z)/M),'북한산':(3500,15600,800)}.items() if k in('63빌딩','물','파크원 타워1','Three IFC','북한산','국회의사당')}; json.dump(d,open(out.replace('.png','.json'),'w'),ensure_ascii=False)
print('준비',round(time.time()-T0,1))
FPS=8
def mix(a,b,k): return tuple(x+(y-x)*k for x,y in zip(a,b))
CLIP={'A':(4.60,((96,-505,214),(-6,40,170)),((44,-405,186),(-4,40,166)),(97,114),27),'B':(3.32,((520,-690,405),(-430,330,40)),((400,-520,310),(-430,330,55)),(9,30),27)}
import os
for j in JOBS:
    nm,sel,od=j.split(':'); dur,a,b,lv,lens=CLIP[nm]; n=round(dur*FPS); os.makedirs(od,exist_ok=True); cd.lens=lens; J={}
    for f in (range(n) if sel=='all' else map(int,sel.split(','))):
        k=f/(n-1); e=k*k*(3-2*k)*.35+k*.65; p_=Vector(mix(a[0],b[0],e))*M; q_=Vector(mix(a[1],b[1],e))*M; co.location=p_; co.rotation_euler=(q_-p_).to_track_quat('-Z','Y').to_euler(); WATER_O.location.z=(lv[0]+(lv[1]-lv[0])*k)*M; FLOW.inputs['Location'].default_value=(.045*f/FPS,.02*f/FPS,.05*f/FPS); r.filepath=f'{od}/{f:04d}.png'; t1=time.time(); bpy.ops.render.render(write_still=True); pins(f'{od}/{f:04d}.png'); print('장',nm,f,round(time.time()-t1,1),flush=True)
