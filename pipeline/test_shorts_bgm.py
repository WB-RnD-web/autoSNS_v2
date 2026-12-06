#!/usr/bin/env python3
"""표 쇼츠 배경음 A/B(shorts_bgm.py · motion_short.vo_track · tools/bgm_pack.py) 회귀 테스트.

    python pipeline/test_shorts_bgm.py
"""
from __future__ import annotations

import datetime as dt
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from types import SimpleNamespace

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(ROOT, "tools"))
for s in (sys.stdout, sys.stderr):
    try:
        s.reconfigure(encoding="utf-8", errors="replace")
    except (AttributeError, ValueError):
        pass
os.environ.setdefault("SHORTS_PAUSED_TOPICS", "")
os.environ["SHORTS_BG"] = "0"          # 통합 시험에서 배경 그림(Spark)을 부르지 않는다
os.environ.pop("SHORTS_BGM", None)
import shorts_bgm as B           # noqa: E402
import motion_short as M         # noqa: E402
import outro as O                # noqa: E402
import theme_card                # noqa: E402
import wisdom_card               # noqa: E402
import bgm_pack as P             # noqa: E402

FAIL = []
D = dt.date
KST = dt.timezone(dt.timedelta(hours=9))


def ck(name, cond, got=""):
    print(("  ✅ " if cond else "  ❌ ") + name + (f"  {str(got)[:300]}" if got != "" and not cond else ""))
    if not cond:
        FAIL.append(name)


FF = shutil.which("ffmpeg") or M.FFMPEG


def tone(path, freq, sec, vol=0.5):
    subprocess.run([FF, "-y", "-v", "error", "-f", "lavfi", "-i", f"sine=frequency={freq}:duration={sec}:sample_rate=48000",
                    "-af", f"volume={vol}", "-ac", "1", path], check=True)


def mean_db(path, start, dur, af="anull"):
    r = subprocess.run([FF, "-v", "info", "-ss", f"{start}", "-t", f"{dur}", "-i", path, "-af", f"{af},volumedetect",
                        "-f", "null", "-"], capture_output=True, text=True)
    m = re.search(r"mean_volume:\s*(-?[\d.]+|-inf) dB", r.stderr)
    return -200.0 if not m or m.group(1) == "-inf" else float(m.group(1))


def dur_of(path):
    """ffprobe 없이(이 PC 엔 ffmpeg 만 있다) — 끝까지 디코딩한 마지막 time= 으로 잰다."""
    r = subprocess.run([FF, "-v", "info", "-i", path, "-f", "null", "-"], capture_output=True, text=True)
    t = re.findall(r"time=(\d+):(\d+):([\d.]+)", r.stderr)
    h, m_, s_ = t[-1]
    return int(h) * 3600 + int(m_) * 60 + float(s_)


print("── 날짜표")
cal = B.ab_calendar()
on = [D.fromisoformat(x) for x in cal["on"]]
off = [D.fromisoformat(x) for x in cal["off"]]
ck("12/2~12/15 · 까는 날 7 · 안 까는 날 7", len(on) == 7 and len(off) == 7 and min(on + off) == D(2026, 12, 2)
   and max(on + off) == D(2026, 12, 15), cal)
ck("요일 하나씩(양쪽 다 월~일 한 번)", sorted(d.weekday() for d in on) == list(range(7))
   and sorted(d.weekday() for d in off) == list(range(7)))
th_on, th_off = sum(theme_card.is_post_day(d) for d in on), sum(theme_card.is_post_day(d) for d in off)
ck("낮 12시 띠 테마/나이 표가 한쪽에 몰리지 않는다(3:4 · 4:3)", {th_on, th_off} == {3, 4}, (th_on, th_off))
w1 = sum(d <= D(2026, 12, 8) for d in on)
ck("첫 주·둘째 주도 반반 가깝게(3:4)", w1 in (3, 4), w1)
ex = {e["id"]: e for e in json.load(open(os.path.join(ROOT, "tools", "pulse_experiments.json"), encoding="utf-8"))["experiments"]}
e = ex.get("shorts-bgm", {})
ck("실험 달력(pulse_experiments 'shorts-bgm')의 날짜표 = ab_calendar() · arms 'bgm' · 판정 12/17",
   e.get("calendar") == cal and e.get("arms") == "bgm" and e.get("judge") == "2026-12-17" and e.get("start") == "2026-12-02", e)
