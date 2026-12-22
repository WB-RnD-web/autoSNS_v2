#!/usr/bin/env python3
"""talk.py — 표 쇼츠 목소리 말투(2026-12-13 사용자 "친근하고 나근나근하게 · 꼭 하나로 국한되지 말고"). 실행: python pipeline/test_talk.py"""
from __future__ import annotations
import collections
import datetime as dt
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import talk as T                 # noqa: E402
import readout as R              # noqa: E402
import upload_gate as G          # noqa: E402
import outro                     # noqa: E402

FAIL = 0
D = dt.date
K9 = dt.timezone(dt.timedelta(hours=9))


def ck(name, cond, detail=""):
    global FAIL
    if cond:
        print(f"  ✓ {name}")
    else:
        FAIL += 1
        print(f"  ✗ {name}  {detail}")


print("talk — 조사")
ck("받침: 띠·씨·세는 없음, 생·일·덕은 있음",
   not T.batchim("소띠") and not T.batchim("김씨") and not T.batchim("65세")
   and T.batchim("1월생") and T.batchim("27일생") and T.batchim("자식 덕"))
ck("숫자는 읽는 소리로(0 영·1 일·3 삼·6 육·7 칠·8 팔 = 받침)",
   [T.batchim(f"끝자리 {k}") for k in range(10)] == [True, True, False, True, False, False, True, True, True, False])
ck("j(): 띠예요 · 1월생이에요", T.j("소띠", "이에요", "예요") == "소띠예요" and T.j("1월생", "이에요", "예요") == "1월생이에요")

print("talk — 켜는 날 · readout 에 끼움")
ck("12/14 부터", T.is_on(D(2026, 12, 14)) and not T.is_on(D(2026, 12, 13)) and not T.is_on(None))
import fortune_card  # noqa: E402
sb14 = fortune_card.build_spec({"date": "2026-12-14", "topic": "fortune", "scenes": []})
n14 = R.for_storyboard(sb14, now=dt.datetime(2026, 12, 13, 20, 0, tzinfo=K9))
ck("for_storyboard 12/14 = talk 대본", n14 == T.speak({"topic": "fortune"}, sb14["scenes"][0], D(2026, 12, 14))[0], n14)
sb13 = fortune_card.build_spec({"date": "2026-12-13", "topic": "fortune", "scenes": []})
n13 = R.for_storyboard(sb13, now=dt.datetime(2026, 12, 12, 20, 0, tzinfo=K9))
ck("12/13 은 예전 짧게 읽기 그대로", n13 and n13.endswith(R.CARD_END_SHORT), n13)

print("talk — 120일 × 표 전부: 길이·말투·검사")
seen = collections.defaultdict(list)
problems, long_, stiff, nontalk, templ = [], [], [], [], collections.defaultdict(set)
STIFF = ("순위입니다", "순위예요", "로 보는")           # 표를 받아 적은 말 — talk 대본엔 없어야 한다
for k in range(120):
    d = D(2026, 12, 14) + dt.timedelta(days=k)
    for nm, sp in G.day_specs(d).items():
        if nm == "pulli":
            continue
        sc = sp["scenes"][0]
        n = str(sc.get("narration") or "")
        r = T.speak({"topic": sp.get("topic"), "slot": sp.get("slot")}, dict(sc), d)
        kind = T.kind_of({"topic": sp.get("topic"), "slot": sp.get("slot")}, sc)
        if r is None:
            if sc.get("type") != "yearlist":             # 출생연도 표(10:40 flow_card · 12시 noon_card)는 제 문장(say)을 쓴다 — talk 대본이 아니다
                nontalk.append((d, nm))
        else:
            templ[kind].add(r[1])
            seen[kind].append(r[1])
            if any(w in n for w in STIFF):
                stiff.append((d, nm, n))
        if R.total_est(n) > R.TARGET_TOTAL:
            long_.append((d, nm, R.total_est(n)))
        p = G.problems(sp, sp)
        if p:
            problems.append((d, nm, p))
