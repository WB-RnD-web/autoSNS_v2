#!/usr/bin/env python3
"""장면 스펙(JSON) → 모션그래픽 뉴스 쇼츠 mp4 (v2 핵심 렌더러).

흐름:
  ① 장면별 내레이션 → edge-tts(단일 내레이터) → 길이 측정
  ② 길이에 맞춰 장면 타이밍 산출
  ③ 타입별 템플릿(hook/stat/gauge/trend)으로 HyperFrames HTML 생성
  ④ hyperframes render → 무음 mp4
  ⑤ VO 트랙(장면 시작 정렬) 합성 → mux → 최종 mp4

장면 스펙 예: docs/samples/scene_spec_economy.json
"""
from __future__ import annotations
import argparse
import json
import os
import shutil
import subprocess
import sys

import textfit as TF

HERE = os.path.dirname(os.path.abspath(__file__))
PROJ = os.path.join(HERE, "motion")
W, H, FPS = 1080, 1920, 30
NARRATOR = os.environ.get("VO_VOICE", "ko-KR-SunHiNeural")
VO_RATE = os.environ.get("VO_RATE", "+6%")

# ── 진행자(왕별이 — 별이·별하) (2026-09-27) ─────────────────
# 카드뉴스처럼 글자만 넘어가면 '누가 말하는지'가 없다. 채널 캐릭터 둘을 화면 아래 앵커 데스크에
# 앉히고, 장면마다 번갈아 말하게 한다(말하는 쪽이 앞으로 나오고 몸이 들썩인다).
# 이미지: motion/assets/presenter/{byeori,byeolha}.png (투명 PNG). 없으면 진행자 없이 기존 화면.
# ★기본 꺼짐(2026-09-29): 켠 첫날(9/28) 운세 484→184회·평균 시청 75→51%, 별자리 802→142회.
#   켜기: PRESENTER=1 · 한 목소리로: PRESENTER_DUO=0 (그때는 별하 혼자 말한다)
PRESENTER_DIR = os.path.join(PROJ, "assets", "presenter")
SPEAKERS = {
    "byeolha": {"name": "별하", "voice": NARRATOR,
                "preset": os.environ.get("VO_PRESET_BYEOLHA", "F1")},
    "byeori": {"name": "별이", "voice": os.environ.get("VO_VOICE_BYEORI", "ko-KR-HyunsuMultilingualNeural"),
               "preset": os.environ.get("VO_PRESET_BYEORI", "M1")},
}
# 목소리 엔진: edge(기본, MS Edge 읽어주기) | wbspark(DGX Supertonic 프리셋 F1~F5/M1~M5).
# wbspark 가 실패하면 그 장면만 edge 로 되돌아간다. 2026-09-27 Whisper 역인식 실측에서
# F3·F4 는 '1위'를 '2비'로 읽었다 — 고를 때 피할 것.
VO_BACKEND = os.environ.get("VO_BACKEND", "edge").strip().lower()
PAD = 0.6        # 내레이션 뒤 여유
OVERLAP = 0.4    # 장면 전환 겹침
BRAND = {"ink": "#0A0808", "cream": "#EDD9BC", "coral": "#D97757", "red": "#E5484D"}

# ── 글자 박스 ──────────────────────────────────────────────
# .wrap 이 left:80px width:920px 이므로 글자가 쓸 수 있는 폭은 920px 이다.
# 여태 폰트 크기가 ★하드코딩이라(.h1=130px) 대본이 길어지면 그냥 3줄이 되거나 넘쳤다.
# 아래 값을 textfit.fit() 에 넘겨 ★글자 수에 맞춰 크기를 정한다.
BOX = 920
BOX_KP = 836          # keypoint 는 번호(58px)+gap(26px)을 뺀 나머지
# ★줄 수를 아끼려고 폰트를 과하게 줄이면 쇼츠에서 안 읽힌다.
#   세로는 남는다(.wrap 아래로 1,000px 넘게 비어 있다) → ★줄을 늘리고 글자는 지킨다.
FIT = {              # 요소: (기본 크기, 최소 크기, 최대 줄 수)
    "h1":        (130, 84,  1),   # 훅 — 스펙이 이미 줄을 나눠 준다 → 줄당 1줄
    "statement": (116, 78,  3),
    "quote":     (90,  62,  3),
    "kp":        (68,  54,  3),
    "sub":       (48,  34,  2),
    "label":     (48,  34,  1),
    "closer":    (72,  54,  2),
    "attr":      (44,  32,  1),
}
BIG_RATIO_H1 = 230 / 130   # .h1 .big 은 본문보다 1.77배 크다 — 폭 계산에 반영해야 한다

# ── 토픽별 액센트 ─────────────────────────────────────────
# 전부 같은 코랄이면 주식이든 운세든 화면이 똑같아 보인다 — 채널이 밋밋해지는 원인 하나.
# 스펙에 accent 가 있으면 ★그게 우선이고, 없을 때만 토픽으로 고른다(기존 동작 보존).
TOPIC_ACCENT = {
    "politics": "#D97757",   # 코랄 — 기존 뉴스 톤
    "economy":  "#E5484D",   # 적색
    "stock":    "#E5484D",   # 국장/미장
    "market":   "#E5484D",
    "zodiac":   "#7C6BD6",   # 인디고 — 별자리
    "horoscope": "#7C6BD6",  # ★별자리 루틴의 실제 슬러그 — 빠져 있어서 코랄로 나갔다
    "star":     "#7C6BD6",
    "fortune":  "#C9A227",   # 금색 — 운세
    "luck":     "#C9A227",
    "love":     "#E0559B",
    "ai":       "#5EC8D8",   # 청록 — AI 소식(2026-09-30). 거의 검정 배경 대비 10:1
}


def topic_accent(topic: str, default: str = "#D97757") -> str:
    """topic 슬러그로 액센트 색. 접두사 매칭이라 stock_us·zodiac_daily 도 잡힌다."""
    t = (topic or "").strip().lower()
    if not t:
        return default
    if t in TOPIC_ACCENT:
        return TOPIC_ACCENT[t]
    for k, v in TOPIC_ACCENT.items():
        if t.startswith(k):
            return v
    return default


def _bin(name):
    p = shutil.which(name)
    if p:
        return p
    local = rf"C:\Users\zxczx\tools\ffmpeg-8.1.1-essentials_build\bin\{name}.exe"
    return local if os.path.exists(local) else name


FFMPEG, FFPROBE = _bin("ffmpeg"), _bin("ffprobe")


def sh(cmd, **kw):
    kw.setdefault("capture_output", True); kw.setdefault("text", True)
    try:
        return subprocess.run(cmd, check=True, **kw)
    except subprocess.CalledProcessError as e:
        sys.stderr.write(f"\n[cmd failed] {cmd}\n{(e.stdout or '')[-1000:]}\n{(e.stderr or '')[-1500:]}\n")
        raise


def probe_dur(path):
    r = subprocess.run([FFPROBE, "-v", "error", "-show_entries", "format=duration",
                        "-of", "default=nw=1:nk=1", path], capture_output=True, text=True, check=True)
    return float(r.stdout.strip())


# ── CSS (공통) ────────────────────────────────────────────
CSS = """
@font-face{font-family:"Pretendard";font-weight:400;src:url("assets/fonts/Pretendard-Regular.woff2") format("woff2");}
@font-face{font-family:"Pretendard";font-weight:700;src:url("assets/fonts/Pretendard-Bold.woff2") format("woff2");}
@font-face{font-family:"Pretendard";font-weight:800;src:url("assets/fonts/Pretendard-ExtraBold.woff2") format("woff2");}
*{margin:0;padding:0;box-sizing:border-box;}
html,body{width:1080px;height:1920px;overflow:hidden;background:#0A0808;font-family:"Pretendard",sans-serif;}
.scene{position:absolute;inset:0;overflow:hidden;background:#0A0808;}
.glow{position:absolute;border-radius:50%;filter:blur(90px);pointer-events:none;}
.grain{position:absolute;inset:-50%;width:200%;height:200%;opacity:.06;pointer-events:none;
  background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/></filter><rect width='100%25' height='100%25' filter='url(%23n)'/></svg>");}
.ghost{position:absolute;font-weight:800;color:rgba(217,119,87,.07);font-size:520px;letter-spacing:-10px;white-space:nowrap;pointer-events:none;left:-60px;top:1040px;}
.pill{display:inline-flex;align-items:center;gap:16px;background:#D97757;color:#0A0808;font-weight:800;font-size:42px;letter-spacing:2px;padding:14px 34px;border-radius:999px;}
.pill .dot{width:18px;height:18px;border-radius:50%;background:#0A0808;}
.brand{position:absolute;bottom:70px;left:60px;color:rgba(237,217,188,.5);font-weight:700;font-size:36px;letter-spacing:3px;}
.wrap{position:absolute;left:80px;top:440px;width:920px;}
.label{color:#D97757;font-weight:800;font-size:48px;letter-spacing:1px;}
.sub{color:rgba(237,217,188,.7);font-weight:500;font-size:48px;margin-top:14px;}
.sub b{color:#EDD9BC;}
.h1{color:#EDD9BC;font-weight:800;font-size:130px;line-height:1.05;letter-spacing:-3px;}
.h1 .big{color:#D97757;font-size:230px;display:inline-block;}
.pillrow{position:absolute;left:80px;top:300px;}
.num{font-weight:800;font-size:300px;line-height:1;letter-spacing:-8px;color:#D97757;}
.barbase{position:absolute;right:120px;bottom:430px;width:120px;height:700px;border-radius:18px;background:rgba(237,217,188,.08);}
.bar{position:absolute;right:120px;bottom:430px;width:120px;height:0;border-radius:18px;background:linear-gradient(180deg,#D97757,#b85a3e);}
.track{position:absolute;left:80px;bottom:560px;width:920px;height:40px;border-radius:20px;background:rgba(237,217,188,.08);}
.fill{position:absolute;left:80px;bottom:560px;width:230px;height:40px;border-radius:20px;background:#D97757;transform-origin:left center;}
.trend svg{position:absolute;left:80px;bottom:500px;width:920px;height:360px;}
.closer{position:absolute;left:80px;bottom:300px;width:920px;color:#EDD9BC;font-weight:800;font-size:72px;line-height:1.1;opacity:0;}
.quote-mark{font-family:Georgia,serif;font-size:300px;color:#D97757;line-height:0.55;font-weight:800;}
.quote-text{color:#EDD9BC;font-weight:800;font-size:90px;line-height:1.25;margin-top:-20px;}
.quote-attr{color:rgba(237,217,188,.6);font-weight:600;font-size:44px;margin-top:34px;}
.kp{color:#EDD9BC;font-weight:700;font-size:68px;line-height:1.25;display:flex;align-items:flex-start;gap:26px;margin-top:30px;}
.kp .b{color:#D97757;font-weight:800;min-width:58px;}
.statement{color:#EDD9BC;font-weight:800;font-size:116px;line-height:1.12;letter-spacing:-2px;}
.statement .big{color:#D97757;}
#fade{position:absolute;inset:0;background:#0A0808;opacity:0;z-index:50;pointer-events:none;}

/* ── 가독성 ────────────────────────────────────────────────
   ★한국어는 브라우저 기본값(word-break:normal)에서 음절 단위로 끊긴다.
     "정부가 발표한" → "정부가 발표 / 한"  ← 읽다가 걸린다. keep-all 이 어절 단위로 만든다.
   줄바꿈 위치 자체는 textfit.py 가 <br/> 로 박아 넣지만, 폰트 로딩·폭 추정 오차로
   브라우저가 한 번 더 감을 때를 대비한 ★안전망이다. */
.h1,.statement,.sub,.label,.kp,.quote-text,.quote-attr,.closer{
  word-break:keep-all;overflow-wrap:break-word;}
/* 카운트업 도중 숫자 폭이 달라져 글자가 좌우로 들썩이는 걸 막는다.
   filter 를 0 으로 명시해 두는 건 GSAP 이 blur(18px) → none 보간에서
   막히지 않게 하기 위해서다(끝값이 none 이 아니라 blur(0px) 이 된다). */
.num{font-variant-numeric:tabular-nums;font-feature-settings:"tnum" 1;filter:blur(0px);}
/* 어절 단위 등장 — 공백을 span ★안에 넣어야 keep-all 이 유지된다(_words 참고) */
.w{display:inline-block;will-change:transform,opacity;}
/* 하이라이트 뒤를 훑고 지나가는 마커 */
.hlwrap{position:relative;display:inline-block;z-index:0;}
.mark{position:absolute;left:-8px;top:6%;height:88%;width:calc(100% + 16px);
  background:#D97757;opacity:.24;border-radius:10px;transform:scaleX(0);
  transform-origin:left center;z-index:-1;}
/* 상단 진행 바 — 쇼츠는 '얼마나 남았나'가 보이면 이탈이 준다 */
#progbase{position:absolute;left:0;top:0;width:1080px;height:10px;
  background:rgba(237,217,188,.12);z-index:60;}
#prog{position:absolute;left:0;top:0;width:1080px;height:10px;background:#D97757;
  transform-origin:left center;transform:scaleX(0);z-index:61;}
"""

# ── 키비주얼 배경 (2026-09-27) ─────────────────────────────
# 검정 바탕에 글자만 있으면 카드뉴스로 보여 첫 화면에서 넘겨진다(쇼츠 이탈 65.7%).
# 그림 한 장을 전체 배경으로 깔고 영상 내내 천천히 당긴다. 장면은 투명해져 그림이 비친다.
# 글자 가독성은 스크림(위·아래 진하게, 글자 자리 중간도 톤다운)이 맡는다.
# 그림이 없으면 이 CSS 는 안 붙는다 → 기존 검정 화면 그대로.
CSS_BG = """
/* ★CSS filter(blur)를 쓰지 않는다 — 매 프레임 확대되는 전체 화면에 blur 를 걸면 GPU 없는
   러너에서 프레임마다 다시 그려 렌더가 3~4배 느려졌다(2026-09-27 테스트: 한 편 16분).
   흐림·채도는 _stage_bg 가 그림에 미리 굽고, 여기선 will-change 로 한 번만 그려 둔다. */
#bg{position:absolute;inset:-4%;background:#0A0808 url("assets/_bg.jpg") center/cover no-repeat;
  z-index:0;transform-origin:50% 40%;will-change:transform;}
/* 글자가 앉는 자리(화면 22~60%)를 가장 진하게 — 밝고 복잡한 그림에서도 읽혀야 한다 */
#scrim{position:absolute;inset:0;z-index:0;pointer-events:none;
  background:linear-gradient(180deg,rgba(10,8,8,.70) 0%,rgba(10,8,8,.45) 12%,
    rgba(10,8,8,.72) 24%,rgba(10,8,8,.76) 58%,rgba(10,8,8,.84) 78%,rgba(10,8,8,.94) 100%);}
.scene{background:transparent;}
.glow{opacity:.18 !important;}
.h1,.statement,.quote-text,.kp,.num,.label,.sub,.closer{text-shadow:0 4px 24px rgba(0,0,0,.55);}
"""

# 진행자 자리(화면 60~84%)를 비우려고 아래쪽 차트·막대를 위로 올린다.
# 쇼츠 하단 UI(채널명·제목)는 대략 84% 아래, 오른쪽 버튼 열은 x 960 부근 — 캐릭터는 그 밖에 둔다.
CSS_PRESENTER = """
#pr{position:absolute;left:56px;top:1120px;width:720px;height:500px;z-index:45;pointer-events:none;}
#pr .pc{position:absolute;bottom:78px;transform-origin:50% 100%;will-change:transform;}
#pr .pc img{height:100%;display:block;will-change:transform;filter:drop-shadow(0 18px 28px rgba(0,0,0,.45));}
#pr-byeori{left:34px;height:432px;}
#pr-byeolha{left:334px;height:402px;}
#desk{position:absolute;left:0;bottom:0;width:720px;height:96px;border-radius:26px;
  background:linear-gradient(180deg,rgba(255,255,255,.97),rgba(237,217,188,.94));
  box-shadow:0 12px 40px rgba(0,0,0,.35);}
#desk .dot{position:absolute;left:34px;top:37px;width:22px;height:22px;border-radius:50%;background:var(--acc,#D97757);}
#desk .t{position:absolute;left:72px;top:22px;font-weight:800;font-size:40px;color:#0A0808;letter-spacing:1px;white-space:nowrap;}
#desk .nm{position:absolute;right:30px;top:20px;padding:6px 20px;border-radius:999px;background:#0A0808;
  color:#EDD9BC;font-weight:800;font-size:32px;opacity:0;}
.brand{display:none;}
.barbase{bottom:790px;height:380px;}
.bar{bottom:790px;}
.track,.fill{bottom:820px;}
.trend svg{bottom:820px;height:240px;}
.closer{bottom:830px;}
.ghost{top:720px;}
/* 항목 3개가 전부 3줄이면 캐릭터 머리까지 내려온다 → 목록만 조금 위에서 시작 */
.kpw{top:390px !important;}
.kp{margin-top:22px;}
"""

# ── 뉴스 첫 화면 헤드라인을 맨 위로 (2026-09-29) ─────────────────
# 경쟁 정치·시사 쇼츠 상위권의 공통점: 화면 위 1/4 에 2~3줄 초대형·고대비 헤드라인.
# 우리 첫 화면은 29% 지점부터 크림색 글자라 피드에서 한눈에 안 읽혔다. 첫 장면(훅)만
# 진한 띠 위에 흰 글씨로 올린다. 그림체 토픽(운세·별자리)은 제외. 끄기: TOP_HOOK=0
TOP_BIG_RATIO = 1.3        # 위쪽 띠는 높이가 한정돼 하이라이트를 덜 키운다(기본 1.77)
TOP_PAD, TOP_PAD_BOTTOM = 90, 56
CSS_TOP = """
.topband{position:absolute;left:0;top:0;width:1080px;z-index:2;
  background:linear-gradient(180deg,rgba(6,6,8,.95),rgba(6,6,8,.9));
  border-bottom:8px solid var(--acc,#D97757);}
.topwrap{z-index:3;}
.h1.top{color:#FFFFFF;letter-spacing:-2px;}
"""

# ── 띠별 운세 '12띠 한 장 표' (2026-09-29, fortune_card.py) ──────────
# 두 칸 × 여섯 줄. 1·2위가 맨 윗줄. 오른쪽 끝(쇼츠 버튼 열, x 960~)과 아래 22%(제목 자리)는 비운다.
# ★2026-10-10: 오른쪽 칸 끝이 982 였다(칸 452 + 사이 18) — 쇼츠 좋아요·댓글 버튼 열(x 960~)을 22px 덮었다.
#   칸 443 · 사이 14(위아래 틈과 같게)로 줄여 끝을 960 에 맞춘다. 글자 크기·칸 안 자리는 그대로(가장 긴 '원숭이띠 98점'도 들어간다).
CARD_TOP, CARD_H, CARD_GAP, CARD_W = 360, 178, 14, 443
CARD_X = (60, 517)
CSS_CARD = """
.cpill{position:absolute;left:60px;top:110px;}
.ctitle{position:absolute;left:60px;top:196px;width:960px;color:#FFFFFF;font-weight:800;font-size:96px;
  line-height:1.05;letter-spacing:-3px;text-shadow:0 4px 24px rgba(0,0,0,.6);}
.cell{position:absolute;border-radius:26px;background:rgba(10,8,8,.66);
  border:2px solid rgba(237,217,188,.14);will-change:transform;}
.cell.top3{border:3px solid var(--acc,#D97757);background:rgba(10,8,8,.78);}
.cell .rk{position:absolute;left:20px;top:22px;width:62px;height:62px;border-radius:50%;
  background:rgba(237,217,188,.16);color:#EDD9BC;font-weight:800;font-size:36px;
  display:flex;align-items:center;justify-content:center;}
.cell.top3 .rk{background:var(--acc,#D97757);color:#0A0808;}
.cell .nm{position:absolute;left:98px;top:12px;color:#FFFFFF;font-weight:800;font-size:58px;
  letter-spacing:-1px;white-space:nowrap;}
.cell .sc{color:var(--acc,#D97757);font-size:44px;margin-left:12px;}
.cell .yr{position:absolute;left:98px;top:86px;color:rgba(237,217,188,.78);font-weight:600;font-size:30px;
  white-space:nowrap;font-variant-numeric:tabular-nums;}
.cell .ln{position:absolute;left:98px;top:124px;color:#EDD9BC;font-weight:700;font-size:34px;white-space:nowrap;}
"""


