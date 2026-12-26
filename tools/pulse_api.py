#!/usr/bin/env python3
"""채널 맥박 — 해석(fill.json)을 루틴 대신 Claude API 한 번으로 쓴다(2026-10-31).

왜: 분석 루틴(Opus, 매일 07:30)은 구독의 ★주간 한도를 쓴다. 한도가 바닥나면 업로드 루틴까지 같이 멈춘다.
  Max 계정에 따로 붙는 월 200달러 API 크레딧(결제 수단 없음 · 조직 월 한도 200달러 → 넘으면 멈출 뿐 돈이 안 나간다)으로 옮긴다.
  숫자는 그대로 tools/pulse.py build 가 내고, 여기서는 해석만 받는다. 규칙은 tools/PULSE.md 그대로, 검사기도 같다(pulse.py check).
흐름: PULSE.md + 오늘 pulse.json + 레이더 report.md + 지난 3일 fill.json·플래그 + 최근 커밋(+ 웹 정찰 data/scout) → Claude → fill.json
  (+ pr_edits → pr.patch). 검사 오류가 나면 그 오류를 붙여 다시 묻는다(최대 3번).
PR: 지난 맥박 PR 4개(#154·#159·#164·#167)가 전부 tools/pulse_experiments.json 만 고쳤다 → 고칠 수 있는 파일을 EDITABLE 로
  묶고, 파일을 통째로 보여 준 뒤 '정확한 문자열 바꾸기'만 받는다. 테스트는 여기서 돌린다(루틴이 하던 '직접 돌려 통과').
비용: 10/31 첫 시험 = 자료 약 7.4만 토큰 × 2번(검사 오류로 한 번 더) + 출력 1.9만 → 0.97달러. 그 뒤 자료를 캐시에 올려
  다시 묻는 값을 줄였다. 실제 토큰·달러·시도별 오류는 <날짜>/api.json 에 남는다.
★12/17 기본 모델을 Sonnet 으로(12/17 사용자 "둘 다 올려줘" — 현황 정리에서 맥박이 하루 0.77달러인데 숫자는 코드가 내고 API 는
  풀이만 한다고 보고함). Sonnet 이 검사를 TRIES 번 다 못 넘기면 FALLBACK(Opus)으로 한 번 더 묻는다 — 맥박이 빠지면 판정 봇이
  그날 숫자를 못 읽는다. 웹 정찰은 주 1회가 됐다 → 오늘 정찰이 없으면 SCOUT_MAX_AGE 일 안 가장 최근 것을 붙인다.

    python tools/pulse_api.py write --day 2026-10-31 --dir output/pulse --radar /tmp/radar
"""
from __future__ import annotations

import argparse
import datetime as dt
import glob
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import pulse as PU  # noqa: E402

MODEL = os.environ.get("PULSE_MODEL", "claude-sonnet-5-6")
FALLBACK = os.environ.get("PULSE_FALLBACK_MODEL", "claude-opus-5-6")   # MODEL 이 TRIES 번 다 검사에 걸리면 이걸로 한 번 더(같으면 안 함)
EFFORT = os.environ.get("PULSE_EFFORT", "high")
SCOUT_MAX_AGE = 7     # 웹 정찰(주 1회)이 오늘 것이 없으면 이 날 수 안의 가장 최근 것을 읽는다
# 달러 / 100만 토큰(입력, 출력, 캐시 읽기) — 캐시 쓰기는 입력의 1.25배
EVERY_DAYS = 7                          # ★12/26 해석은 이레에 한 번(+판정일). 하루 0.34~0.38달러인데 날마다 읽는 사람이 없었다
PRICE = {"claude-opus-5-6": (4.0, 20.0, 0.20), "claude-sonnet-5-6": (2.0, 10.0, 0.10),
         "claude-opus-5-5": (4.0, 20.0, 0.20), "claude-sonnet-5-5": (2.0, 10.0, 0.10)}
EDITABLE = ("tools/pulse_experiments.json", "tools/pulse_formats.json")
TRIES = 3
PREV_DAYS = 3

