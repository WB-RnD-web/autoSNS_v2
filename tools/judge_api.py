#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""판정 PR 봇 — 판정일이 지난 실험을 '미리 정한 기준'대로 판정해 PR 을 연다(.github/workflows/judge-api.yml · 2026-12-06).

왜(12/6 사용자 "API 로 발굴·진행·평가까지 알아서 돌게 하려 했는데 왜 자꾸 안 되나" → '판정 PR 봇' 제안 → "둘 다 해줘"):
  정찰(아이디어)·맥박(숫자·해석)은 매일 API 로 돈다. 그런데 맥박이 적은 '할 일'을 코드로 옮기는 손이 없었다(옛 계정 루틴이
  하던 일로 보인다 · 추측). 06시 신년 시리즈는 판정일(11/25)을 11일 넘겼고, 맥박이 매일 '12/8 전에 막아야'라고 적었는데도 그대로였다.
  이 봇: 판정일이 지난 실험 하나 → 맥박 숫자 + 기준 + 관련 코드를 API 에 → 판정과 '기준이 시키는 가장 작은 고침'을 받아 →
  코드가 고침을 적용하고 실험 기록을 닫고 → 전체 테스트가 통과하면 judge/<실험>-<날짜> 로 push → PR. ★머지는 사람이 한다.

지키는 것:
  · 미리 정한 기준이 있는 실험만 — tools/pulse_experiments.json 의 owner 'pulse' · status scheduled/running · judge ≤ 오늘.
    새 실험·새 형식은 만들지 않는다('점검·정기 보고' 작업도 아니다 — 판정일에 판정만).
  · 하루에 하나(가장 오래 밀린 것부터). 같은 실험의 판정 PR 이 열려 있거나, 머지 안 하고 닫혔으면(사람이 거절) 다시 집지 않는다.
  · 고칠 수 있는 곳은 pipeline/ 아래 파일뿐(워크플로·tools·비밀값 X). 실험 기록 닫기와 knowledge/03 한 줄은 코드가 쓴다.
  · 사용자가 이미 정한 것(README·knowledge 기록)이 기준보다 먼저다 → 'user_decided'(고침 없이 기록만).
  · 스튜디오 숫자처럼 맥박에 없는 숫자가 기준에 있으면 있는 숫자로 판정하고 PR 본문 '머지 전에 볼 것'에 적는다.
  · 표본이 모자라면 판정일을 한 번만 7일 미룬다('wait') — 두 번째는 있는 숫자로 정한다.
  · 고침이 틀리면(글을 못 찾음 · 문법 · 전체 테스트 실패) 오류를 붙여 다시(최대 TRIES) — 끝까지 틀리면 push 하지 않는다.

    python tools/judge_api.py plan [--date D]                       # 판정할 실험 id(한 줄에 하나 · 오래 밀린 것부터)
    python tools/judge_api.py judge <id> --env F --msg M [--pulse P] [--fill F2] [--date D] [--no-tests]
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import py_compile
import re
import shlex
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import refill_api as RA  # noqa: E402  — kst_today · extract_json · 모델 · 값

MODEL = os.environ.get("JUDGE_MODEL") or RA.MODEL
EFFORT = os.environ.get("JUDGE_EFFORT", "high")
MAX_TOKENS = int(os.environ.get("JUDGE_MAX_TOKENS", "64000"))
TRIES = 3
WAIT_DAYS = 7
EXP_PATH = "tools/pulse_experiments.json"
DOC_PATH = "docs/handoff/knowledge/03_실험_기록.md"
DOC_HEAD = "## 판정 PR 봇 기록"
DOCS = ("docs/handoff/README.md", DOC_PATH)
OPEN_STATUS = ("scheduled", "running")
EDIT_ROOTS = ("pipeline/",)
VERDICTS = {"keep": "그대로(기준 통과)", "fold": "접기·끄기", "change": "기준대로 손질", "extend": "이어 가기",
            "wait": f"판정일 {WAIT_DAYS}일 미룸(숫자 모자람)", "user_decided": "사용자가 이미 정함 — 기록만 닫음"}
