#!/usr/bin/env python3
"""출생연도 표 고르기(flow_learn) 회귀 테스트 — 깃 · 네트워크 없이 가짜 성적으로 돌린다.

    python pipeline/test_flow_learn.py
"""
from __future__ import annotations

import datetime as dt
import json
import math
import os
import random
import statistics as st
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(os.path.dirname(HERE), "tools"))
import flow_card as F    # noqa: E402
import flow_learn as L   # noqa: E402

FAIL = 0
DAY = dt.timedelta(days=1)


def ck(name, cond, detail=""):
    global FAIL
    if cond:
        print(f"  ✓ {name}")
    else:
        FAIL += 1
        print(f"  ✗ {name}  {detail}")


HAND = {F.START + DAY * k: e["id"] for k, e in enumerate(F.EPISODES)}
ck("손으로 쓴 14편이 전부 성적표에 들어간다", set(L.OLD) == {e["id"] for e in F.EPISODES} == set(L.SAME))
ck("손으로 쓴 편과 같은 표 이름이 진짜 그 표다(칸이 거의 같다 · 말년 재물은 3번 이상/4번 이상이라 빼고)",
   all(len({r["born"] for r in F.rows(F._ep(k))} ^ {r["born"] for r in F.rows(F.auto_ep(v + ".0"))}) <= 2 for k, v in L.SAME.items() if k != "late_money10"))

print("── 여러 달 돌려 보기(가짜 성적)")


def run(learn: bool, seed: int, days: int = 200):
    rnd = random.Random(seed)
    good = {t: rnd.gauss(0, 0.5) for t in F.AUTO}
    shape = {s: rnd.gauss(0, 0.3) for s in F.SHAPES}

    def true(e):
        sh, ths, _ = L.feats(e)
        return st.mean(good[t] for t in ths) + shape[sh]
    hist = dict(HAND)
    views = {d: math.expm1(9.5 + true(e) + rnd.gauss(0, 1)) for d, e in hist.items()}
    d = F.AUTO_FROM
    for _ in range(days):
        seen = {x: v for x, v in views.items() if x <= d - 3 * DAY} if learn else {}
        hist[d] = L.rank(d, hist, L.arms(hist, seen, {}, d))[0][1]
        views[d] = math.expm1(9.5 + true(hist[d]) + rnd.gauss(0, 1))
        d += DAY
    return hist, st.mean(true(e) for x, e in hist.items() if x >= F.AUTO_FROM + 60 * DAY)


runs = [run(True, s) for s in range(4)]
base = [run(False, s) for s in range(4)]
ck("성적을 보고 고르면 안 보고 고를 때보다 낫다(가짜 성적 4번 평균)", st.mean(r[1] for r in runs) > st.mean(r[1] for r in base) + 0.1,
   (round(st.mean(r[1] for r in runs), 2), round(st.mean(r[1] for r in base), 2)))
for hist, _ in runs[:2]:
    days = sorted(hist)
    last, gap, tl, tgap = {}, 999, {}, 999
    for x in days:
        k, t = L.table_key(hist[x]), F.title(F._ep(hist[x]))
        gap, tgap = min(gap, (x - last.get(k, dt.date.min)).days), min(tgap, (x - tl.get(t, dt.date.min)).days)
        last[k], tl[t] = x, x
    ck("같은 표는 45일 · 똑같은 제목은 120일 안에 다시 안 나온다", gap >= L.COOLDOWN and tgap >= L.TITLE_GAP, (gap, tgap))
    auto = [hist[x] for x in days if x >= F.AUTO_FROM]
    share = max(sum(t in L.feats(e)[1] for e in auto) for t in F.AUTO) / len(auto)
    ck("한 주제로 쏠리지 않는다(40% 아래) · 열 주제를 다 써 본다",
       share < 0.4 and {t for e in auto for t in L.feats(e)[1]} == set(F.AUTO), round(share, 2))
    ck("이틀 내리 똑같은 주제는 드물다(10% 아래)",
       sum(L.feats(a)[1] == L.feats(b)[1] for a, b in zip(auto, auto[1:])) < 0.1 * len(auto))
ck("같은 숫자면 늘 같은 편을 고른다(두 번 돌아도 같다)", run(True, 1, 70)[0] == run(True, 1, 70)[0])

