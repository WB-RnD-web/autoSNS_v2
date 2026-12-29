"""찬바람이 온 길 — 덜컹거리는 창문, 시베리아, 서해 눈구름, 눈 오는 바닷가, 뒷산 밑 마을."""
PLACES = [("place", "asia", 47., 117., 5, 3, 1, False), ("place", "yellow", 36.6, 124.2, 8, 3, 1)]
WAY = [(53.5, 107.5), (50.0, 112.0), (46.0, 117.5), (42.0, 121.5), (39.2, 123.6), (37.4, 126.6)]


def cuts(T):
    a, b, c, d = T.L(1) - .1, T.L(4) - .15, T.L(5) - .1, T.L(6) - .1
    return [("window", 0, a), ("map", a, b), ("sea", b, c), ("snow", c, d), ("village", d, T.end)]


def labels(T):
    return [("우리 집", "집", T.L(1) + .1, T.L(1) + 1.6), ("<b>시베리아</b>", "시베리아", T.L(2) + .2, T.L(3) + 1.2), ("서해", "서해", T.L(4) + .2, T.L(5) - .2)]


def shot_window(T, t0, dur):
    """덜컹거리는 창."""
    import math
    import numpy as np
    from kit import World
    import props as Q
    w = World(37.55, 126.99, "night", unit=.1, haze=60, clouds=.4, sun=(180, 40), seed=4)
    fr = Q.room(w, wall=(.58, .52, .42))
    w.ball((-1.3, -.9, 1.5), .11, w.light("lamp", (1, .76, .46), 62)).visible_shadow = False
    w.lamp(20, 30, 1.6, (.55, .70, 1.))
    Q.snowfall(w, (-3, 3, 2.0, 9, -1, 4), 2600, .016, 1.5, (4.6, -.4))
    w.box((0, 14, -3), (60, 24, 2.4), w.paint("yardsnow", (.62, .70, .85), .9))
    leaf = w.paint("branch", (.05, .05, .06), .9)                 # 창밖 흔들리는 가지
    B = []
    r = np.random.default_rng(2)
    for x, y, s in ((.75, 4.2, 1.25), (-1.5, 6.5, 1.5)):           # 마당 감나무 두 그루
        g = w.group((x, y, -.9), "br")
        w.line([(0, 0, 0), (.03, 0, .9 * s), (-.04, 0, 1.6 * s), (.05, 0, 2.6 * s)], .045 * s, leaf).parent = g
        for _ in range(11):
            h, a, q = r.uniform(.9, 2.3) * s, r.choice((-1, 1)) * r.uniform(.5, 1.), r.uniform(.5, 1.05) * s
            p = [(0, 0, h), (.35 * a * q, 0, h + .28 * q), (.70 * a * q, 0, h + .46 * q), (a * q, 0, h + .78 * q)]
            w.line(p, .016 * s, leaf).parent = g
            w.line([p[1], (p[1][0] + .30 * a * q, 0, p[1][2] - .02), (p[1][0] + .55 * a * q, 0, p[1][2] + .15)], .009 * s, leaf).parent = g
        B.append((g, r.uniform(0, 6)))
    cu = w.paint("curt", (.60, .20, .16), .95, bump=(120, .3, .004))
    C = []
    for s in (-1, 1):
        n = 26
        x = np.linspace(0, .42, n)
        V = np.array([(s * (.60 + a), 1.70 - .035 * math.sin(a * 60), z) for z in (1.98, .72) for a in x])
        o = w.mesh("curtain", V * w.M, [(i, i + 1, i + n + 1, i + n) for i in range(n - 1)], cu)
        C.append((o, s))
    Q.low_table(w, (-1.25, .95, 0), (.7, .5, .3))
    ket = w.paint("kettle", (.62, .56, .42), .25, .9)
    Q.lathe(w, [(0, 0), (.10, 0), (.125, .05), (.12, .11), (.07, .16), (.03, .17), (0, .19)], ket, (-1.25, .95, .30))

    def go(t):
        k = .35 + .65 * max(math.exp(-((t - .30) / .16) ** 2), math.exp(-((t - .72) / .18) ** 2), .5 * abs(math.sin(t * 2.1)) ** 6)
        fr.location = w.v((.012 * k * math.sin(t * 61), 1.79 + .010 * k * math.sin(t * 47), .006 * k * math.sin(t * 53)))
        fr.rotation_euler = (.010 * k * math.sin(t * 43), .012 * k * math.sin(t * 57), 0)
        for g, f in B:
            g.rotation_euler.y = .28 + .16 * math.sin(t * 5.2 + f) + .07 * math.sin(t * 11 + f)
        for o, s in C:
            o.rotation_euler.x = -.05 * k * (1 + math.sin(t * 6 + s))
    w.every(go)
    w.camera(0, dur, ((-.30, -1.25, 1.42), (.02, 1.8, 1.24)), ((-.12, -.45, 1.38), (.02, 1.8, 1.30)), lens=25)
    return w


