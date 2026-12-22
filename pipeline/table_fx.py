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
  ⑥ (12/18 더함) **밝은 판** — 사용자 12/18 "이미지처럼 아예 하지 말고 획기적이고 눈을 사로잡게" · "색상이 어두워서 그런가??".
     바깥 운세 쇼츠 첫 화면을 받아 나란히 보니(07 18절) 잘 되는 채널은 전부 밝은 바탕(흰 · 한지 · 하늘)에 출생연도 숫자가
     우리보다 서너 배 컸고, 검은 바탕은 우리뿐이었다. 그래서 켜는 날엔 표 쇼츠 전부를 밝은 판으로 그린다:
     밝은 노랑~흰 바탕 · 햇살 · 빨간 테두리 · 남색/빨강 큰 글자 · 위에 묻는 말 두 줄("오늘 복 들어오는 띠 / 내 띠는 몇 등?").
     Spark 배경 그림은 깔지 않는다(밝은 판이 바탕).
  ⑦ (12/22 고침) **AI 캐릭터를 뺐다** — 캐릭터가 든 띠 순위표 세 편이 다 무너졌다(캐릭터 없던 12/18 두 편도 무너진 적이 있어 단정은 못 한다 · 12/21 06:00 28시간 107 · 12/21 12:00 22시간 124 ·
     12/22 06:00 4시간 11 = 기대의 0.03~0.06배). 칸 배치가 같고 캐릭터가 없던 12/20 06:00 은 첫 24시간 4,189,
     같은 밝은 판에 캐릭터가 없는 표는 5,786(음력 끝자리) · 43,573(출생연도)이었다. 사용자 12/22 "AI이미지를 쓴것들은
     알고리즘에서 배제가 되는건지 빡시네". 그 자리에 띠 이름과 출생연도를 크게 넣는다(출생연도 표가 제일 잘 된다).
끄기: FX_UNTIL = 마지막 날(밝은 판 · 이펙트 같이). 판정: tools/pulse_experiments.json 'table-fx'.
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
# 판정(pulse_experiments 'table-fx'): 붙기 전 7일(12/13~12/19 · 짧게 읽기·말투 뒤) vs 밝은 판 7일(12/24~12/30). 앞뒤 비교(추측 수준).
#   12/20 은 빼고 본다 — 밤사이(12/19 0~8시) 검은 판에 이펙트만 붙은 채 만들어졌다(밝은 판 PR 은 12/19 에 나옴).
#   12/21~12/23 도 뺀다 — 띠 순위표 세 편과 12/23 06:00 이 AI 캐릭터 판으로 나갔다(위 ⑦ · 12/22 에 뺌).
OFF_DAYS = (D(2026, 12, 13), D(2026, 12, 19))
ON_DAYS = (D(2026, 12, 24), D(2026, 12, 30))
COMPARE = (OFF_DAYS[0], ON_DAYS[1])

FULL_TYPES = ("card", "grid")        # 도장 · 1~3위 꾸밈 · 목소리 맞춤 빛 · 물결
SHINE_EVERY = 2.5                    # 1위 칸 빛줄기 간격(초)
SEAL_AT = 0.14                       # 도장이 찍히는 때(초) — 띵(0초)과 거의 같이
SHAKE = ((-9, 4), (7, -3), (-4, 2), (0, 0))   # 도장이 찍힐 때 표가 흔들리는 자리(px) — 0.05초씩

# 띠 순위표(card · 12칸) 칸 자리(밝은 판 · 12/18): 1위 한 칸(맨 위 · 판 폭) / 2~3위 두 칸 / 4~12위 세 칸 × 세 줄.
#   판은 x 44~964(오른쪽 버튼 열 960~ 은 거의 비운다) · 아래 끝 1458(쇼츠 제목 자리 1460~ 바로 위).
#   위(50~390)는 날짜 알약 · 기준 줄 · 묻는 말 두 줄.
BX0, BW = 44, 920
HERO_Y, HERO_H = 402, 268
MID_Y, MID_H, MID_W = 686, 196, 450
SM_Y, SM_H, SM_W, SM_GAP = 896, 178, 296, 16
PODIUM = ([(BX0, HERO_Y, BW, HERO_H, "hero")]
          + [(BX0, MID_Y, MID_W, MID_H, "mid"), (BX0 + BW - MID_W, MID_Y, MID_W, MID_H, "mid")]
          + [(BX0 + c * (SM_W + SM_GAP), SM_Y + r * (SM_H + 14), SM_W, SM_H, "sm") for r in range(3) for c in range(3)])
