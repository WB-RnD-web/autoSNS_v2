"""참기름 소포 — 옆 동네 가는 상자가 대전까지 내려갔다 온다. 백 군데를 서로 다 잇는 길과 가운데로 모은 길."""
PLACES = [("place", "korea", 36.9, 128.3, 8, 3, 2), ("place", "plain", 36.13, 126.98, 14, 2, 1)]
SEOUL, DJ = (37.55, 126.99), (36.35, 127.42)


def cuts(T):
    a, b, c, d = T.L(1) - .1, T.L(4) - .15, T.L(6) - .15, T.L(7) - .15
    return [("pack", 0, a), ("map", a, b), ("web", b, c), ("belt", c, d), ("door", d, T.end)]


def labels(T):
    return [("우리 집", "서울", T.L(1) + .25, T.L(1) + 1.4), ("<b>대전</b>", "대전", T.L(1) + 1.5, T.L(3) - .1), ("딸네 집", "서울", T.L(2) + 2., T.L(4) - .3)]


def _wall(w, night=False):
    """마루 끝 — 나무 마루와 창호지 문."""
    import numpy as np
    fl = w.paint("plank", (.34, .19, .09), .38, bump=(14, .35, .01))
    w.box((0, .1, -.09), (4.4, 2.7, .05), w.paint("under", (.05, .03, .02), .9))
    for i in range(16):
        w.box((-1.9 + i * .25, .1, -.05), (.243, 2.6, .05), fl)
    pp, wd = w.light("paper", (1, .88, .66), .62) if not night else w.light("paper", (1, .72, .40), 1.6), w.paint("sash", (.20, .105, .05), .6)
    w.box((0, 1.42, 0), (4.2, .04, 2.3), w.paint("mudw", (.66, .55, .40), .95, bump=(60, .3, .01)))
    for x in (-.62, .62):
        w.box((x, 1.385, .12), (1.14, .02, 1.9), pp)
        for q in np.linspace(-.55, .55, 7):
            w.box((x + q, 1.365, .12), (.02 if abs(q) < .5 else .05, .03, 1.9), wd)
        for z in np.linspace(.12, 2.0, 11):
            w.box((x, 1.365, z), (1.14, .03, .02 if .2 < z < 1.95 else .05), wd)


def shot_pack(T, t0, dur):
    """상자 옆에 놓인 참기름 병이 상자로 들어간다."""
    import math
    from kit import World, bezier, along, ramp, smooth
    import props as Q
    w = World(37.55, 126.99, "day", unit=.1, haze=400, clouds=.4, sun=(212, 42))
    _wall(w)
    f_ = w.ball((-1.4, -1.6, 2.4), .3, w.light("fill", (1, .93, .82), 9))
    f_.visible_camera = f_.visible_shadow = False
    cb, ins = w.paint("card", (.48, .31, .165), .9, bump=(80, .3, .004)), w.paint("cardin", (.40, .26, .14), .95)
    a, b, c, th = .42, .32, .26, .008
    for p, s in (((0, 0, 0), (a, b, th)), ((-a / 2, 0, 0), (th, b, c)), ((a / 2, 0, 0), (th, b, c)), ((0, -b / 2, 0), (a, th, c)), ((0, b / 2, 0), (a, th, c))):
        w.box(p, s, cb)
    F = []
    for s in (-1, 1):                                             # 뚜껑 날개
        g = w.group((0, s * b / 2, c), "flap")
        w.box((0, s * b / 4, 0), (a, b / 2, th), cb, parent=g)
        F.append((g, s))
    w.box((-.115, -b / 2 - .006, .06), (.13, .003, .075), w.paint("label", (.85, .84, .80), .6))
    w.box((.10, -b / 2 - .005, 0), (.05, .003, c), w.paint("tape", (.75, .12, .08), .35))
    nw = w.paint("news", (.66, .64, .58), .95, bump=(40, 1., .02))
    import numpy as np
    r = np.random.default_rng(3)
    for i in range(16):                                           # 구긴 신문지
        w.ball((r.uniform(-.17, .17), r.uniform(-.11, .11), .06 + r.uniform(0, .05)), .055, nw, scale=(r.uniform(.8, 1.4), r.uniform(.8, 1.2), .7))
    o = Q.oil_bottle(w)
    one = Q.oil_bottle(w, (.40, .16, 0))
    P = [(.36, -.05, 0), (.30, -.03, .30), (.10, 0, .46), (0, 0, .30), (0, 0, .045)]
    s = np.linspace(0, 1, 5)

    def go(t):
        k = ramp(t, .5, dur * .62)
        q = [float(np.interp(k, s, [p[i] for p in P])) for i in range(3)]
        o.location = w.v(q)
        o.rotation_euler = (0, -.25 * math.sin(k * math.pi), 0)
        f = ramp(t, dur * .64, dur * .92)
        for g, sg in F:
            g.rotation_euler.x = sg * (math.radians(-28) + math.radians(208) * f)
    w.every(go)
    w.camera(0, dur, ((-.42, -1.22, .82), (.06, .05, .15)), ((-.26, -1.0, .66), (.03, .05, .14)), lens=30)
    return w


