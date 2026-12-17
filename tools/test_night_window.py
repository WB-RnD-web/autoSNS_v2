"""밤 근무 창(tools/night_window.py) 오프라인 검사 — ★2026-12-17 사용자 "00~08시쯤에 몰아서 만들고... 게시를 순차적으로".

    python tools/test_night_window.py
"""
from __future__ import annotations

import datetime as dt
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
os.environ.pop("NIGHT_ONLY", None)
import night_window as N  # noqa: E402
import wb_trigger as T  # noqa: E402

fails = 0


def ck(name: str, ok: bool, extra: str = ""):
    global fails
    print(("✅ " if ok else "❌ ") + name + (f" — {extra}" if extra and not ok else ""))
    fails += 0 if ok else 1


def read(p: str) -> str:
    with open(os.path.join(ROOT, p), encoding="utf-8") as f:
        return f.read()


K = N.KST
at = lambda d, h, m=0: dt.datetime(2026, 12, d, h, m, tzinfo=K)  # noqa: E731

# ── 밤/낮 ──
ck("밤 = 00:00~07:59 KST", N.is_night(at(18, 0, 0)) and N.is_night(at(18, 7, 59)) and not N.is_night(at(18, 8, 0))
   and not N.is_night(at(17, 23, 59)) and not N.is_night(at(18, 15)))
ck("UTC 로 받아도 KST 로 본다(15:30 UTC = 00:30 KST → 밤)",
   N.is_night(dt.datetime(2026, 12, 17, 15, 30, tzinfo=dt.timezone.utc)))
ck("쇼츠: 밤 32시간 · 낮 8시간", N.shorts_hours(at(18, 2)) == ("night", 32) and N.shorts_hours(at(18, 14)) == ("day", 8))
ck("라디오: 밤엔 만든다 · 낮엔 17시 전까지만 그물 · 저녁엔 안 만든다(내일 밤에)",
   N.radio_go(at(18, 3)) and N.radio_go(at(18, 9)) and N.radio_go(at(18, 16, 59))
   and not N.radio_go(at(18, 17)) and not N.radio_go(at(18, 22)))
ck("롱폼: 밤엔 쓴다 · 낮엔 공개 14시간 안 남은 편만 · 쓸 편이 없으면(빈 값) 안 쓴다",
   N.lf27_go("80", at(18, 1)) and N.lf27_go("12", at(18, 9)) and N.lf27_go(14, at(18, 9))
   and not N.lf27_go("30", at(18, 9)) and not N.lf27_go("", at(18, 9)) and not N.lf27_go(None, at(18, 9)))
os.environ["NIGHT_ONLY"] = "0"
try:
    off = N.is_night(at(18, 15)) and N.shorts_hours(at(18, 15)) == ("night", 32) and N.lf27_go("80", at(18, 15))
finally:
    os.environ.pop("NIGHT_ONLY", None)
ck("끄기 NIGHT_ONLY=0 → 언제 깨도 밤처럼(예전처럼 바로 만든다)", off)

# ── 쇼츠: 밤 한 번이면 충분한가 ──
cover = True
for day in (17, 18, 19):
    for h in range(N.NIGHT_FROM, N.NIGHT_TO):
        for m in (0, 23, 59):
            now = at(day, h, m)
            got = set(T.upcoming(now, N.SHORTS_NIGHT_H))
            need = {(w, T.slot_dt(w, now.date())) for w in T.SPECS if T.slot_dt(w, now.date()) > now}
            need |= {(w, T.slot_dt(w, now.date() + dt.timedelta(days=1))) for w in ("fortune", "name_year")}
            cover &= need <= {(w, s) for w, s in got}
ck("밤 언제 깨든 한 번이면 오늘 남은 편 전부 + 내일 06:00·07:40 편까지 만든다", cover)
ck("…지난 편은 안 만든다(밤에 '오늘 운세'가 바로 공개되면 안 된다 — 06:30 에 깨면 오늘 06:00 X)",
   ("fortune", at(18, 6)) not in T.upcoming(at(18, 6, 30), N.SHORTS_NIGHT_H))
# 낮 그물: 밤 예약이 하루 통째로 안 와도, 두 시간마다 깨는 낮 실행이 8시간 앞을 채워 빠지는 편이 없다
night_last = at(17, 0, 5)                                    # 17일 밤 근무는 00:05 한 번만 · 18일 밤은 아예 안 옴
made = {(w, s) for w, s in T.upcoming(night_last, N.SHORTS_NIGHT_H)}
t = at(17, 8, 23)
while t < at(19, 0):
    if not N.is_night(t):
        made |= set(T.upcoming(t, N.SHORTS_DAY_H))
    t += dt.timedelta(hours=2)
want = {(w, T.slot_dt(w, dt.date(2026, 12, 18))) for w in T.SPECS}
ck("낮 그물: 18일 밤 예약이 하나도 안 와도 18일 편이 빠지지 않는다(낮 실행이 8시간 앞을 채운다)", want <= made,
   str(sorted(want - made)))

# ── 워크플로 ──
wr = read(".github/workflows/wb-radio.yml")
ck("라디오: 세 시간마다 깬다(17:07 한 번 → 늦게 와서 낮에 돌던 것)", re.findall(r'- cron: "([^"]+)"', wr) == ["37 */3 * * *"])
ck("라디오: 밤 근무 창을 먼저 보고 → ledger 복원 → 오늘 편이 있으면 대본(API)을 쓰기 전에 끝낸다",
   wr.index("tools/night_window.py radio") < wr.index("ledger 복원") < wr.index("id: done")
   < wr.index("tools/radio_api.py write") and "steps.done.outputs.make == '1'" in wr)
_steps = re.split(r"\n      - ", wr[wr.index("id: done"):])[1:]
ck("라디오: ledger 확인 뒤 모든 단계가 make=1 일 때만(건너뛸 땐 API·Spark·업로드·캐시 저장 없음)",
   all("steps.done.outputs.make == '1'" in st for st in _steps), str([st.splitlines()[0] for st in _steps
                                                                      if "steps.done.outputs.make == '1'" not in st]))
ck("라디오: 손으로 돌리면 늘 만든다 · 끄기 WB_NIGHT_ONLY", '"$EVENT" != "schedule"' in wr and "vars.WB_NIGHT_ONLY" in wr)
ck("라디오: 날짜 D 는 처음 단계에서 한 번만 정한다", wr.count('echo "D=$D" >> "$GITHUB_ENV"') == 1
   and wr.index('echo "D=$D"') < wr.index("id: done"))

print("✅ 전부 통과" if not fails else f"❌ 실패 {fails}개")
sys.exit(1 if fails else 0)
