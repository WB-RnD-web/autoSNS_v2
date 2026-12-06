#!/usr/bin/env python3
"""목소리 받아쓰기 대조(vo_check) · Spark 받아쓰기 클라이언트(wbspark.stt) · 렌더 연결(motion_short.synth_vo).
Spark 에는 실제로 보내지 않는다(가짜 응답)."""
from __future__ import annotations

import io
import os
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
os.environ.pop("VO_STT_CHECK", None)
os.environ.pop("VO_STT_BUDGET", None)
import vo_check as V      # noqa: E402
import wbspark as W       # noqa: E402
import motion_short as M  # noqa: E402

FAIL = []


def ck(name, cond, detail=""):
    print(("  ✅ " if cond else "  ❌ ") + name + ("" if cond else f"  {str(detail)[:300]}"))
    if not cond:
        FAIL.append(name)


print("── 맞춰 볼 낱말(숫자+단위 · 띠 이름 · 나온 순서대로)")
s1 = "12월 8일 병진일, 일 잘 풀리는 띠 순위입니다. 1위 닭띠, 2위 원숭이띠, 3위 쥐띠."
ck("순위·날짜·띠만 뽑는다(병진일·순위입니다 같은 말은 안 본다)",
   V.tokens(s1) == ["12월", "8일", "1위", "닭띠", "2위", "원숭이띠", "3위", "쥐띠"], V.tokens(s1))
ck("생년(두 자리·네 자리) · 해", V.tokens("45년생부터 96년생, 1966년생 · 2027년") == ["45년생", "96년생", "1966년생", "2027년"])
ck("호랑이띠 = 범띠 · 띠 앞 띄어쓰기", V.tokens("호랑이 띠") == ["범띠"] and V.tokens("닭 띠") == ["닭띠"])
ck("볼 낱말이 없는 줄(끝인사 등)은 빈 목록", V.tokens("띠 남기시면 덕담 드려요.") == [])

print("── 대조")
ck("같으면 빠진 것 없음(쉼표·마침표·띄어쓰기 차이는 괜찮다)",
   V.missing(s1, "12월 8일 병진일 일 잘 풀리는 띠 순위입니다 1위 닭띠 2위 원숭이띠 3위 쥐띠") == [])
ck("9/27 오독('1위' → '2비')을 잡는다", V.missing("1위 닭띠, 2위 원숭이띠", "2비 닭띠 2위 원숭이띠") != [])
ck("순서가 바뀌어도 잡는다(1위·2위 띠가 뒤바뀜)", V.missing("1위 닭띠, 2위 원숭이띠", "1위 원숭이띠, 2위 닭띠") != [])
ck("생년 숫자가 틀리면 잡는다", V.missing("45년생", "54년생") == ["45년생"])
ck("받아쓰기가 한글 숫자로 내도 맞게 본다(칠십 살 · 일위 · 천구백육십육년생 · 십이위)",
   V.missing("70살", "칠십 살") == [] and V.missing("1위 닭띠", "일위 닭띠") == []
   and V.missing("1966년생", "천구백육십육년생") == [] and V.missing("12위 개띠", "십이위 개띠") == [])
ck("…낱말 속 글자는 숫자로 읽지 않는다(검사일 ≠ 4일)", V.missing("4일", "검사일") == ["4일"])
ck("받아쓰기에 더 있는 말은 괜찮다", V.missing("1위 닭띠", "자 오늘 1위는 바로 닭띠입니다 축하드려요") == [])
ck("★날짜 뒤 요일('11일 일요일' · '7일 월요일')을 한글 숫자로 잘못 바꾸지 않는다(12/6 시험 렌더에서 맞는 목소리를 틀렸다고 봄)",
   V.missing("10월 11일 일요일 아침, 띠별로 드리는 한마디예요.", "10월 11일 일요일 아침 띠별로 드리는 한마디예요.") == []
   and V.missing("12월 7일 월요일", "12월 7일 월요일") == [] and V._arabic("11일 일요일") == "11일 일요일")

print("── 실제 대본으로(표 만드는 코드가 낸 내레이션 · 받아쓰기가 대본 그대로 들었을 때 다르다고 하면 안 된다)")
import datetime as _dt      # noqa: E402
import re as _re            # noqa: E402
import fortune_card, theme_card, pulli_card, newyear_series, newyear_card, tier_card, gunghap_card  # noqa: E402,E401
import blessing_card, age_card, name_card  # noqa: E402,E401
_B = [("fortune", fortune_card.make_storyboard), ("theme", theme_card.storyboard), ("pulli", pulli_card.storyboard),
      ("newyear_series", newyear_series.storyboard), ("newyear_card", newyear_card.storyboard), ("tier", tier_card.storyboard),
      ("gunghap", gunghap_card.storyboard), ("blessing", blessing_card.storyboard),
      ("age", lambda d: age_card.storyboard(d, "fortune_age"))] + [
     (f"name:{sl}", lambda d, sl=sl: name_card.storyboard(d, sl)) for sl in name_card.ROTATION]
