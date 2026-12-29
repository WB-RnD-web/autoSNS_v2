"""고깃배 밑 찻길 — 바닷물을 뚝 잘라 뻘과 바위와 굴을 본다. 물이 새는 굴, 물차 마흔 대."""
PLACES = []


def cuts(T):
    a, b, c, d = T.L(1) - .1, T.L(5) - .12, T.L(6) - .1, T.L(7) - .1
    return [("boat", 0, a), ("cut", a, b), ("drip", b, c), ("trucks", c, d), ("bus", d, T.end)]


def labels(T):
    L = T.L
    return [("바닷물", "바닷물", L(2) - .5, L(3) + .1), ("뻘", "뻘", L(2) + .3, L(3) + .1), ("바위", "바위", L(2) + 1.4, L(3) + .1), ("<b>찻길</b>", "찻길", L(2) + 2.4, L(3) + .1),
            ("<b>80미터</b>", "80", L(3) + 2., L(4) - .1)]


SEA, BED, DEEP = 0., -26., -72.                                   # 물 위, 바다 밑바닥, 굴 한가운데


def shot_boat(T, t0, dur):
    """고깃배 한 척 — 갈매기, 잔물결."""
    import math
    from kit import World
    import props as Q
    w = World(36.35, 126.45, "day", haze=60, clouds=.5, sun=(215, 38))
    w.water(0, "sea", wave=1.)
    b = Q.boat(w, (0, 0, -.25), hull=(.82, .84, .84), trim=(.62, .12, .08))
    k = Q.wake(w, 16, 90)
    m = [Q.person(w, (x, y, 1.0), c, (.70, .60, .36), seed=i, turn=a)[0] for i, (x, y, c, a) in enumerate(((-.7, 1.4, (.75, .35, .06), -1.2), (.6, 2.6, (.10, .24, .42), 1.9)))]
    for q in m:
        q.parent = b
    n = w.paint("isle", (.10, .20, .06), .95, bump=(4, .8, .5))
    for x, y, s in ((-900, 2600, 260), (700, 3300, 380), (1700, 3000, 220)):
        w.ball((x, y, -20), s, n, scale=(1.5, 1, .42))

    def go(t):
        b.location = w.v((0, 2.2 * t, -.22 + .10 * math.sin(t * 1.7)))
        b.rotation_euler = (.022 * math.sin(t * 1.4), .035 * math.sin(t * 1.1 + 1), .12)
    w.every(go)
    if hasattr(k, "location"):
        w.every(lambda t: setattr(k, "location", w.v((0, 2.2 * t, .03))))
    w.camera(0, dur, ((13, 19, 6.4), (-.4, 2, 1.0)), ((9.5, 21, 4.6), (-.4, 8, .9)), lens=27)
    return w


def _layers(w):
    """잘라 낸 바다 한 덩이: 물 · 뻘 · 바위. 앞면(y=0)이 자른 자리다."""
    import numpy as np
    from kit import noise, nd
    n = 240
    x = np.linspace(-150, 150, n)
    bed = BED + 7 * np.cos(x / 60) + noise((n, 2), 9, 3)[:, 0] * 1.0
    mud = bed - 9 - 3 * np.cos(x / 44 + 1)
    return x, bed, mud


def _tunnel_y():
    return 0.