API_NOTE = """

---

## 이번 실행 방식(API) — 위 안내서보다 이 절이 앞선다

너는 도구 없이 한 번에 답한다. 필요한 자료(오늘 pulse.json, 레이더 report.md, 지난 며칠 fill.json·플래그, 실험·형식 파일,
최근 커밋)는 사용자 메시지에 전부 붙어 있다. 거기 없는 숫자는 쓰지 않는다.

출력은 ★JSON 객체 하나만(코드펜스·설명 없이):
{"fill": <fill.json 객체 — 위 '모양' 그대로>, "pr_edits": null}

PR 을 낼 때만(위 PR 조건을 전부 만족할 때) fill.pr 를 채우고 pr_edits 에 바꿀 곳을 적는다:
"pr_edits": [{"path": "tools/pulse_experiments.json", "old": "<파일에 정확히 한 번 나오는 원문>", "new": "<바꿀 글>"}]
- path 는 tools/pulse_experiments.json · tools/pulse_formats.json 만. 그 밖의 변경은 actions 에 local 로 적는다.
- old 는 붙어 있는 파일 내용을 글자 그대로(들여쓰기 포함) 옮긴다. 테스트·pr.patch 만들기는 코드가 한다.
- 코드가 돌린 검사에서 오류가 나면 오류 목록을 보내 줄 테니, 고쳐서 ★JSON 전체를 다시 낸다.

검사기(pulse.py check)의 개수·길이 제한 — 넘으면 다시 써야 한다(10/31 시험 두 번 다 evidence·guess 길이로 걸렸다):
- summary 10~240자 · channels.<ch>.state 2~80자 · evidence ★1~4개, 각 5~220자(숫자 필수) · guess ★0~3개, 각 5~220자
- direction 1~6개 {topic ≤40, verdict, why ≤260} · trends 1~5개, 각 5~220자 · flags 대응 각 2~200자(오늘 플래그 전부, 그 밖은 없이)
- actions 0~5개 {what ≤160, who, when ≤30} · predictions 1~3개 · fill.json 전체 12,000자 이하
- 긴 근거는 쪼개지 말고 줄인다. 넷을 넘으면 덜 중요한 것을 버린다.

웹 정찰(있으면 사용자 메시지 끝): 웹 검색으로 찾은 바깥 흐름이다. ★trends·actions 에만 참고로 쓴다(우리 시청자와 맞는 것만,
링크가 있는 것만). evidence 에는 쓰지 않는다(evidence 는 pulse.json·report.md 숫자만). 소재 후보가 바닥나 가는 줄기(RUNWAY)에
맞으면 actions 에 '어느 후보를 어느 catalog 에' 한 줄로 적는다.
"""


def _read(path: str, limit: int | None = None) -> str:
    try:
        with open(path, encoding="utf-8") as f:
            t = f.read()
    except OSError:
        return "(없음)"
    return t if limit is None or len(t) <= limit else t[:limit] + "\n…(뒤 생략)"


def _git_log(root: str) -> str:
    try:
        return subprocess.run(["git", "-C", root, "log", "--since=4 days ago", "--format=%h %ad %s", "--date=short"],
                              capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=30).stdout.strip() or "(없음)"
    except (OSError, subprocess.SubprocessError):
        return "(git log 실패)"


def system_prompt(root: str = ROOT) -> str:
    return _read(os.path.join(root, "tools", "PULSE.md")) + API_NOTE


def user_message(day: str, out_root: str, radar_dir: str, root: str = ROOT) -> str:
    day_dir = os.path.join(out_root, day)
    P = PU.load(os.path.join(day_dir, "pulse.json")) or {}
    parts = [f"# 오늘(KST) {day}",
             f"레이더 데이터 시각 {P.get('radar_at', '?')} · {P.get('radar_age_h', '?')}시간 전"
             + (" — ★오래된 데이터(DATA_STALE)" if (P.get("radar_age_h") or 0) > 12 else ""),
             "\n## 오늘 pulse.json\n```json\n" + json.dumps(P, ensure_ascii=False) + "\n```",
             "\n## 레이더 report.md(data/trend-radar)\n" + _read(os.path.join(radar_dir, "report.md"), 30000)]
    for d in PU.prev_dirs(out_root, day, PREV_DAYS):
        F = PU.load(os.path.join(d, "fill.json"))
        Q = PU.load(os.path.join(d, "pulse.json")) or {}
        parts.append(f"\n## {os.path.basename(d)} — 그날 fill.json · 플래그")
        parts.append("```json\n" + json.dumps({"fill": F, "flags": Q.get("flags"), "pred_scored": Q.get("pred_scored")},
                                              ensure_ascii=False) + "\n```")
    for p in EDITABLE:
        parts.append(f"\n## {p}(PR 로 고칠 수 있는 파일 — 원문 그대로)\n```\n" + _read(os.path.join(root, p)) + "\n```")
    parts.append("\n## 최근 4일 커밋(main)\n" + _git_log(root))
    scout = scout_file(day)                           # 웹 정찰(scout_api · data/scout) — 있으면 바깥 흐름으로 붙인다
    if scout:
        import scout_api
        try:
            age = (dt.date.fromisoformat(day) - dt.date.fromisoformat(os.path.basename(scout)[:10])).days
        except ValueError:      # 이름에 날짜가 없는 파일(손으로 준 SCOUT_FILE)
            age = 0
        when = f" · {age}일 전 것(정찰은 주 1회)" if age > 0 else ""
        parts.append(f"\n## 웹 정찰(data/scout — 웹 검색으로 찾은 바깥 흐름 · 링크 있음{when})\n" + scout_api.brief(scout))
    return "\n".join(parts)


