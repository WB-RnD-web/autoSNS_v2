#!/usr/bin/env python3
"""table_fx.py — 표 쇼츠 훅·이펙트(2026-12-17 사용자 "지금 만들어지는 거에서 훅을 잘 잡는 방법이나 이펙트")
+ 밝은 판(2026-12-18 사용자 "이미지처럼 아예 하지말고 … 색상이 어두워서 그런가??" → "둘 다 바꿔줘").
실행: python pipeline/test_table_fx.py"""
from __future__ import annotations
import datetime as dt
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import table_fx as F             # noqa: E402
import intro as I                # noqa: E402
import outro as O                # noqa: E402
import motion_short as M         # noqa: E402
import fortune_card, theme_card, name_card, age_card, flow_card  # noqa: E402,E401

FAIL = 0


def ck(name, cond, detail=""):
    global FAIL
    if cond:
        print(f"  ✓ {name}")
    else:
        FAIL += 1
        print(f"  ✗ {name}  {detail}")


D = dt.date
KST = dt.timezone(dt.timedelta(hours=9))
print("── 켜는 날 · 판정")
ck("12/20(FX_FROM)부터 · 끝 없음", not F.is_on(D(2026, 12, 19)) and F.is_on(D(2026, 12, 20)) and F.FX_UNTIL is None
   and F.is_on(D(2027, 6, 1)))
_u = F.FX_UNTIL
F.FX_UNTIL = D(2026, 12, 30)
ck("끄려면 FX_UNTIL = 마지막 날", F.is_on(D(2026, 12, 30)) and not F.is_on(D(2026, 12, 31)))
F.FX_UNTIL = _u
ck("판정 비교: 12/13~12/19 붙기 전(off) · 12/20(검은 판 이펙트만 나간 날)은 빼고 · 12/21~12/27 밝은 판(on) · 밖은 None",
   F.arm(D(2026, 12, 13)) == "off" and F.arm(D(2026, 12, 19)) == "off" and F.arm(D(2026, 12, 20)) is None
   and F.arm(D(2026, 12, 21)) == "on" and F.arm(D(2026, 12, 27)) == "on" and F.arm(D(2026, 12, 12)) is None
   and F.arm(D(2026, 12, 28)) is None)
src_pulse = open(os.path.join(ROOT, "tools", "pulse.py"), encoding="utf-8").read()
ck("채널 맥박이 'fx' arms 를 table_fx.arm 으로 나눈다", '"fx": "table_fx"' in src_pulse)
E = json.load(open(os.path.join(ROOT, "tools", "pulse_experiments.json"), encoding="utf-8"))
E = E if isinstance(E, list) else E.get("experiments", E)
ex = next((e for e in E if isinstance(e, dict) and e.get("id") == "table-fx"), None)
ck("실험 'table-fx' 등록(arms fx · 12/13~12/27 · 판정 12/30 · flow 는 빼고)", ex is not None and ex.get("arms") == "fx"
   and ex.get("start") == "2026-12-13" and ex.get("end") == "2026-12-27" and ex.get("judge") == "2026-12-30"
   and "daily" in ex.get("formats", []) and "flow" not in ex.get("formats", []), str(ex)[:200])

print("── 어떤 편에 붙나")
noon = dt.datetime(2026, 12, 21, 1, 0, tzinfo=KST)
d = D(2026, 12, 21)
sb_f = fortune_card.make_storyboard(d)
sp_f = fortune_card.build_spec(sb_f)
ck("06:00 띠별 운세 표 → 붙음(표 날짜)", F.for_storyboard(sb_f, sp_f, now=noon) == {"date": "2026-12-21"})
sb_f19 = fortune_card.make_storyboard(D(2026, 12, 19))
ck("FX_FROM 전 날짜 → 안 붙음", F.for_storyboard(sb_f19, fortune_card.build_spec(sb_f19),
                                                 now=dt.datetime(2026, 12, 19, 1, 0, tzinfo=KST)) is None)
