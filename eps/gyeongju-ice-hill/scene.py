"""경주 석빙고. 풀 언덕의 작은 문, 반으로 갈라 본 돌방과 천장 구멍 셋, 얼음 밑 물길, 나오기 싫은 문 앞."""
PLACES = []
VENTS = (8.7, 10.9, 13.1)                       # 천장 구멍 셋(y)
RIBS = (7.6, 9.8, 12.0, 14.2, 16.4)             # 무지개 돌 다섯 줄(y)


def cuts(T):
    a, b, c, d = T.L(2) - .1, T.L(5) - .1, T.L(7) - .1, T.L(8) - .1
    return [("hill", 0, a), ("cutaway", a, b), ("floor", b, c), ("drain", c, d), ("doorway", d, T.end)]


def labels(T):
    return [("경주 석빙고", "언덕", T.L(2) + 2.0, T.X(2)), ("천장 구멍", "구멍", T.L(3), T.X(3)), ("물길", "물길", T.L(6) + 2.2, T.X(6))]


def _h(x, y):
    """언덕 높이. 문 앞은 파여 있다."""
    import numpy as np
    x, y = np.asarray(x, float), np.asarray(y, float)
    r = np.sqrt((x / 9.) ** 2 + ((y - 12.) / 10.) ** 2)
    s = np.clip(1 - r ** 3, 0, 1)
    z = 7. * s * s / (s + .06)
    c = np.clip((np.abs(x) - 2.15) / .5, 0, 1)
    return np.where(y < 3.3, z * c * c * (3 - 2 * c), z)


def _grid(w, name, X, Y, Z, mat, keep=None, flat=False):
    import numpy as np
    n, m = X.shape
    i = np.arange(n * m).reshape(n, m)
    F = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1)
    F = F[keep] if keep is not None else F.reshape(-1, 4)
    return w.mesh(name, np.stack([X, Y, Z], -1).reshape(-1, 3) * w.M, F, mat, flat)


def _skin(w, x0, x1, mat, vents=False):
    """언덕 겉."""
    import numpy as np
    xs, ys = np.linspace(x0, x1, int((x1 - x0) / .12) + 1), np.linspace(1.6, 22.4, 176)
    X, Y = np.meshgrid(xs, ys)
    Z = _h(X, Y)
    xc, yc = (X[:-1, :-1] + X[1:, 1:]) / 2, (Y[:-1, :-1] + Y[1:, 1:]) / 2
    top = np.maximum(np.maximum(Z[:-1, :-1], Z[1:, 1:]), np.maximum(Z[:-1, 1:], Z[1:, :-1]))
    keep = top > .001
    keep &= ~((Y[:-1, :-1] < 3.3) & (Y[1:, 1:] >= 3.3) & (np.abs(xc) < 1.2))
    if vents:
        for v in VENTS:
            keep &= ~((np.abs(xc) < .38) & (np.abs(yc - v) < .38))
    return _grid(w, "skin", X, Y, Z, mat, keep)


def _blades(w, P, h, wd, mat, seed):
    """풀잎 여러 올을 한 덩이로."""
    import numpy as np
    r = np.random.default_rng(seed)
    n = len(P)
    a, b = r.uniform(0, 6.283, n), r.uniform(0, 6.283, n)
    hh = h * r.uniform(.55, 1.3, n)
    s = np.stack([np.cos(a), np.sin(a), 0 * a], -1) * wd / 2
    tip = P + np.stack([np.cos(b) * hh * .4, np.sin(b) * hh * .4, hh], -1)
    V = np.stack([P - s, P + s, tip], 1).reshape(-1, 3)
    return w.mesh("blades", V * w.M, np.arange(3 * n).reshape(-1, 3), mat)


def _straw(w, lo, hi, n, mat, seed, ln=.2, wd=.005):
    """흩어진 지푸라기."""
    import numpy as np
    r = np.random.default_rng(seed)
    P = r.uniform(lo, hi, (n, 3))
    a = r.uniform(0, 6.283, n)
    L = ln * r.uniform(.5, 1.2, n) / 2
    d = np.stack([np.cos(a) * L, np.sin(a) * L, r.uniform(-.06, .06, n) * L], -1)
    s = np.stack([-np.sin(a), np.cos(a), 0 * a + .5], -1) * wd / 2
    V = np.stack([P - d - s, P + d - s, P + d + s, P - d + s], 1).reshape(-1, 3)
    return w.mesh("straw", V * w.M, np.arange(4 * n).reshape(-1, 4), mat)


def _granite(w):
    return [w.paint("gr0", (.40, .37, .32), .9, bump=(9, .6, .02)), w.paint("gr1", (.31, .29, .26), .9, bump=(12, .6, .02)),
            w.paint("gr2", (.46, .41, .34), .9, bump=(7, .6, .02)), w.paint("gr3", (.35, .34, .29), .9, bump=(14, .6, .02))]


def _stones(w, M, x0, x1, rows, y, dep, hole=None, size=.7, seed=1):
    """돌을 켜켜이 쌓은 담. hole=(왼, 오른, 위) 는 비운다."""
    import numpy as np
    r = np.random.default_rng(seed)
    dark = w.paint("mortar", (.10, .09, .075), .95)
    for z0, z1 in zip(rows, rows[1:]):
        spans = [(x0, x1)]
        if hole and z0 < hole[2] - .01:
            spans = [(x0, hole[0]), (hole[1], x1)]
        for a, b in spans:
            w.box(((a + b) / 2, y, z0), (b - a - .03, dep * .8, z1 - z0), dark)
            k = max(1, int(round((b - a) / size)))
            e = np.linspace(a, b, k + 1)
            e[1:-1] += r.uniform(-.16, .16, k - 1) * size
            for p, q in zip(e, e[1:]):
                w.box(((p + q) / 2, y + r.uniform(-.012, .012), z0 + .006), (q - p - .014, dep, z1 - z0 - .012), M[int(r.integers(len(M)))], bevel=.025)


