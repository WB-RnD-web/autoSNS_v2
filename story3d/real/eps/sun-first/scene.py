"""새해 첫 해 — 호미곶 새벽 바다, 그리고 한 장의 지도 위로 햇빛이 번져 온다."""
PLACES = [("place", "homi", 36.0765, 129.567, 14, 2, 2), ("place", "dokdo", 37.2415, 131.8665, 14, 1, 2), ("place", "homi_f", 36.0765, 129.567, 11, 1, 2), ("place", "korea", 36.9, 128.3, 8, 3, 2)]
AT = {"독도": (37.2426, 131.8650), "간절곶": (35.3595, 129.3606), "호미곶": (36.0777, 129.5686), "정동진": (37.6910, 129.0340)}
AZ = 118.                                              # 새해 첫 해가 나오는 쪽(동남쪽)


def cuts(T):
    a, b = T.L(2) - .1, T.L(3) - .1
    c = T.L(6) - .1
    return [("beach", 0, a), ("dokdo", a, b), ("map", b, c), ("rise", c, T.end)]


def labels(T):
    e = T.end
    return [("독도 <b>7:26</b>", "독도", T.L(2) + .3, T.L(3) - .1), ("간절곶 <b>7:31</b>", "간절곶", T.L(3) + 1.2, T.L(5) - .1), ("호미곶 <b>7:32</b>", "호미곶", T.L(4) + .2, T.L(5) - .1),
            ("호미곶", "호미곶", T.L(5), e), ("간절곶", "간절곶", T.L(5), e)]


def shot_beach(T, t0, dur):
    from kit import World, ramp
    import props as Q
    w = World(36.0765, 129.567, "dawn", haze=150, clouds=.45, sun=(AZ, 3), seed=3)
    n, f = w.town("homi", "homi_f", sea=0., season="winter")
    w.water(.4, "sea", wave=1.3)
    x, y = w.xy(36.0777, 129.5686)
    Q.lighthouse(w, (x, y, n.z(x, y)), 26)
    s, at = Q.sun_ball(w, AZ, -1, 40000, 2.3, (1, .50, .13), 6.5)

    def go(t):
        el = -1.6 + 4.4 * ramp(t, -.6, dur + .6)
        at(AZ, el)
        w.aim_sun(AZ, max(1.5, el + 1.5))
        w.sun.data.energy = .4 + 3. * ramp(t, .3, dur)
    w.sun.data.color = (1, .46, .16)
    w.every(go)
    w.camera(0, dur, ((x - 330, y + 230, 52), (x + 900, y - 420, 40)), ((x - 235, y + 165, 44), (x + 900, y - 420, 66)), lens=30)
    return w


def shot_dokdo(T, t0, dur):
    import numpy as np
    from kit import World, ramp
    import props as Q
    w = World(37.2415, 131.8665, "dawn", haze=60, clouds=.5, sun=(AZ, 6), seed=5)
    G, lh, top = Q.dokdo(w)
    w.water(0, "sea", wave=1.4)
    Q.lighthouse(w, lh, 14)
    w.pin("독도", (top[0], top[1], 176))
    w.sun.data.color = (1, .62, .30)

    def go(t):                                                    # 첫 햇살이 오른쪽(동쪽)에서 바위를 물들인다
        w.aim_sun(AZ, 3 + 7 * ramp(t, 0, dur))
        w.sun.data.energy = 1. + 6. * ramp(t, 0, 1.6)
    w.every(go)
    c = (np.array(lh[:2]) + np.array(top[:2])) / 2
    f, q = np.array([-.10, .995]), np.array([.995, .10])          # 남쪽에서 북쪽을 본다. 서도가 왼쪽, 동도가 오른쪽
    a, b = c - f * 1080 - q * 40, c - f * 900 + q * 30
    e = c + f * 300
    w.camera(0, dur, ((*a, 120), (*e, 34)), ((*b, 84), (*e, 34)), lens=30)
    return w