ck("실험 형식 = 끝인사 A/B 와 같은 표 쇼츠 묶음", e.get("formats") == ex["outro-blessing"]["formats"])

print("── 켜는 날")
ck("시험 전(12/1)·뒤(12/16)는 끔 — 판정 없이 두면 지금처럼 목소리만", not B.is_on(D(2026, 12, 1)) and not B.is_on(D(2026, 12, 16))
   and B.BGM_DEFAULT is False)
ck("날짜표대로", all(B.is_on(d) for d in on) and not any(B.is_on(d) for d in off))
os.environ["SHORTS_BGM"] = "0"
ck("SHORTS_BGM=0 이면 까는 날도 끈다", not B.is_on(on[0]))
os.environ["SHORTS_BGM"] = "1"
ck("SHORTS_BGM=1 이면 늘 깐다", B.is_on(off[0]) and B.is_on(D(2026, 12, 20)))
os.environ.pop("SHORTS_BGM")
ck("arm(): 기간 밖 None", B.arm(D(2026, 12, 1)) is None and B.arm(D(2026, 12, 16)) is None and B.arm(on[0]) == "on")

print("── 대상")
sb_t = theme_card.storyboard(D(2026, 12, 3))
ck("띠 테마 표 = 표 쇼츠", B.is_table(sb_t, theme_card.build_spec(sb_t) if hasattr(theme_card, "build_spec") else sb_t)
   or B.is_table(sb_t))
ck("운세 아닌 토픽은 대상 아님", not B.is_table({"topic": "politics", "scenes": [{"type": "card"}]}))
ck("말년 지혜 표도 대상", B.is_table({"topic": "fortune_wisdom", "scenes": [{"type": "wisdom"}]}))

print("── 곡 고르기")
tmp = tempfile.mkdtemp(prefix="bgm_test_")
B.PLAIN = os.path.join(tmp, "_plain")
B.TRACKS_JSON = os.path.join(tmp, "tracks.json")
os.makedirs(B.PLAIN)
ck("곡이 없으면 tracks() 빈 목록 · for_storyboard None(쇼츠는 목소리만으로)", B.tracks() == []
   and B.for_storyboard({"topic": "fortune_theme", "date": "2026-12-03", "scenes": [{"type": "grid"}]},
                        now=dt.datetime(2026, 12, 2, 18, tzinfo=KST)) is None)
tone(os.path.join(B.PLAIN, "calm-a.mp3"), 220, 3.0)
tone(os.path.join(B.PLAIN, "calm-b.mp3"), 330, 3.0)
json.dump({"tracks": [{"file": "calm-a.mp3.enc", "title": "Calm A", "artist": "X", "credit": None},
                      {"file": "calm-b.mp3.enc", "title": "Calm B", "artist": "Y", "credit": None},
                      {"file": "missing.mp3.enc", "title": "안 풀린 곡", "artist": "Z"}]},
          open(B.TRACKS_JSON, "w", encoding="utf-8"), ensure_ascii=False)
ck("풀린 곡만 쓴다(안 풀린 곡은 건너뜀)", [t["title"] for t in B.tracks()] == ["Calm A", "Calm B"])
keys = {B.pick(D(2026, 12, 3), f"fortune_{k}|")["title"] for k in ("theme", "name", "pulli", "daily", "age", "tier", "x", "y")}
ck("같은 날·같은 편은 같은 곡 · 편마다 곡이 섞인다", B.pick(on[0], "a")["title"] == B.pick(on[0], "a")["title"] and len(keys) == 2, keys)
tb = {"topic": "fortune_theme", "date": "2026-12-03", "scenes": [{"type": "grid"}]}
bg = B.for_storyboard(tb, now=dt.datetime(2026, 12, 2, 18, tzinfo=KST))
ck("까는 날(12/3) 표 쇼츠 → 곡 · 크기 · 날짜", bg and os.path.isfile(bg["path"]) and bg["db"] == B.DB and bg["date"] == "2026-12-03", bg)
ck("안 까는 날(12/2) → None", B.for_storyboard(dict(tb, date="2026-12-02"), now=dt.datetime(2026, 12, 1, 18, tzinfo=KST)) is None)
ck("12시간 먼저 렌더해도(전날 18:07) 공개일 날짜표를 따른다", bg and bg["date"] == "2026-12-03")
ck("출처 표기 없는 곡은 설명란 줄 없음 · 있으면 '🎵 Music:'", B.credit_line(bg) == ""
   and B.credit_line({"credit": "Song by A"}) == "🎵 Music: Song by A")