def shot_cut(T, t0, dur):
    """물을 뚝 잘라 낸 자리. 앞 덩이가 아래로 툭 빠지면 뻘과 바위, 불 켜진 굴이 보인다."""
    import math
    import numpy as np
    from kit import World, bpy, noise, ramp
    import props as Q
    L = lambda i: T.L(i) - t0
    w = World(36.35, 126.45, "day", haze=60, clouds=.45, sun=(205, 40), seed=5)
    w.sky_floor = None
    x, bed, mud = _layers(w)
    n = len(x)
    B = 170.                                                      # 뒤로 얼마나
    r = np.random.default_rng(2)

    def slab(name, top, bot, mat, y0, y1, parent=None):
        """위 · 아래 금이 있는 두꺼운 판."""
        V, F = [], []
        k = 26
        Y = np.linspace(y0, y1, k)
        for y in Y:
            for a in range(n):
                V.append((x[a], y, top[a]))
        N = len(V)
        for a in range(n):
            V.append((x[a], y0, bot[a]))
        for i in range(k - 1):
            for a in range(n - 1):
                F.append((i * n + a, i * n + a + 1, (i + 1) * n + a + 1, (i + 1) * n + a))
        for a in range(n - 1):
            F.append((N + a, N + a + 1, a + 1, a))
        o = w.mesh(name, np.array(V) * w.M, F, mat, True)
        if parent:
            o.parent = parent
        return o
    mudm = w.paint("mud", (.17, .12, .08), .85, bump=(1.2, .8, .3))
    rock = w.paint("rock", (.30, .27, .235), .9, bump=(.55, 1., 1.2))
    low = np.full(n, -320.)
    yy = 0.
    # 굴이 지나는 자리는 바위 앞면에 홈을 판다
    hole = 10.0
    slab("mudb", bed, mud, mudm, yy, B)
    # 바위 앞면은 굴 자리를 비우고 위 · 아래 두 판으로
    up_, dn = np.full(n, DEEP + hole), np.full(n, DEEP - hole + 2.2)
    slab("rocku", mud, up_, rock, yy, yy + .1)
    slab("rockd", dn, low, rock, yy, yy + .1)
    # 굴 안쪽(반원 벽)과 찻길
    a = np.linspace(0, math.pi, 20)
    lin = w.paint("lining", (.62, .60, .55), .8, bump=(3, .3, .03))
    V = np.array([(q, 7.2 * math.sin(t) * 1.3, DEEP + math.cos(t) * hole) for q in (-150, 150) for t in a])
    lo = DEEP - hole + 2.2
    V[:, 2] = np.maximum(V[:, 2], lo)
    w.mesh("bore", V * w.M, [(i, i + 1, i + 21, i + 20) for i in range(19)], lin)
    w.box((0, 4.6, lo - .2), (300, 9.2, .3), w.paint("asph", (.07, .07, .075), .6))
    for q in np.arange(-148, 150, 6):
        w.box((q, 4.4, lo + .1), (3, .3, .03), w.paint("ylw", (.85, .62, .08), .6))
    LT = w.light("tl", (1, .82, .55), 15)
    rb = w.paint("rib", (.34, .33, .31), .7)
    for q in np.arange(-144, 150, 12):                            # 굴 벽에 두른 띠
        w.line([(q, .25 + 7.0 * math.sin(t) * 1.3, max(lo, DEEP + math.cos(t) * (hole - .25))) for t in np.linspace(0, math.pi, 24)], .34, rb)
    G = []
    for q in np.arange(-147, 150, 9):
        o = w.box((q, 4.8, DEEP + hole - 1.5), (3.4, .6, .3), LT)
        G.append((q, o))
    # 바위가 아직 막혀 있는 부분(양쪽에서 파 들어온다)
    plug = w.box((0, 4.8, lo), (1, 9.5, 2 * hole - 2.2), rock, bevel=0)
    MC = []                                                       # 양쪽에서 파 들어오는 기계
    yl, dkm = w.paint("mach", (.85, .52, .04), .45), w.paint("machd", (.05, .05, .055), .6)
    for s in (-1, 1):
        g_ = w.group((0, 3.6, lo), "mach")
        w.box((s * 6.5, 0, 1.0), (8.0, 4.2, 3.4), yl, parent=g_, bevel=.3)
        w.box((s * 6.5, 0, .1), (8.6, 4.6, 1.1), dkm, parent=g_, bevel=.3)
        w.box((s * 8.6, 0, 4.4), (3.0, 3.6, 2.4), dkm, parent=g_, bevel=.2)
        for h_ in (3.0, 5.6, 9.0):
            w.line([(s * 4.6, -.6, 3.4), (s * 2.2, -.8, (3.4 + h_) / 2 + .6), (s * .1, -.8, h_)], .28, dkm).parent = g_
            w.ball((s * .3, -.8, h_), .55, w.paint("bit", (.55, .55, .55), .3, .9), parent=g_)
        w.ball((s * 2.5, -1.8, 4.6), .45, w.light("mlamp", (1, .93, .78), 40), parent=g_)
        MC.append((g_, s))
    # 물: 옆에서 보면 비치는 푸른 덩이
    wm = w.paint("wcut", (.03, .24, .32), .05, alpha=.55)
    V = [(x[a_], 0., 0.) for a_ in range(n)] + [(x[a_], 0., bed[a_]) for a_ in range(n)]
    w.mesh("wface", np.array(V) * w.M, [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)], wm)
    s = w.water(0, "sea", size=300, at=(0, 150), wave=1.)
    dk = w.paint("wdeep", (.012, .10, .145), .5)
    w.box((0, B - 4, BED - 14), (300, 2, 40), dk)
    # 빠지는 앞 덩이
    fr = w.group((0, 0, 0), "front")
    w.box((0, -13, -40), (300, 26, 40), w.paint("fw", (.025, .20, .27), .30, bump=(1.4, .5, .12)), parent=fr)
    b = Q.boat(w, (0, 9, -.2), hull=(.82, .84, .84), trim=(.62, .12, .08), scale=1.6)
    bs = [Q.bus(w, (0, 3.4, lo + .1), c, True) for c in ((.70, .12, .08), (.10, .36, .70))]
    cr = [Q.city_car(w, (0, 6.0, lo + .1), c, False) for c in ((.75, .75, .72), (.62, .10, .08), (.12, .22, .45))]
    fish = w.paint("fish", (.60, .64, .66), .3, .5)
    FS = [(w.ball((0, 0, 0), .55, fish, scale=(2.2, .5, .9)), r.uniform(-30, 30), r.uniform(2, 14), r.uniform(-20, -6), r.uniform(1.5, 3)) for _ in range(26)]
    # 물 위에서 80미터 재는 자
    ru = w.line([(17, -1.2, 0), (17, -1.2, -80)], .42, w.light("rule", (1, .76, .06), 3.4))
    tk = [w.box((17, -1.2, -h - .2), (3.4, .5, .5), w.light("rule", (1, .76, .06), 3.4)) for h in range(0, 81, 20)]
    fl = Q.flash(w, (0, -1., DEEP), 4.5, core=.12)
    for nme, p in (("바닷물", (-15, -.5, -11)), ("뻘", (-15, -.5, BED - 1.5)), ("바위", (-15, -.5, -50)), ("찻길", (-15, -.5, DEEP + 4)), ("80", (17, -1.5, -40))):
        w.pin(nme, p)
    for o in bs + cr:
        o.scale = (1.75,) * 3
    d0 = L(1) + .9
    meet = L(4) + 2.6

    def go(t):
        q = max(0, t - d0)
        fr.location = w.v((0, -.6 * min(q, .3), -150 * min(1.2, q) ** 2))
        for o in fr.children:
            o.hide_render = q > 1.15
        b.location = w.v((-3 + .8 * t, 9, -.2 + .16 * math.sin(t * 1.6)))
        b.rotation_euler = (.03 * math.sin(t * 1.3), .04 * math.sin(t * 1.1), -math.pi / 2 + .15)
        for i, o in enumerate(bs):
            o.location = w.v((((-70, 95)[i] + (15, -13)[i] * (t - L(2) - 1.4)), (2.6, 6.6)[i], lo + .1))
            o.rotation_euler.z = (-1, 1)[i] * math.pi / 2
        for i, o in enumerate(cr):
            o.location = w.v(((-40 + 17 * (t - L(2)) + i * 38 + 60) % 200 - 100, 2.6, lo + .1))
            o.rotation_euler.z = -math.pi / 2
        dig = t > L(4) - .05
        k = ramp(t, L(4) + .1, meet) if dig else 1.
        wd = 30 * (1 - k) if k < 1 else 0.
        plug.hide_render = bool(not dig or wd < .4)
        plug.scale = (max(.001, 2 * wd), 1, 1)
        for o in bs + cr:
            for z in [o] + list(o.children_recursive):
                z.hide_render = bool(dig)
        for qx, o in G:
            o.hide_render = bool(dig and abs(qx) < wd + 2)
        for g_, s in MC:
            g_.location = w.v((s * (wd + .4 + .12 * math.sin(t * 40)) + s * 26 * ramp(t, meet + .3, meet + 1.6), 3.6, lo))
            for z in g_.children_recursive:
                z.hide_render = not dig
        fl(max(0, 1 - abs(t - meet - .1) / .35) if dig else 0)
        for o, x0, y, z, v in FS:
            o.location = w.v(((x0 + v * t + 40) % 80 - 40, y, z + .5 * math.sin(t + x0)))
        j = ramp(t, L(3) + 1.4, L(3) + 2.8) * (1 if t < L(4) - .1 else 0)
        w.draw(ru, j)
        ru.hide_render = bool(j <= 0)
        for i, o in enumerate(tk):
            o.hide_render = bool(j < i / 4 - .01 or j <= 0)
    w.every(go)
    w.camera(0, L(1) + .8, ((14, -46, 13), (0, 0, -3)), ((10, -56, 12), (0, 0, -8)), lens=26)
    w.camera(L(1) + .8, L(2) + 1.2, ((10, -56, 12), (0, 0, -8)), ((4, -118, -14), (0, 0, -40)), lens=26, ease=1)
    w.camera(L(2) + 1.2, L(3) + .1, ((4, -118, -14), (0, 0, -40)), ((-3, -104, -24), (0, 0, -47)), lens=26)
    w.camera(L(3) + .1, L(4) - .05, ((-3, -104, -24), (0, 0, -47)), ((6, -118, -18), (2, 0, -42)), lens=26)
    w.camera(L(4) - .05, dur, ((-3, -92, -58), (0, 0, -78)), ((2, -66, -64), (0, 0, -77)), lens=26)
    return w