_n, _bad = 0, []
for _name, _fn in _B:
    for _k in range(28):
        _d = _dt.date(2026, 12, 7) + _dt.timedelta(days=_k)
        try:
            _sb = _fn(_d)
        except Exception:  # noqa: BLE001 — 그날 편이 없는 꼴
            continue
        for _sc in _sb.get("scenes", []):
            _t = _sc.get("narration") or ""
            if not V.tokens(_t):
                continue
            _n += 1
            for _h in (_t, _re.sub(r"[,.!?·]", "", _t), _t.replace(" ", "")):
                if V.missing(_t, _h):
                    _bad.append((_name, str(_d), _t[:60]))
                    break
ck(f"4주 × 표 꼴 전부의 내레이션 {_n}줄: 대본 그대로(쉼표·띄어쓰기 없어도) 들리면 다 맞음", _n > 300 and not _bad, _bad[:3])

print("── Spark 받아쓰기 클라이언트(wbspark.stt — 가짜 응답)")


class _R:
    def __init__(self, code=200, js=None, text=""):
        self.status_code, self._js, self.text = code, js or {}, text

    def json(self):
        return self._js


class _FakeReq:
    def __init__(self, status_seq, submit=None):
        self.posts, self.gets, self.status_seq, self.submit = [], [], list(status_seq), submit

    def post(self, url, files=None, data=None, headers=None, timeout=None, json=None):
        name, fh, mime = files["file"]
        self.posts.append({"url": url, "data": dict(data or {}), "name": name, "mime": mime, "bytes": fh.read(4)})
        return self.submit or _R(200, {"job_id": "j1"})

    def get(self, url, headers=None, timeout=None):
        self.gets.append(url)
        return _R(200, self.status_seq.pop(0) if len(self.status_seq) > 1 else self.status_seq[0])


tmp = tempfile.mkdtemp()
wav = os.path.join(tmp, "a.wav")
open(wav, "wb").write(b"RIFF....WAVE")
_real_req, _real_sleep = W._requests, W.time.sleep
W.time.sleep = lambda s: None
fr = _FakeReq([{"status": "queued"}, {"status": "running"}, {"status": "done", "text": "1위 닭띠", "elapsed": 1.9}])
W._requests = lambda: fr
os.environ["WBSPARK_BASE"] = "https://spark.example/wbSpark"
r = W.stt(wav)
ck("POST {BASE}/jobs/stt · multipart file=wav · mode=off · lang=ko · initial_prompt 안 보냄 → 끝나면 text·elapsed",
   r == {"text": "1위 닭띠", "elapsed": 1.9} and fr.posts[0]["url"] == "https://spark.example/wbSpark/jobs/stt"
   and fr.posts[0]["data"] == {"mode": "off", "lang": "ko"} and fr.posts[0]["mime"] == "audio/wav" and fr.posts[0]["bytes"] == b"RIFF"
   and fr.gets[-1] == "https://spark.example/wbSpark/jobs/j1", (r, fr.posts, fr.gets))
W._requests = lambda: _FakeReq([{"status": "failed", "error": "x"}])
ck("실패면 None(경고만)", W.stt(wav) is None)
W._requests = lambda: _FakeReq([{"status": "queued"}])
ck("시간 초과면 None", W.stt(wav, timeout_sec=0.01) is None)
W._requests = lambda: _FakeReq([], submit=_R(503, {}, "busy"))
ck("제출이 막히면(Spark 재기동 중 등) None", W.stt(wav) is None)


class _Boom:
    def post(self, *a, **k):
        raise ConnectionError("refused")


W._requests = lambda: _Boom()
ck("접속이 안 되면 예외 대신 None", W.stt(wav) is None)
W._requests, W.time.sleep = _real_req, _real_sleep

print("── 렌더 연결(synth_vo — 가짜 Spark 목소리·받아쓰기)")
heard = []          # 받아쓰기가 차례로 돌려줄 글(None = 받아쓰기 실패)
made = []           # Spark 로 만든 파일


def fake_tts(text, out, voice, **kw):
    made.append(out)
    open(out, "wb").write(b"RIFF")
    return True


def fake_stt(path, mode="off", initial_prompt=None, timeout_sec=45, lang="ko", poll_sec=1.0):
    h = heard.pop(0)
    return None if h is None else {"text": h, "elapsed": 0.1}


edge_calls = []


def fake_sh(cmd, **kw):
    edge_calls.append(cmd)
    open(cmd[cmd.index("--write-media") + 1], "wb").write(b"ID3")


