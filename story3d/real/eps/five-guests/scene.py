"""서울에서 부산까지 다섯 손님 — 나란히 떠나서, 국밥 먹는 손님, 지도, 아직 한강, 저녁 완행열차, 이튿날 증기기관차, 열나흘 뒤 걸어온 분."""
PLACES = [("place", "korea", 36.9, 128.3, 8, 3, 2), ("place", "haeundae", 35.16, 129.165, 14, 2, 2)]
RAIL = [(37.55, 126.97), (36.99, 127.09), (36.62, 127.33), (36.33, 127.43), (36.18, 127.80), (36.22, 128.0), (36.13, 128.33), (35.88, 128.62), (35.49, 128.75), (35.12, 129.04)]


def cuts(T):
    q = [T.L(i) - .1 for i in (1, 2, 3, 4, 5, 6)]
    n = ("start", "soup", "map", "river", "slow", "steam", "walk")
    return [(n[i], ([0] + q)[i], (q + [T.end])[i]) for i in range(7)]


def labels(T):
    return [("새마을호", "새마을", T.L(2) + .2, T.L(3) - .2), ("<b>완행열차</b>", "완행", T.L(2) + 1.9, T.L(3) - .2)]


def _hills(w, seed=3, y=900, h=170, col=(.13, .22, .09), n=9):
    import numpy as np
    r = np.random.default_rng(seed)
    m = w.paint("hill", col, .95, bump=(2.2, .9, .8))
    for i in range(n):
        w.ball((-1100 + 2200 * i / (n - 1) + r.uniform(-60, 60), y + r.uniform(0, 380), -12), r.uniform(.7, 1.25) * h, m, scale=(2.1, 1., .85))


def _field(w, green=(.17, .25, .07), y1=900):
    import numpy as np
    w.box((0, 400, -1.55), (3000, 2400, 1), w.paint("ground", green, .95, bump=(5, .9, .08)))
    r = np.random.default_rng(5)
    P = [(x, y, -.55) for x, y in zip(r.uniform(-240, 240, 260), r.uniform(20, 700, 260)) if abs(x) > 26]
    w.scatter("ft", np.array(P), [w._tree(k, None, False) for k in range(4)], 5.0, w.paint("fleaf", (.075, .16, .035), .85))


def shot_start(T, t0, dur):
    """새벽 여섯 시, 나란히 선 다섯 손님."""
    import math
    import numpy as np
    from kit import World
    import props as Q
    w = World(37.55, 126.97, "dawn", haze=26, clouds=.5, sun=(150, 9), seed=5)
    _field(w)
    _hills(w)
    X = (-9.6, -4.4, .8, 6.0)
    for x in X:
        Q.track(w, x, -160, 700)
    w.box((11.2, 270, -.55), (3.4, 860, .55), w.paint("path", (.33, .25, .17), .95, bump=(18, .8, .03)))
    k = Q.train(w, 5, "fast")
    s = Q.train(w, 5, "old")
    b = Q.train(w, 5, "old")
    sm = w.paint("smg", (.12, .22, .50), .35, .2)                 # 새마을 칸은 파랑 띠
    for g in b:
        for o in g.children_recursive:
            for z in getattr(o, "material_slots", []):
                if z.material and z.material.name.startswith(("coach", "engine")):
                    z.link, z.material = "OBJECT", sm
    st, roll, ch = Q.steam(w, (X[3], 0, 0))
    go_s = Q.smoke_trail(w, 30, 1.)
    m, step = Q.person(w, (11.2, 2, 0), (.70, .64, .52), None, bag=(.35, .20, .09), seed=2, turn=math.pi)

    def put(cars, x, y):
        for i, c in enumerate(cars):
            c.location = w.v((x, y + i * 20.6, 0))
            c.rotation_euler.z = math.pi

    def go(t):
        q = max(0, t - .5)
        put(k, X[0], 15 - 11 * q ** 2)
        put(b, X[1], 13 - 3.4 * q ** 1.8)
        put(s, X[2], 13 - 1.9 * q ** 1.7)
        y = 12 - .9 * q ** 1.6
        st.location = w.v((X[3], y, 0))
        st.rotation_euler.z = math.pi
        roll(12 - y)
        go_s(t, (X[3], y - 3.9, 4.5), -7)
        m.location = w.v((8.9, -7.5 - 1.15 * t, 0))
        step(t * 1.15 / .72, 1.)
    w.every(go)
    w.camera(0, dur, ((2.6, -27, 5.6), (1.0, 8, 1.2)), ((5.0, -30, 6.6), (1.4, 8, 1.0)), lens=22)
    return w