def shot_map(T, t0, dur):
    import math
    import numpy as np
    from kit import World, along, mix, ramp
    import props as Q
    L = lambda i: T.L(i) - t0
    w = World(36.9, 128.3, "day", unit=.0002, haze=3200, clouds=0, sun=(140, 34))
    w.ambient.default_value = .75
    g = w.country("korea")
    pts = [SEOUL, (37.27, 127.05), (36.95, 127.15), (36.65, 127.35), DJ]
    q = np.array([w.xy(*p) for p in pts])
    s = np.linspace(0, len(q) - 1, 90)
    D = np.stack([np.interp(s, range(len(q)), q[:, 0]), np.interp(s, range(len(q)), q[:, 1])], -1)
    z = np.array([w.up(g, a, b, 0) for a, b in D])
    z = np.convolve(np.pad(z, 8, "edge"), np.ones(17) / 17, "valid") + 4200
    D = np.column_stack([D, z])
    n = np.gradient(D[:, :2], axis=0)
    n = np.stack([-n[:, 1], n[:, 0]], -1) / np.linalg.norm(n, axis=1)[:, None]
    A, B = D.copy(), D[::-1].copy()
    A[:, :2] += n * 2600
    B[:, :2] -= n[::-1] * 2600
    la, lb = w.line(A, 1500, w.light("down", (1, .74, .05), 3.4)), w.line(B, 1500, w.light("up", (1, .30, .08), 3.6))
    bx = Q.parcel(w, size=(.42 * 6.2e4, .32 * 6.2e4, .26 * 6.2e4))
    for i, p in enumerate((D[0], D[-1])):
        w.pin(("서울", "대전")[i], (p[0], p[1], p[2] + 19000))
        w.tube((p[0], p[1], p[2] - 3500), 5200, 2500, w.paint(("home", "hub")[i], ((.85, .80, .72), (.80, .16, .10))[i], .5))
    L2 = L(2)

    def go(t):
        k, j = ramp(t, .5, L2 - .7), ramp(t, L2 + .3, L2 + 3.0)
        w.draw(la, k)
        w.draw(lb, j)
        p = along(A, k) if j <= 0 else along(B, j)
        bx.location = w.v((p[0], p[1], p[2] + 1200 + 5200 * abs(math.sin(t * 5.2)) * (0 < k < 1 or 0 < j < 1)))
        bx.rotation_euler = (0, .10 * math.sin(t * 5.2), .5)
        nt = ramp(t, L2 - .1, L2 + .8) * (1 - ramp(t, L2 + 2.6, L2 + 3.4))          # 밤새 올라온다
        w.sun.data.energy = mix(3.4, 1.05, nt)
        w.ambient.default_value = mix(.75, .62, nt)
    w.every(go)
    m = (D[0] + D[-1]) / 2
    a = ((m[0] - 1e4, m[1] - 1.9e5, 2.6e5), (m[0], m[1] - 2.6e4, 0))
    b = ((m[0] + 2e4, m[1] - 1.7e5, 2.3e5), (m[0], m[1] - 2.4e4, 0))
    c = ((m[0] + 3e4, m[1] - 1.1e5, 1.9e5), (m[0], m[1] + 1.6e4, 0))
    w.camera(0, L(3) - .1, a, b, lens=33)
    w.camera(L(3) - .1, dur, b, c, lens=33, ease=1)
    return w


