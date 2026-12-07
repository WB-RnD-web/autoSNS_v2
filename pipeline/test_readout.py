#!/usr/bin/env python3
"""readout.py — 표 쇼츠 '읽어 주기'(2026-12-07 사용자 "여유 있게 15~20초 · 말하기"). 실행: python pipeline/test_readout.py"""
from __future__ import annotations
import datetime as dt
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import readout as R              # noqa: E402
import motion_short as M         # noqa: E402
import fortune_card, theme_card, name_card, tier_card, age_card, pulli_card  # noqa: E402,E401
from theme_card import BANNED    # noqa: E402

FAIL = 0
D = dt.date


def ck(name, cond, detail=""):
    global FAIL
    if cond:
        print(f"  ✓ {name}")
    else:
        FAIL += 1
        print(f"  ✗ {name}  {detail}")


def tables(d):
    out = {"fortune": fortune_card.build_spec({"date": d.isoformat(), "topic": "fortune", "scenes": []}),
           "theme": theme_card.storyboard(d), "tier": tier_card.storyboard(d)}
    for s in ("year", "am", "surname", "pm", "lunar"):
        try:
            out[s] = name_card.storyboard(d, s)
        except Exception:  # noqa: BLE001 — 그날 없는 칸
            pass
    return out


print("── 켜는 날")
ck("12/8 부터 · 12/7 은 그대로", R.is_on(D(2026, 12, 8)) and not R.is_on(D(2026, 12, 7)))

print("── 표마다 읽을 말")
d = D(2026, 12, 9)
T = tables(d)
fc = T["fortune"]["scenes"][0]
n = R.narration(fc)
ranks = [int(x) for x in re.findall(r"(\d+)위 [가-힣]+띠", n)]
ck("12띠 표: 표 이름 → 1위~12위 열두 띠 전부(화면 위→아래) → 댓글 한 줄", ranks == list(range(1, 13))
   and n.startswith("오늘 띠별 운세 순위입니다. 1위 ") and n.endswith(R.CARD_END)
   and all(f"{r['rank']}위 {r['animal']}띠" in n for r in fc["rows"]), n)
ck("네 띠마다 한 번 쉰다(마침표)", n.count(".") == 1 + 3 + 1, n)
for k in ("year", "surname", "pm", "lunar"):
    sc = T[k]["scenes"][0]
    nn = R.narration(sc)
    rr = [int(x) for x in re.findall(r"(\d+)위 ", R.reading(sc))]
    ck(f"순위 칸 표({k}): 1위부터 차례로 · 3개 이상 · 원래 끝 문장 그대로",
       rr[:3] == [1, 2, 3] and rr == list(range(1, len(rr) + 1)) and R.reading(sc) in nn and nn.startswith(R._sentences(sc["narration"])[0])
       and nn.endswith(R._sentences(sc["narration"])[-1]), nn)
ck("음력 끝자리 칸은 '끝자리 2'로(가운뎃점 '1·11·21일'을 읽지 않는다)", "·" not in R.reading(T["lunar"]["scenes"][0])
   and "1위 끝자리 " in R.reading(T["lunar"]["scenes"][0]), R.reading(T["lunar"]["scenes"][0]))
am = R.reading(T["am"]["scenes"][0])
ck("이름 글자 표(순위 없음): 뜻과 소리('빛 광')", "위 " not in am and am.split(",")[0] == T["am"]["scenes"][0]["cells"][0]["note"], am)
age = age_card.storyboard(D(2026, 12, 10), "fortune_theme")["scenes"][0]
ck("나이 표: 50·60·70·80년생 네 개를 예로", re.findall(r"(\d+)년생은 \d+세", R.reading(age)) == ["50", "60", "70", "80"],
   R.reading(age))
tn = R.narration(T["tier"]["scenes"][0])
ck("등급표: 대길·길·보통을 읽고 '대길은'은 한 번만 · 조심 띠는 원래대로 '쉬어 가세요' · '조심은' 없음",
   tn.count("대길은") == 1 and "길은 " in tn and "쉬어 가세요" in tn and "조심은" not in tn, tn)
ck("궁합표·덕담표는 그대로(None)", R.narration({"type": "gunghap", "narration": "가요."}) is None
   and R.narration({"type": "bless", "narration": "가요."}) is None)

print("── 길이 · 말(60일)")
lens, bad, empty = {}, [], []
for k in range(60):
    dd = D(2026, 12, 8) + dt.timedelta(days=k)
    for nm, sb in tables(dd).items():
        nn = R.narration(sb["scenes"][0])
        if not nn:
            empty.append((dd, nm))
            continue
        lens[nm] = max(lens.get(nm, 0), R.est("왕별이 운세! " + nn))
        bad += [(dd, nm, w) for w in BANNED if w in nn]
ck("표마다 읽을 말이 있다", not empty, empty[:3])
ck("금지 말 없음", not bad, bad[:3])
# 영상 = 첫 목소리 0.3초 뒤 + 목소리 + 여유 PAD + '내일 1위' 끝인사(2.5~3.2초)
over = {k: round(0.3 + v + M.PAD + 3.0, 1) for k, v in lens.items() if not 15.0 <= 0.3 + v + M.PAD + 3.0 <= 21.0}
ck("어림 영상 길이 15~21초(사용자 '15~20초 정도' · 목소리는 어림이라 1초 여유)", not over, over)
ck("15초 상한을 20초로(늘리는 몫만 멈춘다)", M.TOTAL_CAP == 20.0)

print("── 붙는 곳")
k9 = dt.timezone(dt.timedelta(hours=9))
now = dt.datetime(2026, 12, 8, 20, 0, tzinfo=k9)
sb = dict(T["theme"], date="2026-12-09")
ck("for_storyboard: 표 쇼츠 + 켜는 날 → 새 내레이션", R.for_storyboard(sb, now=now) == R.narration(sb["scenes"][0]))
ck("켜기 전 날 · 표가 아닌 쇼츠 · 풀이형(이미 23~25초) → None",
   R.for_storyboard(dict(sb, date="2026-12-07"), now=dt.datetime(2026, 12, 6, 20, 0, tzinfo=k9)) is None
   and R.for_storyboard(dict(sb, topic="news"), now=now) is None
   and R.for_storyboard(pulli_card.storyboard(D(2026, 12, 9)), now=now) is None)
rp = open(os.path.join(HERE, "run_pipeline.py"), encoding="utf-8").read()
ck("run_pipeline: 표가 정해진 뒤 · 렌더 전에 · 실패해도 쇼츠는 나간다", "import readout" in rp
   and rp.index("readout.for_storyboard(sb, spec)") < rp.index("outro.for_storyboard(sb, spec)")
   < rp.index("motion_short.build_motion(") and "읽어 주기 건너뜀" in rp
   and 'spec["scenes"][0]["narration"] = rn' in rp)

print("\n✅ 전부 통과" if not FAIL else f"\n❌ {FAIL}개 실패")
sys.exit(1 if FAIL else 0)
