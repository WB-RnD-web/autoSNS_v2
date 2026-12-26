# -*- coding: utf-8 -*-
"""3D 이야기의 꼴 — 편마다 다르게 돌려 쓴다(2026-12-26 사용자 "무조건 다 똑같은 형태로 할필요는 없거든?? 다양한 형태를 구상하고 로테이션을 돌아도 좋고").

꼴마다 이야기 짜임 · 길이 · 화면 느낌(look) · 목소리가 다르다. 꼴을 늘리거나 고칠 때는 여기만 만지면 된다.
고르기(pick): 최근 네 편에 쓴 꼴은 뺀다. 처음엔 ORDER 차례로 한 번씩, 그다음부터는 성적이 좋은 꼴을 자주, 덜 해 본 꼴도 가끔.
"""
from __future__ import annotations

import math
import statistics

VOICES = {"F2": .98, "M1": 1.0}                         # 이름 → 빠르기. F2 는 라디오, M1 은 쇼츠에서 쓰던 목소리(둘 다 공개 모델 Supertonic-3)

# lines · chars · scenes · minutes = 기계 검사 범위. look = 화면 느낌(kit/ep.html 의 body class). voice = 말하는 사람, second = 둘째 사람(줄에 "who":2)
# music = 배경음(sound.track). 안 적으면 짐노페디
SHAPES = {
    "what_if": dict(
        name="끝까지 해 보기", look="bold", voice="F2", lines=(24, 50), chars=(900, 1900), scenes=(4, 6), minutes=(2.4, 6.0),
        pick="'정말로 끝까지 해 보면 어떻게 되나'가 궁금한 일. 자꾸 커지고 높아지고 많아지는 것. (보기: 로또 번호를 다 사서 쌓기, 바닷물을 다 빼기)",
        how="처음에 말도 안 되는 일을 하나 벌인다. 단계마다 더 커진다. 아는 것(아파트, 63빌딩, 한라산)을 하나씩 넘어선다. 끝에서 두 번째 장면에서 제일 큰 것이 나온다.",
        show="왼쪽 위 숫자(K.hud)나 자(K.ruler)가 계속 올라간다. 카메라가 점점 물러나며 크기를 보여 준다."),
    "then_now": dict(
        name="그때 그 일, 지금은", look="film", voice="F2", lines=(24, 46), chars=(900, 1750), scenes=(4, 5), minutes=(2.4, 5.6),
        pick="예순 안팎인 분들이 다 겪은 일이나 다 써 본 물건인데, 지금은 어떻게 됐는지 모르는 것. (보기: 성금 모아 지은 댐, 사라진 역, 연탄, 버스 안내양, 통행금지)",
        how="그날로 바로 들어간다(몇 년 어느 계절, 무슨 소리가 났는지). '그때 다들 이랬잖아요' 하고 말을 건다. 세월이 흐르는 장면을 지나 지금 모습으로 온다. 지금이 뜻밖이어야 한다.",
        show="옛날 장면은 옛날 필름처럼 나온다: draw에서 K.film(1). 지금으로 넘어오는 순간 K.film(1에서 0으로)로 색이 살아난다. 이 순간이 이 편의 하이라이트다."),
    "talk": dict(
        name="둘이 주고받기", music="whispering-stream", look="talk", voice="F2", second="M1", lines=(34, 66), chars=(900, 1800), scenes=(3, 5), minutes=(2.4, 5.6),
        pick="부부가 밥 먹다가 '여보, 그거 왜 그런 거야?' 할 만한 것. 살림, 바뀌는 제도, 물건값, 날씨, 집 앞에서 보는 것.",
        how="아내(who 1)와 남편(who 2)이 주고받는다. 한 사람은 궁금해하고 엉뚱한 짐작도 하고, 한 사람은 안다. 중간에 한 번은 뒤바뀐다. 한마디씩 짧게, 진짜 부부 말투로('아니 그걸 왜 이제 말해', '당신은 뭐 그런 걸 다 알아'). 첫머리에 아내가 '왕별이네예요' 하고 딱 한 번 인사한다. 남남처럼 설명만 주고받으면 안 된다.",
        show="둘은 얼굴 없는 나무 인형(K.doll)으로 앞쪽 구석에 나란히 서거나 앉아 있고, 말하는 쪽이 살짝 움직인다. 말한 것이 둘 앞에서 바로 벌어진다."),
    "quiz": dict(
        name="맞혀 보세요", music="frolic", look="quiz", voice="M1", lines=(22, 46), chars=(620, 1500), scenes=(4, 6), minutes=(1.9, 5.0),
        pick="세 문제쯤 낼 수 있는 하나의 주제. 답이 뜻밖이고, 답을 3D로 눈앞에서 보여 줄 수 있는 것. (보기: 이 셋 중 제일 무거운 것은, 어디가 제일 깊을까)",
        how="장면 하나가 문제 하나다. 문제를 내고 보기 두세 개를 말해 준 다음, 그 줄 뒤에 gap 3.5를 둬서 생각할 틈을 준다. 답은 말보다 먼저 눈으로 벌어지게 한다. 뒤로 갈수록 어려워진다. 끝에 '몇 개 맞히셨어요?' 하고 댓글에 적어 달라고 한다.",
        show="보기는 K.ask([보기…],나타남0~1,답번호 또는 -1)로 위쪽에 크게 띄우고, 생각하는 동안 K.timer(남은 만큼 1~0)로 줄어드는 띠를 보여 준다. 답이 나올 때 답번호를 넣으면 그 칸이 빛난다."),
    "race": dict(
        name="나란히 달리기", music="frolic", look="bold", voice="M1", lines=(20, 40), chars=(620, 1400), scenes=(3, 5), minutes=(1.9, 4.6),
        pick="같은 출발선에 세워 놓고 견주면 재미있는 것. 시대별 탈것, 빠르기, 무게, 값, 걸린 세월. (보기: 서울에서 부산까지 걸어서, 증기기관차로, 새마을호로, KTX로)",
        how="선수들을 하나씩 소개하고 출발시킨다. 중계하듯 신나게 말한다. 엎치락뒤치락하거나 하나가 어이없이 뒤처진다. 결승선에서 얼마나 차이 나는지 몸으로 느끼게 견준다.",
        show="선수들이 나란한 길에서 함께 움직인다. 이름표(K.lab)가 따라다니고 왼쪽 위에 시계나 거리(K.hud)가 흐른다. 카메라는 옆에서 따라가다가 결승선에서 앞으로 돈다."),
    "follow": dict(
        name="하나만 따라가기", music="pastorale", look="mini", voice="F2", lines=(22, 42), chars=(820, 1650), scenes=(4, 6), minutes=(2.3, 5.4),
        pick="작은 것 하나가 먼 길을 거쳐 우리 손에 오거나, 우리 손을 떠나 어디론가 가는 길. (보기: 사막에서 나온 기름 한 통이 우리 동네 주유소까지, 내가 버린 헌 옷 한 벌, 새벽 배추 한 포기)",
        how="주인공은 물건 하나다. 이름을 붙이듯 다정하게 부른다('요 녀석'). 멈추지 않고 계속 간다. 가는 길마다 생각도 못 한 곳을 지난다. 며칠, 몇 킬로미터인지 가끔만 알려 준다.",
        show="주인공은 눈에 확 띄는 색 하나로 모든 장면에 나온다(같은 코드로 같은 모양). 카메라가 그것을 놓치지 않고 바짝 따라간다. 장난감 마을처럼 보이는 화면이다."),
    "inside": dict(
        name="속을 열어 보면", music="dreamland", look="bold", voice="M1", lines=(22, 42), chars=(820, 1600), scenes=(4, 5), minutes=(2.3, 5.2),
        pick="날마다 보거나 지나다니지만 속은 본 적 없는 것. 반으로 잘라 보고 싶은 것. (보기: 바다 밑 터널, 아파트 지하, 댐 속, 유조선 뱃속, 산을 뚫은 길)",
        how="겉에서 시작해서 뚜껑을 열거나 반으로 가른다. 한 겹씩 더 깊이 들어간다. 겹마다 '이게 왜 여기 있지?' 싶은 것이 하나씩 나온다. 제일 깊은 곳에 제일 놀라운 것이 있다.",
        show="땅속 무대(under)나, 벽이 스르륵 열리는 자른 모습. 깊이나 층수가 왼쪽 위에 흐른다. 속에는 불이 켜져 있어 환하다."),
    "map": dict(
        name="지도로 보는 요즘 일", music="peaceful-mind", look="news", voice="M1", lines=(22, 42), chars=(820, 1650), scenes=(4, 5), minutes=(2.3, 5.4),
        pick="지금 뉴스에 자꾸 나오는데 어디서 왜 벌어지는지 헷갈리는 일. 정세, 뱃길, 땅, 기름, 날씨. 우리 살림에 닿는 데까지 이어진다.",
        how="'그래서 우리 집에는 무슨 일이 생기나'를 처음에 던진다. 세상 저쪽에서 시작해서 조금씩 우리 동네로 다가온다. 어느 나라도 어느 편도 탓하지 않는다. 겁주지 않는다. 끝에는 우리가 알아 두면 좋은 것 하나.",
        show="진짜 지도(K.map)와 지구본(K.globe)이 중심이다. 길은 K.route로 그려지고 그 위로 배나 비행기가 간다. 지도 장면 사이에 실제 현장(바다, 항구, 도시) 장면을 하나 넣는다."),
    "day": dict(
        name="그 사람의 하루", music="pastorale", look="mini", voice="F2", lines=(24, 44), chars=(900, 1700), scenes=(4, 6), minutes=(2.4, 5.6),
        pick="새벽부터 밤까지 따라가 보고 싶은 사람. 등대지기, 해녀, 연탄 배달, 첫차 기사, 옛날 버스 안내양, 남극 기지 요리사. 특정한 한 사람 말고 그 일을 하는 사람들의 하루다.",
        how="새벽 몇 시, 어떤 소리로 시작한다. 시각이 흐르고 하늘빛이 바뀐다. 힘든 순간 하나, 웃음 나는 순간 하나가 있다. 밤에 불이 꺼지며 끝난다. 불쌍하게 그리지 않는다.",
        show="얼굴 없는 나무 인형 하나(같은 옷 색, 같은 모자)가 모든 장면에 나온다. 왼쪽 위에 시각(K.hud '새벽 4시')이 흐른다. 하늘이 새벽, 낮, 저녁, 밤으로 바뀐다."),
    "quiet": dict(
        name="말없이 보는 편", music="dreamland", look="clean", voice="F2", lines=(8, 18), chars=(150, 620), scenes=(3, 5), minutes=(1.5, 4.2),
        pick="말이 필요 없이 눈을 뗄 수 없는 것. 제각각이던 것이 딱 맞아떨어지는 순간, 끝없이 이어지는 줄, 하나씩 켜지는 불빛, 도미노. 진짜 있는 일이나 진짜 물리에서 고른다.",
        how="첫 줄에 뭘 볼지 한마디, 가운데는 두세 마디, 끝에 한마디. 나머지는 gap 5~8로 비워 두고 그림과 소리가 이야기한다. '됐다' 싶은 순간이 끝 무렵에 온다.",
        show="말이 없는 동안에도 계속 무언가 벌어져야 한다. 같은 것이 많이, 조금씩 어긋나며 움직이다가 하나로 맞는다. 소리(cues)가 박자를 만든다. 카메라는 끊지 않고 길게."),
}
ORDER = ["then_now", "quiz", "map", "what_if", "day", "race", "follow", "talk", "inside", "quiet"]      # 처음 한 바퀴
REST = 4                                                # 이만큼은 쉬고 다시 나온다
LOOKS = sorted({s["look"] for s in SHAPES.values()})


