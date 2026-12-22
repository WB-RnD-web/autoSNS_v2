#!/usr/bin/env python3
"""'앞으로 3년 ○○ 들어오는 출생연도' 표(flow_card · 10:40 · 1/2부터 코드가 끝없이 짠다) 회귀 테스트.

    python pipeline/test_flow_card.py
"""
from __future__ import annotations

import datetime as dt
import json
import os
import re
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(ROOT, "tools"))
os.environ.setdefault("SHORTS_PAUSED_TOPICS", "")
import age_card as A          # noqa: E402
import flow_card as F         # noqa: E402
import motion_short as M      # noqa: E402
import upload_gate as G       # noqa: E402

FAIL = 0


def ck(name, cond, detail=""):
    global FAIL
    if cond:
        print(f"  ✓ {name}")
    else:
        FAIL += 1
        print(f"  ✗ {name}  {detail}")


DAYS = [F.START + dt.timedelta(days=k) for k in range(len(F.EPISODES))]
SBS = [F.storyboard(d) for d in DAYS]

print("── 편성")
ck("14편 · 12/19 부터 1/1 까지", len(F.EPISODES) == 14 and DAYS[-1] == dt.date(2027, 1, 1) and F.AUTO_FROM == dt.date(2027, 1, 2), str(DAYS[-1]))
ck("편 id 가 겹치지 않는다", len({e["id"] for e in F.EPISODES}) == len(F.EPISODES))
ck("시작 전날은 편이 없고, 손으로 쓴 편이 끝난 뒤에도 끝없이 있다",
   F.episode_for(F.START - dt.timedelta(days=1)) is None and all(F.is_post_day(F.AUTO_FROM + dt.timedelta(days=k)) for k in (0, 1, 400, 5000)))
exps = json.load(open(os.path.join(ROOT, "tools", "pulse_experiments.json"), encoding="utf-8"))["experiments"]
fe = next((e for e in exps if e["id"] == "flow-trial"), None)
ck("맥박 실험 'flow-trial' 은 닫혔다(12/22 사용자 '영구적으로 돌게') — 판정 봇이 1/4 에 다시 건드리지 않는다",
   fe is not None and fe["status"] == "stopped" and "영구적으로" in fe["stopped"], str(fe and fe["status"]))

print("── 제목(날짜 없이 · 물음 · 출생연도)")
titles = [sb["platforms"]["youtube"]["title"] for sb in SBS]
ck("제목이 모두 다르다", len(set(titles)) == len(titles))
ck("제목에 날짜가 없다", not any(re.search(r"\d+월\s*\d+일", t) for t in titles), str(titles))
ck("제목이 100자 안", all(len(t) <= 100 for t in titles), str(max(len(t) for t in titles)))
fmts = json.load(open(os.path.join(ROOT, "tools", "pulse_formats.json"), encoding="utf-8"))["channels"]["wb"]["rules"]
rule = next(r for r in fmts if r["key"] == "flow")
keys = [r["key"] for r in fmts]
ck("맥박 규칙 flow 가 나이 표(age) 앞에 있다", keys.index("flow") < keys.index("age"))
ck("모든 제목이 맥박 규칙 flow 에 걸린다", all(re.search(rule["title_re"], t) for t in titles))
for r in fmts[:keys.index("flow")]:
    if r.get("dur") == "long":
        continue
    hit = [t for t in titles if (r.get("title_re") and re.search(r["title_re"], t))
           or (r.get("title_prefix") and t.startswith(r["title_prefix"]))]
    ck(f"앞 규칙 '{r['key']}' 이 이 제목을 먼저 가로채지 않는다", not hit, str(hit[:1]))
other = ["출생연도로 보는 재물이 쌓이는 나이 | 50~85년생 전부 · 12월 16일 #shorts", "오늘 띠별 운세 1위~12위 | 12월 17일 목요일 · 45~96년생 전부 #shorts"]
ck("나이 표 · 매일 운세 제목은 flow 에 안 걸린다", not any(re.search(rule["title_re"], t) for t in other))
ck("제목이 물음으로 끝난다", all(t.split(" | ")[1].replace(" #shorts", "") in
   ("내 생년도 있나요?", "나는 어느 쪽?", "큰돈일까 차곡차곡일까?") for t in titles), str(titles))

