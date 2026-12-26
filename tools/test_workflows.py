#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""워크플로 전체 가드 — .github/workflows/*.yml 을 한꺼번에 본다(네트워크·자격증명 없이).

    python tools/test_workflows.py

2026-10-24: pipeline/test_ai_news.py 13절(워크플로 연결)에 있던 '모든 워크플로' 검사를 옮겼다
  (AI 소식 쇼츠를 접으며 test_ai_news.py 를 지웠다 — AI 소식 전용 검사는 같이 지웠다).
지키는 것:
  · 브랜치 필터 해석이 맞다(가드 자체 점검)
  · 누적 브랜치(routine/weekly_fortune·fortune_lf27)에 반응하는 push 워크플로는 그 주인 하나 —
    shorts.yml 의 routine/** 가 삼키면 지난 대본까지 다시 집어 같은 영상이 두 번 올라간다
  · 접은 누적 브랜치(routine/ai_am·ai_pm)도 shorts.yml 이 집지 않는다(대본이 쌓여 있다)
  · 데이터 브랜치(data/**)·맥박 PR 브랜치(pulse/**)에 반응하는 push 워크플로가 없다(업로드가 깨어나지 않게)
  · contents: write 는 WRITERS 에 적힌 워크플로에만 · 각자 자기 브랜치 하나로만 push(main·routine/* 아님)
  · 워크플로가 부르는 파일(uses: …/.github/workflows/X@main · python <파일>.py · bash <파일>.sh)이 레포에 있다
★새 데이터 워크플로를 만들면 WRITERS 에 함께 적는다(2026-10-01 #112: 트렌드 레이더를 더하면서 이 목록을 안 고쳐
  업로드가 하루 막혔다). 사람도 워크플로를 건드린 PR 전엔 tools/run_tests.sh 를 돌린다.
"""
from __future__ import annotations

import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
WF = os.path.join(ROOT, ".github", "workflows")

FAIL = 0


def ck(name, cond, detail=""):
    global FAIL
    if cond:
        print(f"  ✓ {name}")
    else:
        FAIL += 1
        print(f"  ✗ {name}  {detail}")


def push_branches(text):
    """워크플로의 on.push.branches (push 트리거가 없으면 None · 브랜치 필터가 없으면 ['**'] = 전부)."""
    pats, in_on, push_ind, br_ind = None, False, None, None
    for raw in text.splitlines():
        line = raw.split(" #")[0].rstrip()
        s = line.strip()
        if not s or s.startswith("#"):
            continue
        ind = len(line) - len(line.lstrip())
        if ind == 0:
            in_on, push_ind, br_ind = s.startswith("on:"), None, None
            continue
        if not in_on:
            continue
        if push_ind is not None and ind <= push_ind:
            push_ind = br_ind = None
        if push_ind is None:
            if s == "push:" or s.startswith("push:"):
                push_ind, pats = ind, ["**"]
            continue
        if s.startswith("branches:"):
            br_ind, pats = ind, []
        elif br_ind is not None and s.startswith("- ") and ind >= br_ind:
            pats.append(s[2:].strip().strip("\"'"))
        elif br_ind is not None and ind <= br_ind:
            br_ind = None
    return pats


def gh_match(pats, ref):
    """GitHub 브랜치 필터: * = '/' 빼고 아무거나 · ** = 아무거나 · '!' = 빼기(뒤 규칙이 이긴다)."""
    hit = False
    for p in pats or []:
        neg = p.startswith("!")
        rx = re.escape(p[1:] if neg else p).replace(r"\*\*", ".*").replace(r"\*", "[^/]*")
        if re.fullmatch(rx, ref):
            hit = not neg
    return hit


flows = {n: open(os.path.join(WF, n), encoding="utf-8").read() for n in sorted(os.listdir(WF)) if n.endswith(".yml")}
trig = {n: push_branches(t) for n, t in flows.items()}


def reacting(ref):
    """이 브랜치 push 에 깨는 워크플로(브랜치 필터 기준)."""
    return [n for n, p in trig.items() if p is not None and gh_match(p, ref)]


print("\n── 1. 브랜치 필터 해석(가드 점검) ──")
ck("shorts.yml 은 routine/날짜·routine/fortune O · routine/weekly_fortune·fortune_lf27·ai_am X",
   gh_match(trig["shorts.yml"], "routine/2026-06-26_politics") and gh_match(trig["shorts.yml"], "routine/fortune")
   and not gh_match(trig["shorts.yml"], "routine/weekly_fortune") and not gh_match(trig["shorts.yml"], "routine/fortune_lf27")
   and not gh_match(trig["shorts.yml"], "routine/ai_am"), str(trig["shorts.yml"]))
ck("fortune-lf27.yml 은 routine/fortune_lf27 O · routine/fortune X(06:13 매일 운세와 이름이 다르다)",
   gh_match(trig["fortune-lf27.yml"], "routine/fortune_lf27") and not gh_match(trig["fortune-lf27.yml"], "routine/fortune"),
   str(trig["fortune-lf27.yml"]))
ck("push 트리거가 없는 워크플로는 None(예약·호출 전용)",
   trig["orphan-check.yml"] is None and trig["retry-no-runner.yml"] is None and trig["fortune-lf27-run.yml"] is None)

print("\n── 2. 누적 브랜치는 주인 워크플로 하나만 ──")
# 누적 브랜치 = 대본이 계속 쌓이는 브랜치. 주인이 아닌 워크플로가 깨면 지난 대본까지 다시 집는다.
OWNERS = {"routine/fortune_lf27": "fortune-lf27.yml"}
for _br, _own in OWNERS.items():
    ck(f"{_br} 에 반응하는 push 워크플로는 {_own} 하나(shorts.yml 아님)", reacting(_br) == [_own], str(reacting(_br)))
# AI 소식(routine/ai_am·ai_pm)은 2026-10-07 에 접었지만 브랜치에 대본이 쌓여 있다 — shorts.yml 이 집으면 두 번 올라간다.
# ★2026-12-06 주간 띠별 운세 롱폼(10/25 끝)의 weekly-fortune.yml 을 지웠다 — routine/weekly_fortune 에도 대본이 쌓여 있다.
for _br in ("routine/ai_am", "routine/ai_pm", "routine/weekly_fortune"):
    ck(f"접은 누적 브랜치 {_br} 에 반응하는 push 워크플로가 없다", not reacting(_br), str(reacting(_br)))
# ★2026-12-06 접은 프로젝트 워크플로 13개를 지웠다(인스타·고양이·구미호·옛 맥박 루틴·주간 롱폼·미아 복구 — knowledge/06).
#   다시 켤 땐 git 기록에서 되살리고, 그 프로젝트 테스트의 워크플로 검사가 다시 돈다(파일이 없으면 건너뛴다).
RETIRED = ("insta-api.yml", "insta-pick.yml", "meow-daily.yml", "meow-social.yml", "nt-story.yml", "nt-trend-api.yml",
           "tales.yml", "tales-rules.yml", "tales-sleep.yml", "pulse.yml", "weekly-fortune.yml", "weekly-fortune-run.yml",
           "orphan-rescue.yml")
ck("접은 워크플로 13개는 없다(지운 뒤 다시 생기지 않았다 — 되살릴 땐 사용자에게 묻고 이 목록에서 뺀다)",
   not [n for n in RETIRED if n in flows], [n for n in RETIRED if n in flows])

print("\n── 3. 데이터·PR 브랜치 push 는 아무 워크플로도 깨우지 않는다 ──")
for _br in ("data/trend-radar", "data/ai-news-feed", "data/anything", "pulse/2026-10-24-sample"):
    ck(f"{_br} 에 반응하는 push 워크플로가 없다(업로드가 깨어나지 않게)", not reacting(_br), str(reacting(_br)))
# ★10/25 주간 채우기 루틴(tools/REFILL.md)은 refill/<줄기>-<날짜> 브랜치를 올린다 — 깨는 건 검사·PR(refill-pr.yml) 하나뿐,
#   업로드 워크플로가 깨면 안 된다. refill-pr.yml 은 읽기 권한 + PR 열기만(push·업로드·비밀 없음).
ck("refill/insta_sci-20261101 에 반응하는 push 워크플로는 refill-pr.yml 하나",
   reacting("refill/insta_sci-20261101") == ["refill-pr.yml"], str(reacting("refill/insta_sci-20261101")))
# 맥박 API 판 머지 전 시험 브랜치(api-test/pulse) — 깨는 건 pulse-api.yml 하나(업로드 워크플로 아님).
ck("api-test/pulse 에 반응하는 push 워크플로는 pulse-api.yml 하나",
   reacting("api-test/pulse") == ["pulse-api.yml"], str(reacting("api-test/pulse")))
for _br in ("api-test/insta", "api-test/nt-trend", "api-test/meow"):
    ck(f"접은 시험 브랜치 {_br} 에 반응하는 push 워크플로가 없다", not reacting(_br), str(reacting(_br)))
ck("data/nt-trend 에 반응하는 push 워크플로가 없다(트렌드 편이 올라가도 업로드가 바로 깨지 않는다)",
   not reacting("data/nt-trend"), str(reacting("data/nt-trend")))
for _br in ("data/meow", "data/meow-test"):
    ck(f"{_br} 에 반응하는 push 워크플로가 없다(기획이 올라가도 업로드가 바로 깨지 않는다)", not reacting(_br), str(reacting(_br)))
ck("api-test/scout 에 반응하는 push 워크플로는 scout-api.yml 하나",
   reacting("api-test/scout") == ["scout-api.yml"], str(reacting("api-test/scout")))
_rp = flows.get("refill-pr.yml", "")
ck("refill-pr.yml: 읽기 권한 + PR 쓰기만 · secrets 안 씀 · 채우기 검사·전체 테스트 뒤에 PR",
   re.search(r"(?m)^\s*contents:\s*read", _rp) is not None and "pull-requests: write" in _rp and "secrets." not in _rp
   and _rp.find("tools/refill_check.py") < _rp.find("tools/run_tests.sh") < _rp.find("gh pr create"), "")

print("\n── 4. 쓰기 권한은 데이터 브랜치·맥박 PR 브랜치 워크플로에만 ──")
# 쓰기 권한은 '데이터 브랜치에 고아 커밋을 미는' 워크플로(트렌드 레이더, 2026-10-01 #112)에만.
# 맥박 API 판(pulse-api.yml, 2026-10-31)은 data/pulse-api 에만, 웹 정찰(scout-api.yml, 2026-10-31)은 data/scout 에만 쓴다.
# (12/6 지운 것: 옛 맥박 PR 브랜치 pulse.yml · 인스타 API 판 · NT 트렌드 편 · 고양이 매일판 — 다 접은 것)
WRITERS = {"trend-radar.yml": "data/trend-radar", "pulse-api.yml": "data/pulse-api", "scout-api.yml": "data/scout",
           "wb-story.yml": "data/story3d"}      # ★12/26 3D 이야기 — push 는 story3d/push_state.sh 한 곳에만 있다
_ps = open(os.path.join(ROOT, "story3d", "push_state.sh"), encoding="utf-8").read()
_w = sorted(n for n, t in flows.items() if re.search(r"(?m)^\s*contents:\s*write", t))
ck("contents: write 는 WRITERS(트렌드 레이더·맥박·웹 정찰·3D 이야기 — 데이터 브랜치)에만", _w == sorted(WRITERS), str(_w))
for _wf, _br in WRITERS.items():
    _t = flows.get(_wf, "") + ("\n" + _ps if _wf == "wb-story.yml" else "")
    _p = [ln for ln in _t.splitlines() if "git" in ln and " push" in ln and not ln.strip().startswith("#")]
    ck(f"…{_wf}: push 는 {_br} 하나로만(main·routine/* 아님)",
       len(_p) == 1 and _br in _t and "routine/" not in _p[0] and "main" not in _p[0], str(_p))
_others = [n for n, t in flows.items() if n not in WRITERS
           and [ln for ln in t.splitlines() if re.search(r"\bgit\b.*\spush\b", ln.split(" #")[0])
                and not ln.strip().startswith("#")]]
# (orphan-rescue.yml — 옛 루틴이 claude/* 에 흘린 산출물을 routine/* 로 옮기던 것 — 은 12/6 지웠다: 루틴이 없고,
#   세션이 claude/* 에 output/ 을 올리면 업로드가 깨어날 수 있었다.)
# ★2026-11-07 wb-triggers.yml · lf27-api.yml — 옛 클라우드 루틴이 하던 routine/* push 를 옮겼다(GITHUB_TOKEN 은 읽기, push 는 PAT).
# ★2026-11-14 refill-api.yml — 옛 채우기 루틴이 하던 refill/<줄기>-<날짜> push 를 옮겼다(PR 은 refill-pr.yml 이 연다).
# ★2026-12-06 judge-api.yml — 판정 PR 봇: judge/<실험>-<날짜> 를 PAT 으로 밀고 PR 은 GITHUB_TOKEN 으로 연다(머지는 사람).
PAT_PUSHERS = {"wb-triggers.yml", "lf27-api.yml", "refill-api.yml", "judge-api.yml"}
ck("그 밖에 git push 하는 워크플로는 PAT 으로 미는 넷뿐(표 트리거·롱폼 API → routine/* · 채우기 API → refill/* · "
   "판정 PR 봇 → judge/*)", sorted(_others) == sorted(PAT_PUSHERS), str(_others))
_ja = flows.get("judge-api.yml", "")
_jp_l = [ln for ln in _ja.splitlines() if re.search(r"\bgit\b.*\spush\b", ln.split(" #")[0]) and not ln.strip().startswith("#")]
ck("…judge-api.yml: 읽기 권한(+PR 쓰기) · push 는 PAT 으로 judge/<실험>-<날짜> 하나만(routine/*·main X · 강제 X) · "
   "API 키는 판정 단계에만 · 열리거나 닫힌 판정 PR 이 있으면 건너뜀 · dry 기본 · 끄기 변수 · push 트리거 없음",
   re.search(r"(?m)^\s*contents:\s*read", _ja) is not None and "contents: write" not in _ja and "secrets.GH_PAT" in _ja
   and re.search(r"(?m)^\s*pull-requests:\s*write", _ja) is not None
   and len(_jp_l) == 1 and '"$BRANCH"' in _jp_l[0] and 'case "$BRANCH" in judge/*)' in _ja
   and "routine/" not in _ja and all("main" not in ln and "-f" not in ln.split() and "--force" not in ln for ln in _jp_l)
   and _ja.count("secrets.ANTHROPIC_API_KEY") == 1 and "tools/judge_api.py judge" in _ja and "(OPEN|CLOSED)" in _ja
   and "vars.JUDGE_API" in _ja and trig.get("judge-api.yml") is None
   and re.search(r"dry:\n(?:\s+.*\n)*?\s+default: true", _ja) is not None, str(_jp_l))
_ra = flows.get("refill-api.yml", "")
_rp_l = [ln for ln in _ra.splitlines() if re.search(r"\bgit\b.*\spush\b", ln.split(" #")[0]) and not ln.strip().startswith("#")]
ck("…refill-api.yml: 읽기 권한 · push 는 PAT 으로 refill/<줄기>-<날짜> 하나만(routine/*·main X · 강제 X) · "
   "API 키는 쓰기 단계에만 · 열린 채우기 PR 이 있으면 쉰다 · 끄기 변수",
   re.search(r"(?m)^\s*contents:\s*read", _ra) is not None and "contents: write" not in _ra and "secrets.GH_PAT" in _ra
   and len(_rp_l) == 1 and '"$BRANCH"' in _rp_l[0] and 'case "$BRANCH" in refill/*)' in _ra
   and "routine/" not in _ra and all("main" not in ln and "-f" not in ln.split() and "--force" not in ln for ln in _rp_l)
   and _ra.count("secrets.ANTHROPIC_API_KEY") == 1 and "tools/refill_api.py fill" in _ra and "gh pr list" in _ra
   and "vars.REFILL_API" in _ra and trig.get("refill-api.yml") is None, str(_rp_l))
for _wf in ("wb-triggers.yml", "lf27-api.yml"):
    _t = flows.get(_wf, "")
    _p = [ln for ln in _t.splitlines() if re.search(r"\bgit\b.*\spush\b", ln.split(" #")[0]) and not ln.strip().startswith("#")]
    ck(f"…{_wf}: 읽기 권한 · push 는 PAT · main 이 아니라 routine/* 로만 · 강제 push 없음",
       re.search(r"(?m)^\s*contents:\s*read", _t) is not None and "secrets.GH_PAT" in _t
       and all("main" not in ln and "-f" not in ln.split() and "--force" not in ln for ln in _p)
       and ("routine/" in _t), str(_p))

print("\n── 5. 워크플로가 부르는 파일이 레포에 있다 ──")
_miss = []
for n, t in flows.items():
    for ref in re.findall(r"uses:\s*\S+?/\.github/workflows/([\w.-]+\.ya?ml)@", t) + \
            re.findall(r"uses:\s*\./\.github/workflows/([\w.-]+\.ya?ml)", t):
        if ref not in flows:
            _miss.append(f"{n}: uses {ref}")
    # 레포 뿌리 또는 그 워크플로가 들어가는 폴더(cd pipeline · working-directory:) 기준
    wds = [""] + [w.strip("\"'") for w in re.findall(r"working-directory:\s*(\S+)", t) + re.findall(r"\bcd\s+([\w./-]+)", t)]
    for ln in t.splitlines():
        if ln.strip().startswith("#"):
            continue
        for f in re.findall(r"\b(?:python3?|bash|sh)\s+([\w./-]+\.(?:py|sh))\b", ln):
            if not any(os.path.exists(os.path.join(ROOT, w, f)) for w in wds):
                _miss.append(f"{n}: {f}")
ck("uses: …@main 의 워크플로 · python/bash 로 부르는 파일이 전부 있다", not _miss, str(_miss))

print("\n── 6. 집 장비(Spark) 주소는 시크릿으로만(공개 레포 · 12/12) ──")
_sp = {n: [ln.split(" #")[0] for ln in t.splitlines() if "WBSPARK_BASE:" in ln] for n, t in flows.items()}
_sp = {n: v for n, v in _sp.items() if v}
ck("WBSPARK_BASE 를 쓰는 워크플로(쇼츠·라디오·깊이 보기)는 시크릿에서 받는다 · 주소 기본값을 적지 않는다(로그에 찍힌다)",
   sorted(_sp) == ["fortune-lf27-run.yml", "shorts.yml", "wb-radio.yml"]
   and all("secrets.WBSPARK_BASE" in ln and "http" not in ln and "'" not in ln for v in _sp.values() for ln in v), str(_sp))
sys.path.insert(0, os.path.join(ROOT, "pipeline"))
import wbspark  # noqa: E402
_os_env = os.environ.pop("WBSPARK_BASE", None)
ck("코드에도 주소 기본값이 없다(wbspark.DEFAULT_BASE 빈칸 · 시크릿이 없으면 Spark 없이 간다)",
   wbspark.DEFAULT_BASE == "" and wbspark._base() == "")
if _os_env is not None:
    os.environ["WBSPARK_BASE"] = _os_env

print()
if FAIL:
    print(f"❌ 실패 {FAIL}건")
    sys.exit(1)
print("✅ 전부 통과")
