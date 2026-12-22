#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""왕별이 라디오 · 밤 편 '잠들기 전 복 받는 시간' 렌더 (2026-11-28 견본).

왜(2026-11-28 사용자): "운전하면서·조깅하면서·자기 전에·집에서 라디오 듣는 것처럼 자연스럽게 보는 채널".
  스튜디오: 55세 이상 71.7% · 휴대폰 95% · 정기 시청자 0.0% · 댓글 = 띠·생년을 적고 '복 받아 갑니다'(의식).
  백그라운드 재생은 프리미엄만 → 화면을 켠 채 틀어 두는 롱폼. 계획 https://claude.ai/artifact/6s17X6McBnS27PAKTxMXFd

구성(대본 JSON 의 parts 순서 그대로): ★11/29 안부 → 오늘 밤 이야기(창작 야담·노후 사연) → 내일 띠별 운세
  (쥐~돼지, 생년 호명) → 따라 하는 좋은 말(줄마다 쉼) → 잘 자요 → 빗소리 꼬리.

소리: 목소리(Supertonic 한 목소리, 0.9배) · 피아노(아주 작게, 말할 때 더 줄인다 — sidechaincompress)
  · 빗소리(합성 · 끝에 30분). 피아노 = Kevin MacLeod 'Gymnopedie No 1'(CC BY 4.0 · 설명란에 출처).
화면: 밤 그림(10% 크게 두고 아주 천천히 흐른다) 위에 큰 글자 판(RGBA PNG)을 얹는다 · 10fps.

    python pipeline/radio_night_render.py <plan.json> --out <mp4> [--bg <배경 폴더>] [--voice F2] [--no-rain]
