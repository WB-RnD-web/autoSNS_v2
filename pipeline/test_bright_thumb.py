#!/usr/bin/env python3
"""bright_thumb.py — 밝은 롱폼 썸네일(2026-12-18 사용자 "썸네일이 자극적이거나 눌러보게" → "둘 다 바꿔줘").
실행: python pipeline/test_bright_thumb.py"""
from __future__ import annotations
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
os.environ.pop("THUMB_DARK", None)
import bright_thumb as BT            # noqa: E402
import longform_2027 as LF           # noqa: E402
import longform_2027_render as LR    # noqa: E402
import radio_night_render as RR      # noqa: E402

FAIL = 0


def ck(name, cond, detail=""):
    global FAIL
    if cond:
        print(f"  ✓ {name}")
    else:
        FAIL += 1
        print(f"  ✗ {name}  {detail}")


def lum(im) -> float:
    from PIL import ImageStat
    return ImageStat.Stat(im.convert("L")).mean[0]


from PIL import Image, ImageDraw  # noqa: E402
d = ImageDraw.Draw(Image.new("RGB", (8, 8)))

print("── 재료")
ck("띠 12개 캐릭터 그림이 있다(표 쇼츠와 같은 그림)", all(BT.char_path(a) for a in BT.ZODIAC))
ck("굵은 글꼴: 레포의 Pretendard ExtraBold(못 읽는 Pillow 면 나눔고딕으로 넘어간다)", os.path.exists(BT.FONT_FILE)
   and BT.font(40).getbbox("가") is not None)
print(f"     (지금 글꼴: {BT.font(40).getname()})")
src = open(os.path.join(HERE, "bright_thumb.py"), encoding="utf-8").read()
ck("Spark·API 를 안 쓴다(그림만 PIL)", "wbspark" not in src and "anthropic" not in src and "requests" not in src)
ck("출생연도 알약: 어르신 쪽 많아야 넷", BT.years_label("원숭이") == "44·56·68·80년생"
   and BT.years_label("고양이", []) == "")

print("── 2027 깊이 보기")
E = LF.episodes()
bad = []
for ep in E:
    p = LR.thumb_parts(ep)
    if not p["head"].startswith("2027년") or not p["big"]:
        bad.append((ep["id"], "글자 없음", p["head"], p["big"]))
        continue
    if BT.text_w(d, p["head"], BT.fit_size(d, p["head"], 700, 96, 52)) > 700:
        bad.append((ep["id"], "위 줄", p["head"]))
    s2 = BT.fit_size(d, p["big"], 700, 190, 100)
    if BT.text_w(d, p["big"], s2) > 700:
        s2, l2 = BT.wrap_fit(d, p["big"], 700, 2, 150, 72)
        if len(l2) > 2 or any(BT.text_w(d, x, s2) > 700 for x in l2):
            bad.append((ep["id"], "큰 줄", p["big"]))
    for key, hi, lo, w in (("red", 80, 44, 648), ("foot", 54, 34, 640)):
        t = p[key]
        if t and BT.text_w(d, t, BT.fit_size(d, t, w, hi, lo)) > w:
            bad.append((ep["id"], key, t))
ck(f"편 {len(E)}개 전부: 위 줄·큰 줄·빨간 상자·알약이 왼쪽 칸(700) 안", not bad, str(bad[:3]))
p22 = LR.thumb_parts(next(e for e in E if e["id"] == "E22"))
ck("E22: '2027년 원숭이띠 / 건강운 / 환절기엔 목 감싸기 / 44·56·68·80년생'",
   (p22["head"], p22["big"], p22["red"], p22["foot"]) == ("2027년 원숭이띠", "건강운", "환절기엔 목 감싸기", "44·56·68·80년생"),
   str(p22))
p24 = LR.thumb_parts(next(e for e in E if e["id"] == "E24"))
ck("E24(묶음): '2027년 돼지·토끼·양띠' · 알약 '출생연도별 풀이' · 캐릭터 셋", p24["head"] == "2027년 돼지·토끼·양띠"
   and p24["foot"] == "출생연도별 풀이" and len(p24["animals"]) == 3)
