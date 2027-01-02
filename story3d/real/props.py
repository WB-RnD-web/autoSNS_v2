# -*- coding: utf-8 -*-
"""장면에 놓는 소품 — 배 · 버스 · 기차 · 트럭 · 집 · 등대 · 귤나무 · 코끼리 · 전봇대. 크기는 미터, 앞은 +y.
전부 손으로 만든 모양이고 상표나 사람 얼굴은 없다. 돌려주는 것은 묶음(부모) 하나라 w.move 로 통째로 옮긴다."""
from __future__ import annotations

import math

import numpy as np

from kit import bpy


def _p(w, *a, **k):
    return w.paint(*a, **k)


def boat(w, p=(0, 0, 0), hull=(.75, .78, .80), trim=(.10, .28, .55), scale=1., lamp=False):
    """고깃배(길이 12미터쯤)."""
    g = w.group(p, "boat")
    h, t, d = _p(w, "hull", hull, .45), _p(w, "trim", trim, .5), _p(w, "deck", (.42, .30, .18), .8)
    n = 18
    y = np.linspace(-6, 6, n)
    wd = 1.9 * np.clip(1 - ((y - -2) / 8.2) ** 4, 0, 1) ** .8 * np.where(y > 2, np.clip(1 - ((y - 2) / 4.05) ** 2, 0, 1) ** .6, 1)
    top = 1.0 + .06 * np.clip(y, 0, 9) ** 1.7
    V, F = [], []
    for a, b, c in zip(y, wd, top):
        V += [(-b, a, c), (-b * .82, a, .1), (0, a * .96, -.7), (b * .82, a, .1), (b, a, c)]
    for i in range(n - 1):
        for j in range(4):
            F.append((i * 5 + j, i * 5 + j + 1, i * 5 + j + 6, i * 5 + j + 5))
    F.append((0, 1, 2, 3))
    s = w.M * scale
    o = w.mesh("hull", np.array(V) * s, F, h)
    o.parent = g
    k = w.mesh("rail", np.array([(x * 1.03, a, c + dz) for (x, a, c) in [v for i, v in enumerate(V) if i % 5 in (0, 4)] for dz in (-.28, .05)]) * s, [(i * 4 + q, i * 4 + q + 1, i * 4 + q + 5, i * 4 + q + 4) for i in range(n - 1) for q in (0, 2)], t)
    k.parent = g
    f = w.mesh("deck", np.array([(sg * b * .97, a, c - .35) for a, b, c in zip(y, wd, top) for sg in (-1, 1)]) * s, [(i * 2, i * 2 + 1, i * 2 + 3, i * 2 + 2) for i in range(n - 1)], d)
    f.parent = g
    w.box((0, -2.6 * scale, .8 * scale), tuple(x * scale for x in (2.1, 3., 2.1)), _p(w, "cabin", (.88, .88, .85), .5), parent=g, bevel=.12)
    w.box((0, -2.6 * scale, 1.75 * scale), tuple(x * scale for x in (2.16, 3.06, .72)), _p(w, "glass", (.02, .04, .06), .1, .4), parent=g)
    w.box((0, -2.6 * scale, 2.9 * scale), tuple(x * scale for x in (2.4, 3.3, .14)), t, parent=g)
    w.tube((0, -2.4 * scale, 3. * scale), .07 * scale, 2.6 * scale, h, parent=g, sides=10)
    w.tube((0, 2.6 * scale, .9 * scale), .07 * scale, 2.2 * scale, h, parent=g, sides=10)
    if lamp:
        w.ball((0, -2.4 * scale, 5.7 * scale), .28 * scale, w.light("lamp", (1, .75, .4), 40), parent=g)
    return g


def ferry(w, p=(0, 0, 0)):
    """큰 여객선(길이 120미터쯤)."""
    g = w.group(p, "ferry")
    wh, bl, gl = _p(w, "f_white", (.86, .88, .90), .4), _p(w, "f_blue", (.05, .20, .45), .5), _p(w, "f_glass", (.02, .05, .08), .1, .4)
    n = 24
    y = np.linspace(-60, 60, n)
    wd = 10 * np.where(y > 25, np.clip(1 - ((y - 25) / 36) ** 2.2, 0, 1) ** .7, 1)
    V, F = [], []
    for a, b in zip(y, wd):
        V += [(-b, a, 11), (-b * .9, a, 0), (-b * .6, a * .97, -5), (b * .6, a * .97, -5), (b * .9, a, 0), (b, a, 11)]
    for i in range(n - 1):
        for j in range(6):
            F.append((i * 6 + j, i * 6 + (j + 1) % 6, (i + 1) * 6 + (j + 1) % 6, (i + 1) * 6 + j))
    w.mesh("f_hull", np.array(V) * w.M, F, bl).parent = g
    for i, (a, b, l, wdt) in enumerate(((11, 4, 96, 18.6), (15, 3.4, 78, 17), (18.4, 3.4, 60, 15.4), (21.8, 3.2, 22, 13))):
        w.box((0, -8 + i * 2, a), (wdt, l, b), wh, parent=g, bevel=.4)
        w.box((0, -8 + i * 2, a + b * .35), (wdt + .15, l - 3, b * .34), gl, parent=g)
    w.tube((0, -26, 22), 3., 9, bl, 2.4, parent=g)
    return g


def wake(w, wide=30, long=260):
    """배 뒤로 퍼지는 물살. 배 묶음의 자식으로 쓴다."""
    m, nt = w.mat("wake")
    from kit import node
    tc, sp, n, mr, t, d, mi = node(nt, "ShaderNodeTexCoord"), node(nt, "ShaderNodeSeparateXYZ"), node(nt, "ShaderNodeTexNoise", Scale=7., Detail=8.), node(nt, "ShaderNodeMapRange"), node(nt, "ShaderNodeBsdfTransparent"), node(nt, "ShaderNodeBsdfDiffuse"), node(nt, "ShaderNodeMixShader")
    L = nt.links.new
    d.inputs[0].default_value = (.85, .9, .93, 1)
    L(tc.outputs["Object"], n.inputs["Vector"])
    vc = node(nt, "ShaderNodeVertexColor", layer_name="c")
    mu = node(nt, "ShaderNodeMath", operation="MULTIPLY")
    mr.inputs[1].default_value, mr.inputs[2].default_value = .42, .62
    L(n.outputs[0], mr.inputs[0])
    L(mr.outputs[0], mu.inputs[0])
    L(vc.outputs[0], mu.inputs[1])
    L(mu.outputs[0], mi.inputs[0])
    L(t.outputs[0], mi.inputs[1])
    L(d.outputs[0], mi.inputs[2])
    w.finish(m, mi.outputs[0])
    N, V, F, C = 40, [], [], []
    for i, k in enumerate(np.linspace(0, 1, N)):
        for q in np.linspace(-1, 1, 9):
            V.append((q * wide / 2 * (.18 + .82 * k ** .8), -long * k, .12))
            C.append((((1 - k) ** 1.4) * (.45 + .55 * abs(q) ** 2) * (1 - abs(q) ** 8),) * 3)
    for i in range(N - 1):
        for j in range(8):
            F.append((i * 9 + j, i * 9 + j + 1, i * 9 + j + 10, i * 9 + j + 9))
    return w.mesh("wake", np.array(V) * w.M, F, m, colors=np.array(C))


def bus(w, p=(0, 0, 0), color=(.10, .36, .70), lit=False):
    g = w.group(p, "bus")
    b, gl, k = _p(w, "bus", color, .35), _p(w, "busglass", (.02, .03, .05), .08, .3, *([1.2] if False else [])), _p(w, "tire", (.02, .02, .02), .9)
    w.box((0, 0, .45), (2.5, 11, 2.7), b, parent=g, bevel=.25)
    w.box((0, 0, 1.55), (2.54, 10.2, 1.0), w.light("busin", (1, .86, .60), 3.2) if lit else gl, parent=g)
    w.box((0, 5.45, 1.2), (2.2, .16, 1.5), gl, parent=g)
    w.box((0, 0, .95), (2.56, 11.04, .22), _p(w, "stripe", (.9, .9, .88), .4), parent=g)
    for x in (-1.2, 1.2):
        for y in (-3.6, 3.4):
            w.tube((x - .15, y, .5), .5, .3, k, parent=g, rot=(0, math.pi / 2, 0), sides=20)
    w.box((0, -5.45, 1.9), (2.0, .16, .85), w.light("busin", (1, .86, .60), 3.2) if lit else gl, parent=g)
    if lit:
        for x in (-.95, .95):
            w.box((x, -5.5, 1.05), (.34, .12, .26), w.light("tailr", (1, .06, .03), 9), parent=g)
        for x in (-.85, .85):
            w.ball((x, 5.55, .95), .17, w.light("head", (1, .95, .8), 60), parent=g)
    return g


def truck(w, p=(0, 0, 0), color=(.85, .45, .10), load=(.22, .20, .19)):
    """쓰레기 싣고 다니던 덤프트럭."""
    g = w.group(p, "truck")
    c, k, l = _p(w, "cab", color, .5), _p(w, "tire", (.02, .02, .02), .9), _p(w, "load", load, .95, bump=(180, 1., .02))
    w.box((0, 2.9, .6), (2.4, 1.9, 2.3), c, parent=g, bevel=.18)
    w.box((0, 3.88, 1.7), (2.1, .06, .9), _p(w, "tglass", (.02, .04, .06), .1, .3), parent=g)
    w.box((0, -.9, .8), (2.5, 5.2, 1.5), _p(w, "bed", (.30, .34, .30), .7), parent=g)
    w.ball((0, -.9, 2.2), 1., l, parent=g, scale=(1.15, 2.4, .65))
    for x in (-1.1, 1.1):
        for y in (-2.6, -1.3, 2.8):
            w.tube((x - .15, y, .5), .5, .3, k, parent=g, rot=(0, math.pi / 2, 0), sides=16)
    return g


def train(w, cars=6, kind="old", size=1.):
    """기차. kind: old(완행 · 초록 객차) · fast(고속). 칸마다 따로 움직이라고 묶음 목록을 돌려준다. size 는 지도 위에 크게 놓을 때."""
    out, s = [], size
    if kind == "old":
        body, roof, st, gl = _p(w, "coach", (.06, .22, .16), .5), _p(w, "croof", (.20, .20, .20), .8), _p(w, "cstripe", (.85, .70, .20), .5), _p(w, "cglass", (.9, .72, .42), .3, 0, .5 if w.night else 0)
    else:
        body, roof, st, gl = _p(w, "fast", (.86, .88, .92), .25, .2), _p(w, "froof", (.70, .73, .78), .3, .2), _p(w, "fstripe", (.05, .20, .55), .4), _p(w, "fglass", (.02, .03, .05), .08, .3)
    for i in range(cars):
        g = w.group((0, 0, 0), f"car{i}")
        hd = i == 0
        L = 20 * s
        if s < 5:                                                # 차대와 바퀴(지도 위 큰 기차에는 안 단다)
            un, wh_ = _p(w, "under", (.035, .034, .034), .8), _p(w, "wheel", (.10, .095, .09), .4, .7)
            ln = 13 if hd else 17
            w.box((0, 0, .55 * s), (2.3 * s, ln * s, .55 * s), un, parent=g)
            for y in (-.36 * ln, -.24 * ln, .24 * ln, .36 * ln):
                for x in (-.86, .72):
                    w.tube((x * s, y * s, .46 * s), .46 * s, .14 * s, wh_, parent=g, rot=(0, math.pi / 2, 0), sides=20)
        if hd and kind == "old":
            en = _p(w, "engine", (.62, .22, .08), .5)
            w.box((0, 0, 1. * s), (3. * s, 15 * s, 3. * s), en, parent=g, bevel=.3 * s)
            w.box((0, 5.6 * s, 2.6 * s), (3.06 * s, 2.6 * s, .9 * s), _p(w, "eg", (.02, .03, .05), .1), parent=g)
            w.box((0, 0, 2. * s), (3.06 * s, 15.04 * s, .5 * s), st, parent=g)
            w.ball((0, 7.55 * s, 3.1 * s), .32 * s, w.light("elamp", (1, .93, .75), 25), parent=g)
        elif hd:
            n = 16
            V, F = [], []
            for a in np.linspace(0, 1, n):
                k = math.sqrt(max(0, 1 - a ** 2.2))
                for t in np.linspace(0, math.pi, 13):
                    V.append((1.5 * math.cos(t) * (.25 + .75 * k), 2 + 10 * a, .6 + 3.2 * math.sin(t) ** .6 * (.18 + .82 * k)))
            for a in range(n - 1):
                for t in range(12):
                    F.append((a * 13 + t, a * 13 + t + 1, a * 13 + t + 14, a * 13 + t + 13))
            w.mesh("nose", np.array(V) * w.M * s, F, body).parent = g
            w.box((0, -4 * s, .6 * s), (3. * s, 12 * s, 3.2 * s), body, parent=g, bevel=.4 * s)
            w.box((0, -4 * s, 2.3 * s), (3.05 * s, 11 * s, .75 * s), gl, parent=g)
            w.box((0, 6.2 * s, 2.9 * s), (2. * s, 1.8 * s, .55 * s), gl, parent=g)
        else:
            w.box((0, 0, 1. * s), (3. * s, L - 1 * s, 2.7 * s), body, parent=g, bevel=.25 * s)
            w.box((0, 0, 2.2 * s), (3.05 * s, L - 3 * s, .8 * s), gl, parent=g)
            w.box((0, 0, 3.6 * s), (2.8 * s, L - 1.2 * s, .45 * s), roof, parent=g, bevel=.2 * s)
            w.box((0, 0, 1.6 * s), (3.06 * s, L - 1 * s, .16 * s), st, parent=g)
            if kind == "old":
                for q in np.arange(-7, 7.1, 1.55):
                    w.box((0, (q + .78) * s, 2.18 * s), (3.08 * s, .42 * s, .86 * s), body, parent=g)
        out.append(g)
    return out


def run_train(w, cars, path, k, size=1., gap=20.6):
    """path(점들) 위 k(0~1)에 맨 앞 칸을 놓고 나머지를 뒤에 단다."""
    from kit import along
    L = float(np.linalg.norm(np.diff(np.asarray(path), axis=0), axis=1).sum())
    for i, c in enumerate(cars):
        a = k - i * gap * size / L
        w.move(c, along(path, a), along(path, a + 3 * size / L))
        c.location = w.v(along(path, a))
        for q in c.children:
            q.hide_render = a < 0 or a > 1


