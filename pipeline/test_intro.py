#!/usr/bin/env python3
"""intro.py — 표 쇼츠 첫 1초 '오늘 1위' 도장 + 띵 소리 + "왕별이 운세!"(2026-12-06 사용자). 실행: python pipeline/test_intro.py"""
from __future__ import annotations
import datetime as dt
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import intro as I                # noqa: E402
import outro as O                # noqa: E402
import lunar                     # noqa: E402
import motion_short as M         # noqa: E402
import fortune_card, theme_card, pulli_card, tier_card, gunghap_card, blessing_card, age_card, name_card  # noqa: E402,E401
from theme_card import BANNED    # noqa: E402

FAIL = 0


def ck(name, cond, detail=""):
    global FAIL
    if cond:
        print(f"  ✓ {name}")
    else:
        FAIL += 1
        print(f"  ✗ {name}  {detail}")


D = dt.date
d = D(2026, 12, 9)
print("── 켜는 날")
ck("12/8(INTRO_FROM)부터 · 끝 없음(INTRO_UNTIL None)", not I.is_on(D(2026, 12, 7)) and I.is_on(D(2026, 12, 8))
   and I.is_on(D(2027, 12, 31)) and I.INTRO_UNTIL is None)
_u = I.INTRO_UNTIL
I.INTRO_UNTIL = D(2026, 12, 20)
ck("끄려면 INTRO_UNTIL = 마지막 날", I.is_on(D(2026, 12, 20)) and not I.is_on(D(2026, 12, 21)))
I.INTRO_UNTIL = _u
ck("판정 비교: 12/1~12/7 붙기 전(off) · 12/8~12/14 붙은 뒤(on) · 밖은 None",
   I.arm(D(2026, 12, 1)) == I.arm(D(2026, 12, 7)) == "off" and I.arm(D(2026, 12, 8)) == I.arm(D(2026, 12, 14)) == "on"
   and I.arm(D(2026, 11, 30)) is None and I.arm(D(2026, 12, 15)) is None)
import importlib.util  # noqa: E402
_sp = importlib.util.spec_from_file_location("wb_intro_t", os.path.join(HERE, "intro.py"))
_m = importlib.util.module_from_spec(_sp)
_saved = list(sys.path)
sys.path[:] = [x for x in sys.path if os.path.abspath(x) != HERE]
for _k in ("lunar", "outro"):
    sys.modules.pop(_k, None)
try:
    _sp.loader.exec_module(_m)                    # 맥박처럼 파일 경로로만 불러도(옆 모듈을 스스로 찾는다)
    ok = _m.arm(D(2026, 12, 9)) == "on"
except Exception as ex:  # noqa: BLE001
    ok = repr(ex)
sys.path[:] = _saved + [x for x in sys.path if x not in _saved]
ck("맥박이 파일 경로로 불러도 된다(tools/pulse.py ARMS 'intro')", ok is True, ok)
ck("짧게: 1초 머물고 0.25초에 걷힌다", I.HOLD <= 1.0 and I.FADE <= 0.3)

print("── 표마다 도장 글(실제 표 만드는 코드로)")
B = {"fortune": fortune_card.build_spec(fortune_card.make_storyboard(d)), "theme": theme_card.storyboard(d),
     "pulli": pulli_card.storyboard(d), "tier": tier_card.storyboard(d), "gunghap": gunghap_card.storyboard(d),
     "bless": blessing_card.storyboard(d), "age": age_card.storyboard(d, "fortune_age")}
B.update({f"name:{s}": name_card.storyboard(d, s) for s in name_card.ROTATION})
st = {k: I.stamp(v, d) for k, v in B.items()}
ck("전부 도장이 나온다 · 날짜 줄은 양력·음력 같이", all(st.values())
   and all(x["date_line"] == "양력 12월 9일 · 음력 11월 1일" for x in st.values()), {k: v and v["date_line"] for k, v in st.items()})
f1 = fortune_card.build_spec(fortune_card.make_storyboard(d))["scenes"][0]["rows"]
top = min(f1, key=lambda r: r["rank"])["animal"]
ck("매일 운세 표: '오늘 띠별 운세' · 도장 1위 · 그날 1위 띠", st["fortune"]["head"] == "오늘 띠별 운세"
   and st["fortune"]["seal"] == "1위" and st["fortune"]["big"] == f"{top}띠!", st["fortune"])