def _facade(w, M):
    """언덕 앞 돌문 둘레."""
    _stones(w, M, -2.3, 2.3, [-.05, .45, .9, 1.35, 1.78, 2.2, 2.62], 3.35, .6, hole=(-.62, .62, 1.78), size=.72, seed=3)
    w.box((0, 3.3, 2.62), (4.9, .85, .17), M[2], bevel=.04)
    w.box((0, 3.02, 1.76), (1.9, .22, .34), M[0], bevel=.03)
    for s in (-1, 1):
        w.box((s * .75, 3.02, 0), (.25, .22, 1.76), M[2], bevel=.03)
    w.box((0, 2.95, 0), (1.5, .5, .09), M[1], bevel=.02)


def _ice(o):
    return o[0] if isinstance(o, (tuple, list)) else o


def shot_hill(T, t0, dur):
    import math
    import numpy as np
    from kit import World, view, ramp
    import props as Q
    w = World(35.83, 129.22, "day", haze=60, clouds=.35, sun=(208, 50))
    M = _granite(w)
    turf = w.paint("turf", (.085, .13, .03), .95, bump=(14, .6, .03))
    w.box((0, 12, -.52), (500, 500, .5), turf)
    _skin(w, -9, 9, turf)
    _facade(w, M)
    w.box((0, -4.6, -.1), (1.5, 15, .125), w.paint("path", (.36, .27, .17), .95, bump=(22, .8, .02)))
    path = lambda x, y: (np.abs(x) < .72) & (np.asarray(y) < 3.7)
    Q.meadow(w, (-6, 6, -8.5, 3.0), 90000, .2, skip=lambda x, y: path(x, y) | (_h(x, y) > .02), season="summer")
    Q.meadow(w, (-9, 9, 3.72, 15), 90000, .24, skip=lambda x, y: _h(x, y) < .02, season="summer", top=_h)
    q = np.random.default_rng(77)                                # 돌담 양옆 비탈의 풀
    fx, fy = q.uniform(2.3, 8.5, 42000) * q.choice([-1, 1], 42000), q.uniform(1.8, 3.85, 42000)
    fz = _h(fx, fy)
    FP = np.stack([fx, fy, fz - .02], -1)[fz > .015]
    nf = len(FP) // 2
    _blades(w, FP[:nf], .24, .022, w.paint("g1", (.075, .15, .025), .8), 78)
    _blades(w, FP[nf:], .24, .022, w.paint("g2", (.12, .20, .035), .8), 79)
    Q.meadow(w, (-34, 34, 3, 50), 60000, .5, skip=lambda x, y: (np.asarray(x) / 9.) ** 2 + ((np.asarray(y) - 12) / 10.) ** 2 < 1.03, season="summer")
    Q.hills(w, season="summer")
    for v in VENTS:                                              # 언덕 위 돌 굴뚝
        w.box((0, v, float(_h(0, v)) - .2), (.9, .9, .65), M[0], bevel=.05)
    # 문 안: 얼음이 들여다보인다
    w.box((0, 6, -.05), (5, 5, .08), M[1])
    for k, (x, z) in enumerate(((-.37, .04), (.37, .04), (-.35, .50), (.38, .50), (0, .96))):
        Q.ice_block(w, (x, 4.75, z), (.70, .6, .43), .04 * (k - 2), k + 1, melt=.10)
    w.box((0, 5.3, .03), (1.7, .2, 1.5), w.paint("icebk", (.50, .68, .76), .4))
    w.box((0, 4.3, 2.0), (1.1, .9, .03), w.light("cold", (.72, .90, 1), 14))
    wood = w.paint("wood", (.17, .10, .055), .8, bump=(6, .6, .01))
    iron = w.paint("iron", (.05, .05, .05), .5, metal=.6)
    D = []
    for s in (-1, 1):
        g = w.group((s * .59, 3.3, .1))
        for i in range(4):
            w.box((-s * (.07 + .145 * i), 0, 0), (.138, .06, 1.64), wood, parent=g, bevel=.008)
        for z in (.3, 1.25):
            w.box((-s * .28, -.04, z), (.54, .025, .07), iron, parent=g, bevel=.004)
        D.append((g, s))
    fog = w.soft("mist", (.90, .95, 1.), .13)
    r = np.random.default_rng(4)
    B = [(w.ball((0, 0, 0), .5, fog), i / 14, r.uniform(-1, 1), r.uniform(0, 6)) for i in range(14)]

    def go(t):
        for g, s in D:
            g.rotation_euler.z = -s * (.62 + .55 * ramp(t, 0, 3.2))
        for o, f, sx, ph in B:
            u = (t / 5. + f) % 1
            o.location = w.v((sx * (.28 + .8 * u) + .1 * math.sin(t + ph), 3.9 - 4.6 * u, .34 + .08 * math.sin(t * .9 + ph)))
            k = (.55 + 1.0 * u) * min(1, (1 - u) * 4, u * 8 + .05)
            o.scale = (k, k * 1.15, k * .68)
    w.every(go)
    w.camera(0, dur, view((0, 3.2, 1.75), 11.2, 192, 3), view((0, 3.2, 1.25), 6.0, 184, 3), lens=27)
    return w


