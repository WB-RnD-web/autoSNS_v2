# -*- coding: utf-8 -*-
"""저녁 6시 쇼츠를 쓰는 봇(tools/real_api.py)과 곳간(story3d/real/daily.py) 오프라인 테스트 — API 도 블렌더도 안 부른다.

실행: python tools/test_real_api.py
"""
from __future__ import annotations

import datetime as dt
import json
import os
import re
import shutil
import sys
import tempfile
import types

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
import real_api as R  # noqa: E402

D, G, A = R.D, R.G, R.A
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


OK = "def cuts(T):\n    return [('a', 0, T.end)]\n\n\ndef shot_a(T, t0, dur):\n    from kit import World\n    import props as Q\n    w = World(37, 127)\n    return w\n"
print("── 장면 코드 검사 ──")
bad = {
    "파일 읽기": "open('x')", "실행": "exec('1')", "안쪽 이름": "().__class__", "이름으로 꺼내기": "getattr(w, 'x')", "블렌더 명령": "bpy.ops.wm.quit_blender()",
    "numpy 로 읽기": "np.load('x')", "numpy 로 쓰기": "np.savetxt('x', [])", "kit 을 지나 os 로": "Q.os.environ", "그림 저장": "im.save_render('x')", "집 폴더": "a = '/home/runner/x'", "주소": "a = 'https://a.b'",
    "글 코드 넣기": "bpy.data.texts.new('x')", "돌려 쓰는 이름": "setattr(w, n, 1)",
}
miss = [k for k, v in bad.items() if not G.problems(OK.replace("    return w\n", f"    {v}\n    return w\n"))]
ck("위험한 것은 다 막는다", not miss, miss)
ck("밖에서 부르기 · 다른 모듈 · 데코레이터도 막는다", all(G.problems(x + OK) for x in ("import os\n", "from subprocess import run\n", "x = print(1)\n", "print(1)\n", "import scipy\n", "from kit import World\n")) and G.problems(OK.replace("def cuts", "@print\ndef cuts")) != [])
ck("사람을 직접 빚으면 막고 소품은 지나간다", R.people('x = w.paint("skin", (.5, .3, .2))') != [] and R.people(OK + 'Q.hanbok(w, (0, 0, 0))') == [] and "Q.hanbok(" in rd("story3d", "real", "GUIDE.md"))
ck("멀쩡한 코드는 지난다", G.problems(OK) == [], G.problems(OK))
eps = os.path.join(ROOT, "story3d", "real", "eps")
got = {s: G.problems(rd("story3d", "real", "eps", s, "scene.py")) for s in R.EXAMPLES if s != "seoul-sea"}
ck("모델에게 보여 주는 본보기도 검사를 지난다", not any(got.values()), got)
ck("본보기에 막힌 것이 있으면 안 보여 준다", "bpy.ops" not in R.scene_system().split("# 본보기", 1)[1], re.findall(r".*bpy\.ops.*", R.scene_system().split("# 본보기", 1)[1]))
P = G.places("PLACES = [('place', 'near', 37.5, 126.9, 14, 2, 2), ('town', 'b', (126.9, 37.5, 126.95, 37.54))]\n" + OK)
ck("땅 목록은 돌리지 않고 읽는다", len(P) == 2 and not G.place_problems(P), P)
ck("땅 적기가 틀리면 알려 준다", all(G.place_problems([x]) for x in (("place", "A b", 37, 127, 14, 2), ("place", "a", 37, 127, 19, 2), ("town", "b", (126, 37, 127, 38)), ("sky", "x"), ("town", "b", (1, 2, 3)))))

print("── 대본 검사 ──")
LONG = {"title": "언덕을 갈라 보니 얼음 방이 나왔어요", "sources": [{"title": "가", "url": "https://x.y"}, {"title": "나"}]}
say = ["저 언덕 속에, 한여름에 쓸 얼음이 들어 있었어요.", "무덤처럼 생겼는데, 문을 열면 찬 바람이 나와요.", "겨울에 강에서, 두껍게 언 얼음을 떠다 날랐거든요.",
       "돌로 천장을 둥글게 쌓고, 위에는 흙을 덮었어요.", "더운 바람은, 천장 구멍으로 빠져나가고요.", "바닥은 비스듬해서, 녹은 물이 저절로 흘러 나가요.", "그러니까 그 시절에도, 여름에 얼음을 먹었다는 얘기예요."]
