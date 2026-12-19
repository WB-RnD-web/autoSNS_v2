#!/usr/bin/env python3
"""밝은 롱폼 썸네일(2026-12-18 사용자 "롱폼같은 경우는 … 썸네일이 자극적이거나 눌러보게 생기게" → 시안 → "둘 다 바꿔줘").

왜: 12/18 바깥 운세 채널 썸네일을 받아 우리 것 옆에 놓고 봤다(knowledge/07 18절). 잘 되는 곳은 전부 밝은 바탕에
  굵은 테두리 글자가 화면 절반을 채운다. 우리 롱폼은 어두운 남색 막 위에 작은 글자였다.
  얼굴은 사람 대신 우리 채널의 한복 입은 3D 띠 캐릭터(pipeline/motion/assets/zodiac · 표 쇼츠와 같은 그림)를 크게.
  사람 얼굴(역술인)은 넣지 않는다 — 영상에 사람이 안 나오니 보는 분이 속았다고 느낄 수 있다.

쓰는 곳: longform_2027_render.draw_thumbnail(2027 깊이 보기) · radio_night_render.draw_thumbnail(밤 라디오).
그림만 PIL 로 그린다(Spark·API 안 씀) — 실패할 일이 거의 없다.

  python pipeline/bright_thumb.py demo out.jpg      # 깊이 보기 E22 · 라디오 예시를 한 장씩
"""
from __future__ import annotations

import math
import os
import random
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

TW, TH = 1280, 720
ZODIAC_DIR = os.path.join(HERE, "motion", "assets", "zodiac")
FONT_FILE = os.path.join(HERE, "motion", "assets", "fonts", "Pretendard-ExtraBold.woff2")
ZODIAC = {"쥐": "01_rat", "소": "02_ox", "호랑이": "03_tiger", "토끼": "04_rabbit", "용": "05_dragon", "뱀": "06_snake",
          "말": "07_horse", "양": "08_sheep", "원숭이": "09_monkey", "닭": "10_rooster", "개": "11_dog", "돼지": "12_pig"}
INK = (26, 22, 20)                 # 글자 테두리(거의 검정)
YELLOW = (255, 228, 0)
RED = (224, 48, 30)
NAVY = (27, 42, 107)
WHITE = (255, 255, 255)
SENIOR = (1938, 1985)              # 썸네일에 적는 출생연도(어르신 쪽 · 많아야 넷)

_fonts: dict = {}


def font(size: int):
    """표 쇼츠와 같은 Pretendard ExtraBold. 못 읽으면 썸네일 기본 글꼴(나눔고딕 굵게)."""
    size = int(size)
    if size not in _fonts:
        from PIL import ImageFont
        try:
            _fonts[size] = ImageFont.truetype(FONT_FILE, size)
        except Exception:  # noqa: BLE001  — woff2 를 못 읽는 Pillow
            import thumbnail as TH_
            _fonts[size] = TH_._load_font(size)
    return _fonts[size]


def text_w(d, s: str, size: int) -> float:
    return d.textlength(s, font=font(size))


def fit_size(d, s: str, max_w: int, hi: int, lo: int) -> int:
    size = hi
    while size > lo and text_w(d, s, size) > max_w:
        size -= 2
    return size


def wrap_fit(d, s: str, max_w: int, max_lines: int, hi: int, lo: int) -> tuple[int, list[str]]:
    """띄어쓰기에서 줄을 나눠 max_lines 줄 · max_w 폭 안에 — 안 되면 글자를 줄인다."""
    words = str(s or "").split()
    size = hi
    while True:
        lines, cur = [], ""
        for w in words:
            t = (cur + " " + w).strip()
            if cur and text_w(d, t, size) > max_w:
                lines.append(cur)
                cur = w
            else:
                cur = t
        if cur:
            lines.append(cur)
        if (len(lines) <= max_lines and all(text_w(d, x, size) <= max_w for x in lines)) or size <= lo:
            return size, lines or [""]
        size -= 2


