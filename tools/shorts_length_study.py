#!/usr/bin/env python3
"""쇼츠 길이 ↔ 조회 — 트렌드 레이더가 모은 실제 숫자로 본다(읽기만 · API 안 씀 · 돈 안 듦).

왜(2026-12-06): 사용자 "꼭 짧아야 하는 건지 우리랑 비슷한 채널들 조사해서 똑바로 확인해. 근거를 멋대로 생각하지 말고".
  data/trend-radar 의 registry.json 에 참고 채널·우리 채널 영상마다 길이(dur 초)와 조회 스냅숏(하루 1~2번)이 있다.
  그걸로 '게시 N일 째 조회'를 맞춰 보고, 채널 크기 차이를 빼려고 채널 평소(그 채널 쇼츠 중앙값) 대비로도 본다.

보는 것:
  · 채널별 길이 · 조회 중앙값(어떤 채널이 어떤 길이를 쓰나)
  · 길이 구간별 조회 · 채널 평소 대비 · 평소 3배 넘은 비율
  · ★같은 채널 안에서 길이별(채널 차이가 빠진다 — 가장 믿을 만한 비교)
  · (own) 우리 표 쇼츠를 보름 단위로 나눠 길이별(시기 차이를 뺀다)
한계: 길이는 형식(표 · 말하는 영상)과 같이 움직인다 — 길이만의 효과가 아니다. 한 칸 5편 미만은 믿지 않는다.

    git fetch origin data/trend-radar
    python tools/shorts_length_study.py                      # fortune_kr · 7일
    python tools/shorts_length_study.py --niche senior_kr
    python tools/shorts_length_study.py --niche own_wb --days 2 --own
    python tools/shorts_length_study.py --studio 스튜디오_내보내기.csv     # 유효 조회수로(PC 에서 받아 온 CSV)
"""
from __future__ import annotations

import argparse
import collections
import datetime as dt
import json
import os
import re
import statistics as st
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
BUCKETS = [(1, 10), (11, 15), (16, 20), (21, 30), (31, 45), (46, 60), (61, 90), (91, 180)]
HIT = 3.0                      # 채널 평소의 3배 = 대박
MIN_CELL = 5                   # 같은 채널 안 비교에서 한 칸 최소 편수
TABLE = re.compile(r"순위|등급표|궁합표|1위|이름에|출생연도로 보는|덕담|띠별 운세|신년운세")   # 우리 표 쇼츠 제목


def _t(s: str) -> dt.datetime:
    return dt.datetime.strptime(s[:13], "%Y-%m-%dT%H")


def views_at(v: dict, days: float) -> float | None:
    """게시 후 days 일 째 조회(스냅숏 사이를 직선으로). 추적이 그 뒤에 시작했거나 아직 그 나이가 안 됐으면 None."""
    target = _t(v["pub"]) + dt.timedelta(days=days)
    snaps = sorted((_t(k), x) for k, x in (v.get("views") or {}).items())
    if not snaps or snaps[0][0] > target + dt.timedelta(hours=12) or snaps[-1][0] < target - dt.timedelta(hours=12):
        return None
    for (a, x), (b, y) in zip(snaps, snaps[1:]):
        if a <= target <= b:
            return x + (y - x) * ((target - a) / (b - a) if b > a else 0)
    return min(snaps, key=lambda s: abs((s[0] - target).total_seconds()))[1]


def bucket(d: int) -> str:
    return next(f"{a}~{z}초" for a, z in BUCKETS if a <= d <= z)


def collect(reg: dict, niche: str, days: float, names: dict) -> list[dict]:
    vids = []
    for vid, v in reg.items():
        if v.get("niche") != niche or not (1 <= int(v.get("dur") or 0) <= 180):
            continue
        x = views_at(v, days)
        if x is None:
            continue
        vids.append({"id": vid, "ch": names.get(v["ch"], v["ch"]), "dur": int(v["dur"]), "v": x,
                     "title": v.get("title", ""), "pub": v["pub"]})
    by = collections.defaultdict(list)
    for x in vids:
        by[x["ch"]].append(x)
    for L in by.values():
        m = st.median([x["v"] for x in L]) or 1
        for x in L:
            x["ratio"] = x["v"] / m
    return vids