X = {"slug": "ice-hill", "title": "언덕 문을 열었더니 찬 바람이 나와요", "head": "저 언덕 속에|<b>얼음 방</b>", "head_until": 1, "about": "경주 언덕 속을 열어 봤어요.", "tags": ["얼음"],
     "lines": [{"say": s, "show": "얼음 <b>방</b>|이에요"} for s in say],
     "shots": [{"name": "hill", "lines": [0, 1], "see": "풀 언덕을 낮은 데서 올려다보며 천천히 다가간다. 문이 열리고 하얀 김이 바닥으로 흘러나온다."},
               {"name": "river", "lines": [2], "see": "꽁꽁 언 강 위에서 네모난 얼음이 하나씩 떠올라 달구지에 실린다. 눈발이 날린다."},
               {"name": "room", "lines": [3, 4, 5, 6], "see": "둥근 돌천장 아래 얼음이 층층이 쌓여 있고, 바닥 홈으로 물이 가늘게 흘러 나간다."}]}
with tempfile.TemporaryDirectory() as tmp:
    chk = lambda **k: R.check_draft(R.pack(dict(X, **k), {"pick": "seokbinggo-inside"}, LONG), tmp, "얼음 1738년", [], LONG["title"])  # noqa: E731
    ck("괜찮은 대본은 지난다", chk() == [], chk())
    ck("주소 없는 자료는 빼고, 짝과 꼴을 적는다", (q := R.pack(X, {"pick": "p"}, LONG))["pair"] == "p" and len(q["sources"]) == 1 and q["scenes"][0]["lines"][0]["gap"] == .12)
    ln = lambda i, **k: {"lines": [dict(x, **k) if j == i else x for j, x in enumerate(X["lines"])]}  # noqa: E731
    bads = {"긴 영상에 없는 숫자": ln(3, show="<b>1999년</b>에|지었어요"), "읽는 말에 숫자": ln(2, say="얼음이 30장이나, 들어갔어요 정말로요."), "안내 말": ln(6, say="나머지 얘기는 긴 영상에 있어요. 꼭 보세요 다들."),
            "자막이 길다": ln(1, show="이것은 아주아주 길어서 넘치는 자막"), "줄이 적다": {"lines": X["lines"][:5]}, "긴 영상과 같은 제목": {"title": LONG["title"]},
            "장면이 줄을 빠뜨렸다": {"shots": X["shots"][:2]}, "제목 줄이 셋": {"head": "가|나|다"}, "이름": {"slug": "얼음"}, "빈 설명": {"about": ""}}
    miss = [k for k, v in bads.items() if not chk(**v)]
    ck("틀린 대본은 다 걸린다", not miss, miss)

print("── 소리 · 사진 시각 ──")
d = {"amb": [["wind", "L0", "D", .07]], "cues": []}
ck("소리를 읽어 편에 넣는다", R.sounds('```json\n{"amb":[["sea","L0","D",0.1]],"cues":[["L2+.7","thud",0.4,60,0.5]]}\n```', d, 7) == [] and d["amb"][0][0] == "sea" and len(d["cues"]) == 1, d)
d2 = {"amb": [["wind", "L0", "D", .07]], "cues": []}
ck("시각을 숫자로만 적어도 읽는다(1/1 시험에서 나왔다)", R.sounds('```json\n{"amb":[["sea",0,"D",0.1]],"cues":[[1.5,"thud",0.4,60]]}\n```', d2, 7) == [] and d2["amb"][0][1] == "+0" and d2["cues"][0][0] == "+1.5", d2)
ck("없는 소리 · 없는 줄 · 너무 큰 소리는 거른다", all(R.sounds('```json\n{"amb":[["sea","L0","D",0.1]],"cues":[' + c + ']}\n```', dict(d), 7) for c in ('["L1","boom",0.3]', '["L9","thud",0.3]', '["L1","thud",3]', '["언제","thud",0.3]')))
tm = {"dur": 30., "L": [{"s": .25 + 4 * i, "e": 3.8 + 4 * i} for i in range(7)]}
ts = R.times(tm)
ck("줄마다 두 장(첫 줄은 2.5초쯤을 하나 더), 그 줄 안에서", len(ts) == 15 and ts[1] == (0, 2.5) and all(tm["L"][i]["s"] <= t < (tm["L"][i + 1]["s"] if i < 6 else 30) for i, t in ts), ts)
ck("제일 오래 걸리는 한 대로 시간을 잰다(한 장면만 느려도 안다)", [round(x) for x in R.slowest([(600, 10.), (192, 100.)])] == [100, 110], R.slowest([(600, 10.), (192, 100.)]))
with tempfile.TemporaryDirectory() as w:
    A.jsave(os.path.join(w, "timing.json"), [tm])
    two = OK + "\n\ndef shot_b(T, t0, dur):\n    x = 1\n    return x\n"
    k1, k2, k3 = R.keys(two, w), R.keys(two.replace("x = 1", "x = 2"), w), R.keys("N = 3\n" + two, w)
    ck("고친 장면만 다시 찍는다 · 함께 쓰는 값이 바뀌면 다 찍는다", k1["a"] == k2["a"] and k1["b"] != k2["b"] and k3["a"] != k1["a"] and k3["b"] != k1["b"])
