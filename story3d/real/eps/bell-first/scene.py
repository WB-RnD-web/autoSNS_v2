"""보신각 종소리 — 종 앞 백 미터와 부산 안방, 그리고 느릿한 휴대폰."""
PLACES = [("place", "jongno", 37.5700, 126.9835, 14, 1, 2), ("place", "jongno_f", 37.5700, 126.9835, 11, 1, 2), ("town", "jongno_b", (126.960, 37.555, 127.010, 37.585)), ("place", "korea", 36.9, 128.3, 8, 3, 2), ("roads", "jongno_r", (126.970, 37.560, 126.998, 37.580))]
BELL = (37.56985, 126.98365)


def cuts(T):
    a, b, c, d, e = T.L(1) - .1, T.L(2) - .1, T.L(4) - .1, T.L(5) - .1, T.L(7) - .15
    return [("bell", 0, a), ("front", a, b), ("room", b, c), ("race", c, d), ("map", d, e), ("late", e, T.end)]


def labels(T):
    return [("100미터 앞", "앞", T.L(1) + .4, T.L(2) - .2), ("100미터 앞", "앞", T.L(4) + .3, T.L(5) - .1), ("서울", "서울", T.L(5) + .1, T.L(6)), ("<b>부산</b>", "부산", T.L(5) + 1.2, T.L(7) - .2)]


def shot_bell(T, t0, dur):
    import math
    from kit import World, ramp
    import props as Q
    w = World(*BELL, "night", haze=40, clouds=.4, sun=(210, 40), seed=3)
    w.box((0, 0, -.5), (160, 160, .5), w.paint("yard", (.24, .22, .20), .5, bump=(40, .5, .01)))
    g, b = Q.pavilion(w, bays=2)
    bl = Q.bell(w, (0, 0, b + .55), 3.5)
    lg = w.group((0, 0, 0), "log")                                # 종 치는 나무
    wd = w.paint("log", (.36, .22, .11), .7, bump=(20, .5, .01))
    w.tube((0, 0, 0), .20, 3.0, wd, parent=lg, rot=(0, math.pi / 2, 0), sides=28)
    w.tube((-.04, 0, 0), .215, .16, w.paint("cap", (.10, .07, .05), .6), parent=lg, rot=(0, math.pi / 2, 0), sides=28)
    ch = w.paint("rope", (.55, .46, .30), .9)
    for x in (.7, 2.4):
        w.line([(x, 0, 0), (x + .02, 0, 3.0)], .025, ch).parent = lg
    lg.scale = (.92,) * 3
    warm = w.light("spot", (1, .70, .40), 120)
    for x, y in ((-3.9, -5.2), (3.9, -5.2), (-3.9, 5.2), (3.9, 5.2)):
        w.ball((x, y, .75), .16, warm)
    for x in (-3.2, 0, 3.2):                                      # 처마 밑 등
        w.ball((x, -3.7, b + 4.75), .15, w.light("up", (1, .76, .48), 95))
    w.ball((-6.5, -13, 7), .5, w.light("key", (1, .80, .58), 95)).visible_camera = False
    rg = [w.ring((0, 0, b + 1.9), 1, .012, w.light(f"wave{i}", (1, .80, .36), 0., .5)) for i in range(5)]
    hit = .15

    def go(t):
        q = t - hit
        x = 1.22 + (0 if q < 0 else 1.15 * (1 - math.exp(-q * 2.2)) * (.9 + .1 * math.cos(q * 2)))
        if q < 0:
            x = 1.22 + 6 * -q
        lg.location = w.v((x, 0, b + 1.62 + .06 * (x - 1.2) ** 2))
        bl.rotation_euler.y = .012 * math.exp(-max(0, q) * .5) * math.sin(max(0, q) * 9)
        for i, o in enumerate(rg):
            k = (q - i * .55) / 2.6
            on = 0 < k < 1
            o.hide_render = not on
            if on:
                o.scale = ((1.2 + 9.5 * k) * w.M,) * 2 + (1,)
                w.vals[f"wave{i}"].default_value = 3.2 * (1 - k) ** 1.5
    w.every(go)
    w.camera(0, dur, ((-2.4, -10.2, 2.2), (.35, 0, 3.75)), ((-1.6, -8.2, 2.4), (.35, 0, 3.5)), lens=25)
    return w


