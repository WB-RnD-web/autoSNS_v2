# -*- coding: utf-8 -*-
"""새 화질 쇼츠(story3d/real) 오프라인 테스트 — 편 검사 · 날짜표 · 설명란 · 워크플로. 블렌더는 안 부른다.

실행: python tools/test_real_shorts.py
"""
from __future__ import annotations

import ast
import datetime as dt
import json
import os
import re
import subprocess
import sys
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RD = os.path.join(ROOT, "story3d", "real")
sys.path.insert(0, os.path.join(ROOT, "story3d"))
sys.path.insert(0, RD)
import daily as D  # noqa: E402
import short as S  # noqa: E402

FAIL = 0


def ck(name: str, ok: bool, got=None) -> None:
    global FAIL
    print(("✅ " if ok else "❌ ") + name + ("" if ok else f"\n     → {got}"))
    FAIL += not ok


def at(s: str) -> dt.datetime:
    return dt.datetime.strptime(s, "%Y-%m-%d %H:%M").replace(tzinfo=D.KST)


def rd(*p) -> str:
    with open(os.path.join(ROOT, *p), encoding="utf-8") as f:
        return f.read()


print("── 편 ──")
PLAN = json.loads(rd("story3d", "real", "plan.json"))
EPS = sorted(d for d in os.listdir(os.path.join(RD, "eps")) if os.path.isdir(os.path.join(RD, "eps", d)))
on = [dt.date.fromisoformat(x["on"]) for x in PLAN]
ck("날짜표: 하루 한 편씩 이어지고 같은 편이 없다", all(b - a == dt.timedelta(days=1) for a, b in zip(on, on[1:])) and len({x["slug"] for x in PLAN}) == len(PLAN), PLAN)
ck("날짜표의 편이 다 있다(찍을 편 또는 만들어 둔 영상)", all(D.episode(x["slug"]) for x in PLAN), [x["slug"] for x in PLAN if not D.episode(x["slug"])])
for e in EPS:
    p = os.path.join(RD, "eps", e)
    er = S.check(p)
    t = ast.parse(rd("story3d", "real", "eps", e, "scene.py"))
    fn = {n.name for n in t.body if isinstance(n, ast.FunctionDef)}
    src = rd("story3d", "real", "eps", e, "scene.py")
    nm = set(re.findall(r'"([a-z]\w*)"', re.search(r"def cuts\(T\):(.*?)\n\n", src, re.S).group(1)))
    if not {"cuts", "labels"} <= fn or not nm or {f"shot_{x}" for x in nm} - fn:
        er.append(f"장면 함수가 모자라다: {sorted({f'shot_{x}' for x in nm} - fn) or 'cuts/labels'}")
    lb = re.search(r"def labels\(T\):(.*?)\n\n", src, re.S).group(1)
    if re.search(r"[A-Za-z]등급|긴 영상|구독", lb):
        er.append("이름표에 안 쓰기로 한 말")
    ck(f"{e}: 대사 · 자막 · 제목 · 소리 · 장면", not er, er)
for x in PLAN:
    if D.ready(x["slug"]):
        d = D.episode(x["slug"])
        ck(f"{x['slug']}: 만들어 둔 영상 정보", bool(d.get("title") and d.get("about") and d.get("tags") and d.get("sources")) and 15 <= d.get("sec", 0) <= 60 and not S.BAN.search(d["title"] + d["about"])
           and os.path.getsize(D.ready(x["slug"])) > 1e6, d)
ti = [D.episode(x["slug"])["title"] for x in PLAN]
ck("제목이 다 다르고 60자 안", len(set(ti)) == len(ti) and all(len(t) <= 60 for t in ti), ti)