print("── 계산(지어내지 않는다 — age_card 엔진 그대로)")
TH = {t["id"]: t for t in A.THEMES}
for ep in F.EPISODES:
    rs = F.rows(ep)
    born = {r["born"] for r in rs}
    if ep["kind"] in ("window", "count"):
        need = 1 if ep["kind"] == "window" else ep["at_least"]
        want = {b for b in F.YEARS
                if sum(any(A.fits(TH[i], b, y) for i in ep["ids"]) for y in range(ep["win"][0], ep["win"][1] + 1)) >= need}
    else:
        ids = list(ep["a"][0]) + list(ep["b"][0])
        want = {b for b in F.YEARS if any(A.fits(TH[i], b, y) for i in ids for y in range(ep["win"][0], ep["win"][1] + 1))}
    ck(f"{ep['id']}: 칸 = 계산이 맞는 출생연도 전부({len(rs)}개)", born == want, str(sorted(born ^ want)))
    ck(f"{ep['id']}: 칸이 12~34개(한 장에 읽힌다)", 12 <= len(rs) <= 34, str(len(rs)))
    vals = [r["value"] for r in rs]
    ck(f"{ep['id']}: 값이 한 가지로 도배되지 않는다", len(set(vals)) >= 2, str(set(vals)))
    ck(f"{ep['id']}: 오름차순", [r["born"] for r in rs] == sorted(born))
ck("3년 창 값 꼴: '2027년' · '27, 29년' · '3년 내내'",
   all(re.fullmatch(r"20\d\d년|\d\d(, \d\d)+년|3년 내내", r["value"])
       for ep in F.EPISODES if ep["kind"] == "window" for r in F.rows(ep)))
ck("64년생 재물(3년)은 3년 내내 — 손 계산과 같다(갑진생: 27 정미 정재 · 28 무신 편재 · 29 기유 정재)",
   next(r["value"] for r in F.rows(F.EPISODES[0]) if r["born"] == 1964) == "3년 내내")

print("── 화면 · 목소리 · 기계 검사")
for sb in SBS:
    sc = sb["scenes"][0]
    ps = G.problems(sb, sb)
    ck(f"{sb['date']} {sb['theme']}: 기계 검사 통과", not ps, " / ".join(ps))
    ck(f"{sb['date']}: 길이 9초면 검사 통과 · 5초면 막힘",
       G.length_problem(sb, sb, 9.4) is None and G.length_problem(sb, sb, 5.0) is not None)
    n = sc["narration"]
    ck(f"{sb['date']}: 목소리에 AI 말투 기호 · 번역투 없음", not any(w in n for w in G.VOICE_AI), n)
    ck(f"{sb['date']}: 목소리 6~60자(5초 안팎)", 6 <= len(n) <= 60, f"{len(n)}자")
    for k in ("title", "title2"):
        em = M._bless_em(sc[k])
        ck(f"{sb['date']}: 화면 제목 '{sc[k]}' 이 한 줄(76px · 900px 안)", em * 76 <= 900, f"{em:.1f}em")
    ck(f"{sb['date']}: 두 줄은 24칸까지 · 넘으면 세 줄", sc["cols"] == (2 if len(sc["cells"]) <= 24 else 3))
    lay = M.year_layout(sc)
    ck(f"{sb['date']}: 글자가 크다(출생연도 34px · 값 38px 이상)", lay["fy"] >= 34 and lay["fa"] >= 38, f"{lay['fy']}/{lay['fa']}")
    w_lab = lay["fy"] * M._bless_em("85년생")
    w_val = lay["fa"] * max(M._bless_em(c["age"]) for c in sc["cells"])
    ck(f"{sb['date']}: 한 칸 폭 안에 들어간다", w_lab + 10 + w_val <= lay["cw"] - 30, f"{w_lab + 10 + w_val:.0f} / {lay['cw']:.0f}")
    desc = sb["platforms"]["youtube"]["description"]
    ck(f"{sb['date']}: 설명란에 출생연도마다 근거 줄", sum(1 for ln in desc.splitlines() if ln.startswith("· ")) == len(sc["cells"]))
    ck(f"{sb['date']}: 설명란에 '재미로' 고지", "재미로" in desc)
    scr = " ".join([sc["pill"], sc["title"], sc["title2"], sc["foot"], sc["basis"], n] + [c["age"] for c in sc["cells"]])
    ck(f"{sb['date']}: 화면 · 목소리에 명리 용어 없음", not any(w in scr for w in G.EXTRA_BANNED + ("충", "합")), scr[:80])

