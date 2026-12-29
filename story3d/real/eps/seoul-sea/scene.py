"""바닷물 65미터 — 서울 아파트 사이를 지나는 고깃배, 물이 차오르는 서울, 대구까지 들어온 바다."""
PLACES = [("place", "namsan", 37.556, 126.988, 14, 2, 2), ("place", "namsan_f", 37.556, 126.988, 11, 1, 2), ("town", "namsan_b", (126.945, 37.530, 127.030, 37.592)), ("place", "south", 36.75, 127.9, 9, 4, 1)]
UP = 65.
TOWER = (37.5512, 126.9882)


def cuts(T):
    return [("boat", 0, T.L(2) - .1), ("rise", T.L(2) - .1, T.L(3) - .1), ("map", T.L(3) - .1, T.L(5) - .1), ("beach", T.L(5) - .1, T.L(6) - .1), ("later", T.L(6) - .1, T.end)]


def labels(T):
    return [("남산", "남산", T.L(1), T.X(1)), ("남산", "탑", T.L(2) + 1, T.X(2)), ("인천", "인천", T.L(3) + .2, T.L(4) - .1), ("김제", "김제", T.L(3) + 1.6, T.L(4) - .1), ("대구", "대구", T.L(4) + 1.4, T.X(4) + .1),
            ("8천 년 뒤", "탑", T.L(6) + .2, T.L(7) - .1), ("천 년 뒤", "탑", T.L(7) + 1.6, T.end)]


def _seoul(sun=(218, 36), haze=130, keep=None):
    from kit import World
    import props as Q
    w = World(37.556, 126.988, "day", haze=haze, clouds=.55, sun=sun)
    n, f = w.town("namsan", "namsan_f", sea=3.)
    w.buildings(n, "namsan_b", only=keep)
    x, y = w.xy(*TOWER)
    w.trees(n, (x - 1150, x + 1150, y - 900, y + 900), step=11, size=6.5)
    z = n.z(x, y)
    Q.ntower(w, (x, y, z))
    w.pin("탑", (x, y, z + 245))
    w.pin("남산", (x, y, z + 245))
    return w, n, (x, y, z)


def shot_boat(T, t0, dur):
    import math
    import numpy as np
    import props as Q
    ox, oy = -1230, -820                                         # 남영동 쪽 물 위에서 남산을 바라본다
    q = np.array([ox, oy]) / math.hypot(ox, oy)

    def keep(nm, c, h):                                          # 카메라 앞은 비우고 아파트를 직접 세운다
        v = np.array([c[0] - K[0] - ox, c[1] - K[1] - oy])
        f, r = -float(v @ q), float(v @ np.array([-q[1], q[0]]))
        return not (-160 < f < 330 and abs(r) < 150)
    from kit import World
    K = [0, 0]
    K[:] = World(37.556, 126.988).xy(*TOWER)
    w, n, (x, y, z) = _seoul(haze=110, keep=keep)
    sea = w.water(UP, "sea", wave=1.2)
    cx, cy = x + ox, y + oy
    print('물 밑 땅', n.z(cx, cy), flush=True)
    d = np.array([x - cx, y - cy]) / math.hypot(x - cx, y - cy)
    s = np.array([d[1], -d[0]])
    face = math.atan2(-d[0], d[1])
    at = lambda f, r: (cx + d[0] * f + s[0] * r, cy + d[1] * f + s[1] * r)
    for f, r, fl, ln, tn in ((46, -27, 24, 5, .30), (105, -46, 22, 6, .12), (78, 37, 20, 4, -.32), (190, 66, 23, 6, -.1), (255, -84, 19, 6, .2)):
        a, b = at(f, r)
        Q.apartment(w, (a, b, UP - 16.4 * 2.8), fl, ln, rot=face + tn)
    b = Q.boat(w, scale=1.15)
    wk = Q.wake(w, 9, 60)

    def go(t):
        f, r = 47 - 1.0 * t, 5.8 - 1.55 * t
        a, q = at(f, r)
        a2, q2 = at(f - 1.0, r - 1.55)
        w.move(b, (a, q, UP + .15 + .12 * math.sin(t * 1.4)), (a2, q2, UP + .15 + .12 * math.sin(t * 1.4)))
        b.rotation_euler.y += .04 * math.sin(t * 1.1)
        wk.location, wk.rotation_euler = w.v((a, q, UP + .1)), (0, 0, b.rotation_euler.z)
    w.every(go)
    p, q = at(0, 0), at(8, .5)
    c, e = at(300, -8), at(300, 6)
    w.camera(0, dur, ((*p, UP + 4.6), (*c, UP + 30)), ((*q, UP + 6.0), (*e, UP + 33)), lens=31)
    return w