# 짝이 되는 긴 영상이 먼저 공개돼야 관련 동영상으로 고를 수 있다(2027-01-01 사용자 "순서랑 목록 PR")
SK = {x["slug"]: f"{x['on']}-{(x.get('at') or '20:00').replace(':', '')}" for x in json.loads(rd("story3d", "stock.json")) if isinstance(x, dict) and x.get("on")}
pr = {x["slug"]: (D.key(dt.date.fromisoformat(x["on"])), D.episode(x["slug"]).get("pair")) for x in PLAN}
ck("쇼츠마다 짝이 되는 긴 영상이 있다", all(b for _, b in pr.values()), [s for s, (_, b) in pr.items() if not b])
ck("긴 영상이 쇼츠보다 먼저 나간다(1/3부터 · 레포에 있는 편)", all(SK[b] < a for a, b in pr.values() if b in SK and a >= "2027-01-03"), [(s, a, SK.get(b)) for s, (a, b) in pr.items() if b in SK and SK[b] >= a])

print("── 날짜표대로 고르기 ──")
R = [{"on": "2026-12-31", "slug": "a"}, {"on": "2027-01-01", "slug": "b", "only": True}, {"on": "2027-01-02", "slug": "c"}]
st = lambda **k: {"done": {s: {"slug": v} for s, v in k.items()}}  # noqa: E731
P = lambda t, s=None, **k: D.plan(s or st(), at(t), rows=R, **k)  # noqa: E731
ck("너무 이르면 쉰다", P("2026-12-29 20:00")["go"] == 0)
ck("42시간 앞부터 만든다", (P("2026-12-30 08:00")["slug"], P("2026-12-30 08:00")["slot"]) == ("a", "2026-12-31-1800"), P("2026-12-30 08:00"))
A_ = {"done": {"2026-12-31-1800": {"slug": "a"}}}
ck("만든 편은 건너뛰고 다음 날 것", P("2026-12-31 06:00", A_)["slug"] == "b", P("2026-12-31 06:00", A_))
ck("놓친 편은 날짜표가 빈 뒷날로", D.calendar(st(), at("2027-01-01 08:00"), R) == {"2027-01-01-1800": "b", "2027-01-02-1800": "c", "2027-01-03-1800": "a"}, D.calendar(st(), at("2027-01-01 08:00"), R))
ck("그날 이야기(only)는 그날이 지나면 안 낸다", "b" not in D.calendar(st(), at("2027-01-01 17:00"), R).values())
ck("다른 날 먼저 나간 편의 날은 놓친 편이 쓴다", D.calendar({"done": {"2026-12-31-1800": {"slug": "c"}}}, at("2026-12-31 20:00"), R) == {"2027-01-01-1800": "b", "2027-01-02-1800": "a"}, D.calendar({"done": {"2026-12-31-1800": {"slug": "c"}}}, at("2026-12-31 20:00"), R))
ck("공개까지 두 시간 반이 안 남으면 그 칸은 넘긴다", D.calendar(st(), at("2026-12-31 16:00"), R).get("2026-12-31-1800") is None)
full = {"done": {f"2027-01-0{i}-1800": {"slug": s} for i, s in enumerate("abc", 1)}}
ck("날짜표도 곳간도 비면 쉰다(새로 쓰는 건 wb-real-write.yml)", D.plan(full, at("2027-01-05 08:00"), rows=R)["go"] == 0 and "곳간" in D.plan(full, at("2027-01-05 08:00"), rows=R)["why"])
ck("손으로 고르면 제 칸에", P("2026-12-29 09:00", slug="c") == {"go": 1, "slot": "2027-01-02-1800", "slug": "c", "why": "손으로 고른 편"}, P("2026-12-29 09:00", slug="c"))
# 하루 두 번만 깨도(GitHub 예약 실측) 2주를 다 채우나 · 가끔 실패해도
for name, bad in (("하루 두 번만 깨도 14편이 제날짜에", lambda i: False), ("세 번에 한 번 실패해도 14편이 다 나간다", lambda i: i % 3 == 1)):
    s, t, i = {"done": {}}, at("2026-12-30 03:00"), 0
    while t < at("2027-01-25 00:00"):
        r = D.plan(s, t)
        if r["go"]:
            if not bad(i):
                s["done"][r["slot"]] = {"slug": r["slug"]}
            i += 1
        t += dt.timedelta(hours=11)
    want = {D.key(dt.date.fromisoformat(x["on"])): x["slug"] for x in PLAN}
    got = {k: v["slug"] for k, v in s["done"].items()}
    ck(name, got == want if not bad(1) else set(got.values()) == set(want.values()), got)