ck("답에서 코드를 꺼낸다", R.py_of("네\n```python\nx = 1\n```\n```json\n{}\n```") == "x = 1\n" and R.py_of("```json\n{}\n```") is None)

print("── 비밀 ──")
os.environ["ANTHROPIC_API_KEY"] = "sk-test"
rc, log = R.run([sys.executable, "-c", "import os; print(sorted(os.environ))"], tempfile.gettempdir(), 60)
ck("장면을 돌리는 환경에는 비밀이 없다", rc == 0 and "ANTHROPIC" not in log and "TOKEN" not in log and "REAL_GEO" in log, log)

print("── 처음부터 끝까지(묻는 것과 찍는 것은 흉내) ──")
NS = types.SimpleNamespace


class Client:
    """물음에 따라 정해 둔 답을 준다."""
    def __init__(s, **k):
        s.k, s.log = k, []
        s.messages = NS(stream=s.stream)

    def stream(s, **k):
        t = k["system"][0]["text"]
        kind = "pick" if t == R.PICKER else "write" if t == R.WRITER else "facts" if t == R.FACTS else "ear" if t == A.EAR else "judge" if t == R.JUDGE else "scene"
        s.log.append(kind)
        v = s.k.get(kind, "")
        v = v.pop(0) if isinstance(v, list) else v
        u = NS(input_tokens=1000, cache_creation_input_tokens=0, cache_read_input_tokens=0, output_tokens=s.k.get("out", 1000), server_tool_use=None)
        m = NS(content=[NS(type="text", text=v)], usage=u, stop_reason="end_turn")
        return NS(__enter__=lambda: 0, get_final_message=lambda: m) if False else Ctx(m)


class Ctx:
    def __init__(s, m): s.m = m
    def __enter__(s): return s
    def __exit__(s, *a): return None
    def get_final_message(s): return s.m


gd, pr, kt = rd("story3d", "real", "GUIDE.md"), rd("story3d", "real", "props.py"), rd("story3d", "real", "kit.py")
gone = (set(re.findall(r"Q\.(\w+)\(", gd)) - set(re.findall(r"^def (\w+)", pr, re.M))) | (set(re.findall(r"\bw\.(\w+)\(", gd)) - set(re.findall(r"^    def (\w+)", kt, re.M)))
ck("설명서에 적힌 소품과 도구가 다 있다", not gone, gone)
sky = set(re.findall(r'^    "(\w+)": dict\(lo=', kt, re.M))
ck("설명서의 하늘 이름이 도구와 같다", sky == set(re.findall(r"`(\w+)`", re.search(r"^- sky: .*$", gd, re.M).group(0))), sky)


ds = {"scenes": [{"lines": [{"say": "큰 물병으로 일억 병이요.", "show": "2리터로 <b>1억 병</b>이요"}, {"say": "", "show": "코끼리 <b>1,500마리</b>"}]}]}
ck("대본에 없는 숫자를 이름표에 못 쓴다", len(R.tags([("아파트 8층 높이", "병", 1., 2.)], ds)) == 1)
ck("대본에 있는 숫자와 그냥 이름은 된다", not R.tags([("<b>1억 병</b>", "병", 1., 2.), ("1500마리", "a", 1., 2.), ("미국", "b", 1., 2.)], ds))
bad = {}
for s_ in sorted(os.listdir(os.path.join(ROOT, "story3d", "real", "eps"))):
    e_ = os.path.join(ROOT, "story3d", "real", "eps", s_)
    if os.path.isfile(os.path.join(e_, "scene.py")):
        src = open(os.path.join(e_, "scene.py"), encoding="utf-8").read()
        lb = re.search(r"def labels\(T\):(.*?)\n\n\n", src, re.S)
        names = re.findall(r'\(\s*"([^"]+)", *"[^"]+", *', lb.group(1)) if lb else []
        x = R.tags([(n,) for n in names], A.jload(os.path.join(e_, "episode.json")))
        if x:
            bad[s_] = x
