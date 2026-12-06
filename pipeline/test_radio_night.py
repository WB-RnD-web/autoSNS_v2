#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""왕별이 라디오 밤 편 — 오프라인 테스트(네트워크·자격증명 없이). ffmpeg 가 있으면 짧은 가짜 목소리 렌더까지."""
from __future__ import annotations

import copy
import datetime as dt
import json
import os
import shutil
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
for stream in (sys.stdout, sys.stderr):
    try:
        stream.reconfigure(encoding="utf-8", errors="replace")
    except (AttributeError, ValueError):
        pass

import fortune_card as FC  # noqa: E402
import radio_night as N  # noqa: E402

FAIL = []


def ck(name, cond, got=""):
    print(("  ✅ " if cond else "  ❌ ") + name + (f"  {got}" if got and not cond else ""))
    if not cond:
        FAIL.append(name)


D = dt.date(2026, 11, 28)
with open(os.path.join(ROOT, "docs", "samples", "radio_night_2026-11-28.json"), encoding="utf-8") as f:
    SAMPLE = json.load(f)

print("■ 말로 읽는 숫자")
ck("29 → 이십구 · 10 → 십 · 11 → 십일 · 31 → 삼십일",
   (N.num_ko(29), N.num_ko(10), N.num_ko(11), N.num_ko(31)) == ("이십구", "십", "십일", "삼십일"))
ck("1948 → 사십팔 · 1960 → 육십 · 1995 → 구십오", (N.yy(1948), N.yy(1960), N.yy(1995)) == ("사십팔", "육십", "구십오"))
ck("6월 = 유월 · 10월 = 시월", N.date_ko(dt.date(2026, 6, 1)) == "유월 일일" and N.date_ko(dt.date(2026, 10, 9)) == "시월 구일")

print("■ 사실(코드가 정한다)")
fa = N.facts(D)
rows = {r["animal"]: r for r in FC.build_rows(FC.make_storyboard(D + dt.timedelta(days=1)))}
ck("내일 순위·한 줄 = 다음 날 아침 표(fortune_card)와 같다",
   all(fa["ddi"][a]["rank"] == rows[a]["rank"] and fa["ddi"][a]["key"] == rows[a]["line"] for a in N.ANIMALS))
ck("순위 1~12 한 번씩 · 좋은 세 띠 = 1~3위",
   sorted(x["rank"] for x in fa["ddi"].values()) == list(range(1, 13))
   and fa["top"] == [a for a in sorted(N.ANIMALS, key=lambda a: rows[a]["rank"])[:3]])
ck("행운의 색·좋은 시간은 띠마다 다르다", len({x["color"] for x in fa["ddi"].values()}) == 12
   and len({x["time_say"] for x in fa["ddi"].values()}) == 12)
ck("같은 날은 같은 사실(다시 돌려도 같다)", N.facts(D) == fa)
ck("색은 화면 색표에 다 있다", all(c in __import__("radio_night_render").COLOR_RGB for c in N.COLORS))
ck("11/28 = 야담 · 첫 주제(어른의 숨은 뜻) · 11/29 = 노후 사연",
   fa["kind"]["id"] == "yadam" and fa["theme"] == N.STORY_THEMES[0]
   and N.facts(D + dt.timedelta(days=1))["kind"]["id"] == "saeyeon")
days = [D + dt.timedelta(days=i) for i in range(len(N.STORY_THEMES))]
ck("주제 열 가지가 열흘 안에 한 번씩 다 나온다", len({N.pick_theme(x) for x in days}) == len(N.STORY_THEMES))
ck("이어진 날 같은 주제가 없다", all(N.pick_theme(x) != N.pick_theme(x + dt.timedelta(days=1)) for x in days))
ck("11월 말일 → 남은 날 0 · 28일 → 이틀", N.facts(dt.date(2026, 11, 30))["days_left"] == 0 and fa["days_left"] == 2)
ck("아이용 전래동화 목록·옛말 코너가 없다(11/29 사용자 '뭔 옛날이야기야')",
   not hasattr(N, "STORIES") and not hasattr(N, "SAYINGS"))
ck("갈래·주제 글에 금지어가 없다",
   all(not N.ban_hits(x) for x in N.STORY_THEMES + [k["how"] for k in N.STORY_KINDS]))

