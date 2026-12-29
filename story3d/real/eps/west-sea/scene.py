"""서해 물 빼기 — 고깃배 그물에 걸린 매머드 어금니, 물 빠진 들판, 다시 물 아래로 걷는 매머드."""
PLACES = [("place", "buan", 35.66, 126.20, 10, 2, 1), ("place", "yellow", 36.6, 124.2, 8, 3, 1)]


def cuts(T):
    a, b, c = T.L(3) - .1, T.L(4) + .7, T.L(7) - .1
    return [("net", 0, a), ("under", a, b), ("drain", b, c), ("walk", c, T.end)]


def labels(T):
    return [("인천", "인천", T.L(5), T.X(6) - .5), ("중국", "중국", T.L(6) + .2, T.X(6)), ("부안", "부안", T.L(4) + .9, T.X(5))]


def _tooth(w, p, s=1.):
    """매머드 어금니 — 납작한 덩어리에 빨래판 같은 줄."""
    import numpy as np
    g = w.group(p, "tooth")
    m, e = w.paint("root", (.20, .13, .08), .75, bump=(34, 1., .05)), w.paint("enamel", (.50, .42, .31), .5, bump=(60, .6, .02))
    n = 15
    for i in range(n):
        k = i / (n - 1) * 2 - 1
        h = (1 - abs(k) ** 3 * .35)
        o = w.ball((0, k * .165 * s, .115 * s * h), .1 * s, e if i % 2 else m, parent=g, scale=(.44, .125, 1.05 * h))
    w.ball((0, 0, .05 * s), .1 * s, m, parent=g, scale=(.40, 1.75, .75))
    return g


def shot_net(T, t0, dur):
    from kit import World, ramp
    import math
    import numpy as np
    import props as Q
    w = World(35.66, 126.20, "day", haze=120, clouds=.6, sun=(205, 34))
    w.water(0, "sea", wave=1.1)
    b = Q.boat(w, (0, 0, .15), hull=(.80, .82, .84))
    b.rotation_euler.z = .5
    net = w.paint("net", (.03, .20, .15), .8)
    P = (3.4, -1.1)                                               # 배 옆으로 들어 올린 그물
    top = 7.2
    rope = w.paint("rope", (.55, .50, .38), .8)
    G = w.group((*P, 0), "bag")
    R = []
    for i in range(18):                                          # 물방울 꼴 그물망
        a0 = i / 18 * 2 * math.pi
        for sg in (1, -1):
            q = []
            for k in np.linspace(0, 1, 26):
                r = 1.05 * math.sin(math.pi * min(1, k * .97 + .03)) ** .62 * (.35 + .65 * k)
                a = a0 + sg * k * 2.4
                q.append((r * math.cos(a), r * math.sin(a), 2.6 - 2.6 * k))
            o = w.line(q, .014, net)
            o.parent = G
    t_ = _tooth(w, (.05, -.35, .62), 3.4)
    t_.parent = G
    t_.rotation_euler = (.5, .4, .7)
    fish = w.paint("fish", (.55, .60, .66), .25, .5)
    r = np.random.default_rng(3)
    for i in range(46):
        a, q = r.uniform(0, 6.28), r.uniform(.1, .62)
        f = w.ball((q * math.cos(a), q * math.sin(a) + .12, r.uniform(.25, .75)), .17, fish, parent=G, scale=(.35, 1.5, .55))
        f.rotation_euler = tuple(r.uniform(-2, 2, 3))
    arm = w.line([(.6, -2.6, 3.2), (*P, top + .2)], .07, w.paint("arm", (.85, .85, .82), .5))
    ln = w.line([(0, 0, 2.6), (0, 0, 12)], .03, rope)
    ln.parent = G

    def go(t):
        G.location = w.v((P[0], P[1], -2.6 + 4.9 * ramp(t, -.9, 1.7) + .08 * math.sin(t * 1.7)))
        G.rotation_euler.z = .5 * math.sin(t * .8) + .2
        b.rotation_euler.x = .035 * math.sin(t * 1.3)
        b.location.z = w.M * (.15 + .1 * math.sin(t * 1.1))
    w.every(go)
    a = ((9.6, -6.6, 3.4), (3.0, -.8, 2.5))
    c = ((6.4, -4.0, 3.5), (3.35, -1.1, 3.0))
    w.camera(0, T.L(1) - t0, a, ((8.6, -6.0, 3.4), (3.1, -.9, 2.6)), lens=38)
    w.camera(T.L(1) - t0, dur, ((8.6, -6.0, 3.4), (3.1, -.9, 2.6)), c, lens=38, ease=.7)
    return w


