#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""왕별이 라디오 · 밤 편 '잠들기 전 복 받는 시간' — 사실(코드) · 대본 검사 · 구성 · 업로드 글 (2026-11-28).

왜(2026-11-28 사용자): "운전하면서·조깅하면서·자기 전에·집에서 라디오 듣는 것처럼 자연스럽게 보는 채널".
  견본(21분) 뒤 사용자: "F2로 하고 빗소리 30분으로 늘려서" → 말 15~19분 + 빗소리 30분 ≈ 45~50분.

나눠 맡는다:
  · 코드가 정한다 — 내일 띠 순위·생년·한 줄(fortune_card 와 같은 계산 = 다음 날 아침 표와 같다) · 행운의 색·좋은 시간
    · 오늘 밤 이야기의 갈래(야담/노후 사연)·주제(순환) · 고정 진행 말(인사·띠 부르기·생년 호명·댓글 부탁·잘 자요·빗소리 신호).
  · API 가 쓴다(tools/radio_api.py) — 계절 안부 몇 줄 · 띠마다 내일 한마디·작은 실천·덧붙임·끝 인사
    · 오늘 밤 이야기(창작 · 제목·본문·생각해 볼 말·배경 그림 설명) · 따라 하는 좋은 말 8줄.

★11/29 개편(사용자 "뭔 옛날이야기야… 어른들이 저런 걸 좋아할 거라 생각해?"): 아이용 전래동화·옛말 코너를 뺐다.
  조사(https://claude.ai/artifact/S7xYN723ZSrm8KFwgryLLo — 올해 20분+ 롱폼 조회수 중앙값): 노후 사연 64만 · 야담 55만
  · 띠별 운세 1.3만. 어르신들이 듣는 건 '어른 이야기'(시집살이·고부·효·재물 반전·지혜로운 어른·권선징악).
  → 순서: 안부 → 오늘 밤 이야기(맨 앞 · 창작이라고 밝힌다) → 내일 띠별 운세 → 따라 하는 좋은 말 → 잘 자요 → 빗소리.
  · 검사(check)가 막는다 — 금지어(의료·투자·겁주기·무속·종교·명리 용어·게임 말투) · 숫자·영어·한자 · 순위 말
    · 다른 띠 이름 · 길이 · 반복. 규칙은 코드에만 있다(부탁은 자주 무시된다).

    python pipeline/radio_night.py facts [--date 2026-11-28]       # API 에 줄 사실(사람이 보기)
    python pipeline/radio_night.py check <대본.json> [--date …]      # 검사만
    python pipeline/radio_night.py compose <대본.json> <plan.json>   # 렌더 계획으로
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import random
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)

import birth_basis  # noqa: E402
import fortune_card as FC  # noqa: E402
import weekly_fortune as WF  # noqa: E402

KST = dt.timezone(dt.timedelta(hours=9))
ANIMALS = FC.ANIMALS
SERIES = "잠들기 전 복 받는 시간"
PLAYLIST = os.environ.get("RADIO_PLAYLIST") or SERIES
PLAYLIST_DESC = ("잠들기 전에 라디오처럼 틀어 두세요. 오늘 밤 이야기(창작 야담·노후 사연) · 내일 띠별 운세(생년 호명) · "
                 "따라 하는 좋은 말 · 빗소리. 매일 저녁 여덟 시에 올라와요.")
MARKER = "왕별이 라디오 · 밤 편"
CATEGORY = "24"
SYNTHETIC = os.environ.get("RADIO_SYNTHETIC", "0") == "1"   # 그림체 배경 — 채널 운세 관례대로 표시 안 함
PUBLISH_HHMM = os.environ.get("RADIO_PUBLISH_HHMM") or "20:00"
RAIN_MIN = float(os.environ.get("RADIO_RAIN_MIN", "30"))
# ★2026-12-06 사용자 '롱폼 끝, 빗소리 직전에 구독 부탁 한마디' — 고정 한 줄(API 가 쓰지 않는다 · 매일 같은 말).
#   '구독하면 복 받는다' 같은 미끼는 쓰지 않는다(02 규칙). 올라오는 시각이 바뀌면 시각 대신 '이 시간'으로 말한다.
SUBSCRIBE_LINE = ("구독 눌러 두시면, 매일 저녁 여덟 시에 놓치지 않고 들으실 수 있어요." if PUBLISH_HHMM == "20:00"
                  else "구독 눌러 두시면, 매일 이 시간에 놓치지 않고 들으실 수 있어요.")

# ══ 1. 말로 읽는 숫자 ═══════════════════════════════════════════════════════════════════
_D = ["", "일", "이", "삼", "사", "오", "육", "칠", "팔", "구"]
MONTH_KO = {1: "일월", 2: "이월", 3: "삼월", 4: "사월", 5: "오월", 6: "유월", 7: "칠월", 8: "팔월", 9: "구월",
            10: "시월", 11: "십일월", 12: "십이월"}
WEEKDAY_KO = ["월요일", "화요일", "수요일", "목요일", "금요일", "토요일", "일요일"]
DAYS_LEFT_KO = {0: "", 1: "하루", 2: "이틀", 3: "사흘", 4: "나흘", 5: "닷새", 6: "엿새", 7: "이레"}


def num_ko(n: int) -> str:
    """1~99 → 한자어 수(이십구). 0 은 ''."""
    t, o = divmod(int(n), 10)
    return (("" if t == 1 else _D[t]) + "십" if t else "") + _D[o]


def yy(year: int) -> str:
    """1948 → '사십팔' (어르신들이 말하는 대로 · 두 자리)."""
    return num_ko(year % 100) or "영"