def _town(T, t0, dur):
    from kit import World
    import props as Q
    w = World(37.5700, 126.9835, "night", haze=70, clouds=.4, sun=(200, 38), seed=3)
    x, y = w.xy(*BELL)
    n, f = w.town("jongno", "jongno_f", sea=None)
    w.streets(n, "jongno_r", lit=.7)
    w.buildings(n, "jongno_b", lit=.24, only=lambda nm, c, h: (c[0] - x) ** 2 + (c[1] - y) ** 2 > 22 ** 2)
    for k in w.vals:
        if k.endswith(".lit"):
            w.vals[k].default_value *= .22
    w.lamp(210, 44, 1.2, (.52, .64, 1.))
    z = n.z(x, y)
    g, b = Q.pavilion(w, (x, y, z))
    g.scale = (1.5,) * 3
    o = w.ball((x, y, z + 6), 2.2, w.light("in", (1, .66, .30), 26))
    return w, n, x, y, z


def shot_front(T, t0, dur):
    from kit import ramp
    w, n, x, y, z = _town(T, t0, dur)
    p = (x - 62, y - 78)
    m = w.ball((p[0], p[1], z + 5), 3.2, w.light("dot", (1, .80, .10), 7))
    w.pin("앞", (p[0], p[1], z + 11))
    w.camera(0, dur, ((x - 150, y - 260, z + 190), (x - 18, y - 10, z + 6)), ((x - 128, y - 215, z + 150), (x - 20, y - 14, z + 6)), lens=27)
    return w


def shot_race(T, t0, dur):
    """소리 물결이 백 미터를 천천히(느리게 돌려서) 건너간다."""
    from kit import ramp
    w, n, x, y, z = _town(T, t0, dur)
    p = (x - 62, y - 78)
    m = w.ball((p[0], p[1], z + 5), 3.2, w.light("dot", (1, .80, .10), 7))
    w.pin("앞", (p[0], p[1], z + 11))
    R = [w.ring((x, y, z + 7), 1, .05, w.light(f"wave{i}", (1, .82, .30), 0., .62)) for i in range(4)]

    def go(t):
        for i, o in enumerate(R):
            q = (t - .1 - i * .42) / 2.4                          # 앞물결이 2.5초에 100미터에 닿는다
            on = q > 0
            o.hide_render = not on
            if on:
                r = 100 * q
                o.scale = (r * w.M,) * 2 + (1,)
                w.vals[f"wave{i}"].default_value = (3.4 if i == 0 else 1.6) * max(0, 1 - max(0, r - 100) / 60)
        k = 1 + .5 * max(0, 1 - abs(t - 2.55) / .35)
        m.scale = (k,) * 3
    w.every(go)
    w.camera(0, dur, ((x - 128, y - 215, z + 150), (x - 20, y - 14, z + 6)), ((x - 112, y - 186, z + 126), (x - 24, y - 20, z + 6)), lens=27)
    return w