def by_bucket(vids: list[dict]) -> list[dict]:
    out = []
    for a, z in BUCKETS:
        L = [x for x in vids if a <= x["dur"] <= z]
        if L:
            out.append({"b": f"{a}~{z}초", "n": len(L), "chs": len({x["ch"] for x in L}),
                        "med": st.median([x["v"] for x in L]), "ratio": st.median([x["ratio"] for x in L]),
                        "hit": sum(x["ratio"] >= HIT for x in L) / len(L)})
    return out


def within_channel(vids: list[dict]) -> dict[str, list[tuple[str, float, int]]]:
    """채널마다 길이 구간별 평소 대비 중앙값 — 한 칸 MIN_CELL 편 이상, 두 칸 이상인 채널만."""
    out = {}
    for ch in sorted({x["ch"] for x in vids}):
        cells = []
        for a, z in BUCKETS:
            S = [x["ratio"] for x in vids if x["ch"] == ch and a <= x["dur"] <= z]
            if len(S) >= MIN_CELL:
                cells.append((f"{a}~{z}초", st.median(S), len(S)))
        if len(cells) >= 2:
            out[ch] = cells
    return out


def own_halves(vids: list[dict]) -> dict[tuple[str, str], list[float]]:
    """우리 표 쇼츠만 — (보름, 길이 칸) → 조회들. 같은 보름 안에서만 견준다(시기 차이를 뺀다)."""
    g = collections.defaultdict(list)
    for x in vids:
        if not TABLE.search(x["title"]):
            continue
        d = (_t(x["pub"]) + dt.timedelta(hours=9)).date()
        half = f"{d.year}-{d.month:02d} {'상' if d.day <= 15 else '하'}"
        g[(half, "≤10초" if x["dur"] <= 10 else "11~15초" if x["dur"] <= 15 else "16초↑")].append(x["v"])
    return g


def load_studio(path: str) -> dict[str, dict]:
    """스튜디오 고급 모드 내보내기 CSV(콘텐츠·길이·유효 조회수·계속 시청함 (%)·조회수 …) → {영상 ID: 숫자}.
    열 이름은 한국어 스튜디오 그대로. '합계' 줄은 뺀다."""
    import csv
    out = {}
    with open(path, encoding="utf-8-sig") as f:
        for r in csv.DictReader(f):
            vid = (r.get("콘텐츠") or "").strip()
            if not vid or vid == "합계":
                continue
            out[vid] = {"len": int(r["길이"]), "eng": int(r["유효 조회수"]), "views": int(r["조회수"]),
                        "stay": float(r.get("계속 시청함 (%)") or 0)}
    return out


def studio_rows(reg: dict, studio: dict, until: dt.date | None = None) -> list[dict]:
    """우리 표 쇼츠만 — 레지스트리(게시 시각·제목)와 스튜디오(길이·유효 조회수)를 영상 ID 로 잇는다."""
    out = []
    for vid, s in studio.items():
        v = reg.get(vid)
        if not v or not TABLE.search(v.get("title", "")):
            continue
        d = (_t(v["pub"]) + dt.timedelta(hours=9)).date()
        if until and d > until:
            continue
        out.append(dict(s, id=vid, d=d, title=v["title"]))
    return out