def shot_web(T, t0, dur):
    """들판 위 동네 백 군데 — 다 이으면 4,950줄, 가운데로 모으면 백 줄."""
    import math
    import numpy as np
    from kit import World, bpy, ramp
    L5 = T.L(5) - t0
    w = World(36.13, 126.98, "day", haze=420, clouds=.5, sun=(215, 40))
    g, _ = w.town("plain", None)
    w.trees(g, (-3000, 3000, -2500, 5000), 26, .5, 9)
    r = np.random.default_rng(6)
    P = []
    while len(P) < 100:
        a, q = r.uniform(0, 6.283), 1080 * math.sqrt(r.uniform(.03, 1))
        p = np.array([math.cos(a) * q, math.sin(a) * q])
        if all(np.hypot(*(p - o)) > 135 for o in P):
            P.append(p)
    P = np.array(P)
    Z = np.array([w.up(g, *p, 0) for p in P])
    wl = [w.paint(f"hw{i}", c, .8) for i, c in enumerate(((.80, .74, .62), (.72, .68, .62), (.84, .80, .74)))]
    rf = [w.paint(f"hr{i}", c, .6) for i, c in enumerate(((.55, .11, .05), (.05, .18, .42), (.70, .30, .05)))]
    for i, (p, z) in enumerate(zip(P, Z)):
        t, s = r.uniform(0, 3.14), 9.5
        w.box((p[0], p[1], z - 5), (6.4 * s, 4.8 * s, 3.2 * s + 5), wl[i % 3], rot=t)
        c, q = math.cos(t) * s, math.sin(t) * s
        b = [(x, y, h) for x, y, h in ((-3.8, -3., 3.1), (3.8, -3., 3.1), (3.8, 3., 3.1), (-3.8, 3., 3.1), (-3.4, 0, 5.6), (3.4, 0, 5.6))]
        w.mesh("hr", np.array([(p[0] + x * c - y * q, p[1] + x * q + y * c, z + h * s) for x, y, h in b]) * w.M, [(0, 1, 5), (2, 3, 4), (0, 5, 4), (2, 4, 5), (1, 2, 5), (3, 0, 4)], rf[i % 3], True)

    def lines(prs, rad, mat, lift):
        cu = bpy.data.curves.new("web", "CURVE")
        cu.dimensions, cu.bevel_depth, cu.bevel_resolution = "3D", rad * w.M, 0
        for a, b in prs:
            s = cu.splines.new("POLY")
            n = 9
            s.points.add(n - 1)
            k = np.linspace(0, 1, n)
            h = 118 + lift * np.hypot(*(a - b)) * 4 * k * (1 - k)
            q = np.stack([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, h], -1) * w.M
            s.points.foreach_set("co", np.column_stack([q, np.ones(n)]).astype("f4").ravel())
        o = bpy.data.objects.new("web", cu)
        w.sc.collection.objects.link(o)
        cu.materials.append(mat)
        o.visible_shadow = False
        return o
    allp = [(P[i], P[j]) for i in range(100) for j in range(i + 1, 100)]
    r.shuffle(allp)
    W = []
    for i in range(12):                                           # 처음 몇 줄은 천천히, 나중엔 와르르
        a, b = int(4950 * (i / 12) ** 2.2), int(4950 * ((i + 1) / 12) ** 2.2)
        W.append(lines(allp[a:b], 1.05, w.light(f"weba{i % 3}", ((1, .30, .04), (1, .52, .06), (1, .14, .08))[i % 3], 2.0, .06), .13))
        W.append(lines(allp[a:b:16], 2.0, w.light("webt", (1, .58, .10), 3.0, .85), .13))
    hb = lines([(p, np.zeros(2)) for p in P], 4.2, w.light("webb", (1, .78, .08), 3.2), .15)
    hub = w.group((0, 0, w.up(g, 0, 0, 0)), "hub")
    w.box((0, 0, -5), (330, 230, 110), w.paint("depot", (.80, .80, .78), .6), parent=hub)
    w.box((0, 0, 105), (342, 242, 18), w.paint("depr", (.80, .13, .08), .5), parent=hub)
    for x in (-108, 0, 108):
        w.box((x, -116, 0), (72, 3, 70), w.paint("dock", (.05, .06, .07), .5), parent=hub)
    hub.scale = (1e-3,) * 3

    def go(t):
        for i, o in enumerate(W):
            k = ramp(t, .1 + .13 * i, 1.2 + .13 * i) * (1 - ramp(t, L5 + .5, L5 + 1.1))
            w.draw(o, k)
            o.hide_render = k < .005
        k = ramp(t, L5 + .4, L5 + 1.0)
        hub.scale = (max(1e-3, k * (1 + .15 * math.sin(k * math.pi))),) * 3
        hub.hide_render = k < .01
        w.draw(hb, ramp(t, L5 + .9, L5 + 1.7))
    w.every(go)
    w.camera(0, L5, ((-350, -1950, 2350), (0, -330, 0)), ((-60, -1800, 2380), (0, -340, 0)), lens=26)
    w.camera(L5, dur, ((-60, -1800, 2380), (0, -340, 0)), ((420, -1450, 1900), (0, -270, 0)), lens=26)
    return w


