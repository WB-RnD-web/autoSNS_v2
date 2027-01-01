#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""새 화질 쇼츠를 날마다 18:00 에 한 편 — 이번에 만들 편을 고르고(plan), 예약으로 올린다(upload).

날짜표: plan.json([{"on": 날짜, "slug": 편, "only": 그날이 지나면 안 낸다}]). 놓친 편은 날짜표가 비는 뒷날로 간다.
편: eps/<편>/(대사 + 장면 · Actions 가 찍는다) 또는 ready/<편>.mp4 + .json(다 만들어 둔 것 · 그대로 올린다).
기록: data/real 브랜치의 state.json(낸 편). 밀 때는 앞 커밋 뒤에 잇는다(강제로 덮지 않는다).
시험: 2026-12-31 ~ 2027-01-13 두 주(12/29 사용자 "이 화질로 2주 해보자"). 날짜표가 끝나면 저절로 멈춘다.

    python story3d/real/daily.py plan   --state DIR [--slug 편]
    python story3d/real/daily.py upload --state DIR --slot 2026-12-31-1800 --slug 편 --video X.mp4 --info X.json [--no-upload]
    python story3d/real/daily.py links  --state DIR --story 긴영상기록.json     # 관련 동영상 달 목록 → DIR/README.md(data/real 첫 화면)

짝: 쇼츠마다 같은 이야기의 긴 영상이 있다(episode.json 의 pair). 긴 영상이 쇼츠보다 먼저 공개되게 날짜를 짠다 — 공개 안 된 영상은 관련 동영상으로 못 고른다.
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
    day, busy = now.astimezone(KST).date(), {r["on"] for r in rows if r["slug"] not in used}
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


HOWTO = """# 쇼츠에 긴 영상 링크 달기

쇼츠 아래에 긴 영상으로 가는 링크를 다는 목록이에요. 새 쇼츠가 올라가면 저절로 한 줄씩 늘어나요.

1. PC에서 쇼츠 제목을 누르면 유튜브 스튜디오 편집 화면이 열려요. 안 열리면 오른쪽 위 사진을 눌러 왕별이 채널로 바꿔 주세요.
2. '관련 동영상'을 누르고 옆 칸에 적힌 긴 영상을 골라요.
3. 저장을 눌러요.

며칠 치를 몰아서 달아도 돼요. 아직 안 나간 쇼츠에서 안 되면 나간 뒤에 달면 돼요. 이미 달았는지는 여기 안 나와요.
"""


def links(st: dict, story: dict) -> str:
    """관련 동영상 달 목록(마크다운). 유튜브 API 에 이 칸이 없어서 사람이 스튜디오에서 단다(2027-01-01 다시 확인)."""
    long = {v.get("slug"): (k, v) for k, v in (story.get("done") or {}).items()}
    cell = lambda s: re.sub(r"([\\|\[\]])", r"\\\1", str(s or ""))  # noqa: E731
    when = lambda k: f"{(t := slot_at(k)).month}월 {t.day}일 {t:%H:%M}"  # noqa: E731
    out = ["| 쇼츠 나가는 때 | 쇼츠(눌러서 편집) | 골라 줄 긴 영상 | 긴 영상 나가는 때 |", "|---|---|---|---|"]
    for k, v in sorted(st["done"].items(), reverse=True):
        pair = episode(v["slug"]).get("pair")
        if not pair or not v.get("video_id"):
            continue
        lk, lv = long.get(pair, ("", {}))
        out.append(f"| {when(k)} | [{cell(v['title'])}](https://studio.youtube.com/video/{v['video_id']}/edit) | "
                   + (f"[{cell(lv['title'])}](https://youtu.be/{lv['video_id']}) | {when(lk)} |" if lv.get("video_id") else "아직 만드는 중이에요 | |"))
    return HOWTO + "\n" + "\n".join(out) + "\n\n이 쪽은 자동으로 만들어져요(`.github/workflows/wb-real.yml`). `state.json`은 올린 기록이에요.\n"


def main() -> int:
    ap = argparse.ArgumentParser(description="새 화질 쇼츠 — 편 고르기 · 올리기")
    ap.add_argument("cmd", choices=["plan", "upload", "links"])
    ap.add_argument("--state", required=True)
    ap.add_argument("--slug", default="")
    ap.add_argument("--slot")
    ap.add_argument("--video", default="")
    ap.add_argument("--info", default="")
    ap.add_argument("--story", default="", help="links: data/story3d 의 state.json")
    ap.add_argument("--no-upload", action="store_true")
    a = ap.parse_args()
    if a.slug and not episode(a.slug):
        print(f"::error::그런 편이 없다: {a.slug}")
        return 1
    if a.cmd == "upload":
        return upload(a)
    st = load(os.path.join(a.state, "state.json"), {})
    st.setdefault("done", {})
    if a.cmd == "links":
        with open(os.path.join(a.state, "README.md"), "w", encoding="utf-8") as f:
            f.write(links(st, load(a.story, {})))
        return 0
    r = plan(st, dt.datetime.now(KST), a.slug)
    r["ready"] = int(bool(r["go"] and ready(r["slug"])))        # 다 만들어 둔 편이면 찍지 않고 바로 올린다
    r["parts"] = json.dumps(list(range(PARTS)))
    r["n"] = PARTS
    for k, v in r.items():
        print(f"{k}={v}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
