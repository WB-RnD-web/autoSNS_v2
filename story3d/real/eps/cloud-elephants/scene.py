"""구름 하나가 코끼리 백 마리 — 들판 위 뭉게구름, 쿵쿵 내려앉는 코끼리, 물 덩어리, 떠 있는 코끼리."""
PLACES = [("place", "plain", 36.13, 126.98, 14, 2, 1)]


def cuts(T):
    a, b, c, d = T.L(2) - .12, T.L(4) - .12, T.L(5) - .1, T.L(7) - .1
    return [("sky", 0, a), ("count", a, b), ("water", b, c), ("float", c, d), ("air", d, T.end)]


def labels(T):
    return [("<b>물 500톤</b>", "물", T.L(4) + 1.2, T.L(5) - .1)]


def _village(w, n=9, seed=4, near=0.):
    """들판에 초가 몇 채와 나무 — 하늘을 올려다보는 마을."""
    import numpy as np
    import props as Q
    r = np.random.default_rng(seed)
    g, _ = w.town("plain", None)
    out = []
    for i in range(n):
        x, y = r.uniform(-46, 46), r.uniform(26 + near, 120)
        if abs(x) < 7 and y < 60:
            x += 14
        q, lt = Q.house(w, (x, y, w.up(g, x, y, 0) - .3), ("thatch", "tile")[i % 2], rot=r.uniform(-.5, .5))
        if lt:
            lt.default_value = 0
        out.append((x, y))
    w.trees(g, (-3000, 3000, 40, 5200), 24, .5, 8)
    P = np.array([(x, y, w.up(g, x, y, 0)) for x, y in zip(r.uniform(-90, 90, 46), r.uniform(50, 230, 46)) if min(np.hypot(x - a, y - b) for a, b in out) > 9])
    w.scatter("vt", P, [w._tree(k, None, False) for k in range(4)], 5.2, w.paint("leafv", (.075, .165, .035), .85))
    return g


def shot_sky(T, t0, dur):
    """마을 위 뭉게구름."""
    from kit import World
    w = World(36.13, 126.98, "day", haze=60, clouds=0, sun=(222, 44))
    g = _village(w)
    z = w.up(g, 0, 0, 0)
    c = w.puff((10, 620, z + 300), (620, 460, 430), "big", dense=1.6, seed=3, flat=.62, blobs=22, glow=.10)
    w.every(lambda t: w.move(c, (10 + 3.5 * t, 620, z + 300)) if hasattr(c, "location") else None)
    w.camera(0, dur, ((-6, -34, z + 5), (0, 200, z + 78)), ((-2, -16, z + 9), (6, 200, z + 92)), lens=24)
    return w


def _herd(w):
    """코끼리 한 마리 꼴을 만들어 두고 자리마다 하나씩 놓는다."""
    import props as Q
    from kit import bpy
    e = Q.elephant(w)
    m = e if e.type == "MESH" else [o for o in e.children_recursive if o.type == "MESH"][0]
    e.hide_render = m.hide_render = True

    def put(p, rot):
        o = bpy.data.objects.new("el", m.data)
        for s in m.material_slots:
            pass
        w.sc.collection.objects.link(o)
        o.matrix_world = m.matrix_world.copy()
        o.scale = m.matrix_world.to_scale()
        o.rotation_euler = (0, 0, rot)
        o.location = w.v(p)
        return o
    return put


