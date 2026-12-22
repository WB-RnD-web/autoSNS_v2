#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""표 쇼츠 기계 검사(2026-12-13) — 올리기 전에 렌더한 표를 본다. 걸리면 올리지 않는다.

왜: 사용자 12/13 "둘 다 해. 표 줄이기랑 기계 검사부터". 공부한 스킬(도식·다큐·유튜브 팀)은 모두
  '만든다 → 스스로 검사한다 → 사람이 승인한다'였다. 우리 공장은 만들면 아무도 안 보고 바로 올라갔다.
  그래서 나이 표가 오래 '64세' 도배였고(12/12 고침), 같은 날 06:00 표 12위 띠가 12:00 테마 표 1위였다(12/13 고침 —
  이 검사가 찾았다: 30일 중 12일), 읽어 주기가 20초를 넘겨도 몰랐다.

무엇을 보나(걸리면 막는다 — 고칠 때까지 그 편은 안 나간다):
  ① 금지어 — 화면 글자·목소리·첫 화면 도장·끝인사. 겁주기·의료·투자(theme_card.BANNED) · 영어 등급 · 게임 말투 ·
     종교 · 명리 용어 · 한자 날짜(辛酉日) — knowledge/02 콘텐츠 규칙.
  ② 숫자 — 순위가 1위부터 빠짐없이 · 띠가 겹치지 않게 · 띠마다 출생연도가 맞게 · 점수가 아래로 갈수록 같거나 낮게 ·
     나이 표는 나이가 그럴듯하게(40~110세 · 이미 지난 나이 X · 같은 나이 도배 X).
     출생연도 3년 복 표(12/17)는 칸이 계산(flow_card.rows)과 똑같게 — 빠진 해 · 더한 해 · 값 · 개수.
  ③ 말 맞음 — 목소리가 읽는 'N위 ○○'가 표와 같게 · 화면 날짜·도장 날짜가 그 편 날짜와 같게 ·
     같은 날 06:00 표와 테마 표가 엇갈리지 않게(06:00 끝 3띠는 테마 1~3위 X · 06:00 1~3위는 테마 9~12위 X).
     (12/13 말투) 말로 읽는 순위('일등은 소띠예요' · '김씨 분들 좋겠어요')도 표와 같게 · 목소리에 AI 말투(번역투 · 기호) X.
  ④ 길이 — MIN_SEC 미만(목소리가 빠졌다)이나 MAX_SEC 초과(사용자 '15~20초' — 넘으면 늘어진다).

막는 법: run_pipeline.process 가 렌더 뒤·업로드 전에 부른다. 걸리면 ::error 로 이유를 남기고 그 편은 실패(빨간 X).
  ★검사 자체가 깨지면(예외) 막지 않고 경고만 — 검사 버그로 업로드가 멈추면 안 된다(테스트가 업로드를 막은 사고 · CLAUDE.md 5).
  미리 보기: python pipeline/upload_gate.py show --date 2026-12-17 (그날 표 전부를 검사만)
