"""통금이 풀린 밤 — 불 켜진 종로, 꺼지는 종로, 못 내린 비행기, 천천히 걷는 사람들."""
PLACES = [("place", "jongno", 37.5700, 126.9835, 14, 1, 2), ("place", "jongno_f", 37.5700, 126.9835, 11, 1, 2), ("town", "jongno_b", (126.960, 37.555, 127.010, 37.585)), ("roads", "jongno_r", (126.970, 37.560, 126.998, 37.580))]
YEARS = ("1945년", "1955년", "1965년", "1975년", "1982년")


def cuts(T):
    a, b, c, d, e = T.L(1) - .1, T.L(3) - .1, T.L(4) - .1, T.L(5) - .15, T.L(7) - .15
    return [("on", 0, a), ("off", a, b), ("plane", b, c), ("years", c, d), ("again", d, e), ("walk", e, T.end)]


def labels(T):
    a, b = T.L(4), T.L(5) - .2
    n = (b - a) / len(YEARS)
    return [(f"<b>{y}</b>", "해", a + n * i, a + n * (i + 1) - .06) for i, y in enumerate(YEARS)]


def _street(w, seed=1, lit=.55, people=0, shops=True, long=42):
    """80년대 밤거리(+y 로 뻗은 큰길). 돌려주는 것: 걷는 사람들 [(묶음, 걸음, x, y, 빠르기)]."""
    import math
    import numpy as np
    from kit import noise
    import props as Q
    r = np.random.default_rng(seed)
    w.box((0, 230, -.3), (15, 540, .3), w.paint("road", (.035, .035, .040), .28, bump=(40, .25, .01)))
    pv = w.paint("pave", (.17, .16, .15), .55, bump=(30, .5, .01))
    for s in (-1, 1):
        w.box((s * 11, 230, -.3), (7, 540, .46), pv)
        w.box((s * 7.55, 230, -.3), (.22, 540, .48), w.paint("curb", (.30, .29, .27), .7))
    wt = w.paint("mark", (.55, .55, .50), .5)
    for i in range(34):
        w.box((0, -32 + i * 7.5, .0), (.16, 3.6, .012), w.paint("ymark", (.55, .40, .06), .5))
        for s in (-1, 1):
            w.box((s * 3.7, -30 + i * 7.5, .0), (.13, 2.6, .012), wt)
    wall = [(.30, .19, .13), (.36, .33, .29), (.24, .23, .22), (.42, .37, .29), (.28, .20, .17)]
    glow = [w.light(f"win{i}", c, p) for i, (c, p) in enumerate((((1, .74, .42), 3.4), ((1, .86, .62), 2.6), ((.80, .92, 1.), 2.4)))]
    dark = w.paint("windark", (.025, .03, .04), .1, .3)
    sg = [w.light(f"sign{i}", c, p) for i, (c, p) in enumerate((((.95, .10, .07), 3.), ((.06, .35, .90), 3.2), ((.98, .72, .10), 2.8), ((.05, .60, .28), 2.6), ((.96, .93, .86), 2.6), ((.95, .32, .06), 2.8)))]
    sd = [w.paint(f"signd{i}", c, .6) for i, c in enumerate(((.16, .03, .03), (.02, .06, .14), (.16, .12, .03), (.02, .10, .05), (.16, .16, .15), (.16, .06, .02)))]
    shut = w.paint("shutter", (.22, .24, .25), .5, .4, bump=(20, .8, .02))
    for s in (-1, 1):
        y = -30.
        while y < long * 11:
            wd, fl = r.uniform(7, 13), int(r.integers(2, 5))
            h = 3.6 + (fl - 1) * 3.1
            x = s * (14.6 + 5)
            w.box((x, y + wd / 2, 0), (10, wd - .15, h), w.paint(f"wall{int(r.integers(5))}", wall[int(r.integers(5))], .9, bump=(60, .5, .02)))
            w.box((x, y + wd / 2, h), (10.3, wd, .35), w.paint("cap", (.20, .19, .18), .9))
            fx = s * 14.6
            on = shops and r.random() < lit + .3
            w.box((fx - s * .02, y + wd / 2, .25), (.10, wd - 1.4, 2.35), glow[int(r.integers(3))] if on else shut)
            if on:
                for q in np.arange(y + 1.2, y + wd - .6, 1.5):
                    w.box((fx - s * .08, q, .25), (.10, .09, 2.35), w.paint("frame", (.06, .05, .05), .6))
                for q in range(6):                                  # 진열대에 놓인 것들
                    w.box((fx - s * .10, r.uniform(y + 1, y + wd - 1), .25), (.12, r.uniform(.2, .6), r.uniform(.4, 1.2)), w.paint("goods", (.05, .04, .04), .8))
            k = int(r.integers(6))
            w.box((fx - s * .25, y + wd / 2, 2.75), (.35, wd - .9, .85), sg[k] if on else sd[k])
            if r.random() < .7:                                   # 튀어나온 세로 간판
                k = int(r.integers(6))
                w.box((fx - s * 1.0, y + r.uniform(1, wd - 1), 3.9), (1.0, .22, min(3.2, h - 4.2 + 1.2)), sg[k] if on and r.random() < .75 else sd[k])
            for f in range(1, fl):
                for q in np.arange(y + 1.1, y + wd - 1., 2.1):
                    w.box((fx - s * .03, q + .1, .65 + f * 3.1 + .6), (.10, 1.5, 1.5), glow[int(r.integers(3))] if r.random() < lit * .8 else dark)
                    w.box((fx - s * .08, q + .1, .65 + f * 3.1 + .6), (.10, .07, 1.5), w.paint("frame", (.06, .05, .05), .6))
            y += wd
    gate = w.paint("gate", (.16, .12, .09), .8)                  # 길 끝의 옛 문과 산
    w.box((0, 492, 0), (34, 12, 9), w.paint("gstone", (.30, .28, .25), .9))
    for zz, wd in ((9, 33), (15, 27)):
        w.box((0, 492, zz), (wd - 5, 9, 4.6), gate)
        o = w.tube((0, 492, zz + 4.2), wd * .74, 3.2, w.paint("groof", (.09, .10, .11), .7), wd * .52, sides=4)
        o.rotation_euler.z, o.scale = math.pi / 4, (1, .42, 1)
    ax = np.linspace(-1500, 1500, 200)
    e = 130 + 120 * np.exp(-((ax - 160) / 420) ** 2) + noise((200,), 9, 4) * 26
    w.mesh("mt", np.concatenate([np.stack([ax, ax * 0 + 1300, ax * 0 - 5], -1), np.stack([ax, ax * 0 + 1500, e], -1)]) * w.M, [(i, i + 1, i + 201, i + 200) for i in range(199)], w.paint("mtn", (.05, .06, .08), 1.))
    for i in range(24):
        for s in (-1, 1):
            Q.lamp_post(w, (s * 8.3, -18 + i * 19 + (4 if s > 0 else 0), .16), 6.6, 90, -s)
    out = []
    C = [(.10, .12, .20), (.24, .15, .08), (.12, .12, .12), (.32, .08, .08), (.36, .30, .20), (.08, .16, .14), (.45, .42, .38), (.16, .10, .20)]
    for i in range(people):
        s = -1 if i % 2 else 1
        away = r.random() < .62
        x, y0 = s * r.uniform(8.9, 13.0), r.uniform(-6, 70)
        g, st = Q.person(w, (x, y0, .16), C[i % 8], hat=[None, None, (.08, .07, .06), (.30, .27, .22)][i % 4], bag=[None, (.10, .06, .04)][i % 5 == 2], seed=i, turn=0 if away else math.pi)
        out.append((g, st, x, y0, (1 if away else -1) * r.uniform(.62, .95), r.uniform(0, 6)))
    return out