print("── 소리 섞기(motion_short.vo_track · 진짜 ffmpeg)")
wd = os.path.join(tmp, "wd")
os.makedirs(wd)
vo1, vo2 = os.path.join(tmp, "vo1.wav"), os.path.join(tmp, "vo2.wav")
tone(vo1, 3000, 1.5, 0.5)
tone(vo2, 3000, 1.5, 0.5)
scenes = [{"_vo": vo1, "start": 0.0}, {"_vo": vo2, "start": 2.0}]
total = 7.0
spec0 = {}
plain = M.vo_track(scenes, None, total, wd, spec0)
plain_copy = os.path.join(tmp, "plain.m4a")
shutil.copy(plain, plain_copy)
music = os.path.join(tmp, "music.wav")
tone(music, 200, 2.5, 0.5)          # 7초보다 짧다 → 되풀이돼야 끝까지 깔린다
spec1 = {"_bgm": {"path": music, "title": "T", "artist": "A", "date": "2026-12-03", "db": -16.0}}
mixed = M.vo_track(scenes, None, total, wd, spec1)
ck("배경음 없는 편은 그대로 · _bgm_applied=None", spec0.get("_bgm_applied") is None and abs(dur_of(plain_copy) - total) < 0.15)
ck("배경음 편: 길이 그대로 · _bgm_applied 에 곡 이름", abs(dur_of(mixed) - total) < 0.15
   and spec1["_bgm_applied"] == {"title": "T", "artist": "A", "date": "2026-12-03", "db": -16.0}, spec1.get("_bgm_applied"))
LOW = "lowpass=f=400,lowpass=f=400"    # 곡(200Hz)만 듣는다 — 목소리 대신 쓴 3kHz 는 걸러진다
gap_plain = mean_db(plain_copy, 4.5, 1.0, LOW)
gap_mix = mean_db(mixed, 4.5, 1.0, LOW)
ck("말 없는 구간에 곡이 들린다(없는 편은 조용)", gap_mix > -50 and gap_plain < -70, (gap_mix, gap_plain))
HIGH = "highpass=f=1500,highpass=f=1500"   # 목소리(3kHz)만 듣는다
v_plain, v_mix = mean_db(plain_copy, 0.5, 1.0, HIGH), mean_db(mixed, 0.5, 1.0, HIGH)
ck("★목소리 크기는 배경음이 있어도 그대로(±1dB · 모노→스테레오에서 −3dB 줄던 것 막음)", abs(v_plain - v_mix) <= 1.0,
   (v_plain, v_mix))
ck("곡은 목소리보다 한참 작다(곡 크기 -16dB)", mean_db(mixed, 0.5, 1.0, "highpass=f=1500") - gap_mix > 6,
   (mean_db(mixed, 0.5, 1.0, "highpass=f=1500"), gap_mix))
during = mean_db(mixed, 0.8, 0.8, LOW)
ck("말할 때는 곡을 더 줄인다(sidechaincompress · 3dB 넘게)", gap_mix - during > 3, (gap_mix, during))
ck("곡이 짧아도 끝까지 되풀이된다(6초 지점에도 곡)", mean_db(mixed, 5.5, 0.4, LOW) > -50)
ck("끝 1.5초는 줄어든다(afade out)", mean_db(mixed, 6.6, 0.35, LOW) < gap_mix - 3)
spec2 = {"_bgm": {"path": os.path.join(tmp, "없는곡.mp3"), "title": "X", "db": -16}}
M.vo_track(scenes, None, total, wd, spec2)
ck("곡 파일이 없으면 목소리만(멈추지 않는다)", spec2["_bgm_applied"] is None)
junk = os.path.join(tmp, "junk.mp3")
# 깨진 곡은 늘 같은 바이트로(예전엔 os.urandom 이라 돌 때마다 달랐다)
open(junk, "wb").write(b"not an mp3 -- broken track for test " * 120)
spec3 = {"_bgm": {"path": junk, "title": "깨진 곡", "db": -16}}
out3 = M.vo_track(scenes, None, total, wd, spec3)
ck("곡 파일이 깨져 있어도 목소리만으로 다시 만든다(쇼츠는 나간다)", spec3["_bgm_applied"] is None
   and abs(dur_of(out3) - total) < 0.15)
