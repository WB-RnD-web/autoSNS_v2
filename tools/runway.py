#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""콘텐츠 재고(runway) — 줄기마다 '언제까지 쓸 게 있나'를 편성 코드에서 그대로 읽어 낸다 (2026-10-25).

왜: 사용자 10/24 "성과가 나오거나 쭉 유지해도 되는 루틴들은 단발성이나 몇회성으로 끝내지 말고 확실하게 계속 돌도록".
  줄기 몇 개는 목록(catalog)·끝 날짜(END/TO 상수)·정해진 편 수가 바닥나면 ★조용히 멈춘다 — 에러도 빨간불도 없다
  (그날 next 가 '쓸 편 없음'을 주고 루틴은 아무것도 안 쓴다). 그래서 줄기마다 한계 종류·마지막 날·남은 날·남은 편·
  채우는 곳을 한 번에 본다. ★날짜 셈은 각 모듈의 편성 함수를 그대로 부른다(pick_plan.runway · newyear_series.schedule ·
  rules.publish_date · gunghap_card.last_day …) — 편성 코드가 바뀌면 여기도 저절로 맞는다.
  채널 맥박(tools/pulse.py)이 WARN_DAYS(14)일 안에 바닥나는 줄기를 매일 신호(RUNWAY:<id>)로 띄운다.

한계 종류: 끝없음(날짜 순환·매일 루틴) · 목록(catalog — 채우면 이어진다) · 끝 날짜(코드 상수) · 시험(판정 뒤 정한다) · 꺼짐.
  '끝(대체)' = 일부러 끝낸 줄기(다른 줄기가 자리를 이어받았다) — 경고하지 않는다.
  ★12/17 접은 채널(CHANNEL_STOPPED) = 채널 줄기 전부 '꺼짐' · 글에는 한 줄만(맥박 RUNWAY 신호·채우기 봇도 안 건드린다).

    python tools/runway.py [--date 2026-10-25] [--warn 14] [--json]
