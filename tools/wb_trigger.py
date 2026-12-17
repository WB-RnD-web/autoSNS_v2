"""왕별이 표 트리거 — 옛 '실행 스위치' 루틴 4개가 돌리던 bash 를 코드로 옮긴 것(.github/workflows/wb-triggers.yml).

    python tools/wb_trigger.py <which> --env <파일> [--date YYYY-MM-DD]

which: fortune · pulli · theme · name_year · name_am · name_surname · name_pm · wisdom · flow
스토리보드를 레포 안 경로(FILE)에 만들고, 워크플로가 읽을 BRANCH·FILE·MSG·WHO 를 --env 파일에 쓴다.
그날 차례가 아니면(띠별 테마 쉬는 날 · 내 것 찾기 하루 한 칸 순환) FILE 을 비워 둔다 = 건너뜀.
"내 것 찾기" 칸은 cron 이 어느 줄로 깨웠는지로 정한다(루틴은 시각으로 골랐다 — Actions 는 cron 이 늦게 돌 수 있어서).

★2026-11-18 미리 만들고 예약 공개:
  GitHub 예약이 6~10시간씩 늦게 돌아 표가 새벽(01~04시)에 올라갔다(11/17 말년 지혜 03:57 · 11/18 내 것 찾기 01:32).
  이제 cron 은 공개 시각(SLOT_KST)보다 LEAD_H 시간 먼저 깨운다. 어느 편인지는 '지금'이 아니라
  '깨운 cron 이 맡은 공개 시각'으로 정한다(target) — 늦게 돌아도 날짜가 하루 밀리지 않는다.
  스토리보드에 publish_at(그 편의 공개 시각, KST)을 적고, run_pipeline 이 그 시각이 아직 안 왔으면
  비공개 + 예약 공개로 올린다(이미 지났으면 바로 공개 — 예전과 같다).

★2026-12-03 하루치 채우기(catchup):
  12/1 예약이 21시간 늦게 오더니 12/2 몫(12/3 공개분) 예약은 통째로 안 왔다 → 12/3 표 쇼츠 0편.
  이제 깨어날 때마다 자기 편만 만들지 않고, 앞으로 CATCHUP_H 시간 안에 공개될 편을 전부 만든다
  (이미 원격에 있으면 워크플로가 건너뛴다). 하루에 예약이 한 번만 와도 그 뒤 하루치가 다 예약된다.
  공개 시각이 이미 지난 편은 채우지 않는다(밤에 '오늘의 운세'가 바로 공개되면 안 된다 — 그건 제 cron 몫).

    python tools/wb_trigger.py catchup --env-dir <폴더> [--hours 24]

★2026-12-17 밤 근무 창(tools/night_window.py): 예약 실행은 이제 편마다 깨지 않고 두 시간마다 'auto' 로 깬다.
  밤(00~08시 KST)이면 catchup --hours 32 · 낮이면 --hours 8(그물). target()·LEAD_H 는 손으로 편을 골라 돌릴 때만 쓴다.
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import shlex
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KST = dt.timezone(dt.timedelta(hours=9))

# which → (브랜치, 커밋 이름, 스크립트, 내 것 찾기 칸, 커밋 메시지) — 옛 루틴 프롬프트의 값 그대로
SPECS = {
    "fortune": ("routine/fortune", "fortune-routine", "pipeline/fortune_card.py", None, "chore: 오늘 스토리보드(코드) fortune {d}"),
    "pulli": ("routine/fortune_pulli", "pulli-trigger", "pipeline/pulli_card.py", None, "chore: 풀이형 표 {d}"),
    "theme": ("routine/fortune_theme", "theme-trigger", "pipeline/theme_card.py", None, "chore: 띠별 테마 순위 표 {d}"),
    "name_year": ("routine/fortune_name", "name-trigger", "pipeline/name_card.py", "year", "chore: 내 것 찾기 표 {d} {s}"),
    "name_am": ("routine/fortune_name", "name-trigger", "pipeline/name_card.py", "am", "chore: 내 것 찾기 표 {d} {s}"),
    "name_surname": ("routine/fortune_name", "name-trigger", "pipeline/name_card.py", "surname", "chore: 내 것 찾기 표 {d} {s}"),
    "name_pm": ("routine/fortune_name", "name-trigger", "pipeline/name_card.py", "pm", "chore: 내 것 찾기 표 {d} {s}"),
    # 2026-11-15 말년 지혜 표(11/17~11/30 2주 시험 · 17:40) — 운세 표에 더해 하루 한 편. 편이 없는 날은 make 가 안 쓴다 = 건너뜀
    "wisdom": ("routine/wisdom", "wisdom-trigger", "pipeline/wisdom_card.py", None, "chore: 말년 지혜 표 {d}"),
    # 2026-12-17 출생연도 3년 복 표(12/19~1/1 14편 · 10:40 — 12/16 에 멈춘 풀이형 자리). 편이 없는 날은 make 가 안 쓴다 = 건너뜀
    "flow": ("routine/fortune_flow", "flow-trigger", "pipeline/flow_card.py", None, "chore: 출생연도 3년 복 표 {d}"),
}


# 공개 시각(KST) — 예전 cron 시각 그대로. (12/17까지는 cron 이 이보다 LEAD_H 시간 먼저 깨웠다 · 지금은 밤 근무 창)
SLOT_KST = {"fortune": "06:00", "name_year": "07:40", "name_am": "09:40", "pulli": "10:40", "theme": "12:00",
            "name_surname": "13:40", "name_pm": "15:40", "wisdom": "17:40", "flow": "10:40"}
# ★2026-12-13 표 줄이기(사용자 "둘 다 해. 표 줄이기랑 기계 검사부터") — 이 날(공개일)부터 이 칸은 만들지 않는다.
#   풀이형(10:40): 11/16~12/11 첫 48시간 중앙값 1,863 — 매일 나가는 칸 중 가장 낮고, 가장 길고(24초), 명리 말·같은 날 순위 어긋남이 나온 칸.
#   말년 지혜(17:40, 특별한 날만): 1,242 — 가장 낮다. 시험(wisdom-trial)은 판정 없이 남아 있었다.
#   12/16 부터인 까닭: 배경음 A/B(shorts-bgm)가 12/15 까지 날짜로 켜고 끈다 — 그 안에서 편수를 바꾸지 않는다.
#   되살리기: 여기서 지우면 다음 깨우기부터 다시 만든다. 빈 10:40 자리는 '새 꼴' 시험(세 번 멈추며 만들기)에 쓴다.
STOP_FROM = {"pulli": dt.date(2026, 12, 16), "wisdom": dt.date(2026, 12, 16)}

LEAD_H = 12              # 11/16~11/18 실측 지연 최대 약 10시간 — 그보다 넉넉히
CATCHUP_H = 24           # ★12/3 깨어날 때마다 앞으로 이만큼 안에 공개될 편을 전부 만든다(각 편이 하루에 한 번씩 들어간다)


def slot_dt(which: str, day: dt.date) -> dt.datetime:
    hh, mm = (int(x) for x in SLOT_KST[which].split(":"))
    return dt.datetime.combine(day, dt.time(hh, mm), KST)


def target(which: str, now: dt.datetime) -> dt.datetime:
    """이 실행이 맡은 공개 시각 = '공개 시각 − LEAD_H' 가 이미 지난 것 중 가장 늦은 것.
    cron 은 공개 LEAD_H 시간 전에 깨우므로, 제때 돌면 그 편 · 몇 시간 늦게 돌아도 같은 편(날짜가 안 밀린다)."""
    now = now.astimezone(KST)
    cands = [slot_dt(which, now.date() + dt.timedelta(days=k)) for k in (-1, 0, 1)]
    return max(s for s in cands if s - dt.timedelta(hours=LEAD_H) <= now)


def upcoming(now: dt.datetime, hours: float = CATCHUP_H) -> list[tuple[str, dt.datetime]]:
    """지금 뒤 hours 시간 안(지금 < 공개 ≤ 지금+hours)에 공개될 편 전부 — 공개 시각 순.
    24시간이면 편마다 딱 한 번씩 들어간다. 이미 지난 편은 없다(바로 공개되면 안 된다)."""
    now = now.astimezone(KST)
    end = now + dt.timedelta(hours=hours)
    out = [(slot_dt(w, now.date() + dt.timedelta(days=k)), w) for k in range(0, int(hours // 24) + 2) for w in SPECS]
    return [(w, s) for s, w in sorted(out) if now < s <= end]


def catchup(env_dir: str, hours: float = CATCHUP_H, now: dt.datetime | None = None) -> list[str]:
    """앞으로 hours 시간 안의 편을 전부 만들고 편마다 env 파일(00_fortune.env …, 공개 순)을 쓴다.
    차례가 아닌 편(내 것 찾기 다른 칸 · 테마 쉬는 날)은 파일이 없다. 한 편이 실패해도 나머지는 만든다."""
    os.makedirs(env_dir, exist_ok=True)
    now = now or dt.datetime.now(KST)
    print(f"하루치 채우기: {now.astimezone(KST):%m-%d %H:%M} 뒤 {hours:g}시간 안에 공개될 편")
    made = []
    for i, (w, when) in enumerate(upcoming(now, hours)):
        try:
            res = make(w, when.strftime("%Y-%m-%d"), when)
        except SystemExit as e:
            print(f"::warning title=하루치 채우기 한 편 실패::{w} {when:%m-%d %H:%M} — {e} (나머지는 계속)")
            continue
        if not res["FILE"]:
            print(f"  · {w} {when:%m-%d %H:%M}: 차례 아님")
            continue
        p = os.path.join(env_dir, f"{i:02d}_{w}.env")
        write_env(p, res)
        print(f"  · {w} {when:%m-%d %H:%M}: {res['BRANCH']} ← {res['FILE']}")
        made.append(p)
    return made


def write_env(path: str, res: dict) -> None:
    """워크플로가 '. 파일' 로 읽는 BRANCH·FILE·MSG·WHO."""
    with open(path, "w", encoding="utf-8") as f:
        for k, v in res.items():
            f.write(f"{k}={shlex.quote(v)}\n")


def stamp(path: str, publish_at: dt.datetime) -> None:
    """만든 스토리보드에 공개 시각을 적는다(run_pipeline.publish_at_for 가 읽는다)."""
    with open(path, encoding="utf-8") as f:
        sb = json.load(f)
    sb["publish_at"] = publish_at.astimezone(KST).isoformat(timespec="minutes")
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        json.dump(sb, f, ensure_ascii=False, indent=1)


def _run(args: list[str]) -> str:
    r = subprocess.run([sys.executable, *args], cwd=ROOT, capture_output=True, text=True, encoding="utf-8")
    if r.returncode != 0:
        sys.stderr.write(r.stdout + r.stderr)
        raise SystemExit(f"실패: {' '.join(args)}")
    return r.stdout.strip()


def make(which: str, day: str, publish_at: dt.datetime | None = None) -> dict:
    """스토리보드를 만들고 {BRANCH, FILE, MSG, WHO} — 그날 차례가 아니면 FILE=''. publish_at 이 있으면 파일에 적는다."""
    branch, who, script, base_slot, msg = SPECS[which]
    if which in STOP_FROM and dt.date.fromisoformat(day) >= STOP_FROM[which]:
        print(f"{which} {day}: {STOP_FROM[which]:%m/%d}부터 멈춘 칸(표 줄이기) — 만들지 않는다")
        return {"BRANCH": branch, "FILE": "", "MSG": "", "WHO": who}
    slot = None
    extra: list[str] = []
    if base_slot:
        # pm 은 음력 끝자리 날 lunar 로 바뀐다(name_card.resolve_slot) — 그 판단은 스크립트에 맡긴다
        slot = _run([script, "slot", "--date", day, "--slot", base_slot]).splitlines()[-1].strip()
        extra = ["--slot", slot]
    path = _run([script, "path", "--date", day, *extra]).splitlines()[-1].strip()
    if os.path.isabs(path):                  # fortune·pulli 는 절대경로를 낸다 — 레포 기준으로 맞춘다
        path = os.path.relpath(path, ROOT)
    path = path.replace("\\", "/")
    full = os.path.join(ROOT, path)
    if os.path.exists(full):
        os.remove(full)                      # 남은 파일로 '만들었다'고 착각하지 않게
    out = _run([script, "make", "--date", day, *extra, "--out", path])
    print(out[-600:])
    made = os.path.exists(full)
    if made and publish_at is not None:
        stamp(full, publish_at)
    m = msg.format(d=day, s=slot or "") + (f" · 공개 {publish_at.astimezone(KST):%m/%d %H:%M}" if publish_at else "")
    return {"BRANCH": branch, "FILE": path if made else "", "MSG": m, "WHO": who}


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("which", choices=sorted(SPECS) + ["catchup"])
    ap.add_argument("--env", default=None)
    ap.add_argument("--env-dir", default=None, help="catchup: 편마다 env 파일을 쓸 폴더")
    ap.add_argument("--hours", type=float, default=CATCHUP_H, help="catchup: 앞으로 몇 시간 안의 편")
    ap.add_argument("--date", default=None)
    a = ap.parse_args()
    if a.which == "catchup":
        if not a.env_dir:
            ap.error("catchup 은 --env-dir 이 필요하다")
        catchup(a.env_dir, a.hours)
        return 0
    if not a.env:
        ap.error("--env 가 필요하다")
    if a.date:                                   # 손으로 날짜를 주면 그날 공개 시각(이미 지났으면 바로 공개)
        when = slot_dt(a.which, dt.date.fromisoformat(a.date))
    else:
        when = target(a.which, dt.datetime.now(KST))
    day = when.strftime("%Y-%m-%d")
    print(f"{a.which}: 공개 {when:%Y-%m-%d %H:%M} KST 편을 만든다(지금 {dt.datetime.now(KST):%m-%d %H:%M})")
    res = make(a.which, day, when)
    write_env(a.env, res)
    print(f"{a.which} {day}: " + (f"{res['BRANCH']} ← {res['FILE']}" if res["FILE"] else "오늘은 차례가 아님 — 건너뜀"))
    return 0


if __name__ == "__main__":
    sys.exit(main())