"""
from __future__ import annotations

import argparse
import datetime as dt
import re
import sys

import outro

# ── ① 금지어 ───────────────────────────────────────────────
# theme_card.BANNED(겁주기·의료·투자) 밖에서 더 막는 말. ★뜻이 둘인 낱말(상관·인성·정인·지지)은 넣지 않는다 — 거짓 막힘.
EXTRA_BANNED = (
    "레전드", "ㅋㅋ", "꿀팁", "레벨업", "갓생",                                   # 게임·젊은 층 말투
    "부처님", "하나님", "하느님", "아멘", "천국", "지옥", "염불", "기도문",            # 종교색
    "편관", "정관", "편재", "정재", "식신", "겁재", "비견", "편인", "십신", "오행", "천간", "지장간",  # 명리 용어
    "최악의 해", "큰일 난다", "큰일 납니다", "망하는",                               # 한 해 깎아내리기
)
GRADE_RE = re.compile(r"(?<![가-힣A-Za-z])[SABCDF]{1,3}\s?급|에스급|씨급")          # 영어 등급
HANJA_DAY_RE = re.compile(r"[甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥][日月年]")   # 한자 날짜(辛酉日)
SKIP_KEYS = ("prompt", "image", "bg", "path", "file", "url", "color", "font", "accent", "hook", "seed", "voice")

# 목소리 AI 말투(12/13 사용자 "AI 말투… 전부 탈락" · 07 14절 공부) — 번역투 · AI 상투어 · 글에만 쓰는 기호.
#   talk.py 대본과 표 내레이션에 이게 들어가면 막는다(우리가 만든 말이라 걸리면 코드를 고친다).
VOICE_AI = ("에 대해", "에 대한", "를 통해", "을 통해", "에 있어", "되어지", "되어져", "결론적으로", "요약하면",
            "주목할 만", "시사하는", "—", "→", "·", "*")
ORD = {"일": 1, "이": 2, "삼": 3}
_ORD_RE = re.compile(r"(일|이|삼)등")

# ── ④ 길이 ────────────────────────────────────────────────
MIN_SEC = 8.0
MAX_SEC = 22.0                     # 12/12 짧게 읽기 어림 12.6~15.3초 · 사용자 '15~20초' + 여유
MAX_BY_TOPIC = {"fortune_pulli": 30.0}   # 풀이형은 원래 24초 안팎(12/16부터 멈춤 · 그 전 이틀만)


def _texts(obj, key: str = "") -> list[str]:
    """화면·목소리에 나오는 글자만(그림 묘사·경로·색은 뺀다)."""
    if key.startswith("_") and key not in ("_intro", "_outro"):
        return []
    if any(k in key.lower() for k in SKIP_KEYS):
        return []
    if isinstance(obj, str):
        return [obj]
    if isinstance(obj, dict):
        return [t for k, v in obj.items() for t in _texts(v, str(k))]
    if isinstance(obj, (list, tuple)):
        return [t for v in obj for t in _texts(v, key)]
    return []


def screen_texts(spec: dict) -> list[str]:
    out = []
    for sc in spec.get("scenes") or []:
        out += _texts(sc)
    for k in ("_intro", "_outro"):
        if spec.get(k):
            out += _texts(spec[k], k)
    return out


def banned_hits(spec: dict) -> list[str]:
    import theme_card
    words = tuple(theme_card.BANNED) + EXTRA_BANNED
    hits = []
    for t in screen_texts(spec):
        for w in words:
            if w in t:
                hits.append(f"금지어 '{w.strip()}' — \"{t[:40]}\"")
        for rx, what in ((GRADE_RE, "영어 등급"), (HANJA_DAY_RE, "한자 날짜")):
            m = rx.search(t)
            if m:
                hits.append(f"{what} '{m.group(0)}' — \"{t[:40]}\"")
    return list(dict.fromkeys(hits))


# ── ② 숫자 ────────────────────────────────────────────────
def _rank(s) -> int | None:
    m = re.fullmatch(r"\s*(\d+)위\s*", str(s or ""))
    return int(m.group(1)) if m else None


def _age(s) -> int | None:
    m = re.fullmatch(r"\s*(\d+)세\s*", str(s or ""))
    return int(m.group(1)) if m else None


def number_problems(sc: dict, d: dt.date | None) -> list[str]:
    import fortune_card
    t, out = sc.get("type"), []
    if t == "card":
        rows = sc.get("rows") or []
        ranks = [r.get("rank") for r in rows]
        animals = [r.get("animal") for r in rows]
        if ranks != list(range(1, len(rows) + 1)):
            out.append(f"순위가 1위부터 차례로가 아니다: {ranks}")
        if len(set(animals)) != len(animals) or any(a not in fortune_card.ANIMALS for a in animals):
            out.append(f"띠가 겹치거나 모르는 띠: {animals}")
        if len(rows) == 12 and sorted(animals) != sorted(fortune_card.ANIMALS):
            out.append("12띠 표인데 빠진 띠가 있다")
        for r in rows:
            if r.get("years") and r.get("animal") in fortune_card.ANIMALS and \
                    list(r["years"]) != fortune_card.years_of(r["animal"]):
                out.append(f"{r['animal']}띠 출생연도가 틀렸다: {r['years']}")
        scores = [r.get("score") for r in rows if isinstance(r.get("score"), (int, float))]
        if any(b > a for a, b in zip(scores, scores[1:])):
            out.append(f"점수가 아래로 갈수록 올라간다: {scores}")
    elif t == "agetable":
        cells = sc.get("cells") or []
        labels = [str(c.get("label")) for c in cells]
        ages = [_age(c.get("age")) for c in cells]
        if len(set(labels)) != len(labels):
            out.append("나이 표 칸 이름이 겹친다")
        if any(a is None or not 40 <= a <= 110 for a in ages):
            out.append(f"나이가 이상하다(40~110세 밖이거나 숫자 아님): {ages}")
        elif cells:
            if len(set(ages)) < max(2, min(8, len(ages) // 3)):
                out.append(f"같은 나이 도배 — {len(ages)}칸에 나이 {len(set(ages))}가지")
            run = best = 1
            for a, b in zip(ages, ages[1:]):
                run = run + 1 if a == b else 1
                best = max(best, run)
            if best > 5:
                out.append(f"같은 나이가 {best}칸 연달아")
            if d is not None:
                for lab, a in zip(labels, ages):
                    m = re.fullmatch(r"(\d{2})년생", lab)
                    if m:
                        born = 1900 + int(m.group(1))
                        if a < d.year - born - 1:
                            out.append(f"{lab} {a}세 — 이미 지난 나이")
    elif t == "grid":
        cells = sc.get("cells") or []
        ranks = [r for r in (_rank(c.get("small")) for c in cells) if r is not None]
        if ranks and sorted(ranks) != list(range(1, len(ranks) + 1)):
            out.append(f"순위가 1위부터 빠짐없이가 아니다: {sorted(ranks)}")
        bigs = [str(c.get("big")) for c in cells]
        if len(set(bigs)) != len(bigs):
            out.append("칸 이름이 겹친다")
    return out


# ── ③ 말 맞음 ─────────────────────────────────────────────
_MONTH_DAY = re.compile(r"(\d{1,2})월\s*(\d{1,2})일")


def voice_problems(sc: dict) -> list[str]:
    """목소리가 읽는 'N위 ○○' · 'NN년생은 MM세'가 표와 같은가."""
    import fortune_card
    n, t, out = str(sc.get("narration") or ""), sc.get("type"), []
    if t == "card":
        by = {r.get("rank"): r.get("animal") for r in sc.get("rows") or []}
        for k, a in re.findall(r"(\d+)위 ([가-힣]+?)띠", n):
            if a in fortune_card.ANIMALS and by.get(int(k)) != a:
                out.append(f"목소리 '{k}위 {a}띠' ≠ 표 '{k}위 {by.get(int(k))}띠'")
    elif t == "grid":
        by = {}
        for c in sc.get("cells") or []:
            r = _rank(c.get("small"))
            if r is not None:
                note = str(c.get("note") or "")
                by[r] = note.split("·")[0].strip() if note.startswith("끝자리") else str(c.get("big") or "").strip()
        labels = set(by.values())
        for k, lab in re.findall(r"(\d+)위 ([^,.\s][^,.]*?)(?=[,.]|$)", n):
            lab = lab.strip()
            if lab not in labels:          # '5위 안이면 겹복이에요' 같은 설명 문장 — 표 칸 이름이 아니면 안 본다
                continue
            if by.get(int(k)) != lab:
                out.append(f"목소리 '{k}위 {lab}' ≠ 표 '{k}위 {by.get(int(k))}'")
    elif t == "agetable":
        by = {str(c.get("label")): str(c.get("age")) for c in sc.get("cells") or []}
        for lab, age in re.findall(r"(\d{2}년생)은 (\d+세)", n):
            if by.get(lab) != age:
                out.append(f"목소리 '{lab}은 {age}' ≠ 표 '{lab} {by.get(lab)}'")
    return out + spoken_problems(sc) + [f"목소리 AI 말투 '{w}'" for w in VOICE_AI if w in n]


def _spoken_ranks(sc: dict, clause: str) -> list[int]:
    """말 한 토막에 나온 표 칸의 순위들 — 띠('소띠') · 해 끝자리('52년생') · 음력 끝자리('17일') · 성씨 · 달."""
    if sc.get("type") == "card":
        return [r.get("rank") for r in sc.get("rows") or [] if r.get("animal") and f"{r['animal']}띠" in clause]
    cells = [c for c in sc.get("cells") or [] if _rank(c.get("small"))]
    bigs = [str(c.get("big") or "") for c in cells]
    out = []
    if bigs and all(b.endswith("년생") for b in bigs):
        by = {re.sub(r"\D", "", b)[-1:]: _rank(c.get("small")) for b, c in zip(bigs, cells)}
        out += [by.get(x) for x in re.findall(r"(?<!\d)\d(\d)년생", clause)]
    elif cells and all(str(c.get("note") or "").startswith("끝자리") for c in cells):
        by = {}
        for c in cells:
            m = re.match(r"끝자리 (\d)", str(c.get("note") or ""))
            if m:
                by[m.group(1)] = _rank(c.get("small"))
        out += [by.get(x[-1]) for x in re.findall(r"(?<!\d)(\d{1,2})일", clause)]
    else:
        for b, c in zip(bigs, cells):
            if b and re.search(rf"(?<![가-힣0-9]){re.escape(b)}", clause):
                out.append(_rank(c.get("small")))
    return [r for r in out if r is not None] + [0 for r in out if r is None]


def spoken_problems(sc: dict) -> list[str]:
    """말로 읽는 순위(12/14~ talk.py — '일등은 소띠', '김씨 분들 좋겠어요')가 표와 맞나.
    '일등·이등·삼등'이 붙은 토막은 그 순위여야 하고, 순위 말이 없는 토막에 나온 칸은 1~3위여야 한다
    (12띠 운세는 조언을 붙이는 12위 띠도 된다). 'N위 ○○' 토막은 위의 숫자 검사가 본다."""
    t, n = sc.get("type"), str(sc.get("narration") or "")
    if t == "card":
        ranks = [r.get("rank") for r in sc.get("rows") or [] if r.get("rank")]
        free = {1, 2, 3} | ({max(ranks)} if ranks else set())
    elif t == "grid" and any(_rank(c.get("small")) for c in sc.get("cells") or []):
        free = {1, 2, 3}
    else:
        return []
    out = []
    for sent in re.split(r"[.!?]", n):
        for clause in sent.split(","):
            if re.search(r"\d+위", clause):
                continue
            m = _ORD_RE.search(clause)
            for r in _spoken_ranks(sc, clause):
                if m and r != ORD[m.group(1)]:
                    out.append(f"목소리 '{clause.strip()}' — 표에선 {r or '없는'}위")
                elif not m and r not in free:
                    out.append(f"목소리 '{clause.strip()}' — 표에선 {r or '없는'}위(1~3위만 말한다)")
    return out


def date_problems(sb: dict, spec: dict) -> list[str]:
    d = outro.sb_date(sb)
    if d is None:
        return []
    out = []
    for sc in spec.get("scenes") or []:
        m = _MONTH_DAY.search(str(sc.get("pill") or ""))
        if m and (int(m.group(1)), int(m.group(2))) != (d.month, d.day):
            out.append(f"화면 날짜 '{m.group(0)}' ≠ 이 편 날짜 {d.month}월 {d.day}일")
    ib = spec.get("_intro") or {}
    if ib.get("date") and ib["date"] != d.isoformat():
        out.append(f"도장 날짜 {ib['date']} ≠ 이 편 날짜 {d.isoformat()}")
    return out


def same_day_problems(sb: dict, spec: dict) -> list[str]:
    """같은 날 06:00 표와 엇갈리나 — 테마 표(띠 순위)만. 06:00 표 자신은 기준이라 안 본다."""
    topic = str(sb.get("topic") or spec.get("topic") or "")
    d = outro.sb_date(sb)
    if topic != "fortune_theme" or d is None:
        return []
    import theme_card
    m = theme_card.morning_order(d)
    out = []
    for sc in spec.get("scenes") or []:
        if sc.get("type") != "card":
            continue
        t = [r.get("animal") for r in sorted(sc.get("rows") or [], key=lambda r: r.get("rank", 99))]
        for a in t[:3]:
            if a in m[-3:]:
                out.append(f"{a}띠: 06:00 표 {m.index(a) + 1}위인데 이 표 {t.index(a) + 1}위(좋은 말)")
        for a in t[8:]:
            if a in m[:3]:
                out.append(f"{a}띠: 06:00 표 {m.index(a) + 1}위인데 이 표 {t.index(a) + 1}위(조심 말)")
    return out


# ── 묶음 ──────────────────────────────────────────────────
# 끝인사·도장·읽어 주기가 안 붙는 표(outro.TABLE_TYPES 밖)도 검사는 한다 — 출생연도 3년 복 표(12/17 · flow_card)
GATE_ONLY_TYPES = ("yearlist",)


def _gate_only(spec: dict) -> bool:
    return any(isinstance(sc, dict) and sc.get("type") in GATE_ONLY_TYPES for sc in spec.get("scenes") or [])


def applies(sb: dict, spec: dict) -> bool:
    return outro.is_table(sb, spec) or _gate_only(spec)


def problems(sb: dict, spec: dict) -> list[str]:
    """글·숫자·말 맞음(영상 없이). 걸린 것 목록 — 비면 통과."""
    if not applies(sb, spec):
        return []
    d = outro.sb_date(sb)
    out = banned_hits(spec) + date_problems(sb, spec) + same_day_problems(sb, spec)
    for sc in spec.get("scenes") or []:
        if isinstance(sc, dict) and sc.get("type") in outro.TABLE_TYPES:
            out += number_problems(sc, d) + voice_problems(sc)
        elif isinstance(sc, dict) and sc.get("type") == "yearlist":
            import flow_card
            import noon_card
            n = str(sc.get("narration") or "")
            card = noon_card if noon_card.mine(str(sc.get("ep") or "")) else flow_card      # 12시 두 번째 편(12/31~) · 10:40 표
            out += card.check_scene(sc) + [f"목소리 AI 말투 '{w}'" for w in VOICE_AI if w in n]
    return out


def length_problem(sb: dict, spec: dict, seconds: float | None) -> str | None:
    if not applies(sb, spec) or seconds is None:
        return None
    topic = str(sb.get("topic") or spec.get("topic") or "")
    hi = MAX_BY_TOPIC.get(topic, MAX_SEC)
    if seconds < MIN_SEC:
        return f"길이 {seconds:.1f}초 — {MIN_SEC:g}초보다 짧다(목소리가 빠졌나)"
    if seconds > hi:
        return f"길이 {seconds:.1f}초 — {hi:g}초를 넘는다(늘어진다)"
    return None


# ── 미리 보기 ─────────────────────────────────────────────
def pulli_stop() -> dt.date:
    """tools/wb_trigger.py STOP_FROM['pulli'] (12/13 표 줄이기) — 미리 보기에서 멈춘 칸은 안 본다."""
    import os
    tools = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "tools")
    if tools not in sys.path:
        sys.path.append(tools)
    import wb_trigger
    return wb_trigger.STOP_FROM.get("pulli") or dt.date.max


def day_specs(d: dt.date) -> dict:
    """그날 나갈 표 스펙(코드가 만든다) + 읽어 주기·도장·끝인사 — 실제 렌더 직전과 같은 꼴."""
    import fortune_card
    import intro
    import name_card
    import pulli_card
    import readout
    import theme_card
    out = {}
    sbs = {"fortune": fortune_card.build_spec({"date": d.isoformat(), "topic": "fortune", "scenes": []}),
           "theme": theme_card.storyboard(d)}
    if d < pulli_stop():
        sbs["pulli"] = pulli_card.storyboard(d)
    import flow_card
    if flow_card.is_post_day(d):
        sbs["flow"] = flow_card.storyboard(d)
    for s in ("year", "am", "surname", "pm", "lunar"):
        try:
            sbs[f"name_{s}"] = name_card.storyboard(d, s)
        except Exception:  # noqa: BLE001 — 그날 없는 칸
            pass
    noon = dt.datetime.combine(d - dt.timedelta(days=1), dt.time(20, 0), outro.KST)
    for k, sp in sbs.items():
        sp = dict(sp)
        sp.setdefault("date", d.isoformat())
        sp["scenes"] = [dict(sc) for sc in sp.get("scenes") or []]
        rn = readout.for_storyboard(sp, sp, now=noon)
        if rn:
            sp["scenes"][0]["narration"] = rn
        ib = intro.for_storyboard(sp, sp, now=noon)
        if ib:
            sp["_intro"] = ib
        ob = outro.for_storyboard(sp, sp, now=noon)
        if ob:
            sp["_outro"] = ob
        out[k] = sp
    return out


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description="표 쇼츠 기계 검사 미리 보기")
    ap.add_argument("cmd", choices=["show"])
    ap.add_argument("--date", required=True)
    ap.add_argument("--days", type=int, default=1)
    a = ap.parse_args(argv)
    d0, bad = dt.date.fromisoformat(a.date), 0
    for i in range(a.days):
        d = d0 + dt.timedelta(days=i)
        for k, sp in day_specs(d).items():
            ps = problems(sp, sp)
            bad += bool(ps)
            print(f"{d} {k}: " + ("통과" if not ps else "막힘 — " + " / ".join(ps)))
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
