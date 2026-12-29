"""평생 걸은 길 — 들길을 걷는 뒷모습, 서울에서 부산, 적도, 그리고 지구를 두 바퀴 감는 노란 줄."""
PLACES = [("place", "korea", 36.9, 128.3, 8, 3, 2)]
SEOUL, BUSAN = (37.55, 126.99), (35.12, 129.04)


def cuts(T):
    a, b, c = T.L(2) - .1, T.L(3) - .1, T.L(6) - .15
    return [("road", 0, a), ("map", a, b), ("globe", b, c), ("home", c, T.end)]


def labels(T):
    return [("서울", "서울", T.L(2) + .2, T.L(3) - .1), ("부산", "부산", T.L(2) + 1.8, T.L(3) - .1), ("적도", "적도", T.L(3) + 1.6, T.L(4) - .1), ("<b>한 바퀴</b>", "집", T.L(4) + 2.4, T.L(5) - .1), ("<b>두 바퀴</b>", "집", T.L(5) + 1., T.L(6) - .1)]


def _walker(w, kid=False, season="spring", speed=1.15, start=4.):
    """들길을 걷는 사람과 뒤에 남는 노란 길."""
    import math
    import props as Q
    z, bend = Q.field_road(w, season=season)
    if kid:
        g, st = Q.person(w, (0, 0, 0), (.13, .17, .26), seed=4)
        g.scale = (.74,) * 3
        Q.satchel(w, g)
    else:
        g, st = Q.person(w, (0, 0, 0), (.50, .47, .40), hat=(.34, .28, .18), seed=2)
    P = [(float(bend(y)), y, z(float(bend(y)), y) + .035) for y in [-20 + i * .4 for i in range(420)]]
    ln = w.line(P, .055, w.light("trail", (1, .74, .05), 2.6))
    tot = 419 * .4

    def go(t):
        y = start + speed * t
        x = float(bend(y))
        g.location = w.v((x, y, z(x, y) + .02 + .02 * abs(math.sin(t * 5))))
        g.rotation_euler.z = -math.atan2(float(bend(y + .5)) - x, .5)
        st(t * 5 * speed / (.8 if kid else 1.15) * (1.15 if kid else 1), .46)
        w.draw(ln, (y + 20) / tot)
    w.every(go)
    return bend, z, start


def shot_road(T, t0, dur):
    from kit import World
    w = World(36.5, 127.5, "day", haze=34, clouds=.5, sun=(128, 34))
    b, z, s = _walker(w)
    w.camera(0, dur, ((b(-3) + 1.6, -2.6, 1.55), (b(12) - .2, 14, 1.9)), ((b(1) + 2.6, 1.2, 3.1), (b(24), 28, 1.7)), lens=27)
    return w


def shot_home(T, t0, dur):
    """어르신 뒷모습 · 마지막 줄에서는 책보 멘 아이."""
    from kit import World
    w = World(36.5, 127.5, "day", haze=34, clouds=.5, sun=(238, 26), seed=9)
    k = T.L(7) - t0 - .1
    b, z, s = _walker(w, False, "fall", .8, 8)
    import math
    import props as Q
    g, st = Q.person(w, (0, 0, 0), (.13, .17, .26), seed=4)
    g.scale = (.72,) * 3
    Q.satchel(w, g)

    def go(t):                                                     # 옛날의 그 아이가 앞서 걸어간다
        y = 11.5 + 1.25 * (t - k)
        x = float(b(y)) - .95
        g.location = w.v((x, y, z(x, y) + .02 + .03 * abs(math.sin(t * 7))))
        g.rotation_euler.z = -math.atan2(float(b(y + .5)) - float(b(y)), .5)
        st(t * 7, .5)
        g.hide_render = t < k
        for q in g.children_recursive:
            q.hide_render = t < k
    w.every(go)
    w.camera(0, k, ((b(1) + 2.3, 1.4, 2.2), (b(14), 17, 1.75)), ((b(3) + 2.0, 3.2, 1.9), (b(16), 19, 1.75)), lens=27)
    w.camera(k, dur, ((b(3) - 2.6, 3.4, 1.35), (b(16) - .4, 19, 1.55)), ((b(4) - 2.9, 5.0, 1.45), (b(20) - .4, 24, 1.6)), lens=27)
    return w


def shot_map(T, t0, dur):
    import numpy as np
    from kit import World, bezier, ramp
    w = World(36.9, 128.3, "day", unit=.0002, haze=3200, clouds=0, sun=(140, 34))
    w.ambient.default_value = .75
    g = w.country("korea")
    a, b = w.spot(g, *SEOUL, 0), w.spot(g, *BUSAN, 0)
    Q = [SEOUL, (37.27, 127.01), (36.80, 127.15), (36.35, 127.40), (36.11, 128.11), (35.87, 128.60), (35.50, 128.75), BUSAN]
    q = np.array([w.xy(*p) for p in Q])
    s = np.linspace(0, len(q) - 1, 120)
    pts = [(x, y, w.up(g, x, y, 5200)) for x, y in zip(np.interp(s, range(len(q)), q[:, 0]), np.interp(s, range(len(q)), q[:, 1]))]
    zz = np.convolve(np.pad([p[2] for p in pts], 6, "edge"), np.ones(13) / 13, "valid")
    ln = w.line([(p[0], p[1], z) for p, z in zip(pts, zz)], 2900, w.light("way", (1, .74, .05), 3.4))
    w.every(lambda t: w.draw(ln, ramp(t, .2, 2.4)))
    w.pin("서울", (a[0], a[1], a[2] + 9000))
    w.pin("부산", (b[0], b[1], b[2] + 9000))
    m = (np.array(a) + np.array(b)) / 2
    w.camera(0, dur, ((m[0] + 1e4, m[1] - 2.2e5, 5.2e5), (m[0], m[1] - 6.0e4, 0)), ((m[0] + 1e4, m[1] - 2.0e5, 4.8e5), (m[0], m[1] - 6.6e4, 0)), lens=33)
    return w


