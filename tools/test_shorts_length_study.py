#!/usr/bin/env python3
"""shorts_length_study — 게시 N일 째 조회 맞추기 · 채널 평소 대비 · 같은 채널 안 비교 · 우리 표 보름 나누기. 실행: python tools/test_shorts_length_study.py"""
from __future__ import annotations
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import shorts_length_study as S  # noqa: E402

FAIL = 0


def ck(name, cond, detail=""):
    global FAIL
    if cond:
        print(f"  ✓ {name}")
    else:
        FAIL += 1
        print(f"  ✗ {name}  {detail}")


def vid(ch, dur, pub, views, title="띠 순위", niche="fortune_kr"):
    return {"ch": ch, "dur": dur, "pub": pub, "niche": niche, "title": title, "views": views}


print("── 게시 N일 째 조회")
v = vid("A", 9, "2026-10-01T00:00:00Z", {"2026-10-01T06": 100, "2026-10-08T00": 800, "2026-10-09T00": 900})
ck("스냅숏 사이는 직선으로(7일 = 10/8 00시 → 800)", S.views_at(v, 7) == 800)
ck("2일 째는 06시 100 ~ 10/8 800 사이", 100 < S.views_at(v, 2) < 800)
ck("추적이 늦게 시작했으면 None(첫 스냅숏이 목표보다 12시간 넘게 뒤)",
   S.views_at(vid("A", 9, "2026-09-01T00:00:00Z", {"2026-10-01T00": 5}), 7) is None)
ck("아직 그 나이가 안 됐으면 None", S.views_at(vid("A", 9, "2026-10-01T00:00:00Z", {"2026-10-02T00": 5}), 7) is None)

print("── 채널 평소 대비 · 구간 · 같은 채널 안")
reg = {}
for k in range(6):                      # A 채널: 9초 6편(조회 1000) · 40초 6편(조회 250)
    reg[f"a9{k}"] = vid("A", 9, "2026-10-01T00:00:00Z", {"2026-10-08T00": 1000})
    reg[f"a40{k}"] = vid("A", 40, "2026-10-01T00:00:00Z", {"2026-10-08T00": 250})
reg["b"] = vid("B", 50, "2026-10-01T00:00:00Z", {"2026-10-08T00": 99999})
reg["long"] = vid("A", 600, "2026-10-01T00:00:00Z", {"2026-10-08T00": 1})          # 3분 넘으면 쇼츠 아님
reg["other"] = vid("A", 9, "2026-10-01T00:00:00Z", {"2026-10-08T00": 1}, niche="stock_kr")
vids = S.collect(reg, "fortune_kr", 7, {"A": "가채널"})
ck("쇼츠(1~180초) · 고른 분야만", len(vids) == 13 and all(x["dur"] <= 180 for x in vids))
ck("채널 이름은 trend_niches 이름으로", {x["ch"] for x in vids} == {"가채널", "B"})
bb = {b["b"]: b for b in S.by_bucket(vids)}
ck("구간: 1~10초 · 31~45초 · 46~60초", set(bb) == {"1~10초", "31~45초", "46~60초"}, set(bb))
w = S.within_channel(vids)
ck("같은 채널 안: 9초 칸이 40초 칸의 4배(1000 vs 250)", "가채널" in w and w["가채널"][0][1] / w["가채널"][1][1] == 4.0, w)
ck("한 칸뿐인 채널(B)은 같은 채널 비교에서 빠진다", "B" not in w)

print("── 우리 표 쇼츠 보름 나누기")
own = {f"o{k}": vid("W", d, p, {"2026-10-01T00": 0, "2026-12-30T00": 10}, title=ti, niche="own_wb") for k, (d, p, ti) in enumerate([
    (9, "2026-10-03T00:00:00Z", "말년 복 있는 띠 순위 1위~12위"), (12, "2026-10-20T00:00:00Z", "태어난 달로 보는 순위"),
    (40, "2026-10-20T00:00:00Z", "금리 24년 만에 최고")])}
g = S.own_halves([dict(x, ratio=1) for x in S.collect(own, "own_wb", 7, {})])
ck("표 제목만 · KST 보름(상 1~15 · 하 16~)", set(g) == {("2026-10 상", "≤10초"), ("2026-10 하", "11~15초")}, set(g))

print("── 스튜디오 CSV(유효 조회수)")
import tempfile  # noqa: E402
with tempfile.NamedTemporaryFile("w", suffix=".csv", delete=False, encoding="utf-8-sig") as f:
    f.write("콘텐츠,동영상 제목,동영상 게시 시간,길이,유효 조회수,평균 시청 지속 시간,평균 조회율 (%),계속 시청함 (%),조회수\n"
            "합계,,,,30,0:00:17,161,62.29,90\n"
            'o0,말년 복,"Oct 3, 2026",9,20,0:00:15,190,60.5,60\n'
            'o2,금리,"Oct 20, 2026",40,10,0:00:30,70,40,30\n')
    path = f.name
st_ = S.load_studio(path)
os.unlink(path)
ck("합계 줄은 빼고 ID 별 길이·유효·조회·계속 시청", set(st_) == {"o0", "o2"} and st_["o0"] == {"len": 9, "eng": 20, "views": 60, "stay": 60.5})
rows = S.studio_rows(own, st_)
ck("레지스트리와 이어 표 쇼츠만(게시일 KST)", [(x["id"], str(x["d"])) for x in rows] == [("o0", "2026-10-03")], rows)

print("\n✅ 전부 통과" if not FAIL else f"\n❌ {FAIL}개 실패")
sys.exit(1 if FAIL else 0)