def _path(w, g, pts, off=0., wob=0., seed=0, up=6e4):
    import numpy as np
    from kit import nd
    q = np.array([w.xy(*p) for p in pts])
    s = np.linspace(0, len(q) - 1, 90)
    k = lambda c: nd.gaussian_filter1d(np.interp(s, range(len(q)), c), 7, mode="nearest")
    x, y = k(q[:, 0]), k(q[:, 1])
    d = np.stack([np.gradient(x), np.gradient(y)], -1)
    d /= np.linalg.norm(d, axis=1)[:, None]
    o = off + wob * np.sin(np.linspace(0, 5, 90) + seed)
    x, y = x - d[:, 1] * o, y + d[:, 0] * o
    z = np.array([w.up(g, a, b, 0) for a, b in zip(x, y)])
    return np.column_stack([x, y, nd.gaussian_filter1d(nd.maximum_filter1d(z, 9), 6, mode="nearest") + up])


def shot_map(T, t0, dur):
    import math
    import numpy as np
    from kit import World, mix, ramp
    import props as Q
    L = lambda i: T.L(i) - t0
    w = World(47., 117., "day", unit=.00002, haze=32000, clouds=0, sun=(150, 36))
    w.ambient.default_value = .75
    g = Q.asia(w, snow=1.)
    way = _path(w, g, WAY, up=5e4)
    ln = w.line(way[::-1], 2.0e4, w.light("way", (1, .74, .05), 3.4))
    P = [_path(w, g, WAY, off, 5e4, i, 5e4 + 2e4 * (i % 4)) for i, off in enumerate(np.linspace(-5.2e5, 5.2e5, 44))]
    order = np.random.default_rng(1).permutation(len(P))
    go = Q.streams(w, [P[i] for i in order], 9000, color=(.50, .78, 1.), power=3.0, speed=.34, span=.30, alpha=.8)
    home, sib = way[-1], way[0]
    cold = [w.ball((sib[0] + a, sib[1] + b, sib[2] + 2e4), 1, w.halo("cold", (.40, .72, 1.), 1.5, .85, 1.1), scale=(1, 1, .30)) for a, b in ((0, 0),)]

    def act(t):
        w.draw(ln, ramp(t, .2, L(2) + .2) * (1 if t < L(3) + .6 else 1))
        ln.hide_render = t > L(3) + 1.
        go(max(0, t - L(3)), 0 if t < L(3) + .3 else ramp(t, L(3) + .3, L(3) + 2.2))
        k = 4.6e5 * ramp(t, L(2) + .3, L(3) + .8) * (1 + .03 * math.sin(t * 5))
        for c in cold:
            c.visible_shadow = False
            c.scale = (max(1, k), max(1, k), max(1, k * .30))
    w.every(act)
    w.pin("집", (home[0], home[1], home[2] + 6e4))
    w.pin("시베리아", (sib[0], sib[1], sib[2] + 1.6e5))
    A = ((home[0] + 1e5, home[1] - 1.5e6, 1.9e6), (home[0] - 6e4, home[1] - 6e4, 0))
    B = ((sib[0] + 5.5e5, sib[1] - 2.7e6, 2.5e6), (sib[0] + 1.2e5, sib[1] - 1.6e5, 0))
    m = (home[:2] * .52 + sib[:2] * .48)
    C = ((m[0] + 4.5e5, m[1] - 3.0e6, 3.6e6), (m[0] + 1e5, m[1] - 2.4e5, 0))
    w.camera(0, .3, A, A, lens=33)
    w.camera(.3, L(2) + .3, A, B, lens=33, ease=1)
    w.camera(L(2) + .3, L(3) + .2, B, ((B[0][0], B[0][1] + 1e5, B[0][2] - 1e5), B[1]), lens=33)
    w.camera(L(3) + .2, dur, ((B[0][0], B[0][1] + 1e5, B[0][2] - 1e5), B[1]), C, lens=33, ease=1)
    return w