FILE_MAX = 40_000            # 이보다 큰 파일은 머리 + 기준에 나온 이름 둘레만
CTX_MAX = 160_000
_REF = re.compile(r"\b(?:pipeline/)?([a-z][a-z0-9_]{2,})(?:\.py\b|\.([A-Z][A-Z0-9_]{2,})\b)")


def _date(s) -> dt.date | None:
    try:
        return dt.date.fromisoformat(str(s)[:10])
    except ValueError:
        return None


# ── 고르기 ─────────────────────────────────────────────
def load_exps(root: str = ROOT) -> tuple[str, list[dict]]:
    with open(os.path.join(root, EXP_PATH), encoding="utf-8") as f:
        text = f.read()
    return text, json.loads(text)["experiments"]


def due(exps: list[dict], today: dt.date) -> list[str]:
    """판정일이 지났고 아직 열린(scheduled·running) 맥박 실험 — 오래 밀린 것부터. owner 가 local(크롬·인사이트 숫자)인 것은 뺀다."""
    out = []
    for e in exps:
        j = _date(e.get("judge"))
        if e.get("owner") == "pulse" and e.get("status") in OPEN_STATUS and j and j <= today and e.get("auto_judge", True):
            out.append((j, e["id"]))
    return [i for _, i in sorted(out)]


# ── API 에 줄 것 ────────────────────────────────────────
def ref_files(exp: dict, root: str = ROOT) -> list[tuple[str, list[str]]]:
    """기준·제목에 나온 pipeline 모듈(outro.OUTRO_DEFAULT · pipeline/outro.py · wisdom_card.EPISODES …)과 그 안의 이름들."""
    text = " ".join(str(exp.get(k, "")) for k in ("title", "criterion"))
    seen: dict[str, list[str]] = {}
    for m in _REF.finditer(text):
        p = f"pipeline/{m.group(1)}.py"
        if os.path.isfile(os.path.join(root, p)):
            seen.setdefault(p, [])
            if m.group(2) and m.group(2) not in seen[p]:
                seen[p].append(m.group(2))
    return list(seen.items())


def file_view(path: str, names: list[str], root: str = ROOT) -> str:
    """작으면 통째로. 크면 머리(설명) 120줄 + 이름이 나오는 줄 둘레 ±25줄 — 고침의 old 는 보이는 글에서만 고른다."""
    with open(os.path.join(root, path), encoding="utf-8") as f:
        t = f.read()
    if len(t) <= FILE_MAX:
        return t
    lines = t.splitlines()
    keep = set(range(min(120, len(lines))))
    for k, ln in enumerate(lines):
        if any(re.search(r"\b%s\b" % re.escape(n), ln) for n in names):
            keep.update(range(max(0, k - 25), min(len(lines), k + 26)))
    out, prev = [], -1
    for k in sorted(keep):
        if k != prev + 1:
            out.append(f"# …(줄 {prev + 2}~{k} 생략)…")
        out.append(lines[k])
        prev = k
    return "\n".join(out)


def doc_lines(exp: dict, root: str = ROOT) -> list[str]:
    out = []
    for rel in DOCS:
        p = os.path.join(root, rel)
        if not os.path.isfile(p):
            continue
        with open(p, encoding="utf-8") as f:
            for ln in f:
                if exp["id"] in ln:
                    out.append(f"{rel}: {ln.strip()[:800]}")
    return out[:30]


def _load(path: str | None):
    """맥박 파일 — 없거나 비었거나 깨졌으면 None(숫자 없이 판정하면 'wait' 나 human_checks 로 간다)."""
    if not path or not os.path.isfile(path):
        return None
    try:
        with open(path, encoding="utf-8") as f:
            return json.load(f)
    except ValueError:
        return None