print("■ 견본 대본 → 검사 · 구성")
ck("견본(11/28) 검사 통과", N.check(SAMPLE, D) == [], str(N.check(SAMPLE, D)[:3]))
plan = N.compose(SAMPLE, D)
st = N.stats(plan)
ck("구성 = 안부 · 오늘 밤 이야기 · 띠 소개 · 12띠 · 좋은 말 · 잘 자요(이야기가 맨 앞)",
   [p["id"] for p in plan["parts"]] == ["hello", "story", "ddi_intro"] + [f"ddi_{a}" for a in N.ANIMALS]
   + ["wish", "night"])
ck("전체 글자·예상 길이", N.LIMITS["plan_chars"][0] <= st["chars"] <= N.LIMITS["plan_chars"][1], str(st))
texts = [c["text"] for p in plan["parts"] for c in p["chunks"]]
bad = [(t, N.bad_chars(t) + N.ban_hits(t, story=True)) for t in texts if N.bad_chars(t) or N.ban_hits(t, story=True)]
ck("코드가 붙이는 말까지 전부 한글·금지어 없음", not bad, str(bad[:3]))
story = plan["parts"][1]["chunks"]
ck("이야기 앞에 제목과 '지어낸 이야기'라는 말을 소리로 한다",
   story[0]["text"].startswith("오늘 밤 들려 드릴 이야기는,") and "지어낸 이야기" in story[1]["text"])
ck("이야기 화면에 갈래(창작 야담)가 보인다", story[0]["slide"]["label"] == "오늘 밤 이야기 · 창작 야담")
ddi1 = plan["parts"][3]
ck("생년을 처음과 끝에 부른다(쥐띠: 사십팔년생 … 구십육년생)",
   "사십팔년생, 육십년생, 칠십이년생, 팔십사년생, 구십육년생" in ddi1["chunks"][0]["text"]
   and ddi1["chunks"][-1]["text"].startswith("사십팔년생부터 구십육년생까지, 쥐띠 분들"))
ck("좋은 세 띠는 금테·'반가운 말씀'", all(
    p["chunks"][0]["slide"]["top"] == (p["id"][4:] in plan["top"])
    and ("반가운 말씀" in p["chunks"][0]["text"]) == (p["id"][4:] in plan["top"])
    for p in plan["parts"] if p["id"].startswith("ddi_") and p["id"] != "ddi_intro"))
ck("띠 운세 끝에 댓글 부탁(띠·사는 동네·이야기 소감)",
   any("사시는 동네" in c["text"] for c in plan["parts"][-3]["chunks"]))
night = [c["text"] for c in plan["parts"][-1]["chunks"]]
ck("잘 자요 파트에 빗소리 신호가 있다(렌더가 여기서 빗소리를 연다)", any("빗소리" in t for t in night))
ck("빗소리 직전(마지막 인사 바로 앞)에 구독 한마디 — 고정 한 줄 · 미끼 말 없음(12/6 사용자)",
   night[-2] == N.SUBSCRIBE_LINE and night[-1] == "안녕히 주무세요." and "구독" in N.SUBSCRIBE_LINE
   and "여덟 시" in N.SUBSCRIBE_LINE and not any(w in N.SUBSCRIBE_LINE for w in ("복", "행운", "대박", "로또"))
   and not N.ban_hits(N.SUBSCRIBE_LINE), night[-3:])
ck("따라 하는 좋은 말 8줄 · 줄마다 5.5초 쉼",
   [c.get("pause") for c in plan["parts"][-2]["chunks"] if c["slide"]["kind"] == "wish"] == [5.5] * 8)
ck("화면 글에 한자가 없다", not N.HANJA.search(json.dumps(plan, ensure_ascii=False)))

print("■ 검사가 막는 것")


def bad_with(fn, needle):
    sc = copy.deepcopy(SAMPLE)
    fn(sc)
    errs = N.check(sc, D)
    return any(needle in e for e in errs), errs


def setp(path, val):
    def fn(sc):
        o = sc
        for k in path[:-1]:
            o = o[k]
        o[path[-1]] = val
    return fn


def setline(i, val):
    def fn(sc):
        sc["story"]["lines"][i] = val
    return fn


