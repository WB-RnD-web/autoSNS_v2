#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""3D 이야기 롱폼 테스트 — 꼴 돌리기 · 칸과 돈 · 대본과 장면 검사 · 봇(가짜 API) · 워크플로.

    python tools/test_story3d.py      # 표준 라이브러리만 쓴다(목소리 · 브라우저 · API 는 부르지 않는다). wb-story.yml 이 만들기 전에 돌린다
"""
from __future__ import annotations

import collections
import copy
import datetime as dt
import glob
import json
import os
import random
import re
import shutil
import subprocess
import sys
import tempfile
import types

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
S3 = os.path.join(ROOT, "story3d")
sys.path[:0] = [HERE, S3]
os.environ.pop("STORY_SLOTS", None)
import build as B  # noqa: E402
import run as RUN  # noqa: E402
import shapes as SH  # noqa: E402
import sound  # noqa: E402
import story_api as A  # noqa: E402

FAIL = 0
KST = RUN.KST


def ck(name, cond, detail=""):
    global FAIL
    if cond:
        print(f"  ✓ {name}")
    else:
        FAIL += 1
        print(f"  ✗ {name}  {str(detail)[:600]}")


def rd(*p):
    with open(os.path.join(ROOT, *p), encoding="utf-8") as f:
        return f.read()


print("── 꼴 돌리기(shapes.py) ──")
html, shot = rd("story3d", "kit", "ep.html"), rd("story3d", "kit", "shot.js")
ck("뉴스 꼴 자막 판은 줄이 바뀔 때 사라지지 않는다(글만 바뀐다)", "if(look=='news'){let b=0;" in html and "cap.firstChild.style.opacity" in html)
songs = {t["file"].split(".mp3")[0] for t in json.loads(rd("pipeline", "assets", "bgm", "tracks.json"))["tracks"] if not t.get("credit")}
ck("꼴마다 설명 · 길이 · 화면 느낌 · 목소리 · 곡이 다 있다(화면 느낌은 CSS 와 썸네일 색이 있고, 곡은 출처 표기가 필요 없는 것)",
   all(all(s.get(k) for k in ("name", "pick", "how", "show", "lines", "chars", "scenes", "minutes")) and s["voice"] in SH.VOICES
       and s.get("second", "F2") in SH.VOICES and s["voice"] in B.CPS and s["look"] in B.THUMB and (s["look"] == "bold" or f".{s['look']} " in html)
       and (not s.get("music") or s["music"] in songs) for s in SH.SHAPES.values()) and set(SH.ORDER) == set(SH.SHAPES), songs)
random.seed(5)
like = {k: random.uniform(.4, 2) for k in SH.SHAPES}
past, seq = [{"shape": "what_if", "views": 100}], []
for i in range(140):
    k = SH.pick(past)
    seq.append(k)
    past.append({"shape": k, "views": int(100 * like[k] * random.lognormvariate(0, .5))})
ck("다섯 편 이어서 같은 꼴이 없다(하루 두 편은 늘 서로 다르다)", all(len(set(seq[i:i + SH.REST + 1])) == SH.REST + 1 for i in range(len(seq) - SH.REST)), seq[:20])
ck("처음 한 바퀴는 안 해 본 꼴부터 하나씩", set(seq[:len(SH.ORDER) - 1]) == set(SH.ORDER) - {"what_if"}, seq[:12])
c = collections.Counter(seq)
top, low = sorted(like, key=like.get)[-3:], sorted(like, key=like.get)[:3]
ck("성적이 좋은 꼴을 더 자주, 안 좋은 꼴도 아주 버리지는 않는다", sum(c[k] for k in top) > 2 * sum(c[k] for k in low) and min(c[k] for k in SH.SHAPES) >= 2, c)
ck("숫자가 아직 없어도 돌아간다", SH.pick([]) == SH.ORDER[0] and SH.pick([{"shape": k, "views": None} for k in SH.ORDER]) == SH.ORDER[0])
ck("둘이 주고받는 꼴 설명에 who 가 있다", "who" in SH.brief("talk") and "who" not in SH.brief("map"))

print("── 칸과 돈(run.py) ──")


def at(s):
    return dt.datetime.strptime(s, "%Y-%m-%d %H:%M").replace(tzinfo=KST)


def st0(**k):
    return dict({"done": {}, "spend": {}, "tries": {}, "costs": []}, **k)


SHORTS = ("06:00", "07:40", "09:40", "10:40", "12:00", "13:40", "15:40")
mm = lambda h: int(h[:2]) * 60 + int(h[3:])  # noqa: E731
ck("공개 시각이 쇼츠와 40분 넘게 떨어져 있다(하루 두 칸 · 워크플로 기본값과 같다)", RUN.SLOTS == ["20:00", "12:50"] and "vars.STORY_SLOTS || '20:00,12:50' " in rd(".github", "workflows", "wb-story.yml") and all(abs(mm(a) - mm(b)) >= 40 for a in RUN.SLOTS for b in SHORTS), RUN.SLOTS)
_stock, RUN.stock = RUN.stock, lambda st, k: None
now = at("2027-01-05 06:00")
ck("빈 칸은 날짜 차례, 하루 안에서는 20:00 부터 · 36시간 앞까지", RUN.open_slots(st0(), now) ==
   ["2027-01-05-2000", "2027-01-05-1250", "2027-01-06-1250"], RUN.open_slots(st0(), now))
ck("이미 낸 칸 · 너무 가까운 칸은 건너뛴다", RUN.plan(st0(done={"2027-01-05-2000": {}}), at("2027-01-05 09:00"))["slot"] == "2027-01-06-2000",
   RUN.plan(st0(done={"2027-01-05-2000": {}}), at("2027-01-05 09:00")))
ck("오늘까지 쓸 몫을 넘으면 쉰다 · 달 한도도 지킨다", RUN.plan(st0(spend={"2027-01": 60.}, costs=[2.]), now)["go"] == 0
   and RUN.plan(st0(spend={"2027-01": 165.}, costs=[2.]), at("2027-01-31 06:00"), manual=True)["go"] == 0
   and RUN.plan(st0(spend={"2027-01": 10.}, costs=[2.]), now)["go"] == 1)
ck("한 칸에 다섯 번 넘게 쓰지 않는다 · 세 번 막힌 칸은 새로 쓸 틈이 있다", RUN.plan(st0(tries={k: RUN.TRIES for k in RUN.open_slots(st0(), now)}), now)["go"] == 0
   and RUN.TRIES > A.TRIES + 1 and RUN.plan(st0(tries={k: 3 for k in RUN.open_slots(st0(), now)}), now)["go"] == 1)


def month(cost, wakes=(3, 15), y=2027, m=1):
    """한 달을 흉내 낸다 — 하루 두 번 깨고, 한 편이 끝나면 다음 칸으로 이어 간다(한 편 두 시간 반)."""
    st, t, end = st0(), dt.datetime(y, m, 1, tzinfo=KST), dt.datetime(y, m, 28, 23, tzinfo=KST)
    while t < end:
        if t.hour in wakes:
            for _ in range(8):
                p = RUN.plan(st, t)
                if not p["go"]:
                    break
                RUN.spent(st, p["slot"], {"runs": [{"usd": cost}]}, t)
                st["done"][p["slot"]] = {"slug": p["slot"]}
                t += dt.timedelta(minutes=150)
        t += dt.timedelta(hours=1)
        t = t.replace(minute=0)
    per = collections.Counter(k[:10] for k in st["done"])
    return len(st["done"]), max(per.values()), max(st["spend"].values()), len(per)


n1, n2, n3 = month(1.8), month(3.5), month(5.)
ck("어림한 값(1.8달러)이면 하루 두 편을 꽉 채우고 달 한도가 남는다", n1[0] >= 54 and n1[1] == 2 and n1[2] <= 115, n1)
ck("비싸지면 편 수를 줄이되 날마다 고르게, 달 한도 안에서", n2[0] < n1[0] and n3[0] < n2[0] and n3[3] >= 27 and max(n1[2], n2[2], n3[2]) <= RUN.MONTH_USD + 4, (n1, n2, n3))
s = st0()
RUN.spent(s, "x", {"runs": [{"usd": 1.}]}, now, ok=False)
RUN.spent(s, "x", {"runs": [{"usd": 1.}, {"usd": 2.}]}, now)
ck("버린 편에 쓴 돈도 다음 편 값에 얹는다 · 달 합계는 그대로", s["costs"] == [3.] and s["spend"] == {"2027-01": 3.} and s["tries"] == {"x": 2}, s)
RUN.stock = _stock
_stocked, RUN.stocked = RUN.stocked, lambda: [{"slug": "a"}, {"slug": "b", "on": "2027-01-04", "only": True}, {"slug": "c", "on": "2027-01-04"}, {"slug": "d", "on": "2027-01-06"}]
P = lambda t, *used, **k: RUN.plan(st0(done={**{f"x{i}": {"slug": u} for i, u in enumerate(used)}, **k}), at(t))  # noqa: E731
ck("날짜 없는 준비된 편은 첫 빈 칸에", (P("2027-01-05 06:00")["slug"], P("2027-01-05 06:00")["slot"]) == ("a", "2027-01-05-2000"), P("2027-01-05 06:00"))
ck("날짜가 적힌 편은 그날 20:00 에만 · 다음 날 것도 봇이 쓸 칸보다 먼저 만든다", [P("2027-01-05 11:00", "a", "c")[k] for k in ("src", "slug", "slot")] == ["stock", "d", "2027-01-06-2000"], P("2027-01-05 11:00", "a", "c"))
ck("너무 이르면(36시간 넘게 남음) 봇 칸으로 · 미리 만든 편은 낮 칸에 안 나간다", P("2027-01-05 06:00", "a", "c")["src"] == "api", P("2027-01-05 06:00", "a", "c"))
ck("그날을 놓친 편은 다음 날 20:00 으로 · 그날 얘기(only)는 안 낸다", (P("2027-01-05 06:00", "a")["slug"], P("2027-01-05 06:00", "a", "c", "d")["src"]) == ("c", "api"), P("2027-01-05 06:00", "a"))
RUN.stocked = lambda: [{"slug": "n", "on": "2027-01-05", "at": "12:50"}, {"slug": "d", "on": "2027-01-06"}]
ck("낮 칸으로 적은 편은 그날 12:50 에 · 그날 20:00 은 봇이 쓴다", [RUN.stock(st0(), s) for s in ("2027-01-05-1250", "2027-01-04-2000", "2027-01-06-1250")] == ["n", None, None]
   and RUN.stock(st0(done={"x": {"slug": "n"}}), "2027-01-05-2000") is None, [RUN.stock(st0(), s) for s in ("2027-01-05-1250", "2027-01-04-2000", "2027-01-06-1250")])
ck("…낮을 놓치면 그날 저녁으로", RUN.stock(st0(), "2027-01-05-2000") == "n")
RUN.stocked = lambda: [{"slug": "a"}, {"slug": "b", "on": "2027-01-04", "only": True}, {"slug": "c", "on": "2027-01-04"}, {"slug": "d", "on": "2027-01-06"}]
st = st0(tries={k: RUN.TRIES for k in RUN.open_slots(st0(), at("2027-01-05 11:00"))}, spend={"2027-01": 999.}, done={"x": {"slug": "a"}, "y": {"slug": "c"}})
ck("봇이 막히거나 돈을 다 써도 준비된 편은 나간다", RUN.plan(st, at("2027-01-05 11:00")).get("slug") == "d", RUN.plan(st, at("2027-01-05 11:00")))
RUN.stocked = _stocked
STOCK = json.loads(rd("story3d", "stock.json"))
STOCK = [{"slug": x} if isinstance(x, str) else x for x in STOCK]
on = [x["on"] for x in STOCK if x.get("on")]
ck("stock.json: 편 폴더가 다 있고, 날짜는 하루에 하나", len(RUN.stocked()) == len(STOCK) == len({x["slug"] for x in STOCK}) and len(on) == len(set(on))
   and all(re.fullmatch(r"20\d\d-\d\d-\d\d", d) and dt.date.fromisoformat(d) for d in on), STOCK)
ck("…미리 만든 편도 이웃한 다섯 편은 꼴이 다르다", all(len(set(q)) == len(q) for q in (lambda s: [s[i:i + 5] for i in range(len(s))])(
    [B.load(os.path.join(S3, "eps", x["slug"])).get("shape") for x in sorted((x for x in STOCK if x.get("on")), key=lambda x: x["on"])])))
ck("다 낸 뒤에는 봇이 쓴다", RUN.stock(st0(done={str(i): {"slug": x["slug"]} for i, x in enumerate(STOCK)}), "2027-01-05-2000") is None)
ep1 = B.load(os.path.join(S3, "eps", "lotto14"))
ds = RUN.description(ep1, "2027-01-05-2000", "0:00 처음")
ck("설명란: 찾아본 곳 · 시간표 · 표시. 음악 출처는 짐노페디를 썼을 때만", "찾아본 곳" in ds and "0:00 처음" in ds and RUN.marker("2027-01-05-2000") in ds
   and "Kevin MacLeod" in ds and "Kevin MacLeod" not in RUN.description(ep1, "x", "", "frolic") and not re.search(r"[<>]", ds) and len(ds) < 5000)
ck("같은 칸을 두 번 올리지 않는다(채널에 있는 표시를 본다)", RUN.already([{"video_id": "v", "description": ds}], "2027-01-05-2000") == "v"
   and RUN.already([{"video_id": "v", "description": ds}], "2027-01-05-1250") is None)

print("── 대본과 장면 검사(build.py) ──")
for p in sorted(glob.glob(os.path.join(S3, "eps", "*", "episode.json"))):
    ck(f"레포에 있는 편 {os.path.basename(os.path.dirname(p))} 이 검사를 넘는다", not B.check(os.path.dirname(p)), B.check(os.path.dirname(p))[:3])


def bad(f):
    d = copy.deepcopy(ep1)
    f(d)
    return " ".join(B.check_script(d))


ln0 = lambda d: d["scenes"][1]["lines"][0]  # noqa: E731
ck("해명 · 운전 당부 · AI 말투를 막는다(12/26 사용자)", all("쓰지 않는 말" in bad(lambda d, w=w: ln0(d).update(say=w)) for w in
   ("이거 실제 이야기예요.", "운전하시는 분은 듣기만 하세요.", "지어낸 얘기가 아니에요.", "놀랍게도 그랬어요.", "하나 · 둘 이에요.")))
ck("다른 영상으로 가라는 안내 멘트를 막는다(12/28 사용자 '이딴 멘트 최악이야')", all("쓰지 않는 말" in bad(lambda d, w=w: ln0(d).update(say=w)) for w in
   ("답은 왕별이 긴 영상에 있어요.", "그날 얘기는 긴 영상에 있어요.", "결말은 본편에서 보세요.", "결말은 아래 링크를 눌러서 확인하세요.")))
ck("읽는 말에 숫자나 영어가 있으면 막는다 · 화면 글자가 길어도", "한글로" in bad(lambda d: ln0(d).update(say="814미터예요."))
   and "두 줄까지" in bad(lambda d: ln0(d).update(show="가" * 40)))
ck("화면 글자에 별표나 줄바꿈 글자가 있으면 막는다(그대로 찍힌다)", all("그대로 찍힌다" in bad(lambda d, w=w: ln0(d).update(show=w)) for w in ("이게 *답*이에요", "첫 줄\n둘째 줄")))
ck("혼자 말하는 꼴에 둘째 사람이 있으면 막는다", "who" in bad(lambda d: ln0(d).update(who=2)))


def script_of(shape: str) -> dict:
    """그 꼴의 길이에 맞춘 가짜 대본."""
    s = SH.SHAPES[shape]
    n = sum(s["lines"]) // 2
    k = min(s["scenes"][1], 5)
    want = sum(s["chars"]) // 2 // n
    ls = [{"say": ("가나다라 " * 40)[:max(8, want)].strip(), "show": "글자", "gap": 6 if shape == "quiet" else .45, **({"who": 1 + i % 2} if s.get("second") else {})} for i in range(n)]
    ls[0]["say"], ls[2]["say"] = "이게 뭘까요?", "안녕하세요, 왕별이예요."
    cut = [round(n * i / k) for i in range(k + 1)]
    return {"slug": f"t-{shape.replace('_', '-')}", "title": "시험으로 만든 이야기", "topic": "시험", "lane": "wonder", "about": "시험이에요.", "tags": ["시험"], "shape": shape,
            "thumb": {"big": "시험", "small": "이에요", "scene": "a0", "t": "L0"}, "sources": [{"title": "곳", "url": "https://a.kr/1"}],
            "scenes": [{"name": f"a{i}", "chapter": f"{i}번", "idea": "바다에 배가 지나가고 " * 10, "lines": ls[cut[i]:cut[i + 1]]} for i in range(k)]}


for k in SH.SHAPES:
    e = B.check_script(script_of(k))
    ck(f"'{SH.SHAPES[k]['name']}' 꼴: 가운데쯤 되는 대본이 검사를 넘는다(줄 · 글자 · 길이가 서로 맞는다)", not e, (e, round(B.guess_minutes(script_of(k)), 1)))
d = script_of("talk")
ck("둘이 주고받는 꼴: 목소리가 둘 · 한 사람만 말하면 걸린다", {B.voice_of(d, x) for s in d["scenes"] for x in s["lines"]} == {"F2", "M1"}
   and any("너무 적다" in x for x in B.check_script({**d, "scenes": [{**s, "lines": [{**x, "who": 1} for x in s["lines"]]} for s in d["scenes"]]})))
ck("첫 편(꼴이 안 적힌 편)은 예전 목소리 그대로 · 어림 길이가 잰 길이(5.93분)와 맞다", B.voice_of(ep1, {}) == "F2" and abs(B.guess_minutes(ep1) - 5.93) < .3)
ok = "import {sm} from './lib.js';\nexport default function(K,L,X,DUR){return t=>{K.cam([0,1,2],[0,0,0],45)}}\n"
ck("장면 코드: 바깥을 부르거나 부를 때마다 달라지는 것을 막는다", not B.check_js("a", ok) and all(B.check_js("a", ok + x) for x in
   ("fetch('/a')", "Math.random()", "new Date()", "import('x')", "document.cookie", "import x from 'https://a.b/c.js';", "e.innerHTML='x'", "setTimeout(f,1)")))
ck("시각 꼴 'L3+1.2'", B.at("L0+1", {"L": [{"s": 2., "e": 3.}], "dur": 9.}) == 3. and B.at("D-2", {"L": [], "dur": 9.}) == 7.)
kit = {f: rd("story3d", "kit", f) for f in ("lib.js", "world.js", "fx.js", "example_stage.js")}
guide = rd("story3d", "SCENE_GUIDE.md")
have = set(re.findall(r"\bK\.([A-Za-z0-9]+)\s*=", "".join(kit.values())))
ask = set(re.findall(r"\bK\.([A-Za-z0-9]+)", guide + " ".join(s["show"] for s in SH.SHAPES.values()) + kit["example_stage.js"])) - {"T", "R", "S", "C", "W", "H", "sun", "hemi", "sky"}
ck("안내와 꼴 설명에 적은 부품이 진짜 있다", not ask - have, ask - have)
ck("본보기 장면이 검사를 넘는다", not B.check_js("example_stage", kit["example_stage.js"]))
try:
    import numpy  # noqa: F401
    from PIL import Image, ImageDraw
except ImportError:
    print("· 막힘 · 깜빡임 검사 시험은 건너뛴다(numpy · pillow 없음)")
else:
    wall = Image.new("RGB", (480, 270), (88, 100, 92))                       # 벽이 거의 다 덮고 구석에만 마을이 보인다
    dr = ImageDraw.Draw(wall)
    [dr.rectangle((400 + i % 4 * 20, 4 + i // 4 * 14, 412 + i % 4 * 20, 12 + i // 4 * 14), fill=(200 - i * 6, 90 + i * 8, 60)) for i in range(12)]
    dr.rectangle((0, 212, 480, 270), fill=(12, 34, 82))
    sea = Image.new("RGB", (480, 270), (20, 30, 60))                         # 밤바다: 하늘과 물 색이 다르고 불빛이 있다
    dr = ImageDraw.Draw(sea)
    dr.rectangle((0, 120, 480, 270), fill=(8, 14, 30))
    dr.ellipse((200, 60, 260, 120), fill=(255, 220, 120))
    ck("막힘: 벽이 화면을 덮으면 잡고, 어두운 밤 장면은 둔다", B.covered(wall) > B.COVER and B.covered(sea) < B.COVER, (round(B.covered(wall), 2), round(B.covered(sea), 2)))
    rnd = random.Random(3)
    wide = Image.new("L", (400, 180), 14)                                    # 작은 창문이 빽빽한 밤 도시
    dr = ImageDraw.Draw(wide)
    [dr.rectangle((x, y, x + 3, y + 4), fill=235) for x in range(0, 400, 8) for y in range(0, 180, 9) if rnd.random() < .6]
    town = lambda k: wide.crop((k, 0, k + 320, 180))  # noqa: E731
    lit = Image.new("L", (320, 180), 60)
    ck("깜빡임: 도시 앞을 부드럽게 지나가는 것은 두고, 화면이 확 밝아지는 것은 잡는다",
       not B.jumpy(town(20), town(24)) and not B.jumpy(town(20), town(20)) and B.jumpy(town(20), Image.blend(town(20), lit.point(lambda v: 255), .4)))
ck("소리: 이름 · 시각 · 개수를 본다 · 곡 파일이 없으면 짐노페디", not sound.cue_problems("a", [[1, "bell", .3]], 5) and sound.cue_problems("a", [[1, "boom", .3]], 5)
   and sound.cue_problems("a", [[9, "bell", .3]], 5) and sound.track("")[1] == "gymnopedie1" and sound.track("없는곡")[1] == "gymnopedie1")
ck("찍는 브라우저는 바깥 인터넷을 막고, 환경의 비밀을 넘기지 않는다", "rt.abort()" in shot and "KEY|TOKEN|SECRET|PASS|ANTHROPIC" in rd("story3d", "build.py"))

# 카메라 길: 두 점 사이에서 그 밖으로 튀지 않고, 점은 그대로 지나고, 툭 끊기지 않는다(node 가 있을 때만 진짜로 셈한다)
if shutil.which("node"):
    js = re.search(r"export (const path=.*)", kit["lib.js"]).group(1) + """