def shot_soup(T, t0, dur):
    """김 나는 돼지국밥 한 뚝배기."""
    import math
    import numpy as np
    from kit import World
    import props as Q
    w = World(35.1, 129.04, "day", unit=.02, haze=400, clouds=.4, sun=(235, 40))
    U = 1.
    w.box((0, 0, -.05), (2.4, 1.6, .05), w.paint("tbl", (.34, .19, .095), .32, bump=(18, .3, .004)))
    w.box((0, 1.7, -1), (6, .06, 4), w.paint("wall", (.70, .62, .48), .9, bump=(30, .3, .01)))
    w.box((0, 1.2, -1.0), (6, 1.2, .1), w.paint("flr", (.35, .30, .25), .7))
    blk = w.paint("ttuk", (.022, .020, .019), .30, bump=(90, .35, .002))
    Q.lathe(w, [(0, .004), (.075, .004), (.105, .03), (.118, .07), (.114, .098), (.120, .104), (.120, .116), (.108, .118), (.103, .100), (.100, .07), (0, .06)], blk)
    Q.lathe(w, [(0, 0), (.15, 0), (.155, .008), (.13, .010), (0, .010)], w.paint("pan", (.42, .24, .12), .5, bump=(40, .3, .002)))
    br = w.paint("broth", (.66, .52, .36), .12, bump=(26, .25, .003))
    w.tube((0, 0, .070), .1035, .027, br, sides=64)
    r = np.random.default_rng(3)
    meat, fat, gr, red = w.paint("meat", (.40, .22, .14), .55), w.paint("fat", (.80, .68, .54), .4), w.paint("green", (.13, .33, .045), .5), w.paint("red", (.55, .05, .012), .5)
    for i in range(13):
        a, q = r.uniform(0, 6.28), .08 * math.sqrt(r.uniform(0, 1))
        p = (q * math.cos(a), q * math.sin(a), .0965)
        w.box(p, (.036, .022, .005), meat, rot=a, bevel=.002)
        w.box((p[0] + .009 * math.cos(a + 1.57), p[1] + .009 * math.sin(a + 1.57), p[2] + .0002), (.036, .008, .0052), fat, rot=a, bevel=.002)
    for i in range(46):
        a, q = r.uniform(0, 6.28), .050 * math.sqrt(r.uniform(0, 1))
        w.tube((q * math.cos(a), q * math.sin(a) + .006, .103 + r.uniform(0, .004)), .0052, .005, gr, sides=12, rot=(r.uniform(-.6, .6), r.uniform(-.6, .6), 0))
    w.ball((.030, -.034, .101), .017, red, scale=(1.2, 1, .45))
    wh = w.paint("dish", (.86, .85, .81), .15)
    for x, y, s, kind in ((.24, .13, 1., "k"), (-.25, .15, .95, "r"), (.27, -.10, .7, "s")):
        Q.lathe(w, [(0, .004), (.045 * s, .004), (.075 * s, .030 * s), (.079 * s, .034 * s), (.070 * s, .032 * s), (.042 * s, .012), (0, .012)], wh, (x, y, 0), sides=48)
        for i in range(26 if kind != "s" else 0):
            a, q = r.uniform(0, 6.28), .045 * s * math.sqrt(r.uniform(0, 1))
            if kind == "k":
                w.box((x + q * math.cos(a), y + q * math.sin(a), .018 + r.uniform(0, .022)), (.030, .018, .009), w.paint("kim", (.58, .085, .02), .35) if i % 4 else w.paint("kim2", (.78, .55, .28), .4), rot=a, bevel=.003)
            else:
                w.ball((x + q * math.cos(a), y + q * math.sin(a), .020 + r.uniform(0, .016)), .014, w.paint("rice", (.90, .88, .82), .5, bump=(300, .8, .002)), scale=(1, 1, .8))
        if kind == "s":
            w.tube((x, y, .008), .040 * s, .012, w.paint("sauce", (.20, .05, .015), .1), sides=32)
    met = w.paint("spoon", (.72, .70, .66), .18, 1.)
    w.ball((-.175, -.07, .012), .022, met, scale=(1., 1.45, .32))
    w.box((-.175, -.16, .010), (.008, .17, .004), met, bevel=.002)
    for q in (0, .014):
        w.box((-.225 + q, -.12, .004), (.005, .23, .005), met, bevel=.002)
    ln = w.box((-1.4, .4, 1.5), (.9, .9, .02), w.light("win", (1, .95, .86), 6))
    ln.visible_camera = False
    sm = w.soft("steam", (.97, .97, .98), .20, 1.5, .35)
    S = []
    for i in range(60):
        o = w.ball((0, 0, 0), 1., sm)
        o.visible_shadow = False
        S.append((o, r.uniform(-1, 1, 2), r.uniform(0, 6)))

    def go(t):
        for i, (o, d, f) in enumerate(S):
            k = (t * .30 + i / 60) % 1
            o.location = w.v((d[0] * .055 + .022 * math.sin(k * 7 + f), d[1] * .05 + .03 * k, .115 + .30 * k))
            q = (.016 + .040 * k) * min(1, (1 - k) * 3) * min(1, k * 8)
            o.scale = (q * (1 + .3 * d[0]), q, q * 1.5)
            o.rotation_euler = (f, t * .3 + f, 0)
    w.every(go)
    w.camera(0, dur, ((-.13, -.52, .43), (.005, .03, .085)), ((-.04, -.42, .33), (.005, .03, .10)), lens=33)
    return w