HERO_SEAL = (98, 86, 134)           # 1위 칸 안 도장 자리(칸 왼쪽 위에서 x · y · 지름) — 띠 이름 왼쪽
# 칸 안 글자 자리(왼쪽 x · 폭) — 테스트가 같은 값으로 넘침을 본다
HERO_NM = (196, 520)                 # 1위 띠 이름(오른쪽은 점수·한 줄)
HERO_R = BW - HERO_NM[0] - HERO_NM[1] - 24     # 1위 점수·한 줄 폭(오른쪽 24 띄움)
HERO_YR = (30, BW - 60)
MID_NM = (112, MID_W - 112 - 14)
MID_YR = (18, MID_W - 36)
SM_NM = (102, SM_W - 102 - 12)
SM_YR = (14, SM_W - 28)

# ── 밝은 판(12/18) ─────────────────────────────────────────
# 4~12위 작은 칸 색(바탕 · 테두리 · 순위 딱지) — 바깥 잘 되는 표처럼 칸마다 다른 고운 색
PASTEL = (("#FFE3E3", "#F28B82"), ("#E3F2FF", "#7FB2F0"), ("#E5F7E1", "#7CCB72"), ("#FFF1D6", "#F0A93A"),
          ("#F1E6FF", "#B892F0"), ("#FFE6F2", "#F08DB8"), ("#E0F7F5", "#4DBFB3"), ("#FFF5CC", "#E2B92E"),
          ("#EAEAFF", "#9DA3F0"))
NAVY, RED, INK = "#1B2A6B", "#E0301E", "#2B2B2B"
LINE2 = "내 띠는 몇 등?"


def hook_title(sc: dict) -> str:
    """위 큰 줄 — '오늘(이번 주) 띠별 운세 순위' → '오늘(이번 주) 복 들어오는 띠' · 테마 '… 순위' → 순위를 뗀다
    (두 번째 줄이 '내 띠는 몇 등?')."""
    t = str(sc.get("title") or "").strip()
    m = re.match(r"^(.*?)\s*띠별 운세 순위$", t)
    if m or not t:
        scope = re.sub(r"의$", "", (m.group(1) if m else "").strip()) or "오늘"
        return f"{scope} 복 들어오는 띠"
    return re.sub(r"\s*순위\s*$", "", t) or t