def shot_map(T, t0, dur):
    import numpy as np
    from kit import World, mix, ramp
    w = World(36.9, 128.3, "day", unit=.0002, haze=3200, clouds=0, sun=(AZ, 24))
    w.sun.data.color, w.sun.data.energy, w.sun.data.angle = (1, .76, .46), 7.5, .10
    w.ambient.default_value = 1.05
    g = w.country("korea")
    P = {k: w.spot(g, *v, 1500) for k, v in AT.items()}
    from math import cos, radians, sin
    d = np.array([sin(radians(AZ)), cos(radians(AZ))])
    far = {k: float(np.dot(d, p[:2])) for k, p in P.items()}      # 해 쪽으로 얼마나 나가 있나
    top = max(far.values())
    move = w.shade(AZ)
    L = lambda i: T.L(i) - t0
    glow = w.light("ray", (1., .62, .12), 7)
    x0, y0 = P["간절곶"][0], P["간절곶"][1]                        # 간절곶에서 북쪽으로 곧게 그은 줄 — 호미곶은 그 오른쪽으로 나가 있다
    pole = w.box((0, 0, 0), (1500, 1., 1200), w.light("ray", (1., .62, .12), 7))
    pole.visible_shadow = False

    def edge(t):                                                 # 햇빛 끝이 어디까지 왔나(미터, 해 쪽에서부터)
        pts = [(-1, top - far["간절곶"] - 5e4), (L(3), top - far["간절곶"] - 34e3), (L(3) + 1.6, top - far["간절곶"] + 5e3), (L(4), top - far["호미곶"] - 5e3), (L(4) + .9, top - far["호미곶"] + 12e3), (L(5) - .2, top - far["정동진"] + 9e4), (L(5) + 1.5, 9e5)]
        return float(np.interp(t, [p[0] for p in pts], [p[1] for p in pts]))

    def go(t):
        move(edge(t) - top, 24)                                    # 해 쪽 끝(top)에서 걷힌 만큼
        w.sun.data.energy = 7.5
        w.ambient.default_value = mix(1.05, .85, ramp(t, L(5), L(5) + 1.5))
        k = ramp(t, L(5) + 1.2, L(5) + 2.6)
        pole.hide_render = k <= 0
        pole.scale = (1, max(1., 1.35e5 * k), 1)
        pole.location = w.v((x0, y0 + 1.35e5 * k / 2, 6000))
    w.every(go)
    c = np.mean([P["간절곶"], P["호미곶"]], 0)
    A = ((c[0] + 9e4, c[1] - 1.5e5, 3.7e5), (c[0] + 5e4, c[1] + 2e4, 0))      # 바다 쪽에서 땅으로 미끄러져 들어온다
    B = ((c[0] - 1e4, c[1] - 1.7e5, 3.9e5), (c[0] - 2.4e4, c[1] + 1.2e4, 0))
    C = ((c[0] - 2e3, c[1] - 7.5e4, 2.15e5), (c[0] - 2e3, c[1] - 4e3, 0))
    w.camera(0, L(3) + 1.3, A, B, lens=33, ease=1)
    w.camera(L(3) + 1.3, L(5), B, ((B[0][0], B[0][1] + 1.5e4, 3.7e5), B[1]), lens=33)
    w.camera(L(5), dur, ((B[0][0], B[0][1] + 1.5e4, 3.7e5), B[1]), C, lens=33)
    for k, p in P.items():
        if k == "독도":
            continue
        w.pin(k, (p[0], p[1], p[2] + 3000))
    return w


def shot_rise(T, t0, dur):
    """땅 쪽에서 바다를 본다. 해는 남동쪽에서 올라오고, 햇빛은 간절곶부터 닿는다."""
    import numpy as np
    from math import cos, radians, sin
    from kit import World, ramp
    import props as Q
    w = World(36.9, 128.3, "dawn", unit=.0002, haze=900, clouds=.25, sun=(AZ, 15))
    g = w.country("korea")
    P = {k: w.spot(g, *AT[k], 1500) for k in ("간절곶", "호미곶")}
    d = np.array([sin(radians(AZ)), cos(radians(AZ))])
    far = {k: float(np.dot(d, p[:2])) for k, p in P.items()}
    top = far["간절곶"]
    L = lambda i: T.L(i) - t0
    move = w.shade(AZ)
    ball, at = Q.sun_ball(w, AZ, -1, 3e6, 2.2, (1, .50, .13), 6.5)

    def go(t):
        at(AZ, -3.2 + 5.6 * ramp(t, 0, dur))
        e = np.interp(t, [0, L(7) - .2, L(7) + 1.4, L(7) + 3.0, dur], [top + 9e4, top + 3e4, top - 6e3, far["호미곶"] - 8e3, far["호미곶"] - 7e4])
        move(-e, 15)                                              # e 보다 해 쪽인 땅만 밝다
        w.sun.data.energy = 9.
    w.sun.data.color = (1, .66, .34)
    w.ambient.default_value *= 1.25
    w.every(go)
    c = np.mean([P["간절곶"], P["호미곶"]], 0)
    q = lambda b, h: (c[0] - d[0] * b, c[1] - d[1] * b, h)
    w.camera(0, dur, (q(1.8e5, 1.45e5), q(-4.5e4, 0)), (q(1.5e5, 1.15e5), q(-5.5e4, 0)), lens=25)
    for k, p in P.items():
        w.pin(k, (p[0], p[1], p[2] + 3000))
    return w