# ★2026-12-06 섞기가 끝나지 않는 일(Actions ubuntu-26.04 · ffmpeg 8 에서 이 테스트의 목소리만 섞기가 가끔 안 끝나
#   11/30~12/5 실행기가 통째로 죽었다 · apad=whole_dur 로 바꾸니 가끔 3.8초에서 끝났다) → apad 를 쓰지 않는다:
#   길이 total 무음 바탕(anullsrc)에 목소리를 얹어 바탕 길이에서 끝(amix duration=first) · 입력 대기 없음(-nostdin)
#   · 시간 제한(MIX_TIMEOUT). ffmpeg 를 진짜로 멈추게 만들기는 판마다 달라서, 멈춘 프로그램(잠만 자는 파이썬)을 대신 돌린다.
_real_sh = M.sh
_calls = []


def _hang_sh(cmd, **kw):
    _calls.append(("-stream_loop" in cmd, kw.get("timeout")))
    if "-stream_loop" in cmd or (_hang_sh.plain and len(_calls) == 1):
        return _real_sh([sys.executable, "-c", "import time; time.sleep(60)"], **kw)
    return _real_sh(cmd, **kw)


_old_to = M.MIX_TIMEOUT
M.sh, M.MIX_TIMEOUT, _hang_sh.plain = _hang_sh, 2, False
_t0 = dt.datetime.now()
spec4 = {"_bgm": {"path": music, "title": "멈추는 곡", "db": -16}}
out4 = M.vo_track(scenes, None, total, wd, spec4)
_took = (dt.datetime.now() - _t0).total_seconds()
ck("배경음 섞기가 멈추면 시간 제한(MIX_TIMEOUT) 뒤 목소리만으로(실행기가 죽지 않게)", spec4["_bgm_applied"] is None
   and abs(dur_of(out4) - total) < 0.15 and _took < 30 and _calls[0] == (True, 2), (_took, _calls))
_calls.clear()
_hang_sh.plain = True
_t0 = dt.datetime.now()
out5 = M.vo_track(scenes, None, total, wd, {})
_took = (dt.datetime.now() - _t0).total_seconds()
M.sh, M.MIX_TIMEOUT = _real_sh, _old_to
ck("목소리만 섞기가 멈추면 한 번 더 해서 만든다(두 번째는 끝난다)", abs(dur_of(out5) - total) < 0.15 and len(_calls) == 2
   and _took < 30, (_took, _calls))
ck("시간 제한 기본값은 넉넉히(보통 몇 초 걸리는 섞기 · 60초 이상)", M.MIX_TIMEOUT >= 60)
_src = open(os.path.join(HERE, "motion_short.py"), encoding="utf-8").read()
_vt = _src[_src.index("def vo_track("):_src.index("def build_motion(")]
_code = "\n".join(ln for ln in _vt.splitlines() if not ln.lstrip().startswith("#"))
ck("vo_track: 무음 바탕(anullsrc · 길이 total)에서 끝난다(apad 안 씀 · ffmpeg 8) · 두 번 다 -nostdin · 시간 제한",
   "apad" not in _code and _code.count("anullsrc=r=48000:cl=mono:d={total:.2f}") == 1
   and "normalize=0:duration=first" in _code and _code.count("voices") >= 3
   and _code.count('"-nostdin"') == 2 and _code.count("timeout=MIX_TIMEOUT") >= 2)
g = B.graph(3, 20.0, -16)
ck("graph: 곡 입력 [3:a] · 말할 때 줄이기 · 끝 18.5초부터 줄이기 · [a] 로 낸다",
   g.startswith("[3:a]") and "sidechaincompress" in g and "afade=t=out:st=18.50" in g and g.endswith("[a]"), g)
ck("graph: 마지막 섞기는 목소리 길이에서 끝(duration=first · 곡 되풀이에 기대지 않는다)",
   g.endswith("[vo][bd]amix=inputs=2:normalize=0:duration=first[a]"), g)

print("── 파이프라인 연결(run_pipeline.process — 렌더·업로드는 가짜로)")
import run_pipeline as R  # noqa: E402
got = {}