# ── 바탕 ─────────────────────────────────────────────────────
def canvas(center=(930, 330), seed: int = 7, coins: bool = True):
    """주황~노랑 햇살 바탕 · 빛살 · 반짝이 · (돈 얘기면) 금화. RGBA."""
    from PIL import Image, ImageDraw, ImageFilter
    cx, cy = center
    w, h = TW // 4, TH // 4                         # 작게 그려 키운다(빠르고 부드럽다)
    small = Image.new("RGB", (w, h))
    px = small.load()
    stops = ((0.0, (255, 246, 170)), (0.35, (255, 214, 64)), (0.75, (255, 150, 20)), (1.2, (236, 92, 10)))
    rmax = math.hypot(max(cx, TW - cx), max(cy, TH - cy))
    for y in range(h):
        for x in range(w):
            t = math.hypot(x * 4 - cx, y * 4 - cy) / rmax
            for (t0, c0), (t1, c1) in zip(stops, stops[1:]):
                if t <= t1:
                    k = (t - t0) / (t1 - t0)
                    px[x, y] = tuple(int(c0[i] + (c1[i] - c0[i]) * k) for i in range(3))
                    break
            else:
                px[x, y] = stops[-1][1]
    img = small.resize((TW, TH), Image.BICUBIC).convert("RGBA")
    rays = Image.new("RGBA", (TW, TH), (0, 0, 0, 0))
    rd = ImageDraw.Draw(rays)
    n = 22
    for i in range(n):                              # 빛살 — 가운데에서 퍼지는 연한 쐐기
        a0 = 2 * math.pi * i / n
        a1 = a0 + math.pi / n * 0.9
        far = 2200
        rd.polygon([(cx, cy), (cx + far * math.cos(a0), cy + far * math.sin(a0)),
                    (cx + far * math.cos(a1), cy + far * math.sin(a1))], fill=(255, 255, 230, 46))
    img = Image.alpha_composite(img, rays)
    rnd = random.Random(seed)
    deco = Image.new("RGBA", (TW, TH), (0, 0, 0, 0))
    dd = ImageDraw.Draw(deco)
    if coins:
        for _ in range(7):                          # 금화(바깥 쪽에 흩어서 — 글자·캐릭터를 덜 가린다)
            r = rnd.randint(22, 38)
            x = rnd.choice([rnd.randint(720, 830), rnd.randint(1180, 1260)])
            y = rnd.randint(40, TH - 60)
            dd.ellipse([x - r, y - r, x + r, y + r], fill=(242, 178, 20, 255), outline=(176, 112, 0, 255), width=4)
            dd.ellipse([x - r * 0.62, y - r * 0.62, x + r * 0.62, y + r * 0.62], outline=(255, 232, 120, 255), width=3)
    for _ in range(16):                             # 반짝이(네 갈래 별)
        x, y, s = rnd.randint(640, TW - 20), rnd.randint(16, TH - 16), rnd.randint(8, 18)
        dd.polygon([(x, y - s), (x + s * 0.28, y - s * 0.28), (x + s, y), (x + s * 0.28, y + s * 0.28),
                    (x, y + s), (x - s * 0.28, y + s * 0.28), (x - s, y), (x - s * 0.28, y - s * 0.28)],
                   fill=(255, 255, 255, 230))
    img = Image.alpha_composite(img, deco.filter(ImageFilter.GaussianBlur(0.6)))
    return img


# ── 띠 캐릭터 ────────────────────────────────────────────────
def char_path(animal: str) -> str | None:
    f = ZODIAC.get(str(animal or ""))
    p = os.path.join(ZODIAC_DIR, f + ".webp") if f else None
    return p if p and os.path.exists(p) else None