def date_ko(d: dt.date) -> str:
    return f"{MONTH_KO[d.month]} {num_ko(d.day)}일"


def years_spoken(animal: str) -> str:
    return ", ".join(yy(y) + "년생" for y in FC.years_of(animal))


def years_screen(animal: str) -> str:
    return " · ".join(f"{y % 100:02d}" for y in FC.years_of(animal)) + "년생"


# ══ 2. 오늘 밤 이야기 — 갈래·주제(코드가 정하고, 이야기는 API 가 날마다 새로 짓는다) ══════════════════
# 아이용 전래동화 금지(11/29). 어른 이야기 — 시집살이·고부·효·재물 반전·지혜로운 어른·권선징악·꼭 해피엔딩.
STORY_KINDS = [
    {"id": "yadam", "name": "야담", "label": "창작 야담",
     "how": "조선 시대 고을·장터·양반집·초가 배경. 삼인칭으로 '~했어요·~했지요·~했대요'. 사또·대감·시어머니·며느리·머슴·장사꾼 같은 인물."},
    {"id": "saeyeon", "name": "노후 사연", "label": "창작 노후 사연",
     "how": "지금 시대 한국. 육칠십대 주인공. 일인칭('저는 올해 일흔둘입니다')이나 삼인칭. 자식·며느리·사위·손주·이웃·옛 친구."},
]
STORY_THEMES = [
    "모질어 보이던 어른(시어머니·시아버지)의 숨은 깊은 뜻이 끝에 드러난다",
    "효자·효부가 끝내 복을 받고, 불효한 사람은 뉘우친다",
    "무시당하던 어른의 반전 — 알고 보니 넉넉한 마음과 지혜를 지닌 사람",
    "욕심부린 사람은 제 꾀에 넘어가고, 정직한 사람은 복을 받는다",
    "오래전 베푼 작은 은혜가 큰 복으로 돌아온다",
    "형제·동서·사돈 사이의 오해가 풀리고 정을 되찾는다",
    "가난한 며느리(사위)의 지혜와 살림 솜씨로 집안이 일어선다",
    "자식을 위한 부모의 말 못 한 희생이 뒤늦게 밝혀진다",
    "이웃끼리 정을 나눈 집에 뜻밖의 복이 든다",
    "수십 년 만에 다시 만난 사람과의 따뜻한 인연",
]
# 배경 그림 설명(영어)에 들어가면 안 되는 말 — 사람 얼굴은 그림이 망가지기 쉽다(배경은 사람 없이)
SCENE_PEOPLE = re.compile(r"\b(people|person|man|men|woman|women|girl|boy|child|children|kid|lady|face|bride|"
                          r"mother|father|grandmother|grandfather|wife|husband|text|letters?|words?)\b", re.I)

COLORS = ["하늘색", "초록색", "노란색", "분홍색", "남색", "보라색", "빨간색", "베이지색", "주황색", "금색", "갈색", "연두색"]
TIMES = [("오전 여덟 시", "오전 8시"), ("오전 아홉 시", "오전 9시"), ("오전 열 시", "오전 10시"), ("오전 열한 시", "오전 11시"),
         ("점심 무렵", "점심 무렵"), ("오후 한 시", "오후 1시"), ("오후 두 시", "오후 2시"), ("오후 세 시", "오후 3시"),
         ("오후 네 시", "오후 4시"), ("오후 다섯 시", "오후 5시"), ("저녁 여섯 시", "저녁 6시"), ("저녁 일곱 시", "저녁 7시")]
SEASON = {1: "한겨울 · 해가 짧고 밤이 길다", 2: "늦겨울 · 입춘 무렵, 봄을 기다린다", 3: "이른 봄 · 꽃샘추위",
          4: "봄 · 꽃 피는 때", 5: "늦봄 · 가정의 달", 6: "초여름", 7: "한여름 · 장마와 더위", 8: "늦여름 · 무더위",
          9: "초가을 · 선선한 바람", 10: "가을 · 단풍", 11: "늦가을 · 밤공기가 차가워진다, 김장철",
          12: "초겨울 · 한 해를 마무리하는 때, 동지"}


# ══ 3. 사실(코드가 정한다) ═══════════════════════════════════════════════════════════════
def tonight(now: dt.datetime | None = None) -> dt.date:
    return (now or dt.datetime.now(KST)).astimezone(KST).date()


BASE = dt.date(2026, 11, 28)          # 견본 날 — 갈래·주제 순환의 0번


def _ord(d: dt.date) -> int:
    return (d - BASE).days


def pick_kind(d: dt.date) -> dict:
    """야담 ↔ 노후 사연 하루씩 번갈아."""
    return STORY_KINDS[_ord(d) % len(STORY_KINDS)]


def pick_theme(d: dt.date) -> str:
    """주제 열 가지를 사흘 간격으로 돈다(3 과 10 은 서로소 — 열흘에 한 번씩 전부)."""
    return STORY_THEMES[(_ord(d) * 3) % len(STORY_THEMES)]


def tone_of(rank: int) -> str:
    if rank <= 3:
        return "밝게 — 기운이 아주 좋은 세 띠 가운데 하나. 반가운 소식 위주로"
    if rank <= 8:
        return "차분하게 — 무난하고 소소한 기쁨"
    return "다정하게 — 조심할 점 하나를 부드러운 조언으로(겁주지 않는다)"


