"""표 쇼츠 훅·이펙트(2026-12-17) — 표는 그대로 두고 첫 1초와 움직임만 바꾼다.

사용자 12/17: "쇼츠부터 뜯어고칠 생각을 해야지... 지금 방향을 완전히 바꾸라는 게 아니야!! 지금 만들어지는 거에서
훅을 잘 잡는 방법이나 이펙트를 주는 방향을 생각하라는 거야." · 그 전에 "자꾸 표... 네모네모... 너무 평범하고 특색이 없잖아".

지금 화면에서 본 문제(12/19 표 네 편을 그려 봄 · knowledge/07 17절):
  - 첫 1.25초는 어두운 막과 도장 판이 표를 가린다(쇼츠 피드에서 넘길지 정하는 때에 정작 내 띠를 못 찾는다).
  - 열두 칸이 다 똑같이 생겨서 1위가 12위와 다를 게 없다. 칸이 0.5초에 한 번 톡 튀고는 끝까지 멈춰 있다.
  - 끝 2.3초는 끝인사 판이 다시 표를 가린다(쇼츠가 처음으로 돌아가는 이음매).
바꾸는 것(켜는 날 FX_FROM 부터 · 표 쇼츠 전부):
  ① 도장 판 대신, 0초부터 표가 다 보이고 1위 칸에 빨간 '1위' 도장이 쾅 찍힌다(금가루가 튀고 표가 살짝 흔들림 · 띵 소리는 그대로).
  ② 띠 순위표(06:00 · 12:00 테마)는 1위 한 칸을 맨 위에 크게, 2~3위는 중간, 4~12위는 세 칸씩 작게(칸 12개 그대로).
     1위 칸은 금빛 판에 빛줄기가 2.5초마다 지나가고, 2·3위는 은·동 테두리.
  ③ 목소리가 1~3위 이름을 말할 때 그 칸이 빛나며 커졌다 돌아온다. "내 띠도 찾아보세요"에서는 빛 물결이 위에서 아래로 칸을 훑는다.
  ④ 화면에 금가루가 천천히 떠오른다(CSS filter 를 안 써서 렌더가 느려지지 않는다).
  ⑤ 끝인사는 표를 덮지 않고 제목 자리에만 띠로 내려온다(07 12절 다음 후보 ②).
  - 순위 없는 표(나이 · 출생연도 · 등급 · 궁합)는 ①②③ 없이 도장 판만 빼고(07 12절 다음 후보 ①) ④⑤만.
끄기: FX_UNTIL = 마지막 날. 판정: tools/pulse_experiments.json 'table-fx'.
"""
from __future__ import annotations

import datetime as dt
import math
import os
import random
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:            # 채널 맥박(tools/pulse.py)이 파일 경로로 불러도 옆 모듈(outro)을 찾게 — 맨 뒤에 붙인다
    sys.path.append(HERE)
import outro  # noqa: E402

D = dt.date
FX_FROM = D(2026, 12, 20)
FX_UNTIL: dt.date | None = None       # 마지막으로 붙는 날 · None = 끝 없음
# 판정(pulse_experiments 'table-fx'): 붙기 전 7일(12/13~12/19 · 짧게 읽기·말투 뒤) vs 붙은 뒤 7일(12/20~12/26). 앞뒤 비교(추측 수준).
COMPARE = (D(2026, 12, 13), D(2026, 12, 26))

FULL_TYPES = ("card", "grid")        # 도장 · 1~3위 꾸밈 · 목소리 맞춤 빛 · 물결
SHINE_EVERY = 2.5                    # 1위 칸 빛줄기 간격(초)
SEAL_AT = 0.14                       # 도장이 찍히는 때(초) — 띵(0초)과 거의 같이
SHAKE = ((-9, 4), (7, -3), (-4, 2), (0, 0))   # 도장이 찍힐 때 표가 흔들리는 자리(px) — 0.05초씩

# 띠 순위표(card · 12칸) 칸 자리: 1위 한 칸(맨 위 · 화면 폭) / 2~3위 두 칸 / 4~12위 세 칸 × 세 줄.
#   오른쪽 끝(x 960~ 버튼 열)과 아래(y 1460~ 쇼츠 제목 자리)는 비운다 — 지금 표(아래 끝 1498)보다 위에서 끝난다.
PODIUM = ([(60, 360, 900, 228, "hero")]
          + [(60, 602, 443, 172, "mid"), (517, 602, 443, 172, "mid")]
          + [(60 + c * 305, 788 + r * 228, 290, 214, "sm") for r in range(3) for c in range(3)])