def shot_map(T, t0, dur):
    """여덟 시 십칠 분의 지도 — 새마을호는 추풍령, 완행열차는 평택."""
    import numpy as np
    from kit import World, along, ramp
    import props as Q
    w = World(36.9, 128.3, "day", unit=.0002, haze=3200, clouds=0, sun=(140, 34))
    w.ambient.default_value = .75
    g = w.country("korea")
    q = np.array([w.xy(*p) for p in RAIL])
    s = np.linspace(0, len(q) - 1, 140)
    D = np.stack([np.interp(s, range(len(q)), q[:, 0]), np.interp(s, range(len(q)), q[:, 1])], -1)
    z = np.array([w.up(g, a, b, 0) for a, b in D])
    z = np.convolve(np.pad(z, 8, "edge"), np.ones(17) / 17, "valid") + 4600
    D = np.column_stack([D, z])
    w.line(D, 900, w.paint("rail", (.92, .92, .90), .5, glow=.35))
    dl = np.r_[0, np.cumsum(np.linalg.norm(np.diff(D[:, :2], axis=0), axis=1))]
    dl /= dl[-1]
    kat = lambda i: float(np.interp(i, s, dl))
    a, b = w.line(D, 1700, w.light("sae", (.25, .62, 1.), 3.2)), w.line(D, 2100, w.light("wan", (1, .74, .05), 3.4))
    S1, S2 = 15., 15.
    tr = Q.train(w, 1, "old", 1100.)[0]
    tb = Q.train(w, 1, "fast", 1100.)[0]
    ka, kb = kat(5.0), kat(1.0)
    pa, pb = along(D, ka), along(D, kb)
    w.pin("새마을", (pa[0], pa[1], pa[2] + 9000))
    w.pin("완행", (pb[0], pb[1], pb[2] + 9000))

    def go(t):
        i, j = ka * ramp(t, .1, 1.4), kb * ramp(t, .1, 2.3)
        w.draw(a, i)
        w.draw(b, j)
        for o, k in ((tb, i), (tr, j)):
            p, f = along(D, k), along(D, min(1, k + .02))
            w.move(o, p, f)
            o.location = w.v((p[0], p[1], p[2] + 900))
    w.every(go)
    m = (D[0] + D[-1]) / 2
    w.camera(0, dur, ((m[0] + 1e4, m[1] - 3.2e5, 4.3e5), (m[0] + 8e3, m[1] - 3.6e4, 0)), ((m[0] - 1e4, m[1] - 2.5e5, 3.7e5), (m[0] - 6e3, m[1] - 1.8e4, 0)), lens=33)
    return w


