#!/usr/bin/env python3
"""낮 12시 출생연도 두 번째 편(noon_card) 회귀 테스트 — 깃 · 네트워크 없이 돈다.

    python pipeline/test_noon_card.py
"""
from __future__ import annotations

import datetime as dt
import json
import os
import re
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(ROOT, "tools"))
import age_card  # noqa: E402
import flow_card as F  # noqa: E402
import flow_learn as L  # noqa: E402
import motion_short as M  # noqa: E402
import noon_card as N  # noqa: E402
import outro  # noqa: E402
import pulse  # noqa: E402
import run_pipeline as RP  # noqa: E402
import theme_card as T  # noqa: E402
import upload_gate as G  # noqa: E402
import wb_trigger  # noqa: E402

FAIL = 0
D, DAY = dt.date, dt.timedelta(days=1)


def ck(name, cond, detail=""):
    global FAIL
    if cond:
        print(f"  ✓ {name}")
    else:
        FAIL += 1
        print(f"  ✗ {name}  {str(detail)[:400]}")


print("── 편성")
kind = {d: T.storyboard(d)["theme"].split(":")[0] for d in (D(2026, 12, 29), D(2026, 12, 30), D(2026, 12, 31), D(2027, 1, 1), D(2027, 1, 2))}
ck("12/29 까지는 띠 순위 · 12/31 부터 출생연도 편 · 사이 날은 나이 표 그대로",
   kind[D(2026, 12, 29)] in {t["id"] for t in T.THEMES} and kind[D(2026, 12, 31)] == kind[D(2027, 1, 2)] == "noon"
   and kind[D(2026, 12, 30)] == kind[D(2027, 1, 1)] == "age", kind)
ck("시작이 밝은 판 비교(12/30)가 끝난 다음 날이다", N.FROM == __import__("table_fx").ON_DAYS[1] + DAY)
ck("12시 칸은 하루 한 편 그대로(칸 · 브랜치 · 시각)", wb_trigger.SPECS["theme"][:3] == ("routine/fortune_theme", "theme-trigger", "pipeline/theme_card.py")
   and wb_trigger.SLOT_KST["theme"] == "12:00")
ck("꼴 이름이 10:40 표와 겹치지 않는다", not set(N.SHAPES) & set(F.SHAPES) and not any(N.mine(e["id"]) for e in F.EPISODES))
ck("처음 낼 순서 일곱 편이 전부 낼 수 있는 표다", set(N.FIRST) <= set(N.pool(2027)) and len(N.FIRST) == 7, set(N.FIRST) - set(N.pool(2027)))

print("── 계산(따로 세어 맞춰 본다)")


def fit_years(t, b, win):
    return [y for y in range(win[0], win[1] + 1) if any(age_card.fits(F._TH[i], b, y) for i in F.AUTO[t]["ids"])]


e = N.ep("bok3.2027.0")
ck("무슨 복: 36칸(50~85년생) 전부 · 가장 여러 해 드는 복", [c[0] for c in e["cells"]] == list(range(1950, 1986)) and all(
    len(fit_years(k, b, e["win"])) == max(len(fit_years(t, b, e["win"])) for t in N.BOK) for b, v, _, _ in e["cells"] for k in N.BOK if N.BOK[k] == v))
ck("64년생 앞으로 3년 = 돈복(10:40 표 '재물 3년 내내'와 같은 말)", {c[0]: c[1] for c in e["cells"]}[1964] == "돈복")
e = N.ep("more5.money.children.2027.0")
ck("어느 쪽이 많을까: 해 수를 견준 것과 같다", all(v == ("반반" if x == y else "돈복" if x > y else "자식복") for b, v, _, _ in e["cells"]
   for x, y in [(len(fit_years("money", b, e["win"])), len(fit_years("children", b, e["win"])))]))
e = N.ep("how.money.2027.0")
ck("한 번에 · 조금씩: 먼저 오는 쪽", all(v == ("한 번에" if x < y else "조금씩" if y < x else "둘 다") for b, v, _, _ in e["cells"]
   for x, y in [((fit_years("bigmoney", b, e["win"]) or [9999])[0], (fit_years("savings", b, e["win"]) or [9999])[0])]))