def _home(sec=True):
    """부산 안방 — 소반 위 라디오, 창밖은 산동네 불빛."""
    import math
    import numpy as np
    from kit import World
    import props as Q
    w = World(35.1, 129.03, "night", unit=.1, haze=400, clouds=.4, sun=(180, 40), seed=4)
    Q.room(w)
    w.ball((.0, -.2, 2.12), .13, w.light("bulb", (1, .82, .60), 62))
    r = np.random.default_rng(3)
    a = np.linspace(-90, 90, 60)
    e = 12 + 10 * np.exp(-((a - 14) / 26) ** 2) + 6 * np.exp(-((a + 40) / 22) ** 2)
    w.mesh("slope", np.concatenate([np.stack([a, a * 0 + 50, a * 0 - 14], -1), np.stack([a, a * 0 + 92, e], -1)]) * w.M, [(i, i + 1, i + 61, i + 60) for i in range(59)], w.paint("slope", (.03, .035, .05), 1.))
    C = [w.light(f"town{i}", c, 9) for i, c in enumerate(((1, .74, .40), (1, .88, .66), (.8, .9, 1.)))]
    for i in range(230):
        x, k = r.uniform(-60, 60), r.uniform(.05, .86)
        h = -14 + (np.interp(x, a, e) + 14) * k
        w.box((x, 50 + 42 * k - .6, h + .4), (r.uniform(.3, .7), .1, r.uniform(.25, .5)), C[int(r.integers(3))])
    Q.low_table(w, (.10, .55, 0), (.95, .56, .29))
    rd = Q.radio(w, (-.02, .62, .29), 1.)
    Q.cushion(w, (-.95, -.05, 0), (.62, .62, .09))
    Q.cushion(w, (1.15, .30, 0), (.62, .62, .09), (.07, .20, .30))
    w.box((-1.30, .95, 0), (1.3, 1.15, .13), w.paint("quilt", (.50, .11, .16), .9, bump=(60, .6, .01)), bevel=.05)      # 이불
    w.box((-1.30, .55, .13), (1.32, .30, .02), w.paint("quilt2", (.80, .76, .62), .9), bevel=.01)
    bw = w.paint("bowl", (.72, .70, .62), .3)
    Q.lathe(w, [(.05, 0), (.10, .01), (.145, .06), (.15, .075), (.135, .07), (.09, .02), (0, .015)], bw, (.42, .46, .29))
    for i, (x, y, z) in enumerate(((-.045, 0, 0), (.045, .02, 0), (0, -.045, 0), (0, .01, .062))):
        w.ball((.42 + x, .46 + y, .29 + .055 + z), .047, w.paint("tang", (.93, .36, .03), .45, bump=(900, .3, .002)), scale=(1, 1, .86))
    return w


def _waves(w, p, name, color, n=4, size=.5):
    import math
    R = []
    for i in range(n):
        o = w.ring(p, .1, .05, w.light(f"{name}{i}", color, 0., .6), sides=90)
        o.rotation_euler.x = math.pi / 2
        o.visible_diffuse = o.visible_glossy = False
        R.append(o)

    def go(t, on=True, every=1.1, life=1.5):
        for i, o in enumerate(R):
            q = ((t - i * every / 2) % (every * n / 2)) / life
            ok = on and t > i * every / 2 and q < 1
            o.hide_render = not ok
            if ok:
                o.scale = ((.07 + size * q) * w.M,) * 2 + (1,)
                w.vals[f"{name}{i}"].default_value = 2.6 * (1 - q) ** 1.4
    return go


def shot_room(T, t0, dur):
    w = _home()
    go = _waves(w, (-.12, .47, .46), "rw", (1, .74, .22))
    w.every(lambda t: go(t - .8))
    w.camera(0, dur, ((-.55, -1.62, 1.28), (.06, .9, .66)), ((-.34, -1.12, 1.02), (.06, .9, .62)), lens=24)
    return w


