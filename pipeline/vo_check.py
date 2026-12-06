#!/usr/bin/env python3
"""표 쇼츠 목소리 받아쓰기 대조 — Spark 로 만든 목소리를 Spark 받아쓰기(whisper)로 되읽어 대본과 맞춰 본다.

왜(2026-12-06): 우리가 만든 목소리는 아무도 듣고 확인하지 않는다. 9/27 역인식에서 Supertonic F3·F4 가 '1위'를 '2비'로
  읽은 일이 있었다. 어르신은 자기 띠·생년을 듣고 보므로 순위·생년·띠 오독이 가장 아프다(인스타 릴스 '교차 검수' · knowledge/07 10절).
  12/6 Spark 점검: F1·F2(+F3·F4)로 순위·생년 문장 12개 → 오독 0건. 그래도 합성은 할 때마다 흔들려서 매번 본다.

무엇을 보나: 대본의 '숫자+단위'(1위 · 45년생 · 2027년 · 12월 · 8일 · 70살 …)와 띠 이름(쥐띠~돼지띠)이
  받아쓴 글에 **같은 순서로** 다 나오는지. 그 밖의 낱말(병진일·육합 …)은 받아쓰기가 틀리기 쉬워서 보지 않는다.
  받아쓰기는 숫자를 아라비아 숫자로 낸다(Spark 12/6). initial_prompt 는 대본 쪽으로 끌어당기니 넣지 않는다.

어떻게(VO_STT_CHECK):
  fix(기본) — 다르면 Spark 로 한 번 더 만들어 다시 본다 → 또 다르면 그 장면만 edge 목소리(숫자를 바르게 읽는다).
  warn — 다르면 경고만(목소리는 그대로). 0 — 끈다.
  받아쓰기가 안 되면(Spark 꺼짐·시간 초과) 대조 없이 그대로 간다 — 쇼츠를 막지 않는다.
  쇼츠 한 편에 받아쓰기는 모두 VO_STT_BUDGET 초(기본 120) 안에서만 — 넘으면 남은 장면은 건너뛴다.
  결과는 spec['_vo_check'] → ledger 'vo_check'(맞음·다시·edge·건너뜀 수)에 남는다.
"""
from __future__ import annotations

import os
import re
import sys
import time

MODE = (os.environ.get("VO_STT_CHECK") or "fix").strip().lower()
BUDGET_S = float(os.environ.get("VO_STT_BUDGET") or 120)

_UNITS = "년생|년|월|일|위|살|세|등"
_NUM = re.compile(r"(\d{1,4})\s*(" + _UNITS + ")")
# 받아쓰기가 숫자를 한글로 낼 때(칠십 살 · 일위) — 앞이 한글도 숫자도 아닌 자리에서만.
#   ★12/6 시험 렌더: '11일 일요일'의 '일 일'(11'일' + 일요일)을 '1일'로 바꿔 '111일요일'이 됐다 → 맞는 목소리를 틀렸다고 봤다.
#   앞이 숫자면 그 글자는 단위다(11일 · 7일 월요일). 검사일 → '사일' 로 읽지 않게 앞이 한글인 자리도 뺀다.
_KNUM = re.compile(r"(?<![가-힣0-9])([영일이삼사오육칠팔구십백천]+)\s*(" + _UNITS + ")")
_KD = {"영": 0, "일": 1, "이": 2, "삼": 3, "사": 4, "오": 5, "육": 6, "칠": 7, "팔": 8, "구": 9}
_KU = {"십": 10, "백": 100, "천": 1000}
_ANIMAL = {"쥐": "쥐", "소": "소", "범": "범", "호랑이": "범", "토끼": "토끼", "용": "용", "뱀": "뱀", "말": "말",
           "양": "양", "원숭이": "원숭이", "닭": "닭", "개": "개", "돼지": "돼지"}
_DDI = re.compile(r"(호랑이|원숭이|돼지|토끼|쥐|소|범|용|뱀|말|양|닭|개)\s?띠")

_log: dict = {}
_spent = 0.0


def enabled() -> bool:
    return MODE not in ("0", "off", "false", "no")