e = N.ep("now.money.2027.0")
ck("이제 들어오는: 지난 두 해엔 없고 3년 안에 있는 출생연도 전부", {c[0] for c in e["cells"]} == {
    b for b in range(1945, 1986) if not fit_years("money", b, (2025, 2026)) and fit_years("money", b, (2027, 2029))})
e = N.ep("pair.money.children.2027.0")
ck("둘이 같이: 두 복이 겹치는 해", all(c[3]["해"] == [y for y in fit_years("money", c[0], e["win"]) if y in fit_years("children", c[0], e["win"])] for c in e["cells"]))
e = N.ep("dol2.2027.0")
ck("복덩이: 가짓수 = 드는 복 이름 수 · 절반 넘게 뽑지 않는다", all(c[1] == f"{len(c[3])}가지" for c in e["cells"]) and len(e["cells"]) <= 24)
e = N.ep("best5.2027.0")
ck("제일 좋은 해: 그 해에 드는 복이 다른 해보다 적지 않다", all(
    len(c[3]["복"]) == max(sum(y in fit_years(t, c[0], e["win"]) for t in N.BOK) for y in range(2027, 2032)) for c in e["cells"]))

print("── 해마다 표 전부(제목 · 목소리 · 화면 · 기계 검사)")
rules = pulse.load_formats()["wb"]["rules"]
words = tuple(T.BANNED) + tuple(G.EXTRA_BANNED)
for y0 in range(2027, 2041):
    P, bad, seen = N.pool(y0), [], {}
    d = D(y0, 1, 15)
    for i in P:
        for v in "012":
            sb = N.storyboard(d, T.TOPIC, i[:-1] + v)
            sc, t = sb["scenes"][0], sb["platforms"]["youtube"]["title"]
            seen.setdefault(t, i)
            why = G.problems(sb, sb)
            n = sc["narration"]
            why += [f"목소리 {len(n)}자"] if not 6 <= len(n) <= 60 else []
            why += [f"제목 {len(t)}자"] if len(t) > 95 else []
            why += [f"제목 갈래 {k}"] if (k := pulse.classify({"title": t, "pub": f"{d}T03:00:00Z", "dur": 11}, rules)) != "noon" else []
            why += ["10:40 표로 오인"] if re.search(r"출생연도 (\d+개|vs)", t) or not L.NOON_RE.search(t) else []
            why += [f"화면 제목 {k}" for k in ("title", "title2") if M._bless_em(sc[k]) * 76 > 900]
            why += [f"금지어 {w}" for w in words if w in t + n + sc["title"] + sc["title2"]]
            if v == "0":
                lay = M.year_layout(sc)
                why += [f"글자 {lay['fy']}/{lay['fa']}"] if lay["fy"] < 34 or lay["fa"] < 38 else []
                ds = sb["platforms"]["youtube"]["description"]
                why += ["설명란 줄 수"] if sum(ln.startswith("· ") for ln in ds.splitlines()) != len(sc["cells"]) or len(ds) > 4500 or "재미로" not in ds else []
            if why:
                bad.append((i[:-1] + v, why))
    ck(f"첫 해 {y0}: 표 {len(P)}가지 × 말 세 벌 전부 통과 · 제목이 다 다르다", len(P) >= 18 and not bad and len(seen) == 3 * len(P), (len(P), bad[:3], len(seen)))

cls = lambda t, pub: pulse.classify({"title": t, "pub": pub, "dur": 11}, rules)  # noqa: E731
ck("맥박 갈래: 첫날(12/31)부터 noon · 10:40 은 flow · 나이 표는 age", (cls(N.title("bok3.2027.0"), "2026-12-31T03:00:00Z"),
   cls("앞으로 3년 새 일이 트이는 출생연도 20개 | 내 생년도 있나요?", "2026-12-31T01:40:00Z"), cls("출생연도로 보는 큰돈 들어오는 나이 | 50~85년생 전부 · 1월 1일", "2027-01-01T03:00:00Z")) == ("noon", "flow", "age"))

print("── 기계 검사가 막나")