def facts(d: dt.date) -> dict:
    """오늘 밤(d) 방송의 사실 — 내일(d+1) 띠 순위는 다음 날 아침 표와 같은 계산."""
    tm = d + dt.timedelta(days=1)
    rows = {r["animal"]: r for r in FC.build_rows(FC.make_storyboard(tm))}
    rnd = random.Random(f"radio|{d.isoformat()}")
    colors, times = COLORS[:], TIMES[:]
    rnd.shuffle(colors)
    rnd.shuffle(times)
    top = [r["animal"] for r in sorted(rows.values(), key=lambda r: r["rank"])[:3]]
    nxt = dt.date(d.year + (d.month == 12), d.month % 12 + 1, 1)
    ddi = {}
    for i, a in enumerate(ANIMALS):
        r = rows[a]
        ddi[a] = {"rank": r["rank"], "key": r["line"], "years": r["years"], "top": a in top, "tone": tone_of(r["rank"]),
                  "color": colors[i], "time_say": times[i][0], "time_show": times[i][1]}
    return {"date": d.isoformat(), "for_date": tm.isoformat(), "weekday": WEEKDAY_KO[d.weekday()],
            "for_weekday": WEEKDAY_KO[tm.weekday()], "date_ko": date_ko(d), "for_date_ko": date_ko(tm),
            "days_left": (nxt - d).days - 1, "season": SEASON[d.month], "top": top, "ddi": ddi,
            "kind": pick_kind(d), "theme": pick_theme(d)}


# ══ 4. API 에 주는 글 ════════════════════════════════════════════════════════════════════
LIMITS = {"hello": (2, 5, 8, 60), "msg": (28, 110), "tip": (28, 110), "more": (18, 90), "bye": (12, 55),
          "story_title": (12, 40), "story_lines": (70, 170, 6, 90), "story_chars": (3500, 7000),
          "think": (2, 5, 6, 60), "card": (2, 16), "scene": (30, 240), "wish": (8, 6, 26), "night": (0, 2, 6, 50),
          "plan_chars": (7600, 12500)}
STORY_TARGET = (4500, 6000)          # 이야기 본문 목표 글자(말 12~16분) — 검사 범위보다 좁게 부탁한다


def brief(d: dt.date) -> str:
    f = facts(d)
    L = LIMITS
    rows = []
    for a in ANIMALS:
        x = f["ddi"][a]
        rows.append(f"- {a}띠({years_screen(a)}) · 내일 순위 {x['rank']}위(말하지 말 것) · 화면 한 줄 '{x['key']}'"
                    f" · 말투: {x['tone']}")
    kd = f["kind"]
    left = f"이번 달 남은 날: {DAYS_LEFT_KO.get(f['days_left'], str(f['days_left']) + '일')}" if f["days_left"] else "오늘이 이달 마지막 날"
    return f"""# 오늘 밤 방송 사실(코드가 정했다 — 바꾸지 않는다)
- 오늘 밤: {f['date']} {f['weekday']} ({f['date_ko']}) · {left} · 계절: {f['season']}
- 내일: {f['for_date']} {f['for_weekday']} ({f['for_date_ko']})
- 오늘 밤 이야기(방송 맨 앞 · 새로 지은 창작): 갈래 '{kd['name']}' — {kd['how']}
  주제: {f['theme']}. 본문 {STORY_TARGET[0]:,}~{STORY_TARGET[1]:,}자(말 12~16분)로 넉넉하게.
- 내일 기운이 특히 좋은 세 띠(코드가 소개한다): {', '.join(a + '띠' for a in f['top'])}
- 띠별(쥐→돼지 순서로 방송한다. 생년 호명·행운의 색·좋은 시간은 코드가 붙인다):
{chr(10).join(rows)}

# 낼 것: 아래 모양의 JSON 하나(```json 블록). 모든 글은 소리 내어 읽는다 — 한글·문장부호만(숫자·영어·한자 금지).
{{
 "date": "{f['date']}",
 "hello": [ {L['hello'][0]}~{L['hello'][1]}문장 — '안녕하세요' 다음에 이어질 계절·하루 위로. 오늘 날씨를 단정하지 않는다 ],
 "ddi": {{
   "쥐": {{"msg": "내일 한마디 {L['msg'][0]}~{L['msg'][1]}자(화면 한 줄과 같은 뜻으로)", "tip": "작은 실천 {L['tip'][0]}~{L['tip'][1]}자",
          "more": "덧붙이는 다정한 말 {L['more'][0]}~{L['more'][1]}자", "bye": "'쥐띠 분들,'로 시작하는 끝 인사 {L['bye'][0]}~{L['bye'][1]}자"}},
   … 열두 띠 모두(쥐 소 호랑이 토끼 용 뱀 말 양 원숭이 닭 개 돼지) …
 }},
 "story": {{"title": "제목 {L['story_title'][0]}~{L['story_title'][1]}자 — 장면 하나와 궁금증('~한 까닭'·'~했더니'). 한글만(숫자도 한글로)",
           "scene": "배경 그림 설명(영어 {L['scene'][0]}~{L['scene'][1]}자) — 이야기 속 장소·사물·밤 풍경만. 사람·얼굴·글자는 넣지 않는다",
           "lines": [ 이야기 본문만 {L['story_lines'][0]}~{L['story_lines'][1]}문장(한 문장에 한 장면, 줄마다 {L['story_lines'][3]}자 이하) — 소개 말은 코드가 한다 ],
           "think": [ {L['think'][0]}~{L['think'][1]}문장 — 이야기 끝나고 우리 집·식구·어머니 이야기로 ],
           "card": "화면에 띄울 한 줄(줄바꿈 \\n 으로 두 줄까지, 줄마다 {L['card'][1]}자 이하)"}},
 "wish": [ 딱 {L['wish'][0]}줄 — 따라 하는 좋은 말. 줄마다 {L['wish'][1]}~{L['wish'][2]}자, '~니다.'로 끝 ],
 "night": [ {L['night'][0]}~{L['night'][1]}문장(없어도 된다) — 잠들기 전 포근한 한마디 ]
}}"""