ck("특집·풀이 표: 표 제목 + 1위 띠", st["theme"]["seal"] == st["pulli"]["seal"] == "1위"
   and st["theme"]["head"] == theme_card.storyboard(d)["scenes"][0]["title"] and st["pulli"]["big"].endswith("띠!"))
ck("등급표: 도장 = 맨 위 칸('대길') · 그 칸 띠들", st["tier"]["seal"] == "대길" and st["tier"]["big"].endswith("띠!")
   and "·" in st["tier"]["big"], st["tier"])
ck("내 것 찾기 순위(달·해 끝자리·성씨·음력 끝자리): 1위 칸", all(st[f"name:{s}"]["seal"] == "1위" for s in ("pm", "year", "surname", "lunar")))
ck("해 끝자리는 '끝자리 7년생!'처럼(그냥 '7년생'은 헷갈린다)", re.fullmatch(r"끝자리 \d년생!", st["name:year"]["big"]), st["name:year"])
ck("순위 없는 표(궁합·덕담·나이·이름 글자): 도장 대신 별 · 큰 글자 = 표 제목", all(st[k]["seal"] is None for k in ("gunghap", "bless", "age", "name:am"))
   and st["age"]["big"] == "새 일이 트이는 나이" and st["age"]["head"] == "출생연도로 보는")
ck("덕담표(밝은 꽃 바탕)는 밝은 판", st["bless"]["light"] and not st["fortune"]["light"])
words = [x for v in st.values() for x in (v["head"], v["big"], v["seal"] or "")]
ck("금지 말 없음", not any(w in x for x in words for w in BANNED), [x for x in words if any(w in x for w in BANNED)])
ck("표 장면이 없으면 None(소식·지혜 등)", I.stamp({"scenes": [{"type": "hook"}]}, d) is None)

print("── 화면(HTML)")
sizes = {k: M.intro_sizes(v) for k, v in st.items()}
ck("큰 글자 90px 이상 · 짧은 1위(띠·달·성씨)는 150px 이상 · 머리말 56px 이상(어르신 눈높이)",
   all(b >= 90 and h >= 56 for b, h in sizes.values())
   and all(sizes[k][0] >= (150 if len(st[k]["big"]) <= 4 else 120) for k in ("fortune", "pulli", "name:pm", "name:surname")), sizes)
# ↑ 12/12: 아침 표 1위가 해시 대신 육합 띠가 되면서 12/9 1위가 '원숭이띠!'(5자)가 됐다 — 5자(호랑이·원숭이)는 120px 이상
ck("긴 글은 도장을 위로 올리고 두 줄까지(띠별로 드리는 / 한마디)", M.intro_layout(st["bless"])[3]
   and len(M.intro_layout(st["bless"])[0]) == 2 and not M.intro_layout(st["fortune"])[3])
sc = dict(theme_card.storyboard(d)["scenes"][0], start=0.0, clip=9.0)
s1 = dict(st["theme"], hold=I.HOLD, fade=I.FADE)
html = M.build_html([sc], 9.0, "#C9A227", bg=True, intro=s1)
ck("도장 판 · 날짜 줄 · 도장 · 큰 글자", 'id="intro" class="dark"' in html and ">양력 12월 9일 · 음력 11월 1일<" in html
   and '<span class="iseal">1위</span>' in html and f"<span>{s1['big']}</span>" in html)
ck("★0초에 이미 보인다(막은 처음부터 불투명 · 0초 set) · 1초에 걷힌다",
   "#intro{position:absolute;inset:0;z-index:60;opacity:1;" in M.CSS_INTRO and 'tl.set("#intro",{opacity:1},0);' in html
   and 'tl.to("#intro",{opacity:0,duration:0.25,ease:"power1.in"},1.00);' in html)
ck("순위 없는 표는 별(도장 없음)", '<span class="istar"></span>' in M.intro_html(st["gunghap"]) and "iseal\">" not in M.intro_html(st["gunghap"]))
ck("도장 없으면 HTML 에 흔적 없음(기존 화면 그대로)", "#intro" not in M.build_html([sc], 9.0, "#C9A227", bg=True))
tops = [(k, int(re.search(r'class="ipanel" style="top:(\d+)px"', M.intro_html(v)).group(1))) for k, v in st.items()]
ck("판 자리: x 60~960 · 위 470 이상(검색 줄 비움)", all(t >= 470 for _, t in tops)
   and "#intro .ipanel{position:absolute;left:60px;width:900px;" in M.CSS_INTRO, tops)