def context(exp: dict, today: dt.date, pulse_path: str | None, fill_path: str | None, root: str = ROOT) -> dict:
    p = _load(pulse_path) or {}
    f = _load(fill_path) or {}
    ent = next((e for e in p.get("experiments") or [] if isinstance(e, dict) and e.get("id") == exp["id"]), None)
    files, size = [], 0
    for path, names in ref_files(exp, root):
        v = file_view(path, names, root)
        if size + len(v) > CTX_MAX:
            break
        files.append({"path": path, "text": v})
        size += len(v)
    return {"today": today.isoformat(), "experiment": exp, "already_delayed": "judge_delayed" in exp,
            "pulse_date": p.get("date"), "pulse_data_at": p.get("data_at"), "pulse_experiment": ent,
            "pulse_api": {k: f.get(k) for k in ("date", "summary", "direction", "flags", "actions") if k in f},
            "docs": doc_lines(exp, root), "files": files}


SYSTEM = """너는 왕별이(55세 이상 어르신이 보는 띠별 운세 유튜브 채널) 실험의 판정관이다.
판정일이 지난 실험 하나를, 실험을 시작할 때 미리 정해 둔 기준(experiment.criterion)대로 판정하고,
기준이 시키는 코드 고침을 낸다. 사람이 PR 을 보고 머지한다.

꼭 지킬 것:
- 기준에 적힌 숫자와 문턱만 쓴다. 새 기준·새 실험·새 형식을 만들지 않는다.
- 숫자는 pulse_experiment(맥박이 계산한 것)와 pulse_api(맥박 API 해석)에서만 — 지어내지 않는다. 어디서 왔는지 적는다.
  nums 의 med24 는 최근 7일 첫 24시간 중앙값, base24 는 30일 기준값, n7 은 최근 7일 편 수. A/B 실험은 arms 를 본다.
- 사용자가 이미 정한 것(docs 줄에 '사용자'의 결정으로 적힌 것)이 기준보다 먼저다 → verdict "user_decided", edits 없이.
- 기준의 숫자 일부가 맥박에 없으면(스튜디오의 평균 시청·계속 시청함 등) 있는 숫자로 판정하고, human_checks 에
  '머지 전에 사람이 볼 숫자와 그 숫자가 어떠면 이 PR 을 닫을지'를 적는다.
- 표본이 너무 적어 기준을 쓸 수 없으면 verdict "wait"(판정일을 7일 미룬다, edits 없이). already_delayed 가 true 면 wait 는 안 된다.
- edits 는 기준이 시키는 가장 작은 고침만(스위치 값 · 날짜 · 목록 한 줄 …). pipeline/ 아래 파일만 고칠 수 있다.
  워크플로·tools·문서·tools/pulse_experiments.json 은 고치지 않는다(기록은 코드가 쓴다).
  old 는 files 에 보이는 글 그대로(공백·줄바꿈까지), 그 파일에 정확히 한 번 나오게 앞뒤 줄을 붙인다. new 는 바꾼 글.
  바꾼 자리 바로 위에 한국어 주석 한 줄: 날짜 · 실험 id · 판정 숫자.
  기준이 '그대로 두면 저절로 꺼진다/켜진 채로 간다'고 하는 쪽이면 edits 는 [] 이고 기록만 닫는다.
  바꾼 값을 테스트(pipeline/test_*.py)가 박아 두었으면 그 테스트도 고친다 — 테스트 글이 files 에 없으면 고치지 말고
  human_checks 에 적는다(전체 테스트가 깨지면 오류가 돌아온다).
- 화면·목소리에 나갈 글을 새로 쓰면 어르신용: 영어 등급·게임 말투·명리 용어·한 해를 깎아내리는 말·종교색·로또 단정·전래 동화 X.
- 모든 글은 한국어로, 짧고 쉬운 말. 확실하지 않으면 '추측'이라고 쓴다.

출력은 ```json 블록 하나(다른 말 없이):
{"verdict": "keep | fold | change | extend | wait | user_decided",
 "summary": "한 줄 판정 — PR 제목에 쓴다(50자 안)",
 "numbers": ["판정에 쓴 숫자 한 줄씩 — 어디서 왔는지(예: 맥박 12/06 nums 시리즈 base24 1,637 ÷ 매일 운세 2,890 = 0.57배)"],
 "reason": "왜 이 판정인지 2~4문장",
 "edits": [{"path": "pipeline/…", "old": "…", "new": "…", "why": "한 줄"}],
 "record": "실험 기록(stopped 칸)에 남길 한 줄 — 숫자와 판정",
 "human_checks": ["머지 전에 사람이 볼 것 — 없으면 빈 목록"]}"""