# ══ 5. 검사 ══════════════════════════════════════════════════════════════════════════════
BAN = {k: v for k, v in WF.BAN.items()}
# '큰일'·'무서운'·'꽝' 은 뺐다 — 이야기(호랑이와 곶감)·안부(꽝꽝 언)·'큰일보다 작은 일' 에 자연스럽게 나온다
BAN["겁주는 말"] = BAN["겁주는 말"] + ("흉하", "흉한", "불길", "액운", "횡액", "끔찍", "피할 수 없",
                                     "화를 입", "화를 당", "불행", "최악", "되는 일이 없", "^운이 없", "불운")
BAN["게임·젊은 말투"] = ("레벨", "만렙", "버프", "너프", "꿀팁", "개꿀", "레전드", "끝판왕", "치트키", "존버", "떡상", "떡락",
                    "인생템", "핵이득", "ㅋㅋ", "ㅎㅎ", "등급", "티어", "에스급", "에이급")
# 오늘 밤 이야기는 창작이다 — 실화라고 말하거나 시청자가 보낸 사연인 척하지 않는다
BAN["지어낸 사연"] = ("실화", "실제로 있었던", "실제 있었던", "실제 이야기", "진짜 있었던",
                  "질문 주신", "보내 주신", "보내주신", "사연 주신", "사연을 보내", "댓글로 물어", "댓글 주신", "어느 시청자",
                  "한 시청자", "시청자분이")
# '주님'(공주님)·'사주'(사 주다)·'세운'(세운 계획)·'편인'(편인데)·'정인'·'일 등'(집안일 등) 은 낱말 안에 숨어 있어 뺐다
BAN["종교 말"] = ("^기도", "하나님", "하느님", "부처님", "예수", "아멘", "할렐루야", "나무아미타불", "관세음보살", "성경",
               "불경", "경전", "찬송", "염불", "교회", "성당", "법당")
BAN["명리 용어"] = ("육합", "삼합", "일진", "천간", "오행", "상생", "상극", "용신", "십신", "대운", "편재", "정재",
                 "식신", "겁재", "비견", "편관", "정관", "역마", "도화", "원진", "사주팔자")
BAN["순위 말"] = ("순위", "등수", "꼴찌", "꼴등", "번째로 좋", "번째로 낮", "가장 낮", "제일 낮", "가장 나쁜",
               "제일 나쁜", "가장 안 좋", "제일 안 좋")
# '삼 위예요'·'일위입니다' — '이 위에 얹어'·'아궁이 위에' 는 걸리지 않게 뒤 말을 좁혔다
RANK_RE = re.compile(r"(?<![가-힣])(?:[일이삼사오육칠팔구]|십[일이]?|열두|열한)\s?위(?:예요|에요|입니다|이에요|를 차지|권|로 올라|에 올라)")
HANJA = re.compile(r"[一-鿿㐀-䶿]")
SPOKEN_OK = WF.SPOKEN_OK
SCREEN_OK = re.compile(r"[가-힣\s.,!?~…'\"“”‘’()\-:·]")
ANIMAL_RE = re.compile(r"(" + "|".join(sorted(ANIMALS + ["범"], key=len, reverse=True)) + r")띠")


def _s(v) -> str:
    return re.sub(r"[ \t]+", " ", v).strip() if isinstance(v, str) else ""


def _lines(v) -> list[str]:
    return [_s(x) for x in v] if isinstance(v, list) else []


# 음식 '죽'(팥죽을 쑤어 — '죽을' 이 겁주는 말에 걸린다)·숨소리 '헉헉' 은 검사 전에 지운다
_FOOD_JUK = re.compile(r"(?:팥|호박|전복|흰|녹두|잣|깨|야채|채소)죽|죽(?=을 (?:쑤|끓|먹|드|한 그릇|퍼))")


def _for_ban(text: str) -> str:
    return _FOOD_JUK.sub(lambda m: m.group(0)[:-1] + "국", text).replace("헉헉", "")


def ban_list_text() -> str:
    """글쓰기 안내에 붙이는 금지어 목록(코드 검사와 같은 것)."""
    rows = [f"- {g}: {', '.join(w.lstrip('^') for w in ws)}" for g, ws in BAN.items()]
    rows.append("- 순위 말: '삼 위예요'·'일위입니다' 처럼 순위를 숫자로 말하기")
    rows.append("- 살·삼재 낱말: 쓰지 않는다(이 방송은 조언 틀이 없다)")
    return "\n".join(rows)


def _hit(w: str, text: str) -> bool:
    """'^낱말' = 낱말 첫머리에서만(앞에 한글이 붙으면 다른 말이다 — 보내오'기도'·기'운이 없'어)."""
    if w.startswith("^"):
        return re.search(r"(?<![가-힣])" + re.escape(w[1:]), text) is not None
    return w in text


STORY_RELAXED = ("단정·장담",)          # 이야기 속 대사('틀림없이 그 사람이다')는 운세 장담이 아니다


def ban_hits(text: str, story: bool = False) -> list[str]:
    import sal_frame
    text = _for_ban(text)
    out = []
    for group, words in BAN.items():
        if story and group in STORY_RELAXED:
            continue
        hit = [w.lstrip("^") for w in words if _hit(w, text)]
        if group == "의료 조언" and WF.CANCER_RE.search(text):
            hit.append("암")
        if hit:
            out.append(f"{group}: {', '.join(hit)}")
    if RANK_RE.search(text):
        out.append(f"순위 말: '{RANK_RE.search(text).group(0).strip()}'")
    out += [f"살·삼재: {v}" for v in sal_frame.violations(text)]
    return out