ck("기계 검사 통과(목소리 순위·AI 말투 포함)", not problems, problems[:3])
ck("길이 어림 15.5초 안", not long_, long_[:3])
ck("talk 대본엔 '순위입니다 · ~로 보는' 같은 받아 적은 말이 없다", not stiff, stiff[:2])
ck("talk 대본이 거의 늘 나간다(못 나간 칸 5% 미만)", len(nontalk) < 0.05 * 120 * 7, (len(nontalk), nontalk[:5]))
ck("표 종류마다 대본이 여러 벌 돈다(셋 이상)", all(len(v) >= 3 for v in templ.values()) and len(templ) == 8, dict(templ))
same = sum(1 for v in seen.values() for a, b in zip(v, v[1:]) if a == b)
ck("같은 칸이 이틀 내리 같은 대본인 날 10% 미만", same < 0.1 * sum(len(v) for v in seen.values()), same)

print("talk — 말 모양")
for k in range(40):
    d = D(2026, 12, 14) + dt.timedelta(days=k)
    for nm, sp in G.day_specs(d).items():
        n = str(sp["scenes"][0].get("narration") or "")
        if nm == "pulli":
            continue
        bad = [w for w in ("띠이에요", "씨이에요", "생예요", "띠이고요", "일생예요", "띠을", "덕를") if w in n]
        if bad:
            ck(f"조사 {d} {nm}", False, (bad, n))
ck("조사 틀린 말 없음(띠이에요 · 생예요 …)", True)
fc = G.day_specs(D(2026, 12, 15))["fortune"]["scenes"][0]
rows = sorted(fc["rows"], key=lambda r: r["rank"])
ck("12띠 운세: 1위 띠를 말로(일등 · 제일 · 맨 위 · 분들)", rows[0]["animal"] + "띠" in fc["narration"], fc["narration"])
yr = G.day_specs(D(2026, 12, 16))["name_year"]["scenes"][0]
ck("해 끝자리: '52년생, 62년생'처럼 손에 잡히게", re.search(r"5\d년생, 6\d년생", yr["narration"]), yr["narration"])
lu = G.day_specs(D(2026, 12, 16))["name_lunar"]["scenes"][0]
ck("음력 끝자리: '음력 7일, 17일, 27일생'", re.search(r"음력 \d+일, \d+일", lu["narration"]) and "·" not in lu["narration"], lu["narration"])
ck("화면 테마 글말(몸 가벼움·운 트임·집안 평안)은 말로 바꿔 읽는다",
   all(T.SPOKEN_THEME[k] for k in ("몸 가벼움", "운 트임", "집안 평안")))
ck("12위 띠는 조언만(깎아내리는 말 X)", all(not any(w in v for w in ("최악", "나빠", "망")) for v in T.SPOKEN_LOW.values()))

print("기계 검사 — 말로 읽는 순위")
sc = G.day_specs(D(2026, 12, 15))["fortune"]["scenes"][0]
wrong = sc["narration"].replace(rows[0]["animal"] + "띠", "개띠" if rows[0]["animal"] != "개" else "쥐띠", 1)
ck("일등 띠를 바꾸면 걸린다", any("표에선" in p for p in G.voice_problems(dict(sc, narration=wrong))), wrong)
ck("번역투가 들어가면 걸린다", any("AI 말투" in p for p in G.voice_problems(dict(sc, narration=sc["narration"] + " 이를 통해 복이 와요."))))
sn = G.day_specs(D(2026, 12, 15))["name_surname"]["scenes"][0]
ck("성씨 '이등은 ○씨'가 표와 다르면 걸린다",
   any("표에선" in p for p in G.voice_problems(dict(sn, narration="성씨마다 돈복이 다르대요. 일등은 안씨, 이등은 김씨예요."))))
ck("성씨 '1월생'이 '11월생' 안에서 잘못 잡히지 않는다(달 표)",
   G._spoken_ranks({"type": "grid", "cells": [{"big": "1월생", "small": "1위"}, {"big": "11월생", "small": "9위"}]}, "11월생 분들") == [9])

print("화면 문구")
ck("'건강 챙기면 굿'(영어) · '관계가 순조'(토막말) 없음",
   not any(x in v for v in fortune_card.LINES.values() for x in ("건강 챙기면 굿", "관계가 순조")))

print(f"\n{'❌ 실패 ' + str(FAIL) if FAIL else '✅ 전부 통과'}")
sys.exit(1 if FAIL else 0)