def shot_globe(T, t0, dur):
    """우리나라에서 떠난 노란 줄이 적도를 넘고, 지구를 돌아 집으로 온다."""
    import math
    import numpy as np
    from kit import World, mix, ramp, smooth
    import props as Q
    w = World(0, 0, "space", unit=1e-6, clouds=0, sun=(0, 0))
    R = 6371000.
    e = Q.globe(w)
    L4, L5 = T.L(4) - t0, T.L(5) - t0
    # 서울에서 남남동으로 떠나 지구를 한 바퀴 도는 큰 동그라미
    a = np.array(Q.globe_at(*SEOUL, 1.))
    az = math.radians(165)
    n_ = np.array([-math.sin(math.radians(SEOUL[0])) * math.cos(math.radians(SEOUL[1])), -math.sin(math.radians(SEOUL[0])) * math.sin(math.radians(SEOUL[1])), math.cos(math.radians(SEOUL[0]))])
    e_ = np.array([-math.sin(math.radians(SEOUL[1])), math.cos(math.radians(SEOUL[1])), 0])
    d = n_ * math.cos(az) + e_ * math.sin(az)
    n2 = np.cross(a, d)
    at = lambda u, r=1.: (a * math.cos(u) + d * math.sin(u)) * R * r
    N = 720
    pts = [tuple(at(2 * math.pi * i / N, 1.012) + n2 * 0) for i in range(N + 1)]
    pts2 = [tuple((at(2 * math.pi * i / N, 1.012) + n2 * R * .030 * min(1, i / 60) * 1.) ) for i in range(N + 1)]
    m1, m2 = w.light("way", (1, .74, .05), 3.6), w.light("way2", (1, .42, .06), 3.6)
    l1, l2 = w.line(pts, 52000, m1), w.line(pts2, 52000, m2)
    ring = [tuple(np.array(Q.globe_at(0, x, R, 26000))) for x in range(0, 361, 3)]
    eq = [w.line(ring[i:i + 3], 15000, w.light("eq", (1, 1, 1), .55)) for i in range(0, 118, 4)]
    home = w.ball(tuple(a * R * 1.014), 120000, w.light("home", (1, .97, .88), 4.))
    w.pin("집", tuple(a * R * 1.05))
    ue = 0.
    for i in range(N):                                             # 줄이 적도를 지나는 자리
        if at(2 * math.pi * i / N)[2] < 0:
            ue = 2 * math.pi * i / N
            break
    w.pin("적도", tuple(at(ue, 1.03)))
    one = lambda t: float(np.interp(t, [0, .3, 2.0, L4 + .1, L4 + 2.2], [0, .01, ue / 2 / math.pi * 1.02, ue / 2 / math.pi * 1.35, 1.]))
    two = lambda t: ramp(t, L5 + .05, L5 + 1.0)

    def go(t):
        w.draw(l1, one(t))
        w.draw(l2, two(t))
        k = 1 + .25 * max(0, math.sin((t - L4 - 2.2) * 6)) * (L4 + 2.2 < t < L4 + 3.4)
        home.scale = (k,) * 3
    w.every(go)
    s = np.array([math.cos(math.radians(12)) * math.cos(math.radians(105)), math.cos(math.radians(12)) * math.sin(math.radians(105)), math.sin(math.radians(30))])
    from mathutils import Vector
    w.sun.rotation_euler = Vector(tuple(s)).to_track_quat("Z", "Y").to_euler()

    def eye(la, lo, r):
        return tuple(np.array(Q.globe_at(la, lo, 1.)) * R * r)
    c0, c1 = (eye(26, 128, 2.7), tuple(at(.32, .55))), (eye(12, 128, 3.7), (0, 0, 0))
    w.camera(0, 1.9, c0, (eye(14, 128, 3.4), (0, 0, 0)), lens=33)
    w.camera(1.9, L4, (eye(14, 128, 3.4), (0, 0, 0)), c1, lens=33)
    # 줄을 따라 지구 뒤로 한 바퀴 돌아 제자리로
    K = 24
    A = [(L4 + 2.2 * i / K, 128 + 360 * smooth(i / K)) for i in range(K + 1)]
    for (p, x), (q, y) in zip(A, A[1:]):
        w.camera(p, q, (eye(12 - 10 * math.sin(math.radians(x - 128) / 2), x, 3.7), (0, 0, 0)), (eye(12 - 10 * math.sin(math.radians(y - 128) / 2), y, 3.7), (0, 0, 0)), lens=33, ease=0)
    w.camera(L4 + 2.2, dur, (eye(12, 128, 3.7), (0, 0, 0)), (eye(16, 128, 3.3), (0, 0, 0)), lens=33)
    return w