def shot_river(T, t0, dur):
    """아직 한강 — 강둑을 걷는 뒷모습, 건너편 아파트와 산."""
    import math
    import numpy as np
    from kit import World, noise
    import props as Q
    w = World(37.51, 126.95, "day", haze=26, clouds=.5, sun=(118, 24), seed=9)
    n = 300
    x, y = np.meshgrid(np.linspace(-90, 120, n), np.linspace(-20, 420, n))
    b = 3.0 * np.sin(y / 46)
    d = x - b
    z = np.where(d < 1.6, .0 + np.clip((-d - 1.6) / 9, 0, 1) * 1.4, -np.clip((d - 1.6) / 11, 0, 1) * 5.6) + noise((n, n), 3, 4) * .05 * (np.abs(d) > 1.7)
    c = np.where((np.abs(d) < 1.6)[..., None], np.array([.40, .31, .21]), np.array([.17, .25, .06]) * (1 + .3 * noise((n, n), 5, 2))[..., None])
    from kit import node
    m, nt = w.mat("bankm")
    vc, bs = node(nt, "ShaderNodeVertexColor", layer_name="c"), node(nt, "ShaderNodeBsdfPrincipled", Roughness=.95)
    nt.links.new(vc.outputs[0], bs.inputs["Base Color"])
    _, bp = w.bump(nt, 300, .7, .03)
    nt.links.new(bp.outputs[0], bs.inputs["Normal"])
    w.finish(m, bs.outputs[0])
    i = np.arange(n * n).reshape(n, n)
    w.mesh("bank", np.stack([x, y, z], -1).reshape(-1, 3) * w.M, np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4), m, colors=np.clip(c, 0, 1).reshape(-1, 3))
    r = np.random.default_rng(3)                                  # 길섶 풀
    N = 90000
    gx, gy = r.uniform(-14, 16, N), r.uniform(-14, 60, N) ** 1.
    dd = gx - 3 * np.sin(gy / 46)
    ok = (np.abs(dd) > 1.55) & (dd < 9)
    gx, gy, dd = gx[ok], gy[ok], dd[ok]
    gz = np.where(dd < 1.6, np.clip((-dd - 1.6) / 9, 0, 1) * 1.4, -np.clip((dd - 1.6) / 11, 0, 1) * 5.6)
    h, a = r.uniform(.10, .36, len(gx)), r.uniform(0, 3.14, len(gx))
    V = np.stack([np.stack([gx - .008 * np.cos(a), gy - .008 * np.sin(a), gz], -1), np.stack([gx + .008 * np.cos(a), gy + .008 * np.sin(a), gz], -1), np.stack([gx + r.normal(0, .07, len(gx)), gy + r.normal(0, .07, len(gx)), gz + h], -1)], 1).reshape(-1, 3)
    w.mesh("grass", V * w.M, np.arange(len(V)).reshape(-1, 3), w.paint("blade", (.17, .30, .05), .8))
    w.water(-3.4, "river", size=9000, wave=.6)
    w.box((420, 900, -4.4), (1500, 260, 3.6), w.paint("far", (.20, .24, .12), .95))
    for q in range(17):                                           # 강 건너 아파트
        Q.apartment(w, (-120 + q * 62 + (q % 3) * 6, 800 + (q % 4) * 46, 0), int(r.integers(12, 25)), int(r.integers(3, 6)), rot=r.uniform(-.2, .2), wall=((.80, .77, .70), (.72, .73, .74), (.80, .72, .62))[q % 3], detail=False)
    _hills(w, 4, 2100, 420, (.10, .17, .085), 8)
    T_ = np.array([(xx, yy, .6) for xx, yy in zip(r.uniform(-46, -9, 40), r.uniform(20, 300, 40))])
    w.scatter("rt", T_, [w._tree(k, None, False) for k in range(4)], 4.6, w.paint("rleaf", (.085, .18, .035), .85))
    st = w.paint("steelb", (.34, .42, .40), .5, .5)               # 철교
    for q in range(26):
        xx = 40 + q * 30
        w.box((xx, 520, -4), (3, 7, 16), w.paint("pier", (.45, .43, .40), .9))
    w.box((430, 520, 12), (900, 8, 2.2), st)
    for q in range(60):
        w.line([(30 + q * 15, 516, 14), (37.5 + q * 15, 516, 23), (45 + q * 15, 516, 14)], .45, st)
    w.box((430, 516, 22.6), (800, .8, .8), st)
    m_, step = Q.person(w, (0, 0, 0), (.70, .64, .52), None, bag=(.35, .20, .09), seed=2)

    def go(t):
        yy = 7.2 + 1.15 * t
        m_.location = w.v((3 * math.sin(yy / 46), yy, .02))
        m_.rotation_euler.z = -.06
        step(t * 1.15 / .72, 1.)
    w.every(go)
    w.camera(0, dur, ((-1.5, -1.0, 2.35), (7.5, 40, 2.5)), ((-1.1, 1.4, 2.2), (7.0, 40, 2.6)), lens=24)
    return w