sb_fl = flow_card.storyboard(d)
ck("10:40 출생연도 3년 복 표(yearlist)도 붙음(금가루만)", F.for_storyboard(sb_fl, sb_fl, now=noon) is not None)
ck("운세가 아닌 토픽은 안 붙음", F.for_storyboard({"topic": "news", "date": "2026-12-21",
                                                  "scenes": [{"type": "card", "rows": []}]}, now=noon) is None)

print("── 밝은 판 띠 캐릭터")
ck("띠 12개 모두 캐릭터 그림(투명 webp · 한 장 60KB 아래)", all(F.char_src(a) for a in F.ZODIAC)
   and all(os.path.getsize(os.path.join(F.ZODIAC_DIR, f + ".webp")) < 60_000 for f in F.ZODIAC.values()),
   str([a for a in F.ZODIAC if not F.char_src(a)]))
ck("그림 경로는 HyperFrames 프로젝트(motion/) 안 · 모르는 띠는 None", F.char_src("원숭이") == "assets/zodiac/09_monkey.webp"
   and F.char_src("고양이") is None and F.char_src("") is None)
ck("그림 출처 README(우리 Spark 3D 캐릭터에서 오려 냄)", os.path.exists(os.path.join(F.ZODIAC_DIR, "README.md")))
ck("묻는 말: '오늘 띠별 운세 순위' → '오늘 복 들어오는 띠' · 테마는 '순위'를 뗀다",
   F.hook_title({"title": "오늘 띠별 운세 순위"}) == "오늘 복 들어오는 띠"
   and F.hook_title({"title": "이번 주 띠별 운세 순위"}) == "이번 주 복 들어오는 띠"
   and F.hook_title({"title": "오늘의 띠별 운세 순위"}) == "오늘 복 들어오는 띠" and F.hook_title({}) == "오늘 복 들어오는 띠"
   and F.hook_title({"title": "귀인 만나는 띠 순위"}) == "귀인 만나는 띠" and F.LINE2 == "내 띠는 몇 등?")

print("── 띠 순위표 칸 자리(1위 크게 · 2~3위 · 4~12위)")
P = F.PODIUM
ck("칸 12개 · 1위 = 판 폭 한 칸 · 2~3위 둘 · 4~12위 아홉", len(P) == 12 and P[0][4] == "hero" and P[0][2] == F.BW
   and [p[4] for p in P[1:3]] == ["mid", "mid"] and all(p[4] == "sm" for p in P[3:]))
ck("오른쪽 버튼 열은 거의 비우고(~970) · 아래 쇼츠 제목 자리(1460~)는 비운다 · 위는 묻는 말 아래(390~)",
   all(x >= 40 and x + w <= 970 and y >= 390 and y + h <= 1460 for x, y, w, h, _ in P), str(P[-1]))


def _overlap(a, b):
    return a[0] < b[0] + b[2] and b[0] < a[0] + a[2] and a[1] < b[1] + b[3] and b[1] < a[1] + a[3]