def _bore(w, wet=1.):
    """굴 속 — 앞으로 뻗은 굴, 조명 두 줄."""
    import math
    import numpy as np
    from kit import noise
    n, m = 46, 300
    a = np.linspace(-.42, math.pi + .42, n)
    y = np.linspace(-12, 260, m)
    e = noise((m, n), 3, 4) * .10 + noise((m, n), 9, 5) * .10
    R = 5.4 - e * wet
    V = np.stack([np.cos(a)[None] * R, np.repeat(y[:, None], n, 1), 1.9 + np.sin(a)[None] * R], -1)
    V[..., 2] = np.maximum(V[..., 2], 0)
    i = np.arange(m * n).reshape(m, n)
    w.mesh("bore", V.reshape(-1, 3) * w.M, np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:], i[:-1, 1:]], -1).reshape(-1, 4), w.paint("shot", (.40, .37, .33) if wet > .5 else (.55, .54, .50), .55 if wet > .5 else .7, bump=(5, .9, .06)))
    w.box((0, 124, -.1), (11, 272, .1), w.paint("floor", (.075, .076, .08), .22, bump=(9, .4, .01)))
    for s in (-1, 1):
        w.box((s * 4.75, 124, 0), (1.0, 272, .38), w.paint("curb", (.42, .41, .38), .8))
        for q in range(-8, 256, 8):
            w.box((s * 2.9, q, 6.55), (.45, 2.6, .16), w.light("tl", (1, .86, .62), 95))
    for q in range(-10, 258, 7):
        w.box((0, q, .004), (.14, 3.4, .006), w.paint("ylw", (.85, .60, .06), .5))