def user_msg(ctx: dict) -> str:
    """숫자·기록은 JSON, 코드는 파일마다 날글 그대로(고침의 old 를 글자 그대로 고를 수 있게)."""
    head = {k: v for k, v in ctx.items() if k != "files"}
    parts = ["판정할 실험과 숫자·기록이다. 아래 files 는 관련 코드 날글이다. 기준대로 판정하고 JSON 하나로 답하라.",
             "```json\n" + json.dumps(head, ensure_ascii=False, indent=1) + "\n```"]
    for f in ctx.get("files") or []:
        parts.append(f"### files: {f['path']}\n````\n{f['text']}\n````")
    if not ctx.get("files"):
        parts.append("(기준에 나온 pipeline 모듈이 없다 — 고칠 코드가 필요하면 edits 대신 human_checks 에 적는다)")
    return "\n\n".join(parts)


# ── 답 검사 · 적용 ─────────────────────────────────────
def validate(d, already_delayed: bool) -> list[str]:
    if not isinstance(d, dict):
        return ["답이 JSON 객체가 아니다"]
    errs = []
    v = d.get("verdict")
    if v not in VERDICTS:
        errs.append(f"verdict 는 {' · '.join(VERDICTS)} 중 하나")
    for k in ("summary", "reason", "record"):
        if not isinstance(d.get(k), str) or not d[k].strip():
            errs.append(f"{k} 가 비었다")
    if not isinstance(d.get("numbers"), list) or not d["numbers"]:
        errs.append("numbers(판정에 쓴 숫자)가 비었다")
    eds = d.get("edits")
    if not isinstance(eds, list):
        errs.append("edits 는 목록")
    elif v in ("wait", "user_decided") and eds:
        errs.append(f"{v} 는 edits 없이")
    if v == "wait" and already_delayed:
        errs.append("이미 한 번 미뤘다(already_delayed) — 있는 숫자로 정하라")
    if not isinstance(d.get("human_checks", []), list):
        errs.append("human_checks 는 목록")
    return errs


def _safe(path: str) -> str | None:
    p = str(path or "").replace("\\", "/").strip()
    n = os.path.normpath(p).replace("\\", "/")
    if p.startswith("/") or ".." in n.split("/") or not n.startswith(EDIT_ROOTS) or n.endswith(".enc"):
        return None
    return n


def apply_edits(edits: list[dict], root: str = ROOT) -> tuple[list[str], dict[str, str]]:
    """앞에서부터 적용 — 오류 목록과 원래 글(되돌리기용). 오류가 있으면 호출측이 restore 한다."""
    errs, backup = [], {}
    for k, e in enumerate(edits):
        e = e if isinstance(e, dict) else {}
        p = _safe(e.get("path"))
        if not p:
            errs.append(f"edits[{k}] {e.get('path')!r}: pipeline/ 아래 파일만 고칠 수 있다")
            continue
        fp = os.path.join(root, p)
        if not os.path.isfile(fp):
            errs.append(f"edits[{k}] {p}: 그런 파일이 없다")
            continue
        old, new = e.get("old"), e.get("new")
        if not isinstance(old, str) or not old or not isinstance(new, str) or old == new:
            errs.append(f"edits[{k}] {p}: old·new 는 서로 다른 글")
            continue
        with open(fp, encoding="utf-8") as f:
            cur = f.read()
        n = cur.count(old)
        if n != 1:
            errs.append(f"edits[{k}] {p}: old 가 {n}번 나온다 — 파일에 정확히 한 번 나오는 글로(앞뒤 줄을 붙여)")
            continue
        backup.setdefault(p, cur)
        with open(fp, "w", encoding="utf-8", newline="\n") as f:
            f.write(cur.replace(old, new, 1))
    for p in backup:
        if p.endswith(".py"):
            try:
                py_compile.compile(os.path.join(root, p), doraise=True)
            except py_compile.PyCompileError as ex:
                errs.append(f"{p}: 파이썬 문법 오류 — {str(ex)[-300:]}")
        elif p.endswith(".json"):
            try:
                with open(os.path.join(root, p), encoding="utf-8") as f:
                    json.load(f)
            except ValueError as ex:
                errs.append(f"{p}: JSON 오류 — {ex}")
    return errs, backup


