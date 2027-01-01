#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""새 화질 쇼츠를 날마다 18:00 에 한 편 — 이번에 만들 편을 고르고(plan), 예약으로 올린다(upload). 끝나는 날이 없다.

날짜표: plan.json([{"on": 날짜, "slug": 편, "only": 그날이 지나면 안 낸다}]). 놓친 편은 날짜표가 비는 뒷날로 간다.
곳간: 날짜표에 없는 날은 봇이 써 둔 편을 쓴 차례대로 낸다(tools/real_api.py · data/real 의 bot.json 과 eps/). 곳간이 줄면 봇이 더 쓴다(need · wb-real-write.yml).
  2027-01-01 사용자 "00일~00일까지 만들어둔거 예약해둘게요! 이딴게아니라 그냥 계속 자동사냥하듯 자동공장 굴러가듯 돌아가야하는거야".
편: eps/<편>/(대사 + 장면 · Actions 가 찍는다) 또는 ready/<편>.mp4 + .json(다 만들어 둔 것 · 그대로 올린다).
기록: data/real 브랜치의 state.json(낸 편) · bot.json(곳간 · 달마다 쓴 돈 · 버린 이야기 · 며칠에 한 편) · fails.json(찍다가 실패한 편). 밀 때는 앞 커밋 뒤에 잇는다(강제로 덮지 않는다).
성적 보고 스스로: 표 쇼츠와 견줘 처지면 이틀이나 사흘에 한 편으로 줄고, 나아지면 다시 날마다 나간다(pace).

    python story3d/real/daily.py plan   --state DIR [--slug 편]
    python story3d/real/daily.py upload --state DIR --slot 2026-12-31-1800 --slug 편 --video X.mp4 --info X.json [--no-upload]
    python story3d/real/daily.py links  --state DIR --story 긴영상기록.json     # 관련 동영상 달 목록 → DIR/README.md(data/real 첫 화면)
    python story3d/real/daily.py need   --state DIR --story 긴영상기록.json --radar DIR [--force]   # 봇이 지금 한 편 더 써야 하나
    python story3d/real/daily.py stock  --state DIR --ep 쓴편폴더                # 봇이 쓴 편을 곳간에 넣고 돈을 적는다