def _mammoth(w, size=3.1):
    """털 난 매머드 — 코끼리 몸에 길게 휜 엄니와 갈색 털."""
    import math
    import numpy as np
    import props as Q
    from kit import bpy
    o = Q.elephant(w, size)
    fur = w.paint("fur", (.36, .20, .105), .95, bump=(130, 1., .05))
    for i, m in enumerate(o.data.materials):
        if m.name.startswith("skin"):
            o.data.materials[i] = fur
    r = np.random.default_rng(4)
    me = o.data
    n = len(me.vertices)
    co, no = np.empty(n * 3, "f4"), np.empty(n * 3, "f4")
    me.vertices.foreach_get("co", co)
    me.vertices.foreach_get("normal", no)
    co, no = co.reshape(-1, 3), no.reshape(-1, 3)
    H = co[:, 2].max()
    ok = np.where((co[:, 2] > H * .10) & (co[:, 1] < co[:, 1].max() * .72))[0]
    ix = r.choice(ok, 26000)
    p, q = co[ix], no[ix]
    L = H * r.uniform(.05, .13, len(ix)) * np.where(p[:, 2] < H * .62, 1.25, .8)
    side = np.cross(q, (0, 0, 1.))
    side /= np.linalg.norm(side, axis=1, keepdims=True) + 1e-6
    tip = p + q * L[:, None] * .38 + np.array([0, 0, -1.]) * L[:, None]
    wd = H * .006
    V = np.stack([p - side * wd, p + side * wd, tip], 1).reshape(-1, 3)
    h = w.mesh("hair", V, np.arange(len(V)).reshape(-1, 3), fur, True)
    h.parent = o
    iv = w.paint("ivory", (.80, .72, .55), .4)
    s = size / 2.2
    for g in (-1, 1):
        pts = [(g * (.20 + .42 * math.sin(k * 2.6)) * s, (1.46 + .95 * math.sin(k * 1.75)) * s, (1.50 - .75 * k + 1.15 * k ** 2.6) * s) for k in np.linspace(0, 1, 24)]
        t = w.line(pts, .075 * s, iv)
        t.data.splines[0].points.foreach_set("radius", (1 - .8 * np.linspace(0, 1, 24) ** 2).astype("f4"))
        t.parent = o
    return o


def shot_under(T, t0, dur):
    """바다 밑 바닥에 박힌 어금니로 내려간다."""
    from kit import World
    w = World(35.66, 126.20, "under", haze=.085, haze_max=.97, clouds=0, sun=(200, 62))
    m = w.paint("sand", (.30, .30, .22), .95, bump=(26, 1., .10))
    import numpy as np
    from kit import noise
    n = 160
    z = noise((n, n), 5, 3) * .10 + noise((n, n), 1.6, 4) * .025
    x, y = np.meshgrid(np.linspace(-14, 14, n), np.linspace(-9, 40, n))
    i = np.arange(n * n).reshape(n, n)
    w.mesh("bed", np.stack([x, y, z], -1).reshape(-1, 3) * w.M, np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4), m)
    t_ = _tooth(w, (0, 1.2, .02), 2.6)
    t_.rotation_euler = (.35, .25, .9)
    r = np.random.default_rng(2)
    st = w.paint("peb", (.13, .13, .11), .9, bump=(40, 1., .02))
    for a, b, s in zip(r.uniform(-3, 3, 60), r.uniform(-.6, 9, 60), r.uniform(.03, .16, 60)):
        if abs(a) > .5 or abs(b - 1.2) > .8:
            w.ball((a, b, .05), s, st, scale=(1, 1.3, .6))
    gr = w.paint("weed", (.05, .13, .05), .8)
    for a, b in zip(r.uniform(-4, 4, 70), r.uniform(1.5, 12, 70)):
        if abs(a) > .7:
            h = r.uniform(.3, 1.1)
            w.line([(a + .1 * h * np.sin(k * 5 + b), b, k * h) for k in np.linspace(0, 1, 9)], .02, gr)
    w.camera(0, dur, ((.7, -3.4, 1.9), (0, 1.4, .25)), ((.25, -1.5, 1.05), (0, 1.3, .12)), lens=30)
    return w


