#!/usr/bin/env python3
"""왕별이 표 쇼츠 첫 1초 — '오늘 1위' 도장 + 띵 소리 + "왕별이 운세!" (2026-12-06 사용자).

왜: 사용자 "인트로의 강렬하고 어르신들 인상에 남는 인트로 또는 썸네일을 보여 주고" · 고른 안 '1위 도장 + 띵 소리'.
  예전에 진행자·인트로를 앞에 붙이자 조회가 떨어졌다(03 실험 기록 · 07-6절 — 답이 늦게 나온 탓). 그래서 인트로가
  곧 답이다: 첫 화면(피드에서 처음 보이는 장면 = 썸네일 자리)에 그날 1위가 큰 도장으로 찍혀 있고, 1초 뒤 걷히면 표다.
  같은 날 끝인사는 "내일 1위는 누굴까요? 내일 또 만나요"(outro.py TEASER_FROM) — 처음과 끝이 이어진다.

무엇(렌더러 motion_short 가 그린다):
  화면 — 표 위에 어두운 막 + 가운데 판: 날짜 줄('양력 12월 22일 · 음력 11월 14일' · lunar.py) · 머리말(표 제목) ·
         빨간 도장('1위' · 등급표는 '대길') · 큰 글자('호랑이띠!'). 순위가 없는 표(궁합·덕담·나이·이름 글자)는 도장 대신 별.
  소리 — 0초에 짧은 '띵'(ffmpeg 로 만든 종소리 · 음원 파일 없음) + 첫 장면 내레이션 앞에 "왕별이 운세!".
  길이 — HOLD 초 머물고 FADE 초에 걸쳐 걷힌다. 표는 도장이 걷힌 뒤에도 원래 읽을 시간을 다 갖는다 — 최소 길이에
         HOLD + FADE 를 더하되 끝인사까지 15초 안(motion_short.table_min_total · TOTAL_CAP).
         ★사용자 12/6 "15초 정도까진 늘어져도 괜찮으니 여유 있게" — 10초 안으로 줄이자는 안 대신.

켜는 날: INTRO_FROM(12/8)부터 표 쇼츠 전부(outro.is_table 과 같은 기준). 끄기: INTRO_UNTIL = 어제 날짜(판정 PR).
판정: tools/pulse_experiments.json 'intro-stamp'(판정 PR 봇이 미리 정한 기준대로).

    python pipeline/intro.py show [--date 2026-12-08] [--days 7]     # 날짜별 켜짐 · 날짜 줄
"""
from __future__ import annotations

import argparse
import datetime as dt
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:            # 채널 맥박(tools/pulse.py)이 파일 경로로 불러도 옆 모듈(lunar·outro)을 찾게 — 맨 뒤에 붙인다
    sys.path.append(HERE)
import lunar  # noqa: E402
import outro  # noqa: E402

D = dt.date

INTRO_FROM = D(2026, 12, 8)
INTRO_UNTIL: dt.date | None = None    # 마지막으로 붙는 날 · None = 끝 없음
HOLD = 1.0                            # 도장이 머무는 시간(초) — "짧막하게"
FADE = 0.25                           # 걷히는 시간(초)
VO_PREFIX = "왕별이 운세!"             # 첫 장면 내레이션 앞에(늘 같은 말 → 귀에 익는다)
HEAD_MAX = 16                         # 머리말 글자 수(넘으면 줄인다)


# 판정(tools/pulse_experiments.json 'intro-stamp'): 도장·'내일 1위' 끝인사 붙기 전 7일(off) vs 붙은 뒤 7일(on).
#   같은 날을 둘로 나누는 A/B 가 아니다 — 사용자가 "넣자"고 정했으니 전부 켜고, 앞뒤 주를 견준다(계절·요일 탓이 섞인다 = 추측 수준).
#   배경음 A/B(12/2~12/15)는 앞 주 3:3 · 뒤 주 3:4 로 양쪽에 고루 걸쳐 있다.
COMPARE = (D(2026, 12, 1), D(2026, 12, 14))


def arm(d: dt.date) -> str | None:
    """비교 기간이면 붙기 전 'off' · 붙은 뒤 'on', 밖이면 None. 채널 맥박(tools/pulse.py ARMS 'intro')이 게시일(KST)로 부른다."""
    if not (COMPARE[0] <= d <= COMPARE[1]):
        return None
    return "on" if is_on(d) else "off"