def shot_cutaway(T, t0, dur):
    """언덕이 갈라지고 앞 반쪽이 물러나면 돌방이 드러난다. 동쪽에서 본다."""
    import math
    import numpy as np
    from kit import World, view, ramp
    import props as Q
    L = lambda i: T.L(i) - t0
    w = World(35.83, 129.22, "day", haze=70, clouds=.4, sun=(146, 56))
    w.lamp(100, 14, 1.1, (.88, .94, 1.))
    M = _granite(w)
    r = np.random.default_rng(12)
    turf = w.paint("turf", (.085, .13, .03), .95, bump=(14, .6, .03))
    g1, g2 = w.paint("g1", (.10, .19, .035), .8), w.paint("g2", (.17, .24, .055), .8)
    w.box((0, 12, -.52), (500, 500, .5), turf)
    inside = lambda x, y: (np.asarray(x) / 9.) ** 2 + ((np.asarray(y) - 12) / 10.) ** 2 < 1.0
    Q.meadow(w, (6, 25, -4, 28), 90000, .22, skip=inside, season="summer")
    path = lambda x, y: (np.abs(x) < .78) & (np.asarray(y) < 3.7)
    Q.meadow(w, (-34, 8, -24, 50), 60000, .5, skip=lambda x, y: inside(x, y) | path(x, y), season="summer")
    Q.meadow(w, (-6, 9, -9, 3.1), 70000, .22, skip=lambda x, y: path(x, y) | (_h(x, y) > .02), season="summer")
    w.box((0, -4.6, -.1), (1.5, 15, .125), w.paint("path", (.36, .27, .17), .95, bump=(22, .8, .02)))
    Q.hills(w, season="summer")
    _facade(w, M)
    wood = w.paint("wood", (.17, .10, .055), .8, bump=(6, .6, .01))
    for s in (-1, 1):                                            # 앞 장면과 같은 나무 문
        w.box((s * .45, 3.42, .1), (.50, .06, 1.64), wood, rot=-s * .9, bevel=.008)
    w.box((0, 3.74, .05), (1.2, .12, 1.6), w.paint("doorice", (.62, .83, .93), .8, glow=.3, bump=(5, .5, .03)), bevel=.03)
    front = w.group((0, 0, 0))

    def tufts(x0, x1, seed):
        q = np.random.default_rng(seed)
        x, y = q.uniform(x0, x1, 62000), q.uniform(2, 22, 62000)
        z = _h(x, y)
        ok = z > .03
        ok &= ~((np.abs(x) < 2.45) & (y < 3.75))
        for v in VENTS:
            ok &= ~((np.abs(x) < .55) & (np.abs(y - v) < .55))
        P = np.stack([x, y, z - .02], -1)[ok]
        k = len(P) * 3 // 5
        return [_blades(w, P[:k], .25, .035, g1, seed + 1), _blades(w, P[k:], .27, .035, g2, seed + 2)]
    _skin(w, -9, 0, turf, True)
    tufts(-9, 0, 20)
    _skin(w, 0, 9, turf, True).parent = front
    for o in tufts(0, 9, 30):
        o.parent = front

    # 잘린 면: 잔디, 흙, 진흙, 돌 지붕
    sod = w.paint("sod", (.075, .05, .025), .95, bump=(25, .9, .04))
    soil = w.paint("soil", (.24, .145, .08), .95, bump=(16, .9, .05))
    clay = w.paint("clay", (.45, .25, .12), .95, bump=(10, .8, .04))

    def strip(a, b, lo, hi, mat):
        ys = np.linspace(a, b, max(3, int((b - a) / .1)))
        l, h = lo(ys), hi(ys)
        h = np.maximum(h, l)
        u = np.linspace(0, 1, 9)[:, None]
        Z = l + (h - l) * u
        Y = np.repeat(ys[None], 9, 0)
        _grid(w, "sec", .012 + .02 * np.sin(Y * 9 + Z * 4) * np.sin(Z * 11 - Y * 3), Y, Z, mat)
    c = lambda v: (lambda y: 0 * y + v)
    hh = lambda y: _h(0 * y, y)
    sodlo = lambda y: np.maximum(hh(y) - .24, 0)
    cltop = lambda y: np.minimum(hh(y) * .89, sodlo(y))
    e = [6.5] + [q for v in VENTS for q in (v - .35, v + .35)] + [17.5]
    upper = list(zip(e[::2], e[1::2]))
    for segs, base in ((upper, 5.2), ([(3.66, 6.5), (17.5, 21.95)], 0.)):
        for a, b in segs:
            strip(a, b, c(base), lambda y: np.maximum(cltop(y), base), clay)
            strip(a, b, lambda y: np.maximum(cltop(y), base), lambda y: np.maximum(sodlo(y), base), soil)
            strip(a, b, lambda y: np.maximum(sodlo(y), base), hh, sod)
    for a, b in upper:                                           # 돌 지붕의 잘린 끝
        a, b = max(a, 7.0), min(b, 17.0)
        k = max(1, int(round((b - a) / .8)))
        for i in range(k):
            p, q = a + (b - a) * i / k, a + (b - a) * (i + 1) / k
            w.box((-.12, (p + q) / 2, 4.8), (.34, q - p - .02, .4), M[i % 4], bevel=.03)
    for y in (6.75, 17.25):
        for i in range(8):
            w.box((-.12, y, i * .65), (.34, .5, .635), M[(i + int(y)) % 4], bevel=.03)
    for i in range(46):                                          # 흙 속 잔돌
        y = r.uniform(4.2, 20.5)
        top = float(_h(0, y)) - .45
        lo = 5.35 if 6.4 < y < 17.6 else .2
        if top > lo and min(abs(y - v) for v in VENTS) > .6:
            w.ball((0, y, r.uniform(lo, top)), r.uniform(.05, .13), M[i % 4], scale=(.6, 1.2, .8))

    # 돌방
    s = np.concatenate([np.linspace(math.pi / 2, math.pi, 46), [4.0]])
    ys = np.linspace(7, 17, 116)
    S, Y = np.meshgrid(s, ys)
    X = np.where(S > 3.5, -3., 3. * np.cos(S))
    Z = np.where(S > 3.5, 0., 1.5 + 3.3 * np.sin(S))
    xc, yc = (X[:-1, :-1] + X[1:, 1:]) / 2, (Y[:-1, :-1] + Y[1:, 1:]) / 2
    keep = np.ones(xc.shape, bool)
    for v in VENTS:
        keep &= ~((xc > -.36) & (np.abs(yc - v) < .34))
    _grid(w, "vault", X, Y, Z, M[1], keep)
    for j, y in enumerate(RIBS):                                 # 무지개처럼 휜 돌
        for i in range(7):
            a0, a1 = math.pi / 2 * (1 + i / 7) + .008, math.pi / 2 * (1 + (i + 1) / 7) - .008
            V = []
            for yy in (y - .29, y + .29):
                for a in (a0, (a0 + a1) / 2, a1):
                    for q in (.32, -.02):
                        V.append(((3 - q) * math.cos(a), yy, 1.5 + (3.3 - q) * math.sin(a)))
            F = [(0, 2, 8, 6), (2, 4, 10, 8), (0, 1, 3, 2), (2, 3, 5, 4), (6, 8, 9, 7), (8, 10, 11, 9), (0, 6, 7, 1), (4, 5, 11, 10), (1, 7, 9, 3), (3, 9, 11, 5)]
            w.mesh("rib", np.array(V) * w.M, F, M[(i * 3 + j) % 4 if (i * 3 + j) % 4 != 1 else 2], True)
        for i in range(2):
            w.box((-2.84, y, i * .75), (.34, .58, .74), M[(i + j) % 2 * 2], bevel=.03)
    _stones(w, M, -3.1, -.3, [0, .6, 1.2, 1.8, 2.4, 3.0, 3.6, 4.2, 4.8], 17.25, .5, size=.8, seed=8)
    w.box((-1.7, 6.75, 0), (2.8, .5, 4.8), M[1])
    w.box((-1.5, 12, -.05), (3.0, 10, .1), M[3])
    n = 40
    V = [(0, 12 + 9.9 * math.sin(a), .03) if False else (8.9 * math.cos(a), 12 + 9.9 * math.sin(a), .03) for a in np.linspace(-math.pi / 2, math.pi / 2, n)]
    w.mesh("bare", np.array(V) * w.M, [tuple(range(n))], soil)

    # 구멍 셋
    for k, v in enumerate(VENTS):
        top = float(_h(0, v)) + .22
        for i in range(10):                                      # 위는 환하고 아래로 갈수록 어둡다
            q = (top - 4.85) / 10
            w.box((-.39, v, 4.78 + i * q), (.04, .72, q), w.light(f"hole{k}_{i}", (1, .84, .58), .03))
        for q in (-1, 1):
            w.box((-.2, v + q * .42, 4.8), (.44, .14, top - 4.8), M[2], bevel=.02)
            w.box((.24, v + q * .42, top - .7), (.44, .14, .7), M[2], bevel=.02, parent=front)
        w.box((-.48, v, top - .8), (.13, .98, .8), M[0], bevel=.02)
        w.box((.48, v, top - .7), (.13, .98, .7), M[0], bevel=.02, parent=front)
    sp = w.light("spot", (1, .86, .60), .9)
    for v in VENTS:                                              # 구멍으로 든 햇빛이 바닥까지 닿는다
        Q.shaft(w, (-.17, v, 6.1), (-.22, v, .08), r=.24, r2=.58, power=.28)
        w.tube((-.20, v, .056), .36, .012, sp)
    w.pin("언덕", (-.2, 12, 6.5))
    w.pin("구멍", (0, VENTS[1], 5.9))

    # 얼음과 짚
    pale = w.paint("pale", (.58, .76, .84), .25, bump=(5, .5, .03))
    st = w.paint("st", (.52, .38, .16), .9, bump=(30, .9, .02))
    for lay in range(3):
        z = .10 + lay * .66
        for i in range(5):
            y = 8.25 + i * 1.82
            Q.ice_block(w, (-1.05 + r.uniform(-.05, .05), y, z), (.95, 1.70, .60), r.uniform(-.03, .03), lay * 5 + i + 1, melt=.10)
            w.box((-2.02, y + .1, z), (.9, 1.74, .60), pale, bevel=.05)
        w.box((-1.5, 11.9, z + .60), (1.9, 9.1, .05), st)
        _straw(w, (-.66, 7.4, z + .55), (-.45, 16.5, z + .68), 900, st, 40 + lay, .32, .014)
    _straw(w, (-1.9, 7.4, 2.06), (-.5, 16.5, 2.14), 1600, st, 50, .35, .014)

    # 크기를 알려 줄 사람 뒷모습과, 앞마당에 내려놓은 돌과 얼음(처음엔 언덕에 덮여 있다)
    Q.person(w, (1.3, 14.3, .03), (.26, .17, .10), hat=(.24, .17, .085), seed=2, turn=math.pi / 2)
    for x, y, a in ((3.6, 8.3, .3), (4.3, 9.0, -.5), (3.3, 13.0, .9), (5.6, 11.9, .2), (6.3, 9.6, 1.1)):
        w.box((x, y, .0), (.75, .5, .38), M[int(x * 10) % 4], rot=a, bevel=.04)
    for x, y, z, a in ((4.5, 10.9, .06, .15), (4.6, 11.9, .06, -.1), (4.55, 11.4, .56, .05)):
        w.box((x, y, z), (.7, .9, .48), pale, rot=a, bevel=.05)
    _straw(w, (3.7, 9.9, .04), (5.5, 12.9, .10), 1500, st, 52, .35, .016)
    # 떨어지는 흙과 풀
    C = []
    for i in range(40):
        y = r.uniform(5, 19)
        o = w.ball((0, 0, 0), r.uniform(.05, .15), (sod, soil, clay, g1)[i % 4], scale=(1, 1.3, .8))
        C.append((o, r.uniform(.15, 1.1), y, float(_h(0, y)) - r.uniform(.0, .5), r.uniform(.7, 2.0)))

    def split(t):
        k = ramp(t, .03, .75)
        front.location = w.v((1.9 * k + .03 * math.sin(t * 40) * (.05 < t < 1.0), 0, -8.8 * ramp(t, .5, 2.4)))
        off = t > 3.2
        for q in front.children_recursive:
            q.hide_render = off
        for o, x, y, z, a in C:
            f = max(0, t - a)
            o.hide_render = t < a
            o.location = w.v((x + .25 * min(f, 1), y, max(.07, z - 4.9 * f * f)))
            o.rotation_euler = (min(f, 1.1) * 4, min(f, 1.1) * 3, 0)
        for k, v in enumerate(VENTS):
            on = .45 + .55 * ramp(t, L(3) - 1.0 + .15 * k, L(3) - .5 + .15 * k)
            on += .45 * math.exp(-((t - L(3) - 1.1 - .45 * k) / .22) ** 2)      # 하나씩 반짝
            for i in range(10):
                w.vals[f"hole{k}_{i}"].default_value = on * (.28 + 1.0 * (i / 9) ** 1.4)
    w.every(split)

    hot, cold = [], []
    for v in VENTS:
        for j in range(4):
            y0 = v + (j - 1.5) * 1.1
            hot.append([(-1.7 + .3 * j, y0, 2.5), (-1.0, y0 * .7 + v * .3, 3.5), (-.4, v + (j - 1.5) * .15, 4.5), (-.17, v + (j - 1.5) * .09, 5.4), (-.15, v + (j - 1.5) * .09, 7.0), (-.2, v + .3 + .1 * j, 8.2), (-.3, v + .9 + .2 * j, 9.4)])
    for j in range(7):
        cold.append([(-.15 - .04 * j, 16.4 - .2 * j, .25 + .22 * j), (-.2, 13, .2 + .2 * j), (-.15, 10, .24 + .17 * j), (-.2, 7.4, .2 + .15 * j)])
    gh = Q.motes(w, hot, n=900, r=.026, color=(1, .42, .18))

    w.every(lambda t: gh(t, ramp(t, L(4) - .3, L(4) + .7)))

    a, b = L(3) - .3, dur
    A, B, E = view((0, 11.8, 3.5), 22.5, 118, 10), view((0, 11.6, 3.3), 18, 110, 7), view((0, 11.2, 3.9), 12.4, 100, 3)
    S0 = view((0, 6.0, 3.0), 16, 148, 10)                        # 돌문이 보이는 데서 시작해 옆으로 돌아 나온다
    w.camera(0, 2.6, S0, A, lens=27, ease=.6)
    w.camera(2.6, a, A, B, lens=27)
    w.camera(a, b, B, E, lens=27)
    return w