SM_TEXT_W = 290 - 34                 # 작은 칸 안 글자 폭(왼쪽 18 · 오른쪽 16)

CSS = """
.cell.r1,.gcell.r1{background:linear-gradient(135deg,#FFE9A8 0%,#F6C653 52%,#E5A034 100%);
  border:4px solid #FFF4C9;box-shadow:0 0 0 3px #B97A1C,0 12px 44px rgba(246,198,83,.45);}
.cell.r1 .rk{background:#C8102E;color:#FFFFFF;}
.cell.r1 .nm,.gcell.r1 .gb{color:#2A1606;text-shadow:none;}
.cell.r1 .sc,.gcell.r1 .gs{color:#A3140F;}
.cell.r1 .yr,.gcell.r1 .gn{color:rgba(42,22,6,.86);}
.cell.r1 .ln{color:#3A2008;}
.cell.r2,.gcell.r2{border:3px solid #DDE2E7;}
.cell.r2 .rk{background:linear-gradient(180deg,#FFFFFF,#AEB6BD);color:#1A1A1A;}
.cell.r3,.gcell.r3{border:3px solid #E2A877;}
.cell.r3 .rk{background:linear-gradient(180deg,#F8D3AE,#B87444);color:#1A0E06;}
.gcell.r2 .gs{color:#E9EDF1;}
.gcell.r3 .gs{color:#F0B98A;}
.cell.hero{border-radius:34px;}
.cell.hero .rk{left:28px;top:30px;width:92px;height:92px;font-size:54px;}
.cell.hero .nm{left:140px;top:10px;font-size:98px;letter-spacing:-3px;}
.cell.hero .sc{font-size:64px;margin-left:20px;}
.cell.hero .yr{left:142px;top:128px;font-size:38px;}
.cell.hero .ln{left:142px;top:172px;font-size:42px;}
.cell.mid .ln{top:122px;}
.cell.sm{border-radius:24px;}
.cell.sm .rk{left:auto;right:14px;top:14px;width:50px;height:50px;font-size:28px;}
.cell.sm .nm{left:16px;top:12px;font-size:52px;}
.cell.sm .sc{display:block;margin-left:0;margin-top:4px;font-size:40px;}
.cell.sm .yr{left:17px;top:135px;font-size:26px;letter-spacing:-.3px;}
.cell.sm .ln{left:18px;top:172px;font-size:30px;}
.fxclip{position:absolute;inset:0;border-radius:inherit;overflow:hidden;pointer-events:none;}
.fxshine{position:absolute;top:-30%;left:0;width:34%;height:160%;will-change:transform;
  background:linear-gradient(100deg,rgba(255,255,255,0) 0%,rgba(255,255,255,.8) 50%,rgba(255,255,255,0) 100%);
  transform:translateX(-160%) skewX(-18deg);}
.fxwave{position:absolute;inset:0;background:rgba(255,236,170,.34);opacity:0;}
.fxglow{position:absolute;z-index:6;border-radius:32px;border:5px solid #FFE08A;pointer-events:none;opacity:0;
  box-shadow:0 0 40px 12px rgba(255,210,90,.8),inset 0 0 26px rgba(255,210,90,.55);}
.fxseal{position:absolute;z-index:9;border-radius:50%;background:#C8102E;color:#FFFFFF;font-weight:900;
  display:flex;align-items:center;justify-content:center;line-height:1;letter-spacing:-2px;white-space:nowrap;
  border:5px solid #FFE3E3;box-shadow:0 0 0 6px #C8102E,0 14px 30px rgba(0,0,0,.5);will-change:transform;}
.fxring{position:absolute;z-index:8;border-radius:50%;border:8px solid rgba(255,222,120,.95);opacity:0;}
.fxspark{position:absolute;z-index:8;width:26px;height:26px;background:#FFE69A;opacity:0;
  clip-path:polygon(50% 0,61% 39%,100% 50%,61% 61%,50% 100%,39% 61%,0 50%,39% 39%);}
.fxdust{position:absolute;z-index:3;width:14px;height:14px;border-radius:50%;opacity:0;pointer-events:none;
  background:radial-gradient(circle,#FFF6D0 0%,rgba(255,214,102,.55) 35%,rgba(255,214,102,0) 70%);}
"""


