#!/usr/bin/env python3
"""출생연도 표(flow_card)에 그날 무엇을 낼지 고른다 — 지난 성적을 보고 스스로 바뀐다(2026-12-22).

사용자 "자동으로 계속 발전하는 형태로 영구적으로 돌게 만들어줘". 사람이 편을 채우거나 머지하지 않아도 된다. API 값도 안 든다(셈만 한다).

보는 것(둘 다 깃에 이미 있다 — 표 트리거가 fetch-depth 0 으로 받는다):
  ① 낸 편: origin/routine/fortune_flow 에 쌓인 스토리보드(날짜 → 편 이름). 방금 만든 output/news 파일도 본다.
  ② 조회: origin/data/trend-radar 의 registry.json(우리 편과 바깥 운세 쇼츠의 날짜별 조회).
고르는 법(주제 · 꼴 · 물음마다 점수):
  - 점수 = 그 주제(꼴 · 물음) 편들의 첫 48시간 조회가 출생연도 표 가운데값보다 몇 배였나(로그). 오래된 편은 덜 친다(HALF_LIFE).
  - 편 수가 적으면 0 쪽으로 당겨 믿는다(한 편 대박에 휘둘리지 않게). 주제는 바깥에서 요즘 잘되는 정도를 출발점으로 삼는다.
  - 덜 해 본 것에는 덤을 준다 → 늘 새것도 시험한다. 어제 · 그제 낸 주제는 깎는다 → 같은 말만 하지 않는다.
  - 같은 표는 COOLDOWN 일, 똑같은 제목은 TITLE_GAP 일 안에 다시 안 낸다.
쉬는 날: 최근 편 가운데값이 같은 때 다른 표의 WEAK 배에 못 미치면 하루 걸러 낸다(없애지는 않는다 — 그래야 다시 좋아진 걸 안다).
숫자를 못 읽으면 flow_card.plain(순서대로)으로 낸다 — 고르기가 고장 나도 편은 빠지지 않는다.

    python pipeline/flow_learn.py [--date 2027-01-02]     # 그날 고를 편과 점수표(만들지 않는다)
"""
from __future__ import annotations

import argparse
import datetime as dt
import functools
import glob
import hashlib
import json
import math
import os
import re
import statistics as st
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
sys.path.append(os.path.join(ROOT, "tools"))
import flow_card as F  # noqa: E402

KST = dt.timezone(dt.timedelta(hours=9))
POSTS_REF = "origin/routine/fortune_flow"
RADAR_REF = "origin/data/trend-radar"
COOLDOWN = 45          # 같은 표(물음만 바꾼 것 포함)를 다시 내기까지 — 60일이면 남는 표가 적어 배워도 고를 게 없었다(12/22 돌려 봄)
TITLE_GAP = 120        # 똑같은 제목을 다시 내기까지(물음 셋 × 45일이라 늘 하나는 남는다)
HALF_LIFE = 45.0       # 이만큼 지난 편은 반만 친다
SHRINK = 2.0           # 편 수가 이만큼 더 있는 셈 치고 출발점으로 당긴다
OUT_CLIP = 0.7         # 바깥 유행이 움직일 수 있는 폭(로그 · 약 2배)
LIFT_CLIP = 2.0        # 한 편이 움직일 수 있는 폭(로그 · 약 7배)
WEAK, STRONG_N = 0.8, 10    # 최근 STRONG_N 편 가운데값이 다른 표의 WEAK 배 아래면 하루 걸러
# 손으로 쓴 14편도 성적에 넣는다 — 편 이름 → (꼴, 주제들)
OLD = {"money3": ("w3", ["money"]), "late_money10": ("n10", ["money"]), "helper3": ("w3", ["helper"]),
       "vs_money_children3": ("vs3", ["money", "children"]), "children3": ("w3", ["children"]),
       "doublejoy3": ("w3", ["doublejoy"]), "bigmoney3": ("w3", ["bigmoney"]), "honor3": ("w3", ["honor"]),
       "money2027": ("vs1", ["bigmoney", "savings"]), "vs_money_honor3": ("vs3", ["money", "honor"]),
       "vs_helper_friend3": ("vs3", ["helper", "friend"]), "talent3": ("w3", ["talent"]), "fresh3": ("w3", ["fresh"]),
       "money2028": ("vs1", ["bigmoney", "savings"])}
