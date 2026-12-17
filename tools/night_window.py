"""★2026-12-17 밤 근무 창 — 영상 만드는 일(Spark 를 쓰는 일)을 밤 00~08시(KST)에 몰아서 한다.

사용자(12/17): "영상 제작하는 시간대를 한쪽으로 몰수는 없나?? 00~08시쯤에 몰아서 만들고... 게시를 순차적으로 한다던지"

왜 cron 시각만 바꿔서는 안 되나:
  GitHub 예약이 10~20시간씩 늦게 온다(12/14~12/17 실측 — 쇼츠 트리거 5~19시간, 라디오 10~20시간, 롱폼 대본 11~15시간).
  그래서 지금은 하루 종일 아무 때나 만들어졌다. cron 을 00시에 걸어도 오후에 도착한다.
그래서 이렇게 한다:
  - 예약을 하루 내내 2~3시간마다 깨운다. 늦게 와도 그중 몇 개는 밤에 떨어진다.
  - 깨어난 때가 밤(00:00~07:59 KST)이면 → 앞으로 만들 것을 넉넉히 다 만든다.
  - 낮이면 → 급한 것만(곧 공개되는데 아직 안 만든 것). 밤 예약이 하나도 안 온 날을 받치는 그물이다.
  - 공개는 예전처럼 예약 공개다(정한 시각에 하나씩 나간다).

    python tools/night_window.py mode              # night | day
    python tools/night_window.py shorts            # "night 32" | "day 8" — 쇼츠 하루치 채우기 창(시간)
    python tools/night_window.py radio             # go | skip — 오늘 20시 밤 편을 지금 만들어도 되나
    python tools/night_window.py lf27 HOURS_LEFT   # go | skip — 다음 롱폼(공개까지 HOURS_LEFT 시간)을 지금 써도 되나

끄기: 환경 변수 NIGHT_ONLY=0 이면 언제 깨도 밤처럼 바로 만든다(예전처럼). 워크플로는 레포 변수 WB_NIGHT_ONLY 를 넘긴다.
"""
from __future__ import annotations

import datetime as dt
import os
import sys

KST = dt.timezone(dt.timedelta(hours=9))

NIGHT_FROM = 0          # 이 시각(KST)부터
NIGHT_TO = 8            # 이 시각 전까지가 밤 근무
SHORTS_NIGHT_H = 32     # 밤: 32시간 안에 공개될 편 — 밤 한 번이 오늘 낮 편과 내일 아침 편(06:00·07:40)까지 다 만든다
SHORTS_DAY_H = 8        # 낮: 8시간 안에 공개될 편 중 아직 안 만든 것만
RADIO_DAY_UNTIL = 17    # 낮에 밤 편을 만들어도 되는 마지막 시각(렌더 약 1시간 · 20:00 공개 전에 끝나게)
LF27_DAY_H = 14         # 낮: 공개까지 14시간 안 남은 롱폼만(그날 밤 근무를 놓친 편)


def night_only() -> bool:
    return os.environ.get("NIGHT_ONLY", "1").strip() != "0"


def is_night(now: dt.datetime | None = None) -> bool:
    if not night_only():
        return True
    h = (now or dt.datetime.now(KST)).astimezone(KST).hour
    return NIGHT_FROM <= h < NIGHT_TO


def shorts_hours(now: dt.datetime | None = None) -> tuple[str, int]:
    """쇼츠 하루치 채우기: (night|day, 몇 시간 안에 공개될 편까지 만들까)."""
    return ("night", SHORTS_NIGHT_H) if is_night(now) else ("day", SHORTS_DAY_H)


def radio_go(now: dt.datetime | None = None) -> bool:
    """오늘 20시 밤 편을 지금 만들어도 되나. 낮에는 그물로만 — 이미 만들었으면 워크플로가 ledger 를 보고 건너뛴다."""
    now = (now or dt.datetime.now(KST)).astimezone(KST)
    return is_night(now) or now.hour < RADIO_DAY_UNTIL


def lf27_go(hours_left: str | int | None, now: dt.datetime | None = None) -> bool:
    """다음 롱폼 대본을 지금 써도 되나. 밤이면 늘 그렇다(쓸 편이 없으면 대본 스크립트가 알아서 끝낸다).
    낮이면 공개까지 LF27_DAY_H 시간 안 남은 편만."""
    if is_night(now):
        return True
    try:
        h = int(str(hours_left).strip())
    except (TypeError, ValueError):
        return False                       # 쓸 편이 없다(EPISODE=NONE)
    return h <= LF27_DAY_H


def main(argv: list[str]) -> int:
    if not argv:
        print(__doc__)
        return 2
    cmd = argv[0]
    if cmd == "mode":
        print("night" if is_night() else "day")
    elif cmd == "shorts":
        mode, h = shorts_hours()
        print(f"{mode} {h}")
    elif cmd == "radio":
        print("go" if radio_go() else "skip")
    elif cmd == "lf27":
        print("go" if lf27_go(argv[1] if len(argv) > 1 else None) else "skip")
    else:
        print(f"모르는 명령: {cmd}", file=sys.stderr)
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
