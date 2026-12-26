#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""이야기가 나가는 날의 달력 — 봇이 '이맘때 이야기'를 고를 때 보는 쪽지(2026-12-26).

왜: 12/26 사용자 "자동화할때는 계절이나 그 시기 또는 해당 일자에 있었던 유명한 이야기를 써도 좋을듯".
날짜는 모델이 외워서 쓰면 틀린다. 그래서 요일 · 음력 · 절기 · 명절은 코드가 적어 주고, 그날 있었던 일은 봇이 웹에서 찾아 열어 본다.
  절기는 해의 겉보기 황경으로 센다(오차 15분쯤. 2026~2052년을 천문 계산과 맞춰 보니 자정에 걸린 2031년 입동 하루만 다르다). 음력은 pipeline/lunar.py 표(표 밖이면 음력 줄이 빠진다).

    python story3d/almanac.py 2027-02-03 …
"""
from __future__ import annotations

import datetime as dt
import math
import os
import sys
from urllib.parse import quote

sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "pipeline"))
import lunar  # noqa: E402

KST = dt.timezone(dt.timedelta(hours=9))
TERMS = ["춘분", "청명", "곡우", "입하", "소만", "망종", "하지", "소서", "대서", "입추", "처서", "백로",
         "추분", "한로", "상강", "입동", "소설", "대설", "동지", "소한", "대한", "입춘", "우수", "경칩"]     # 황경 0도부터 15도마다
SUN = {(1, 1): "새해 첫날", (3, 1): "삼일절", (4, 5): "식목일", (5, 1): "노동절", (5, 5): "어린이날", (5, 8): "어버이날", (5, 15): "스승의 날",
       (6, 6): "현충일", (6, 25): "육이오", (7, 17): "제헌절", (8, 15): "광복절", (10, 1): "국군의 날", (10, 2): "노인의 날", (10, 3): "개천절",
       (10, 9): "한글날", (12, 25): "성탄절", (12, 31): "한 해 마지막 날"}
MOON = {(1, 1): "설날", (1, 15): "정월 대보름", (3, 3): "삼짇날", (4, 8): "부처님 오신 날", (5, 5): "단오", (7, 7): "칠석", (7, 15): "백중",
        (8, 15): "추석", (9, 9): "중양절"}
WEEK = "월화수목금토일"
AHEAD = 10                                           # 며칠 앞 명절 · 절기까지 '다가오는 날'로 치나


def sun_lon(t: dt.datetime) -> float:
    """해의 겉보기 황경(도)."""
    c = ((t - dt.datetime(2000, 1, 1, 12, tzinfo=dt.timezone.utc)).total_seconds() + 69) / 86400 / 36525
    m = math.radians(357.52911 + 35999.05029 * c - .0001537 * c * c)
    e = (1.914602 - .004817 * c) * math.sin(m) + (.019993 - .000101 * c) * math.sin(2 * m) + .000289 * math.sin(3 * m)
    return (280.46646 + 36000.76983 * c + .0003032 * c * c + e - .00569 - .00478 * math.sin(math.radians(125.04 - 1934.136 * c))) % 360


def term(d: dt.date) -> str | None:
    """그날(한국 시각)에 든 절기."""
    t = dt.datetime(d.year, d.month, d.day, tzinfo=KST)
    a, b = (int(sun_lon(x) // 15) for x in (t, t + dt.timedelta(days=1)))
    return TERMS[b] if a != b else None


def names(d: dt.date) -> list[str]:
    """그날의 이름 — 절기 · 명절 · 기념일. 섣달그믐은 다음 날이 설날인 날."""
    out = [SUN.get((d.month, d.day)), term(d)]
    x, y = lunar.lunar(d), lunar.lunar(d + dt.timedelta(days=1))
    if x and not x[3]:
        out.append(MOON.get((x[1], x[2])))
    if y and y[1:3] == (1, 1):
        out.append("섣달그믐")
    return [n for n in out if n]


def coming(d: dt.date, n: int = AHEAD) -> list[tuple[dt.date, str]]:
    return [(d + dt.timedelta(days=i), x) for i in range(1, n + 1) for x in names(d + dt.timedelta(days=i))]


def ko(d: dt.date) -> str:
    return f"{d.month}월 {d.day}일"


def season(d: dt.date) -> str:
    return ["한겨울", "늦겨울", "이른 봄", "봄", "늦봄", "초여름", "한여름", "늦여름", "초가을", "가을", "늦가을", "초겨울"][d.month - 1]


def note(d: dt.date) -> str:
    """봇에게 줄 쪽지."""
    out = [f"- 나가는 날: {lunar.both(d)} · {WEEK[d.weekday()]}요일 · {season(d)}"]
    if names(d):
        out.append("- 이날은 " + ", ".join(names(d)))
    back = next((f"{ko(d - dt.timedelta(days=i))} {x}" for i in range(1, 16) if (x := term(d - dt.timedelta(days=i)))), "")
    if back:
        out.append(f"- 지난 절기: {back}")
    if coming(d):
        out.append("- 다가오는 날: " + ", ".join(f"{ko(x)} {n}" for x, n in coming(d)))
    out.append(f"- {ko(d)}에 있었던 일을 모아 둔 쪽: https://ko.wikipedia.org/wiki/{quote(ko(d).replace(' ', '_'))}")
    return "\n".join(out)


def fits(d: dt.date, md: str, days: int = 3) -> bool:
    """'MM-DD' 가 나가는 날 앞뒤 며칠 안인가."""
    try:
        m, k = (int(x) for x in md.split("-"))
        return any(abs((dt.date(y, m, k) - d).days) <= days for y in (d.year - 1, d.year, d.year + 1) if not (m == 2 and k == 29 and y % 4))
    except (ValueError, AttributeError):
        return False


if __name__ == "__main__":
    for a in sys.argv[1:] or [dt.datetime.now(KST).date().isoformat()]:
        print(note(dt.date.fromisoformat(a)), "\n")
