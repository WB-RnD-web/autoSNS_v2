"""왕별이 표 쇼츠 배경음 A/B — 목소리 밑에 잔잔한 곡을 아주 작게 깐다(말할 때는 더 줄인다).

2026-11-29 사용자 '쇼츠에도 배경음 깔면 어떨까?' → '1번으로 해'(유튜브 오디오 보관함 곡).
  지금 표 쇼츠는 목소리만 있다(배경음을 넣어 본 적 없음 — 초기 render/m3-short 가 '배경음 없음'으로 꺼 둔 기록뿐).

  ★날짜 A/B 12/2~12/15(14일): 그날 표 쇼츠 전부에 깔거나 전부 안 깐다(끝인사 A/B · outro.py 와 같은 방식).
    날짜표는 요일 하나씩 · 낮 12시 띠 테마/나이 표 3:4 · 4:3 · 06:00 신년 시리즈 2:3 으로 나눴다.
    판정은 채널 맥박이 낸다(tools/pulse_experiments.json 'shorts-bgm' · arms 'bgm' → 이 모듈의 arm()).
  ★기간이 끝나면 기본은 끔(BGM_DEFAULT = False) — 판정 없이 두어도 지금 그대로(목소리만)로 돌아간다.

곡: pipeline/assets/bgm/tracks.json 에 적은 곡(유튜브 오디오 보관함 · 출처 표기 필요 없는 곡만).
  ★레포가 공개라 곡 파일은 잠가서(*.enc · AES-256) 올린다 — 공개 레포에 곡 파일을 그대로 두면 곡을 따로 나눠 주는 셈(추측 · 약관).
  shorts.yml 이 시크릿 SHORTS_BGM_KEY 로 풀어 pipeline/assets/bgm/_plain/ 에 둔다(.gitignore). 열쇠·곡이 없으면 배경음 없이 간다.
  곡 넣기·잠그기: python tools/bgm_pack.py <곡.mp3 …>  (잘라서 소리 크기 맞춘 뒤 잠근다)

끄기: 레포 변수 SHORTS_BGM=0 · 늘 켜기 = 1 · 기본 ab(날짜표).

    python pipeline/shorts_bgm.py show      # 날짜표·곡 목록
"""
from __future__ import annotations

import argparse
import datetime as dt
import hashlib
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:            # 채널 맥박(tools/pulse.py)이 파일 경로로 불러도 옆 모듈(outro)을 찾게 — 맨 뒤에 붙인다
    sys.path.append(HERE)
import outro  # noqa: E402
D = dt.date

# ── 켜는 날 ────────────────────────────────────────────────
BGM_AB: tuple[dt.date, dt.date] | None = (D(2026, 12, 2), D(2026, 12, 15))   # 양 끝 포함
# 까는 날 7일 — 목 12/3 · 금 12/4 · 일 12/6 · 수 12/9 · 토 12/12 · 월 12/14 · 화 12/15
#   안 까는 날 7일 — 수 12/2 · 토 12/5 · 월 12/7 · 화 12/8 · 목 12/10 · 금 12/11 · 일 12/13
BGM_AB_ON = frozenset({D(2026, 12, 3), D(2026, 12, 4), D(2026, 12, 6), D(2026, 12, 9), D(2026, 12, 12),
                       D(2026, 12, 14), D(2026, 12, 15)})
BGM_DEFAULT = False               # A/B 뒤 기본. 판정이 '깐다'면 True 로(PR)

# ── 대상 ──────────────────────────────────────────────────
TABLE_TYPES = outro.TABLE_TYPES + ("wisdom", "yearlist")   # 끝인사가 붙는 표 + 말년 지혜 표 + 출생연도 3년 복 표

# ── 소리 ──────────────────────────────────────────────────
ASSETS = os.path.join(HERE, "assets", "bgm")
TRACKS_JSON = os.path.join(ASSETS, "tracks.json")
PLAIN = os.environ.get("SHORTS_BGM_DIR") or os.path.join(ASSETS, "_plain")
# 곡은 bgm_pack 이 -16 LUFS 로 맞춰 둔다 → 여기서 더 줄여 목소리 밑 아주 작게(말 사이 약 -32 LUFS · 말할 땐 더 준다)
DB = float(os.environ.get("SHORTS_BGM_DB", "-16"))
FADE_IN, FADE_OUT = 0.8, 1.5


def mode() -> str:
    v = (os.environ.get("SHORTS_BGM") or "ab").strip().lower()
    return {"0": "off", "false": "off", "off": "off", "1": "on", "true": "on", "on": "on"}.get(v, "ab")


def arm(d: dt.date) -> str | None:
    """A/B 기간이면 'on'/'off', 밖이면 None. 채널 맥박(tools/pulse.py ARMS 'bgm')이 게시일(KST)로 부른다."""
    if BGM_AB is None or not (BGM_AB[0] <= d <= BGM_AB[1]):
        return None
    return "on" if d in BGM_AB_ON else "off"


def is_on(d: dt.date) -> bool:
    m = mode()
    if m != "ab":
        return m == "on"
    a = arm(d)
    if a is not None:
        return a == "on"
    if BGM_AB is not None and d < BGM_AB[0]:
        return False
    return bool(BGM_DEFAULT)