ck("이미 만든 편들은 이 검사에 안 걸린다(해돋이 시각은 사람이 천문연구원 표로 확인한 것)", set(bad) <= {"sun-first"}, bad)


J = lambda x: json.dumps(x, ensure_ascii=False)  # noqa: E731
SCENE = "```python\nPLACES = []\n\n\n" + OK + "```\n```json\n{\"amb\":[[\"wind\",\"L0\",\"D\",0.1]],\"cues\":[[\"L1\",\"thud\",0.3,60]]}\n```"
NEW = SCENE.replace("World(37, 127)", "World(38, 128)")
real = {k: getattr(R, k) for k in ("voice", "shoot", "pins", "longs", "long_text")}


def go(tmp: str, shoots: list, **k) -> tuple[dict, Client]:
    c = Client(**{**dict(pick=J({"pick": "seokbinggo-inside", "hook": "h", "see": "s"}), write=J(X), facts=J({"problems": []}), ear=J({"edits": []}), judge=J({"score": 4, "bad": [], "stay": "얼음이 나와서"}),
                         scene=[J({"places": [], "marks": [], "why": ""}), SCENE, "OK"]), **k})

    def voice(ep, work):
        A.jsave(os.path.join(work, "timing.json"), [tm])
        return tm
    R.voice, R.pins = voice, lambda ep, work: []
    R.shoot = lambda ep, work, out="look": shoots.pop(0) if len(shoots) > 1 else shoots[0]
    R.longs = lambda story, before: [{"slug": "seokbinggo-inside", "title": LONG["title"], "topic": "t", "about": "a", "video_id": "V", "day": "2026-12-31"}]
    R.long_text = lambda slug, story: (LONG, "얼음 1738년")
    return R.write(os.path.join(tmp, "ep"), os.path.join(tmp, "w"), os.path.join(tmp, "st"), os.path.join(tmp, "lo"), "", "", "2027-01-14-1800", client=c, batch=False), c


with tempfile.TemporaryDirectory() as tmp:
    r, c = go(tmp, [([], [], 10.)])
    ck("한 편이 끝까지 간다", r["ok"] and r["slug"] == "ice-hill" and r["pair"] == "seokbinggo-inside" and r["score"] == 4 and r["usd"] > 0, r)
    ck("차례대로 묻는다", c.log == ["pick", "write", "ear", "facts", "scene", "scene", "scene", "judge"], c.log)
    e = A.jload(os.path.join(tmp, "ep", "episode.json"))
    ck("소리와 짝이 편에 남는다", e["cues"] == [["L1", "thud", .3, 60]] and e["pair"] == "seokbinggo-inside", e)
    ck("열쇠는 묻는 쪽이 쥔 뒤 환경에서 지운다", "ANTHROPIC_API_KEY" not in os.environ)
    st = os.path.join(tmp, "st")
    os.makedirs(st, exist_ok=True)
    now = at("2027-01-10 09:00")
    D.stock(st, os.path.join(tmp, "ep"), now)
    b = D.bot(st)
    ck("곳간에 들어가고 돈이 적힌다", [q["slug"] for q in b["queue"]] == ["ice-hill"] and b["spend"]["2027-01"] == r["usd_now"] and D.episode("ice-hill", st)["title"] == X["title"] and os.path.isfile(os.path.join(st, "eps", "ice-hill", "scene.py")), b)
    D.stock(st, os.path.join(tmp, "ep"), now)
    ck("같은 이름이 또 오면 번호를 붙인다", [q["slug"] for q in D.bot(st)["queue"]] == ["ice-hill", "ice-hill-2"] and D.episode("ice-hill-2", st)["slug"] == "ice-hill-2")
    ck("한 번 쓴 긴 영상은 다시 안 고른다", "seokbinggo-inside" in D.pairs_used({"done": {}}, st))