def restore(backup: dict[str, str], root: str = ROOT) -> None:
    for p, t in backup.items():
        with open(os.path.join(root, p), "w", encoding="utf-8", newline="\n") as f:
            f.write(t)


def close_exp(text: str, eid: str, verdict: str, record: str, today: dt.date) -> str:
    """실험 하나만 글자 단위로 고친다(파일 모양은 그대로): 닫기 = status stopped + stopped 한 줄 ·
    wait = judge 를 WAIT_DAYS 뒤로 + judge_delayed."""
    start = text.find('{"id": ' + json.dumps(eid, ensure_ascii=False))
    if start < 0:
        raise ValueError(f"실험 {eid} 를 못 찾았다")
    obj, end = json.JSONDecoder().raw_decode(text, start)
    span = text[start:end]
    if verdict == "wait":
        old = '"judge": ' + json.dumps(obj["judge"], ensure_ascii=False)
        nj = max(today, _date(obj["judge"]) or today) + dt.timedelta(days=WAIT_DAYS)
        new = (f'"judge": "{nj.isoformat()}", "judge_delayed": '
               + json.dumps(f"{obj['judge']} → {nj} 판정 PR 봇 {today}: {record}", ensure_ascii=False))
    else:
        old = '"status": ' + json.dumps(obj["status"], ensure_ascii=False)
        new = '"status": "stopped", "stopped": ' + json.dumps(f"{today} 판정 PR 봇 · {VERDICTS[verdict]} — {record}",
                                                             ensure_ascii=False)
    if span.count(old) != 1:
        raise ValueError(f"실험 {eid}: {old} 가 {span.count(old)}번")
    out = text[:start] + span.replace(old, new, 1) + text[end:]
    json.loads(out)
    return out


def doc_append(text: str, today: dt.date, eid: str, verdict: str, record: str) -> str:
    if DOC_HEAD not in text:
        text = (text.rstrip("\n") + f"\n\n{DOC_HEAD}\n\n판정일이 지난 실험을 `tools/judge_api.py`(`.github/workflows/judge-api.yml`)가 "
                "미리 정한 기준대로 판정해 PR 로 올린 기록. 머지된 줄만 맞는 기록이다.\n")
    return text.rstrip("\n") + f"\n- {today:%Y-%m-%d} `{eid}` — {VERDICTS[verdict]}: {record}\n"


def run_tests(root: str = ROOT) -> tuple[bool, list[str]]:
    r = subprocess.run(["bash", os.path.join("tools", "run_tests.sh")], cwd=root, capture_output=True, text=True,
                       encoding="utf-8", timeout=3600, env={**os.environ, "PYTHONIOENCODING": "utf-8"})
    out = (r.stdout or "") + (r.stderr or "")
    bad = [ln.strip() for ln in out.splitlines() if ln.startswith("❌") or "✗" in ln or "Error" in ln]
    return r.returncode == 0, bad[:40]


