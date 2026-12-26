#!/usr/bin/env python3
"""채널 맥박 API 판 회귀 테스트 — 네트워크·키 없이(가짜 클라이언트).

    python tools/test_pulse_api.py
"""
from __future__ import annotations

import json
import os
import shutil
import subprocess
import sys
import tempfile
from types import SimpleNamespace

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import pulse_api as PA  # noqa: E402

FAIL = 0


def ck(name, cond, detail=""):
    global FAIL
    if cond:
        print(f"  ✓ {name}")
    else:
        FAIL += 1
        print(f"  ✗ {name}  {detail}")


class FakeStream:
    def __init__(self, text):
        self.text = text

    def __enter__(self):
        return self

    def __exit__(self, *a):
        return False

    def get_final_message(self):
        return SimpleNamespace(stop_reason="end_turn", content=[SimpleNamespace(type="text", text=self.text)],
                               usage=SimpleNamespace(input_tokens=1000, output_tokens=200,
                                                     cache_creation_input_tokens=0, cache_read_input_tokens=500))


class FakeClient:
    """답을 차례로 돌려주고, 받은 messages 를 기록한다."""

    def __init__(self, answers):
        self.answers, self.calls = list(answers), []
        self.messages = SimpleNamespace(stream=self._stream)

    def _stream(self, **kw):
        self.calls.append(kw)
        return FakeStream(self.answers.pop(0))


def mini_repo(td):
    """EDITABLE 파일 + 맥박 테스트 자리만 있는 작은 git 레포(테스트는 늘 통과하는 가짜)."""
    os.makedirs(os.path.join(td, "tools"))
    shutil.copy(os.path.join(ROOT, "tools", "PULSE.md"), os.path.join(td, "tools", "PULSE.md"))
    with open(os.path.join(td, "tools", "pulse_experiments.json"), "w", encoding="utf-8", newline="\n") as f:
        f.write('{\n "experiments": [\n  {"id": "a", "status": "open"},\n  {"id": "b", "status": "open"}\n ]\n}\n')
    with open(os.path.join(td, "tools", "pulse_formats.json"), "w", encoding="utf-8", newline="\n") as f:
        f.write('{"formats": []}\n')
    for t in ("test_pulse.py", "test_runway.py"):
        with open(os.path.join(td, "tools", t), "w", encoding="utf-8") as f:
            f.write("print('ok')\n")
    g = ["git", "-C", td, "-c", "user.name=t", "-c", "user.email=t@t"]
    subprocess.run(g[:3] + ["init", "-q"], check=True)
    subprocess.run(g[:3] + ["config", "core.autocrlf", "false"], check=True)
    subprocess.run(g + ["add", "-A"], check=True)
    subprocess.run(g + ["commit", "-q", "-m", "init"], check=True)


print("\n── 1. 출력 읽기 ──")
ck("펜스·앞뒤 말이 붙어도 객체를 꺼낸다",
   PA.parse('좋아요\n```json\n{"fill": {"date": "x"}, "pr_edits": null}\n```')["fill"]["date"] == "x")
for bad in ("그냥 말", '{"date": "x"}', "[1, 2]"):
    try:
        PA.parse(bad)
        ck(f"잘못된 출력은 거절: {bad!r}", False)
    except ValueError:
        ck(f"잘못된 출력은 거절: {bad!r}", True)

print("\n── 2. PR 바꾸기는 정해진 파일·정확한 문자열만 ──")
with tempfile.TemporaryDirectory() as td:
    mini_repo(td)
    for p in (".github/workflows/shorts.yml", "tools/pulse.py", "tools/PULSE.md", "output/news/x.json", "../etc/passwd"):
        _, errs = PA.apply_edits([{"path": p, "old": "a", "new": "b"}], td)
        ck(f"{p} 는 못 고친다", errs and "고칠 수 없다" in errs[0], str(errs))
    _, errs = PA.apply_edits([{"path": "tools/pulse_experiments.json", "old": '"status": "open"', "new": "x"}], td)
    ck("두 번 나오는 old 는 거절(애매함)", errs and "2번" in errs[0], str(errs))
    _, errs = PA.apply_edits([{"path": "tools/pulse_experiments.json", "old": "없는 글", "new": "x"}], td)
    ck("없는 old 는 거절", errs and "0번" in errs[0], str(errs))
    _, errs = PA.apply_edits([{"path": "tools/pulse_experiments.json", "old": '{"id": "a", "status": "open"}',
                               "new": '{"id": "a", "status": "stopped"}'},
                              {"path": "tools/pulse.py", "old": "a", "new": "b"}], td)
    ck("하나라도 틀리면 아무것도 안 바꾼다", errs and '"a", "status": "open"' in PA._read(os.path.join(td, "tools", "pulse_experiments.json")))
    day_dir = os.path.join(td, "day")
    os.makedirs(day_dir)
    errs = PA.make_patch([{"path": "tools/pulse_experiments.json", "old": '{"id": "a", "status": "open"}',
                           "new": '{"id": "a", "status": "stopped"}'}], day_dir, td)
    pt = PA._read(os.path.join(day_dir, "pr.patch"))
    ck("make_patch: git diff 로 pr.patch 를 쓴다", not errs and pt.startswith("diff --git") and '"stopped"' in pt, str(errs))
    ck("make_patch: 작업 트리는 되돌린다", '"a", "status": "open"' in PA._read(os.path.join(td, "tools", "pulse_experiments.json")))
    errs = PA.make_patch([{"path": "tools/pulse_experiments.json", "old": ' ]\n}', "new": " ]"}], day_dir, td)
    ck("make_patch: JSON 을 깨는 바꾸기는 오류", errs and "깨진다" in errs[0], str(errs))