def house(w, p=(0, 0, 0), kind="thatch", rot=0., glow=True, snow=0.):
    """시골집(초가 · 기와). 돌려주는 것: (묶음, 창 불빛 세기 입력)."""
    g = w.group(p, "house")
    g.rotation_euler.z = rot
    wl, wd = _p(w, "mud", (.62, .50, .36), .9), _p(w, "wood", (.22, .13, .07), .8)
    rf = _p(w, "thatch", (.50, .40, .22), .95, bump=(260, 1., .03)) if kind == "thatch" else _p(w, "tile", (.10, .11, .13), .6, bump=(240, .8, .02))
    w.box((0, 0, 0), (9, 4.6, .5), _p(w, "stone", (.38, .37, .35), .9), parent=g)
    w.box((0, 0, .5), (8.2, 3.8, 2.3), wl, parent=g)
    n = f"win{len(w.vals)}"
    lt = w.light(n, (1., .72, .36), 0.) if glow else _p(w, "paper", (.85, .80, .68), .8)
    for x in (-2.5, 0, 2.5):
        w.box((x, -1.95, .75), (1.5, .08, 1.75), lt, parent=g)
        for q in (-.76, -.25, .25, .76):
            w.box((x + q, -2.0, .75), (.07, .06, 1.75), wd, parent=g)
        for q in (0, .55, 1.1, 1.68):
            w.box((x, -2.0, .75 + q), (1.5, .06, .06), wd, parent=g)
    k = 28
    V, F = [], []
    for i in range(k):
        for j in range(15):
            a, b = i / (k - 1) * 2 - 1, j / 14 * 2 - 1
            h = 1.9 * (1 - abs(b) ** (1.7 if kind == "thatch" else 1.15)) * (1 - max(0, abs(a) - .55) ** 1.5 * 2.4) + (.35 * abs(a) ** 3 if kind != "thatch" else 0)
            V.append((a * 5.3, b * 3.3, 2.45 + h - (.25 if kind == "thatch" and max(abs(a), abs(b)) > .97 else 0)))
    for i in range(k - 1):
        for j in range(14):
            F.append((i * 15 + j, i * 15 + j + 1, i * 15 + j + 16, i * 15 + j + 15))
    r = w.mesh("roof", np.array(V) * w.M, F, rf)
    q = r.modifiers.new("s", "SOLIDIFY")
    q.thickness = .35 * w.M
    r.parent = g
    if snow:                                                        # 지붕에 쌓인 눈
        s = w.mesh("roofsnow", (np.array(V) * np.array([.985, .97, 1]) + np.array([0, 0, .06 + .30 * snow])) * w.M, F, _p(w, "snow", (.82, .86, .93), .9, bump=(60, .4, .01)))
        q = s.modifiers.new("s", "SOLIDIFY")
        q.thickness = (.10 + .26 * snow) * w.M
        s.parent = g
    return g, w.vals.get(n)


def lighthouse(w, p=(0, 0, 0), h=12., color=(.88, .88, .86)):
    """흰 등대. 돌려주는 것: (묶음, 등불 높이)."""
    g = w.group(p, "lighthouse")
    m, dk = _p(w, "tower", color, .6), _p(w, "rail", (.12, .12, .13), .5, .5)
    w.tube((0, 0, -3), h * .20, h + 3, m, h * .145, parent=g, sides=64)
    w.tube((0, 0, h), h * .22, .35, m, parent=g, sides=64)
    for a in np.arange(0, 6.28, .42):
        w.tube((math.cos(a) * h * .21, math.sin(a) * h * .21, h + .3), .05, 1.1, dk, parent=g, sides=6)
    w.tube((0, 0, h + .3), h * .12, 2.4, _p(w, "lantern", (.6, .75, .8), .05, 0, 0, .25), parent=g, sides=24)
    w.tube((0, 0, h + 2.7), h * .14, 1.6, dk, .15, parent=g, sides=24)
    w.ball((0, 0, h + 1.5), .75, w.light("lamp0", (1, .93, .74), 60), parent=g)
    for y, z in ((-1, h * .35), (-1, h * .62)):
        w.box((0, -h * .19, z), (.8, .5, 1.2), _p(w, "lwin", (.03, .04, .06), .1), parent=g)
    return g, h + 1.5


def flash(w, p, r=9., color=(1, .92, .70), core=1.):
    """멀리서 번쩍하는 불빛(둘레가 번진다). 세기는 flash(k) 로 0~1. 가까이서 보면 core 를 작게(아니면 하얀 공으로 보인다)."""
    # 번짐은 가운데만 환하고 끝이 안 보이게(지수를 크게) — 끝이 보이면 달이 뜬 것 같다
    A = [(w.light("flash0", color, 0.), core), (w.halo("flash1", color, 0., .8, 9.), 5), (w.halo("flash2", color, 0., .5, 12.), 24)]
    O = [w.ball(p, r * q, m) for m, q in A]
    for o in O:
        o.visible_shadow = o.visible_diffuse = False

    def go(k):
        for i, (o, pw) in enumerate(zip(O, (90, 2.4, .32))):
            w.vals[f"flash{i}"].default_value = pw * k
            o.hide_render = bool(k < .02)
    return go


def beam(w, z, long=3000., wide=150., power=1.):
    """등대 불빛 한 줄기 — 멀수록 옅다. 묶음을 돌리면 빛이 돈다(앞은 +y)."""
    from kit import node
    g = w.group((0, 0, 0), "beam")
    m, nt = w.mat("beam")
    vc, mu, e, t, ad = node(nt, "ShaderNodeVertexColor", layer_name="c"), node(nt, "ShaderNodeMath", operation="MULTIPLY"), node(nt, "ShaderNodeEmission"), node(nt, "ShaderNodeBsdfTransparent"), node(nt, "ShaderNodeAddShader")
    e.inputs[0].default_value = (1, .90, .66, 1)
    mu.inputs[1].default_value = power
    w.vals["beam"] = mu.inputs[1]
    L = nt.links.new
    L(vc.outputs[0], mu.inputs[0])
    L(mu.outputs[0], e.inputs[1])
    L(e.outputs[0], ad.inputs[0])
    L(t.outputs[0], ad.inputs[1])
    w.finish(m, ad.outputs[0], False)
    for s in np.linspace(.12, 1, 7):                           # 여러 겹을 겹쳐 가운데가 밝게
        N, V, F, C = 40, [], [], []
        for k in np.linspace(0, 1, N) ** 1.6:
            for a in np.linspace(0, 2 * np.pi, 24, endpoint=False):
                r = (.5 + wide / 2 * k) * s
                V.append((math.cos(a) * r, long * k, z + math.sin(a) * r))
                C.append((.13 * math.exp(-k * 3.6) * (1 - k),) * 3)
        for i in range(N - 1):
            for j in range(24):
                F.append((i * 24 + j, i * 24 + (j + 1) % 24, (i + 1) * 24 + (j + 1) % 24, (i + 1) * 24 + j))
        o = w.mesh("beam", np.array(V) * w.M, F, m, colors=np.array(C))
        o.parent, o.visible_shadow = g, False
    return g


def orange_tree(w, seed=1, fruit=70, leaf=(.035, .115, .025)):
    """귤나무 한 그루(높이 2.6미터쯤)의 모양: [(점, 면, 색 재질), …] 을 이어 붙인 묶음."""
    g = w.group((0, 0, 0), "orange")
    r = np.random.default_rng(seed)
    m = _p(w, "oleaf", leaf, .55, bump=(420, 1., .012))
    v, f = w._tree(seed, m, False)
    n = 5200                                                    # 잎사귀를 진짜로 붙인다
    d = r.normal(size=(n, 3))
    d /= np.linalg.norm(d, axis=1, keepdims=True)
    d[:, 2] = np.abs(d[:, 2]) * 1.05 - .28
    c = d * r.uniform(.80, 1.06, (n, 1)) * np.array([1.35, 1.35, 1.15]) + np.array([0, 0, 1.35])
    u = r.normal(size=(n, 3))
    u /= np.linalg.norm(u, axis=1, keepdims=True)
    q = np.cross(u, d)
    q /= np.linalg.norm(q, axis=1, keepdims=True) + 1e-9
    a, b = .105, .045
    V = np.stack([c - u * a, c + q * b, c + u * a, c - q * b], 1).reshape(-1, 3)
    i = np.arange(n)[:, None] * 4 + np.arange(4)
    lm = _p(w, "leafs", (.055, .17, .030), .38)
    w.mesh("leaves", V * w.M, i, lm, True).parent = g
    k = w.mesh("core", (v * .82 * np.array([1., 1., .95]) + np.array([0, 0, .42])) * w.M, f, m)
    k.parent = g
    w.tube((0, 0, 0), .11, .9, _p(w, "trunk", (.20, .14, .09), .9), .08, parent=g, sides=12)
    om = _p(w, "orange", (.95, .30, .015), .42, bump=(900, .25, .002))
    d = r.normal(size=(fruit, 3))
    d /= np.linalg.norm(d, axis=1, keepdims=True)
    d[:, 2] = np.abs(d[:, 2]) * .95 - .30
    for t in d * np.array([1.38, 1.38, 1.16]) + np.array([0, 0, 1.33]):
        w.ball(t, r.uniform(.065, .085), om, parent=g, scale=(1, 1, .88))
    return g


def join(w, g, name):
    """묶음을 메시 하나로 합친다(여러 그루로 뿌릴 때)."""
    for o in g.children_recursive:                           # 나눠 쓰는 모양은 합치기 전에 제 몫을 떼어 준다
        if o.type == "MESH" and o.data.users > 1:
            o.data = o.data.copy()
    bpy.ops.object.select_all(action="DESELECT")
    for o in g.children:
        o.select_set(True)
    bpy.context.view_layer.objects.active = g.children[0]
    bpy.ops.object.parent_clear(type="CLEAR_KEEP_TRANSFORM")
    bpy.ops.object.join()
    o = bpy.context.object
    o.name = name
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    return o


def spread(w, o, pts, name="spread", turn=True):
    """합친 물건 하나를 여러 자리에 놓는다(메모리는 하나 값). 돌려주는 것: 복사본 목록."""
    out = []
    for i, p in enumerate(pts):
        c = bpy.data.objects.new(f"{name}{i}", o.data)
        w.sc.collection.objects.link(c)
        c.location = w.v(p)
        if turn:
            c.rotation_euler.z = w.rng.uniform(0, 6.28)
            c.scale = (w.rng.uniform(.88, 1.12),) * 3
        out.append(c)
    o.hide_render = True
    return out


def elephant(w, size=3.2):
    """코끼리(어깨 높이 size 미터). 둥근 덩이를 겹쳐 하나로 녹인다. 앞은 +y."""
    E = [((0, -.25, 1.50), (.62, .98, .66)), ((0, -.75, 1.55), (.58, .62, .64)), ((0, .45, 1.58), (.56, .62, .66)),   # 몸
         ((0, 1.12, 1.92), (.40, .44, .50)), ((0, 1.02, 2.20), (.34, .32, .26)), ((0, .85, 1.80), (.40, .45, .45))]     # 머리
    for x in (-.34, .34):
        for y in (-.82, .52):
            E += [((x, y, .95), (.27, .29, .60)), ((x, y, .50), (.215, .225, .50)), ((x, y, .09), (.245, .27, .11))]
    for k in np.linspace(0, 1, 16):                              # 코
        E.append(((0, 1.44 + .27 * math.sin(k * 2.5), 1.80 - 1.48 * k), (.215 - .115 * k,) * 3))
    for x in (-.17, .17):
        E.append(((x, 1.40, 1.66), (.13, .16, .15)))
    bpy.ops.object.select_all(action="DESELECT")
    P = []
    for c, r in E:
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4, radius=1, location=c)
        o = bpy.context.object
        o.scale = r
        P.append(o)
    for o in P:
        o.select_set(True)
    bpy.context.view_layer.objects.active = P[0]
    bpy.ops.object.join()
    o = bpy.context.object
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    for t, k in (("REMESH", dict(mode="VOXEL", voxel_size=.035)), ("SMOOTH", dict(factor=.6, iterations=14))):
        q = o.modifiers.new("m", t)
        for a, b in k.items():
            setattr(q, a, b)
        bpy.ops.object.modifier_apply(modifier=q.name)
    m = _p(w, "skin", (.26, .245, .245), .85, bump=(420, .45, .0011))
    o.data.materials.clear()
    o.data.materials.append(m)
    parts = [o]
    n = 26
    for s in (-1, 1):                                            # 귀: 목에서 바깥으로 펼친 부채꼴
        V, F = [], []
        for i in range(n):
            a = i / (n - 1)                                      # 위(0)에서 아래(1)로
            z0, wd = 2.28 - 1.05 * a, .74 * math.sin(math.pi * min(1, .18 + a * .86)) ** .75 * (1 - .25 * a)
            for j in range(10):
                q = j / 9
                V.append((s * (.34 + wd * q), .92 - .30 * q + .05 * math.sin(5 * q + 3 * a), z0 + .10 * q * (1 - a) - .12 * q * a))
        for i in range(n - 1):
            for j in range(9):
                F.append((i * 10 + j, i * 10 + j + 1, i * 10 + j + 11, i * 10 + j + 10))
        e = w.mesh("ear", V, F, m)
        q = e.modifiers.new("s", "SOLIDIFY")
        q.thickness = .045
        parts.append(e)
        iv = _p(w, "tusk", (.86, .82, .70), .35)
        for k in np.linspace(0, 1, 12):
            bpy.ops.mesh.primitive_uv_sphere_add(radius=.058 - .034 * k, location=(s * (.20 + .06 * k), 1.46 + .46 * k, 1.58 - .28 * k + .22 * k * k), segments=12, ring_count=8)
            c = bpy.context.object
            bpy.ops.object.shade_smooth()
            c.data.materials.append(iv)
            parts.append(c)
        bpy.ops.mesh.primitive_uv_sphere_add(radius=.034, location=(s * .335, 1.36, 2.02), segments=12, ring_count=8)
        c = bpy.context.object
        c.data.materials.append(_p(w, "eye", (.01, .01, .01), .1))
        parts.append(c)
    for k in np.linspace(0, 1, 9):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=.05 - .025 * k, location=(0, -1.36 - .10 * k, 1.75 - .95 * k), segments=10, ring_count=6)
        c = bpy.context.object
        c.scale.z = 1.8
        c.data.materials.append(m)
        parts.append(c)
    bpy.ops.object.select_all(action="DESELECT")
    for p in parts:
        p.select_set(True)
        bpy.context.view_layer.objects.active = p
        for q in list(p.modifiers):
            bpy.ops.object.modifier_apply(modifier=q.name)
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.join()
    k = size / 2.2 * w.M
    o.scale = (k, k, k)
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    bpy.ops.object.shade_smooth()
    return o