# ── 판정 ────────────────────────────────────────────────
def ask(client, system, messages):
    with client.messages.stream(model=MODEL, max_tokens=MAX_TOKENS, system=system, messages=messages,
                                extra_body={"output_config": {"effort": EFFORT}}) as s:
        msg = s.get_final_message()
    if msg.stop_reason == "refusal":
        raise RuntimeError("모델이 답을 거절했다(refusal)")
    if msg.stop_reason == "max_tokens":
        raise RuntimeError("출력이 max_tokens 에서 잘렸다")
    return "".join(b.text for b in msg.content if getattr(b, "type", "") == "text"), msg.usage


def judge(eid: str, today: dt.date, pulse_path: str | None = None, fill_path: str | None = None, client=None,
          root: str = ROOT, tests: bool = True) -> dict:
    text, exps = load_exps(root)
    exp = next((e for e in exps if e.get("id") == eid), None)
    if exp is None:
        raise SystemExit(f"실험이 없다: {eid}")
    if client is None:
        import anthropic
        client = anthropic.Anthropic()
    ctx = context(exp, today, pulse_path, fill_path, root)
    system = [{"type": "text", "text": SYSTEM, "cache_control": {"type": "ephemeral"}}]
    messages = [{"role": "user", "content": user_msg(ctx)}]
    tok = {"input": 0, "cache_write": 0, "cache_read": 0, "output": 0}
    d, errs, backup, tries = {}, ["아직 안 함"], {}, 0
    exp_fp, doc_fp = os.path.join(root, EXP_PATH), os.path.join(root, DOC_PATH)
    for tries in range(1, TRIES + 1):
        out, usage = ask(client, system, messages)
        for k, f in (("input", "input_tokens"), ("cache_write", "cache_creation_input_tokens"),
                     ("cache_read", "cache_read_input_tokens"), ("output", "output_tokens")):
            tok[k] += getattr(usage, f, 0) or 0
        backup = {}
        try:
            d = RA.extract_json(out)
            errs = validate(d, ctx["already_delayed"])
        except (ValueError, TypeError) as ex:
            d, errs = {}, [f"JSON 을 읽을 수 없다: {ex}"]
        if not errs:
            errs, backup = apply_edits(d["edits"], root)
        if not errs:
            with open(doc_fp, encoding="utf-8") as f:
                doc0 = f.read()
            backup[EXP_PATH], backup[DOC_PATH] = text, doc0
            try:
                with open(exp_fp, "w", encoding="utf-8", newline="\n") as f:
                    f.write(close_exp(text, eid, d["verdict"], d["record"].strip(), today))
                if d["verdict"] != "wait":
                    with open(doc_fp, "w", encoding="utf-8", newline="\n") as f:
                        f.write(doc_append(doc0, today, eid, d["verdict"], d["record"].strip()))
            except ValueError as ex:
                errs = [f"기록 닫기 실패: {ex}"]
            if not errs and tests:
                ok, bad = run_tests(root)
                if not ok:
                    errs = ["전체 테스트(tools/run_tests.sh)가 깨졌다 — 고침을 다시 보라:"] + bad
        print(f"   시도 {tries}: " + ("✅ 통과" if not errs else f"오류 {len(errs)}개"), flush=True)
        if not errs:
            break
        print("\n".join("     " + x[:300] for x in errs[:20]))
        restore(backup, root)
        messages += [{"role": "assistant", "content": out},
                     {"role": "user", "content": "검사에서 오류가 났다. 고쳐서 JSON 전체를 다시 내라.\n"
                                                 + "\n".join(f"- {x}" for x in errs[:40])}]
    pi, po, pc = RA.PRICE.get(MODEL, next(iter(RA.PRICE.values())))
    usd = round((tok["input"] * pi + tok["cache_write"] * pi * 1.25 + tok["cache_read"] * pc + tok["output"] * po) / 1e6, 3)
    info = {"tries": tries, "usd": usd, "tokens": tok}
    if errs:
        return {**info, "ok": False, "errors": errs}
    files = sorted(set(backup) - ({DOC_PATH} if d["verdict"] == "wait" else set()))
    return {**info, "ok": True, "verdict": d["verdict"], "files": files, "branch": f"judge/{eid}-{today:%Y%m%d}",
            "message": commit_message(exp, d, ctx, today, info, files)}