with tempfile.TemporaryDirectory() as tmp:
    r, c = go(tmp, [([], [], 10.)], scene=[J({"places": [], "marks": [], "why": ""}), SCENE, SCENE, SCENE, SCENE, SCENE, SCENE])
    ck("기계 검사를 넘은 장면은 세 번까지만 스스로 다듬고 마지막 눈에게 넘긴다", r["ok"] and c.log.count("scene") == 1 + R.ENOUGH and c.log[-1] == "judge", c.log)
with tempfile.TemporaryDirectory() as tmp:
    w1 = [J({"problems": [{"line": "3", "level": "wrong", "why": "없는 말"}]})]
    r, c = go(tmp, [([], [], 10.)], facts=w1 + [J({"problems": []})])
    ck("긴 영상에 없는 말이 나오면 고쳐 쓰고 다시 견준다", r["ok"] and c.log[:6] == ["pick", "write", "ear", "facts", "write", "facts"], c.log)
with tempfile.TemporaryDirectory() as tmp:
    r, c = go(tmp, [([], [], 10.)], facts=w1[0])
    ck("끝까지 남으면 버린다", r.get("drop") and "없는 말" in r["why"] and "scene" not in c.log, r)
with tempfile.TemporaryDirectory() as tmp:
    r, c = go(tmp, [([], [], 10.)], judge=[J({"score": 2, "bad": [{"line": 1, "fix": "언덕이 안 보인다"}]}), J({"score": 2, "bad": [{"line": 1, "fix": "그대로다"}], "better": "after"})], scene=[J({"places": [], "marks": []}), SCENE, "OK", NEW, "OK"])
    ck("마지막 눈이 두 번 다 낮으면 버린다", not r["ok"] and r.get("drop") and c.log.count("judge") == 2, (r, c.log))
    st = os.path.join(tmp, "st")
    os.makedirs(st, exist_ok=True)
    for _ in range(2):
        D.stock(st, os.path.join(tmp, "ep"), now)
    b = D.bot(st)
    ck("버린 편도 돈은 적고, 두 번 버린 이야기는 다시 안 고른다", not b["queue"] and b["spend"]["2027-01"] > 0 and "seokbinggo-inside" in D.pairs_used({"done": {}}, st), b)
for side, want in (("before", "World(37, 127)"), ("after", "World(38, 128)")):
    with tempfile.TemporaryDirectory() as tmp:
        r, c = go(tmp, [([], [], 10.)], judge=[J({"score": 3, "bad": [{"line": 1, "fix": "얼음이 플라스틱 같다"}]}), J({"score": 3, "bad": [], "better": side})], scene=[J({"places": [], "marks": []}), SCENE, "OK", NEW, "OK"])
        with open(os.path.join(tmp, "ep", "scene.py"), encoding="utf-8") as f:
            ck(f"고치기 전과 뒤를 나란히 보고 나은 쪽을 올린다({side})", r["ok"] and want in f.read(), (r, c.log))
with tempfile.TemporaryDirectory() as tmp:
    r, c = go(tmp, [([], [], 10.), ([], [], 10.), (["화면이 까맣다"], [], 10.)], judge=[J({"score": 3, "bad": [{"line": 1, "fix": "얼음이 플라스틱 같다"}]})], scene=[J({"places": [], "marks": []}), SCENE, "OK", NEW, NEW, NEW])
    with open(os.path.join(tmp, "ep", "scene.py"), encoding="utf-8") as f:
        ck("고친 것이 다 막히면 처음 것을 그대로 올리고 또 매기지 않는다", r["ok"] and c.log.count("judge") == 1 and "World(37, 127)" in f.read(), (r, c.log))
for why, n_, okk in ((R.SLOW + "(한 대가 99분)", 1 + R.ROUNDS + 1, True), ("화면이 까맣다", 1 + R.ROUNDS, False)):
    with tempfile.TemporaryDirectory() as tmp:
        r, c = go(tmp, [([why], [], 10.)] * R.ROUNDS + [([], [], 10.)], scene=[J({"places": [], "marks": []})] + [SCENE] * 9)
        ck(f"느리기만 한 장면은 한 번 더 고치게 한다({why[:6]})", c.log.count("scene") == n_ and bool(r["ok"]) == okk, (r, c.log))