def shot_belt(T, t0, dur):
    """한밤 물류센터 — 수많은 상자 사이로 빨간 띠 두른 우리 상자."""
    import math
    import numpy as np
    from kit import World
    import props as Q
    w = World(36.35, 127.42, "night", unit=.05, haze=60, clouds=.3, sun=(200, 40), seed=2)
    r = np.random.default_rng(4)
    w.box((0, 14, -.1), (26, 44, .1), w.paint("cfloor", (.30, .30, .29), .35, bump=(10, .2, .01)))
    for x in (-13, 13):
        w.box((x, 14, 0), (.2, 44, 9), w.paint("cw", (.46, .50, .54), .8))
    w.box((0, 36, 0), (26, .2, 9), w.paint("cw", (.46, .50, .54), .8))
    w.box((0, 14, 9), (26, 44, .2), w.paint("cc", (.24, .26, .28), .8))
    for y in range(-4, 36, 5):
        w.box((0, y, 8.2), (26, .3, .5), w.paint("beam", (.20, .24, .30), .6))
        for x in (-8, 0, 8):
            w.box((x, y + 2.4, 8.0), (2.6, .5, .1), w.light("tube", (1, .97, .90), 16))
    bl, fr = w.paint("belt", (.045, .045, .05), .6, bump=(60, .3, .004)), w.paint("bfr", (.12, .28, .50), .45, .3)
    B = []
    col = [(.48, .31, .165), (.42, .27, .14), (.54, .37, .21), (.62, .60, .56), (.30, .38, .46)]
    for li, (x, v, h) in enumerate(((-6.4, -1.1, .9), (-3.2, 1.3, .9), (0, -1.0, 1.0), (3.2, 1.2, .9), (6.4, -1.3, .9))):
        w.box((x, 14, h - .12), (1.5, 42, .12), bl)
        for s in (-1, 1):
            w.box((x + s * .82, 14, h - .22), (.12, 42, .32), fr)
        for y in np.arange(-6, 35, 3.):
            for s in (-1, 1):
                w.box((x + s * .75, y, 0), (.1, .1, h - .1), fr)
        y = -7.
        while y < 35:
            s = (r.uniform(.4, .95), r.uniform(.4, .85), r.uniform(.28, .7))
            if not (li == 2 and abs(y - 6.6) < 1.7):
                c = col[int(r.integers(5))]
                o = w.box((x + r.uniform(-.2, .2), y, h), s, w.paint(f"cb{col.index(c)}", c, .9), rot=r.uniform(-.25, .25), bevel=.01)
                q = w.box((0, 0, 0), (s[0] * .13, s[1] * 1.01, s[2] * 1.01), w.paint("tp", (.72, .58, .36), .3), parent=o)
                B.append((o, v, y, o.location.x, h))
            y += r.uniform(1.0, 1.8)
    me = Q.parcel(w, size=(.72, .56, .46))

    def go(t):
        for o, v, y, x, h in B:
            yy = -7 + (y + 7 + v * t) % 42
            o.location = (x, yy * w.M, h * w.M)
        me.location = w.v((0, 6.6 - 1.0 * t, 1.0))
        me.rotation_euler.z = .16
    w.every(go)
    w.camera(0, dur, ((-1.6, 1.0, 3.0), (.25, 7.2, .9)), ((-1.3, -1.8, 2.6), (.15, 4.8, .9)), lens=26)
    return w