def shot_drip(T, t0, dur):
    """바위틈에서 새는 물."""
    import math
    import numpy as np
    from kit import World
    w = World(36.35, 126.45, "under", unit=.05, haze=60, clouds=0)
    w.ambient.default_value = .52
    _bore(w)
    r = np.random.default_rng(7)
    wt = w.paint("drop", (.78, .90, .95), .05, alpha=.48, glow=.18)
    C = ((-2.6, 7, 1.), (-1.0, 10, .8), (.9, 5.4, 1.3), (2.2, 12, 1.), (3.3, 8, .7), (-3.4, 14, .9), (.2, 17, 1.2))      # 새는 자리(옆, 앞, 굵기)
    n = 420
    j = np.repeat(np.arange(len(C)), n)
    c = np.array(C)[j]
    f, a, q = r.uniform(0, 1, len(j)), r.uniform(0, 6.28, len(j)), np.sqrt(r.uniform(0, 1, len(j))) * c[:, 2]
    z0 = 1.9 + np.sqrt(np.maximum(5.2 ** 2 - c[:, 0] ** 2, 0))
    d = w.dots(np.stack([c[:, 0], c[:, 1], z0], -1), .013, wt, "drop")      # 떨어지는 물은 빠르니 길쭉한 줄로 보인다
    d.children[0].scale = (1, 1, 15)
    m = 90                                                        # 바닥에 튀는 물
    j2 = np.repeat(np.arange(len(C)), m)
    c2, f2, a2, v2 = np.array(C)[j2], r.uniform(0, 1, len(j2)), r.uniform(0, 6.28, len(j2)), r.uniform(.4, 1.3, len(j2))
    sp = w.dots(np.stack([c2[:, 0], c2[:, 1], c2[:, 1] * 0], -1), .013, wt, "splash")
    P = [w.ring((x, y, .02), 1, .04, w.light("rip", (.70, .90, 1.), .8, .35), sides=48) for x, y, _ in C]

    def go(t):
        k = (t * 1.0 + f) % 1
        u = .025 + .10 * k                                        # 내려올수록 조금 퍼진다
        w.set_dots(d, np.stack([c[:, 0] + np.cos(a) * q * u, c[:, 1] + np.sin(a) * q * u, z0 - (z0 - .1) * (.12 * k + .88 * k ** 2)], -1))
        e = (t * 2.6 + f2) % 1
        w.set_dots(sp, np.stack([c2[:, 0] + np.cos(a2) * v2 * e * .55, c2[:, 1] + np.sin(a2) * v2 * e * .55, .02 + v2 * 1.5 * e * (1 - e)], -1))
        for i, o in enumerate(P):
            h = (t * 1.6 + i * .37) % 1
            o.scale = ((.06 + .42 * h) * w.M,) * 2 + (1,)
            o.hide_render = bool(h > .9)
    w.every(go)
    w.camera(0, dur, ((-.8, -4.2, 1.5), (.1, 9, 3.2)), ((.2, -1.8, 1.45), (.2, 9, 3.0)), lens=21)
    return w