def shot_count(T, t0, dur):
    """열, 서른, 백 — 구름 밑 들판에 쿵쿵 내려앉는다."""
    import numpy as np
    from kit import World
    import math
    import props as Q
    w = World(36.13, 126.98, "day", haze=60, clouds=.35, sun=(222, 44))
    g, _ = w.town("plain", None)
    z = max(w.up(g, x, y, 0) for x in (-40, 0, 40) for y in (0, 40, 80))
    w.box((0, 45, z - 3), (150, 150, 3), w.paint("yard", (.27, .30, .11), .95, bump=(30, .6, .03)), bevel=.6)
    w.trees(g, (-3000, 3000, 140, 5200), 24, .5, 8)
    put = _herd(w)
    r = np.random.default_rng(3)
    for i, (x, y) in enumerate(((-30, 104), (-12, 112), (9, 106), (31, 110))):
        Q.house(w, (x, y, z - .1), ("thatch", "tile")[i % 2], rot=.2 - i * .15)
    w.scatter("vt", np.array([(x, y, z) for x, y in zip(r.uniform(-72, 72, 34), r.uniform(116, 119, 34))]), [w._tree(k, None, False) for k in range(4)], 6.5, w.paint("leafv", (.075, .165, .035), .85))
    L = T.L(2) - t0
    H = T.L(3) - t0
    N = []
    S = sorted((((a - 4.5) * 5.4 + (b % 2) * 2.0, 2 + b * 6.6) for a in range(10) for b in range(10)), key=lambda q: abs(q[0]) * 1.5 + q[1])
    for i in range(100):
        p = (S[i][0] + r.uniform(-.5, .5), S[i][1] + r.uniform(-.6, .6))
        at = L + .10 + .05 * i if i < 10 else L + .95 + .028 * (i - 10) if i < 30 else H + .05 + .0072 * (i - 30)
        N.append((put((p[0], p[1], z), math.pi + r.uniform(-.35, .35)), p, at))
    dust = w.paint("dust", (.62, .50, .34), 1., alpha=.22)
    D = [w.ball((p[0], p[1], z + .3), 1., dust) for _, p, _ in N[::2]]
    for d in D:
        d.visible_shadow = False

    def go(t):
        for o, p, at in N:
            q = t - at
            h = max(0, 26 * (1 - ((q + .42) / .42) ** 2)) if q < 0 else 0
            o.hide_render = q < -.42
            k = 1 - .10 * math.sin(min(q, .24) / .24 * math.pi) if q > 0 else 1.
            o.location = w.v((p[0], p[1], z + h))
            s = abs(o.scale.x)
            o.scale.z = s * k
        for d, (_, _, at) in zip(D, N[::2]):
            q = t - at
            d.hide_render = not 0 < q < .6
            k = max(.01, min(q / .6, 1))
            d.scale = (1.5 + 4.2 * k, 1.5 + 4.2 * k, .9 * math.sin(k * math.pi) + .05)
    w.every(go)
    sh = lambda t: 0.
    w.camera(0, H, ((-4, -17, z + 4.6), (0, 10, z + 2.6)), ((-7, -23, z + 9), (0, 14, z + 1)), lens=25)
    w.camera(H, dur, ((-7, -23, z + 9), (0, 14, z + 1)), ((-14, -37, z + 27), (0, 24, z)), lens=25)
    return w


def shot_water(T, t0, dur):
    """구름이 쭉 줄어 물 덩어리 하나(한 변 팔 미터) — 옆에 코끼리와 집."""
    import math
    import numpy as np
    from kit import World, ramp
    import props as Q
    w = World(36.13, 126.98, "day", haze=60, clouds=0, sun=(222, 40))
    g, _ = w.town("plain", None)
    z = max(w.up(g, x, y, 0) for x in (-30, 0, 30) for y in (0, 30, 60))
    w.box((0, 45, z - 3), (150, 150, 3), w.paint("yard", (.27, .30, .11), .95, bump=(30, .6, .03)), bevel=.6)
    w.trees(g, (-3000, 3000, 140, 5200), 24, .5, 8)
    r = np.random.default_rng(5)
    w.scatter("vt", np.array([(x, y, z) for x, y in zip(r.uniform(-60, 60, 26), r.uniform(62, 112, 26))]), [w._tree(k, None, False) for k in range(4)], 6, w.paint("leafv", (.075, .165, .035), .85))
    put = _herd(w)
    put((-9.5, 14, z), math.pi - .5)
    put((-14.5, 21, z), math.pi - .3)
    Q.house(w, (17, 30, z - .1), "thatch", rot=.3)
    m = w.paint("cube", (.10, .42, .60), .04, alpha=.62)
    s = 8.
    c = w.box((0, 0, 0), (s, s, s), m, bevel=.25)
    top = w.water(z + 7.9, "sea", size=1, wave=.3) if False else None
    P = r.normal(size=(1500, 3)) * [15, 9, 6] + [2, 22, z + 25]
    B = np.stack([r.uniform(-3.6, 3.6, 1500) + 3.5, r.uniform(-3.6, 3.6, 1500) + 18, z + r.uniform(.4, 7.6, 1500)], -1)
    f = r.uniform(0, .5, 1500)
    dr = w.dots(P, .22, w.paint("drop", (.55, .80, .95), .08), "drop")
    cl = w.puff((2, 24, z + 24), (46, 34, 32), "cl", dense=1.6, seed=3, flat=.62, blobs=22, glow=.10)
    w.pin("물", (3.5, 18, z + 9.4))

    def go(t):
        k = ramp(t, .25, 1.25)
        w.vals["cl"].default_value = 1.6 * (1 - k) ** 1.5
        cl.hide_render = k > .985
        q = np.clip((t - .35 - f) / .75, 0, 1)[:, None]
        w.set_dots(dr, P + (B - P) * q ** 2)
        dr.hide_render = t < .3 or t > 1.75
        h = ramp(t, .75, 1.65)
        c.hide_render = h < .01
        c.scale.z = max(.01, h)
        c.location = w.v((3.5, 18, z))
    w.every(go)
    w.camera(0, dur, ((-6, -22, z + 4), (0, 20, z + 13)), ((-3, -14, z + 3.4), (1.2, 18, z + 3.4)), lens=25, ease=.8)
    return w