def character(animal: str, height: int, glow: int = 12):
    """띠 캐릭터(배경 없음)를 height 높이로 · 둘레에 흰 빛 테두리. 그림이 없으면 None."""
    from PIL import Image, ImageFilter
    p = char_path(animal)
    if not p:
        return None
    im = Image.open(p).convert("RGBA")
    k = height / im.height
    im = im.resize((max(1, int(im.width * k)), int(height)), Image.LANCZOS)
    pad = glow * 2
    out = Image.new("RGBA", (im.width + pad * 2, im.height + pad * 2), (0, 0, 0, 0))
    a = Image.new("L", out.size, 0)
    a.paste(im.getchannel("A"), (pad, pad))
    a = a.filter(ImageFilter.MaxFilter(glow * 2 + 1 if glow * 2 + 1 <= 25 else 25)).filter(ImageFilter.GaussianBlur(3))
    halo = Image.new("RGBA", out.size, (255, 255, 255, 0))
    halo.putalpha(a)
    shadow = Image.new("RGBA", out.size, (120, 50, 0, 0))
    shadow.putalpha(a.point(lambda v: int(v * 0.35)).filter(ImageFilter.GaussianBlur(10)))
    out = Image.alpha_composite(out, shadow.transform(out.size, Image.AFFINE, (1, 0, -6, 0, 1, -10)))
    out = Image.alpha_composite(out, halo)
    out.alpha_composite(im, (pad, pad))
    return out


def put(img, layer, cx: float, bottom: float):
    """layer 를 가운데 x · 아래 끝 y 에 맞춰 얹는다(화면 밖으로 나간 쪽은 잘린다)."""
    if layer is None:
        return
    from PIL import Image
    tmp = Image.new("RGBA", img.size, (0, 0, 0, 0))
    tmp.paste(layer, (int(cx - layer.width / 2), int(bottom - layer.height)), layer)
    img.alpha_composite(tmp)


# ── 글자 ─────────────────────────────────────────────────────
def outlined(d, xy, s: str, size: int, fill, stroke: int, stroke_fill=INK):
    d.text(xy, s, font=font(size), fill=fill, stroke_width=stroke, stroke_fill=stroke_fill)


def box_text(d, x: int, y: int, s: str, size: int, fill, color, pad_x: int = 26, pad_y: int = 12, radius: int = 18,
             shadow=(140, 20, 10)) -> tuple[int, int, int, int]:
    """색 상자 안 글자. 상자 자리(x0, y0, x1, y1)를 돌려준다."""
    f = font(size)
    l, t, r, b = d.textbbox((0, 0), s, font=f)
    w, h = r - l, b - t
    box = (x, y, x + w + pad_x * 2, y + h + pad_y * 2)
    if shadow:
        d.rounded_rectangle((box[0], box[1] + 8, box[2], box[3] + 8), radius=radius, fill=shadow)
    d.rounded_rectangle(box, radius=radius, fill=fill)
    d.text((x + pad_x - l, y + pad_y - t), s, font=f, fill=color)
    return box


def years_label(animal: str, years: list[int] | None = None) -> str:
    """'44·56·68·80년생' — 어르신 쪽 출생연도 많아야 넷."""
    if years is None:
        try:
            import longform_2027 as LF
            years = LF.ddi_years(animal)
        except Exception:  # noqa: BLE001
            years = []
    ys = [y for y in years if SENIOR[0] <= y <= SENIOR[1]][-4:]
    return ("·".join(f"{y % 100:02d}" for y in ys) + "년생") if ys else ""