def _inside(w, start, seed=2):
    """얼음방 바닥. 물길이 +y 로 내려가 밝은 구멍으로 나간다."""
    import math
    import numpy as np
    import props as Q
    M = _granite(w)
    r = np.random.default_rng(seed)
    xs = np.concatenate([np.linspace(-2, -.145, 70), np.linspace(-.13, .13, 12), np.linspace(.145, 2, 70)])
    ys = np.linspace(-3, 5.9, 360)
    X, Y = np.meshgrid(xs, ys)
    slope = lambda y: -.03 * y
    Z = .05 * (np.abs(X) - .13) + slope(Y) + .004 * np.sin(X * 7 + Y * 3) * np.sin(Y * 5)
    row = np.floor((np.abs(X) - .14) / .62)
    joint = (np.abs((Y + row * .37 + 9) % .78 - .39) < .014) | (np.abs((np.abs(X) - .14) % .62 - .31) > .297)
    ch = (np.abs(X) < .135) & (Y > start)
    Z = np.where(joint & (np.abs(X) > .2), Z - .016, Z)
    Z = np.where(ch, slope(Y) - .15, Z)
    _grid(w, "floor", X, Y, Z, w.paint("wetstone", (.30, .28, .245), .38, bump=(11, .7, .012)))
    # 흐르는 물
    lam = .36
    yw = np.arange(start - lam, 5.9, .02)
    XW, YW = np.meshgrid(np.linspace(-.133, .133, 11), yw)
    ZW = -.085 + .007 * np.sin(2 * np.pi * YW / lam + XW * 14) + .005 * np.sin(4 * np.pi * YW / lam - XW * 25) + .003 * np.sin(6 * np.pi * YW / lam + XW * 40)
    wat = _grid(w, "water", XW, YW, ZW + slope(YW), w.paint("wat", (.15, .36, .43), .04, alpha=.62))
    bits = [(w.ball((0, 0, 0), .009, w.paint("bit", (.72, .58, .30), .7), scale=(.7, 2.4, .5)), r.uniform(-.09, .09), r.uniform(0, 6), r.uniform(.9, 1.15)) for _ in range(18)]

    def flow(t):
        d = (t * 1.0) % lam
        wat.location = w.v((0, d, -.03 * d))
        for o, x, p, v in bits:
            y = start + .1 + (p + v * t) % (5.7 - start)
            o.location = w.v((x + .015 * math.sin(y * 6 + p), y, slope(y) - .074))
            o.rotation_euler.z = .5 * math.sin(y * 4 + p)
    w.every(flow)
    # 얼음 두 줄과 짚
    st = w.paint("st", (.55, .41, .18), .85)
    for s in (-1, 1):
        for i in range(3):
            for lay in range(2):
                y = .70 + i * 1.42 - (.13 if lay else 0)
                ip, tilt = (s * (.70 + .02 * lay), y, .05 + slope(y) + lay * .45), r.uniform(-.02, .02)
                if i == 0:                                       # 맨 앞 얼음: 속은 뿌옇고 겉은 맑게 젖었다
                    w.ball((ip[0], ip[1] + .08, ip[2] + .205), .5, w.soft("core", (.86, .95, 1.), .30), scale=(.66, 1.05, .34))
                    for j in range(3):                           # 속에 간 실금
                        cx, cy, cz = ip[0] + r.uniform(-.26, .26), y - r.uniform(.45, .60), ip[2] + .05
                        w.line([(cx + r.uniform(-.035, .035), cy + .02 * q, cz + .05 * q) for q in range(7)], .0018, w.paint("crack", (.88, .95, .98), .5))
                    w.box(ip, (.82, 1.36, .41), w.paint("wetice", (.40, .67, .77), .05, alpha=.50, bump=(4, .5, .015)), rot=tilt, bevel=.06)
                elif i == 1 and lay == 1:
                    Q.ice_block(w, ip, (.82, 1.36, .41), tilt, 3 + i + lay * 3 + (s > 0) * 7, melt=.12)
                else:                                            # 먼 얼음은 안 비치는 것으로(찍는 시간)
                    w.box(ip, (.82, 1.36, .41), w.paint("farice", (.46, .67, .75), .22, bump=(6, .5, .01)), rot=tilt, bevel=.045)
        a, b = sorted((s * .27, s * 1.12))
        _straw(w, (a, -.02, .42), (b, 4.2, .49), 1500, st, 60 + s, .2)
        _straw(w, (a, -.1, .02), (b, 4.2, .07), 900, st, 64 + s, .2)
        _straw(w, (a, -.1, .88), (b, 4.2, .93), 700, st, 68 + s, .22)
    w.box((-2.05, 1, -.5), (.3, 9, 3.4), M[1])
    w.box((2.05, 1, -.5), (.3, 9, 3.4), M[1])
    w.box((0, 1, 2.7), (4.6, 9, .3), M[3])
    w.box((0, -3.3, -.5), (4.6, .3, 3.5), M[3])
    w.box((0, 1, -.9), (4.6, 9, .4), w.paint("under", (.05, .045, .04), .95))
    _stones(w, M, -2, 2, [-.35, .05, .55, 1.0, 1.45, 1.9, 2.35, 2.75], 5.1, .5, hole=(-.36, .36, .55), size=.62, seed=6)
    # 바깥
    w.box((0, 56, -1.0), (200, 100, .55), w.paint("out", (.10, .17, .04), .95))
    Q.meadow(w, (-2.4, 2.4, 6.0, 12), 14000, .22, skip=lambda x, y: (np.abs(x) < .36) & (np.asarray(y) < 9.2), season="summer", top=lambda x, y: -.45 + 0 * np.asarray(x, float))
    pale = w.paint("sunstone", (.58, .53, .44), .8, bump=(9, .6, .01))
    for s in (-1, 1):                                            # 볕 드는 바깥 물길
        w.box((s * .24, 7.5, -.6), (.2, 3.2, .43), pale, bevel=.015)
    w.box((0, 7.5, -.6), (.3, 3.2, .34), w.paint("wat2", (.22, .48, .56), .06))
    w.ambient.default_value = 1.1
    w.box((0, -2.95, 1.0), (2.8, .05, 1.5), w.light("fill", (1, .95, .88), 5))
    w.box((0, -.7, 2.62), (1.6, 2.4, .04), w.light("topl", (.80, .91, 1), 5))
    return M, st