print("── 올리기 ──")
bad_ds = []
for x in PLAN:
    ds = D.description(D.episode(x["slug"]), D.key(dt.date.fromisoformat(x["on"])))
    if not ("찾아본 곳" in ds and "OpenStreetMap" in ds and "Copernicus" in ds and D.marker(D.key(dt.date.fromisoformat(x["on"]))) in ds and len(ds) <= 4900
            and not re.search(r"[<>]", ds) and not S.BAN.search(ds.split("찾아본 곳")[0])):
        bad_ds.append(x["slug"])
ck("설명란: 찾아본 곳 · 지도 출처 · 표시가 다 있다", not bad_ds, bad_ds)
out = subprocess.run([sys.executable, os.path.join(RD, "daily.py"), "plan", "--state", os.path.join(RD, "없는폴더"), "--slug", PLAN[0]["slug"]], capture_output=True, text=True)
ck("plan 은 KEY=값 줄만 낸다", out.returncode == 0 and all(re.fullmatch(r"\w+=.*", q) for q in out.stdout.splitlines()) and "ready=0" in out.stdout, out.stdout + out.stderr)

print("── 관련 동영상 달 목록 ──")
LS = {"done": {"2027-01-03-1800": {"slug": "ice-dam", "title": "쇼츠 [하나] | 둘", "video_id": "AAA"}, "2027-01-04-1800": {"slug": "walk-globe", "title": "쇼츠 둘", "video_id": "BBB"}}}
LT = {"done": {"2026-12-27-1250": {"slug": "peace-dam", "title": "긴 영상 하나", "video_id": "CCC"}}}
md = D.links(LS, LT)
row = [q for q in md.splitlines() if q.startswith("| 1월")]
ck("쇼츠마다 편집 주소와 짝 영상 · 새것이 위 · 표가 안 깨진다", len(row) == 2 and "video/BBB/edit" in row[0] and "아직 만드는 중" in row[0] and "video/AAA/edit" in row[1] and "youtu.be/CCC" in row[1]
   and "12월 27일 12:50" in row[1] and r"\[하나\] \| 둘" in row[1] and all(len(re.findall(r"(?<!\\)\|", q)) == 5 for q in row), row)
ck("기록이 비어도 안 멈춘다", "관련 동영상" in D.links({"done": {}}, {}))