def is_on(d: dt.date) -> bool:
    return d >= INTRO_FROM and (INTRO_UNTIL is None or d <= INTRO_UNTIL)


def _plain(s) -> str:
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", str(s or ""))).strip()


def _head(s: str) -> str:
    """머리말 — '… 순위'·'… 순위표'·'…표' 꼬리를 떼고 짧게."""
    s = re.sub(r"\s*(순위표|순위|등급표)$", "", _plain(s)).strip()
    return s if len(s) <= HEAD_MAX else s[:HEAD_MAX].rstrip(" ·,")


def _table_scene(spec: dict) -> dict | None:
    return next((sc for sc in (spec or {}).get("scenes") or []
                 if isinstance(sc, dict) and sc.get("type") in outro.TABLE_TYPES), None)


def stamp(spec: dict, d: dt.date) -> dict | None:
    """그날 표 → 도장 스펙 {date, date_line, head, seal, big}. 표 장면이 없으면 None."""
    sc = _table_scene(spec)
    if sc is None:
        return None
    t = sc.get("type")
    title, title2 = _plain(sc.get("title")), _plain(sc.get("title2"))
    head, seal, big = title, None, title2 or title
    if t == "card":
        rows = sorted((r for r in sc.get("rows") or [] if r.get("animal")), key=lambda r: r.get("rank", 99))
        if rows:
            head, seal, big = _head(title), "1위", f"{rows[0]['animal']}띠"
    elif t == "grid":
        top = next((c for c in sc.get("cells") or [] if str(c.get("small", "")).strip() == "1위"), None)
        if top:
            head, seal, big = _head(title2 or title), "1위", _plain(top.get("big"))
    elif t == "tier":
        tiers = [x for x in sc.get("tiers") or [] if x.get("items")]
        if tiers:
            names = [i["animal"] for i in tiers[0]["items"] if i.get("animal")]
            if names:
                head, seal, big = _head(title), _plain(tiers[0].get("big") or tiers[0].get("label")), "·".join(names) + "띠"
    if seal and re.fullmatch(r"\d년생", big):
        big = f"끝자리 {big}"                    # 해 끝자리 표: '7년생'만 쓰면 헷갈린다(57·67년생 …)
    if seal:
        big += "!"
    elif title2:
        head = title
    else:
        head = ""
    return {"date": d.isoformat(), "date_line": lunar.both(d), "head": head, "seal": seal, "big": big,
            "light": t == "bless"}


def for_storyboard(sb: dict, spec: dict | None = None, now: dt.datetime | None = None) -> dict | None:
    """표 쇼츠이고 켜는 날이면 도장 스펙, 아니면 None(끝인사와 같은 날짜 기준 — outro.day_for)."""
    if not outro.is_table(sb, spec):
        return None
    d = outro.day_for(sb, now)
    if d is None or not is_on(d):
        return None
    # ★2026-12-13 도장 날짜 줄 = 표 날짜(스토리보드). 켤지는 그대로 day_for 로 정한다. 늦게 돈 실행(자정 넘김)에서 도장만
    #   오늘 날짜라 한 화면에 날짜가 둘이었다(기계 검사 upload_gate 가 찾음).
    return stamp(spec or sb, outro.sb_date(sb) or d)


def with_prefix(narration: str) -> str:
    """첫 장면 내레이션 앞에 "왕별이 운세!"(이미 있으면 그대로)."""
    n = str(narration or "").strip()
    return n if n.startswith(VO_PREFIX) else f"{VO_PREFIX} {n}".strip()


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description="표 쇼츠 첫 화면 도장 미리보기")
    ap.add_argument("cmd", choices=["show"])
    ap.add_argument("--date")
    ap.add_argument("--days", type=int, default=7)
    a = ap.parse_args(argv)
    d0 = dt.date.fromisoformat(a.date) if a.date else INTRO_FROM
    for k in range(a.days):
        d = d0 + dt.timedelta(days=k)
        print(f"{d} {'월화수목금토일'[d.weekday()]} {'켬' if is_on(d) else '끔'} · {lunar.both(d)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