def _out(col: str, w: int) -> str:
    """글자 테두리(text-shadow 여러 겹) — CSS filter·-webkit-text-stroke 없이(렌더 느려짐 · 글꼴 겹침 없음)."""
    st = (-w, -w // 2, 0, w // 2, w)
    return ",".join(f"{x}px {y}px 0 {col}" for x in st for y in st if x or y)


def card_head_html(gid: str, sc: dict) -> str:
    """밝은 판 띠 순위표 머리 — 날짜 알약 · 묻는 말 두 줄(가운데 · 판 폭에 맞춰 줄인다)."""
    l1 = hook_title(sc)
    f1 = fit(l1, 104, BW - 20, 60)
    f2 = fit(LINE2, 100, BW - 60, 60)
    return (f'<div class="bpill"><span class="pill" id="{gid}-pill"><span class="dot"></span>{esc(sc.get("pill", ""))}</span></div>'
            f'<div class="bhead" id="{gid}-title"><div class="l1" style="font-size:{f1}px">{esc(l1)}</div>'
            f'<div class="l2" style="font-size:{f2}px"><span class="hl">{esc(LINE2)}</span></div></div>')


def year_lines(years: list[int]) -> tuple[str, str]:
    """작은 칸 출생연도 두 줄 — 앞 두 해(옆에 점수) / 나머지('45·57' / '69·81·93년생'). 한 줄이면 글자가 너무 작다."""
    ys = [f"{v % 100:02d}" for v in years]
    return "·".join(ys[:2]), "·".join(ys[2:]) + "년생"


def yem(s: str) -> float:
    """출생연도 글자 폭(em) — 폭이 같은 숫자(tabular-nums)는 em() 어림(0.56)보다 넓다(12/22 화면에서 잰 값 0.635)."""
    return sum(0.635 if c.isdigit() else 0.34 if c in "· " else 1.0 for c in str(s)) or 1.0


def fit_years(text: str, size: int, width: float, least: int) -> int:
    return int(max(least, min(size, width / yem(text))))


def card_cell_html(gid: str, k: int, r: dict) -> str:
    """밝은 판 띠 순위표 칸 하나(칸 자리는 PODIUM) — 순위 · 띠 이름 · 점수 · 큰 출생연도 · (1~3위) 한 줄. 그림은 안 넣는다(12/22)."""
    x, y, w, h, size = card_box(k)
    rank = int(r.get("rank", k + 1))
    name = f'{r.get("animal", "")}띠'
    years = list(r.get("years", []))
    yrs = "·".join(f"{v % 100:02d}" for v in years) + "년생"
    sc_txt = f'{int(r.get("score", 0))}점'
    ln = str(r.get("line", ""))
    style = f"left:{x}px;top:{y}px;width:{w}px;height:{h}px"
    if size == "sm":
        bgc, bd = PASTEL[(k - 3) % len(PASTEL)]
        style += f";background:{bgc};border-color:{bd}"
    if size == "hero":
        inner = (f'<div class="nm" style="font-size:{fit(name, 130, HERO_NM[1], 80)}px">{esc(name)}</div>'
                 f'<div class="sc">{esc(sc_txt)}</div>'
                 + (f'<div class="ln" style="font-size:{fit(ln, 38, HERO_R - 32, 18)}px">{esc(ln)}</div>' if ln else "")
                 + f'<div class="yr" style="font-size:{fit_years(yrs, 86, HERO_YR[1], 40)}px">{esc(yrs)}</div>')
    elif size == "mid":
        scw = int(em(sc_txt) * 38) + 10
        inner = (f'<div class="rk">{rank}위</div>'
                 f'<div class="nm" style="font-size:{fit(name, 74, MID_NM[1], 48)}px">{esc(name)}</div>'
                 f'<div class="row"><span class="sc">{esc(sc_txt)}</span>'
                 + (f'<span class="ln" style="font-size:{fit(ln, 28, MID_NM[1] - scw - 24, 16)}px">{esc(ln)}</span>' if ln else "")
                 + f'</div><div class="yr" style="font-size:{fit_years(yrs, 48, MID_YR[1], 28)}px">{esc(yrs)}</div>')
    else:
        y1, y2 = year_lines(years)
        scw = int(em(sc_txt) * 34) + 12
        f1 = fit_years(y1, 46, SM_YR[1] - scw, 30)
        f2 = fit_years(y2, 46, SM_YR[1], 30)
        inner = (f'<div class="rk" style="background:{PASTEL[(k - 3) % len(PASTEL)][1]}">{rank}위</div>'
                 f'<div class="nm" style="font-size:{fit(name, 58, SM_NM[1], 36)}px">{esc(name)}</div>'
                 f'<div class="sc">{esc(sc_txt)}</div>'
                 f'<div class="yr y1" style="font-size:{min(f1, f2)}px">{esc(y1)}</div>'
                 f'<div class="yr y2" style="font-size:{min(f1, f2)}px">{esc(y2)}</div>')
    cls = f"bc {size}" + rank_cls(rank)
    return (f'<div class="{cls}" id="{gid}-c{k}" style="{style}">' + inner
            + cell_inner(f"{gid}-c{k}", rank) + '</div>')


def esc(s) -> str:
    return (str(s).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace('"', "&quot;"))


CSS_BRIGHT = (r"""
html,body,.scene{background:transparent !important;}
#bright{position:absolute;inset:0;z-index:0;overflow:hidden;
  background:radial-gradient(ellipse 900px 760px at 50% 560px,#FFF1A6 0%,#FFFAE6 55%,#FFFFFF 100%);}
#bright .rays{position:absolute;left:-460px;top:-420px;width:2000px;height:2000px;
  background:repeating-conic-gradient(from 0deg at 50% 50%,rgba(255,200,40,.22) 0deg 7deg,rgba(255,255,255,0) 7deg 15deg);
  -webkit-mask:radial-gradient(circle at 50% 50%,#000 0,#000 28%,transparent 62%);
  mask:radial-gradient(circle at 50% 50%,#000 0,#000 28%,transparent 62%);}
#bright .frame{position:absolute;inset:16px;border:10px solid #E53935;border-radius:44px;}
.glow,.grain,.ghost,.brand{display:none !important;}
.pill{background:{NAVY} !important;color:#FFFFFF !important;font-size:38px;padding:10px 30px;letter-spacing:0;}
.pill .dot{background:#FFD54A !important;}
.basis{color:#5A4320 !important;text-shadow:none !important;}
.basis b{background:{NAVY} !important;color:#FFFFFF !important;}
.bpill{position:absolute;left:0;right:0;top:46px;text-align:center;}
.bhead{position:absolute;left:{BX0}px;width:{BW}px;top:150px;text-align:center;font-weight:800;line-height:1.08;letter-spacing:-2px;}
.bhead .l1{color:{NAVY};white-space:nowrap;text-shadow:{OUTW},0 10px 18px rgba(0,0,0,.16);}
.bhead .l2{color:{RED};white-space:nowrap;margin-top:6px;text-shadow:{OUTW};}
.bhead .hl{background:linear-gradient(transparent 60%,#FFE14D 60%);padding:0 10px;}
.bc{position:absolute;font-weight:800;will-change:transform;border-radius:30px;border:5px solid #E6E6E6;background:#FFFFFF;}
.bc .nm{position:absolute;white-space:nowrap;line-height:1;letter-spacing:-2px;color:{NAVY};}
.bc .sc{position:absolute;white-space:nowrap;line-height:1;color:{RED};}
.bc .yr{position:absolute;white-space:nowrap;line-height:1;color:#333333;font-variant-numeric:tabular-nums;letter-spacing:-.5px;}
.bc .ln{white-space:nowrap;line-height:1.15;color:#FFFFFF;background:{RED};border-radius:999px;}
.bc .rk{position:absolute;white-space:nowrap;line-height:1.15;color:#FFFFFF;border-radius:14px;padding:2px 14px;}
.bc.hero{border:0;border-radius:40px;background:linear-gradient(135deg,#FFE27A 0%,#FFC21A 55%,#F2A900 100%);
  box-shadow:0 12px 0 #C98A00,0 22px 36px rgba(201,138,0,.32);}
.bc.hero .nm{left:{HNX}px;top:18px;color:#7A1B10;text-shadow:{OUTS};}
.bc.hero .sc{right:24px;top:22px;font-size:76px;text-shadow:{OUTS};}
.bc.hero .ln{position:absolute;right:24px;top:108px;padding:5px 16px;}
.bc.hero .yr{left:{HYX}px;right:{HYX}px;bottom:14px;text-align:center;color:#3B2500;text-shadow:{OUTS};}
.bc.mid{background:linear-gradient(180deg,#FFFFFF,#EEF2F7);border-color:#9AA6B8;}
.bc.mid.r3{background:linear-gradient(180deg,#FFFFFF,#FBEEDF);border-color:#D08A4E;}
.bc.mid .rk{left:12px;top:16px;font-size:40px;padding:4px 14px;background:#6B7A90;}
.bc.mid.r3 .rk{background:#B5651D;}
.bc.mid .nm{left:{MNX}px;top:10px;}
.bc.mid .row{position:absolute;left:{MNX}px;top:88px;display:flex;align-items:center;gap:10px;white-space:nowrap;}
.bc.mid .row .sc{position:static;font-size:38px;}
.bc.mid .row .ln{padding:2px 12px;}
.bc.mid .yr{left:{MYX}px;right:{MYX}px;bottom:10px;text-align:center;color:#1E1E1E;}
.bc.sm{border-radius:26px;}
.bc.sm .rk{left:8px;top:13px;font-size:31px;padding:2px 9px;border-radius:12px;}
.bc.sm .nm{left:{SNX}px;top:10px;}
.bc.sm .sc{right:12px;top:78px;font-size:34px;}
.bc.sm .yr{left:{SYX}px;color:#1E1E1E;}
.bc.sm .y1{top:74px;}
.bc.sm .y2{top:120px;}
.bfoot{position:absolute;left:0;right:0;top:1468px;text-align:center;font-weight:700;font-size:30px;color:#7A6A40;}
/* 내 것 찾기 표(grid) · 나이 표 · 출생연도 표 — 같은 자리 · 밝은 색 */
.gtitle .l1,.atitle .l1{color:{NAVY} !important;text-shadow:{OUTW} !important;}
.gtitle .l2,.atitle .l2{color:{RED} !important;text-shadow:{OUTW} !important;}
.gtitle,.atitle{text-shadow:none !important;}
.gcell{border:4px solid #E6E6E6;background:#FFFFFF;}
.gcell .gb{color:{NAVY} !important;}
.gcell .gs{color:{RED} !important;}
.gcell .gn{color:#3A3A3A !important;}
.gcell.hi{border:5px solid #F0A93A;background:#FFF5D6;}
.gfoot,.afoot{color:#7A6A40 !important;}
.apanel{background:#FFFFFF !important;border:5px solid #F2C94C !important;box-shadow:0 10px 0 rgba(201,138,0,.25);}
.arow.z{background:rgba(255,214,102,.22) !important;}
.acell .y{color:{NAVY} !important;}
.acell .a{color:{RED} !important;}
.cell{background:#FFFFFF !important;border:4px solid #E6E6E6 !important;}
.cell .nm{color:{NAVY} !important;}
.cell .yr,.cell .ln{color:#333333 !important;}
#outro.banner .opanel{background:{RED} !important;border-color:#FFFFFF !important;box-shadow:0 10px 0 #8E1A10;}
#outro.banner .o1{color:#FFFFFF !important;}
#outro.banner .o2{color:#FFE14D !important;}
""")
for _k, _v in {"NAVY": NAVY, "RED": RED, "BX0": BX0, "BW": BW, "OUTW": _out("#FFFFFF", 7), "OUTS": _out("#FFFFFF", 5),
               "HNX": HERO_NM[0], "HYX": HERO_YR[0], "MNX": MID_NM[0], "MYX": MID_YR[0], "SNX": SM_NM[0], "SYX": SM_YR[0]}.items():
    CSS_BRIGHT = CSS_BRIGHT.replace("{" + _k + "}", str(_v))


BRIGHT_HTML = '<div id="bright"><div class="rays"></div><div class="frame"></div></div>\n'
# 4~12 위 말고 그리드 칸(내 것 찾기 표)도 칸마다 다른 고운 색 — motion_short 가 grid 칸에 붙인다
GRID_PASTEL = PASTEL

CSS = """
.cell.r1,.gcell.r1{background:linear-gradient(135deg,#FFE9A8 0%,#F6C653 52%,#E5A034 100%) !important;
  border:4px solid #FFF4C9 !important;box-shadow:0 0 0 3px #B97A1C,0 12px 44px rgba(246,198,83,.45);}
.gcell.r1 .gb{color:#2A1606 !important;}
.gcell.r1 .gs{color:#A3140F !important;}
.gcell.r1 .gn{color:rgba(42,22,6,.86) !important;}
.gcell.r2{border:5px solid #9AA6B8 !important;}
.gcell.r3{border:5px solid #D08A4E !important;}
.fxclip{position:absolute;inset:0;border-radius:inherit;overflow:hidden;pointer-events:none;}
.fxshine{position:absolute;top:-30%;left:0;width:34%;height:160%;will-change:transform;
  background:linear-gradient(100deg,rgba(255,255,255,0) 0%,rgba(255,255,255,.85) 50%,rgba(255,255,255,0) 100%);
  transform:translateX(-160%) skewX(-18deg);}
.fxwave{position:absolute;inset:0;background:rgba(255,196,30,.38);opacity:0;}
.fxglow{position:absolute;z-index:6;border-radius:34px;border:7px solid #FFB300;pointer-events:none;opacity:0;
  box-shadow:0 0 36px 10px rgba(255,170,0,.7),inset 0 0 22px rgba(255,190,40,.5);}
.fxseal{position:absolute;z-index:9;border-radius:50%;background:#E0301E;color:#FFFFFF;font-weight:900;
  display:flex;align-items:center;justify-content:center;line-height:1;letter-spacing:-2px;white-space:nowrap;
  border:7px solid #FFFFFF;box-shadow:0 7px 0 #8E1A10,0 14px 26px rgba(0,0,0,.28);will-change:transform;}
.fxring{position:absolute;z-index:8;border-radius:50%;border:9px solid rgba(255,170,0,.95);opacity:0;}
.fxspark{position:absolute;z-index:8;width:30px;height:30px;background:#FFC21A;opacity:0;
  clip-path:polygon(50% 0,61% 39%,100% 50%,61% 61%,50% 100%,39% 61%,0 50%,39% 39%);}
.fxdust{position:absolute;z-index:3;width:16px;height:16px;opacity:0;pointer-events:none;background:#FFC21A;
  clip-path:polygon(50% 0,61% 39%,100% 50%,61% 61%,50% 100%,39% 61%,0 50%,39% 39%);}
"""


def is_on(d: dt.date) -> bool:
    return d >= FX_FROM and (FX_UNTIL is None or d <= FX_UNTIL)


def arm(d: dt.date) -> str | None:
    """비교 기간이면 붙기 전 'off' · 붙은 뒤 'on', 밖이면 None. 채널 맥박(tools/pulse.py ARMS 'fx')이 게시일(KST)로 부른다."""
    if OFF_DAYS[0] <= d <= OFF_DAYS[1]:
        return "off"
    if ON_DAYS[0] <= d <= ON_DAYS[1] and is_on(d):
        return "on"
    return None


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


def fit(text: str, size: int, width: float, least: int = 20) -> int:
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
        dia = HERO_SEAL[2] if big else int(max(72, min(136, h * 0.66, w * 0.42)))   # 작은 칸(성씨 4열)은 작게 — 큰 글자를 덜 가린다
        cx, cy = (x + HERO_SEAL[0], y + HERO_SEAL[1]) if big else (x + w - dia // 2 - 10, y + min(h // 2, dia // 2 + 6))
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