def bad_chars(text: str, ok=SPOKEN_OK) -> list[str]:
    return sorted({c for c in text if c != "\n" and not ok.fullmatch(c)})


def spoken_texts(sc: dict) -> list[tuple[str, str]]:
    """(자리, 글) — 대본에서 소리 내어 읽는 모든 칸."""
    out = [(f"hello[{i}]", x) for i, x in enumerate(_lines(sc.get("hello")))]
    for a in ANIMALS:
        x = (sc.get("ddi") or {}).get(a) or {}
        out += [(f"ddi.{a}.{k}", _s(x.get(k))) for k in ("msg", "tip", "more", "bye")]
    st = sc.get("story") or {}
    out.append(("story.title", _s(st.get("title"))))
    out += [(f"story.lines[{i}]", x) for i, x in enumerate(_lines(st.get("lines")))]
    out += [(f"story.think[{i}]", x) for i, x in enumerate(_lines(st.get("think")))]
    out += [(f"wish[{i}]", x) for i, x in enumerate(_lines(sc.get("wish")))]
    out += [(f"night[{i}]", x) for i, x in enumerate(_lines(sc.get("night")))]
    return out


def _norm(s: str) -> str:
    return re.sub(r"[^가-힣]", "", s or "")


def check(sc, d: dt.date | None = None) -> list[str]:
    """대본 검사 — 오류 목록(비면 통과)."""
    if not isinstance(sc, dict):
        return ["대본이 JSON 객체가 아니다"]
    errs: list[str] = []
    L = LIMITS
    if d is not None and _s(sc.get("date")) != d.isoformat():
        errs.append(f"date 는 '{d.isoformat()}' 여야 한다(지금 '{_s(sc.get('date'))}')")
    d = d or (dt.date.fromisoformat(_s(sc.get("date"))) if re.fullmatch(r"\d{4}-\d\d-\d\d", _s(sc.get("date"))) else None)
    f = facts(d) if d else None

    def count(name, xs, lo, hi):
        if not lo <= len(xs) <= hi:
            errs.append(f"{name}: {lo}~{hi}개여야 한다(지금 {len(xs)}개)")

    def length(where, s, lo, hi):
        n = len(s)
        if not lo <= n <= hi:
            errs.append(f"{where}: {lo}~{hi}자여야 한다(지금 {n}자) — '{s[:40]}'")

    hello = _lines(sc.get("hello"))
    count("hello", hello, L["hello"][0], L["hello"][1])
    for i, x in enumerate(hello):
        length(f"hello[{i}]", x, L["hello"][2], L["hello"][3])
    ddi = sc.get("ddi") if isinstance(sc.get("ddi"), dict) else {}
    extra = sorted(set(ddi) - set(ANIMALS))
    if extra:
        errs.append(f"ddi: 모르는 띠 {extra}")
    msgs = {}
    for a in ANIMALS:
        x = ddi.get(a)
        if not isinstance(x, dict):
            errs.append(f"ddi.{a}: 없다")
            continue
        for k in ("msg", "tip", "more", "bye"):
            length(f"ddi.{a}.{k}", _s(x.get(k)), *L[k])
        if not _s(x.get("bye")).startswith(f"{a}띠 분들"):
            errs.append(f"ddi.{a}.bye: '{a}띠 분들,'로 시작해야 한다 — '{_s(x.get('bye'))[:30]}'")
        others = {m.group(1) for k in ("msg", "tip", "more", "bye") for m in ANIMAL_RE.finditer(_s(x.get(k)))} - {a}
        if others:
            errs.append(f"ddi.{a}: 다른 띠 이름이 나온다 {sorted(others)}")
        msgs[a] = _s(x.get("msg"))
    names = list(msgs)
    for i, a in enumerate(names):
        for b in names[i + 1:]:
            sim = WF.similarity(msgs[a], msgs[b])
            if sim > 0.5:
                errs.append(f"ddi.{a}.msg 와 ddi.{b}.msg 가 너무 비슷하다({sim:.2f}) — 띠마다 다르게")
    st = sc.get("story") if isinstance(sc.get("story"), dict) else {}
    length("story.title", _s(st.get("title")), *L["story_title"])
    if ANIMAL_RE.search(_s(st.get("title"))):
        errs.append("story.title: 띠 이름을 넣지 않는다(이야기 제목이다)")
    scene = _s(st.get("scene"))
    length("story.scene", scene, *L["scene"])
    if not re.fullmatch(r"[A-Za-z0-9 ,.'\-]*", scene):
        errs.append("story.scene: 영어(알파벳·쉼표·마침표)로만 쓴다")
    if SCENE_PEOPLE.search(scene):
        errs.append(f"story.scene: 사람·얼굴·글자를 넣지 않는다 — '{SCENE_PEOPLE.search(scene).group(0)}'")
    sl = _lines(st.get("lines"))
    count("story.lines", sl, L["story_lines"][0], L["story_lines"][1])
    for i, x in enumerate(sl):
        length(f"story.lines[{i}]", x, L["story_lines"][2], L["story_lines"][3])
    n = sum(len(x) for x in sl)
    if not L["story_chars"][0] <= n <= L["story_chars"][1]:
        errs.append(f"story.lines: 합쳐서 {L['story_chars'][0]}~{L['story_chars'][1]}자여야 한다(지금 {n}자)")
    th = _lines(st.get("think"))
    count("story.think", th, L["think"][0], L["think"][1])
    for i, x in enumerate(th):
        length(f"story.think[{i}]", x, L["think"][2], L["think"][3])
    card = st.get("card") if isinstance(st.get("card"), str) else ""
    cl = [c.strip() for c in card.split("\n") if c.strip()]
    if not 1 <= len(cl) <= L["card"][0] or any(len(c) > L["card"][1] for c in cl):
        errs.append(f"story.card: 한두 줄, 줄마다 {L['card'][1]}자 이하(지금 {[len(c) for c in cl]})")
    if bad_chars(card, SCREEN_OK):
        errs.append(f"story.card: 화면에 못 쓰는 글자 {bad_chars(card, SCREEN_OK)}")
    for i in range(len(sl) - 1):
        if _norm(sl[i]) and _norm(sl[i]) == _norm(sl[i + 1]):
            errs.append(f"story.lines[{i + 1}]: 앞 문장과 똑같다")
    wish = _lines(sc.get("wish"))
    if len(wish) != L["wish"][0]:
        errs.append(f"wish: 딱 {L['wish'][0]}줄(지금 {len(wish)}줄)")
    for i, x in enumerate(wish):
        length(f"wish[{i}]", x, L["wish"][1], L["wish"][2])
        if not x.endswith("니다."):
            errs.append(f"wish[{i}]: '~니다.'로 끝나야 한다 — '{x}'")
    if len(set(_norm(x) for x in wish)) != len(wish):
        errs.append("wish: 같은 줄이 두 번 나온다")
    night = _lines(sc.get("night"))
    count("night", night, L["night"][0], L["night"][1])
    for i, x in enumerate(night):
        length(f"night[{i}]", x, L["night"][2], L["night"][3])
    for where, text in spoken_texts(sc):
        for h in ban_hits(text, story=where.startswith("story.lines")):
            errs.append(f"{where}: 금지어 {h} — '{text[:40]}'")
        bc = bad_chars(text)
        if bc:
            errs.append(f"{where}: 소리 내어 읽기 어려운 글자 {bc}(숫자·영어·한자 금지 — 한글로) — '{text[:40]}'")
    for h in ban_hits(card):
        errs.append(f"story.card: 금지어 {h}")
    if not errs and d is not None:
        n = stats(compose(sc, d))["chars"]
        lo, hi = L["plan_chars"]
        if not lo <= n <= hi:
            errs.append(f"전체 글자 {n}자 — {lo}~{hi}자(말 21~34분)여야 한다. 이야기를 {'늘려' if n < lo else '줄여'} 달라")
    return errs