def broken(f):
    sb = json.loads(json.dumps(N.storyboard(D(2026, 12, 31), T.TOPIC, "bok3.2027.0")))
    f(sb["scenes"][0])
    return G.problems(sb, sb)


ck("그대로면 통과", not broken(lambda s: None), broken(lambda s: None))
ck("값이 틀리면", any("계산과 다르다" in p for p in broken(lambda s: s["cells"][3].update(age="인복"))))
ck("칸이 빠지면", any("계산과 다르다" in p for p in broken(lambda s: s["cells"].pop())))
ck("알약이 틀리면", any("알약" in p for p in broken(lambda s: s.update(pill="45~85년생 가운데 9개"))))
ck("모르는 편이면", any("모르는 편" in p for p in broken(lambda s: s.update(ep="bok3.money.2027.0"))))
ck("목소리가 표에 없는 생년을 말하면", any("표에 없는" in p for p in broken(lambda s: s.update(narration="44년생은 돈복이 와요."))))

print("── 고르기")
real = {k: getattr(L, k) for k in ("registry", "posted", "flow_of")}
hist: dict = {}
flow = {D(2026, 12, 31): "fresh3"}
L.registry = lambda: {}
L.posted = lambda before, slot="flow": {d: e for d, e in (hist if slot == "noon" else flow).items() if d < before}
L.flow_of = lambda d: flow.get(d) or F.plain(d)
d, clash, near = N.FROM, [], []
for k in range(120):                                  # 여덟 달
    eid, why = L.choose_noon(d)
    fam = L.family(L.feats(eid)[1])
    if fam & L.family(L.feats(L.flow_of(d))[1]):
        clash.append((d, eid))
    if set(L.feats(eid)[1]) & {age_card.theme_for(d + DAY * j)["id"] for j in (-1, 1)}:
        near.append((d, eid))
    hist[d] = eid
    d += 2 * DAY
order = [hist[x] for x in sorted(hist)]
ck("첫 편은 '무슨 복이 들어올까' · 처음 일곱 가지가 스무날 안에 다 나간다", order[0] == N.FIRST[0] and set(N.FIRST) <= set(order[:12]), order[:12])
ck("같은 날 10:40 표와 같은 이야기를 하지 않는다", not clash, clash[:3])
ck("전날 · 다음 날 나이 표와 같은 주제가 아니다", not near, near[:3])
ck("연달아 같은 꼴이 안 나온다", sum(re.sub(r"\d+$", "", a.split(".")[0]) == re.sub(r"\d+$", "", b.split(".")[0]) for a, b in zip(order, order[1:])) <= 6, order[:20])
last, gap = {}, []
for x in sorted(hist):
    if L.table_key(hist[x]) in last:
        gap.append((x - last[L.table_key(hist[x])]).days)
    last[L.table_key(hist[x])] = x
ck("같은 표는 한 달 안에 다시 안 나온다(보통 45일 · 피할 주제가 많은 날만 가장 오래된 표)", min(gap, default=999) >= 30, min(gap, default=None))
titles = [N.title(i) for i in order[:60]]
ck("넉 달 동안 똑같은 제목이 없다", len(set(titles)) == len(titles))

print("── 약해지면 띠 순위로 · 숫자를 못 읽으면 순서대로")
posts = [N.FROM + 2 * DAY * k for k in range(12)]
weak = {x: 100.0 for x in posts}
oth = [(N.FROM + DAY * k, 1000.0) for k in range(24)]
days = [posts[-1] + 2 * DAY * k for k in range(1, 7)]
ck("약하면 하루 걸러 띠 순위", sorted(L.rest_noon(x, weak, oth)[0] for x in days) == [False] * 3 + [True] * 3, [L.rest_noon(x, weak, oth) for x in days])
ck("괜찮으면 계속 출생연도 편", not any(L.rest_noon(x, {p: 5000.0 for p in posts}, oth)[0] for x in days))
real_rest = L.rest_noon
with tempfile.TemporaryDirectory() as tmp:
    p = os.path.join(tmp, "a.json")
    hist.clear()
    T.main(["make", "--date", "2026-12-31", "--out", p])
    a = json.load(open(p, encoding="utf-8"))
    L.rest_noon = lambda *x: (True, 0.5)
    T.main(["make", "--date", "2027-01-02", "--out", p])
    b = json.load(open(p, encoding="utf-8"))
    L.rest_noon = real_rest

    def boom():
        raise RuntimeError("깃 고장")
    L.registry = boom
    T.main(["make", "--date", "2027-01-04", "--out", p])
    c = json.load(open(p, encoding="utf-8"))
