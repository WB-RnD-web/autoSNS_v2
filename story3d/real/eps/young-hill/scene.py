"""난지도 — 한자리에서 보는 오십 년. 납작한 꽃섬, 쌓이는 쓰레기, 하늘공원, 그리고 낮아지는 키."""
PLACES = [("place", "nanji", 37.5687, 126.8805, 14, 2, 2), ("place", "nanji_f", 37.5687, 126.8805, 11, 1, 2), ("town", "nanji_b", (126.855, 37.545, 126.925, 37.595))]
C0 = (37.5680, 126.8850)                                     # 하늘공원 한가운데쯤


def cuts(T):
    a, b, c, d = T.L(1) - .1, T.L(2) - .1, T.L(4) - .1, T.L(7) - .1
    return [("now", 0, a), ("island", a, b), ("heap", b, c), ("park", c, d), ("inside", d, T.end)]


def labels(T):
    return [("난지도", "산", T.L(1) + .3, T.L(2) - .2), ("30층", "아파트", T.L(3) + 1.9, T.L(4) - .25), ("예전 키", "줄", T.L(5) + .9, T.X(6) + .2)]


def _hills(w, n, f):
    """쓰레기 산이 있는 자리(0~1)와 산이 없을 때의 높이."""
    import numpy as np
    from kit import nd
    X, Y = np.meshgrid(n.X, n.Y)
    m = np.zeros(X.shape, "f4")
    for la, lo, a, b, r in ((37.5683, 126.8853, 560, 400, -.45), (37.5745, 126.8735, 760, 430, -.72)):
        x, y = w.xy(la, lo)
        c, s = np.cos(r), np.sin(r)
        u, v = (X - x) * c + (Y - y) * s, -(X - x) * s + (Y - y) * c
        m = np.maximum(m, (((u / a) ** 4 + (v / b) ** 4) < 1).astype("f4"))
    k = nd.gaussian_filter(nd.binary_dilation((m > 0) & (n.H > 14), iterations=6).astype("f4"), 4)
    flat = np.minimum(n.H, 8.5 + 1.2 * np.sin(X / 90) * np.cos(Y / 70))
    return k, n.H * (1 - k) + flat * k


def _base(sky="day", season="summer", old=False, haze=120):
    import numpy as np
    from kit import World, nd
    w = World(37.5675, 126.8850, sky, haze=haze, clouds=.55, sun=(222, 36))
    n, f = w.place("nanji"), w.place("nanji_f")
    return w, n, f