# 손으로 쓴 편과 같은 표인 새 편 — 쉬는 기간을 같이 센다
SAME = {"money3": "w3.money.2027", "helper3": "w3.helper.2027", "children3": "w3.children.2027", "doublejoy3": "w3.doublejoy.2027",
        "bigmoney3": "w3.bigmoney.2027", "honor3": "w3.honor.2027", "talent3": "w3.talent.2027", "fresh3": "w3.fresh.2027",
        "late_money10": "n10.money.2027", "vs_money_children3": "vs3.money.children.2027", "vs_money_honor3": "vs3.money.honor.2027",
        "vs_helper_friend3": "vs3.helper.friend.2027", "money2027": "vs1.bigmoney.savings.2027", "money2028": "vs1.bigmoney.savings.2028"}
# 바깥 운세 쇼츠 제목에서 주제 찾기
OUTSIDE = {"money": r"재물|재산|부자|금전|돈", "bigmoney": r"큰돈|대재물|억만금|횡재|대박", "savings": r"쌓이|곳간|모이는",
           "helper": r"귀인|은인", "children": r"자식|자녀|손주", "doublejoy": r"겹경사|경사|좋은 일", "honor": r"명예|대접|존경|출세",
           "talent": r"재주|솜씨|재능", "friend": r"친구|인연|인복", "fresh": r"시작|새 일|전환|변화"}


# ── 읽기 ──────────────────────────────────────────────────
def _git(*a: str) -> str:
    return subprocess.run(["git", *a], cwd=ROOT, capture_output=True, text=True, encoding="utf-8", check=True, timeout=120).stdout


def posted(before: dt.date) -> dict[dt.date, str]:
    """이미 낸(또는 방금 만든) 편 — before 앞날만. {공개일: 편 이름}"""
    out: dict[dt.date, str] = {}
    pat = "output/news/*_fortune_flow_storyboard.json"

    def put(name: str, text: str) -> None:
        d = dt.date.fromisoformat(os.path.basename(name)[:10])
        th = str(json.loads(text).get("theme") or "")
        if d < before and th.startswith("flow:"):
            out[d] = th[5:]
    try:
        cur = ""
        for ln in _git("log", "--full-history", "--diff-filter=AM", f"--since={before - dt.timedelta(days=400)}", "--format=@%H", "--name-only", POSTS_REF, "--", pat).splitlines():
            if ln.startswith("@"):
                cur = ln[1:]
            elif ln.strip() and dt.date.fromisoformat(os.path.basename(ln)[:10]) not in out:
                put(ln, _git("show", f"{cur}:{ln}"))
    except (subprocess.SubprocessError, OSError, ValueError) as e:
        print(f"  [고르기] 낸 편 기록을 못 읽음: {type(e).__name__}", file=sys.stderr)
    for p in glob.glob(os.path.join(ROOT, *pat.split("/"))):      # 같은 실행에서 방금 만든 앞날 편 — 이미 올린 날은 깃이 맞다
        try:
            if dt.date.fromisoformat(os.path.basename(p)[:10]) in out:
                continue
            put(p, open(p, encoding="utf-8").read())
        except (OSError, ValueError):
            pass
    return out


def registry() -> dict:
    p = os.environ.get("FLOW_REGISTRY")
    return json.loads(open(p, encoding="utf-8").read() if p else _git("show", f"{RADAR_REF}:registry.json"))


# ── 점수 ──────────────────────────────────────────────────
def feats(eid: str) -> tuple[str, list[str], int | None]:
    if eid in OLD:
        return (*OLD[eid], None)
    sh, ths, _, a = F.split_id(eid)
    return sh, ths, a


def table_key(eid: str) -> str:
    """물음을 뗀 표 이름 — 쉬는 기간은 표로 센다."""
    return SAME.get(eid) or eid.rsplit(".", 1)[0]


def _v48(rec: dict) -> float | None:
    """첫 48시간 조회. 아직 이틀이 안 됐으면 첫 24시간 × 1.25(출생연도 표 실측 1.26)."""
    from pulse import views_at
    v = views_at(rec, 2.0)
    if v is None:
        v = views_at(rec, 1.0)
        v = v * 1.25 if v is not None else None
    return v