# ══ 6. 구성(렌더 계획) ═══════════════════════════════════════════════════════════════════
def _c(text: str, slide: dict, pause: float | None = None) -> dict:
    d = {"text": _s(text), "slide": slide}
    if pause is not None:
        d["pause"] = pause
    return d


def split_sentences(s: str) -> list[str]:
    """두 문장짜리 글 → 문장 하나씩(목소리 조각을 짧게)."""
    out, cur = [], ""
    for ch in _s(s):
        cur += ch
        if ch in ".?!" and cur.strip():
            out.append(cur.strip())
            cur = ""
    if cur.strip():
        out.append(cur.strip())
    return out


CALLS = ["{a}띠입니다. {Y} {a}띠 분들.", "다음은 {a}띠예요. {Y} {a}띠 분들.", "{a}띠 차례예요. {Y} {a}띠 분들, 잘 들어 보세요."]


def compose(sc: dict, d: dt.date) -> dict:
    """대본(API) + 사실(코드) → 렌더 계획 {date, parts:[{id,title,bg,chunks:[{text,slide,pause?}]}]}."""
    f = facts(d)
    k = _ord(d)
    open_s = {"kind": "open", "date": f"{d.month}월 {d.day}일 {f['weekday']} 밤"}
    hello = [_c("안녕하세요. 잠들기 전 복 받는 시간입니다.", open_s)]
    hello += [_c(x, open_s) for x in _lines(sc.get("hello"))]
    hello += [_c(x, open_s) for x in (
        "오늘 밤에도 이야기 한 편 들려 드리고요, 이어서 내일 띠별 운세를 쥐띠부터 돼지띠까지 생년 불러 가며 들려 드릴게요.",
        "끝에는 마음 편해지는 좋은 말을 같이 따라 하고, 빗소리를 조용히 깔아 드릴게요.",
        ("화면은 안 보셔도 괜찮아요. 라디오처럼 틀어 두시고, 눈 감고 들으세요.",
         "설거지하시면서, 누워서 쉬시면서, 그냥 라디오처럼 틀어 두세요.")[k % 2],
        "자, 그럼 오늘 밤 이야기부터 시작할게요.")]
    parts = [{"id": "hello", "title": "안부 인사", "bg": "hello", "chunks": hello}]
    # 오늘 밤 이야기(맨 앞) — 창작이라고 소리로도 밝힌다
    st = sc["story"]
    kd = f["kind"]
    title = _s(st["title"])
    st_s = {"kind": "story", "title": title, "label": f"오늘 밤 이야기 · {kd['label']}"}
    think_s = {"kind": "story_think", "line": "\n".join(c.strip() for c in st["card"].split("\n") if c.strip())}
    parts.append({"id": "story", "title": f"오늘 밤 이야기 · {title}", "bg": "story", "chunks":
                  [_c(f"오늘 밤 들려 드릴 이야기는, {title}.", st_s),
                   _c("지어낸 이야기지만, 우리네 사는 모습이 고스란히 담겨 있어요. 편하게 들어 보세요.", st_s)]
                  + [_c(x, st_s) for x in _lines(st["lines"])] + [_c(x, think_s) for x in _lines(st["think"])]})
    tm = dt.date.fromisoformat(f["for_date"])
    top = f["top"]
    intro_s = {"kind": "ddi_intro", "date": f"{tm.month}월 {tm.day}일 {f['for_weekday']}", "top": top}
    parts.append({"id": "ddi_intro", "title": "내일 띠별 운세", "bg": "ddi", "chunks": [
        _c("이야기 잘 들으셨어요? 이제 내일 띠별 운세 들려 드릴게요.", intro_s),
        _c(f"내일은 {f['for_date_ko']}, {f['for_weekday']}이에요.", intro_s),
        _c(f"내일 기운이 특히 좋은 띠는 {top[0]}띠, {top[1]}띠, {top[2]}띠예요.", intro_s),
        _c("이 세 띠는 내일 마음먹은 일을 시작해 보셔도 좋겠어요.", intro_s),
        _c("띠는 입춘을 기준으로 봐요. 양력으로 일월이나 이월 초, 입춘 전에 태어나신 분은 앞 해 띠로 보세요.", intro_s),
        _c("그럼 쥐띠부터 시작할게요.", intro_s)]})
    for i, a in enumerate(ANIMALS):
        x, fx = sc["ddi"][a], f["ddi"][a]
        s = {"kind": "ddi", "animal": a, "years": fx["years"], "key": fx["key"], "color": fx["color"],
             "time": fx["time_show"], "top": fx["top"]}
        if i == 0:
            call = "쥐띠부터 볼게요. {Y} 쥐띠 분들."
        elif i == len(ANIMALS) - 1:
            call = "마지막으로 {a}띠예요. {Y} {a}띠 분들."
        else:
            call = CALLS[(k + i) % len(CALLS)]
        call = call.format(a=a, Y=years_spoken(a)) + (" 반가운 말씀 드릴게요." if fx["top"] else "")
        t = fx["time_say"]
        lucky = f"행운의 색은 {fx['color']}, 좋은 시간은 " + (f"{t}이에요." if t.endswith("무렵") else f"{t}쯤이에요.")
        ys = fx["years"]
        chunks = [_c(call, s)]
        for key in ("msg", "tip", "more"):
            chunks += [_c(y, s) for y in split_sentences(x[key])]
        chunks += [_c(lucky, s), _c(f"{yy(ys[0])}년생부터 {yy(ys[-1])}년생까지, " + _s(x["bye"]), s)]
        parts.append({"id": f"ddi_{a}", "title": f"{a}띠 ({'·'.join(f'{y % 100:02d}' for y in ys)}년생)", "bg": "ddi",
                      "chunks": chunks})
    outro_s = {"kind": "ddi_outro"}
    parts[-1]["chunks"] += [
        _c("열두 띠 운세, 모두 들려 드렸어요. 식구들 띠도 같이 들으셨죠?", outro_s),
        _c("댓글에 내 띠랑 사시는 동네, 그리고 오늘 이야기 어떠셨는지 남겨 주세요.", outro_s),
        _c("적어 두기만 해도 마음이 든든해지실 거예요.", outro_s)]
    wi = {"kind": "wish_intro"}
    wishes = _lines(sc["wish"])
    wch = [_c("이제 마음 편해지는 좋은 말을 같이 따라 해 볼게요.", wi),
           _c("제가 먼저 한 줄 읽으면, 마음속으로든 작은 목소리로든 천천히 따라 해 보세요.", wi),
           _c("숨을 한번 크게 들이쉬고, 천천히 내쉬고.", wi, pause=3.0),
           _c("시작할게요.", wi)]
    wch += [_c(w, {"kind": "wish", "line": w, "n": i + 1, "of": len(wishes)}, pause=5.5) for i, w in enumerate(wishes)]
    fam = {"kind": "wish_family"}
    wch += [_c("잘하셨어요.", fam),
            _c("이번에는 사랑하는 식구들 얼굴을 한 사람씩 떠올려 보세요.", fam),
            _c("이름을 마음속으로 한 번씩, 천천히 불러 주세요.", fam, pause=10.0),
            _c("그 이름 하나하나에, 오늘 밤 좋은 기운이 포근하게 내려앉기를 바랄게요.", fam)]
    parts.append({"id": "wish", "title": "따라 하는 좋은 말", "bg": "wish", "chunks": wch})
    ns = {"kind": "night"}
    night = [_c("오늘 밤도 잠들기 전 복 받는 시간과 함께해 주셔서 고맙습니다.", ns),
             _c("내일 운세는 재미로 들으시고, 좋은 말만 마음에 담아 두세요.", ns)]
    night += [_c(x, ns) for x in _lines(sc.get("night"))]
    night += [_c("이제 불 끄시고, 이불 포근하게 덮으세요.", ns),
              _c("지금부터는 조용한 빗소리를 깔아 드릴게요. 빗소리 들으면서 편안히 주무세요.", ns),
              _c("내일 밤에도 이 시간에 다시 찾아올게요.", ns),
              _c(SUBSCRIBE_LINE, ns),
              _c("안녕히 주무세요.", ns)]
    parts.append({"id": "night", "title": "잘 자요", "bg": "night", "chunks": night})
    return {"date": d.isoformat(), "for_date": f["for_date"], "title": SERIES, "story": title,
            "story_kind": kd["name"], "story_label": kd["label"], "story_scene": _s(st.get("scene")), "top": top,
            "for_label": f"{tm.month}월 {tm.day}일 {f['for_weekday']}", "for_short": f"{tm.month}월 {tm.day}일",
            "parts": parts}