def is_on(d: dt.date) -> bool:
    return d >= FX_FROM and (FX_UNTIL is None or d <= FX_UNTIL)


def arm(d: dt.date) -> str | None:
    """비교 기간이면 붙기 전 'off' · 붙은 뒤 'on', 밖이면 None. 채널 맥박(tools/pulse.py ARMS 'fx')이 게시일(KST)로 부른다."""
    if not (COMPARE[0] <= d <= COMPARE[1]):
        return None
    return "on" if is_on(d) else "off"


def for_storyboard(sb: dict, spec: dict | None = None, now: dt.datetime | None = None) -> dict | None:
    """표 쇼츠(끝인사·도장과 같은 기준 + 출생연도 3년 복 표)이고 켜는 날이면 {'date'}, 아니면 None.
    날짜는 도장과 같이 표 날짜(스토리보드) · 켤지는 늦게 돈 실행이면 그날(KST)로(outro.day_for)."""
    spec = spec or sb
    topic = str(sb.get("topic") or spec.get("topic") or "").lower()
    flow = topic.startswith("fortune") and any(isinstance(s, dict) and s.get("type") == "yearlist"
                                               for s in spec.get("scenes") or [])
    if not (outro.is_table(sb, spec) or flow):
        return None
    d = outro.day_for(sb, now)
    if d is None or not is_on(d):
        return None
    return {"date": (outro.sb_date(sb) or d).isoformat()}


# ── 칸 자리·꾸밈 ─────────────────────────────────────────────
def em(s: str) -> float:
    """대략 글자 폭(em) — 한글 1 · 숫자 0.56 · 가운뎃점·빈칸 0.32 · 그 밖 영문 0.6."""
    return sum(0.32 if c in " ·.," else 0.56 if c.isdigit() else 0.6 if c.isascii() else 1.0 for c in str(s)) or 1.0


def fit(text: str, size: int, width: float = SM_TEXT_W, least: int = 20) -> int:
    """width 안에 들어가는 가장 큰 글자 크기(size 이하 · least 이상)."""
    return int(max(least, min(size, width / em(text))))


def podium_ok(sc: dict) -> bool:
    return sc.get("type") == "card" and len(sc.get("rows") or []) == len(PODIUM)


def card_box(k: int) -> tuple[int, int, int, int, str]:
    return PODIUM[k]


def rank_of(sc: dict, k: int) -> int | None:
    """칸 k 의 순위(없으면 None). 띠 순위표는 rank · 내 것 찾기 표는 '3위' 같은 작은 글자."""
    if sc.get("type") == "card":
        r = (sc.get("rows") or [])[k]
        return int(r.get("rank", k + 1))
    m = re.match(r"\s*(\d+)\s*위", str(((sc.get("cells") or [])[k]).get("small", "")))
    return int(m.group(1)) if m else None


def rank_cls(r: int | None) -> str:
    return f" r{r}" if r in (1, 2, 3) else ""


def cell_inner(cid: str, r: int | None) -> str:
    """칸 안에 깔리는 겹(물결 · 1위는 빛줄기). 칸 모서리 밖으로 안 나가게 잘라 둔다."""
    sh = f'<div class="fxshine" id="{cid}-sh"></div>' if r == 1 else ""
    return f'<div class="fxclip"><div class="fxwave" id="{cid}-w"></div>{sh}</div>'


# ── 목소리 맞춤 ──────────────────────────────────────────────
def _w(c: str) -> float:
    """말하는 길이 어림 — 글자 1 · 빈칸 0.3 · 쉼표 1.2 · 마침표·느낌표·물음표 2.0."""
    return 2.0 if c in ".!?" else 1.2 if c == "," else 0.3 if c.isspace() else 1.0


def at(text: str, i: int, t0: float, dur: float) -> float:
    """글자 i 를 말하는 때(초) 어림 — 대본 글자 무게 비율(±0.3초)."""
    tot = sum(_w(c) for c in text) or 1.0
    return t0 + dur * sum(_w(c) for c in text[:max(0, i)]) / tot