def _land(w, n, f, H=None, old=0., season="summer"):
    """땅을 깔고 (메시, 옛 높이, 산 자리) 를 돌려준다. old: 옛날 색(밭 · 풀)으로 덮는 정도."""
    import numpy as np
    import kit
    from kit import nd, noise, BARE, FIELD, GRASS, TOWN, TREE, WATER
    for g in (n, f):
        m = g.cover.shape[0] // g.H.shape[0]
        cv = g.cover[m // 2::m, m // 2::m]
        low = nd.gaussian_filter(nd.minimum_filter(g.H, 5), 3)
        tn = nd.gaussian_filter((cv == TOWN).astype("f4"), 3)
        g.H = nd.gaussian_filter(g.H * (1 - tn) + low * tn, 1.)
        wt = nd.binary_opening(np.isin(cv, (0, WATER)) & (g.H < 15), iterations=1)
        d, u = nd.distance_transform_edt(wt), nd.distance_transform_edt(~wt)
        g.H = nd.gaussian_filter(np.where(wt, 2.7 - np.minimum(d, 12) * 1.2, np.maximum(g.H, 4. + np.minimum(u * .5, 3))), .7)
        g.wt = wt
    k, H0 = _hills(w, n, f)
    c = w.grade(n.rgb, n.cover, season)
    if old:
        m = n.cover.shape[0] // n.H.shape[0]
        X, Y = np.meshgrid(n.X, n.Y)
        x0, y0 = w.xy(37.5712, 126.8800)
        q = np.exp(-(((X - x0) * .80 + (Y - y0) * -.60) / 1500) ** 4 - (((X - x0) * .60 + (Y - y0) * .80) / 620) ** 4)
        # 섬 뒤로 흐르던 샛강
        u, v = (X - x0) * .80 - (Y - y0) * .60, (X - x0) * .60 + (Y - y0) * .80
        ch = np.exp(-((v - 690 - 70 * np.sin(u / 420)) / 62) ** 2) * (np.abs(u) < 2100)
        H0 = H0 - ch * 9
        big = lambda a: np.repeat(np.repeat(a, m, 0), m, 1)[..., None]
        fields = np.floor((u * .94 + v * .34) / 58).astype(int) * 7 + np.floor((v * .94 - u * .34) / 34).astype(int) * 13
        pal = np.array([(.20, .27, .075), (.15, .235, .06), (.33, .27, .12), (.26, .31, .09), (.42, .33, .10), (.17, .22, .07), (.50, .30, .30)])
        fc = pal[np.abs(fields) % 7] * (1 + .12 * noise(X.shape, 1.5, 3))[..., None]
        rest = np.array([.20, .245, .085]) * (1 + .18 * noise(X.shape, 6, 4))[..., None]
        o = np.where((q > .5)[..., None], fc, rest)
        o = np.repeat(np.repeat(o, m, 0), m, 1)
        wtb = big(n.wt.astype("f4"))
        c = c * (1 - old) + (o * (1 - wtb) + c * wtb) * old
    n.mask = k
    return k, H0, c


def _cam(w, dur, a, b):
    """강 위에서 섬 쪽으로 다가간다(멀리 서 있으면 반이 강물이라 심심하다)."""
    w.camera(0, dur, a, b, lens=26)


def shot_now(T, t0, dur):
    w, n, f = _base()
    k, H0, c = _land(w, n, f)
    _finish(w, n, f, c)
    w.trees(n, (-1700, 1900, -1300, 1900), step=9, size=5)
    w.buildings(n, "nanji_b")
    _cam(w, dur, ((-700, -880, 280), (60, 60, 60)), ((-400, -540, 135), (70, 80, 62)))
    return w


def _finish(w, n, f, c, H=None):
    if H is not None:
        n.H = H
    o = w.terrain(n, "near", colors=c)
    f.H = f.H - 3
    w.terrain(f, "far", season="summer", hole=(n.X[0] + 3 * f.dx, n.X[-1] - 3 * f.dx, n.Y[-1] + 3 * f.dy, n.Y[0] - 3 * f.dy), grain=(1.2, .5, .5))
    w.water(3., "river")
    return o


def shot_island(T, t0, dur):
    import numpy as np
    w, n, f = _base()
    k, H0, c = _land(w, n, f, old=1.)
    _finish(w, n, f, c, H0)
    r = np.random.default_rng(2)
    pts = []                                                       # 포플러 가로수
    x0, y0 = w.xy(37.5700, 126.8820)
    for v in (-330, 60, 400):
        for u in np.arange(-1300, 1300, 17):
            pts.append((x0 + u * .80 + v * .60 + r.uniform(-3, 3), y0 - u * .60 + v * .80 + r.uniform(-3, 3)))
    p = np.array(pts)
    z = n.z(p[:, 0], p[:, 1])
    ok = z > 5
    leaf = w.paint("poplar", (.10, .22, .05), .8)
    V, F = w._tree(3, None, False)
    w.scatter("tree", np.column_stack([p, z])[ok], [(V * np.array([.34, .34, 1.7]), F)], 7.5, leaf)
    q = r.uniform(-1, 1, (900, 2)) * np.array([1500, 1300])
    z = n.z(q[:, 0], q[:, 1])
    w.scatter("bush", np.column_stack([q, z])[z > 5], [w._tree(k, None, False) for k in range(4)], 3.4, w.paint("bush", (.09, .17, .045), .8))
    x, y = w.xy(*C0)
    w.pin("산", (x, y, 30))
    import props as Q
    b = Q.boat(w, scale=1.6)                                      # 강을 건너는 나룻배
    w.every(lambda t: w.move(b, (-470 + 7 * t, -455 + 2 * t, 3.4), (-460 + 7 * t, -452 + 2 * t, 3.4)))
    _cam(w, dur, ((-640, -700, 170), (40, 60, 0)), ((-300, -350, 105), (90, 190, 0)))
    return w


def shot_heap(T, t0, dur):
    """트럭이 줄지어 들어오고 산이 솟는다."""
    import numpy as np
    import props as Q
    from kit import along, bpy, nd, noise, ramp
    w, n, f = _base()
    k, H0, c = _land(w, n, f, old=1.)
    m = c.shape[0] // k.shape[0]
    kk = np.repeat(np.repeat(np.clip(k * 1.4, 0, 1), m, 0), m, 1)[..., None]
    s = np.abs(noise(c.shape[:2], 1.2, 8))
    junk = np.array([.27, .22, .165]) * (1 + .16 * np.clip(noise(c.shape[:2], 5, 6), -1.5, 1.5))[..., None]
    r = np.random.default_rng(4)
    col = np.array([(.62, .60, .56), (.16, .25, .40), (.50, .18, .12), (.45, .42, .34), (.70, .66, .55)])[r.integers(0, 5, c.shape[:2])]
    junk = np.where((s > 1.55)[..., None], col, junk)
    H1 = H0 + (n.H - H0) * 1.06 + k * noise(n.H.shape, 3, 5) * 1.6
    H1 = np.maximum(H1, nd.gaussian_filter(nd.maximum_filter(H1, 9), 5) - 9)      # 군데군데 꺼진 구멍 메우기
    o = _finish(w, n, f, c * (1 - kk) + junk * kk, H1)
    w.morph(o, n, H0)
    L3 = T.L(3) - t0
    grow = lambda t: .10 + .26 * ramp(t, 0, L3) + .64 * ramp(t, L3 - .1, L3 + 2.6)
    hz = lambda x, y, t: H0z(x, y) + (n.z(x, y) - H0z(x, y)) * grow(t)
    from kit import Ground
    G0 = Ground(H0, n.X, n.Y, n.rgb, n.cover)
    H0z = G0.z
    x0, y0 = w.xy(*C0)
    R = np.array([(760, -560), (560, -430), (380, -330), (230, -250), (120, -150), (40, -40), (-60, 40), (-200, 90), (-330, 180)], "f8") + np.array([x0, y0])
    t_ = np.linspace(0, 8, 80)
    R = np.stack([np.interp(t_, range(9), R[:, i]) for i in (0, 1)], -1)
    base = Q.truck(w)
    one = Q.join(w, base, "truck1")
    cars = []
    for i in range(26):
        e = bpy.data.objects.new(f"tr{i}", one.data)
        w.sc.collection.objects.link(e)
        cars.append(e)
    one.hide_render = True
    # 쓰레기 더미 — 봉지 · 상자 · 널빤지. 산이 솟으면 같이 올라간다
    p = r.uniform(-1, 1, (26000, 2)) * np.array([620, 480]) + np.array([x0, y0])
    ix, iy = np.abs(n.X[None] - p[:, :1]).argmin(1), np.abs(n.Y[None] - p[:, 1:]).argmin(1)
    p = p[k[iy, ix] > .55]
    za, zb = H0z(p[:, 0], p[:, 1]), n.z(p[:, 0], p[:, 1])
    box = np.array([(a, b, c_) for a in (-.5, .5) for b in (-.5, .5) for c_ in (-.5, .5)])
    bf = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    J = []
    for q, (rgb, dim) in enumerate((((.70, .68, .62), (1, .8, .7)), ((.10, .22, .42), (1.1, .7, .6)), ((.48, .15, .10), (.9, .9, .5)), ((.10, .10, .11), (1, .9, .8)), ((.42, .30, .17), (2.2, .5, .25)), ((.62, .55, .20), (.8, .7, .6)))):
        i = np.arange(len(p)) % 6 == q
        sh = []
        for a in range(3):
            u, v = r.uniform(-.6, .6), r.uniform(0, 3.1)
            Rz, Rx = np.array([(np.cos(v), -np.sin(v), 0), (np.sin(v), np.cos(v), 0), (0, 0, 1)]), np.array([(1, 0, 0), (0, np.cos(u), -np.sin(u)), (0, np.sin(u), np.cos(u))])
            sh.append((box * np.array(dim) @ Rx.T @ Rz.T, bf))
        w.rng = np.random.default_rng(50 + q)                     # 어느 점이 어느 모양인지 다시 셀 수 있게
        w.scatter(f"junk{q}", np.column_stack([p, za])[i], sh, 2.6, w.paint(f"junk{q}", rgb, .8), True)
        which = np.random.default_rng(50 + q).integers(0, 3, int(i.sum()))
        J += [(bpy.data.objects[f"junk{q}_p{a}"], p[i][which == a], za[i][which == a], zb[i][which == a]) for a in range(3)]

    ax, ay = -40, -330                                            # 키를 대 볼 아파트 서른 층
    apt, *_ = Q.apartment(w, (ax, ay, float(H0z(ax, ay)) - .5), 30, 4, rot=-.72)
    w.pin("아파트", (ax, ay, float(H0z(ax, ay)) + 88))
    L3b = L3 + .5

    def go(t):
        w.set_morph(o, grow(t))
        u = ramp(t, L3b, L3b + 1.6)
        apt.location.z = (float(H0z(ax, ay)) - .5 - 86 * (1 - u)) * w.M
        for e in apt.children_recursive:
            e.hide_render = bool(u <= 0)
        for e, pp, a, b in J:
            w.set_dots(e, np.column_stack([pp, a + (b - a) * grow(t) + .5]))
        for i, e in enumerate(cars):
            q = (i / len(cars) + t * .030) % 1
            a, b = along(np.column_stack([R, R[:, 0] * 0]), q), along(np.column_stack([R, R[:, 0] * 0]), min(1, q + .01))
            za, zb = hz(a[0], a[1], t), hz(b[0], b[1], t)
            w.move(e, (a[0], a[1], za + .3), (b[0], b[1], zb + .3) if q < .99 else None)
            e.scale = (3.4,) * 3                                  # 멀리서도 보이게 크게
    w.every(go)
    dust = [w.puff((x0 - 330 + 60 * i, y0 + 180 - 30 * i, 60), (150, 120, 60), f"dust{i}", .06, i + 3, blobs=8) for i in range(0)]
    _cam(w, dur, ((-470, -580, 190), (50, 40, 8)), ((-290, -510, 30), (110, -40, 58)))
    return w


def shot_park(T, t0, dur):
    """지금의 하늘공원 — 억새밭 위에 '예전 키' 줄이 남고 산이 조금 내려앉는다."""
    import numpy as np
    from kit import ramp
    w, n, f = _base()
    k, H0, c = _land(w, n, f)
    x0, y0 = w.xy(*C0)
    m = c.shape[0] // n.H.shape[0]
    X, Y = np.meshgrid(n.X, n.Y)
    top = (n.mask > .5) & (n.H > 72)
    c = np.where(np.repeat(np.repeat(top, m, 0), m, 1)[..., None], np.array([.56, .47, .30]), c)
    H2 = n.H - n.mask * np.clip((n.H - 20) / 60, 0, 1) * 13      # 진짜는 4~5미터 — 눈에 보이게 세 배쯤 키웠다
    Hn = n.H.copy()
    o = _finish(w, n, f, c, H2)
    w.morph(o, n, Hn)
    L5 = T.L(5) - t0
    drop = lambda t: ramp(t, L5 + .7, L5 + 3.2)
    ix = np.argwhere(top)
    r = np.random.default_rng(3)
    ix = ix[r.choice(len(ix), min(len(ix), 60000))]
    px = n.X[ix[:, 1]] + r.uniform(-4, 4, len(ix))
    py = n.Y[ix[:, 0]] + r.uniform(-4, 4, len(ix))
    V, F = [], []                                                # 억새 한 포기
    for i in range(16):
        a, l, h = r.uniform(0, 6.28), r.uniform(.1, .5), r.uniform(1.6, 2.5)
        d = np.array([np.cos(a), np.sin(a), 0])
        s = np.array([-d[1], d[0], 0]) * .05
        j = len(V)
        V += [d * .1 - s, d * .1 + s, d * l * .6 + [0, 0, h * .8] + s * 2.4, d * l * .6 + [0, 0, h * .8] - s * 2.4, d * l + [0, 0, h]]
        F += [(j, j + 1, j + 2), (j, j + 2, j + 3), (j + 3, j + 2, j + 4)]
    g1 = np.column_stack([px, py, n.z(px, py)])
    from kit import Ground
    Gn = Ground(Hn, n.X, n.Y, n.rgb, n.cover)
    before = set(w.sc.collection.objects)
    w.scatter("reed", np.column_stack([px, py, Gn.z(px, py)]), [(np.array(V), np.array(F))], 1.5, w.paint("reed", (.74, .64, .46), .9), True)
    reed = [q for q in w.sc.collection.objects if q not in before and q.instance_type == "VERTS"]
    before = set(w.sc.collection.objects)
    n.H = Hn
    from kit import GRASS
    n.cover = np.where(np.repeat(np.repeat(top, m, 0), m, 1), GRASS, n.cover)
    w.trees(n, (-1700, 1900, -1300, 1900), step=9, size=5)
    tree = [q for q in w.sc.collection.objects if q not in before and q.instance_type == "VERTS"]
    w.buildings(n, "nanji_b")

    def go(t):
        w.set_morph(o, drop(t))
        for q in reed:
            q.location.z = -13 * drop(t) * w.M
    w.every(go)
    zt = float(Hn[top].max()) + 7
    a = [(x0 + 560 * np.cos(q) * .95, y0 + 330 * np.sin(q), zt) for q in np.linspace(0, 2 * np.pi, 72)]
    ln = w.light("mark", (1, .82, .10), 5)
    dash = [w.line(a[i:i + 3], 2.6, ln) for i in range(0, 70, 4)]
    w.pin("줄", (x0 - 60, y0 - 330, zt + 4))
    w.every(lambda t: [setattr(q, "hide_render", t < L5 + .4) for q in dash])
    from kit import mix
    w.camera(0, L5, ((-330, -470, 168), (60, 90, 84)), ((-520, -760, 190), (40, 60, 66)), lens=26)
    w.camera(L5, dur, ((-520, -760, 190), (40, 60, 66)), ((-590, -830, 160), (30, 60, 66)), lens=26)
    return w


def shot_inside(T, t0, dur):
    """잘라 본 산속 — 흙 한 겹, 쓰레기 한 겹, 수북한 연탄재."""
    import math
    import numpy as np
    from kit import World, bpy, noise
    w = World(37.5675, 126.885, "day", haze=60, clouds=.5, sun=(200, 40))
    r = np.random.default_rng(7)
    lay = [("clay", (.34, .22, .12), .55), ("j1", (.24, .20, .16), 1.0), ("clay2", (.40, .27, .15), .28), ("j2", (.20, .18, .16), 1.0), ("clay3", (.36, .24, .13), .25), ("ash", (.50, .42, .34), 1.3)]
    n = 90
    y = 0.
    z = 4.35
    xs = np.linspace(-7, 7, n)
    prev = z + .12 * np.sin(xs * .9) + noise((n,), 3, 1) * .04
    for i, (nm, c, h) in enumerate(lay):
        cur = prev - h - (.10 * np.sin(xs * (.7 + .2 * i) + i) + noise((n,), 3, 20 + i) * .05)
        V = np.concatenate([np.stack([xs, 0 * xs + .02 * i, prev], -1), np.stack([xs, 0 * xs + .02 * i, cur], -1)])
        j = np.arange(n - 1)
        w.mesh(nm, V * w.M, np.stack([j + n, j + n + 1, j + 1, j], -1), w.paint(nm, c, .95, bump=(150, 1., .05)))
        if nm[0] == "j":                                         # 삐죽삐죽 박힌 것들
            for q in range(420):
                a = r.uniform(-6.4, 6.4)
                top, bot = np.interp(a, xs, prev), np.interp(a, xs, cur)
                m = w.paint(f"bit{q % 6}", [(.40, .38, .35), (.12, .19, .28), (.32, .12, .08), (.44, .38, .22), (.13, .22, .15), (.62, .60, .55)][q % 6], .6)
                o = w.box((a, -.03, r.uniform(bot + .1, top - .1)), (r.uniform(.03, .20), r.uniform(.03, .12), r.uniform(.02, .11)), m)
                o.rotation_euler = tuple(r.uniform(-1.2, 1.2, 3))
        prev = cur
    xg, yg = np.meshgrid(np.linspace(-7, 7, 60), np.linspace(0, 14, 60))
    i = np.arange(3600).reshape(60, 60)
    top = z + .12 * np.sin(xg * .9) + .05 * np.sin(yg * 2) + .02 * yg
    w.mesh("grassbed", np.stack([xg, yg, top], -1).reshape(-1, 3) * w.M, np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4), w.paint("gb", (.30, .30, .11), .95, bump=(90, 1., .03)))
    V = []
    for a, b in zip(r.uniform(-6.5, 6.5, 9000), r.uniform(.05, 9, 9000)):
        h, q, s = r.uniform(1.1, 2.1), r.uniform(-.35, .35), r.uniform(0, 3.1)
        zz = z + .12 * math.sin(a * .9) + .02 * b
        V += [(a - .016 * math.cos(s), b - .016 * math.sin(s), zz), (a + .016 * math.cos(s), b + .016 * math.sin(s), zz), (a + q, b, zz + h)]
    w.mesh("reeds", np.array(V) * w.M, np.arange(len(V)).reshape(-1, 3), w.paint("reed", (.72, .60, .40), .9), True)
    # 연탄재 — 구멍 난 살구빛 연탄. 구멍은 짙은 동그라미로
    am, hm = w.paint("ashb", (.72, .50, .36), .95, bump=(300, .8, .01)), w.paint("hole", (.10, .055, .04), .95)
    g = w.group((0, 0, 0), "b")
    w.tube((0, 0, -.071), .079, .142, am, parent=g, sides=36)
    for k, q in ((1, 0), (6, .030), (12, .058)):
        for a in range(k):
            t = a / k * 2 * math.pi
            for s in (-1, 1):
                w.tube((q * math.cos(t), q * math.sin(t), .0712 * s - .0006), .0072, .0012, hm, parent=g, sides=10)
    from props import join
    one = join(w, g, "yeontan")
    B = []
    for q in range(620):                                         # 벽 아래로 쏟아진 무더기
        a = r.normal(0, 2.1)
        d = r.uniform(0, 1) ** .7
        b = -2.6 * d
        hh = max(0, 1.55 * (1 - d) * math.exp(-(a / 3.2) ** 2) * r.uniform(.55, 1.05))
        e = bpy.data.objects.new("y", one.data)
        w.sc.collection.objects.link(e)
        e.location, e.scale = w.v((a, b, .09 + hh)), (1.7,) * 3
        e.rotation_euler = (r.uniform(-1.9, 1.9), r.uniform(-1.2, 1.2), r.uniform(0, 6.28))
    one.hide_render = True
    w.box((0, -4, -.5), (40, 14, .5), w.paint("floor", (.30, .24, .18), .95, bump=(60, 1., .04)))
    w.camera(0, dur * .45, ((2.6, -8.8, 4.6), (0, 0, 3.6)), ((1.6, -7.2, 3.0), (0, 0, 2.2)), lens=30)
    w.camera(dur * .45, dur, ((1.6, -7.2, 3.0), (0, 0, 2.2)), ((.5, -5.0, 1.75), (0, -.6, 1.0)), lens=30)
    return w
