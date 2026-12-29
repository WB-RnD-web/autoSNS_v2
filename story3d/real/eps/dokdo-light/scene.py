"""독도 등대 — 닷새를 떠돈 배, 멀리서 번쩍한 불빛, 독도, 이튿날 돌아가는 배."""
PLACES = [("place", "dokdo", 37.2415, 131.8665, 14, 1, 2)]


def cuts(T):
    a, b, c = T.L(4) - .15, T.L(6) - .1, T.L(7) - .1
    return [("drift", 0, a), ("dokdo", a, b), ("home", b, c), ("keeper", c, T.end)]


def labels(T):
    return [("독도 등대", "등대", T.L(4) + .5, T.L(5) - .1)]


def _rock(w, b, x=0., y=0., z=0., deg=0., amp=1.):
    """물결에 흔들리는 배."""
    import math

    def go(t):
        b.location = w.v((x, y, z + amp * (.45 * math.sin(t * 1.05) + .2 * math.sin(t * 1.7 + 1))))
        b.rotation_euler = (amp * .055 * math.sin(t * 1.05 + .8), amp * .11 * math.sin(t * .85), math.radians(deg) + .05 * math.sin(t * .4))
    return go


def shot_drift(T, t0, dur):
    import math
    import numpy as np
    from kit import World, ramp
    import props as Q
    w = World(37.24, 131.6, "night", haze=60, clouds=.6, sun=(40, 24), seed=8)
    w.water(0, "night", wave=2.6)
    b = Q.boat(w, hull=(.30, .26, .20), trim=(.22, .10, .06))
    go = _rock(w, b, 0, 0, .1, 62, 1.3)
    w.every(go)
    for p, c, s, tn in (((-.6, 2.0, .9), (.13, .16, .13), 1, .6), ((.5, 3.4, 1.0), (.20, .14, .10), 2, -2.2), ((.1, .4, .9), (.10, .12, .20), 3, 2.6)):   # 웅크린 세 사람
        g, st = Q.person(w, p, c, hat=(.08, .08, .08), seed=s, turn=tn)
        g.scale = (1, 1, .74)
        g.parent = b
    lm = w.ball((0, 1.2, 2.3), .10, w.light("oil", (1, .58, .22), 26), parent=b)
    w.line([(0, 1.2, 2.4), (0, 1.2, 3.1)], .02, w.paint("wire", (.1, .1, .1))).parent = b
    w.lamp(222, 26, 1.5, (.62, .74, 1.))
    L3 = T.L(3) - t0
    fl = Q.flash(w, (820, 2470, 70), 24)

    def flash(t):
        k = max(math.exp(-((t - L3 - .35) / .16) ** 2), math.exp(-((t - L3 - 1.75) / .16) ** 2))
        fl(k)
    w.every(flash)
    A = ((-11.0, -12.0, 5.4), (.6, -.6, 1.5))
    B = ((-9.4, -9.6, 4.1), (.2, .4, 2.0))
    C = ((-9.6, -8.6, 3.9), (1.4, 14, 4.6))
    w.camera(0, L3 - .7, A, B, lens=27)
    w.camera(L3 - .7, L3 + .4, B, C, lens=27, ease=1)
    w.camera(L3 + .4, dur, C, ((-9.2, -8.0, 3.8), (1.4, 14, 4.8)), lens=27)
    return w


def shot_dokdo(T, t0, dur):
    import math
    import numpy as np
    from kit import World
    import props as Q
    w = World(37.2415, 131.8665, "night", haze=26, clouds=.6, sun=(300, 34), seed=8)
    G, lh, top = Q.dokdo(w)
    w.water(0, "night", wave=2.2)
    w.lamp(190, 26, 2.4, (.60, .72, 1.))
    b, z = Q.dokdo_light(w, lh)
    w.vals["beam"].default_value = 2.2
    w.every(lambda t: setattr(b.rotation_euler, "z", math.radians(205 - t * 58)))
    w.pin("등대", (lh[0], lh[1], z + 6))
    L5 = T.L(5) - t0
    bt = Q.boat(w, hull=(.30, .26, .20), trim=(.22, .10, .06), scale=1.2)
    w.ball((0, 1.4, 2.8), .16, w.light("oil", (1, .58, .22), 60), parent=bt)
    c = np.array([lh[0], lh[1]])
    d = np.array([-.28, -.96])
    d /= np.linalg.norm(d)
    s = np.array([-d[1], d[0]])
    p0, p1 = c + d * 430 + s * 20, c + d * 235 + s * 4

    def go(t):
        k = min(1, t / dur)
        q, r = p0 + (p1 - p0) * k, p0 + (p1 - p0) * min(1.02, k + .02)
        w.move(bt, (q[0], q[1], .3 + .5 * math.sin(t * 1.1)), (r[0], r[1], .3 + .5 * math.sin(t * 1.1)))
        bt.rotation_euler.y += .07 * math.sin(t * .9)
    w.every(go)
    a = c + d * 430 + s * 70
    e = c + d * 380 + s * 56
    w.camera(0, L5, ((*(a), 34), (*(c + s * -20), 66)), ((*e, 26), (*(c + s * -16), 66)), lens=27)
    f = c + d * 470 + s * 34
    h = c + d * 330 + s * 24
    w.camera(L5, dur, ((*f, 15), (*(c + d * 40), 52)), ((*h, 10), (*(c + d * 30), 60)), lens=27)
    return w