def of(d: dict) -> dict:
    """대본의 꼴(적혀 있지 않으면 첫 편처럼 '끝까지 해 보기')."""
    return SHAPES.get(str(d.get("shape") or "what_if"), SHAPES["what_if"])


def score(past: list[dict]) -> dict[str, tuple[int, float]]:
    """꼴마다 (편 수, 성적). 성적 = 조회 ÷ 우리 이야기 편 가운데값. 편이 적으면 1쪽으로 당긴다."""
    vs = [p["views"] for p in past if p.get("views")]
    m = statistics.median(vs) if len(vs) >= 5 else 0
    out = {}
    for k in SHAPES:
        r = [min(4., p["views"] / m) for p in past if p.get("shape") == k and p.get("views")] if m else []
        out[k] = (sum(p.get("shape") == k for p in past), (sum(r) + 3.) / (len(r) + 3))
    return out


def pick(past: list[dict]) -> str:
    """다음 편의 꼴. past = 낸 차례대로 [{shape, views}]. 같은 기록이면 늘 같은 답이다."""
    recent = {p.get("shape") for p in past[-REST:]}
    sc = score(past)
    new = [k for k in ORDER if not sc[k][0] and k not in recent]
    if new:
        return new[0]
    n = max(2, len(past))
    return max((k for k in ORDER if k not in recent), key=lambda k: (sc[k][1] + .45 * math.sqrt(math.log(n) / max(1, sc[k][0])), -ORDER.index(k)))


def brief(k: str) -> str:
    """봇에게 주는 꼴 설명."""
    s = SHAPES[k]
    who = "\n목소리: 두 사람이다. 줄마다 who 를 적는다(1 아내, 2 남편). 적지 않으면 1" if s.get("second") else ""
    return (f"이번 편의 꼴: {k} · {s['name']}\n어울리는 이야기: {s['pick']}\n짜임: {s['how']}\n화면: {s['show']}{who}\n"
            f"길이: 장면 {s['scenes'][0]}~{s['scenes'][1]}개 · 줄 {s['lines'][0]}~{s['lines'][1]}개 · 읽는 글자 {s['chars'][0]:,}~{s['chars'][1]:,}자 · {s['minutes'][0]}~{s['minutes'][1]}분")