def stats(plan: dict) -> dict:
    texts = [c["text"] for p in plan["parts"] for c in p["chunks"]]
    chars = sum(len(t) for t in texts)
    # 실측(11/28 견본 · F2 · 0.9배): 5,945자 → 말 16.2분(쉼 포함) ≈ 367자/분
    return {"chars": chars, "chunks": len(texts), "parts": len(plan["parts"]), "est_min": round(chars / 367, 1)}


# ══ 7. 업로드 글 ═════════════════════════════════════════════════════════════════════════
MUSIC_CREDIT = ("🎹 피아노: \"Gymnopedie No 1\" Kevin MacLeod (incompetech.com)\n"
                "Licensed under Creative Commons: By Attribution 4.0 License\nhttp://creativecommons.org/licenses/by/4.0/")
CREDIT = "🎙️ 목소리: Supertonic (Supertone · OpenRAIL-M) · 🎨 그림: AI 생성 · 🌧️ 빗소리: 직접 합성"
DISCLAIMER = "※ 재미로 보는 운세예요. 건강·돈 문제는 꼭 전문가와 상의하세요."
HASHTAGS = "#야담 #노후사연 #오디오북 #잠잘때듣는이야기 #띠별운세 #내일운세 #왕별이"
FICTION = "※ 오늘 밤 이야기는 새로 지은 창작 이야기예요. 실제 인물·사건과 관계없어요."


