#!/usr/bin/env python3
"""낮 12시 출생연도 두 번째 편(2026-12-31~) — 띠 순위 표가 나가던 날 그 자리에 나간다(하루 편수는 그대로 · theme_card 가 부른다).

왜: 띠 순위(theme)는 첫 48시간 1,600회 안팎에 머물고 12/21 편은 124회에서 멈췄다. 출생연도 표는 44,800 · 18,515 · 43,573(하루)회.
    사용자 12/22 "하루에 10편 가까이 다른 형태? 다른주제? 다양하게" → 편수 대신 묻는 말을 늘리기로 하고 "12시 칸 PR 만들어줘".
무엇: 계산은 10:40 표(flow_card)와 똑같다(age_card.fits). 묻는 말만 다르다.
  bok3·5·10  앞으로 N년 내 출생연도엔 무슨 복이 들어올까      36칸 전부 · 가장 여러 해 드는 복(같으면 먼저 오는 복)
  best5·10   앞으로 N년 중에 제일 좋은 해는 언제일까             36칸 전부 · 여러 가지 복이 한꺼번에 드는 해(같으면 먼저 오는 해)
  more5·10   말년에 돈복이 많을까 자식복이 많을까             36칸 전부 · 두 복이 드는 해 수를 견준다('반반'도 있다)
  how        내 돈복은 한 번에 올까 조금씩 올까                36칸 전부 · 큰 재물과 차곡차곡 모이는 재물 가운데 먼저 오는 쪽
  pair       돈복이랑 자식복이 한 해에 같이 오는 출생연도      그런 해가 있는 출생연도만 · 값은 그 해
  dol2·3·5   우리 집 복덩이 출생연도                          앞으로 N년 드는 복이 k 가지 이상인 출생연도만 · 값은 가짓수
  now        기다리던 재물복 이제 들어오는 출생연도             지난 두 해엔 없다가 앞으로 3년 안에 드는 출생연도만 · 값은 그 해
화면: 같은 판(yearlist)에 복마다 다른 색 칸(tone) — 10:40 표와 한눈에 갈린다.
고르기: flow_learn.choose_noon — 그날 10:40 표와 같은 이야기는 피하고, 성적을 보고 스스로 고른다. 약해지면 하루 걸러 띠 순위로 돌아간다.
끄기: FROM 을 None 으로(다시 띠 순위만).

    python pipeline/noon_card.py [--date 2026-12-31] [--all 2027]     # 미리 보기(만들지 않는다)
"""
from __future__ import annotations

import argparse
import collections
import datetime as dt
import functools
import math
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import age_card  # noqa: E402
import flow_card as F  # noqa: E402

FROM: dt.date | None = dt.date(2026, 12, 31)      # 첫 편(표 줄이기 12/29 · 밝은 판 12/30 비교가 끝난 다음 날)
BRAND = "왕별이 · 출생연도 복"
PREFIX = "noon:"
EVERY = "전부"

# 복 이름 — 표에 적는 말. 10:40 표와 같은 기운(flow_card.AUTO)을 쓴다. 돈은 큰돈 · 차곡차곡을 하나로 본다.
BOK = {"money": "돈복", "helper": "인복", "children": "자식복", "doublejoy": "겹경사", "friend": "친구복",
       "honor": "명예", "talent": "재주", "fresh": "새 일"}
TONE = {k: i for i, k in enumerate(BOK)}          # 화면 색 번호(motion_short.YEAR_TONES)
WHAT = {"money": "재물 기운", "helper": "나를 돕는 기운", "children": "베풀고 돌려받는 기운", "doublejoy": "내 띠와 합이 되는 기운",
        "friend": "어깨를 나란히 하는 기운", "honor": "자리와 명예 기운", "talent": "재주가 드러나는 기운", "fresh": "새로 배우고 시작하는 기운",
        "bigmoney": "큰 재물 기운", "savings": "차곡차곡 모이는 재물 기운"}
# 처음 낼 순서(사람이 정했다) — 그날 10:40 표와 겹치면 다음 것을 먼저 낸다. 다 나가면 성적을 보고 고른다(flow_learn.choose_noon)
FIRST = ["bok3.2027.0", "how.money.2027.0", "best5.2027.0", "more5.money.children.2027.0", "dol2.2027.0", "pair.money.children.2027.0",
         "now.money.2027.0"]