def _walk(w, P):
    def go(t):
        for g, st, x, y, v, f in P:
            g.location = w.v((x, y + v * t, .16 + .02 * abs(__import__("math").sin(t * 4.2 + f))))
            st(t * 4.2 + f)
    w.every(go)


def _night(w, sun=.35):
    w.sun.data.energy *= sun


def shot_on(T, t0, dur):
    """밤 열두 시인데 환한 큰길."""
    from kit import World
    import props as Q
    w = World(37.57, 126.9835, "night", haze=9, clouds=.3, sun=(200, 40), seed=3)
    P = _street(w, 1, .62, 26)
    _walk(w, P)
    cars = [(Q.city_car(w, color=c), x, y, v) for c, x, y, v in (((.70, .50, .07), 2.0, 14, 5.), ((.10, .22, .12), 5.4, 34, 4.), ((.45, .44, .42), -2., 52, -5.), ((.70, .50, .07), -5.4, 78, -4.4))]
    b = Q.bus(w, color=(.12, .34, .55), lit=True)
    b.scale = (.62,) * 3

    def go(t):
        for g, x, y, v in cars:
            w.move(g, (x, y + v * t, 0), (x, y + v * t + v, 0))
        w.move(b, (-5.3, 34 - 4 * t, 0), (-5.3, 30 - 4 * t, 0))
    w.every(go)
    w.camera(0, dur, ((-1.5, -12, 8.2), (.3, 22, 3.6)), ((-1.0, -6, 5.4), (.3, 24, 4.2)), lens=25)
    return w