def shot_late(T, t0, dur):
    """라디오 옆 휴대폰. 라디오가 먼저 울리고 휴대폰은 한참 뒤에 울린다."""
    import math
    import props as Q
    w = _home()
    ph = Q.phone(w, (.34, .33, .36), power=2.2)
    ph.location = w.v((.40, .30, .335))
    ph.rotation_euler = (math.radians(62), 0, math.radians(-8))
    w.box((.40, .345, .29), (.09, .05, .05), w.paint("stand", (.10, .10, .11), .5))
    for o in list(w.sc.objects):                                  # 귤 그릇은 뒤로 물린다
        if o.type == "MESH" and .30 < o.location.x / w.M < .5 and .40 < o.location.y / w.M < .5:
            o.location.x += .0 * w.M
            o.location.y += .16 * w.M
    a = _waves(w, (-.12, .47, .46), "rw", (1, .74, .22))
    b = _waves(w, (.40, .24, .38), "pw", (.35, .70, 1.), size=.34)
    w.every(lambda t: (a(t - .3), b(t - 2.6)))
    w.camera(0, dur, ((.02, -1.05, .92), (.14, .7, .50)), ((.08, -.78, .80), (.16, .7, .47)), lens=26)
    return w


def shot_map(T, t0, dur):
    import math
    import numpy as np
    from kit import World, bezier, ramp
    w = World(36.9, 128.3, "night", unit=.0002, haze=3200, clouds=0, sun=(150, 40))
    w.ambient.default_value = 1.6
    w.lamp(140, 36, 5.5, (.50, .64, 1.))
    g = w.country("korea")
    a, b = w.spot(g, 37.57, 126.98, 3000), w.spot(g, 35.12, 129.04, 3000)
    CT = [(37.57, 126.98, 9), (37.46, 126.70, 6), (37.27, 127.01, 5), (36.35, 127.38, 5), (35.87, 128.60, 6), (35.12, 129.04, 8), (35.54, 129.31, 4), (35.16, 126.85, 5), (35.82, 127.15, 3), (37.88, 127.73, 2), (37.75, 128.90, 2), (36.02, 129.37, 3), (35.23, 128.68, 4), (36.64, 127.49, 3), (34.81, 126.39, 2), (34.76, 127.66, 2), (37.34, 127.92, 2), (36.12, 128.34, 2), (33.50, 126.53, 2)]
    r = np.random.default_rng(2)
    P = []
    for la, lo, k in CT:
        for _ in range(k * 16):
            x, y = w.xy(la, lo)
            d = r.normal(0, 3200 + 900 * k, 2)
            x, y = x + d[0], y + d[1]
            if g.z(x, y) > 1:
                P.append((x, y, w.up(g, x, y, 500)))
    w.dots(np.array(P), 620, w.light("city", (1, .74, .38), 5.))
    arc = bezier(a, b, 9e4)
    ln = w.line(arc, 2600, w.light("radio", (1, .80, .16), 5.))
    A = w.ball(a, 8000, w.light("src", (1, .84, .4), 6))
    B = w.ball(b, 8000, w.light("dst", (1, .84, .4), 6))
    R = [w.ring((b[0], b[1], b[2] + 4000), 1, .10, w.light(f"wv{i}", (1, .80, .25), 0., .6)) for i in range(4)]

    def go(t):
        w.draw(ln, ramp(t, .9, 1.35))
        B.hide_render = t < 1.3
        for i, o in enumerate(R):
            q = ((t - 1.35 - i * .55) % 2.2) / 1.9
            ok = t > 1.35 + i * .55 and q < 1
            o.hide_render = not ok
            if ok:
                o.scale = ((6e3 + 7e4 * q) * w.M,) * 2 + (1,)
                w.vals[f"wv{i}"].default_value = 3 * (1 - q) ** 1.4
    w.every(go)
    w.pin("서울", (a[0], a[1], a[2] + 14000))
    w.pin("부산", (b[0], b[1], b[2] + 14000))
    m = (np.array(a) + np.array(b)) / 2
    w.camera(0, dur, ((m[0] - 4e4, m[1] - 3.3e5, 4.2e5), (m[0], m[1] - 1.0e4, 0)), ((m[0] - 1e4, m[1] - 3.0e5, 3.6e5), (m[0] + 1e4, m[1] - 2.0e4, 0)), lens=33)
    return w