def outside(reg: dict, today: dt.date) -> dict[str, float]:
    """바깥 운세 쇼츠(최근 30일)에서 주제마다 '그 채널 평소보다 몇 배'(로그 가운데값). 다섯 편이 안 되면 0."""
    since = (today - dt.timedelta(days=30)).isoformat()
    by_ch: dict[str, list] = {}
    for r in reg.values():
        if r.get("niche") == "fortune_kr" and str(r.get("pub") or "") >= since:
            v = _v48(r)
            if v is not None:
                by_ch.setdefault(r.get("ch") or "", []).append((str(r.get("title") or ""), math.log1p(v)))
    rows = [(t, y - st.median(x[1] for x in vs)) for vs in by_ch.values() if len(vs) >= 5 for t, y in vs]
    out = {}
    for k, pat in OUTSIDE.items():
        g = [y for t, y in rows if re.search(pat, t)]
        out[k] = max(-OUT_CLIP, min(OUT_CLIP, st.median(g))) if len(g) >= 5 else 0.0
    return out


def own_views(reg: dict) -> tuple[dict[dt.date, float], list[tuple[dt.date, float]]]:
    """(출생연도 표: 공개일 → 첫 48시간 조회, 다른 표 쇼츠: [(공개일, 조회)])"""
    from pulse import parse_t
    fl, other = {}, []
    for r in reg.values():
        t = str(r.get("title") or "")
        if r.get("niche") != "own_wb" or not r.get("pub") or "#shorts" not in t:
            continue
        v = _v48(r)
        if v is None:
            continue
        d = parse_t(r["pub"]).astimezone(KST).date()
        if re.search(r"출생연도 (\d+개|vs)", t):
            fl[d] = v
        else:
            other.append((d, v))
    return fl, other


def arms(hist: dict[dt.date, str], views: dict[dt.date, float], prior: dict[str, float], today: dt.date) -> dict:
    """주제 · 꼴 · 물음마다 (점수, 믿을 만한 편 수)."""
    got = [(d, hist[d], math.log1p(v)) for d, v in views.items() if d in hist and d < today]
    acc: dict[tuple, list[float]] = {}
    if got:
        mid = st.median(y for _, _, y in got)
        for d, eid, y in got:
            w = 0.5 ** ((today - d).days / HALF_LIFE)
            lift = max(-LIFT_CLIP, min(LIFT_CLIP, y - mid))
            sh, ths, a = feats(eid)
            for key, ww in [(("꼴", sh), w)] + [(("주제", t), w / len(ths)) for t in ths] + ([(("물음", sh[0], a % 3), w)] if a is not None else []):
                acc.setdefault(key, [0.0, 0.0])
                acc[key][0] += ww * lift
                acc[key][1] += ww
    keys = [("꼴", s) for s in F.SHAPES] + [("주제", t) for t in F.AUTO] + [("물음", k, i) for k in F.ASKS for i in range(3)]
    out = {}
    for k in keys:
        tot, n = acc.get(k, [0.0, 0.0])
        p = prior.get(k[1], 0.0) if k[0] == "주제" else 0.0
        out[k] = ((tot + SHRINK * p) / (n + SHRINK), n)
    return out


def score(eid: str, A: dict, hist: dict[dt.date, str], today: dt.date) -> float:
    sh, ths, a = feats(eid)
    th = [A[("주제", t)] for t in ths]
    s = sum(x[0] for x in th) / len(th) + A[("꼴", sh)][0] + 0.5 * A[("물음", sh[0], a % 3)][0]
    s += 0.6 * sum(1 / math.sqrt(x[1] + 1) for x in th) / len(th) + 0.4 / math.sqrt(A[("꼴", sh)][1] + 1)      # 덜 해 본 것에 덤
    s += 0.2 / math.sqrt(A[("물음", sh[0], a % 3)][1] + 1)
    for back, cut in ((1, 1.5), (2, 0.8), (3, 0.4)):                                                       # 어제 · 그제 낸 주제와 꼴은 깎는다
        e = hist.get(today - dt.timedelta(days=back))
        if e:
            sh0, ths0, _ = feats(e)
            fam = [{"bigmoney": "money", "savings": "money"}.get(t, t) for t in ths]                        # 돈 이야기는 한 식구로 본다
            fam0 = [{"bigmoney": "money", "savings": "money"}.get(t, t) for t in ths0]
            s -= cut * (0.7 * len(set(fam) & set(fam0)) / len(set(fam)) + 0.3 * (sh == sh0))
    return s + 0.05 * int(hashlib.sha1(f"{today}{eid}".encode()).hexdigest()[:6], 16) / 0xFFFFFF


