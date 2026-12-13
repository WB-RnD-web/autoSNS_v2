#!/usr/bin/env python3
"""왕별이 표 쇼츠 '읽어 주기' — 표 이름만 말하고 끝내지 않고, 표를 위에서부터 소리 내어 읽어 준다(2026-12-07 사용자).

왜: 사용자 "여전히 너무 영상을 빨리 끝낼려고 하던데... 언제부터 좀 여유있게 15~20초 정도 영상 길이가 되면서 말하기가 될까??"
  12/6 '15초 안에서 여유 있게'(motion_short.TOTAL_CAP)는 늘어난 시간이 대부분 말 없는 화면이었다 — 표 내레이션이
  "○○ 순위입니다. 내 띠는 몇 위인지 확인하고, 댓글로 남겨 주세요." 한 줄(5~7초)뿐이라서.
  실험 기록(03): 9/28 진행자를 앞에 붙이자 급락 · 9/30 한 장 표(첫 화면에 답)가 옛 꼴(훅 → 3위·2위 → 1위)보다 9.8배.
  그래서 첫 화면은 그대로 '답'(표 + 1위 도장)이고, 목소리만 표를 따라 읽는다 — 화면 위 → 아래 순서라 눈이 목소리를 따라간다.

무엇(첫 문장 = 표 이름 → 읽기 → 원래 끝 문장):
  12띠 순위표(card)   1위 호랑이띠, 2위 쥐띠, 3위 원숭이띠. … 12위까지 전부(자기 띠 이름을 듣게 — 열두 띠 모두).
  순위 칸 표(grid)     1위부터 차례로(끝자리·음력 끝자리·달·성씨) — 읽는 시간 READ_BUDGET 초 안에서.
  이름 글자 표(grid)   순위가 없으니 뜻과 소리('빛 광, 귀할 귀 …') — READ_BUDGET 안에서.
  나이 표(agetable)    50·60·70·80년생 네 개를 예로('50년생은 81세 …').
  등급표(tier)         대길 · 길 · 보통 칸의 띠(조심 칸은 원래대로 '한 박자 쉬어 가세요' — 깎아내리지 않는다).
  궁합표·덕담표·풀이형은 그대로 — 궁합·풀이형은 이미 띠를 읽고, 풀이형은 23~25초다.
길이: 도장 + 읽기 + '내일 1위' 끝인사까지 15~20초(motion_short.TOTAL_CAP 20). 목소리 길이는 est() 로 어림한다
  (Supertonic F1 실측 한글 1자 ≈ 0.14초 · 10/25).

켜는 날: READ_FROM(12/8)부터 표 쇼츠 전부(outro.is_table 과 같은 기준 · 날짜는 outro.day_for). 끄기: READ_UNTIL = 마지막 날.

결과(12/12 · 사용자 "몇일 지켜봤는데 효과 없다"):
  실제 길이 19~28초(어림 16~20초가 6~12초 빗나감 — 사용자가 정한 20초도 넘었다). 06:00 첫 48시간 3,094 → 1,061·1,297(≈0.4배).
  같은 12/8에 읽어 주기 없던 06:00(12초)은 3,094로 평소만큼, 읽어 주기 든 12:00·15:00은 1,272·1,577(그 칸 평소 1,800~7,000).
  읽어 주기를 안 넣은 10:40 풀이형은 같은 때 0.8배 · 비교 운세 채널은 그대로. 비평가 3명 토론(12/12)도 '길이'로 모였다.
★12/13부터 '짧게 읽기'(SHORT_FROM · 사용자 12/12 고름): 목소리는 살리되 1~3위만 읽고 "내 띠는 표에서 찾아보세요"로 끝낸다.
  이름 글자 표는 글자 셋, 나이 표는 예 둘. 등급표는 원래 내레이션이 이미 '대길' 칸을 읽어서 그대로 둔다.
  길이 어림은 실측에 맞춘 total_est()(실제 ≈ 1.4 × est + 2.5초 · 12/8~12/11 표 10편) — 15초 안(TARGET_TOTAL).

    python pipeline/readout.py show [--date 2026-12-08]      # 그날 표마다 읽을 말 · 어림 길이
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
import outro  # noqa: E402

D = dt.date
READ_FROM = D(2026, 12, 8)
READ_UNTIL: dt.date | None = None
SHORT_FROM = D(2026, 12, 13)  # 이날부터 1~3위만(위 '결과')
SHORT_TOP = 3                 # 짧게 읽기: 순위 표는 1~3위 · 이름 글자는 셋
AGE_PICK_SHORT = ("60년생", "70년생")
TARGET_TOTAL = 15.5           # 짧게 읽기 목표 — 도장 + 목소리 + 끝인사까지(사용자 12/6 '15초 정도까진 괜찮다')
READ_BUDGET = 8.0             # 순위 칸·이름 글자 표에서 읽는 데 쓰는 시간(초) — 12띠 표는 이것과 상관없이 열두 띠 전부
GROUP = 4                     # 이만큼 읽고 한 번 쉰다(마침표) — 숨 쉴 틈 · 어르신이 따라 찾을 틈
AGE_PICK = ("50년생", "60년생", "70년생", "80년생")
SKIP_TOPICS = ("fortune_pulli",)     # 풀이형(10:40)은 이미 길다
CARD_END = "내 띠는 몇 위인지 댓글로 남겨 주세요."   # 12띠 표 끝 문장 — 다 읽어 줬으니 '확인하고'는 뺀다(20초 안쪽으로)
CARD_END_SHORT = "내 띠는 표에서 찾아보세요."            # 짧게 읽기(12/13~) — 댓글 부탁도 뺀다(02-A 참여 부탁 금지)


def is_on(d: dt.date) -> bool:
    return d >= READ_FROM and (READ_UNTIL is None or d <= READ_UNTIL)


def is_short(d: dt.date | None) -> bool:
    return d is not None and d >= SHORT_FROM


def total_est(narration: str) -> float:
    """영상 전체 길이 어림(초) — 12/8~12/11 표 10편 실측: 실제 ≈ 1.4 × est('왕별이 운세! ' + 내레이션) + 2.5
    (도장 1.25초 · 여백 · 끝인사 3초가 들어간 값. 같은 어림에서 ±2초 흔들린다)."""
    return round(1.4 * est("왕별이 운세! " + str(narration or "")) + 2.5, 1)


def est(text: str) -> float:
    """말소리 길이 어림(초) — 한글 1자 0.14 · 숫자 1자 0.17(십·백이 붙는다) · 쉼표 0.15 · 마침표 0.35."""
    t = str(text or "")
    return round(0.14 * len(re.findall(r"[가-힣]", t)) + 0.17 * len(re.findall(r"\d", t))
                 + 0.15 * t.count(",") + 0.35 * len(re.findall(r"[.!?]", t)), 2)


def _groups(items: list[str]) -> str:
    """'a, b, c, d. e, f, g, h. …' — GROUP 개마다 마침표."""
    out = [", ".join(items[k:k + GROUP]) for k in range(0, len(items), GROUP)]
    return ". ".join(out) + "." if out else ""


def _fit(items: list[str], budget: float = READ_BUDGET) -> list[str]:
    """앞에서부터 budget 초 안에 드는 만큼(적어도 3개)."""
    out = []
    for x in items:
        if len(out) >= 3 and est(_groups(out + [x])) > budget:
            break
        out.append(x)
    return out


def _rank(s) -> int:
    m = re.fullmatch(r"(\d+)위", str(s or "").strip())
    return int(m.group(1)) if m else 0


def reading(sc: dict, short: bool = False, top: int = SHORT_TOP) -> str:
    """표 장면 → 가운데 읽을 말. 읽을 게 없으면 ''. short = 짧게 읽기(앞에서 top 개 · 12/13~)."""
    t = sc.get("type")
    cut = (lambda xs: xs[:top]) if short else _fit
    if t == "card":
        rows = sorted((r for r in sc.get("rows") or [] if r.get("animal")), key=lambda r: r.get("rank", 99))
        items = [f"{r['rank']}위 {r['animal']}띠" for r in rows]
        return _groups(items[:top] if short else items)
    if t == "grid":
        cells = sc.get("cells") or []
        ranked = sorted((c for c in cells if _rank(c.get("small"))), key=lambda c: _rank(c.get("small")))
        if ranked:
            def lab(c):
                note = str(c.get("note") or "")
                if note.startswith("끝자리"):            # 음력 끝자리 칸('1·11·21일')은 '끝자리 1'로 — 가운뎃점을 읽지 않게
                    return note.split("·")[0].strip()
                return str(c.get("big") or "").strip()
            return _groups(cut([f"{_rank(c.get('small'))}위 {lab(c)}" for c in ranked]))
        notes = [str(c.get("note") or "").strip() for c in cells if c.get("note")]
        return _groups(cut(notes)) if notes else ""
    if t == "agetable":
        cells = {str(c.get("label")): c for c in sc.get("cells") or []}
        pick = [cells[k] for k in (AGE_PICK_SHORT[:top] if short else AGE_PICK) if k in cells and cells[k].get("age")]
        if not pick:
            return ""
        return ", ".join(f"{c['label']}은 {c['age']}" for c in pick) + "예요."
    if t == "tier":
        if short:
            return ""                    # 원래 내레이션이 이미 '대길은 …띠'를 읽는다
        tiers = [x for x in sc.get("tiers") or [] if x.get("items")]
        parts = [f"{x['label']}은 {', '.join(i['animal'] for i in x['items'])}띠" for x in tiers
                 if x.get("label") in ("대길", "길", "보통")]
        return ". ".join(parts) + "." if parts else ""
    return ""


def _sentences(s: str) -> list[str]:
    return [x for x in re.split(r"(?<=[.!?])\s+", str(s or "").strip()) if x]


def narration(sc: dict, short: bool = False) -> str | None:
    """원래 내레이션의 첫 문장(표 이름) + 읽기 + 나머지 문장. 바꿀 게 없으면 None.
    등급표는 원래 '대길은 …띠.' 문장을 읽기로 바꾼다(두 번 읽지 않게). 12띠 표 끝 문장은 CARD_END(짧게 읽기면 CARD_END_SHORT)."""
    if short:      # 1~3위부터 줄여 가며 TARGET_TOTAL 안에 드는 것 — 하나도 안 들면 원래 내레이션(태어난 달 표는 겹복 문장이 길다)
        for k in range(SHORT_TOP, 0, -1):
            n = _compose(sc, reading(sc, True, k), True)
            if n and total_est(n) <= TARGET_TOTAL:
                return n
        return None
    return _compose(sc, reading(sc), False)


def _compose(sc: dict, mid: str, short: bool) -> str | None:
    sents = _sentences(sc.get("narration"))
    if not mid or not sents:
        return None
    rest = [x for x in sents[1:] if not (sc.get("type") == "tier" and x.startswith("대길은"))]
    if sc.get("type") == "card":
        rest = [CARD_END_SHORT if short else CARD_END]
    return " ".join([sents[0], mid] + rest)


def for_storyboard(sb: dict, spec: dict | None = None, now: dt.datetime | None = None) -> str | None:
    """표 쇼츠이고 켜는 날이면 첫 장면(표)의 새 내레이션, 아니면 None."""
    spec = spec or sb
    topic = str(sb.get("topic") or spec.get("topic") or "").strip().lower()
    if topic in SKIP_TOPICS or not outro.is_table(sb, spec):
        return None
    scenes = spec.get("scenes") or []
    if len(scenes) != 1:                     # 한 장 표만(여러 장면 꼴은 이미 길다)
        return None
    d = outro.day_for(sb, now)
    if d is None or not is_on(d):
        return None
    import talk  # 12/14~ 친근하고 나긋한 말투(talk.py) — 대본이 길이 안에 안 들면 아래 '짧게 읽기'
    if talk.is_on(d):
        r = talk.speak({"topic": topic, "slot": sb.get("slot") or spec.get("slot")}, scenes[0], d)
        if r:
            return r[0]
    return narration(scenes[0], is_short(d))


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description="표 쇼츠 읽어 주기 미리보기")
    ap.add_argument("cmd", choices=["show"])
    ap.add_argument("--date")
    a = ap.parse_args(argv)
    d = dt.date.fromisoformat(a.date) if a.date else READ_FROM
    import age_card  # noqa: F401
    import fortune_card
    import name_card
    import theme_card
    import tier_card
    sbs = {"오늘 띠별 운세": fortune_card.build_spec({"date": d.isoformat(), "topic": "fortune", "scenes": []}),
           "띠 테마/나이 표": theme_card.storyboard(d), "등급표": tier_card.storyboard(d)}
    for slot in ("year", "am", "surname", "pm", "lunar"):
        try:
            sbs[f"내 것 찾기 {slot}"] = name_card.storyboard(d, slot)
        except Exception as e:  # noqa: BLE001
            print(f"(name {slot}: {e})")
    for nm, sb in sbs.items():
        n = narration(sb["scenes"][0], is_short(d))
        if n:
            print(f"── {nm}  (영상 길이 어림 {total_est(n):.1f}초)\n   {n}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