print("── 워크플로 ──")
Y = rd(".github", "workflows", "wb-real.yml")
job = {m.group(1): m.group(2) for m in re.finditer(r"(?m)^  (\w+):\n((?:    .*\n|\n)+)", Y[Y.index("\njobs:"):])}
ck("일 일곱을 다 본다", list(job) == ["plan", "prep", "shoot", "finish", "upload", "failed", "links"], list(job))
ck("비밀은 올리는 일에만", all("secrets." not in b for j, b in job.items() if j != "upload") and "secrets.YT_TOKEN_JSON" in job["upload"], list(job))
ck("쓰기 권한은 기록을 적는 일 셋에만 · 푸시로는 안 돈다", all("contents: write" in job[j] for j in ("upload", "failed", "links")) and Y.count("contents: write") == 3 and "push:" not in Y.split("jobs:")[0])
ck("끄는 변수 · 손으로 돌리면 안 올리는 게 기본", "vars.REAL_SHORTS || '1') != '0'" in Y and re.search(r"no_upload:.*?default: true", Y, re.S) is not None)
ck("목록은 PR 에서 안 쓰고, 달라진 게 없으면 커밋하지 않는다", "github.event_name != 'pull_request'" in job["links"] and "달라진 게 없다" in rd("story3d", "real", "push_state.sh"))
ck("입력값을 셸에 바로 끼워 넣지 않는다", not re.search(r"run: .*\$\{\{ *(inputs|github\.event)", Y) and not any("${{ inputs" in r for r in re.findall(r"run: \|\n((?:          .*\n|\n)+)", Y)))
sh = rd("story3d", "real", "push_state.sh")
ck("기록은 앞 커밋에 잇는다(강제로 안 덮는다)", not re.search(r"push .*(--force|-f\b|\+)", sh) and '"$COMMIT:refs/heads/$B"' in sh and '"${P[@]}"' in sh)
with tempfile.TemporaryDirectory() as tmp:                 # 두 일이 같은 때에 적어도 서로 지우지 않는다(진짜 git 으로)
    g = lambda *c, cwd=tmp: subprocess.run(["git", *c], cwd=cwd, capture_output=True, text=True, env=dict(os.environ, GIT_AUTHOR_NAME="t", GIT_AUTHOR_EMAIL="t@t", GIT_COMMITTER_NAME="t", GIT_COMMITTER_EMAIL="t@t"))  # noqa: E731
    g("init", "-q", "--bare", "far")
    g("clone", "-q", "far", "me")
    me = os.path.join(tmp, "me")
    with open(os.path.join(me, "README.md"), "w") as h:      # main 에도 README.md 가 있다(1/2: 그래서 목록을 못 적었다)
        h.write("main 것")
    g("add", "README.md", cwd=me)
    g("commit", "-q", "-m", "main", cwd=me)

    def put(name, files, *what):
        d = os.path.join(tmp, name)
        for f, t in files.items():
            os.makedirs(os.path.dirname(os.path.join(d, f)) or d, exist_ok=True)
            with open(os.path.join(d, f), "w") as h:
                h.write(t)
        return subprocess.run(["bash", os.path.join(RD, "push_state.sh"), d, "글", *what], cwd=me, capture_output=True, text=True, env=dict(os.environ, RUNNER_TEMP=tmp)).returncode
    see = lambda: {f: g("--git-dir=far", "show", "data/real:" + f).stdout for f in g("--git-dir=far", "ls-tree", "-r", "--name-only", "data/real").stdout.split()}  # noqa: E731
    r1 = put("a", {"state.json": "1", "bot.json": "1", "draft/x.json": "d"}, "state.json", "bot.json", "draft")
    r2 = put("b", {"state.json": "1", "bot.json": "2", "eps/n/scene.py": "s"}, "bot.json", "eps", "draft")       # 쓰는 일: state.json 은 옛것을 들고 있다
    r3 = put("c", {"state.json": "9", "bot.json": "1"}, "state.json")                                              # 올리는 일: bot.json 은 옛것을 들고 있다
    ck("같은 때에 적어도 서로 지우지 않는다 · 없앤 폴더는 없어진다", [r1, r2, r3] == [0, 0, 0] and see() == {"state.json": "9", "bot.json": "2", "eps/n/scene.py": "s"}, [r1, r2, r3, see()])
    r4 = [put(n, {"state.json": "9", "README.md": t}, "README.md") for n, t in (("e", "목록 1"), ("f", "목록 2"))]
    with open(os.path.join(me, "README.md")) as h:
        ck("main 과 이름이 같은 파일(README.md)도 거듭 고쳐 적는다 · main 것은 그대로다", r4 == [0, 0] and see().get("README.md") == "목록 2" and see()["state.json"] == "9" and h.read() == "main 것", [r4, see()])
    ck("무엇을 바꿨는지 안 적으면 안 민다", put("d", {"state.json": "0"}) != 0)
ck("찍는 도구 문법", all(ast.parse(rd("story3d", "real", f)) for f in ("kit.py", "props.py", "place.py", "render.py", "short.py", "daily.py")))

print("✅ 전부 통과" if not FAIL else f"❌ {FAIL}개 실패")
sys.exit(1 if FAIL else 0)