짝: 쇼츠마다 같은 이야기의 긴 영상이 있다(episode.json 의 pair). 긴 영상이 쇼츠보다 먼저 공개되게 날짜를 짠다 — 공개 안 된 영상은 관련 동영상으로 못 고른다.
"""
from __future__ import annotations

import argparse
import calendar as cal
import datetime as dt
import json
import os
import re
import shutil
import statistics as sta
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
KST = dt.timezone(dt.timedelta(hours=9))
AT = "18:00"                                         # 저녁 6시 칸(하루에 비어 있던 자리 · 20:00 긴 영상 앞)
AHEAD_H, NEED_H = 42, 2.5                            # 이만큼 앞까지 만든다 · 공개까지 이만큼은 남아야 만든다(찍는 데 한 시간쯤)
PARTS = 12                                           # 몇 대가 나눠 찍나
CATEGORY = "24"
# 돈(2027-01-01 사용자 "api key 크레딧 잘 계산하고!"): 한 달 200달러. 긴 영상 150(STORY_MONTH_USD) · 이 쇼츠 40 · 맥박과 판정과 남김 10
CREDIT_USD = float(os.environ.get("CREDIT_MONTH_USD") or 200)
MONTH_USD = float(os.environ.get("REAL_MONTH_USD") or 40)
EP_USD = float(os.environ.get("REAL_EP_USD") or 2.5)   # 한 편에 쓸 수 있는 가장 큰 돈
SPARE_USD = 10.
STOCK, STOCK_MAX = 5, 14                             # 며칠 앞까지 채워 두나 · 달 끝에 크레딧이 남을 때(남은 크레딧은 다음 달로 안 넘어간다)
FAILS = 3                                            # 하루에 이만큼 이어서 못 쓰면 그날은 쉰다
SHOT_FAILS = 2                                       # 봇이 쓴 편을 찍다가 이만큼 실패하면 건너뛴다
DROPS = 2                                            # 같은 이야기로 이만큼 실패하면 다시 안 고른다
CREDIT = ("지도와 땅: 지형 AWS Terrain Tiles(Mapzen, SRTM, GMRT) / 위성 사진 ESA WorldCover, contains modified Copernicus Sentinel data (2021) "
          "processed by ESA WorldCover consortium (CC BY 4.0) / 건물과 길 © OpenStreetMap contributors, Overture Maps Foundation / Natural Earth")


def ready(slug: str) -> str:
    """다 만들어 둔 영상(ready/<편>.mp4 + .json) 자리. 없으면 빈 글."""
    p = os.path.join(HERE, "ready", slug + ".mp4")
    return p if os.path.isfile(p) else ""


def folder(slug: str, state: str = "") -> str:
    """편 폴더 — 레포에 있는 것이 먼저, 없으면 봇이 써서 기록 브랜치에 둔 것."""
    a = os.path.join(HERE, "eps", slug)
    return a if os.path.isdir(a) or not state else os.path.join(state, "eps", slug)


def episode(slug: str, state: str = "") -> dict:
    return load(os.path.join(HERE, "ready", slug + ".json") if ready(slug) else os.path.join(folder(slug, state), "episode.json"), {})


def bot(state: str) -> dict:
    """봇의 기록 — queue [{slug, pair, title, score, usd, day}] · spend {달: 달러} · drops {긴 영상: 실패한 횟수} · pace 며칠에 한 편 · log 요즘 쓴 것"""
    b = load(os.path.join(state, "bot.json"), {})
    for k, v in (("queue", []), ("spend", {}), ("drops", {}), ("log", [])):
        b.setdefault(k, v)
    b["fails"] = load(os.path.join(state, "fails.json"), {})      # 이 파일은 찍는 쪽(wb-real)만 적는다
    b["pace"] = b.get("pace") if b.get("pace") in (1, 2, 3) else 1
    return b


def waiting(st: dict, b: dict) -> list[str]:
    """곳간에서 아직 안 나간 편(쓴 차례대로). 찍다가 거듭 실패한 편은 뺀다 — 하나가 막혀서 뒤가 다 서면 안 된다."""
    used = {v["slug"] for v in (st.get("done") or {}).values()} | {s for s, n in (b.get("fails") or {}).items() if n >= SHOT_FAILS}
    return [q["slug"] for q in b["queue"] if q["slug"] not in used]


def pairs_used(st: dict, state: str) -> set[str]:
    """이미 쇼츠로 만든(만들) 긴 영상과, 봇이 여러 번 실패한 것."""
    b = bot(state)
    s = {r["slug"] for r in load(os.path.join(HERE, "plan.json"), [])} | {v["slug"] for v in (st.get("done") or {}).values()}
    return {episode(x, state).get("pair") for x in s} | {q.get("pair") for q in b["queue"]} | {k for k, n in b["drops"].items() if n >= DROPS}


def load(p: str, default):
    try:
        with open(p, encoding="utf-8") as f:
            return json.load(f)
    except (OSError, ValueError):
        return default


def slot_at(k: str) -> dt.datetime:
    return dt.datetime.strptime(k, "%Y-%m-%d-%H%M").replace(tzinfo=KST)


def key(day: dt.date) -> str:
    return f"{day}-{AT.replace(':', '')}"


def calendar(st: dict, now: dt.datetime, rows: list[dict] | None = None, queue: list[str] = (), pace: int = 1) -> dict[str, str]:
    """앞으로의 {칸: 편}. 제 날짜를 놓친 편은 날짜표에 없는 다음 날들로 차례로 밀고, 그다음 빈 날은 곳간(queue)에서 pace 일에 한 편씩."""
    rows = load(os.path.join(HERE, "plan.json"), []) if rows is None else rows
    used = {v["slug"] for v in st["done"].values()}
    out, late = {}, []
    for r in sorted(rows, key=lambda x: x["on"]):
        k = key(dt.date.fromisoformat(r["on"]))
        if r["slug"] in used:
            continue
        if (slot_at(k) - now).total_seconds() / 3600 >= NEED_H and k not in st["done"]:
            out[k] = r["slug"]
        elif not r.get("only"):
            late.append(r["slug"])
    day, busy = now.astimezone(KST).date(), {r["on"] for r in rows if r["slug"] not in used}
    for s in late:
        while str(day) in busy or key(day) in st["done"] or key(day) in out or (slot_at(key(day)) - now).total_seconds() / 3600 < NEED_H:
            day += dt.timedelta(days=1)
        out[key(day)] = s
    day, left = now.astimezone(KST).date(), [q for q in queue if q not in used and q not in out.values()]
    while left:
        k = key(day)
        near = [key(day + dt.timedelta(days=i)) for i in range(1 - pace, pace)]           # 앞뒤로 이만큼은 비운다(pace 1이면 그날만 본다)
        if str(day) not in busy and not any(x in st["done"] or x in out for x in near) and (slot_at(k) - now).total_seconds() / 3600 >= NEED_H:
            out[k] = left.pop(0)
        day += dt.timedelta(days=1)
    return dict(sorted(out.items()))


def plan(st: dict, now: dt.datetime, slug: str = "", rows: list[dict] | None = None, b: dict | None = None) -> dict:
    C = calendar(st, now, rows, waiting(st, b) if b else (), b["pace"] if b else 1)
    if slug:                                         # 손으로 한 편만: 제 칸이 있으면 그 칸, 없으면 시험용 칸
        return {"go": 1, "slot": next((k for k, s in C.items() if s == slug), key(now.astimezone(KST).date())), "slug": slug, "why": "손으로 고른 편"}
    for k, s in C.items():
        if (slot_at(k) - now).total_seconds() / 3600 <= AHEAD_H:
            return {"go": 1, "slot": k, "slug": s, "why": f"{k} 칸 {s}"}
    return {"go": 0, "why": "지금 만들 칸이 없다" if C else "날짜표도 곳간도 비었다"}


# ── 봇에게 언제 몇 편을 맡기나 ──────────────────────────
def score(st: dict, reg: dict, now: dt.datetime) -> tuple[float | None, int]:
    """장면 쇼츠 요즘 열 편이 표 쇼츠의 몇 배인가(첫 48시간 조회 가운데값끼리). 다섯 편이 안 되면 None."""
    sys.path.insert(0, os.path.join(ROOT, "tools"))
    from pulse import views_at
    mine = {v.get("video_id") for v in st["done"].values()}
    a, c = [], []
    for k, v in sorted(st["done"].items(), reverse=True):
        r = reg.get(str(v.get("video_id") or ""))
        q = views_at(r, 2.0) if r and (now - slot_at(k)).total_seconds() > 48 * 3600 else None
        if q is not None and len(a) < 10:
            a.append(q)
    lo = (now - dt.timedelta(days=21)).astimezone(dt.timezone.utc).isoformat()
    for i, r in reg.items():
        if i not in mine and r.get("niche") == "own_wb" and 0 < (r.get("dur") or 0) <= 180 and str(r.get("pub") or "") > lo:
            q = views_at(r, 2.0)
            if q is not None:
                c.append(q)
    return (sta.median(a) / max(1., sta.median(c)) if len(a) >= 5 and len(c) >= 5 else None), len(a)


def pace(x: float | None, was: int = 1) -> int:
    """며칠에 한 편 — 표 쇼츠의 .6배가 넘으면 날마다, .3배가 넘으면 이틀에, 그보다 못하면 사흘에 한 편. 아예 끄지는 않는다(다시 좋아지는지 볼 수 있게)."""
    return was if x is None else 1 if x >= .6 else 2 if x >= .3 else 3


def need(st: dict, b: dict, story: dict, now: dt.datetime, rows: list[dict] | None = None, force: bool = False) -> dict:
    """지금 한 편 더 써야 하나. 곳간이 STOCK 일 앞까지 안 차 있고 이달 몫이 남았으면 쓴다.
    달 끝 열흘은 긴 영상이 못 쓰고 남길 크레딧까지 셈해서 STOCK_MAX 일 앞까지 채운다."""
    now = now.astimezone(KST)
    m, last = f"{now:%Y-%m}", cal.monthrange(now.year, now.month)[1]
    used, lng = float(b["spend"].get(m) or 0), float((story.get("spend") or {}).get(m) or 0)
    C = calendar(st, now, rows, waiting(st, b), b["pace"])
    day = now.date()
    full = lambda d: any(key(d + dt.timedelta(days=i)) in st["done"] or key(d + dt.timedelta(days=i)) in C for i in range(1 - b["pace"], b["pace"]))  # noqa: E731
    while full(day) or (slot_at(key(day)) - now).total_seconds() / 3600 < NEED_H:
        day += dt.timedelta(days=1)
    gap = (day - now.date()).days                       # 며칠 뒤에 처음 비나
    gone = now.day - 1 + now.hour / 24
    rest = lng / max(1., gone) * (last - gone) * 1.2    # 긴 영상이 이달 남은 날에 더 쓸 돈(요즘 빠르기로, 넉넉히)
    left = CREDIT_USD - SPARE_USD - lng - used - rest
    late = last - now.day < 10
    room = max(MONTH_USD - used, left) if late else MONTH_USD - used
    want = STOCK_MAX if late and left > EP_USD * 2 else STOCK
    r = {"slot": key(day), "why": f"{day:%m-%d}부터 비었다 · {m} 쇼츠 {used:.1f} · 긴 영상 {lng:.1f}달러 · 더 쓸 수 있는 돈 {room:.1f}달러 · {b['pace']}일에 한 편"}
    if used + lng + EP_USD > CREDIT_USD - SPARE_USD / 2:
        return {"go": 0, **r, "why": "이달 크레딧이 거의 찼다 · " + r["why"]}
    if room < EP_USD and not force:
        return {"go": 0, **r, "why": "이달 몫을 다 썼다 · " + r["why"]}
    bad = [x for x in b["log"] if x.get("day") == str(now.date())]
    if len(bad) >= FAILS and not any(x.get("ok") for x in bad[-FAILS:]) and not force:
        return {"go": 0, **r, "why": f"오늘 {FAILS}번 이어서 못 썼다. 돈만 쓰지 않게 내일 다시 한다 · " + r["why"]}
    if gap >= want and waiting(st, b) and not force:    # 곳간에 한 편은 늘 둔다(미리 만든 편이 남아 있을 때도 · 봇이 탈 났으면 일찍 알게)
        return {"go": 0, **r, "why": "곳간이 넉넉하다 · " + r["why"]}
    return {"go": 1, **r}


def stock(state: str, ep: str, now: dt.datetime) -> str:
    """봇이 쓴 편(tools/real_api.py 의 out)을 곳간에 넣는다. 버린 편도 돈은 적는다. 쓰다 만 편은 draft/ 에 남겨 다음에 잇는다."""
    r, b = load(os.path.join(ep, "bot.json"), {}), bot(state)
    if not r:
        return "쓴 기록이 없다"
    m = f"{now.astimezone(KST):%Y-%m}"
    b["spend"][m] = round(float(b["spend"].get(m) or 0) + float(r.get("usd_now") or 0), 3)
    b["log"] = (b["log"] + [{k: r.get(k) for k in ("day", "ok", "slug", "pair", "score", "usd", "minutes", "why") if r.get(k) is not None}])[-60:]
    draft = os.path.join(state, "draft")
    shutil.rmtree(draft, ignore_errors=True)
    say = ""
    if r.get("ok"):
        slug, had = r["slug"], {q["slug"] for q in b["queue"]} | set(os.listdir(os.path.join(HERE, "eps")))
        n = 2
        while slug in had:                              # 같은 이름이 있으면 번호를 붙인다
            slug, n = f"{r['slug']}-{n}", n + 1
        to = os.path.join(state, "eps", slug)
        shutil.rmtree(to, ignore_errors=True)
        os.makedirs(to)
        for f in ("episode.json", "scene.py", "verdict.json"):
            shutil.copyfile(os.path.join(ep, f), os.path.join(to, f))
        d = load(os.path.join(to, "episode.json"), {})
        d["slug"] = slug
        with open(os.path.join(to, "episode.json"), "w", encoding="utf-8") as f:
            json.dump(d, f, ensure_ascii=False, indent=1)
        b["queue"].append({"slug": slug, "pair": r["pair"], "title": r["title"], "score": r["score"], "usd": r["usd"], "day": r["day"]})
        say = f"{slug} {r['score']}점 {r['usd']}달러"
    elif r.get("drop"):
        if r.get("pair"):
            b["drops"][r["pair"]] = int(b["drops"].get(r["pair"]) or 0) + 1
        say = f"버림 {r.get('pair')} {r.get('usd')}달러"
    else:
        os.makedirs(draft)
        for f in os.listdir(ep):
            if f.endswith((".json", ".py")):
                shutil.copyfile(os.path.join(ep, f), os.path.join(draft, f))
        say = f"쓰다 만 것 {r.get('pair')} {r.get('usd')}달러"
    done = {v["slug"] for v in load(os.path.join(state, "state.json"), {}).get("done", {}).values()}
    b["queue"] = [q for q in b["queue"] if q["slug"] not in done]          # 나간 편은 state.json 이 기억한다
    write(os.path.join(state, "bot.json"), {k: v for k, v in b.items() if k != "fails"})
    return say


def failed(state: str, slug: str) -> str:
    """봇이 쓴 편을 찍거나 올리다 실패했다 — 세어 둔다(레포의 편은 사람이 고칠 것이라 세지 않는다)."""
    b = bot(state)
    if slug not in {q["slug"] for q in b["queue"]}:
        return f"{slug} 은 봇이 쓴 편이 아니다"
    b["fails"][slug] = int(b["fails"].get(slug) or 0) + 1
    write(os.path.join(state, "fails.json"), b["fails"])
    return f"{slug} 실패 {b['fails'][slug]}번" + (" · 건너뛴다" if b["fails"][slug] >= SHOT_FAILS else " · 다음에 다시")


def write(p: str, d) -> None:
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, "w", encoding="utf-8") as f:
        json.dump(d, f, ensure_ascii=False, indent=1, sort_keys=True)


def marker(slot: str) -> str:
    return f"왕별이 한 장면 {slot}"


def description(ep: dict, slot: str) -> str:
    c = lambda s: re.sub(r"[<>]", "", s).strip()
    src = "\n".join(f"{c(s['title'])} {s['url']}" for s in ep["sources"][:12])
    return "\n\n".join([c(ep["about"]), "찾아본 곳\n" + src, CREDIT, marker(slot)])[:4900]


def upload(a) -> int:
    ep, video = episode(a.slug, a.state), ready(a.slug) or a.video
    st = load(os.path.join(a.state, "state.json"), {})
    st.setdefault("done", {})
    when, now = slot_at(a.slot), dt.datetime.now(KST)
    at = when.isoformat() if when > now else None
    title, desc = re.sub(r"[<>]", "", ep["title"])[:100], description(ep, a.slot)
    print(f"제목: {title}\n공개: {at or '바로'}\n── 설명 ──\n{desc}\n──────────")
    if a.no_upload:
        print("올리지 않는다(--no-upload)")
        return 0
    if a.slot in st["done"] or a.slug in {v["slug"] for v in st["done"].values()}:
        print(f"⏭️ {a.slot} {a.slug} 는 이미 올렸다")
        return 0
    sys.path.insert(0, os.path.join(ROOT, "pipeline"))
    import ai_news
    import config
    import upload_youtube_novel as U
    config.load_dotenv()
    vid = next((u.get("video_id") for u in ai_news.recent_uploads(U.get_service(), max_items=50) if marker(a.slot) in (u.get("description") or "")), None)
    if vid:
        print(f"⏭️ '{marker(a.slot)}' 영상이 이미 채널에 있다({vid})")
    else:
        tags = [t for t in ep["tags"] + ["왕별이"] if not re.search(r"[<>,\"]", t)]
        pub = U.publish(video, title, desc, "public", tags=tags, category_id=CATEGORY, default_language="ko", synthetic=False, audio_language="ko", publish_at=at)
        vid = pub.get("video_id")
        print(f"✅ {pub.get('url')} · {at or pub.get('privacy')}")
    st["done"][a.slot] = {"slug": a.slug, "title": title, "video_id": vid, "publish_at": at, "sec": load(a.info, {}).get("sec") or ep.get("sec")}
    write(os.path.join(a.state, "state.json"), st)
    return 0


HOWTO = """# 쇼츠에 긴 영상 링크 달기

