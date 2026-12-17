#!/usr/bin/env python3
"""'앞으로 3년 ○○ 들어오는 출생연도' 표 쇼츠 — 비어 있던 10:40 칸의 새 꼴 시험(2026-12-19~2027-01-01 · 14편).

왜(2026-12-17 · 사용자 "획기적인 방법을 강구하고 아이디어를 내서 최적의 방법으로 진행을 하면됨!!"):
  트렌드 레이더(data/trend-radar registry · 11/15~12/17 · 바깥 운세 쇼츠 20초 이하 154편, 첫 48시간 조회 중앙값)를
  제목 생김새로 나눠 보니 우리 제목이 가장 약한 꼴이었다.
  - 날짜 든 제목('12월 17일') 1.46만 · 띠 제목 1.53만  ←  우리 표 제목이 전부 이 꼴('오늘 띠별 운세 1위~12위 | 12월 17일 …')
  - 출생연도 제목 5.65만 · 물음표 제목 6.14만 · '2027' 6.16만 · 말년 8.06만 · 'vs' 10.5만 · '3년·2027~2029' 12.4만
  - 날짜 없는 영상은 2주 동안 계속 큰다(48시간 → 12일 1.34배) · 날짜 든 영상은 거기서 멈춘다(1.07배 · 우리 표 1.09배).
  우리 채널 숫자도 같은 쪽이다: 11/10~12/16 에 가장 잘된 표는 '2027 정미년 … 등급표 | 도장 복 대길은?'(물음 · 날짜 없음) 1.12만.
  그래서 날짜를 빼고, 출생연도로, 앞으로 3년(2027~2029)을 묻는 제목으로 간다. 한 장 표라 길이는 자연스럽게 9초 안팎.

해 본 것과 다른 점(knowledge/03 · CLAUDE.md 11):
  - '출생연도로 보는 ○○ 나이'(age_card · 12:00 격일)는 36칸 전부에 나이를 적는 표다. 이건 그 기운이 드는 출생연도만 골라
    몇 개인지 세고, 언제 드는지(2027·2028·2029)를 적는다. 제목에 날짜가 없고 물음으로 끝난다.
  - '2027 신년운세 시리즈'(06:13 · 12/5 접음 0.57배)는 띠별 표 · 한 해(2027)였다.
  - 12위→1위 차례로 공개하는 꼴은 9/30 전에 해 봤고 한 장 표가 9.8배 이겼다 — 이 표도 처음부터 다 보인다.

근거(계산은 age_card 와 같은 명리 엔진 — ★지어내지 않는다):
  내 태어난 해 천간에게 그해 천간 또는 그해 지지 본기가 무엇인지(age_card.gods), 띠끼리 합인지(age_card.fits —
  십신 테마는 띠가 정면으로 부딪히는 해(충)를 건너뛴다). 재물 = 큰 재물(편재) 또는 차곡차곡 재물(정재).
  화면엔 쉬운 말만, 설명란에 해마다 근거를 다 적는다. 해는 입춘으로 바뀐다(양력 1월~2월 3일생은 앞 해).

편성: START 부터 하루 한 편, EPISODES 순서대로(같은 편을 다시 내지 않는다 — 제목이 늘 다르다). 그 밖의 날 make 는 아무것도 안 쓴다.
판정: JUDGE(pulse_experiments 'flow-trial').

    python pipeline/flow_card.py show [--date 2026-12-19]
    python pipeline/flow_card.py make [--date …] --out <path>
    python pipeline/flow_card.py path [--date …]
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import age_card  # noqa: E402
from pulli_card import ANIMALS, HOOK_TAIL, kst_today  # noqa: E402

TOPIC = "fortune_flow"
START = dt.date(2026, 12, 19)        # 첫 편(KST 공개일) — 10:40
JUDGE = dt.date(2027, 1, 4)          # pulse_experiments 'flow-trial' 와 같다(테스트가 맞춰 본다)
YEARS = list(range(1945, 1986))      # 41~81세(2026년) · 왕별이 시청자 55세 이상 80%
ACCENT = "#E0A21B"                   # 금빛 — 다른 표(주황 · 분홍 · 청록)와 갈린다
BRAND = "왕별이 · 앞으로 3년 복"
MIN_TOTAL = 9.0                      # 한 장을 훑을 시간(나이 표와 같다) · 사용자 12/17 "굳이 8초로 할 필요는 없을듯"
COLS_MAX2 = 24                       # 이만큼까지는 두 줄(글자를 크게) · 넘으면 세 줄
SCREEN_BASIS = "양력 1월~2월 3일생은 앞 해로 보세요"
FOOT = "※ 태어난 해와 다가오는 해의 기운으로 본 풀이예요. 재미로 보세요"
YT_TAGS = ["출생연도", "출생연도별운세", "재물운", "2027년운세", "말년운", "띠별운세", "운세", "왕별이"]
COMMON_TAGS = ["#출생연도", "#출생연도별운세", "#2027년운세", "#운세", "#shorts"]

MONEY = ("bigmoney", "savings")       # 재물 = 큰 재물(편재) 또는 차곡차곡 재물(정재)
_TH = {t["id"]: t for t in age_card.THEMES}

# 편 — kind:
#   window  창(win) 안의 해 중 기운(ids)이 드는 해를 적는다('2027년' · '27, 29년' · '3년 내내')
#   count   창(win) 안에 기운이 드는 해가 at_least 번 이상인 출생연도만 · 값은 '10년 중 N번'
#   vs      두 기운(a · b) 중 무엇이 드는지('돈복' · '자식 덕' · '둘 다')
#   split   한 해(win 이 한 해)에 재물이 어떤 꼴로 드는지('큰돈' · '차곡차곡' · '둘 다')
# l1 · l2 = 화면 제목 두 줄(l2 는 금빛 · 11.5자 폭 안 — 테스트가 본다) · head = 유튜브 제목 앞 · ask = 제목 뒤 물음
# say = 목소리(사람이 쓴 그대로 · ★AI 말투 금지 — 가운뎃점 · 줄표 · 화살표 · 번역투 X) · word = 설명란에서 기운을 부르는 말
# ★제목 · 화면 · 목소리에 명리 용어를 쓰지 않는다(theme_card.BANNED · upload_gate.EXTRA_BANNED).
EPISODES = [
    {"id": "money3", "kind": "window", "ids": MONEY, "win": (2027, 2029),
     "l1": "앞으로 3년", "l2": "재물복 들어오는 출생연도",
     "head": "앞으로 3년 재물복 들어오는 출생연도 {n}개", "ask": "내 생년도 있나요?",
     "say": "앞으로 3년 안에 재물복 들어오는 출생연도예요. 내 생년도 있나 한번 찾아보세요.",
     "word": "재물 기운(큰 재물이나 차곡차곡 모이는 재물)",
     "hook": "warm golden light on traditional Korean hanji paper with old brass coins and a small wooden abacus, soft bokeh, calm lucky mood, no people"},
    {"id": "late_money10", "kind": "count", "ids": MONEY, "win": (2027, 2036), "at_least": 4,
     "l1": "말년에 재물복", "l2": "자주 드는 출생연도",
     "head": "말년에 재물복 자주 드는 출생연도 {n}개", "ask": "앞으로 10년 중 네 번 넘게",
     "say": "앞으로 10년 동안 재물 기운이 네 번 넘게 드는 출생연도예요. 옆에 적힌 건 열 해 중에 몇 번인지예요.",
     "word": "재물 기운(큰 재물이나 차곡차곡 모이는 재물)",
     "hook": "a small traditional Korean wooden chest on a low table, warm lamp light, rice in a brass bowl, calm abundant mood, no people"},
    {"id": "helper3", "kind": "window", "ids": ("helper",), "win": (2027, 2029),
     "l1": "앞으로 3년", "l2": "귀인 만나는 출생연도",
     "head": "앞으로 3년 귀인 만나는 출생연도 {n}개", "ask": "내 생년도 있나요?",
     "say": "앞으로 3년 안에 나를 도와줄 귀인을 만나는 출생연도예요. 내 생년 옆에 몇 년인지 보세요.",
     "word": "나를 돕는 기운",
     "hook": "two warm cups of Korean tea on a wooden table by a sunny window, autumn leaves outside, friendly welcoming mood, no people"},
    {"id": "vs_money_children3", "kind": "vs", "a": (MONEY, "돈복"), "b": (("children",), "자식 덕"), "win": (2027, 2029),
     "l1": "앞으로 3년 내 출생연도는", "l2": "돈복일까 자식 덕일까",
     "head": "앞으로 3년 돈복 오는 출생연도 vs 자식 덕 보는 출생연도", "ask": "나는 어느 쪽?",
     "say": "앞으로 3년, 돈복이 먼저 올까요, 자식 덕을 먼저 볼까요? 내 생년 옆을 보세요. 둘 다인 분도 계세요.",
     "word": "재물 기운과 베풀고 돌려받는 기운",
     "hook": "cozy Korean living room at golden hour, family photos on a wooden shelf, a brass coin dish on a low table, soft bokeh, no faces"},
    {"id": "children3", "kind": "window", "ids": ("children",), "win": (2027, 2029),
     "l1": "앞으로 3년", "l2": "자식 덕 보는 출생연도",
     "head": "앞으로 3년 자식 덕 보는 출생연도 {n}개", "ask": "내 생년도 있나요?",
     "say": "앞으로 3년, 자식 덕 볼 해가 오는 출생연도예요. 내 생년 옆에 적힌 해를 보세요.",
     "word": "베풀고 돌려받는 기운",
     "hook": "a warm Korean family dinner table seen from above, side dishes and rice bowls, soft evening light, no faces"},
    {"id": "doublejoy3", "kind": "window", "ids": ("doublejoy",), "win": (2027, 2029),
     "l1": "앞으로 3년", "l2": "겹경사 생기는 출생연도",
     "head": "앞으로 3년 겹경사 생기는 출생연도 {n}개", "ask": "내 생년도 있나요?",
     "say": "좋은 일이 겹쳐 오는 해가 앞으로 3년 안에 있는 출생연도예요. 내 생년 찾아보세요.",
     "word": "내 띠와 합이 드는 해(삼합이나 육합)",
     "hook": "a sunny Korean countryside village in autumn, golden rice fields and a quiet hanok roof, warm festive mood, no people"},
    {"id": "bigmoney3", "kind": "window", "ids": ("bigmoney",), "win": (2027, 2029),
     "l1": "앞으로 3년", "l2": "큰돈 들어오는 출생연도",
     "head": "앞으로 3년 큰돈 들어오는 출생연도 {n}개", "ask": "내 생년도 있나요?",
     "say": "앞으로 3년 안에 큰돈 기운이 드는 출생연도예요. 내 생년 옆에 몇 년인지 보세요.",
     "word": "큰 재물 기운",
     "hook": "a traditional Korean brass rice bowl overflowing with golden grains on hanji paper, warm morning light, calm lucky mood, no people"},
    {"id": "honor3", "kind": "window", "ids": ("honor",), "win": (2027, 2029),
     "l1": "앞으로 3년 어디서나", "l2": "대접받는 출생연도",
     "head": "앞으로 3년 어디서나 대접받는 출생연도 {n}개", "ask": "내 생년도 있나요?",
     "say": "앞으로 3년 안에 어디 가서든 대접받는 해가 오는 출생연도예요. 내 생년 찾아보세요.",
     "word": "자리와 명예 기운",
     "hook": "an old pine tree on a quiet Korean mountain at dawn, soft mist, serene dignified mood, no people"},
    {"id": "money2027", "kind": "split", "a": (("bigmoney",), "큰돈"), "b": (("savings",), "차곡차곡"), "win": (2027, 2027),
     "l1": "2027년", "l2": "재물복 들어오는 출생연도",
     "head": "2027년 재물복 들어오는 출생연도 {n}개", "ask": "큰돈일까 차곡차곡일까?",
     "say": "내년 2027년에 재물복 들어오는 출생연도예요. 큰돈으로 올지, 차곡차곡 모일지도 적어 놨어요.",
     "word": "재물 기운",
     "hook": "a Korean new year table with a small pouch of coins and a red string, warm lamp light, calm lucky mood, no people"},
    {"id": "vs_money_honor3", "kind": "vs", "a": (MONEY, "돈복"), "b": (("honor",), "대접"), "win": (2027, 2029),
     "l1": "앞으로 3년 내 출생연도는", "l2": "돈복일까 대접일까",
     "head": "앞으로 3년 돈복 오는 출생연도 vs 대접받는 출생연도", "ask": "나는 어느 쪽?",
     "say": "앞으로 3년, 돈이 먼저 들어올까요, 어디 가서 대접을 먼저 받을까요? 내 생년 옆을 보세요.",
     "word": "재물 기운과 자리와 명예 기운",
     "hook": "a quiet Korean hanok courtyard in spring with blooming plum blossoms, a brass coin dish on a wooden step, warm sunlight, no people"},
    {"id": "vs_helper_friend3", "kind": "vs", "a": (("helper",), "귀인"), "b": (("friend",), "친구"), "win": (2027, 2029),
     "l1": "앞으로 3년 내 곁에", "l2": "귀인일까 친구일까",
     "head": "앞으로 3년 귀인 만나는 출생연도 vs 좋은 친구 생기는 출생연도", "ask": "나는 어느 쪽?",
     "say": "앞으로 3년, 나를 끌어 줄 귀인이 올까요, 마음 맞는 친구가 생길까요? 내 생년 옆을 보세요.",
     "word": "나를 돕는 기운과 어깨를 나란히 하는 기운",
     "hook": "two wooden chairs on a quiet Korean garden porch at sunset, two teacups, warm light, autumn leaves, no people"},
    {"id": "talent3", "kind": "window", "ids": ("talent",), "win": (2027, 2029),
     "l1": "앞으로 3년", "l2": "솜씨가 빛나는 출생연도",
     "head": "앞으로 3년 솜씨가 빛나는 출생연도 {n}개", "ask": "내 생년도 있나요?",
     "say": "앞으로 3년 안에 손재주랑 말솜씨가 빛나는 출생연도예요. 내 생년 있나 보세요.",
     "word": "재주가 드러나는 기운",
     "hook": "a Korean calligraphy brush and ink stone on hanji paper by a window, warm afternoon light, no people"},
    {"id": "fresh3", "kind": "window", "ids": ("fresh",), "win": (2027, 2029),
     "l1": "앞으로 3년", "l2": "새 일이 트이는 출생연도",
     "head": "앞으로 3년 새 일이 트이는 출생연도 {n}개", "ask": "내 생년도 있나요?",
     "say": "앞으로 3년 안에 새로 배우고 시작하기 좋은 해가 오는 출생연도예요. 내 생년 찾아보세요.",
     "word": "새로 배우고 시작하는 기운",
     "hook": "morning sunlight through a Korean hanok paper door, an open book on a low desk, calm fresh mood, no people"},
    {"id": "money2028", "kind": "split", "a": (("bigmoney",), "큰돈"), "b": (("savings",), "차곡차곡"), "win": (2028, 2028),
     "l1": "2028년", "l2": "재물복 들어오는 출생연도",
     "head": "2028년 재물복 들어오는 출생연도 {n}개", "ask": "내 생년도 있나요?",
     "say": "2028년에 재물복 들어오는 출생연도예요. 2년 뒤 일이지만 미리 봐 두세요.",
     "word": "재물 기운",
     "hook": "golden autumn persimmons on a Korean wooden tray beside a small brass coin dish, warm light, calm abundant mood, no people"},
]


# ── 계산 ──────────────────────────────────────────────────
def hits(ids: tuple, born: int, win: tuple[int, int]) -> list[int]:
    """창 안에서 기운(ids 중 하나라도)이 드는 해."""
    return [y for y in range(win[0], win[1] + 1) if any(age_card.fits(_TH[i], born, y) for i in ids)]


def _years_value(ys: list[int], win: tuple[int, int]) -> str:
    if len(ys) == win[1] - win[0] + 1 and len(ys) > 1:
        return f"{len(ys)}년 내내"
    if len(ys) == 1:
        return f"{ys[0]}년"
    return ", ".join(f"{y % 100:02d}" for y in ys) + "년"


def rows(ep: dict) -> list[dict]:
    """표에 들어가는 출생연도(오름차순) — born · label · value · why(설명란 근거)."""
    out, win, k = [], ep["win"], ep["kind"]
    for b in YEARS:
        if k == "window":
            ys = hits(ep["ids"], b, win)
            if not ys:
                continue
            val, why = _years_value(ys, win), ys
        elif k == "count":
            ys = hits(ep["ids"], b, win)
            if len(ys) < ep["at_least"]:
                continue
            val, why = f"{win[1] - win[0] + 1}년 중 {len(ys)}번", ys
        elif k in ("vs", "split"):
            (ia, wa), (ib, wb) = ep["a"], ep["b"]
            ya, yb = hits(ia, b, win), hits(ib, b, win)
            if not ya and not yb:
                continue
            val = "둘 다" if ya and yb else (wa if ya else wb)
            why = {wa: ya, wb: yb}
        else:
            raise ValueError(f"모르는 kind: {k}")
        out.append({"born": b, "label": f"{b % 100:02d}년생", "value": val, "why": why,
                    "ganji": age_card.ganji(b), "animal": ANIMALS[age_card.branch_of(b)]})
    return out


# ── 편성 ──────────────────────────────────────────────────
def episode_for(d: dt.date) -> dict | None:
    k = (d - START).days
    return EPISODES[k] if 0 <= k < len(EPISODES) else None


def is_post_day(d: dt.date) -> bool:
    return episode_for(d) is not None


def last_day() -> dt.date:
    return START + dt.timedelta(days=len(EPISODES) - 1)


def _uses_god(ep: dict) -> bool:
    """십신 기운을 쓰는 편인가(충인 해를 건너뛴다는 말을 설명란에 적는다) — 띠 합(겹경사)만 쓰면 아니다."""
    ids = list(ep.get("ids") or []) + [i for k in ("a", "b") if k in ep for i in ep[k][0]]
    return any("god" in _TH[i] for i in ids)


def _ep(eid: str) -> dict:
    return next(e for e in EPISODES if e["id"] == eid)


# ── 글 ────────────────────────────────────────────────────
def title(ep: dict) -> str:
    return f"{ep['head'].format(n=len(rows(ep)))} | {ep['ask']}"


def pill(ep: dict) -> str:
    return f"{YEARS[0] % 100}~{YEARS[-1] % 100}년생 가운데 {len(rows(ep))}개"


def description(ep: dict) -> str:
    rs, (w0, w1) = rows(ep), ep["win"]
    span = f"{w0}년" if w0 == w1 else f"{w0}~{w1}년"
    head = ep["head"].format(n=len(rs))
    how = (f"이렇게 골랐어요: {YEARS[0]}년생부터 {YEARS[-1]}년생까지, 태어난 해의 기운과 {span} 각 해의 기운을 맞춰 보고 "
           f"{ep['word']}이 드는 해를 찾았어요.")
    if ep["kind"] == "count":
        how += f" 그중 열 해 동안 {ep['at_least']}번 넘게 드는 출생연도만 적었어요."
    lines = [f"{head}. 내 태어난 해를 찾아보세요 🙏", "", how,
             "띠가 정면으로 부딪히는 해(충)는 좋은 기운이 들어도 뺐어요." if _uses_god(ep) else None, ""]
    for r in rs:
        if isinstance(r["why"], dict):
            parts = [f"{w} {', '.join(str(y) for y in ys)}년" for w, ys in r["why"].items() if ys]
            lines.append(f"· {r['born']}년생({r['ganji']}생 {r['animal']}띠): {r['value']} ({' / '.join(parts)})")
        else:
            years = ", ".join(f"{y}년({age_card.ganji(y)}년)" for y in r["why"])
            lines.append(f"· {r['born']}년생({r['ganji']}생 {r['animal']}띠): {years}")
    lines += ["", "📅 해는 띠처럼 입춘으로 바뀌어요. 양력 생일이 1월 1일~2월 3일이면 앞 해로 보세요.",
              "", "※ 전통 명리의 띠 관계와 해의 기운을 재미로 정리한 풀이입니다.", "", " ".join(COMMON_TAGS)]
    return "\n".join(x for x in lines if x is not None)


def scene(ep: dict) -> dict:
    rs = rows(ep)
    return {"type": "yearlist", "ep": ep["id"], "pill": pill(ep), "title": ep["l1"], "title2": ep["l2"],
            "cols": 2 if len(rs) <= COLS_MAX2 else 3,
            "cells": [{"label": r["label"], "age": r["value"]} for r in rs],
            "basis": SCREEN_BASIS, "foot": FOOT, "brand": BRAND, "narration": ep["say"]}


def storyboard(d: dt.date) -> dict:
    ep = episode_for(d)
    if ep is None:
        raise ValueError(f"{d}: 출생연도 3년 복 표 편성일이 아니다({START}~{last_day()})")
    t = title(ep)
    return {
        "date": d.isoformat(), "topic": TOPIC, "theme": f"flow:{ep['id']}", "privacy": "public",
        "accent": ACCENT, "_min_total": MIN_TOTAL,
        "hook_title": ep["l2"], "headline": t, "thumbnail_hook": ep["hook"] + HOOK_TAIL,
        "scenes": [scene(ep)],
        "platforms": {"youtube": {"title": f"{t} #shorts", "description": description(ep)}},
        "notes": f"출생연도 3년 복 표 · flow:{ep['id']} · flow_card.py 가 만든 스토리보드(10:40 새 꼴 시험)",
    }


def is_flow(sb: dict) -> bool:
    return str(sb.get("topic") or "").strip().lower() == TOPIC


def meta(sb: dict) -> dict:
    eid = str(sb.get("theme") or "")[len("flow:"):]
    try:
        ep = _ep(eid)
    except StopIteration:
        ep = episode_for(dt.date.fromisoformat(str(sb.get("date"))[:10]))
    return {"title": title(ep)[:95], "description": description(ep), "tags": list(YT_TAGS)}


def check_scene(sc: dict) -> list[str]:
    """기계 검사(upload_gate)가 부른다 — 화면 칸이 계산과 똑같은가(빠진 해 · 더한 해 · 값 · 개수)."""
    try:
        ep = _ep(str(sc.get("ep") or ""))
    except StopIteration:
        return [f"출생연도 표: 모르는 편 '{sc.get('ep')}'"]
    want = [(r["label"], r["value"]) for r in rows(ep)]
    got = [(str(c.get("label")), str(c.get("age"))) for c in sc.get("cells") or []]
    out = []
    if got != want:
        miss = [w for w in want if w not in got]
        extra = [g for g in got if g not in want]
        out.append(f"출생연도 표 칸이 계산과 다르다 — 빠짐 {miss[:3]} · 더함 {extra[:3]}")
    if str(len(want)) + "개" not in str(sc.get("pill") or "") and ep["kind"] in ("window", "count", "split"):
        out.append(f"출생연도 표 개수 '{sc.get('pill')}' ≠ {len(want)}개")
    import re
    for lab in re.findall(r"\d{2}년생", str(sc.get("narration") or "")):
        if lab not in dict(want):
            out.append(f"목소리 '{lab}' — 표에 없는 출생연도")
    return out


def path_for(d: dt.date, root: str | None = None) -> str:
    root = root or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    return os.path.join(root, "output", "news", f"{d.isoformat()}_{TOPIC}_storyboard.json")


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description="출생연도 3년 복 표")
    ap.add_argument("cmd", choices=["show", "make", "path"])
    ap.add_argument("--date")
    ap.add_argument("--out")
    a = ap.parse_args(argv)
    d = dt.date.fromisoformat(a.date) if a.date else kst_today()
    if a.cmd == "path":
        print(os.path.relpath(path_for(d), os.path.dirname(os.path.dirname(os.path.abspath(__file__)))).replace("\\", "/"))
        return 0
    if not is_post_day(d):
        print(f"{d}: 출생연도 3년 복 표 편성일이 아니다({START}~{last_day()}) — 건너뜀")
        return 0
    sb = storyboard(d)
    if a.cmd == "show":
        sc = sb["scenes"][0]
        print(f"{d} · {sb['theme']} · {sb['platforms']['youtube']['title']}")
        print(f"  화면: {sc['pill']} / {sc['title']} / {sc['title2']} ({sc['cols']}줄)")
        print("  " + "  ".join(f"{c['label']} {c['age']}" for c in sc["cells"]))
        print(f"  목소리: {sc['narration']}")
        return 0
    out = a.out or path_for(d)
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
    with open(out, "w", encoding="utf-8", newline="\n") as f:
        json.dump(sb, f, ensure_ascii=False, indent=1)
    print(f"✅ {out} · {sb['platforms']['youtube']['title']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