def shot_door(T, t0, dur):
    """딸네 집 문 앞에 툭 놓인 상자."""
    import math
    from kit import World, ramp
    import props as Q
    w = World(37.55, 126.99, "day", unit=.1, haze=400, clouds=.4, sun=(212, 42))
    fl, wl = w.paint("tile", (.44, .41, .37), .4, bump=(30, .3, .01)), w.paint("hall", (.74, .71, .64), .9, bump=(60, .3, .01))
    w.box((0, 0, -.1), (5, 5, .1), fl)
    for i in range(-5, 6):
        w.box((i * .45, 0, .0002), (.008, 5, .001), w.paint("gr", (.24, .22, .20), .8))
        w.box((0, i * .45, .0002), (5, .008, .001), w.paint("gr", (.24, .22, .20), .8))
    for x in (-1.6, 1.6):
        w.box((x, 1.2, 0), (2.2, .12, 2.6), wl)
    dr = w.paint("door", (.10, .24, .25), .42, .2)
    w.box((0, 1.22, 0), (1.0, .08, 2.15), dr)
    for z, h in ((.18, .75), (1.12, .85)):
        w.box((0, 1.175, z), (.72, .01, h), w.paint("door2", (.13, .29, .30), .42, .2), bevel=.01)
    w.box((.40, 1.13, 1.0), (.05, .06, .16), w.paint("knob", (.70, .66, .58), .25, .9), bevel=.01)
    w.box((0, .86, 0), (.85, .5, .015), w.paint("mat", (.36, .13, .08), .95, bump=(300, 1., .01)), bevel=.004)
    for s, x in ((1, -.78), (1, -.66)):                          # 신발 한 켤레
        w.ball((x, .92, .045), .055, w.paint("shoe", (.10, .10, .13), .6), scale=(.8, 2.1, .75))
    f_ = w.ball((-1.3, -1.7, 2.3), .3, w.light("fill", (1, .92, .80), 11))
    f_.visible_camera = f_.visible_shadow = False
    g = Q.parcel(w)
    hit = .32

    def go(t):
        q = t - hit
        z = max(0, .62 * (1 - (t / hit) ** 2)) if q < 0 else .035 * abs(math.sin(min(q, .5) * 6.28)) * math.exp(-q * 6)
        g.location = w.v((.02, .42, z))
        g.rotation_euler = (.05 * math.exp(-max(0, q) * 5) * math.sin(max(0, q) * 20), 0, .28)
    w.every(go)
    w.camera(0, dur, ((-.62, -1.35, .95), (.02, .5, .30)), ((-.36, -.95, .72), (.02, .45, .20)), lens=29)
    return w