# 이제 들어오는 — (이름, 움직임말). '기다리던 ○○ 이제 △△ 출생연도'로 읽어 말이 되는 것만(사람이 골랐다)
NOW = {"money": ("재물복", "들어오는"), "bigmoney": ("큰돈", "들어오는"), "helper": ("귀인", "만나는"), "children": ("자식 덕", "보는"),
       "doublejoy": ("겹경사", "생기는"), "friend": ("좋은 친구", "생기는")}
MORE = [("money", "children"), ("money", "helper"), ("money", "friend"), ("money", "doublejoy"), ("children", "helper"),
        ("children", "friend"), ("children", "doublejoy"), ("helper", "friend"), ("helper", "doublejoy")]
PAIR = [("money", "children"), ("money", "doublejoy"), ("money", "friend"), ("money", "honor"), ("money", "helper"),
        ("children", "doublejoy"), ("helper", "doublejoy"), ("friend", "doublejoy"), ("children", "friend"), ("helper", "honor")]
SHAPES = {"bok3": 3, "bok5": 5, "bok10": 10, "best5": 5, "best10": 10, "more5": 5, "more10": 10, "pair": 0, "dol2": 2, "dol3": 3, "dol5": 5,
          "now": 3, "how": 10}                     # 0 = 창을 스스로 정한다
AUTO = F.AUTO                                      # 고르기(flow_learn)가 주제 이름으로 쓴다
ASKS = {"b": 3, "m": 3, "p": 3, "d": 3, "n": 3, "h": 3}    # 꼴 첫 글자마다 말(제목 · 목소리) 세 벌
KIND_N = {2: "두", 3: "세", 4: "네", 5: "다섯", 6: "여섯"}


def _j(word: str, with_: str, without: str) -> str:
    """받침에 맞는 토씨를 붙인다 — _j('돈복', '이', '가') = '돈복이'."""
    c = ord(word[-1]) - 0xAC00
    return word + (with_ if 0 <= c < 11172 and c % 28 else without)


def everyone(y0: int) -> list[int]:
    """모두 들어가는 표의 출생연도 36개 — 첫 해가 2027 이면 50~85년생(나이 표와 같다)."""
    return age_card.born_years(y0)


def split_id(eid: str) -> tuple[str, list[str], int, int]:
    """'more.money.children.2027.1' → ('more', ['money', 'children'], 2027, 1). 모르는 이름이면 ValueError."""
    sh, *ths, y, a = eid.split(".")
    want = {"more5": 2, "more10": 2, "pair": 2, "now": 1, "how": 1}.get(sh, 0)
    if sh not in SHAPES or len(ths) != want or any(t not in F.AUTO for t in ths) or (sh == "how" and ths != ["money"]):
        raise ValueError(f"모르는 편: {eid}")
    return sh, ths, int(y), int(a) % 3


def _hits(t: str, b: int, win: tuple[int, int]) -> list[int]:
    return F.hits(F.AUTO[t]["ids"], b, win)