def _above(T, t0, dur, lev, cam):
    w, n, (x, y, z) = _seoul(haze=150)
    sea = w.water(3, "sea", wave=.8)
    w.every(lambda t: w.set_water(sea, lev(t)))
    a, b = cam
    w.camera(0, dur, ((x + a[0], y + a[1], a[2]), (x + a[3], y + a[4], a[5])), ((x + b[0], y + b[1], b[2]), (x + b[3], y + b[4], b[5])), lens=27)
    return w


def shot_rise(T, t0, dur):
    from kit import ramp
    return _above(T, t0, dur, lambda t: 3 + (UP - 3) * ramp(t, .5, dur - .7), ((-2350, -1750, 900, -120, 60, 40), (-1950, -1500, 740, -90, 60, 60)))


def shot_later(T, t0, dur):
    from kit import mix, ramp
    k = T.L(7) - t0
    return _above(T, t0, dur, lambda t: mix(UP, 32., ramp(t, k + .3, k + 2.2)), ((-1950, -1300, 700, -90, 60, 60), (-1650, -1200, 560, -70, 60, 70)))


def shot_map(T, t0, dur):
    import numpy as np
    from kit import World, nd, ramp
    L = lambda i: T.L(i) - t0
    w = World(36.2, 127.6, "day", unit=.0002, haze=3200, clouds=0, sun=(228, 36))
    w.ambient.default_value = .8
    X = 60.                                                      # 높이를 이만큼 키워야 65미터가 눈에 보인다(산은 눌러 준다)
    g = w.place("south")
    H = np.where(g.H <= 1, -8., g.H)
    H = nd.gaussian_filter(H, .6)
    Z = np.where(H < 120, H, 120 + (H - 120) ** .80)
    Z = np.where(Z < 0, Z * X, Z * X * .30 + np.minimum(Z, 70) * X * .1)
    lv = lambda m: m * X * .4
    k = 2
    n = Z.shape[0] // k * k
    g.H = Z[:n, :n].reshape(n // k, k, n // k, k).mean((1, 3))
    g.X, g.Y, g.dx, g.dy = g.X[:n].reshape(-1, k).mean(1), g.Y[:n].reshape(-1, k).mean(1), g.dx * k, g.dy * k
    w.terrain(g, "land", exag=1, season="summer", grain=(3, .35, .03), speck=.1)
    sea = w.water(lv(1), "sea", size=6e6, wave=.10)
    w.every(lambda t: w.set_water(sea, lv(1 + 64 * ramp(t, .5, L(4) + 1.9))))
    for nm, la, lo in (("서울", 37.56, 126.99), ("인천", 37.46, 126.66), ("김제", 35.80, 126.80), ("대구", 35.86, 128.52), ("부산", 35.12, 129.04)):
        x, y = w.xy(la, lo)
        w.pin(nm, (x, y, max(0, g.z(x, y)) + 2500))
    A = ((-3.5e4, -1.35e5, 5.0e5), (-5.0e4, 4.2e4, 0))
    B = ((1.0e5, -2.0e5, 3.9e5), (8.4e4, -5.6e4, 0))
    w.camera(0, L(4) - .2, A, ((-3.5e4, -1.52e5, 4.8e5), (-5.0e4, 1.8e4, 0)), lens=46)
    w.camera(L(4) - .2, L(4) + 1.6, ((-3.5e4, -1.52e5, 4.8e5), (-5.0e4, 1.8e4, 0)), B, lens=46, ease=1)
    w.camera(L(4) + 1.6, dur, B, ((1.0e5, -1.8e5, 3.4e5), (8.4e4, -4.8e4, 0)), lens=46)
    return w


def shot_beach(T, t0, dur):
    """아파트 앞이 모래밭이 된 대구."""
    import math
    import numpy as np
    from kit import World, noise
    import props as Q
    w = World(35.86, 128.6, "day", haze=60, clouds=.55, sun=(222, 48))
    n = 220
    x, y = np.meshgrid(np.linspace(-170, 170, n), np.linspace(-90, 420, n))
    z = np.clip((y + 8 * np.sin(x / 38) - 4) * .055, -4, 5.5) + noise((n, n), 3, 3) * .07
    i = np.arange(n * n).reshape(n, n)
    w.mesh("sand", np.stack([x, y, z], -1).reshape(-1, 3) * w.M, np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4), w.paint("sand", (.62, .50, .33), .95, bump=(60, .7, .02)))
    zz = lambda a, b: float(np.clip((b + 8 * math.sin(a / 38) - 4) * .055, -4, 5.5))
    w.water(0, "sea", wave=1.1)
    r = np.random.default_rng(6)
    C = [(.85, .10, .08), (.95, .70, .05), (.05, .35, .70), (.10, .55, .30), (.92, .92, .9)]
    M = [w.paint(f"c{k}", c, .7) for k, c in enumerate(C)]
    pole = w.paint("pole", (.8, .8, .78), .4)
    for k in range(64):                                         # 파라솔 · 돗자리
        a, b = r.uniform(-70, 70), r.uniform(17, 62)
        h = zz(a, b)
        w.tube((a, b, h), .035, 2.3, pole, sides=8)
        for q in range(8):
            t = np.array([q, q + 1]) / 8 * 2 * np.pi
            v = [(a, b, h + 2.65)] + [(a + 1.5 * math.cos(u), b + 1.5 * math.sin(u), h + 2.05) for u in t]
            w.mesh("para", np.array(v) * w.M, [(0, 1, 2)], M[k % 4] if q % 2 else M[4], True)
        w.box((a + .9, b - .5, h + .02), (1.1, 2.0, .05), M[(k + 2) % 5], rot=r.uniform(0, 3))
    tube = []
    from kit import bpy
    for k in range(26):                                         # 물에 뜬 튜브
        a, b = r.uniform(-26, 20), r.uniform(-15, 1)
        bpy.ops.mesh.primitive_torus_add(major_radius=.55 * w.M, minor_radius=.19 * w.M, location=w.v((a, b, .1)))
        o = bpy.context.object
        bpy.ops.object.shade_smooth()
        o.data.materials.append(M[k % 4])
        tube.append((o, a, b, r.uniform(0, 6)))
    for a, b, f, l, t in ((-70, 118, 18, 6, .1), (-14, 128, 23, 5, -.05), (38, 118, 20, 6, .08), (92, 130, 25, 5, -.1), (-118, 150, 24, 6, 0), (10, 190, 27, 6, .1), (66, 200, 24, 6, 0)):
        Q.apartment(w, (a, b, 5.4), f, l, rot=t, band=((.55, .30, .16), (.16, .34, .30), (.20, .28, .45))[int(abs(a)) % 3])
    pts = np.array([(a, b, 5.4) for a, b in zip(r.uniform(-150, 150, 160), r.uniform(92, 112, 160))])
    w.scatter("tree", pts, [w._tree(k, None, False) for k in range(4)], 3.4, w.paint("leaf", (.06, .15, .035), .8))
    w.every(lambda t: [setattr(o, "location", w.v((a + .5 * math.sin(t * .7 + p), b, .1 + .09 * math.sin(t * 1.5 + p)))) for o, a, b, p in tube])
    w.camera(0, dur, ((-13, -21, 6.2), (4, 70, 13)), ((-7, -14, 7.4), (5, 70, 14)), lens=27)
    return w
