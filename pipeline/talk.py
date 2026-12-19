#!/usr/bin/env python3
"""표 쇼츠 목소리 말투 — 친근하고 나긋하게, 날마다 조금씩 다르게 (2026-12-13 사용자).

왜: 사용자 "지금 너가 하는거 대부분... AI 말투... 전부 탈락이야" → "그냥 친근하고 나근나근하게 만들면 됨.
  꼭 하나로 국한되지 말고". 그전 목소리는 "오늘 띠별 운세 순위입니다. 1위 소띠, 2위 원숭이띠, 3위 용띠.
  내 띠는 표에서 찾아보세요."처럼 표를 받아 적은 말이었고, 날마다 똑같았다.

무엇: 표 종류마다 대본을 여러 벌 두고 날짜로 돌려 쓴다(같은 날 같은 칸이면 늘 같은 대본 — 다시 렌더해도 같다).
  12띠 운세(06:00) · 띠 테마 표 · 나이 표(12:00) · 내 것 찾기(해 끝자리·이름 글자·성씨·태어난 달·음력 끝자리).
  길이는 readout.total_est 로 어림해 readout.TARGET_TOTAL(15.5초) 안에 드는 대본만 쓴다. 하나도 안 들면 None
  (readout 의 '짧게 읽기'가 그대로 나간다).

말투 규칙(02-A · 12/13 공부 · docs/handoff/knowledge/07 14절):
  - 사람한테 말 걸듯. 짧은 문장, 입말 끝맺음(~예요 · ~대요 · ~고요 · ~보세요). 같은 끝맺음을 줄줄이 쓰지 않는다.
  - 순위는 말로('일등 · 이등 · 삼등'). 해 끝자리는 '52년생, 62년생'처럼 손에 잡히게.
  - 번역투('~에 대해 · ~를 통해 · ~에 있어서 · 되어지다'), 셋씩 맞춘 나열, 'A가 아니라 B', 끝에 붙는 교훈·정리 문장,
    가운뎃점·줄표·화살표 금지. 기계 검사(upload_gate.VOICE_AI)가 목소리에서 이걸 잡는다.
  - 깎아내리지 않는다 — 12위 띠에는 조언만('약속 한 번 더 챙기세요').
  - (12/13 사용자 "우리나라 최고의 나레이션은 김성주, 유재석 같은 MC") 김성주처럼 짧게 끊어 공개하고('자, 오늘 일등 나왔습니다.
    소띠!') 시청자에게 인사한다. 유재석처럼 그 칸 사람을 먼저 축하하고('소띠 분들, 축하드려요!'), 아래 칸은 감싸 준다.
  - 조사는 받침에 맞춘다(띠예요 · 김씨예요 · 1월생이에요 · 끝자리 숫자는 읽는 소리로).

    python pipeline/talk.py show [--date 2026-12-14] [--days 3]
"""
from __future__ import annotations

import argparse
import datetime as dt
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.append(HERE)

TALK_FROM = dt.date(2026, 12, 14)

# 06:00 표 칸 문구 → 말로 할 때(1위 띠 한 줄 · 12위 띠 조언). 없는 문구면 그 대본을 건너뛴다.
SPOKEN_TOP = {
    "재물운 활짝": "재물운이 활짝 핀대요", "귀인이 와요": "귀인이 찾아온대요", "기쁜 소식": "기쁜 소식이 온대요",
    "하는 일 술술": "하는 일이 술술 풀린대요", "막힌 일 풀려요": "막힌 일이 풀린대요", "돈 들어와요": "돈이 들어온대요",
}
SPOKEN_LOW = {
    "말 한마디 조심": "말 한마디만 조심하세요", "지갑 단속": "지갑만 잘 챙기세요", "무리는 금물": "무리하지 마세요",
    "서두르면 손해": "서두르지만 마세요", "약속 다시 확인": "약속 한 번 더 챙기세요", "마음 느긋하게": "마음 느긋하게 가지세요",
}
WEEKDAY = "월화수목금토일"
NAME_HEAD = "이름에 이 글자 있으면 "
KIND = {"year": "태어난 해", "lunar": "음력 생일", "surname": "성씨", "pm": "태어난 달"}
GRID_END = {"year": "내 끝자리도 찾아보세요.", "lunar": "내 음력 생일도 찾아보세요.", "surname": "내 성씨도 찾아보세요.",
            "pm": "음력, 양력 둘 다 5위 안이면 겹복이에요."}