cases = [
    ("숫자", setp(["ddi", "쥐", "msg"], "내일 쥐띠는 3가지 일이 술술 풀리는 날이에요. 작은 일에서 기분 좋은 일이 생겨요."), "읽기 어려운 글자"),
    ("영어", setp(["hello", 0], "오늘 하루도 참 good 하셨어요."), "읽기 어려운 글자"),
    ("순위 말(삼 위예요)", setp(["ddi", "토끼", "msg"], "내일 토끼띠는 삼 위예요. 마음에 걸려 있던 일이 스르르 풀리는 날이에요."), "순위 말"),
    ("종교 말", setp(["wish", 0], "오늘도 기도하며 잘 지냈습니다."), "종교 말"),
    ("이야기 속 종교 말", setline(5, "분이는 새벽마다 부처님께 빌었어요."), "종교 말"),
    ("명리 용어", setp(["ddi", "말", "msg"], "내일 말띠는 육합이 들어 귀인이 가까이 오는 날이에요. 좋은 사람을 만나요."), "명리 용어"),
    ("투자 조언", setp(["ddi", "닭", "tip"], "내일은 주식을 조금 사 보세요. 작은 행운이 따라올 거예요."), "투자"),
    ("의료 조언", setp(["ddi", "용", "tip"], "아침에 혈압약을 꼭 챙겨 드세요. 하루가 든든해요."), "의료"),
    ("다른 띠 이름", setp(["ddi", "소", "more"], "돼지띠 식구가 있으면 같이 웃어 보세요. 짐을 나눠요."), "다른 띠"),
    ("끝 인사 틀", setp(["ddi", "개", "bye"], "내일은 빈틈없이, 마음 편한 하루 되세요."), "띠 분들"),
    ("좋은 말 7줄", lambda sc: sc["wish"].pop(), "딱 8줄"),
    ("좋은 말 끝", setp(["wish", 0], "오늘 하루도 무사히 잘 지냈어요."), "니다"),
    ("날짜", setp(["date"], "2026-11-27"), "date"),
    ("띠 글 복사", lambda sc: sc["ddi"]["양"].update(msg=sc["ddi"]["쥐"]["msg"].replace("쥐띠", "양띠")), "비슷하다"),
    ("화면 한 줄 너무 김", setp(["story", "card"], "서로 몰래 챙겨 주는 그 따뜻한 마음이야말로\n우리 집의 진짜 복"), "story.card"),
    ("띠 빠짐", lambda sc: sc["ddi"].pop("원숭이"), "ddi.원숭이: 없다"),
    ("이야기 너무 짧음", lambda sc: sc["story"].update(lines=sc["story"]["lines"][:40]), "story.lines"),
    ("제목에 숫자", setp(["story", "title"], "시집살이 3년 만에 시어머니가 건넨 보따리"), "읽기 어려운 글자"),
    ("제목 너무 짧음", setp(["story", "title"], "쌀 한 줌"), "story.title"),
    ("제목에 띠 이름", setp(["story", "title"], "쥐띠 며느리가 밥 지을 때마다 쌀을 덜어 둔 까닭"), "띠 이름"),
    ("실화라고 말함", setline(0, "이건 실화예요. 옛날 경상도 어느 고을에 반듯한 집안이 있었어요."), "지어낸 사연"),
    ("배경 그림에 사람", setp(["story", "scene"], "an old woman sitting in a traditional Korean kitchen at night"), "사람"),
    ("배경 그림에 한글", setp(["story", "scene"], "초가집 뒷방 항아리, a quiet night in late autumn village"), "영어"),
    ("같은 문장 두 번", setline(1, SAMPLE["story"]["lines"][0]), "똑같다"),
]
for name, fn, needle in cases:
    hit, errs = bad_with(fn, needle)
    ck(f"막는다 — {name}", hit, str(errs[:3]))

