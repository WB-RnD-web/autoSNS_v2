"""3D 이야기 롱폼의 소리 — 목소리 + 장면이 부른 효과음(cues) + 피아노(CC BY)를 섞는다.

효과음은 전부 여기서 숫자로 만든다(남의 소리 파일을 쓰지 않는다). 장면의 cues 는 [[시각, 이름, 크기, …], …] 이고
이름은 SFX 에 있는 것만 된다. 봇이 쓴 숫자라서 범위를 벗어나면 잘라 쓴다.
"""
from __future__ import annotations

import json
import os
import subprocess
from math import gcd

SR = 48000
HERE = os.path.dirname(os.path.abspath(__file__))
MUSIC = os.path.join(HERE, "..", "pipeline", "assets", "radio", "gymnopedie1.mp3")          # 출처를 꼭 적는 곡(CC BY 4.0)
# 유튜브 오디오 보관함 곡(출처 표기 필요 없음) — 잠겨 있고 워크플로가 푼다(tools/bgm_pack.py unpack). 못 풀었으면 MUSIC 으로 간다
BGM = os.path.join(HERE, "..", "pipeline", "assets", "bgm", "_plain")


def track(name: str) -> tuple[str, str]:
    """(곡 파일, 이름). 이름이 비었거나 파일이 없으면 짐노페디."""
    p = os.path.join(BGM, f"{name}.mp3") if name else ""
    return (p, name) if p and os.path.isfile(p) else (MUSIC, "gymnopedie1")


def _kit(np):
    from scipy.signal import butter, sosfilt
    R = np.random.default_rng(3)

    def t(d):
        return np.arange(int(d * SR)) / SR

    def env(x, a=.005, r=.05):
        n = len(x)
        e = np.ones(n)
        A, B = min(n, int(a * SR)), min(n, int(r * SR))
        if A:
            e[:A] = np.linspace(0, 1, A)
        if B:
            e[-B:] *= np.linspace(1, 0, B)
        return x * e

    def nz(d, lo=None, hi=None):
        x = R.standard_normal(int(d * SR))
        if lo and hi:
            x = sosfilt(butter(2, [lo, hi], "band", fs=SR, output="sos"), x)
        elif lo:
            x = sosfilt(butter(2, lo, "low", fs=SR, output="sos"), x)
        return x / (np.abs(x).max() + 1e-9)

    def sin(f, u):
        return np.sin(2 * np.pi * f * u)

    def bell(f=1318.5, d=1.1):
        u = t(d)
        return env(.5 * sin(f, u) * np.exp(-5 * u) + .27 * sin(f * 1.498, u) * np.exp(-7 * u) + .13 * sin(f * 2, u) * np.exp(-10 * u))

    def pop(f=420):
        u = t(.16)
        return env(np.sin(2 * np.pi * (f * u + f * 3.2 * u * u)) * np.exp(-22 * u), .003, .03)

    def thud(f=70, d=.5):
        u = t(d)
        return env(np.sin(2 * np.pi * (f * u - 30 * u * u)) * np.exp(-9 * u) + .25 * nz(d, 200) * np.exp(-30 * u), .002, .05)

    def whoosh(d=1.2, lo=300, hi=2500):
        return nz(d, lo, max(hi, lo * 1.5)) * np.sin(np.pi * t(d) / d) ** 2

    def flap():
        return nz(.05, 1500, 6000) * np.exp(-60 * t(.05))

    def coin():
        u = t(.35)
        f = 2300 + R.random() * 900
        return env((sin(f, u) + .6 * sin(1.52 * f, u)) * np.exp(-16 * u) * .5, .001, .05)

    def sad():
        out = np.zeros(int(1.3 * SR))
        for i, f in enumerate((392, 349, 294)):
            u = t(.42 + .3 * (i == 2))
            x = env((sin(f, u) + .35 * sin(2 * f, u)) * .5 * np.exp(-2.4 * u), .02, .1)
            k = int(i * .27 * SR)
            out[k:k + len(x)] += x[:len(out) - k]
        return out

    def wind(d=3, lo=300, a=1., r=1.):
        return env(nz(d, lo), min(a, d / 2), min(r, d / 2))

    def siren(d=3):
        u = t(d)
        return env(np.sin(2 * np.pi * np.cumsum(690 + 150 * np.sin(2 * np.pi * .55 * u)) / SR) * np.linspace(0, 1, len(u)), .4, .7)

    def clang():
        u = t(.8)
        return env(sum(sin(f, u) for f in (523, 811, 1370)) * np.exp(-6 * u) * .3, .001, .1)

    def beep(f=880):
        return env(sin(f, t(.16)) * .5, .005, .03)

    def horn(f=110, d=2.2):
        u = t(d)
        return env(sum(sin(f * k, u) / k for k in (1, 2, 3, 4)) * .5 * (1 + .08 * sin(5, u)), .25, .7)

    def rise(d=2, lo=180, hi=720):
        u = t(d)
        return env(np.sin(2 * np.pi * np.cumsum(lo + (hi - lo) * (u / d) ** 2) / SR) * .5, .3, .08)

    def drip(f=900):
        u = t(.12)
        return env(np.sin(2 * np.pi * (f * u + 2600 * u * u)) * np.exp(-28 * u), .002, .02)

    def tick():
        return nz(.03, 2500, 7000) * np.exp(-140 * t(.03))

    return {"bell": bell, "pop": pop, "thud": thud, "whoosh": whoosh, "flap": flap, "coin": coin, "sad": sad, "wind": wind,
            "siren": siren, "clang": clang, "beep": beep, "horn": horn, "rise": rise, "drip": drip, "tick": tick}


