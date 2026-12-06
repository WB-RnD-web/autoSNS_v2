#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""판정 PR 봇(tools/judge_api.py) 오프라인 테스트 — API·네트워크 없이 가짜 답으로.

    python tools/test_judge_api.py
"""
from __future__ import annotations

import datetime as dt
import json
import os
import re
import shutil
import sys
import tempfile
from types import SimpleNamespace as NS

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import judge_api as J  # noqa: E402

FAIL = 0
D = dt.date


def ck(name, cond, detail=""):
    global FAIL
    if cond:
        print(f"  ✓ {name}")
    else:
        FAIL += 1
        print(f"  ✗ {name}  {detail}")


EXPS = [
    {"id": "demo-ab", "ch": "wb", "title": "데모 시험(pipeline/demo_mod.py · 그날 표 쇼츠)", "start": "2026-11-01", "judge": "2026-11-20",
     "criterion": "(내가 정함) on ÷ off ≥ 1.1 이면 늘 켠다(demo_mod.DEMO_DEFAULT = True PR) · 아니면 그대로", "owner": "pulse",
     "status": "scheduled"},
    {"id": "later", "ch": "wb", "title": "아직", "judge": "2026-12-31", "criterion": "-", "owner": "pulse", "status": "scheduled"},
    {"id": "local-one", "ch": "wb", "title": "크롬 숫자", "judge": "2026-10-01", "criterion": "-", "owner": "local", "status": "running"},
    {"id": "done", "ch": "wb", "title": "끝남", "judge": "2026-10-01", "criterion": "-", "owner": "pulse", "status": "stopped",
     "stopped": "x"},
    {"id": "ongoing", "ch": "wb", "title": "늘", "judge": "ongoing", "criterion": "-", "owner": "pulse", "status": "running"},
    {"id": "older", "ch": "wb", "title": "오래 밀림", "judge": "2026-11-10", "criterion": "-", "owner": "pulse", "status": "running"},
]
MOD = 'DEMO_DEFAULT = False\n\n\ndef arm(d):\n    return DEMO_DEFAULT\n'


def make_root() -> str:
    r = tempfile.mkdtemp(prefix="judge_test_")
    for d in ("tools", "pipeline", "docs/handoff/knowledge"):
        os.makedirs(os.path.join(r, d))
    body = ",\n".join("  " + json.dumps(e, ensure_ascii=False) for e in EXPS)
    with open(os.path.join(r, J.EXP_PATH), "w", encoding="utf-8") as f:
        f.write('{"about": "테스트", "experiments": [\n' + body + "\n]}\n")
    with open(os.path.join(r, J.DOC_PATH), "w", encoding="utf-8") as f:
        f.write("# 실험 기록\n\n| 실험 | 결과 |\n|---|---|\n| 데모 | - |\n")
    with open(os.path.join(r, "docs/handoff/README.md"), "w", encoding="utf-8") as f:
        f.write("# 인수인계\n\n| 데모 `demo-ab` | 11/1~ | 11/20 | 끄기: DEMO_DEFAULT |\n")
    with open(os.path.join(r, "pipeline/demo_mod.py"), "w", encoding="utf-8") as f:
        f.write(MOD)
    with open(os.path.join(r, "pulse.json"), "w", encoding="utf-8") as f:
        json.dump({"date": "2026-12-06", "experiments": [{"id": "demo-ab", "arms": {"on": {"med48": 1200}, "off": {"med48": 1000}}}]},
                  f, ensure_ascii=False)
    return r


def read(r, p):
    with open(os.path.join(r, p), encoding="utf-8") as f:
        return f.read()


class FakeClient:
    """messages.stream(...) 가 차례로 answers 를 낸다. 받은 messages 를 남긴다."""

    def __init__(self, answers):
        self.answers = list(answers)
        self.calls = []
        self.messages = self

    def stream(self, **kw):
        self.calls.append(kw)
        text = self.answers.pop(0)
        msg = NS(stop_reason="end_turn", content=[NS(type="text", text=text)],
                 usage=NS(input_tokens=1000, output_tokens=200, cache_creation_input_tokens=0, cache_read_input_tokens=0))

        class _S:
            def __enter__(s):
                return s

            def __exit__(s, *a):
                return False

            def get_final_message(s):
                return msg
        return _S()


def answer(**kw) -> str:
    base = {"verdict": "keep", "summary": "켠 날 조회 1.2배 — 늘 켠다", "numbers": ["맥박 12/06 arms on med48 1,200 ÷ off 1,000 = 1.2배"],
            "reason": "기준 1.1배를 넘었다.", "edits": [], "record": "on÷off 1.2배 → 늘 켬", "human_checks": []}
    base.update(kw)
    return "```json\n" + json.dumps(base, ensure_ascii=False) + "\n```"


GOOD_EDIT = {"path": "pipeline/demo_mod.py", "old": "DEMO_DEFAULT = False\n",
             "new": "# 2026-12-06 demo-ab 판정: on÷off 1.2배 → 늘 켠다\nDEMO_DEFAULT = True\n", "why": "기준 1.1배 넘음 → 늘 켬"}

print("── 고르기(due) ──")
ck("판정일이 지난 열린 맥박 실험만 · 오래 밀린 것부터(local·stopped·ongoing·판정일 전 빼고)",
   J.due(EXPS, D(2026, 12, 6)) == ["older", "demo-ab"], J.due(EXPS, D(2026, 12, 6)))
ck("auto_judge: false 면 봇이 집지 않는다", J.due([dict(EXPS[0], auto_judge=False)], D(2026, 12, 6)) == [])
_, real = J.load_exps()
ck("실제 실험 id 는 전부 브랜치 이름으로 안전(judge/<id>-<날짜>)", all(re.match(r"^[a-z0-9][a-z0-9-]*$", e["id"]) for e in real),
   [e["id"] for e in real if not re.match(r"^[a-z0-9][a-z0-9-]*$", e["id"])])
ck("실제 plan: 고른 것은 전부 owner pulse · 열림 · 판정일 지남", all(
    e["owner"] == "pulse" and e["status"] in J.OPEN_STATUS and J._date(e["judge"]) <= D(2026, 12, 6)
    for e in real if e["id"] in J.due(real, D(2026, 12, 6))))
_ids = {e["id"]: e for e in real}
ck("실제: 끝인사 끄기(outro-off) → pipeline/outro.py · OUTRO_DEFAULT · 배경음(shorts-bgm) → shorts_bgm.py · BGM_DEFAULT",
   J.ref_files(_ids["outro-off"]) == [("pipeline/outro.py", ["OUTRO_DEFAULT"])]
   and ("pipeline/shorts_bgm.py", ["BGM_DEFAULT"]) in J.ref_files(_ids["shorts-bgm"]), (J.ref_files(_ids["outro-off"]),))

print("── API 에 줄 것 ──")
R = make_root()
exp = EXPS[0]
ctx = J.context(exp, D(2026, 12, 6), os.path.join(R, "pulse.json"), os.path.join(R, "없음.json"), R)
ck("맥박에서 그 실험 숫자(arms)를 찾는다 · 없는 파일은 그냥 빈칸", ctx["pulse_experiment"]["arms"]["on"]["med48"] == 1200
   and ctx["pulse_api"] == {} and ctx["pulse_date"] == "2026-12-06")
ck("문서에서 실험 id 가 나온 줄 · 관련 코드(pipeline/demo_mod.py)", any("demo-ab" in x for x in ctx["docs"])
   and ctx["files"] == [{"path": "pipeline/demo_mod.py", "text": MOD}])
um = J.user_msg(ctx)
ck("코드는 날글 그대로(줄바꿈이 \\n 으로 바뀌지 않는다 — old 를 글자 그대로 고르게)", "````\n" + MOD + "\n````" in um)
with open(os.path.join(R, "broken.json"), "w") as f:
    f.write("")
ck("맥박 파일이 비었거나 깨졌으면 None(멈추지 않는다)", J._load(os.path.join(R, "broken.json")) is None)
big = "\n".join(f"X{k} = {k}" for k in range(6000)) + "\nTARGET_FLAG = True\n" + "\n".join(f"Y{k} = {k}" for k in range(3000))
with open(os.path.join(R, "pipeline/big_mod.py"), "w") as f:
    f.write(big)
v = J.file_view("pipeline/big_mod.py", ["TARGET_FLAG"], R)
ck("큰 파일은 머리 + 이름 둘레만", len(v) < 6000 and "TARGET_FLAG = True" in v and "X0 = 0" in v and "생략" in v, len(v))
ck("규칙: pipeline/ 만 · 사용자 결정 먼저(user_decided) · 한 번만 미룸(wait) · 스튜디오 숫자는 사람에게 · 어르신 글",
   all(x in J.SYSTEM for x in ("pipeline/ 아래 파일만", "user_decided", "already_delayed", "human_checks", "어르신용")))

print("── 답 검사 ──")
ck("verdict 가 이상하면", J.validate({"verdict": "maybe"}, False) != [])
ck("wait · user_decided 는 고침 없이", J.validate(json.loads(answer(verdict="wait", edits=[GOOD_EDIT])[8:-4]), False) != []
   and J.validate(json.loads(answer(verdict="user_decided", edits=[GOOD_EDIT])[8:-4]), False) != [])
ck("이미 한 번 미뤘으면 wait 안 됨", any("already_delayed" in x for x in J.validate(json.loads(answer(verdict="wait")[8:-4]), True)))
ck("숫자 없는 판정은 안 됨", J.validate(json.loads(answer(numbers=[])[8:-4]), False) != [])
ck("맞는 답은 오류 없음", J.validate(json.loads(answer(edits=[GOOD_EDIT])[8:-4]), False) == [])

print("── 고침 적용(pipeline/ 만) ──")
for bad in (".github/workflows/x.yml", "tools/judge_api.py", "../x.py", "/etc/passwd", "pipeline/../tools/a.py",
            "pipeline/bgm/song.enc", "docs/handoff/README.md"):
    es, bk = J.apply_edits([{"path": bad, "old": "a", "new": "b"}], R)
    ck(f"막는다: {bad}", es and not bk)
es, bk = J.apply_edits([{"path": "pipeline/demo_mod.py", "old": "없는 글", "new": "x"}], R)
ck("old 가 없으면 오류(파일 그대로)", es and read(R, "pipeline/demo_mod.py") == MOD)
es, bk = J.apply_edits([{"path": "pipeline/demo_mod.py", "old": "DEMO_DEFAULT", "new": "X"}], R)
ck("old 가 두 번 나오면 오류", es and "2번" in es[0] and read(R, "pipeline/demo_mod.py") == MOD)
es, bk = J.apply_edits([{"path": "pipeline/demo_mod.py", "old": "DEMO_DEFAULT = False\n", "new": "DEMO_DEFAULT = (\n"}], R)
ck("문법이 깨지면 오류 → 되돌리면 원래대로", es and "문법" in es[0] and bk)
J.restore(bk, R)
ck("…되돌림", read(R, "pipeline/demo_mod.py") == MOD)

print("── 실험 기록 닫기 · 미루기 ──")
t0 = read(R, J.EXP_PATH)
t1 = J.close_exp(t0, "demo-ab", "keep", "on÷off 1.2배 → 늘 켬", D(2026, 12, 6))
e1 = next(e for e in json.loads(t1)["experiments"] if e["id"] == "demo-ab")
ck("닫기: status stopped + 날짜·판정·숫자 한 줄", e1["status"] == "stopped" and e1["stopped"].startswith("2026-12-06 판정 PR 봇")
   and "1.2배" in e1["stopped"])
ck("…다른 실험 줄은 글자 그대로(파일 모양 유지)", [ln for ln in t0.splitlines() if "demo-ab" not in ln]
   == [ln for ln in t1.splitlines() if "demo-ab" not in ln])
t2 = J.close_exp(t0, "older", "wait", "편이 2개뿐", D(2026, 12, 6))
e2 = next(e for e in json.loads(t2)["experiments"] if e["id"] == "older")
ck("미루기: 판정일 = 오늘 + 7일 · judge_delayed 남김 · 열린 그대로", e2["judge"] == "2026-12-13" and "judge_delayed" in e2
   and e2["status"] == "running" and J.due(json.loads(t2)["experiments"], D(2026, 12, 6)) == ["demo-ab"])
d1 = J.doc_append(read(R, J.DOC_PATH), D(2026, 12, 6), "demo-ab", "keep", "1.2배")
d2 = J.doc_append(d1, D(2026, 12, 7), "older", "fold", "0.5배")
ck("knowledge/03: '판정 PR 봇 기록' 칸을 한 번 만들고 아래에 한 줄씩", d2.count(J.DOC_HEAD) == 1
   and d2.endswith("- 2026-12-06 `demo-ab` — 그대로(기준 통과): 1.2배\n- 2026-12-07 `older` — 접기·끄기: 0.5배\n")
   and "| 데모 | - |" in d2)

print("── 판정 한 번(가짜 API) ──")
fc = FakeClient([answer(edits=[dict(GOOD_EDIT, old="DEMO_DEFAULT = Flase\n")]), answer(edits=[GOOD_EDIT], human_checks=["스튜디오 계속 시청함"])])
res = J.judge("demo-ab", D(2026, 12, 6), os.path.join(R, "pulse.json"), None, client=fc, root=R, tests=False)
ck("첫 답의 고침이 틀리면 오류를 붙여 다시 → 둘째에 통과", res["ok"] and res["tries"] == 2 and len(fc.calls) == 2
   and "old 가 0번" in fc.calls[1]["messages"][-1]["content"], res.get("errors"))
ck("고침이 들어갔다 · 실험 닫힘 · 문서 한 줄", "DEMO_DEFAULT = True" in read(R, "pipeline/demo_mod.py")
   and '"id": "demo-ab"' in read(R, J.EXP_PATH) and next(e for e in json.loads(read(R, J.EXP_PATH))["experiments"]
                                                         if e["id"] == "demo-ab")["status"] == "stopped"
   and "`demo-ab`" in read(R, J.DOC_PATH))
ck("올릴 파일 = 고친 코드 + 실험 기록 + 문서 · 브랜치 judge/<id>-<날짜>",
   res["files"] == sorted(["pipeline/demo_mod.py", J.EXP_PATH, J.DOC_PATH]) and res["branch"] == "judge/demo-ab-20261206", res)
msg = res["message"]
ck("PR 글: 첫 줄 = 제목 · 판정·숫자·기준·왜·바꾼 것·머지 전에 볼 것(사람이 볼 숫자)",
   msg.splitlines()[0] == "판정: demo-ab — 켠 날 조회 1.2배 — 늘 켠다" and msg.splitlines()[1] == ""
   and all(h in msg for h in ("## 숫자(맥박 2026-12-06)", "## 기준", "## 왜", "## 바꾼 것", "## 머지 전에 볼 것", "스튜디오 계속 시청함",
                              "16일 늦음", "다시 집지 않는다")), msg[:400])
ck("시스템 글은 캐시(다시 물을 때 값 절약) · 모델은 환경 변수/채우기 기본", fc.calls[0]["system"][0].get("cache_control")
   and fc.calls[0]["model"] == J.MODEL)

R2 = make_root()
fc = FakeClient([answer(edits=[dict(GOOD_EDIT, path="tools/x.py")])] * J.TRIES)
res = J.judge("demo-ab", D(2026, 12, 6), None, None, client=fc, root=R2, tests=False)
ck("끝까지 틀리면 ok=False · 파일은 전부 원래대로(push 안 함)", not res["ok"] and read(R2, "pipeline/demo_mod.py") == MOD
   and read(R2, J.EXP_PATH) == read(make_root(), J.EXP_PATH) and J.DOC_HEAD not in read(R2, J.DOC_PATH), res.get("errors"))

R3 = make_root()
_rt = J.run_tests
_seq = [(False, ["❌ pipeline/test_demo.py", "  ✗ DEMO_DEFAULT 는 False"]), (True, [])]
J.run_tests = lambda root=None: _seq.pop(0)
fc = FakeClient([answer(edits=[GOOD_EDIT]), answer(edits=[GOOD_EDIT])])
res = J.judge("demo-ab", D(2026, 12, 6), None, None, client=fc, root=R3, tests=True)
J.run_tests = _rt
ck("전체 테스트가 깨지면 되돌리고 실패 줄을 붙여 다시 묻는다", res["ok"] and res["tries"] == 2
   and "DEMO_DEFAULT 는 False" in fc.calls[1]["messages"][-1]["content"])

R4 = make_root()
fc = FakeClient([answer(verdict="wait", summary="편이 모자라 7일 미룸", record="편 2개뿐")])
res = J.judge("older", D(2026, 12, 6), None, None, client=fc, root=R4, tests=False)
ck("wait: 실험 기록만(문서 줄 없음) · 판정일 7일 뒤", res["ok"] and res["files"] == [J.EXP_PATH]
   and next(e for e in json.loads(read(R4, J.EXP_PATH))["experiments"] if e["id"] == "older")["judge"] == "2026-12-13"
   and "7일 미룸" in res["message"], res)

for r in (R, R2, R3, R4):
    shutil.rmtree(r, ignore_errors=True)

print()
if FAIL:
    print(f"❌ 실패 {FAIL}건")
    sys.exit(1)
print("✅ 전부 통과")