def _sky_herd(w, z, seed=3, n=100):
    import math
    import numpy as np
    put = _herd(w)
    r = np.random.default_rng(seed)
    O = []
    P = []
    while len(P) < n:
        p = r.normal(size=3) * [20, 13, 7.5]
        if (p[0] / 46) ** 2 + (p[1] / 32) ** 2 + (p[2] / 15) ** 2 < 1 and all(np.linalg.norm((p - q) * [1, 1, 1.25]) > 6.2 for q in P):
            P.append(p)
        elif r.random() < .001:
            break
    for p in P:
        q = (p[0], 66 + p[1], z + 50 + p[2])
        O.append((put(q, r.uniform(0, 6.28)), q, r.uniform(0, 6.28)))

    def go(t):
        for o, q, f in O:
            o.location = w.v((q[0], q[1], q[2] + .5 * math.sin(t * 1.4 + f)))
            o.rotation_euler = (.10 * math.sin(t * 1.1 + f), .10 * math.sin(t * .9 + f * 2), o.rotation_euler.z)
    return go


def shot_float(T, t0, dur):
    """우리 머리 위에 떠 있는 코끼리 백 마리."""
    import math
    from kit import World
    import props as Q
    w = World(36.13, 126.98, "day", haze=60, clouds=.15, sun=(205, 48))
    g = _village(w, 8)
    z = w.up(g, 0, 0, 0)
    for i, (x, y, c) in enumerate(((-1.35, 3, (.62, .12, .13)), (.35, 3.5, (.10, .26, .52)))):
        m = Q.person(w, (x, y, w.up(g, x, y, 0)), c, None, seed=i)[0]
    w.every(_sky_herd(w, z))
    w.camera(0, dur, ((-.6, -2.6, z + .75), (0, 40, z + 13.5)), ((-.3, -1.5, z + .7), (0, 40, z + 15)), lens=22)
    return w


def shot_air(T, t0, dur):
    """밑에서 받쳐 주는 공기 — 위로 오르는 바람 줄기, 코끼리는 다시 구름이 된다."""
    import math
    import numpy as np
    from kit import World, ramp
    import props as Q
    w = World(36.13, 126.98, "day", haze=60, clouds=0, sun=(222, 44))
    g = _village(w, 9)
    z = w.up(g, 0, 0, 0)
    c = w.puff((0, 330, z + 190), (340, 250, 220), "big", dense=1.6, seed=3, flat=.62, blobs=22, glow=.10)
    r = np.random.default_rng(4)
    P = [(x, 300 + 14 * (i % 3), z + 26 + 8 * (i % 2), 92 - abs(x) * .16, (i * .37) % 1) for i, x in enumerate(np.linspace(-112, 112, 11))]
    go = Q.updraft(w, P, 34)
    w.every(lambda t: go(t + 1, ramp(t, 0, 1.6)))
    w.camera(0, dur, ((-6, -40, z + 7), (0, 200, z + 62)), ((2, -22, z + 9), (0, 200, z + 68)), lens=24)
    return w