def _drips(w, L_):
    """얼음 모서리에서 똑, 똑. L_ = [(자리, 바닥높이, 떨어져 닿는 때, 사이)]"""
    import math
    import numpy as np
    import props as Q
    m = Q.clear(w)
    rm = w.paint("pud", (.42, .52, .56), .03, metal=.55, alpha=.62)
    R0 = .037
    tear = [(R0 * 1.4 * math.sin(a) * max(0., math.cos(a / 2)) ** 1.5, -R0 * 1.35 * math.cos(a)) for a in np.linspace(0, math.pi, 26)]
    wave = [(float(q), .075 * math.sin(math.pi * (q - .15) / .85 * 3) ** 2 * math.sin(math.pi * (q - .15) / .85)) for q in np.linspace(.15, 1, 37)]
    sm = w.paint("splash", (.55, .76, .84), .03, alpha=.75)
    D = []
    for p, fl, hit, per in L_:
        o = Q.lathe(w, tear, m, (0, 0, 0))
        c = Q.lathe(w, wave, rm, (0, 0, 0))
        c.rotation_euler = (-.03, .05 if p[0] < 0 else -.05, 0)
        c = (c, [w.ball((0, 0, 0), .0055, sm) for _ in range(5)])
        D.append((o, c, p, fl, hit, per, math.sqrt((p[2] - fl) / 2.2)))

    def go(t):
        for o, (c, sp), (x, y, z), fl, hit, per, fall in D:
            u = (t - hit) % per                                  # 닿고 나서 지난 시간
            left = per - u                                       # 다음에 닿을 때까지
            if left < fall:
                f = fall - left
                o.location = w.v((x, y, z - 2.2 * f * f))
                o.scale = (.95, .95, 1.12)
            else:
                k = .25 + .75 * min(1, u / (per - fall))
                o.location = w.v((x, y, z - .012 * k))
                o.scale = (k, k, k * 1.25)
            s = .03 + .16 * min(1, u / .95)
            c.location = w.v((x, y, fl + .002))
            c.scale = (s, s, max(.004, s * (1 - u / 1.0)))
            c.hide_render = u > .95
            for j, q in enumerate(sp):                           # 튀는 물
                a = j * 1.257 + .4
                q.location = w.v((x + math.cos(a) * (.02 + .24 * u), y + math.sin(a) * (.02 + .24 * u), fl + .95 * u - 3.1 * u * u))
                q.hide_render = u > .3
    w.every(go)