with tempfile.TemporaryDirectory() as tmp:
    r, c = go(tmp, [(["화면이 까맣다"], [], 10.)], scene=[J({"places": [], "marks": []})] + [SCENE] * 9)
    ck("끝까지 기계 검사를 못 넘으면 버린다", r.get("drop") and "기계 검사" in r["why"] and "judge" not in c.log, r)
jd = R.judge


def broke(bot, d, pics, label, before=()):
    if label.endswith("2"):
        raise A.Budget("한도")
    return jd(bot, d, pics, label)


for sc, want in ((3, True), (2, False)):                    # 1/1 시험: 3점을 받고 더 다듬다가 한도를 넘겼더니 통째로 버렸다
    with tempfile.TemporaryDirectory() as tmp:
        R.judge = broke
        r, c = go(tmp, [([], [], 10.)], judge=[J({"score": sc, "bad": [{"line": 1, "fix": "얼음이 플라스틱 같다"}]})], scene=[J({"places": [], "marks": []}), SCENE, "OK", NEW, "OK"])
        R.judge = jd
        with open(os.path.join(tmp, "ep", "scene.py"), encoding="utf-8") as f:
            ck(f"더 다듬다가 한도를 넘으면 먼저 점수 받은 것으로 간다({sc}점)", bool(r["ok"]) == want and "World(37, 127)" in f.read(), (r, c.log))
with tempfile.TemporaryDirectory() as tmp:
    r, c = go(tmp, [([], [], 10.)], out=200000)
    ck("편 한도를 넘으면 멈춘다", r.get("drop") and "Budget" in r["why"], r)
with tempfile.TemporaryDirectory() as tmp:
    r, c = go(tmp, [([], [], 10.)], scene=["엉뚱한 말"] * 9)
    st = os.path.join(tmp, "st")
    os.makedirs(st, exist_ok=True)
    D.stock(st, os.path.join(tmp, "ep"), now)
    ck("고장으로 멈춘 편은 이어 쓰게 남긴다", not r["ok"] and not r.get("drop") and os.path.isfile(os.path.join(st, "draft", "episode.json")) and D.bot(st)["drops"] == {}, r)
    r2, c2 = go(tmp, [([], [], 10.)])
    ck("이어서 하면 대본은 다시 안 쓴다", r2["ok"] and "write" not in c2.log and r2["usd"] > r2["usd_now"], (r2, c2.log))
for k, v in real.items():
    setattr(R, k, v)