def shot_slow(T, t0, dur):
    """노을 지는 저녁, 불 켠 완행열차."""
    import math
    import numpy as np
    from kit import World
    import props as Q
    w = World(35.3, 128.8, "dusk", haze=20, clouds=.7, sun=(238, 9), seed=3)
    w.ambient.default_value *= 1.7
    _field(w, (.20, .20, .07))
    _hills(w, 6, 1000, 190, (.09, .13, .08))
    Q.track(w, 0, -120, 620)
    c = Q.train(w, 8, "old")
    lit = w.light("cwin", (1, .78, .42), 5.5)
    for g in c:
        for o in g.children_recursive:
            for z in getattr(o, "material_slots", []):
                if z.material and z.material.name.startswith("cglass"):
                    z.link, z.material = "OBJECT", lit
    for q in range(10):
        y = -8 + q * 42
        w.tube((-4.8, y, -.6), .13, 7.6, w.paint("pl", (.16, .11, .08), .9))
        w.box((-4.8, y, 6.2), (1.9, .1, .12), w.paint("pl", (.16, .11, .08), .9))
    for s in (-.8, .8):
        for q in range(9):
            a, b = -8 + q * 42, 34 + q * 42
            k = np.linspace(0, 1, 14)
            w.line(np.stack([np.full(14, -4.8 + s), a + (b - a) * k, 6.35 - 1.1 * 4 * k * (1 - k)], -1), .02, w.paint("wire", (.03, .03, .03), .8))
    for i, (x, y) in enumerate(((-26, 60), (-36, 82), (-22, 96))):
        Q.house(w, (x, y, -.6), ("thatch", "tile")[i % 2], rot=.4)

    def go(t):
        for i, g in enumerate(c):
            g.location = w.v((0, 25 - 6.4 * t + i * 20.6, 0))
            g.rotation_euler.z = math.pi
    w.every(go)
    w.camera(0, dur, ((9.6, -12, 2.3), (.4, 16, 2.6)), ((8.4, -15.5, 1.9), (.4, 12, 2.9)), lens=24)
    return w


def shot_steam(T, t0, dur):
    """이튿날 점심때, 김을 뿜으며 들어오는 증기기관차."""
    import math
    from kit import World
    import props as Q
    w = World(35.2, 128.9, "day", haze=26, clouds=.5, sun=(150, 50), seed=7)
    _field(w)
    _hills(w, 8, 760, 170)
    Q.track(w, 0, -120, 620)
    g, roll, ch = Q.steam(w)
    a, b = Q.smoke_trail(w, 56, 1.5), Q.smoke_trail(w, 24, .55, (.93, .94, .95), "stw")
    for i, (x, y, r) in enumerate(((21, 66, -.4), (33, 84, -.2), (24, 104, -.5), (-27, 90, .5))):
        Q.house(w, (x, y, -.6), "thatch", rot=r)

    def go(t):
        y = 25 - 5.2 * t
        g.location = w.v((0, y, 0))
        g.rotation_euler.z = math.pi
        roll(25 - y)
        a(t, (0, y - 3.9, 4.6), -10)
        b(t * 1.3, (-1.3, y - 4.6, .3), -4)
    w.every(go)
    w.camera(0, dur, ((-8.6, -8, 2.0), (.2, 16, 3.6)), ((-6.8, -14, 1.6), (.2, 12, 4.2)), lens=23)
    return w