def shot_floor(T, t0, dur):
    from kit import World, view, ramp
    import props as Q
    L = lambda i: T.L(i) - t0
    w = World(35.83, 129.22, "day", unit=.1, haze=400, clouds=.3, sun=(310, 46))
    M, st = _inside(w, -.62)
    o = _ice(Q.ice_block(w, (0, -.38, .05), (.84, .60, .50), 0, 21, melt=.14))
    base = tuple(o.location)
    _straw(w, (-.95, -.95, .03), (.95, -.68, .06), 160, st, 80, .2)
    import numpy as np
    pz = lambda x, y: .05 * (np.abs(x) - .13) - .03 * y + .008
    _drips(w, [((x, -.155, .50), float(pz(x, -.155)), h, per) for x, h, per in ((-.60, 2.1, 1.2), (-.86, 2.7, 1.2), (.66, 1.7, 1.5))])
    pud = w.paint("pud", (.42, .52, .56), .03, metal=.55, alpha=.62)
    for x, y, a, b, ph in ((-.64, -.24, .37, .20, 1.), (.68, -.24, .34, .18, 2.6)):      # 바닥에 번진 물
        A_, U_ = np.meshgrid(np.linspace(0, 2 * np.pi, 121), np.linspace(0, 1, 16))
        R_ = U_ * (1 + .13 * np.sin(2 * A_ + ph) + .08 * np.sin(3 * A_ + 2 * ph) + .04 * np.sin(5 * A_))
        X_, Y_ = x + a * R_ * np.cos(A_), y + b * R_ * np.sin(A_)
        _grid(w, "puddle", X_, Y_, pz(X_, Y_) - .008 * U_ ** 8, pud)
    bead = Q.clear(w)                                            # 얼음 겉에 맺힌 물방울
    q = np.random.default_rng(91)
    for i in range(22):
        w.ball((q.uniform(-1.05, -.38), -.113, q.uniform(.55, .86)), q.uniform(.004, .010), bead, scale=(1, .5, q.uniform(1.0, 1.5)))
    k = L(6)

    def lift(t):
        a, b = ramp(t, k + .1, k + 1.1), ramp(t, k + .5, k + 1.8)
        o.location = (base[0], base[1] + 1.35 * b * w.M, base[2] + (1.02 * a - .10 * ramp(t, k + 1.6, k + 2.0)) * w.M)
        o.rotation_euler.x = .12 * a * (1 - b)
    w.every(lift)
    w.pin("물길", (0, -.25, -.06))
    A, B = view((-.64, -.13, .29), 1.45, 194, 14), view((-.64, -.13, .26), 1.12, 190, 15)
    C, D = view((0, .0, .08), 1.95, 184, 34), view((0, .15, .04), 1.6, 181, 33)
    w.camera(0, k - .2, A, B, lens=27)
    w.camera(k - .2, k + 1.4, B, C, lens=27, ease=1)
    w.camera(k + 1.4, dur, C, D, lens=27)
    return w