# 화면 테마 이름 중 글말(명사형)인 것 → 말로 할 때
SPOKEN_THEME = {"몸 가벼움": "건강운", "운 트임": "운수", "집안 평안": "집안 복"}
SALT = {"fortune": 0, "theme": 1, "age": 2, "year": 3, "am": 4, "surname": 5, "pm": 6, "lunar": 7}


# ── 조사 ──────────────────────────────────────────────
def batchim(word: str) -> bool:
    """끝 글자에 받침이 있나. 숫자는 읽는 소리로(0 영 · 1 일 · 3 삼 · 6 육 · 7 칠 · 8 팔 = 받침)."""
    w = re.sub(r"[^가-힣0-9]+$", "", str(word or ""))
    if not w:
        return False
    ch = w[-1]
    if ch.isdigit():
        return ch in "013678"
    return (ord(ch) - 0xAC00) % 28 != 0


def j(word: str, with_b: str, without_b: str) -> str:
    return f"{word}{with_b if batchim(word) else without_b}"


# ── 표에서 뽑기 ─────────────────────────────────────────
def kind_of(sb: dict, sc: dict) -> str | None:
    topic = str(sb.get("topic") or "").strip().lower()
    t = sc.get("type")
    if t == "card" and topic == "fortune":
        return "fortune"
    if t == "card" and topic == "fortune_theme":
        return "theme"
    if t == "agetable":
        return "age"
    if t == "grid" and topic == "fortune_name":
        slot = str(sb.get("slot") or "")
        return slot if slot in SALT else None
    return None


def _rank(s) -> int:
    m = re.fullmatch(r"(\d+)위", str(s or "").strip())
    return int(m.group(1)) if m else 0


def ranked_cells(sc: dict) -> list[dict]:
    return sorted((c for c in sc.get("cells") or [] if _rank(c.get("small"))), key=lambda c: _rank(c.get("small")))


def spoken_label(kind: str, cell: dict) -> str:
    """칸 이름을 말로 — 해 끝자리 '2년생' → '52년생, 62년생' · 음력 끝자리 '7·17·27일' → '음력 7일, 17일, 27일생'."""
    big = str(cell.get("big") or "").strip()
    if kind == "year":
        d = re.sub(r"\D", "", big)[-1:]
        return f"5{d}년생, 6{d}년생" if d else big
    if kind == "lunar":
        days = [re.sub(r"\D", "", x) for x in big.split("·")]
        days = [x for x in days if x]
        return "음력 " + ", ".join(f"{x}일" for x in days) + "생" if days else big
    return big


# ── 대본 ──────────────────────────────────────────────
def fortune_lines(sc: dict, d: dt.date) -> list:
    rows = sorted((r for r in sc.get("rows") or [] if r.get("animal")), key=lambda r: r.get("rank", 99))
    if len(rows) < 4:
        return []
    a1, a2, a3, last = rows[0]["animal"], rows[1]["animal"], rows[2]["animal"], rows[-1]["animal"]
    l1, adv, wd = SPOKEN_TOP.get(rows[0].get("line", "")), SPOKEN_LOW.get(rows[-1].get("line", "")), WEEKDAY[d.weekday()]
    return [
        l1 and f"오늘은 {a1}띠가 일등이에요. {l1}. 이등은 {a2}띠, 삼등은 {a3}띠고요. 내 띠도 한번 찾아보세요.",
        f"좋은 아침이에요. 오늘 운이 제일 좋은 띠는 {a1}띠예요. {a2}띠, {a3}띠가 그다음이고요. 내 띠는 표에서 찾아보세요.",
        l1 and f"{a1}띠 분들, 오늘 좋은 일 있겠어요. {l1}. {a2}띠랑 {a3}띠도 좋고요. 내 띠는 몇 등인지 보세요.",
        adv and f"오늘 일등은 {a1}띠예요. {a2}띠, {a3}띠도 좋아요. {last}띠 분들은 {adv}. 내 띠도 찾아보세요.",
        l1 and f"{wd}요일 아침이에요. 오늘은 {a1}띠가 맨 위에 있네요. {l1}. 내 띠는 어디 있나 보세요.",
        # 12/13 사용자 "김성주, 유재석 같은 사람들을 보고 배우면" — 김성주: 짧게 끊어 공개 · 시청자 인사
        l1 and f"자, 오늘 일등 나왔습니다. {a1}띠! {l1}. {a1}띠 분들 축하드려요. 내 띠도 찾아보세요.",
        f"운세 보러 오신 여러분, 좋은 아침입니다. 오늘 일등은 {a1}띠! 이등 {a2}띠, 삼등 {a3}띠예요. 내 띠도 찾아보세요.",
        # 유재석: 그 사람을 먼저 축하 · 아래 칸은 감싸 주기
        l1 and f"{a1}띠 분들, 축하드려요! 오늘 일등이에요. {l1}. 내 띠도 한번 보세요.",
        adv and f"오늘 일등은 {a1}띠예요. 축하드려요! {last}띠 분들은 {adv}. 그거면 돼요.",
    ]


