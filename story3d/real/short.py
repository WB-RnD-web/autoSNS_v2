#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""새 화질 쇼츠 한 편 — 목소리와 땅 받기(prep) → 찍기(render.py) → 자막 · 이름표 · 소리 얹기(finish).

    python short.py check  eps/<이름>
    python short.py prep   eps/<이름> --work W          # 목소리 · 시간표 · 땅(W/geo)
    python render.py       eps/<이름> --work W          # 찍기(나눠 찍어도 된다)
    python short.py finish eps/<이름> --work W --out X.mp4

편 폴더: episode.json(제목 · 대사 · 소리) + scene.py(PLACES 받을 땅 · cuts 장면 나누기 · shot_<이름> 장면 · labels 이름표).
대사는 story3d 롱폼과 같은 꼴이라 목소리와 시간표는 build.py 를 그대로 쓴다.
"""
from __future__ import annotations

import argparse
import concurrent.futures as cf
import glob
import importlib.util
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
sys.path.insert(0, HERE)
W, H = 1080, 1920
LEN = (18., 40.)                                        # 쇼츠 길이(초)
AMB = ("wind", "sea", "river", "city", "birds", "night", "train", "deep", "engine", "crowd", "snow", "tense")
# 사용자가 싫다고 한 말과 AI 말투(12/28 "이딴 멘트 최악이야" · 12/13 · knowledge/02)
BAN = re.compile(r"긴 영상|풀 ?영상|답은 (왕별이|영상)|채널에서|구독|좋아요 눌|거짓말|실제 이야기|놀라운|여러분|알아보|살펴보|함께 떠나|지금 바로|과연|바로 이것")


def load(ep: str) -> dict:
    with open(os.path.join(ep, "episode.json"), encoding="utf-8") as f:
        return json.load(f)


def check(ep: str) -> list[str]:
    import sound
    d, out = load(ep), []
    for k in ("slug", "title", "head", "head_until", "about", "tags", "sources", "scenes", "amb", "cues"):
        if k not in d:
            out.append(f"{k} 가 없다")
    if out:
        return out
    if d["slug"] != os.path.basename(os.path.abspath(ep)):
        out.append("slug 와 폴더 이름이 다르다")
    if len(d["scenes"]) != 1:
        out.append("scenes 는 하나여야 한다(장면 나누기는 scene.py 가 한다)")
    L = d["scenes"][0]["lines"]
    if not 5 <= len(L) <= 12:
        out.append(f"대사가 {len(L)}줄")
    if len(d["title"]) > 60:
        out.append("제목이 60자를 넘는다")
    hd = d["head"].split("|")
    if len(hd) != 2 or any(len(re.sub("<.*?>", "", x)) > 12 for x in hd):
        out.append(f"화면 제목은 두 줄, 한 줄에 12자까지: {d['head']}")
    for i, x in enumerate(L):
        if re.search(r"[0-9A-Za-z]", x["say"]):
            out.append(f"{i}번 줄: 읽는 말에 숫자나 영어가 있다 — {x['say']}")
        for r in x["show"].split("|"):
            if len(re.sub("<.*?>", "", r)) > 14:
                out.append(f"{i}번 줄: 자막 한 줄이 14자를 넘는다 — {r}")
        if x["show"].count("|") > 1:
            out.append(f"{i}번 줄: 자막이 세 줄")
        for s in (x["say"], x["show"]):
            if BAN.search(s) or re.search(r"[·—–→]", s):
                out.append(f"{i}번 줄: 쓰지 않기로 한 말 — {s}")
    if BAN.search(d["title"] + d["head"] + d["about"]) or re.search(r"[·—–→]", d["title"] + d["head"]):
        out.append("제목이나 설명에 쓰지 않기로 한 말")
    if not d["sources"]:
        out.append("찾아본 곳이 없다")
    for a in d["amb"]:
        if a[0] not in AMB:
            out.append(f"'{a[0]}' 바탕 소리는 없다")
    for c in d["cues"]:
        if c[1] not in sound.SFX:
            out.append(f"'{c[1]}' 효과음은 없다")
    import build as B
    fake = {"dur": 60., "L": [{"s": i * 4., "e": i * 4. + 3} for i in range(len(L))]}
    for x in [a[1] for a in d["amb"]] + [a[2] for a in d["amb"]] + [c[0] for c in d["cues"]]:
        try:
            B.at(x, fake)
        except (ValueError, IndexError):
            out.append(f"소리 시각을 읽을 수 없다: {x}")
    if not os.path.isfile(os.path.join(ep, "scene.py")):
        out.append("scene.py 가 없다")
    return out


def scene(ep: str):
    """scene.py 를 bpy 없이 연다(PLACES · cuts · labels 만 볼 때). kit 은 shot_ 함수 안에서만 부른다."""
    sp = importlib.util.spec_from_file_location("scene", os.path.join(ep, "scene.py"))
    m = importlib.util.module_from_spec(sp)
    sp.loader.exec_module(m)
    return m


def geo(ep: str, d: str) -> None:
    """scene.PLACES — ("place", 이름, 위도, 경도, z, n, mul) · ("town" 또는 "roads", 이름, (서, 남, 동, 북)) · ("world",). 직접 받는 편은 scene.geo(d)."""
    import place
    m = scene(ep)
    with cf.ThreadPoolExecutor(4) as e:
        q = []
        for p in getattr(m, "PLACES", []):
            q.append(e.submit({"place": place.get, "town": place.buildings, "roads": place.roads, "world": place.world}[p[0]], d, *p[1:]))
        [x.result() for x in q]
    if hasattr(m, "geo"):
        m.geo(d)


def prep(ep: str, work: str, voice_only: bool = False) -> None:
    import build as B
    os.makedirs(work, exist_ok=True)
    tm = B.prepare(ep, work)
    print(f"목소리 {tm[0]['dur']:.1f}초 · {len(tm[0]['L'])}줄")
    if not LEN[0] <= tm[0]["dur"] <= LEN[1]:
        raise SystemExit(f"길이가 {tm[0]['dur']:.1f}초 — {LEN[0]:.0f}~{LEN[1]:.0f}초여야 한다")
    if not voice_only:
        m = os.path.join(work, "mix.wav")                      # 소리가 잘못된 편은 몇 시간 찍기 전에 여기서 멈춘다
        print(f"소리 {mix(ep, work, m):.1f} LUFS")
        os.remove(m)
        geo(ep, os.path.join(work, "geo"))


# ── 소리 ──
def mix(ep: str, work: str, out: str) -> float:
    import numpy as np
    import soundfile as sf
    from math import gcd
    from scipy.signal import butter, resample_poly, sosfilt
    import build as B
    import sound
    d = load(ep)
    with open(os.path.join(work, "timing.json"), encoding="utf-8") as f:
        e = json.load(f)[0]
    SR, end = sound.SR, e["dur"]
    N, M = int(end * SR), int(end * SR) + SR * 8
    K, R = sound._kit(np), np.random.default_rng(8)
    V, X, T = np.zeros(M), np.zeros(M), np.arange(M) / SR
    bp = lambda lo, hi: sosfilt(butter(2, [lo, hi], "band", fs=SR, output="sos"), R.standard_normal(M))
    sw = lambda f, ph=0.: .6 + .4 * np.sin(2 * np.pi * f * T + ph)

    def put(b, x, at, g):
        i = max(0, int(at * SR))
        x = np.squeeze(x)[:len(b) - i]
        b[i:i + len(x)] += g * x

    def chirp(f, s=.09):
        t = np.arange(int(s * SR)) / SR
        return np.sin(2 * np.pi * (f * t + 900 * t * t / s * np.sin(9 * t / s))) * np.sin(np.pi * t / s) ** 2
    for ln in e["L"]:
        x, sr = sf.read(os.path.join(work, "wav", ln["w"] + ".wav"))
        g = gcd(SR, sr)
        x = resample_poly(x, SR // g, sr // g)
        put(V, x / np.sqrt(np.mean(x[np.abs(x) > .02] ** 2)) * .15, ln["s"], 1)
    for nm, a, b, g in d["amb"]:
        a, b = B.at(a, e), B.at(b, e) if b != "D" else end + 1
        en = np.interp(T, [a - .25, a + .15, b - .15, b + .15], [0, g, g, 0])
        if nm == "wind":
            X += (bp(250, 900) * sw(.17) + bp(900, 2200) * .4 * sw(.23, 1)) * en
        elif nm == "sea":
            X += (bp(200, 1200) * (.35 + .65 * np.sin(2 * np.pi * .11 * T) ** 4) + bp(1200, 5000) * .35 * np.sin(2 * np.pi * .11 * T + .5) ** 8) * en
        elif nm == "river":
            X += (bp(60, 260) * 1.2 * sw(.23) + bp(500, 2600) * .3 * sw(.31, 1)) * en
        elif nm == "city":
            X += (bp(50, 220) * 1.3 * sw(.09) + bp(400, 1400) * .22 * sw(.13, 2)) * en
        elif nm == "deep":
            X += (bp(30, 90) * 2.2 + bp(90, 260) * .5 * sw(.1)) * en
        elif nm == "engine":
            X += (bp(70, 180) * 1.6 * (.8 + .2 * np.sin(2 * np.pi * 19 * T))) * en
        elif nm == "crowd":
            X += (bp(300, 900) * sw(1.7) * sw(.7, 2) + bp(900, 2600) * .4 * sw(2.3, 1)) * en
        elif nm == "snow":
            X += bp(2500, 7000) * .5 * sw(.13) * en + bp(200, 700) * .7 * sw(.19) * en
        elif nm == "tense":
            X += (np.sin(2 * np.pi * 55 * T) + .5 * np.sin(2 * np.pi * 82.4 * T) + .35 * np.sin(2 * np.pi * 110.3 * T)) * .7 * sw(.35) * en
        elif nm == "train":
            X += bp(80, 400) * 1.2 * en
            for t in np.arange(a, min(b, end), .62):
                for q in (0, .11):
                    put(X, K["thud"](130, .16), t + q, g * 2.2)
        elif nm == "birds":
            t = a + .3
            while t < min(b, end):
                for q in range(R.integers(1, 4)):
                    put(X, chirp(3300 + R.random() * 700), t + q * .13, g)
                t += R.uniform(1.2, 2.6)
        elif nm == "night":
            X += np.sin(2 * np.pi * 4300 * T) * (np.sin(2 * np.pi * 17 * T) > .2) * (np.sin(2 * np.pi * .8 * T) > -.2) * .35 * en
    for c in d["cues"]:
        lim = sound.SFX[c[1]]
        ar = [min(hi, max(lo, float(v))) for v, (lo, hi) in zip(c[3:], lim) if v is not None]
        put(X, K[c[1]](*ar), B.at(c[0], e), min(.8, max(0., float(c[2]))))
    r = lambda b, a, c: 20 * np.log10(np.sqrt(np.mean(b[int(a * SR):int(c * SR)] ** 2)) + 1e-9)
    duck, tt = np.ones(len(X)), np.arange(len(X)) / SR             # 말하는 동안 바탕 소리와 효과음을 목소리보다 9dB 아래로 내린다
    for x in e["L"]:
        q = r(V * 1.25, x["s"], x["e"]) - r(X, x["s"], x["e"])
        if q < 9:
            k = 10 ** ((q - 9) / 20)
            duck = np.minimum(duck, np.interp(tt, [x["s"] - .22, x["s"] - .04, x["e"], x["e"] + .25], [1, k, k, 1]))
    X = X * duck
    y = np.tanh((V * 1.25 + X)[:N] * 1.1)
    y[-400:] *= np.linspace(1, 0, 400)
    tmp = out[:-4] + "_d.wav"
    sf.write(tmp, y, SR)
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", tmp, "-af", f"loudnorm=I=-14.5:TP=-1.5:LRA=11,atrim=0:{end}", "-ar", "48000", "-ac", "2", out], check=True, timeout=300)
    os.remove(tmp)
    gap = min(r(V * 1.25, x["s"], x["e"]) - r(X, x["s"], x["e"]) for x in e["L"])
    if gap < 7:
        raise SystemExit(f"목소리가 바탕 소리에 묻힌다({gap:.1f}dB — 7dB는 커야 한다)")
    lu = sound.loudness(out)
    if lu is None or not -18 <= lu <= -12:
        raise SystemExit(f"소리 크기가 이상하다: {lu} LUFS")
    return lu


# ── 글자 ──
def sprites(ep: str, work: str, labels: list, fresh: bool = True) -> dict:
    import numpy as np
    from PIL import Image
    d = load(ep)
    with open(os.path.join(work, "timing.json"), encoding="utf-8") as f:
        L = json.load(f)[0]["L"]
    o = os.path.join(work, "sp")
    job = {"out": o, "head": d["head"], "lines": [x["c"] for x in L], "pins": [x[0] for x in labels]}
    with open(os.path.join(work, "sp.json"), "w", encoding="utf-8") as f:
        json.dump(job, f, ensure_ascii=False)
    subprocess.run(["node", os.path.join(HERE, "sp.cjs"), os.path.join(work, "sp.json")], check=True, timeout=300)
    sp = {}
    for p in glob.glob(os.path.join(o, "*.png")):
        a = np.asarray(Image.open(p).convert("RGBA")).astype("f4") / 255
        n = os.path.basename(p)[:-4]
        if n[0] == "p":
            sp[n] = (0, 0, a)
        else:
            ys, xs = np.where(a[..., 3] > 0)
            if xs.min() < 20 or xs.max() > W - 20:
                raise SystemExit(f"글자가 화면 밖으로 나간다 {n} ({xs.min()}~{xs.max()})")
            sp[n] = (int(xs.min()), int(ys.min()), a[ys.min():ys.max() + 1, xs.min():xs.max() + 1])
    return sp


class Dress:
    """찍은 그림 한 장에 자막 · 제목 · 이름표를 얹는다."""
    def __init__(s, ep: str, work: str):
        import render as RR
        s.d = load(ep)
        with open(os.path.join(work, "timing.json"), encoding="utf-8") as f:
            s.T = T = RR.Time(json.load(f))
        s.m = scene(ep)
        s.labels = s.m.labels(T) if hasattr(s.m, "labels") else []    # [(글자, 이름표 자리, 시작, 끝)] 영상 시각
        s.cuts = list(s.m.cuts(T))
        s.sp = sprites(ep, work, s.labels)
        s.until = T.X(s.d["head_until"]) if s.d["head_until"] >= 0 else 0

    def frame(s, p: str, t: float):
        import numpy as np
        from PIL import Image
        a = Image.open(p).convert("RGB") if os.path.isfile(p) else Image.new("RGB", (W, H))
        if a.size != (W, H):
            a = a.resize((W, H), Image.LANCZOS)
        im = np.asarray(a).astype("f4").copy()
        with open(p[:-3] + "json", encoding="utf-8") as f:
            pin = json.load(f)

        def put(a, x, y, al=1.):
            h, w = a.shape[:2]
            x, y = int(round(x)), int(round(y))
            x0, y0, x1, y1 = max(0, x), max(0, y), min(W, x + w), min(H, y + h)
            if x1 <= x0 or y1 <= y0 or al <= 0:
                return
            q = a[y0 - y:y1 - y, x0 - x:x1 - x]
            k, r = q[..., 3:] * al, im[y0:y1, x0:x1]
            r[:] = r * (1 - k) + q[..., :3] * k * 255
        fade = lambda a, b, z=.12: float(np.clip(min((t - a) / z, (b - t) / z), 0, 1))
        T, sp, bad, box = s.T, s.sp, [], []
        n = len(T.rows)
        k = max([i for i in range(n) if not i or t >= T.L(i) - .08])
        cx, cy, c = sp[f"c{k}"]
        zone = [(cy, cy + c.shape[0], "자막")] + ([(sp["t"][1], sp["t"][1] + sp["t"][2].shape[0], "제목")] if t < s.until else [])
        for i, (tx, key, a0, a1) in enumerate(s.labels):
            if a0 <= t <= a1 and key in pin:
                g = sp[f"p{i}"][2]
                x, y = pin[key][0] * W - g.shape[1] / 2, pin[key][1] * H - g.shape[0] + 12
                f = fade(a0, a1)
                put(g, x, y, f)
                if f >= 1:
                    q = (x + 14, y + 8, x + g.shape[1] - 14, y + g.shape[0] - 8)
                    if q[0] < 8 or q[2] > W - 8 or q[1] < 60 or q[3] > H - 40:
                        bad.append(f"이름표 '{tx}' 화면 밖({t:.1f}초 · {x:.0f},{y:.0f})")
                    for z0, z1, w_ in zone:
                        if q[1] < z1 - 6 and q[3] - 60 > z0 + 6:
                            bad.append(f"이름표 '{tx}' {w_}와 겹침({t:.1f}초 · {y:.0f})")
                    for o, r in box:
                        if q[0] < r[2] and r[0] < q[2] and q[1] < r[3] - 70 and r[1] < q[3] - 70:
                            bad.append(f"이름표 '{tx}' '{o}' 겹침({t:.1f}초)")
                    box.append((tx, q))
        if t < s.until + .12:
            x, y, g = sp["t"]
            put(g, x, y, min(1., (s.until + .12 - t) / .12))
        q = min(1., max(0., t - T.L(k) + .08) / .10) if k else 1.
        put(c, cx, cy + (1 - q) * 14, q)
        return np.clip(im, 0, 255).astype("u1"), bad


def once(warn: list) -> list:
    seen = {}
    for x in warn:
        seen.setdefault(x.split("(")[0], x)
    return list(seen.values())


def labels(ep: str, work: str, fps: int, frames: str) -> list[str]:
    """영상 처음부터 끝까지 이름표가 자막에 겹치거나 화면 밖으로 나가는 데가 없나(render.py --pins 로 적은 자리)."""
    import render as RR
    D = Dress(ep, work)
    F = [(p[:-4] + "jpg", (f0 + int(os.path.basename(p)[:-5])) / fps) for nm, f0, n in RR.frames(D.cuts, fps) for p in sorted(glob.glob(os.path.join(work, frames, nm, "*.json")))]
    if not F:
        raise SystemExit("적어 둔 이름표 자리가 없다 — render.py --pins 6 부터")
    F = [x for x in F if any(a0 <= x[1] <= a1 for _, _, a0, a1 in D.labels)]
    return once([b for p, t in F for b in D.frame(p, t)[1]])


def sheet(ep: str, work: str, out: str, fps: int, frames: str, cols: int = 4) -> list[str]:
    """몇 장만 찍어 놓고 글자까지 얹어 한 장으로 본다."""
    from PIL import Image
    import render as RR
    D = Dress(ep, work)
    G, warn = [], []
    for nm, f0, n in RR.frames(D.cuts, fps):
        for p in sorted(glob.glob(os.path.join(work, frames, nm, "*.jpg"))):
            a, bad = D.frame(p, (f0 + int(os.path.basename(p)[:-4])) / fps)
            G.append(Image.fromarray(a).resize((360, 640), Image.LANCZOS))
            warn += bad
    im = Image.new("RGB", (360 * cols, 640 * ((len(G) + cols - 1) // cols)))
    for i, g in enumerate(G):
        im.paste(g, (i % cols * 360, i // cols * 640))
    im.save(out, quality=90)
    return once(warn)


def finish(ep: str, work: str, out: str, fps: int, frames: str = "frames", quick: bool = False) -> dict:
    import render as RR
    D = Dress(ep, work)
    wav = os.path.join(work, "mix.wav")
    lu = mix(ep, work, wav)
    files = []
    for nm, f0, n in RR.frames(D.cuts, fps):
        for f in range(n):
            p = os.path.join(work, frames, nm, f"{f:04d}.jpg")
            if not os.path.isfile(p):
                raise SystemExit(f"찍은 그림이 빠졌다 {nm} {f}")
            files.append(p)
    enc = subprocess.Popen(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(fps), "-i", "-", "-i", wav,
                            "-c:v", "libx264", "-crf", "24" if quick else "17", "-preset", "veryfast" if quick else "medium", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", out], stdin=subprocess.PIPE)
    warn = []
    with cf.ThreadPoolExecutor(4) as e:
        for k in range(0, len(files), 24):
            for a, bad in e.map(lambda i: D.frame(files[i], i / fps), range(k, min(len(files), k + 24))):
                enc.stdin.write(a.tobytes())
                warn += bad
    enc.stdin.close()
    if enc.wait():
        raise SystemExit("ffmpeg 실패")
    info = {"sec": round(D.T.end, 2), "lufs": lu, "frames": len(files), "warn": once(warn), "mb": round(os.path.getsize(out) / 1e6, 1)}
    print(json.dumps(info, ensure_ascii=False))
    return info


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("cmd", choices=["check", "prep", "voice", "finish", "sound", "sheet", "labels", "geo"])
    ap.add_argument("ep")
    ap.add_argument("--work")
    ap.add_argument("--out")
    ap.add_argument("--fps", type=int, default=24)
    ap.add_argument("--frames", default="frames")
    ap.add_argument("--quick", action="store_true")
    ap.add_argument("--info")
    a = ap.parse_args()
    ep = os.path.abspath(a.ep)
    er = check(ep)
    if er:
        print("\n".join("✗ " + x for x in er))
        return 1
    if a.cmd == "check":
        print("✅ 검사 통과")
        return 0
    work = os.path.abspath(a.work)
    if a.cmd in ("prep", "voice"):
        prep(ep, work, a.cmd == "voice")
    elif a.cmd == "geo":
        geo(ep, os.path.join(work, "geo"))
    elif a.cmd == "sheet":
        print("\n".join("✗ " + x for x in sheet(ep, work, os.path.abspath(a.out), a.fps, a.frames)) or "이름표 자리 괜찮다")
    elif a.cmd == "labels":
        bad = labels(ep, work, a.fps, a.frames)
        print("\n".join("✗ " + x for x in bad) or "이름표 자리 괜찮다")
        return 1 if bad else 0
    elif a.cmd == "sound":
        print(mix(ep, work, os.path.join(work, "mix.wav")))
    else:
        r = finish(ep, work, os.path.abspath(a.out), a.fps, a.frames, a.quick)
        if a.info:
            with open(a.info, "w", encoding="utf-8") as f:
                json.dump(r, f, ensure_ascii=False)
        for x in r["warn"]:                                    # 이름표 하나 때문에 그날 편을 빼지는 않는다. 눈에 띄게만 적는다
            print("::warning::" + x)
    return 0


if __name__ == "__main__":
    sys.exit(main())