def shot_home(T, t0, dur):
    import math
    import numpy as np
    from kit import World
    import props as Q
    w = World(37.2415, 131.8665, "day", haze=40, clouds=.55, sun=(150, 28), seed=4)
    G, lh, top = Q.dokdo(w)
    w.water(0, "sea", wave=1.8)
    Q.lighthouse(w, lh, 14)
    c = np.array([(lh[0] + top[0]) / 2, (lh[1] + top[1]) / 2])
    b = Q.boat(w, hull=(.36, .31, .24), trim=(.24, .11, .07), scale=1.25)
    k = Q.wake(w, 11, 80)
    d = np.array([.45, .89])                                    # 북동쪽으로 나간다
    p = c + d * 330

    def go(t):
        q = p + np.array([.10, 1.]) * 6 * t
        w.move(b, (q[0], q[1], .3 + .35 * math.sin(t * 1.2)), (q[0] + .6, q[1] + 6, .3 + .35 * math.sin(t * 1.2)))
        k.location, k.rotation_euler = w.v((q[0], q[1], .25)), (0, 0, b.rotation_euler.z)
    w.every(go)
    wh, gy = w.paint("gull", (.9, .9, .9), .6), w.paint("gullw", (.45, .47, .50), .6)      # 괭이갈매기
    r = np.random.default_rng(5)
    B = []
    for i in range(26):
        g = w.group((0, 0, 0), "gull")
        w.ball((0, 0, 0), .16, wh, parent=g, scale=(.8, 2.1, .8))
        W = []
        for s in (-1, 1):
            a = w.group((0, 0, 0), "wing")
            a.parent = g
            w.mesh("gw", np.array([(0, .16, .02), (s * .55, .22, .1), (s * 1.15, -.10, .02), (s * .5, -.06, .08), (0, -.16, .02)]) * w.M, [(0, 1, 3), (0, 3, 4), (1, 2, 3)], gy).parent = a
            W.append((a, s))
        B.append((g, W, r.uniform(-26, 26), r.uniform(-60, 46), r.uniform(9, 30), r.uniform(0, 6), r.uniform(5, 8)))

    def fly(t):
        for g, W, x, y, z, f, v in B:
            g.location = w.v((p[0] + x + 3 * math.sin(t * .5 + f), p[1] + y - 46 + 7.0 * t, z + math.sin(t * .8 + f)))
            g.rotation_euler = (0, .3 * math.sin(t * .5 + f), -.1)
            g.scale = (1.7,) * 3
            for a, s in W:
                a.rotation_euler.y = -s * .55 * math.sin(t * v + f)
    w.every(fly)
    w.camera(0, dur, ((p[0] + 16, p[1] + 30, 9.5), (c[0] + 50, c[1] + 40, 6)), ((p[0] + 19, p[1] + 56, 11.5), (c[0] + 50, c[1] + 60, 10)), lens=26)
    return w


def shot_keeper(T, t0, dur):
    """등대 옆에서 내려다본 밤바다."""
    import math
    import numpy as np
    from kit import World
    import props as Q
    w = World(37.2415, 131.8665, "night", haze=40, clouds=.6, sun=(200, 30), seed=8)
    G, lh, top = Q.dokdo(w)
    w.water(0, "night", wave=2.)
    w.lamp(320, 34, 2.0, (.60, .72, 1.))
    x, y, z = lh
    b, hz = Q.dokdo_light(w, lh)
    w.vals["beam"].default_value = 1.1
    w.every(lambda t: setattr(b.rotation_euler, "z", math.radians(120 - t * 40)))
    w.box((x - 9, y + 2.05, z + 1.2), (1.6, .1, 1.5), w.light("win", (1, .70, .34), 9))
    w.box((x - 9, y + 2.12, z + 1.2), (.08, .1, 1.5), w.paint("wd", (.2, .13, .08)))
    g, st = Q.person(w, (x - 4.6, y + 8.4, z + .25), (.10, .14, .12), hat=(.06, .07, .06), seed=2, turn=-.3)
    c = np.array([x, y])
    w.camera(0, dur, ((x - 15, y + 21, z + 5.5), (x + 3, y - 9, z + 6.2)), ((x - 12.5, y + 19, z + 3.8), (x + 2.5, y - 10, z + 7.2)), lens=26)
    return w