def scout_file(day: str) -> str | None:
    """SCOUT_FILE(오늘 정찰)이 있으면 그것 · 없으면 같은 폴더에서 day 이전 SCOUT_MAX_AGE 일 안 가장 최근 <날짜>.json · 없으면 None.
    ★12/17 정찰이 주 1회가 되면서 — 오늘 파일만 보면 엿새는 정찰 없이 돈다."""
    p = os.environ.get("SCOUT_FILE")
    if not p:
        return None
    if os.path.exists(p):
        return p
    d0, best = dt.date.fromisoformat(day), None
    for f in sorted(glob.glob(os.path.join(os.path.dirname(p), "20??-??-??.json"))):
        try:
            d = dt.date.fromisoformat(os.path.basename(f)[:10])
        except ValueError:
            continue
        if 0 <= (d0 - d).days <= SCOUT_MAX_AGE:
            best = f
    return best


def parse(text: str) -> dict:
    """모델이 펜스나 말을 붙여도 바깥 JSON 객체 하나만 꺼낸다."""
    t = re.sub(r"^```(?:json)?\s*|\s*```$", "", (text or "").strip(), flags=re.S)
    a, b = t.find("{"), t.rfind("}")
    if a < 0 or b < a:
        raise ValueError("JSON 객체가 없다")
    out = json.loads(t[a:b + 1])
    if not isinstance(out, dict) or not isinstance(out.get("fill"), dict):
        raise ValueError('최상위가 {"fill": {...}, "pr_edits": ...} 모양이 아니다')
    return out


def apply_edits(edits, root: str = ROOT) -> tuple[list[str], list[str]]:
    """정확한 문자열 바꾸기. (바꾼 파일, 오류). 오류가 하나라도 있으면 아무것도 바꾸지 않는다."""
    errs, new_text = [], {}
    if not isinstance(edits, list) or not edits:
        return [], ["pr_edits 가 비었다(PR 을 낼 거면 바꿀 곳을 적고, 아니면 fill.pr 을 null 로)"]
    for i, e in enumerate(edits, 1):
        p = str((e or {}).get("path", "")).replace("\\", "/")
        if p not in EDITABLE:
            errs.append(f"pr_edits[{i}]: {p or '(경로 없음)'} 는 고칠 수 없다 — {', '.join(EDITABLE)} 만")
            continue
        old, new = (e or {}).get("old"), (e or {}).get("new")
        if not isinstance(old, str) or not old or not isinstance(new, str):
            errs.append(f"pr_edits[{i}]: old·new 가 글자가 아니다")
            continue
        cur = new_text.get(p)
        if cur is None:
            cur = _read(os.path.join(root, p))
        n = cur.count(old)
        if n != 1:
            errs.append(f"pr_edits[{i}]: old 가 {p} 에 {n}번 나온다(정확히 한 번이어야 한다 — 원문 그대로 옮길 것)")
            continue
        new_text[p] = cur.replace(old, new)
    if errs:
        return [], errs
    for p, t in new_text.items():
        with open(os.path.join(root, p), "w", encoding="utf-8", newline="\n") as f:
            f.write(t)
    return sorted(new_text), []