# ── 썸네일 두 가지 ───────────────────────────────────────────
def draw_episode(animals: list[str], head: str, big: str, red: str, foot: str, seed: int = 7, coins: bool = True):
    """2027 깊이 보기 — 왼쪽 글자(위 흰 줄 · 큰 노랑 · 빨간 상자 · 아래 흰 알약) · 오른쪽 띠 캐릭터 크게."""
    from PIL import ImageDraw
    img = canvas(seed=seed, coins=coins)
    an = [a for a in animals if char_path(a)][:3]
    if len(an) == 1:
        put(img, character(an[0], 660), 990, TH + 40)
    elif an:
        back = [character(a, 430) for a in an[1:]]
        for layer, cx in zip(back, (1150, 820)):
            put(img, layer, cx, TH - 70)
        put(img, character(an[0], 540), 990, TH + 30)
    d = ImageDraw.Draw(img)
    col = 700 if an else TW - 100
    y = 34
    s1 = fit_size(d, head, col, 96, 52)
    outlined(d, (44, y), head, s1, WHITE, max(6, s1 // 11))
    y += int(s1 * 1.18)
    s3 = fit_size(d, red, col - 52, 80, 44) if red else 0
    s4 = fit_size(d, foot, col - 60, 54, 34) if foot else 0
    foot_y = TH - 40 - s4 - 28
    room = (foot_y - 24) - y - ((s3 + 24 + 22) if red else 0)      # 큰 줄이 쓸 수 있는 높이
    s2 = fit_size(d, big, col, 190, 100)
    l2 = [big]
    if text_w(d, big, s2) > col:                                 # 한 줄로 100 도 안 되면 두 줄
        s2, l2 = wrap_fit(d, big, col, 2, 150, 72)
    while len(l2) * s2 * 1.08 > room and s2 > 60:
        s2 -= 4
    for ln in l2:
        outlined(d, (40, y), ln, s2, YELLOW, max(9, s2 // 13))
        y += int(s2 * 1.08)
    y += 14
    if red:
        box_text(d, 44, y, red, s3, RED, WHITE)
    if foot:
        box_text(d, 44, foot_y, foot, s4, WHITE, NAVY, radius=40, shadow=(150, 80, 0))
    return img.convert("RGB")


def draw_radio(story: str, kind: str, top_animal: str | None, foot: str, seed: int = 3):
    """밤 라디오 — 이야기 제목이 주인공(11/29 조사) · 위 빨간 상자 '잠들기 전 듣는 …' · 오른쪽 내일 1위 띠 캐릭터."""
    from PIL import ImageDraw
    img = canvas(center=(1010, 360), seed=seed, coins=False)
    ch = character(top_animal, 470) if top_animal else None
    if ch is not None:
        put(img, ch, 1085, TH + 24)
    d = ImageDraw.Draw(img)
    if ch is not None:
        s = 40
        tag = f"내일 1위 {top_animal}띠"
        w = text_w(d, tag, s)
        box_text(d, int(1085 - (w + 44) / 2), 150, tag, s, RED, WHITE, pad_x=22, pad_y=10, radius=30)
    col = 800 if ch is not None else TW - 100
    box_text(d, 44, 36, f"잠들기 전 듣는 {kind or '이야기'}", 46, RED, WHITE)
    size, lines = wrap_fit(d, story, col, 3, 118, 64)
    y = 150 + (3 - len(lines)) * size * 0.3
    for i, ln in enumerate(lines):
        outlined(d, (42, y), ln, size, YELLOW if i == len(lines) - 1 else WHITE, max(7, size // 12))
        y += int(size * 1.2)
    if foot:
        s4 = fit_size(d, foot, col - 60, 50, 32)
        box_text(d, 44, TH - 40 - s4 - 26, foot, s4, WHITE, NAVY, radius=40, shadow=(150, 80, 0))
    return img.convert("RGB")


def main(argv=None) -> int:
    argv = list(sys.argv[1:] if argv is None else argv)
    if len(argv) >= 2 and argv[0] == "demo":
        from PIL import Image
        a = draw_episode(["원숭이"], "2027년 원숭이띠", "건강운", "환절기엔 목 감싸기", years_label("원숭이"))
        b = draw_episode(["돼지", "토끼", "양"], "2027년 돼지·토끼·양띠", "마무리 달력", "철마다 하나씩 정리", "출생연도별 풀이")
        c = draw_radio("장독대 옆 감나무에 까치가 울던 까닭", "옛이야기", "원숭이", "12월 21일 띠별 운세 · 빗소리 30분")
        out = Image.new("RGB", (TW, TH * 3))
        for i, im in enumerate((a, b, c)):
            out.paste(im, (0, TH * i))
        out.save(argv[1], quality=90)
        print(argv[1])
        return 0
    print(__doc__)
    return 0


if __name__ == "__main__":
    sys.exit(main())