def theme_lines(sc: dict, d: dt.date) -> list:
    rows = sorted((r for r in sc.get("rows") or [] if r.get("animal")), key=lambda r: r.get("rank", 99))
    c = str(sc.get("title") or "").strip()
    if len(rows) < 3 or not c.endswith("띠"):
        return []
    a1, a2, a3 = (r["animal"] for r in rows[:3])
    return [
        # 12/18 사용자 "신점에서 혹하게 만드는 말투" — 설명('골라 봤어요') 대신 그 띠 분께 바로 딱 잘라 말 걸기(겁주기 · 강요 X)
        f"{a1}띠 분, 오늘은 기대하셔도 돼요. {c} 일등이에요. {a2}띠, {a3}띠도 좋고요. 내 띠도 찾아보세요.",
        f"{a1}띠 분들 좋겠어요. {c} 일등이에요. {a2}띠, {a3}띠도 좋고요. 내 띠는 몇 등인지 보세요.",
        f"{c}, 일등은 {a1}띠예요. 이등은 {a2}띠, 삼등은 {a3}띠고요. 내 띠도 한번 찾아보세요.",
        f"점심은 드셨어요? 오늘은 {j(c, '이에요', '예요')}. 일등은 {a1}띠! {a1}띠 분들 축하드려요.",   # 12:00 편
        f"자, {c} 일등 나왔습니다. {a1}띠! 이등 {a2}띠, 삼등 {a3}띠예요. 내 띠는 몇 등인지 보세요.",
    ]


def age_lines(sc: dict, d: dt.date) -> list:
    t = str(sc.get("title2") or "").strip()
    cells = {str(c.get("label")): str(c.get("age") or "") for c in sc.get("cells") or []}
    y1, y2 = "60년생", "70년생"
    g1, g2 = cells.get(y1), cells.get(y2)
    if not t or not g1 or not g2:
        return []
    return [
        f"{j(t, '이', '가')} 태어난 해마다 달라요. {y1}은 {g1}, {y2}은 {j(g2, '이에요', '예요')}. 내 태어난 해도 찾아보세요.",
        f"{t}, 언제일까요? {y1}은 {g1}, {y2}은 {j(g2, '이래요', '래요')}. 내 태어난 해도 한번 보세요.",
        f"{y1}이세요? 그럼 {j(t, '은', '는')} {j(g1, '이에요', '예요')}. {y2}은 {j(g2, '이고요', '고요')}. 내 태어난 해도 찾아보세요.",
        f"자, {t}! {y1}은 {g1}, {y2}은 {j(g2, '이에요', '예요')}. 내 태어난 해도 찾아보세요.",
        f"점심은 드셨어요? 오늘은 {j(t, '이에요', '예요')}. {y1}은 {g1}, {y2}은 {j(g2, '이고요', '고요')}.",   # 12:00 편
    ]