def shot_walk(T, t0, dur):
    """열나흘 뒤, 언덕에 올라선 뒷모습 — 앞에 부산 바다."""
    import math
    import numpy as np
    from kit import World
    import props as Q
    w = World(35.16, 129.165, "dusk", haze=60, clouds=.7, sun=(252, 14), seed=4)
    w.ambient.default_value *= 2.3
    n, _ = w.town("haeundae", None, sea=1.)
    w.water(1., "sea", wave=1.)
    w.trees(n, (-4200, 4200, -4200, 4200), 13, .75, 6)
    x, y = 1330., 60.                                             # 달맞이 언덕 위
    z = w.up(n, x, y, 0) + 26
    h = w.paint("knoll", (.20, .23, .07), .95, bump=(160, .9, .05))
    w.ball((x, y, z - 30), 30, h, scale=(1.5, 1.5, 1))
    r = np.random.default_rng(4)
    N = 26000
    a, q = r.uniform(0, 6.28, N), 9 * np.sqrt(r.uniform(0, 1, N))
    gx, gy = x + q * np.cos(a), y + q * np.sin(a)
    gz = z - 30 + 30 * np.sqrt(np.maximum(0, 1 - (q / 45) ** 2))
    H, th = r.uniform(.12, .42, N), r.uniform(0, 3.14, N)
    V = np.stack([np.stack([gx - .008 * np.cos(th), gy - .008 * np.sin(th), gz - .02], -1), np.stack([gx + .008 * np.cos(th), gy + .008 * np.sin(th), gz - .02], -1), np.stack([gx + r.normal(0, .08, N), gy + r.normal(0, .08, N), gz + H], -1)], 1).reshape(-1, 3)
    w.mesh("kg", V * w.M, np.arange(len(V)).reshape(-1, 3), w.paint("kblade", (.33, .30, .09), .8))
    az = math.radians(196)                                        # 바라보는 쪽(남쪽 바다)
    f = np.array([math.sin(az), math.cos(az)])
    m, step = Q.person(w, (x, y, z), (.70, .64, .52), None, bag=(.35, .20, .09), seed=2, turn=-az)
    sd = np.array([-f[1], f[0]])
    for i, (d, q) in enumerate(((96, -30), (112, -16), (126, -36), (120, 6), (140, -8), (150, 20), (164, -26), (172, 34), (184, 4))):      # 언덕 밑 갯마을
        p = np.array([x, y]) + f * d + sd * q
        zz = w.up(n, p[0], p[1], 0)
        g, lt = Q.house(w, (p[0], p[1], zz + 1.5), ("tile", "thatch")[i % 3 == 2], rot=.3 * math.sin(i * 2.1) - az)
        if lt:
            lt.default_value = 5
    for i, (d, q) in enumerate(((620, 70), (820, -120), (1100, 190), (1500, -60), (560, -170))):
        p = np.array([x, y]) + f * d + sd * q
        b = Q.boat(w, (p[0], p[1], .7), scale=2.2, lamp=True)
        b.rotation_euler.z = 1. + i * 1.7
    is_ = w.paint("isle", (.08, .11, .07), .95, bump=(1.5, .9, 1.))
    for d, q, r_ in ((4200, 900, 420), (5200, 1500, 520), (6200, -700, 380)):
        p = np.array([x, y]) + f * d + sd * q
        w.ball((p[0], p[1], -60), r_, is_, scale=(1.4, 1., .42))

    def go(t):
        k = min(t, 2.6)
        p = np.array([x, y]) + f * (-2.6 + 1.0 * k)
        m.location = w.v((p[0], p[1], z - 30 + 30 * math.sqrt(1 - (np.hypot(*(p - (x, y))) / 45) ** 2) - .02))
        step(k / .72, 1. if t < 2.6 else 0.)
    w.every(go)
    s = np.array([-f[1], f[0]])
    e = np.array([x, y]) - f * 8.2 + s * 1.3
    e2 = np.array([x, y]) - f * 7.0 + s * .8
    to = np.array([x, y]) + f * 60
    w.camera(0, dur, ((e[0], e[1], z + 1.9), (to[0], to[1], z - 7)), ((e2[0], e2[1], z + 2.7), (to[0], to[1], z - 11)), lens=24)
    return w