# ── 계산 ──────────────────────────────────────────────────
@functools.lru_cache(maxsize=None)
def cells(sh: str, ths: tuple, y0: int) -> tuple[tuple[int, int], int, tuple]:
    """(창, k, 칸들). 칸 = (출생연도, 값, 색 번호, 근거 {복 이름: 해들})"""
    if sh.startswith("bok"):
        win = (y0, y0 + SHAPES[sh] - 1)
        out = []
        for b in everyone(y0):
            got = {t: _hits(t, b, win) for t in BOK}
            t = min(BOK, key=lambda t: (-len(got[t]), got[t][:1] or [9999], TONE[t]))
            if got[t]:
                out.append((b, BOK[t], TONE[t], {BOK[t]: got[t]}))
        return win, 0, tuple(out)
    if sh.startswith("best"):
        win = (y0, y0 + SHAPES[sh] - 1)
        out = []
        for b in everyone(y0):
            by = {y: [BOK[t] for t in BOK if y in _hits(t, b, win)] for y in range(win[0], win[1] + 1)}
            y = min(by, key=lambda y: (-len(by[y]), y))
            if by[y]:
                out.append((b, f"{y}년", (y - y0) % 8, {"복": by[y]}))
        return win, 0, tuple(out)
    if sh.startswith("more"):
        win = (y0, y0 + SHAPES[sh] - 1)
        na, nb = names(ths)
        out = []
        for b in everyone(y0):
            x, y = _hits(ths[0], b, win), _hits(ths[1], b, win)
            v, tone = ("반반", 8) if len(x) == len(y) else (na, 0) if len(x) > len(y) else (nb, 2)
            out.append((b, v, tone, {na: x, nb: y}))
        return win, 0, tuple(out)
    if sh == "pair":
        for span in (5, 7, 10):                     # 열두 칸이 차는 가장 짧은 창
            win = (y0, y0 + span - 1)
            out = []
            for b in F.born_years(y0):
                ys = sorted(set(_hits(ths[0], b, win)) & set(_hits(ths[1], b, win)))
                if ys:
                    out.append((b, F._years_value(ys, win), (ys[0] - y0) % 8, {"해": ys}))
            if len(out) >= F.MIN_CELLS:
                break
        return win, 0, tuple(out)
    if sh.startswith("dol"):
        win = (y0, y0 + SHAPES[sh] - 1)
        got = {b: {BOK[t]: ys for t in BOK if (ys := _hits(t, b, win))} for b in F.born_years(y0)}
        k = next((k for k in range(3, 8) if sum(len(g) >= k for g in got.values()) <= F.COLS_MAX2), 8)
        out = [(b, f"{len(g)}가지", len(g) - k, g) for b, g in got.items() if len(g) >= k]
        top = max((c[2] for c in out), default=0)    # 가장 많은 가짓수가 첫 색(빨강)
        return win, k, tuple((b, v, (top - n) % 8, g) for b, v, n, g in out)
    if sh == "how":
        win = (y0, y0 + SHAPES[sh] - 1)
        out = []
        for b in everyone(y0):
            big, sav = _hits("bigmoney", b, win), _hits("savings", b, win)
            x, y = (big or [9999])[0], (sav or [9999])[0]
            if big or sav:
                out.append((b, *(("한 번에", 0) if x < y else ("조금씩", 1) if y < x else ("둘 다", 2)), {"큰돈": big, "차곡차곡": sav}))
        return win, 0, tuple(out)
    win = (y0, y0 + SHAPES[sh] - 1)                 # now
    out = []
    for b in F.born_years(y0):
        ys = _hits(ths[0], b, win)
        if ys and not _hits(ths[0], b, (y0 - 2, y0 - 1)):
            out.append((b, F._years_value(ys, win), (ys[0] - y0) % 8, {"해": ys}))
    return win, 0, tuple(out)


def names(ths) -> tuple[str, str]:
    """둘을 견줄 때 표에 적는 말."""
    return BOK[ths[0]], BOK[ths[1]]


def fits(sh: str, ths: tuple, y0: int) -> bool:
    """한 장으로 낼 만한 표인가 — 칸 수 · 한 가지 값으로 도배되지 않았나 · 글자 크기."""
    vals = [c[1] for c in cells(sh, ths, y0)[2]]
    if not vals or len(set(vals)) < 2:
        return False
    top = max(vals.count(v) for v in set(vals)) / len(vals)
    if sh.startswith("bok"):
        return len(vals) == len(everyone(y0)) and len(set(vals)) >= 4 and top <= 0.55
    if sh.startswith("best"):
        return len(vals) == len(everyone(y0)) and len(set(vals)) >= 3 and top <= 0.55
    if sh == "how":
        return len(vals) == len(everyone(y0)) and min(vals.count("한 번에"), vals.count("조금씩")) >= 8
    if sh.startswith("more"):
        return all(vals.count(v) >= 5 for v in names(ths)) and vals.count("반반") <= 0.45 * len(vals)
    if len(vals) > F.COLS_MAX2 and max(map(F._em, vals)) > F.WIDE3:
        return False
    return F.MIN_CELLS <= len(vals) <= F.MAX_CELLS and top <= 0.85