쇼츠 아래에 긴 영상으로 가는 링크를 다는 목록이에요. 새 쇼츠가 올라가면 저절로 한 줄씩 늘어나요.

1. PC에서 쇼츠 제목을 누르면 유튜브 스튜디오 편집 화면이 열려요. 안 열리면 오른쪽 위 사진을 눌러 왕별이 채널로 바꿔 주세요.
2. '관련 동영상'을 누르고 옆 칸에 적힌 긴 영상을 골라요.
3. 저장을 눌러요.

며칠 치를 몰아서 달아도 돼요. 아직 안 나간 쇼츠에서 안 되면 나간 뒤에 달면 돼요. 이미 달았는지는 여기 안 나와요.
"""


def links(st: dict, story: dict, state: str = "") -> str:
    """관련 동영상 달 목록(마크다운). 유튜브 API 에 이 칸이 없어서 사람이 스튜디오에서 단다(2027-01-01 다시 확인)."""
    long = {v.get("slug"): (k, v) for k, v in (story.get("done") or {}).items()}
    cell = lambda s: re.sub(r"([\\|\[\]])", r"\\\1", str(s or ""))  # noqa: E731
    when = lambda k: f"{(t := slot_at(k)).month}월 {t.day}일 {t:%H:%M}"  # noqa: E731
    out = ["| 쇼츠 나가는 때 | 쇼츠(눌러서 편집) | 골라 줄 긴 영상 | 긴 영상 나가는 때 |", "|---|---|---|---|"]
    for k, v in sorted(st["done"].items(), reverse=True):
        pair = episode(v["slug"], state).get("pair")
        if not pair or not v.get("video_id"):
            continue
        lk, lv = long.get(pair, ("", {}))
        out.append(f"| {when(k)} | [{cell(v['title'])}](https://studio.youtube.com/video/{v['video_id']}/edit) | "
                   + (f"[{cell(lv['title'])}](https://youtu.be/{lv['video_id']}) | {when(lk)} |" if lv.get("video_id") else "아직 만드는 중이에요 | |"))
    return HOWTO + "\n" + "\n".join(out) + "\n\n이 쪽은 자동으로 만들어져요(`.github/workflows/wb-real.yml`). `state.json`은 올린 기록, `bot.json`은 봇이 써 둔 편과 쓴 돈이에요.\n"


def main() -> int:
    ap = argparse.ArgumentParser(description="새 화질 쇼츠 — 편 고르기 · 올리기")
    ap.add_argument("cmd", choices=["plan", "upload", "links", "need", "stock", "failed"])
    ap.add_argument("--state", required=True)
    ap.add_argument("--slug", default="")
    ap.add_argument("--slot")
    ap.add_argument("--video", default="")
    ap.add_argument("--info", default="")
    ap.add_argument("--story", default="", help="links · need: data/story3d 의 state.json")
    ap.add_argument("--radar", default="", help="need: data/trend-radar 폴더(registry.json)")
    ap.add_argument("--ep", default="", help="stock: 봇이 쓴 편 폴더")
    ap.add_argument("--force", action="store_true", help="need: 곳간이 차 있어도 한 편 더")
    ap.add_argument("--no-upload", action="store_true")
    a = ap.parse_args()
    if a.slug and not episode(a.slug, a.state):
        print(f"::error::그런 편이 없다: {a.slug}")
        return 1
    if a.cmd == "upload":
        return upload(a)
    st = load(os.path.join(a.state, "state.json"), {})
    st.setdefault("done", {})
    if a.cmd == "links":
        with open(os.path.join(a.state, "README.md"), "w", encoding="utf-8") as f:
            f.write(links(st, load(a.story, {}), a.state))
        return 0
    now, b = dt.datetime.now(KST), bot(a.state)
    if a.cmd == "failed":
        print(failed(a.state, a.slug))
        return 0
    if a.cmd == "stock":
        print(stock(a.state, a.ep, now))
        return 0
    if a.cmd == "need":
        x, n = score(st, load(os.path.join(a.radar, "registry.json"), {}), now)
        p = pace(x, b["pace"])
        if p != b["pace"]:
            b["pace"] = p
            write(os.path.join(a.state, "bot.json"), {k: v for k, v in b.items() if k != "fails"})
        r = need(st, b, load(a.story, {}), now, force=a.force)
        r["pace"] = p
        r["why"] += f" · 표 쇼츠의 {x:.2f}배({n}편)" if x is not None else f" · 성적 아직({n}편)"
        for k, v in r.items():
            print(f"{k}={v}")
        return 0
    r = plan(st, now, a.slug, b=b)
    r["ready"] = int(bool(r["go"] and ready(r["slug"])))        # 다 만들어 둔 편이면 찍지 않고 바로 올린다
    r["folder"] = folder(r["slug"], a.state) if r["go"] and not r["ready"] else ""
    r["bot"] = int(bool(r["folder"]) and not r["folder"].startswith(HERE))      # 봇이 쓴 편이면 찍기 전에 장면 코드를 검사한다
    r["parts"] = json.dumps(list(range(PARTS)))
    r["n"] = PARTS
    for k, v in r.items():
        print(f"{k}={v}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