def marker(d: dt.date | str) -> str:
    return f"{MARKER} {d if isinstance(d, str) else d.isoformat()}"


def title_for(plan: dict) -> str:
    """이야기 제목이 앞(검색·추천에서 사람을 데려오는 건 이야기다) · 뒤에 갈래·내일 띠별 운세·빗소리."""
    t = f"{plan['story']} | 잠들기 전 듣는 {plan['story_kind']} · 내일 띠별 운세({plan['for_short']}) · 빗소리"
    if len(t) > 100:
        t = f"{plan['story']} | {plan['story_kind']} · 내일 띠별 운세({plan['for_short']})"
    return t[:100]


def description_for(plan: dict, chapters: str) -> str:
    desc = (f"{plan['story']}\n"
            f"오늘 하루도 애쓰셨어요. 불 끄고 누워서 라디오처럼 들으세요.\n\n"
            f"이 시간 순서: 오늘 밤 이야기({plan['story_label']}) → 내일({plan['for_label']}) 띠별 운세"
            f"(쥐띠~돼지띠, 45~96년생 생년 호명) → 따라 하는 좋은 말 → 빗소리 {int(RAIN_MIN)}분\n\n"
            f"⏱ 목차\n{chapters}\n\n{FICTION}\n\n{birth_basis.ddi_note().replace('이 표는', '이 방송은')}\n\n"
            "💬 댓글에 내 띠, 사시는 동네, 오늘 이야기 어떠셨는지 남겨 주세요.\n🌙 매일 저녁 8시에 올라와요.\n\n"
            f"{DISCLAIMER}\n{CREDIT}\n{MUSIC_CREDIT}\n\n{HASHTAGS}\n\n{marker(plan['date'])}")
    return desc[:4900]


def tags_for(plan: dict) -> list[str]:
    return ["야담", "노후사연", "오디오북", "잠잘때듣는이야기", "창작이야기", "옛날이야기", "띠별운세", "내일운세", "빗소리",
            "왕별이", "잠들기 전 복 받는 시간"]


def publish_at(d: dt.date, now: dt.datetime | None = None) -> str | None:
    """그날 20:00 KST(UTC RFC3339). 이미 지났거나 10분 안이면 None(바로 공개)."""
    try:
        h, m = (int(x) for x in PUBLISH_HHMM.split(":"))
    except ValueError:
        h, m = 20, 0
    when = dt.datetime.combine(d, dt.time(h, m), tzinfo=KST)
    now = (now or dt.datetime.now(KST)).astimezone(KST)
    if when <= now + dt.timedelta(minutes=10):
        return None
    return when.astimezone(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def already_uploaded(uploads: list[dict], d: dt.date | str) -> str | None:
    mk = marker(d)
    for u in uploads or []:
        if mk in (u.get("description") or ""):
            return u.get("video_id") or "?"
    return None


# ══ 8. 명령 ══════════════════════════════════════════════════════════════════════════════
def main(argv=None) -> int:
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(encoding="utf-8", errors="replace")
        except (AttributeError, ValueError):
            pass
    ap = argparse.ArgumentParser(description="왕별이 라디오 밤 편 — 사실·검사·구성")
    ap.add_argument("cmd", choices=["facts", "brief", "check", "compose"])
    ap.add_argument("paths", nargs="*")
    ap.add_argument("--date", default=None, help="오늘 밤 날짜(기본: 지금 KST)")
    a = ap.parse_args(argv)
    d = dt.date.fromisoformat(a.date) if a.date else tonight()
    if a.cmd == "facts":
        print(json.dumps(facts(d), ensure_ascii=False, indent=1))
        return 0
    if a.cmd == "brief":
        print(brief(d))
        return 0
    with open(a.paths[0], encoding="utf-8") as fh:
        sc = json.load(fh)
    if not a.date and re.fullmatch(r"\d{4}-\d\d-\d\d", _s(sc.get("date"))):
        d = dt.date.fromisoformat(sc["date"])
    errs = check(sc, d)
    if errs:
        print(f"❌ 검사 실패 {len(errs)}건")
        for e in errs:
            print(f"- {e}")
        return 1
    plan = compose(sc, d)
    print(f"✅ 통과 · {json.dumps(stats(plan), ensure_ascii=False)}")
    if a.cmd == "compose":
        with open(a.paths[1], "w", encoding="utf-8") as fh:
            json.dump(plan, fh, ensure_ascii=False, indent=1)
    return 0


if __name__ == "__main__":
    sys.exit(main())