def rest(d: dt.date, fl: dict[dt.date, float], other: list[tuple[dt.date, float]]) -> tuple[bool, float | None]:
    """(오늘 쉬나, 다른 표 대비 배수). 최근 STRONG_N 편이 다른 표보다 약하면 홀수 날은 쉰다."""
    days = sorted(x for x in fl if x < d)[-STRONG_N:]
    if len(days) < STRONG_N:
        return False, None
    o = [v for x, v in other if days[0] <= x <= days[-1]]
    if len(o) < STRONG_N:
        return False, None
    k = st.median(fl[x] for x in days) / max(1.0, st.median(o))
    return k < WEAK and d.toordinal() % 2 == 1, k


def rank(d: dt.date, hist: dict[dt.date, str], A: dict) -> list[tuple[float, str]]:
    """그날 낼 수 있는 편을 점수 순으로. 전부 쉬는 기간이면 가장 오래전에 낸 표부터."""
    last = {}
    for x, e in hist.items():
        last[table_key(e)] = max(x, last.get(table_key(e), dt.date.min))
    ids = F.pool(F.base_year(d))
    ok = [i for i in ids if (d - last.get(table_key(i), dt.date.min)).days >= COOLDOWN]
    if not ok:
        ok = sorted(ids, key=lambda i: last.get(table_key(i), dt.date.min))[:5]
    used = {_title(e) for x, e in hist.items() if (d - x).days < TITLE_GAP}
    cand = [i[:-1] + str(a) for i in ok for a in range(3)]
    cand = [i for i in cand if _title(i) not in used] or cand
    return sorted(((score(i, A, hist, d), i) for i in cand), reverse=True)


@functools.lru_cache(maxsize=None)
def _title(eid: str) -> str:
    return F.title(F._ep(eid))


def choose(d: dt.date) -> tuple[str | None, str]:
    """(편 이름, 고른 까닭). 쉬는 날이면 (None, 까닭)."""
    try:
        reg = registry()
        hist = posted(d)
        fl, other = own_views(reg)
        off, k = rest(d, fl, other)
        if off:
            return None, f"최근 {STRONG_N}편이 다른 표의 {k:.2f}배라 하루 걸러 낸다"
        prior = outside(reg, d)
        n = sum(1 for x in fl if x in hist and x < d)
        s, eid = rank(d, hist, arms(hist, fl, prior, d))[0]
        return eid, f"성적 {n}편 보고 고름(점수 {s:.2f}" + (f" · 다른 표의 {k:.1f}배)" if k else ")")
    except Exception as e:  # noqa: BLE001 — 고르기가 고장 나도 편은 나간다
        print(f"::warning title=출생연도 표 고르기 실패::{type(e).__name__}: {str(e)[:120]} — 순서대로 낸다")
        return F.plain(d), "숫자를 못 읽어 순서대로"


def main() -> int:
    ap = argparse.ArgumentParser(description="출생연도 표 고르기 미리 보기")
    ap.add_argument("--date", default=None)
    d = dt.date.fromisoformat(a) if (a := ap.parse_args().date) else F.kst_today() + dt.timedelta(days=1)
    reg, hist = registry(), posted(d)
    fl, other = own_views(reg)
    prior = outside(reg, d)
    A = arms(hist, fl, prior, d)
    print(f"{d} · 낸 편 {len(hist)} · 성적 있는 편 {len(fl)} · 쉬나 {rest(d, fl, other)}")
    print("바깥:", " ".join(f"{k}{v:+.2f}" for k, v in prior.items()))
    for k, (m, n) in sorted(A.items(), key=lambda x: -x[1][0]):
        print(f"  {' '.join(map(str, k)):14s} {m:+.2f} (편 {n:.1f})")
    for s, i in rank(d, hist, A)[:8]:
        print(f"  {s:.2f} {i} · {F.title(F.auto_ep(i))}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