ck("칸끼리 겹치지 않는다", not any(_overlap(P[i], P[j]) for i in range(12) for j in range(i + 1, 12)))
hx, hy, hd = F.HERO_SEAL
ck("1위 칸 도장은 칸 안 · 띠 이름(왼쪽 456~)에 안 닿는다", hx - hd // 2 >= 0 and hx + hd // 2 < 456
   and hy - hd // 2 >= 0 and hy + hd // 2 <= F.HERO_H)

# 칸 안 글자 폭(card_cell_html 과 같은 자리) — 글자 크기 × 글자 폭이 자리 안에 들어가야 한다
_lw = max(120, F.BW - 22 - 620)
ROOM = {("hero", "nm"): F.BW - 456 - 20, ("hero", "ln"): _lw - 44, ("hero", "yr"): F.BW - 300 - 24,
        ("mid", "nm"): F.MID_W - 178, ("mid", "yr"): F.MID_W - 178, ("sm", "nm"): F.SM_W - 138, ("sm", "yr"): F.SM_TEXT_W}
TXT = re.compile(r'<(?:div|span) class="(nm|ln|yr)" style="font-size:(\d+)px">([^<]*)</')


def _cell_bad(k, r):
    out = []
    h = F.card_cell_html("s0", k, r)
    size = F.card_box(k)[4]
    for cls, fs, txt in TXT.findall(h):
        txt = txt.replace("&amp;", "&")
        room = ROOM.get((size, cls))
        if size == "mid" and cls == "ln":
            room = F.MID_W - 178 - (int(F.em(f'{int(r.get("score", 0))}점') * 40) + 10) - 24
        if room and int(fs) * F.em(txt) > room + 1:
            out.append((size, cls, txt, fs, room))
    return out


bad = []
for k in range(60):
    dd = D(2026, 12, 21) + dt.timedelta(days=k)
    scs = [fortune_card.build_spec(fortune_card.make_storyboard(dd))["scenes"][0]]
    if not theme_card.is_age_day(dd):
        scs += [x for x in theme_card.storyboard(dd).get("scenes", []) if x.get("type") == "card"]
    for x in scs:
        if F.podium_ok(x):
            for kk, r in enumerate(x["rows"]):
                bad += [(str(dd),) + b for b in _cell_bad(kk, r)]
ck("60일: 띠 순위표 칸마다 띠 이름·한 줄·출생연도가 자리를 안 넘는다", not bad, str(bad[:3]))

print("── 화면(06:00 표 · 12/21)")
narr = "왕별이 운세! 오늘은 원숭이띠가 일등이에요. 하는 일이 술술 풀린대요. 이등은 닭띠, 삼등은 소띠고요. 내 띠도 한번 찾아보세요."
sc = dict(sp_f["scenes"][0], start=0.0, clip=14.0, narration=narr)
ib = I.for_storyboard(sb_f, sp_f, now=noon)
ob = O.for_storyboard(sb_f, sp_f, now=noon)
st = dict(ib, hold=I.HOLD, fade=I.FADE)
oo = dict(ob, start=11.7, dur=2.3, t2=1.2, tempo=1.0)
fx = dict(F.for_storyboard(sb_f, sp_f, now=noon), narration=narr, vo_t0=0.0, vo_dur=10.5, seal=ib.get("seal") or "1위")
page = M.build_html([sc], 14.0, sp_f["accent"], intro=st, outro=oo, fx=fx)
base = M.build_html([sc], 14.0, sp_f["accent"], intro=st, outro=oo)
top_animal = sorted(sc["rows"], key=lambda r: r["rank"])[0]["animal"]
ck("칸 12개 · 1위 칸 = 금빛 큰 칸(hero r1) · 2·3위 은·동(mid)", page.count('class="bc ') == 12
   and 'class="bc hero r1"' in page and 'class="bc mid r2"' in page and 'class="bc mid r3"' in page)
ck("밝은 판: 배경판이 표 앞에 깔린다 · 배경 그림(어두운 막)은 안 깐다 · 칸마다 띠 캐릭터 12개",
   'id="bright"' in page and page.index('id="bright"') < page.index('id="s0-c0"') and 'id="bg"' not in page
   and page.count('<img class="ch" src="assets/zodiac/') == 12 and f'assets/zodiac/{F.ZODIAC[top_animal]}.webp' in page)
ck("위 묻는 말 두 줄 '(12/21 월요일) 이번 주 복 들어오는 띠 / 내 띠는 몇 등?' · 아래 '재미로 보는 운세예요'",
   "이번 주 복 들어오는 띠" in page and "내 띠는 몇 등?" in page and "재미로 보는 운세예요" in page)
ck("도장 판(어두운 막)은 안 그린다 — 1위 칸에 도장 · 금가루 · 빛줄기", 'id="intro"' not in page and 'id="fxseal"' in page
   and page.count('class="fxdust"') == 18 and 'id="s0-c0-sh"' in page and 'id="intro"' in base)
ck("끝인사는 표를 덮지 않는 띠(제목 자리) · 어두운 막 없음", 'id="outro" class="banner"' in page and 'class="ov"' not in page
   and "내일 1위는 누굴까요?" in page and 'class="ov"' in base)
ck("끝인사 띠 아래 끝(84+260)이 1위 칸 위(402)보다 위", M.BANNER_TOP + M.BANNER_H < F.PODIUM[0][1])
fx_js = page[page.index("tl.fromTo(\"#fxseal\""):]
ck("이펙트 움직임은 CSS filter 를 안 쓴다(렌더 느려짐 · 09-27) · 표를 투명에서 시작하지 않는다",
   "filter" not in fx_js.split("tl.fromTo(\"#prog\"")[0] and 'tl.from("#s0' not in page)
ck("keyframes 를 안 쓴다(HyperFrames 0.7.9 가 timeline 전체를 못 돌린다 · 12/17 렌더로 확인)", "keyframes" not in page)
_ends = []
for m in re.finditer(r'tl\.fromTo\("#fxd\d+",\{y:0\},\{y:-170,duration:([\d.]+),ease:"none",repeat:(\d+)\},([\d.]+)\)', page):
    _ends.append(float(m.group(3)) + float(m.group(1)) * (int(m.group(2)) + 1))
ck("금가루는 영상 안에서 끝난다(timeline 이 영상보다 길어지지 않게)", _ends and max(_ends) <= 14.0 + 1e-6, str(max(_ends or [0])))
ck("도장은 0초에 시작해 띵(0초)과 거의 같이 찍힌다", 'tl.fromTo("#fxseal",{scale:2.1,rotation:-26},{scale:1,rotation:-10,duration:0.14' in page
   and F.SEAL_AT <= 0.2)
ms = F.mentions(sc, narr, 0.0, 10.5)
ks = [k for _, k in ms]
ck("목소리가 1·2·3위 띠를 말하는 때에 그 칸이 빛난다(순서대로 · 목소리 안)",
   len(ms) == 3 and [F.rank_of(sc, k) for k in ks] == [1, 2, 3] and all(0 < t < 10.5 for t, _ in ms)
   and ms == sorted(ms) and all(f'id="fxg{k}"' in page for k in ks))
tw = F.find_at(narr, 0.0, 10.5)
ck("'내 띠도 찾아보세요'에서 물결이 칸을 훑는다(마지막 말 쪽)", tw is not None and ms[-1][0] < tw < 10.5
   and page.count('-w",{opacity:0},{opacity:1,duration:0.18') == 12)
ck("한 글자 이름은 안 찾는다(이름 글자 표 '경'·'달' 오인 방지)",
   F.mentions({"type": "grid", "cells": [{"big": "경", "small": "1위"}]}, "경사 경, 통달할 달", 0, 5) == [])
ck("빛줄기는 끝인사 전까지만", all(float(t) < 11.7 for t in re.findall(r'-sh",\{xPercent:-160\},\{xPercent:380,duration:0\.85,ease:"power1\.inOut"\},([\d.]+)\)', page)))
ck("이펙트가 없으면 예전 화면 그대로(fxseal·r1·밝은 판 없음)", "fxseal" not in base and " r1" not in base
   and "hero" not in base and 'id="bright"' not in base and "assets/zodiac/" not in base)
m = re.search(r'id="fxseal" style="left:(\d+)px;top:(\d+)px;width:(\d+)px', page)
ck("06:00 표 도장 = 1위 칸 안 캐릭터와 띠 이름 사이(HERO_SEAL)", m is not None
   and int(m.group(1)) == F.BX0 + hx - hd // 2 and int(m.group(2)) == F.HERO_Y + hy - hd // 2 and int(m.group(3)) == hd)

print("── 내 것 찾기 표(grid) · 순위 없는 표")
for slot in ("year", "surname", "lunar", "pm", "am"):
    gsb = name_card.storyboard(d, slot)
    gsc = dict(gsb["scenes"][0], start=0.0, clip=12.0)
    gp = M.build_html([gsc], 12.0, "#C9A227", fx={"narration": "왕별이 운세! 일등은 최씨예요.", "vo_t0": 0, "vo_dur": 8})
    rk1 = [k for k in range(len(gsc["cells"])) if F.rank_of(gsc, k) == 1]
    if rk1:
        m = re.search(r'id="fxseal" style="left:(\d+)px;top:(\d+)px;width:(\d+)px', gp)
        bx = {k: (x, y, w, h) for k, x, y, w, h in M.table_boxes(gsc)}
        x, y, w, h = bx[rk1[0]]
        ck(f"{slot}: 1위 칸만 금빛 · 도장이 칸 안 오른쪽에 들어간다", gp.count(" r1") == 1 and m is not None
           and int(m.group(3)) <= h and x + w // 2 <= int(m.group(1)) and int(m.group(1)) + int(m.group(3)) <= x + w)
    else:
        ck(f"{slot}: 순위 없는 칸 표는 도장 없음", 'id="fxseal"' not in gp)
    ck(f"{slot}: 밝은 판 · 4위 아래 칸은 고운 색 바탕", 'id="bright"' in gp and any(f"background:{c};border-color:{b}" in gp for c, b in F.GRID_PASTEL))
asb = age_card.storyboard(d, "fortune_theme")
if asb:
    asc = dict(asb["scenes"][0], start=0.0, clip=12.0)
    ap = M.build_html([asc], 12.0, "#C9A227", intro=dict(I.stamp(asb, d), hold=1.0, fade=0.25),
                      fx={"narration": "", "vo_t0": 0, "vo_dur": 8})
    ck("나이 표: 별 카드(도장 판)도 안 그리고 도장도 없다 · 금가루만", 'id="intro"' not in ap and 'id="fxseal"' not in ap
       and 'class="fxdust"' in ap)

print("── 렌더러 연결")
src = open(os.path.join(HERE, "motion_short.py"), encoding="utf-8").read()
bm = src[src.index("def build_motion("):]
ck("build_motion: spec['_fx'] 면 목소리 길이·대본을 넘긴다 · 도장 판이 안 덮으니 덮던 시간만큼 늘리지 않는다",
   'spec.get("_fx")' in bm and "None if fx_st else intro_st" in bm and "fx=fx_st" in bm
   and 'spec["_fx_applied"] = bool(fx_st)' in bm and "intro=intro_st" in bm)
rp = open(os.path.join(HERE, "run_pipeline.py"), encoding="utf-8").read()
ck("build_motion: 밝은 판 날은 배경 그림을 안 깐다", "_stage_bg(None if fx_st else spec.get(\"_bg\"))" in bm)
ck("run_pipeline: 밝은 판 날은 배경 그림을 안 만든다(Spark 시간 아낌)",
   'if not spec.get("_fx"):' in rp and rp.index('if not spec.get("_fx"):') < rp.index("_prepare_bg(sb, spec, wd)", rp.index("def _prepare_bg") + 30))
ck("run_pipeline: 도장 다음에 table_fx.for_storyboard · 실패해도 쇼츠는 나간다",
   "table_fx.for_storyboard(sb, spec)" in rp and "훅·이펙트 건너뜀" in rp
   and rp.index("intro.for_storyboard(sb, spec)") < rp.index("table_fx.for_storyboard(sb, spec)"))
ck("table_min_total: 도장 판이 없으면(None) 원래 최소 길이", M.table_min_total(9.0, None, 2.3) == 9.0
   and M.table_min_total(9.0, {"hold": 1.0, "fade": 0.25}, 2.3) > 9.0)
for kind in (O.TEASER_RANK, O.TEASER_TIER, O.TEASER_OTHER):
    f1, f2 = M.outro_banner_sizes({"line1": kind, "line2": O.TEASER_LINE2})
    ck(f"끝인사 띠 '{kind}' 한 줄 · 80px 이상", f1 * M._outro_em(kind) <= M.BANNER_W - 60 and f1 >= 80
       and f2 * M._outro_em(O.TEASER_LINE2) <= M.BANNER_W - 60)

print(f"\n{'✅ 전부 통과' if not FAIL else f'❌ {FAIL}개 실패'}")
sys.exit(1 if FAIL else 0)