"""
from __future__ import annotations

import argparse
import hashlib
import json
import math
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)

import birth_basis  # noqa: E402
import weekly_fortune_render as R  # noqa: E402

W, H = 1920, 1080
BW, BH = 2112, 1188           # 배경은 10% 크게 — crop 으로 아주 천천히 흐른다
FPS = int(os.environ.get("RADIO_FPS", "10"))
SR = 44100
TEMPO = float(os.environ.get("RADIO_TEMPO", "0.9"))    # 잠자리 — 주간 롱폼(0.92)보다 조금 더 천천히
LEAD = 4.0                    # 첫 말 앞 피아노만(원본 초)
GAP_CHUNK = 0.75
GAP_PART = 2.0
FADE = 0.8                    # 배경이 바뀔 때 어두워졌다 밝아지는 초
# ★11/28 견본 뒤 사용자 "빗소리 30분으로 늘려서" — 말 15~19분 + 빗소리 30분(잠든 뒤에도 틀어 두게)
RAIN_MIN = float(os.environ.get("RADIO_RAIN_MIN", "30"))
MUSIC_DB = float(os.environ.get("RADIO_MUSIC_DB", "-8"))
RAIN_DB = float(os.environ.get("RADIO_RAIN_DB", "-3"))
ASSETS = os.path.join(HERE, "assets", "radio")
MUSIC = os.environ.get("RADIO_MUSIC") or os.path.join(ASSETS, "gymnopedie1.mp3")
TW, TH = 1280, 720
STYLE = "peaceful nostalgic Korean mood at night, soft painterly illustration, wide shot, no people"
BRAND = "왕별이 · 잠들기 전 복 받는 시간"
MUSIC_CREDIT = ("🎹 피아노: \"Gymnopedie No 1\" Kevin MacLeod (incompetech.com) · "
                "Licensed under Creative Commons: By Attribution 4.0 · http://creativecommons.org/licenses/by/4.0/")

GOLD, BEIGE, WHITE, DIM, NAVY = R.GOLD, R.BEIGE, R.WHITE, (200, 196, 214), R.NAVY
COLOR_RGB = {"하늘색": (118, 188, 238), "초록색": (64, 158, 92), "노란색": (245, 205, 60), "분홍색": (240, 150, 180),
             "남색": (70, 82, 170), "보라색": (140, 92, 190), "빨간색": (214, 58, 58), "베이지색": (225, 205, 170),
             "주황색": (238, 138, 48), "금색": (212, 175, 55), "갈색": (150, 105, 66), "연두색": (158, 208, 88)}
SERIF = [os.environ.get("RADIO_SERIF") or "",
         "/usr/share/fonts/truetype/nanum/NanumMyeongjoExtraBold.ttf",
         "/usr/share/fonts/truetype/nanum/NanumMyeongjoBold.ttf",
         "C:/Windows/Fonts/HANBatangB.ttf", "C:/Windows/Fonts/batang.ttc"]
_serif: dict = {}


def serif(size: int):
    from PIL import ImageFont
    if size not in _serif:
        p = next((x for x in SERIF if x and os.path.exists(x)), None)
        _serif[size] = ImageFont.truetype(p, size) if p else R.font(size)
    return _serif[size]


# ── 글자 판 ───────────────────────────────────────────────────
def _canvas():
    from PIL import Image
    return Image.new("RGBA", (W, H), (0, 0, 0, 0))


def _shadowed(img, draw_fn, blur: int = 10, alpha: int = 200):
    """draw_fn(draw, fill_override) 로 그림자(검정·흐림)를 먼저 깔고 위에 글자."""
    from PIL import Image, ImageDraw, ImageFilter
    sh = Image.new("RGBA", img.size, (0, 0, 0, 0))
    draw_fn(ImageDraw.Draw(sh), (0, 0, 0, alpha))
    sh = sh.filter(ImageFilter.GaussianBlur(blur))
    img.alpha_composite(sh)
    draw_fn(ImageDraw.Draw(img), None)


def center_lines(img, lines: list[str], f, y: float, fill, gap: float = 1.3):
    lh = f.size * gap

    def fn(d, over):
        for i, s in enumerate(lines):
            w = d.textlength(s, font=f)
            d.text(((W - w) / 2, y + i * lh), s, font=f, fill=over or fill)
    _shadowed(img, fn)
    return y + len(lines) * lh


def brand(img, right: str | None = None):
    from PIL import ImageDraw
    d = ImageDraw.Draw(img)
    f = R.font(32)
    d.text((64, 46), BRAND, font=f, fill=DIM + (230,))
    if right:
        d.text((W - 64 - d.textlength(right, font=f), 46), right, font=f, fill=DIM + (230,))


def draw_open(sp):
    img = _canvas()
    brand(img)
    y = center_lines(img, ["왕별이 라디오"], R.font(46), 250, GOLD)
    y = center_lines(img, ["잠들기 전", "복 받는 시간"], serif(132), y + 20, WHITE, 1.22)
    y = center_lines(img, [sp.get("date", "")], R.font(54), y + 36, BEIGE)
    center_lines(img, ["내일 띠별 운세 · 옛날이야기 · 따라 하는 좋은 말 · 빗소리"], R.font(38), y + 40, DIM)
    return img


def draw_ddi_intro(sp, wd):
    img = _canvas()
    brand(img, "재미로 보는 운세예요")
    y = center_lines(img, [sp["date"]], R.font(50), 170, BEIGE)
    y = center_lines(img, ["내일 띠별 운세"], serif(120), y + 10, WHITE)
    y = center_lines(img, ["기운이 특히 좋은 띠"], R.font(46), y + 30, GOLD)
    size, gap = 230, 90
    x0 = (W - (3 * size + 2 * gap)) / 2
    from PIL import ImageDraw
    for i, a in enumerate(sp.get("top") or []):
        t = R.animal_tile(a, size, wd, radius=size // 2, ring=GOLD, ring_w=6)
        R.paste(img, t, (x0 + i * (size + gap), y + 20))
        center = x0 + i * (size + gap) + size / 2
        f = serif(60)

        def fn(d, over, a=a, center=center, f=f):
            s = a + "띠"
            d.text((center - d.textlength(s, font=f) / 2, y + 30 + size), s, font=f, fill=over or WHITE)
        _shadowed(img, fn)
    d = ImageDraw.Draw(img)
    f = R.font(34)
    s = birth_basis.SCREEN_DDI
    d.text(((W - d.textlength(s, font=f)) / 2, H - 92), s, font=f, fill=DIM + (235,))
    return img


def draw_ddi(sp, wd):
    from PIL import ImageDraw
    img = _canvas()
    a = sp["animal"]
    d = ImageDraw.Draw(img)
    R.top_strip(d, a)
    size = 460
    tile = R.animal_tile(a, size, wd, radius=size // 2, ring=GOLD if sp.get("top") else BEIGE, ring_w=8)
    R.paste(img, tile, (150, 290))
    x = 700
    big = serif(150)
    ys = " · ".join(str(y)[2:] for y in sp["years"]) + "년생"
    key = sp.get("key", "")

    def fn(dd, over):
        dd.text((x, 230), a + "띠", font=big, fill=over or GOLD)
        dd.text((x + 6, 440), ys, font=R.font(66), fill=over or WHITE)
        dd.text((x + 6, 560), "내일 한마디", font=R.font(40), fill=over or DIM)
        dd.text((x + 6, 618), key, font=serif(80), fill=over or BEIGE)
    _shadowed(img, fn)
    d = ImageDraw.Draw(img)
    f = R.font(44)
    cy = 790
    col = COLOR_RGB.get(sp.get("color"), BEIGE)
    d.rounded_rectangle([x, cy - 8, x + 1080, cy + 76], radius=38, fill=(14, 16, 36, 170))
    d.text((x + 36, cy + 6), "행운의 색", font=f, fill=DIM)
    tx = x + 36 + d.textlength("행운의 색 ", font=f)
    d.ellipse([tx + 6, cy + 14, tx + 50, cy + 58], fill=col)
    d.text((tx + 66, cy + 6), sp.get("color", ""), font=f, fill=WHITE)
    tx2 = x + 560
    d.text((tx2, cy + 6), "좋은 시간", font=f, fill=DIM)
    d.text((tx2 + d.textlength("좋은 시간  ", font=f), cy + 6), sp.get("time", ""), font=f, fill=WHITE)
    R.footer(d, brand=BRAND)
    return img


def draw_ddi_outro(sp, wd):
    img = _canvas()
    brand(img)
    y = center_lines(img, ["열두 띠 운세, 다 들려 드렸어요"], serif(96), 330, WHITE)
    center_lines(img, ["댓글에 내 띠랑 식구들 띠를", "적어 두세요"], R.font(60), y + 50, BEIGE, 1.35)
    return img


def wrap_fit(text: str, font_fn, max_w: int, max_lines: int, hi: int, lo: int):
    """띄어쓰기에서 줄을 나눠 max_lines 줄 안에 max_w 폭으로 — 안 되면 글자를 줄인다. (글꼴, 줄들)."""
    from PIL import Image, ImageDraw
    d = ImageDraw.Draw(Image.new("L", (8, 8)))
    words = text.split()
    size = hi
    while True:
        f = font_fn(size)
        lines, cur = [], ""
        for w in words:
            t = (cur + " " + w).strip()
            if cur and d.textlength(t, font=f) > max_w:
                lines.append(cur)
                cur = w
            else:
                cur = t
        if cur:
            lines.append(cur)
        if (len(lines) <= max_lines and all(d.textlength(x, font=f) <= max_w for x in lines)) or size <= lo:
            return f, lines
        size -= 4


def draw_story(sp, wd):
    """오늘 밤 이야기 — 위에 갈래(창작 야담·창작 노후 사연), 가운데 제목(세 줄까지)."""
    img = _canvas()
    brand(img)
    f, lines = wrap_fit(sp.get("title", ""), serif, W - 300, 3, 118, 64)
    block = len(lines) * f.size * 1.3
    y0 = (H - block) / 2 + 10
    center_lines(img, [sp.get("label") or "오늘 밤 이야기"], R.font(48), y0 - 110, GOLD)
    center_lines(img, lines, f, y0, WHITE)
    return img


def draw_line_card(label: str, line: str, sub: str | None = None, size: int = 100):
    img = _canvas()
    brand(img)
    from PIL import ImageDraw
    lines = line.split("\n")
    d = ImageDraw.Draw(img)
    f = serif(size)
    while max(d.textlength(s, font=f) for s in lines) > W - 240 and size > 50:
        size -= 4
        f = serif(size)
    block = len(lines) * size * 1.3
    y0 = (H - block) / 2 - 40
    center_lines(img, [label], R.font(46), y0 - 90, GOLD)
    y = center_lines(img, lines, f, y0, WHITE)
    if sub:
        center_lines(img, [sub], R.font(46), y + 30, BEIGE)
    return img


def draw_slide(sp: dict, wd: str):
    k = sp.get("kind")
    if k == "open":
        return draw_open(sp)
    if k == "ddi_intro":
        return draw_ddi_intro(sp, wd)
    if k == "ddi":
        return draw_ddi(sp, wd)
    if k == "ddi_outro":
        return draw_ddi_outro(sp, wd)
    if k == "story":
        return draw_story(sp, wd)
    if k == "story_think":
        return draw_line_card("오늘 이야기에서", sp["line"], size=92)
    if k == "saying":       # 한자는 화면에 쓰지 않는다(채널 규칙) — 둘째 줄은 한글 이름만
        return draw_line_card("옛말 한 마디", sp["line"], sp.get("sub") or None, size=120)
    if k == "wish_intro":
        return draw_line_card("따라 하는 좋은 말", "제가 먼저 읽으면\n천천히 따라 해 보세요", size=92)
    if k == "wish":
        return draw_line_card(f"따라 해 보세요 · {sp['n']} / {sp['of']}", sp["line"], size=104)
    if k == "wish_family":
        return draw_line_card("마음속으로", "사랑하는 식구들 이름을\n한 번씩 불러 주세요", "댓글에 · 내 띠 · 식구들 띠 · 좋은 말 한 줄",
                              size=88)
    if k == "night":
        img = _canvas()
        brand(img)
        y = center_lines(img, ["안녕히 주무세요"], serif(140), 360, WHITE)
        center_lines(img, ["내일 밤에도 이 시간에 만나요"], R.font(52), y + 40, BEIGE)
        return img
    if k == "rain":
        img = _canvas()
        center_lines(img, ["빗소리와 함께 편히 주무세요"], R.font(44), H - 150, DIM)
        return img
    raise ValueError(f"모르는 화면 {k}")


# ── 시간표 ────────────────────────────────────────────────────
def timeline(plan: dict, durs: dict) -> tuple[list[dict], list[dict], float]:
    """조각(보이기 시작·말 시작·끝) · 파트(시작) · 말 끝 — 모두 최종(TEMPO 적용) 초."""
    t, items, parts, prev_pause = 0.0, [], [], None
    for pi, p in enumerate(plan["parts"]):
        for ci, c in enumerate(p["chunks"]):
            if pi == 0 and ci == 0:
                gap = LEAD
            else:
                gap = max(GAP_PART if ci == 0 else GAP_CHUNK, prev_pause or 0)
            show = t
            if ci == 0:
                parts.append({"id": p["id"], "title": p["title"], "bg": p["bg"], "start": show / TEMPO})
            t += gap
            d = durs[c["text"]]
            items.append({"text": c["text"], "slide": c["slide"], "part": p["id"], "bg": p["bg"], "gap": gap,
                          "show": show / TEMPO, "start": t / TEMPO, "end": (t + d) / TEMPO})
            t += d
            prev_pause = c.get("pause")
    return items, parts, t / TEMPO


def chapters(parts: list[dict], voice_end: float) -> str:
    out = []
    for i, p in enumerate(parts):
        out.append(f"{R._ts(0 if i == 0 else p['start'])} {p['title']}")
    out.append(f"{R._ts(voice_end + 2)} 빗소리")
    return "\n".join(out)


# ── 소리 ──────────────────────────────────────────────────────
def build_voice(items: list[dict], wavs: dict, wd: str, out_wav: str):
    lst = os.path.join(wd, "voice_list.txt")
    sil: dict = {}
    with open(lst, "w", encoding="utf-8") as f:
        for it in items:
            g = round(it["gap"], 2)
            if g not in sil:
                sil[g] = os.path.join(wd, f"sil_{g:.2f}.wav")
                R.write_silence(sil[g], g)
            f.write(f"file '{os.path.abspath(sil[g])}'\n")
            f.write(f"file '{os.path.abspath(wavs[it['text']])}'\n")
    R.sh([R.FFMPEG, "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", lst,
          "-af", f"atempo={TEMPO},loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", str(SR), "-ac", "1", out_wav])


def build_music_unit(wd: str) -> str:
    """피아노 한 곡 — 앞뒤 무음 자르고, 페이드, 뒤에 2초 쉼(이어 붙일 때 덜컥하지 않게)."""
    out = os.path.join(wd, "music_unit.wav")
    if not os.path.exists(out):
        R.sh([R.FFMPEG, "-y", "-v", "error", "-i", MUSIC, "-af",
              "silenceremove=start_periods=1:start_threshold=-50dB,areverse,"
              "silenceremove=start_periods=1:start_threshold=-50dB,areverse,"
              "afade=t=in:d=2,areverse,afade=t=in:d=6,areverse,apad=pad_dur=2",
              "-ar", str(SR), "-ac", "2", out])
    return out


def build_rain(sec: float, out: str):
    """빗소리 합성 — 분홍 잡음(쏴아) + 갈색 잡음(웅). 좌우 다른 씨앗.

    ★11/29 물방울(무작위 딸깍) 층을 뺐다 — 조사한 수면 이야기 영상 댓글에 '찌직 소리에 잠이 깬다·나갑니다'가 여럿이었다.
      딸깍이 잡음처럼 들릴 수 있어 부드러운 쏴아 소리만 남긴다."""
    d = f"{sec:.2f}"

    def side(seed):
        return (f"anoisesrc=c=pink:r={SR}:a=0.5:d={d}:s={seed},highpass=f=350,lowpass=f=5200,"
                f"tremolo=f=0.13:d=0.25[p{seed}];"
                f"anoisesrc=c=brown:r={SR}:a=0.6:d={d}:s={seed + 7},lowpass=f=260,volume=0.7[b{seed}];"
                f"[p{seed}][b{seed}]amix=inputs=2:normalize=0[s{seed}]")
    graph = side(1) + ";" + side(2) + ";[s1][s2]join=inputs=2:channel_layout=stereo,volume=0.6[o]"
    R.sh([R.FFMPEG, "-y", "-v", "error", "-filter_complex", graph, "-map", "[o]", "-ar", str(SR), out])


def mix(voice_wav: str, voice_end: float, rain_from: float | None, total: float, wd: str, out_m4a: str):
    unit = build_music_unit(wd)
    music_end = voice_end + 20.0
    inputs = ["-i", voice_wav, "-stream_loop", "-1", "-i", unit]
    g = [f"[0:a]aformat=sample_rates={SR}:channel_layouts=stereo,apad=whole_dur={total:.2f}[v]",
         "[v]asplit=2[v1][vsc]",
         f"[1:a]atrim=0:{music_end:.2f},asetpts=N/SR/TB,volume={MUSIC_DB}dB,afade=t=in:d=3,"
         f"afade=t=out:st={music_end - 22:.2f}:d=22,apad=whole_dur={total:.2f}[m]",
         "[m][vsc]sidechaincompress=threshold=0.03:ratio=3:attack=150:release=1400[md]"]
    mixin = "[v1][md]"
    n = 2
    if rain_from is not None and total - rain_from > 5:
        rain = os.path.join(wd, "rain.wav")
        build_rain(total - rain_from + 1, rain)
        inputs += ["-i", rain]
        ms = int(rain_from * 1000)
        g.append(f"[2:a]volume={RAIN_DB}dB,afade=t=in:d=10,afade=t=out:st={total - rain_from - 20:.2f}:d=20,"
                 f"adelay={ms}|{ms},apad=whole_dur={total:.2f}[r]")
        mixin += "[r]"
        n = 3
    g.append(f"{mixin}amix=inputs={n}:normalize=0:duration=longest,atrim=0:{total:.2f},alimiter=limit=0.95[out]")
    R.sh([R.FFMPEG, "-y", "-v", "error", *inputs, "-filter_complex", ";".join(g), "-map", "[out]",
          "-c:a", "aac", "-b:a", "160k", "-ar", str(SR), out_m4a])


# ── 화면 ──────────────────────────────────────────────────────
def prep_bg(src: str, out: str):
    """배경: 10% 크게 · 어둡게(글자가 읽히게) · 아래·가운데를 조금 더."""
    from PIL import Image, ImageEnhance, ImageFilter, ImageOps
    im = ImageOps.fit(Image.open(src).convert("RGB"), (BW, BH), Image.Resampling.LANCZOS)
    im = im.filter(ImageFilter.GaussianBlur(1.2))
    im = ImageEnhance.Brightness(im).enhance(0.52)
    # 세로 그러데이션(아래 45% 를 0→70 으로) — numpy 없이(Actions 에는 requirements 만 깔린다 · 11/28 시험 실행 실패)
    col = Image.new("L", (1, BH))
    col.putdata([int(min(1.0, max(0.0, (y / BH - 0.55) / 0.45)) * 70 + 0.5) for y in range(BH)])
    shade = col.resize((BW, BH), Image.Resampling.NEAREST)
    im = Image.composite(Image.new("RGB", (BW, BH), (6, 6, 16)), im, shade)
    im.save(out, "JPEG", quality=92)


def find_bg(name: str, dirs: list[str]) -> str:
    for d in dirs:
        for ext in (".png", ".jpg"):
            p = os.path.join(d, name + ext)
            if d and os.path.exists(p):
                return p
    raise FileNotFoundError(f"배경 '{name}' 없음: {dirs}")


def story_bg(plan: dict, wd: str) -> str | None:
    """오늘 이야기 배경 한 장(Spark z-image · 사람 없이). 실패하면 None → assets/radio/story.jpg."""
    scene = plan.get("story_scene")
    if not scene or os.environ.get("WEEKLY_MOCK_TTS") == "1" or os.environ.get("RADIO_STORY_BG", "1") == "0":
        return None
    out = os.path.join(wd, "bg", "story.png")
    if os.path.exists(out):
        return out
    os.makedirs(os.path.dirname(out), exist_ok=True)
    try:
        import wbspark
        R.spark_wait()
        if wbspark.generate_image(f"{scene}, {STYLE}", out, model="z-image-turbo", aspect="16:9", no_llm=True,
                                  timeout_sec=600):
            return out
    except Exception as e:  # noqa: BLE001
        print(f"   ⚠️ 이야기 배경 생성 실패(기본 그림으로): {str(e)[:160]}")
    return None


def draw_thumbnail(plan: dict, bg_path: str | None, wd: str):
    """1280×720 밝은 썸네일(2026-12-18 · bright_thumb) — 이야기 제목이 주인공은 그대로(11/29 조사) ·
    아래에 '내일 1위 ○띠'. 그림은 안 쓴다(12/22 AI 캐릭터 뺌). THUMB_DARK=1 이면 예전 어두운 꼴."""
    if os.environ.get("THUMB_DARK") == "1":
        return draw_thumbnail_dark(plan, bg_path, wd)
    try:
        import bright_thumb as BT
        top = (plan.get("top") or [None])[0]
        foot = f"{plan.get('for_short', '')} 띠별 운세 · 빗소리 {int(RAIN_MIN)}분".strip()
        return BT.draw_radio(plan.get("story", ""), plan.get("story_kind", "이야기"), top, foot,
                             seed=sum(map(ord, str(plan.get("date", "")))))
    except Exception as e:  # noqa: BLE001  — 썸네일 때문에 업로드가 막히면 안 된다
        print(f"   ⚠️ 밝은 썸네일 실패(예전 꼴로): {str(e)[:160]}")
        return draw_thumbnail_dark(plan, bg_path, wd)


def draw_thumbnail_dark(plan: dict, bg_path: str | None, wd: str):
    """예전(~12/20) 어두운 썸네일 — ★11/29 이야기 제목이 주인공(조사: 사람을 데려오는 건 이야기다). 위 작은 줄 · 큰 제목 · 아래 알약."""
    from PIL import Image, ImageDraw, ImageEnhance, ImageOps
    if bg_path and os.path.exists(bg_path):
        bg = ImageOps.fit(Image.open(bg_path).convert("RGB"), (TW, TH), Image.Resampling.LANCZOS)
        bg = ImageEnhance.Brightness(bg).enhance(0.78)
    else:
        bg = R.background((TW, TH), glow=(980, 360, 330))
    img = bg.convert("RGBA")
    shade = Image.new("RGBA", (TW, TH), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shade)
    for y in range(TH):
        sd.line([(0, y), (TW, y)], fill=(8, 10, 30, int(95 + 95 * (y / TH))))
    img = Image.alpha_composite(img, shade)
    d = ImageDraw.Draw(img)
    d.text((48, 38), f"잠들기 전 듣는 {plan.get('story_kind', '이야기')}", font=R.font(44), fill=BEIGE,
           stroke_width=4, stroke_fill=NAVY)
    f, lines = wrap_fit(plan.get("story", ""), serif, TW - 96, 3, 112, 64)
    y = 120 + (3 - len(lines)) * f.size * 0.35
    for i, ln in enumerate(lines):
        d.text((44, y), ln, font=f, fill=GOLD if i == len(lines) - 1 else WHITE, stroke_width=7, stroke_fill=NAVY)
        y += f.size * 1.22
    pill = f"{plan.get('for_short', '')} 띠별 운세 · 빗소리 {int(RAIN_MIN)}분"
    fp = R.font(50)
    w = d.textlength(pill, font=fp)
    d.rounded_rectangle([44, TH - 140, 44 + w + 56, TH - 52], radius=44, fill=WHITE)
    d.text((72, TH - 140 + (88 - fp.size) / 2 - 6), pill, font=fp, fill=NAVY)
    return img.convert("RGB")


def slide_segments(items, total, rain_from):
    """[(화면, 시작, 끝)] — 같은 화면이 이어지면 하나로. 빗소리가 있으면 마지막 말 4초 뒤부터 '빗소리' 화면."""
    segs = []
    for i, it in enumerate(items):
        end = items[i + 1]["show"] if i + 1 < len(items) else total
        segs.append([it["slide"], it["show"], end])
    if rain_from is not None:
        last_end = items[-1]["end"] + 4
        segs[-1][2] = last_end
        segs.append([{"kind": "rain"}, last_end, total])
    merged = []
    for sp, a, b in segs:
        if merged and merged[-1][0] == sp:
            merged[-1][2] = b
        else:
            merged.append([sp, a, b])
    return merged


def bg_segments(parts, total):
    """[(배경 이름, 시작, 끝)] — 이어지는 파트가 같은 배경이면 하나로."""
    bsegs = []
    for p in parts:
        if bsegs and bsegs[-1][0] == p["bg"]:
            continue
        bsegs.append([p["bg"], p["start"]])
    out = [(b, s, (bsegs[i + 1][1] if i + 1 < len(bsegs) else total)) for i, (b, s) in enumerate(bsegs)]
    out[0] = (out[0][0], 0.0, out[0][2])
    return out


def build_video(items, parts, total, bg_dirs, wd, audio, out_mp4, rain_from):
    """배경 구간마다 조각(흐르는 배경 + 글자 판) → 이어 붙이기(복사) → 소리.

    ★11/28 처음엔 46분을 ffmpeg 한 번으로 만들었고 글자 판에 fps 필터를 걸었다 → 메모리 25GB(로컬 실측) →
      Actions(16GB)에서 실행기가 끊겼다('runner lost communication'). 원인은 글자 판의 fps 필터(아래).
      2027 롱폼처럼 배경 구간마다 따로 만들어 한 번에 쓰는 메모리도 줄였다(조각당 1GB 아래).
    배경이 바뀌는 곳은 0.8초 어두워졌다 밝아진다(겹치기 대신)."""
    os.makedirs(wd, exist_ok=True)
    merged = slide_segments(items, total, rain_from)
    made, pngs = {}, []
    for sp, _a, _b in merged:
        key = hashlib.sha1(json.dumps(sp, ensure_ascii=False, sort_keys=True).encode()).hexdigest()[:12]
        if key not in made:
            p = os.path.join(wd, f"t_{len(made):03d}_{sp.get('kind')}.png")
            draw_slide(sp, wd).save(p)
            made[key] = p
        pngs.append(made[key])
    bsegs = bg_segments(parts, total)
    bounds = [round(s * FPS) for _b, s, _e in bsegs] + [round(total * FPS)]
    clips = []
    for k, (b, s, e) in enumerate(bsegs):
        src = os.path.join(wd, f"bg_{b}.jpg")
        if not os.path.exists(src):
            prep_bg(find_bg(b, bg_dirs), src)
        f0, f1 = bounds[k], bounds[k + 1]
        s0, s1 = f0 / FPS, f1 / FPS
        lst = os.path.join(wd, f"clip_{k:02d}_{b}.txt")
        last = None
        with open(lst, "w", encoding="utf-8") as f:
            for (_sp, a, z), png in zip(merged, pngs):
                a, z = max(a, s0), min(z, s1)
                if z - a <= 0.01:
                    continue
                f.write(f"file '{os.path.abspath(png)}'\nduration {z - a:.3f}\n")
                last = png
            f.write(f"file '{os.path.abspath(last)}'\n")
        dur = (f1 - f0) / FPS
        fades = []
        if k > 0:
            fades.append(f"fade=t=in:st=0:d={FADE}")
        if k + 1 < len(bsegs):
            fades.append(f"fade=t=out:st={max(0.0, dur - FADE):.3f}:d={FADE}")
        vf = (f"[0:v]crop={W}:{H}:x='({BW - W}/2)*(1+sin(2*PI*(t+{s0:.3f})/97))'"
              f":y='({BH - H}/2)*(1+sin(2*PI*(t+{s0:.3f})/131+1))',fps={FPS}[bg];"
              # ★글자 판 쪽에 fps 를 걸지 않는다 — 걸면 판 하나가 30분 이어질 때 그만큼 프레임을 쌓아 메모리가 늘었다
              #   (11/28 실측: 5분 2.3GB → 30분이면 Actions 16GB 를 넘는다 · 빼면 30분 내내 0.8GB)
              f"[1:v]format=rgba[tx];[bg][tx]overlay=0:0:eof_action=repeat"
              + "".join("," + x for x in fades) + ",format=yuv420p[v]")
        clip = os.path.join(wd, f"clip_{k:02d}.mp4")
        R.sh([R.FFMPEG, "-y", "-v", "error", "-loop", "1", "-framerate", str(FPS), "-i", src,
              "-f", "concat", "-safe", "0", "-i", lst, "-filter_complex", vf, "-map", "[v]", "-frames:v", str(f1 - f0),
              "-r", str(FPS), "-c:v", "libx264", "-preset", "veryfast", "-crf", "24", "-g", str(FPS * 10),
              "-pix_fmt", "yuv420p", clip])
        clips.append(clip)
        print(f"   🎞️ {k + 1}/{len(bsegs)} {b} {dur / 60:.1f}분", flush=True)
    cl = os.path.join(wd, "clips.txt")
    with open(cl, "w", encoding="utf-8") as f:
        for c in clips:
            f.write(f"file '{os.path.abspath(c)}'\n")
    R.sh([R.FFMPEG, "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", cl, "-i", audio,
          "-map", "0:v", "-map", "1:a", "-c", "copy", "-t", f"{total:.2f}", "-movflags", "+faststart", out_mp4])


# ── 목소리 ────────────────────────────────────────────────────
def edge_tts_fn(rate: str = "-8%"):
    def fn(text: str, out: str, voice: str) -> bool:
        mp3 = out[:-4] + ".mp3"
        try:
            R.sh([sys.executable, "-m", "edge_tts", "--voice", voice, f"--rate={rate}", "--text", text,
                  "--write-media", mp3])
            R.sh([R.FFMPEG, "-y", "-v", "error", "-i", mp3, "-ar", str(SR), "-ac", "1", "-sample_fmt", "s16", out])
            os.remove(mp3)
            return True
        except Exception as e:  # noqa: BLE001
            print("edge 실패", str(e)[:200])
            return False
    return fn


def render(plan: dict, out_mp4: str, wd: str, voice: str = "F2", rain: bool = True, bg_dir: str | None = None) -> dict:
    """대본 계획 → mp4 · 썸네일 jpg · _info.json. 배경: (bg_dir) → 오늘 이야기 그림(wd/bg) → assets/radio."""
    import time
    t0 = time.time()
    os.makedirs(wd, exist_ok=True)
    sb = story_bg(plan, wd)
    bg_dirs = [x for x in (bg_dir, os.path.join(wd, "bg") if sb else None, ASSETS) if x]
    texts = [c["text"] for p in plan["parts"] for c in p["chunks"]]
    tts = edge_tts_fn() if voice.startswith("ko-KR") else None
    wavs, st = R.synth(texts, os.path.join(wd, "tts_" + voice), voice=voice, tts=tts,
                       clean=True)
    durs = {t: R.wav_dur(p) for t, p in wavs.items()}
    items, parts, voice_end = timeline(plan, durs)
    rain_from = None
    total = voice_end + 24.0
    if rain:
        night = [it for it in items if it["part"] == "night"]
        cue = next((it for it in night if "빗소리" in it["text"]), night[-1] if night else items[-1])
        rain_from = cue["end"] - 1.0
        total = voice_end + RAIN_MIN * 60
    vw = os.path.join(wd, "voice.wav")
    build_voice(items, wavs, wd, vw)
    audio = os.path.join(wd, "mix.m4a")
    mix(vw, voice_end, rain_from, total, wd, audio)
    t1 = time.time()
    build_video(items, parts, total, bg_dirs, wd, audio, out_mp4, rain_from)
    thumb = os.path.splitext(out_mp4)[0] + "_thumb.jpg"
    draw_thumbnail(plan, sb or find_bg("story", bg_dirs), wd).save(thumb, "JPEG", quality=90)
    ch = chapters(parts, voice_end) if rain else chapters(parts, voice_end).rsplit("\n", 1)[0]
    info = {"video": out_mp4, "thumb": thumb, "total_min": round(total / 60, 2), "duration_sec": round(total, 1),
            "voice_end_min": round(voice_end / 60, 2), "chapters": ch, "tts": st, "story_bg": bool(sb),
            "media_sec": round(t1 - t0), "video_sec": round(time.time() - t1),
            "mb": round(os.path.getsize(out_mp4) / 1e6, 1)}
    with open(os.path.splitext(out_mp4)[0] + "_info.json", "w", encoding="utf-8") as f:
        json.dump(info, f, ensure_ascii=False, indent=1)
    return info


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description="왕별이 라디오 밤 편 렌더")
    ap.add_argument("plan")
    ap.add_argument("--bg", default=None, help="배경 폴더(hello·ddi·story·wish·night .png/.jpg) — 기본 assets/radio")
    ap.add_argument("--out", required=True)
    ap.add_argument("--wd", default=None)
    ap.add_argument("--voice", default=os.environ.get("RADIO_VOICE") or "F2")
    ap.add_argument("--no-rain", action="store_true")
    a = ap.parse_args(argv)
    with open(a.plan, encoding="utf-8") as f:
        plan = json.load(f)
    wd = a.wd or os.path.join(os.path.dirname(os.path.abspath(a.out)), ".work")
    info = render(plan, a.out, wd, voice=a.voice, rain=not a.no_rain, bg_dir=a.bg)
    print(json.dumps(info, ensure_ascii=False, indent=1))
    return 0


if __name__ == "__main__":
    sys.exit(main())