const rnd=(s=>()=>(s=s*16807%2147483647)/2147483647)(11);let out=0,miss=0,jump=0;
for(let q=0;q<300;q++){let t=0;const K=[...Array(7)].map(()=>[t+=.4+rnd()*6,...[0,0,0].map(()=>(rnd()-.5)*(rnd()<.4?.5:80))]);
 for(const k of K)path(K,k[0]).forEach((v,j)=>{if(Math.abs(v-k[j+1])>1e-6)miss++});
 for(let i=0;i<6;i++)for(let u=0;u<=1;u+=.05){const x=K[i][0]+(K[i+1][0]-K[i][0])*u,p=path(K,x),r=path(K,x+1e-4);p.forEach((v,j)=>{const a=K[i][j+1],b=K[i+1][j+1];if(v<Math.min(a,b)-1e-6||v>Math.max(a,b)+1e-6)out++;if(Math.abs(r[j]-v)>.1)jump++})}}
console.log(out,miss,jump)"""
    r = subprocess.run(["node", "-e", js], capture_output=True, text=True, timeout=60)
    ck("카메라 길이 두 점 밖으로 튀지 않는다 · 점은 그대로 지난다 · 끊기지 않는다", r.stdout.split() == ["0", "0", "0"], r.stdout + r.stderr[-300:])

print("── 봇(가짜 API) ──")
NS = types.SimpleNamespace


def msg(text, stop="end_turn", out=1000, urls=()):
    pages = [NS(type="web_fetch_tool_result", content=NS(type="web_fetch_result", url=u)) for u in urls]
    return NS(content=pages + [NS(type="text", text=text)], stop_reason=stop, usage=NS(input_tokens=2000, cache_creation_input_tokens=0, cache_read_input_tokens=0, output_tokens=out, server_tool_use=None))


class Fake:
    """messages.stream 과 messages.batches 를 흉내 낸다. reply(요청) → 답."""

    def __init__(self, reply, batch="ok"):
        self.reply, self.batch, self.live, self.bat, self.q = reply, batch, 0, 0, {}
        self.messages = self
        self.batches = NS(create=self.create, retrieve=lambda i: self.q[i][0], results=self.results, cancel=lambda i: None)

    def create(self, requests):
        if self.batch == "down":
            raise RuntimeError("배치가 막혔다")
        self.bat += 1
        i = f"b{self.bat}"
        self.q[i] = (NS(id=i, processing_status="ended"), requests[0]["params"])
        return self.q[i][0]

    def results(self, i):
        if self.batch == "errored":
            return [NS(result=NS(type="errored", error=NS(error=NS(message="과부하"))))]
        return [NS(result=NS(type="succeeded", message=self.reply(self.q[i][1])))]

    def stream(self, **p):
        self.live += 1
        m = self.reply(p)

        class S:
            def __enter__(self):
                return NS(get_final_message=lambda: m)

            def __exit__(self, *a):
                return False
        return S()


def quiet(f, *a, **k):
    import contextlib
    import io
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        try:
            return f(*a, **k), buf.getvalue()
        except Exception as e:  # noqa: BLE001
            return e, buf.getvalue()


f = Fake(lambda p: msg("안녕"))
b = A.Bot(f, batch=True, tick=0)
r, _ = quiet(b.ask, "s", [A.user("q")], "x", "claude-sonnet-5-6")
ck("배치로 묻고 토큰 값은 절반으로 센다", r == "안녕" and (f.bat, f.live) == (1, 0) and abs(b.usd() - round((2000 * 2 + 1000 * 10) / 1e6 / 2, 3)) < 1e-9, (r, b.usd()))
for mode in ("down", "errored"):
    f = Fake(lambda p: msg("안녕"), mode)
    b = A.Bot(f, batch=True, tick=0)
    r, _ = quiet(b.ask, "s", [A.user("q")], "x", "claude-sonnet-5-6")
    ck(f"배치가 안 되면({mode}) 바로 묻는다", r == "안녕" and f.live == 1 and abs(b.usd() - .014) < 1e-9, (r, b.usd()))
f = Fake(lambda p: msg("끝") if len(p["messages"]) > 1 else msg("", "pause_turn"))
ms = [A.user("q")]
r, _ = quiet(A.Bot(f, batch=False).ask, "s", ms, "x")
ck("검색이 길어져 멈추면 이어서 묻는다", r == "끝" and len(ms) == 3, r)
ck("편 한도를 넘으면 멈춘다", isinstance(quiet(A.Bot(Fake(lambda p: msg("a")), cap=1., spent=1.2).ask, "s", [A.user("q")], "x")[0], A.Budget))
ck("고칠 데만 바꾼다 · 못 찾거나 두 번 나오면 알려 준다", A.patch("a b c", "<<<<\nb\n====\nB\n>>>>") == ("a B c", [])
   and len(A.patch("a a", "<<<<\na\n====\nB\n>>>>")[1]) == 1 and len(A.patch("a", "<<<<\nz\n====\nB\n>>>>")[1]) == 1)
d = {"title": "가", "scenes": [{"name": "aa", "idea": "x", "lines": [{"say": "하나", "show": "1"}, {"say": "둘", "show": "2"}, {"say": "셋", "show": "3"}]}]}
m = A.merge_script(d, {"set": {"title": "나"}, "edits": [{"at": "aa[0]", "say": "하나요"}, {"at": "aa[1]", "drop": True}, {"after": "aa[2]", "say": "넷", "show": "4", "who": 2}, {"at": "aa", "idea": "y"}]})
ck("대본은 고칠 줄만 얹는다(줄 번호는 고치기 전 것)", m["title"] == "나" and [x["say"] for x in m["scenes"][0]["lines"]] == ["하나요", "셋", "넷"]
   and m["scenes"][0]["lines"][2]["who"] == 2 and m["scenes"][0]["idea"] == "y" and d["title"] == "가", m)
FACTS = [{"fact": f"사실 {i}", "url": f"https://site{i % 4}.kr/{i}"} for i in range(9)]
RES = {"lane": "wonder", "topic": "새 주제", "question": "왜?", "payoff": "답", "picture": "그림", "facts": FACTS, "careful": ""}
ck("주제 검사: 꼴 · 사실 수 · 사이트 수 · 겹친 주제", not A.check_research({**RES, "shape": "map"}, [], "map") and A.check_research({**RES, "shape": "map"}, [], "quiz")
   and A.check_research({**RES, "shape": "map"}, [{"topic": "새 주제"}], "map") and A.check_research({**RES, "shape": "map", "facts": FACTS[:3]}, [], "map"))
# 이맘때 이야기(12/26 사용자 "계절이나 그 시기 또는 해당 일자에 있었던 유명한 이야기")
D, AL = dt.date, A.AL
ck("달력: 절기 · 명절 · 음력을 코드가 적는다", [AL.names(D(2027, *x)) for x in ((1, 20), (2, 4), (2, 6), (2, 7), (2, 21), (9, 15), (12, 22), (3, 9))]
   == [["대한"], ["입춘"], ["섣달그믐"], ["설날"], ["정월 대보름"], ["추석"], ["동지"], []], [AL.names(D(2027, *x)) for x in ((1, 20), (2, 4), (2, 6), (2, 7), (2, 21), (9, 15), (12, 22), (3, 9))])
ck("달력: 해마다 절기 스물넷이 빠짐없이 차례대로 든다", all([t for i in range(366) if (t := AL.term(D(y, 1, 1) + dt.timedelta(days=i))) and (D(y, 1, 1) + dt.timedelta(days=i)).year == y]
   == AL.TERMS[19:] + AL.TERMS[:19] for y in (2027, 2028, 2036)))
nt = AL.note(D(2027, 2, 3))
ck("달력 쪽지: 다가오는 명절과 그날 일을 모아 둔 쪽이 적힌다 · 음력 표가 끝난 뒤에도 멈추지 않는다", "2월 7일 설날" in nt and "2월 4일 입춘" in nt and "wikipedia.org/wiki/2%EC%9B%94_3%EC%9D%BC" in nt and "음력" not in AL.note(D(2040, 5, 5)) and "어린이날" in AL.note(D(2040, 5, 5)), nt)
ck("날짜에 얽힌 일은 나가는 날 앞뒤 사흘 안(해가 바뀌어도)", AL.fits(D(2027, 1, 1), "12-30") and AL.fits(D(2027, 2, 3), "02-05") and not AL.fits(D(2027, 2, 3), "02-10") and not AL.fits(D(2027, 2, 3), "언젠가") and not AL.fits(D(2027, 2, 28), "02-30"))
dy = {**RES, "shape": "map", "lane": "day"}
ck("주제 검사: 날짜가 안 맞거나 이맘때 이야기가 이어지면 돌려보낸다(명절날은 괜찮다)", not A.check_research({**dy, "when": "02-24"}, [], "map", D(2027, 2, 24)) and A.check_research({**dy, "when": "03-24"}, [], "map", D(2027, 2, 24))
   and A.check_research(dy, [{"day": "2027-02-23-2000", "lane": "day"}], "map", D(2027, 2, 24)) and not A.check_research(dy, [{"day": "2027-02-06-2000", "lane": "day"}], "map", D(2027, 2, 7))
   and not A.check_research(dy, [{"day": "2027-02-22-2000", "lane": "day"}, {"day": "2027-02-23-2000", "lane": "now"}], "map", D(2027, 2, 24)))
ck("'오늘이 그날'이라는 말은 거른다(끼니 인사는 괜찮다)", all(A.TODAY.search(x) for x in ("백 년 전 오늘이었어요", "오늘은 대한이에요", "오늘이 무슨 날이냐면요")) and not any(A.TODAY.search(x) for x in ("오늘도 끼니 거르지 마시고요", "오늘은 정말 추운 날이네요", "오늘 저녁에 하늘 한번 보세요")))
e0 = script_of("map")
e1 = json.loads(json.dumps(e0))
e1["scenes"][-1]["lines"][-1]["say"] = "어디셨어요? 댓글에 살짝 적어 주세요."
ck("편마다 똑같던 '댓글에 살짝 적어 주세요'는 봇 대본에서 돌려보낸다", any("댓글에 살짝" in x for x in A.check_draft(e1, [], "map")) and not any("댓글에 살짝" in x for x in A.check_draft(e0, [], "map")))
cut = {**e0, "scenes": [{**x, "lines": x["lines"][:1]} for x in e0["scenes"]]}
ck("소리 내어 읽기 검사: 그대로면 통과 · 줄을 뭉텅 빼면 돌려보낸다", not [x for x in A.check_ear(e0, e0, [], "map") if "숫자" in x or "줄을 너무" in x] and any("줄을 너무 많이" in x for x in A.check_ear(cut, e0, [], "map")))


class Mute:
    def ask(self, *a, **k):
        return "모르겠어요"


ck("소리 내어 읽기가 끝내 안 되면 고치기 전 대본으로 간다", quiet(A.ear, Mute(), e0, [], "map", os.devnull)[0] is e0)
web = [NS(type="web_fetch_tool_result", content=NS(type="web_fetch_result", url="https://www.a.kr/x/")), NS(type="web_fetch_tool_result", content=NS(type="web_fetch_tool_result_error", error_code="url_not_accessible")), NS(type="text", text="b")]
ck("연 페이지만 센다(못 연 것은 안 센다)", A.opened_in(web) == {"a.kr/x"} and A.page("http://m.a.kr/x#1") == "a.kr/x", A.opened_in(web))
so = [{"title": "가", "url": "https://a.kr/x"}, {"title": "나", "url": "https://b.kr/y"}, {"title": "다", "url": "https://c.kr/z"}]
ck("설명란 자료는 정말로 연 페이지만 · 둘이 안 되면 그대로", [s["title"] for s in A.sources_of({"sources": so}, {"facts": [{"url": "https://b.kr/y", "opened": True}]}, {"a.kr/x"})] == ["가", "나"]
   and len(A.sources_of({"sources": so}, {"facts": []}, {"a.kr/x"})) == 3)
with tempfile.TemporaryDirectory() as tmp:
    json.dump({"done": {"2026-12-28-2000": {"slug": "lotto14", "video_id": "v1", "shape": "what_if", "topic": "로또"}}}, open(os.path.join(tmp, "state.json"), "w"))
    pk = SH.pick(A.shaped(A.near(A.past(tmp), dt.date(2026, 12, 28)), None))
    ck("지난 편의 꼴을 보고 다음 꼴을 고른다", pk == next(k for k in SH.ORDER if k not in {"what_if"} | {A.jload(os.path.join(A.S3, "eps", x["slug"], "episode.json"), {}).get("shape") for x in STOCK if not x.get("on")}), pk)
    nx = [{"slug": "p", "day": "2027-01-05-1250", "shape": "map"}, {"slug": "q", "on": "2027-01-05", "shape": "race"}, {"slug": "r", "on": "2027-01-06", "shape": "day"}, {"slug": "s", "on": "2027-01-09", "shape": "quiz"}]
    ck("꼴은 다음 날까지 나갈 미리 만든 편도 보고 고른다(먼 날 것은 안 본다)", [e["slug"] for e in A.near(nx, dt.date(2027, 1, 5))] == ["p", "q", "r"])
    ck("미리 만들어 둔 편의 주제는 봇이 지난 편으로 본다", {x["slug"] for x in STOCK} <= {e["slug"] for e in A.past(tmp)})
    # 처음부터 끝까지 — 목소리 · 브라우저만 흉내 낸다
    ep, wk, log = os.path.join(tmp, "draft"), os.path.join(tmp, "w"), []
    CODE = "```js\n" + ok + "export const cues=(L,X,D)=>[];\n```"

    def reply(p):
        sy = p["system"][0]["text"]
        last = p["messages"][-1]["content"]
        text = last if isinstance(last, str) else last[-1]["text"]
        kind = ("주제" if sy == A.RESEARCHER else "대본" if sy == A.WRITER else "귀" if sy == A.EAR else "확인" if sy == A.CHECKER else "눈" if sy == A.REVIEWER else "썸네일" if sy == A.THUMBER else "장면")
        log.append((kind, p["model"], text))
        n = sum(k == kind for k, *_ in log)
        if kind == "주제":
            return msg(json.dumps({**RES, "shape": pk}, ensure_ascii=False), urls=[] if n == 1 else [f["url"] + "/" for f in FACTS[:5]])
        if kind == "대본":
            x = script_of(pk)
            x.pop("shape")
            if n == 1:
                x["scenes"][1]["lines"][0]["say"] = "놀랍게도 그랬어요."
                return msg(json.dumps(x, ensure_ascii=False))
            return msg(json.dumps({"edits": [{"at": "a1[0]", "say": f"그게 그랬대요. {'한' * n}번 더 봤어요."}]}, ensure_ascii=False))
        if kind == "귀":      # 첫 답은 없던 숫자를 만들어서 돌려받는다
            return msg(json.dumps({"edits": [{"at": "a2[0]", "say": "이건 입에 붙게 고친 말이에요.", "show": "이건 987 고친 말" if n == 1 else "이건 입에 붙게 고친 말이에요"}]}, ensure_ascii=False))
        if kind == "확인":
            return msg(json.dumps({"problems": [{"line": "a1[0]", "level": "wrong", "why": "숫자가 다르다", "fix": "고친다"}] if n == 1 else [], "checked": 5}, ensure_ascii=False))
        if kind == "눈":
            return msg(json.dumps({"scenes": [{"name": "a1", "fix": "배를 크게"}], "thumb": {"scene": "a0", "t": "L0", "why": ""}}, ensure_ascii=False))
        if kind == "썸네일":
            return msg("OK" if n == 3 else json.dumps({"scene": "a0", "t": "L0+1", "cam": None if n == 1 else [0, 1, 2, 3, 4, 5, 44], "big": "이게 뭘까", "small": "끝까지 보세요"}, ensure_ascii=False))
        return msg("OK" if "기계 검사 결과" in text and "배를 크게" not in text else CODE if "지금 코드는" not in text else "<<<<\n45\n====\n40\n>>>>")

    def prep(ep_, work_):
        d_, out, off = B.load(ep_), [], 0.
        for i, s_ in enumerate(d_["scenes"]):
            t, L = .2, []
            for x in s_["lines"]:
                z = len(x["say"]) / B.CPS[B.voice_of(d_, x)] + .46
                L.append({"s": t, "e": t + z, "c": x["show"], "w": "w"})
                t += z + float(x["gap"])
            out.append({"n": s_["name"], "dur": t, "off": off, "nf": int(t * 24), "first": i == 0, "last": i == len(d_["scenes"]) - 1, "look": "bold", "L": L})
            off += t
        return out

    def node(args, timeout=0):
        a = dict(zip(args[::2], args[1::2]))
        if a.get("--mode") == "cues":
            json.dump({a["--only"]: []}, open(a["--out"], "w"))
        return 0, ""

    def sheet(files, out, **k):
        open(out + "_1.jpg", "wb").write(b"x")
        return [out + "_1.jpg"]

    def thumb(ep_, work_, tm_, out, pr=1.):
        open(out, "wb").write(b"x")
        return []
    keep = {k: getattr(B, k) for k in ("prepare", "node", "stills", "sheet", "thumb")}
    B.prepare, B.node, B.stills, B.sheet, B.thumb = prep, node, lambda *a, **k: {"files": ["a.jpg"], "problems": []}, sheet, thumb
    tick, A.Bot.__init__.__defaults__ = A.Bot.__init__.__defaults__, (None, A.EP_USD, 0., True, 0.)
    fk = Fake(reply)
    info, out = quiet(A.write, ep, wk, dt.date(2026, 12, 28), tmp, "", None, None, fk)
    E = A.jload(os.path.join(ep, "episode.json"), {})
    ck("처음부터 끝까지: 주제 → 대본(검사에 걸려 한 번 고침) → 사실 확인(틀린 줄 고치고 다시 확인) → 장면 → 마지막 눈 → 썸네일",
       isinstance(info, dict) and not B.check(ep) and E.get("shape") == pk and E["thumb"]["big"] == "이게 뭘까" and os.path.exists(os.path.join(ep, "finished.json")), (info, out[-900:]))
    kinds = collections.Counter(k for k, *_ in log)
    ck("소리 내어 읽기: 사실 확인보다 먼저 한 번 · 없던 숫자를 만들면 돌려보낸다 · 고친 줄이 확인으로 넘어가고 남는다", kinds["귀"] == 2 and "없던 숫자" in [t for k, _, t in log if k == "귀"][1]
       and [k for k, *_ in log].index("귀") < [k for k, *_ in log].index("확인") and "입에 붙게" in next(t for k, _, t in log if k == "확인") and any("입에 붙게" in x for x in A.jload(os.path.join(ep, "ear.json"), {}).get("after", [])), kinds)
    ck("물은 횟수가 적다(배치만 썼다)", kinds["대본"] == 3 and kinds["확인"] == 2 and kinds["주제"] == 2 and kinds["썸네일"] == 3 and fk.live == 0, (kinds, fk.live))
    ck("적재적소: 대본 · 소리 내어 읽기 · 사실 확인은 Opus, 주제 · 장면 · 마지막 눈 · 썸네일은 Sonnet", {(k, m_) for k, m_, _ in log} ==
       {(k, "claude-opus-5-6") for k in ("대본", "귀", "확인")} | {(k, "claude-sonnet-5-6") for k in ("주제", "장면", "눈", "썸네일")}, {(k, m_) for k, m_, _ in log})
    ck("꼴 설명이 주제 · 대본 · 장면까지 간다", all(any(SH.SHAPES[pk]["name"] in t for k, _, t in log if k == kk) for kk in ("주제", "대본", "장면")))
    ck("마지막 눈이 짚은 장면만 고쳤다", "[0,0,0],40)" in open(os.path.join(ep, "s_a1.js")).read() and "[0,0,0],45)" in open(os.path.join(ep, "s_a0.js")).read())
    ck("원문을 안 열고 낸 주제는 돌려보낸다 · 연 페이지는 코드가 표시한다", "정말로 페이지를 열어서" in [t for k, _, t in log if k == "주제"][1]
       and [f["opened"] for f in A.jload(os.path.join(ep, "research.json"))["facts"]] == [True] * 5 + [False] * 4 and "(원문 봄) 사실 0" in next(t for k, _, t in log if k == "확인"))
    ck("썸네일은 찍힌 것을 보고 고치고, 고친 것도 다시 본다", E["thumb"]["cam"] == [0, 1, 2, 3, 4, 5, 44] and sum("이렇게 나왔다" in t for k, _, t in log if k == "썸네일") == 2)
    ck("쓴 돈이 남는다", info["usd"] > 0 and info["runs"][0]["error"] is None and not info["drop"], info)
    ck("주제 찾기에 나가는 날 달력이 들어간다", "나가는 날 달력" in next(t for k, _, t in log if k == "주제") and "12월 31일 한 해 마지막 날" in next(t for k, _, t in log if k == "주제"))
    n0 = len(log)
    quiet(A.write, ep, wk, dt.date(2026, 12, 28), tmp, "", None, None, fk)
    ck("다 쓴 편을 다시 돌리면 아무것도 더 묻지 않는다(이어 가기)", len(log) == n0, len(log) - n0)
    A.jsave(os.path.join(ep, "research.json"), {**A.jload(os.path.join(ep, "research.json")), "when": "12-28"})
    quiet(A.write, ep, wk, dt.date(2026, 12, 30), tmp, "", None, None, fk)
    ck("날짜 이야기를 쓰다 하루이틀 늦은 편은 이어서 쓴다", len(log) == n0, len(log) - n0)
    quiet(A.write, ep, wk, dt.date(2027, 1, 5), tmp, "", None, None, fk)
    ck("날짜 이야기를 쓰다 그 날짜가 지나가면 처음부터 다시 쓴다", len(log) > n0 and not A.jload(os.path.join(ep, "research.json"), {}).get("when"), len(log) - n0)
    A.Bot.__init__.__defaults__ = tick
    for k, v in keep.items():
        setattr(B, k, v)

print("── 나눠 찍기 ──")
_tm = [{"n": "a", "nf": 500}, {"n": "b", "nf": 160}, {"n": "c", "nf": 1}, {"n": "d", "nf": 1003}]
_all = B.parts(_tm)
ck("토막을 이으면 모든 장이 한 번씩 차례로 나온다", [(n, i) for n, a, b in _all for i in range(a, b)] == [(e["n"], i) for e in _tm for i in range(e["nf"])])
for _n in (1, 3, 4, 7):
    _p = [_all[k::_n] for k in range(_n)]
    ck(f"기계 {_n}대가 나누면 겹치거나 빠지는 토막이 없다", sorted(x for p in _p for x in p) == sorted(_all) and max(map(len, _p)) - min(map(len, _p)) <= 1)
with tempfile.TemporaryDirectory() as _d:
    try:
        B.join(_d, _tm, os.path.join(_d, "x.mp4"))
        ck("토막이 빠지면 묶지 않고 멈춘다", False)
    except RuntimeError as e:
        ck("토막이 빠지면 묶지 않고 멈춘다", f"빠진 토막 {len(_all)}개" in str(e))

with tempfile.TemporaryDirectory() as _d:
    # 진짜로 이어 붙여 본다 — 소리가 조금 짧아도 한 장도 안 잘려야 한다(1/2 밤 저녁 8시 편이 다섯 장 잘려서 멈췄다)
    _tm = [{"n": "a", "nf": 200}, {"n": "b", "nf": 90}]
    _sec = sum(e["nf"] for e in _tm) / B.FPS
    os.makedirs(os.path.join(_d, "seg"))
    _ff = ["ffmpeg", "-nostdin", "-y", "-v", "error", "-f", "lavfi", "-i"]
    for _j in B.parts(_tm):
        subprocess.run([*_ff, f"gradients=s=320x180:r={B.FPS}:speed=0.01:seed=3", "-frames:v", str(_j[2] - _j[1]), "-c:v", "libx264", "-pix_fmt", "yuv420p",
                        "-video_track_timescale", str(B.FPS * 512), B.seg(_d, _j)], check=True)
    subprocess.run([*_ff, f"sine=440:r=48000:d={_sec - .07:.3f}", "-ac", "2", os.path.join(_d, "mix.wav")], check=True)
    try:
        _i = B.join(_d, _tm, os.path.join(_d, "x.mp4"))
        ck("소리가 조금 짧아도 끝 장면이 안 잘린다", _i["frames"] == 290, _i)
    except RuntimeError as e:
        ck("소리가 조금 짧아도 끝 장면이 안 잘린다", False, e)

print("── 워크플로(wb-story.yml) ──")
wf = rd(".github", "workflows", "wb-story.yml")
make, up = wf.split("\n  upload:\n")[0], wf.split("\n  upload:\n")[1].split("\n  next:\n")[0]
shoot = make.split("\n  shoot:\n")[1].split("\n  finish:\n")[0]
fin = make.split("\n  finish:\n")[1]
nxt = wf.split("\n  next:\n")[1]
ck("끄기 변수 · 달 한도 · 편 한도 · 모델", all(x in wf for x in ("vars.STORY3D || '1'", "vars.STORY_MONTH_USD || '150'", "vars.STORY_EP_USD || '5'",
   "vars.STORY_MODEL || 'claude-opus-5-6'", "vars.STORY_SCENE_MODEL || 'claude-sonnet-5-6'")))
ck("손으로 고르는 꼴 목록이 shapes.py 와 같다", set(re.search(r"options: \[\"\", ([^\]]+)\]", wf).group(1).split(", ")) == set(SH.SHAPES))
ck("유튜브 토큰은 봇이 쓴 장면을 찍는 잡에 없다 · API 키는 쓰는 단계 한 곳에만", "YT_TOKEN" not in make and "YT_TOKEN" in up and wf.count("secrets.ANTHROPIC_API_KEY") == 1
   and "ANTHROPIC" not in up)
ck("main · routine/* 에는 아무것도 안 민다", not re.search(r"git\b.*\bpush", wf) and "routine/" not in re.sub(r"(?m)^#.*$", "", wf) and "data/story3d" in rd("story3d", "push_state.sh"))
KS = re.search(r"k: \[([^\]]+)\]", shoot).group(1).split(", ")
ck("나눠 찍는 기계 수와 몫이 맞다(빠지는 토막이 없다)", KS == [str(i) for i in range(len(KS))] and f'--part "$K/{len(KS)}"' in shoot)
ck("찍는 잡과 묶는 잡에는 비밀이 하나도 없다(봇이 쓴 장면 코드가 도는 곳)", "secrets." not in shoot + fin and "GH_TOKEN" not in shoot + fin and "contents: write" not in shoot + fin)
ck("찍기 · 묶기는 앞 잡과 같은 코드로 한다", shoot.count("ref: ${{ needs.make.outputs.sha }}") == 1 and fin.count("ref: ${{ needs.make.outputs.sha }}") == 1 and "sha=$(git rev-parse HEAD)" in make)
ck("올리기는 다 묶은 다음에만", "needs: [make, finish]" in up and "needs: [make, shoot]" in fin)
_sj = rd("story3d", "kit", "shot.js")
ck("느린 기계에서도 첫 장을 기다려 준다(3분 넘게 · 화면을 여는 곳마다)", int(re.search(r"const WAIT = (\d+);", _sj).group(1)) >= 180000
   and len(re.findall(r"ctx\.newPage\(\)", _sj)) == _sj.count("setDefaultTimeout(WAIT)") and not re.search(r"timeout: \d", _sj))
ck("예전 화면으로 돌리는 스위치", "vars.STORY_LOOK || '1'" in wf and "process.env.STORY_LOOK !== '0'" in rd("story3d", "kit", "shot.js"))
ck("이어 부르기는 올린 다음에만 · 손으로 돌린 시험은 이어 부르지 않는다", "needs.upload.result == 'success'" in nxt and "inputs.chain" in nxt and "gh workflow run wb-story.yml" in nxt)
ck("손으로 돌리면 올리지 않는 것이 기본", re.search(r"no_upload:\n(?:\s+.*\n)*?\s+default: true", wf) is not None)
ck("scout-api.yml: 기본이 꺼짐(레포 변수 SCOUT_API=1 이면 다시 켜진다)", re.search(r"vars\.SCOUT_API \|\| '0'", rd(".github", "workflows", "scout-api.yml")) is not None)
ck("쇼츠 설명 끝 한 줄이 찾는 재생목록 = 3D 이야기를 올리는 재생목록", f'STORY_PLAYLIST = "{RUN.PLAYLIST}"' in rd("pipeline", "run_pipeline.py"))

print(f"❌ 실패 {FAIL}건" if FAIL else "✅ 전부 통과")
sys.exit(1 if FAIL else 0)