sb = json.loads(json.dumps(SBS[0]))
sb["scenes"][0]["cells"].pop(3)
ck("칸 하나가 빠지면 기계 검사가 막는다", any("계산과 다르다" in p for p in G.problems(sb, sb)))
sb = json.loads(json.dumps(SBS[0]))
sb["scenes"][0]["cells"][0]["age"] = "2028년"
ck("값이 틀리면 기계 검사가 막는다", any("계산과 다르다" in p for p in G.problems(sb, sb)))
sb = json.loads(json.dumps(SBS[0]))
sb["scenes"][0]["narration"] += " 86년생도 좋아요."
ck("목소리가 표에 없는 출생연도를 말하면 막는다", any("표에 없는" in p for p in G.problems(sb, sb)))
sb = json.loads(json.dumps(SBS[0]))
sb["scenes"][0]["narration"] = "앞으로 3년 · 재물복이에요."
ck("목소리에 가운뎃점이 들어가면 막는다", any("AI 말투" in p for p in G.problems(sb, sb)))
ck("미리 보기(day_specs)에 그날 출생연도 표가 들어간다", "flow" in G.day_specs(F.START) and "flow" not in G.day_specs(F.START - dt.timedelta(days=1)))

print("── 스스로 짜는 편(1/2~)")
for y0 in range(2027, 2041):
    P, bad = F.pool(y0), []
    for i in P:
        for a in ((0, 1, 2) if y0 in (2027, 2028) else (0,)):
            eid = i[:-1] + str(a)
            ep = F.auto_ep(eid)
            sb = F.storyboard(dt.date(y0, 3, 2), ep, "시험")
            sc, t, n = sb["scenes"][0], sb["platforms"]["youtube"]["title"], ep["say"]
            lay = M.year_layout(sc)
            why = G.problems(sb, sb)
            why += ["제목 길이"] if len(t) > 100 else []
            why += ["맥박 규칙"] if not re.search(rule["title_re"], t) else []
            why += [f"앞 규칙 {r['key']}" for r in fmts[:keys.index("flow")] if r.get("dur") != "long" and r.get("title_re") and re.search(r["title_re"], t)]
            why += ["목소리 길이"] if not 6 <= len(n) <= 60 else []
            why += ["화면 제목 넘침"] if max(M._bless_em(sc[k]) for k in ("title", "title2")) * 76 > 900 else []
            why += ["글자 작음"] if lay["fy"] < 34 or lay["fa"] < 38 else []
            why += ["칸 폭"] if (lay["fy"] * M._bless_em("85년생") + 10 + lay["fa"] * max(M._bless_em(c["age"]) for c in sc["cells"])) > lay["cw"] - 30 else []
            why += ["명리 용어"] if any(w in " ".join([sc["pill"], sc["title"], sc["title2"], n]) for w in G.EXTRA_BANNED + ("충", "합")) else []
            why += ["지난 해"] if any(int(y) < y0 for y in re.findall(r"20\d\d", " ".join([t, n, sc["title"], sc["title2"]] + [c["age"] for c in sc["cells"]]))) else []
            why += ["meta"] if F.meta(sb)["title"] + " #shorts" != t else []
            if why:
                bad.append((eid, why))
    ck(f"첫 해 {y0}: 표 {len(P)}가지가 전부 검사 통과(기계 검사 · 제목 · 목소리 · 글자 크기)", len(P) >= 60 and not bad, str(bad[:3]))
ck("글자 폭 어림이 렌더 쪽과 같다", all(F._em(v) == M._bless_em(v) for v in ("27, 29년", "3년 내내", "차곡차곡", "둘 다", "10년 중 3번")))
ck("첫 해는 10월부터 다음 해", (F.base_year(dt.date(2027, 9, 30)), F.base_year(dt.date(2027, 10, 1))) == (2027, 2028))
seq = [F.plain(F.AUTO_FROM + dt.timedelta(days=k)) for k in range(len(F.pool(2027)))]
ck("순서대로(숫자를 못 읽을 때)도 한 바퀴 안엔 같은 표가 없고 날마다 주제가 바뀐다",
   len(set(seq)) == len(seq) and sum(F.split_id(a)[1] == F.split_id(b)[1] for a, b in zip(seq, seq[1:])) == 0)