print("\n── 3. 검사 오류를 붙여 다시 묻고, 통과하면 멈춘다 ──")
with tempfile.TemporaryDirectory() as td:
    mini_repo(td)
    out_root = os.path.join(td, "output", "pulse")
    for d in ("2026-10-29", "2026-10-30", "2026-10-31"):
        os.makedirs(os.path.join(out_root, d))
        with open(os.path.join(out_root, d, "pulse.json"), "w", encoding="utf-8") as f:
            json.dump({"date": d, "radar_at": "t", "radar_age_h": 2, "flags": [{"id": f"F:{d}", "days": 1}]}, f)
        if d != "2026-10-31":
            with open(os.path.join(out_root, d, "fill.json"), "w", encoding="utf-8") as f:
                json.dump({"date": d, "summary": f"지난 요약 {d}"}, f, ensure_ascii=False)
    radar = os.path.join(td, "radar")
    os.makedirs(radar)
    with open(os.path.join(radar, "report.md"), "w", encoding="utf-8") as f:
        f.write("# 레이더 보고서 표시\n")
    seen = []

    def checker(day_dir):
        F = json.load(open(os.path.join(day_dir, "fill.json"), encoding="utf-8"))
        seen.append(F.get("summary"))
        return [] if F.get("summary") == "좋음" else ["summary 가 이상하다"]

    fc = FakeClient(['{"fill": {"summary": "나쁨", "pr": null}, "pr_edits": null}',
                     "펜스 없이 말만",
                     '{"fill": {"summary": "좋음", "pr": null}, "pr_edits": null}'])
    info = PA.write("2026-10-31", out_root, radar, client=fc, checker=checker, root=td)
    ck("세 번째 시도에서 통과", info["ok"] and info["tries"] == 3 and seen == ["나쁨", "좋음"], str((info, seen)))
    last = fc.calls[-1]["messages"]
    ck("다시 물을 때 앞 답과 검사 오류를 붙인다",
       len(last) == 5 and last[1]["role"] == "assistant" and "summary 가 이상하다" in last[2]["content"]
       and "읽을 수 없다" in last[4]["content"], json.dumps(last, ensure_ascii=False)[:400])
    first = fc.calls[0]
    ck("system = PULSE.md + API 절", "채널 맥박" in first["system"] and "이번 실행 방식(API)" in first["system"])
    blk = first["messages"][0]["content"][0]
    ck("자료 덩어리는 캐시에 올린다(다시 물을 때 싸게)", blk.get("cache_control") == {"type": "ephemeral"})
    um = blk["text"]
    ck("사용자 메시지: 오늘 pulse.json·레이더·지난 fill·실험 파일이 다 들어간다",
       "F:2026-10-31" in um and "레이더 보고서 표시" in um and "지난 요약 2026-10-30" in um and '"id": "a"' in um)
    with open(os.path.join(out_root, "2026-10-31", "api.json"), encoding="utf-8") as f:
        _j = json.load(f)
    ck("api.json: 토큰·달러·시도별 오류를 남긴다", _j["tokens"]["input"] == 3000 and _j["tokens"]["cache_read"] == 1500
       and _j["history"] == [["summary 가 이상하다"], ["출력을 읽을 수 없다: JSON 객체가 없다"], []], str(_j))
    # 워크플로가 PULSE_MODEL(레포 변수)을 env 로 넣고 이 테스트를 돌린다 — 기본값은 코드 글로 보고, 아래 시험은 모델을 박아 둔다
    _src = open(os.path.join(ROOT, "tools", "pulse_api.py"), encoding="utf-8").read()
    _wf = open(os.path.join(ROOT, ".github", "workflows", "pulse-api.yml"), encoding="utf-8").read()
    ck("★12/17 기본 모델은 Sonnet(코드·워크플로 둘 다) · 대신 묻기는 Opus · 시도마다 쓴 모델을 남긴다",
       'os.environ.get("PULSE_MODEL", "claude-sonnet-5-6")' in _src and "vars.PULSE_MODEL || 'claude-sonnet-5-6'" in _wf
       and 'os.environ.get("PULSE_FALLBACK_MODEL", "claude-opus-5-6")' in _src
       and _j["models"] == [PA.MODEL] * 3 and _j["fallback_used"] is False
       and all(c["model"] == PA.MODEL for c in fc.calls), str(_j.get("models")))
    _keep = (PA.MODEL, PA.FALLBACK)
    PA.MODEL, PA.FALLBACK = "claude-sonnet-5-6", "claude-opus-5-6"
    fc = FakeClient(['{"fill": {"summary": "좋음", "pr": null}, "pr_edits": null}'] * 3)
    seen.clear()
    PA.write("2026-10-31", out_root, radar, client=fc, checker=lambda d: [] if len(fc.calls) == 3 else ["한 번 더"], root=td)
    with open(os.path.join(out_root, "2026-10-31", "api.json"), encoding="utf-8") as f:
        _j = json.load(f)
    ck("달러는 시도마다 그 모델 값(Sonnet 3번 = 입력 1천·캐시 읽기 500·출력 200 × 3)",
       abs(_j["usd"] - round(3 * (1000 * 2.0 + 500 * 0.20 + 200 * 10.0) / 1e6, 3)) < 1e-9, _j["usd"])
    fc = FakeClient(['{"fill": {"summary": "x", "pr": null}}'] * PA.TRIES + ['{"fill": {"summary": "좋음", "pr": null}, "pr_edits": null}'])
    seen.clear()
    info = PA.write("2026-10-31", out_root, radar, client=fc, checker=checker, root=td)
    ck("Sonnet 이 TRIES 번 다 걸리면 Opus 로 한 번 더 묻고(앞 오류를 붙여) 통과하면 ok",
       info["ok"] and info["tries"] == PA.TRIES + 1 and info["fallback_used"]
       and [c["model"] for c in fc.calls] == [PA.MODEL] * PA.TRIES + [PA.FALLBACK]
       and "summary 가 이상하다" in fc.calls[-1]["messages"][-1]["content"], str(info))
    fc = FakeClient(['{"fill": {"summary": "x", "pr": null}}'] * (PA.TRIES + 1))
    info = PA.write("2026-10-31", out_root, radar, client=fc, checker=lambda d: ["늘 실패"], root=td)
    ck("대신 묻기까지 끝까지 실패하면 ok=False(워크플로가 실패로 끝난다)", not info["ok"] and info["tries"] == PA.TRIES + 1)
    _real_ask = PA.ask

    def _ask(client, system, messages, model=None):
        if (model or PA.MODEL) == "claude-sonnet-5-6":
            client.calls.append({"model": model})
            raise RuntimeError("출력이 max_tokens 에서 잘렸다")
        return _real_ask(client, system, messages, model)
    PA.ask = _ask
    fc = FakeClient(['{"fill": {"summary": "좋음", "pr": null}, "pr_edits": null}'])
    info = PA.write("2026-10-31", out_root, radar, client=fc, checker=checker, root=td)
    ck("Sonnet 이 답을 못 내면(max_tokens·거절) 남은 Sonnet 시도는 건너뛰고 바로 Opus 로 · 통과하면 ok",
       info["ok"] and info["tries"] == 2 and [c["model"] for c in fc.calls] == ["claude-sonnet-5-6", "claude-opus-5-6"]
       and "max_tokens" in info["history"][0][0] and info["fallback_used"], str(info))
    fc = FakeClient([])
    _boom = None
    try:
        PA.MODEL, PA.FALLBACK = "claude-sonnet-5-6", "claude-sonnet-5-6"
        PA.write("2026-10-31", out_root, radar, client=fc, checker=checker, root=td)
    except RuntimeError as e:
        _boom = str(e)
    PA.MODEL, PA.FALLBACK = "claude-sonnet-5-6", "claude-opus-5-6"
    PA.ask = _real_ask
    ck("대신 묻기가 없으면(같은 모델) 답을 못 낼 때 예전처럼 실패한다", _boom and "max_tokens" in _boom, _boom)
    _m, PA.MODEL = PA.MODEL, PA.FALLBACK
    fc = FakeClient(['{"fill": {"summary": "x", "pr": null}}'] * PA.TRIES)
    info = PA.write("2026-10-31", out_root, radar, client=fc, checker=lambda d: ["늘 실패"], root=td)
    PA.MODEL = _m
    ck("PULSE_MODEL 이 대신 묻기 모델과 같으면(Opus 로 되돌림) 한 번 더 묻지 않는다", not info["ok"] and info["tries"] == PA.TRIES
       and not info["fallback_used"])
    PA.MODEL, PA.FALLBACK = _keep
    fc = FakeClient(['{"fill": {"summary": "좋음", "pr": {"slug": "s"}}, "pr_edits": null}',
                     '{"fill": {"summary": "좋음", "pr": null}, "pr_edits": null}'])
    info = PA.write("2026-10-31", out_root, radar, client=fc, checker=checker, root=td)
    ck("pr 이 있는데 pr_edits 가 없으면 오류로 돌려보낸다", info["ok"] and info["tries"] == 2
       and "pr_edits 가 비었다" in fc.calls[-1]["messages"][-1]["content"])
    _sf = os.path.join(td, "scout.json")
    with open(_sf, "w", encoding="utf-8") as f:
        json.dump({"date": "2026-10-31", "note": "정찰 총평", "hot": [{"market": "kr", "topic": "정찰 주제 표시", "fit": ["insta_danger"],
                   "evidence": [{"title": "t", "url": "https://x.example.com/a"}]}], "candidates": []}, f, ensure_ascii=False)
    os.environ["SCOUT_FILE"] = _sf
    _um = PA.user_message("2026-10-31", out_root, radar, td)
    os.environ.pop("SCOUT_FILE")
    ck("웹 정찰(SCOUT_FILE)이 있으면 사용자 메시지 끝에 붙는다", "웹 정찰" in _um and "정찰 주제 표시" in _um
       and "https://x.example.com/a" in _um and "웹 정찰" not in PA.user_message("2026-10-31", out_root, radar, td))
    _sd = os.path.join(td, "scoutdir")
    os.makedirs(_sd)
    for _d, _topic in (("2026-10-20", "너무 묵은 정찰"), ("2026-10-27", "나흘 전 정찰"), ("2026-11-02", "앞날 정찰")):
        with open(os.path.join(_sd, f"{_d}.json"), "w", encoding="utf-8") as f:
            json.dump({"date": _d, "note": _topic, "hot": [], "candidates": []}, f, ensure_ascii=False)
    with open(os.path.join(_sd, "2026-10-28_api.json"), "w", encoding="utf-8") as f:
        f.write("{}")
    os.environ["SCOUT_FILE"] = os.path.join(_sd, "2026-10-31.json")
    _um2 = PA.user_message("2026-10-31", out_root, radar, td)
    _none = PA.scout_file("2026-11-30")
    os.environ.pop("SCOUT_FILE")
    ck("★12/17 정찰이 주 1회: 오늘 것이 없으면 7일 안 가장 최근 것(앞날·_api·묵은 것은 빼고) · 며칠 전 것인지 적는다 · 7일 넘으면 안 붙인다",
       "나흘 전 정찰" in _um2 and "4일 전 것(정찰은 주 1회)" in _um2 and "너무 묵은" not in _um2 and "앞날" not in _um2
       and _none is None, _um2[-300:])
    ck("API 절에 웹 정찰 쓰는 법(trends·actions 만 · evidence 금지)", "웹 정찰" in PA.API_NOTE and "evidence 에는 쓰지 않는다" in PA.API_NOTE)