def shot_drain(T, t0, dur):
    """물길을 따라 밖으로."""
    from kit import World
    import props as Q
    w = World(35.83, 129.22, "day", unit=.1, haze=400, clouds=.3, sun=(310, 46))
    _inside(w, -3.)

    w.camera(0, dur, ((.14, -1.35, 1.0), (0, 2.3, -.05)), ((.03, .75, .62), (0, 4.4, .0)), lens=27)
    return w


def shot_doorway(T, t0, dur):
    """어둑한 방에서 계단 위 환한 문을 올려다본다."""
    import math
    import numpy as np
    from kit import World, ramp
    import props as Q
    w = World(35.83, 129.22, "day", unit=.1, haze=400, clouds=.35, sun=(325, 52))
    M = _granite(w)
    w.ambient.default_value = 1.35
    TOP = 1.32
    for i in range(6):                                           # 계단
        w.box((0, (i * .34 + 2.9) / 2, i * .22), (1.96, 2.9 - i * .34, .218), M[(i * 3) % 4], bevel=.02)
    w.box((0, -3.4, -.3), (5.4, 7.2, .3), M[1])
    for s in (-1, 1):                                            # 통로 벽: 켜켜이 쌓은 돌
        for j in range(8):
            for i in range(4):
                w.box((s * 1.13, .05 + .38 + i * .74 - (j % 2) * .2, j * .47), (.3, .73, .46), M[(i * 2 + j * 3) % 4], bevel=.025)
        w.box((s * 1.45, 1.5, -.1), (.4, 3.6, 4.2), M[3])
        w.box((s * 2.75, -3.4, -.1), (.3, 7.2, 4.6), M[3])
    w.box((0, 1.5, 3.72), (3.2, 3.5, .4), M[1])
    w.box((0, -3.4, 4.3), (5.6, 7.4, .3), M[3])
    w.box((0, -7.1, -.1), (5.6, .3, 4.6), M[3])
    _stones(w, M, -2.6, 2.6, [0, .5, 1., 1.5, 2., 2.5, 3., 3.6, 4.3], -.12, .3, hole=(-.98, .98, 3.6), size=.75, seed=5)
    _stones(w, M, -1.3, 1.3, [TOP - .02, 1.85, 2.4, 2.9, 3.34, 3.8], 2.85, .36, hole=(-.66, .66, 3.34), size=.5, seed=7)
    # 밖: 볕 쨍쨍한 풀밭
    w.box((0, 103, TOP - .55), (300, 200.1, .5), w.paint("out", (.12, .19, .05), .95))
    w.box((0, 5.5, TOP - .1), (1.3, 5.4, .1), w.paint("path", (.45, .34, .21), .95, bump=(22, .8, .02)))
    Q.meadow(w, (-6, 6, 3.3, 18), 60000, .24, skip=lambda x, y: np.abs(x) < .6, season="summer", top=lambda x, y: TOP - .04 + 0 * np.asarray(x, float))
    Q.hills(w, season="summer")
    # 안쪽 얼음
    st = w.paint("st", (.55, .41, .18), .85)
    for s in (-1, 1):
        for k in range(3):
            if k:
                Q.ice_block(w, (s * (1.42 + .03 * k), -.95, .03 + k * .47), (.86, 1.1, .43), .03 * s, 5 + k + (s > 0) * 4, melt=.12)
            else:
                w.box((s * 1.42, -.95, .03), (.86, 1.1, .43), w.paint("farice", (.46, .67, .75), .22, bump=(6, .5, .01)), rot=.03 * s, bevel=.045)
        a, b = sorted((s * .95, s * 1.9))
        for z in (.45, .92, 1.40):
            _straw(w, (a, -1.55, z), (b, -.4, z + .07), 420, st, int(70 + z * 10 + s), .2)
    w.box((0, -6.8, 1.6), (3, .05, 2), w.light("fill", (1, .95, .87), 10))
    w.box((0, -2.4, 4.24), (2.4, 1.6, .03), w.light("topl", (.70, .87, 1), 4))
    # 짚 깐 얼음에 앉아 옆 얼음에 기대는 사람(뒷모습)
    for s in (-1, 1):
        Q.ice_block(w, (s * .39, -.75, .01), (.76, .62, .40), 0, 33 + s, melt=.10)
    w.box((0, -.75, .405), (1.5, .60, .03), st, bevel=.01)
    _straw(w, (-.76, -1.07, .42), (.76, -.45, .455), 800, st, 75, .2)
    Q.ice_block(w, (.45, -.72, .44), (.58, .46, .38), .06, 36, melt=.16)
    g, b, h = w.group((-.27, -.76, .44)), w.group((0, 0, 0)), w.group((0, 0, 0))
    b.parent = g
    h.parent = b
    h.location = w.v((0, 0, .47))
    cloth = w.paint("jeogori", (.62, .59, .49), .9, bump=(26, .4, .004))
    skin = w.paint("skin", (.50, .30, .20), .6)
    hair = w.paint("hair", (.018, .014, .012), .42, bump=(34, .5, .004))
    # 얼음 위에 퍼진 치마
    ca, cv = np.meshgrid(np.linspace(0, 2 * math.pi, 241), np.linspace(0, 1, 30))
    K = [0, .25, .5, .75, 1]
    cr = np.interp(cv, K, [.14, .19, .27, .33, .39]) * (1 + (.015 + .06 * cv) * np.cos(15 * ca + .9 * np.sin(3 * ca)) + .03 * cv * np.sin(4 * ca + 1))
    cz = np.interp(cv, K, [.26, .20, .125, .055, .012]) + .010 * cv * (1 + np.sin(15 * ca + .9 * np.sin(3 * ca)))
    _grid(w, "chima", cr * np.cos(ca), cr * np.sin(ca) * .78, cz, w.paint("chima", (.34, .08, .08), .92, bump=(30, .5, .004))).parent = g

    def soften(q, n=5):
        return np.convolve(np.pad(q, n // 2, "edge"), np.ones(n) / n, "valid")
    u = np.linspace(0, 1, 36)                                    # 저고리
    hw = soften(np.interp(u, [0, .35, .62, .8, .92, 1], [.185, .18, .19, .175, .10, .055]))
    hd = soften(np.interp(u, [0, .35, .62, .8, .92, 1], [.135, .13, .13, .11, .08, .055]))
    ta, tu = np.meshgrid(np.linspace(0, 2 * math.pi, 97), u)
    fold = 1 + .018 * np.sin(5 * ta + 9 * tu) + .015 * np.sin(11 * tu + 2 * ta)
    _grid(w, "jeogori", hw[:, None] * np.cos(ta) * fold, hd[:, None] * np.sin(ta) * fold, .19 + .29 * tu, cloth).parent = b
    w.line([(.058 * math.cos(a), .058 * math.sin(a), .475) for a in np.linspace(0, 2 * math.pi, 25)], .015, cloth).parent = b

    def sleeve(P, R):                                            # 불룩한 소매
        P = np.array(P, float)
        s = np.linspace(0, len(P) - 1, 44)
        C = np.stack([soften(np.interp(s, range(len(P)), P[:, k]), 9) for k in range(3)], -1)
        d = np.gradient(C, axis=0)
        d /= np.linalg.norm(d, axis=1, keepdims=True)
        n1 = np.cross(d, [.2, .9, .4])
        n1 /= np.linalg.norm(n1, axis=1, keepdims=True)
        n2 = np.cross(n1, d)
        a = np.linspace(0, 2 * math.pi, 33)
        rr = np.interp(s, range(len(R)), R)[:, None] * (1 + .05 * np.sin(3 * a[None] + 5 * s[:, None]) + .04 * np.sin(9 * s[:, None]))
        V = C[:, None] + n1[:, None] * (np.cos(a)[None] * rr)[..., None] + n2[:, None] * (np.sin(a)[None] * rr)[..., None]
        _grid(w, "sleeve", V[..., 0], V[..., 1], V[..., 2], cloth).parent = b
        w.ball(tuple(C[-1] + d[-1] * .025), .034, skin, parent=b, scale=(1.3, 1, .7))
    sleeve([(.13, 0, .37), (.304, .05, .511), (.58, .10, .557)], [.062, .075, .050])
    sleeve([(-.13, 0, .38), (-.25, -.01, .25), (-.27, .09, .13), (-.13, .20, .10)], [.062, .072, .078, .050])
    w.tube((0, 0, -.03), .045, .10, skin, parent=h)
    w.ball((0, .012, .14), .10, skin, parent=h, scale=(.88, 1.0, 1.18))
    w.ball((0, -.014, .155), .106, hair, parent=h, scale=(.92, 1.0, 1.12))
    w.ball((0, -.112, .078), .048, hair, parent=h, scale=(1.25, .85, .9))
    for s in (-1, 1):
        w.ball((s * .097, .018, .125), .022, skin, parent=h, scale=(.5, .8, 1.3))

    def go(t):
        k = ramp(t, .8, 2.2)                                     # 얼음에 팔을 얹고 스르르 기댄다
        b.rotation_euler.y = -.05 + .305 * k + .005 * math.sin(t * 1.7)
        h.rotation_euler = (.12 * (1 - k), .42 * ramp(t, 1.5, 2.8), 0)
    w.every(go)
    fog = w.soft("mist", (.85, .93, 1.), .10)
    r = np.random.default_rng(3)
    B = [(w.ball((0, 0, 0), .55, fog, scale=(1.2, 1, .65)), r.uniform(-1.3, 1.3), r.uniform(-1.9, -.2), r.uniform(0, 6)) for _ in range(3)]
    w.every(lambda t: [setattr(o, "location", w.v((x + .25 * math.sin(t * .4 + p), y, .25 + .05 * math.sin(t * .8 + p)))) for o, x, y, p in B])
    w.camera(0, dur, ((.16, -4.0, 1.25), (.04, 1.0, .78)), ((.0, -3.0, 1.12), (.04, 1.0, .62)), lens=27)
    return w