@functools.lru_cache(maxsize=None)
def pool(y0: int) -> tuple[str, ...]:
    """그해(첫 해 y0)에 낼 수 있는 편 이름 전부(말은 0번)."""
    keys = [(s, ()) for s in SHAPES if s[:3] in ("bok", "bes", "dol")] + [(s, p) for s in ("more5", "more10") for p in MORE] + [("pair", p) for p in PAIR] + [("now", (t,)) for t in NOW] + [("how", ("money",))]
    return tuple(".".join([sh, *ths, str(y0), "0"]) for sh, ths in keys if fits(sh, ths, y0))


# ── 말(사람이 쓴 그대로 · 말마다 세 벌) ─────────────────────
def ep(eid: str) -> dict:
    """편 이름 → 화면 두 줄 · 제목 · 목소리 · 설명란 근거."""
    sh, ths, y0, v = split_id(eid)
    win, k, cs = cells(sh, tuple(ths), y0)
    n = win[1] - win[0] + 1
    key = ths[0] if ths else "money"
    out = {"id": eid, "sh": sh, "ths": ths, "win": win, "cells": cs, "n": n,
           "hook": age_card_hook(key)}
    if sh.startswith("bok"):
        out |= {"l1": f"앞으로 {n}년 나한테는", "l2": "무슨 복이 들어올까",
                "title": [f"앞으로 {n}년, 내 출생연도엔 무슨 복이 들어올까 | {span_of(y0)} {EVERY}",
                          f"출생연도마다 들어오는 복이 달라요 | 앞으로 {n}년 나는 무슨 복일까요?",
                          f"우리 식구 출생연도엔 무슨 복이 올까요? | 앞으로 {n}년, {span_of(y0)} {EVERY}"][v],
                "say": [f"앞으로 {n}년 동안 나한테는 어떤 복이 들어올까요? 태어난 해 옆에 적어 뒀어요.",
                        f"같은 {n}년인데 태어난 해마다 들어오는 복이 달라요. 나는 어떤 복인지 찾아보세요.",
                        f"식구들 태어난 해 한번 찾아보세요. 앞으로 {n}년 들어올 복을 적어 뒀어요."][v],
                "how": "해마다 들어오는 기운을 세어서 가장 여러 해 드는 복을 하나씩 적었어요. 수가 같으면 먼저 오는 복이에요."}
    elif sh.startswith("best"):
        out |= {"l1": f"앞으로 {n}년 중에", "l2": "제일 좋은 해는 언제일까",
                "title": [f"내 출생연도에 제일 좋은 해는 언제일까 | 앞으로 {n}년, {span_of(y0)} {EVERY}",
                          f"좋은 해는 출생연도마다 달라요 | 앞으로 {n}년 중에 나는 언제일까요?",
                          f"우리 식구 출생연도마다 제일 좋은 해 | 앞으로 {n}년 중에 찾아보세요"][v],
                "say": [f"앞으로 {n}년 중에 나한테 제일 좋은 해는 언제일까요? 태어난 해 옆에 적어 뒀어요.",
                        f"좋은 해는 사람마다 달라요. 앞으로 {n}년 중에 언제인지 내 생년 옆을 보세요.",
                        "식구들 생년 한번 찾아보세요. 제일 좋은 해가 언제인지 하나씩 적어 뒀어요."][v],
                "how": "해마다 몇 가지 복이 드는지 세어서 가장 여러 가지가 한꺼번에 드는 해를 적었어요. 수가 같으면 먼저 오는 해예요."}
    elif sh.startswith("more"):
        a, b = names(ths)
        when = "말년에" if n == 10 else f"앞으로 {n}년"
        half = " 반반인 분도 계세요." if any(c[1] == "반반" for c in cs) else ""
        q = f"{_j(a, '이', '가')} 많을까"
        out |= {"l1": f"{when} 더 많은 건", "l2": f"{a}일까 {b}일까",
                "title": [f"{when} {q} {_j(b, '이', '가')} 많을까 | 출생연도마다 적었어요",
                          f"{_j(a, '이', '가')} 많은 출생연도, {_j(b, '이', '가')} 많은 출생연도 | {when} 나는 어느 쪽일까요?",
                          f"우리 집은 {a}일까 {b}일까 | {when} 어느 쪽인지 출생연도로 찾아보세요"][v],
                "say": [f"{when} {q}요, {_j(b, '이', '가')} 많을까요? 태어난 해 옆에 적어 뒀어요.{half}",
                        f"한 살 차이인데도 복이 달라요. 나는 {a}인지 {b}인지 찾아보세요.{half}",
                        f"식구들 생년 한번 찾아보세요. {_j(a, '이', '가')} 많은 분도 있고 {_j(b, '이', '가')} 많은 분도 있어요."][v]}
        out["how"] = f"{WHAT[ths[0]]}이 드는 해와 {WHAT[ths[1]]}이 드는 해를 세어서 더 많은 쪽을 적었어요. 수가 같으면 반반이에요."
    elif sh == "how":
        out |= {"l1": "나한테 먼저 올 돈은", "l2": "한 번에 올까 조금씩 올까",
                "title": [f"내 출생연도는 돈이 한 번에 올까 조금씩 올까 | {span_of(y0)} {EVERY}",
                          "돈이 한 번에 오는 출생연도, 조금씩 오는 출생연도 | 나는 어느 쪽일까요?",
                          "우리 집 돈복은 한 번에 올까 조금씩 올까 | 출생연도로 찾아보세요"][v],
                "say": ["나한테 들어올 돈은 한 번에 올까요, 조금씩 올까요? 태어난 해 옆에 적어 뒀어요.",
                        "돈이 한 번에 들어오는 분도 있고 조금씩 들어오는 분도 있어요. 내 생년 옆을 보세요.",
                        "우리 집 돈복은 한 번에 올까요, 조금씩 올까요? 식구들 생년도 찾아보세요."][v],
                "how": "큰 재물 기운과 차곡차곡 모이는 재물 기운 가운데 먼저 오는 쪽을 적었어요. 한 해에 같이 오면 둘 다예요."}
    elif sh == "pair":
        a, b = BOK[ths[0]], BOK[ths[1]]
        two = f"{_j(a, '이랑', '랑')} {_j(b, '이', '가')}"
        out |= {"l1": two, "l2": "같이 오는 출생연도",
                "title": [f"{two} 한 해에 같이 오는 출생연도 | 앞으로 {n}년, 몇 년인지 적었어요",
                          f"복이 둘씩 오는 출생연도 | 앞으로 {n}년 안에 {two} 같이 와요",
                          f"{two} 같이 오는 출생연도 | 우리 집엔 누가 있을까요?"][v],
                "say": [f"앞으로 {n}년 안에 {two} 한 해에 같이 오는 분들이에요. 옆에 적힌 해를 보세요.",
                        f"복도 짝이 있나 봐요. {two} 같이 오는 해를 적어 뒀어요.",
                        f"{two} 같이 오는 분들이에요. 식구들 생년도 하나씩 찾아보세요."][v],
                "how": f"{WHAT[ths[0]]}과 {WHAT[ths[1]]}이 한 해에 같이 드는 출생연도만 적었어요."}
    elif sh.startswith("dol"):
        kn = KIND_N.get(k, str(k))
        out |= {"l1": f"앞으로 {n}년", "l2": "우리 집 복덩이 출생연도",
                "title": [f"우리 집 복덩이 출생연도 | 앞으로 {n}년 복이 {kn} 가지 이상 들어와요",
                          f"복을 몰고 다니는 출생연도 | 앞으로 {n}년 나는 몇 가지일까요?",
                          f"우리 집에 이 출생연도 있으면 복덩이예요 | 앞으로 {n}년"][v],
                "say": [f"우리 집 복덩이는 누구일까요? 앞으로 {n}년 복이 {kn} 가지 이상 들어오는 분들이에요.",
                        f"앞으로 {n}년 동안 들어오는 복을 하나씩 세어 봤어요. 내 생년은 몇 가지인지 보세요.",
                        "식구 중에 이 생년 있으면 복덩이예요. 옆에 적힌 건 들어오는 복이 몇 가지인지예요."][v],
                "how": f"재물, 인복, 자식복, 겹경사, 친구복, 명예, 재주, 새 일까지 여덟 가지 중에 {kn} 가지 이상 드는 출생연도만 적었어요."}
    else:
        a, vb = NOW[ths[0]]
        out |= {"l1": f"기다리던 {a}", "l2": f"이제 {vb} 출생연도",
                "title": [f"기다리던 {a} 이제 {vb} 출생연도 | 내 생년도 있나요?",
                          f"오래 기다린 {a} {vb} 출생연도 | 몇 년인지 적었어요",
                          f"이제 {a} {vb} 출생연도 | 우리 집엔 누가 있나요?"][v],
                "say": [f"지난 두 해 쉬었다가 이제 {a} {vb} 분들이에요. 몇 년인지 옆에 적어 뒀어요.",
                        f"오래 기다리셨지요? 이제 {a} {vb} 분들이에요. 내 생년 옆에 적힌 해를 보세요.",
                        f"{a} {vb} 해가 이제 오는 분들이에요. 식구들 생년도 하나씩 찾아보세요."][v],
                "how": f"{WHAT[ths[0]]}이 {y0 - 2}년과 {y0 - 1}년에는 쉬었다가 앞으로 {n}년 안에 드는 출생연도만 적었어요."}
    return out