def make_patch(edits, day_dir: str, root: str = ROOT) -> list[str]:
    """main 작업 트리에 바꾸기를 얹고 → 관련 테스트 → git diff 를 pr.patch 로 → 되돌린다. 오류 목록을 낸다."""
    files, errs = apply_edits(edits, root)
    if errs:
        return errs
    try:
        for p in files:
            json.loads(_read(os.path.join(root, p)))       # 고친 JSON 이 깨지지 않았나
        for t in ("tools/test_pulse.py", "tools/test_runway.py"):
            if os.path.exists(os.path.join(root, t)):
                r = subprocess.run([sys.executable, t], cwd=root, capture_output=True, text=True,
                                   encoding="utf-8", errors="replace", timeout=600)
                if r.returncode:
                    return [f"PR 을 얹으면 {t} 가 실패한다: " + (r.stdout + r.stderr)[-1500:]]
        diff = subprocess.run(["git", "-C", root, "diff", "--", *files], capture_output=True, text=True,
                              encoding="utf-8").stdout
        with open(os.path.join(day_dir, "pr.patch"), "w", encoding="utf-8", newline="\n") as f:
            f.write(diff)
        return []
    except ValueError as e:
        return [f"PR 을 얹은 JSON 이 깨진다: {e}"]
    finally:
        subprocess.run(["git", "-C", root, "checkout", "--", *files], capture_output=True)


def ask(client, system: str, messages: list[dict], model: str | None = None):
    """스트리밍으로 받는다(긴 출력에서 타임아웃 방지). (글, usage)."""
    with client.messages.stream(model=model or MODEL, max_tokens=32000, system=system, messages=messages,
                                extra_body={"output_config": {"effort": EFFORT}}) as s:
        msg = s.get_final_message()
    if msg.stop_reason == "refusal":
        raise RuntimeError("모델이 답을 거절했다(refusal)")
    text = "".join(b.text for b in msg.content if getattr(b, "type", "") == "text")
    if msg.stop_reason == "max_tokens":
        raise RuntimeError("출력이 max_tokens 에서 잘렸다")
    return text, msg.usage


def write(day: str, out_root: str, radar_dir: str, client=None, checker=None, root: str = ROOT) -> dict:
    """fill.json(+pr.patch)을 쓰고 검사 통과까지 다시 묻는다. 결과 요약(api.json 내용)을 낸다."""
    day_dir = os.path.join(out_root, day)
    if not os.path.exists(os.path.join(day_dir, "pulse.json")):
        raise SystemExit(f"{day_dir}/pulse.json 이 없다 — 먼저 pulse.py build")
    if client is None:
        import anthropic
        client = anthropic.Anthropic()
    checker = checker or PU.check
    system = system_prompt(root)
    # 자료 덩어리(7만 토큰 안팎)를 캐시에 올린다 — 검사 오류로 다시 물을 때 같은 자료를 1/20 값에 다시 읽는다
    messages = [{"role": "user", "content": [{"type": "text", "text": user_message(day, out_root, radar_dir, root),
                                              "cache_control": {"type": "ephemeral"}}]}]
    tok = {"input": 0, "cache_write": 0, "cache_read": 0, "output": 0}
    errs: list[str] = []
    history: list[list[str]] = []
    plan = [MODEL] * TRIES + ([FALLBACK] if FALLBACK and FALLBACK != MODEL else [])
    used: list[str] = []
    usd = 0.0
    i = 0
    while i < len(plan):
        model = plan[i]
        n = i + 1
        if model != MODEL:
            print(f"   {MODEL} 로는 검사를 못 넘겼다 — {model} 로 한 번 더")
        try:
            text, usage = ask(client, system, messages, model)
        except RuntimeError as e:          # 거절·max_tokens — 같은 모델로 다시 물어도 같다
            if i == len(plan) - 1:
                raise                      # 대신 묻기까지 막히면 예전처럼 실패(워크플로 빨간불)
            used.append(model)
            errs = [f"API 가 답을 못 냈다({model}): {e}"]
            history.append(errs)
            print(f"   시도 {n}: {errs[0]}")
            i = len(plan) - 1              # 남은 같은 모델 시도는 건너뛰고 대신 묻기로
            continue
        used.append(model)
        u = {}
        for k, f in (("input", "input_tokens"), ("cache_write", "cache_creation_input_tokens"),
                     ("cache_read", "cache_read_input_tokens"), ("output", "output_tokens")):
            u[k] = getattr(usage, f, 0) or 0
            tok[k] += u[k]
        pi, po, pc = PRICE.get(model, PRICE["claude-opus-5-6"])   # 시도마다 그 모델 값으로(대신 묻기는 Opus 값)
        usd += (u["input"] * pi + u["cache_write"] * pi * 1.25 + u["cache_read"] * pc + u["output"] * po) / 1e6
        patch = os.path.join(day_dir, "pr.patch")
        if os.path.exists(patch):
            os.remove(patch)
        try:
            out = parse(text)
            with open(os.path.join(day_dir, "fill.json"), "w", encoding="utf-8") as f:
                json.dump(out["fill"], f, ensure_ascii=False, indent=1)
            errs = make_patch(out.get("pr_edits"), day_dir, root) if out["fill"].get("pr") else []
            errs = errs or checker(day_dir)
        except (ValueError, KeyError) as e:
            errs = [f"출력을 읽을 수 없다: {e}"]
        history.append(errs)
        print(f"   시도 {n}: " + ("✅ 통과" if not errs else f"오류 {len(errs)}개"))
        i += 1
        if not errs:
            break
        for x in errs:
            print(f"     - {x[:300]}")
        messages += [{"role": "assistant", "content": text},
                     {"role": "user", "content": "코드가 돌린 검사에서 오류가 났다. 고쳐서 JSON 전체를 다시 내라.\n"
                                                 + "\n".join(f"- {x}" for x in errs)}]
    # history = 시도마다 검사 오류(다시 묻게 만든 이유 — 자주 나는 오류는 API_NOTE 에 미리 적어 시도를 줄인다)
    # models = 시도마다 쓴 모델(FALLBACK 이 끼었으면 Sonnet 이 버거웠던 날 — 잦으면 PULSE_MODEL 을 되돌린다)
    info = {"model": MODEL, "effort": EFFORT, "tries": len(used), "ok": not errs, "tokens": tok, "usd": round(usd, 3),
            "errors": errs, "history": history, "models": used, "fallback_used": any(m != MODEL for m in used)}
    with open(os.path.join(day_dir, "api.json"), "w", encoding="utf-8") as f:
        json.dump(info, f, ensure_ascii=False, indent=1)
    return info