def ab_calendar() -> dict[str, list[str]]:
    """{'on': [...], 'off': [...]} — 실험 달력(pulse_experiments.json 'shorts-bgm')과 같아야 한다(테스트가 본다)."""
    if BGM_AB is None:
        return {"on": [], "off": []}
    n = (BGM_AB[1] - BGM_AB[0]).days + 1
    days = [BGM_AB[0] + dt.timedelta(days=k) for k in range(n)]
    return {a: [d.isoformat() for d in days if arm(d) == a] for a in ("on", "off")}


def is_table(sb: dict, spec: dict | None = None) -> bool:
    """왕별이 표 쇼츠인가(운세 토픽 + 표 장면이 하나라도)."""
    spec = spec or sb
    topic = str(sb.get("topic") or spec.get("topic") or "").strip().lower()
    if not topic.startswith(outro.TOPIC_PREFIX):
        return False
    return any(isinstance(sc, dict) and sc.get("type") in TABLE_TYPES for sc in spec.get("scenes") or [])


# ── 곡 ────────────────────────────────────────────────────
def tracks() -> list[dict]:
    """tracks.json 의 곡 중 풀린 파일(_plain)이 있는 것만. [{title, artist, file, path, credit}]"""
    try:
        with open(TRACKS_JSON, encoding="utf-8") as f:
            meta = json.load(f).get("tracks") or []
    except (OSError, ValueError):
        return []
    out = []
    for t in meta:
        plain = os.path.join(PLAIN, str(t.get("file", "")).removesuffix(".enc"))
        if t.get("file") and os.path.isfile(plain) and os.path.getsize(plain) > 0:
            out.append(dict(t, path=plain))
    return out


def pick(d: dt.date, key: str, pool: list[dict] | None = None) -> dict | None:
    """그날·그 편에 깔 곡 — 날짜와 편(토픽·자리)으로 고른다(다시 렌더해도 같은 곡)."""
    pool = tracks() if pool is None else pool
    if not pool:
        return None
    h = int(hashlib.sha1(f"{d.isoformat()}|{key}".encode()).hexdigest(), 16)
    return pool[h % len(pool)]


def for_storyboard(sb: dict, spec: dict | None = None, now: dt.datetime | None = None) -> dict | None:
    """표 쇼츠이고 그날 까는 날이면 {path, title, artist, credit, db, date}, 아니면 None.
    까는 날인데 곡이 없으면(열쇠·파일 없음) 경고만 하고 None — 쇼츠는 그대로 나간다."""
    if not is_table(sb, spec):
        return None
    d = outro.day_for(sb, now)
    if d is None or not is_on(d):
        return None
    key = f"{sb.get('topic', '')}|{sb.get('slot', '')}"
    t = pick(d, key)
    if t is None:
        print("::warning title=배경음 없음::까는 날인데 풀린 곡이 없다(SHORTS_BGM_KEY 시크릿·pipeline/assets/bgm/*.enc 확인) — 목소리만으로 간다")
        return None
    return {"path": t["path"], "title": t.get("title", ""), "artist": t.get("artist", ""),
            "credit": t.get("credit") or None, "db": DB, "date": d.isoformat()}


def graph(idx: int, total: float, db: float = DB) -> str:
    """목소리 [vo]·[vsc](같은 소리 둘) 와 곡 입력 idx 로 [a] 를 낸다. 곡은 말할 때 더 줄인다(sidechaincompress).
    motion_short 가 VO 를 amix 한 뒤 'asplit=2[vo][vsc]' 로 나눠 이 뒤에 붙인다. 곡은 -stream_loop -1 로 넣는다."""
    out_at = max(0.0, total - FADE_OUT)
    return (f"[{idx}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume={db:.1f}dB,"
            f"afade=t=in:d={FADE_IN},afade=t=out:st={out_at:.2f}:d={FADE_OUT}[bm];"
            "[bm][vsc]sidechaincompress=threshold=0.02:ratio=4:attack=60:release=500[bd];"
            "[vo][bd]amix=inputs=2:normalize=0:duration=first[a]")   # ★12/6 목소리 길이(total)에서 끝 — 곡 되풀이에 기대지 않는다


def credit_line(b: dict | None) -> str:
    """설명란 한 줄 — 출처 표기가 필요한 곡일 때만(오디오 보관함 '출처 표기 필요 없음' 곡은 빈 줄)."""
    return f"🎵 Music: {b['credit']}" if b and b.get("credit") else ""


def main(argv=None) -> int:
    for s in (sys.stdout, sys.stderr):
        try:
            s.reconfigure(encoding="utf-8", errors="replace")
        except (AttributeError, ValueError):
            pass
    ap = argparse.ArgumentParser()
    ap.add_argument("cmd", choices=["show"])
    ap.parse_args(argv)
    cal = ab_calendar()
    print(f"모드 {mode()} · 기간 {BGM_AB[0]}~{BGM_AB[1]} · 뒤 기본 {'켬' if BGM_DEFAULT else '끔'} · 소리 {DB}dB" if BGM_AB else "A/B 없음")
    for a in ("on", "off"):
        print(f"  {a}: " + " · ".join(f"{x[5:]}({'월화수목금토일'[D.fromisoformat(x).weekday()]})" for x in cal[a]))
    try:
        with open(TRACKS_JSON, encoding="utf-8") as f:
            meta = json.load(f).get("tracks") or []
    except (OSError, ValueError):
        meta = []
    ready = {t["file"] for t in tracks()}
    for t in meta:
        print(f"  🎵 {t.get('title')} — {t.get('artist')} · {t.get('file')} · {'풀림' if t.get('file') in ready else '안 풀림'}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