def shot_sea(T, t0, dur):
    """서해 — 찬 바람이 바다를 건너며 구름 띠가 커진다."""
    import math
    import numpy as np
    from kit import World, ramp
    import props as Q
    w = World(36.3, 125.2, "day", unit=.0002, haze=3200, clouds=0, sun=(215, 38))
    w.ambient.default_value = .8
    g = w.country("yellow", season="winter")
    r = np.random.default_rng(4)
    mt = w.paint("cl", (.93, .94, .97), 1., glow=.10)
    G = []
    a0, b0 = w.xy(38.6, 122.6), w.xy(35.4, 127.2)
    d = np.array(b0) - np.array(a0)
    ln = np.hypot(*d)
    d /= ln
    n = np.array([-d[1], d[0]])
    for q in range(10):                                           # 바람 쪽에서 땅 쪽으로 열 토막 — 갈수록 크고 많다
        P = []
        for row in np.linspace(-2.5e5, 2.5e5, 10):
            for _ in range(int(5 + q * 2.4)):
                k = (q + r.uniform(0, 1)) / 10 * ln
                p = np.array(a0) + d * k + n * (row + r.normal(0, 2200 + 420 * q))
                P.append((p[0], p[1], 9000 + r.uniform(0, 2500)))
        before = set(w.sc.collection.objects)
        w.scatter(f"cl{q}", np.array(P), [w._tree(k, None, False) for k in range(4)], 3200 + 900 * q, mt)
        G.append([o for o in w.sc.collection.objects if o not in before and o.instance_type != "VERTS"])
    base = [[tuple(o.scale) for o in x] for x in G]
    paths = []
    for off in np.linspace(-2.5e5, 2.5e5, 26):
        s = np.linspace(-.25, 1.02, 50)
        p = np.array(a0) + d * (s[:, None] * ln) + n * (off + 9e3 * np.sin(s * 5 + off))[:, None]
        paths.append(np.column_stack([p, np.full(50, 7000.)]))
    go = Q.streams(w, paths, 900, color=(.55, .82, 1.), power=3., speed=.42, span=.28, alpha=.8)

    def act(t):
        go(t)
        for i, (x, b) in enumerate(zip(G, base)):
            k = ramp(t, .2 + i * .20, 1.5 + i * .20)
            for o, s in zip(x, b):
                o.scale = tuple(max(1e-3, k) * v * z for v, z in zip(s, (1.15, 1.15, .62)))
                o.hide_render = k < .01
    w.every(act)
    x, y = w.xy(36.6, 124.6)
    w.pin("서해", (x, y, 26000))
    c = w.xy(36.3, 125.4)
    w.camera(0, dur, ((c[0] + 2e4, c[1] - 4.6e5, 4.0e5), (c[0], c[1] - 3e4, 0)), ((c[0] + 9e4, c[1] - 3.9e5, 3.3e5), (c[0] + 5e4, c[1] - 3.4e4, 0)), lens=34)
    return w