# ── 운세 등급표(S·A·B·C 티어표, 2026-10-07, tier_card.py) ──────────
# 왼쪽 색 칸(등급) + 오른쪽 띠 칸(한 줄에 두 칸). 칸 수가 날마다 달라 높이를 그때그때 나눈다.
# 띠 칸 안은 세 줄 — 띠 이름 / 출생연도 / 이유. 출생연도를 이름 옆에 붙이면 55세 이상에게 너무 작았다(10/7 견본).
# 오른쪽 끝(x 960~)과 아래 22%(y 1460~)는 비운다(쇼츠 버튼·제목 자리).
TIER_X0, TIER_W, TIER_TOP, TIER_BOTTOM = 60, 900, 304, 1446
TIER_LABEL_W, TIER_GAP, TIER_ROW_GAP, TIER_CHIP_MAX = 124, 12, 16, 156
CSS_TIER = """
.tpill{position:absolute;left:60px;top:104px;}
.ttitle{position:absolute;left:60px;top:176px;width:900px;color:#FFFFFF;font-weight:900;font-size:84px;
  line-height:1.05;letter-spacing:-3px;white-space:nowrap;text-shadow:0 4px 24px rgba(0,0,0,.6);}
.tlab{position:absolute;border-radius:22px;display:flex;flex-direction:column;align-items:center;justify-content:center;
  color:#1A1410;box-shadow:0 8px 26px rgba(0,0,0,.35);will-change:transform;}
.tlab .L{font-weight:900;line-height:.92;}
.tlab .K{font-weight:800;line-height:1.1;}
.tchip{position:absolute;border-radius:20px;background:rgba(10,8,8,.74);border:2px solid rgba(237,217,188,.16);
  will-change:transform;overflow:hidden;}
.tchip.top{border:3px solid var(--tc);background:rgba(10,8,8,.84);}
.tchip .tn{position:absolute;left:18px;color:#FFFFFF;font-weight:900;letter-spacing:-1px;white-space:nowrap;line-height:1;}
.tchip .ty{position:absolute;left:18px;color:rgba(237,217,188,.86);font-weight:700;white-space:nowrap;line-height:1;
  font-variant-numeric:tabular-nums;}
.tchip .tl{position:absolute;left:18px;right:12px;color:#EDD9BC;font-weight:700;white-space:nowrap;line-height:1;
  overflow:hidden;text-overflow:ellipsis;}
.tnone{position:absolute;color:rgba(237,217,188,.6);font-weight:700;display:flex;align-items:center;}
.tfoot{position:absolute;left:60px;width:900px;color:rgba(237,217,188,.78);font-weight:700;font-size:28px;white-space:nowrap;}
"""


# ── 기준 한 줄(2026-10-08, birth_basis.py) — '띠는 입춘부터 · 그 전 생일은 앞 해 띠' · '음력 생일 달로' ──────────
# 댓글 '월생 기준이 양력? 음력?' — 표마다 기준을 화면에 못박는다. 앞에 '기준' 딱지, 표 바로 아래(띠 순위 카드는 제목 아래).
# ★10/8 검토(화면 434가지 실측): 발밑 글을 밀어 내리면 쇼츠 제목 자리(y 1500~)에 들어갔다 → 등급표·궁합표는 표를 BASIS_H
#   만큼 줄여 그 자리에 기준 줄을 넣고, 발밑 글은 원래 높이 그대로. 내 것 찾기 표(grid)는 제목 아래 빈자리(346~470)에 넣는다.
# 900px 한 줄을 넘지 않게 글자 크기를 줄인다.
BASIS_H = 46                     # 기준 줄 높이 + 틈 — 발밑 글이 이만큼 내려간다
CSS_BASIS = """
.basis{position:absolute;left:60px;width:900px;display:flex;align-items:center;gap:12px;white-space:nowrap;
  color:#FFF1D6;font-weight:800;line-height:1.2;text-shadow:0 2px 10px rgba(0,0,0,.7);}
.basis b{flex:none;background:var(--acc,#D97757);color:#0A0808;border-radius:10px;padding:3px 12px;font-size:24px;font-weight:900;
  text-shadow:none;}
"""


def basis_html(gid, text, top):
    """기준 줄 — 딱지 '기준' + 한 줄(칸 너비에 맞춰 28px 에서 줄인다)."""
    if not text:
        return ""
    em = sum(0.56 if c.isdigit() else 0.3 if c in "·., ()~" else 0.6 if c.isascii() else 1.0 for c in str(text)) or 1.0
    fs = int(min(28, (900 - 96) / em))
    return (f'<div class="basis" id="{gid}-basis" style="top:{top:.0f}px;font-size:{fs}px">'
            f'<b>기준</b><span>{esc(text)}</span></div>')


def _em(s):
    """대략 글자 폭(em) — 숫자는 좁고 가운뎃점은 더 좁다."""
    return sum(0.56 if c.isdigit() else 0.3 if c in "·., " else 0.6 if c.isascii() else 1.0 for c in str(s)) or 1.0


