#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""콘텐츠 재고(runway) 오프라인 테스트 — 줄기 목록 · 각 모듈 편성 함수와 같은 날짜 · 경고 · 출력.

    python tools/test_runway.py

★catalog 를 채우면 마지막 날이 바뀐다 — 그래서 날짜를 못 박지 않고 각 모듈의 함수와 맞춰 본다(코드 상수인 것만 못 박는다).
"""
from __future__ import annotations

import contextlib
import datetime as dt
import io
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import runway as RW  # noqa: E402

FAIL = 0


def ck(name, cond, detail=""):
    global FAIL
    print(f"  {'✓' if cond else '✗'} {name}" + ("" if cond else f"  {detail}"))
    if not cond:
        FAIL += 1


D = lambda m, d, y=2026: dt.date(y, m, d)  # noqa: E731
TODAY = D(10, 25)
# ★12/17 접은 채널(CHANNEL_STOPPED)은 기본값에서 전부 '꺼짐'이다 — 모듈 연결은 접기 전처럼(stopped={}) 보고, 접은 모습은 아래 절에서 본다
rows = RW.collect(TODAY, stopped={})
by = {r["id"]: r for r in rows}

print("── 줄기 목록 ──")
WANT = {"wb_daily", "wb_theme", "wb_name", "wb_pulli", "wb_flow", "wb_gunghap", "wb_newyear_card", "wb_newyear_series", "wb_lf27", "wb_story", "wb_real",
        "wb_weekly_lf", "wb_wisdom", "nt_shorts", "nt_longform", "nt_story", "nt_trend", "nt_sleep", "insta_pick", "insta_sci", "insta_teardown", "insta_bm",
        "insta_worker", "insta_danger"}                    # ★10/31 밤 편(c) 두 줄기 — '심해 직장인' · '위험한 진짜 이유'
ck("세 채널 줄기 전부(왕별이 13 · Nine Tails 5 · 인스타 6) · 확인 실패 없음", set(by) == WANT
   and not any(r["limit"] == "error" for r in rows), sorted(set(by) ^ WANT) or [r["note"] for r in rows if r["limit"] == "error"])
ck("한계 종류는 다섯 중 하나 · 채널 이름", all(r["limit"] in RW.LIMITS for r in rows) and all(r["ch"] in RW.CHANNELS for r in rows))
ck("끝없음: 매일 운세·띠 테마·내 것 찾기·풀이형·골라보기 (마지막 날·남은 날 없음)",
   all(by[k]["limit"] == "open" and by[k]["last"] is None and by[k]["days_left"] is None
       for k in ("wb_daily", "wb_theme", "wb_name", "wb_pulli", "insta_pick")))

_cut = {r["id"]: r for r in RW.collect(dt.date(2026, 12, 16))}
ck("★12/13 표 줄이기: 12/16부터 풀이형·말년 지혜는 '꺼짐'(멈춤 이유 · 바닥 경고 없음) · 그 전날은 그대로 + 멈춤 예고",
   all(_cut[k]["limit"] == "off" and "멈춤" in _cut[k]["ended"] and _cut[k]["days_left"] is None
       for k in ("wb_pulli", "wb_wisdom"))
   and all(_cut[k]["limit"] == "open" for k in ("wb_daily", "wb_theme", "wb_name"))
   and {r["id"]: r for r in RW.collect(dt.date(2026, 12, 15))}["wb_pulli"]["limit"] == "open"
   and "멈춤" in {r["id"]: r for r in RW.collect(dt.date(2026, 12, 15))}["wb_pulli"]["note"])

print("── 각 모듈 편성 함수와 같은 날짜(다시 계산하지 않는다) ──")
import gunghap_card as G  # noqa: E402
import longform_2027 as L  # noqa: E402
import newyear_card as NC  # noqa: E402
import newyear_series as NS  # noqa: E402
import pick_plan as P  # noqa: E402
import rules as R  # noqa: E402
import tales as T  # noqa: E402
import weekly_fortune as W  # noqa: E402

g = by["wb_gunghap"]
ck("띠 궁합표: 마지막 = gunghap_card.last_day() — 편성일이고 그 뒤로는 편성일이 없다 · 남은 편 = 편성일 수",
   g["last"] == G.last_day() and G.is_post_day(g["last"]) and not any(G.is_post_day(g["last"] + dt.timedelta(days=k)) for k in range(1, 60))
   and g["left"] == sum(G.is_post_day(TODAY + dt.timedelta(days=k)) for k in range(60)), g)
ck("띠 궁합표 접음(GUNGHAP_STOPPED)이면 꺼짐 · 끝 사유 · 재고 경고에 안 뜬다",
   not RW.GUNGHAP_STOPPED or (g["limit"] == "off" and g["ended"] == RW.GUNGHAP_STOPPED and g["days_left"] is None
                              and "wb_gunghap" not in {r["id"] for r in RW.low(rows)}), g)
ns = by["wb_newyear_series"]
ck("신년운세 시리즈: 마지막 = newyear_series.last_day() · 남은 편 = schedule 의 오늘 이후", ns["last"] == NS.last_day()
   and ns["left"] == sum(d >= TODAY for d, _ in NS.schedule(D(12, 31, 2027))), ns)
# 편수·마지막 날은 채울 때마다 늘어난다 → 처음 16편(마지막 12/07)은 그대로 있고, 끝은 EPISODES 끝에서 읽는다(2026-12-06)
ck("깊이 보기 롱폼: 처음 16편(E16 = 12/07) 뒤에 이어 붙인다 · 마지막 = longform_2027.EPISODES 끝 · 남은 편 = 오늘 이후 편 수",
   len(L.EPISODES) >= 16 and L.EPISODES[15]["id"] == "E16" and L.EPISODES[15]["publish"] == "2026-12-07"
   and by["wb_lf27"]["last"] == L.last_day() == dt.date.fromisoformat(L.EPISODES[-1]["publish"])
   and by["wb_lf27"]["left"] == sum(dt.date.fromisoformat(e["publish"]) >= TODAY for e in L.EPISODES),
   (len(L.EPISODES), by["wb_lf27"]["last"], by["wb_lf27"]["left"]))
ck("주간 롱폼: STOP_FROM 앞 주 월요일의 전날(10/25 일) · 일부러 끝냄(대체 표시)", by["wb_weekly_lf"]["last"] == W.last_day() == D(10, 25)
   and by["wb_weekly_lf"]["ended"] and W.publish_at(D(10, 26), now=dt.datetime(2026, 10, 1, tzinfo=RW.KST)).startswith("2026-10-24T23:00"))
import wisdom_card as WI  # noqa: E402
wi = by["wb_wisdom"]
ck("말년 지혜 표(2주 시험 + 특별한 날): 시험 · 마지막 = wisdom_card.last_day()(설날 2027-02-07) · 남은 편 = 전부(10/25 기준) · 판정 12/02",
   wi["limit"] == "trial" and wi["last"] == WI.last_day() == D(2, 7, 2027) and wi["left"] == len(WI.EPISODES) == 20
   and wi["judge"] == D(12, 2)
   and not wi["ended"] and "EPISODES" in wi["refill"], wi)
ck("신년운세 1차 묶음: newyear_card.last_day() · 끝(대체)", by["wb_newyear_card"]["last"] == NC.last_day() and by["wb_newyear_card"]["ended"])
sc = R.shorts()
nt = by["nt_shorts"]
ck("영어 쇼츠: 시험(쉬는 중이면 꺼짐) · 마지막 = rules.publish_date(형식마다 끝 편)의 가장 늦은 날 · 판정 = shorts_catalog judge",
   nt["limit"] == ("off" if RW.NT_PAUSED else "trial") and nt["last"] == max(R.publish_date(sc[f][-1], sc) for f in R.NEW_FORMATS)
   and nt["judge"] == dt.date.fromisoformat(sc["judge"]), nt)
ck("해설 롱폼: 마지막 = tales.last_date() · 남은 편 = 그 뒤 편성된 편", by["nt_longform"]["last"] == T.last_date()
   and by["nt_longform"]["left"] == sum(1 for e in T.load(T.CATALOG)["tales"]
                                        if e.get("date") and not e.get("retired") and e["date"] >= TODAY.isoformat()))
import story as ST  # noqa: E402
ck("3D 실화·what-if 쇼츠(nt_story): 목록 · 마지막 = story.last_date() · 남은 편 = 그날 이후 편 · 판정 12/02",
   by["nt_story"]["limit"] == "catalog" and by["nt_story"]["last"] == ST.last_date()
   and by["nt_story"]["left"] == ST.left(TODAY) and by["nt_story"]["judge"] == D(12, 2)
   and "story_catalog.json" in by["nt_story"]["refill"] and not by["nt_story"]["ended"])
_late = {r["id"]: r for r in RW.collect(ST.last_date() - dt.timedelta(days=3), stopped={})}
ck("매일 트렌드 편(nt_trend)은 끝없음(그날 API 가 쓴다) · 끄는 법 표시", by["nt_trend"]["limit"] == "open"
   and by["nt_trend"]["days_left"] is None and "NT_TREND=0" in by["nt_trend"]["note"])
ck("nt_story 는 목록이 바닥나기 전에 재고 경고(RUNWAY)에 뜬다", "nt_story" in {r["id"] for r in RW.low(list(_late.values()))})
ck("Nine Tails 쉬는 중(NT_PAUSED)이면 쇼츠·롱폼은 꺼짐 · 끝 사유 표시 · 재고 경고에 안 뜬다",
   not RW.NT_PAUSED or (all(by[i]["limit"] == "off" and by[i]["ended"] == RW.NT_PAUSED and by[i]["days_left"] is None
                            for i in ("nt_shorts", "nt_longform"))
                        and not {"nt_shorts", "nt_longform"} & {r["id"] for r in RW.low(rows)}))
ck("수면판: sleep.ENABLED 를 실행 없이 읽는다(렌더러를 안 끌고 온다) · 꺼짐이면 경고 안 함",
   (by["nt_sleep"]["limit"] == "off") == (RW._const(os.path.join(RW.ROOT, "gumiho", "tales", "sleep.py"), "ENABLED") is False)
   and "render_tale" not in sys.modules)
pr = {r["id"]: r for r in P.runway(TODAY)}
ck("인스타: pick_plan.runway 그대로(sci · 뜯어보기 · 병맛 · 골라보기)", all(
    (by[k]["last"], by[k]["left"], by[k]["limit"]) == (pr[k]["last"], pr[k]["left"], pr[k]["limit"]) for k in pr))
ck("병맛 시험: 마지막 BM_TO(11/07) · 판정 11/08 · 남은 날 13", (by["insta_bm"]["last"], by["insta_bm"]["judge"], by["insta_bm"]["days_left"])
   == (P.BM_TO, D(11, 8), 13))

print("── 남은 날·경고 ──")
ck("남은 날 = 마지막 날 - 오늘(지났으면 0) · 끝없음·꺼짐은 None", all(
    r["days_left"] is None if r["limit"] in ("open", "off") else r["days_left"] == (max(0, (r["last"] - TODAY).days) if r["last"] else 0)
    for r in rows))
lw = RW.low(rows)
ck("경고 = 14일 안 · 일부러 끝낸 것(1차 묶음·주간 롱폼·수면판)·끝없음은 빼고", all(r["days_left"] < 14 and not r["ended"] for r in lw)
   and not {"wb_newyear_card", "wb_weekly_lf", "nt_sleep", "wb_daily", "insta_pick"} & {r["id"] for r in lw})
ck("10/25: 바닥이 가까운 줄기를 잡는다(병맛 시험 13일 · 깊이 보기 43일은 아님)", "insta_bm" in {r["id"] for r in lw}
   and "wb_lf27" not in {r["id"] for r in lw}, [r["id"] for r in lw])
# ★2026-12-06 카탈로그 끝 날짜를 박아 두지 않는다(→ 04 '새 테스트는 카탈로그 끝 id·남은 날짜를 고정하지 않는다'):
#   깊이 보기를 채우면(E17~ · 1/4 까지) '60일 안'이 깨져 11/18~11/29 채우기 PR 이 매번 이 테스트에서 막혔다.
#   이제 '마지막 날 다음 날'과 '남은 날 + 1'을 그때그때 계산한다 — 몇 편을 채워도 그대로 통한다.
_end = max(by["wb_lf27"]["last"], by["wb_newyear_series"]["last"])
far = {r["id"]: r for r in RW.collect(_end + dt.timedelta(days=1))}
_ny_folded = bool(NS.SERIES_UNTIL and NS.SERIES_UNTIL < _end + dt.timedelta(days=1))
_ny_ok = ((far["wb_newyear_series"]["limit"] == "off" and far["wb_newyear_series"]["ended"]
           and "wb_newyear_series" not in {r["id"] for r in RW.low(list(far.values()))}) if _ny_folded
          else (far["wb_newyear_series"]["days_left"] == 0 and "wb_newyear_series" in {r["id"] for r in RW.low(list(far.values()))}))
_lf_ok = ((far["wb_lf27"]["limit"] == "off" and far["wb_lf27"]["ended"] and "wb_lf27" not in {r["id"] for r in RW.low(list(far.values()))})
          if RW.LF27_STOPPED <= _end + dt.timedelta(days=1)
          else (far["wb_lf27"]["days_left"] == 0 and "wb_lf27" in {r["id"] for r in RW.low(list(far.values()))}))
ck("두 시리즈의 마지막 날 다음 날: 깊이 보기는 멈췄으면(LF27_STOPPED) 꺼짐·경고 없음 · 신년 시리즈는 끝(0일) → 경고, 접었으면(SERIES_UNTIL) 꺼짐·경고 없음"
   " · 매일 운세는 그대로 끝없음",
   _lf_ok and _ny_ok
   and far["wb_daily"]["days_left"] is None, far["wb_newyear_series"])
_lf = by["wb_lf27"]["days_left"]
ck("--warn 을 바꾸면 경고 범위가 바뀐다(깊이 보기 남은 날 + 1 → 깊이 보기도 · 기본 14일엔 아님)",
   "wb_lf27" in {r["id"] for r in RW.low(rows, _lf + 1)} and "wb_lf27" not in {r["id"] for r in RW.low(rows, _lf)}, _lf)

_cp = P.c_plan()
ck("밤 편 두 줄기: 목록(catalog) · 마지막 = c_plan 의 그 꼴 마지막 날 · 남은 편 = 그 꼴 날 수 · 채우는 곳 = 그 catalog",
   all(by[i]["limit"] == "catalog" and by[i]["last"] == max(d for d, (k, _) in _cp.items() if k == kd)
       and by[i]["left"] == sum(1 for d, (k, _) in _cp.items() if k == kd and d >= TODAY) and f"insta/{kd}_catalog.json" in by[i]["refill"]
       for i, kd in (("insta_worker", "worker"), ("insta_danger", "danger"))), [by["insta_worker"], by["insta_danger"]])

print("── 채우기(REFILL.md · refill_check) ──")
ck("채울 수 있는 줄기 = NT 쇼츠·NT 해설 롱폼·띠 궁합표·깊이 보기·인스타 sci·뜯어보기 · refill_doc = REFILL.md#<id>",
   {r["id"] for r in rows if r["refillable"]} == set(RW.REFILLABLE) == {"nt_shorts", "nt_longform", "wb_gunghap", "wb_lf27",
                                                                         "insta_sci", "insta_teardown"}
   and all(r["refill_doc"] == f"tools/REFILL.md#{r['id']}" for r in rows if r["refillable"])
   and all(r["refill_doc"] is None for r in rows if not r["refillable"]))
doc = open(os.path.join(RW.ROOT, "tools", "REFILL.md"), encoding="utf-8").read()
ck("REFILL.md: 줄기마다 앵커(<a id=…>) · 파일 · 배치 크기(28·2·6·12·14·10)",
   all(f'<a id="{i}"></a>' in doc for i in RW.REFILLABLE)
   and all(f in doc for f in ("gumiho/tales/shorts_catalog.json", "gumiho/tales/catalog.json", "pipeline/gunghap_card.py",
                              "pipeline/longform_2027_more.json", "insta/sci_extra.json", "insta/teardown_catalog.json"))
   and all(re.search(rf"\| `{i}` \|[^\n]*\| {n}", doc) for i, n in (("nt_shorts", "28편"), ("nt_longform", "2편"),
                                                                     ("wb_gunghap", "6묶음"), ("wb_lf27", "12편"),
                                                                     ("insta_sci", "14편"), ("insta_teardown", "10편"))))
ck("REFILL.md: from(다음 날·바닥났으면 내일) · 사실 규칙(evidence·기관 출처·상표 X) · 검사·전체 테스트 · 브랜치·PR · 하지 말 것",
   all(w in doc for w in ("from", "다음 날", "내일", "evidence", "기관", "상표", "python tools/refill_check.py",
                          "bash tools/run_tests.sh", "refill/<줄기 id>-<YYYYMMDD>", "시험 중인 줄기(NT 쇼츠·bm)는 판정이 '계속'일 때만 머지",
                          "routine/*", ".github/", "유료", "끝에만")))
ck("REFILL.md 가 가리키는 쓰는 법 문서가 다 있다", all(os.path.exists(os.path.join(RW.ROOT, p)) for p in re.findall(
    r"`((?:gumiho/tales|insta|pipeline)/[A-Z_0-9]+\.md)`", doc)) and len(re.findall(r"`((?:gumiho/tales|insta|pipeline)/[A-Z_0-9]+\.md)`", doc)) >= 4)

print("── 접은 채널(12/17 · CHANNEL_STOPPED) ──")
_dec = D(12, 17)
_st = RW.collect(_dec)
_dead = [r for r in _st if r["ch"] in RW.CHANNEL_STOPPED]
ck("접은 채널: 구미호(Nine Tails)·인스타가 접혀 있다 · 왕별이는 아니다",
   set(RW.CHANNEL_STOPPED) == {"Nine Tails", "인스타"} and "왕별이" not in RW.CHANNEL_STOPPED)
ck("접은 채널 줄기는 전부 꺼짐 · 끝 사유 = 채널 사유 · 남은 날 없음 · 바닥 경고 없음(12/17 가짜 경고 6개가 사라진다)",
   len(_dead) == 11 and all(r["limit"] == "off" and r["ended"] == RW.CHANNEL_STOPPED[r["ch"]] == r["stopped"]
                            and r["days_left"] is None for r in _dead)
   and not any(r["ch"] in RW.CHANNEL_STOPPED for r in RW.low(_st)), [r["id"] for r in RW.low(_st)])
ck("왕별이 줄기는 그대로(stopped 빈 값 · 접기 전과 같은 한계·마지막 날)",
   all(not r["stopped"] for r in _st if r["ch"] == "왕별이")
   and [(r["id"], r["limit"], r["last"]) for r in _st if r["ch"] == "왕별이"]
   == [(r["id"], r["limit"], r["last"]) for r in RW.collect(_dec, stopped={}) if r["ch"] == "왕별이"])
ck("다시 열면(stopped={}) 예전처럼 읽는다(nt_story 목록 · 인스타 sci 목록 · 경고도 다시 뜬다)",
   {r["id"]: r for r in RW.collect(_dec, stopped={})}["nt_story"]["limit"] == "catalog"
   and "nt_story" in {r["id"] for r in RW.low(RW.collect(_dec, stopped={}))})
_t = RW.text(_st, _dec)
ck("글: 접은 채널은 한 줄(사유·줄기 수) · 그 채널 줄기 줄·채우기 안내는 안 나온다",
   "[Nine Tails] – 접은 채널: " in _t and "줄기 5개 꺼짐" in _t and "[인스타] – 접은 채널: " in _t and "줄기 6개 꺼짐" in _t
   and "story_catalog" not in _t and "insta/sci_extra.json" not in _t and "✅ 14일 안에 바닥나는 줄기 없음" in _t, _t[-600:])
ck("채우기 봇(refill_api.plan)이 접은 채널 줄기를 고르지 않는다(남은 날이 없다)",
   not any(r["ch"] in RW.CHANNEL_STOPPED and isinstance(r["days_left"], int) for r in _st))

print("── 출력(글·JSON) · 한 줄기가 깨져도 ──")
txt = RW.text(rows, TODAY)
ck("글: 날짜(KST)·세 채널·경고 표시·채우는 곳", "2026-10-25(일) KST" in txt and all(f"[{c}]" in txt for c in RW.CHANNELS)
   and "⚠️" in txt and "채우기:" in txt and "insta/sci_extra.json" in txt)
buf = io.StringIO()
with contextlib.redirect_stdout(buf):
    rc = RW.main(["--date", "2026-10-25", "--json"])
js = json.loads(buf.getvalue())
ck("--json: 날짜·줄기·경고 id · 날짜는 문자열 · 채우기(refillable·refill_doc)", rc == 0 and js["date"] == "2026-10-25"
   and {s["id"] for s in js["streams"]} == WANT and all("refillable" in s and "refill_doc" in s for s in js["streams"])
   and set(js["low"]) == {r["id"] for r in RW.low(RW.collect(TODAY))} and all(s["last"] is None or isinstance(s["last"], str) for s in js["streams"]))
buf = io.StringIO()
with contextlib.redirect_stdout(buf):
    RW.main(["--date", "2026-11-20"])
ck("--date 로 기준일을 바꾼다", "2026-11-20(금) KST" in buf.getvalue())
saved = RW.SOURCES


def boom(_today):
    raise RuntimeError("catalog 가 깨졌다")


RW.SOURCES = (("왕별이", boom),) + saved[1:]
broken = RW.collect(TODAY)
RW.SOURCES = saved
ck("한 모듈이 깨져도 나머지는 낸다(그 줄기는 '확인 실패' · 맥박이 멈추지 않는다)",
   any(r["limit"] == "error" and "깨졌다" in r["note"] for r in broken) and {"nt_shorts", "insta_sci"} <= {r["id"] for r in broken}
   and "확인 실패" in RW.line(next(r for r in broken if r["limit"] == "error")))

print()
if FAIL:
    print(f"❌ 실패 {FAIL}건")
    sys.exit(1)
print("✅ 전부 통과")