def shot_drain(T, t0, dur):
    import numpy as np
    from kit import World, ramp
    L = lambda i: T.L(i) - t0
    w = World(36.6, 124.2, "day", unit=.0002, haze=3200, clouds=0, sun=(230, 34))
    w.ambient.default_value = .75
    g = w.place("yellow")
    H = np.where(g.H < 0, g.H, np.maximum(g.H, 2))
    ex = np.where(H < 0, 150., 5.)                                # 바다 밑은 얕아서 높이를 훨씬 키워야 골이 보인다
    k = g.H.shape[0] // 2 * 2
    Z = (H * ex)[:k, :k].reshape(k // 2, 2, k // 2, 2).mean((1, 3))
    g.X, g.Y, g.dx, g.dy = g.X[:k].reshape(-1, 2).mean(1), g.Y[:k].reshape(-1, 2).mean(1), g.dx * 2, g.dy * 2
    g.H = Z
    c = w.grade(g.rgb, g.cover, "summer")
    m = c.shape[0] // Z.shape[0]
    zz = np.repeat(np.repeat(Z, m, 0), m, 1)[:c.shape[0], :c.shape[1]]
    c = c[:zz.shape[0], :zz.shape[1]]
    d = np.clip(-zz / 150 / 95, 0, 1)[..., None]                  # 드러난 바닥: 얕은 데는 풀빛 들판, 깊은 데는 젖은 흙
    bed = np.array([.46, .42, .20]) * (1 - d) + np.array([.36, .25, .14]) * d
    from kit import noise
    bed = bed * (1 + .16 * noise(zz.shape, 3, 5)[..., None] + .10 * noise(zz.shape, 14, 6)[..., None])
    c = np.where((zz < 0)[..., None], np.clip(bed, .02, 1), c)
    w.terrain(g, "land", exag=1, colors=c, grain=(3, .3, .03), speck=.08)
    sea = w.water(0, "sea", size=6e6, wave=.10)
    w.every(lambda t: w.set_water(sea, -150 * 122 * ramp(t, .25, L(5) + 1.2) - 5))
    for n, la, lo in (("인천", 37.45, 126.60), ("중국", 36.95, 122.45), ("부안", 35.66, 126.20)):
        x, y = w.xy(la, lo)
        w.pin(n, (x, y, max(0, g.z(x, y)) + 3e3))
    path = [(*w.xy(la, lo),) for la, lo in ((37.45, 126.55), (37.3, 125.8), (37.05, 124.9), (37.1, 124.0), (36.95, 123.2), (36.95, 122.5))]
    p = np.array(path)
    q = np.stack([np.interp(np.linspace(0, 5, 90), range(6), p[:, i]) for i in (0, 1)], -1)
    ln = w.line([(a, b, g.z(a, b) + 5500) for a, b in q], 3300, w.light("way", (1, .80, .12), 3.2))
    w.every(lambda t: w.draw(ln, ramp(t, L(6) + .1, L(6) + 2.9)))
    a = ((9e4, -3.6e5, 8.4e5), (5.5e4, -2e4, -1e4))
    w.camera(0, L(6) - .2, a, ((6.5e4, -3.2e5, 8.0e5), (3.6e4, -1e4, -1e4)), lens=40)
    w.camera(L(6) - .2, dur, ((6.5e4, -3.2e5, 8.0e5), (3.6e4, -1e4, -1e4)), ((1.5e4, -3.2e5, 8.6e5), (5e3, 0, -1e4)), lens=40)
    return w


def shot_walk(T, t0, dur):
    """들판을 걷는 매머드 세 마리 — 뒤로 갈수록 물이 차올라 머리 위로 배가 지나간다."""
    import math
    import numpy as np
    from kit import World, noise, ramp
    import props as Q
    w = World(35.66, 126.20, "day", haze=26, clouds=.55, sun=(228, 24))
    n = 200
    z = noise((n, n), 9, 3) * .9 + noise((n, n), 2.5, 4) * .16
    x, y = np.meshgrid(np.linspace(-260, 260, n), np.linspace(-60, 700, n))
    i = np.arange(n * n).reshape(n, n)
    w.mesh("plain", np.stack([x, y, z], -1).reshape(-1, 3) * w.M, np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4), w.paint("grass", (.22, .20, .085), .95, bump=(38, 1., .03)))
    r = np.random.default_rng(5)
    N = 190000                                                    # 마른 풀
    a, b = r.uniform(-60, 60, N), -1.5 + 150 * r.uniform(0, 1, N) ** 1.6
    from scipy import ndimage as nd
    zz = nd.map_coordinates(z, [(b + 60) / 760 * (n - 1), (a + 260) / 520 * (n - 1)], order=1)
    h, th = r.uniform(.12, .55, N), r.uniform(0, 6.28, N)
    d = np.stack([np.cos(th), np.sin(th), 0 * th], -1) * .009
    p = np.stack([a, b, zz], -1)
    V = np.stack([p - d, p + d, p + np.stack([.25 * h, .1 * h, h], -1)], 1).reshape(-1, 3)
    w.mesh("blades", V * w.M, np.arange(3 * N).reshape(-1, 3), w.paint("blade", (.42, .36, .15), .9), True)
    A = _mammoth(w)
    from kit import bpy
    herd = [(A, 0, 0, 1.), ]
    for dx, dy, s in ((-7.5, 9, .82), (8.5, 15, .95)):
        c = bpy.data.objects.new("m", A.data)
        w.sc.collection.objects.link(c)
        for q in A.children:
            e = bpy.data.objects.new("mc", q.data)
            w.sc.collection.objects.link(e)
            e.parent = c
        herd.append((c, dx, dy, s))

    def go(t):
        for j, (o, dx, dy, s) in enumerate(herd):
            k = t * .95
            o.location = w.v((dx + 6.2 - k * 1.25, dy + 13 - k * .55, .05 + .055 * abs(math.sin(k * 2.6 + j))))
            o.rotation_euler = (.018 * math.sin(k * 2.6 + j), .03 * math.sin(k * 1.3 + j), math.radians(114))
            o.scale = (s,) * 3
    w.every(go)
    w.camera(0, dur, ((1.6, -4.5, 1.7), (1.8, 12, 2.7)), ((-1.2, -3.6, 1.6), (-.6, 12, 2.6)), lens=27)
    return w