print("── 날짜와 돈 ──")
PLAN = json.loads(rd("story3d", "real", "plan.json"))
none = {"queue": [], "spend": {}, "drops": {}, "log": [], "pace": 1}
done = {"done": {D.key(dt.date.fromisoformat(x["on"])): {"slug": x["slug"]} for x in PLAN}}
qs = lambda n: dict(none, queue=[{"slug": f"q{i}", "pair": f"p{i}"} for i in range(n)])  # noqa: E731
C = D.calendar({"done": {}}, at("2027-01-02 21:00"), None, D.waiting({"done": {}}, qs(4)), 1)
ck("날짜표가 끝나면 곳간 것이 쓴 차례대로 이어 나간다", [C.get(f"2027-01-{d}-1800") for d in (14, 15, 16, 17)] == ["q0", "q1", "q2", "q3"] or [v for v in C.values() if v[0] == "q"] == ["q0", "q1", "q2", "q3"], C)
C2 = D.calendar(done, at("2027-01-14 21:00"), None, ["q0", "q1", "q2"], 2)
ck("이틀에 한 편이면 하루씩 건너뛴다", list(C2) == ["2027-01-15-1800", "2027-01-17-1800", "2027-01-19-1800"], C2)
ck("표 쇼츠와 견줘 스스로 줄이고 늘린다 · 아예 끄지는 않는다", [D.pace(x, 2) for x in (None, 1.2, .6, .5, .3, .1)] == [2, 1, 1, 2, 2, 3])
n = lambda b, s, t, **k: D.need(done, b, {"spend": {"2027-01": s, "2027-02": s}}, at(t), **k)  # noqa: E731
ck("곳간이 비었으면 쓴다", n(none, 40, "2027-01-14 21:00")["go"] == 1 and n(none, 40, "2027-01-14 21:00")["slot"] == "2027-01-15-1800", n(none, 40, "2027-01-14 21:00"))
ck("닷새 앞까지 차 있으면 쉰다", n(qs(5), 40, "2027-01-14 21:00")["go"] == 0 and n(qs(5), 40, "2027-01-14 21:00", force=True)["go"] == 1)
ck("이달 몫을 다 쓰면 쉰다", n(dict(none, spend={"2027-02": 38.}), 100, "2027-02-14 21:00")["go"] == 0, n(dict(none, spend={"2027-02": 38.}), 100, "2027-02-14 21:00"))
ck("달 끝에 크레딧이 남으면 두 주 앞까지 채운다", n(qs(6), 70, "2027-01-23 21:00")["go"] == 1 and n(dict(qs(6), spend={"2027-01": 40.}), 70, "2027-01-23 21:00")["go"] == 1, n(qs(6), 70, "2027-01-23 21:00"))
ck("긴 영상이 다 써 가면 달 끝에도 더 안 쓴다", n(dict(qs(6), spend={"2027-01": 34.}), 130, "2027-01-23 21:00")["go"] == 0, n(dict(qs(6), spend={"2027-01": 34.}), 130, "2027-01-23 21:00"))
ck("합쳐서 200달러를 넘길 것 같으면 손으로 시켜도 안 쓴다", n(dict(none, spend={"2027-01": 40.}), 154, "2027-01-28 21:00", force=True)["go"] == 0)
ck("미리 만든 편이 많이 남았어도 곳간이 텅 비었으면 한 편은 써 둔다", [D.need({"done": {}}, x, {}, at("2027-01-02 09:00"))["go"] for x in (none, qs(1))] == [1, 0])
fail = lambda d, k: dict(none, log=[{"day": d, "ok": False}] * k)  # noqa: E731
ck("하루에 세 번 이어서 못 쓰면 그날은 쉬고 다음 날 다시 쓴다", [n(x, 40, "2027-01-14 21:00")["go"] for x in (fail("2027-01-14", 2), fail("2027-01-14", 3), fail("2027-01-13", 3))] == [1, 0, 1])
with tempfile.TemporaryDirectory() as st:
    A.jsave(os.path.join(st, "bot.json"), {k: v for k, v in qs(2).items()})
    say = [D.failed(st, x) for x in ("q0", "walk-globe")]
    w1 = D.waiting({"done": {}}, D.bot(st))
    D.failed(st, "q0")
    ck("찍다가 두 번 실패한 편은 건너뛰고 다음 편으로 간다 · 레포의 편은 안 센다", w1 == ["q0", "q1"] and D.waiting({"done": {}}, D.bot(st)) == ["q1"] and "아니다" in say[1], [say, w1])
# 석 달을 통째로 돌려 본다: 봇은 하루 네 번 깨고, 한 편에 1.3달러, 여섯 번에 한 번은 버린다
s, b, t, i, lng = json.loads(json.dumps(done)), json.loads(json.dumps(none)), at("2027-01-14 01:00"), 0, {}
while t < at("2027-04-15 00:00"):
    m = f"{t:%Y-%m}"
    lng[m] = min(150., lng.get(m, 0.) + 150 / 30 / 4)
    for _ in range(3):
        if not D.need(s, b, {"spend": lng}, t)["go"]:
            break
        i += 1
        b["spend"][m] = b["spend"].get(m, 0) + 1.3
        if i % 6:
            b["queue"].append({"slug": f"z{i}", "pair": f"y{i}"})
    p = D.plan(s, t, b=b)
    if p["go"]:
        s["done"][p["slot"]] = {"slug": p["slug"]}
    t += dt.timedelta(hours=6)
days = [dt.date(2027, 1, 14) + dt.timedelta(days=k) for k in range(90)]
gap = [str(x) for x in days if D.key(x) not in s["done"]]
tot = {m: round(lng[m] + b["spend"].get(m, 0), 1) for m in lng}
ck("석 달 내내 날마다 나간다(끝나는 날이 없다)", not gap, gap)
ck("달마다 다 합쳐 200달러를 안 넘는다", all(v <= 197.5 for v in tot.values()), (tot, b["spend"]))