def shot_off(T, t0, dur):
    """그 전날까지 — 같은 길, 불이 꺼지고 아무도 없다."""
    from kit import World, ramp
    import math
    import props as Q
    w = World(37.57, 126.9835, "night", haze=9, clouds=.3, sun=(200, 40), seed=3)
    P = _street(w, 1, .62, 5)
    L2 = T.L(2) - t0
    base = {k: v.default_value for k, v in w.vals.items() if k.startswith(("win", "sign", "postlight"))}

    def go(t):
        for i, (k, b) in enumerate(sorted(base.items())):
            at = L2 - .5 + .16 * (i % 9)
            on = 1. if t < at else (.3 if (t - at) % .12 < .05 and t < at + .25 else 0.)
            w.vals[k].default_value = b * max(on, .10 if k.startswith("postlight") else 0.)
        for j, (g, st, x, y, v, f) in enumerate(P):                   # 뛰어가는 사람들
            a = 3.6 + .4 * j
            g.location = w.v((x, 2 + 5 * j + a * t, .16 + .06 * abs(math.sin(t * 9 + f))))
            g.rotation_euler = (-.14, 0, 0)
            st(t * 9 + f, .8)
            g.scale = (1 if 2 + 5 * j + a * t < 58 else 0,) * 3
    w.every(go)
    w.lamp(195, 42, .75, (.50, .62, 1.))
    w.camera(0, dur, ((-1.5, -12, 8.2), (.3, 22, 3.6)), ((-1.0, -3, 4.2), (.3, 26, 4.4)), lens=25)
    return w


def shot_plane(T, t0, dur):
    """구름 위에서 머리를 돌리는 비행기."""
    import math
    import numpy as np
    from kit import World, noise, ramp
    import props as Q
    w = World(37.57, 126.9835, "night", haze=70, clouds=0, sun=(40, 26), seed=5)
    n = 420                                                     # 달빛 받은 구름 바다
    x, y = np.meshgrid(np.linspace(-1500, 1500, n), np.linspace(-400, 4200, n))
    z = noise((n, n), 44, 5) * 38 + noise((n, n), 17, 3) * 24 + noise((n, n), 7, 4) * 9 + noise((n, n), 3, 6) * 2.4
    i = np.arange(n * n).reshape(n, n)
    w.mesh("cloudsea", np.stack([x, y, z - 330], -1).reshape(-1, 3) * w.M, np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4), w.paint("cl", (.62, .68, .80), 1.))
    w.lamp(300, 24, 2.0, (.66, .78, 1.))
    w.lamp(195, 34, 1.7, (.78, .86, 1.))
    w.ball((1500, 5200, 1700), 120, w.light("moon", (.95, .95, .86), 3.))
    g = Q.plane(w)

    def go(t):
        k = ramp(t, .5, dur + .8)
        a = math.radians(-8 - 80 * k)                            # 오른쪽(일본 쪽)으로 크게 돈다
        R = 62
        g.location = w.v((-22 + R * (1 - math.cos(-a)), 62 + R * math.sin(-a) * .8, 2 + 7 * k))
        g.rotation_euler = (.02, .16 + .42 * math.sin(math.pi * min(1, .1 + k * .8)), a)
    w.every(go)
    w.camera(0, dur, ((-26, -38, 24), (-6, 78, 0)), ((-6, -30, 26), (10, 92, 4)), lens=25)
    return w


