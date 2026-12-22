#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""표 쇼츠 기계 검사(upload_gate) 테스트 — 앞으로 나갈 표는 거짓으로 막지 않고, 일부러 넣은 고장은 잡는가.

    python pipeline/test_upload_gate.py
"""
from __future__ import annotations

import copy
import datetime as dt
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
os.environ.setdefault("SHORTS_PAUSED_TOPICS", "")

import fortune_card  # noqa: E402
import theme_card  # noqa: E402
import upload_gate as G  # noqa: E402

fails = 0


def ck(name, cond, detail=""):
    global fails
    print(("✅ " if cond else "❌ ") + name + ("" if cond else f"  {detail}"))
    fails += 0 if cond else 1


D = dt.date

print("── 앞으로 60일 — 나갈 표는 하나도 막지 않는다(거짓 막힘 없음)")
blocked = []
for i in range(60):
    d = D(2026, 12, 14) + dt.timedelta(days=i)
    for k, sp in G.day_specs(d).items():
        ps = G.problems(sp, sp)
        if ps:
            blocked.append((d.isoformat(), k, ps[:2]))
ck("12/14~2/11 표 전부(06:00·12:00 테마/나이·내 것 찾기 다섯 칸·풀이형 12/15까지) 통과", not blocked, blocked[:4])
sp = G.day_specs(D(2026, 12, 17))
_fc0 = sorted(sp["fortune"]["scenes"][0]["rows"], key=lambda r: r["rank"])[0]["animal"]
ck("미리 보기에 읽어 주기·도장·끝인사가 붙은 꼴로 본다(실제 렌더 직전과 같게 · 12/14~ 말투 대본)",
   sp["fortune"].get("_intro") and sp["fortune"].get("_outro") and f"{_fc0}띠" in sp["fortune"]["scenes"][0]["narration"]
   and "순위입니다" not in sp["fortune"]["scenes"][0]["narration"], sp["fortune"]["scenes"][0]["narration"])
ck("풀이형은 12/16부터 미리 보기에서 빠진다(표 줄이기)", "pulli" in G.day_specs(D(2026, 12, 15))
   and "pulli" not in G.day_specs(D(2026, 12, 16)))


def broken(base, fn):
    s = copy.deepcopy(base)
    fn(s)
    return G.problems(s, s)


fc, th17 = sp["fortune"], sp["theme"]
age = next(v for k, v in G.day_specs(D(2026, 12, 16)).items() if v["scenes"][0].get("type") == "agetable")
grid = sp["name_surname"]

print("── ① 금지어")
ck("겁주기·투자 말(theme_card.BANNED '대박')", any("대박" in p for p in broken(fc, lambda s: s["scenes"][0]["rows"][0].update(line="대박 터져요"))))
ck("영어 등급(S급)", any("영어 등급" in p for p in broken(fc, lambda s: s["scenes"][0].update(title="오늘 S급 띠"))))
ck("한자 날짜(辛酉日)", any("한자 날짜" in p for p in broken(fc, lambda s: s["scenes"][0].update(basis="오늘은 辛酉日"))))
ck("명리 용어(편관)·종교(하나님)·게임 말투(레전드)", all(
    any(w in p for p in broken(fc, lambda s, w=w: s["scenes"][0].update(narration=f"오늘은 {w} 기운"))) for w in ("편관", "하나님", "레전드")))
ck("끝인사·도장 글자도 본다", any("대박" in p for p in broken(fc, lambda s: s["_outro"].update(line1="내일은 대박"))))
ck("그림 묘사(영어 프롬프트)·뜻이 둘인 말(상관없이·인성 좋은)은 안 본다",
   not broken(fc, lambda s: s["scenes"][0].update(bg_prompt="S grade 大吉日 dramatic", narration="상관없이 인성 좋은 하루예요.")))

print("── ② 숫자")
ck("같은 나이 도배(64세 스무 칸)", any("도배" in p or "연달아" in p for p in broken(age, lambda s: [c.update(age="64세") for c in s["scenes"][0]["cells"]])))
ck("나이가 40~110세 밖", any("나이가 이상" in p for p in broken(age, lambda s: s["scenes"][0]["cells"][0].update(age="7세"))))
ck("이미 지난 나이(50년생 60세 — 2026년엔 이미 76세)", any("이미 지난" in p for p in broken(age, lambda s: s["scenes"][0]["cells"][0].update(age="60세"))))
ck("순위 건너뜀", any("차례로" in p for p in broken(fc, lambda s: s["scenes"][0]["rows"][4].update(rank=7))))
ck("띠 겹침", any("겹치" in p for p in broken(fc, lambda s: s["scenes"][0]["rows"][1].update(animal=s["scenes"][0]["rows"][0]["animal"]))))
ck("출생연도 틀림", any("출생연도" in p for p in broken(fc, lambda s: s["scenes"][0]["rows"][0].update(years=[1950, 1962]))))
ck("점수가 아래로 갈수록 올라감", any("점수" in p for p in broken(fc, lambda s: s["scenes"][0]["rows"][5].update(score=120))))
ck("칸 순위 빠짐(성씨 표)", any("빠짐없이" in p for p in broken(grid, lambda s: s["scenes"][0]["cells"][0].update(small="99위"))))

print("── ③ 말 맞음")
# (12/14~ 목소리는 talk.py 말투 — 'N위 ○○' 꼴은 짧게 읽기로 돌아갈 때만 나온다. 그 꼴을 직접 넣어 본다)
ck("목소리 '1위 ○○띠' ≠ 표", any("목소리" in p for p in broken(fc, lambda s: s["scenes"][0].update(
    narration=f"오늘 띠별 운세예요. 1위 {sorted(s['scenes'][0]['rows'], key=lambda r: r['rank'])[11]['animal']}띠."))))
ck("목소리 '1위 ○씨' ≠ 표(내 것 찾기)", any("목소리" in p for p in broken(grid, lambda s: s["scenes"][0].update(
    narration="성씨 순위예요. 1위 " + [c["big"] for c in s["scenes"][0]["cells"] if c["small"] == "2위"][0] + "."))))
ck("목소리 '일등은 ○○띠'(말투) ≠ 표", any("표에선" in p for p in broken(fc, lambda s: s["scenes"][0].update(
    narration=f"오늘 일등은 {sorted(s['scenes'][0]['rows'], key=lambda r: r['rank'])[6]['animal']}띠예요."))))
ck("목소리 AI 말투(번역투)", any("AI 말투" in p for p in broken(fc, lambda s: s["scenes"][0].update(
    narration="오늘 운세에 대해 알려 드려요."))))
ck("목소리 '60년생은 ○세' ≠ 표", any("목소리" in p for p in broken(age, lambda s: s["scenes"][0].update(narration="60년생은 101세예요."))))
ck("화면 날짜 ≠ 이 편 날짜", any("화면 날짜" in p for p in broken(fc, lambda s: s["scenes"][0].update(pill="12월 18일 금요일"))))
ck("도장 날짜 ≠ 이 편 날짜(늦게 돈 실행)", any("도장 날짜" in p for p in broken(fc, lambda s: s["_intro"].update(date="2026-12-18"))))
old = sorted(fortune_card.ANIMALS, key=lambda a: fortune_card._h("2026-12-17|home", "order", a))   # 12/13 전 해시 순서


def as_old(s):
    rows = s["scenes"][0]["rows"]
    for r, a in zip(rows, old):
        r.update(animal=a, years=fortune_card.years_of(a))


ck("★같은 날 06:00 표와 엇갈림(12/17 옛 순서: 06:00 12위 양띠가 '집안이 편한 띠' 1위)",
   any("06:00 표" in p and "양띠" in p for p in broken(th17, as_old)), broken(th17, as_old))
ck("06:00 표 자신·내 것 찾기·나이 표는 같은 날 비교를 안 한다(기준이거나 띠가 아님)",
   not G.same_day_problems(fc, fc) and not G.same_day_problems(grid, grid) and not G.same_day_problems(age, age))

print("── 테마 표 고침(theme_card.agree)")
bad, n = [], 0
for i in range(400):
    d = D(2026, 12, 14) + dt.timedelta(days=i)
    if not theme_card.is_post_day(d):
        continue
    sc = theme_card.rank_storyboard(d)["scenes"][0]      # 12/31부터 이 날은 출생연도 편(noon_card)이지만 성적이 약하면 이 표로 돌아간다
    n += 1
    m, t = theme_card.morning_order(d), [r["animal"] for r in sc["rows"]]
    if set(t[:3]) & set(m[-3:]) or set(t[8:]) & set(m[:3]) or sorted(t) != sorted(fortune_card.ANIMALS):
        bad.append(d)
ck(f"400일 테마 표 {n}편: 06:00 끝 3띠는 테마 1~3위 X · 06:00 1~3위는 테마 9~12위 X · 12띠 그대로", n > 150 and not bad, bad[:3])
o = theme_card.agree(old, D(2026, 12, 17))
ck("걸린 띠만 바꾼다(나머지 자리는 옛 순서 그대로)", sum(a != b for a, b in zip(o, old)) <= 6 and sorted(o) == sorted(old))
ck("06:00 표 순서 = 실제 06:00 스토리보드 순서(fortune_card.build_rows)",
   theme_card.morning_order(D(2026, 12, 17)) == [r["animal"] for r in fc["scenes"][0]["rows"]])

print("── ④ 길이")
ck("8초 미만이면 막는다(목소리 빠짐)", "짧다" in (G.length_problem(fc, fc, 6.5) or ""))
ck("22초 넘으면 막는다(사용자 '15~20초')", "넘는다" in (G.length_problem(fc, fc, 23.0) or ""))
ck("짧게 읽기 어림(12.6~15.3초)은 통과", G.length_problem(fc, fc, 12.6) is None and G.length_problem(fc, fc, 15.3) is None)
pu = G.day_specs(D(2026, 12, 15))["pulli"]
ck("풀이형은 30초까지(원래 24초 안팎 · 12/15까지만)", G.length_problem(pu, pu, 24.5) is None and G.length_problem(pu, pu, 31) is not None)
ck("길이를 못 재면(None) 길이는 건너뛴다", G.length_problem(fc, fc, None) is None)

print("── 표 쇼츠만")
news = {"topic": "news", "date": "2026-12-17", "scenes": [{"type": "card", "title": "대박 S급", "rows": []}]}
wis = {"topic": "wisdom", "date": "2026-12-22", "scenes": [{"type": "wisdom", "title": "대박"}]}
ck("운세 표가 아니면(소식·말년 지혜) 안 본다", not G.applies(news, news) and not G.problems(news, news)
   and not G.problems(wis, wis) and G.length_problem(wis, wis, 60) is None)

print("── run_pipeline 에 끼운 자리")
import run_pipeline as RP  # noqa: E402

src = open(os.path.join(HERE, "run_pipeline.py"), encoding="utf-8").read()
body = src[src.index("def process(sb_path"):]
ck("렌더 뒤 · 업로드(build_meta) 전에 검사", body.index('gate = gate_check(sb, spec, res["video"])')
   < body.index("if args.no_upload:\n        return res") < body.index("meta = build_meta("))
ck("걸리면 올리지 않고 실패(::error · res error) · --no-upload 면 알리기만",
   'res["error"] = "gate: "' in body and "::error title=기계 검사에 걸려 안 올림" in body
   and "if not args.no_upload:" in body and "::warning title=기계 검사(업로드 안 하는 실행이라 알리기만)" in body)
_orig = G.problems
G.problems = lambda sb, spec: 1 / 0
try:
    got = RP.gate_check(fc, fc, None)
finally:
    G.problems = _orig
ck("검사가 깨지면 막지 않는다(경고만 · [])", got == [])
ck("gate_check: 고장 난 표는 이유를 돌려준다", RP.gate_check(*([copy.deepcopy(fc)] * 2), None) == []
   and RP.gate_check(*(lambda s: (s, s))(copy.deepcopy(age) | {"scenes": [dict(age["scenes"][0], cells=[
       dict(c, age="64세") for c in age["scenes"][0]["cells"]])]}), None))

print("── 표 줄이기 날짜(맥박 앞뒤 비교 = 트리거 멈춤)")
import json  # noqa: E402
import table_cut  # noqa: E402

sys.path.append(os.path.join(os.path.dirname(HERE), "tools"))
import wb_trigger  # noqa: E402

ck("table_cut.CUT_FROM = wb_trigger.STOP_FROM(풀이형·말년 지혜) = 12/16",
   table_cut.CUT_FROM == wb_trigger.STOP_FROM["pulli"] == wb_trigger.STOP_FROM["wisdom"] == D(2026, 12, 16))
ck("앞뒤 비교: 12/15 off · 12/16 on · 비교 밖 None",
   table_cut.arm(D(2026, 12, 15)) == "off" and table_cut.arm(D(2026, 12, 16)) == "on"
   and table_cut.arm(D(2026, 11, 30)) is None and table_cut.arm(D(2026, 12, 30)) is None)
_ex = {e["id"]: e for e in json.load(open(os.path.join(os.path.dirname(HERE), "tools", "pulse_experiments.json"),
                                          encoding="utf-8"))["experiments"]}
ck("실험 table-cut 등록(판정 12/31 · arms cut · 풀이형은 비교에서 뺌) · wisdom-trial 은 멈춤으로 닫음",
   _ex["table-cut"]["judge"] == "2026-12-31" and _ex["table-cut"]["arms"] == "cut"
   and "pulli" not in _ex["table-cut"]["formats"] and _ex["wisdom-trial"]["status"] == "stopped")

print(f"\n{'❌ 실패 ' + str(fails) + '개' if fails else '✅ 전부 통과'}")
sys.exit(1 if fails else 0)
