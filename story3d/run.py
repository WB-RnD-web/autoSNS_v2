#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""3D 이야기 롱폼 — 이번에 무엇을 만들지 정하고(plan), 유튜브에 예약으로 올리고(upload), 기록을 남긴다(spent · keep).

기록은 data/story3d 브랜치에 산다: state.json(낸 편 · 달마다 쓴 돈 · 편마다 든 돈 · 칸마다 시도 횟수) · eps/<이름>/(봇이 쓴 편) · draft/(쓰던 편).
칸: 하루 두 편(12/26 사용자 "분량을 줄이는건?? 하루 1~2편으로" → "ㄱㄱㄱ" · 그 전에는 17:30까지 세 편). 중요한 칸부터 채운다.
  20:00 → 12:50. 쇼츠(06:00 · 07:40 · 09:40 · 10:40 · 12:00 · 13:40 · 15:40)와 50분 넘게 떨어뜨렸다.
  바깥 긴 영상(19개 채널)을 채널마다 평소와 견주면 12~14시가 1.5배, 20~22시가 1.5배, 16~18시가 1.0배, 14~16시가 0.7배였다(12/26 레이더).
돈: 달 한도(STORY_MONTH_USD)를 날짜만큼 나눠 쓴다. 오늘까지 쓸 몫이 남아 있으면 더 만들고, 모자라면 하루 한 편으로 줄어든다. 아낀 몫은 뒤로 넘어간다.
깨는 때: GitHub 예약은 하루 두 번쯤만 온다(12/10~12/26 실측). 그래서 한 편이 끝나면 워크플로가 저를 다시 불러 빈 칸을 이어서 채운다.
꼴: 이야기 꼴 열 가지(shapes.py)를 돌려 쓴다. 다섯 편 이어서 같은 꼴이 없다. 낸 꼴은 state.json 의 done 에 남는다.
먼저 낼 것: story3d/stock.json 에 적힌 준비된 편 → 없으면 봇이 새로 쓴다(tools/story_api.py).
  날짜가 적힌 편({"slug": …, "on": "2027-01-05"})은 그날 첫 칸(20:00)에만 나간다. 12:50은 봇이 쓴다. API 가 멈춰도 하루 한 편은 나간다.
  "at": "12:50"을 같이 적으면 그날 그 칸에 나가고 20:00을 봇이 쓴다(같은 날 18:00 쇼츠보다 먼저 나가야 할 때).
  그날을 놓친 편은 준비된 편이 없는 다음 날 첫 칸으로 간다. "only": true 면 그날이 지나면 안 낸다(그날 얘기라서).

    python story3d/run.py plan   --state DIR [--manual] [--topic …]        # 결과를 KEY=값 줄로(GITHUB_OUTPUT 에 붙인다)
    python story3d/run.py spent  --state DIR --slot 2026-12-29-2000 --api draft/api.json
    python story3d/run.py upload --state DIR --slot 2026-12-29-2000 --ep DIR --video X.mp4 --thumb X.png --info X.json [--private|--no-upload]
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import re
import shutil
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
KST = dt.timezone(dt.timedelta(hours=9))
SLOTS = [x.strip() for x in (os.environ.get("STORY_SLOTS") or "20:00,12:50").split(",") if x.strip()]     # 채우는 차례
AHEAD_H = 36                                         # 이만큼 앞까지 채운다(깨는 때가 20시간씩 비기도 한다)
NEED_H = {"stock": 3, "api": 6}                      # 공개까지 이만큼은 남아야 만든다(봇이 쓰면 배치를 기다리느라 길다 · 12/31 새 화면은 찍는 데만 한 시간 반까지 본다)
TRIES = 5                                            # 한 칸에 봇이 쓰는 횟수(실패해도 다음 깨어날 때 이어서 · 12/28 셋에서 늘림: 네 번째까지 쓰던 편을 잇고 그다음은 새로 쓴다)
MONTH_USD = float(os.environ.get("STORY_MONTH_USD") or 150)
GUESS_USD = 1.8                                      # 아직 기록이 없을 때 한 편 값(어림)
PLAYLIST = "왕별이 3D 이야기"
PLAYLIST_DESC = "궁금한 이야기를 눈앞에 펼쳐 보여 드려요. 날마다 새 이야기가 올라와요."
CATEGORY = "24"
MUSIC_CREDIT = ("음악: \"Gymnopedie No 1\" Kevin MacLeod (incompetech.com) "
                "Licensed under Creative Commons: By Attribution 4.0 http://creativecommons.org/licenses/by/4.0/")