def fake_build(spec, out_mp4, wd_, quality="standard"):
    got["spec"] = spec
    spec["_outro_applied"] = dict(spec["_outro"], dur=2.4) if spec.get("_outro") else None
    spec["_bgm_applied"] = ({k: spec["_bgm"].get(k) for k in ("title", "artist", "date", "db")}
                            if spec.get("_bgm") else None)
    return out_mp4


def fake_upload(video, meta, retries=2):
    got["meta"] = meta
    return "VIDEO_ID"


R.motion_short.build_motion = fake_build
R.upload_with_retry = fake_upload
R.has_credentials = lambda: True
R.add_weekly_link = lambda meta, topic: None
R.add_playlist = lambda *a, **kw: None
_bgm_for, _outro_for = B.for_storyboard, O.for_storyboard
# 시계를 대본 전날 저녁(12시간 먼저 렌더)으로 고정 — 실제 시계로 돌리면 12/3 이 지나 테스트가 깨진다
B.for_storyboard = lambda sb, spec=None, now=None: _bgm_for(
    sb, spec, now or dt.datetime.fromisoformat(sb["date"] + "T18:07:00").replace(tzinfo=KST) - dt.timedelta(days=1))
O.for_storyboard = lambda sb, spec=None, now=None: _outro_for(
    sb, spec, now or dt.datetime.fromisoformat(sb["date"] + "T18:07:00").replace(tzinfo=KST) - dt.timedelta(days=1))
with tempfile.TemporaryDirectory() as t2:
    led_path = os.path.join(t2, "ledger.json")
    for d in (D(2026, 12, 3), D(2026, 12, 2)):
        sb = theme_card.storyboard(d)
        p = os.path.join(t2, f"{d}_{sb['topic']}_storyboard.json")
        json.dump(sb, open(p, "w", encoding="utf-8"), ensure_ascii=False)
        args = SimpleNamespace(include_paused=False, spec=None, quality="draft", no_upload=False, dry_run_upload=False,
                               force_private=True, no_social=True, ai_lenient=False, ledger_path=led_path)
        got.clear()
        led = {}
        res = R.process(p, args, led)
        key = f"{d}_{sb['topic']}"
        if d == D(2026, 12, 3):
            ck("까는 날(12/3 띠 테마 표): 렌더에 곡 · ledger bgm=곡 이름 · 설명란 손대지 않음(출처 표기 없는 곡)",
               got.get("spec", {}).get("_bgm", {}).get("title") in ("Calm A", "Calm B")
               and led.get(key, {}).get("bgm") in ("Calm A", "Calm B") and "🎵" not in got["meta"]["description"],
               (res, led.get(key)))
        else:
            ck("안 까는 날(12/2 나이 표): 곡 없음 · ledger bgm=False", "_bgm" not in got.get("spec", {})
               and led.get(key, {}).get("bgm") is False, (res, led.get(key)))
B.for_storyboard, O.for_storyboard = _bgm_for, _outro_for
rp = open(os.path.join(HERE, "run_pipeline.py"), encoding="utf-8").read()
proc = rp[rp.index("def process("):]
ck("run_pipeline: 끝인사 다음 · 렌더 전에 배경음", proc.index("outro.for_storyboard(sb, spec)")
   < proc.index("shorts_bgm.for_storyboard(sb, spec)") < proc.index("motion_short.build_motion("))
ck("배경음 때문에 쇼츠가 멈추지 않는다(예외는 경고만)", "배경음 건너뜀" in proc)

print("── 채널 맥박(게시일로 까는 날 / 안 까는 날)")
import pulse as PU  # noqa: E402
ck("맥박 ARMS 에 'bgm' → shorts_bgm", PU.ARMS.get("bgm") == "shorts_bgm")
m = PU._pipeline_mod("shorts_bgm")
ck("맥박이 파일 경로로 불러도 arm() 이 돈다(옆 모듈 outro 를 찾는다)", m.arm(D(2026, 12, 3)) == "on" and m.arm(D(2026, 12, 2)) == "off")