try:
    F.auto_ep("w3.lotto.2027.0")
    ck("모르는 편 이름은 막는다", False)
except ValueError:
    ck("모르는 편 이름은 막는다", True)

print("── 렌더 HTML")
sc = dict(SBS[0]["scenes"][0], clip=9.0, start=0.0)
html = M.build_html([sc], 9.0, acc=SBS[0]["accent"], bg=False)
ck("칸이 전부 그려진다", all(f'id="s0-c{k}"' in html for k in range(len(sc["cells"]))) and "apanel" in html)
ck("값 글자가 화면에", all(c["age"] in html for c in sc["cells"]))
ck("한 장 표라 진행자 없음", "yearlist" in open(os.path.join(HERE, "motion_short.py"), encoding="utf-8").read().split("pr_on = ")[1].split("\n")[0])
ck("나이 표 글자 크기는 그대로(36칸 3줄)", (M.age_layout(36, 3)["fy"], M.age_layout(36, 3)["fa"]) == (42, 48), str((M.age_layout(36, 3)["fy"], M.age_layout(36, 3)["fa"])))

print("── 파이프라인 길")
import fortune_card       # noqa: E402
import outro              # noqa: E402
import run_pipeline       # noqa: E402
import shorts_bgm         # noqa: E402
import tier_card          # noqa: E402
import wb_trigger         # noqa: E402
ck("재생목록은 출생연도 3년 복", run_pipeline.playlist_for(F.TOPIC) == (run_pipeline.FLOW_PLAYLIST, run_pipeline.FLOW_PLAYLIST_DESC))
ck("카테고리 24(엔터)", run_pipeline.category_for(F.TOPIC) == "24")
ck("아침 운세 표 · 등급표가 이 편을 건드리지 않는다", not fortune_card.use_card(SBS[0]) and not tier_card.use_ab(SBS[0]))
ck("도장 · 끝인사 · 읽어 주기는 안 붙는다(표 꼴 밖)", not outro.is_table(SBS[0]))
ck("배경음 대상엔 든다(켜는 날이면)", shorts_bgm.is_table(SBS[0]))
m = F.meta(SBS[0])
ck("meta 제목 = 스토리보드 제목", m["title"] + " #shorts" == titles[0] and m["tags"])
ck("트리거 flow → routine/fortune_flow · 10:40", wb_trigger.SPECS["flow"][0] == "routine/fortune_flow" and wb_trigger.SLOT_KST["flow"] == "10:40")
wf = open(os.path.join(ROOT, ".github", "workflows", "wb-triggers.yml"), encoding="utf-8").read()
ck("손으로 돌릴 때 고를 수 있다(workflow options)", re.search(r"options: \[[^\]]*\bflow\b", wf) is not None)
ck("풀이형(같은 10:40)은 계속 멈춰 있다", wb_trigger.STOP_FROM.get("pulli") and wb_trigger.STOP_FROM["pulli"] <= F.START)
now = dt.datetime.combine(F.START, dt.time(1, 23), wb_trigger.KST)
ck("밤 근무 창(32시간)이 그날 10:40 편을 덮는다", ("flow", dt.datetime.combine(F.START, dt.time(10, 40), wb_trigger.KST))
   in wb_trigger.upcoming(now, 32))
with tempfile.TemporaryDirectory() as td:
    p1, p2 = os.path.join(td, "a.json"), os.path.join(td, "b.json")
    rc1 = F.main(["make", "--date", F.START.isoformat(), "--out", p1])
    rc2 = F.main(["make", "--date", (F.START - dt.timedelta(days=1)).isoformat(), "--out", p2])
    ok = rc1 == 0 and os.path.exists(p1) and rc2 == 0 and not os.path.exists(p2)
    ck("편성일엔 make 가 쓰고 그 밖엔 안 쓴다", ok)
    if os.path.exists(p1):
        ck("만든 파일 topic = fortune_flow", json.load(open(p1, encoding="utf-8"))["topic"] == F.TOPIC)

print()
if FAIL:
    print(f"❌ 실패 {FAIL}개")
    sys.exit(1)
print("✅ 전부 통과")