def mentions(sc: dict, narration: str, t0: float, dur: float) -> list[tuple[float, int]]:
    """1~3위 이름(띠 '개띠' · 칸 큰 글자 '7년생'·'장씨')을 목소리가 처음 말하는 때 → [(초, 칸 번호)]. 두 글자 미만은 안 찾는다."""
    n = str(narration or "")
    out = []
    for k in range(len(sc.get("rows") or sc.get("cells") or [])):
        r = rank_of(sc, k)
        if r not in (1, 2, 3):
            continue
        key = ((sc["rows"][k].get("animal", "") + "띠") if sc.get("type") == "card"
               else str(sc["cells"][k].get("big", "")))
        i = n.find(key) if len(key) >= 2 else -1
        if i >= 0:
            out.append((round(at(n, i, t0, dur), 2), k))
    return sorted(out)


def find_at(narration: str, t0: float, dur: float) -> float | None:
    """'내 띠도 찾아보세요' 같은 찾기 권유를 말하는 때."""
    n = str(narration or "")
    idx = [i for i in (n.find("내 "), n.find("찾아")) if i >= 0]
    return round(at(n, min(idx), t0, dur), 2) if idx else None


# ── 겹 HTML · 움직임 JS ───────────────────────────────────────
def overlay(sc: dict, boxes: list[tuple[int, int, int, int, int]], total: float, narration: str = "",
            vo_t0: float = 0.0, vo_dur: float | None = None, end_at: float | None = None,
            seal: str = "1위", seed: int = 7) -> tuple[str, str]:
    """(겹 HTML, 움직임 JS). boxes = [(칸 번호, x, y, w, h)] · end_at = 끝인사가 시작하는 때(빛줄기는 그 전까지)."""
    gid = "s0"
    end_at = total if end_at is None else end_at
    vo_dur = vo_dur if vo_dur else max(1.0, end_at - vo_t0 - 0.5)
    html, js = [], []
    full = sc.get("type") in FULL_TYPES and boxes
    bx = {k: (x, y, w, h) for k, x, y, w, h in boxes}
    top = next((k for k in bx if rank_of(sc, k) == 1), None) if full else None
    if top is not None:
        x, y, w, h = bx[top]
        big = w >= 800
        dia = 168 if big else int(max(72, min(136, h * 0.66, w * 0.42)))     # 작은 칸(성씨 4열)은 작게 — 큰 글자를 덜 가린다
        cx, cy = (x + w - 116, y + h // 2) if big else (x + w - dia // 2 - 10, y + min(h // 2, dia // 2 + 6))
        fs = int(dia * 0.42 * min(1.0, 2.0 / max(1.0, em(seal))))
        html.append(f'<div class="fxseal" id="fxseal" style="left:{cx - dia // 2}px;top:{cy - dia // 2}px;'
                    f'width:{dia}px;height:{dia}px;font-size:{fs}px">{seal}</div>')
        html.append(f'<div class="fxring" id="fxring" style="left:{cx - dia // 2}px;top:{cy - dia // 2}px;'
                    f'width:{dia}px;height:{dia}px"></div>')
        rnd = random.Random(seed)
        for j in range(12):
            html.append(f'<div class="fxspark" id="fxsp{j}" style="left:{cx - 13}px;top:{cy - 13}px"></div>')
        js.append(f'tl.fromTo("#fxseal",{{scale:2.1,rotation:-26}},{{scale:1,rotation:-10,duration:{SEAL_AT:.2f},ease:"power3.in"}},0);')
        js.append(f'tl.fromTo("#fxring",{{scale:0.6,opacity:1}},{{scale:2.6,opacity:0,duration:0.6,ease:"power2.out"}},{SEAL_AT:.2f});')
        for j in range(12):
            a = j / 12 * 2 * math.pi + rnd.uniform(-0.2, 0.2)
            d = rnd.uniform(130, 230) * (1.0 if big else 0.8)
            js.append(f'tl.fromTo("#fxsp{j}",{{x:0,y:0,scale:1.1,opacity:1}},{{x:{d * math.cos(a):.0f},y:{d * math.sin(a):.0f},'
                      f'scale:0.3,opacity:0,rotation:{rnd.randint(-120, 120)},duration:0.75,ease:"power2.out"}},{SEAL_AT:.2f});')
        # 쾅 하고 표가 살짝 흔들린다 — ★keyframes 를 쓰지 않는다(HyperFrames 0.7.9 가 timeline 전체를 못 돌린다 · 12/17 렌더로 확인)
        for sel in (f"#{gid}", "#fxseal"):
            for j, (dx, dy) in enumerate(SHAKE):
                js.append(f'tl.to("{sel}",{{x:{dx},y:{dy},duration:0.045,ease:"none"}},{SEAL_AT + j * 0.05:.2f});')
        t = SEAL_AT + 0.3
        while t + 0.85 <= end_at:
            js.append(f'tl.fromTo("#{gid}-c{top}-sh",{{xPercent:-160}},{{xPercent:380,duration:0.85,ease:"power1.inOut"}},{t:.2f});')
            t += SHINE_EVERY
    if full:
        for t, k in mentions(sc, narration, vo_t0, vo_dur):
            t = min(t, total - 0.8)                  # 빛(0.75초)이 영상 안에서 끝나게
            x, y, w, h = bx[k]
            html.append(f'<div class="fxglow" id="fxg{k}" style="left:{x - 8}px;top:{y - 8}px;width:{w + 16}px;height:{h + 16}px"></div>')
            js.append(f'tl.to("#{gid}-c{k}",{{scale:1.07,duration:0.22,ease:"power2.out",yoyo:true,repeat:1}},{t:.2f});')
            js.append(f'tl.fromTo("#fxg{k}",{{opacity:0}},{{opacity:1,duration:0.2,yoyo:true,repeat:1,repeatDelay:0.35}},{t:.2f});')
        tw = find_at(narration, vo_t0, vo_dur)
        if tw is not None:
            tw = min(tw, total - 1.4)                # 물결(0.9 + 0.08 + 0.36초)이 영상 안에서 끝나게
            y0 = min(b[2] for b in boxes)
            span = max(1, max(b[2] for b in boxes) - y0)
            for k, x, y, w, h in boxes:
                js.append(f'tl.fromTo("#{gid}-c{k}-w",{{opacity:0}},{{opacity:1,duration:0.18,yoyo:true,repeat:1}},'
                          f'{tw + (y - y0) / span * 0.9 + (0.08 if x > 500 else 0):.2f});')
    rnd = random.Random(seed + 1)
    for j in range(18):
        x, y = rnd.randint(40, 1000), rnd.randint(300, 1500)
        html.append(f'<div class="fxdust" id="fxd{j}" style="left:{x}px;top:{y}px;transform:scale({rnd.uniform(0.8, 1.8):.2f})"></div>')
        p = round(rnd.uniform(2.6, 4.2), 2)
        t0 = round(rnd.uniform(0, p), 2)
        n = max(0, int((total - t0) // p))          # 영상 안에서 끝나는 바퀴 수(넘치면 timeline 이 영상보다 길어진다)
        if n:
            # 위로 떠오르기 · 나타났다 사라지기를 따로(같은 속성 겹침 없음 · keyframes 안 씀)
            js.append(f'tl.fromTo("#fxd{j}",{{y:0}},{{y:-170,duration:{p:.2f},ease:"none",repeat:{n - 1}}},{t0:.2f});')
            js.append(f'tl.fromTo("#fxd{j}",{{opacity:0}},{{opacity:.95,duration:{p / 2:.3f},ease:"sine.inOut",yoyo:true,'
                      f'repeat:{2 * n - 1}}},{t0:.2f});')
    if top is not None and end_at < total:          # 끝인사 동안 1위 칸이 두근
        js.append(f'tl.to("#{gid}-c{top}",{{scale:1.05,duration:0.3,ease:"sine.inOut",yoyo:true,repeat:3}},{end_at + 0.2:.2f});')
    return "".join(html) + "\n", "\n".join(js)


def main(argv=None) -> int:
    import argparse
    ap = argparse.ArgumentParser(description="표 쇼츠 훅·이펙트 켜는 날")
    ap.add_argument("cmd", choices=["show"])
    ap.add_argument("--date")
    ap.add_argument("--days", type=int, default=7)
    a = ap.parse_args(argv)
    d0 = dt.date.fromisoformat(a.date) if a.date else FX_FROM - dt.timedelta(days=2)
    for k in range(a.days):
        d = d0 + dt.timedelta(days=k)
        print(f"{d} {'월화수목금토일'[d.weekday()]} {'켬' if is_on(d) else '끔'} · 판정 {arm(d) or '-'}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