p33 = LR.thumb_parts(dict(E[0], thumb={"big": "돼지·토끼·양", "sub": "나들이 달력", "pill": "모여 걷기"},
                          animals=["돼지", "토끼", "양"], kind="group"))
ck("big 에 2027 이 없는 묶음 편(E33~)도 '2027년 돼지·토끼·양띠'", p33["head"] == "2027년 돼지·토끼·양띠", p33["head"])
ck("돈 얘기 편에만 금화", LR.thumb_parts(next(e for e in E if e["id"] == "E21"))["coins"] and not p22["coins"])
old = dict(E[0], thumb={"big": "2027 쥐띠", "sub": "48~08년생", "pill": "천살 겸손하게"}, animals=["쥐"], kind="single")
po = LR.thumb_parts(old)
ck("예전 단독 편(sub 가 출생연도)은 큰 줄 = pill · 알약 = 출생연도", po["big"] == "천살 겸손하게" and po["foot"] == "48~08년생")
im = LR.draw_thumbnail({"ep": next(e for e in E if e["id"] == "E22")})
ck("썸네일 1280×720 · 밝다(평균 밝기 150 넘게 · 예전 어두운 꼴은 80 아래)", im.size == (1280, 720) and lum(im) > 150,
   f"{lum(im):.0f}")
right = im.crop((860, 120, 1120, 600))
ck("오른쪽에 캐릭터가 크게(바탕색이 아닌 점이 많다)", lum(right) < lum(im.crop((40, 600, 300, 700))) + 60
   and len(set(right.resize((32, 32)).tobytes()[i:i + 3] for i in range(0, 32 * 32 * 3, 3))) > 200)
os.environ["THUMB_DARK"] = "1"
dark = LR.draw_thumbnail({"ep": next(e for e in E if e["id"] == "E22")})
os.environ.pop("THUMB_DARK")
ck("THUMB_DARK=1 이면 예전 어두운 꼴(되돌리기)", dark.size == (1280, 720) and lum(dark) < 110, f"{lum(dark):.0f}")

print("── 밤 라디오")
long_title = "장독대 옆 감나무에 까치가 아침마다 울던 까닭을 할머니가 들려주셨더니"[:40]
size, lines = BT.wrap_fit(d, long_title, 800, 3, 118, 64)
ck("이야기 제목 40자도 세 줄 · 800 폭 안", len(lines) <= 3 and all(BT.text_w(d, x, size) <= 800 for x in lines),
   f"{size} {lines}")
plan = {"date": "2026-12-21", "story": "장독대 옆 감나무에 까치가 울던 까닭", "story_kind": "옛이야기",
        "top": ["원숭이", "닭", "소"], "for_short": "12월 22일"}
rim = RR.draw_thumbnail(plan, None, "/tmp")
ck("라디오 썸네일 1280×720 · 밝다", rim.size == (1280, 720) and lum(rim) > 140, f"{lum(rim):.0f}")
rim2 = RR.draw_thumbnail(dict(plan, top=[]), None, "/tmp")
ck("내일 1위를 모르면 캐릭터 없이도 그린다", rim2.size == (1280, 720))
_orig = BT.draw_radio
BT.draw_radio = lambda *a, **k: 1 / 0
rim3 = RR.draw_thumbnail(plan, None, "/tmp")
BT.draw_radio = _orig
_orig = BT.draw_episode
BT.draw_episode = lambda *a, **k: 1 / 0
lim3 = LR.draw_thumbnail({"ep": next(e for e in E if e["id"] == "E22")})
BT.draw_episode = _orig
ck("밝은 썸네일이 깨져도 예전 꼴로 그린다(썸네일 때문에 업로드가 막히지 않게)",
   rim3.size == (1280, 720) and lim3.size == (1280, 720) and lum(lim3) < 110)

print(f"\n{'✅ 전부 통과' if not FAIL else f'❌ {FAIL}개 실패'}")
sys.exit(1 if FAIL else 0)
