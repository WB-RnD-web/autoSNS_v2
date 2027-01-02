#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""3D 이야기 롱폼 — 편 폴더 하나로 영상까지 만든다(집 장비 없이 CPU만 · 2026-12-26).

편 폴더(eps/<이름>/): episode.json(제목·대본·썸네일·찾아본 곳) + s_<장면>.js(3D 장면)
    python story3d/build.py check  story3d/eps/lotto14                       # 대본·장면 코드 기계 검사(그림은 안 띄운다)
    python story3d/build.py stills story3d/eps/lotto14 --work W              # 장면마다 줄마다 두 장씩 찍어 한 판으로
    python story3d/build.py all    story3d/eps/lotto14 --work W --pr 1.5     # 목소리 → 시간표 → 렌더 → 소리 → 썸네일 → mp4

순서: 목소리(공개 모델 Supertonic-3 의 F2 · 라디오와 같은 목소리) → 줄 길이로 시간표(timing.json) → 24장/초 렌더 → 소리 → 묶기.
화면은 1280x720 으로 짜고 --pr 1.5 면 1920x1080 으로 찍는다.
"""
from __future__ import annotations

import argparse
import concurrent.futures as cf
import glob
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import shapes  # noqa: E402
import sound  # noqa: E402

FPS = 24
VOICE, STEPS = "F2", 10          # 꼴에 목소리가 안 적힌 편(첫 편)
SHOT = os.path.join(HERE, "kit", "shot.js")
SLACK = 1.12                    # 줄 수 · 글자 · 길이는 꼴마다 다르다(shapes.py). 봇이 조금 넘친 것은 봐준다
CPS = {"F2": 7.1, "M1": 6.4}    # 1초에 읽는 글자(빈칸 포함 · 줄마다 앞뒤 .46초는 따로) — 12/26 잰 값
SHOW_MAX = 28                   # 화면 한 줄 글자
JS_MAX = 40_000

# ★12/26 사용자 "실제 이야기에요! 거짓말은 없어요 같은거를 말할거는 없다 · 운전중에 영상보지말고 듣기만하세요 도 좀 그렇네"
APOLOGY = ("지어낸", "거짓말은 없", "거짓말이 아니", "실제 이야기", "실제로 있었던 이야기", "실화예", "실화입", "진짜 있었던 이야기",
           "사실만 말", "제 생각이에요", "운전하시는 분", "운전 중", "운전중", "화면 안 보셔도", "듣기만 하", "운세 말고", "운세 얘기 말고", "운세 이야기 말고",
           # ★12/28 사용자 "답은 왕별이 긴 영상에 있어요 이딴 멘트 최악이야": 다른 영상으로 가라는 안내는 하지 않는다. 이야기를 궁금한 데서 끊는다
           "긴 영상에", "긴 영상으로", "본편에", "본편으로", "영상에 있어요", "영상에서 확인", "링크를 눌", "링크 눌")
AI_TALK = ("에 대해 알아보", "알아보겠습니다", "살펴보겠습니다", "살펴볼까요", "결론적으로", "뿐만 아니라", "그뿐만", "놀랍게도", "흥미롭게도",
           "주목할", "중요한 점은", "핵심은", "정리하자면", "정리하면", "요약하", "시사하", "의미합니다", "여정", "선사", "펼쳐집니다",
           "그것은 바로", "다름 아닌", "단순한", "첫째", "둘째", "셋째", "함께 떠나", "상상해 보세요", "충격적")
YOUTH = ("ㅋㅋ", "레전드", "꿀팁", "갓생", "S급", "대박 사건", "실화냐", "소름")
MARKS = "·—–→←…•※"
JS_BAD = (r"\bfetch\b", r"XMLHttpRequest", r"WebSocket", r"\bimport\s*\(", r"\beval\b", r"\bFunction\s*\(", r"localStorage", r"sessionStorage",
          r"document\.cookie", r"window\.open", r"\blocation\b", r"navigator\.", r"\bWorker\b", r"postMessage", r"innerHTML",
          r"createElement\(\s*['\"](?:script|iframe|img|link)", r"https?://", r"Math\.random", r"Date\.now", r"new Date", r"performance\.now",
          r"requestAnimationFrame", r"setTimeout", r"setInterval")
_EXPR = re.compile(r"^(?:([LX])(\d{1,2})|(D))?([+-](?:\d+(?:\.\d+)?|\.\d+))?$")


def load(ep: str) -> dict:
    with open(os.path.join(ep, "episode.json"), encoding="utf-8") as f:
        return json.load(f)


def span(d: dict, k: str) -> tuple:
    """이 편의 범위(lines · chars · scenes · minutes). 꼴이 안 적힌 첫 편은 넉넉히."""
    if not d.get("shape"):
        return {"lines": (22, 75), "chars": (800, 2700), "scenes": (3, 7), "minutes": (2.2, 9.)}[k]
    a, b = shapes.of(d)[k]
    return (a, b) if k == "scenes" else (a / SLACK, b * SLACK)


def voice_of(d: dict, ln: dict) -> str:
    """이 줄을 읽는 목소리."""
    if not d.get("shape"):
        return VOICE
    s = shapes.of(d)
    return s["second"] if ln.get("who") == 2 and s.get("second") else s["voice"]


def plain(s: str) -> str:
    return re.sub(r"<[^>]*>", "", s)


# ── 기계 검사 ───────────────────────────────────────────
def guess_minutes(d: dict) -> float:
    """목소리를 만들기 전에 어림하는 길이(분)."""
    ls = [ln for s in d["scenes"] for ln in s["lines"]]
    return (sum(len(ln["say"]) / CPS[voice_of(d, ln)] + .46 + float(ln.get("gap", .45)) for ln in ls) + 1.4 * len(d["scenes"])) / 60


def check_script(d: dict) -> list[str]:
    """대본 검사. 봇이 쓴 글이 여기서 걸리면 고쳐 쓴다."""
    out: list[str] = []
    if d.get("shape") and d["shape"] not in shapes.SHAPES:
        out.append(f"shape 는 {list(shapes.SHAPES)} 가운데 하나")
    two = bool(d.get("shape") and shapes.of(d).get("second"))
    for k in ("slug", "title", "topic", "about"):
        if not str(d.get(k) or "").strip():
            out.append(f"{k} 가 비었다")
    if not re.fullmatch(r"[a-z0-9][a-z0-9-]{2,40}", str(d.get("slug") or "")):
        out.append("slug 는 영어 소문자·숫자·- 로 3~41자")
    if not 8 <= len(str(d.get("title") or "")) <= 45:
        out.append("title 은 8~45자")
    th = d.get("thumb") or {}
    for k, n in (("big", 9), ("small", 14)):
        if not 2 <= len(str(th.get(k) or "")) <= n:
            out.append(f"thumb.{k} 는 2~{n}자")
    src = d.get("sources")
    if not isinstance(src, list) or not src or not all(isinstance(s, dict) and str(s.get("title") or "").strip()
                                                      and re.match(r"https?://\S+$", str(s.get("url") or "")) for s in src):
        out.append("sources: title·url 이 있는 목록")
    sc = d.get("scenes")
    a, b = span(d, "scenes")
    if not isinstance(sc, list) or not a <= len(sc) <= b:
        return out + [f"scenes 는 {a}~{b}개"]
    names = [str(s.get("name") or "") for s in sc]
    if len(set(names)) != len(names) or not all(re.fullmatch(r"[a-z][a-z0-9_]{1,15}", n) for n in names):
        out.append("장면 name 은 영어 소문자 2~16자, 서로 달라야 한다")
    say_all, n_lines = "", 0
    for s in sc:
        L = s.get("lines")
        if not isinstance(L, list) or not 2 <= len(L) <= 26:
            out.append(f"{s.get('name')}: lines 는 2~26개")
            continue
        for i, ln in enumerate(L):
            at = f"{s['name']}[{i}]"
            say, show = str(ln.get("say") or "").strip(), str(ln.get("show") or "").strip()
            n_lines += 1
            say_all += say
            if not 3 <= len(say) <= 130:
                out.append(f"{at}: say 는 3~130자(지금 {len(say)}자)")
            if re.search(r"[0-9A-Za-z%]", say):
                out.append(f"{at}: say 에는 숫자·영어를 쓰지 않는다. 읽는 소리대로 한글로 — '{say[:40]}'")
            if not show:
                out.append(f"{at}: show 가 비었다")
            rows = plain(show).split("|")
            if len(rows) > 2 or any(len(r) > SHOW_MAX for r in rows):
                out.append(f"{at}: show 는 두 줄까지, 한 줄 {SHOW_MAX}자까지 — '{plain(show)[:60]}'")
            if re.sub(r"</?b>", "", show) != plain(show) or show.count("<b>") != show.count("</b>"):
                out.append(f"{at}: show 에는 <b></b> 만 쓴다")
            if re.search(r"[*#`_\\\n]", show):
                out.append(f"{at}: show 의 강조는 <b>…</b>, 줄 나누기는 | 하나다(*, #, 줄바꿈 글자가 화면에 그대로 찍힌다)")
            for t in (say, plain(show)):
                bad = [w for w in APOLOGY + AI_TALK + YOUTH if w in t] + [c for c in MARKS if c in t]
                if bad:
                    out.append(f"{at}: 쓰지 않는 말 {bad} — '{t[:50]}'")
            if ln.get("who") not in (None, 1, 2) or ln.get("who") == 2 and not two:
                out.append(f"{at}: who 는 둘이 말하는 꼴에서만 1 이나 2")
            g = ln.get("gap", .45)
            if not isinstance(g, (int, float)) or not 0 <= g <= 8:
                out.append(f"{at}: gap 은 0~8초")
    a, b = span(d, "lines")
    if not a <= n_lines <= b:
        out.append(f"줄 수 {n_lines} — {a:.0f}~{b:.0f}줄")
    a, b = span(d, "chars")
    if not a <= len(say_all) <= b:
        out.append(f"읽는 글자 {len(say_all):,}자 — {a:,.0f}~{b:,.0f}자")
    if d.get("shape") and not out:
        g, (a, b) = guess_minutes(d), shapes.of(d)["minutes"]
        if not a * .96 <= g <= b * 1.04:      # 어림이라 조금은 봐준다. 말을 늘려 풀어 쓴 줄 때문에 쉬는 틈을 줄이지 않게(12/29)
            out.append(f"어림 길이 {g:.1f}분 — {a}~{b}분. 줄을 더하거나 빼고, gap 도 본다")
    if two and sum(ln.get("who") == 2 for s in sc for ln in s.get("lines") or [] if isinstance(ln, dict)) < n_lines * .3:
        out.append("둘이 주고받는 꼴인데 둘째 사람(who 2) 줄이 너무 적다")
    first = str(((sc[0].get("lines") or [{}])[0]).get("say") or "")
    if len(first) > 55:
        out.append(f"첫 줄은 55자 안(지금 {len(first)}자). 바로 궁금하게 시작한다")
    if "왕별이" not in say_all:
        out.append("'왕별이예요' 인사가 한 번 있어야 한다(첫 장면에서 궁금증을 던진 뒤)")
    return out


def check_js(name: str, code: str) -> list[str]:
    """장면 코드 검사 — 바깥을 부르거나 부를 때마다 달라지는 것을 막는다."""
    out = []
    if len(code) > JS_MAX:
        out.append(f"{name}: 코드가 너무 길다({len(code):,}자 · {JS_MAX:,}자까지)")
    for m in re.finditer(r"^\s*(?:import|export)\b[^\n;]*?from\s*['\"]([^'\"]+)['\"]", code, re.M):
        if m.group(1) not in ("./lib.js", "./city.js"):
            out.append(f"{name}: './lib.js' 와 './city.js' 만 불러온다 — {m.group(1)}")
    if "export default function" not in code:
        out.append(f"{name}: export default function(K,L,X,DUR) 이 없다")
    bare = re.sub(r"//[^\n]*", "", re.sub(r"/\*.*?\*/", "", code, flags=re.S))
    for p in JS_BAD:
        m = re.search(p, bare)
        if m:
            out.append(f"{name}: '{m.group(0)}' 은 쓸 수 없다")
    return out


def check(ep: str, scenes: bool = True) -> list[str]:
    d = load(ep)
    out = check_script(d)
    if scenes:
        for s in d.get("scenes") or []:
            p = os.path.join(ep, f"s_{s.get('name')}.js")
            if not os.path.isfile(p):
                out.append(f"s_{s.get('name')}.js 가 없다")
                continue
            with open(p, encoding="utf-8") as f:
                out += check_js(s["name"], f.read())
        th = d.get("thumb") or {}
        if th.get("scene") not in [s.get("name") for s in d.get("scenes") or []] or not _EXPR.match(str(th.get("t") or "")):
            out.append("thumb.scene 은 장면 이름, thumb.t 는 'L3+1.2' 꼴")
    return out


# ── 목소리·시간표 ───────────────────────────────────────
def wav_key(say: str, v: str = VOICE) -> str:
    return hashlib.md5(f"{v}|{shapes.VOICES[v]}|{STEPS}|{say}".encode()).hexdigest()[:14]


def _tts_part(todo: list[tuple[str, str]], out: str, threads: int) -> int:
    import numpy as np
    import soundfile as sf
    from supertonic import TTS
    md = os.environ.get("STORY_VOICE_DIR") or None
    for k in range(4):                      # 처음 한 번은 모델을 받는다(허깅페이스) — 끊기면 다시
        try:
            t = TTS(model_dir=md, auto_download=md is None, intra_op_num_threads=threads)
            break
        except Exception as e:  # noqa: BLE001
            if k == 3:
                raise
            print(f"   목소리 모델 다시 받기 {k + 1}: {str(e)[:120]}", flush=True)
            time.sleep(15 * (k + 1))
    st = {v: t.get_voice_style(v) for v in {v for v, _ in todo}}
    for v, say in todo:
        w, _ = t.synthesize(say, voice_style=st[v], total_steps=STEPS, speed=shapes.VOICES[v], lang="ko", silence_duration=.28)
        p = os.path.join(out, wav_key(say, v) + ".wav")
        sf.write(p + ".tmp.wav", np.squeeze(w), t.sample_rate)
        os.replace(p + ".tmp.wav", p)
    return len(todo)


def tts(ep: str, work: str, procs: int | None = None) -> int:
    out = os.path.join(work, "wav")
    os.makedirs(out, exist_ok=True)
    d = load(ep)
    todo = sorted({(voice_of(d, ln), ln["say"]) for s in d["scenes"] for ln in s["lines"]
                   if not os.path.exists(os.path.join(out, wav_key(ln["say"], voice_of(d, ln)) + ".wav"))})
    if not todo:
        return 0
    if not os.environ.get("STORY_VOICE_DIR"):
        _tts_part(todo[:1], out, os.cpu_count() or 2)      # 모델 받기는 한 번만(여러 개가 같이 받지 않게)
        todo = todo[1:]
    n = max(1, min(procs or max(1, (os.cpu_count() or 2) // 2), len(todo) or 1))
    with cf.ProcessPoolExecutor(n) as ex:
        return sum(ex.map(_tts_part, [todo[i::n] for i in range(n)], [out] * n, [max(1, (os.cpu_count() or 2) // n)] * n))


def timing(ep: str, work: str) -> list[dict]:
    import soundfile as sf
    d, out, off = load(ep), [], 0.
    for k, s in enumerate(d["scenes"]):
        t, L = float(s.get("lead", .15 if k == 0 else .9)), []
        for ln in s["lines"]:
            w = wav_key(ln["say"], voice_of(d, ln))
            dur = sf.info(os.path.join(work, "wav", w + ".wav")).duration
            L.append({"s": round(t, 3), "e": round(t + dur, 3), "c": ln["show"], "w": w, **({"p": 2} if ln.get("who") == 2 else {})})
            t += dur + float(ln.get("gap", .45))
        nf = round((t + .7) * FPS)
        out.append({"n": s["name"], "dur": nf / FPS, "off": round(off, 6), "nf": nf, "first": k == 0,
                    "last": k == len(d["scenes"]) - 1, "look": shapes.of(d)["look"], "L": L})
        off += nf / FPS
    with open(os.path.join(work, "timing.json"), "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False)
    return out


def at(expr: str, e: dict) -> float:
    """'L3+1.2'(3번 줄이 시작하고 1.2초 뒤) · 'X3-.5'(끝나기 .5초 전) · 'D-2'(장면 끝 2초 전)."""
    m = _EXPR.match(str(expr))
    if not m:
        raise ValueError(f"시각을 읽을 수 없다: {expr}")
    base = 0.
    if m.group(1):
        base = e["L"][int(m.group(2))]["s" if m.group(1) == "L" else "e"]
    elif m.group(3):
        base = e["dur"]
    return min(e["dur"] - .05, max(0., base + float(m.group(4) or 0)))


# ── 화면 ────────────────────────────────────────────────
def node(args: list, timeout: int = 1800, look: bool = True) -> tuple[int, str]:
    env = {k: v for k, v in os.environ.items() if not re.search(r"KEY|TOKEN|SECRET|PASS|ANTHROPIC", k, re.I)}   # 봇이 쓴 코드 옆에 비밀을 두지 않는다
    if not look:
        env["STORY_LOOK"] = "0"            # 예전 화면(kit/look.js 를 안 쓴다)
    r = subprocess.run(["node", SHOT, *[str(a) for a in args]], capture_output=True, text=True, timeout=timeout, env=env)
    return r.returncode, (r.stdout + r.stderr).strip()


def _notable(log: str) -> list[str]:
    seen: list[str] = []
    for ln in log.splitlines():
        if ln.startswith(("오류 ", "겹침 ")) and ln not in seen:
            seen.append(ln[:400])
    return seen


def still_times(e: dict, per: int = 2) -> list[float]:
    """줄마다 앞쪽 한 장, 끝난 직후 한 장."""
    out = []
    for i, ln in enumerate(e["L"]):
        nx = e["L"][i + 1]["s"] if i + 1 < len(e["L"]) else e["dur"] - .8
        out += [round(ln["s"] + .25 * (ln["e"] - ln["s"]), 2), round(max(ln["e"] - .1, min(nx - .15, ln["e"] + .5)), 2)][:per]
    return sorted({min(t, round(e["dur"] - .7, 2)) for t in out})


COVER = .86   # 자막 위쪽이 이만큼 한 덩이 색이면 뭔가가 카메라 앞을 막은 것이다. 1월 스물일곱 편 8,373장으로 쟀다: 막힌 순간 .89, 일부러 어둡게 만든 밤바다 .83


def covered(im) -> float:
    """화면(자막 자리 빼고)에서 무늬 없이 한 가지 색으로 이어진 자리의 비율."""
    import numpy as np
    a = np.asarray(im.convert("RGB").resize((160, 90)), float)[4:66]
    g = np.abs(np.diff(a, axis=0)).sum(2)[:, :-1] + np.abs(np.diff(a, axis=1)).sum(2)[:-1]
    c = a[:-1, :-1][g < 7]
    return float((np.abs(c - np.median(c, 0)).max(1) < 12).sum() / g.size) if len(c) else 0.


def jumpy(x, y) -> bool:
    """이어진 두 프레임(320x180 흑백)이 확 바뀌었나. 카메라가 부드럽게 지나간 것은 뺀다.
    ★12/28: 작은 창문이 많은 밤 도시를 지나가기만 해도 '깜빡임'으로 잡혀서 봇이 같은 장면을 세 번 못 넘고 하루치를 놓쳤다.
    그래서 20점 칸마다 가장 잘 맞는 자리(8점 안)를 찾아 옮겨 놓고 남는 차이를 본다. 부드러운 움직임은 거의 지워지고 진짜 깜빡임은 남는다."""
    import numpy as np
    from PIL import Image
    a, b = (np.asarray(im.convert("L").resize((320, 180), Image.BICUBIC), np.float32) for im in (x, y))
    raw = float(np.abs(a - b).mean())
    if raw <= 11:
        return False
    p, best = np.pad(b, 8, mode="edge"), None
    for dy in range(17):
        for dx in range(17):
            d = np.abs(a - p[dy:dy + 180, dx:dx + 320]).reshape(9, 20, 16, 20).mean((1, 3))
            best = d if best is None else np.minimum(best, d)
    left = float(best.mean())
    return left > 12 or left > .65 * raw


def stills(ep: str, work: str, e: dict, out: str, ts: list[float] | None = None) -> dict:
    """장면을 찍고 기계로 본다. {files, problems}. 줄마다 두 장으로는 그 사이 1~2초를 놓쳐서, 작은 그림으로 1초마다 한 번 더 훑는다(막힘)."""
    from PIL import Image, ImageChops, ImageStat
    shutil.rmtree(out, ignore_errors=True)
    os.makedirs(out)
    ts = ts or still_times(e)
    probe = [round(e["dur"] * k / 7, 2) for k in range(1, 7)]
    tick = 1 / FPS
    n = max(1, min(4, os.cpu_count() or 2, len(ts)))
    jobs = [(out, ts[i::n]) for i in range(n)] + [(os.path.join(out, "mv"), sorted([t for p in probe for t in (p, round(p + tick, 2), round(p + .6, 2))]))]
    sw = [round(.6 + i, 2) for i in range(int(e["dur"])) if .6 + i < e["dur"] - .5]
    jobs += [(os.path.join(out, "sw"), sw[i::n], .25) for i in range(n)]
    with cf.ThreadPoolExecutor(n) as ex:
        res = list(ex.map(lambda j: node(["--ep", ep, "--work", work, "--scene", e["n"], "--mode", "still",
                                          "--t", ",".join(map(str, j[1])), "--out", j[0], *(["--pr", j[2]] if j[2:] else [])], 600), [j for j in jobs if j[1]]))
    problems = _notable("\n".join(x[1] for x in res))
    if any(c for c, _ in res) and not any(p.startswith("오류") for p in problems):
        problems.append("오류 " + (res[0][1] or "찍기 실패")[-400:])
    files = sorted(glob.glob(os.path.join(out, "*.jpg")))
    for f in files:
        st = ImageStat.Stat(Image.open(f).convert("L").resize((160, 90)))
        if st.mean[0] < 7 or st.stddev[0] < 5:
            problems.append(f"빈 화면 {os.path.basename(f)[:-4].split('_')[-1]}초: 거의 아무것도 안 보인다(밝기 {st.mean[0]:.0f})")
    mv = sorted(glob.glob(os.path.join(out, "mv", "*.jpg")))
    for a, b, c in zip(mv[::3], mv[1::3], mv[2::3]):
        x, y, z = (Image.open(p).convert("L").resize((320, 180)) for p in (a, b, c))
        s = os.path.basename(a)[:-4].split("_")[-1]
        if ImageStat.Stat(ImageChops.difference(x, z)).mean[0] < .55:
            problems.append(f"멈춤 {s}초: 화면이 거의 안 움직인다")
        if jumpy(x, y):
            problems.append(f"깜빡임 {s}초: 한 프레임 사이에 화면이 확 바뀐다. 카메라가 너무 빠르거나(더 천천히), 난수나 쌓아 가는 값, 겹친 판 때문이다")
    for f in sorted(glob.glob(os.path.join(out, "sw", "*.jpg"))):
        v = covered(Image.open(f))
        if v > COVER:
            problems.append(f"막힘 {os.path.basename(f)[:-4].split('_')[-1]}초: 벽이나 물건이 카메라 앞을 덮어서 한 가지 색만 보인다({v * 100:.0f}%). 카메라 길을 옮긴다")
    return {"files": files, "problems": problems}


def sheet(files: list[str], out: str, cols: int = 3, w: int = 512, per: int = 12) -> list[str]:
    """찍은 것을 한 판에 12장씩 모은다(시각을 적는다)."""
    from PIL import Image, ImageDraw
    h, res = w * 9 // 16, []
    for k in range(0, len(files), per):
        part = files[k:k + per]
        im = Image.new("RGB", (cols * w, -(-len(part) // cols) * h))
        dr = ImageDraw.Draw(im)
        for i, f in enumerate(part):
            x, y = i % cols * w, i // cols * h
            im.paste(Image.open(f).resize((w, h)), (x, y))
            t = os.path.basename(f)[:-4].split("_")[-1].lstrip("0")
            dr.rectangle((x + w - 50, y + h - 15, x + w, y + h), fill="black")          # 오른쪽 아래 — 위쪽 글씨와 자막을 안 가린다
            dr.text((x + w - 47, y + h - 14), ("0" if t.startswith(".") else "") + t + "s", fill="yellow")
        p = f"{out}_{k // per + 1}.jpg"
        im.save(p, quality=82)
        res.append(p)
    return res


def cues(ep: str, work: str, tm: list[dict]) -> tuple[dict, list[str]]:
    p = os.path.join(work, "cues.json")
    rc, log = node(["--ep", ep, "--work", work, "--mode", "cues", "--out", p], 600)
    if rc or not os.path.exists(p):
        return {}, ["소리 시간표를 못 읽었다: " + log[-300:]]
    with open(p, encoding="utf-8") as f:
        c = json.load(f)
    return c, [x for e in tm for x in sound.cue_problems(e["n"], c.get(e["n"]), e["dur"])]


# 썸네일 글자 색(큰 글자, 둘째 줄, 테두리) — 꼴마다 달라야 채널 첫 화면이 한 가지로 안 보인다
THUMB = {"bold": ("#ffe100", "#ffffff", "#111a2e"), "film": ("#fff3d0", "#ffb545", "#2a1408"), "news": ("#ffffff", "#ffe100", "#b3140c"),
         "quiz": ("#ffffff", "#ffe100", "#1450c8"), "mini": ("#d8261c", "#3a2413", "#fffaf0"), "talk": ("#fff07a", "#a9e4ff", "#111a2e"),
         "clean": ("#ffffff", "#bfe9ff", "#0a1a3a")}


def thumb(ep: str, work: str, tm: list[dict], out: str, pr: float = 1., look: bool = True) -> list[str]:
    th = dict(load(ep)["thumb"])
    e = next(x for x in tm if x["n"] == th["scene"])
    th["t"] = at(th["t"], e)
    th["colors"] = THUMB.get(e.get("look")) or THUMB["bold"]
    p = os.path.join(work, "thumb.json")
    with open(p, "w", encoding="utf-8") as f:
        json.dump(th, f, ensure_ascii=False)
    rc, log = node(["--ep", ep, "--work", work, "--mode", "thumb", "--spec", p, "--out", out, "--pr", pr], 300, look)
    return [] if not rc and os.path.exists(out) else ["썸네일을 못 만들었다: " + log[-300:]]


def look_ok(ep: str, work: str, tm: list[dict]) -> bool:
    """새 화면(kit/look.js)으로 장면마다 세 장씩 미리 찍어 본다. 하나라도 오류가 나면 그 편은 통째로 예전 화면으로 간다 —
    그날 영상이 아예 안 나가는 것보다 낫다. 한 편 안에서 두 화면을 섞지는 않는다."""
    if os.environ.get("STORY_LOOK") == "0":
        return False

    def one(e):
        rc, log = node(["--ep", ep, "--work", work, "--scene", e["n"], "--mode", "still", "--t", ",".join(f"{e['dur'] * q:.2f}" for q in (.1, .5, .9)),
                        "--pr", .5, "--out", os.path.join(work, "look")], 600)
        return "" if not rc else f"{e['n']}: " + " / ".join(x for x in log.splitlines() if x.startswith("오류"))[:300]

    with cf.ThreadPoolExecutor(min(4, os.cpu_count() or 2)) as ex:
        bad = [x for x in ex.map(one, tm) if x]
    for x in bad:
        print(f"::warning title=새 화면 오류, 예전 화면으로 찍는다::{x}", flush=True)
    return not bad


STEP = 160              # 한 토막에 몇 장(브라우저 하나가 한 번에 찍는 만큼)


def parts(tm: list[dict], step: int = STEP) -> list[tuple[str, int, int]]:
    """찍을 토막 목록(장면, 첫 장, 끝 장) — 영상 순서대로."""
    return [(e["n"], a, min(e["nf"], a + step)) for e in tm for a in range(0, e["nf"], step)]


def seg(work: str, j: tuple[str, int, int]) -> str:
    return os.path.join(work, "seg", f"{j[0]}_{j[1]:05d}.mp4")


def frames(path: str) -> int:
    """영상에 든 장 수(못 읽으면 0)."""
    r = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-count_packets", "-show_entries", "stream=nb_read_packets",
                        "-of", "csv=p=0", path], capture_output=True, text=True, timeout=300)
    n = r.stdout.strip().strip(",")
    return int(n) if not r.returncode and n.isdigit() else 0


def render(ep: str, work: str, tm: list[dict], pr: float, k: int = 0, n: int = 1, look: bool = True, procs: int | None = None) -> None:
    """토막마다 찍어서 바로 짧은 영상으로 묶는다(work/seg). n 대가 나눠 찍을 때 k 번째 기계는 n 토막마다 하나씩 맡는다 —
    무거운 장면이 한 대에 몰리지 않는다."""
    fr, jobs = os.path.join(work, "fr"), parts(tm)[k::n]
    os.makedirs(os.path.join(work, "seg"), exist_ok=True)
    t0, tot, done = time.time(), sum(b - a for _, a, b in jobs), 0

    def one(j):
        out, d = seg(work, j), os.path.join(fr, f"{j[0]}_{j[1]:05d}")
        if os.path.exists(out):
            return j[2] - j[1]
        args = ["--ep", ep, "--work", work, "--scene", j[0], "--mode", "video", "--from", j[1], "--to", j[2], "--fps", FPS, "--pr", pr, "--out", d]
        for _ in range(2):                  # 브라우저가 죽으면 한 번 더(이미 찍은 장은 건너뛴다)
            try:
                rc, log = node(args, 3600, look)
            except subprocess.TimeoutExpired:
                rc, log = 1, "한 시간을 넘겼다"
            if not rc:
                break
        else:
            raise RuntimeError(f"렌더 실패 {j}: {log[-400:]}")
        tmp = out[:-4] + ".tmp.mp4"
        subprocess.run(["ffmpeg", "-nostdin", "-y", "-v", "error", "-framerate", str(FPS), "-start_number", str(j[1]), "-i", os.path.join(d, "%05d.jpg"),
                        "-frames:v", str(j[2] - j[1]), "-c:v", "libx264", "-preset", "medium", "-crf", "20",
                        "-maxrate", "10M", "-bufsize", "20M",      # 옛날 필름 꼴은 자글자글한 점 때문에 720p 5분에 464MB 였다(12/26 2편)
                        "-pix_fmt", "yuv420p", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
                        "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-video_track_timescale", str(FPS * 512), tmp], check=True, timeout=1800)
        if frames(tmp) != j[2] - j[1]:
            raise RuntimeError(f"빠진 장: {j} — {frames(tmp)}장만 묶였다")
        os.replace(tmp, out)
        shutil.rmtree(d, ignore_errors=True)
        return j[2] - j[1]

    with cf.ThreadPoolExecutor(procs or os.cpu_count() or 2) as ex:
        for m in ex.map(one, jobs):
            done += m
            if done % (STEP * 10) < STEP or done == tot:
                print(f"   렌더 {done:,}/{tot:,}장 · {time.time() - t0:.0f}초", flush=True)


def join(work: str, tm: list[dict], out: str) -> dict:
    """토막을 영상 순서대로 이어 붙이고 소리를 얹는다(다시 묶지 않으니 화질이 그대로다). 빠진 토막이나 장이 있으면 멈춘다."""
    J = parts(tm)
    lost = [os.path.basename(seg(work, j)) for j in J if not os.path.exists(seg(work, j))]
    if lost:
        raise RuntimeError(f"빠진 토막 {len(lost)}개: {', '.join(lost[:5])}")
    lst = os.path.join(work, "seg.txt")
    with open(lst, "w", encoding="utf-8") as f:
        f.writelines(f"file '{os.path.abspath(seg(work, j))}'\n" for j in J)
    subprocess.run(["ffmpeg", "-nostdin", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", lst, "-i", os.path.join(work, "mix.wav"),
                    "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out],
                   check=True, timeout=1800)
    # ★-shortest 를 쓰지 않는다. 섞은 소리는 늘 0.07초쯤 짧아서, 짧은 쪽에 맞추면 끝 장면이 몇 장씩 잘린다(편마다 다르다).
    #   1/2 밤에는 다섯 장이 잘려서 두 시간 찍은 것이 여기서 멈췄다. 소리 길이는 찍기 전에 prep 이 본다
    k, tot = frames(out), sum(e["nf"] for e in tm)
    if k != tot:
        raise RuntimeError(f"이어 붙인 영상이 {k}장이다({tot}장이어야 한다)")
    return {"frames": k, "sec": round(k / FPS, 2), "mb": round(os.path.getsize(out) / 1e6, 1)}


def prepare(ep: str, work: str) -> list[dict]:
    os.makedirs(work, exist_ok=True)
    tts(ep, work)
    return timing(ep, work)


def chapters(d: dict, tm: list[dict]) -> str:
    """설명란 시간표 — 장면에 chapter 이름이 있을 때만(10초 넘는 세 토막 이상이어야 유튜브가 받는다)."""
    rows = [(e["off"], str(s.get("chapter") or "").strip()) for s, e in zip(d["scenes"], tm)]
    if len(rows) < 3 or not all(c for _, c in rows) or any(e["dur"] < 10 for e in tm):
        return ""
    return "\n".join(f"{int(t) // 60}:{int(t) % 60:02d} {c}" for t, c in rows)


def prep(ep: str, work: str) -> dict:
    """찍기 앞까지: 목소리 · 시간표 · 소리 · 썸네일. work 폴더만 있으면 다른 기계가 이어서 찍는다(pre.json · timing.json · mix.wav · thumb.jpg)."""
    t0 = time.time()
    errs = check(ep)
    if errs:
        raise RuntimeError("검사 실패\n  " + "\n  ".join(errs[:20]))
    tm = prepare(ep, work)
    tot = tm[-1]["off"] + tm[-1]["dur"]
    print(f"▶ {load(ep)['title']} · 장면 {len(tm)} · {tot / 60:.2f}분 · 목소리 {time.time() - t0:.0f}초", flush=True)
    a, b = span(load(ep), "minutes")
    if not a <= tot / 60 <= b:
        raise RuntimeError(f"길이 {tot / 60:.1f}분 — {a:.1f}~{b:.1f}분")
    c, errs = cues(ep, work, tm)
    look = look_ok(ep, work, tm)
    errs += thumb(ep, work, tm, os.path.join(work, "thumb.jpg"), look=look)
    if errs:
        raise RuntimeError("\n  ".join(errs[:20]))
    info = sound.mix(tm, c, os.path.join(work, "wav"), os.path.join(work, "mix.wav"), shapes.of(load(ep)).get("music") or "")
    short = tot - sound.seconds(os.path.join(work, "mix.wav"))
    if abs(short) > .5:
        raise RuntimeError(f"소리가 영상보다 {short:.2f}초 짧다")
    lufs = sound.loudness(os.path.join(work, "mix.wav"))
    if lufs is None or not -19 <= lufs <= -11:
        raise RuntimeError(f"소리 크기가 이상하다: {lufs} LUFS")
    info.update(lufs=lufs, chapters=chapters(load(ep), tm), minutes=round(tot / 60, 2), look=int(look), took=round(time.time() - t0))
    with open(os.path.join(work, "pre.json"), "w", encoding="utf-8") as f:
        json.dump(info, f, ensure_ascii=False, indent=1)
    return info


def ready(work: str) -> tuple[list[dict], dict]:
    """prep 이 남긴 시간표와 결과."""
    r = []
    for n in ("timing.json", "pre.json"):
        with open(os.path.join(work, n), encoding="utf-8") as f:
            r.append(json.load(f))
    return r[0], r[1]


def finish(work: str, out: str) -> dict:
    tm, info = ready(work)
    info.update(join(work, tm, out))
    shutil.copyfile(os.path.join(work, "thumb.jpg"), os.path.splitext(out)[0] + "_thumb.jpg")
    return info


def build(ep: str, work: str, out: str, pr: float) -> dict:
    """한 기계에서 끝까지."""
    t0 = time.time()
    look = bool(prep(ep, work)["look"])
    render(ep, work, ready(work)[0], pr, look=look)
    return {**finish(work, out), "took": round(time.time() - t0)}


def main() -> int:
    ap = argparse.ArgumentParser(description="3D 이야기 롱폼 만들기")
    ap.add_argument("cmd", choices=["check", "voice", "stills", "thumb", "prep", "shoot", "finish", "all"])
    ap.add_argument("ep")
    ap.add_argument("--work", default=None)
    ap.add_argument("--out", default=None)
    ap.add_argument("--pr", type=float, default=1.5)
    ap.add_argument("--scene", default=None)
    ap.add_argument("--info", default=None, help="만든 결과(길이 · 소리 크기 · 시간표)를 적을 파일")
    ap.add_argument("--part", default="0/1", help="shoot: 몇 번째 기계 / 모두 몇 대")
    a = ap.parse_args()
    ep = os.path.abspath(a.ep)
    errs = check(ep, scenes=a.cmd != "voice")
    for e in errs:
        print("✗", e)
    if a.cmd == "check" or errs:
        print("✅ 검사 통과" if not errs else f"❌ {len(errs)}건")
        return 1 if errs else 0
    work = os.path.abspath(a.work or os.path.join(HERE, "..", "output", "_work", "story_" + os.path.basename(ep)))
    if a.cmd == "prep":
        print("🎙", json.dumps(prep(ep, work), ensure_ascii=False))
        return 0
    if a.cmd == "shoot":
        k, n = (int(x) for x in a.part.split("/"))
        if not 0 <= k < n:
            ap.error(f"--part {a.part}")
        tm, info = ready(work)
        render(ep, work, tm, a.pr, k, n, bool(info["look"]))
        return 0
    if a.cmd in ("all", "finish"):
        out = os.path.abspath(a.out or os.path.join(work, os.path.basename(ep) + ".mp4"))
        info = build(ep, work, out, a.pr) if a.cmd == "all" else finish(work, out)
        print("🎬", json.dumps(info, ensure_ascii=False))
        if a.info:
            with open(a.info, "w", encoding="utf-8") as f:
                json.dump(info, f, ensure_ascii=False, indent=1)
        return 0
    tm = prepare(ep, work)
    print([(e["n"], round(e["dur"], 1)) for e in tm], round((tm[-1]["off"] + tm[-1]["dur"]) / 60, 2), "분")
    if a.cmd == "thumb":
        errs = thumb(ep, work, tm, a.out or os.path.join(work, "thumb.jpg"))
    elif a.cmd == "stills":
        for e in tm:
            if a.scene in (None, e["n"]):
                r = stills(ep, work, e, os.path.join(work, "st", e["n"]))
                errs += r["problems"]
                print(e["n"], sheet(r["files"], os.path.join(work, "sheet_" + e["n"])))
    for e in errs:
        print("✗", e)
    return 1 if errs else 0


if __name__ == "__main__":
    sys.exit(main())