def load(p: str, default):
    try:
        with open(p, encoding="utf-8") as f:
            return json.load(f)
    except (OSError, ValueError):
        return default


def state(d: str) -> dict:
    st = load(os.path.join(d, "state.json"), {})
    for k in ("done", "spend", "tries"):
        st.setdefault(k, {})
    st.setdefault("costs", [])
    return st


def save(d: str, st: dict) -> None:
    os.makedirs(d, exist_ok=True)
    with open(os.path.join(d, "state.json"), "w", encoding="utf-8") as f:
        json.dump(st, f, ensure_ascii=False, indent=1, sort_keys=True)


def slot_at(key: str) -> dt.datetime:
    """2026-12-29-2000 → 그 시각(KST)"""
    return dt.datetime.strptime(key, "%Y-%m-%d-%H%M").replace(tzinfo=KST)


def open_slots(st: dict, now: dt.datetime, manual: bool = False) -> list[str]:
    """앞으로 채울 빈 칸 — 날짜 차례, 하루 안에서는 중요한 칸부터. 손으로 돌리면 사흘 앞까지."""
    now = now.astimezone(KST)
    out = []
    for i in range(0, 4):
        for h in SLOTS:
            k = f"{now.date() + dt.timedelta(days=i)}-{h.replace(':', '')}"
            left = (slot_at(k) - now).total_seconds() / 3600
            if NEED_H["stock"] <= left <= (72 if manual else AHEAD_H) and k not in st["done"]:
                out.append(k)
    return out


def price(st: dict) -> float:
    """한 편에 드는 돈 — 요즘 열 편의 평균(버린 편에 쓴 돈까지 들어 있다)."""
    c = [float(x) for x in st["costs"][-10:]]
    return sum(c) / len(c) if c else GUESS_USD


