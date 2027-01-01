# -*- coding: utf-8 -*-
"""진짜 땅으로 장면 짜기 — 블렌더(bpy) 도구 모음. place.py 가 받은 땅 위에 물 · 나무 · 건물 · 하늘 · 불빛 · 길을 얹는다.

좌표는 전부 '미터'다: x 동쪽 · y 북쪽 · z 바다에서부터의 높이. 가운데(0, 0)는 World 를 만들 때 준 위도 · 경도.
한 장면 = World 하나. 장면 파일이 w.camera() 와 w.every(함수) 로 움직임을 적으면 render.py 가 장마다 부른다.
이름표는 w.pin(이름, (x, y, z)) 으로 자리만 적는다. 글자는 나중에 얹는다(comp.py).
"""
from __future__ import annotations

import json
import math
import os

import bpy
import numpy as np
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector
from PIL import Image
from scipy import ndimage as nd

W0 = 40075016.686
TREE, BUSH, GRASS, FIELD, TOWN, BARE, SNOW, WATER = 10, 20, 30, 40, 50, 60, 70, 80


def smooth(k):
    k = min(1., max(0., k))
    return k * k * (3 - 2 * k)


def ramp(t, a, b):
    """a초에서 b초 사이에 0→1(부드럽게)."""
    return smooth((t - a) / max(1e-6, b - a))


def mix(a, b, k):
    return tuple(x + (y - x) * k for x, y in zip(a, b)) if isinstance(a, (tuple, list, np.ndarray)) else a + (b - a) * k


def noise(shape, s, seed=1):
    n = nd.gaussian_filter(np.random.default_rng(seed).normal(size=shape), s)
    return n / (n.std() + 1e-9)


def node(nt, t, **k):
    n = nt.nodes.new(t)
    for a, b in k.items():
        if a in n.inputs:
            n.inputs[a].default_value = b
        else:
            setattr(n, a, b)
    return n


SKY = {  # 지평선 · 중간 · 꼭대기 · 뿌연 공기 · 구름 색 · 둘레 빛 · 노출
    "day": dict(lo=(.50, .68, .88), mid=(.16, .38, .76), hi=(.025, .11, .40), haze=(.40, .58, .82), cloud=(.98, .96, .93), amb=.62, exp=.12, sun=(4.6, (1, .87, .68))),
    "dawn": dict(lo=(1.0, .50, .20), mid=(.56, .42, .50), hi=(.07, .13, .34), haze=(.74, .47, .38), cloud=(1.0, .60, .42), amb=.55, exp=.15, sun=(3.2, (1, .60, .30))),
    "dusk": dict(lo=(.95, .42, .22), mid=(.30, .26, .46), hi=(.02, .04, .16), haze=(.36, .28, .42), cloud=(.72, .38, .36), amb=.42, exp=.2, sun=(1.4, (1, .52, .28))),
    "night": dict(lo=(.030, .045, .095), mid=(.010, .018, .050), hi=(.002, .005, .018), haze=(.016, .026, .060), cloud=(.03, .04, .075), amb=1.0, exp=.95, sun=(.16, (.55, .70, 1.0))),
    "under": dict(lo=(.030, .17, .20), mid=(.035, .22, .26), hi=(.10, .42, .46), haze=(.040, .20, .235), cloud=(.1, .4, .45), amb=.9, exp=.45, sun=(3.2, (.75, .95, .9))),
    "space": dict(lo=(.004, .007, .018), mid=(.003, .005, .013), hi=(.002, .004, .010), haze=(0, 0, 0), cloud=(0, 0, 0), amb=6., exp=.25, sun=(4.4, (1, .96, .9))),
    "rain": dict(lo=(.47, .52, .57), mid=(.33, .38, .44), hi=(.20, .24, .30), haze=(.41, .46, .51), cloud=(.60, .64, .68), amb=.95, exp=.15, sun=(.9, (.92, .96, 1.))),     # 잔뜩 흐린 날
    "winter": dict(lo=(.70, .80, .90), mid=(.34, .53, .78), hi=(.07, .20, .48), haze=(.60, .71, .84), cloud=(.96, .97, .98), amb=.70, exp=.05, sun=(3.6, (1, .93, .84))),
}


class Ground:
    """땅 한 장. z(x, y) 높이 · cov(x, y) 갈래를 미터 좌표로 묻는다."""
    exag = 1.

    def __init__(g, H, X, Y, rgb, cov):
        g.H, g.X, g.Y, g.rgb, g.cover = H, X, Y, rgb, cov
        g.dx, g.dy = X[1] - X[0], Y[0] - Y[1]

    def _at(g, a, x, y, order):
        x, y = np.asarray(x, "f8"), np.asarray(y, "f8")
        m = a.shape[0] / g.H.shape[0]
        q = [((g.Y[0] - y) / g.dy + .5) * m - .5, ((x - g.X[0]) / g.dx + .5) * m - .5]
        r = nd.map_coordinates(a, [q[0].ravel(), q[1].ravel()], order=order, mode="nearest").reshape(x.shape)
        return r if r.ndim else r.item()

    def z(g, x, y):
        return g._at(g.H, x, y, 1)

    def cov(g, x, y):
        return g._at(g.cover, x, y, 0)