print("── 쉬는 날(성적이 나쁠 때)")
D0 = dt.date(2027, 3, 1)
weak = {D0 - DAY * k: 500.0 for k in range(3, 15)}
other = [(D0 - DAY * k, 1000.0) for k in range(3, 15)] * 2
r = [L.rest(D0 + DAY * k, weak, other)[0] for k in range(6)]
ck("다른 표의 절반이면 하루 걸러 쉰다", r.count(True) == 3 and all(a != b for a, b in zip(r, r[1:])), r)
ck("나아지면 다시 매일", not any(L.rest(D0 + DAY * k, {d: 900.0 for d in weak}, other)[0] for k in range(6)))
ck("편이 열 개가 안 되면 안 쉰다", not L.rest(D0 + DAY, dict(list(weak.items())[:5]), other)[0] and not L.rest(D0, dict(list(weak.items())[:5]), other)[0])

print("── 숫자가 없거나 깨졌을 때")
_posted = L.posted
L.posted = lambda before: {d: e for d, e in HAND.items() if d < before}


def rec(d, title, v, niche="own_wb", ch="왕별이"):
    pub = dt.datetime.combine(d, dt.time(1, 40), dt.timezone.utc)
    return {"ch": ch, "niche": niche, "title": title, "pub": pub.isoformat(), "first": pub.isoformat(),
            "views": {(pub + dt.timedelta(hours=h)).strftime("%Y-%m-%dT%H:%M+00:00"): int(v * h / 48) for h in (1, 24, 48, 72)}}


with tempfile.TemporaryDirectory() as td:
    p = os.path.join(td, "r.json")
    os.environ["FLOW_REGISTRY"] = p
    day = dt.date(2027, 1, 5)
    ck("파일이 없으면 순서대로", L.choose(day) == (F.plain(day), "숫자를 못 읽어 순서대로"))
    open(p, "w").write("{깨짐")
    ck("파일이 깨져도 순서대로", L.choose(day)[0] == F.plain(day))
    open(p, "w").write("{}")
    eid, why = L.choose(day)
    ck("빈 파일이면 안 해 본 것부터 고른다", eid is not None and "성적 0편" in why, (eid, why))
    reg = {str(k): rec(d, F.title(F._ep(e)) + " #shorts", 40000 if "money" in e else 2000) for k, (d, e) in enumerate(HAND.items())}
    reg |= {f"o{k}": rec(d, "오늘 띠별 운세 1위~12위 #shorts", 3000) for k, d in enumerate(HAND)}
    reg["x"] = {"niche": "own_wb", "title": None, "pub": None, "views": None}
    json.dump(reg, open(p, "w"))
    eid, why = L.choose(day)
    fl, oth = L.own_views(L.registry())
    A = L.arms(L.posted(day), fl, {}, day)
    ck("우리 조회를 읽는다(출생연도 표 14 · 다른 표 14)", len(fl) == 14 and len(oth) == 14, (len(fl), len(oth)))
    ck("잘된 주제(재물)가 안 된 주제(귀인)보다 점수가 높다", A[("주제", "money")][0] > A[("주제", "helper")][0])
    ck("고른 편은 그대로 표가 된다", eid is not None and F.storyboard(day, F.auto_ep(eid), why)["scenes"][0]["cells"], why)
    L.posted = lambda before: (_ for _ in ()).throw(RuntimeError("깃 고장"))
    ck("깃이 고장 나도 편은 나간다", L.choose(day)[0] == F.plain(day))
    del os.environ["FLOW_REGISTRY"]
L.posted = _posted
out = {f"c{c}{k}": rec(D0 - DAY * (3 + k), "귀인 만나는 띠" if k < 3 else "오늘 운세", 9000 if k < 3 else 1000, "fortune_kr", f"채널{c}")
       for c in range(3) for k in range(8)}
o = L.outside(out, D0)
ck("바깥에서 요즘 잘되는 주제에 출발점을 준다 · 모르는 주제는 0", o["helper"] > 0.3 and o["friend"] == 0.0, o)

print()
if FAIL:
    print(f"❌ 실패 {FAIL}개")
    sys.exit(1)
print("✅ 전부 통과")