def share(day: dt.date, now: dt.datetime) -> float:
    """그날까지 써도 되는 돈. 한도를 날짜만큼 나눈 몫이다. 다음 달 칸을 이달에 만들면 이달 한도를 다 써도 된다."""
    t = now.astimezone(KST).date()
    last = (dt.date(t.year + t.month // 12, t.month % 12 + 1, 1) - dt.timedelta(days=1)).day
    return MONTH_USD * (day.day / last if (day.year, day.month) == (t.year, t.month) else 1.)


def stocked() -> list[dict]:
    """준비된 편 목록 — [{slug, on, at, only}]. 이름만 적힌 것은 날짜 없이 아무 칸에나 먼저 나간다."""
    out = [{"slug": x} if isinstance(x, str) else dict(x) for x in load(os.path.join(HERE, "stock.json"), [])]
    return [x for x in out if os.path.isfile(os.path.join(HERE, "eps", str(x.get("slug")), "episode.json"))]


def stock(st: dict, slot: str) -> str | None:
    """이 칸에 낼 준비된 편. 날짜가 없는 것 → 그날 것 → 그날을 놓친 것."""
    used = {v.get("slug") for v in st["done"].values()}
    xs = [x for x in stocked() if x["slug"] not in used]
    due = lambda x: f"{x['on']}-{(x.get('at') or SLOTS[0]).replace(':', '')}"  # noqa: E731  제 칸
    late = sorted((x for x in xs if x.get("on") and due(x) < slot and not x.get("only")), key=due) if slot[11:] == SLOTS[0].replace(":", "") else []
    for x in [x for x in xs if not x.get("on")] + [x for x in xs if x.get("on") and due(x) == slot] + late:
        return x["slug"]
    return None


def plan(st: dict, now: dt.datetime, manual: bool = False, topic: str = "") -> dict:
    """{go, slot, src(stock|api), slug, why}"""
    ks = open_slots(st, now, manual)
    if not ks:
        return {"go": 0, "why": "지금 만들 칸이 없다"}
    for k in [] if topic else ks:                        # 준비된 편이 먼저다(봇이 막혀도 하루 한 편은 나가게)
        s = stock(st, k)
        if s:
            return {"go": 1, "slot": k, "src": "stock", "slug": s, "why": f"준비된 편 {s}"}
    m = f"{now.astimezone(KST):%Y-%m}"
    used, one, why = float(st["spend"].get(m) or 0), price(st), ""
    for k in ks:
        n = int(st["tries"].get(k) or 0)
        if not manual and (slot_at(k) - now).total_seconds() / 3600 < NEED_H["api"]:
            why = why or f"{k} 칸은 쓰기엔 늦었다"
        elif not manual and n >= TRIES:
            why = f"{k} 칸은 {n}번 써 봤는데 안 됐다"
        elif used + one * .5 > (MONTH_USD if manual else share(slot_at(k).date(), now)):
            why = f"{k} 칸까지 쓸 몫을 다 썼다({m} {used:.1f}달러 · 한 편 {one:.2f}달러 · 달 한도 {MONTH_USD:.0f})"
        else:
            return {"go": 1, "slot": k, "src": "api", "slug": "", "why": f"{k} 칸을 봇이 쓴다({n + 1}번째 · {m} {used:.1f}달러 · 한 편 {one:.2f}달러)"}
    return {"go": 0, "why": why}


def spent(st: dict, slot: str, api: dict, now: dt.datetime, dry: bool = False, ok: bool = True) -> None:
    """이번 실행이 쓴 돈과 시도 횟수(시험으로 돌린 것은 돈만 센다). 다 쓴 편은 한 편 값에 더한다(실패한 실행의 돈은 다음 성공한 편에 얹힌다)."""
    runs = api.get("runs") or []
    usd = float(runs[-1].get("usd") or 0) if runs else 0.
    m = f"{now.astimezone(KST):%Y-%m}"
    st["spend"][m] = round(float(st["spend"].get(m) or 0) + usd, 3)
    st["owed"] = round(float(st.get("owed") or 0) + usd, 3)
    if ok and usd:
        st["costs"] = (st["costs"] + [st["owed"]])[-30:]
        st["owed"] = 0
    if not dry:
        st["tries"][slot] = int(st["tries"].get(slot) or 0) + 1
    for k in sorted(st["tries"])[:-40]:
        del st["tries"][k]


def marker(slot: str) -> str:
    return f"왕별이 3D 이야기 {slot}"


def description(ep: dict, slot: str, chapters: str = "", music: str = "gymnopedie1") -> str:
    """설명란. 찾아본 곳은 꼭 들어간다. 음악 표시는 출처를 적어야 하는 곡(짐노페디)을 썼을 때만."""
    src = "\n".join(f"{re.sub(r'[<>]', '', s['title'])} {s['url']}" for s in ep["sources"][:20])
    parts = [re.sub(r"[<>]", "", ep["about"]).strip(), chapters.strip(), "찾아본 곳\n" + src, MUSIC_CREDIT if music == "gymnopedie1" else "", marker(slot)]
    return "\n\n".join(p for p in parts if p)[:4900]


def tags(ep: dict) -> list[str]:
    out, n = [], 0
    for t in [str(x).strip().lstrip("#") for x in ep.get("tags") or []] + ["왕별이"]:
        if t and t not in out and not re.search(r"[<>,\"]", t) and n + len(t) < 380:
            out.append(t)
            n += len(t) + 1
    return out


def already(uploads: list[dict], slot: str) -> str | None:
    return next((u.get("video_id") for u in uploads if marker(slot) in (u.get("description") or "")), None)


def upload(a) -> int:
    sys.path.insert(0, os.path.join(ROOT, "pipeline"))
    st, ep, info = state(a.state), load(os.path.join(a.ep, "episode.json"), {}), load(a.info, {})
    now = dt.datetime.now(KST)
    when = slot_at(a.slot)
    at = None if a.private or when <= now else when.isoformat()
    title, desc = re.sub(r"[<>]", "", ep["title"])[:100], description(ep, a.slot, info.get("chapters") or "", info.get("music") or "gymnopedie1")
    print(f"제목: {title}\n공개: {at or ('비공개' if a.private else '바로')}\n── 설명 ──\n{desc}\n──────────")
    if a.no_upload:
        print("올리지 않는다(--no-upload)")
        return 0
    if a.slot in st["done"]:
        print(f"⏭️ {a.slot} 칸은 이미 올렸다 {st['done'][a.slot].get('video_id')}")
        return 0
    import ai_news
    import config
    import upload_youtube_novel as U
    config.load_dotenv()
    vid = already(ai_news.recent_uploads(U.get_service(), max_items=50), a.slot)
    if vid:
        print(f"⏭️ '{marker(a.slot)}' 영상이 이미 채널에 있다({vid})")
    else:
        pub = U.publish(a.video, title, desc, "private" if a.private else "public", playlist_title=PLAYLIST, tags=tags(ep), category_id=CATEGORY,
                        thumbnail=a.thumb, default_language="ko", playlist_description=PLAYLIST_DESC, synthetic=False,
                        audio_language="ko", publish_at=at)
        vid = pub.get("video_id")
        print(f"✅ {pub.get('url')} · {at or pub.get('privacy')}")
    st["done"][a.slot] = {"slug": ep["slug"], "title": title, "topic": ep.get("topic"), "lane": ep.get("lane"), "shape": ep.get("shape") or "what_if", "video_id": vid,
                          "publish_at": at, "minutes": info.get("minutes"), "usd": (load(os.path.join(a.ep, "api.json"), {}) or {}).get("usd")}
    save(a.state, st)
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(description="3D 이야기 롱폼 — 칸 고르기 · 올리기 · 기록")
    ap.add_argument("cmd", choices=["plan", "spent", "upload"])
    ap.add_argument("--state", required=True)
    ap.add_argument("--manual", action="store_true")
    ap.add_argument("--topic", default=os.environ.get("STORY_TOPIC", ""))
    ap.add_argument("--slot")
    ap.add_argument("--api")
    ap.add_argument("--ep")
    ap.add_argument("--video")
    ap.add_argument("--thumb")
    ap.add_argument("--info")
    ap.add_argument("--private", action="store_true")
    ap.add_argument("--no-upload", action="store_true")
    ap.add_argument("--failed", action="store_true", help="spent: 끝까지 못 쓴 실행")
    a = ap.parse_args()
    now = dt.datetime.now(KST)
    if a.cmd == "plan":
        for k, v in plan(state(a.state), now, a.manual, a.topic.strip()).items():
            print(f"{k}={v}")
        return 0
    if a.cmd == "spent":
        st, api = state(a.state), load(a.api, {})
        spent(st, a.slot, api, now, a.no_upload, not a.failed)
        save(a.state, st)
        if a.no_upload or api.get("drop"):          # 시험으로 만든 편 · 버리기로 한 편은 남기지 않는다(다음 칸에 저절로 나가면 안 된다)
            shutil.rmtree(os.path.dirname(os.path.abspath(a.api)), ignore_errors=True)
        print(json.dumps({"spend": st["spend"], "tries": st["tries"].get(a.slot)}, ensure_ascii=False))
        return 0
    return upload(a)


if __name__ == "__main__":
    sys.exit(main())