with tempfile.TemporaryDirectory() as st:                  # 실행기에서 부르는 그대로
    import subprocess
    shutil.copytree(os.path.join(eps, "walk-globe"), os.path.join(st, "eps", "zz-bot"))
    A.jsave(os.path.join(st, "state.json"), {"done": {}})
    A.jsave(os.path.join(st, "bot.json"), {"queue": [{"slug": "zz-bot", "pair": "x"}]})
    q = lambda s: dict(x.split("=", 1) for x in subprocess.run([sys.executable, os.path.join(ROOT, "story3d", "real", "daily.py"), "plan", "--state", st, "--slug", s], capture_output=True, text=True).stdout.splitlines())  # noqa: E731
    o1, o2 = q("zz-bot"), q("walk-globe")
    ck("봇이 쓴 편은 기록 브랜치 폴더에서 꺼내고 검사 표시가 붙는다", o1.get("go") == "1" and o1.get("bot") == "1" and os.path.isfile(os.path.join(o1["folder"], "scene.py")), o1)
    ck("레포의 편은 레포에서 꺼낸다", o2.get("bot") == "0" and o2["folder"].endswith(os.path.join("eps", "walk-globe")), o2)

print("── 성적 읽기 ──")
mk = lambda day, v, **k: dict({"niche": "own_wb", "dur": 30, "pub": f"{day}T09:00:00Z", "views": {f"{(dt.date.fromisoformat(day) + dt.timedelta(days=x))}T09": int(v * x / 2) for x in (1, 2, 3)}}, **k)  # noqa: E731
reg = {f"T{i}": mk(f"2027-01-{i:02d}", 1000) for i in range(5, 15)}
reg.update({f"S{i}": mk(f"2027-01-{i:02d}", 450) for i in range(5, 12)})
reg["L"] = mk("2027-01-07", 90000, dur=300)
ds = {"done": {f"2027-01-{i:02d}-1800": {"slug": f"s{i}", "video_id": f"S{i}"} for i in range(5, 12)}}
x, k = D.score(ds, reg, at("2027-01-16 09:00"))
ck("장면 쇼츠를 표 쇼츠와만 견준다(긴 영상은 안 센다)", k == 7 and abs(x - .45) < .02 and D.pace(x) == 2, (x, k))
ck("다섯 편이 안 되면 판단하지 않는다", D.score({"done": dict(list(ds["done"].items())[:3])}, reg, at("2027-01-16 09:00"))[0] is None)

print("── 워크플로 ──")
Y = rd(".github", "workflows", "wb-real-write.yml")
job = {m.group(1): m.group(2) for m in re.finditer(r"(?m)^  (\w+):\n((?:    .*\n|\n)+)", Y[Y.index("\njobs:"):])}
ck("일 셋", list(job) == ["write", "save", "next"], list(job))
ck("API 열쇠는 쓰는 단계 하나에만 · 유튜브 토큰은 없다", Y.count("secrets.") == 1 and "secrets.ANTHROPIC_API_KEY" in job["write"] and "YT_" not in Y)
ck("쓰기 권한은 곳간에 넣는 일에만 · 그 일은 봇이 쓴 코드를 안 돌린다", "contents: write" in job["save"] and Y.count("contents: write") == 1 and "render.py" not in job["save"] and "real_api.py" not in job["save"] and "persist-credentials: false" in job["write"])
ck("끄는 변수 둘 · PR 과 푸시로는 안 돈다", "vars.REAL_WRITE || '1') != '0'" in Y and "vars.REAL_SHORTS || '1') != '0'" in Y and not re.search(r"pull_request|push:", Y.split("jobs:")[0]))
ck("입력값을 셸에 바로 끼워 넣지 않는다", not any("${{ inputs" in r for r in re.findall(r"run: (.*(?:\n          .*|\n(?=\n))*)", Y)))
Z = rd(".github", "workflows", "wb-real.yml")
ck("찍기 전에 봇이 쓴 코드를 검사한다", "guard.py" in Z and Z.index("guard.py") < Z.index("render.py") and "story3d/real/eps/$SLUG" not in Z)
ck("한도를 합치면 200달러 안이다", float(re.search(r"REAL_MONTH_USD \|\| '(\d+)'", Y).group(1)) + float(re.search(r"STORY_MONTH_USD \|\| '(\d+)'", rd(".github", "workflows", "wb-story.yml")).group(1)) + D.SPARE_USD <= D.CREDIT_USD)

print("✅ 전부 통과" if not FAIL else f"❌ {FAIL}개 실패")
sys.exit(1 if FAIL else 0)