ck("make 가 12시 출생연도 편을 쓴다(브랜치 · 토픽은 그대로)", a["theme"] == "noon:bok3.2027.0" and a["topic"] == "fortune_theme" and a["date"] == "2026-12-31")
ck("쉬는 차례엔 띠 순위 표를 쓴다(편이 비지 않는다)", b["scenes"][0]["type"] == "card" and not G.problems(b, b), b["theme"])
ck("숫자를 못 읽어도 편은 나간다", c["theme"].startswith("noon:") and not G.problems(c, c), c["theme"])
for k, v in real.items():
    setattr(L, k, v)
iso = "2026-12-31T03:00:00Z"
reg = {str(k): {"niche": "own_wb", "pub": iso, "title": t + " #shorts", "views": []} for k, t in enumerate(
    [N.title("bok3.2027.0"), "앞으로 3년 새 일이 트이는 출생연도 20개 | 내 생년도 있나요?", "출생연도로 보는 큰돈 들어오는 나이 | 50~85년생 전부 · 12월 31일", "오늘 띠별 운세 1위~12위 | 12월 31일"])}
old_v48, L._v48 = L._v48, lambda r: 500.0
fl, noon, other = L._split_views(reg)
L._v48 = old_v48
ck("성적을 칸마다 나눈다: 12시 편은 10:40 성적에도 '다른 표'에도 안 섞인다", (len(fl), len(noon), len(other)) == (1, 1, 2), (fl, noon, other))

print("── 화면 · 올리기")
sc = dict(N.scene(N.ep("bok3.2027.0")), start=0.0, clip=11.0)
html = M.build_html([sc], 11.0, a["accent"], fx={"narration": sc["narration"], "vo_t0": 0.3, "vo_dur": 6.0})
ck("칸마다 색 바탕 · 같은 복은 같은 색", html.count('class="atile') == 36 and len(set(re.findall(r"s0-t(\d)", html))) == len({c["age"] for c in sc["cells"]}))
plain_html = M.build_html([dict(F.scene(F.EPISODES[0]), start=0.0, clip=9.0)], 9.0, a["accent"])
ck("10:40 표는 색 칸이 없다(예전 그대로)", 'class="atile' not in plain_html)
lum = lambda h: sum(w * ((int(h[i:i + 2], 16) / 255 + 0.055) / 1.055) ** 2.4 for w, i in ((0.2126, 1), (0.7152, 3), (0.0722, 5)))  # noqa: E731
ck("색 글자가 바탕에서 또렷하다(명암 4.5 이상)", all((lum(bg) + 0.05) / (lum(fg) + 0.05) >= 4.5 for bg, fg in M.YEAR_TONES),
   [round((lum(bg) + 0.05) / (lum(fg) + 0.05), 1) for bg, fg in M.YEAR_TONES])
ck("도장 · 끝인사 · 읽어 주기는 안 붙는다(10:40 표와 같다)", not outro.is_table(a))
m = T.meta(a)
ck("제목 · 설명 · 태그", m["title"] + " #shorts" == a["platforms"]["youtube"]["title"] and "출생연도" in m["tags"] and "50" in m["description"])
src = open(os.path.join(HERE, "run_pipeline.py"), encoding="utf-8").read()
ck("재생목록은 출생연도 목록으로", "(FLOW_PLAYLIST, FLOW_PLAYLIST_DESC) if noon_card.is_noon(sb)" in src and N.is_noon(a) and not N.is_noon(b) and RP.playlist_for(a["topic"])[0] == RP.THEME_PLAYLIST)

print("\n❌ 실패 %d개" % FAIL if FAIL else "\n✅ 전부 통과")
sys.exit(1 if FAIL else 0)