def age_card_hook(t: str) -> str:
    return F._TH[F.AUTO[t]["ids"][0]]["hook"]


def span_of(y0: int) -> str:
    ys = everyone(y0)
    return f"{ys[0] % 100}~{ys[-1] % 100}년생"


def title(eid: str) -> str:
    return ep(eid)["title"]


def pill(e: dict) -> str:
    y0 = split_id(e["id"])[2]
    if e["sh"].startswith(("bok", "best", "more", "how")):
        return f"{span_of(y0)} {EVERY}"
    ys = F.born_years(y0)
    return f"{ys[0] % 100}~{ys[-1] % 100}년생 가운데 {len(e['cells'])}개"


def description(e: dict) -> str:
    y0 = split_id(e["id"])[2]
    lines = [f"{e['title'].split(' | ')[0]} 내 태어난 해를 찾아보세요 🙏" if e["title"].split(" | ")[0].endswith("?")
             else f"{e['title'].split(' | ')[0]}. 내 태어난 해를 찾아보세요 🙏", "",
             f"이렇게 골랐어요: 태어난 해의 기운과 {e['win'][0]}~{e['win'][1]}년 각 해의 기운을 맞춰 봤어요. {e['how']}",
             "띠가 정면으로 부딪히는 해(충)는 좋은 기운이 들어도 뺐어요.", ""]
    for b, v, _, why in e["cells"]:
        who = f"· {b}년생({age_card.ganji(b)}생 {F.ANIMALS[age_card.branch_of(b)]}띠)"
        if "해" in why:
            lines.append(f"{who}: {', '.join(str(y) for y in why['해'])}년")
        elif "복" in why:
            lines.append(f"{who}: {v} ({', '.join(why['복'])})")
        else:
            lines.append(f"{who}: {v} ({' / '.join(f'{w} ' + ', '.join(str(y) for y in ys) + '년' for w, ys in why.items() if ys) or '드는 해가 없어요'})")
    lines += ["", "📅 해는 띠처럼 입춘으로 바뀌어요. 양력 생일이 1월 1일~2월 3일이면 앞 해로 보세요.",
              "", "※ 전통 명리의 띠 관계와 해의 기운을 재미로 정리한 풀이입니다.", "", " ".join(F.common_tags(y0))]
    return "\n".join(lines)