print("■ 잘못 막지 않는 것(낱말 속에 숨은 금지어)")
for text in ("할머니가 팥죽을 쑤어 호랑이를 기다렸어요.", "평강 공주님은 온달을 찾아갔어요.", "아궁이 위에 솥을 걸었어요.",
             "청소, 빨래, 집안일 등 할 일이 많지요.", "헉헉 숨을 고르며 산을 넘었어요.", "큰일보다 작은 일에서 기분 좋은 일이 생겨요.",
             "곶감이 그렇게 무서운 놈인가 했지요.", "손주한테 과자를 사주며 웃었어요.", "조용한 편인데도 마음이 따뜻해요.",
             "이 위에 볏단을 얹어 두었어요.", "친정어머니가 걱정 섞인 기별을 보내오기도 했어요.",
             "노인들은 기운이 없어 마루에 누워만 있었지요."):
    ck(f"통과 — '{text}'", N.ban_hits(text) == [] and N.bad_chars(text) == [], str(N.ban_hits(text)))
ck("이야기 속 대사의 '틀림없이'는 통과(운세 장담이 아니다) · 띠 글에서는 막는다",
   N.ban_hits("틀림없이 그 사람이었어요.", story=True) == [] and N.ban_hits("틀림없이 돈이 들어와요.") != [])

print("■ 업로드 글")
desc = N.description_for(plan, "00:00 안부 인사\n00:55 오늘 밤 이야기\n16:14 빗소리")
ck("설명란: 이야기 제목 첫 줄 · 창작 표시 · 피아노 출처(CC BY) · 재미로 · 입춘 기준 · 표식 끝 줄",
   desc.startswith(plan["story"]) and N.FICTION in desc and "Kevin MacLeod" in desc
   and "creativecommons.org/licenses/by/4.0" in desc and "재미로" in desc and "입춘" in desc
   and desc.rstrip().endswith(N.marker("2026-11-28")))
tt = N.title_for(plan)
ck("제목: 이야기 제목이 맨 앞 · 갈래 · 내일 날짜 · 100자 이하",
   tt.startswith(plan["story"]) and "야담" in tt and "11월 29일" in tt and len(tt) <= 100, tt)
long_plan = dict(plan, story="가" * N.LIMITS["story_title"][1], story_kind="노후 사연", for_short="12월 31일")
ck("제일 긴 이야기 제목으로도 영상 제목 100자 이하", len(N.title_for(long_plan)) <= 100)
ck("태그에 야담·노후사연·오디오북", all(t in N.tags_for(plan) for t in ("야담", "노후사연", "오디오북")))
ck("이미 올렸나 — 설명란 표식으로", N.already_uploaded([{"description": desc, "video_id": "abc"}], D) == "abc"
   and N.already_uploaded([{"description": desc}], dt.date(2026, 11, 29)) is None)
ck("예약 공개 — 17:30 이면 그날 20:00 KST(11:00Z)",
   N.publish_at(D, dt.datetime(2026, 11, 28, 17, 30, tzinfo=N.KST)) == "2026-11-28T11:00:00Z")
ck("예약 공개 — 19:55 지나면 바로 공개(None)", N.publish_at(D, dt.datetime(2026, 11, 28, 19, 55, tzinfo=N.KST)) is None)

print("■ 화면·시간표(렌더러)")
import radio_night_render as R  # noqa: E402