def load_registry(path: str | None) -> dict:
    if path:
        with open(path, encoding="utf-8") as f:
            return json.load(f)
    raw = subprocess.run(["git", "-C", ROOT, "show", "origin/data/trend-radar:registry.json"],
                         capture_output=True, check=True).stdout
    return json.loads(raw)


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description="쇼츠 길이 ↔ 조회(트렌드 레이더 숫자)")
    ap.add_argument("--niche", default="fortune_kr")
    ap.add_argument("--days", type=float, default=7)
    ap.add_argument("--registry", help="registry.json 경로(없으면 origin/data/trend-radar)")
    ap.add_argument("--own", action="store_true", help="우리 표 쇼츠를 보름 단위로 나눠 길이별")
    ap.add_argument("--studio", help="스튜디오 내보내기 CSV — 우리 표 쇼츠를 유효 조회수(반복 재생 뺀 수)로 본다")
    a = ap.parse_args(argv)
    if a.studio:
        rows = studio_rows(load_registry(a.registry), load_studio(a.studio), dt.date.today() - dt.timedelta(days=5))
        lab = lambda n: "≤10초" if n <= 10 else "11~15초" if n <= 15 else "16초↑"   # noqa: E731
        print(f"== 우리 표 쇼츠 {len(rows)}편 · 스튜디오 유효 조회수(전체 기간 · 5일 안 된 편 뺌)")
        for b in ("≤10초", "11~15초", "16초↑"):
            L = [x for x in rows if lab(x["len"]) == b]
            if L:
                print(f"  {b:7s} {len(L):3d}편  유효÷조회 {st.median([x['eng'] / x['views'] for x in L]):.2f}"
                      f"  계속 시청 {st.median([x['stay'] for x in L]):.1f}%")
        g = collections.defaultdict(list)
        for x in rows:
            g[(f"{x['d'].year}-{x['d'].month:02d} {'상' if x['d'].day <= 15 else '하'}", lab(x["len"]))].append(x)
        print("[같은 보름끼리 · 유효 조회수 중앙 (공개 조회수 중앙)]")
        for k, L in sorted(g.items()):
            print(f"  {k[0]} {k[1]:7s} {len(L):3d}편  {st.median([x['eng'] for x in L]):>7,.0f}"
                  f"  ({st.median([x['views'] for x in L]):>7,.0f})")
        return 0
    with open(os.path.join(HERE, "trend_niches.json"), encoding="utf-8") as f:
        names = {c: nm for nv in json.load(f)["niches"].values() for c, nm in nv.get("channels", {}).items()}
    vids = collect(load_registry(a.registry), a.niche, a.days, names)
    chs = collections.defaultdict(list)
    for x in vids:
        chs[x["ch"]].append(x)
    print(f"== {a.niche} · 게시 {a.days:g}일 째 조회 · 쇼츠(1~180초) {len(vids)}편 · 채널 {len(chs)}곳")
    print("\n[채널별] 편수 · 길이 중앙값(범위) · 조회 중앙값")
    for ch, L in sorted(chs.items(), key=lambda kv: -st.median([x["v"] for x in kv[1]])):
        ds = sorted(x["dur"] for x in L)
        print(f"  {ch:12s} {len(L):4d}편  {st.median(ds):4.0f}초 ({ds[0]}~{ds[-1]})  {st.median([x['v'] for x in L]):>10,.0f}")
    print(f"\n[길이별] 편수 · 채널 수 · 조회 중앙값 · 채널 평소 대비 · 평소 {HIT:g}배↑ 비율")
    for b in by_bucket(vids):
        print(f"  {b['b']:>8s} {b['n']:4d}편 {b['chs']:2d}곳  {b['med']:>10,.0f}  {b['ratio']:.2f}배  {100 * b['hit']:4.1f}%")
    print(f"\n[같은 채널 안에서] 길이 칸별 평소 대비(한 칸 {MIN_CELL}편 이상)")
    for ch, cells in within_channel(vids).items():
        print(f"  {ch}: " + " · ".join(f"{b} {r:.2f}배({n})" for b, r, n in cells))
    top = sorted(vids, key=lambda x: -x["ratio"])[:max(1, len(vids) // 10)]
    print(f"\n[채널 평소 대비 상위 10% {len(top)}편의 길이]", dict(collections.Counter(bucket(x["dur"]) for x in top)))
    if a.own:
        print("\n[우리 표 쇼츠 · 같은 보름 안에서 길이별 조회 중앙값]")
        for k, L in sorted(own_halves(vids).items()):
            print(f"  {k[0]} {k[1]:7s} {len(L):3d}편  {st.median(L):>8,.0f}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