print("── 곡 잠그기(tools/bgm_pack.py)")
pk = tempfile.mkdtemp(prefix="bgm_pack_")
P.ASSETS, P.PLAIN, P.TRACKS = os.path.join(pk, "bgm"), os.path.join(pk, "bgm", "_plain"), os.path.join(pk, "bgm", "tracks.json")
keyf = os.path.join(pk, "key", "k.txt")
P.main(["keygen", "--out", keyf])
ck("열쇠를 레포 밖에 만든다 · 이미 있으면 덮어쓰지 않는다", os.path.getsize(keyf) >= 40)
try:
    P.main(["keygen", "--out", keyf])
    ck("…두 번째 keygen 은 멈춘다", False)
except SystemExit:
    ck("…두 번째 keygen 은 멈춘다", True)
try:
    P.main(["keygen", "--out", os.path.join(ROOT, "k.txt")])
    ck("레포 안에는 열쇠를 만들지 않는다", False)
except SystemExit:
    ck("레포 안에는 열쇠를 만들지 않는다", not os.path.exists(os.path.join(ROOT, "k.txt")))
src = os.path.join(pk, "song.wav")
tone(src, 440, 6.0)
os.environ["SHORTS_BGM_KEY"] = open(keyf).read().strip()
P.main(["add", src, "--title", "Quiet Morning", "--artist", "Someone", "--sec", "5"])
enc = os.path.join(P.ASSETS, "quiet-morning.mp3.enc")
plain_p = os.path.join(P.PLAIN, "quiet-morning.mp3")
before = open(plain_p, "rb").read()
ck("잠긴 파일 · 곡 목록에 이름 · 앞 5초로 자른다", os.path.isfile(enc) and open(enc, "rb").read(8) == b"Salted__"
   and json.load(open(P.TRACKS, encoding="utf-8"))["tracks"][0]["title"] == "Quiet Morning"
   and abs(dur_of(plain_p) - 5.0) < 0.2)
os.remove(plain_p)
P.main(["unpack"])
ck("unpack 으로 풀면 같은 파일", open(plain_p, "rb").read() == before)
os.environ["SHORTS_BGM_KEY"] = "wrong-key"
os.remove(plain_p)
try:
    P.main(["unpack"])
    ck("열쇠가 틀리면 실패(워크플로는 경고만 하고 배경음 없이 간다)", False)
except subprocess.CalledProcessError:
    ck("열쇠가 틀리면 실패(워크플로는 경고만 하고 배경음 없이 간다)", True)
ck("…반쯤 풀린 파일이 남지 않는다(렌더가 깨진 곡을 집지 않게)", not os.path.exists(plain_p)
   and not os.path.exists(plain_p + ".part"))
os.environ.pop("SHORTS_BGM_KEY")

print("── 공개 레포 가드")
real = os.path.join(HERE, "assets", "bgm")
listed = subprocess.run(["git", "ls-files", "pipeline/assets/bgm"], cwd=ROOT, capture_output=True, text=True).stdout.split()
ck("레포에 올라간 배경음 파일은 잠긴 *.enc 와 tracks.json 뿐(풀린 곡 X)",
   all(x.endswith(".enc") or x.endswith("tracks.json") for x in listed), listed)
ck(".gitignore 가 풀린 곡 폴더(_plain)를 막는다", "pipeline/assets/bgm/_plain/" in open(os.path.join(ROOT, ".gitignore"), encoding="utf-8").read())
wf = open(os.path.join(ROOT, ".github", "workflows", "shorts.yml"), encoding="utf-8").read()
ck("shorts.yml: 렌더 전에 곡 풀기(열쇠 없으면 건너뜀 · 실패는 경고만) · SHORTS_BGM 스위치",
   wf.index("tools/bgm_pack.py unpack") < wf.index("python run_pipeline.py") and "secrets.SHORTS_BGM_KEY" in wf
   and "|| echo \"::warning" in wf and "vars.SHORTS_BGM ||" in wf)
if os.path.isfile(os.path.join(real, "tracks.json")):
    meta = json.load(open(os.path.join(real, "tracks.json"), encoding="utf-8"))["tracks"]
    ck("tracks.json 의 곡마다 잠긴 파일이 있다 · 출처: 유튜브 오디오 보관함",
       all(os.path.isfile(os.path.join(real, t["file"])) and t.get("source") == "YouTube 오디오 보관함" for t in meta), meta)

shutil.rmtree(tmp, ignore_errors=True)
shutil.rmtree(pk, ignore_errors=True)
print()
if FAIL:
    print(f"❌ 실패 {len(FAIL)}개: {FAIL}")
    sys.exit(1)
print("✅ 전부 통과")