def shot_trucks(T, t0, dur):
    """물차 마흔 대가 줄지어 선 바닷가 길."""
    import math
    import numpy as np
    from kit import World
    import props as Q
    w = World(36.35, 126.45, "day", haze=60, clouds=.5, sun=(218, 42))
    w.water(-3, "sea", wave=.8)
    w.box((0, 160, -4), (64, 420, 4), w.paint("quay", (.36, .35, .33), .85, bump=(3, .4, .03)), bevel=.4)
    for x in (-10.5, 0, 10.5):
        w.box((x, 160, .004), (.18, 420, .01), w.paint("wl", (.85, .85, .82), .6))
    tk, cb, k, wh = w.paint("tank", (.10, .42, .66), .28, .3), w.paint("tcab", (.86, .87, .86), .35), w.paint("tire", (.02, .02, .02), .9), w.paint("band", (.88, .90, .92), .4)

    def one(p):
        g = w.group(p, "wt")
        w.tube((0, -4.6, 2.35), 1.28, 6.6, tk, parent=g, rot=(-math.pi / 2, 0, 0))
        for y in (-4.5, -1.4, 1.7):
            w.tube((0, y, 2.35), 1.31, .22, wh, parent=g, rot=(-math.pi / 2, 0, 0))
        w.box((0, -1.2, .75), (2.2, 8, .35), k, parent=g)
        w.box((0, 3.5, .7), (2.45, 2.1, 2.4), cb, parent=g, bevel=.16)
        w.box((0, 4.57, 1.95), (2.15, .05, .95), w.paint("tg", (.02, .04, .06), .08, .3), parent=g)
        for s in (-1, 1):
            w.ball((s * .85, 4.58, 1.1), .17, w.light("hl", (1, .95, .8), 6), parent=g)
            for y in (3.2, -1.9, -3.3):
                w.tube((s * 1.12 - .16, y, .52), .52, .32, k, parent=g, rot=(0, math.pi / 2, 0), sides=24)
        return g
    G = [one(((i % 4 - 1.5) * 5.4, 118 - (i // 4) * 11.5, 0)) for i in range(40)]
    for g in G:
        g.rotation_euler.z = math.pi

    def go(t):
        for i, g in enumerate(G):
            g.location = w.v(((i % 4 - 1.5) * 5.4, 10 + (i // 4) * 11.5 - 1.6 * t, 0))
    w.every(go)
    w.camera(0, dur, ((-13, -18, 9), (0, 26, 1)), ((-17, -26, 21), (0, 40, 0)), lens=25)
    return w


def shot_bus(T, t0, dur):
    """굴 속을 달리는 버스 — 옆 도랑에서는 물을 퍼 올린다."""
    import math
    import numpy as np
    from kit import World
    import props as Q
    w = World(36.35, 126.45, "under", unit=.05, haze=60, clouds=0)
    w.ambient.default_value = .30
    _bore(w, .35)
    b = Q.bus(w, (2.4, 0, 0), (.62, .12, .08), True)
    c = [Q.city_car(w, (-2.4, 0, 0), q, i == 0) for i, q in enumerate(((.75, .55, .08), (.75, .76, .74), (.12, .22, .45)))]
    pm = w.paint("pipe", (.08, .30, .52), .35, .4)                # 물 퍼 올리는 큰 관
    w.tube((4.55, -12, .95), .30, 270, pm, rot=(-math.pi / 2, 0, 0))
    for q in range(-10, 256, 6):
        w.tube((4.55, q, .95), .36, .18, w.paint("fl", (.55, .57, .60), .4, .6), rot=(-math.pi / 2, 0, 0))
        w.box((4.55, q + 3, .38), (.2, .2, .35), w.paint("fl", (.55, .57, .60), .4, .6))
    r = np.random.default_rng(2)
    wt = w.light("run", (.45, .85, 1.), 2.6)
    dt = [w.ball((4.55, 0, 1.33), .09, wt, scale=(.7, 3.6, .5)) for _ in range(44)]

    def go(t):
        b.location = w.v((2.3, 7 + 8.5 * t, 0))
        b.rotation_euler.z = 0
        for i, o in enumerate(c):
            o.location = w.v((-2.4, 60 + i * 26 - 13 * t, 0))
            o.rotation_euler.z = math.pi
        for i, o in enumerate(dt):
            o.location = w.v((4.55, (i * 5.5 + 16 * t) % 242 - 8, 1.27))
    w.every(go)
    w.camera(0, dur, ((-1.0, -6.5, 2.5), (1.2, 14, 2.1)), ((-.4, 14, 2.7), (1.5, 44, 1.9)), lens=22, ease=.9)
    return w