"""
from __future__ import annotations

import argparse
import ast
import datetime as dt
import importlib
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
for _p in ("pipeline", os.path.join("gumiho", "tales"), "insta"):
    _d = os.path.join(ROOT, _p)
    if _d not in sys.path:
        sys.path.insert(0, _d)

KST = dt.timezone(dt.timedelta(hours=9))
WARN_DAYS = 14
LIMITS = {"open": "끝없음", "catalog": "목록", "end": "끝 날짜", "trial": "시험", "off": "꺼짐", "error": "확인 실패"}
CHANNELS = ("왕별이", "Nine Tails", "인스타")
# ★10/25 채울 수 있는 줄기(주간 채우기 루틴 — tools/REFILL.md · 검사 tools/refill_check.py). 절 앵커 = 줄기 id
REFILL_DOC = "tools/REFILL.md"
LF27_STOPPED = dt.date(2026, 12, 27)      # 2026-12-26 사용자 "불필요한 api사용이 있으면 정리" — 아홉 편이 4~42회. 3D 이야기로 바꿨다
REFILLABLE = ("nt_shorts", "nt_longform", "wb_gunghap", "wb_lf27", "insta_sci", "insta_teardown")
# ★10/28 Nine Tails 쉬기 — 10/27 판정 '가망 없음'(34편 중 1만 0편 · 편당 중앙값 74회). 쇼츠·롱폼 루틴 2개를 껐다.
#   이 값이 있으면 두 줄기는 '꺼짐'이다 → 재고 경고(RUNWAY)도 채우기 루틴도 건드리지 않는다.
# ★11/01 재개는 새 줄기 nt_story(3D 실화·what-if 쇼츠, 월·수·금 22:00 — gumiho/tales/story_catalog.json)로 한다.
#   옛 쇼츠·롱폼 루틴은 꺼진 그대로 — 이 값은 그 둘의 끝 사유다(비우면 옛 줄기가 다시 '시험·목록'으로 보인다).
NT_PAUSED = "10/27 판정 '가망 없음' → 옛 쇼츠·롱폼 루틴은 꺼진 그대로 · 11/4부터 3D 실화·what-if 쇼츠(nt_story)가 이어받음"
# ★10/30 띠 궁합표 접기 — 판정(첫 24시간 중앙값 2,757 · 다른 표의 24% < 50%)대로 트리거를 껐다. 목록(6묶음)은 남아 있다.
#   값이 있으면 '꺼짐' → 재고 경고·채우기 루틴이 안 건드린다. 다시 열 때 "" + 트리거(trig_015YjTm…) 켜기.
GUNGHAP_STOPPED = "10/30 판정 '접는다'(다른 표의 24%) → 트리거 꺼짐"
# ★12/17 접은 채널 — 12/6 워크플로 정리 PR 이 이 채널들의 루틴(워크플로)을 다 지웠는데, 여기는 줄기를 그대로 읽어
#   '바닥났다' 경고 6개(nt_story · insta_*)가 날마다 맥박(RUNWAY 신호 → 맥박 API 입력)에 섞였다(12/17 사용자 "불필요한거 정리").
#   값이 있으면 그 채널 줄기는 전부 '꺼짐'(끝 사유 = 이 값) → 재고 경고·맥박 신호·채우기 봇이 안 건드린다.
#   코드·목록은 다시 살릴 때 쓰려고 남겼다 → 다시 열려면 여기서 지우고 워크플로를 되살린다(knowledge/06).
CHANNEL_STOPPED = {
    "Nine Tails": "12/6 워크플로 정리로 채널 접음(nt-*·tales 루틴 지움 · knowledge/06)",
    "인스타": "12/6 워크플로 정리로 채널 접음(인스타 루틴 지움 · knowledge/06)",
}
WEEKDAY = "월화수목금토일"


def kst_today() -> dt.date:
    return dt.datetime.now(KST).date()


def _mod(name: str):
    return importlib.import_module(name)


def _const(path: str, name: str):
    """모듈을 실행하지 않고 상수만 읽는다(sleep.py 는 렌더러(PIL)를 끌고 와서 — 맥박·루틴 환경엔 없을 수 있다)."""
    tree = ast.parse(open(path, encoding="utf-8").read())
    for node in tree.body:
        if isinstance(node, ast.Assign) and any(isinstance(t, ast.Name) and t.id == name for t in node.targets):
            return ast.literal_eval(node.value)
        if isinstance(node, ast.AnnAssign) and isinstance(node.target, ast.Name) and node.target.id == name and node.value:
            return ast.literal_eval(node.value)
    raise KeyError(name)


def _story_stock(today: dt.date) -> str:
    """미리 만들어 둔 3D 이야기가 어디까지 있나(20:00 칸 · 없으면 봇이 쓴다)."""
    try:
        with open(os.path.join(ROOT, "story3d", "stock.json"), encoding="utf-8") as f:
            on = sorted(x["on"] for x in json.load(f) if isinstance(x, dict) and x.get("on", "") >= today.isoformat())
    except (OSError, ValueError):
        return ""
    return f"20:00 칸은 미리 만들어 둔 편 {len(on)}편({on[0][5:].replace('-', '/')}~{on[-1][5:].replace('-', '/')}) · 그 뒤로는 봇이 쓴다" if on else ""


def _real_row(ch: str, today: dt.date) -> dict:
    """18:00 새 화질 쇼츠 — 미리 만든 편(날짜표)이 끝나면 봇이 써 둔 편이 끝없이 나간다(tools/real_api.py · wb-real-write.yml)."""
    with open(os.path.join(ROOT, "story3d", "real", "plan.json"), encoding="utf-8") as f:
        on = [dt.date.fromisoformat(x["on"]) for x in json.load(f)]
    return _row(ch, "wb_real", "18:00 새 화질 쇼츠(wb-real.yml)", "open",
                note=f"미리 만든 편 {sum(d >= today for d in on)}편({max(on):%m/%d}까지) · 그 뒤로는 봇이 써 둔 편(data/real 의 bot.json)" if max(on) >= today else "봇이 써 둔 편이 나간다(data/real 의 bot.json)")


def _row(ch: str, id_: str, name: str, limit: str, last: dt.date | None = None, left: int | None = None,
         refill: str = "", note: str = "", judge: dt.date | None = None, ended: str = "") -> dict:
    return {"ch": ch, "id": id_, "name": name, "limit": limit, "last": last, "left": left, "refill": refill,
            "note": note, "judge": judge, "ended": ended}


# ── 왕별이 ──────────────────────────────────────────────
def wangbyul(today: dt.date) -> list[dict]:
    th, ag, nm, pu = _mod("theme_card"), _mod("age_card"), _mod("name_card"), _mod("pulli_card")
    nn = _mod("noon_card")
    noon_on = nn.is_on(today)
    gh, nc, ns, lf, wf = _mod("gunghap_card"), _mod("newyear_card"), _mod("newyear_series"), _mod("longform_2027"), _mod("weekly_fortune")
    ch = "왕별이"
    out = [
        _row(ch, "wb_daily", "06:13 매일 운세(routine/fortune → run_pipeline · 월 = 이번 주 운세)", "open",
             refill="없음 — 매일 루틴이 그날 대본을 쓴다",
             note="신년운세 시리즈 날(화·토 · 12/8~ 화·금·토)은 그 편이 자리를 쓴다(newyear_series)"),
        _row(ch, "wb_theme", (f"12:00 출생연도 두 번째 표(격일 · noon_card) + 쉬는 날 출생연도 나이 표(테마 {len(ag.THEMES)}개)" if noon_on else
                                f"12:00 띠 테마 표(격일 · 테마 {len(th.THEMES)}개 순환) + 쉬는 날 출생연도 나이 표(테마 {len(ag.THEMES)}개)"),
             "open", refill="없음 — 코드가 짜고 flow_learn 이 고른다 · 나이 표는 날짜 순환" if noon_on else "없음 — 날짜 순환(theme_card · age_card)",
             note="약하면 스스로 하루 걸러 띠 순위 표로 돌아간다" if noon_on else f"{nn.FROM:%m/%d}부터 띠 테마 자리에 출생연도 두 번째 표(noon_card)" if nn.FROM else ""),
        _row(ch, "wb_name", f"'내 것 찾기' 표(name_card · 하루 한 칸 {len(nm.ROTATION)}일 순환)", "open",
             refill="없음 — 날짜 순환"),
    ]
    stop = _mod("wb_trigger").STOP_FROM                    # ★12/13 표 줄이기 — 멈춘 칸(그날부터 '꺼짐' · 바닥 경고 없음)
    p_stop = stop.get("pulli")
    p_off = bool(p_stop and p_stop <= today)
    out.append(_row(ch, "wb_pulli", f"10:40 풀이형 표(pulli_card · 일진 · 테마 {len(pu.THEMES)}개 순환)",
                    "off" if p_off else "open",
                    ended=f"{p_stop:%m/%d}부터 멈춤(12/13 표 줄이기 · 자리는 새 꼴 시험에)" if p_off else "",
                    refill="없음 — 날짜 순환(되살리기: tools/wb_trigger.py STOP_FROM 에서 지움)",
                    note=(f"{p_stop:%m/%d}부터 멈춤(12/13 표 줄이기) · " if p_stop and not p_off else "")
                    + f"덕담표(blessing_card)는 {pu.BLESS_TO:%m/%d} 로 끝"))
    fl = _mod("flow_card")                                 # ★12/22 끝없이(그전엔 12/19~1/1 2주 시험)
    out.append(_row(ch, "wb_flow", f"10:40 출생연도 복 표(flow_card · 표 {len(fl.pool(fl.base_year(today)))}가지 · 해가 바뀌면 새로 생김)", "open",
                    refill="없음 — 코드가 짜고 flow_learn 이 성적을 보고 고른다",
                    note="다른 표의 0.8배에 못 미치면 스스로 하루 걸러 낸다(12/22 사용자 '영구적으로 돌게')"))
    g_last = gh.last_day()
    out.append(_row(ch, "wb_gunghap", f"띠 궁합표(화·금 18:13 · {len(gh.THEMES)}편 시리즈)",
                    "off" if GUNGHAP_STOPPED else "catalog", g_last,
                    _count(today, g_last, gh.is_post_day), ended=GUNGHAP_STOPPED,
                    refill="pipeline/gunghap_card.py THEMES 끝에 새 묶음 + from(같은 표 다시 안 올린다)"))
    n_last = nc.last_day()
    out.append(_row(ch, "wb_newyear_card", f"2027 신년운세 1차 묶음(월·목 · {len(nc.EPISODES)}편)", "catalog", n_last,
                    _count(today, n_last, nc.is_post_day), ended="06:13 신년운세 시리즈(newyear_series)가 이어받음"))
    sched = ns.schedule((ns.last_day() or today) + dt.timedelta(days=1)) if ns.SERIES_FROM else []
    out.append(_row(ch, "wb_newyear_series", f"06:13 2027 신년운세 시리즈(화·토 → 12/8~ 화·금·토 · {len(ns.EPISODES)}편)",
                    "off" if (not ns.SERIES_FROM or (ns.SERIES_UNTIL and ns.SERIES_UNTIL < today)) else "catalog",
                    ns.last_day(), sum(d >= today for d, _ in sched),
                    ended=(f"{ns.SERIES_UNTIL:%m/%d} 로 접음(newyear-slot 판정 0.57배) · 06:13 은 매일 운세로"
                           if ns.SERIES_UNTIL and ns.SERIES_UNTIL < today else ""),
                    refill="pipeline/newyear_series.py EPISODES 끝에 새 편(같은 꼴 연달아 X) — 바닥나면 06:13 은 매일 운세로",
                    note="판정 pulse_experiments 'newyear-slot'"))
    eps = [dt.date.fromisoformat(e["publish"]) for e in lf.EPISODES]
    out.append(_row(ch, "wb_lf27", f"롱폼 '2027 정미년 깊이 보기'(월·수·금 20:00 · {len(eps)}편 — E17~ 이어 붙이기)", "off" if today >= LF27_STOPPED else "catalog", lf.last_day(),
                    sum(d >= today for d in eps), ended=f"{LF27_STOPPED:%m/%d}부터 접음(3D 이야기로 바꿈 · 워크플로도 지움)" if today >= LF27_STOPPED else "",
                    refill="pipeline/longform_2027_more.json 에 이어 가는 편(E17~ · from · 월·수·금) → catalog --write",
                    note="이어 가는 편이 없으면 끝난 뒤 왕별이 롱폼 0편(주간 롱폼은 11/02 부터 꺼짐)"))
    out.append(_row(ch, "wb_story", "12:50 · 20:00 3D 이야기 롱폼(하루 두 편 · wb-story.yml · 달 크레딧만큼 · 꼴 열 가지를 돌려 쓴다)", "open",
                    refill="없음 — 봇이 주제를 찾아 새로 쓴다(tools/story_api.py · 꼴은 story3d/shapes.py) · 준비된 편을 먼저 내려면 story3d/stock.json",
                    note=_story_stock(today)))
    out.append(_real_row(ch, today))
    wi = _mod("wisdom_card")
    w_stop = stop.get("wisdom")
    w_off = bool(w_stop and w_stop <= today)
    out.append(_row(ch, "wb_wisdom", f"17:40 말년 지혜 표 2주 시험(wisdom_card · {len(wi.TRIAL)}편 + 특별한 날 "
                    f"{len(wi.EPISODES) - len(wi.TRIAL)}편 · 운세 표에 더해)",
                    "off" if w_off else "trial", wi.last_day(), _count(today, wi.last_day(), wi.is_post_day),
                    judge=None if w_off else wi.JUDGE,
                    ended=f"{w_stop:%m/%d}부터 멈춤(12/13 표 줄이기)" if w_off else "",
                    note=f"{w_stop:%m/%d}부터 멈춤(12/13 표 줄이기)" if w_stop and not w_off else "",
                    refill="pipeline/wisdom_card.py EPISODES 끝에 date 를 단 편 — 판정(pulse_experiments 'wisdom-trial')이 '계속'일 때만"))
    w_last = wf.last_day()
    out.append(_row(ch, "wb_weekly_lf", "주간 띠별 운세 롱폼(일 08:00)", "end" if w_last else "open", w_last,
                    int(bool(w_last and w_last >= today)) if w_last else None,
                    ended="11/02 부터 '2027 정미년 깊이 보기'(longform_2027)가 대신" if w_last else "",
                    refill="다시 켜기 = pipeline/weekly_fortune.py STOP_FROM 을 None"))
    return out


def _count(today: dt.date, last: dt.date | None, is_day) -> int:
    """today~last 중 그 줄기 편성일 수(모듈의 is_post_day 그대로)."""
    if not last or last < today:
        return 0
    return sum(1 for k in range((last - today).days + 1) if is_day(today + dt.timedelta(days=k)))


# ── Nine Tails ──────────────────────────────────────────
def nine_tails(today: dt.date) -> list[dict]:
    R, T = _mod("rules"), _mod("tales")
    ch = "Nine Tails"
    sc = R.shorts()
    lasts = R.last_publish(sc)
    pub = [R.publish_date(e, sc) for f in R.NEW_FORMATS for e in sc.get(f) or []]
    judge = dt.date.fromisoformat(sc["judge"]) if sc.get("judge") else None
    detail = " · ".join(f"{f} {d:%m/%d}" for f, d in lasts.items() if d)
    out = [_row(ch, "nt_shorts", "영어 쇼츠(survival 매일 · compare/liminal 격일 — shorts_catalog)",
                "off" if NT_PAUSED else "trial",
                max((d for d in lasts.values() if d), default=None), sum(d >= today for d in pub), judge=judge,
                ended=NT_PAUSED,
                refill="gumiho/tales/shorts_catalog.json 형식별 목록 끝에 + from(A 매일 · B compare/liminal 번갈아) — "
                       "판정이 '계속'일 때만 머지",
                note=f"마지막 공개 {detail} · 쓰는 날은 하루 전")]
    cat = T.load(T.CATALOG)
    dated = [dt.date.fromisoformat(e["date"]) for e in cat["tales"] if e.get("date") and not e.get("retired")]
    backlog = cat.get("backlog") or []
    out.append(_row(ch, "nt_longform", "해설 롱폼(주 1편 일 14:00 UTC — catalog.json tales)",
                    "off" if NT_PAUSED else "catalog", T.last_date(),
                    sum(d >= today for d in dated), ended=NT_PAUSED,
                    refill="gumiho/tales/catalog.json tales 끝에 편 + from(일요일은 코드가 정한다 · facts 마다 evidence)",
                    note=f"backlog 제목 {len(backlog)}개(제목만 — 사실·출처를 채워야 편성된다)" if backlog else ""))
    S = _mod("story")
    s_last = S.last_date()
    out.append(_row(ch, "nt_story", "3D 실화·what-if 쇼츠(월·수·금 22:00 KST 예약 공개 — story_catalog)", "catalog", s_last,
                    S.left(today), judge=dt.date(2026, 12, 2),
                    refill="gumiho/tales/story_catalog.json episodes 끝에 편 + from(월·수·금 · 사실마다 연 출처 · 마네킹) — "
                           "python gumiho/tales/story.py check",
                    note="판정 pulse_experiments 'nt-relaunch-3d'(12/02) · 렌더는 공개 당일 01:00/03:30/10:00 KST(nt-story.yml)"))
    out.append(_row(ch, "nt_trend", "매일 트렌드 편(화·목·토·일 21:30 KST — Claude API 가 그날 쓴다 · data/nt-trend)", "open",
                    refill="없음 — nt-trend-api.yml(trend_api.py)이 매일 한 편(빈 자리가 없거나 맞는 게 없으면 skip)",
                    note="끄기: 레포 변수 NT_TREND=0 · 판정은 nt-relaunch-3d 에서 카탈로그 편과 비교"))
    enabled = _const(os.path.join(ROOT, "gumiho", "tales", "sleep.py"), "ENABLED")
    out.append(_row(ch, "nt_sleep", "수면판 Sleep Edition(지난 편을 다시 지은 1시간)", "open" if enabled else "off",
                    ended="" if enabled else "10/09 설화 금지로 꺼짐(sleep.ENABLED) — 켜려면 설화 아닌 편으로 spec 을 새로",
                    refill="gumiho/tales/sleep/*.json spec + sleep.py ENABLED = True"))
    return out


# ── 인스타 ──────────────────────────────────────────────
def instagram(today: dt.date) -> list[dict]:
    P = _mod("pick_plan")
    return [_row("인스타", r["id"], r["name"], r["limit"], r.get("last"), r.get("left"), r.get("refill", ""),
                 r.get("note", ""), r.get("judge")) for r in P.runway(today)]


SOURCES = (("왕별이", wangbyul), ("Nine Tails", nine_tails), ("인스타", instagram))


def collect(today: dt.date, stopped: dict | None = None) -> list[dict]:
    """줄기 전부 + days_left(끝없음·꺼짐은 None · 그 밖은 마지막 날까지 남은 날, 지났으면 0).
    한 모듈이 깨져도 나머지는 낸다(그 줄기는 limit 'error').
    stopped = 접은 채널 {채널: 사유}(기본 CHANNEL_STOPPED) — 그 채널 줄기는 '꺼짐'·끝 사유. {} 면 접기 전처럼 본다(테스트·다시 열 때)."""
    stopped = CHANNEL_STOPPED if stopped is None else stopped
    rows = []
    for ch, fn in SOURCES:
        try:
            rows += fn(today)
        except Exception as e:  # noqa: BLE001 — 맥박이 이것 때문에 멈추면 안 된다
            rows.append(_row(ch, f"{ch}_error", f"{ch} 편성 읽기", "error", note=f"{type(e).__name__}: {e}"[:200]))
    for r in rows:
        r["today"] = today
        r["stopped"] = stopped.get(r["ch"], "")
        if r["stopped"]:
            r["limit"], r["ended"] = "off", r["stopped"]
        r["refillable"] = r["id"] in REFILLABLE
        r["refill_doc"] = f"{REFILL_DOC}#{r['id']}" if r["refillable"] else None
        if r["limit"] in ("open", "off", "error"):
            r["days_left"] = None
        else:
            r["days_left"] = max(0, (r["last"] - today).days) if r["last"] else 0
    return rows


def low(rows: list[dict], warn: int = WARN_DAYS) -> list[dict]:
    """warn 일 안에 바닥나는 줄기 — 목록·끝 날짜·시험 중 일부러 끝낸 것(ended)이 아닌 것."""
    return [r for r in rows if r["days_left"] is not None and r["days_left"] < warn and not r["ended"]]


def _d(d: dt.date | None) -> str:
    return f"{d:%m/%d}({WEEKDAY[d.weekday()]})" if d else "—"


def line(r: dict) -> str:
    """한 줄 요약(맥박 신호 문구에도 쓴다)."""
    if r["limit"] == "open":
        return f"{r['name']} — 끝없음"
    if r["limit"] == "off":
        return f"{r['name']} — 꺼짐"
    if r["limit"] == "error":
        return f"{r['name']} — 확인 실패: {r['note']}"
    s = f"{r['name']} — {LIMITS[r['limit']]} · 마지막 {_d(r['last'])}"
    if not r["last"]:
        s += " · 쓸 항목 없음"
    elif r["days_left"]:
        s += f" · {r['days_left']}일 남음"
    else:
        s += " · 오늘이 마지막" if r["last"] == r.get("today") else " · 끝남"
    if r["left"] is not None:
        s += f" · {r['left']}편 남음"
    if r.get("judge"):
        s += f" · 판정 {_d(r['judge'])}"
    return s


def text(rows: list[dict], today: dt.date, warn: int = WARN_DAYS) -> str:
    lows = {r["id"] for r in low(rows, warn)}
    o = [f"📦 콘텐츠 재고(runway) — {today.isoformat()}({WEEKDAY[today.weekday()]}) KST 기준 · 경고 {warn}일 안", ""]
    for ch in CHANNELS:
        mine = [x for x in rows if x["ch"] == ch]
        if mine and all(x.get("stopped") for x in mine):
            o += [f"[{ch}] – 접은 채널: {mine[0]['stopped']} · 줄기 {len(mine)}개 꺼짐(코드·목록은 남김)", ""]
            continue
        o.append(f"[{ch}]")
        for r in mine:
            mark = "⚠️" if r["id"] in lows else "✓" if r["limit"] == "open" else "–" if (r["ended"] or r["limit"] == "off") else "·"
            o.append(f"  {mark} {line(r)}")
            if r["ended"]:
                o.append(f"       끝(대체): {r['ended']}")
            elif r["limit"] not in ("open",) and r["refill"]:
                o.append(f"       채우기: {r['refill']}" + (f" → {r['refill_doc']}" if r["refill_doc"] else ""))
            if r["note"] and r["limit"] != "error":
                o.append(f"       참고: {r['note']}")
        o.append("")
    lw = low(rows, warn)
    if lw:
        o.append(f"⚠️ {warn}일 안에 바닥나는 줄기 {len(lw)}개: " + " · ".join(f"{r['id']}({r['days_left']}일)" for r in lw))
    else:
        o.append(f"✅ {warn}일 안에 바닥나는 줄기 없음")
    return "\n".join(o)


def as_json(rows: list[dict], today: dt.date, warn: int = WARN_DAYS) -> dict:
    def j(r):
        return {k: (v.isoformat() if isinstance(v, dt.date) else v) for k, v in r.items() if k != "today"}
    return {"date": today.isoformat(), "warn": warn, "streams": [j(r) for r in rows], "low": [r["id"] for r in low(rows, warn)]}


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description="콘텐츠 재고(runway) — 줄기마다 마지막 날·남은 날·채우는 곳")
    ap.add_argument("--date", help="기준 날짜 YYYY-MM-DD(기본: 오늘 KST)")
    ap.add_argument("--warn", type=int, default=WARN_DAYS, help=f"이 날 수 안에 바닥나면 경고(기본 {WARN_DAYS})")
    ap.add_argument("--json", action="store_true", help="JSON 으로")
    a = ap.parse_args(argv)
    today = dt.date.fromisoformat(a.date) if a.date else kst_today()
    rows = collect(today)
    if a.json:
        print(json.dumps(as_json(rows, today, a.warn), ensure_ascii=False, indent=1))
    else:
        print(text(rows, today, a.warn))
    return 0


if __name__ == "__main__":
    sys.exit(main())