both = M.build_html([sc], 9.3, "#C9A227", intro=s1, outro=dict(O.build(d, B["theme"]), start=7.0, dur=2.3, t2=1.2, tempo=1.0))
ck("처음(도장)과 끝('내일 1위는 누굴까요?')이 한 편에 같이", 'id="intro"' in both and 'id="outro"' in both
   and "누굴까요?" in both)

print("── 소리 · 렌더러 연결")
ck("첫 내레이션 앞에 '왕별이 운세!'(두 번 붙이지 않는다)", I.with_prefix("말년 복 순위입니다.") == "왕별이 운세! 말년 복 순위입니다."
   and I.with_prefix(I.with_prefix("가")) == "왕별이 운세! 가")
src = open(os.path.join(HERE, "motion_short.py"), encoding="utf-8").read()
bm = src[src.index("def build_motion("):]
vt = src[src.index("def vo_track("):src.index("def build_motion(")]
ck("build_motion: 도장이 깨지면 도장 없이 · 첫 목소리 앞 무음 자르기 · 띵이 안 돼도 도장은 간다 · HTML 에 넘긴다",
   "도장 없이" in bm and 'intro_mod.with_prefix(scenes[0].get("narration", ""))' in bm and 'vo_0_trim.wav' in bm
   and "소리 없이" in bm and 'spec["_intro_applied"] = intro_st' in bm and "intro=intro_st" in bm
   and bm.index("intro_mod.with_prefix") < bm.index("synth_vo(sc[\"narration\"]"))
ck("vo_track: '띵'은 0초에(목소리와 같이 섞는다 · 배경음 밑에서도)", 'adelay=0|0' in vt and '"_intro_applied"' in vt
   and vt.index('"_intro_applied"') < vt.index("anullsrc"))
import shutil  # noqa: E402
import tempfile  # noqa: E402
if shutil.which(M.FFMPEG) or os.path.isfile(str(M.FFMPEG)):
    with tempfile.TemporaryDirectory() as td:
        w = M.intro_chime(td)
        dur = M.probe_dur(w)
        ck("띵 소리: ffmpeg 로 만든다(음원 파일 없음) · 1초 안", os.path.isfile(w) and 0.5 < dur <= 1.0, dur)
else:
    print("  (ffmpeg 없음 — 띵 소리 만들기는 건너뜀)")
rp = open(os.path.join(HERE, "run_pipeline.py"), encoding="utf-8").read()
ck("run_pipeline: 끝인사 다음에 도장 · 실패해도 쇼츠는 나간다", "import intro" in rp
   and rp.index("outro.for_storyboard(sb, spec)") < rp.index("intro.for_storyboard(sb, spec)") < rp.index("motion_short.build_motion(")
   and "첫 화면 도장 건너뜀" in rp)
sb = {"date": "2026-12-09", "topic": "fortune_theme", "scenes": [{"type": "card"}]}
k = dt.timezone(dt.timedelta(hours=9))
ck("for_storyboard: 표 쇼츠 + 켜는 날 → 도장 · 켜기 전 날 · 표가 아닌 쇼츠 → None",
   I.for_storyboard(sb, B["theme"], now=dt.datetime(2026, 12, 8, 20, 0, tzinfo=k)) is not None
   and I.for_storyboard(dict(sb, date="2026-12-07"), B["theme"], now=dt.datetime(2026, 12, 6, 20, 0, tzinfo=k)) is None
   and I.for_storyboard(dict(sb, topic="news"), B["theme"], now=dt.datetime(2026, 12, 8, 20, 0, tzinfo=k)) is None)
ck("음력 표 밖 날짜면 날짜 줄은 양력만(틀린 음력을 쓰지 않는다)", I.stamp(B["theme"], D(2040, 1, 1))["date_line"] == "양력 1월 1일"
   and lunar.label(D(2040, 1, 1)) is None)

print("\n✅ 전부 통과" if not FAIL else f"\n❌ {FAIL}개 실패")
sys.exit(1 if FAIL else 0)
