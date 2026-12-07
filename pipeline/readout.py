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
READ_BUDGET = 8.0             # 순위 칸·이름 글자 표에서 읽는 데 쓰는 시간(초) — 12띠 표는 이것과 상관없이 열두 띠 전부
GROUP = 4                     # 이만큼 읽고 한 번 쉰다(마침표) — 숨 쉴 틈 · 어르신이 따라 찾을 틈
AGE_PICK = ("50년생", "60년생", "70년생", "80년생")
SKIP_TOPICS = ("fortune_pulli",)     # 풀이형(10:40)은 이미 길다
CARD_END = "내 띠는 몇 위인지 댓글로 남겨 주세요."   # 12띠 표 끝 문장 — 다 읽어 줬으니 '확인하고'는 뺀다(20초 안쪽으로)


def is_on(d: dt.date) -> bool:
    return d >= READ_FROM and (READ_UNTIL is None or d <= READ_UNTIL)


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


def reading(sc: dict) -> str:
    """표 장면 → 가운데 읽을 말. 읽을 게 없으면 ''."""
    t = sc.get("type")
    if t == "card":
        rows = sorted((r for r in sc.get("rows") or [] if r.get("animal")), key=lambda r: r.get("rank", 99))
        return _groups([f"{r['rank']}위 {r['animal']}띠" for r in rows])
    if t == "grid":
        cells = sc.get("cells") or []
        ranked = sorted((c for c in cells if _rank(c.get("small"))), key=lambda c: _rank(c.get("small")))
        if ranked:
            def lab(c):
                note = str(c.get("note") or "")
                if note.startswith("끝자리"):            # 음력 끝자리 칸('1·11·21일')은 '끝자리 1'로 — 가운뎃점을 읽지 않게
                    return note.split("·")[0].strip()
                return str(c.get("big") or "").strip()
            return _groups(_fit([f"{_rank(c.get('small'))}위 {lab(c)}" for c in ranked]))
        notes = [str(c.get("note") or "").strip() for c in cells if c.get("note")]
        return _groups(_fit(notes)) if notes else ""
    if t == "agetable":
        cells = {str(c.get("label")): c for c in sc.get("cells") or []}
        pick = [cells[k] for k in AGE_PICK if k in cells and cells[k].get("age")]
        if not pick:
            return ""
        return ", ".join(f"{c['label']}은 {c['age']}" for c in pick) + "예요."
    if t == "tier":
        tiers = [x for x in sc.get("tiers") or [] if x.get("items")]
        parts = [f"{x['label']}은 {', '.join(i['animal'] for i in x['items'])}띠" for x in tiers
                 if x.get("label") in ("대길", "길", "보통")]
        return ". ".join(parts) + "." if parts else ""
    return ""


def _sentences(s: str) -> list[str]:
    return [x for x in re.split(r"(?<=[.!?])\s+", str(s or "").strip()) if x]


def narration(sc: dict) -> str | None:
    """원래 내레이션의 첫 문장(표 이름) + 읽기 + 나머지 문장. 바꿀 게 없으면 None.
    등급표는 원래 '대길은 …띠.' 문장을 읽기로 바꾼다(두 번 읽지 않게). 12띠 표 끝 문장은 CARD_END."""
    mid = reading(sc)
    sents = _sentences(sc.get("narration"))
    if not mid or not sents:
        return None
    rest = [x for x in sents[1:] if not (sc.get("type") == "tier" and x.startswith("대길은"))]
    if sc.get("type") == "card":
        rest = [CARD_END]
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
    return narration(scenes[0])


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
        n = narration(sb["scenes"][0])
        if n:
            print(f"── {nm}  (목소리 어림 {est('왕별이 운세! ' + n):.1f}초)\n   {n}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