def scene(e: dict) -> dict:
    n = len(e["cells"])
    return {"type": "yearlist", "ep": e["id"], "pill": pill(e), "title": e["l1"], "title2": e["l2"], "cols": 2 if n <= F.COLS_MAX2 else 3,
            "cells": [{"label": f"{b % 100:02d}년생", "age": v, "tone": tone} for b, v, tone, _ in e["cells"]],
            "basis": F.SCREEN_BASIS, "foot": F.FOOT, "brand": BRAND, "narration": e["say"]}


def storyboard(d: dt.date, topic: str, eid: str | None = None, why: str = "") -> dict:
    """topic 은 부르는 쪽(theme_card)의 것을 그대로 쓴다 — 브랜치 · 업로드 길을 따로 만들지 않는다(age_card 와 같다)."""
    e = ep(eid or plain(d))
    return {"date": d.isoformat(), "topic": topic, "theme": PREFIX + e["id"], "privacy": "public", "accent": F.ACCENT, "_min_total": F.MIN_TOTAL,
            "hook_title": e["l2"], "headline": e["title"], "thumbnail_hook": e["hook"] + F.HOOK_TAIL, "scenes": [scene(e)],
            "platforms": {"youtube": {"title": f"{e['title']} #shorts", "description": description(e)}},
            "notes": f"낮 12시 출생연도 두 번째 편 · {PREFIX}{e['id']} · noon_card.py 가 만든 스토리보드" + (f" · {why}" if why else "")}