wd = tempfile.mkdtemp(prefix="radio_t_")
try:
    kinds = {}
    for p in plan["parts"]:
        for c in p["chunks"]:
            kinds.setdefault(c["slide"]["kind"], c["slide"])
    kinds["rain"] = {"kind": "rain"}
    ok = True
    for k, sp in kinds.items():
        im = R.draw_slide(sp, wd)
        ok = ok and im.size == (R.W, R.H) and im.mode == "RGBA"
    ck(f"화면 {len(kinds)}가지 전부 그려진다(1920×1080 투명 판)", ok, str(sorted(kinds)))
    th = R.draw_thumbnail(plan, R.find_bg("story", [R.ASSETS]), wd)
    ck("썸네일 1280×720", th.size == (1280, 720))
    ck("배경 그림 다섯 장(hello·ddi·story·wish·night)이 레포에 있다",
       all(os.path.exists(R.find_bg(b, [R.ASSETS])) for b in ("hello", "ddi", "story", "wish", "night")))
    ck("피아노 파일·출처가 레포에 있다", os.path.exists(R.MUSIC) and os.path.exists(os.path.join(R.ASSETS, "CREDITS.md")))
    durs = {t: 2.0 for t in texts}
    items, parts, vend = R.timeline(plan, durs)
    ck("시간표: 조각 수 = 대본 조각 수 · 끝이 늘어난다", len(items) == len(texts)
       and all(items[i]["start"] < items[i + 1]["start"] for i in range(len(items) - 1)))
    ck("시간표: 좋은 말 다음 쉼 5.5초가 반영된다",
       any(abs(it["gap"] - 5.5) < 1e-6 for it in items if it["part"] == "wish"))
    ch = R.chapters(parts, vend)
    ck("목차: 00:00 으로 시작 · 빗소리로 끝", ch.startswith("00:00 안부 인사") and ch.rstrip().endswith("빗소리"))
    ck("빗소리 기본 30분", R.RAIN_MIN == 30.0 and N.RAIN_MIN == 30.0)
    ck("빗소리에 딸깍(물방울) 층이 없다 — '찌직 소리에 나갑니다'(11/29 조사)",
       "aevalsrc" not in open(os.path.join(HERE, "radio_night_render.py"), encoding="utf-8").read())
    f_, ls_ = R.wrap_fit("새색시가 밥 지을 때마다 쌀 한 줌을 덜어 둔 까닭이 궁금한 시어머니", R.serif, 1180, 3, 112, 64)
    ck("긴 이야기 제목도 세 줄 안에 들어간다", 1 <= len(ls_) <= 3, str(ls_))
    _req = open(os.path.join(HERE, "requirements.txt"), encoding="utf-8").read().lower()
    _src = "".join(open(os.path.join(HERE, n), encoding="utf-8").read()
                   for n in ("radio_night.py", "radio_night_render.py", "run_radio_night.py"))
    _rsrc = open(os.path.join(HERE, "radio_night_render.py"), encoding="utf-8").read()
    ck("영상: 글자 판에 fps 필터를 걸지 않는다 · xfade 사슬 없음(11/28 메모리 25GB → Actions 실행기 끊김)",
       "[1:v]fps" not in _rsrc and "xfade" not in _rsrc.split("def build_video")[1].split("# ── 목소리")[0])
    ck("Actions 에 없는 모듈(numpy 등)을 쓰지 않는다 — requirements 에 있는 것만(11/28 시험 실행 실패)",
       all(m not in _src or m in _req for m in ("import numpy", "import cv2", "import scipy")))

    if shutil.which(R.R.FFMPEG) or os.path.exists(R.R.FFMPEG):
        print("■ 짧은 가짜 목소리 렌더(ffmpeg)")
        os.environ["WEEKLY_MOCK_TTS"] = "1"
        mini = dict(plan, parts=[dict(plan["parts"][0], chunks=plan["parts"][0]["chunks"][:2]),
                          dict(plan["parts"][1], chunks=plan["parts"][1]["chunks"][:2]),
                          dict(plan["parts"][2], chunks=plan["parts"][2]["chunks"][:2]),
                          dict(plan["parts"][-1], chunks=plan["parts"][-1]["chunks"][-3:])])
        old = R.RAIN_MIN
        R.RAIN_MIN = 0.5
        try:
            out = os.path.join(wd, "mini.mp4")
            info = R.render(mini, out, os.path.join(wd, "work"))
        finally:
            R.RAIN_MIN = old
        ck("mp4·썸네일·정보 파일이 생긴다", os.path.getsize(out) > 10000 and os.path.exists(info["thumb"])
           and os.path.exists(out[:-4] + "_info.json"))
        ck("전체 = 말 + 빗소리 꼬리", abs(info["total_min"] - info["voice_end_min"] - 0.5) < 0.02, str(info))
        import run_radio_night as RUN
        ck("길이 검사: 짧은 시험 영상은 막는다", RUN.check_length(info) is not None)
        ck("길이 검사: 말 16분 + 빗소리 30분은 통과",
           RUN.check_length({"voice_end_min": 16.2, "total_min": 46.2}) is None)
    else:
        print("  (ffmpeg 없음 — 렌더 시험 건너뜀)")
finally:
    shutil.rmtree(wd, ignore_errors=True)

print()
if FAIL:
    print(f"❌ 실패 {len(FAIL)}개: {FAIL}")
    sys.exit(1)
print("✅ 전부 통과")