def due(day: str, out_root: str, every: int = EVERY_DAYS) -> tuple[bool, str]:
    """오늘 API 로 해석할 차례인가 — 판정일이 온 실험이 있거나, 마지막 해석(fill.json)이 every 일 넘었으면."""
    today = dt.date.fromisoformat(day)
    last = max((d for d in (os.listdir(out_root) if os.path.isdir(out_root) else []) if re.fullmatch(r"20\d\d-\d\d-\d\d", d) and d < day
                and os.path.exists(os.path.join(out_root, d, "fill.json"))), default="")
    P = PU.load(os.path.join(out_root, day, "pulse.json"), {}) or {}
    # 판정일은 한 번만 — 판정 PR 이 며칠 안 머지돼도 날마다 다시 해석하지 않는다
    j = [e["id"] for e in P.get("experiments") or [] if e.get("status") == "scheduled" and e.get("judge") and last < e["judge"] <= day]
    if j:
        return True, "판정일이 온 실험: " + ", ".join(j)
    if not last:
        return True, "지난 해석이 없다"
    n = (today - dt.date.fromisoformat(last)).days
    return n >= every, f"마지막 해석 {last}({n}일 전) · {every}일마다 한 번"


def main() -> int:
    ap = argparse.ArgumentParser(description="채널 맥박 해석을 API 로 쓴다")
    sub = ap.add_subparsers(dest="cmd", required=True)
    w = sub.add_parser("write")
    w.add_argument("--day", required=True)
    w.add_argument("--dir", default=os.path.join("output", "pulse"))
    w.add_argument("--radar", required=True)
    q = sub.add_parser("due")
    q.add_argument("--day", required=True)
    q.add_argument("--dir", default=os.path.join("output", "pulse"))
    q.add_argument("--every", type=int, default=EVERY_DAYS)
    a = ap.parse_args()
    if a.cmd == "due":
        go, why = due(a.day, a.dir, a.every)
        print(f"due={int(go)}\nwhy={why}")
        return 0
    info = write(a.day, a.dir, a.radar)
    t = info["tokens"]
    print(f"🧾 {'→'.join(dict.fromkeys(info['models']))} · 시도 {info['tries']} · 입력 {t['input']:,}(캐시 쓰기 {t['cache_write']:,} · 읽기 {t['cache_read']:,})"
          f" · 출력 {t['output']:,} 토큰 · 약 {info['usd']}달러")
    return 0 if info["ok"] else 1


if __name__ == "__main__":
    sys.exit(main())