_tts, _stt, _sh, _be = W.tts, W.stt, M.sh, M.VO_BACKEND
W.tts, W.stt, M.sh, M.VO_BACKEND = fake_tts, fake_stt, fake_sh, "wbspark"
line = "12월 8일, 1위 닭띠, 2위 원숭이띠."


def run(h, mode="fix", text=line):
    heard[:] = h
    made.clear()
    edge_calls.clear()
    V.MODE = mode
    V.reset()
    out = M.synth_vo(text, os.path.join(tmp, f"vo_{len(os.listdir(tmp))}"), preset="F1")
    return out, V.summary()


out, sm = run(["12월 8일 1위 닭띠 2위 원숭이띠"])
ck("맞으면 Spark 목소리 그대로 · 맞음 1/1", out.endswith(".wav") and "_redo" not in out and not edge_calls
   and sm["ok"] == 1 and sm["checked"] == 1, (out, sm))
out, sm = run(["12월 8일 2비 닭띠 2위 원숭이띠", "12월 8일 1위 닭띠 2위 원숭이띠"])
ck("다르면 Spark 로 한 번 더 → 맞으면 그것을 쓴다", out.endswith("_redo.wav") and len(made) == 2 and not edge_calls
   and sm["redo"] == 1 and sm["edge"] == 0, (out, sm))
out, sm = run(["2비 닭띠", "2비 닭띠"])
ck("두 번 다 다르면 이 장면만 edge 목소리(숫자를 바르게 읽는다)", out.endswith(".mp3") and len(edge_calls) == 1
   and sm["edge"] == 1, (out, sm))
out, sm = run([None])
ck("받아쓰기가 안 되면(Spark 재기동·시간 초과) 대조 없이 Spark 목소리 그대로 · 건너뜀 1", out.endswith(".wav")
   and not edge_calls and sm["skipped"] == 1 and sm["checked"] == 0, (out, sm))
out, sm = run(["2비 닭띠", None])
ck("다시 만든 것을 받아쓰지 못하면 다시 만든 것을 쓴다(edge 로 바꾸지 않는다)", out.endswith("_redo.wav") and not edge_calls, (out, sm))
out, sm = run(["2비 닭띠"], mode="warn")
ck("VO_STT_CHECK=warn 이면 경고만 · 목소리 그대로", out.endswith(".wav") and "_redo" not in out and len(made) == 1
   and sm["warn"] == 1, (out, sm))
out, sm = run([], mode="0")
ck("VO_STT_CHECK=0 이면 받아쓰지 않는다", out.endswith(".wav") and sm is None, sm)
out, sm = run([], text="띠 남기시면 덕담 드려요.")
ck("볼 낱말이 없는 줄은 받아쓰지 않는다(시간 아낌)", out.endswith(".wav") and sm is None, sm)
V.MODE = "fix"
V.reset()
V._spent = V.BUDGET_S
heard[:] = ["x"]
out = M.synth_vo(line, os.path.join(tmp, "vo_budget"), preset="F1")
ck("한 편 예산(VO_STT_BUDGET)을 다 쓰면 남은 장면은 건너뛴다", out.endswith(".wav") and heard == ["x"]
   and V.summary()["skipped"] == 1)
M.VO_BACKEND = "edge"
heard[:] = ["x"]
V.reset()
out = M.synth_vo(line, os.path.join(tmp, "vo_edge"), preset="F1")
ck("edge 목소리(VO_BACKEND=edge)는 받아쓰지 않는다", out.endswith(".mp3") and heard == ["x"] and V.summary() is None)
W.tts, W.stt, M.sh, M.VO_BACKEND = _tts, _stt, _sh, _be

print("── 연결 모양")
ms = open(os.path.join(HERE, "motion_short.py"), encoding="utf-8").read()
bm = ms[ms.index("def build_motion("):]
ck("build_motion: 목소리 만들기 전에 reset · 끝나면 spec['_vo_check']",
   bm.index("vo_check.reset()") < bm.index("synth_vo(") < bm.index('spec["_vo_check"] = vo_check.summary()'))
rp = open(os.path.join(HERE, "run_pipeline.py"), encoding="utf-8").read()
ck("run_pipeline: ledger 에 vo_check 를 남긴다", 'res["vo_check"] = spec["_vo_check"]' in rp
   and 'extra["vo_check"] = res["vo_check"]' in rp)
wf = open(os.path.join(HERE, "..", ".github", "workflows", "shorts.yml"), encoding="utf-8").read()
ck("shorts.yml: 스위치 VO_STT_CHECK(레포 변수 · 기본 fix)", "VO_STT_CHECK: ${{ vars.VO_STT_CHECK || 'fix' }}" in wf)
ck("기본은 fix · 한 편 예산 120초", V.MODE == "fix" and V.BUDGET_S == 120)

print()
if FAIL:
    print(f"❌ 실패 {len(FAIL)}건")
    sys.exit(1)
print("✅ 전부 통과")