def name_lines(sc: dict, d: dt.date) -> list:
    yt = re.sub(r"[.!?]\s.*$", "", str(sc.get("narration") or "")).strip().rstrip(".")
    notes = [str(c.get("note") or "").strip() for c in sc.get("cells") or [] if c.get("note")][:3]
    if not yt.startswith(NAME_HEAD) and str(sc.get("title") or "").strip() == NAME_HEAD.strip() and sc.get("title2"):
        yt = NAME_HEAD + str(sc["title2"]).strip()          # 내레이션이 이미 바뀐 장면(다시 부를 때) — 화면 제목으로
    if len(notes) < 3 or not yt.startswith(NAME_HEAD):
        return []
    tail, r = yt[len(NAME_HEAD):], ", ".join(notes)
    return [
        f"{yt}. {r}. 내 이름에 있나 보세요.",
        f"{r}. 이런 글자가 이름에 있으면 {tail}. 내 이름도 한번 보세요.",
        f"내 이름에 이 글자 있나 볼까요? 있으면 {tail}. {r}.",
        f"자, 이 글자 이름에 있으신 분! {tail}. {r}.",
    ]


def grid_lines(kind: str, sc: dict, d: dt.date) -> list:
    cells = ranked_cells(sc)
    k = re.sub(r"\s*순위$", "", str(sc.get("title2") or "").strip())
    for a, b in SPOKEN_THEME.items():
        k = k.replace(a, b)
    if len(cells) < 3 or not k:
        return []
    L = [spoken_label(kind, c) for c in cells[:3]]
    who, end = KIND[kind], GRID_END[kind]
    out = [
        f"{j(L[0], '이세요', '세요')}? 오늘 {k} 일등이에요. {end}",
        f"{L[0]} 분들 좋겠어요. {who}로 따지면 {k} 일등이에요. {end}",
    ]
    if kind in ("surname", "pm"):          # 칸 이름이 짧은 표만 이등까지(해·음력 끝자리는 예가 길어 일등만)
        out.append(f"{who}마다 {j(k, '이', '가')} 다르대요. 일등은 {L[0]}, 이등은 {j(L[1], '이에요', '예요')}. {end}")
    else:
        out.append(f"{who}마다 {j(k, '이', '가')} 다르대요. 일등은 {j(L[0], '이에요', '예요')}. {end}")
    out.append(f"자, {k} 일등 나왔습니다. {L[0]}! 축하드려요. {end}")
    return out


def lines_for(kind: str, sc: dict, d: dt.date) -> list:
    if kind == "fortune":
        return fortune_lines(sc, d)
    if kind == "theme":
        return theme_lines(sc, d)
    if kind == "age":
        return age_lines(sc, d)
    if kind == "am":
        return name_lines(sc, d)
    return grid_lines(kind, sc, d)


def speak(sb: dict, sc: dict, d: dt.date) -> tuple[str, int] | None:
    """(대본, 몇 번째 대본) — 날짜로 고른 대본부터 돌아가며 길이 안에 드는 첫 대본. 없으면 None."""
    import readout
    kind = kind_of(sb, sc)
    if kind is None:
        return None
    cands = lines_for(kind, sc, d)
    if not cands:
        return None
    start = (d.toordinal() + SALT[kind]) % len(cands)
    for k in range(len(cands)):
        i = (start + k) % len(cands)
        n = cands[i]
        if n and readout.total_est(n) <= readout.TARGET_TOTAL:
            return n, i
    return None


def is_on(d: dt.date | None) -> bool:
    return d is not None and d >= TALK_FROM


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description="표 쇼츠 말투 미리보기")
    ap.add_argument("cmd", choices=["show"])
    ap.add_argument("--date")
    ap.add_argument("--days", type=int, default=1)
    a = ap.parse_args(argv)
    import readout
    import upload_gate
    d0 = dt.date.fromisoformat(a.date) if a.date else TALK_FROM
    for k in range(a.days):
        d = d0 + dt.timedelta(days=k)
        print(f"■ {d}")
        for nm, spec in upload_gate.day_specs(d).items():
            sc = spec["scenes"][0]
            n = str(sc.get("narration") or "")
            print(f"  {nm:12s} {readout.total_est(n):4.1f}초  {n}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