def shot_years(T, t0, dur):
    """서른여섯 해 동안 밤마다 꺼지던 서울 — 하늘에서."""
    import math
    from kit import World, ramp
    w = World(37.5700, 126.9835, "night", haze=70, clouds=.4, sun=(200, 38), seed=3)
    n, f = w.town("jongno", "jongno_f", sea=None)
    w.streets(n, "jongno_r", wide={"motorway": 20, "trunk": 22, "primary": 20, "secondary": 13, "tertiary": 8})
    w.buildings(n, "jongno_b", old=True, lit=.30)
    ks = [k for k in w.vals if k.endswith(".lit")]
    base = {k: w.vals[k].default_value for k in ks}
    w.lamp(210, 44, .75, (.52, .64, 1.))
    N = len(YEARS)

    def go(t):
        q = (t / dur * N) % 1
        on = 1 - ramp(q, .34, .50)
        for k in ks:
            w.vals[k].default_value = base[k] * on * .38
    w.every(go)
    x, y = w.xy(37.5702, 126.9835)
    w.pin("해", (x, y + 60, 90))
    w.camera(0, dur, ((x - 60, y - 760, 430), (x, y + 150, 20)), ((x - 20, y - 640, 360), (x, y + 150, 20)), lens=27)
    return w


def shot_again(T, t0, dur):
    from kit import World
    import props as Q
    w = World(37.57, 126.9835, "night", haze=9, clouds=.3, sun=(200, 40), seed=3)
    P = _street(w, 5, .66, 30)
    _walk(w, P)
    cars = [(Q.city_car(w, color=c), x, y, v) for c, x, y, v in (((.70, .50, .07), 2.0, 26, 3.), ((.45, .44, .42), -2., 64, -3.))]
    w.every(lambda t: [w.move(g, (x, y + v * t, 0), (x, y + v * t + v, 0)) for g, x, y, v in cars])
    w.camera(0, dur, ((5.4, -14, 2.7), (3.6, 20, 3.1)), ((5.9, -5, 2.4), (3.8, 28, 3.3)), lens=25)
    return w


def shot_walk(T, t0, dur):
    """가로등 밑을 천천히 걷는 뒷모습."""
    from kit import World
    import props as Q
    w = World(37.57, 126.9835, "night", haze=9, clouds=.3, sun=(200, 40), seed=3)
    P = [q for q in _street(w, 9, .6, 12) if abs(q[3] - 6) > 6 or q[2] < 0]
    for i, (x, y, c, h) in enumerate(((10.3, 3.2, (.26, .16, .09), (.10, .09, .08)), (11.1, 3.5, (.42, .12, .12), None), (12.6, 9.5, (.10, .13, .22), None))):
        g, st = Q.person(w, (x, y, .16), c, hat=h, seed=20 + i)
        P.append((g, st, x, y, .62, i * .4))
    _walk(w, P)
    w.camera(0, dur, ((9.7, -3.2, 1.9), (10.9, 12, 1.9)), ((9.4, -1.9, 2.3), (10.7, 14, 2.4)), lens=26)
    return w