def tier_layout(tiers, bottom=None):
    """등급 줄마다 (y, 높이, 칸 줄 수)와 칸 크기·글자 크기. 한 줄에 띠 두 칸. bottom = 표 아래 끝(기본 TIER_BOTTOM)."""
    bottom = TIER_BOTTOM if bottom is None else bottom
    lines = [max(1, (len(t.get("items", [])) + 1) // 2) for t in tiers]
    inner = sum(n - 1 for n in lines) * TIER_GAP
    avail = bottom - TIER_TOP - TIER_ROW_GAP * (len(tiers) - 1) - inner
    ch = min(TIER_CHIP_MAX, avail / max(1, sum(lines)))
    cw = (TIER_W - TIER_LABEL_W - TIER_GAP * 2) / 2
    rows, y = [], TIER_TOP
    for n in lines:
        h = n * ch + (n - 1) * TIER_GAP
        rows.append((y, h, n))
        y += h + TIER_ROW_GAP
    items = [r for t in tiers for r in t.get("items", [])]
    fn, fy, fl = min(60, ch * 0.37), min(32, ch * 0.2), min(32, ch * 0.2)
    room = cw - 36
    for r in items:                                    # 세 줄 각각 칸 너비를 넘지 않게
        yrs = "·".join(f"{v % 100:02d}" for v in r.get("years", [])) + "년생"
        fn = min(fn, room / _em(r.get("animal", "") + "띠"))
        fy = min(fy, room / _em(yrs))
        fl = min(fl, room / _em(r.get("line", "")))
    return {"rows": rows, "ch": ch, "cw": cw, "fn": int(fn), "fy": int(fy), "fl": int(fl), "bottom": y - TIER_ROW_GAP}


# ── 띠 궁합표(2026-10-07, gunghap_card.py) — 12줄 × (내 띠 | 좋은 짝 | 조심할 띠) ──────────
# 줄마다 두 줄 글자(이름/출생연도 · 짝/근거). 줄 이름은 기본 '<띠>띠', label 이 있으면 그것(신년 '끝자리 2' 등), 머리글은 head.
# 이름 밑 작은 글자는 기본 출생연도('…년생'), sub 가 있으면 그것(신년 시리즈 '임인 · 호랑이띠'·'이른 봄' 등 — 2026-10-20). 오른쪽 끝(x 960~)과 아래 22%(y 1460~)는 비운다.
GH_X0, GH_W, GH_TOP, GH_BOTTOM, GH_GAP = 60, 900, 352, 1430, 8
GH_COLS = (0, 300, 630)          # 열 시작(줄 안 x) — 내 띠 · 좋은 짝 · 조심할 띠
CSS_GUNGHAP = """
.gpill2{position:absolute;left:60px;top:104px;}
.ghtitle{position:absolute;left:60px;top:176px;width:900px;color:#FFFFFF;font-weight:900;font-size:84px;
  line-height:1.05;letter-spacing:-3px;white-space:nowrap;text-shadow:0 4px 24px rgba(0,0,0,.6);}
.ghhead{position:absolute;color:rgba(237,217,188,.82);font-weight:800;font-size:28px;white-space:nowrap;}
.ghrow{position:absolute;border-radius:18px;background:rgba(10,8,8,.74);border:2px solid rgba(237,217,188,.14);
  will-change:transform;overflow:hidden;}
.ghrow .a,.ghrow .g,.ghrow .b{position:absolute;white-space:nowrap;line-height:1;font-weight:900;letter-spacing:-1px;}
.ghrow .a{color:#FFFFFF;}
.ghrow .g{color:var(--acc,#E8657A);}
.ghrow .b{color:#9CC3E6;}
.ghrow .s{position:absolute;white-space:nowrap;line-height:1;font-weight:700;color:rgba(237,217,188,.8);
  font-variant-numeric:tabular-nums;}
.ghfoot{position:absolute;left:60px;width:900px;color:rgba(237,217,188,.78);font-weight:700;font-size:26px;white-space:nowrap;}
"""


def gunghap_layout(rows, bottom=None):
    """줄 높이와 글자 크기 — 열 너비를 넘지 않게 함께 줄인다. bottom = 표 아래 끝(기본 GH_BOTTOM)."""
    n = max(1, len(rows))
    rh = ((GH_BOTTOM if bottom is None else bottom) - GH_TOP - GH_GAP * (n - 1)) / n
    widths = (GH_COLS[1] - GH_COLS[0] - 24, GH_COLS[2] - GH_COLS[1] - 16, GH_W - GH_COLS[2] - 20)
    fa, fg, fb = min(44, rh * 0.48), min(40, rh * 0.44), min(36, rh * 0.40)
    fs = max(18, min(24, rh * 0.27))
    em = lambda t: sum(0.56 if c.isdigit() else 0.3 if c in "·., " else 1.0 for c in str(t)) or 1.0
    # 출생연도 줄은 실제 글꼴이 더 넓다(10/7 끝자리 표: 여섯 해 '45·55·…·95년생'이 옆 칸에 붙었다) — 넉넉히 잰다
    em_y = lambda t: sum(0.62 if c.isdigit() else 0.4 if c in "·., " else 1.0 for c in str(t)) or 1.0
    for r in rows:
        fa = min(fa, widths[0] / em(r.get("label") or r.get("animal", "") + "띠"))
        fg = min(fg, widths[1] / em(r.get("good", "")))
        fb = min(fb, widths[2] / em(r.get("bad", "")))
        yrs = r.get("sub") or "·".join(f"{v % 100:02d}" for v in r.get("years", [])) + "년생"
        fs = min(fs, (widths[0] - 16) / em_y(yrs), widths[1] / em(r.get("good_line", "")), widths[2] / em(r.get("bad_line", "")))
    return {"rh": rh, "fa": int(fa), "fg": int(fg), "fb": int(fb), "fs": int(fs)}


# ── '내 것 찾기' 표 (2026-10-02, name_card.py) — 이름 글자 24칸·태어난 달 12칸 ──────────
# 칸 안은 큰 글자(찾는 것) + 작은 글자(한자·순위) + 한 줄. 오른쪽 끝(x 960~)과 아래 22%는 비운다.
GRID_X0, GRID_W, GRID_TOP, GRID_BOTTOM, GRID_GAP = 60, 900, 470, 1440, 14
CSS_GRID = """
.gpill{position:absolute;left:60px;top:96px;}
.gtitle{position:absolute;left:60px;top:176px;width:900px;font-weight:900;font-size:76px;line-height:1.12;
  letter-spacing:-2px;text-shadow:0 4px 24px rgba(0,0,0,.6);}
.gtitle .l1{color:#FFFFFF;display:block;white-space:nowrap;}
.gtitle .l2{color:var(--acc,#D97757);display:block;white-space:nowrap;}
.gcell{position:absolute;border-radius:22px;background:rgba(10,8,8,.72);border:2px solid rgba(237,217,188,.16);
  will-change:transform;overflow:hidden;}
.gcell.hi{border:3px solid var(--acc,#D97757);background:rgba(10,8,8,.82);}
.gcell .gb{position:absolute;left:18px;color:#FFFFFF;font-weight:900;letter-spacing:-1px;white-space:nowrap;line-height:1;}
.gcell .gs{position:absolute;right:16px;color:var(--acc,#D97757);font-weight:800;white-space:nowrap;line-height:1;}
.gcell .gn{position:absolute;left:18px;right:12px;color:rgba(237,217,188,.88);font-weight:700;white-space:nowrap;
  overflow:hidden;text-overflow:ellipsis;line-height:1.1;}
.gfoot{position:absolute;left:60px;width:900px;color:rgba(237,217,188,.72);font-weight:600;font-size:28px;}
"""


# ── '출생연도로 보는 ○○ 나이' 표(2026-10-09, age_card.py) — 출생연도 36칸 3열 × 12줄, 칸 상자 없이 빽빽하게 ──────────
# 경쟁 표(가화만사성·복담·행운백세)가 칸 없이 '60년생 74세'를 깐 한 장이다. 큰 글자가 어르신께 읽히도록 한 줄 80px.
# 제목·알약·기준 줄은 grid 와 같은 자리(기준 줄 = 제목과 표 사이). 오른쪽 끝(x 960~)과 아래 22%(y 1500~)는 비운다.
AGE_X0, AGE_W, AGE_TOP, AGE_BOTTOM = 60, 900, 470, 1440
CSS_AGE = """
.apill{position:absolute;left:60px;top:96px;}
.atitle{position:absolute;left:60px;top:176px;width:900px;font-weight:900;font-size:76px;line-height:1.12;
  letter-spacing:-2px;text-shadow:0 4px 24px rgba(0,0,0,.6);}
.atitle .l1{color:#FFFFFF;display:block;white-space:nowrap;}
.atitle .l2{color:var(--acc,#D97757);display:block;white-space:nowrap;}
.apanel{position:absolute;border-radius:24px;background:rgba(10,8,8,.74);border:2px solid rgba(237,217,188,.14);}
.arow{position:absolute;border-radius:12px;}
.arow.z{background:rgba(237,217,188,.07);}
.atile{position:absolute;border-radius:16px;will-change:transform;}
.acell{position:absolute;display:flex;align-items:baseline;gap:10px;white-space:nowrap;line-height:1;}
.acell .y{color:#FFFFFF;font-weight:800;letter-spacing:-1px;font-variant-numeric:tabular-nums;}
.acell .a{color:var(--acc,#D97757);font-weight:900;letter-spacing:-1px;font-variant-numeric:tabular-nums;}
.afoot{position:absolute;left:60px;width:900px;color:rgba(237,217,188,.72);font-weight:600;font-size:28px;}
"""


def age_layout(n, cols, values=None, fy_max=44, fa_max=50):
    """칸 n개 · cols 열 → 줄 높이·글자 크기·[(x, y)…]. 출생연도와 나이가 한 칸(너비 900/cols)을 넘지 않게.
    values(값 글자들)를 주면 가장 긴 값으로 폭을 잰다(출생연도 3년 복 표 '3년 내내' · '10년 중 6번')."""
    cols = max(1, int(cols))
    rows = max(1, -(-n // cols))
    rh = (AGE_BOTTOM - AGE_TOP) / rows
    cw = AGE_W / cols
    fy = min(fy_max, rh * 0.52)
    fa = min(fa_max, rh * 0.6)
    # '60년생'(숫자 둘 + 한글 둘) + 틈 + '74세'(숫자 둘 + 한글 하나) — 칸 안쪽 여백 36px
    va = max((_bless_em(v) for v in values), default=0.0) if values else 0.56 * 2 + 1
    k = (cw - 36) / (fy * (0.56 * 2 + 2) + 10 + fa * va)
    if k < 1:
        fy, fa = fy * k, fa * k
    xy = [(AGE_X0 + (i % cols) * cw, AGE_TOP + (i // cols) * rh) for i in range(n)]
    return {"rows": rows, "rh": rh, "cw": cw, "fy": int(fy), "fa": int(fa), "xy": xy}


# 출생연도 3년 복 표(2026-12-17, flow_card.py) — 나이 표와 같은 판, 칸 수가 적어(15~32) 글자를 더 크게(두 줄이면 최대 56 · 60px)
YEAR_FY_MAX, YEAR_FA_MAX = 56, 60
# 칸 색(2026-12-22 · noon_card 낮 12시 편) — 칸에 tone 이 있으면 값마다 다른 고운 바탕 + 짙은 글자(같은 복 · 같은 해가 한눈에 모인다). 없으면 예전 그대로
YEAR_TONES = [("#FFE3DC", "#C62412"), ("#DDEBFF", "#1450B8"), ("#DDF5E1", "#13702F"), ("#FFE0EE", "#B3125F"), ("#D9F4F4", "#066A73"),
              ("#ECE3FF", "#5F2DA8"), ("#FFEBCF", "#9A4B00"), ("#EEF3CF", "#4F6200"), ("#ECEFF3", "#44505F")]


def year_layout(sc):
    items = sc.get("cells", [])
    return age_layout(len(items), sc.get("cols", 2), [c.get("age", "") for c in items], YEAR_FY_MAX, YEAR_FA_MAX)


# ── '띠별 아침 덕담표'(2026-10-10, blessing_card.py) — 12띠 표 틀(두 칸 × 여섯 줄) 그대로, 칸마다 덕담 한 줄 ──────────
# 순위 표(card)와 같은 자리·같은 칸 높이(178)·같은 글자(띠 58px · 출생연도 30px), 덕담 한 줄은 36px 이상(표의 한 줄 34px보다 크게).
# 순위 동그라미·점수는 없다(순위가 아니다). 오른쪽 칸 끝은 순위 표와 같은 x 960(쇼츠 버튼 열을 비운다).
# 색은 밝고 고운 쪽(크림 칸 · 짙은 글자) — '마음 편해지는' 결. 배경은 꽃 그림(키비주얼)이 있으면 옅은 막을 덮어 비치게,
# 없으면 CSS 로 그린 분홍·살구 바탕 + 꽃잎 다섯 장 꽃(사진·외부 그림 없이 — 저작권 걱정 없음).
BLESS_X0, BLESS_W, BLESS_TOP, BLESS_BOTTOM, BLESS_GAP = 60, 900, 360, 1498, 14
BLESS_PAD = 24                      # 칸 안쪽 여백(왼쪽·오른쪽)
BLESS_FN, BLESS_FY, BLESS_FL_MAX = 58, 30, 40
# 꾸밈 꽃 — (x, y, 크기, 꽃잎 색, 돌림). 칸 밖 여백(왼쪽·오른쪽 끝·제목 옆·아래 22%)에 둔다 — 글자를 가리지 않는다.
BLESS_FLOWERS = [(-60, -40, 230, "#F6B3C2", 10), (880, 36, 210, "#F9C9B0", 30), (968, 640, 150, "#F4A9BC", 5),
                 (-56, 900, 140, "#F9C9B0", 40), (972, 1180, 130, "#F7BCCB", 20), (40, 1530, 220, "#F4A9BC", 15),
                 (400, 1640, 170, "#F9C9B0", 50), (760, 1520, 240, "#F6B3C2", 25)]
CSS_BLESS = """
.bwrap{position:absolute;inset:0;}
.bfloral{position:absolute;inset:0;background:
  radial-gradient(ellipse at 14% 6%,rgba(255,206,220,.95) 0,rgba(255,206,220,0) 40%),
  radial-gradient(ellipse at 94% 30%,rgba(255,226,196,.9) 0,rgba(255,226,196,0) 36%),
  radial-gradient(ellipse at 6% 62%,rgba(252,210,222,.85) 0,rgba(252,210,222,0) 34%),
  radial-gradient(ellipse at 88% 96%,rgba(255,214,228,.95) 0,rgba(255,214,228,0) 44%),
  linear-gradient(180deg,#FFF4EF 0%,#FCE7E6 46%,#F9EEE4 100%);}
/* 꽃 그림(키비주얼)이 깔렸으면 바탕을 옅게 — 그림이 비친다. 어두운 막(#scrim)도 밝은 막으로 바꾼다 */
#scrim ~ .scene .bfloral{opacity:.40;}
#scrim ~ .scene .bdeco{display:none;}      /* 그림에 꽃이 이미 있다 — CSS 꽃은 그림이 없을 때만 */
#root #scrim{background:linear-gradient(180deg,rgba(255,246,241,.42) 0%,rgba(255,246,241,.16) 22%,
  rgba(255,246,241,.16) 70%,rgba(255,246,241,.40) 100%);}
.bfl{position:absolute;will-change:transform;}
.bfl i{position:absolute;left:32%;top:0;width:36%;height:50%;border-radius:50%;transform-origin:50% 100%;opacity:.92;}
.bfl b{position:absolute;left:39%;top:39%;width:22%;height:22%;border-radius:50%;background:#F6C85F;}
.bpill{position:absolute;left:60px;top:94px;}
.btitle{position:absolute;left:60px;top:186px;width:900px;height:118px;border-radius:30px;padding:0 26px;
  display:flex;align-items:center;background:rgba(255,251,248,.92);box-shadow:0 8px 28px rgba(120,50,70,.14);
  color:#45222E;font-weight:800;font-size:96px;letter-spacing:-3px;white-space:nowrap;line-height:1;}
.btitle em{font-style:normal;color:var(--acc,#D97757);margin-left:.22em;}
.bwrap .basis{width:auto;color:#55283A;text-shadow:none;background:rgba(255,251,248,.86);border-radius:12px;padding:3px 14px 3px 5px;}
.bcell{position:absolute;border-radius:26px;background:rgba(255,252,249,.94);border:2px solid rgba(224,117,138,.30);
  box-shadow:0 6px 20px rgba(110,45,60,.12);will-change:transform;}
.bcell .nm{position:absolute;left:24px;top:14px;color:#3E1F2A;font-weight:800;letter-spacing:-1px;white-space:nowrap;line-height:1.1;}
.bcell .yr{position:absolute;left:24px;top:86px;color:#7A4A57;font-weight:700;white-space:nowrap;line-height:1.1;
  font-variant-numeric:tabular-nums;}
.bcell .ln{position:absolute;left:24px;top:124px;color:#A8324F;font-weight:800;letter-spacing:-1px;white-space:nowrap;line-height:1.1;}
.bcell .bfl{right:18px;top:18px;}
.bwrap ~ .brand{color:rgba(110,45,60,.36);}
"""


def _bless_em(s):
    """대략 글자 폭(em) — 한글 1 · 빈칸 0.4 · 숫자 0.56 · 가운뎃점 0.3 · 그 밖 영문 0.6(넉넉하게 잡는다)."""
    return sum(0.4 if c == " " else 0.56 if c.isdigit() else 0.3 if c in "·.," else 0.6 if c.isascii() else 1.0
               for c in str(s)) or 1.0


def bless_layout(lines):
    """12칸(두 칸 × 여섯 줄) → 칸 크기·[(x, y)…]·글자 크기. 덕담 한 줄은 그날 가장 긴 줄에 맞춰 한 크기로(최대 40px)."""
    n = max(1, len(lines))
    rows = -(-n // 2)
    cw = (BLESS_W - BLESS_GAP) / 2
    ch = (BLESS_BOTTOM - BLESS_TOP - BLESS_GAP * (rows - 1)) / rows
    xy = [(BLESS_X0 + (k % 2) * (cw + BLESS_GAP), BLESS_TOP + (k // 2) * (ch + BLESS_GAP)) for k in range(n)]
    fl = min([BLESS_FL_MAX] + [(cw - 2 * BLESS_PAD) / _bless_em(t) for t in lines])
    return {"cw": cw, "ch": ch, "xy": xy, "fn": BLESS_FN, "fy": BLESS_FY, "fl": int(fl)}


def _flower(size, color, rot, x=None, y=None):
    """꽃잎 다섯 장 꽃(CSS 도형) — 글꼴에 꽃 문자가 없어도 그려진다."""
    pos = f"left:{x}px;top:{y}px;" if x is not None else ""
    petals = "".join(f'<i style="background:{color};transform:rotate({a}deg)"></i>' for a in (0, 72, 144, 216, 288))
    return f'<div class="bfl" style="{pos}width:{size}px;height:{size}px;transform:rotate({rot}deg)">{petals}<b></b></div>'


# ── '말년 지혜 표'(2026-11-15, wisdom_card.py) — 제목 두 줄 + 번호 다섯 줄(큰 글자 한 줄 + 작은 글자 한 줄) ──────────
# 시니어 생활·공감 쇼츠(오늘의 건강명언·마음의 건강)가 쓰는 '한 장 목록' 꼴. 밝은 한지 바탕 · 먹색 글자 · 청록 번호.
# 큰 글자는 다섯 줄 중 가장 긴 줄에 맞춰 한 크기(최대 66px · 어르신 눈높이 — 덕담표 한 줄 40px보다 크게).
# 오른쪽 끝(x 960~)과 아래(y 1460~ 쇼츠 제목 자리)는 비운다. tone 'dont'(아끼면 좋은 말·새는 습관)는 번호가 붉은 흙빛.
WIS_X0, WIS_W, WIS_TOP, WIS_BOTTOM, WIS_GAP = 60, 900, 452, 1404, 18
WIS_BADGE, WIS_PAD = 92, 24             # 번호 동그라미 지름 · 칸 안쪽 여백
WIS_TEXT_X = WIS_PAD + WIS_BADGE + 26   # 글자 시작(칸 안 x)
WIS_FB_MAX, WIS_FS_MAX = 66, 38         # 큰 글자 · 작은 글자 최대
WIS_T1_MAX, WIS_T2_MAX = 78, 92         # 제목 첫 줄 · 둘째 줄 최대
CSS_WISDOM = """
.wwrap{position:absolute;inset:0;}
.wpaper{position:absolute;inset:0;background:
  radial-gradient(ellipse at 12% 4%,rgba(214,232,222,.9) 0,rgba(214,232,222,0) 42%),
  radial-gradient(ellipse at 92% 92%,rgba(236,222,198,.95) 0,rgba(236,222,198,0) 46%),
  linear-gradient(180deg,#FBF6EC 0%,#F5EEDF 52%,#F2E8D6 100%);}
/* 배경 그림(키비주얼)이 깔렸으면 바탕을 옅게 — 그림이 비친다. 어두운 막(#scrim)도 밝은 막으로 바꾼다 */
#scrim ~ .scene .wpaper{opacity:.55;}
#root #scrim{background:linear-gradient(180deg,rgba(251,246,236,.50) 0%,rgba(251,246,236,.22) 24%,
  rgba(251,246,236,.22) 72%,rgba(251,246,236,.46) 100%);}
.wpill{position:absolute;left:60px;top:94px;}
.wtitle{position:absolute;left:60px;top:176px;width:900px;box-sizing:border-box;border-radius:30px;padding:20px 26px 24px;
  background:rgba(255,253,248,.93);box-shadow:0 8px 28px rgba(70,55,30,.14);}
.wtitle .l1{display:block;color:#2B2722;font-weight:800;letter-spacing:-2px;white-space:nowrap;line-height:1.12;}
.wtitle .l2{display:block;color:var(--acc,#2E7D6B);font-weight:900;letter-spacing:-3px;white-space:nowrap;line-height:1.1;}
.witem{position:absolute;border-radius:26px;background:rgba(255,253,248,.95);border:2px solid rgba(46,125,107,.22);
  box-shadow:0 6px 20px rgba(70,55,30,.12);will-change:transform;}
.witem .no{position:absolute;border-radius:50%;background:var(--acc,#2E7D6B);color:#FFFFFF;font-weight:900;
  display:flex;align-items:center;justify-content:center;line-height:1;font-variant-numeric:tabular-nums;}
.witem .wbig{position:absolute;color:#2B2722;font-weight:900;letter-spacing:-1.5px;white-space:nowrap;line-height:1.1;}
.witem .wsm{position:absolute;color:#6E5B45;font-weight:700;letter-spacing:-.5px;white-space:nowrap;line-height:1.15;}
.wfoot{position:absolute;left:60px;width:900px;color:rgba(80,64,44,.78);font-weight:700;font-size:26px;white-space:nowrap;}
.wwrap ~ .brand{color:rgba(70,55,30,.40);}
"""


def _wis_em(s):
    """대략 글자 폭(em) — 한글 1 · 빈칸 0.36 · 숫자 0.56 · 따옴표·가운뎃점·쉼표 0.32 · 그 밖 영문 0.62(넉넉하게)."""
    return sum(0.36 if c == " " else 0.56 if c.isdigit() else 0.32 if c in "\"'·.,?!…" else 0.62 if c.isascii() else 1.0
               for c in str(s)) or 1.0


def wisdom_layout(items, title="", title2=""):
    """다섯 줄 → 칸 높이·[y…]·글자 크기. 큰·작은 글자는 그날 가장 긴 줄에 맞춰 한 크기, 제목도 두 줄 각각 칸 폭에 맞춘다."""
    n = max(1, len(items))
    rh = (WIS_BOTTOM - WIS_TOP - WIS_GAP * (n - 1)) / n
    room = WIS_W - WIS_TEXT_X - WIS_PAD
    fb = min([WIS_FB_MAX, rh * 0.38] + [room / _wis_em(it.get("big", "")) for it in items])
    fs = min([WIS_FS_MAX, rh * 0.22] + [room / _wis_em(it.get("small", "")) for it in items])
    troom = WIS_W - 52
    f1 = min(WIS_T1_MAX, troom / _wis_em(title))
    f2 = min(WIS_T2_MAX, troom / _wis_em(title2))
    ys = [WIS_TOP + k * (rh + WIS_GAP) for k in range(n)]
    return {"rh": rh, "ys": ys, "fb": int(fb), "fs": int(fs), "f1": int(f1), "f2": int(f2), "room": room}


# ── 표 쇼츠 끝인사(2026-10-24, outro.py) — '오늘의 덕담 한마디' + '띠 남기시면 덕담 드려요' ──────────
# 표가 끝난 뒤 2.0~2.5초. 표(마지막 장면)는 그대로 둔 채 그 위에 옅은 막 + 가운데 판 하나 — 배경·색은 표와 같다(음악 없음).
# 판은 x 60~960 · y 약 580~1220 — 쇼츠 오른쪽 버튼 열(x 960~)·아래 제목 자리(y 1460~)·위 검색 줄을 비운다.
# 목소리: 두 문장(덕담 → 초대)을 따로 읽혀 앞뒤 무음을 잘라 붙인다. Supertonic 은 앞뒤에 0.4~0.6초씩 무음이 있어
#   그대로 이으면 4초가 넘는다(10/25 실측). 그래도 2.5초를 넘으면 조금(최대 OUTRO_TEMPO_MAX 배) 빠르게 — 그 이상은 더 빠르게 하지 않고
#   끝인사를 그만큼 늘린다(목소리를 자르지 않는다).
OUTRO_MIN, OUTRO_MAX = 2.0, 2.5      # 끝인사 길이(초)
OUTRO_LEAD, OUTRO_TAIL, OUTRO_GAP = 0.08, 0.08, 0.08   # 목소리 앞 · 뒤 여유 · 두 문장 사이
OUTRO_TEMPO_MAX = 1.18               # 넘칠 때만 · 10/25 실측 76줄은 대개 1.00~1.07배(합성할 때마다 ±0.15초 흔들려 최악 1.16배)
OUTRO_BOX = 820                      # 판 안 글자 폭(판 900 − 안쪽 여백 40 × 2)
OUTRO_F1_MAX, OUTRO_F1_SPLIT, OUTRO_F2 = 128, 108, 72   # 큰 글자 최대 · 이보다 작아지면 두 줄로 · 둘째 줄
# ★12/8~ '내일 1위는 누굴까요? / 내일 또 만나요'(outro.TEASER_FROM · kind 'teaser') — 사용자 12/6 "15초 정도까진 늘어져도
#   괜찮으니 여유 있게": 빠르게 읽지 않고(빠르기 그대로) 목소리가 끝난 뒤에도 글자를 TEASER_HOLD 초 더 둔다. 길이 2.5~3.2초.
TEASER_MIN, TEASER_MAX, TEASER_HOLD = 2.5, 3.2, 0.6
TOTAL_CAP = 20.0                     # 표 쇼츠 한 편 길이 상한(끝인사까지) — 도장 덕에 늘리는 몫만 여기서 멈춘다(목소리는 자르지 않는다)
#   12/6 15초 → 12/7 20초: 사용자 "여유 있게 15~20초 정도 영상 길이가 되면서 말하기" — 표를 읽어 준다(readout.py)
CSS_OUTRO = """
#outro{position:absolute;inset:0;z-index:55;opacity:0;pointer-events:none;}
#outro .ov{position:absolute;inset:0;background:rgba(10,8,8,.80);}
#outro .opanel{position:absolute;left:60px;width:900px;border-radius:40px;padding:52px 40px 58px;text-align:center;
  background:rgba(18,14,12,.94);border:4px solid var(--acc,#D97757);box-shadow:0 18px 60px rgba(0,0,0,.5);will-change:transform;}
#outro .olab{display:inline-block;background:var(--acc,#D97757);color:#0A0808;font-weight:800;font-size:44px;letter-spacing:1px;
  padding:12px 34px;border-radius:999px;line-height:1.1;}
#outro .o1{color:#FFFFFF;font-weight:900;letter-spacing:-2px;line-height:1.14;margin-top:34px;white-space:nowrap;}
#outro .o1 span{display:block;}
#outro .o2{color:var(--acc,#D97757);font-weight:800;letter-spacing:-1px;line-height:1.15;margin-top:38px;white-space:nowrap;
  will-change:transform;}
#outro .bfl{position:absolute;will-change:transform;}
#outro .bfl i{position:absolute;left:32%;top:0;width:36%;height:50%;border-radius:50%;transform-origin:50% 100%;opacity:.92;}
#outro .bfl b{position:absolute;left:39%;top:39%;width:22%;height:22%;border-radius:50%;background:#F6C85F;}
#outro.light .ov{background:rgba(255,247,242,.86);}
#outro.light .opanel{background:rgba(255,252,249,.97);border-color:rgba(224,117,138,.55);box-shadow:0 14px 44px rgba(110,45,60,.18);}
#outro.light .o1{color:#3E1F2A;}
#outro.light .o2{color:#A8324F;}
"""


def _outro_em(s):
    """대략 글자 폭(em) — 한글 1 · 빈칸·쉼표 0.35 · 숫자 0.56 · 그 밖 영문 0.6."""
    return sum(0.35 if c in " ,." else 0.56 if c.isdigit() else 0.6 if c.isascii() else 1.0 for c in str(s)) or 1.0


OUTRO_AUX = ("보세요", "봐요")          # '가 보세요'·'해 봐요'는 한 덩어리 — 그 앞에서 끊지 않는다


def outro_split(text):
    """큰 글자 한 줄 → (줄들, 글자 크기). 한 줄로 OUTRO_F1_SPLIT px 를 못 지키면 두 줄로 나눈다.
    끊는 곳: 쉼표 뒤('입동, / 든든히 드세요') → 아니면 끝 말 앞('따끈한 차 / 드세요' · '꽃구경 / 가 보세요') —
    둘째 줄이 늘 '하세요' 말로 끝나 뜻이 갈리지 않는다. 그래도 글자가 작아지면 두 줄 길이가 고른 곳에서."""
    text = str(text or "").strip()
    one = min(OUTRO_F1_MAX, OUTRO_BOX / _outro_em(text))
    if one >= OUTRO_F1_SPLIT or " " not in text:
        return [text], int(one)
    cuts = [k for k, c in enumerate(text) if c == " "]
    size = lambda k: OUTRO_BOX / max(_outro_em(text[:k]), _outro_em(text[k + 1:]))  # noqa: E731
    words = text.split(" ")
    w = len(words) - 1
    if words[w] in OUTRO_AUX and w >= 2 and words[w - 1][-1] in "아어여가해켜와":    # '쬐어 보세요'(○) · '한번 보세요'(✕)
        w -= 1
    tail = cuts[w - 1]                                        # 끝 말(덩어리) 앞 빈칸
    pref = [k for k in cuts if text[k - 1] == ","] + [tail]
    best = next((k for k in pref if size(k) >= OUTRO_F1_SPLIT), max(cuts, key=size))
    lines = [text[:best].strip(), text[best + 1:].strip()]
    return lines, int(min(OUTRO_F1_MAX, OUTRO_BOX / max(_outro_em(x) for x in lines)))


def outro_timing(durs, kind=None):
    """문장별 말소리 길이(무음 자른 뒤) → (빠르기, 목소리 길이, 끝인사 길이). 길이는 OUTRO_MIN~OUTRO_MAX 를 지키고,
    빠르기가 OUTRO_TEMPO_MAX 에 닿아도 넘치면 그만큼 길어진다(목소리를 자르지 않는다).
    kind 'teaser'(12/8~)는 여유 있게 — 빠르게 하지 않고 TEASER_MIN~TEASER_MAX · 목소리 뒤 TEASER_HOLD 초."""
    mn, mx, tail, tmax = ((TEASER_MIN, TEASER_MAX, TEASER_HOLD, 1.0) if kind == "teaser"
                          else (OUTRO_MIN, OUTRO_MAX, OUTRO_TAIL, OUTRO_TEMPO_MAX))
    speech = sum(durs) + OUTRO_GAP * max(0, len(durs) - 1)
    room = mx - OUTRO_LEAD - tail
    tempo = 1.0 if speech <= room else min(tmax, speech / room)
    vo = speech / tempo
    return round(tempo, 3), round(vo, 3), round(max(mn, OUTRO_LEAD + vo + tail), 2)


def table_min_total(min_total, intro=None, outro_dur=0.0):
    """표를 붙잡아 둘 최소 길이(초). 도장이 표를 덮는 시간(hold + fade)만큼 더 둬서 도장이 걷힌 뒤에도
    원래 읽을 시간을 다 준다(사용자 12/6 "여유 있게") — 다만 끝인사까지 TOTAL_CAP 을 넘지 않는 데까지만.
    원래 최소 길이보다 줄이지는 않는다."""
    min_total = float(min_total or 0)
    if not intro or not min_total:
        return min_total
    cover = float(intro.get("hold") or 0) + float(intro.get("fade") or 0)
    return round(max(min_total, min(min_total + cover, TOTAL_CAP - float(outro_dur or 0))), 2)


def outro_html(o, light=False):
    lines, f1 = outro_split(o.get("line1", ""))
    f2 = int(min(OUTRO_F2, OUTRO_BOX / _outro_em(o.get("line2", ""))))
    h = 52 + 58 + 70 + 34 + len(lines) * f1 * 1.14 + 38 + f2 * 1.15          # 판 높이(안쪽 여백 · 알약 · 두 글자)
    top = int(max(520, 900 - h / 2))                                          # 가운데 900 — 아래 끝이 1250 을 넘지 않게
    c1, c2 = ("#F4A9BC", "#F9C9B0")
    deco = _flower(86, c1, 12, -26, -30) + _flower(70, c2, 40, 812, -24)    # 오른쪽 꽃도 x 960(버튼 열) 안쪽
    o1 = "".join(f"<span>{esc(x)}</span>" for x in lines)
    return (f'<div id="outro" class="{"light" if light else "dark"}"><div class="ov"></div>'
            f'<div class="opanel" style="top:{top}px">{deco}<div class="olab">{esc(o.get("label", ""))}</div>'
            f'<div class="o1" style="font-size:{f1}px">{o1}</div>'
            f'<div class="o2" style="font-size:{f2}px">{esc(o.get("line2", ""))}</div></div></div>\n')


def outro_js(o):
    S, dur = float(o["start"]), float(o["dur"])
    t2 = float(o.get("t2", 1.0))                    # 둘째 문장(초대)을 읽기 시작하는 때(끝인사 시작부터)
    return "\n".join([
        f'tl.fromTo("#outro",{{opacity:0}},{{opacity:1,duration:0.22,ease:"power1.out"}},{S:.2f});',
        f'tl.fromTo("#outro .opanel",{{scale:0.94,y:30}},{{scale:1,y:0,duration:0.38,ease:"back.out(1.7)"}},{S:.2f});',
        f'tl.to("#outro .o2",{{scale:1.06,duration:0.2,ease:"sine.inOut",yoyo:true,repeat:1}},{S + t2:.2f});',
        f'tl.to("#outro .bfl",{{rotation:"+=30",duration:{dur:.2f},ease:"none"}},{S:.2f});',
    ])


# ── 끝인사 띠(2026-12-17 · table_fx 날) — 표를 덮지 않고 제목 자리(위 84~ · 높이 260 안)에만 내려온다 ──────────
#   07 12절 다음 후보 ② '끝 카드가 표를 덮지 않게'. 칸은 360 부터라 띠 아래 끝(84 + 260 = 344)이 칸에 닿지 않는다.
BANNER_TOP, BANNER_H, BANNER_W = 84, 260, 1000
CSS_OUTRO_BANNER = """
#outro.banner{inset:auto;left:40px;top:84px;width:1000px;height:260px;}
#outro.banner .opanel{left:0;top:0;width:1000px;height:260px;padding:0 30px;border-radius:36px;border-width:5px;
  display:flex;flex-direction:column;align-items:center;justify-content:center;background:rgba(22,15,10,.95);}
#outro.banner .o1{margin-top:0;line-height:1.05;}
#outro.banner .o2{margin-top:14px;}
"""


def outro_banner_sizes(o):
    """(큰 줄 px, 작은 줄 px) — 띠 안 940px 한 줄씩."""
    room = BANNER_W - 60
    f1 = int(min(96, room / _outro_em(o.get("line1", ""))))
    f2 = int(min(54, room / _outro_em(o.get("line2", ""))))
    return f1, f2


def outro_banner_html(o):
    f1, f2 = outro_banner_sizes(o)
    return (f'<div id="outro" class="banner"><div class="opanel">'
            f'<div class="o1" style="font-size:{f1}px">{esc(o.get("line1", ""))}</div>'
            f'<div class="o2" style="font-size:{f2}px">{esc(o.get("line2", ""))}</div></div></div>\n')


def outro_banner_js(o):
    S = float(o["start"])
    t2 = float(o.get("t2", 1.0))
    return "\n".join([
        f'tl.fromTo("#outro",{{opacity:0,y:-40}},{{opacity:1,y:0,duration:0.3,ease:"back.out(1.6)"}},{S:.2f});',
        f'tl.to("#outro .o2",{{scale:1.06,duration:0.2,ease:"sine.inOut",yoyo:true,repeat:1}},{S + t2:.2f});',
    ])


def _trim_silence(src, dst):
    """앞뒤 무음을 자른다(가운데 쉼은 그대로) · 모노 44.1kHz wav."""
    sh([FFMPEG, "-y", "-i", src, "-af",
        "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03,areverse,"
        "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.06,areverse,"
        "aresample=44100,aformat=sample_fmts=s16:channel_layouts=mono", dst])
    return dst


def outro_audio(o, workdir):
    """끝인사 목소리 — 문장마다 합성 → 무음 자르기 → 틈(OUTRO_GAP)을 두고 이어 붙이고 필요하면 조금 빠르게."""
    spk = SPEAKERS["byeolha"]
    parts = []
    for k, text in enumerate(o.get("vo") or []):
        raw = synth_vo(text, os.path.join(workdir, f"vo_outro{k}"), voice=spk["voice"], preset=spk["preset"])
        parts.append(_trim_silence(raw, os.path.join(workdir, f"vo_outro{k}_trim.wav")))
    if not parts:
        return None
    durs = [probe_dur(p) for p in parts]
    kind = o.get("kind")
    tempo, _, dur = outro_timing(durs, kind)
    ins, chain = [], []
    for k, p in enumerate(parts):
        ins += ["-i", p]
        chain.append(f"[{k}]apad=pad_dur={OUTRO_GAP if k < len(parts) - 1 else 0}[p{k}]")
    fc = (";".join(chain) + ";" + "".join(f"[p{k}]" for k in range(len(parts)))
          + f"concat=n={len(parts)}:v=0:a=1[c];[c]atempo={tempo:.3f}[o]")
    out = os.path.join(workdir, "vo_outro.wav")
    sh([FFMPEG, "-y", *ins, "-filter_complex", fc, "-map", "[o]", out])
    vo = probe_dur(out)
    dur = max(dur, round(OUTRO_LEAD + vo + (TEASER_HOLD if kind == "teaser" else OUTRO_TAIL), 2))   # 실제 길이로 한 번 더 — 목소리가 잘리지 않게
    return {"vo": out, "vo_dur": round(vo, 2), "tempo": tempo, "dur": dur,
            "t2": round(OUTRO_LEAD + (durs[0] + OUTRO_GAP) / tempo, 2) if len(durs) > 1 else OUTRO_LEAD}


# ── 표 쇼츠 첫 1초 도장(2026-12-06, intro.py) — '오늘 1위' 도장 + 띵 소리 + "왕별이 운세!" ──────────
# 첫 화면(= 피드에서 처음 보이는 장면)에 그날 1위가 찍혀 있다가 INTRO_HOLD 초 뒤 걷힌다. 표는 그 밑에서 그대로 시작한다.
# ★0초 화면에 다 보여야 한다 — 막은 처음부터 불투명(opacity 1)이고, 도장만 살짝 커졌다가 '쾅' 자리 잡는다.
# 판은 끝인사와 같은 자리(x 60~960 · y 약 470~1250) — 오른쪽 버튼 열·위 검색 줄·아래 제목 자리를 비운다.
INTRO_BOX = 820
INTRO_BIG_MAX, INTRO_HEAD_MAX, INTRO_DATE = 170, 76, 46
CSS_INTRO = """
#intro{position:absolute;inset:0;z-index:60;opacity:1;pointer-events:none;}
#intro .iv{position:absolute;inset:0;background:rgba(10,8,8,.84);}
#intro .ipanel{position:absolute;left:60px;width:900px;border-radius:40px;padding:48px 40px 56px;text-align:center;
  background:rgba(18,14,12,.95);border:5px solid var(--acc,#D97757);box-shadow:0 18px 60px rgba(0,0,0,.5);}
#intro .idate{display:inline-block;font-size:46px;font-weight:800;color:#0A0808;background:var(--acc,#D97757);
  padding:12px 30px;border-radius:999px;line-height:1.1;white-space:nowrap;}
#intro .ihead{font-weight:900;color:var(--acc,#D97757);letter-spacing:-1px;line-height:1.15;margin-top:34px;white-space:nowrap;}
#intro .irow{display:flex;align-items:center;justify-content:center;gap:48px;margin-top:30px;}
#intro .iseal{flex:none;display:inline-block;background:#C8102E;color:#FFFFFF;font-weight:900;font-size:92px;line-height:1;
  padding:22px 26px;border-radius:22px;border:6px solid #FFE3E3;box-shadow:0 0 0 6px #C8102E,0 14px 34px rgba(0,0,0,.45);
  transform:rotate(-6deg);will-change:transform;}
#intro .istar{flex:none;width:120px;height:120px;background:#F6C85F;will-change:transform;
  clip-path:polygon(50% 0%,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%);}
#intro .ibig{font-weight:900;color:#FFFFFF;letter-spacing:-3px;line-height:1.08;white-space:nowrap;will-change:transform;}
#intro .ibig span{display:block;}
#intro .irow.stack{flex-direction:column;gap:38px;}
#intro.light .iv{background:rgba(255,247,242,.88);}
#intro.light .ipanel{background:rgba(255,252,249,.98);border-color:#E0758A;box-shadow:0 14px 44px rgba(110,45,60,.18);}
#intro.light .ibig{color:#3E1F2A;}
#intro.light .ihead{color:#A8324F;}
"""


INTRO_ONE_MIN = 112                   # 도장 옆 한 줄로 이 크기를 못 지키면 → 도장을 위로 올리고 큰 글자는 판 폭 전체(두 줄까지)


def intro_layout(st):
    """(큰 글자 줄들, 큰 글자 px, 머리말 px, 쌓기) — 짧으면 [도장 큰 글자] 한 줄, 길면 도장 위 · 큰 글자 아래(두 줄까지)."""
    big = str(st.get("big", "")).strip()
    head = int(min(INTRO_HEAD_MAX, INTRO_BOX / _outro_em(st.get("head", "") or "가")))
    side = 255 if st.get("seal") else 175         # 도장(약 205px)·별 + 사이 48px — 0초에 1.2배로 커져 있어도 글자를 덮지 않게
    one = min(INTRO_BIG_MAX, (INTRO_BOX - side) / _outro_em(big))
    if one >= INTRO_ONE_MIN:
        return [big], int(one), head, False
    full = min(INTRO_BIG_MAX, INTRO_BOX / _outro_em(big))
    cuts = [k for k, c in enumerate(big) if c == " "]
    best = ([big], full)
    for k in cuts:
        parts = [big[:k].strip(), big[k + 1:].strip()]
        f = min(INTRO_BIG_MAX, INTRO_BOX / max(_outro_em(x) for x in parts))
        if f > best[1] * 1.15:                      # 두 줄이 꽤 커질 때만 나눈다
            best = (parts, f)
    return best[0], int(best[1]), head, True


def intro_sizes(st):
    """(큰 글자 px, 머리말 px)."""
    _, big, head, _ = intro_layout(st)
    return big, head


def intro_html(st, light=False):
    lines, big, head, stacked = intro_layout(st)
    bh = len(lines) * big * 1.08
    h = 48 + 56 + 60 + (34 + head * 1.15 if st.get("head") else 0) + 30 + (150 + 38 + bh if stacked else max(bh, 150))
    top = int(max(470, 880 - h / 2))
    mark = (f'<span class="iseal">{esc(st["seal"])}</span>' if st.get("seal") else '<span class="istar"></span>')
    hd = f'<div class="ihead" style="font-size:{head}px">{esc(st["head"])}</div>' if st.get("head") else ""
    bg = "".join(f"<span>{esc(x)}</span>" for x in lines)
    row = (f'<div class="irow stack">{mark}<div class="ibig" style="font-size:{big}px">{bg}</div></div>' if stacked else
           f'<div class="irow">{mark}<div class="ibig" style="font-size:{big}px">{bg}</div></div>')
    return (f'<div id="intro" class="{"light" if light else "dark"}"><div class="iv"></div>'
            f'<div class="ipanel" style="top:{top}px"><div class="idate">{esc(st.get("date_line", ""))}</div>{hd}'
            f'{row}</div></div>\n')


def intro_js(st):
    hold, fade = float(st.get("hold", 1.0)), float(st.get("fade", 0.25))
    return "\n".join([
        'tl.set("#intro",{opacity:1},0);',
        'tl.fromTo("#intro .iseal,#intro .istar",{scale:1.2,rotation:-12},{scale:1,rotation:-6,duration:0.22,ease:"back.out(3)"},0.02);',
        'tl.fromTo("#intro .ibig",{scale:1.08},{scale:1,duration:0.25,ease:"power2.out"},0);',
        f'tl.to("#intro",{{opacity:0,duration:{fade:.2f},ease:"power1.in"}},{hold:.2f});',
    ])


def intro_chime(workdir):
    """0초에 울리는 짧은 '띵'(E6 + B6 + E7 배음 · 0.9초에 사라짐) — 음원 파일 없이 ffmpeg 로 만든다."""
    out = os.path.join(workdir, "intro_chime.wav")
    expr = ("0.30*sin(2*PI*1318.5*t)*exp(-5*t)+0.16*sin(2*PI*1975.5*t)*exp(-7*t)"
            "+0.08*sin(2*PI*2637*t)*exp(-10*t)")
    sh([FFMPEG, "-nostdin", "-y", "-f", "lavfi", "-i", f"aevalsrc={expr}:s=48000:d=0.9",
        "-af", "afade=t=in:d=0.004,aformat=sample_fmts=s16:channel_layouts=mono", out])
    return out


# ── 소식 '10초 한 장' (2026-10-04, news_card.py) — 정치 찬반 · 주식 성적표 · AI 체크리스트 · 요점 ──────────
# 위에서 아래로 흐르는 한 기둥(flex). 오른쪽 끝(x 960~)과 아래 22%(y 1500~)는 비운다.
# ▲▼·✓·○× 는 글꼴마다 없을 수 있어 CSS 도형으로 그린다(리눅스 러너에서 네모로 나오지 않게).
NEWS_X, NEWS_TOP, NEWS_W, NEWS_BOTTOM = 60, 96, 900, 1460
CSS_NEWS = """
.nwrap{position:absolute;left:60px;top:96px;width:900px;display:flex;flex-direction:column;gap:20px;}
.nwrap .ntitle{font-weight:900;line-height:1.1;letter-spacing:-2px;color:#FFFFFF;text-shadow:0 4px 24px rgba(0,0,0,.6);}
.nwrap .ntitle span{display:block;white-space:nowrap;}
.nwrap .nt2{font-weight:900;color:var(--acc,#D97757);line-height:1.15;letter-spacing:-1px;margin-top:-6px;
  white-space:nowrap;text-shadow:0 4px 24px rgba(0,0,0,.6);}
.nbox{border-radius:24px;background:rgba(10,8,8,.8);border:2px solid rgba(237,217,188,.16);padding:22px 30px;}
.nbig .nl{font-size:34px;font-weight:800;color:rgba(237,217,188,.85);}
.nbig .nn{font-weight:900;letter-spacing:-3px;line-height:1.05;color:#FFFFFF;white-space:nowrap;}
.nbig .nn small{font-size:52px;margin-left:8px;color:var(--acc,#D97757);letter-spacing:-1px;}
.nbig .ns{font-size:34px;font-weight:700;color:rgba(237,217,188,.9);word-break:keep-all;}
.nbig .ns b,.nbul b{color:var(--acc,#D97757);}
.nsides{display:flex;gap:20px;}
.nside{flex:1;min-width:0;border-radius:24px;background:rgba(10,8,8,.82);padding:22px 26px;border:4px solid #3FB6A8;}
.nside.b{border-color:#E8954A;}
.nside .h{font-size:36px;font-weight:800;margin-bottom:10px;color:#3FB6A8;}
.nside.b .h{color:#E8954A;}
.nside .q{font-weight:900;line-height:1.18;letter-spacing:-1px;color:#FFFFFF;word-break:keep-all;}
.nrow{display:flex;align-items:center;gap:20px;}
.nrow .k{flex:1;min-width:0;font-size:46px;font-weight:900;color:#FFFFFF;word-break:keep-all;line-height:1.15;}
.nrow .k small{display:block;font-size:28px;font-weight:700;color:rgba(237,217,188,.75);margin-top:4px;}
.nrow .v{flex:none;font-size:60px;font-weight:900;letter-spacing:-1px;white-space:nowrap;color:var(--acc,#D97757);}
.nrow .v.up,.nbig .nn.up{color:#FF5A4F;}
.nrow .v.down,.nbig .nn.down{color:#4F8CFF;}
.tri{display:inline-block;width:0;height:0;border-left:17px solid transparent;border-right:17px solid transparent;
  margin-right:12px;vertical-align:middle;position:relative;top:-6px;}
.tri.up{border-bottom:30px solid currentColor;}
.tri.down{border-top:30px solid currentColor;}
.nchk{display:flex;align-items:center;gap:22px;font-size:48px;font-weight:900;color:#FFFFFF;word-break:keep-all;line-height:1.2;}
.nchk .ck{flex:none;width:70px;height:70px;border-radius:16px;background:#3FB6A8;position:relative;}
.nchk .ck:after{content:"";position:absolute;left:23px;top:9px;width:18px;height:36px;
  border-right:9px solid #0D0C0B;border-bottom:9px solid #0D0C0B;transform:rotate(45deg);}
.nlab{font-size:36px;font-weight:800;color:rgba(237,217,188,.85);}
.nbul{display:flex;gap:18px;font-size:46px;font-weight:800;color:#FFFFFF;line-height:1.2;word-break:keep-all;}
.nbul .dot2{flex:none;width:16px;height:16px;border-radius:50%;background:var(--acc,#D97757);margin-top:20px;}
.nverd{border-radius:24px;background:var(--acc,#D97757);color:#111111;padding:20px 28px;font-size:48px;font-weight:900;
  line-height:1.2;word-break:keep-all;}
.nverd small{display:block;font-size:28px;font-weight:800;opacity:.75;margin-bottom:4px;}
.nox{display:flex;gap:20px;}
.nox div{flex:1;display:flex;align-items:center;justify-content:center;gap:20px;border-radius:24px;
  background:rgba(255,255,255,.1);padding:20px 0;font-size:56px;font-weight:900;color:#FFFFFF;}
.nox .o{width:52px;height:52px;border-radius:50%;border:9px solid #FF5A4F;box-sizing:border-box;}
.nox .x{font-size:84px;line-height:.7;color:#4F8CFF;font-weight:900;}
.nask{text-align:center;font-size:44px;font-weight:800;color:var(--acc,#D97757);}
.nshare{text-align:center;border-radius:24px;border:3px dashed var(--acc,#D97757);padding:18px;font-size:44px;
  font-weight:900;color:var(--acc,#D97757);}
.nfoot{font-size:28px;font-weight:600;color:rgba(237,217,188,.72);}
"""


def _em(s):
    return sum(0.6 if ch_.isascii() else 1.0 for ch_ in str(s)) or 1.0


def _tri(d):
    return f'<i class="tri {d}"></i>' if d in ("up", "down") else ""


def news_html(gid, sc):
    """소식 한 장. 칸마다 id({gid}-n{k})를 달아 차례로 톡 튀게 한다."""
    W_ = NEWS_W
    items, k = [], [0]

    def box(html, cls="nbox"):
        items.append(f'<div class="{cls}" id="{gid}-n{k[0]}">{html}</div>')
        k[0] += 1

    lines = sc.get("title") or []
    tf = int(max(58, min(84, (W_ - 10) / max(_em(x) for x in lines)))) if lines else 84
    head = f'<div class="ntitle" style="font-size:{tf}px">' + "".join(f"<span>{esc(x)}</span>" for x in lines) + "</div>"
    t2 = sc.get("title2") or ""
    if t2:
        head += f'<div class="nt2" style="font-size:{int(max(42, min(62, (W_ - 10) / _em(t2))))}px">{esc(t2)}</div>'
    pill = f'<div><span class="pill" id="{gid}-pill"><span class="dot"></span>{esc(sc.get("pill", ""))}</span></div>'
    big = sc.get("big")
    lay = sc.get("layout", "bullets")
    if big and lay != "board":
        nf = int(max(72, min(116, (W_ - 120) / (_em(big.get("num", "")) + 0.5 * _em(big.get("unit", "")) + 0.5))))
        d = big.get("dir", "flat")
        box((f'<div class="nl">{esc(big.get("label", ""))}</div>' if big.get("label") else "")
            + f'<div class="nn {d}" style="font-size:{nf}px">{_tri(d)}{esc(big.get("num", ""))}'
            + f'<small>{esc(big.get("unit", ""))}</small></div>'
            + (f'<div class="ns">{_allow_b(big.get("sub", ""))}</div>' if big.get("sub") else ""), "nbox nbig")
    if lay == "debate":
        sd = sc.get("sides") or []
        qf = int(max(40, min(54, 380 / max([_em(x.get("q", "")) / 2.2 for x in sd] + [1]))))
        box('<div class="nsides">' + "".join(
            f'<div class="nside {"ab"[j]}"><div class="h">{esc(x.get("h", ""))}</div>'
            f'<div class="q" style="font-size:{qf}px">“{esc(x.get("q", ""))}”</div></div>' for j, x in enumerate(sd[:2]))
            + "</div>", "nsides-wrap")
    elif lay == "board":
        for r in sc.get("rows") or []:
            box(f'<div class="nrow"><div class="k">{esc(r.get("k", ""))}'
                + (f'<small>{esc(r.get("s", ""))}</small>' if r.get("s") else "") + "</div>"
                + f'<div class="v {r.get("dir", "flat")}">{_tri(r.get("dir"))}{esc(r.get("v", ""))}</div></div>')
    elif lay == "check":
        for x in sc.get("items") or []:
            box(f'<div class="nchk"><span class="ck"></span>{esc(x)}</div>')
    else:
        lab = sc.get("label") or ""
        if lab and lab != t2:
            items.append(f'<div class="nlab">{esc(lab)}</div>')
        for x in sc.get("items") or []:
            box(f'<div class="nbul"><span class="dot2"></span><span>{_allow_b(x)}</span></div>')
    if sc.get("verdict"):
        items.append(f'<div class="nverd" id="{gid}-verd"><small>한 줄 정리</small>{esc(sc["verdict"])}</div>')
    if sc.get("ox"):
        o, x = (sc["ox"] + ["", ""])[:2]
        items.append(f'<div class="nox" id="{gid}-ox"><div><span class="o"></span>{esc(o)}</div>'
                     f'<div><span class="x">×</span>{esc(x)}</div></div>')
        if sc.get("ask"):
            items.append(f'<div class="nask">{esc(sc["ask"])}</div>')
    if sc.get("share"):
        items.append(f'<div class="nshare" id="{gid}-share">{esc(sc["share"])}</div>')
    if sc.get("foot"):
        items.append(f'<div class="nfoot">{esc(sc["foot"])}</div>')
    return f'<div class="nwrap" id="{gid}-nw">' + pill + head + "".join(items) + "</div>", k[0]


def grid_layout(n, cols):
    """칸 n개 · cols 열 → (칸 너비, 칸 높이, [(x, y)…])."""
    cols = max(1, int(cols))
    rows = max(1, -(-n // cols))
    cw = (GRID_W - GRID_GAP * (cols - 1)) / cols
    ch = min(260.0, (GRID_BOTTOM - GRID_TOP - GRID_GAP * (rows - 1)) / rows)
    xy = [(GRID_X0 + (k % cols) * (cw + GRID_GAP), GRID_TOP + (k // cols) * (ch + GRID_GAP)) for k in range(n)]
    return cw, ch, xy


def top_hook_on(topic=None):
    if os.environ.get("TOP_HOOK", "1") in ("0", "false", "False"):
        return False
    t = (topic or "").strip().lower()
    return not any(t.startswith(k) for k in ("fortune", "horoscope", "zodiac", "star", "luck", "love"))


def card_cell_xy(k):
    """k 번째(0부터) 칸의 왼쪽 위 좌표 — 1·2위가 윗줄, 행 우선."""
    return CARD_X[k % 2], CARD_TOP + (k // 2) * (CARD_H + CARD_GAP)


# 진행자를 세우는 토픽(접두사 매칭). 정치·주식·경제는 ★뺀다 (2026-09-27)
# 유튜브 수익 창출 정책(2026-07 개정, Help 1311392)은 건강·법률·★금융·정치 정보를 전달하는
# 'AI 생성 페르소나' 채널을 수익 창출 불가로 명시한다. 별이·별하는 AI 이미지 + 합성 음성이라
# 여기에 해당할 수 있다 → 그 토픽에서는 진행자 없이 기존 화면(단일 내레이션)으로 나간다.
# 바꾸기: 레포 변수 PRESENTER_TOPICS (쉼표 구분). 비우면 아래 기본값.
PRESENTER_TOPICS_DEFAULT = "fortune,horoscope,zodiac,star,luck,love"
# ★레포 변수로도 못 켜는 토픽(접두사). AI 소식은 정보 전달 뉴스라 AI 진행자·아바타를 세우지 않는다
#   (2026-09-30 정책 결정 — 위 수익 창출 정책의 'AI 생성 페르소나' 위험을 새 토픽에서 다시 만들지 않는다).
PRESENTER_NEVER = ("ai",)


def presenter_topics():
    raw = (os.environ.get("PRESENTER_TOPICS") or "").strip() or PRESENTER_TOPICS_DEFAULT
    return [t.strip().lower() for t in raw.split(",") if t.strip()]


def presenter_on(topic=None):
    """진행자 이미지 두 장이 다 있고 PRESENTER=1 이면 켠다(기본 꺼짐).

    topic 을 주면 PRESENTER_TOPICS 에 든 토픽(접두사 매칭)일 때만 켠다.
    topic=None 은 토픽 검사를 건너뛴다(이미지·스위치만 본다).
    """
    if os.environ.get("PRESENTER", "0") not in ("1", "true", "True", "on"):
        return False  # 기본 꺼짐 — PRESENTER=1 일 때만 켠다(2026-09-29)
    if topic is not None:
        t = (topic or "").strip().lower()
        if any(t == k or t.startswith(k + "_") for k in PRESENTER_NEVER):
            return False
        if not any(t == k or t.startswith(k) for k in presenter_topics()):
            return False
    return all(os.path.exists(os.path.join(PRESENTER_DIR, f"{k}.png")) for k in SPEAKERS)


def assign_speakers(scenes, duo=True):
    """장면마다 말하는 사람. 별하부터 번갈아. duo=False 면 별하 혼자."""
    for i, sc in enumerate(scenes):
        sc["_spk"] = "byeori" if (duo and i % 2 == 1) else "byeolha"
    return scenes


def presenter_html(brand):
    pcs = "".join(f'<div class="pc" id="pr-{k}"><img src="assets/presenter/{k}.png" alt=""/></div>'
                  for k in SPEAKERS)
    nms = "".join(f'<span class="nm" id="nm-{k}">{esc(v["name"])}</span>' for k, v in SPEAKERS.items())
    return (f'<div id="pr">{pcs}<div id="desk"><span class="dot"></span>'
            f'<span class="t">{esc(brand)}</span>{nms}</div></div>\n')


def presenter_js(scenes, total):
    out = ['tl.set("#pr .pc",{filter:"brightness(1)",scale:1},0);',
           # 첫 프레임부터 자리에 있다(아래서 올라오는 0.7초 동안 빈 자리였다) — 살짝 튀기만 한다
           'tl.fromTo("#pr",{y:24},{y:0,duration:0.35,ease:"back.out(2)"},0);']
    half = 0.17
    for sc in scenes:
        sp = sc.get("_spk", "byeolha")
        ot = "byeori" if sp == "byeolha" else "byeolha"
        S = sc["start"]
        out.append(f'tl.to("#pr-{sp}",{{scale:1.05,filter:"brightness(1)",duration:0.25,ease:"power2.out"}},{S:.2f});')
        out.append(f'tl.to("#pr-{ot}",{{scale:0.93,filter:"brightness(0.62)",duration:0.25,ease:"power2.out"}},{S:.2f});')
        out.append(f'tl.to("#nm-{sp}",{{opacity:1,duration:0.2}},{S:.2f});')
        out.append(f'tl.to("#nm-{ot}",{{opacity:0,duration:0.2}},{S:.2f});')
        # 말하는 동안 몸이 들썩인다(립싱크 대신). clip = 음성 + PAD + 0.5 이므로 거꾸로 음성 길이를 잡는다
        talk = max(0.6, sc["clip"] - PAD - 0.6)
        reps = int(talk / (2 * half)) * 2 - 1
        if reps >= 1:
            out.append(f'tl.to("#pr-{sp} img",{{y:-9,duration:{half},ease:"sine.inOut",yoyo:true,repeat:{reps}}},{S + 0.3:.2f});')
        # 장면 중간에 한 번 톡 튄다 — 3초마다 뭔가 움직여야 넘기지 않는다
        out.append(f'tl.to("#pr-{sp}",{{y:-26,duration:0.16,ease:"power2.out",yoyo:true,repeat:1}},{S + 0.3 + talk * 0.55:.2f});')
    # 마지막엔 둘 다 앞으로 — 댓글 유도 장면에서 같이 묻는 느낌
    end = max(0.0, total - 1.6)
    out.append(f'tl.to("#pr .pc",{{scale:1.03,filter:"brightness(1)",duration:0.3,ease:"power2.out"}},{end:.2f});')
    out.append(f'tl.to("#pr .pc",{{y:-20,duration:0.18,ease:"power2.out",yoyo:true,repeat:1,stagger:0.12}},{end + 0.3:.2f});')
    return "\n".join(out)


def esc(s):
    return (s or "").replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def _allow_b(s):
    # <b>..</b> 만 허용
    return esc(s).replace("&lt;b&gt;", "<b>").replace("&lt;/b&gt;", "</b>").replace("&lt;br/&gt;", "<br/>")


# ── 글자 맞춤 헬퍼 ────────────────────────────────────────
def _fit(kind, text, box=BOX, big="", big_ratio=1.0, esc_fn=None):
    """FIT 표대로 크기를 정하고 <br/> 로 줄을 박은 HTML 을 돌려준다."""
    base, mn, ml = FIT[kind]
    px, lines = TF.fit(text, box, base, min_px=mn, max_lines=ml,
                       big=big, big_ratio=big_ratio)
    e = esc_fn or esc
    return px, "<br/>".join(e(ln) for ln in lines)


def _uniform(kind, texts, box=BOX, big="", big_ratio=1.0):
    """여러 줄/여러 항목의 크기를 ★가장 작은 값으로 통일한다.

    항목마다 크기가 다르면 글자가 들쭉날쭉해 보인다 — 훅 3줄, 키포인트 목록처럼
    나란히 놓이는 것들은 크기가 같아야 정렬이 깔끔하다.
    """
    base, mn, ml = FIT[kind]
    sizes = [TF.fit(t, box, base, min_px=mn, max_lines=ml,
                    big=(big if big and big in t else ""), big_ratio=big_ratio)[0]
             for t in texts if t]
    return min(sizes) if sizes else base


def _words(line, hl="", hl_html="", state=None, esc_fn=None, cls="w"):
    """어절마다 <span class="w"> — 단어 단위로 툭툭 튀어나오는 등장용.

    ★공백을 span ★안에 넣는다. 밖에 두면 줄바꿈이 span 경계에서 일어나
    keep-all 이 무의미해진다.
    ★<b> 가 든 텍스트에는 쓰지 마라 — 어절 경계에서 태그가 갈라져 중첩이 깨진다.
    """
    e = esc_fn or esc
    out = []
    for w, sp in TF.tokens(line, hl):
        inner = e(w)
        if hl and hl_html and state is not None and not state["used"] and hl in w:
            inner = inner.replace(e(hl), hl_html.format(e(hl)), 1)
            state["used"] = True
        # ★공백은 원문에 있었을 때만 넣는다 — 하이라이트가 어절 중간을 끊는 경우
        #   없던 띄어쓰기가 생기면 "몇 번째 였나요?" 처럼 글이 틀어진다.
        out.append(f'<span class="{cls}">{inner}{"&nbsp;" if sp else ""}</span>')
    return "".join(out)


# ── 장면 HTML ─────────────────────────────────────────────
def scene_html(i, sc, acc):
    t = sc["type"]
    gid = f"s{i}"
    glow = f'<div class="glow" id="{gid}-glow" style="width:760px;height:760px;left:-160px;top:280px;background:radial-gradient(circle,{acc},{acc}00);opacity:.45;"></div>'
    grain = '<div class="grain"></div>'
    brand = f'<div class="brand">{esc(sc.get("brand","왕별이"))}</div>'
    body = ""
    if t == "hook" and sc.get("_top"):
        lines = sc.get("lines", [])
        hl = sc.get("highlight", "")
        ghost = f'<div class="ghost" id="{gid}-ghost">{esc(sc.get("ghost",""))}</div>' if sc.get("ghost") else ""
        fs = _uniform("h1", lines, BOX, big=hl, big_ratio=TOP_BIG_RATIO)
        big_px = int(round(fs * TOP_BIG_RATIO))
        band_h = TOP_PAD + TOP_PAD_BOTTOM + int(sum(
            (big_px if hl and hl in ln else fs) * 1.05 for ln in lines))
        st = {"used": False}
        hl_html = f'<span class="big" id="{gid}-hl" style="font-size:{big_px}px">{{}}</span>'
        lhtml = [f'<div class="h1 top" id="{gid}-l{j}" style="font-size:{fs}px">'
                 + _words(ln, hl, hl_html, st) + "</div>"
                 for j, ln in enumerate(lines)]
        pill = (f'<div class="pillrow" style="top:{band_h + 40}px"><span class="pill" id="{gid}-pill">'
                f'<span class="dot"></span>{esc(sc.get("pill","BREAKING"))}</span></div>')
        body = (ghost + f'<div class="topband" id="{gid}-band" style="height:{band_h}px"></div>'
                + f'<div class="wrap topwrap" style="top:{TOP_PAD}px">' + "".join(lhtml) + "</div>" + pill)
    elif t == "card":
        cells = []
        fx = bool(sc.get("_fx"))                     # 표 쇼츠 훅·이펙트 + 밝은 판(table_fx · 12/20~) — 1위 칸을 맨 위에 크게
        if fx:
            import table_fx
        if fx and table_fx.podium_ok(sc):
            # 밝은 판(12/18 사용자 "눈을 사로잡게"): 묻는 말 두 줄 · 1위 금빛 큰 칸 · 4~12위 고운 색 칸 · 큰 출생연도(12/22 캐릭터 뺌)
            cells = [table_fx.card_cell_html(gid, k, r) for k, r in enumerate(sc.get("rows", []))]
            body = (table_fx.card_head_html(gid, sc) + "".join(cells)
                    + basis_html(gid, sc.get("basis"), 112)
                    + '<div class="bfoot">재미로 보는 운세예요</div>')
        else:
            for k, r in enumerate(sc.get("rows", [])):
                x, y = card_cell_xy(k)
                yrs = "·".join(f"{v % 100:02d}" for v in r.get("years", [])) + "년생"
                rank = int(r.get("rank", k + 1))
                cls = "cell top3" if r.get("rank", 99) <= 3 else "cell"
                if fx:
                    cls += table_fx.rank_cls(rank)
                cells.append(
                    f'<div class="{cls}" id="{gid}-c{k}" style="left:{x}px;top:{y}px;width:{CARD_W}px;height:{CARD_H}px">'
                    f'<div class="rk">{rank}</div>'
                    f'<div class="nm">{esc(r.get("animal", ""))}띠<span class="sc">{int(r.get("score", 0))}점</span></div>'
                    f'<div class="yr">{esc(yrs)}</div><div class="ln">{esc(r.get("line", ""))}</div>'
                    + (table_fx.cell_inner(f"{gid}-c{k}", rank) if fx else "") + '</div>')
            body = (f'<div class="cpill"><span class="pill" id="{gid}-pill"><span class="dot"></span>{esc(sc.get("pill",""))}</span></div>'
                    f'<div class="ctitle" id="{gid}-title">{esc(sc.get("title",""))}</div>' + "".join(cells)
                    + basis_html(gid, sc.get("basis"), CARD_TOP - 50))     # 순위 카드는 아래가 꽉 차서 제목과 칸 사이에
    elif t == "gunghap":
        rows = sc.get("rows", [])
        lay = gunghap_layout(rows, GH_BOTTOM - (BASIS_H if sc.get("basis") else 0))
        rh = lay["rh"]
        cols = sc.get("cols", ["좋은 짝", "조심할 띠"])
        parts = [f'<div class="ghhead" style="left:{GH_X0 + 18}px;top:{GH_TOP - 42}px">{esc(sc.get("head", "내 띠"))}</div>',
                 f'<div class="ghhead" style="left:{GH_X0 + GH_COLS[1]}px;top:{GH_TOP - 42}px">{esc(cols[0])}</div>',
                 f'<div class="ghhead" style="left:{GH_X0 + GH_COLS[2]}px;top:{GH_TOP - 42}px">{esc(cols[1])}</div>']
        for k, r in enumerate(rows):
            y = GH_TOP + k * (rh + GH_GAP)
            top1 = (rh - lay["fa"] - lay["fs"] - 6) / 2
            top2 = top1 + max(lay["fa"], lay["fg"], lay["fb"]) + 6
            yrs = r.get("sub") or "·".join(f"{v % 100:02d}" for v in r.get("years", [])) + "년생"
            parts.append(
                f'<div class="ghrow" id="{gid}-r{k}" style="left:{GH_X0}px;top:{y:.0f}px;width:{GH_W}px;height:{rh:.0f}px">'
                f'<div class="a" style="left:{GH_COLS[0] + 18}px;top:{top1:.0f}px;font-size:{lay["fa"]}px">{esc(r.get("label") or r.get("animal", "") + "띠")}</div>'
                f'<div class="s" style="left:{GH_COLS[0] + 18}px;top:{top2:.0f}px;font-size:{lay["fs"]}px">{esc(yrs)}</div>'
                f'<div class="g" style="left:{GH_COLS[1]}px;top:{top1:.0f}px;font-size:{lay["fg"]}px">{esc(r.get("good", ""))}</div>'
                f'<div class="s" style="left:{GH_COLS[1]}px;top:{top2:.0f}px;font-size:{lay["fs"]}px">{esc(r.get("good_line", ""))}</div>'
                f'<div class="b" style="left:{GH_COLS[2]}px;top:{top1:.0f}px;font-size:{lay["fb"]}px">{esc(r.get("bad", ""))}</div>'
                f'<div class="s" style="left:{GH_COLS[2]}px;top:{top2:.0f}px;font-size:{lay["fs"]}px">{esc(r.get("bad_line", ""))}</div></div>')
        foot_y = GH_TOP + len(rows) * (rh + GH_GAP) + 10
        bas = basis_html(gid, sc.get("basis"), foot_y - 4)
        foot_y += BASIS_H if bas else 0                       # 표를 줄인 만큼이라 발밑 글은 원래 높이
        body = (f'<div class="gpill2"><span class="pill" id="{gid}-pill"><span class="dot"></span>{esc(sc.get("pill",""))}</span></div>'
                f'<div class="ghtitle" id="{gid}-title">{esc(sc.get("title",""))}</div>' + "".join(parts) + bas
                + f'<div class="ghfoot" style="top:{foot_y:.0f}px">{esc(sc.get("foot",""))}</div>')
    elif t == "tier":
        tiers = sc.get("tiers", [])
        lay = tier_layout(tiers, TIER_BOTTOM - (BASIS_H if sc.get("basis") else 0))
        ch, cw = lay["ch"], lay["cw"]
        x_chip = TIER_X0 + TIER_LABEL_W + TIER_GAP
        parts = []
        # 색 칸 큰 글자 = big(없으면 id) · 작은 글자 = small(없으면 label). 2026-10-07 어르신 눈높이: 영문 S·A·B·C 대신
        # '대길'·'★★★★'를 넣는다 — 큰 글자는 칸 너비에 맞춰 네 칸이 같은 크기로.
        bigs = [tr.get("big") or tr.get("id", "") for tr in tiers]
        smalls = [tr.get("small") or tr.get("label", "") for tr in tiers]
        fit_L = min([(TIER_LABEL_W - 18) / _em(b) for b in bigs] or [104])
        fit_K = min([(TIER_LABEL_W - 14) / _em(k) for k in smalls] or [40])
        for ti, (tr, (y, h, n)) in enumerate(zip(tiers, lay["rows"])):
            col = tr.get("color", acc)
            fL = int(min(h * 0.55, ch * 0.62, 104, fit_L))
            fK = int(min(max(24, fL * 0.36), fit_K))
            parts.append(f'<div class="tlab" id="{gid}-L{ti}" style="left:{TIER_X0}px;top:{y:.0f}px;width:{TIER_LABEL_W}px;'
                         f'height:{h:.0f}px;background:{col}"><div class="L" style="font-size:{fL}px">{esc(bigs[ti])}</div>'
                         f'<div class="K" style="font-size:{fK}px">{esc(smalls[ti])}</div></div>')
            items = tr.get("items", [])
            if not items:
                parts.append(f'<div class="tnone" style="left:{x_chip}px;top:{y:.0f}px;height:{h:.0f}px;font-size:{lay["fl"]}px">{esc(sc.get("none") or "오늘은 없어요")}</div>')
            for k, r in enumerate(items):
                x = x_chip + (k % 2) * (cw + TIER_GAP)
                yy = y + (k // 2) * (ch + TIER_GAP)
                yrs = "·".join(f"{v % 100:02d}" for v in r.get("years", [])) + "년생"
                cls = "tchip top" if ti == 0 else "tchip"
                pad = (ch - lay["fn"] - lay["fy"] - lay["fl"]) / 4      # 위·사이·사이·아래 같은 틈
                parts.append(
                    f'<div class="{cls}" id="{gid}-t{ti}-{k}" style="--tc:{col};left:{x:.0f}px;top:{yy:.0f}px;width:{cw:.0f}px;height:{ch:.0f}px">'
                    f'<div class="tn" style="top:{pad:.0f}px;font-size:{lay["fn"]}px">{esc(r.get("animal", ""))}띠</div>'
                    f'<div class="ty" style="top:{pad * 2 + lay["fn"]:.0f}px;font-size:{lay["fy"]}px">{esc(yrs)}</div>'
                    f'<div class="tl" style="top:{pad * 3 + lay["fn"] + lay["fy"]:.0f}px;font-size:{lay["fl"]}px">{esc(r.get("line", ""))}</div></div>')
        bas = basis_html(gid, sc.get("basis"), lay["bottom"] + 14)
        foot_y = lay["bottom"] + 20 + (BASIS_H if bas else 0)
        body = (f'<div class="tpill"><span class="pill" id="{gid}-pill"><span class="dot"></span>{esc(sc.get("pill",""))}</span></div>'
                f'<div class="ttitle" id="{gid}-title">{esc(sc.get("title",""))}</div>' + "".join(parts) + bas
                + f'<div class="tfoot" style="top:{foot_y:.0f}px">{esc(sc.get("foot",""))}</div>')
    elif t == "grid":
        items = sc.get("cells", [])
        cw, ch, xy = grid_layout(len(items), sc.get("cols", 4))
        def em(s):                                         # 대략 글자 폭(em) — 숫자·영문은 좁다
            return sum(0.6 if ch_.isascii() else 1.0 for ch_ in str(s)) or 1.0
        big_em = max(em(c.get("big", "")) for c in items) if items else 1.0
        small_em = max(em(c.get("small", "")) for c in items) if items else 1.0
        fb = int(min(ch * 0.46, cw * 0.36, 96))           # 큰 글자
        fs = int(fb * 0.62)                                # 한자·순위
        # 큰 글자 + 오른쪽 작은 글자가 칸 너비를 넘지 않게 함께 줄인다(예: '10월생' + '12위')
        room = cw - 40
        if fb * big_em + fs * small_em + 16 > room:
            k_ = room / (fb * big_em + fs * small_em + 16)
            fb, fs = int(fb * k_), int(fs * k_)
        fn = int(max(22, min(ch * 0.19, 34)))              # 한 줄
        note_em = max(em(c.get("note", "")) for c in items) if items else 1.0
        fn = int(max(20, min(fn, (cw - 34) / note_em)))    # 4칸 줄(성씨 표)에서 한 줄이 '…'로 잘리지 않게
        cells = []
        fx = bool(sc.get("_fx"))                     # 표 쇼츠 훅·이펙트(table_fx · 12/20~) — 1~3위 칸 꾸밈 · 물결 겹
        if fx:
            import table_fx
        for k, c in enumerate(items):
            x, y = xy[k]
            cls = "gcell hi" if c.get("hi") else "gcell"
            rank = table_fx.rank_of(sc, k) if fx else None
            col = ""
            if fx:
                cls += table_fx.rank_cls(rank)
                if not c.get("hi") and rank not in (1, 2, 3):      # 밝은 판: 칸마다 고운 색(1~3위·찾기 칸은 금·은·동)
                    bgc, bd = table_fx.GRID_PASTEL[k % len(table_fx.GRID_PASTEL)]
                    col = f";background:{bgc};border-color:{bd}"
            cells.append(
                f'<div class="{cls}" id="{gid}-c{k}" style="left:{x:.0f}px;top:{y:.0f}px;width:{cw:.0f}px;height:{ch:.0f}px{col}">'
                f'<div class="gb" style="top:{ch * 0.10:.0f}px;font-size:{fb}px">{esc(c.get("big", ""))}</div>'
                f'<div class="gs" style="top:{ch * 0.12:.0f}px;font-size:{fs}px">{esc(c.get("small", ""))}</div>'
                f'<div class="gn" style="bottom:{ch * 0.09:.0f}px;font-size:{fn}px">{esc(c.get("note", ""))}</div>'
                + (table_fx.cell_inner(f"{gid}-c{k}", rank) if fx else "") + '</div>')
        foot_y = (xy[-1][1] + ch + 22) if xy else GRID_BOTTOM
        bas = basis_html(gid, sc.get("basis"), GRID_TOP - 62)  # 제목(아래 끝 346)과 칸(470) 사이 — 표 크기는 그대로
        body = (f'<div class="gpill"><span class="pill" id="{gid}-pill"><span class="dot"></span>{esc(sc.get("pill",""))}</span></div>'
                f'<div class="gtitle" id="{gid}-title"><span class="l1">{esc(sc.get("title",""))}</span>'
                f'<span class="l2">{esc(sc.get("title2",""))}</span></div>' + "".join(cells) + bas
                + f'<div class="gfoot" style="top:{foot_y:.0f}px">{esc(sc.get("foot",""))}</div>')
    elif t in ("agetable", "yearlist"):
        items = sc.get("cells", [])
        lay = year_layout(sc) if t == "yearlist" else age_layout(len(items), sc.get("cols", 3))
        rh, cw = lay["rh"], lay["cw"]
        parts = [f'<div class="apanel" style="left:{AGE_X0 - 6}px;top:{AGE_TOP - 10}px;width:{AGE_W + 12}px;'
                 f'height:{AGE_BOTTOM - AGE_TOP + 20}px"></div>']
        for r in range(lay["rows"]):
            z = " z" if r % 2 else ""
            parts.append(f'<div class="arow{z}" id="{gid}-r{r}" style="left:{AGE_X0}px;top:{AGE_TOP + r * rh:.0f}px;'
                         f'width:{AGE_W}px;height:{rh:.0f}px"></div>')
        for k, c in enumerate(items):
            x, y = lay["xy"][k]
            top = y + (rh - max(lay["fy"], lay["fa"])) / 2
            ink = ""
            if c.get("tone") is not None:
                bgc, fgc = YEAR_TONES[int(c["tone"]) % len(YEAR_TONES)]
                ink = f";color:{fgc} !important"
                parts.append(f'<div class="atile {gid}-t{int(c["tone"])}" style="left:{x + 4:.0f}px;top:{y + 4:.0f}px;width:{cw - 8:.0f}px;'
                             f'height:{rh - 8:.0f}px;background:{bgc}"></div>')
            parts.append(f'<div class="acell" id="{gid}-c{k}" style="left:{x + 18:.0f}px;top:{top:.0f}px">'
                         f'<span class="y" style="font-size:{lay["fy"]}px">{esc(c.get("label", ""))}</span>'
                         f'<span class="a" style="font-size:{lay["fa"]}px{ink}">{esc(c.get("age", ""))}</span></div>')
        foot_y = AGE_BOTTOM + 18                          # 각주 28px → 아래 끝 약 1492(쇼츠 제목 자리 1500 위)
        body = (f'<div class="apill"><span class="pill" id="{gid}-pill"><span class="dot"></span>{esc(sc.get("pill",""))}</span></div>'
                f'<div class="atitle" id="{gid}-title"><span class="l1">{esc(sc.get("title",""))}</span>'
                f'<span class="l2">{esc(sc.get("title2",""))}</span></div>' + "".join(parts)
                + basis_html(gid, sc.get("basis"), AGE_TOP - 62)
                + f'<div class="afoot" style="top:{foot_y:.0f}px">{esc(sc.get("foot",""))}</div>')
    elif t == "bless":
        rows = sc.get("rows", [])
        lay = bless_layout([r.get("line", "") for r in rows])
        cw, ch = lay["cw"], lay["ch"]
        deco = "".join(_flower(s, c, r, x, y) for x, y, s, c, r in BLESS_FLOWERS)
        cells = []
        for k, r in enumerate(rows):
            x, y = lay["xy"][k]
            yrs = "·".join(f"{v % 100:02d}" for v in r.get("years", [])) + "년생"
            mini = _flower(52, ("#F4A9BC", "#F9C9B0")[k % 2], k * 17)
            cells.append(
                f'<div class="bcell" id="{gid}-c{k}" style="left:{x:.0f}px;top:{y:.0f}px;width:{cw:.0f}px;height:{ch:.0f}px">'
                f'<div class="nm" style="font-size:{lay["fn"]}px">{esc(r.get("animal", ""))}띠</div>'
                f'<div class="yr" style="font-size:{lay["fy"]}px">{esc(yrs)}</div>'
                f'<div class="ln" style="font-size:{lay["fl"]}px">{esc(r.get("line", ""))}</div>{mini}</div>')
        tt, hl = str(sc.get("title", "")), str(sc.get("hl", ""))
        if hl and tt.endswith(hl):
            th = f'{esc(tt[:-len(hl)].rstrip())}<em>{esc(hl)}</em>'
        else:
            th = esc(tt)
        body = ('<div class="bwrap"><div class="bfloral"></div><div class="bdeco">' + deco + '</div>'
                + f'<div class="bpill"><span class="pill" id="{gid}-pill"><span class="dot"></span>{esc(sc.get("pill",""))}</span></div>'
                + f'<div class="btitle" id="{gid}-title">{th}</div>'
                + basis_html(gid, sc.get("basis"), BLESS_TOP - 46) + "".join(cells) + "</div>")
    elif t == "wisdom":
        items = sc.get("items", [])
        lay = wisdom_layout(items, sc.get("title", ""), sc.get("title2", ""))
        rh, fb, fs = lay["rh"], lay["fb"], lay["fs"]
        no_col = "#B4533C" if sc.get("tone") == "dont" else "var(--acc,#2E7D6B)"
        rows_html = []
        for k, it in enumerate(items):
            y = lay["ys"][k]
            gap = (rh - fb * 1.1 - fs * 1.15) / 3                # 위·사이·아래 같은 틈
            rows_html.append(
                f'<div class="witem" id="{gid}-c{k}" style="left:{WIS_X0}px;top:{y:.0f}px;width:{WIS_W}px;height:{rh:.0f}px">'
                f'<div class="no" style="left:{WIS_PAD}px;top:{(rh - WIS_BADGE) / 2:.0f}px;width:{WIS_BADGE}px;height:{WIS_BADGE}px;'
                f'font-size:{int(WIS_BADGE * 0.56)}px;background:{no_col}">{k + 1}</div>'
                f'<div class="wbig" style="left:{WIS_TEXT_X}px;top:{gap:.0f}px;font-size:{fb}px">{esc(it.get("big", ""))}</div>'
                f'<div class="wsm" style="left:{WIS_TEXT_X}px;top:{gap * 2 + fb * 1.1:.0f}px;font-size:{fs}px">{esc(it.get("small", ""))}</div></div>')
        foot_y = lay["ys"][-1] + rh + 22 if items else WIS_BOTTOM + 22
        body = ('<div class="wwrap"><div class="wpaper"></div>'
                + f'<div class="wpill"><span class="pill" id="{gid}-pill"><span class="dot"></span>{esc(sc.get("pill",""))}</span></div>'
                + f'<div class="wtitle" id="{gid}-title"><span class="l1" style="font-size:{lay["f1"]}px">{esc(sc.get("title",""))}</span>'
                + f'<span class="l2" style="font-size:{lay["f2"]}px">{esc(sc.get("title2",""))}</span></div>'
                + "".join(rows_html)
                + f'<div class="wfoot" style="top:{foot_y:.0f}px">{esc(sc.get("foot",""))}</div></div>')
    elif t == "news":
        body, sc["_n"] = news_html(gid, sc)
    elif t == "hook":
        lines = sc.get("lines", [])
        hl = sc.get("highlight", "")
        ghost = f'<div class="ghost" id="{gid}-ghost">{esc(sc.get("ghost",""))}</div>' if sc.get("ghost") else ""
        pill = f'<div class="pillrow"><span class="pill" id="{gid}-pill"><span class="dot"></span>{esc(sc.get("pill","BREAKING"))}</span></div>'
        # 세 줄이 제각각 다른 크기면 지저분하다 → 가장 작은 값으로 통일.
        fs = _uniform("h1", lines, BOX, big=hl, big_ratio=BIG_RATIO_H1)
        big_px = int(round(fs * BIG_RATIO_H1))
        st = {"used": False}
        hl_html = f'<span class="big" id="{gid}-hl" style="font-size:{big_px}px">{{}}</span>'
        lhtml = [f'<div class="h1" id="{gid}-l{j}" style="font-size:{fs}px">'
                 + _words(ln, hl, hl_html, st) + "</div>"
                 for j, ln in enumerate(lines)]
        body = ghost + pill + '<div class="wrap" style="top:560px">' + "".join(lhtml) + "</div>"
    elif t == "stat":
        bar = (f'<div class="barbase"></div><div class="bar" id="{gid}-bar"></div>') if sc.get("bar") else ""
        lp, lh = _fit("label", sc.get("label", ""))
        sp, sh = _fit("sub", sc.get("sub", ""), esc_fn=_allow_b)
        body = (bar + '<div class="wrap">'
                + f'<div class="label" id="{gid}-label" style="font-size:{lp}px">{lh}</div>'
                + f'<div class="num" id="{gid}-num" style="margin-top:18px;">{esc(sc.get("prefix",""))}0{esc(sc.get("suffix",""))}</div>'
                + f'<div class="sub" id="{gid}-sub" style="font-size:{sp}px">{sh}</div></div>')
    elif t == "gauge":
        lp, lh = _fit("label", sc.get("label", ""))
        sp, sh = _fit("sub", sc.get("sub", ""), esc_fn=_allow_b)
        body = (f'<div class="track"></div><div class="fill" id="{gid}-fill"></div>'
                + '<div class="wrap">'
                + f'<div class="label" id="{gid}-label" style="font-size:{lp}px">{lh}</div>'
                + f'<div style="margin-top:10px;"><span class="num" id="{gid}-num">{int(sc.get("from",1))}</span><span class="num" style="font-size:200px;">{esc(sc.get("unit","배"))}</span></div>'
                + f'<div class="sub" id="{gid}-sub" style="font-size:{sp}px">{sh}</div></div>')
    elif t == "trend":
        down = sc.get("dir", "down") == "down"
        col = BRAND["red"] if down else "#3FB950"
        path = "M0,40 L230,70 L460,55 L690,150 L920,320" if down else "M0,320 L230,250 L460,270 L690,120 L920,40"
        lp, lh = _fit("label", sc.get("label", ""))
        sp, sh = _fit("sub", sc.get("sub", ""), esc_fn=_allow_b)
        if sc.get("closer"):
            cp, ch = _fit("closer", sc.get("closer", ""), esc_fn=_allow_b)
            closer = f'<div class="closer" id="{gid}-closer" style="font-size:{cp}px">{ch}</div>'
        else:
            closer = ""
        glow = glow.replace(acc, col).replace('opacity:.45', 'opacity:0').replace(f'id="{gid}-glow"', f'id="{gid}-glow" data-col="{col}"')
        body = ('<div class="wrap">'
                + f'<div class="label" id="{gid}-label" style="color:{col};font-size:{lp}px">{lh}</div>'
                + f'<div class="num" id="{gid}-num" style="color:{col};margin-top:10px;">0{esc(sc.get("suffix","%"))}</div>'
                + f'<div class="sub" id="{gid}-sub" style="font-size:{sp}px">{sh}</div></div>'
                + f'<svg viewBox="0 0 920 360" preserveAspectRatio="none"><path id="{gid}-line" d="{path}" fill="none" stroke="{col}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></svg>'
                + closer)
    elif t == "quote":
        qp, qh = _fit("quote", sc.get("text", ""), esc_fn=_allow_b)
        ap, ah = _fit("attr", sc.get("attr", ""))
        body = ('<div class="wrap" style="top:520px">'
                + f'<div class="quote-mark" id="{gid}-qm">&ldquo;</div>'
                + f'<div class="quote-text" id="{gid}-qt" style="font-size:{qp}px">{qh}</div>'
                + f'<div class="quote-attr" id="{gid}-qa" style="font-size:{ap}px">{ah}</div></div>')
    elif t == "keypoint":
        pts_txt = sc.get("points", [])
        fs = _uniform("kp", pts_txt, BOX_KP)
        lp, lh = _fit("label", sc.get("label", ""))
        items = []
        for j, ptxt in enumerate(pts_txt):
            # ★통일된 fs 기준으로 다시 감는다 — 항목마다 제 크기로 감아 두고
            #   더 작은 크기로 그리면 필요 이상으로 줄이 늘어난다.
            ph = "<br/>".join(_allow_b(ln)
                              for ln in TF.wrap(ptxt, fs, BOX_KP * 0.94))
            items.append(f'<div class="kp" id="{gid}-kp{j}" style="font-size:{fs}px">'
                         f'<span class="b">{j+1}</span><span>{ph}</span></div>')
        body = ('<div class="wrap kpw" style="top:480px">'
                + f'<div class="label" id="{gid}-label" style="font-size:{lp}px">{lh}</div>'
                + "".join(items) + "</div>")
    elif t == "statement":
        text = sc.get("text", "")
        hl = sc.get("highlight", "")
        # .statement .big 은 ★색만 바뀐다(크기 동일) → big_ratio = 1.0
        base, mn, ml = FIT["statement"]
        fs, lines = TF.fit(text, BOX, base, min_px=mn, max_lines=ml, big=hl)
        st = {"used": False}
        hl_html = (f'<span class="hlwrap"><span class="mark" id="{gid}-mark"></span>'
                   f'<span class="big" id="{gid}-hl">{{}}</span></span>')
        inner = "<br/>".join(_words(ln, hl, hl_html, st) for ln in lines)
        body = (f'<div class="wrap" style="top:560px">'
                f'<div class="statement" id="{gid}-st" style="font-size:{fs}px">{inner}</div></div>')
    cls = "scene clip trend" if t == "trend" else "scene clip"
    return (f'<div id="{gid}" class="{cls}" data-start="{sc["start"]:.2f}" '
            f'data-duration="{sc["clip"]:.2f}" data-track-index="{i}" style="z-index:{i+1}">'
            + glow + grain + body + brand + "</div>")


# ── 장면 JS(GSAP) ─────────────────────────────────────────
TRANSITIONS = ["fade", "pushup", "slideleft", "zoom"]


def scene_js(i, sc, acc, bar_h=560, presenter=False):
    gid, S = f"s{i}", sc["start"]
    out = []
    # ★첫 장면은 0초부터 보인다 (2026-09-27). 쇼츠 피드는 첫 프레임부터 자동 재생되고
    #   '넘길지'가 1초 안에 갈린다. 예전엔 투명→페이드인 + 글자가 0.45~1.4초에 걸쳐 나타나
    #   첫 0.5초가 빈 화면이었다(이탈 65.7%). 사라졌다 나타나는 대신 '보이는 채로 툭 튄다'.
    first = (i == 0)
    tr = "fade" if first else TRANSITIONS[1 + (i - 1) % 3]
    if tr == "fade":
        out.append(f'tl.fromTo("#{gid}",{{scale:1.04}},{{scale:1,duration:0.4,ease:"power2.out"}},{S:.2f});')
    elif tr == "pushup":
        out.append(f'tl.fromTo("#{gid}",{{yPercent:100}},{{yPercent:0,duration:0.45,ease:"power3.out"}},{S:.2f});')
    elif tr == "slideleft":
        out.append(f'tl.fromTo("#{gid}",{{xPercent:100}},{{xPercent:0,duration:0.45,ease:"power3.out"}},{S:.2f});')
    else:
        out.append(f'tl.fromTo("#{gid}",{{scale:1.25,opacity:0}},{{scale:1,opacity:1,duration:0.45,ease:"power3.out"}},{S:.2f});')
    out.append(f'tl.to("#{gid}-glow",{{scale:1.15,duration:2.3,ease:"sine.inOut",yoyo:true,repeat:1}},{S:.2f});')
    t = sc["type"]
    if t == "hook":
        if sc.get("ghost"):
            out.append(f'tl.to("#{gid}-ghost",{{x:-60,duration:{sc["clip"]:.2f},ease:"none"}},{S:.2f});')
        if first:
            # 첫 프레임에 필·세 줄·하이라이트가 ★이미 다 떠 있다. 움직임은 '보이는 채로' 준다.
            out.append(f'tl.fromTo("#{gid} .pill",{{scale:0.92}},{{scale:1,duration:0.35,ease:"back.out(2)",transformOrigin:"left center"}},{S:.2f});')
            for j in range(len(sc.get("lines", []))):
                out.append(f'tl.fromTo("#{gid}-l{j} .w",{{scale:1.1,y:-6}},{{scale:1,y:0,duration:0.3,ease:"back.out(2)",stagger:0.04}},{S+j*0.08:.2f});')
            if sc.get("highlight"):
                # ★첫 프레임에서 이미 강조색·제 크기다(2026-09-29 미리보기: 0.85배·크림색으로 시작해
                #   피드 첫 화면에서 핵심 단어가 오히려 작고 흐리게 보였다). 움직임은 두근거림으로만.
                out.append(f'tl.to("#{gid}-hl",{{scale:1.08,duration:0.22,ease:"sine.inOut",yoyo:true,repeat:1}},{S+0.35:.2f});')
                out.append(f'tl.to("#{gid}-hl",{{scale:1.06,duration:0.28,ease:"sine.inOut",yoyo:true,repeat:1}},{S+0.9:.2f});')
            out.append(f'tl.to("#{gid}-pill",{{scale:1.06,duration:0.5,ease:"sine.inOut",yoyo:true,repeat:3,transformOrigin:"left center"}},{S+0.8:.2f});')
        else:
            out.append(f'tl.from("#{gid} .pill",{{y:-40,opacity:0,duration:0.5,ease:"power3.out"}},{S+0.2:.2f});')
            # 필이 한 번 두근 — 정지 화면이 아니라는 신호
            out.append(f'tl.to("#{gid}-pill",{{scale:1.06,duration:0.5,ease:"sine.inOut",yoyo:true,repeat:3,transformOrigin:"left center"}},{S+0.8:.2f});')
            # ★줄 통째가 아니라 ★어절 단위로 튀어나온다 — 같은 시간에 움직임이 훨씬 많다
            for j in range(len(sc.get("lines", []))):
                out.append(f'tl.from("#{gid}-l{j} .w",{{y:70,opacity:0,rotateX:-45,transformPerspective:700,duration:0.42,ease:"back.out(1.7)",stagger:0.055}},{S+0.45+j*0.26:.2f});')
            if sc.get("highlight"):
                out.append(f'tl.fromTo("#{gid}-hl",{{scale:0.4,color:"{BRAND["cream"]}"}},{{scale:1,color:"{acc}",duration:0.6,ease:"back.out(2.4)"}},{S+1.1:.2f});')
                out.append(f'tl.to("#{gid}-hl",{{scale:1.06,duration:0.28,ease:"sine.inOut",yoyo:true,repeat:1}},{S+1.75:.2f});')
    elif t == "card":
        # 표는 0초부터 전부 떠 있다(캡처·반복 재생용). 1~3위 칸만 차례로 톡 튄다.
        out.append(f'tl.fromTo("#{gid}-pill",{{scale:0.92}},{{scale:1,duration:0.35,ease:"back.out(2)",transformOrigin:"left center"}},{S:.2f});')
        for k in range(min(3, len(sc.get("rows", [])))):
            out.append(f'tl.to("#{gid}-c{k}",{{scale:1.05,duration:0.22,ease:"sine.inOut",yoyo:true,repeat:1}},{S + 0.5 + k * 0.35:.2f});')
    elif t == "gunghap":
        # 궁합표는 0초부터 전부 떠 있다(찾기·캡처·반복 재생용). 위에서부터 줄이 차례로 한 번씩 톡.
        out.append(f'tl.fromTo("#{gid}-pill",{{scale:0.92}},{{scale:1,duration:0.35,ease:"back.out(2)",transformOrigin:"left center"}},{S:.2f});')
        for k in range(len(sc.get("rows", []))):
            out.append(f'tl.to("#{gid}-r{k}",{{scale:1.025,duration:0.18,ease:"sine.inOut",yoyo:true,repeat:1}},{S + 0.5 + k * 0.16:.2f});')
    elif t == "tier":
        # 등급표는 0초부터 전부 떠 있다(캡처·반복 재생용). S 칸이 차례로 톡 → C 색 칸이 두근.
        out.append(f'tl.fromTo("#{gid}-pill",{{scale:0.92}},{{scale:1,duration:0.35,ease:"back.out(2)",transformOrigin:"left center"}},{S:.2f});')
        tiers = sc.get("tiers", [])
        if tiers:
            out.append(f'tl.to("#{gid}-L0",{{scale:1.06,duration:0.25,ease:"sine.inOut",yoyo:true,repeat:1}},{S + 0.4:.2f});')
            for k in range(min(4, len(tiers[0].get("items", [])))):
                out.append(f'tl.to("#{gid}-t0-{k}",{{scale:1.05,duration:0.22,ease:"sine.inOut",yoyo:true,repeat:1}},{S + 0.7 + k * 0.35:.2f});')
            last = len(tiers) - 1
            out.append(f'tl.to("#{gid}-L{last}",{{scale:1.06,duration:0.25,ease:"sine.inOut",yoyo:true,repeat:3}},{S + 2.2:.2f});')
    elif t == "grid":
        # 표는 0초부터 전부 떠 있다(찾기·캡처·반복 재생용). 강조 칸(1~3위)만 차례로 톡 튄다 — 글자 표는 움직임 최소.
        out.append(f'tl.fromTo("#{gid}-pill",{{scale:0.92}},{{scale:1,duration:0.35,ease:"back.out(2)",transformOrigin:"left center"}},{S:.2f});')
        hi = [k for k, c in enumerate(sc.get("cells", [])) if c.get("hi")][:3]
        for j, k in enumerate(hi):
            out.append(f'tl.to("#{gid}-c{k}",{{scale:1.05,duration:0.22,ease:"sine.inOut",yoyo:true,repeat:1}},{S + 0.5 + j * 0.35:.2f});')
    elif t in ("agetable", "yearlist"):
        out.append(f'tl.fromTo("#{gid}-pill",{{scale:0.92}},{{scale:1,duration:0.35,ease:"back.out(2)",transformOrigin:"left center"}},{S:.2f});')
        n_rows = -(-len(sc.get("cells", [])) // max(1, int(sc.get("cols", 3))))
        for r in range(n_rows):
            out.append(f'tl.to("#{gid}-r{r}",{{backgroundColor:"rgba(237,217,188,.22)",duration:0.16,yoyo:true,repeat:1}},{S + 0.5 + r * 0.14:.2f});')
        # 색 칸(tone)이 있으면 같은 색끼리 한 번씩 톡 — '돈복 칸들 · 인복 칸들…' 이 차례로 눈에 들어온다. 끝까지 두 바퀴
        tones = list(dict.fromkeys(int(c["tone"]) for c in sc.get("cells", []) if c.get("tone") is not None))
        for j in range(2 * len(tones)):
            at = S + 0.8 + j * 0.55
            if at + 0.5 < S + sc["clip"]:
                out.append(f'tl.to(".{gid}-t{tones[j % len(tones)]}",{{scale:1.07,duration:0.22,ease:"sine.inOut",yoyo:true,repeat:1}},{at:.2f});')
    elif t == "bless":
        # 덕담표는 0초부터 전부 떠 있다(찾기·캡처·반복 재생용). 칸이 쥐띠부터 차례로 살짝 숨 쉬고, 꽃은 천천히 돈다 — 차분하게.
        out.append(f'tl.fromTo("#{gid}-pill",{{scale:0.92}},{{scale:1,duration:0.35,ease:"back.out(2)",transformOrigin:"left center"}},{S:.2f});')
        for k in range(len(sc.get("rows", []))):
            out.append(f'tl.to("#{gid}-c{k}",{{scale:1.03,duration:0.22,ease:"sine.inOut",yoyo:true,repeat:1}},{S + 0.5 + k * 0.28:.2f});')
        out.append(f'tl.to("#{gid} .bfl",{{rotation:"+=24",duration:{sc["clip"]:.2f},ease:"none"}},{S:.2f});')
    elif t == "wisdom":
        # 말년 지혜 표는 0초부터 전부 떠 있다(피드 첫 화면·반복 재생용). 1번부터 차례로 번호가 톡, 칸이 살짝 숨 쉰다 — 차분하게.
        out.append(f'tl.fromTo("#{gid}-pill",{{scale:0.92}},{{scale:1,duration:0.35,ease:"back.out(2)",transformOrigin:"left center"}},{S:.2f});')
        for k in range(len(sc.get("items", []))):
            out.append(f'tl.to("#{gid}-c{k} .no",{{scale:1.14,duration:0.2,ease:"sine.inOut",yoyo:true,repeat:1}},{S + 0.5 + k * 0.5:.2f});')
            out.append(f'tl.to("#{gid}-c{k}",{{scale:1.02,duration:0.24,ease:"sine.inOut",yoyo:true,repeat:1}},{S + 0.5 + k * 0.5:.2f});')
    elif t == "news":
        # 한 장은 0초부터 전부 떠 있다(캡처·반복 재생용). 칸이 차례로 한 번씩 톡 — 정지 화면이 아니라는 신호.
        out.append(f'tl.fromTo("#{gid}-pill",{{scale:0.92}},{{scale:1,duration:0.35,ease:"back.out(2)",transformOrigin:"left center"}},{S:.2f});')
        for k in range(min(5, int(sc.get("_n", 0)))):
            out.append(f'tl.to("#{gid}-n{k}",{{scale:1.03,duration:0.22,ease:"sine.inOut",yoyo:true,repeat:1}},{S + 0.5 + k * 0.32:.2f});')
        for tail in ("verd", "ox", "share"):
            if sc.get({"verd": "verdict"}.get(tail, tail)):
                out.append(f'tl.to("#{gid}-{tail}",{{scale:1.04,duration:0.25,ease:"sine.inOut",yoyo:true,repeat:3}},{S + 2.4:.2f});')
    elif t == "quote":
        out.append(f'tl.from("#{gid}-qm",{{scale:0.5,opacity:0,duration:0.6,ease:"back.out(1.6)"}},{S+0.4:.2f});')
        out.append(f'tl.from("#{gid}-qt",{{y:40,opacity:0,duration:0.6,ease:"power3.out"}},{S+0.6:.2f});')
        out.append(f'tl.from("#{gid}-qa",{{opacity:0,duration:0.5,ease:"power2.out"}},{S+1.1:.2f});')
    elif t == "keypoint":
        out.append(f'tl.from("#{gid}-label",{{x:-40,opacity:0,duration:0.5,ease:"power2.out"}},{S+0.4:.2f});')
        for j in range(len(sc.get("points", []))):
            out.append(f'tl.from("#{gid}-kp{j}",{{x:-30,opacity:0,duration:0.45,ease:"power2.out"}},{S+0.7+j*0.45:.2f});')
    elif t == "statement":
        out.append(f'tl.from("#{gid}-st .w",{{y:56,opacity:0,duration:0.44,ease:"power3.out",stagger:0.06}},{S+0.35:.2f});')
        if sc.get("highlight"):
            out.append(f'tl.fromTo("#{gid}-hl",{{color:"{BRAND["cream"]}"}},{{color:"{acc}",duration:0.45,ease:"power2.out"}},{S+0.95:.2f});')
            # 형광펜으로 그은 듯 뒤를 훑고 지나간다
            out.append(f'tl.fromTo("#{gid}-mark",{{scaleX:0}},{{scaleX:1,duration:0.5,ease:"power3.out"}},{S+0.95:.2f});')
    elif t in ("stat", "gauge", "trend"):
        out.append(f'tl.from("#{gid}-label",{{x:-40,opacity:0,duration:0.5,ease:"power2.out"}},{S+0.5:.2f});')
        out.append(f'tl.from("#{gid}-num",{{scale:0.6,opacity:0,filter:"blur(18px)",duration:0.5,ease:"back.out(1.7)"}},{S+0.65:.2f});')
        cu = f'{S+0.75:.2f}'
        if t == "stat":
            pre, suf = sc.get("prefix", ""), sc.get("suffix", "")
            out.append(f'cu("#{gid}-num",{sc.get("from",0)},{sc.get("to",0)},{cu},1.4,v=>"{pre}"+Math.round(v)+"{suf}");')
            if sc.get("bar"):
                out.append(f'tl.fromTo("#{gid}-bar",{{height:0}},{{height:{bar_h},duration:1.4,ease:"power2.out"}},{cu});')
        elif t == "gauge":
            out.append(f'cu("#{gid}-num",{sc.get("from",1)},{sc.get("to",1)},{cu},1.3,v=>Math.round(v));')
            ratio = float(sc.get("to", 1)) / max(1e-6, float(sc.get("from", 1)))
            out.append(f'tl.fromTo("#{gid}-fill",{{scaleX:1}},{{scaleX:{ratio:.2f},duration:1.3,ease:"power2.out"}},{cu});')
        elif t == "trend":
            down = sc.get("dir", "down") == "down"
            suf = sc.get("suffix", "%")
            out.append(f'cu("#{gid}-num",{sc.get("from",0)},{sc.get("to",0)},{cu},1.2,v=>Math.round(v)+"{suf}");')
            out.append(f'tl.to("#{gid}-glow",{{opacity:0.5,duration:0.6,ease:"power2.out"}},{cu});')
            out.append(f'tl.fromTo("#{gid}-line",{{strokeDashoffset:1200,strokeDasharray:1200}},{{strokeDashoffset:0,duration:1.4,ease:"power2.inOut"}},{S+0.7:.2f});')
            if down:
                # 선이 바닥을 찍는 순간 화면이 한 번 흔들린다
                out.append(f'tl.to("#{gid}",{{x:-14,duration:0.055,ease:"none",yoyo:true,repeat:5}},{S+1.95:.2f});')
                out.append(f'tl.set("#{gid}",{{x:0}},{S+2.3:.2f});')
        out.append(f'tl.from("#{gid}-sub",{{y:30,opacity:0,duration:0.5,ease:"power2.out"}},{S+1.6:.2f});')
        if t == "trend" and sc.get("closer"):
            out.append(f'tl.to("#{gid}-closer",{{opacity:1,y:-10,duration:0.6,ease:"power3.out"}},{S+4.3:.2f});')
            if presenter:
                # 진행자 자리를 비우려고 차트를 위로 올렸더니 마무리 문장과 겹친다 → 차트를 흐리게
                out.append(f'tl.to("#{gid} svg",{{opacity:0.18,duration:0.4,ease:"power2.out"}},{S+4.2:.2f});')
    return "\n".join(out)


def table_boxes(sc):
    """표 장면의 칸 자리 [(칸 번호, x, y, w, h)] — 띠 순위표(card)·내 것 찾기 표(grid)만(훅·이펙트 겹이 쓴다)."""
    if sc.get("type") == "card":
        import table_fx
        pod = sc.get("_fx") and table_fx.podium_ok(sc)
        out = []
        for k in range(len(sc.get("rows") or [])):
            x, y, w, h = (table_fx.card_box(k)[:4] if pod else (*card_cell_xy(k), CARD_W, CARD_H))
            out.append((k, int(x), int(y), int(w), int(h)))
        return out
    if sc.get("type") == "grid":
        cw, ch, xy = grid_layout(len(sc.get("cells") or []), sc.get("cols", 4))
        return [(k, int(round(x)), int(round(y)), int(round(cw)), int(round(ch))) for k, (x, y) in enumerate(xy)]
    return []


def build_html(scenes, total, acc="#D97757", bg=False, presenter=False, outro=None, intro=None, fx=None):
    """fx = 표 쇼츠 훅·이펙트(table_fx · build_motion 이 넘긴다): {narration, vo_t0, vo_dur, seal}. 있으면 첫 장면에 '_fx' 를 달고
    도장 판(intro)은 그리지 않으며(띵·'왕별이 운세!'는 그대로) 끝인사는 표를 덮지 않는 띠로 그린다."""
    if fx and scenes:
        scenes = [dict(scenes[0], _fx=True)] + list(scenes[1:])
    css = f":root{{--acc:{acc};}}\n" + CSS.replace("#D97757", "var(--acc,#D97757)")
    if any(sc.get("_top") for sc in scenes):
        css += CSS_TOP
    if any(sc.get("type") == "card" for sc in scenes):
        css += CSS_CARD
    if any(sc.get("type") == "grid" for sc in scenes):
        css += CSS_GRID
    if any(sc.get("type") == "tier" for sc in scenes):
        css += CSS_TIER
    if any(sc.get("type") == "gunghap" for sc in scenes):
        css += CSS_GUNGHAP
    if any(sc.get("type") == "news" for sc in scenes):
        css += CSS_NEWS
    if any(sc.get("type") in ("agetable", "yearlist") for sc in scenes):
        css += CSS_AGE
    if any(sc.get("type") == "bless" for sc in scenes):
        css += CSS_BLESS
    if any(sc.get("type") == "wisdom" for sc in scenes):
        css += CSS_WISDOM
    if any(sc.get("basis") for sc in scenes):
        css += CSS_BASIS
    parts = [scene_html(i, sc, acc) for i, sc in enumerate(scenes)]
    bar_h = 360 if presenter else 560
    js = "\n".join(scene_js(i, sc, acc, bar_h=bar_h, presenter=presenter)
                   for i, sc in enumerate(scenes))
    pr_html = ""
    if presenter:
        css += CSS_PRESENTER
        pr_html = presenter_html(scenes[0].get("brand", "왕별이") if scenes else "왕별이")
        js += "\n" + presenter_js(scenes, total)
    out_html = ""
    if outro and fx:
        # 훅·이펙트 날: 끝인사는 제목 자리에만 띠로 — 표는 그대로 보인다(쇼츠가 처음으로 돌아가는 이음매에 표가 남는다)
        css += CSS_OUTRO + CSS_OUTRO_BANNER
        out_html = outro_banner_html(outro)
        js += "\n" + outro_banner_js(outro)
    elif outro:
        # 표 쇼츠 끝인사 — 덕담표(밝은 꽃 바탕) 뒤면 밝은 판, 그 밖(어두운 표)은 어두운 판
        css += CSS_OUTRO
        out_html = outro_html(outro, light=bool(scenes) and scenes[-1].get("type") == "bless")
        js += "\n" + outro_js(outro)
    fx_html = bright_html = ""
    if fx and scenes:
        import table_fx
        css += table_fx.CSS_BRIGHT + table_fx.CSS                # 밝은 판(12/18) — 배경 그림 대신 밝은 바탕(장면 밑)
        bg = False
        bright_html = table_fx.BRIGHT_HTML
        ov_html, fx_js = table_fx.overlay(scenes[0], table_boxes(scenes[0]), total, fx.get("narration", ""),
                                          float(fx.get("vo_t0") or 0.0), fx.get("vo_dur"),
                                          end_at=(float(outro["start"]) if outro else total), seal=fx.get("seal") or "1위")
        fx_html = ov_html
        js += "\n" + fx_js
    in_html = ""
    if intro and fx:
        pass                                  # 도장 판 대신 1위 칸에 도장(table_fx) — 표를 가리지 않는다
    elif intro:
        # 표 쇼츠 첫 1초 도장(intro.py) — 덕담표(밝은 꽃 바탕)면 밝은 판
        css += CSS_INTRO
        in_html = intro_html(intro, light=bool(intro.get("light")))
        js += "\n" + intro_js(intro)
    bg_html = ""
    if bg:
        css += CSS_BG
        bg_html = '<div id="bg"></div><div id="scrim"></div>\n'
        # 영상 내내 천천히 당긴다 — 정지 사진이 아니라는 신호
        js += f'\ntl.fromTo("#bg",{{scale:1.0}},{{scale:1.12,duration:{total:.2f},ease:"none"}},0);'
        # ★장면이 투명해져서 다음 장면이 들어올 때 이전 글자가 비쳐 겹친다 → 나가는 장면을 지운다
        for i in range(len(scenes) - 1):
            js += (f'\ntl.to("#s{i}",{{opacity:0,duration:0.35,ease:"power1.in"}},'
                   f'{scenes[i + 1]["start"]:.2f});')
    return f"""<!doctype html>
<html lang="ko"><head><meta charset="UTF-8" />
<meta name="viewport" content="width=1080, height=1920" />
<script src="https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/gsap.min.js"></script>
<style>{css}</style></head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{total:.2f}" data-width="1080" data-height="1920">
{bg_html}{bright_html}{''.join(parts)}
{pr_html}{fx_html}{out_html}{in_html}<div id="progbase"></div><div id="prog"></div>
<div id="fade"></div>
</div>
<script>
window.__timelines = window.__timelines || {{}};
const tl = gsap.timeline({{ paused:true }});
function cu(sel,from,to,t,dur,fmt){{const o={{v:from}},el=document.querySelector(sel);tl.to(o,{{v:to,duration:dur,ease:"power2.out",onUpdate:()=>{{el.textContent=fmt(o.v);}}}},t);}}
{js}
// 상단 진행 바 — 전체 길이에 걸쳐 선형으로 찬다(남은 분량이 보이면 이탈이 준다)
tl.fromTo("#prog",{{scaleX:0}},{{scaleX:1,duration:{total:.2f},ease:"none"}},0);
// ★끝에 검정 페이드를 두지 않는다(2026-09-27) — 쇼츠는 끝나면 처음부터 다시 돈다.
//   0.7초 검정 화면이 반복 재생의 이음매를 끊고 '끝났다' 신호를 줬다. 마지막 장면이 그대로 머문다.
window.__timelines["main"] = tl;
</script>
</body></html>
"""


def synth_vo(text, out_base, voice=None, preset=None):
    """내레이션 한 줄 → 음성 파일. out_base 는 확장자 없는 경로, 만든 파일 경로를 돌려준다.

    VO_BACKEND=wbspark 면 DGX Supertonic 프리셋(wav)을 먼저 쓰고, 실패하면 edge-tts(mp3).
    """
    if VO_BACKEND == "wbspark" and preset:
        try:
            import wbspark
            import vo_check
            wav = out_base + ".wav"
            if wbspark.tts(text, wav, preset):
                # ★12/6 받아쓰기 대조(vo_check) — 순위·생년·띠가 대본과 다르면 한 번 더, 또 다르면 이 장면만 edge
                wav2 = out_base + "_redo.wav"
                use = vo_check.verify(text, wav, lambda: wav2 if wbspark.tts(text, wav2, preset) else None)
                if use:
                    return use
                sys.stderr.write("[warn] 받아쓰기가 두 번 다 달라 → 이 장면은 edge-tts\n")
            else:
                sys.stderr.write("[warn] Supertonic 실패 → 이 장면은 edge-tts\n")
        except Exception as e:  # noqa: BLE001
            sys.stderr.write(f"[warn] Supertonic 예외: {e} → 이 장면은 edge-tts\n")
    mp3 = out_base + ".mp3"
    sh([sys.executable, "-m", "edge_tts", "--voice", voice or NARRATOR, f"--rate={VO_RATE}",
        "--text", text, "--write-media", mp3])
    return mp3


def _stage_bg(src):
    """키비주얼을 HyperFrames 프로젝트 assets/_bg.jpg 로 옮긴다. 없거나 실패하면 False(검정 배경).

    ★이전 실행의 _bg.jpg 가 남아 엉뚱한 그림이 깔리지 않게, 그림이 없을 때는 지운다.
    """
    dst = os.path.join(PROJ, "assets", "_bg.jpg")
    if os.path.exists(dst):
        os.remove(dst)
    if not src or not os.path.exists(src):
        return False
    try:
        from PIL import Image, ImageEnhance, ImageFilter, ImageOps
        img = ImageOps.fit(Image.open(src).convert("RGB"), (W, H), Image.LANCZOS)
        # 흐림·채도는 여기서 굽는다(CSS filter 는 프레임마다 다시 계산돼 렌더가 느려진다)
        img = ImageEnhance.Color(img.filter(ImageFilter.GaussianBlur(2))).enhance(1.1)
        img.save(dst, "JPEG", quality=90)
        return True
    except Exception as e:  # noqa: BLE001
        sys.stderr.write(f"[warn] 키비주얼 준비 실패 → 검정 배경: {e}\n")
        return False


# ★2026-12-06 목소리 트랙 섞기(ffmpeg) — Actions 실행기가 ubuntu-26.04(ffmpeg 8.0.1)로 바뀐 뒤 'amix → apad'
#   (끝없이 무음을 덧대고 -t 로 자르던 모양)가 몇 번에 한 번꼴로 ① 끝나지 않거나(11/30~12/5 채우기 PR 실행기가
#   20분쯤 뒤 통째로 죽은 원인 · test_shorts_bgm) ② apad=whole_dur 로 바꿔도 덧대기를 빼먹고 목소리 끝(3.8초)에서
#   끝났다(Actions 에서 10번 중 1번 · ffprobe 로 확인). 그래서 apad 를 쓰지 않는다:
#   길이 total 짜리 무음 바탕(anullsrc)에 목소리를 얹고 amix duration=first 로 바탕 길이에서 끝낸다(소리 크기는 그대로).
#   더해서 -nostdin · 시간 제한 MIX_TIMEOUT — 배경음 섞기는 넘기면 목소리만으로, 목소리만 섞기는 한 번 더.
MIX_TIMEOUT = 120   # 초 — 섞기는 보통 몇 초


def vo_track(scenes, outro, total, workdir, spec) -> str:
    """장면마다 목소리를 시작 시각에 맞춰 한 트랙으로(끝인사 포함). spec['_bgm'] 이 있으면 곡을 밑에 깐다
    (표 쇼츠 배경음 A/B · shorts_bgm.py — 곡은 끝없이 되풀이(-stream_loop) · 말할 때 더 줄인다).
    실제로 깔렸는지는 spec['_bgm_applied'] 에 남긴다(run_pipeline 이 ledger 에 적는다)."""
    ins, filt, labs = [], [], []
    for i, sc in enumerate(scenes):
        ins += ["-i", sc["_vo"]]
        ms = int((sc["start"] + 0.3) * 1000)
        filt.append(f"[{i}]adelay={ms}|{ms}[a{i}]"); labs.append(f"[a{i}]")
    if outro:
        i = len(scenes)
        ins += ["-i", outro["vo"]]
        ms = int((outro["start"] + OUTRO_LEAD) * 1000)
        filt.append(f"[{i}]adelay={ms}|{ms}[a{i}]"); labs.append(f"[a{i}]")
    chime = (spec.get("_intro_applied") or {}).get("chime")
    if chime and os.path.isfile(chime):
        i = len(labs)
        ins += ["-i", chime]
        filt.append(f"[{i}]adelay=0|0[a{i}]"); labs.append(f"[a{i}]")    # 첫 화면 도장의 '띵'(0초)
    vo = os.path.join(workdir, "votrack.m4a")
    # 무음 바탕(길이 total) + 목소리들 → 바탕 길이에서 끝(normalize=0 이라 바탕은 소리를 바꾸지 않는다)
    voices = (f"anullsrc=r=48000:cl=mono:d={total:.2f}[vbase];" + ";".join(filt) + ";[vbase]" + "".join(labs)
              + f"amix=inputs={len(labs) + 1}:normalize=0:duration=first")
    spec["_bgm_applied"] = None
    bgm = spec.get("_bgm")
    if bgm and os.path.isfile(str(bgm.get("path", ""))):
        import shorts_bgm
        # ★목소리(모노)를 스테레오로 바꿀 때 양쪽에 그대로 복사한다(pan) — aformat 로 올리면 −3dB 작아져서
        #   '까는 날'만 목소리가 작아지는 A/B 오염이 생겼다(11/30 견본에서 잼: 말하는 구간 −25.2 → −28.0dB).
        fc = (voices + ",aformat=sample_rates=48000:channel_layouts=mono,pan=stereo|c0=c0|c1=c0,asplit=2[vo][vsc];"
              + shorts_bgm.graph(len(labs), total, float(bgm.get("db", shorts_bgm.DB))))
        try:
            # 시간 제한(MIX_TIMEOUT)을 넘기면 멈춘 것으로 보고 목소리만으로 다시 만든다(쇼츠는 나간다)
            sh([FFMPEG, "-nostdin", "-y", *ins, "-stream_loop", "-1", "-i", bgm["path"], "-filter_complex", fc,
                "-map", "[a]", "-t", f"{total:.2f}", "-c:a", "aac", "-b:a", "192k", vo], timeout=MIX_TIMEOUT)
            spec["_bgm_applied"] = {k: bgm.get(k) for k in ("title", "artist", "date", "db")}
            return vo
        except Exception as e:  # noqa: BLE001 — 곡이 깨져도 쇼츠는 목소리만으로 나간다
            sys.stderr.write(f"[warn] 배경음 섞기 실패 → 목소리만: {str(e)[-300:]}\n")
    cmd = [FFMPEG, "-nostdin", "-y", *ins, "-filter_complex", voices + "[a]", "-map", "[a]", "-t", f"{total:.2f}",
           "-c:a", "aac", "-b:a", "192k", vo]
    try:
        sh(cmd, timeout=MIX_TIMEOUT)
    except subprocess.TimeoutExpired:
        sys.stderr.write(f"[warn] 목소리 섞기가 {MIX_TIMEOUT}초 안에 안 끝남 → 한 번 더\n")
        sh(cmd, timeout=MIX_TIMEOUT)
    return vo


def build_motion(spec, out_mp4, workdir, quality="standard"):
    os.makedirs(workdir, exist_ok=True)
    os.environ["PATH"] = os.environ.get("PATH", "") + os.pathsep + os.path.dirname(FFMPEG)
    scenes = spec["scenes"]
    # 한 장 표는 화면 전체를 쓴다 → 진행자 자리 없음
    pr_on = presenter_on(spec.get("topic", "")) and not any(sc.get("type") in ("card", "grid", "news", "tier", "gunghap", "bless", "agetable", "yearlist", "wisdom") for sc in scenes)
    duo = pr_on and os.environ.get("PRESENTER_DUO", "1") not in ("0", "false", "False")
    assign_speakers(scenes, duo=duo)
    if scenes and scenes[0].get("type") == "hook" and top_hook_on(spec.get("topic", "")):
        scenes[0]["_top"] = True
    # ① VO + 길이 → 타이밍 (진행자 2인이면 장면마다 말하는 사람 목소리)
    import vo_check
    vo_check.reset()                       # 받아쓰기 대조는 한 편마다 새로 센다(시간 예산 포함)
    # ⓪ 표 쇼츠 첫 1초 도장(intro.py) — 글 배치가 깨지면 도장 없이 간다. 첫 내레이션 앞에 "왕별이 운세!"
    intro_st = None
    if spec.get("_intro") and scenes:
        try:
            import intro as intro_mod
            intro_html(spec["_intro"])
            intro_st = dict(spec["_intro"], hold=intro_mod.HOLD, fade=intro_mod.FADE)
            scenes[0]["narration"] = intro_mod.with_prefix(scenes[0].get("narration", ""))
        except Exception as e:  # noqa: BLE001
            sys.stderr.write(f"[warn] 첫 화면 도장 실패 → 도장 없이: {e}\n")
            intro_st = None
    start = 0.0
    for i, sc in enumerate(scenes):
        # duo 가 아니면 assign_speakers 가 전부 별하로 둔다 → 별하 목소리 = 기존 단일 내레이터
        spk = SPEAKERS[sc["_spk"]]
        vo = synth_vo(sc["narration"], os.path.join(workdir, f"vo_{i}"),
                      voice=spk["voice"], preset=spk["preset"])
        if i == 0 and intro_st:
            try:                           # 도장이 걷히기 전에 "왕별이 운세!"가 들리게 — 앞 무음(0.4~0.6초)을 자른다
                vo = _trim_silence(vo, os.path.join(workdir, "vo_0_trim.wav"))
            except Exception as e:  # noqa: BLE001
                sys.stderr.write(f"[warn] 첫 목소리 앞 무음 자르기 실패 → 그대로: {e}\n")
        sc["_vo"] = vo
        vis = probe_dur(vo) + PAD
        sc["start"] = round(start, 2)
        sc["clip"] = round(vis + (0.5 if i < len(scenes) - 1 else 0.0), 2)
        start += vis - OVERLAP
    total = round(scenes[-1]["start"] + (probe_dur(scenes[-1]["_vo"]) + PAD), 2)
    spec["_vo_check"] = vo_check.summary()
    if spec["_vo_check"]:
        v = spec["_vo_check"]
        print(f"   🎧 받아쓰기 대조: 맞음 {v['ok']}/{v['checked']} · 다시 {v['redo']} · edge {v['edge']}"
              f" · 건너뜀 {v['skipped']} ({v['sec']}초)")
    # ②' 표 쇼츠 끝인사(outro.py) 목소리를 먼저 만든다 — 길이를 알아야 표를 얼마나 붙잡아 둘지(TOTAL_CAP) 정한다.
    #   목소리가 안 되면 끝인사 없이 간다.
    oa = None
    if spec.get("_outro"):
        try:
            outro_html(spec["_outro"])                       # 글 배치가 깨지면 여기서 걸러 끝인사 없이 간다
            oa = outro_audio(spec["_outro"], workdir)
        except Exception as e:  # noqa: BLE001
            sys.stderr.write(f"[warn] 끝인사 목소리 실패 → 끝인사 없이: {e}\n")
            oa = None
    # 한 장 표처럼 내레이션이 짧은 형식은 최소 길이만큼 화면을 붙잡아 둔다(오디오는 apad 로 무음 채움)
    #   첫 화면 도장이 있으면 덮은 시간만큼 더(table_min_total · 끝인사까지 TOTAL_CAP 안)
    # ⓪' 표 쇼츠 훅·이펙트(table_fx · 12/20~) — 도장 판이 표를 덮지 않으니 덮던 시간만큼 늘리지 않는다
    fx_st = None
    if spec.get("_fx") and scenes:
        fx_st = dict(spec["_fx"], narration=scenes[0].get("narration", ""), vo_t0=scenes[0]["start"],
                     vo_dur=round(probe_dur(scenes[0]["_vo"]), 2), seal=(spec.get("_intro") or {}).get("seal") or "1위")
    spec["_fx_applied"] = bool(fx_st)
    min_total = table_min_total(spec.get("_min_total"), None if fx_st else intro_st, oa["dur"] if oa else 0.0)
    if total < min_total:
        scenes[-1]["clip"] = round(min_total - scenes[-1]["start"], 2)
        total = round(min_total, 2)
    # 끝인사는 표가 다 끝난 뒤(최소 길이까지 머문 뒤)에 붙인다
    outro = None
    if oa:
        outro = dict(spec["_outro"], start=total, **oa)
        total = round(total + oa["dur"], 2)
        scenes[-1]["clip"] = round(total - scenes[-1]["start"], 2)    # 표는 끝인사 밑에 그대로 깔린다
    spec["_outro_applied"] = outro
    if intro_st:
        try:
            intro_st["chime"] = intro_chime(workdir)
        except Exception as e:  # noqa: BLE001 — 띵 소리가 안 돼도 도장은 간다
            sys.stderr.write(f"[warn] 띵 소리 만들기 실패 → 소리 없이: {e}\n")
    spec["_intro_applied"] = intro_st
    # ③ HTML
    has_bg = _stage_bg(None if fx_st else spec.get("_bg"))     # 밝은 판 날은 배경 그림을 깔지 않는다(table_fx)
    with open(os.path.join(PROJ, "index.html"), "w", encoding="utf-8") as f:
        acc = spec.get("accent") or topic_accent(spec.get("topic", ""))
        f.write(build_html(scenes, total, acc, bg=has_bg, presenter=pr_on, outro=outro, intro=intro_st, fx=fx_st))
    why = "" if pr_on or not presenter_on() else f" (토픽 {spec.get('topic', '')!r} 은 진행자 제외 — PRESENTER_TOPICS)"
    print(f"   🎙️ 진행자: {'별이·별하 번갈아' if duo else ('별하' if pr_on else '없음')}{why} · 목소리 {VO_BACKEND}")
    # ④ render
    silent = os.path.join(workdir, "silent.mp4")
    r = subprocess.run(f'npx --yes hyperframes@0.7.9 render --quality {quality} --output "{silent}"',
                       cwd=PROJ, shell=True, capture_output=True, text=True)
    if r.returncode != 0:
        raise RuntimeError(f"render 실패\n{(r.stdout or '')[-1500:]}\n{(r.stderr or '')[-1500:]}")
    # ⑤ VO 트랙(장면 시작 정렬 · 배경음 A/B 면 곡을 밑에) + mux
    vo = vo_track(scenes, outro, total, workdir, spec)
    os.makedirs(os.path.dirname(out_mp4) or ".", exist_ok=True)
    sh([FFMPEG, "-y", "-i", silent, "-i", vo, "-map", "0:v", "-map", "1:a",
        "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", out_mp4])
    ot = f", 끝인사 {outro['dur']:.1f}s · 빠르기 ×{outro['tempo']:.2f}" if outro else ""
    if intro_st:
        ot += f", 첫 화면 도장 '{intro_st.get('big', '')}'"
    if fx_st:
        ot += ", 밝은 판 + 훅·이펙트(1위 칸 도장·빛·끝인사 띠)"
    if spec.get("_bgm_applied"):
        ot += f", 배경음 '{spec['_bgm_applied']['title']}' {spec['_bgm_applied']['db']}dB"
    print(f"✅ {out_mp4}  ({total:.1f}s, {len(scenes)} scenes{ot})")
    return out_mp4


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--spec", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--quality", default="standard", choices=["draft", "standard", "high"])
    args = ap.parse_args()
    with open(args.spec, encoding="utf-8") as f:
        spec = json.load(f)
    wd = os.path.join(HERE, "motion", "_work")
    build_motion(spec, args.out, wd, args.quality)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