def _kint(w: str) -> int | None:
    """'천구백육십육' → 1966 · '사십오' → 45 · '십이' → 12 · 못 읽으면 None."""
    total, cur = 0, 0
    for ch in w:
        if ch in _KD:
            cur = _KD[ch]
        elif ch in _KU:
            total += (cur or 1) * _KU[ch]
            cur = 0
        else:
            return None
    return total + cur


def _arabic(text: str) -> str:
    def sub(m):
        n = _kint(m.group(1))
        return f"{n}{m.group(2)}" if n is not None else m.group(0)
    return _KNUM.sub(sub, text)


def tokens(text: str) -> list[str]:
    """대본·받아쓴 글에서 맞춰 볼 낱말만 나온 순서대로 — '1위' · '45년생' · '닭띠' …"""
    text = str(text or "")
    found = []
    for m in _NUM.finditer(text):
        found.append((m.start(), f"{int(m.group(1))}{m.group(2)}"))
    for m in _DDI.finditer(text):
        found.append((m.start(), _ANIMAL[m.group(1)] + "띠"))
    return [t for _, t in sorted(found)]


def missing(script: str, heard: str) -> list[str]:
    """대본 낱말이 받아쓴 글에 같은 순서로 다 있으면 [] · 아니면 처음 어긋난 것부터 빠진 낱말들."""
    want, got = tokens(script), tokens(_arabic(str(heard or "")))
    i = 0
    for k, w in enumerate(want):
        while i < len(got) and got[i] != w:
            i += 1
        if i >= len(got):
            return want[k:]
        i += 1
    return []


def reset() -> None:
    """쇼츠 한 편을 시작할 때(motion_short.build_motion) — 세는 것과 시간 예산을 새로."""
    global _spent
    _spent = 0.0
    _log.clear()
    _log.update({"checked": 0, "ok": 0, "redo": 0, "edge": 0, "warn": 0, "skipped": 0, "sec": 0.0})


def summary() -> dict | None:
    if not _log or not (_log["checked"] or _log["skipped"]):
        return None
    return dict(_log, sec=round(_log["sec"], 1))


def check(text: str, wav: str) -> bool | None:
    """True = 맞음 · False = 다름 · None = 못 봄(볼 낱말이 없음 · 꺼짐 · 예산 끝 · 받아쓰기 실패)."""
    global _spent
    if not _log:
        reset()
    if not enabled() or not tokens(text):
        return None
    left = BUDGET_S - _spent
    if left < 5:
        _log["skipped"] += 1
        return None
    import wbspark
    t0 = time.monotonic()
    r = wbspark.stt(wav, mode="off", timeout_sec=min(45.0, left))
    took = time.monotonic() - t0
    _spent += took
    _log["sec"] += took
    if r is None:
        _log["skipped"] += 1
        return None
    _log["checked"] += 1
    miss = missing(text, r["text"])
    if not miss:
        _log["ok"] += 1
        return True
    sys.stderr.write(f"[warn] 받아쓰기 대조 다름: 빠짐 {miss[:4]} · 대본 {text[:60]!r} · 들림 {r['text'][:60]!r}\n")
    return False


def verify(text: str, wav: str, redo) -> str | None:
    """Spark 로 만든 wav 를 대조해 쓸 파일을 돌려준다. None 이면 호출측이 edge 로 다시 만든다.
    redo() 는 Spark 로 한 번 더 만들어 새 wav 경로(실패면 None)를 낸다."""
    ok = check(text, wav)
    if ok is not False:
        return wav
    if MODE == "warn":
        _log["warn"] += 1
        print(f"::warning title=목소리 받아쓰기 다름::{text[:60]} — 경고만(VO_STT_CHECK=warn)")
        return wav
    _log["redo"] += 1
    wav2 = redo()
    if wav2:
        ok2 = check(text, wav2)
        if ok2 is not False:
            return wav2
    _log["edge"] += 1
    print(f"::warning title=목소리 받아쓰기 다름::두 번 다 달라 이 장면만 edge 목소리 — {text[:60]}")
    return None