class World:
    def __init__(w, lat, lon, sky="day", unit=.01, haze=230., clouds=.5, sun=(212, 32), haze_max=.80, exposure=None, seed=5):
        """unit: 1미터가 화면 단위로 얼마인가(동네 .01 · 나라 지도 .0002). haze: 이 거리(단위)에서 뿌옇게 60%쯤. sun: (방위, 높이) 도."""
        bpy.ops.wm.read_factory_settings(use_empty=True)
        w.sc = bpy.context.scene
        w.M, w.lat, w.lon, w.KC, w.sky, w.D, w.mx = unit, lat, lon, math.cos(math.radians(lat)), SKY[sky], haze, haze_max
        w.night = sky == "night"
        w.stars = sky in ("night", "space")
        w.mats, w.shapes = {}, {}
        w.OX, w.OY = w.merc(lat, lon)
        w.rng = np.random.default_rng(seed)
        w.pins, w._every, w._cam, w.vals = {}, [], [], {}
        w.exposure = w.sky["exp"] if exposure is None else exposure
        w._heaven(clouds)
        w.sun = w.lamp(sun[0], sun[1], *w.sky["sun"])
        cd = w.cd = bpy.data.cameras.new("c")
        cd.sensor_height, cd.sensor_fit, cd.clip_start, cd.clip_end = 36, "VERTICAL", .003, 6000
        w.co = bpy.data.objects.new("c", cd)
        w.sc.collection.objects.link(w.co)
        w.sc.camera = w.co

    # ── 자리 ──
    def merc(w, la, lo):
        return lo / 360 * W0, math.asinh(math.tan(math.radians(la))) / (2 * math.pi) * W0

    def xy(w, la, lo):
        a, b = w.merc(la, lo)
        return (a - w.OX) * w.KC, (b - w.OY) * w.KC

    def v(w, p):
        return Vector((p[0] * w.M, p[1] * w.M, p[2] * w.M))

    # ── 하늘 · 해 ──
    def _heaven(w, clouds):
        S = w.sky
        wd = bpy.data.worlds.new("w")
        w.sc.world = wd
        wd.use_nodes = True
        nt = wd.node_tree
        nt.nodes.clear()
        L = nt.links.new
        tc, sp = node(nt, "ShaderNodeTexCoord"), node(nt, "ShaderNodeSeparateXYZ")
        L(tc.outputs["Generated"], sp.inputs[0])
        rp = node(nt, "ShaderNodeValToRGB")
        e = rp.color_ramp.elements
        e[0].position, e[0].color, e[1].position, e[1].color = 0, (*S["lo"], 1), .6, (*S["hi"], 1)
        e.new(.16).color = (*S["mid"], 1)
        L(sp.outputs["Z"], rp.inputs[0])
        out = rp.outputs[0]
        if clouds:
            az = node(nt, "ShaderNodeMath", operation="ADD")
            az.inputs[1].default_value = .09
            L(sp.outputs["Z"], az.inputs[0])
            cb = node(nt, "ShaderNodeCombineXYZ")
            for a in "XY":
                dv = node(nt, "ShaderNodeMath", operation="DIVIDE")
                L(sp.outputs[a], dv.inputs[0])
                L(az.outputs[0], dv.inputs[1])
                L(dv.outputs[0], cb.inputs[a])
            mp = w.cloud_map = node(nt, "ShaderNodeMapping")
            L(cb.outputs[0], mp.inputs["Vector"])
            n = node(nt, "ShaderNodeTexNoise", Scale=1.15, Detail=11., Roughness=.56, Distortion=.25)
            L(mp.outputs[0], n.inputs["Vector"])
            r2 = node(nt, "ShaderNodeValToRGB")
            q = r2.color_ramp.elements
            q[0].position, q[0].color, q[1].position, q[1].color = .62 - .24 * clouds, (0, 0, 0, 1), .77 - .24 * clouds, (.92, .92, .92, 1)
            L(n.outputs[0], r2.inputs[0])
            mc = node(nt, "ShaderNodeMixRGB")
            L(r2.outputs[0], mc.inputs[0])
            L(out, mc.inputs[1])
            mc.inputs[2].default_value = (*S["cloud"], 1)
            out = mc.outputs[0]
        if w.stars:                                          # 별
            vo = node(nt, "ShaderNodeTexVoronoi", Scale=190.)
            L(tc.outputs["Generated"], vo.inputs["Vector"])
            lt = node(nt, "ShaderNodeMath", operation="LESS_THAN")
            lt.inputs[1].default_value = .045
            L(vo.outputs["Distance"], lt.inputs[0])
            ad = node(nt, "ShaderNodeMixRGB", blend_type="ADD")
            ad.inputs[0].default_value = 1
            sc_ = node(nt, "ShaderNodeMixRGB")
            sc_.inputs[1].default_value, sc_.inputs[2].default_value = (0, 0, 0, 1), (.55, .60, .75, 1)
            L(lt.outputs[0], sc_.inputs[0])
            L(out, ad.inputs[1])
            L(sc_.outputs[0], ad.inputs[2])
            out = ad.outputs[0]
        bg, wo, lp, sm = node(nt, "ShaderNodeBackground"), node(nt, "ShaderNodeOutputWorld"), node(nt, "ShaderNodeLightPath"), node(nt, "ShaderNodeMapRange")
        sm.inputs[3].default_value, sm.inputs[4].default_value = S["amb"], 1.
        w.ambient = sm.inputs[3]
        L(lp.outputs["Is Camera Ray"], sm.inputs[0])
        L(sm.outputs[0], bg.inputs[1])
        L(out, bg.inputs[0])
        L(bg.outputs[0], wo.inputs[0])

    def lamp(w, az, el, strength, color, angle=.012):
        l = bpy.data.lights.new("sun", "SUN")
        l.energy, l.color, l.angle = strength, color, angle
        o = bpy.data.objects.new("sun", l)
        w.sc.collection.objects.link(o)
        w.aim_sun(az, el, o)
        return o

    def aim_sun(w, az, el, o=None):
        a, e = math.radians(az), math.radians(el)
        d = Vector((math.sin(a) * math.cos(e), math.cos(a) * math.cos(e), math.sin(e)))
        (o or w.sun).rotation_euler = d.to_track_quat("Z", "Y").to_euler()
        return d

    # ── 재질 ──
    def mat(w, name):
        m = bpy.data.materials.new(name)
        m.use_nodes = True
        m.node_tree.nodes.clear()
        return m, m.node_tree

    def finish(w, m, surf, haze=True):
        """멀수록 뿌옇게 — 진짜 공기처럼 보이는 데 제일 크게 먹힌다."""
        nt = m.node_tree
        L = nt.links.new
        o = node(nt, "ShaderNodeOutputMaterial")
        if not haze:
            L(surf, o.inputs[0])
            return m
        lp = node(nt, "ShaderNodeLightPath")
        a, b, c, q, k = (node(nt, "ShaderNodeMath", operation=x) for x in ("MULTIPLY", "EXPONENT", "SUBTRACT", "MULTIPLY", "MULTIPLY"))
        a.inputs[1].default_value, c.inputs[0].default_value, q.inputs[1].default_value = -1 / w.D, 1, w.mx
        L(lp.outputs["Ray Length"], a.inputs[0])
        L(a.outputs[0], b.inputs[0])
        L(b.outputs[0], c.inputs[1])
        L(lp.outputs["Is Camera Ray"], q.inputs[0])
        L(c.outputs[0], k.inputs[0])
        L(q.outputs[0], k.inputs[1])
        e, mi = node(nt, "ShaderNodeEmission"), node(nt, "ShaderNodeMixShader")
        e.inputs[0].default_value, e.inputs[1].default_value = (*w.sky["haze"], 1), .95
        L(k.outputs[0], mi.inputs[0])
        L(surf, mi.inputs[1])
        L(e.outputs[0], mi.inputs[2])
        L(mi.outputs[0], o.inputs[0])
        return m

    def bump(w, nt, scale, strength, dist=.02, detail=8., vec=None):
        n = node(nt, "ShaderNodeTexNoise", Scale=scale, Detail=detail)
        if vec is None:
            vec = node(nt, "ShaderNodeNewGeometry").outputs["Position"]
        nt.links.new(vec, n.inputs["Vector"])
        b = node(nt, "ShaderNodeBump", Strength=strength, Distance=dist)
        nt.links.new(n.outputs[0], b.inputs["Height"])
        return n, b

    def paint(w, name, color, rough=.7, metal=0., glow=0., alpha=1., bump=None, haze=True):
        """한 가지 색 재질. glow 는 스스로 내는 빛. 같은 이름과 색으로 또 부르면 있던 것을 준다."""
        key = ("paint", name, tuple(color), rough, metal, glow, alpha, bump)
        if key in w.mats:
            return w.mats[key]
        m, nt = w.mat(name)
        bs = node(nt, "ShaderNodeBsdfPrincipled", Roughness=rough, Metallic=metal, Alpha=alpha)
        bs.inputs["Base Color"].default_value = (*color, 1)
        if glow:
            bs.inputs["Emission Color"].default_value = (*color, 1)
            bs.inputs["Emission Strength"].default_value = glow
        if bump:
            _, b = w.bump(nt, *bump)
            nt.links.new(b.outputs[0], bs.inputs["Normal"])
        w.mats[key] = w.finish(m, bs.outputs[0], haze)
        return w.mats[key]

    def soft(w, name, color, alpha=.35, edge=2., glow=.25, lump=1.5):
        """김 · 연기 — 가장자리로 갈수록 옅어지는 덩이. 그림자를 안 드리우게 놓고 여러 개를 겹쳐 쓴다."""
        key = ("soft", name)
        if key in w.mats:
            return w.mats[key]
        m, nt = w.mat(name)
        L = nt.links.new
        lw, iv, pw, ml = node(nt, "ShaderNodeLayerWeight", Blend=.5), node(nt, "ShaderNodeMath", operation="SUBTRACT"), node(nt, "ShaderNodeMath", operation="POWER"), node(nt, "ShaderNodeMath", operation="MULTIPLY")
        iv.inputs[0].default_value, pw.inputs[1].default_value, ml.inputs[1].default_value = 1., edge, alpha
        L(lw.outputs["Facing"], iv.inputs[1])
        L(iv.outputs[0], pw.inputs[0])
        if lump:                                                 # 뭉게뭉게 — 덩이마다 다른 얼룩으로 옅어졌다 짙어졌다
            tc, oi, ad, n, mr, m2 = node(nt, "ShaderNodeTexCoord"), node(nt, "ShaderNodeObjectInfo"), node(nt, "ShaderNodeVectorMath", operation="ADD"), node(nt, "ShaderNodeTexNoise", Scale=lump, Detail=5., Roughness=.6), node(nt, "ShaderNodeMapRange"), node(nt, "ShaderNodeMath", operation="MULTIPLY")
            L(tc.outputs["Object"], ad.inputs[0])
            L(oi.outputs["Location"], ad.inputs[1])
            L(ad.outputs[0], n.inputs["Vector"])
            mr.inputs[1].default_value, mr.inputs[2].default_value = .30, .74
            L(n.outputs[0], mr.inputs[0])
            L(pw.outputs[0], m2.inputs[0])
            L(mr.outputs[0], m2.inputs[1])
            L(m2.outputs[0], ml.inputs[0])
        else:
            L(pw.outputs[0], ml.inputs[0])
        d, e, a, t, mi = node(nt, "ShaderNodeBsdfDiffuse"), node(nt, "ShaderNodeEmission"), node(nt, "ShaderNodeAddShader"), node(nt, "ShaderNodeBsdfTransparent"), node(nt, "ShaderNodeMixShader")
        d.inputs[0].default_value = e.inputs[0].default_value = (*color, 1)
        e.inputs[1].default_value = glow
        L(d.outputs[0], a.inputs[0])
        L(e.outputs[0], a.inputs[1])
        L(ml.outputs[0], mi.inputs[0])
        L(t.outputs[0], mi.inputs[1])
        L(a.outputs[0], mi.inputs[2])
        w.mats[key] = w.finish(m, mi.outputs[0], False)
        return m

    def halo(w, name, color, power=3., alpha=.5, edge=3.):
        """불빛 둘레의 번짐 — 공에 입히면 가운데가 환하고 가장자리로 갈수록 없어진다. 세기는 w.vals[이름]."""
        if ("halo", name) in w.mats:
            return w.mats["halo", name]
        m, nt = w.mat(name)
        L = nt.links.new
        lw, iv, pw, ml = node(nt, "ShaderNodeLayerWeight", Blend=.5), node(nt, "ShaderNodeMath", operation="SUBTRACT"), node(nt, "ShaderNodeMath", operation="POWER"), node(nt, "ShaderNodeMath", operation="MULTIPLY")
        iv.inputs[0].default_value, pw.inputs[1].default_value, ml.inputs[1].default_value = 1., edge, alpha
        L(lw.outputs["Facing"], iv.inputs[1])
        L(iv.outputs[0], pw.inputs[0])
        L(pw.outputs[0], ml.inputs[0])
        e, t, mi = node(nt, "ShaderNodeEmission"), node(nt, "ShaderNodeBsdfTransparent"), node(nt, "ShaderNodeMixShader")
        e.inputs[0].default_value, e.inputs[1].default_value = (*color, 1), power
        L(ml.outputs[0], mi.inputs[0])
        L(t.outputs[0], mi.inputs[1])
        L(e.outputs[0], mi.inputs[2])
        w.vals[name] = e.inputs[1]
        w.mats["halo", name] = w.finish(m, mi.outputs[0], False)
        return m

    def light(w, name, color, power=3., alpha=1., haze=False):
        """빛만 내는 재질(선 · 빛줄기 · 불빛). alpha 가 1보다 작으면 비친다. 세기는 w.vals[이름].default_value 로 바꾼다. 같은 이름으로 또 부르면 있던 것을 준다."""
        if ("light", name) in w.mats:
            return w.mats["light", name]
        m, nt = w.mat(name)
        e = node(nt, "ShaderNodeEmission")
        e.inputs[0].default_value, e.inputs[1].default_value = (*color, 1), power
        s = e.outputs[0]
        if alpha < 1:
            t, mi = node(nt, "ShaderNodeBsdfTransparent"), node(nt, "ShaderNodeMixShader")
            mi.inputs[0].default_value = alpha
            nt.links.new(t.outputs[0], mi.inputs[1])
            nt.links.new(s, mi.inputs[2])
            s = mi.outputs[0]
            v, lo, ml = node(nt, "ShaderNodeValue"), node(nt, "ShaderNodeMath", operation="MINIMUM"), node(nt, "ShaderNodeMath", operation="MULTIPLY")
            v.outputs[0].default_value, lo.inputs[1].default_value, ml.inputs[1].default_value = power, 1., alpha
            nt.links.new(v.outputs[0], e.inputs[1])              # 빛이 꺼질 땐 함께 비쳐 없어진다(안 그러면 까만 고리로 남는다)
            nt.links.new(v.outputs[0], lo.inputs[0])
            nt.links.new(lo.outputs[0], ml.inputs[0])
            nt.links.new(ml.outputs[0], mi.inputs[0])
            w.vals[name + ".alpha"] = ml.inputs[1]
        w.vals[name] = v.outputs[0] if alpha < 1 else e.inputs[1]
        w.mats["light", name] = w.finish(m, s, haze)
        return w.mats["light", name]

    def image(w, name, a):
        h, k = a.shape[:2]
        im = bpy.data.images.new(name, k, h, float_buffer=False)
        im.colorspace_settings.name = "Non-Color"                # 이미 빛의 양(선형)으로 바꿔 넣는다
        q = np.ones((h, k, 4), "f4")
        q[..., :3] = a[::-1]
        im.pixels.foreach_set(q.ravel())
        im.update()
        im.pack()
        return im

    # ── 모양 ──
    def mesh(w, name, v, f, mat=None, flat=False, colors=None, link=True):
        v = np.asarray(v, "f4")
        if not isinstance(f, np.ndarray) and len({len(q) for q in f}) > 1:         # 세모와 네모가 섞였으면 세모로 맞춘다
            f = [(q[0], q[i], q[i + 1]) for q in f for i in range(1, len(q) - 1)]
        f = np.asarray(f, "i4")
        me = bpy.data.meshes.new(name)
        me.vertices.add(len(v))
        me.vertices.foreach_set("co", v.ravel())
        me.loops.add(f.size)
        me.loops.foreach_set("vertex_index", f.ravel())
        me.polygons.add(len(f))
        me.polygons.foreach_set("loop_start", np.arange(0, f.size, f.shape[1], dtype="i4"))
        me.polygons.foreach_set("use_smooth", np.full(len(f), not flat))
        me.update(calc_edges=True)
        if colors is not None:
            c = np.ones((len(v), 4), "f4")
            c[:, :3] = colors
            me.color_attributes.new("c", "FLOAT_COLOR", "POINT").data.foreach_set("color", c.ravel())
        if mat:
            me.materials.append(mat)
        o = bpy.data.objects.new(name, me)
        if link:
            w.sc.collection.objects.link(o)
        return o

    def place(w, name, lat=None, lon=None):
        """place.get 이 받은 것을 미터 좌표로 연다."""
        d = np.load(os.path.join(os.environ.get("REAL_GEO", "geo"), name + ".npz"))
        la, lo, z, n, mul, x0, y0 = d["meta"]
        k = 2 ** z
        r = W0 / k / 256
        H = d["H"].astype("f4")
        med = nd.median_filter(H[::2, ::2], 5)
        med = np.repeat(np.repeat(med, 2, 0), 2, 1)
        bad = (H < -11000) | (H > 9000) | (np.abs(H - med) > max(120., 12 * r / 10))      # 자료에 튀는 점이 있다
        if bad.any():
            H = H[tuple(nd.distance_transform_edt(bad, return_distances=False, return_indices=True))]
        N = H.shape[0]
        X = (x0 * W0 / k - W0 / 2 + (np.arange(N) + .5) * r - w.OX) * w.KC
        Y = (W0 / 2 - y0 * W0 / k - (np.arange(N) + .5) * r - w.OY) * w.KC
        rgb = (d["rgb"].astype("f4") / 255) ** 2 if "rgb" in d else None
        cov = d["cov"] if "cov" in d else None
        if rgb is not None:                                        # 먼바다와 구멍에는 사진이 없다 → 얕은 바다 빛깔로 메운다
            hole = rgb.max(2) < 1 / 255 ** 2 * 4
            if hole.any():
                m_ = rgb.shape[0] // N
                sea = np.repeat(np.repeat(H <= 1, m_, 0), m_, 1)
                rgb[hole & sea] = (.014, .030, .034)
                left = hole & ~sea
                if left.any() and not hole.all():
                    rgb = rgb[tuple(nd.distance_transform_edt(hole, return_distances=False, return_indices=True))] * left[..., None] + rgb * ~left[..., None]
        return Ground(H, X, Y, rgb, cov)

    def grade(w, rgb, cov, season="spring", gain=2.7):
        """위성 사진 손질: 어둡고 푸르죽죽한 원본을 사람 눈에 보이는 색으로."""
        c = np.clip(rgb * gain, 0, 1)
        g0 = c.mean(2, keepdims=True)
        c = np.clip(g0 + (c - g0) * 1.35, 0, 1) * np.array([1.03, 1.0, .93])
        tr = nd.gaussian_filter((cov == TREE).astype("f4"), 1.)[..., None]
        lum = rgb.mean(2, keepdims=True) / max(1e-6, float(np.median(rgb.mean(2)[cov == TREE])) if (cov == TREE).any() else 1)
        tone = {"spring": (.175, .245, .070), "summer": (.085, .165, .045), "autumn": (.33, .20, .07), "winter": (.235, .205, .155)}[season]
        c = c * (1 - tr) + np.clip(lum, .55, 1.8) * np.array(tone) * tr
        gr = nd.gaussian_filter(np.isin(cov, (GRASS, FIELD)).astype("f4"), 1.)[..., None] * .55
        gt = {"spring": (.30, .36, .13), "summer": (.20, .33, .09), "autumn": (.52, .41, .17), "winter": (.42, .36, .25)}[season]
        c = c * (1 - gr) + np.clip(rgb.mean(2, keepdims=True) / .11, .6, 1.6) * np.array(gt) * gr
        return c

    def terrain(w, g, name="g", exag=1., hole=None, colors=None, season="spring", gain=2.7, grain=(9, .5, .05), rough=.95, snow=0., speck=.38):
        """땅 메시 + 사진. hole=(x0, x1, y0, y1) 자리는 비운다(가까운 땅을 따로 놓을 때). colors 로 사진 대신 다른 그림(선형 0~1)."""
        ny, nx = g.H.shape
        v = np.stack([np.tile(g.X, ny), np.repeat(g.Y, nx), g.H.ravel() * exag], -1) * w.M
        i = np.arange(ny * nx).reshape(ny, nx)
        f = np.stack([i[1:, :-1], i[1:, 1:], i[:-1, 1:], i[:-1, :-1]], -1)
        if hole:
            f = f[~((g.X[None, :-1] > hole[0]) & (g.X[None, 1:] < hole[1]) & (g.Y[1:, None] > hole[2]) & (g.Y[:-1, None] < hole[3]))]
        c = w.grade(g.rgb, g.cover, season, gain) if colors is None else colors
        if snow:
            k = snow * np.clip(.75 + .25 * noise(c.shape[:2], 2, 9), 0, 1)[..., None] * np.where((g.cover == TREE)[..., None], .45, 1.)
            c = c * (1 - k) + np.array([.80, .84, .90]) * k
        im = w.image("t_" + name, np.clip(c, 0, 1))
        m, nt = w.mat("g_" + name)
        L = nt.links.new
        p, mp, it = node(nt, "ShaderNodeNewGeometry"), node(nt, "ShaderNodeMapping"), node(nt, "ShaderNodeTexImage")
        ex, ey = (g.X[-1] - g.X[0] + g.dx) * w.M, (g.Y[0] - g.Y[-1] + g.dy) * w.M
        mp.inputs["Scale"].default_value = (1 / ex, 1 / ey, 0)
        mp.inputs["Location"].default_value = (-(g.X[0] - g.dx / 2) * w.M / ex, -(g.Y[-1] - g.dy / 2) * w.M / ey, 0)
        it.image, it.interpolation = im, "Cubic"
        L(p.outputs["Position"], mp.inputs["Vector"])
        L(mp.outputs[0], it.inputs[0])
        _, b = w.bump(nt, *grain)
        bs = node(nt, "ShaderNodeBsdfPrincipled", Roughness=rough)
        # 사진 한 점이 10미터라 가까이 가면 뭉개진다 → 풀과 흙 알갱이를 얹는다(멀면 저절로 안 보인다)
        d1, d2 = node(nt, "ShaderNodeTexNoise", Scale=grain[0] * 2.2, Detail=9., Roughness=.72), node(nt, "ShaderNodeMapRange")
        L(p.outputs["Position"], d1.inputs["Vector"])
        d2.inputs[1].default_value, d2.inputs[2].default_value, d2.inputs[3].default_value, d2.inputs[4].default_value = .30, .70, 1 - speck, 1 + speck
        L(d1.outputs[0], d2.inputs[0])
        d3 = node(nt, "ShaderNodeVectorMath", operation="SCALE")
        L(it.outputs[0], d3.inputs[0])
        L(d2.outputs[0], d3.inputs["Scale"])
        L(d3.outputs[0], bs.inputs["Base Color"])
        L(b.outputs[0], bs.inputs["Normal"])
        w.finish(m, bs.outputs[0])
        g.tex = im
        g.map = tuple(mp.inputs["Scale"].default_value), tuple(mp.inputs["Location"].default_value)
        o = w.mesh(name, v, f.reshape(-1, 4), m)
        o["ground"] = 1
        return o

    def country(w, name, exag=4., season="summer", thin=2, sea=True, snow=0., gain=2.7, bottom=1.):
        """지도 한 장(나라 크기). 높이는 exag 배로 세운다 — z 를 물을 때는 w.up(g, x, y)."""
        g = w.place(name)
        H = g.H
        cv = g.cover[g.cover.shape[0] // H.shape[0] // 2::g.cover.shape[0] // H.shape[0], g.cover.shape[0] // H.shape[0] // 2::g.cover.shape[0] // H.shape[0]]
        wet = nd.binary_opening((H <= 0) | (np.isin(cv, (0, WATER)) & (H < 3)), iterations=1)
        g.H = np.where(wet, np.minimum(H, -4.) * bottom, np.maximum(H, 2.))
        g.real = H
        if thin > 1:
            n = g.H.shape[0] // thin * thin
            g.H = g.H[:n, :n].reshape(n // thin, thin, n // thin, thin).mean((1, 3))
            g.X, g.Y = g.X[:n].reshape(-1, thin).mean(1), g.Y[:n].reshape(-1, thin).mean(1)
            g.dx, g.dy = g.dx * thin, g.dy * thin
        g.exag = exag
        w.terrain(g, "land", exag=exag, season=season, snow=snow, gain=gain, grain=(3, .35, .03), speck=.10)
        if sea:
            w.sea = w.water(0, "sea", size=6e6, wave=.10)
        return g

    def up(w, g, x, y, more=0.):
        return max(0., g.z(x, y)) * g.exag + more

    def spot(w, g, la, lo, more=0.):
        """지도 위 자리(미터) — 위도 · 경도로."""
        x, y = w.xy(la, lo)
        return x, y, w.up(g, x, y, more)

    def shade(w, az, size=4e6, z=2e5):
        """그림자 지붕 — 해가 뜨며 땅이 차례로 밝아지는 것. move(k미터): 해 쪽 끝에서 k 만큼 걷힌다."""
        a = math.radians(az)
        o = w.box((0, 0, z), (size, size, 100), w.paint("roofshade", (0, 0, 0)), rot=-a)
        o.visible_camera = o.visible_diffuse = o.visible_glossy = o.visible_transmission = False
        d = np.array([math.sin(a), math.cos(a)])

        def move(k, el):
            h = z / math.tan(math.radians(el))                      # 그림자가 땅에 떨어지는 자리만큼 당겨 놓는다
            c = d * (h - size / 2 - k)
            o.location = w.v((c[0], c[1], z))
        return move

    def town(w, near, far, season="spring", shrink=5, sea=None, **k):
        """동네 하나: 가까운 땅 + 먼 땅. sea 를 주면 그 높이 아래로 바다와 강 바닥을 파 준다(물판이 드러나게)."""
        n, f = w.place(near), w.place(far) if far else None
        for g, s in ((n, shrink), (f, 1)):
            if g is None:
                continue
            m = g.cover.shape[0] // g.H.shape[0]
            cv = g.cover[m // 2::m, m // 2::m]
            if s > 1:                                                  # 높이 자료에 섞인 건물 자국을 지운다(산은 그대로)
                low = nd.gaussian_filter(nd.minimum_filter(g.H, s), s * .6)
                tn = nd.gaussian_filter((cv == TOWN).astype("f4"), 3)
                g.H = g.H * (1 - tn) + low * tn
                g.H = nd.gaussian_filter(g.H, 1.)
            if sea is not None:
                wt = nd.binary_opening(np.isin(cv, (0, WATER)) & (g.H < sea + 12), iterations=1)
                d_, u_ = nd.distance_transform_edt(wt), nd.distance_transform_edt(~wt)
                g.H = np.where(wt, sea - .8 - np.minimum(d_, 12) * 1.2, np.maximum(g.H, sea + .5 + np.minimum(u_ * .5, 3)))
                g.H = nd.gaussian_filter(g.H, .7)
        w.terrain(n, "near", season=season, **k)
        if f is not None:
            f.H = f.H - 3
            w.terrain(f, "far", season=season, hole=(n.X[0] + 3 * f.dx, n.X[-1] - 3 * f.dx, n.Y[-1] + 3 * f.dy, n.Y[0] - 3 * f.dy), **{**k, "grain": (1.2, .5, .5)})
        return n, f

    # ── 나무 ──
    def _tree(w, k, mat, pine):
        r = np.random.default_rng(k)
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=1)
        o = bpy.context.object
        b0 = np.empty(len(o.data.vertices) * 3, "f4")
        o.data.vertices.foreach_get("co", b0)
        b0 = b0.reshape(-1, 3)
        f0 = np.empty(len(o.data.loops), "i4")
        o.data.loops.foreach_get("vertex_index", f0)
        bpy.data.objects.remove(o)
        if pine:
            parts = [((0, 0, .55 + .42 * j), (.62 - .125 * j, .62 - .125 * j, .40)) for j in range(5)]
        else:
            parts = [((0, 0, 1.05), (.72, .72, .66))] + [((math.cos(a) * .52 * r.uniform(.8, 1.15), math.sin(a) * .52 * r.uniform(.8, 1.15), r.uniform(.62, 1.35)), (r.uniform(.40, .58),) * 2 + (r.uniform(.36, .5),)) for a in np.arange(7) * .9 + r.uniform(0, 6)]
        V, F, n = [], [], 0
        for c, s in parts:
            q = np.zeros(len(b0))
            for fr, am in ((4, .10), (9, .085), (17, .07)):
                for _ in range(4):
                    q += np.sin(b0 @ r.normal(size=3) * fr + r.uniform(0, 6)) * am * .55
            V.append(b0 * (1 + q)[:, None] * np.array(s) + np.array(c))
            F.append(f0 + n)
            n += len(b0)
        return np.concatenate(V), np.concatenate(F).reshape(-1, 3)

    def trees(w, g, box, step=7., keep=.9, size=5.5, where=(TREE,), pines=.2, tint=1.25, color=None, extra=None):
        """box=(x0, x1, y0, y1) 안의 숲에 진짜 나무를 심는다. step 간격(미터) · size 나무 반지름쯤(미터). extra(x, y)→참 이면 거기도 심는다."""
        m, nt = w.mat("leaf")
        L = nt.links.new
        oi, hs, mr = node(nt, "ShaderNodeObjectInfo"), node(nt, "ShaderNodeHueSaturation"), node(nt, "ShaderNodeMapRange")
        mr.inputs[3].default_value, mr.inputs[4].default_value = .62 * tint, 1.5 * tint
        L(oi.outputs["Random"], mr.inputs[0])
        L(mr.outputs[0], hs.inputs["Value"])
        wn, hh = node(nt, "ShaderNodeTexWhiteNoise", noise_dimensions="1D"), node(nt, "ShaderNodeMapRange")
        hh.inputs[3].default_value, hh.inputs[4].default_value = .475, .515
        L(oi.outputs["Random"], wn.inputs["W"])
        L(wn.outputs["Value"], hh.inputs[0])
        L(hh.outputs[0], hs.inputs["Hue"])
        if color:
            hs.inputs["Color"].default_value = (*color, 1)
        else:
            p, mp, it = node(nt, "ShaderNodeNewGeometry"), node(nt, "ShaderNodeMapping"), node(nt, "ShaderNodeTexImage")
            mp.inputs["Scale"].default_value, mp.inputs["Location"].default_value = g.map
            it.image = g.tex
            L(p.outputs["Position"], mp.inputs["Vector"])
            L(mp.outputs[0], it.inputs[0])
            L(it.outputs[0], hs.inputs["Color"])
        bs = node(nt, "ShaderNodeBsdfPrincipled", Roughness=.8)
        L(hs.outputs[0], bs.inputs["Base Color"])
        w.finish(m, bs.outputs[0])
        a, b = np.meshgrid(np.arange(box[0], box[1], step), np.arange(box[2], box[3], step))
        x = a.ravel() + w.rng.uniform(-.5, .5, a.size) * step
        y = b.ravel() + w.rng.uniform(-.5, .5, a.size) * step
        ok = np.isin(g.cov(x, y), where)
        if extra:
            ok |= extra(x, y)
        ok &= w.rng.random(x.size) < keep
        x, y = x[ok], y[ok]
        w.scatter("tree", np.stack([x, y, g.z(x, y)], -1), [w._tree(k, m, w.rng.random() < pines) for k in range(10)], size, m)
        return len(x)

    def scatter(w, name, pts, shapes, size, mat, flat=False):
        """점마다 같은 모양을 하나씩(메모리를 안 먹는다). shapes=[(점, 면), …], size 미터."""
        which = w.rng.integers(0, len(shapes), len(pts))
        for k, (v, f) in enumerate(shapes):
            q = pts[which == k]
            if not len(q):
                continue
            me = bpy.data.meshes.new(f"{name}_p{k}")
            me.vertices.add(len(q))
            me.vertices.foreach_set("co", (q * w.M).astype("f4").ravel())
            me.update()
            h = bpy.data.objects.new(f"{name}_p{k}", me)
            w.sc.collection.objects.link(h)
            h.instance_type, h.show_instancer_for_render = "VERTS", False
            o = w.mesh(f"{name}{k}", np.asarray(v) * size * w.rng.uniform(.8, 1.2) * w.M, f, mat, flat)
            o.parent = h

    # ── 물 ──
    def water(w, level=0., kind="sea", size=60000., at=(0, 0), wave=1.):
        """물판. 높이는 돌려받은 것의 level(미터)로 바꾼다: w.set_water(o, 12)."""
        a, b, rough = {"sea": ((.006, .045, .075), (.015, .085, .11), .08), "river": ((.018, .060, .055), (.035, .085, .065), .08),
                       "mud": ((.075, .082, .045), (.19, .15, .08), .10), "deep": ((.004, .028, .070), (.008, .050, .10), .10), "night": ((.002, .006, .014), (.004, .010, .02), .06)}[kind]
        s = size * w.M / 2
        c = (at[0] * w.M, at[1] * w.M)
        o = w.mesh("water", [(c[0] - s, c[1] - s, 0), (c[0] + s, c[1] - s, 0), (c[0] + s, c[1] + s, 0), (c[0] - s, c[1] + s, 0)], [(0, 1, 2, 3)])
        m, nt = w.mat("water")
        L = nt.links.new
        pg, pp = node(nt, "ShaderNodeNewGeometry"), node(nt, "ShaderNodeMapping")
        L(pg.outputs["Position"], pp.inputs["Vector"])
        o_flow = pp.inputs["Location"]
        prev = None
        for sc, st, ds, det in ((3.2, .55, .10, 3.), (14, .50, .028, 4.), (60, .35, .006, 4.)):
            n = node(nt, "ShaderNodeTexNoise", Scale=sc, Detail=det)
            L(pp.outputs[0], n.inputs["Vector"])
            q = node(nt, "ShaderNodeBump", Strength=st * wave, Distance=ds)
            L(n.outputs[0], q.inputs["Height"])
            if prev:
                L(prev.outputs[0], q.inputs["Normal"])
            prev = q
        n = node(nt, "ShaderNodeTexNoise", Scale=.5, Detail=6., Distortion=1.2)
        L(pp.outputs[0], n.inputs["Vector"])
        rp = node(nt, "ShaderNodeValToRGB")
        e = rp.color_ramp.elements
        e[0].position, e[0].color, e[1].position, e[1].color = .35, (*a, 1), .68, (*b, 1)
        L(n.outputs[0], rp.inputs[0])
        bs = node(nt, "ShaderNodeBsdfPrincipled", Roughness=rough, IOR=1.33)
        L(rp.outputs[0], bs.inputs["Base Color"])
        L(prev.outputs[0], bs.inputs["Normal"])
        w.finish(m, bs.outputs[0])
        o.data.materials.append(m)
        w.set_water(o, level)
        w.every(lambda t: setattr(o_flow, "default_value", (.05 * t * wave, .025 * t * wave, .06 * t * wave)))
        return o

    def set_water(w, o, level):
        o.location.z = level * w.M

    # ── 땅이 솟거나 꺼지기 ──
    def morph(w, o, g, H0):
        """땅 메시 o 를 다른 높이 H0 에서 지금 높이로 바꿀 수 있게 한다. w.set_morph(o, 0) = H0, 1 = 지금."""
        o.shape_key_add(name="Basis")
        k = o.shape_key_add(name="old")
        n = len(o.data.vertices)
        v = np.empty(n * 3, "f4")
        o.data.vertices.foreach_get("co", v)
        v[2::3] = np.asarray(H0, "f4").ravel() * w.M
        k.data.foreach_set("co", v)
        k.value = 1.

    def set_morph(w, o, k):
        o.data.shape_keys.key_blocks["old"].value = 1 - k

    # ── 길과 불빛 ──
    def roads(w, g, name, kinds=("motorway", "trunk", "primary", "secondary", "tertiary"), box=None):
        """받아 둔 길을 미터 좌표 줄로. [(갈래, 점들(높이 포함)), …]"""
        with open(os.path.join(os.environ.get("REAL_GEO", "geo"), name + ".json"), encoding="utf-8") as f:
            A = json.load(f)
        out = []
        for c, q in A:
            if c not in kinds or len(q) < 2:
                continue
            p = np.array([w.xy(la, lo) for lo, la in q])
            n = max(2, int(np.hypot(*np.diff(p, axis=0).T).sum() / 12))
            s = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]
            t = np.linspace(0, s[-1], n)
            p = np.stack([np.interp(t, s, p[:, 0]), np.interp(t, s, p[:, 1])], -1)
            ok = (p[:, 0] > g.X[0]) & (p[:, 0] < g.X[-1]) & (p[:, 1] > g.Y[-1]) & (p[:, 1] < g.Y[0])
            if box:
                ok &= (p[:, 0] > box[0]) & (p[:, 0] < box[1]) & (p[:, 1] > box[2]) & (p[:, 1] < box[3])
            if ok.sum() > 1:
                p = p[ok]
                out.append((c, np.column_stack([p, g.z(p[:, 0], p[:, 1])])))
        return out

    def streets(w, g, name, lit=0., wide=None):
        """받아 둔 찻길을 깐다. lit 이 있으면 밤길에 자동차 불빛이 흐른다(1 이면 촘촘)."""
        W = wide or {"motorway": 24, "trunk": 26, "primary": 24, "secondary": 17, "tertiary": 11}
        A = [(c, p) for c, p in w.roads(g, name) if c in W]
        asp = w.paint("asphalt", (.075, .076, .080) if not w.night else (.055, .056, .062), .55, bump=(60, .3, .01))
        for c in W:
            q = [p for k, p in A if k == c]
            if q:
                w.strip(q, W[c], asp, .6, "road_" + c)
        if lit:
            H, L_ = [], []
            for c, p in A:
                s = np.hypot(*np.diff(p[:, :2], axis=0).T).sum()
                for _ in range(int(s / 26 * lit)):
                    k = w.rng.random() * (len(p) - 1.01)
                    i = int(k)
                    a, b = p[i], p[i + 1]
                    d = (b - a)[:2] / (np.hypot(*(b - a)[:2]) + 1e-6)
                    s_ = 1 if w.rng.random() < .5 else -1
                    o = w.rng.uniform(.10, .40) * W[c]
                    q = a + (b - a) * (k - i)
                    (H if s_ > 0 else L_).append((q[0] - d[1] * o * s_, q[1] + d[0] * o * s_, q[2] + 1.6))
            if H:
                w.dots(np.array(H), 1.0, w.light("carw", (1, .90, .70), 9), "carw")
                w.dots(np.array(L_), .9, w.light("carr", (1, .07, .03), 7), "carr")
        return A

    def strip(w, P, wide, mat, lift=.4, name="road"):
        """땅에 붙은 띠(찻길). P 는 점들(미터)의 목록이거나 한 줄."""
        V, F, n = [], [], 0
        for p in ([P] if isinstance(P, np.ndarray) else P):
            d = np.gradient(p[:, :2], axis=0)
            d /= np.linalg.norm(d, axis=1, keepdims=True) + 1e-9
            s = np.stack([-d[:, 1], d[:, 0]], -1) * wide / 2
            V.append(np.concatenate([np.column_stack([p[:, :2] + s, p[:, 2] + lift]), np.column_stack([p[:, :2] - s, p[:, 2] + lift])]))
            i = np.arange(len(p) - 1) + n
            F.append(np.stack([i, i + len(p), i + len(p) + 1, i + 1], -1))
            n += 2 * len(p)
        return w.mesh(name, np.concatenate(V) * w.M, np.concatenate(F), mat, True)

    def dots(w, pts, r, mat, name="dot"):
        """작은 불빛 여러 개(가로등 · 배 불빛). 움직이려면 w.set_dots(o, 점들)."""
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=r * w.M)
        b = bpy.context.object
        b.data.materials.append(mat)
        me = bpy.data.meshes.new(name)
        me.vertices.add(len(pts))
        me.vertices.foreach_set("co", (np.asarray(pts) * w.M).astype("f4").ravel())
        me.update()
        h = bpy.data.objects.new(name, me)
        w.sc.collection.objects.link(h)
        h.instance_type, h.show_instancer_for_render = "VERTS", False
        b.parent, b.location = h, (0, 0, 0)
        return h

    def set_dots(w, o, pts):
        o.data.vertices.foreach_set("co", (np.asarray(pts) * w.M).astype("f4").ravel())
        o.data.update()

    # ── 구름 덩이 ──
    def puff(w, p, size, name="cloud", dense=1., seed=1, flat=.45, blobs=16, glow=0.):
        """뭉게구름 하나(진짜 부피). size=(가로, 세로, 높이) 미터. 짙기는 w.vals[이름] 으로 바꾼다. 꼴은 한 번만 구워 두고 쓴다(장마다 다시 셈하면 한 장에 1분이 간다)."""
        ng = bpy.data.node_groups.new(name, "GeometryNodeTree")
        ng.interface.new_socket("Geometry", in_out="OUTPUT", socket_type="NodeSocketGeometry")
        L = ng.links.new
        r = np.random.default_rng(seed)
        pos = node(ng, "GeometryNodeInputPosition").outputs[0]
        d = None
        for k in range(blobs):                                   # 둥근 덩이들을 겹쳐서 꼴을 잡는다
            a, q = r.uniform(0, 6.28), r.uniform(0, .62) ** .8
            c = (math.cos(a) * q, math.sin(a) * q, -flat + r.uniform(0, .75) * (1 - q))
            ra = r.uniform(.24, .40) * (1.12 - q * .55)
            vs = node(ng, "ShaderNodeVectorMath", operation="DISTANCE")
            L(pos, vs.inputs[0])
            vs.inputs[1].default_value = c
            mr = node(ng, "ShaderNodeMapRange")
            mr.inputs[1].default_value, mr.inputs[2].default_value, mr.inputs[3].default_value, mr.inputs[4].default_value = 0, ra, 1, 0
            L(vs.outputs["Value"], mr.inputs[0])
            if d is None:
                d = mr.outputs[0]
            else:
                mx = node(ng, "ShaderNodeMath", operation="SMOOTH_MAX")
                mx.inputs[2].default_value = .12
                L(d, mx.inputs[0])
                L(mr.outputs[0], mx.inputs[1])
                d = mx.outputs[0]
        n = node(ng, "ShaderNodeTexNoise", Scale=3.4, Detail=7., Roughness=.62)
        L(pos, n.inputs["Vector"])
        s1, a1, m0, nr = (node(ng, "ShaderNodeMath", operation=x) for x in ("SUBTRACT", "MULTIPLY_ADD", "MULTIPLY", "MULTIPLY"))
        s1.inputs[1].default_value, a1.inputs[1].default_value, nr.inputs[1].default_value, nr.use_clamp = .5, 1.15, 5., True
        L(n.outputs[0], s1.inputs[0])
        L(s1.outputs[0], a1.inputs[0])
        L(d, a1.inputs[2])
        mr = node(ng, "ShaderNodeMapRange")
        mr.inputs[1].default_value, mr.inputs[2].default_value = .16, .34
        L(a1.outputs[0], mr.inputs[0])
        L(d, nr.inputs[0])                                       # 덩이에서 떨어진 부스러기 구름은 지운다
        L(nr.outputs[0], m0.inputs[0])
        L(mr.outputs[0], m0.inputs[1])
        vc = node(ng, "GeometryNodeVolumeCube")
        L(m0.outputs[0], vc.inputs["Density"])
        big = max(size)
        for a, z in zip("XYZ", size):
            vc.inputs["Resolution " + a].default_value = max(32, round(170 * z / big))
        m, nt = w.mat(name)
        at, m1, v = node(nt, "ShaderNodeAttribute"), node(nt, "ShaderNodeMath", operation="MULTIPLY"), node(nt, "ShaderNodeVolumePrincipled", Anisotropy=.35)
        at.attribute_name = "density"
        c1 = node(nt, "ShaderNodeMath", operation="MULTIPLY")
        c1.inputs[1].default_value = 6. / max(size[0] * w.M, 1e-6) * 3.2
        nt.links.new(at.outputs["Fac"], c1.inputs[0])
        nt.links.new(c1.outputs[0], m1.inputs[0])
        m1.inputs[1].default_value = dense
        v.inputs["Color"].default_value = (.96, .97, 1, 1)
        nt.links.new(m1.outputs[0], v.inputs["Density"])
        if glow:                                                 # 밑이 잿빛으로 죽지 않게 살짝 스스로 밝힌다
            ge = node(nt, "ShaderNodeMath", operation="MULTIPLY")
            ge.inputs[1].default_value = glow
            nt.links.new(m1.outputs[0], ge.inputs[0])
            v.inputs["Emission Color"].default_value = (.93, .96, 1, 1)
            nt.links.new(ge.outputs[0], v.inputs["Emission Strength"])
        nt.links.new(v.outputs[0], node(nt, "ShaderNodeOutputMaterial").inputs["Volume"])
        sm, go = node(ng, "GeometryNodeSetMaterial"), node(ng, "NodeGroupOutput")
        sm.inputs["Material"].default_value = m
        L(vc.outputs[0], sm.inputs[0])
        L(sm.outputs[0], go.inputs[0])
        o = w.mesh(name, [(0, 0, 0), (0, 0, .01), (0, .01, 0)], [(0, 1, 2)])      # 모디파이어가 구름으로 바꿔 놓는다
        o.modifiers.new("cloud", "NODES").node_group = ng
        o.location, o.scale = w.v(p), tuple(s / 2 * w.M for s in size)
        w.vals[name] = m1.inputs[1]
        w.sc.cycles.volume_step_rate, w.sc.cycles.volume_bounces = 2., 4
        return o

    # ── 건물 ──
    def _facade(w, name, px, py, fr, frame, glass, rough, metal, lit=0.):
        """유리창 칸을 낸 벽. lit 은 불 켜진 창의 몫(밤) — w.vals['<이름>.lit'] 로 바꾼다(0~1)."""
        m, nt = w.mat(name)
        L = nt.links.new
        uv, s = node(nt, "ShaderNodeUVMap"), node(nt, "ShaderNodeSeparateXYZ")
        L(uv.outputs[0], s.inputs[0])
        ms, cell = [], []
        for ax, per, (a, b) in (("X", px, fr[0]), ("Y", py, fr[1])):
            d, fl, fc, g1, g2, mu = (node(nt, "ShaderNodeMath", operation=x) for x in ("DIVIDE", "FLOOR", "FRACT", "GREATER_THAN", "LESS_THAN", "MULTIPLY"))
            d.inputs[1].default_value, g1.inputs[1].default_value, g2.inputs[1].default_value = per, a, b
            L(s.outputs[ax], d.inputs[0])
            L(d.outputs[0], fl.inputs[0])
            L(d.outputs[0], fc.inputs[0])
            L(fc.outputs[0], g1.inputs[0])
            L(fc.outputs[0], g2.inputs[0])
            L(g1.outputs[0], mu.inputs[0])
            L(g2.outputs[0], mu.inputs[1])
            cell.append(fl)
            ms.append(mu)
        k, cb, wn, mr = node(nt, "ShaderNodeMath", operation="MULTIPLY"), node(nt, "ShaderNodeCombineXYZ"), node(nt, "ShaderNodeTexWhiteNoise"), node(nt, "ShaderNodeMapRange")
        L(ms[0].outputs[0], k.inputs[0])
        L(ms[1].outputs[0], k.inputs[1])
        L(cell[0].outputs[0], cb.inputs[0])
        L(cell[1].outputs[0], cb.inputs[1])
        vc = node(nt, "ShaderNodeVertexColor", layer_name="c")
        L(vc.outputs[0], cb.inputs[2])                               # 건물마다 다르게
        L(cb.outputs[0], wn.inputs["Vector"])
        mr.inputs[3].default_value, mr.inputs[4].default_value = .7, 1.3
        L(wn.outputs["Value"], mr.inputs[0])
        gl, mx, bs = node(nt, "ShaderNodeVectorMath", operation="SCALE"), node(nt, "ShaderNodeMixRGB"), node(nt, "ShaderNodeBsdfPrincipled")
        L(mr.outputs[0], gl.inputs["Scale"])
        if glass is None:
            L(vc.outputs[0], gl.inputs[0])
        else:
            gl.inputs[0].default_value = glass
        L(k.outputs[0], mx.inputs[0])
        if frame is None:
            L(vc.outputs[0], mx.inputs[1])
        else:
            mx.inputs[1].default_value = (*frame, 1)
        L(gl.outputs[0], mx.inputs[2])
        L(mx.outputs[0], bs.inputs["Base Color"])
        r, mt = node(nt, "ShaderNodeMapRange"), node(nt, "ShaderNodeMath", operation="MULTIPLY")
        r.inputs[3].default_value, r.inputs[4].default_value, mt.inputs[1].default_value = .75, rough, metal
        L(k.outputs[0], r.inputs[0])
        L(r.outputs[0], bs.inputs["Roughness"])
        L(k.outputs[0], mt.inputs[0])
        L(mt.outputs[0], bs.inputs["Metallic"])
        if lit or w.night:
            lt, a1, a2, rc = node(nt, "ShaderNodeMath", operation="LESS_THAN"), node(nt, "ShaderNodeMath", operation="MULTIPLY"), node(nt, "ShaderNodeMath", operation="MULTIPLY"), node(nt, "ShaderNodeValToRGB")
            lt.inputs[1].default_value = lit
            w.vals[name + ".lit"] = lt.inputs[1]
            L(wn.outputs["Value"], lt.inputs[0])
            L(lt.outputs[0], a1.inputs[0])
            L(k.outputs[0], a1.inputs[1])
            a2.inputs[1].default_value = 5.5
            L(a1.outputs[0], a2.inputs[0])
            q = rc.color_ramp.elements
            q[0].color, q[1].color = (1., .62, .26, 1), (1., .86, .62, 1)
            L(wn.outputs["Color"], rc.inputs[0])
            L(rc.outputs[0], bs.inputs["Emission Color"])
            L(a2.outputs[0], bs.inputs["Emission Strength"])
        return w.finish(m, bs.outputs[0])

    def buildings(w, g, name, box=None, only=None, special=None, lit=.0, tall=1., old=False, skip=()):
        """진짜 건물 모양과 높이. special(이름, 점, 바닥, 높이)→참 이면 건너뛴다(직접 만들 건물). lit 밤에 불 켜진 창의 몫. old=True 면 높은 건물을 낮춘다(옛날).
        돌려주는 것: {이름: (x, y, 꼭대기 높이)}"""
        from shapely.geometry import Polygon
        with open(os.path.join(os.environ.get("REAL_GEO", "geo"), name + ".json"), encoding="utf-8") as f:
            A = json.load(f)
        R = np.random.default_rng(7)
        V, LP, ST, UV, MI, CO, TOP, nl = [], [], [], [], [], [], {}, 0
        WALL = [(.62, .58, .52), (.70, .67, .62), (.55, .52, .48), (.48, .33, .25), (.60, .42, .32), (.66, .63, .60), (.42, .42, .43)]
        ROOF = [(.13, .30, .20), (.15, .33, .24), (.40, .39, .37), (.48, .46, .43), (.30, .30, .30), (.16, .31, .22)]
        GLASS = [(.10, .17, .22), (.07, .12, .17), (.16, .22, .25), (.12, .14, .16)]

        def prism(P, z0, z1, mi, wc, rc):
            nonlocal nl
            k, a = len(P), len(V)
            seg = np.r_[0, np.cumsum(np.hypot(*(np.roll(P, -1, 0) - P).T))]
            for z in (z0, z1):
                V.extend((x * w.M, y * w.M, z * w.M) for x, y in P)
            for i in range(k):
                q = (i + 1) % k
                ST.append(nl)
                LP.extend((a + i, a + q, a + k + q, a + k + i))
                UV.extend((seg[i], z0, seg[i + 1], z0, seg[i + 1], z1, seg[i], z1))
                CO.extend([(*wc, 1)] * 4)
                MI.append(mi)
                nl += 4
            ST.append(nl)
            LP.extend(range(a + k, a + 2 * k))
            UV.extend([0, 0] * k)
            CO.extend([(*rc, 1)] * k)
            MI.append(2)
            nl += k
        for nm, h, fl, ring in A:
            P = np.array([w.xy(la, lo) for lo, la in ring[:-1]])
            if len(P) < 3 or (nm and nm in skip):
                continue
            pg = Polygon(P)
            c = P.mean(0)
            if pg.area < 25 or (box and not (box[0] < c[0] < box[1] and box[2] < c[1] < box[3])) or not (g.X[0] < c[0] < g.X[-1] and g.Y[-1] < c[1] < g.Y[0]):
                continue
            if not pg.exterior.is_ccw:
                P = P[::-1]
            ar = pg.area
            apt = bool(nm and nm.endswith("동") and nm[:-1].isdigit())
            if not h:
                h = fl * 3.2 if fl else (R.uniform(38, 50) if apt else R.uniform(6, 13) if ar < 350 else R.uniform(12, 24) if ar < 1500 else R.uniform(10, 20))
            h *= tall
            if old:
                h = min(h, 9 + 16 * R.random() ** 2)
            z = float(np.min(g.z(P[:, 0], P[:, 1])))
            wc, rc = WALL[R.integers(7)], ROOF[R.integers(6)]
            if only and not only(nm, c, h):
                continue
            if nm:
                TOP[nm] = (float(c[0]), float(c[1]), z + h)
            if special and special(nm, P, z, h):
                continue
            jit = R.uniform(-.03, .03, 3)
            if h > 70 and not apt and (R.random() < .8 or h > 150):
                prism(P, z - 2, z + h, 0, np.clip(np.array(GLASS[R.integers(4)]) + jit * .5, .02, 1), (.33, .33, .33))
            else:
                b = [(.62, .58, .51), (.58, .56, .53), (.66, .61, .52), (.55, .50, .44)][R.integers(4)] if apt or h > 30 else wc
                prism(P, z - 2, z + h, 1, np.clip(np.array(b) + jit, .02, 1), rc if h < 40 else (.45, .44, .42))
            if h > 45 and ar > 250:
                prism(c + (P - c) * .38, z + h, z + h + 5.5, 1, (.55, .54, .52), (.4, .4, .4))
        me = bpy.data.meshes.new("town")
        me.vertices.add(len(V))
        me.vertices.foreach_set("co", np.array(V, "f4").ravel())
        me.loops.add(nl)
        me.loops.foreach_set("vertex_index", np.array(LP, "i4"))
        me.polygons.add(len(ST))
        me.polygons.foreach_set("loop_start", np.array(ST, "i4"))
        me.polygons.foreach_set("material_index", np.array(MI, "i4"))
        me.polygons.foreach_set("use_smooth", np.zeros(len(ST), bool))
        me.update(calc_edges=True)
        me.uv_layers.new(name="uv").data.foreach_set("uv", np.array(UV, "f4"))
        me.color_attributes.new("c", "FLOAT_COLOR", "CORNER").data.foreach_set("color", np.array(CO, "f4").ravel())
        me.materials.append(w._facade("glass", 1.6, 3.9, ((.05, .95), (.10, .97)), (.20, .22, .24), None, .07, .55, lit))
        me.materials.append(w._facade("wall", 3.4, 3.0, ((.18, .82), (.30, .82)), None, (.055, .07, .085), .15, .1, lit))
        m, nt = w.mat("roof")
        vc = node(nt, "ShaderNodeVertexColor", layer_name="c")
        _, b = w.bump(nt, 40, .4, .02)
        bs = node(nt, "ShaderNodeBsdfPrincipled", Roughness=.9)
        nt.links.new(vc.outputs[0], bs.inputs["Base Color"])
        nt.links.new(b.outputs[0], bs.inputs["Normal"])
        me.materials.append(w.finish(m, bs.outputs[0]))
        o = bpy.data.objects.new("town", me)
        w.sc.collection.objects.link(o)
        w.tops = TOP
        return TOP

    # ── 소품 ──
    def box(w, p, size, mat, rot=0., name="box", parent=None, bevel=0.):
        """p 는 바닥 가운데(미터), size=(가로, 세로, 높이)."""
        a, b, c = (s * w.M / 2 for s in size)
        o = w.mesh(name, [(x, y, z + c) for x in (-a, a) for y in (-b, b) for z in (-c, c)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], mat, True)
        o.location, o.rotation_euler.z = w.v(p), rot
        if bevel:
            q = o.modifiers.new("b", "BEVEL")
            q.width, q.segments = bevel * w.M, 3
        if parent:
            o.parent = parent
        return o

    def _once(w, key, make):
        """같은 모양은 한 번만 만들고 나눠 쓴다(소품이 수천 개여도 빨리 지어진다)."""
        if key not in w.shapes:
            v, f, mat, flat = make()
            o = w.mesh("s", v, f, mat, flat, link=False)
            w.shapes[key] = o.data
            bpy.data.objects.remove(o)
        return w.shapes[key]

    def _put(w, me, name, p, rot, parent, scale):
        o = bpy.data.objects.new(name, me)
        w.sc.collection.objects.link(o)
        o.location, o.rotation_euler, o.scale = w.v(p), rot, scale
        if parent:
            o.parent = parent
        return o

    def ball(w, p, r, mat, name="ball", parent=None, scale=(1, 1, 1)):
        def make(n=40, m=20):
            t, h = np.linspace(0, 2 * np.pi, n, endpoint=False), np.linspace(0, np.pi, m + 1)[1:-1]
            v = [(0, 0, r * w.M)] + [(r * w.M * math.sin(a) * math.cos(b), r * w.M * math.sin(a) * math.sin(b), r * w.M * math.cos(a)) for a in h for b in t] + [(0, 0, -r * w.M)]
            k = len(v) - 1
            f = [(0, 1 + j, 1 + (j + 1) % n) for j in range(n)] + [(k, k - n + (j + 1) % n, k - n + j) for j in range(n)]
            for i in range(m - 2):
                for j in range(n):
                    a, b, c, d = 1 + i * n + j, 1 + i * n + (j + 1) % n, 1 + (i + 1) * n + (j + 1) % n, 1 + (i + 1) * n + j
                    f += [(a, d, c), (a, c, b)]
            return v, f, mat, False
        return w._put(w._once(("ball", round(r, 5), mat.name), make), name, p, (0, 0, 0), parent, scale)

    def tube(w, p, r, h, mat, r2=None, name="tube", parent=None, sides=40, rot=(0, 0, 0)):
        """원기둥 · 원뿔. p 는 바닥 가운데."""
        r2 = r if r2 is None else r2

        def make():
            a = np.linspace(0, 2 * np.pi, sides, endpoint=False)
            v = np.concatenate([np.stack([np.cos(a) * q, np.sin(a) * q, a * 0 + z], -1) for q, z in ((r, 0), (r2, h), (r, 0), (r2, h))] + [np.array([(0, 0, 0), (0, 0, h)])]) * w.M
            i = np.arange(sides)
            j = (i + 1) % sides
            f = np.concatenate([np.stack([i, j, j + sides], -1), np.stack([i, j + sides, i + sides], -1), np.stack([j + 2 * sides, i + 2 * sides, i * 0 + 4 * sides], -1), np.stack([i + 3 * sides, j + 3 * sides, i * 0 + 4 * sides + 1], -1)])
            return v, f, mat, False
        return w._put(w._once(("tube", round(r, 5), round(r2, 5), round(h, 5), sides, mat.name), make), name, p, rot, parent, (1, 1, 1))

    def line(w, pts, r, mat, name="line"):
        """점을 잇는 굵은 줄. 돌려받은 것에 w.draw(o, 0~1) 하면 그만큼만 그려진다."""
        cu = bpy.data.curves.new(name, "CURVE")
        cu.dimensions, cu.bevel_depth, cu.bevel_resolution, cu.use_fill_caps = "3D", r * w.M, 3, True
        s = cu.splines.new("POLY")
        s.points.add(len(pts) - 1)
        s.points.foreach_set("co", np.array([(*w.v(p), 1) for p in pts], "f4").ravel())
        o = bpy.data.objects.new(name, cu)
        w.sc.collection.objects.link(o)
        cu.materials.append(mat)
        return o

    @staticmethod
    def draw(o, k, start=0.):
        o.data.bevel_factor_start, o.data.bevel_factor_end = max(0., start), min(1., max(1e-4, k))
        o.hide_render = k <= start + 1e-4

    def ring(w, p, r, thick, mat, name="ring", sides=160):
        """납작한 고리(소리 물결 · 자리 표시)."""
        a = np.linspace(0, 2 * np.pi, sides, endpoint=False)
        c, s = np.cos(a), np.sin(a)
        v = np.concatenate([np.stack([c * q, s * q, c * 0], -1) for q in (1, 1 + thick)])
        i = np.arange(sides)
        o = w.mesh(name, v, np.stack([i, (i + 1) % sides, (i + 1) % sides + sides, i + sides], -1), mat, True)
        o.location, o.scale = w.v(p), (r * w.M,) * 2 + (1,)
        return o

    def group(w, p=(0, 0, 0), name="group"):
        """여러 소품을 한 덩어리로 움직일 때 부모로 쓴다."""
        o = bpy.data.objects.new(name, None)
        w.sc.collection.objects.link(o)
        o.location = w.v(p)
        return o

    def move(w, o, p, face=None):
        """p 로 옮기고, face(미터 좌표)를 바라보게 돌린다(+y 가 앞)."""
        o.location = w.v(p)
        if face is not None:
            d = Vector((face[0] - p[0], face[1] - p[1], face[2] - p[2]))
            if d.length > 1e-6:
                o.rotation_euler = d.to_track_quat("Y", "Z").to_euler()

    # ── 움직임 ──
    def camera(w, t0, t1, a, b, lens=27, lens2=None, ease=.35):
        """t0~t1초 동안 a=(자리, 보는 곳)에서 b 로. 이어서 여러 번 부르면 차례로 이어진다."""
        w._cam.append((t0, t1, a, b, lens, lens2 or lens, ease))

    def every(w, f):
        """f(t) — 장마다 부른다(t 는 이 장면이 시작하고 몇 초)."""
        w._every.append(f)

    def pin(w, name, p):
        """이름표 자리. p 는 (x, y, z) 나 t 를 받아 그걸 돌려주는 함수(None 이면 숨긴다)."""
        w.pins[name] = p

    def pose(w, t):
        for f in w._every:
            f(t)
        seg = [c for c in w._cam if c[0] <= t] or w._cam[:1]
        t0, t1, a, b, l0, l1, ea = seg[-1]
        k = min(1., max(0., (t - t0) / max(1e-6, t1 - t0)))
        e = smooth(k) * ea + k * (1 - ea)
        p, q = w.v(mix(a[0], b[0], e)), w.v(mix(a[1], b[1], e))
        w.co.location = p
        w.co.rotation_euler = (q - p).to_track_quat("-Z", "Y").to_euler()
        w.cd.lens = l0 + (l1 - l0) * e
        bpy.context.view_layer.update()
        out = {}
        for n, p in w.pins.items():
            p = p(t) if callable(p) else p
            if p is None:
                continue
            u = world_to_camera_view(w.sc, w.co, w.v(p))
            if u.z > 0:
                out[n] = [round(u.x, 5), round(1 - u.y, 5)]
        return out

    def ready(w, W, H, spp, bounces=5):
        lit = {m.name for k, m in w.mats.items() if isinstance(k, tuple) and k[0] in ("light", "halo", "soft")}
        for o in w.sc.objects:                                    # 빛줄기 · 소리 물결 · 김은 그림자를 안 드리운다(지도에 까만 줄이 생겼다)
            if o.type in ("MESH", "CURVE") and o.data.materials and all(m and m.name in lit for m in o.data.materials):
                o.visible_shadow = False
        r, cy, vs = w.sc.render, w.sc.cycles, w.sc.view_settings
        r.engine, r.resolution_x, r.resolution_y, r.resolution_percentage = "CYCLES", W, H, 100
        r.use_persistent_data, r.image_settings.file_format, r.image_settings.quality = True, "JPEG", 96
        cy.device, cy.samples, cy.use_adaptive_sampling, cy.adaptive_threshold = "CPU", spp, True, .05
        cy.use_denoising, cy.denoiser, cy.max_bounces, cy.diffuse_bounces, cy.glossy_bounces, cy.transparent_max_bounces = True, "OPENIMAGEDENOISE", bounces, 2, 3, 64      # 비치는 겹이 이보다 많으면 까맣게 뭉친다(김 · 연기)
        cy.sample_clamp_indirect = 6.
        vs.view_transform, vs.look, vs.exposure = "Khronos PBR Neutral", "None", w.exposure


def view(p, dist, az, el, drop=.08):
    """p 를 보는 카메라 (자리, 보는 곳). 카메라는 p 에서 az 방위(0 북 · 90 동 · 180 남) 쪽으로 dist 미터 물러나 el 도 높이에 선다. p 는 자막 위 가운데쯤 온다."""
    a, e = math.radians(az), math.radians(el)
    return (p[0] + dist * math.sin(a) * math.cos(e), p[1] + dist * math.cos(a) * math.cos(e), p[2] + dist * math.sin(e)), (p[0], p[1], p[2] - dist * drop)


def bezier(a, b, lift, n=60):
    """두 점을 잇는 둥근 다리(미터). lift 는 가운데가 솟는 높이."""
    k = np.linspace(0, 1, n)[:, None]
    a, b = np.asarray(a, "f8"), np.asarray(b, "f8")
    p = a * (1 - k) + b * k
    p[:, 2] += lift * 4 * (k * (1 - k))[:, 0]
    return p


def along(pts, k):
    """꺾은 줄 위의 자리(0~1)."""
    pts = np.asarray(pts, "f8")
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))]
    q = min(1., max(0., k)) * s[-1]
    return tuple(float(np.interp(q, s, pts[:, i])) for i in range(3))