# ── 편성 ──────────────────────────────────────────────────
def is_on(d: dt.date) -> bool:
    return FROM is not None and d >= FROM


def plain(d: dt.date) -> str:
    """숫자 없이 고르기(레이더를 못 읽을 때 · 미리 보기) — 이틀에 한 편, 꼴이 번갈아 나오게 큰 걸음으로 돈다."""
    ids, k = pool(F.base_year(d)), max(0, (d - (FROM or d)).days // 2)
    step = next(x for x in range(int(len(ids) * 0.382) | 1, len(ids) * 2) if math.gcd(x, len(ids)) == 1)
    return ids[k * step % len(ids)][:-1] + str(k // len(ids) % 3)


def is_noon(sb: dict) -> bool:
    return str(sb.get("theme") or "").startswith(PREFIX)


def meta(sb: dict) -> dict:
    e = ep(str(sb["theme"])[len(PREFIX):])
    return {"title": e["title"][:95], "description": description(e), "tags": F.yt_tags(e["win"][0])}


def mine(eid: str) -> bool:
    """이 이름이 12시 편인가(10:40 표와 꼴 이름이 겹치지 않는다)."""
    return eid.split(".")[0] in SHAPES


def check_scene(sc: dict) -> list[str]:
    """기계 검사(upload_gate)가 부른다 — 화면 칸이 계산과 똑같은가."""
    try:
        want = scene(ep(str(sc.get("ep") or "")))
    except ValueError:
        return [f"12시 출생연도 표: 모르는 편 '{sc.get('ep')}'"]
    w = [(c["label"], c["age"]) for c in want["cells"]]
    g = [(str(c.get("label")), str(c.get("age"))) for c in sc.get("cells") or []]
    out = []
    if g != w:
        out.append(f"12시 출생연도 표 칸이 계산과 다르다 — 빠짐 {[x for x in w if x not in g][:3]} · 더함 {[x for x in g if x not in w][:3]}")
    if str(sc.get("pill") or "") != want["pill"]:
        out.append(f"12시 출생연도 표 알약 '{sc.get('pill')}' ≠ '{want['pill']}'")
    for lab in re.findall(r"\d{2}년생", str(sc.get("narration") or "")):
        if lab not in dict(w):
            out.append(f"목소리 '{lab}' — 표에 없는 출생연도")
    return out


def main() -> int:
    ap = argparse.ArgumentParser(description="낮 12시 출생연도 두 번째 편 미리 보기")
    ap.add_argument("--date")
    ap.add_argument("--all", type=int, help="이 해에 낼 수 있는 표 전부")
    a = ap.parse_args()
    d = dt.date.fromisoformat(a.date) if a.date else (FROM or F.kst_today())
    for i in (pool(a.all) if a.all else [plain(d)]):
        for v in range(3 if a.all else 1):
            e = ep(i[:-1] + (str(v) if a.all else i[-1]))
            print(f"{e['id']} · {e['title']}\n    화면 {pill(e)} / {e['l1']} / {e['l2']}\n    목소리 {e['say']}")
        print("    " + " ".join(f"{k}{n}" for k, n in collections.Counter(c[1] for c in e["cells"]).most_common(8)))
    return 0


if __name__ == "__main__":
    sys.exit(main())