print("── 해석은 주 1회(due) ──")
with tempfile.TemporaryDirectory() as _d:
    def _day(day, fill=False, exps=()):
        os.makedirs(os.path.join(_d, day), exist_ok=True)
        json.dump({"experiments": list(exps)}, open(os.path.join(_d, day, "pulse.json"), "w"))
        if fill:
            open(os.path.join(_d, day, "fill.json"), "w").write("{}")
    _e = {"id": "x-cut", "status": "scheduled", "judge": "2027-01-04"}
    ck("처음이면 해석한다", PA.due("2027-01-01", _d)[0])
    _day("2027-01-01", fill=True)
    for _k in ("2027-01-02", "2027-01-03", "2027-01-05", "2027-01-08"):
        _day(_k, exps=[_e])
    _day("2027-01-04", exps=[_e])
    ck("하루 이틀 뒤엔 쉰다 · 판정일이 온 날엔 한다", [PA.due(k, _d)[0] for k in ("2027-01-02", "2027-01-03", "2027-01-04")] == [False, False, True])
    _day("2027-01-04", fill=True, exps=[_e])
    ck("판정 PR 이 안 머지돼도 다음 날 또 하지 않는다 · 이레 뒤엔 다시 한다", not PA.due("2027-01-05", _d)[0] and not PA.due("2027-01-08", _d)[0] and PA.due("2027-01-11", _d)[0])

print()
if FAIL:
    print(f"❌ 실패 {FAIL}건")
    sys.exit(1)
print("✅ 전부 통과")
