#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""새 화질 쇼츠를 날마다 18:00 에 한 편 — 이번에 만들 편을 고르고(plan), 예약으로 올린다(upload).

날짜표: plan.json([{"on": 날짜, "slug": 편, "only": 그날이 지나면 안 낸다}]). 놓친 편은 날짜표가 비는 뒷날로 간다.
편: eps/<편>/(대사 + 장면 · Actions 가 찍는다) 또는 ready/<편>.mp4 + .json(다 만들어 둔 것 · 그대로 올린다).
기록: data/real 브랜치의 state.json(낸 편). 밀 때는 앞 커밋 뒤에 잇는다(강제로 덮지 않는다).
시험: 2026-12-31 ~ 2027-01-13 두 주(12/29 사용자 "이 화질로 2주 해보자"). 날짜표가 끝나면 저절로 멈춘다.

    python story3d/real/daily.py plan   --state DIR [--slug 편]
    python story3d/real/daily.py upload --state DIR --slot 2026-12-31-1800 --slug 편 --video X.mp4 --info X.json [--no-upload]
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
KST = dt.timezone(dt.timedelta(hours=9))
AT = "18:00"                                         # 저녁 6시 칸(하루에 비어 있던 자리 · 20:00 긴 영상 앞)
AHEAD_H, NEED_H = 42, 2.5                            # 이만큼 앞까지 만든다 · 공개까지 이만큼은 남아야 만든다(찍는 데 한 시간쯤)
PARTS = 12                                           # 몇 대가 나눠 찍나
CATEGORY = "24"
CREDIT = ("지도와 땅: 지형 AWS Terrain Tiles(Mapzen, SRTM, GMRT) / 위성 사진 ESA WorldCover, contains modified Copernicus Sentinel data (2021) "
          "processed by ESA WorldCover consortium (CC BY 4.0) / 건물과 길 © OpenStreetMap contributors, Overture Maps Foundation / Natural Earth")


def ready(slug: str) -> str:
    """다 만들어 둔 영상(ready/<편>.mp4 + .json) 자리. 없으면 빈 글."""
    p = os.path.join(HERE, "ready", slug + ".mp4")
    return p if os.path.isfile(p) else ""


def episode(slug: str) -> dict:
    return load(os.path.join(HERE, "ready", slug + ".json") if ready(slug) else os.path.join(HERE, "eps", slug, "episode.json"), {})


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


def calendar(st: dict, now: dt.datetime, rows: list[dict] | None = None) -> dict[str, str]:
    """앞으로의 {칸: 편}. 제 날짜를 놓친 편은 날짜표에 없는 다음 날들로 차례로 민다."""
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
    day, busy = now.astimezone(KST).date(), {r["on"] for r in rows}
    for s in late:
        while str(day) in busy or key(day) in st["done"] or key(day) in out or (slot_at(key(day)) - now).total_seconds() / 3600 < NEED_H:
            day += dt.timedelta(days=1)
        out[key(day)] = s
    return dict(sorted(out.items()))


def plan(st: dict, now: dt.datetime, slug: str = "", rows: list[dict] | None = None) -> dict:
    C = calendar(st, now, rows)
    if slug:                                         # 손으로 한 편만: 제 칸이 있으면 그 칸, 없으면 시험용 칸
        return {"go": 1, "slot": next((k for k, s in C.items() if s == slug), key(now.astimezone(KST).date())), "slug": slug, "why": "손으로 고른 편"}
    for k, s in C.items():
        if (slot_at(k) - now).total_seconds() / 3600 <= AHEAD_H:
            return {"go": 1, "slot": k, "slug": s, "why": f"{k} 칸 {s}"}
    return {"go": 0, "why": "지금 만들 칸이 없다" if C else "날짜표가 끝났다"}


def marker(slot: str) -> str:
    return f"왕별이 한 장면 {slot}"


def description(ep: dict, slot: str) -> str:
    c = lambda s: re.sub(r"[<>]", "", s).strip()
    src = "\n".join(f"{c(s['title'])} {s['url']}" for s in ep["sources"][:12])
    return "\n\n".join([c(ep["about"]), "찾아본 곳\n" + src, CREDIT, marker(slot)])[:4900]


def upload(a) -> int:
    ep, video = episode(a.slug), ready(a.slug) or a.video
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
    os.makedirs(a.state, exist_ok=True)
    with open(os.path.join(a.state, "state.json"), "w", encoding="utf-8") as f:
        json.dump(st, f, ensure_ascii=False, indent=1, sort_keys=True)
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(description="새 화질 쇼츠 — 편 고르기 · 올리기")
    ap.add_argument("cmd", choices=["plan", "upload"])
    ap.add_argument("--state", required=True)
    ap.add_argument("--slug", default="")
    ap.add_argument("--slot")
    ap.add_argument("--video", default="")
    ap.add_argument("--info", default="")
    ap.add_argument("--no-upload", action="store_true")
    a = ap.parse_args()
    if a.slug and not episode(a.slug):
        print(f"::error::그런 편이 없다: {a.slug}")
        return 1
    if a.cmd == "upload":
        return upload(a)
    st = load(os.path.join(a.state, "state.json"), {})
    st.setdefault("done", {})
    r = plan(st, dt.datetime.now(KST), a.slug)
    r["ready"] = int(bool(r["go"] and ready(r["slug"])))        # 다 만들어 둔 편이면 찍지 않고 바로 올린다
    r["parts"] = json.dumps(list(range(PARTS)))
    r["n"] = PARTS
    for k, v in r.items():
        print(f"{k}={v}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
