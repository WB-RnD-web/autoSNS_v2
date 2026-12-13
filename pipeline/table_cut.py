#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""표 줄이기(2026-12-13) 앞뒤 비교 날짜 — 채널 맥박(tools/pulse.py ARMS 'cut')이 게시일(KST)로 arm 을 묻는다.

무엇: 12/16 공개분부터 10:40 풀이형·17:40 말년 지혜를 안 만든다(tools/wb_trigger.py STOP_FROM — 테스트가 날짜를 맞춰 본다).
  하루 표 쇼츠 4편 → 3편(06:00 · 내 것 찾기 1 · 12:00). 빈 10:40 자리는 '새 꼴' 시험(세 번 멈추며 만들기)에 쓴다.
판정: tools/pulse_experiments.json 'table-cut'(12/31).
"""
from __future__ import annotations

import datetime as dt

D = dt.date
CUT_FROM = D(2026, 12, 16)
COMPARE = (D(2026, 12, 1), D(2026, 12, 29))      # 앞 12/1~12/15 · 뒤 12/16~12/29


def arm(d: dt.date) -> str | None:
    """비교 기간이면 줄이기 전 'off' · 줄인 뒤 'on', 밖이면 None."""
    if not (COMPARE[0] <= d <= COMPARE[1]):
        return None
    return "on" if d >= CUT_FROM else "off"