def _smoke(w, p, name, seed):
    """굴뚝 연기 — 비치는 공 몇 개가 떠오른다."""
    import math
    m = w.soft("smoke", (.86, .88, .92), .34, 1.6, .2)
    S = [w.ball(p, .5, m) for _ in range(9)]
    for o in S:
        o.visible_shadow = False

    def go(t):
        for i, o in enumerate(S):
            k = (t * .22 + i / 9 + seed * .13) % 1
            o.location = w.v((p[0] + 3.4 * k ** 1.4 + .3 * math.sin(k * 9 + seed), p[1], p[2] + 6.5 * k))
            o.scale = ((.35 + 2.2 * k) * (1 if k < .8 else (1 - k) * 5),) * 3
    w.every(go)


def shot_snow(T, t0, dur):
    """눈이 펑펑 오는 바닷가 마을."""
    import math
    import numpy as np
    from kit import World, noise
    import props as Q
    w = World(35.3, 126.4, "winter", haze=2.2, clouds=1.6, sun=(200, 26), seed=6)
    n = 260
    x, y = np.meshgrid(np.linspace(-70, 70, n), np.linspace(-30, 130, n))
    z = noise((n, n), 14, 2) * .5 + noise((n, n), 4, 3) * .10 + np.clip((40 - y) / 60, -.6, 1) * 2.2
    i = np.arange(n * n).reshape(n, n)
    w.mesh("snowg", np.stack([x, y, z], -1).reshape(-1, 3) * w.M, np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4), w.paint("snowf", (.80, .85, .93), .9, bump=(120, .5, .01)))
    zz = lambda a, b: float(z[int(np.clip((b + 30) / 160 * (n - 1), 0, n - 1)), int(np.clip((a + 70) / 140 * (n - 1), 0, n - 1))])
    w.water(-.7, "sea", wave=1.)
    for k, (a, b, r, kind) in enumerate(((-4.6, 13, .22, "thatch"), (7.0, 21, -.3, "tile"), (-9, 30, .1, "tile"), (1.5, 36, .1, "thatch"), (15, 39, -.2, "thatch"), (-5, 48, .2, "tile"))):
        g, lt = Q.house(w, (a, b, zz(a, b) - .25), kind, rot=r, snow=.8)
        if lt:
            lt.default_value = 6.5
        _smoke(w, (a + 3.4, b + 1.5, zz(a, b) + 4.2), "s", k)
    for a, b, s in ((-11, 22, 1.), (8.5, 14.5, .8), (17, 30, 1.2), (-1.5, 25, .8)):
        V, F = w._tree(3, None, True)
        w.scatter("pine", np.array([(a, b, zz(a, b) - .3)]), [(V, F)], 3.6 * s, w.paint("pines", (.55, .62, .66), .9))
    for a, b, r in ((-9, 82, 1.2), (4, 90, 1.5), (16, 84, 1.0)):
        o = Q.boat(w, (a, b, -.6))
        o.rotation_euler.z = r
    Q.snowfall(w, (-22, 22, -14, 46, 0, 26), 9000, .055, 2.6, (1.3, -.3), 1)
    jar, sn = w.paint("jar", (.115, .055, .03), .28, bump=(30, .2, .01)), w.paint("jsn", (.86, .90, .96), .9)
    for a, b, s in ((1.5, 5.2, 1.), (2.5, 5.9, 1.25), (3.4, 5.0, .9), (2.2, 4.5, .62), (3.1, 6.7, 1.1)):      # 장독대
        Q.lathe(w, [(0, 0), (.26 * s, 0), (.42 * s, .35 * s), (.44 * s, .58 * s), (.33 * s, .86 * s), (.35 * s, .92 * s), (0, .97 * s)], jar, (a, b, zz(a, b) - .05), sides=36)
        w.ball((a, b, zz(a, b) + .93 * s), .37 * s, sn, scale=(1, 1, .42))
    w.camera(0, dur, ((-.6, -5.5, 3.5), (.9, 20, 2.4)), ((.5, -2.8, 3.0), (1.0, 22, 2.6)), lens=24)
    return w