# 이름: 뒤에 오는 숫자들의 (가장 작은 값, 가장 큰 값) — 넘으면 잘라 쓴다
SFX = {"bell": [(200, 3000), (.2, 3)], "pop": [(120, 1600)], "thud": [(35, 260), (.1, 1.5)],
       "whoosh": [(.2, 6), (60, 3000), (300, 9000)], "flap": [], "coin": [], "sad": [],
       "wind": [(.5, 120), (60, 2000), (.1, 6), (.1, 6)], "siren": [(1, 20)], "clang": [], "beep": [(200, 2000)],
       "horn": [(60, 400), (.5, 5)], "rise": [(.4, 8), (60, 900), (120, 2000)], "drip": [(300, 2000)], "tick": []}
MAX_CUES = 400


def cue_problems(name: str, cues, dur: float) -> list[str]:
    out = []
    if not isinstance(cues, list):
        return [f"{name}: cues 가 목록이 아니다"]
    if len(cues) > MAX_CUES:
        out.append(f"{name}: 소리가 {len(cues)}개 — {MAX_CUES}개까지")
    for c in cues[:MAX_CUES]:
        if not (isinstance(c, list) and len(c) >= 3 and isinstance(c[0], (int, float)) and isinstance(c[2], (int, float))):
            out.append(f"{name}: 소리는 [시각, 이름, 크기, …] 꼴 — {str(c)[:60]}")
        elif c[1] not in SFX:
            out.append(f"{name}: '{c[1]}' 소리는 없다(있는 것: {', '.join(SFX)})")
        elif not -1 <= c[0] <= dur + .5:
            out.append(f"{name}: '{c[1]}' 시각 {c[0]:.1f}초가 장면({dur:.1f}초) 밖이다")
    return out[:12]


def mix(timing: list[dict], cues: dict, wav_dir: str, out: str, music: str = "") -> dict:
    music, song = track(music)
    import numpy as np
    import soundfile as sf
    from scipy.signal import resample_poly
    kit = _kit(np)
    tot = timing[-1]["off"] + timing[-1]["dur"]
    N = int(tot * SR) + SR
    V, FX = np.zeros(N, np.float32), np.zeros(N, np.float32)

    def put(buf, x, at, g=1.):
        i = max(0, int(at * SR))
        if i < N:
            x = x[:N - i]
            buf[i:i + len(x)] += g * x.astype(np.float32)

    for e in timing:
        for ln in e["L"]:
            w, sr = sf.read(os.path.join(wav_dir, ln["w"] + ".wav"), dtype="float32")
            g = gcd(SR, sr)
            put(V, resample_poly(w, SR // g, sr // g), e["off"] + ln["s"])
        for c in cues.get(e["n"]) or []:
            lim = SFX[c[1]]
            args = [min(hi, max(lo, float(a))) for a, (lo, hi) in zip(c[3:], lim) if a is not None]
            put(FX, kit[c[1]](*args), e["off"] + float(c[0]), min(.8, max(0., float(c[2]))))
    d = os.path.dirname(os.path.abspath(out))
    v, fx = os.path.join(d, "_v.wav"), os.path.join(d, "_fx.wav")
    sf.write(v, V, SR)
    sf.write(fx, np.clip(FX, -1, 1), SR)
    f = (f"[0:a]loudnorm=I=-15:TP=-2:LRA=9,aresample={SR},asplit=2[v][sc];[1:a]volume=0.62[fx];"
         f"[2:a]atrim=0:{tot + 1:.2f},aresample={SR},aformat=channel_layouts=mono,volume=-15dB,afade=t=in:d=3,"
         f"afade=t=out:st={tot - 4:.2f}:d=4[m];[m][sc]sidechaincompress=threshold=0.03:ratio=3:attack=120:release=1200[md];"
         f"[v][fx][md]amix=inputs=3:duration=first:normalize=0,alimiter=limit=0.89,atrim=0:{tot:.3f}[o]")
    subprocess.run(["ffmpeg", "-nostdin", "-y", "-v", "error", "-i", v, "-i", fx, "-stream_loop", "-1", "-i", music,
                    "-filter_complex", f, "-map", "[o]", "-ac", "2", "-ar", str(SR), out], check=True, timeout=600)
    for p in (v, fx):
        os.remove(p)
    return {"sec": round(tot, 2), "voice_peak": round(float(np.abs(V).max()), 2), "fx_peak": round(float(np.abs(FX).max()), 2), "music": song}


def seconds(path: str) -> float:
    """소리 길이(초)."""
    import soundfile as sf
    return sf.info(path).duration


def loudness(path: str) -> float | None:
    """섞은 소리 크기(LUFS)."""
    import re
    r = subprocess.run(["ffmpeg", "-nostdin", "-hide_banner", "-i", path, "-af", "ebur128", "-f", "null", "-"],
                       capture_output=True, text=True, timeout=600)
    m = re.findall(r"I:\s+(-?[\d.]+) LUFS", r.stderr)
    return float(m[-1]) if m else None


if __name__ == "__main__":
    print(json.dumps(list(SFX), ensure_ascii=False))