def pole(w, h=9.):
    """나무 전봇대(모양 하나로 합쳐서). spread 로 여러 자리에."""
    g = w.group((0, 0, 0), "pole")
    m = _p(w, "polewood", (.16, .11, .07), .9)
    w.tube((0, 0, -.5), .16, h + .5, m, .11, parent=g, sides=12)
    for z in (h - .6, h - 1.4):
        w.box((0, 0, z), (2.2, .14, .14), m, parent=g)
        for x in (-.95, -.4, .4, .95):
            w.tube((x, 0, z + .12), .06, .18, _p(w, "insul", (.80, .80, .76), .3), parent=g, sides=8)
    return join(w, g, "pole")


def globe(w, r=6371000., tilt=0.):
    """지구(자연 색 지도). r 미터. globe_at(lat, lon) 자리에 선이나 점을 얹는다."""
    import os
    from PIL import Image
    from kit import node
    a = np.asarray(Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "img", "world.jpg")).convert("RGB")).astype("f4") / 255
    lin = np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4)
    sea = (a[..., 2] > a[..., 0] + .06)[..., None]
    lin = np.where(sea, lin * np.array([.10, .26, .42]), np.clip(lin * np.array([.92, .90, .74]), 0, 1) ** 1.25)
    im = w.image("world", lin)
    n, k = 128, 256
    la, lo = np.linspace(np.pi / 2, -np.pi / 2, n), np.linspace(-np.pi, np.pi, k)
    A, B = np.meshgrid(la, lo, indexing="ij")
    V = np.stack([np.cos(A) * np.cos(B), np.cos(A) * np.sin(B), np.sin(A)], -1).reshape(-1, 3) * r * w.M
    i = np.arange(n * k).reshape(n, k)
    F = np.stack([i[1:, :-1], i[1:, 1:], i[:-1, 1:], i[:-1, :-1]], -1).reshape(-1, 4)
    m, nt = w.mat("earth")
    L = nt.links.new
    uv, it, bs, bw, rr, lw, em, ad = node(nt, "ShaderNodeUVMap"), node(nt, "ShaderNodeTexImage"), node(nt, "ShaderNodeBsdfPrincipled"), node(nt, "ShaderNodeSeparateColor"), node(nt, "ShaderNodeMapRange"), node(nt, "ShaderNodeLayerWeight", Blend=.18), node(nt, "ShaderNodeEmission"), node(nt, "ShaderNodeMixShader")
    it.image, it.interpolation = im, "Cubic"
    L(uv.outputs[0], it.inputs[0])
    L(it.outputs[0], bs.inputs["Base Color"])
    L(it.outputs[0], bw.inputs[0])
    rr.inputs[1].default_value, rr.inputs[2].default_value, rr.inputs[3].default_value, rr.inputs[4].default_value = .02, .10, .32, .9
    L(bw.outputs[0], rr.inputs[0])
    L(rr.outputs[0], bs.inputs["Roughness"])
    em.inputs[0].default_value, em.inputs[1].default_value = (.30, .58, 1, 1), .9
    L(lw.outputs["Fresnel"], ad.inputs[0])                       # 가장자리 푸른 공기
    L(bs.outputs[0], ad.inputs[1])
    L(em.outputs[0], ad.inputs[2])
    w.finish(m, ad.outputs[0], False)
    o = w.mesh("earth", V, F, m)
    u = o.data.uv_layers.new(name="uv")
    ix = np.empty(len(o.data.loops), "i4")
    o.data.loops.foreach_get("vertex_index", ix)
    u.data.foreach_set("uv", np.stack([(ix % k) / (k - 1), 1 - (ix // k) / (n - 1)], -1).astype("f4").ravel())
    return o


def globe_at(lat, lon, r=6371000., up=0.):
    a, b = math.radians(lat), math.radians(lon)
    q = r + up
    return (q * math.cos(a) * math.cos(b), q * math.cos(a) * math.sin(b), q * math.sin(a))


def sun_ball(w, az, el, dist=60000., size=1.0, color=(1, .62, .22), power=9., glint=6.):
    """바다 위로 올라오는 해. size 1 이면 진짜 해의 네 배쯤(화면에서 해처럼 보이는 크기)."""
    a, e = math.radians(az), math.radians(el)
    r = dist * math.tan(math.radians(1.05)) * size
    o = w.ball((0, 0, 0), r, w.light("sunball", color, power))
    for i, (k, al, ed, pw) in enumerate(((3.2, .75, 7., .9), (11., .45, 10., .55))):      # 둘레로 번지는 노을빛
        h = w.ball((0, 0, 0), r * k, w.halo(f"sunhalo{i}", (color[0], color[1] * 1.15, color[2] * 1.4), pw, al, ed), parent=o)
        h.visible_shadow = h.visible_diffuse = h.visible_glossy = False
    g = w.ball((0, 0, 0), r, w.light("sunglint", (color[0], color[1] * .82, color[2] * .7), glint), parent=o)
    g.visible_camera = g.visible_shadow = g.visible_diffuse = False      # 물에 비치는 해(전등이 비치면 멀리서 흰 기둥으로 뭉친다)
    o.visible_shadow = o.visible_diffuse = o.visible_glossy = w.sun.visible_glossy = False
    o["d"] = dist

    def at(az, el):
        a, e = math.radians(az), math.radians(el)
        o.location = w.v((math.sin(a) * math.cos(e) * dist, math.cos(a) * math.cos(e) * dist, math.sin(e) * dist))
    at(az, el)
    return o, at


def apartment(w, p=(0, 0, 0), floors=22, lines=6, rot=0., wall=(.80, .77, .70), band=(.55, .30, .16), detail=True):
    """복도 쪽 말고 베란다 쪽이 -y 인 아파트 한 동. 한 층 2.8미터. 묶음을 돌려준다."""
    g = w.group(p, "apt")
    g.rotation_euler.z = rot
    H, U, D = 2.8, 7.2, 11.
    W_, T = lines * U, floors * H
    m, gl, fr, bd, sh = _p(w, "aptwall", wall, .85, bump=(60, .3, .02)), _p(w, "aptglass", (.05, .085, .11), .06, .45), _p(w, "aptframe", (.78, .78, .76), .5), _p(w, "aptband", band, .8), _p(w, "aptin", (.16, .15, .13), .8)
    w.box((0, 0, -4), (W_, D, T + 4), m, parent=g)
    w.box((0, 0, T), (W_ + .6, D + .6, .9), bd, parent=g)
    w.box((0, 1, T + .9), (7, 6, 4.5), m, parent=g)
    V, F, M = [], [], []

    def quad(a, b, c, d, k):
        n = len(V)
        V.extend((a, b, c, d))
        F.append((n, n + 1, n + 2, n + 3))
        M.append(k)
    y = -D / 2
    for f in range(floors):
        z = f * H
        for i in range(lines):
            x = -W_ / 2 + i * U
            quad((x + .35, y - .02, z + .95), (x + U - .35, y - .02, z + .95), (x + U - .35, y - .02, z + 2.5), (x + .35, y - .02, z + 2.5), 0)
            for q in (.35, 1.95, 3.55, 5.15, 6.75):
                quad((x + q - .045, y - .06, z + .95), (x + q + .045, y - .06, z + .95), (x + q + .045, y - .06, z + 2.5), (x + q - .045, y - .06, z + 2.5), 1)
            quad((x + .35, y - .06, z + 1.32), (x + U - .35, y - .06, z + 1.32), (x + U - .35, y - .06, z + 1.38), (x + .35, y - .06, z + 1.38), 1)
        quad((-W_ / 2, y - .16, z - .12), (W_ / 2, y - .16, z - .12), (W_ / 2, y - .16, z + .12), (-W_ / 2, y - .16, z + .12), 2)
    for k, mt in ((0, gl), (1, fr), (2, bd)):
        q = [f for f, j in zip(F, M) if j == k]
        w.mesh("apt%d" % k, np.array(V) * w.M, q, mt, True).parent = g
    for i in range(lines + 1):
        w.box((-W_ / 2 + i * U, y - .1, -4), (.3, .5, T + 4), m, parent=g)
    return g, T


def ntower(w, p, h=236.):
    """남산서울타워 꼴의 탑."""
    g = w.group(p, "ntower")
    m, d, r = _p(w, "tw", (.86, .86, .85), .5), _p(w, "tg", (.06, .09, .12), .1, .4), _p(w, "tr", (.75, .16, .10), .5)
    w.tube((0, 0, 0), 9, 9, m, 8, parent=g)
    w.tube((0, 0, 0), 4.6, h * .47, m, 3.8, parent=g)
    for z, a, b, c in ((.44, 5, 11, 5), (.462, 11, 12, 6), (.488, 12, 10.5, 5), (.51, 10.5, 6, 4)):
        w.tube((0, 0, h * z), a, c, d if a > 10.6 else m, b, parent=g)
    w.tube((0, 0, h * .53), 3., h * .17, m, 2.2, parent=g)
    for i in range(6):
        w.tube((0, 0, h * (.70 + .05 * i)), 1.7 - .22 * i, h * .05, r if i % 2 == 0 else m, 1.5 - .22 * i, parent=g, sides=12)
    return g


def person(w, p=(0, 0, 0), coat=(.10, .12, .20), hat=None, bag=None, seed=0, turn=0.):
    """얼굴 없는 사람 한 명(뒷모습이나 멀리서 볼 때). 앞은 +y. .legs 로 걸음을 준다."""
    r = np.random.default_rng(seed)
    g = w.group(p, "man")
    g.rotation_euler.z = turn
    c, sk, tr, hr = _p(w, "coat", coat, .85, bump=(200, .4, .01)), _p(w, "skin", (.62, .42, .30), .6), _p(w, "trou", (.05, .05, .06), .85), _p(w, "hair", (.02, .02, .02), .6)
    s = r.uniform(.94, 1.05)
    n = 20
    V, F = [], []
    prof = [(.60, .215, .165), (.64, .222, .172), (.80, .215, .168), (1.02, .196, .150), (1.22, .212, .148), (1.33, .222, .138), (1.40, .200, .122), (1.45, .130, .095), (1.50, .062, .062)]
    for z, a, b in prof:
        for t in np.linspace(0, 2 * np.pi, n, endpoint=False):
            V.append((a * np.cos(t) * s, b * np.sin(t) * s, z * s))
    for i in range(len(prof) - 1):
        for j in range(n):
            F.append((i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j))
    w.mesh("body", np.array(V) * w.M, F, c).parent = g
    w.tube((0, 0, 1.44 * s), .052, .12 * s, sk, parent=g, sides=16)
    w.ball((0, 0, 1.63 * s), .115 * s, sk, parent=g, scale=(.88, 1, 1.16))
    w.ball((0, -.020, 1.662 * s), .121 * s, _p(w, "hat", hat, .8) if hat else hr, parent=g, scale=(.95, 1.02, 1.05))
    if hat:
        w.tube((0, .01, 1.655 * s), .16 * s, .015, _p(w, "hat", hat, .8), parent=g, sides=24)
    legs, arms = [], []
    for x in (-.095, .095):
        l = w.group((x * s, 0, .80 * s), "leg")
        l.parent = g
        w.tube((0, 0, -.76 * s), .058, .78 * s, tr, .085, parent=l, sides=12)
        w.ball((0, .06, -.755 * s), .07, hr, parent=l, scale=(.75, 1.7, .6))
        legs.append(l)
    for x in (-.222, .222):
        a = w.group((x * s, 0, 1.345 * s), "arm")
        a.parent, a.rotation_euler.y = g, -.09 if x > 0 else .09
        w.tube((0, 0, -.30 * s), .046, .30 * s, c, .060, parent=a, sides=16)
        w.ball((0, 0, 0), .064, c, parent=a)
        w.ball((0, 0, -.30 * s), .047, c, parent=a)
        w.tube((0, .035 * s, -.56 * s), .038, .27 * s, c, .046, parent=a, sides=16, rot=(.13, 0, 0))
        w.ball((0, .05 * s, -.60 * s), .042, sk, parent=a, scale=(.8, 1, 1.25))
        if bag and x > 0:
            w.box((0, .05, -.96 * s), (.12, .40, .30), _p(w, "bag", bag, .6), parent=a, bevel=.03)
        arms.append(a)

    def step(k, wide=.42):
        for i, (l, a) in enumerate(zip(legs, arms)):
            l.rotation_euler.x = wide * math.sin(k + i * math.pi)
            a.rotation_euler.x = -wide * .7 * math.sin(k + i * math.pi)
    step(.6, .12)
    return g, step


def _shell(w, name, prof, mat, parent, folds=0, deep=.0, seed=0, n=72):
    """옷 한 겹 — prof 는 [(높이, 반폭, 반두께), ...] 아래에서 위로. folds 는 세로 주름 수, deep 은 주름 깊이(아래로 갈수록 깊다)."""
    r = np.random.default_rng(seed)
    P = np.array(prof, "f8")
    z = np.linspace(P[0, 0], P[-1, 0], 40)
    k = np.ones(5) / 5
    a, b = (np.convolve(np.pad(np.interp(z, P[:, 0], P[:, i]), 2, "edge"), k, "valid") for i in (1, 2))
    t = np.linspace(0, 2 * np.pi, n, endpoint=False)
    low = ((P[-1, 0] - z) / max(1e-6, P[-1, 0] - P[0, 0]))[:, None]
    wob = 1 + deep * low * np.cos(folds * t + .8 * np.sin(3 * t + r.uniform(0, 6))) + .012 * np.sin(2 * t + 7 * low + r.uniform(0, 6))
    V = np.stack([a[:, None] * np.cos(t) * wob, b[:, None] * np.sin(t) * wob, np.repeat(z[:, None], n, 1)], -1).reshape(-1, 3)
    i = np.arange(len(z) * n).reshape(len(z), n)
    j = np.roll(i, -1, 1)
    F = np.stack([i[:-1], j[:-1], j[1:], i[1:]], -1).reshape(-1, 4)
    o = w.mesh(name, V * w.M, F, mat)
    o.parent = parent
    return o


def hanbok(w, p=(0, 0, 0), top=(.66, .62, .52), bottom=(.60, .56, .47), woman=False, hat=None, seed=0, turn=0.):
    """한복 입은 사람 한 명. 얼굴이 없어서 뒷모습으로만. 앞은 +y. 남자는 상투에 바지저고리, woman=True 는 쪽머리에 긴 치마, hat="gat" 은 갓.
    (묶음, 걸음)을 돌려준다. 걸음(t*5) 은 걷기, 걸음(0, 0) 은 가만히 서기."""
    g = w.group(p, "hanbok")
    g.rotation_euler.z = turn
    c, lo = _p(w, "hbtop", top, .9, bump=(60, .35, .006)), _p(w, "hbbot", bottom, .9, bump=(60, .35, .006))
    sk, hr, st = _p(w, "skin", (.50, .32, .22), .6), _p(w, "hbhair", (.016, .013, .011), .45, bump=(70, .4, .004)), _p(w, "jipsin", (.42, .31, .15), .95, bump=(90, .8, .01))
    wht = _p(w, "dongjeong", (.80, .79, .75), .85)
    legs, arms = [], []
    if woman:
        _shell(w, "chima", [(.03, .40, .36), (.35, .345, .31), (.75, .265, .235), (1.05, .195, .165), (1.22, .172, .135)], lo, g, 17, .075, seed)
        _shell(w, "jeogori", [(1.13, .190, .152), (1.22, .194, .150), (1.34, .196, .138), (1.42, .150, .112), (1.47, .078, .075)], c, g, 0, 0, seed)
    else:
        _shell(w, "jeogori", [(.80, .236, .182), (.95, .214, .165), (1.12, .198, .150), (1.28, .208, .146), (1.37, .196, .130), (1.44, .120, .095), (1.48, .070, .072)], c, g, 9, .030, seed)
        for x in (-.098, .098):
            l = w.group((x, 0, .84), "leg")
            l.parent = g
            _shell(w, "baji", [(-.745, .046, .050), (-.70, .066, .070), (-.60, .096, .100), (-.36, .112, .116), (-.10, .114, .120), (.02, .108, .118)], lo, l, 7, .05, seed + 3)
            w.tube((0, 0, -.765), .050, .045, wht, parent=l, sides=20)
            w.ball((0, .055, -.795), .062, st, parent=l, scale=(.78, 1.85, .62))
            legs.append(l)
    for x in (-1, 1):                                         # 팔: 어깨에서 늘어져 팔꿈치에서 살짝 굽는다
        a = w.group((x * .182, 0, 1.345), "arm")
        a.parent, a.rotation_euler.y = g, -x * .13
        w.ball((0, 0, -.005), .078, c, parent=a, scale=(.95, .95, 1))
        _shell(w, "sleeve", [(-.30, .078, .084), (-.20, .080, .084), (-.08, .078, .080), (0, .072, .074)], c, a, 0, 0, seed)
        e = w.group((0, 0, -.29), "elbow")
        e.parent, e.rotation_euler.x = a, .34
        w.ball((0, 0, 0), .080, c, parent=e, scale=(.98, 1.03, 1))
        _shell(w, "sleeve2", [(-.245, .070, .078), (-.16, .084, .094), (0, .078, .082)], c, e, 0, 0, seed + 1)
        w.ball((0, 0, -.275), .040, sk, parent=e, scale=(.72, 1, 1.45))
        arms.append(a)
    w.tube((0, 0, 1.44), .050, .11, sk, parent=g, sides=24)
    w.tube((0, 0, 1.452), .066, .030, wht, .060, parent=g, sides=28)
    w.ball((0, .004, 1.625), .108, sk, parent=g, scale=(.86, .98, 1.16))
    w.ball((0, -.016, 1.650), .114, hr, parent=g, scale=(.92, 1.0, 1.05))
    for x in (-1, 1):
        w.ball((x * .098, .004, 1.615), .023, sk, parent=g, scale=(.5, .85, 1.3))
    if woman:
        w.ball((0, -.105, 1.560), .046, hr, parent=g, scale=(1.30, .85, .88))
        w.line([(-.10, -.115, 1.562), (.10, -.115, 1.572)], .0075, _p(w, "binyeo", (.55, .40, .16), .3, .9)).parent = g
    elif hat == "gat":
        k = _p(w, "gat", (.016, .015, .016), .5)
        w.tube((0, 0, 1.700), .235, .010, k, parent=g, sides=48)
        w.tube((0, 0, 1.705), .098, .150, k, .082, parent=g, sides=36)
    else:
        w.tube((0, -.004, 1.640), .1085, .026, _p(w, "manggeon", (.010, .009, .009), .7), .106, parent=g, sides=36)
        w.tube((0, -.006, 1.755), .024, .040, hr, .020, parent=g, sides=16)
        w.ball((0, -.006, 1.812), .033, hr, parent=g, scale=(.9, .9, 1.15))

    def step(k, wide=.42):
        for i, a in enumerate(arms):
            a.rotation_euler.x = -wide * .6 * math.sin(k + i * math.pi)
        for i, l in enumerate(legs):
            l.rotation_euler.x = wide * math.sin(k + i * math.pi)
    step(.6, .10)
    return g, step


def lamp_post(w, p=(0, 0, 0), h=6.5, power=45., side=1):
    g = w.group(p, "post")
    m = _p(w, "postm", (.10, .11, .11), .6, .4)
    w.tube((0, 0, 0), .09, h, m, .06, parent=g, sides=10)
    w.line([(0, 0, h - .1), (side * .6, 0, h + .25), (side * 1.4, 0, h + .2)], .045, m).parent = g
    b = w.ball((side * 1.4, 0, h + .08), .20, w.light("postlight", (1, .74, .42), power), parent=g, scale=(1.3, .8, .55))
    return g


def city_car(w, p=(0, 0, 0), color=(.75, .55, .08), taxi=True):
    """80년대쯤 각진 승용차 · 택시. 앞은 +y."""
    g = w.group(p, "car")
    c, gl, k = _p(w, "paint", color, .3), _p(w, "cg", (.02, .03, .04), .05, .3), _p(w, "tire", (.02, .02, .02), .9)
    w.box((0, 0, .30), (1.65, 4.3, .58), c, parent=g, bevel=.09)
    V = [(sx * a, y, z) for z, a, y0, y1 in ((.86, .78, -1.55, 1.05), (1.38, .64, -1.10, .45)) for sx, y in ((-1, y0), (1, y0), (1, y1), (-1, y1))]
    w.mesh("cabin", np.array(V) * w.M, [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7)], gl, True).parent = g
    w.box((0, -.32, 1.375), (1.24, 1.5, .04), c, parent=g)
    if taxi:
        w.box((0, -.2, 1.41), (.55, .2, .16), w.light("taxi", (1, .85, .5), 5), parent=g, bevel=.03)
    for x in (-.55, .55):
        w.ball((x, 2.15, .62), .12, w.light("head", (1, .93, .78), 45), parent=g, scale=(1.2, .4, 1))
        w.ball((x, -2.15, .62), .10, w.light("tail", (1, .04, .02), 9), parent=g, scale=(1.4, .4, .8))
    for x in (-.78, .62):
        for y in (-1.3, 1.3):
            w.tube((x, y, .32), .32, .17, k, parent=g, rot=(0, math.pi / 2, 0), sides=20)
    return g


def plane(w, p=(0, 0, 0), size=1.):
    """여객기(길이 40미터쯤). 앞은 +y."""
    g = w.group(p, "plane")
    m, b, d = _p(w, "pw", (.85, .87, .9), .3, .2), _p(w, "pb", (.08, .20, .5), .4), _p(w, "pe", (.3, .31, .33), .4, .5)
    s = size
    V, F, n, K = [], [], 24, 30
    for k in np.linspace(0, 1, K):
        r = 1.95 * min(1, (max(1e-3, (1 - k)) / .10) ** .5) * min(1, .12 + (k / .28) ** .8)
        zc = .9 * max(0, (.28 - k) / .28) ** 1.4
        for t in np.linspace(0, 2 * np.pi, n, endpoint=False):
            V.append((r * np.cos(t), -20 + 40 * k, zc + r * np.sin(t)))
    for i in range(K - 1):
        for j in range(n):
            F.append((i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j))
    w.mesh("fus", np.array(V) * w.M * s, F, m).parent = g

    def wing(a, b_, c, th, mt):
        q = np.array([a, b_, c[0], c[1]])
        V = np.concatenate([q + [0, 0, th], q - [0, 0, th]]) * w.M * s
        w.mesh("wing", V, [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], mt, True).parent = g
    for x in (-1, 1):
        wing((x * 1.4, 4.5, -.8), (x * 19, -5.5, .6), ((x * 19, -7.4, .6), (x * 1.4, -3.5, -.8)), .22, m)
        wing((x * .4, -15, .9), (x * 7, -18.6, 1.3), ((x * 7, -19.8, 1.3), (x * .4, -18.6, .9)), .12, m)
        w.tube((x * 6.6 * s, -1.2 * s, -1.9 * s), 1.05 * s, 4.2 * s, d, .85 * s, parent=g, rot=(-math.pi / 2, 0, 0), sides=24)
    q = np.array([(0, -13.5, 1.5), (0, -18.2, 7.2), (0, -20.2, 7.2), (0, -18.9, 1.2)])
    w.mesh("fin", np.concatenate([q + [.14, 0, 0], q - [.14, 0, 0]]) * w.M * s, [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3)], b, True).parent = g
    wn = w.light("pwin", (1, .85, .6), 2.2 if w.night else .25)
    for x in (-1, 1):
        for y in np.arange(-12, 14.5, .95):
            w.box((x * 1.93 * s, y * s, .35 * s), (.06 * s, .36 * s, .5 * s), wn, parent=g)
    w.ball((-19 * s, -6.4 * s, .7 * s), .28 * s, w.light("red", (1, .05, .03), 30), parent=g)
    w.ball((19 * s, -6.4 * s, .7 * s), .28 * s, w.light("green", (.1, 1, .3), 30), parent=g)
    return g


# ── 집 안 · 종 · 들길 ──
def lathe(w, prof, mat, p=(0, 0, 0), name="lathe", parent=None, sides=72):
    """(반지름, 높이) 줄을 빙 돌려 만든 것 — 종, 항아리, 병."""
    a = np.linspace(0, 2 * np.pi, sides, endpoint=False)
    V = np.concatenate([np.stack([np.cos(a) * r, np.sin(a) * r, a * 0 + z], -1) for r, z in prof])
    i, j = np.meshgrid(np.arange(len(prof) - 1), np.arange(sides), indexing="ij")
    q = lambda a_, b_: a_ * sides + b_ % sides
    F = np.stack([q(i, j), q(i, j + 1), q(i + 1, j + 1), q(i + 1, j)], -1).reshape(-1, 4)
    o = w.mesh(name, V * w.M, F, mat)
    o.location = w.v(p)
    if parent:
        o.parent = parent
    return o


def bell(w, p=(0, 0, 0), h=3.2):
    """큰 범종. 바닥 가운데가 p."""
    g = w.group(p, "bell")
    k = h / 3.2
    m, d = _p(w, "bronze", (.17, .145, .085), .42, .85, bump=(40, .25, .01)), _p(w, "bronze2", (.25, .21, .12), .38, .9)
    pr = [(.98, 0), (1.10, 0), (1.135, .10), (1.15, .5), (1.135, 1.0), (1.09, 1.6), (1.02, 2.15), (.93, 2.6), (.80, 2.88), (.55, 3.04), (.0, 3.1)]
    lathe(w, [(a * k, b * k) for a, b in pr] , m, parent=g)
    lathe(w, [(.97 * k, 0), (.95 * k, 1.5 * k), (.80 * k, 2.7 * k), (0, 2.9 * k)], _p(w, "bellin", (.03, .025, .02), .8), parent=g)
    for z, r in ((.12, 1.14), (.34, 1.152), (2.12, 1.03), (2.52, .95)):          # 띠
        lathe(w, [(r * k, (z - .035) * k), ((r + .03) * k, z * k), (r * k, (z + .035) * k)], d, parent=g)
    for a in range(4):                                                            # 젖꼭지 모양 돌기 아홉 개씩 네 군데
        for i in range(3):
            for j in range(3):
                t = a * math.pi / 2 + math.pi / 4 + (i - 1) * .22
                z = 2.18 + j * .13
                r = 1.02 - (z - 2.1) * .20
                w.ball((math.cos(t) * r * k, math.sin(t) * r * k, z * k), .048 * k, d, parent=g)
    for a in (0, math.pi):                                                        # 종 치는 자리(둥근 무늬)
        for r, q in ((.24, d), (.17, m), (.11, d)):
            o = w.tube((math.cos(a) * (1.12 + (.24 - r) * .12) * k, math.sin(a) * 1.12 * k, .98 * k), r * k, .045 * k, q, parent=g, rot=(0, math.pi / 2, a), sides=28)
    w.tube((0, 0, 3.05 * k), .12 * k, .55 * k, d, parent=g)
    w.line([(-.34 * k, 0, 3.08 * k), (-.26 * k, 0, 3.4 * k), (0, 0, 3.55 * k), (.26 * k, 0, 3.4 * k), (.34 * k, 0, 3.08 * k)], .07 * k, d).parent = g
    return g


def pavilion(w, p=(0, 0, 0), wide=9., deep=9., h=5.2, base=1.2, bays=4):
    """종각 — 붉은 기둥, 초록 들보, 기와지붕."""
    g = w.group(p, "pavilion")
    red, grn, st, tl, yl = _p(w, "red", (.42, .075, .045), .5), _p(w, "grn", (.05, .23, .17), .55), _p(w, "stone", (.36, .35, .33), .85, bump=(40, .5, .01)), _p(w, "giwa", (.075, .08, .09), .55, bump=(90, .6, .02)), _p(w, "yel", (.62, .42, .10), .5)
    w.box((0, 0, 0), (wide + 3, deep + 3, base * .5), st, parent=g)
    w.box((0, 0, base * .5), (wide + 1.6, deep + 1.6, base * .5), st, parent=g)
    X, Y = np.linspace(-wide / 2, wide / 2, bays), np.linspace(-deep / 2, deep / 2, bays)
    for x in X:
        for y in Y:
            if abs(x) == wide / 2 or abs(y) == deep / 2:
                w.tube((x, y, base), .24, h, red, .21, parent=g, sides=24)
    for z, m, t in ((h - .75, grn, .42), (h - .30, red, .26), (h - .02, grn, .30)):
        for s in (-1, 1):
            w.box((0, s * deep / 2, base + z), (wide + .7, .34, t), m, parent=g)
            w.box((s * wide / 2, 0, base + z), (.34, deep + .7, t), m, parent=g)
    for s in (-1, 1):                                                             # 들보 끝 무늬
        for q in np.linspace(-wide / 2 + .5, wide / 2 - .5, 12):
            w.box((q, s * (deep / 2 + .19), base + h - .67), (.16, .03, .26), yl, parent=g)
            w.box((s * (wide / 2 + .19), q * deep / wide, base + h - .67), (.03, .16, .26), yl, parent=g)
    z0 = base + h + .25
    n, k = 40, 14
    V, F = [], []
    ow, od = wide / 2 + 2.6, deep / 2 + 2.6
    for i in range(n * 4):                                                        # 모임지붕
        t = i / (n * 4) * 4
        sd, u = int(t), (t % 1) * 2 - 1
        ex, ey = ((u, -1), (1, u), (-u, 1), (-1, -u))[sd]
        for j in range(k):
            q = j / (k - 1)
            lift = .55 * abs(u) ** 3 * (1 - q) ** 2
            V.append((ex * ow * (1 - q), ey * od * (1 - q), z0 + 3.5 * q ** 1.35 + lift))
    N = n * 4
    for i in range(N):
        for j in range(k - 1):
            F.append((i * k + j, ((i + 1) % N) * k + j, ((i + 1) % N) * k + j + 1, i * k + j + 1))
    r = w.mesh("proof", np.array(V) * w.M, F, tl)
    r.parent = g
    q = r.modifiers.new("s", "SOLIDIFY")
    q.thickness = .28 * w.M
    w.box((0, 0, z0 - .1), (ow * 1.86, od * 1.86, .12), grn, parent=g)
    for i in range(N // 2):                                                       # 기왓골
        t = i / (N // 2) * 4
        sd, u = int(t), (t % 1) * 2 - 1
        ex, ey = ((u, -1), (1, u), (-u, 1), (-1, -u))[sd]
        P = [(ex * ow * (1 - q), ey * od * (1 - q), z0 + 3.5 * q ** 1.35 + .55 * abs(u) ** 3 * (1 - q) ** 2 + .02) for q in np.linspace(0, .93, 9)]
        w.line(P, .085, tl).parent = g
    w.ball((0, 0, z0 + 3.6), .42, tl, parent=g, scale=(1, 1, 1.4))
    return g, base


def radio(w, p=(0, 0, 0), s=1., rot=0.):
    """오래된 나무 라디오. 앞은 -y."""
    g = w.group(p, "radio")
    g.rotation_euler.z = rot
    wd, cl, br, k = _p(w, "rwood", (.26, .115, .045), .35, bump=(18, .35, .01)), _p(w, "cloth", (.36, .29, .19), .95, bump=(700, 1., .01)), _p(w, "brass", (.62, .45, .18), .3, .9), _p(w, "knob", (.10, .07, .05), .35)
    w.box((0, 0, 0), (.62 * s, .24 * s, .36 * s), wd, parent=g, bevel=.03 * s)
    w.box((-.10 * s, -.122 * s, .05 * s), (.36 * s, .012 * s, .25 * s), cl, parent=g, bevel=.004)
    for q in range(7):
        w.box((-.10 * s, -.131 * s, (.075 + .033 * q) * s), (.35 * s, .006 * s, .006 * s), br, parent=g)
    w.box((.19 * s, -.123 * s, .20 * s), (.17 * s, .012 * s, .10 * s), w.light("dial", (1, .72, .30), 2.6), parent=g)
    for q in range(9):
        w.box(((.115 + .0187 * q) * s, -.1305 * s, .225 * s), (.0025 * s, .004 * s, (.05 if q % 2 else .03) * s), k, parent=g)
    w.box((.17 * s, -.133 * s, .205 * s), (.005 * s, .004 * s, .09 * s), _p(w, "needle", (.7, .05, .03), .4), parent=g)
    for x in (.135, .245):
        w.tube((x * s, -.12 * s, .115 * s), .034 * s, .035 * s, k, .030 * s, parent=g, rot=(math.pi / 2, 0, 0), sides=28)
    return g


def room(w, wide=4.2, deep=3.6, h=2.35, wall=(.62, .54, .40), night=True):
    """시골집 안방 — 장판, 벽지, 창호지 문(-x 벽), 유리창(+y 벽). 방 가운데가 (0, 0)."""
    pap, flo, wd = _p(w, "wallp", wall, .95, bump=(260, .25, .004)), _p(w, "floor", (.52, .33, .11), .28, bump=(6, .1, .01)), _p(w, "rwd", (.20, .11, .055), .6, bump=(24, .4, .01))
    w.box((0, 0, -.1), (wide, deep, .1), flo)
    w.box((0, 0, h), (wide, deep, .1), _p(w, "ceil", (.66, .60, .48), .95))
    for x in np.linspace(-wide / 2, wide / 2, 5)[1:-1]:                           # 장판 이음매
        w.box((x, 0, .0005), (.006, deep, .001), _p(w, "seam", (.38, .22, .07), .5))
    a, b, z0, z1 = -.62, .62, .85, 1.85                                            # 창 구멍
    y = deep / 2
    for x0, x1, q0, q1 in ((-wide / 2, a, 0, h), (b, wide / 2, 0, h), (a, b, 0, z0), (a, b, z1, h)):
        w.box(((x0 + x1) / 2, y + .05, q0), (x1 - x0, .1, q1 - q0), pap)
    for s in (-1, 1):
        w.box((s * (wide / 2 + .05), 0, 0), (.1, deep + .2, h), pap)
    w.box((0, y - .012, 0), (wide, .02, .09), wd)
    fr = w.group((0, y - .01, 0), "window")
    for x in (a, 0, b):
        w.box((x, 0, z0 - .03), (.06, .07, z1 - z0 + .06), wd, parent=fr)
    for z in (z0 - .04, (z0 + z1) / 2 + .1, z1 - .01):
        w.box((0, 0, z), (b - a + .06, .07, .05), wd, parent=fr)
    gl = _p(w, "pane", (.75, .85, .95), .03, 0, 0, .10)
    w.box((0, .01, z0), (b - a, .004, z1 - z0), gl, parent=fr)
    return fr


def cushion(w, p, size=(.6, .6, .1), color=(.45, .06, .08)):
    return w.box(p, size, _p(w, "cush", color, .95, bump=(300, .5, .005)), bevel=.045)


def low_table(w, p=(0, 0, 0), size=(.8, .5, .27)):
    """작은 밥상."""
    g = w.group(p, "table")
    m = _p(w, "tbl", (.20, .075, .03), .25, bump=(14, .2, .01))
    w.box((0, 0, size[2] - .03), (size[0], size[1], .03), m, parent=g, bevel=.01)
    for x in (-1, 1):
        for y in (-1, 1):
            w.tube((x * (size[0] / 2 - .06), y * (size[1] / 2 - .06), 0), .02, size[2] - .03, m, .026, parent=g, sides=16)
    return g


def phone(w, p=(0, 0, 0), color=(.30, .62, 1.), power=1.6):
    """손전화 — 화면이 빛난다. 눕혀 놓은 꼴."""
    g = w.group(p, "phone")
    w.box((0, 0, 0), (.078, .162, .009), _p(w, "phb", (.03, .03, .035), .25, .4), parent=g, bevel=.004)
    w.box((0, 0, .0088), (.070, .150, .001), w.light("screen", color, power), parent=g)
    return g


def poplar(w, seed=0, h=11.5):
    """미루나무 잎 덩이(높이 h 미터) — 위로 뻗은 잎이 촘촘하다."""
    r = np.random.default_rng(seed)
    n = 5200
    k = r.uniform(0, 1, n) ** .9
    rad = 1.15 * np.sin(np.pi * np.clip(k * .92 + .06, 0, 1)) ** .75 * (1 - .35 * k)
    a = r.uniform(0, 2 * np.pi, n)
    q = rad * r.uniform(.35, 1.05, n) * (1 + .22 * np.sin(a * 3 + k * 14))
    c = np.stack([np.cos(a) * q, np.sin(a) * q, k * h], -1)
    d = np.stack([np.cos(a) * .45 + r.normal(0, .35, n), np.sin(a) * .45 + r.normal(0, .35, n), np.full(n, .95)], -1)
    s = np.cross(d, r.normal(size=(n, 3)))
    s /= np.linalg.norm(s, axis=1)[:, None] + 1e-9
    L, W = r.uniform(.28, .55, n)[:, None], r.uniform(.10, .19, n)[:, None]
    V = np.stack([c - d * L * .5, c + s * W, c + d * L * .6, c - s * W], 1).reshape(-1, 3)
    return V, np.arange(n * 4).reshape(-1, 4)


def field_road(w, seed=3, long=260, season="spring"):
    """시골 들길(+y 로 뻗는다) — 논밭, 미루나무, 먼 산, 전봇대. 길 높이 함수 z(x, y)."""
    from kit import noise, nd
    r = np.random.default_rng(seed)
    X, Y = np.meshgrid(np.linspace(-90, 90, 300), np.linspace(-25, long, 420))
    bend = lambda y: 5.5 * np.sin(y / 46 + .4) - 5.5 * math.sin(.4)
    u = X - bend(Y)
    rd = np.exp(-(np.abs(u) / 1.9) ** 6)
    base = noise(X.shape, 30, seed) * .55 * np.clip((np.abs(u) - 4) / 14, 0, 1)
    H = base + .32 * np.exp(-(np.abs(u) / 2.9) ** 4) - .05 * rd * np.abs(np.sin(X * 0)) + noise(X.shape, 1.6, seed + 1) * .025
    H = H - .30 * np.exp(-((np.abs(u) - 4.3) / .7) ** 2)
    P = {"spring": ((.19, .27, .07), (.27, .31, .09), (.34, .24, .13)), "fall": ((.56, .42, .10), (.50, .40, .12), (.62, .47, .13)), "winter": ((.40, .34, .20), (.34, .30, .19), (.30, .23, .15))}[season]
    f = (np.floor((Y + 25) / 19) * 3 + (u > 0) * 5 + np.floor(np.abs(u) / 24) * 7).astype(int) % 3
    c = np.array(P)[f] * (1 + .16 * noise(X.shape, 2, 7))[..., None]
    c = np.where((np.abs(((Y + 25) % 19) - 9.5) > 8.9)[..., None] | ((np.abs(u) % 24 > 23.2) & (np.abs(u) > 5))[..., None], np.array([.20, .25, .08]), c)
    c = np.where((np.abs(u) < 5)[..., None], np.array([.22, .26, .09]) * (1 + .2 * noise(X.shape, 1.2, 9))[..., None], c)
    c = c * (1 - rd[..., None]) + np.array([.47, .36, .22]) * (1 + .10 * noise(X.shape, 1.5, 5))[..., None] * rd[..., None]
    c = np.where((np.abs(np.abs(u) - .55) < .20)[..., None], c * .88, c)                # 바퀴 자국
    i = np.arange(X.size).reshape(X.shape)
    m, nt = w.mat("field")
    from kit import node
    vc, bs = node(nt, "ShaderNodeVertexColor", layer_name="c"), node(nt, "ShaderNodeBsdfPrincipled", Roughness=.95)
    nt.links.new(vc.outputs[0], bs.inputs["Base Color"])
    _, bp = w.bump(nt, 120, .8, .03)
    nt.links.new(bp.outputs[0], bs.inputs["Normal"])
    w.finish(m, bs.outputs[0])
    w.mesh("fieldg", np.stack([X, Y, H], -1).reshape(-1, 3) * w.M, np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4), m, colors=c.reshape(-1, 3))
    z = lambda x, y: float(nd.map_coordinates(H, [[(y + 25) / (long + 25) * 419], [(x + 90) / 180 * 299]], order=1, mode="nearest")[0])
    ax = np.linspace(-1400, 1400, 260)                                              # 먼 산
    for k, (d, h, cc) in enumerate(((620, 75, (.12, .20, .08)), (1000, 150, (.10, .17, .08)))):
        e = h * (.45 + .55 * np.abs(noise((260,), 14, seed + k))) + noise((260,), 3, seed + 5 + k) * 5
        yy = np.linspace(0, 260, 12)
        V = np.array([(a, d + b, -2 + q * math.sin(b / 260 * math.pi / 2)) for b in yy for a, q in zip(ax, e)])
        j = np.arange(len(V)).reshape(12, 260)
        w.mesh("hill", V * w.M, np.stack([j[:-1, :-1], j[:-1, 1:], j[1:, 1:], j[1:, :-1]], -1).reshape(-1, 4), w.paint(f"hill{k}", cc, .95, bump=(5, 1., .6)))
    w.box((0, 700, -3), (3600, 1400, 2.2), w.paint("plain", {"spring": (.22, .28, .09), "fall": (.52, .41, .13), "winter": (.36, .31, .20)}[season], .95, bump=(6, 1., .2)))
    leaf = w.paint("leafy", {"spring": (.13, .25, .05), "fall": (.52, .34, .05), "winter": (.24, .20, .14)}[season], .8)
    q = []
    for y in np.arange(4, long - 10, 13.):                                         # 길가 미루나무
        s = 1 if (y // 13) % 2 else -1
        x = float(bend(y)) + s * r.uniform(6, 7.5)
        q.append((x, y, z(x, y)))
        w.tube((x, y, z(x, y) - .3), .17, 3.2, w.paint("bark", (.25, .20, .15), .9), .12, sides=10)
    w.scatter("pop", np.array(q) + [0, 0, 1.5], [poplar(w, i) for i in range(3)], 1., leaf, True)
    q = np.column_stack([r.uniform(-88, 88, 900), r.uniform(0, long, 900)])
    q = q[np.abs(q[:, 0] - bend(q[:, 1])) > 30]
    q = np.array([(a, b, z(a, b)) for a, b in q[::5]])
    w.scatter("bush", q, [w._tree(k, None, False) for k in range(4)], 2.4, w.paint("leaf2", (.10, .19, .045), .8))
    n = 120000                                                                     # 길섶 풀
    s, d, y = r.choice([-1, 1], n), 2.0 + r.exponential(2.6, n), r.uniform(-14, 90, n) 
    x = bend(y) + s * d
    ok = np.abs(x) < 88
    x, y = x[ok], y[ok]
    zz = nd.map_coordinates(H, [(y + 25) / (long + 25) * 419, (x + 90) / 180 * 299], order=1, mode="nearest")
    h, t, th = r.uniform(.07, .27, len(x)), r.uniform(-.12, .12, (2, len(x))), r.uniform(0, 3.1, len(x))
    a = np.stack([x - .006 * np.cos(th), y - .006 * np.sin(th), zz], -1)
    b = np.stack([x + .006 * np.cos(th), y + .006 * np.sin(th), zz], -1)
    c_ = np.stack([x + t[0], y + t[1], zz + h], -1)
    w.mesh("grass", np.stack([a, b, c_], 1).reshape(-1, 3) * w.M, np.arange(len(x) * 3).reshape(-1, 3), w.paint("grs", {"spring": (.20, .32, .07), "fall": (.55, .44, .16), "winter": (.52, .43, .25)}[season], .9), True)
    return z, bend


def satchel(w, g):
    """등에 멘 책보. person 의 묶음을 준다."""
    m = _p(w, "bojagi", (.52, .12, .10), .9, bump=(200, .5, .01))
    w.box((0, -.22, 1.10), (.34, .13, .24), m, parent=g, bevel=.05)
    w.line([(-.17, -.17, 1.20), (-.20, .10, 1.36), (.0, .19, 1.22), (.19, .08, 1.02), (.17, -.17, 1.14)], .022, m).parent = g



def asia(w, name="asia", exag=9., snow=0.):
    """동아시아 큰 지도 — 높이는 진짜, 색은 자연 색 지도(world.jpg)."""
    import os
    from PIL import Image
    from kit import nd
    Image.MAX_IMAGE_PIXELS = None
    g = w.place(name)
    d = np.load(os.path.join(os.environ.get("REAL_GEO", "geo"), name + ".npz"))["meta"]
    z, n, x0, y0 = int(d[2]), int(d[3]), d[5], d[6]
    k = g.H.shape[0]
    a = np.asarray(Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "img", "world.jpg")).convert("RGB")).astype("f4") / 255
    lon = (x0 + (np.arange(k) + .5) / 256) / 2 ** z * 360 - 180
    lat = np.degrees(np.arctan(np.sinh(np.pi * (1 - 2 * (y0 + (np.arange(k) + .5) / 256) / 2 ** z))))
    lon = (lon + 180) % 360 - 180
    A, B = np.meshgrid((90 - lat) / 180 * a.shape[0], (lon + 180) / 360 * a.shape[1], indexing="ij")
    c = np.stack([nd.map_coordinates(a[..., i], [A, B], order=1, mode="nearest") for i in range(3)], -1)
    c = np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
    sea = g.H <= 0
    c = np.clip(c * np.array([.72, .74, .60]), 0, 1) ** 1.3
    if snow:                                                        # 겨울 땅 빛 — 남쪽만 푸르다
        u = np.clip((lat[:, None, None] - 27) / 9, 0, .85)
        c = c * (1 - u) + c.mean(-1, keepdims=True) * np.array([1.12, .90, .62]) * u
    c = np.where(sea[..., None], np.array([.012, .05, .075]), c)
    if snow:
        la = np.repeat(lat[:, None], k, 1)
        q = np.clip((la - 41 + g.H / 500 + nd.gaussian_filter(np.random.default_rng(1).normal(size=c.shape[:2]), 6) * 12) / 9, 0, 1)[..., None] * snow * ~sea[..., None]
        c = c * (1 - q) + np.array([.72, .78, .86]) * q
    g.H = np.where(sea, -40., np.maximum(g.H, 20.))
    g.exag = exag
    m = 2
    c0 = c
    H = g.H.reshape(k // m, m, k // m, m).mean((1, 3))
    g.H, g.X, g.Y, g.dx, g.dy = H, g.X.reshape(-1, m).mean(1), g.Y.reshape(-1, m).mean(1), g.dx * m, g.dy * m
    w.terrain(g, "land", exag=exag, colors=c0, grain=(3, .35, .03), speck=.10)
    w.sea = w.water(0, "sea", size=3e7, wave=.10)
    if snow:                                                        # 자료가 끝나는 북쪽 너머도 눈 덮인 땅
        a, b, y = g.X[0] - 6e6, g.X[-1] + 6e6, g.Y[0] - 2 * abs(g.dy)
        w.mesh("north", np.array([(a, y, 1500), (b, y, 1500), (b, y + 9e6, 1500), (a, y + 9e6, 1500)]) * w.M, [(0, 1, 2, 3)], w.paint("northm", (.70, .76, .84), .95))
    return g


def snowfall(w, box, n=2500, r=.03, speed=1.6, drift=(1.2, 0.), seed=1):
    """눈발 — box=(x0, x1, y0, y1, z0, z1) 안에서 내린다(미터)."""
    g = np.random.default_rng(seed)
    x0, x1, y0, y1, z0, z1 = box
    lo, hi = np.array([x0, y0, z0], "f8"), np.array([x1, y1, z1], "f8")
    p = lo + (hi - lo) * g.random((n, 3))
    v = np.stack([np.full(n, drift[0]), np.full(n, drift[1]), -speed * g.uniform(.7, 1.3, n)], -1)
    f = g.uniform(0, 6, n)
    m = w.paint("flake", (.92, .94, 1.), .9, glow=.35)
    o = w.dots(p, r, m, "flake")

    def go(t):
        q = p + v * t
        q[:, 0] += .25 * np.sin(t * 1.7 + f)
        w.set_dots(o, lo + (q - lo) % (hi - lo))
    w.every(go)
    return o


def parcel(w, p=(0, 0, 0), size=(.42, .32, .26), tape=(.75, .12, .08), parent=None):
    """소포 상자 — 갈색 골판지에 빨간 띠."""
    g = w.group(p, "parcel")
    if parent:
        g.parent = parent
    a, b, c = size
    cb, tp, lb = _p(w, "card", (.48, .31, .165), .9, bump=(80, .3, .004)), _p(w, "tape", tape, .35), _p(w, "label", (.85, .84, .80), .6)
    w.box((0, 0, 0), size, cb, parent=g, bevel=.008 * a / .42)
    w.box((0, 0, 0), (a * .16, b * 1.012, c * 1.012), tp, parent=g)
    w.box((0, 0, c * .42), (a * 1.012, b * 1.012, c * .10), tp, parent=g)
    w.box((-a * .27, -b * .507, c * .14), (a * .30, b * .01, c * .24), lb, parent=g)
    for i in range(3):
        w.box((-a * .27, -b * .513, c * (.19 + .055 * i)), (a * (.22 - .04 * i), b * .004, c * .018), _p(w, "ink", (.05, .05, .06), .7), parent=g)
    return g


def oil_bottle(w, p=(0, 0, 0), parent=None):
    """초록 병에 담은 참기름, 신문지로 막은 마개."""
    g = w.group(p, "oil")
    if parent:
        g.parent = parent
    gl = _p(w, "oilglass", (.05, .16, .05), .06, 0, 0, .55)
    lathe(w, [(0, 0), (.033, 0), (.036, .005), (.036, .155), (.030, .185), (.015, .215), (.013, .265), (.015, .27)], gl, parent=g, sides=40)
    lathe(w, [(0, .004), (.0325, .004), (.0325, .15), (.027, .18), (.0125, .212), (0, .212)], _p(w, "oil", (.30, .11, .012), .15), parent=g, sides=40)
    lathe(w, [(.0145, .255), (.019, .262), (.021, .285), (.016, .297), (0, .299)], _p(w, "cap", (.78, .74, .62), .8), parent=g, sides=24)
    w.box((0, -.0362, .055), (.040, .001, .06), _p(w, "lab", (.86, .82, .70), .7), parent=g)
    return g


def updraft(w, P, size, wide=1.5, color=(.72, .93, 1.), power=2.2):
    """아래서 위로 떠미는 화살표들. P=[(x, y, 바닥 높이, 오르는 거리, 어긋남)]. go(t, k) 의 k 는 0~1."""
    m = w.light("updraft", color, power, .72)
    s = size
    v = [(-.16, 0, 0), (.16, 0, 0), (.16, 0, .55), (.42, 0, .55), (0, 0, 1.), (-.42, 0, .55), (-.16, 0, .55)]
    O = []
    for q in P:
        me = bpy.data.meshes.new("up")
        me.from_pydata([tuple(np.array(a) * s * w.M) for a in v], [], [(0, 1, 2, 6), (5, 6, 2, 3, 4)])
        me.materials.append(m)
        o = bpy.data.objects.new("up", me)
        w.sc.collection.objects.link(o)
        o.visible_shadow = o.visible_diffuse = False
        O.append(o)

    def go(t, k=1., speed=.45):
        for o, (x, y, z, h, f) in zip(O, P):
            q = (t * speed + f) % 1
            a = min(1, q * 5) * min(1, (1 - q) * 4) * k
            o.hide_render = a < .02
            o.scale = (max(.01, a),) * 3
            o.location = w.v((x, y, z + h * q))
    return go


def streams(w, paths, r, name="wind", color=(.55, .80, 1.), power=2.2, span=.32, speed=.5, alpha=.75):
    """바람 줄기 — 줄마다 토막 하나가 길을 따라 흐른다. go(t, k) 의 k 는 0~1 세기."""
    g = np.random.default_rng(3)
    m = w.light(name, color, power, alpha)
    O = [(w.line(p, r * g.uniform(.6, 1.2), m, name), g.uniform(0, 1), g.uniform(.8, 1.25)) for p in paths]
    for o, _, _ in O:
        o.visible_shadow = False

    def go(t, k=1.):
        for i, (o, f, v) in enumerate(O):
            if i / len(O) > k:
                o.hide_render = True
                continue
            q = (t * speed * v + f) % (1 + span)
            w.draw(o, min(1, q), max(0, q - span))
    return go


def steam(w, p=(0, 0, 0)):
    """증기기관차 + 나무 객차 둘. 앞은 +y. 돌려주는 것: (묶음, 바퀴 돌리기, 굴뚝 자리)."""
    g = w.group(p, "steam")
    k, d, r, br, wd = _p(w, "iron", (.035, .036, .04), .42, .7), _p(w, "iron2", (.07, .07, .075), .5, .6), _p(w, "wred", (.42, .05, .03), .5), _p(w, "brs", (.62, .44, .16), .3, .9), _p(w, "wagon", (.24, .085, .045), .6, bump=(16, .3, .01))
    w.tube((0, -3.4, 2.35), .92, 8.2, k, parent=g, rot=(-math.pi / 2, 0, 0))                        # 보일러
    w.tube((0, 4.75, 2.35), .96, .35, d, .80, parent=g, rot=(-math.pi / 2, 0, 0))
    w.tube((0, 5.05, 2.35), .30, .12, br, parent=g, rot=(-math.pi / 2, 0, 0))
    w.tube((0, 3.9, 3.1), .26, 1.35, k, .36, parent=g)
    w.ball((0, 1.6, 3.25), .42, br, parent=g, scale=(1, 1, .9))
    w.ball((0, -1.0, 3.25), .36, k, parent=g, scale=(1, 1, .8))
    w.box((0, -4.6, 1.15), (2.6, 2.5, 2.5), k, parent=g, bevel=.05)                                 # 운전실
    w.box((0, -4.6, 3.65), (3.0, 3.0, .16), d, parent=g)
    for s in (-1, 1):
        w.box((s * 1.31, -4.3, 2.45), (.02, 1.1, .85), w.light("cabw", (1, .62, .25), 2.4), parent=g)
        w.box((s * 1.05, .3, 1.22), (.42, 9.2, .10), d, parent=g)
    w.box((0, .2, .75), (1.5, 11, .5), d, parent=g)
    w.box((0, 5.75, .55), (2.5, .3, .5), r, parent=g)
    w.ball((0, 5.1, 3.35), .26, w.light("elamp", (1, .93, .75), 25), parent=g)
    W = []

    def wheel(y, rad, par):
        for s in (-1, 1):
            h = w.group((s * .82, y, rad), "wh")
            h.parent = par
            w.tube((-.07, 0, 0), rad, .14, r, parent=h, rot=(0, math.pi / 2, 0), sides=36)
            w.tube((s * .08 - .01, 0, 0), rad * .86, .02, k, parent=h, rot=(0, math.pi / 2, 0), sides=36)
            for q in range(5):
                a = q / 5 * 6.283
                w.tube((s * .10, math.cos(a) * rad * .45, math.sin(a) * rad * .45), rad * .20, .02, r, parent=h, rot=(0, math.pi / 2, 0), sides=14)
            W.append((h, rad))
    for y in (3.7, 1.9, .1, -1.7):
        wheel(y, .72 if y < 3 else .45, g)
    rods = [w.box((s * 1.0, .1, .72), (.06, 3.9, .12), _p(w, "rod", (.6, .6, .6), .3, .9), parent=g) for s in (-1, 1)]
    t = w.group((0, -8.6, 0), "tender")
    t.parent = g
    w.box((0, 0, .9), (2.6, 4.4, 1.7), k, parent=t, bevel=.05)
    for i in range(24):
        a = (i * 2.4) % 6.28
        w.ball((math.cos(a) * .95 * ((i % 5) / 5 + .1), math.sin(a) * 1.7 * ((i % 7) / 7), 2.6), .34, _p(w, "coal", (.02, .02, .022), .7), parent=t, scale=(1, 1.2, .7))
    wheel(1.3, .45, t)
    wheel(-1.3, .45, t)
    for i in range(3):
        c = w.group((0, -17.2 - i * 12.4, 0), "wag")
        c.parent = g
        w.box((0, 0, 1.0), (2.7, 11.6, 2.3), wd, parent=c, bevel=.04)
        w.tube((0, -5.9, 3.05), 1.42, 11.8, _p(w, "wroof", (.16, .16, .17), .7), parent=c, rot=(-math.pi / 2, 0, 0)).scale = (1, .42, 1)
        for s in (-1, 1):
            for q in range(7):
                w.box((s * 1.36, -4.6 + q * 1.53, 2.0), (.03, .82, .85), w.light("wagw", (1, .80, .50), 1.6), parent=c)
        wheel(4.2, .45, c)
        wheel(-4.2, .45, c)

    def roll(s):
        for h, rad in W:
            h.rotation_euler.x = -s / rad
        for o in rods:
            o.location = (o.location.x, (.1 + .36 * math.sin(s / .72)) * w.M, (.72 + .36 * math.cos(s / .72)) * w.M)
    return g, roll, (0, 3.9, 4.5)


def track(w, x=0., y0=-60, y1=400, name="track", ballast=True):
    """철길 한 줄(+y 로)."""
    if ballast:
        V = [(x + a, y, z) for y in (y0, y1) for a, z in ((-2.3, -.55), (-1.6, -.14), (1.6, -.14), (2.3, -.55))]
        w.mesh("ballast", np.array(V) * w.M, [(i, i + 1, i + 5, i + 4) for i in range(3)], _p(w, "ballast", (.27, .24, .21), .95, bump=(260, 1., .03)), True)
    sl = _p(w, "sleeper", (.17, .115, .07), .9)
    Y = np.arange(y0, y1, .65)
    b = np.array([(a, c, d) for a in (-1.2, 1.2) for c in (-.11, .11) for d in (-.16, -.03)])
    f = np.array([(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)])
    w.mesh("sleepers", (b[None] + np.stack([Y * 0 + x, Y, Y * 0], -1)[:, None]).reshape(-1, 3) * w.M, (f[None] + np.arange(len(Y))[:, None, None] * 8).reshape(-1, 4), sl, True)
    st = _p(w, "steel", (.55, .53, .50), .28, .9)
    for s in (-.72, .72):
        w.box((x + s, (y0 + y1) / 2, -.03), (.075, y1 - y0, .15), st)


def smoke_trail(w, n=56, size=1., color=(.86, .87, .89), name="stm"):
    """굴뚝에서 뒤로 흩어지는 김 · 연기. go(t, 굴뚝 자리(미터), 뒤로 밀리는 빠르기)."""
    r = np.random.default_rng(5)
    m = w.soft(name, color, .26, 1.3, .22, 1.1)
    O = []
    for i in range(n):
        o = w.ball((0, 0, 0), 1., m)
        o.visible_shadow = False
        O.append((o, r.uniform(-1, 1, 3), r.uniform(0, 6)))

    def go(t, p, v=12.):
        for i, (o, d, f) in enumerate(O):
            k = (t * .55 + i / n) % 1
            o.location = w.v((p[0] + d[0] * (.2 + 2.6 * k) * size, p[1] - v * k * 1.8 + d[1] * 2 * k, p[2] + (4.6 * k ** .6 + d[2] * 2.2 * k) * size))
            q = size * (.35 + 1.9 * k ** .8) * min(1, (1 - k) * 4) * (1 + .5 * d[0] * d[2])
            o.scale = (q, q * (1 + .2 * d[1]), q * .9)
            o.rotation_euler = (f, f * 2 + t * .4, 0)
    return go


def dokdo(w):
    """독도 — PLACES 에 ("place", "dokdo", 37.2415, 131.8665, 14, 1, 2) 를 적어 둔다. 바닥 모양은 위성 사진 그대로, 높이는 서도 168미터 · 동도 98미터에 맞춰 깎았다. (땅, 등대 자리, 서도 꼭대기)를 돌려준다."""
    import numpy as np
    from kit import Ground, nd, noise
    g = w.place("dokdo")
    a = g.rgb.astype("f4")
    m = a.shape[0] // g.H.shape[0]
    br = a.max(-1)
    sea = np.median(br)
    k = nd.binary_opening(br > sea * 1.45, iterations=1)
    n = a.shape[0]
    s0, s1 = n // 2 - 200, n // 2 + 200
    k = k[s0:s1, s0:s1].astype("f4")
    up = 4
    k = nd.zoom(nd.gaussian_filter(k, .7), up, order=1)
    X = np.interp(np.arange(k.shape[1]) / up / m + s0 / m, np.arange(len(g.X)), g.X)
    Y = np.interp(np.arange(k.shape[0]) / up / m + s0 / m, np.arange(len(g.Y)), g.Y)
    land = k > .45
    lab, cnt = nd.label(land)
    size = nd.sum(land, lab, range(1, cnt + 1))
    big = np.argsort(size)[::-1][:2] + 1
    px = abs(X[1] - X[0])
    d = nd.distance_transform_edt(land) * px
    r = 1 - np.abs(noise(k.shape, 26, 5)) * .55
    f = noise(k.shape, 7, 6)
    H = np.zeros(k.shape, "f4")
    at = {}
    for i in range(1, cnt + 1):
        q = lab == i
        if size[i - 1] < 60:
            continue
        cx = X[np.where(q)[1]].mean()
        top = {}
        if i in big:
            peak = None
        t = d[q].max()
        H[q] = (np.minimum(1, d[q] / max(t, 1)) ** .62) * (min(26, t * 1.3) if i not in big else 1.)
        if i in big:
            at[i] = (cx, q)
    w_, e_ = sorted(at, key=lambda i: at[i][0])                # 왼쪽이 서도
    for i, hh in ((w_, 168.), (e_, 98.)):
        q = at[i][1]
        u = np.where(q, nd.gaussian_filter(d * q, 3), 0)
        u = u / u.max()
        c = np.unravel_index(np.argmax(u), u.shape)
        XX, YY = np.meshgrid(X, Y)
        cone = np.clip(1 - np.hypot(XX - X[c[1]], YY - Y[c[0]]) / (260 if hh > 120 else 330), .12, 1)
        z = (u ** .5 * .62 + cone * .45) * (u > 0) * np.clip(u * 9, 0, 1)
        if hh < 120:                                            # 동도 꼭대기는 움푹 팬 자리가 있다
            z = z - .28 * np.exp(-(np.hypot(XX - X[c[1]], YY - Y[c[0]]) / 34) ** 2)
        z = z * (.80 + .20 * r) + f * .018
        H[q] = (z / z[q].max() * hh)[q]
    H = nd.gaussian_filter(H, .8) + np.where(land, noise(k.shape, 2.2, 8) * 2.0 * np.clip(d / 12, 0, 1), 0)
    H = np.where(land, np.maximum(H, 1.2), -6)
    q = np.where(at[e_][1], H, 0)                               # 등대는 동도 꼭대기에. 둘레를 평평하게 고른다
    iy, ix = np.unravel_index(np.argmax(q), q.shape)
    XX, YY = np.meshgrid(X, Y)
    k1 = np.exp(-(np.hypot(XX - X[ix], YY - Y[iy]) / 20) ** 6)
    H = H * (1 - k1) + 95. * k1
    G = Ground(H.astype("f4"), X, Y, g.rgb, g.cover)
    gy, gx = np.gradient(H, px)
    st = np.hypot(gx, gy)
    c0 = np.array([.33, .27, .20]) * (1 + .22 * noise(k.shape, 3, 9))[..., None]
    c0 = c0 * (1 - .25 * (np.abs(noise(k.shape, 11, 12)) > 1.1))[..., None]
    gr = np.clip((1.05 - st) * 1.6, 0, 1) * np.clip((H - 22) / 25, 0, 1)
    c0 = c0 * (1 - gr[..., None]) + np.array([.22, .27, .10]) * (1 + .2 * noise(k.shape, 5, 2))[..., None] * gr[..., None]
    wet = np.clip(1 - H / 7, 0, 1)[..., None]
    c0 = c0 * (1 - .62 * wet)
    w.terrain(G, "isle", colors=c0, grain=(14, .9, .5), speck=.3)
    top = np.unravel_index(np.argmax(np.where(at[w_][1], H, 0)), H.shape)
    return G, (X[ix], Y[iy], 95.), (X[top[1]], Y[top[0]], 168.)


def dokdo_light(w, p, h=14.):
    """독도 등대와 돌아가는 빛줄기. (빛줄기, 불빛 높이)를 돌려준다."""
    x, y, z = p
    w.tube((x, y, z - 6), 12, 6.2, w.paint("pad", (.36, .34, .31), .9), sides=40)
    lighthouse(w, (x, y, z), h)
    w.box((x - 9, y - 1, z), (7, 6, 4), w.paint("hut", (.80, .80, .77), .7))
    b = beam(w, 0, 2600, 170, 1.)
    b.location = w.v((x, y, z + h + 1.5))
    return b, z + h + 1.5


# ── 얼음 · 물방울 · 빛줄기 · 아지랑이 (1/1 봇 시험 편에서 얼음이 플라스틱 상자, 더운 공기가 주황 얼룩으로 나와서 만들어 둔다) ──
def ice(w, name="ice", tint=(.50, .74, .83), cloudy=.5):
    """얼음 재질 — 속은 뿌옇고 가장자리는 맑고 겉은 젖어 번들거린다. cloudy 가 크면 더 하얗다."""
    from kit import node
    if ("ice", name) in w.mats:
        return w.mats["ice", name]
    m, nt = w.mat(name)
    L = nt.links.new
    pos = node(nt, "ShaderNodeNewGeometry").outputs["Position"]
    n, rp = node(nt, "ShaderNodeTexNoise", Scale=2.6 / w.M, Detail=5., Roughness=.6, Distortion=.25), node(nt, "ShaderNodeValToRGB")
    L(pos, n.inputs["Vector"])
    e = rp.color_ramp.elements
    e[0].position, e[0].color = .62 - .34 * cloudy, (*tint, 1)
    e[1].position, e[1].color = .86 - .30 * cloudy, (.86, .93, .96, 1)
    L(n.outputs[0], rp.inputs[0])
    bs = node(nt, "ShaderNodeBsdfPrincipled", Roughness=.16, IOR=1.31)
    bs.inputs["Transmission Weight"].default_value = .30
    bs.inputs["Subsurface Weight"].default_value = .0
    bs.inputs["Subsurface Radius"].default_value = (.5, .8, 1.)
    bs.inputs["Subsurface Scale"].default_value = .12 * w.M
    bs.inputs["Coat Weight"].default_value, bs.inputs["Coat Roughness"].default_value = .9, .03
    vo, cr, cm, mx = node(nt, "ShaderNodeTexVoronoi", Scale=.9 / w.M, feature="DISTANCE_TO_EDGE"), node(nt, "ShaderNodeMapRange"), node(nt, "ShaderNodeMath", operation="MULTIPLY"), node(nt, "ShaderNodeMixRGB")
    wb = node(nt, "ShaderNodeTexNoise", Scale=3.5 / w.M, Detail=4.)                     # 실금 — 군데군데만 하얗게
    L(pos, wb.inputs["Vector"])
    ad = node(nt, "ShaderNodeVectorMath", operation="MULTIPLY_ADD")
    L(wb.outputs["Color"], ad.inputs[0])
    ad.inputs[1].default_value = (.5 * w.M,) * 3
    L(pos, ad.inputs[2])
    L(ad.outputs[0], vo.inputs["Vector"])
    cr.inputs[1].default_value, cr.inputs[2].default_value, cr.inputs[3].default_value, cr.inputs[4].default_value = 0., .008, .9, 0.
    L(vo.outputs[0], cr.inputs[0])
    L(cr.outputs[0], cm.inputs[0])
    L(wb.outputs[0], cm.inputs[1])
    L(cm.outputs[0], mx.inputs[0])
    L(rp.outputs[0], mx.inputs[1])
    mx.inputs[2].default_value = (.97, 1, 1, 1)
    L(mx.outputs[0], bs.inputs["Base Color"])
    L(mx.outputs[0], bs.inputs["Emission Color"])
    bs.inputs["Emission Strength"].default_value = .10                                  # 속에서 빛이 도는 느낌
    b = None
    for sc, st, ds in ((5., .5, .03), (34., .35, .005)):
        q = node(nt, "ShaderNodeTexNoise", Scale=sc / w.M, Detail=3.)
        L(pos, q.inputs["Vector"])
        k = node(nt, "ShaderNodeBump", Strength=st, Distance=ds * w.M)
        L(q.outputs[0], k.inputs["Height"])
        if b:
            L(b.outputs[0], k.inputs["Normal"])
        b = k
    L(b.outputs[0], bs.inputs["Normal"])
    w.mats["ice", name] = w.finish(m, bs.outputs[0])
    return m


def ice_block(w, p, size=(1.2, .8, .5), rot=0., seed=0, mat=None, parent=None, melt=.12):
    """녹아서 모서리가 둥글어진 얼음 한 덩이. p 는 바닥 가운데. melt 가 크면 더 둥글다(0.05 갓 뜬 얼음 ~ 0.3 많이 녹은 얼음)."""
    g, n = np.random.default_rng(100 + seed), 13
    s = np.linspace(-1, 1, n)
    a, b = np.meshgrid(s, s, indexing="ij")
    o = np.ones_like(a)
    P = np.concatenate([np.stack(q, -1).reshape(-1, 3) for q in ((a, b, o), (b, a, -o), (o, a, b), (-o, b, a), (b, o, a), (a, -o, b))])
    h = np.asarray(size, "f8") / 2
    r = melt * 2 * h.min()
    X = np.sign(P) * np.abs(P) ** .8 * h
    c = np.clip(X, -(h - r), h - r)
    d = X - c
    X = c + d / np.maximum(np.linalg.norm(d, axis=1, keepdims=True), 1e-9) * r
    f, q = g.uniform(1.2, 2.6, (4, 3)) / h.mean(), g.uniform(0, 6.3, (4, 3))
    X = X + melt * .22 * h.min() * sum(np.sin(X @ np.diag(f[i]) + q[i]).prod(1, keepdims=True) * 1. for i in range(4)) * np.sign(P) * (np.abs(P) > .99)
    X[:, 2] += h[2]
    i, j = np.meshgrid(np.arange(n - 1), np.arange(n - 1), indexing="ij")
    k = (i * n + j).ravel()
    F = np.concatenate([np.stack([k, k + n, k + n + 1, k + 1], -1) + t * n * n for t in range(6)])
    ob = w.mesh("ice", X * w.M, F, mat or ice(w))
    ob.location, ob.rotation_euler.z = w.v(p), rot
    if parent:
        ob.parent = parent
    return ob


def clear(w, name="clear", tint=(.90, .96, 1.)):
    """맑은 물과 유리 재질(물방울, 물병, 유리창) — 속은 비치고 가장자리가 희게 빛난다."""
    from kit import node
    if ("clear", name) in w.mats:
        return w.mats["clear", name]
    m, nt = w.mat(name)                                        # 진짜 굴절은 빛을 몇 번 못 꺾어 까만 테로 나온다. 그래서 비침과 가장자리 빛으로 흉내 낸다
    L = nt.links.new
    lw, pw, mu, t, gl, e, ad, mi = node(nt, "ShaderNodeLayerWeight", Blend=.5), node(nt, "ShaderNodeMath", operation="POWER"), node(nt, "ShaderNodeMath", operation="MULTIPLY_ADD"), node(nt, "ShaderNodeBsdfTransparent"), node(nt, "ShaderNodeBsdfGlossy", Roughness=.06), node(nt, "ShaderNodeEmission"), node(nt, "ShaderNodeAddShader"), node(nt, "ShaderNodeMixShader")
    pw.inputs[1].default_value, mu.inputs[1].default_value, mu.inputs[2].default_value = 2.2, .72, .10
    t.inputs[0].default_value = e.inputs[0].default_value = (*tint, 1)
    e.inputs[1].default_value = .45
    L(lw.outputs["Facing"], pw.inputs[0])
    L(pw.outputs[0], mu.inputs[0])
    L(mu.outputs[0], mi.inputs[0])
    L(gl.outputs[0], ad.inputs[0])
    L(e.outputs[0], ad.inputs[1])
    L(t.outputs[0], mi.inputs[1])
    L(ad.outputs[0], mi.inputs[2])
    w.mats["clear", name] = w.finish(m, mi.outputs[0], False)
    return m


def puddle(w, p, size=(1., .7), seed=0, dark=.5):
    """바닥에 번진 얇은 물 — 바닥이 비치고 젖어 짙어지며 빛을 되비춘다. p 는 바닥 높이."""
    from kit import node
    if ("puddle", dark) not in w.mats:
        m, nt = w.mat("puddle")
        L = nt.links.new
        fr, t, gl, mi = node(nt, "ShaderNodeFresnel", IOR=1.5), node(nt, "ShaderNodeBsdfTransparent"), node(nt, "ShaderNodeBsdfGlossy", Roughness=.03), node(nt, "ShaderNodeMixShader")
        t.inputs[0].default_value = (dark, dark * 1.02, dark * 1.05, 1)
        _, b = w.bump(nt, 4. / w.M, .12, .004 * w.M, 2.)
        L(b.outputs[0], gl.inputs["Normal"])
        L(fr.outputs[0], mi.inputs[0])
        L(t.outputs[0], mi.inputs[1])
        L(gl.outputs[0], mi.inputs[2])
        w.mats["puddle", dark] = w.finish(m, mi.outputs[0], False)
    g = np.random.default_rng(seed)
    a = np.linspace(0, 2 * np.pi, 90, endpoint=False)
    r = 1 + sum(g.uniform(.05, .22) / k ** .6 * np.sin(k * a + g.uniform(0, 6.3)) for k in (2, 3, 4, 5, 7))
    V = np.concatenate([[[0, 0, 0]], np.stack([np.cos(a) * r * size[0] / 2, np.sin(a) * r * size[1] / 2, a * 0], -1)])
    o = w.mesh("puddle", V * w.M, [(0, 1 + i, 1 + (i + 1) % 90) for i in range(90)], w.mats["puddle", dark])
    o.location, o.visible_shadow = w.v((p[0], p[1], p[2] + .004)), False
    return o


def drips(w, pts, floor, r=.018, gap=1.8, mat=None):
    """물방울 — 자리마다 맺혀 부풀다가 똑 떨어지고, 바닥에 동그라미가 번진다. pts 는 맺히는 자리, floor 는 바닥 높이."""
    m, rm = mat or clear(w), w.light("dripring", (.80, .88, .92), .8, .30)
    R = np.random.default_rng(7)
    D = [(w.ball(q, r, m, "drip"), w.ring((q[0], q[1], floor + .006), 1., .035, rm), q, R.uniform(0, gap)) for q in pts]
    for b, o, _, _ in D:
        o.visible_shadow = False

    def go(t):
        for b, o, q, f in D:
            u = (t + f) % gap
            hang, fall = gap * .62, math.sqrt(2 * max(.01, q[2] - floor) / 9.8)
            k = min(1., u / hang)
            s = .35 + .65 * k
            v = u - hang
            z = q[2] - r * s * .9 if v <= 0 else q[2] - r - 4.9 * v * v
            b.hide_render = z < floor
            b.location = w.v((q[0], q[1], max(z, floor)))
            b.scale = (s, s, s * (1. + .30 * k if v <= 0 else 1.06))
            e = v - fall
            o.hide_render = not 0 < e < .4
            o.scale = (max(.001, r * (1.5 + 9 * max(0., e))),) * 3
    w.every(go)
    return go


GRASS = {"summer": ((.085, .17, .03), (.14, .24, .045), (.21, .27, .07)), "spring": ((.12, .20, .035), (.19, .28, .05), (.27, .32, .08)),
         "fall": ((.25, .18, .06), (.34, .25, .09), (.42, .32, .13)), "winter": ((.27, .21, .12), (.35, .28, .17), (.42, .35, .23))}


def meadow(w, box, n=90000, h=.2, top=None, skip=None, season="summer", seed=4, ground=True):
    """풀밭 — 한 올씩 세운 풀. box=(x0, x1, y0, y1) 미터. top(x, y) 는 땅 높이(안 주면 평평), skip(x, y) 가 참인 데는 비운다(길, 집터).
    한 평(3.3제곱미터)에 천 올은 돼야 안 성기다. 카메라 앞 폭 12 · 깊이 14미터에 n=90000 h=.2, 그 뒤는 n=50000 h=.5 로 두 번 부른다."""
    R = np.random.default_rng(seed)
    G = [w.paint(f"grass{season}{i}", c, .8) for i, c in enumerate(GRASS[season])]
    x0, x1, y0, y1 = box
    top = top or (lambda x, y: 0 * x)
    if ground:
        k = 40
        X, Y = np.meshgrid(np.linspace(x0, x1, k), np.linspace(y0, y1, k))
        i = np.arange(k * k).reshape(k, k)
        w.mesh("turf", np.stack([X, Y, top(X, Y)], -1).reshape(-1, 3) * w.M, np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4),
               w.paint(f"turf{season}", tuple(.55 * c for c in GRASS[season][0]), .95, bump=(6, .8, .04)))
    x, y = R.uniform(x0, x1, n), R.uniform(y0, y1, n)
    if skip is not None:
        q = ~np.asarray(skip(x, y), bool)
        x, y = x[q], y[q]
    which, z = R.choice(3, len(x), p=(.45, .38, .17)), top(x, y)
    for k, m in enumerate(G):
        s = which == k
        c = int(s.sum())
        if not c:
            continue
        H, f = h * R.uniform(.5, 1.25, c), R.uniform(0, np.pi, c)
        d = np.stack([np.cos(f), np.sin(f), 0 * f], -1) * h * .085
        b = np.stack([x[s], y[s], z[s] - .03], -1)
        t = b + np.stack([R.normal(0, .38, c) * H, R.normal(0, .38, c) * H, H], -1)
        w.mesh("grass", np.stack([b - d, b + d, t], 1).reshape(-1, 3) * w.M, np.arange(3 * c).reshape(c, 3), m)


def hills(w, near=380., h=62., season="summer", trees=260, seed=6):
    """눈높이 장면의 뒤 — 빙 둘러선 산과 그 앞의 나무들. 진짜 땅을 안 받는 들판 장면에 쓴다."""
    R = np.random.default_rng(seed)
    a, k = np.meshgrid(np.linspace(0, 2 * np.pi, 300), np.linspace(0, 1, 16))
    H = np.clip(1 + .42 * np.sin(3 * a + seed) + .29 * np.sin(7 * a + 2) + .15 * np.sin(17 * a) + .08 * np.sin(31 * a + 1), .22, 3) * h
    r = near * (1 + 1.25 * k)
    z = H * np.sin(k * np.pi / 2) ** .8 * (1 + .10 * np.sin(23 * a + 9 * k) + .06 * np.sin(47 * a - 14 * k)) - 1
    i = np.arange(300 * 16).reshape(16, 300)
    w.mesh("hills", np.stack([r * np.cos(a), r * np.sin(a), z], -1).reshape(-1, 3) * w.M, np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4),
           w.paint(f"hill{season}", {"fall": (.16, .10, .035), "winter": (.14, .12, .09)}.get(season, (.045, .095, .04)), .95, bump=(1, .6, 1.)))
    if trees and season != "winter":
        b, d = R.uniform(0, 2 * np.pi, trees), R.uniform(.28, .6, trees) * near
        w.scatter("tree", np.stack([d * np.cos(b), d * np.sin(b), 0 * b], -1), [w._tree(q, None, False) for q in range(4)], 4.5, w.paint(f"leaf{season}", (.30, .15, .03) if season == "fall" else (.05, .12, .025), .9))


def rain(w, box, floor=0., n=2600, rings=260, speed=8., slant=.06, r=.0035, long=.34, hard=.36, seed=3):
    """비 — 가는 빗줄기가 쏟아지고 바닥이나 물에 동그라미가 번진다. box=((x0, x1), (y0, y1), (z0, z1)) 는 카메라 앞에 보이는 만큼만(미터).
    카메라에서 1미터 안은 비워 둔다. 굵은 비는 n 과 hard(짙기)를 올린다. 멀리 보는 큰 장면은 r · long 을 거리만큼 키운다."""
    R = np.random.default_rng(seed)
    (x0, x1), (y0, y1), (z0, z1) = box
    H = z1 - z0
    X, Y, F = R.uniform(x0, x1, n), R.uniform(y0, y1, n), R.uniform(0, 1, n)
    G, W = R.uniform(.85, 1.2, n), R.uniform(.6, 1.3, n)
    tri = np.stack([np.cos(np.arange(3) * 2.0944), np.sin(np.arange(3) * 2.0944)], -1)

    def drops(t):
        z = z1 - ((F + t * speed * G / H) % 1.) * H
        V = np.empty((n, 6, 3), "f4")
        for e, dz in ((0, 0.), (3, 1.)):                         # 세모 기둥. 위 끝은 뾰족하게
            k = (r * W * (1. if e == 0 else .25))[:, None]
            V[:, e:e + 3, 0] = X[:, None] + tri[None, :, 0] * k + slant * (z1 - z + dz * 0)[:, None] - slant * dz * long
            V[:, e:e + 3, 1] = Y[:, None] + tri[None, :, 1] * k
            V[:, e:e + 3, 2] = (z + dz * long * W)[:, None]
        return V.reshape(-1, 3) * w.M
    b = np.arange(n)[:, None, None] * 6
    f = (b + np.array([(0, 1, 4, 3), (1, 2, 5, 4), (2, 0, 3, 5)])[None]).reshape(-1, 4)
    o = w.mesh("rain", drops(0.), f, w.light("rain", (.80, .88, .95), .9, hard))
    sg = 20
    a = np.arange(sg) / sg * 2 * np.pi
    cs = np.stack([np.cos(a), np.sin(a), 0 * a], -1)
    rf = R.uniform(0, 1, rings)
    rs = R.uniform(.05, .13, rings)

    def rip(t):
        u = rf + t * 1.5
        c, u = np.floor(u), u % 1.
        q = np.abs(np.sin((np.arange(rings) + 1) * 12.9898 + c * 78.233) * 43758.5453) % 1.        # 번질 때마다 자리를 옮긴다
        v = np.abs(np.sin((np.arange(rings) + 1) * 39.346 + c * 11.135) * 24634.6345) % 1.
        P = np.stack([x0 + (x1 - x0) * q, y0 + (y1 - y0) * v, 0 * q + floor + .004], -1)
        R0 = rs * (.15 + u)
        wd = .007 * (1 - u) * (rs / .09)
        V = np.concatenate([P[:, None] + cs[None] * (R0 - wd)[:, None, None], P[:, None] + cs[None] * (R0 + wd)[:, None, None]], 1)
        return V.reshape(-1, 3) * w.M
    i = np.arange(sg)
    rb = np.arange(rings)[:, None, None] * 2 * sg
    rq = (rb + np.stack([i, (i + 1) % sg, (i + 1) % sg + sg, i + sg], -1)[None]).reshape(-1, 4)
    g = w.mesh("rainring", rip(0.), rq, w.light("rainring", (.82, .90, .95), .8, min(1., hard * 1.3)))
    for q in (o, g):
        q.visible_shadow = False

    def go(t):
        for q, h in ((o, drops), (g, rip)):
            q.data.vertices.foreach_set("co", h(t).astype("f4").ravel())
            q.data.update()
    w.every(go)
    return o


def shaft(w, top, bottom, r=.3, r2=None, color=(1, .95, .82), power=.5, name="shaft"):
    """창이나 구멍으로 들어오는 빛줄기 — 가장자리와 아래로 갈수록 스르르 없어진다. 세기는 w.vals[name].default_value."""
    from kit import node
    from mathutils import Vector
    if ("shaft", name) not in w.mats:
        m, nt = w.mat(name)
        L = nt.links.new
        M_ = lambda op, **k: node(nt, "ShaderNodeMath", operation=op)  # noqa: E731
        lw, tc, sp, iv, pw, fd, a, b = node(nt, "ShaderNodeLayerWeight", Blend=.5), node(nt, "ShaderNodeTexCoord"), node(nt, "ShaderNodeSeparateXYZ"), M_("SUBTRACT"), M_("POWER"), M_("POWER"), M_("MULTIPLY"), M_("MULTIPLY")
        iv.inputs[0].default_value, pw.inputs[1].default_value, fd.inputs[1].default_value, b.inputs[1].default_value = 1., 4., 1.2, power
        L(lw.outputs["Facing"], iv.inputs[1])
        L(iv.outputs[0], pw.inputs[0])
        L(tc.outputs["Generated"], sp.inputs[0])
        L(sp.outputs[2], fd.inputs[0])
        L(pw.outputs[0], a.inputs[0])
        L(fd.outputs[0], a.inputs[1])
        L(a.outputs[0], b.inputs[0])
        e, t, ad = node(nt, "ShaderNodeEmission"), node(nt, "ShaderNodeBsdfTransparent"), node(nt, "ShaderNodeAddShader")
        e.inputs[0].default_value = (*color, 1)
        L(b.outputs[0], e.inputs[1])
        L(e.outputs[0], ad.inputs[0])
        L(t.outputs[0], ad.inputs[1])
        w.vals[name] = b.inputs[1]
        w.mats["shaft", name] = w.finish(m, ad.outputs[0], False)
    d = np.asarray(top, "f8") - np.asarray(bottom, "f8")
    o = lathe(w, [(r2 or r * 1.5, 0), (r, float(np.linalg.norm(d)))], w.mats["shaft", name], bottom, "shaft")
    o.rotation_mode, o.rotation_quaternion, o.visible_shadow = "QUATERNION", Vector(d).to_track_quat("Z", "Y"), False
    return o


def motes(w, paths, n=420, r=.011, name="warm", color=(1, .62, .30), power=2.2, speed=.22, spread_=.16):
    """알갱이가 길을 따라 둥실둥실 흘러간다 — 더운 공기가 구멍으로 빠져나가는 것, 찬바람이 드는 것(color=(.75, .90, 1)), 냄새나 먼지. paths 는 [(x, y, z), ...] 몇 줄, go(t, k) 의 k 는 0~1 양."""
    g = np.random.default_rng(6)
    A = []
    for q in paths:                                            # 길마다 같은 간격 60점으로
        q = np.asarray(q, "f8")
        s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]
        A.append(np.stack([np.interp(np.linspace(0, s[-1], 60), s, q[:, i]) for i in range(3)], -1))
    A, wh, f, v, off, ph = np.array(A), g.integers(0, len(paths), n), g.uniform(0, 1, n), g.uniform(.7, 1.3, n), g.normal(0, spread_, (n, 3)), g.uniform(0, 6.3, (n, 3))
    ob = w.dots(np.zeros((n, 3)) + (0, 0, -999), r, w.light(name, color, power), name)

    def go(t, k=1.):
        u = (f + t * speed * v) % 1
        i = np.minimum(58, (u * 59).astype(int))
        P = A[wh, i] + (A[wh, i + 1] - A[wh, i]) * (u * 59 - i)[:, None]
        P = P + off * (1 - u[:, None] ** 2 * .7) + .05 * np.sin(1.7 * t * v[:, None] + ph)
        P[np.arange(n) >= n * k] = (0, 0, -999)
        w.set_dots(ob, P)
    return go