def commit_message(exp: dict, d: dict, ctx: dict, today: dt.date, info: dict, files: list[str]) -> str:
    late = (today - (_date(exp.get("judge")) or today)).days
    edits = "\n".join(f"- `{e['path']}`: {e.get('why') or '기준대로'}" for e in d["edits"]) or "- 코드 고침 없음(기준대로 그대로 두면 된다)"
    rec = ("- `tools/pulse_experiments.json`: 판정일을 7일 미룸(한 번만)" if d["verdict"] == "wait"
           else "- `tools/pulse_experiments.json`: 실험 닫음(stopped + 판정 한 줄)\n- `docs/handoff/knowledge/03_실험_기록.md`: 판정 PR 봇 기록 한 줄")
    checks = "\n".join(f"- {x}" for x in d.get("human_checks") or []) or "- 없음"
    nums = "\n".join(f"- {x}" for x in d["numbers"])
    crit = str(exp.get("criterion", "")).replace("\n", " ")
    return f"""판정: {exp['id']} — {d['summary'].strip()}

## 판정
- 실험: {exp.get('title', '')}
- 판정일: {exp.get('judge')} (오늘 {today} · {late}일 늦음)
- 판정: **{VERDICTS[d['verdict']]}** — {d['summary'].strip()}

## 숫자(맥박 {ctx.get('pulse_date') or '없음'})
{nums}

## 기준(실험을 시작할 때 정한 것)
> {crit}

## 왜
{d['reason'].strip()}

## 바꾼 것
{edits}
{rec}

## 머지 전에 볼 것
{checks}

## 검사
- 전체 테스트(`tools/run_tests.sh`) 통과 — 이 PR 을 열기 전에 돌렸다.
- 머지하지 않고 닫으면 봇은 이 실험을 다시 집지 않는다(사람이 정한다).

판정 PR 봇(`.github/workflows/judge-api.yml` · `tools/judge_api.py`) · Claude API · 시도 {info['tries']} · 약 {info['usd']}달러
"""


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description="판정 PR 봇 — 판정일이 지난 실험을 미리 정한 기준대로 판정")
    sub = ap.add_subparsers(dest="cmd", required=True)
    p = sub.add_parser("plan")
    p.add_argument("--date")
    j = sub.add_parser("judge")
    j.add_argument("exp")
    j.add_argument("--env", required=True, help="워크플로가 읽을 BRANCH·FILES·VERDICT")
    j.add_argument("--msg", required=True, help="커밋 글(제목 줄 = PR 제목 · 본문 = PR 본문)")
    j.add_argument("--pulse", help="맥박 pulse.json(data/pulse-api/<날짜>/pulse.json)")
    j.add_argument("--fill", help="맥박 API 해석 fill.json")
    j.add_argument("--date")
    j.add_argument("--no-tests", action="store_true")
    a = ap.parse_args(argv)
    today = dt.date.fromisoformat(a.date) if a.date else RA.kst_today()
    if a.cmd == "plan":
        for i in due(load_exps()[1], today):
            print(i)
        return 0
    res = judge(a.exp, today, a.pulse, a.fill, tests=not a.no_tests)
    print(f"🧾 {a.exp} · 시도 {res['tries']} · 약 {res['usd']}달러")
    if not res["ok"]:
        print("::error::판정 고침이 끝내 검사를 통과하지 못했다 — push 하지 않는다\n  " + "\n  ".join(res["errors"][:20]))
        return 1
    with open(a.msg, "w", encoding="utf-8", newline="\n") as fh:
        fh.write(res["message"])
    with open(a.env, "w", encoding="utf-8", newline="\n") as fh:
        fh.write(f"BRANCH={shlex.quote(res['branch'])}\nVERDICT={shlex.quote(res['verdict'])}\n"
                 f"FILES={shlex.quote(' '.join(res['files']))}\n")
    print(f"✅ {res['branch']} · {VERDICTS[res['verdict']]} · {' '.join(res['files'])}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
