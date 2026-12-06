#!/usr/bin/env python3
"""lunar.py — 양력 → 음력(표 쇼츠 첫 화면 '양력 · 음력' 줄). 실행: python pipeline/test_lunar.py"""
from __future__ import annotations
import datetime as dt
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import lunar as L   # noqa: E402

FAIL = 0


def ck(name, cond, detail=""):
    global FAIL
    if cond:
        print(f"  ✓ {name}")
    else:
        FAIL += 1
        print(f"  ✗ {name}  {detail}")


D = dt.date
print("── 아는 날짜")
ck("2026 동지 12/22 = 음력 11월 14일(애동지 아님)", L.label(D(2026, 12, 22)) == "음력 11월 14일", L.label(D(2026, 12, 22)))
ck("2027 설 2/7 = 음력 1월 1일", L.lunar(D(2027, 2, 7)) == (2027, 1, 1, False))
ck("2027 추석 9/15 = 음력 8월 15일", L.label(D(2027, 9, 15)) == "음력 8월 15일")
ck("2027 동지 12/22 = 음력 11월 25일", L.label(D(2027, 12, 22)) == "음력 11월 25일")
ck("대설 12/7 = 음력 10월 29일", L.label(D(2026, 12, 7)) == "음력 10월 29일")
ck("윤달은 '윤' 을 붙인다(2028 윤5월)", L.label(D(2028, 6, 25)) == "음력 윤5월 3일", L.label(D(2028, 6, 25)))
ck("양력·음력 같이", L.both(D(2026, 12, 22)) == "양력 12월 22일 · 음력 11월 14일")
ck("표 밖이면 음력을 쓰지 않는다(None · 양력만)", L.label(D(2024, 1, 1)) is None and L.lunar(L.LAST + dt.timedelta(1)) is None
   and L.both(D(2040, 1, 1)) == "양력 1월 1일")

print("── 표 모양")
starts = [D.fromisoformat(s) for s, *_ in L.MONTHS]
gaps = [(b - a).days for a, b in zip(starts, starts[1:])]
ck("음력 한 달은 29일이나 30일", set(gaps) <= {29, 30}, set(gaps))
ck("2026-12 ~ 2030-12 를 다 덮는다", starts[0] <= D(2026, 12, 1) and L.LAST >= D(2030, 12, 31))
ck("달 순서가 이어진다(윤달은 같은 달 번호 뒤)", all(
    (m2 == m1 % 12 + 1 and not l2) or (m2 == m1 and l2 and not l1) or (m1 == m2 and l1 is False and l2)
    for (_, _, m1, l1), (_, _, m2, l2) in zip(L.MONTHS, L.MONTHS[1:])))

try:
    from korean_lunar_calendar import KoreanLunarCalendar
except ImportError:
    KoreanLunarCalendar = None
if KoreanLunarCalendar:
    print("── 천문연 자료(korean-lunar-calendar)와 날마다 대조")
    bad = []
    d = starts[0]
    while d <= L.LAST:
        c = KoreanLunarCalendar()
        c.setSolarDate(d.year, d.month, d.day)
        if L.lunar(d) != (c.lunarYear, c.lunarMonth, c.lunarDay, bool(c.isIntercalation)):
            bad.append(d.isoformat())
        d += dt.timedelta(1)
    ck(f"{starts[0]} ~ {L.LAST} 전부 같다", not bad, bad[:5])
else:
    print("  (korean-lunar-calendar 없음 — 날마다 대조는 건너뜀)")

print("\n✅ 전부 통과" if not FAIL else f"\n❌ {FAIL}개 실패")
sys.exit(1 if FAIL else 0)