def shot_village(T, t0, dur):
    """뒷산이 바람을 막아 주는 마을."""
    import math
    import numpy as np
    from kit import World, nd, noise, ramp
    import props as Q
    w = World(36.5, 127.2, "day", haze=30, clouds=.45, sun=(205, 32), seed=6)
    n = 420
    X, Y = np.meshgrid(np.linspace(-260, 260, n), np.linspace(-120, 400, n))
    f = lambda x, y: 74 * np.exp(-((y - 150 - 34 * np.cos(x / 95)) / 58) ** 2) * (.72 + .28 * np.cos(x / 70)) * np.exp(-(x / 230) ** 4)
    Z = f(X, Y) + noise((n, n), 16, 3) * 2.2 * np.clip((Y - 40) / 60, 0, 1) + noise((n, n), 5, 4) * .35 * np.clip((Y - 30) / 60, .2, 1)
    c = np.array([.40, .33, .19]) * (1 + .16 * noise((n, n), 3, 8))[..., None]
    sn = np.clip(.30 + .5 * noise((n, n), 7, 9), 0, .75)[..., None]
    c = c * (1 - sn) + np.array([.74, .79, .88]) * sn
    i = np.arange(n * n).reshape(n, n)
    from kit import node
    m, nt = w.mat("hillm")
    vc, bs = node(nt, "ShaderNodeVertexColor", layer_name="c"), node(nt, "ShaderNodeBsdfPrincipled", Roughness=.95)
    nt.links.new(vc.outputs[0], bs.inputs["Base Color"])
    _, bp = w.bump(nt, 60, .7, .03)
    nt.links.new(bp.outputs[0], bs.inputs["Normal"])
    w.finish(m, bs.outputs[0])
    w.mesh("hillv", np.stack([X, Y, Z], -1).reshape(-1, 3) * w.M, np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4), m, colors=c.reshape(-1, 3))
    zz = lambda a, b: nd.map_coordinates(Z, [np.atleast_1d(np.asarray(b) + 120.) / 520 * (n - 1), np.atleast_1d(np.asarray(a) + 260.) / 520 * (n - 1)], order=1, mode="nearest")
    w.box((0, 1400, -3), (6000, 4000, 2), w.paint("far", (.46, .42, .32), .95))
    r = np.random.default_rng(5)
    q = np.column_stack([r.uniform(-250, 250, 8600), r.uniform(66, 330, 8600)])
    w.scatter("pine", np.column_stack([q, zz(q[:, 0], q[:, 1]) - .4]), [w._tree(k, None, k % 3 > 0) for k in range(6)], 3.7, w.paint("pinem", (.055, .125, .05), .85))
    for k, (a, b, rt, kind) in enumerate(((-24, 34, .25, "thatch"), (-4, 28, 0., "tile"), (17, 36, -.2, "thatch"), (-40, 48, .3, "tile"), (36, 47, -.3, "tile"), (-14, 50, .1, "thatch"), (6, 53, -.05, "thatch"), (54, 40, -.35, "thatch"), (-58, 39, .35, "thatch"), (25, 58, -.2, "tile"))):
        g, lt = Q.house(w, (a, b, float(zz(a, b)[0]) - .2), kind, rot=rt, snow=.35)
        if lt:
            lt.default_value = 1.6
        if k % 2 == 0:
            _smoke(w, (a + 3.4, b + 1.5, float(zz(a, b)[0]) + 4.0), "s", k)
    P = []
    for i_ in range(40):                                          # 산을 넘어 마을 위로 지나가는 바람
        a, h = (i_ - 19.5) * 9.5, 9 + 5 * (i_ % 4)
        y = np.linspace(420, -160, 90)
        x = a + 5 * np.sin(y / 70 + a / 90)
        lift = zz(x, np.minimum(y, 399)) + h
        top = float(np.max(lift))
        z = np.where(y > 150, lift, top - (150 - y) * .055)
        P.append(np.column_stack([x, y, nd.gaussian_filter1d(z, 5, mode="nearest")]))
    go = Q.streams(w, P, .42, color=(.62, .88, 1.), power=2.4, speed=.36, span=.34, alpha=.75)
    w.every(lambda t: go(t + 2))
    w.camera(0, dur, ((-34, -66, 34), (0, 60, 14)), ((-10, -48, 26), (2, 60, 16)), lens=25)
    return w
