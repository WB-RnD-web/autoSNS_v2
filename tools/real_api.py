#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""저녁 6시 새 화질 쇼츠를 스스로 쓰는 봇 — 이야기 고르기 → 대본 → 땅 보기 → 장면 → 찍어 보고 고치기 → 통과한 것만 곳간에 (Claude API · 2027-01-01).

왜: 1/1 사용자 "00일~00일까지 만들어둔거 예약해둘게요! 이딴게아니라 그냥 계속 자동사냥하듯 자동공장 굴러가듯 돌아가야하는거야".
이야깃거리는 우리 긴 영상에서 가져온다. 사실 확인을 이미 마쳤고, 쇼츠에 달 '관련 동영상' 짝도 저절로 생긴다.
단계(끝난 단계는 편 폴더에 파일로 남아서, 중간에 멈추면 그다음부터 이어 간다):
  ① pick.json      긴 영상 가운데 하나 고르기(지난 쇼츠 성적을 보고)
  ② episode.json   대본. 기계 검사 → 소리 내어 읽기 → 목소리로 길이 재기 → 다른 대화가 긴 영상과 견줘 사실 확인
  ③ map.json       진짜 땅을 받아 위에서 본 지도로 자리 맞추기(땅이 필요 없는 편은 건너뛴다)
  ④ scene.py       장면 코드(story3d/real/GUIDE.md 를 읽고 쓴다). 안전 검사(guard.py) → 줄마다 두 장씩 찍기 → 사진을 보고 고치기
  ⑤ verdict.json   처음 보는 눈이 점수를 매긴다. 낮으면 한 번 더 고치고, 그래도 낮으면 버린다(올리지 않는다)
돈: 대본과 마지막 눈은 Opus, 장면은 REAL_SCENE_MODEL. 배치(절반 값)로 묻는다. 편당 REAL_EP_USD 를 넘으면 멈춘다. 달 몫은 story3d/real/daily.py need 가 정한다.
비밀: 봇이 쓴 장면 코드는 비밀을 뺀 환경에서 따로 돌린다(run). 이 일에는 깃 쓰기 권한도 주지 않는다(wb-real-write.yml).

    python tools/real_api.py write --out DIR --work W --state data/real폴더 --story data/story3d폴더 [--radar DIR] [--pair 긴영상]
"""
from __future__ import annotations

import argparse
import ast
import datetime as dt
import difflib
import glob
import hashlib
import json
import math
import os
import re
import shutil
import subprocess
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
RD = os.path.join(ROOT, "story3d", "real")
for p in (HERE, os.path.join(ROOT, "story3d"), RD):
    sys.path.insert(0, p)
import build as B  # noqa: E402
import daily as D  # noqa: E402
import guard as G  # noqa: E402
import short as SH  # noqa: E402
import sound  # noqa: E402
import story_api as A  # noqa: E402

KST = A.KST
MODEL = os.environ.get("REAL_MODEL") or "claude-opus-5-6"
SCENE_MODEL = os.environ.get("REAL_SCENE_MODEL") or "claude-opus-5-6"
CHECK_MODEL = os.environ.get("REAL_CHECK_MODEL") or "claude-sonnet-5-6"
EFFORT = os.environ.get("REAL_EFFORT") or "medium"
EP_USD = float(os.environ.get("REAL_EP_USD") or 2.5)
PY = os.environ.get("REAL_PY") or sys.executable          # 블렌더(bpy)가 깔린 파이썬
SEC = (22., 37.)                                          # 말까지 넣어 잰 길이
CHARS = (105, 165)                                        # 읽는 말(빈칸 빼고). 8줄 155자가 33초(12/31), 9줄 175자가 38초였다(1/1)
ROUNDS = 5                                                # 장면을 찍어 보고 고치는 횟수
SLOW = "찍는 데 너무 오래 걸린다"
PART_MIN = 80.                                           # 열두 대가 이어진 덩어리로 나눠 찍는다(33초면 한 대가 66장). wb-real.yml 의 shoot 는 100분에 끊긴다
ENOUGH = 3                                               # 기계 검사를 넘은 장면은 세 번까지만 스스로 다듬는다
PASS = 3                                                  # 다섯 점에서 이만큼은 넘어야 올린다
SIZE, SPP = "405x720", 8                                  # 찍어 보기
EXAMPLES = ("seoul-sea", "walk-globe", "dokdo-light")      # 장면 본보기(진짜 도시 · 들길과 지도와 지구 · 밤바다)
SAMPLES = ("young-hill", "under-boat", "west-sea", "oil-parcel")     # 대본 본보기

PICKER = f"""너는 유튜브 채널 '왕별이'의 쇼츠를 짜는 사람이다. 보시는 분은 대부분 쉰다섯 넘은 분들이고, 휴대폰으로 쇼츠를 죽죽 넘기다가 우리 것을 만난다. 첫 2초에 안 잡히면 그냥 넘어간다.
우리 긴 영상 가운데 하나를 골라 30초짜리 쇼츠로 만든다. 사진처럼 보이는 3D로 찍는다.

고르는 법:
- 한 문장만 들어도 "어? 그게 뭔 소리야" 소리가 나오는 것. 늘 보던 것인데 뜻밖인 것, 말이 안 되는 것 같은데 진짜인 것.
- 이 도구로 진짜처럼 찍을 수 있는 것. 진짜 땅(산, 바다, 섬, 동네), 나라 지도, 지구, 배와 기차와 차와 비행기, 시골집과 아파트, 들길, 방 안 물건, 눈과 비와 구름. 물이 차오르고, 쌓이고, 갈라지고, 달려가는 일이면 더 좋다.
- 사람 얼굴이나 여러 사람이 하는 일, 글씨나 돈이 주인공이라 그림이 안 되는 것은 고르지 않는다.
- hook 에는 그 영상 설명에 없는 말을 지어 넣지 않는다.
- 지난 쇼츠와 소재도 화면도 다른 것. 숫자가 좋았던 쪽을 더 믿되 똑같은 것을 되풀이하지 않는다.

{A.RULES}
출력은 JSON 객체 하나만(설명, 코드펜스 없이):
{{"pick":"고른 긴 영상의 slug","hook":"첫 줄로 할 말 한 문장","see":"첫 3초에 화면에서 벌어지는 일"}}"""

WRITER = f"""너는 유튜브 채널 '왕별이'의 쇼츠 작가다. 보시는 분은 대부분 쉰다섯 넘은 분들이고, 쇼츠를 죽죽 넘기다가 우리 것을 만난다. 30초 안팎, 사진처럼 보이는 3D로 찍는다.
사실 확인을 마친 우리 긴 영상 하나를 준다. 그 얘기에서 제일 '어?' 하는 대목 하나만 뽑아 쇼츠 대본을 쓴다. 긴 영상을 줄이는 게 아니다.

짜임:
- 첫 줄: 눈앞에서 벌어지는 이상한 일이나 궁금한 것 하나. 인사도 설명도 없다. 보기: "저 고깃배 밑으로, 방금 버스가 지나갔어요." "서울에, 어르신보다 나이가 어린 산이 있어요."
- 둘째, 셋째 줄에서 궁금한 걸 키운다. 답은 바로 안 준다.
- 가운데서 답을 눈으로 보여 준다. 그다음에 그보다 더 뜻밖인 것이 하나 더 나온다. 작은 것이 먼저, 큰 것이 뒤다.
- 마지막 줄: 답을 숨기고 끝내지 않는다. 다 알려 주고, 그래도 한 번 더 생각나는 말이나 슬쩍 궁금해지는 말로 툭 끝낸다. 교훈, 정리, 인사, "긴 영상에 있어요" 같은 안내는 쓰지 않는다(사용자가 제일 싫어한다).
- 일곱에서 아홉 줄. 읽는 말은 모두 {CHARS[0]}~{CHARS[1]}자(빈칸은 빼고 쉼표와 마침표는 넣어서). 목소리로 {SEC[0]:.0f}~{SEC[1]:.0f}초가 돼야 하니 155자 안팎이 좋다. 한 줄에 한 가지만. 줄 길이는 들쭉날쭉하게. 짧은 줄("백 마리예요.")이 하나는 있으면 좋다.
- 줄마다 그림이 하나씩 떠올라야 한다. 그림이 안 되는 줄은 버린다.

{A.VOICE}
{A.RULES}
사실: 숫자, 이름, 날짜는 받은 긴 영상에 있는 것만 쓴다. 새로 보태지 않는다. 부풀리지 않는다. "~대요"로 들은 말은 그대로 "~대요"로 둔다. '조심할 것'에 확실하지 않다고 적힌 말은 쓰지 않거나 "~대요"로 한다. 일부만 그런 것을 다 그런 것처럼 말하지 않는다.

글자:
- say 는 읽는 말. 숫자와 영어를 소리 나는 한글로 쓴다("십칠 층", "케이티엑스"). 가끔 쉼표로 숨을 쉰다.
- show 는 화면 자막. 숫자는 아라비아 숫자. 한 줄 또는 두 줄(줄 바꿈은 |), 한 줄에 14자까지(빈칸 포함). 눈에 띄어야 할 말 하나만 <b></b>. say 를 그대로 옮기지 말고 짧게 줄이되, 뜻과 끝말은 같게 둔다("~거든요"라고 읽는데 자막이 "~이죠"면 어긋나 보인다).
- head 는 첫 장면 위에 뜨는 큰 제목. 꼭 두 줄(줄1|줄2), 한 줄에 12자까지, 한쪽에 <b></b>. 첫 줄 자막과 같은 말을 되풀이하지 않는다.
- head_until 은 제목이 떠 있는 마지막 줄 번호(0 아니면 1).
- title 은 유튜브 제목. 60자까지. 긴 영상 제목과 다르게 쓴다. 궁금하게 하되 영상에서 답하지 않는 것을 약속하지 않는다.
- about 은 설명 두세 문장. 쇼츠를 보신 분께 말하듯. 안내와 당부는 없다.
- gap 은 그 줄 뒤에 쉬는 초. 보통은 안 적는다(0.12). 물이 빠지거나 번쩍하는 걸 말없이 봐야 하는 데만 0.4~1.4를 한두 번.

장면도 같이 나눈다(shots). 장면은 셋에서 다섯. 이어지는 줄을 묶는다. 장면마다 크기가 달라야 한다(눈높이 가까이, 지도, 물건 바로 앞처럼).

출력은 JSON 객체 하나만(설명, 코드펜스 없이):
{{"slug":"영어-소문자-이름","title":"","head":"줄1|<b>줄2</b>","head_until":1,"about":"","tags":["여섯에서 아홉 개"],
"lines":[{{"say":"","show":""}},{{"say":"","show":"","gap":0.5}}],
"shots":[{{"name":"영어소문자","lines":[0,1],"see":"어디에서 무엇을 보고, 무엇이 어떻게 움직이나. 줄마다 벌어지는 일까지 두세 문장으로"}}]}}"""

FACTS = """너는 방송 대본의 사실을 확인하는 사람이다. 30초짜리 쇼츠 대본을 이미 확인을 마친 긴 영상 대본, 사실 목록과 견준다.
쇼츠 줄마다 사실이라고 말한 것(숫자, 날짜, 누가 무엇을, 왜)이 긴 영상이나 사실 목록에 있는지 본다. 제목과 화면 제목, 자막, 설명도 본다.
문제로 적을 것:
- wrong: 거기에 없는 사실이다. 숫자나 뜻이 다르다. 부풀렸다. 들은 말("~대요")을 잘라 말했다. 줄이다가 뜻이 달라졌다.
- fix: 맞기는 한데 오해하기 쉽다. 제목이 영상에서 답하지 않는 것을 약속한다.
어림수, 누가 봐도 상상인 말, 다정한 말은 문제가 아니다. 말투 취향은 적지 않는다.
출력은 JSON 객체 하나만: {"problems":[{"line":"줄 번호나 title","level":"wrong|fix","why":"무엇이 어떻게 다른지","fix":"이렇게 고치면 된다"}]}
없으면 빈 목록."""

MAPPER = """이제 찍을 준비를 한다. 먼저 이 편에 진짜 땅이 필요한지 정하고, 필요하면 받을 땅과 자리를 적는다. 설명서의 '진짜 땅'을 본다.
JSON 객체 하나만 낸다: {"places":[["place","near",위도,경도,14,2,2],["place","far",위도,경도,11,1,2],["town","b",[서,남,동,북]]],"marks":[{"name":"물건이나 자리 이름","lat":위도,"lon":경도}],"why":"어느 장면에 무엇을 쓰나"}
- 들길, 방 안, 물속, 바다 한가운데, 지구처럼 진짜 땅이 필요 없는 장면만 있으면 places 와 marks 를 빈 목록으로 낸다. 그게 더 잘 나올 때가 많다.
- marks 는 화면에 나올 자리다. 받은 땅에 점으로 찍어 위에서 본 그림을 보여 줄 테니, 어긋났으면 고쳐서 다시 낸다."""

MAPPED = """위에서 내려다본 그림이다. 노란 숫자는 그 땅 가운데를 (0, 0)으로 한 미터 좌표다(World 에 그 위도와 경도를 주면 그대로 쓴다). 빨간 점이 네가 적은 자리고, 옆의 숫자는 땅 높이다.
{notes}
자리가 어긋났으면 고친 JSON 전체를 다시 낸다. 맞으면 OK 두 글자만 답한다."""

SCENER = """너는 블렌더로 사진 같은 짧은 영상을 찍는 사람이다. 채널은 '왕별이', 보시는 분은 쉰다섯 넘은 분들이고 휴대폰 세로 화면으로 본다.
아래 설명서대로 scene.py 하나를 쓴다. 본보기는 이미 나가서 통과한 편들이다. 손 가는 정도와 숫자 감각을 거기서 배우되 내용은 베끼지 않는다.

코드 전체는 ```python 과 ``` 사이에 낸다. 그 아래에 소리를 ```json 으로 같이 낸다:
{"amb":[["wind","L0","D",0.08]],"cues":[["L2+.7","thud",0.4,60,0.5]]}
- amb 는 바탕 소리 [이름, 처음, 끝, 크기]. 하나에서 셋, 크기 .04~.2. 이름: wind sea river city birds night train deep engine crowd snow tense
- cues 는 효과음 [시각, 이름, 크기, 값들]. 셋에서 여덟, 크기 .1~.5. 그림에서 일이 벌어지는 바로 그때에. 이름과 값: bell(높이 200~3000, 길이 .2~3) pop(높이 120~1600) thud(높이 35~260, 길이 .1~1.5) whoosh(길이 .2~6, 낮은음, 높은음) coin sad siren(길이) horn(높이 60~400, 길이 .5~5) rise(길이 .4~8, 처음 높이, 끝 높이) drip(높이 300~2000) tick
- 시각은 'L2+.7'(2번 줄이 시작하고 .7초 뒤), 'X1'(1번 줄 끝), '+0.3'(처음부터), 'D'(끝).

고칠 때는 고칠 데만 아래 꼴로 낸다(여러 개 써도 된다). 찾을 글은 지금 코드에 딱 한 번만 나오는 것으로, 빈칸 하나까지 똑같이 쓴다. 반 넘게 바뀔 때만 전체를 다시 낸다. 소리만 고치면 ```json 만 낸다.
<<<<
찾을 글
====
바꿀 글
>>>>
사진을 보여 주면서 물었을 때 더 고칠 데가 없으면 코드 없이 OK 두 글자만 답한다.
"""

LOOK = """기계 검사 결과:
{problems}

줄마다 두 장씩(첫 줄은 세 장) 찍은 사진이다(오른쪽 위가 몇 번 줄 · 시각). 휴대폰 크기로, 처음 보는 어르신 눈으로 본다.
- 줄에서 말한 것이 그 시각 화면에 크게 보이나? 무엇인지 한눈에 알아보나? 자막이나 제목에 가렸거나, 땅에 묻혔거나, 떠 있거나, 텅 빈 데는 없나?
- 첫 장면 첫 3초가 눈길을 잡나? 장면끼리 크기와 색이 다른가? 사진처럼 보이나, 장난감처럼 보이나?
- 너무 어둡거나 허옇지 않나? 같은 줄 두 장 사이에 무언가 움직였나?
{more}
OK 라고 하기 전에 제일 약한 장면 둘을 골라 다시 본다. 네가 이미 아쉬워한 데는 마지막에 보는 사람도 똑같이 짚는다. 제일 거슬리는 것부터 고친다. 고칠 데만 <<<< ==== >>>> 꼴로 낸다. 기계 검사에 남은 것이 없고 보기에도 좋으면 OK 만 답한다."""

JUDGE = """너는 유튜브 채널 '왕별이'의 쇼츠를 올리기 전에 마지막으로 보는 사람이다. 이걸 만든 사람이 아니다. 후하게 봐주지 않는다.
처음 보는 어르신이 쇼츠를 넘기다가 이것을 만났다고 생각하고 대본과 사진을 같이 본다. 사진은 줄마다 두 장씩(첫 줄은 세 장)이고 오른쪽 위에 줄 번호와 시각이 있다.
앞에 보여 주는 '본보기' 사진은 사용자가 이 화질로 가자고 한 편이다. 그게 4점이다.

점수(정수):
5 본보기보다 낫다  4 본보기만 하다  3 조금 못하지만 말과 그림이 맞고 볼 만하다(여기부터 올라간다)  2 무엇인지 못 알아볼 물건이 있거나, 화면이 비었거나, 장난감 같아서 올리기 민망하다  1 망가졌다
한 줄이라도 말한 것과 전혀 다른 것이 나오면 2점을 넘지 못한다. 첫 장면이 밋밋하면 3점을 넘지 못한다.
bad 에는 크게 거슬리는 것만, 제일 거슬리는 것부터 넷까지 적는다. 몇 번 줄의 무엇을 어떻게 고치면 되는지 찍는 사람이 바로 고칠 수 있게 쓴다. 취향은 적지 않는다.
크게 하라고 할 때는 얼마나인지도 적는다. 진짜 크기의 두 배를 넘기지 않는다(물방울을 네 배로 키웠더니 유리 귀걸이가 됐다). 사람이 인형이나 고무처럼 보이면 더 잘 빚으라고 하지 말고, 서 있는 뒷모습으로 바꾸거나 빼라고 한다.
출력은 JSON 객체 하나만: {"score":3,"bad":[{"line":2,"fix":"무엇이 어떻게 보이는지, 어떻게 고치면 되는지"}],"stay":"첫 3초에 안 넘기고 볼 까닭 한 문장. 없으면 빈칸"}"""


class Drop(RuntimeError):
    """이 이야기는 그만둔다(다음에는 다른 것으로)."""


# ── 이야깃거리 ──────────────────────────────────────────
def long_dir(slug: str, story: str) -> str:
    for p in (os.path.join(story or "", "eps", slug), os.path.join(ROOT, "story3d", "eps", slug)):
        if os.path.isfile(os.path.join(p, "episode.json")):
            return p
    return ""


def longs(story: str, before: dt.datetime) -> list[dict]:
    """before 보다 먼저 공개되는 긴 영상(새것부터). 쇼츠보다 늦게 나가는 것은 짝으로 못 단다."""
    st = A.jload(os.path.join(story or "", "state.json"), {}) or {}
    out = []
    for k, v in sorted((st.get("done") or {}).items(), reverse=True):
        if v.get("video_id") and D.slot_at(k) < before and long_dir(v.get("slug") or "", story):
            d = A.jload(os.path.join(long_dir(v["slug"], story), "episode.json"), {})
            out.append({"slug": v["slug"], "title": v["title"], "topic": v.get("topic") or d.get("topic"), "about": d.get("about"), "video_id": v["video_id"], "day": k[:10],
                        "careful": (A.jload(os.path.join(long_dir(v["slug"], story), "research.json"), {}) or {}).get("careful")})
    return out


def views(reg: dict, vid) -> str:
    from pulse import latest, views_at
    r = reg.get(str(vid or ""))
    if not r:
        return "아직 숫자 없음"
    a = views_at(r, 2.0)
    return (f"이틀 {a:,.0f}회, " if a is not None else "") + f"지금 {latest(r):,}회"


def shorts_so_far(state: str, reg: dict) -> str:
    st = D.load(os.path.join(state, "state.json"), {})
    rows = [f"- {k[:10]} {v.get('title')} / {views(reg, v.get('video_id'))}" for k, v in sorted((st.get("done") or {}).items())][-30:]
    wait = [D.episode(s, state).get("title") for s in D.waiting(st, D.bot(state))]
    return "\n".join(rows + [f"- (곧 나감) {t}" for t in wait if t]) or "- 아직 없음"


def long_text(slug: str, story: str) -> tuple[dict, str]:
    """긴 영상의 대본과 사실 목록."""
    p = long_dir(slug, story)
    d = A.jload(os.path.join(p, "episode.json"))
    r = A.jload(os.path.join(p, "research.json"), {}) or {}
    t = f"제목: {d['title']}\n설명: {d.get('about')}\n\n## 긴 영상 대본\n" + "\n".join(
        f"[{s.get('chapter') or s['name']}] " + " ".join(f"{ln['say']} ({B.plain(ln['show'])})" for ln in s["lines"]) for s in d["scenes"])
    if r.get("facts"):
        t += "\n\n## 확인한 사실\n" + "\n".join("- " + f["fact"] for f in r["facts"]) + (f"\n조심할 것: {r['careful']}" if r.get("careful") else "")
    return d, t


def full(d: dict) -> str:
    """지금 대본을 쓰는 사람이 낸 꼴 그대로(장면과 쉬는 초까지). 줄만 보여 주면 나머지를 옛것으로 되돌려 놓는다."""
    return json.dumps({k: d.get(k) for k in ("slug", "title", "head", "head_until", "about", "tags")} | {"lines": d["scenes"][0]["lines"], "shots": d.get("shots")}, ensure_ascii=False, indent=1)


def digits(s: str) -> set[str]:
    return {x.replace(",", "").strip(".") for x in re.findall(r"[0-9][0-9.,]*", re.sub(r"<.*?>", "", s))} - {""}


# ── 대본 ───────────────────────────────────────────────
def pack(x: dict, pick: dict, long: dict) -> dict:
    """모델이 낸 대본 → episode.json 꼴(story3d/real/short.py 가 읽는다)."""
    return {"slug": x.get("slug"), "title": x.get("title"), "head": x.get("head"), "head_until": x.get("head_until", 1), "about": x.get("about"), "tags": list(x.get("tags") or [])[:10],
            "sources": [s for s in long.get("sources") or [] if s.get("url")][:8], "pair": pick["pick"], "shape": "talk", "shots": x.get("shots") or [],
            "scenes": [{"name": "s", "lead": .25, "lines": [dict({k: ln[k] for k in ("say", "show") if k in ln}, gap=float(ln.get("gap") or .12)) for ln in x.get("lines") or []]}],
            "amb": [["wind", "L0", "D", .07]], "cues": []}


def check_draft(d: dict, ep: str, source: str, old: list[str], long_title: str) -> list[str]:
    for k in ("title", "head", "about"):
        if not isinstance(d.get(k), str) or not d[k].strip():
            return [f"{k} 가 비었다"]
    L = d["scenes"][0]["lines"]
    if not L or not all(isinstance(x.get("say"), str) and isinstance(x.get("show"), str) and x["say"].strip() and x["show"].strip() for x in L):
        return ["lines 는 say 와 show 가 다 있어야 한다"]
    if not re.fullmatch(r"[a-z][a-z0-9]*(-[a-z0-9]+){0,4}", str(d.get("slug") or "")):
        return ["slug 는 영어 소문자와 - 로"]
    A.jsave(os.path.join(ep, "episode.json"), d)
    errs = [x for x in SH.check(ep) if "scene.py" not in x and "폴더 이름" not in x]
    if not 7 <= len(L) <= 9:
        errs.append(f"대사가 {len(L)}줄 — 일곱에서 아홉 줄")
    n = sum(len(re.sub(r"\s", "", x["say"])) for x in L)
    if not CHARS[0] <= n <= CHARS[1]:
        errs.append(f"읽는 말이 {n}자(빈칸 빼고) — {CHARS[0]}~{CHARS[1]}자")
    if d["head_until"] not in (0, 1):
        errs.append("head_until 은 0 아니면 1")
    know = digits(source)
    for at, s in [("title", d["title"]), ("head", d["head"]), ("about", d["about"])] + [(f"{i}번 줄", x["show"]) for i, x in enumerate(L)]:
        new = {x for x in digits(s) if x not in know and not (x.isdigit() and int(x) <= 3)}
        if new:
            errs.append(f"{at}: 긴 영상에 없는 숫자 {sorted(new)}")
        if any(w in s for w in B.APOLOGY + B.AI_TALK + B.YOUTH) or re.search(r"[<>]", re.sub(r"</?b>", "", s)):
            errs.append(f"{at}: 쓰지 않는 말이 있다 — {s[:60]}")
    for i, x in enumerate(L):
        if not 0 <= x["gap"] <= 1.5:
            errs.append(f"{i}번 줄: gap 은 0~1.5")
    near = lambda a, b: difflib.SequenceMatcher(None, re.sub(r"\W", "", a), re.sub(r"\W", "", b)).ratio()  # noqa: E731
    for t in old + [long_title]:
        if t and near(d["title"], t) > .72:
            errs.append(f"제목이 이미 있는 것과 거의 같다: {t}")
    S = d["shots"]
    names = [str(s.get("name")) for s in S]
    got = [i for s in S for i in s.get("lines") or []]
    if not 3 <= len(S) <= 5 or got != list(range(len(L))) or len(set(names)) != len(names) or not all(re.fullmatch(r"[a-z][a-z0-9]{1,11}", x) for x in names):
        errs.append("shots 는 셋에서 다섯, 이름은 영어 소문자, lines 를 이으면 0부터 끝까지 한 번씩 차례로")
    elif any(len(str(s.get("see") or "")) < 40 for s in S):
        errs.append("shots 의 see 를 더 구체적으로(마흔 자 넘게)")
    return errs


def words(d: dict) -> str:
    return (f"제목: {d['title']}\n화면 제목: {d['head']}\n설명: {d['about']}\n"
            + "\n".join(f"s[{i}] {x['say']}  [자막: {x['show']}]" for i, x in enumerate(d["scenes"][0]["lines"])))


def voice(ep: str, work: str) -> dict:
    """목소리를 만들어 줄마다 시각을 잰다(story3d/build.py)."""
    shutil.rmtree(work, ignore_errors=True)
    return B.prepare(ep, work)[0]


def script(bot, ep: str, work: str, state: str, story: str, reg: dict, slot: dt.datetime, pair: str = "") -> dict:
    pk, done, src = os.path.join(ep, "pick.json"), os.path.join(ep, "script_done.json"), os.path.join(ep, "episode.json")
    if os.path.exists(done):
        d = A.jload(src)
        if not os.path.exists(os.path.join(work, "timing.json")):
            voice(ep, work)
        return d
    st = D.load(os.path.join(state, "state.json"), {})
    used = D.pairs_used(st, state)
    cand = [x for x in longs(story, slot) if x["slug"] not in used and (not pair or x["slug"] == pair)][:30]
    if not cand:
        raise Drop("쇼츠로 안 만든 긴 영상이 없다")
    so_far = shorts_so_far(state, reg)
    pick = A.jload(pk)
    if not pick or pick.get("pick") not in {x["slug"] for x in cand}:
        m = [A.user("# 지난 쇼츠와 조회\n" + so_far + "\n\n# 고를 수 있는 긴 영상\n" + "\n".join(f"- {x['slug']} | {x['title']} | {x['topic']} | {x['about']} | {views(reg, x['video_id'])}" + (f" | 조심할 것: {str(x['careful'])[:200]}" if x.get("careful") else "") for x in cand))]
        pick = A.ask_json(bot, PICKER, m, "고르기", lambda x: [] if x.get("pick") in {c["slug"] for c in cand} else ["pick 은 목록에 있는 slug"], model=MODEL, effort=EFFORT)
        A.jsave(pk, pick)
    print(f"   고른 것: {pick['pick']} — {pick.get('hook')}", flush=True)
    long, text = long_text(pick["pick"], story)
    old = [v.get("title") or "" for v in (st.get("done") or {}).values()] + [D.episode(s, state).get("title") or "" for s in D.waiting(st, D.bot(state))]
    sample = "\n\n".join(words(SH.load(os.path.join(RD, "eps", s))) for s in SAMPLES)
    ok = lambda x: check_draft(pack(x, pick, long), ep, text, old, long["title"])  # noqa: E731
    msgs = [A.user(f"# 본보기(나갔거나 나갈 쇼츠 넷. 말투와 숨과 짜임을 본다. 내용은 따라 하지 않는다)\n{sample}\n\n# 지난 쇼츠 제목\n{so_far}\n\n# 이번에 쓸 긴 영상\n{text}\n\n"
                   f"# 고를 때 떠올린 것(더 좋은 게 있으면 바꿔도 된다)\n첫 줄: {pick.get('hook')}\n첫 그림: {pick.get('see')}")]
    ask = lambda label: pack(A.ask_json(bot, WRITER, msgs, label, ok, tries=5, model=MODEL, effort=EFFORT), pick, long)  # noqa: E731
    chk = lambda x: check_draft(x, ep, text, old, long["title"])  # noqa: E731

    def fit(d: dict) -> tuple[dict, float]:
        """목소리로 재 봐야 진짜 길이를 안다."""
        for n in range(1, 4):
            A.jsave(src, d)
            sec = voice(ep, work)["dur"]
            print(f"   길이 {sec:.1f}초 · {len(d['scenes'][0]['lines'])}줄", flush=True)
            if SEC[0] <= sec <= SEC[1]:
                return d, sec
            if n < 3:
                msgs.append(A.user(f"목소리로 읽으니 {sec:.1f}초다. {SEC[0]:.0f}~{SEC[1]:.0f}초가 되게 줄을 다듬어 JSON 전체를 다시 낸다. 지금 대본은 이렇다(다른 사람이 어색한 줄을 고쳤다. 고친 말은 살린다).\n" + full(d)))
                d = ask(f"길이 맞추기 {n}")
        raise Drop(f"길이를 못 맞췄다({sec:.1f}초)")

    d, sec = fit(ear(bot, ask("대본"), ep, chk))
    for n in range(1, 4):                                   # 사실은 맨 나중에 견준다(그 앞에서 말이 바뀌니까)
        m = [A.user(f"# 쇼츠 대본\n{words(d)}\n\n# 긴 영상\n{text}")]
        ps = A.ask_json(bot, FACTS, m, f"사실 견주기 {n}", A.check_checker, tries=2, model=CHECK_MODEL, effort=EFFORT)["problems"]
        for x in ps:
            print(f"     [{x['level']}] {x.get('line')}: {str(x['why'])[:160]}", flush=True)
        if not ps or (n > 1 and not any(x["level"] == "wrong" for x in ps)):
            break
        if n == 3:
            raise Drop("긴 영상에 없는 말이 끝까지 남았다")
        msgs.append(A.user("사실을 견준 사람이 고칠 줄을 보냈다. 그 줄만 고쳐서 JSON 전체를 다시 낸다. 나머지 줄은 아래 지금 대본 그대로 둔다.\n" + A.bullets([f"[{x['level']}] {x.get('line')}: {x['why']} / {x.get('fix', '')}" for x in ps]) + "\n\n" + full(d)))
        d, sec = fit(ask(f"대본 고치기 {n}"))
    A.jsave(done, {"sec": round(sec, 2)})
    return d


def ear(bot, d: dict, ep: str, check) -> dict:
    """소리 내어 읽기(story_api.EAR) — 대본을 쓰지 않은 귀가 어색한 줄만 고친다. 못 고치면 그대로 간다."""
    was = digits(" ".join(x["show"] for x in d["scenes"][0]["lines"]))
    n = sum(len(re.sub(r"\s", "", x["say"])) for x in d["scenes"][0]["lines"])

    def ok(x: dict) -> list[str]:
        e = check(x)
        if len(x["scenes"][0]["lines"]) != len(d["scenes"][0]["lines"]):
            e.append("30초짜리라 그림이 줄에 묶여 있다. 줄은 빼지 말고 말만 고친다")
        new = digits(" ".join(y["show"] for y in x["scenes"][0]["lines"])) - was
        return e + ([f"없던 숫자가 생겼다: {sorted(new)}"] if new else [])
    try:
        new = A.ask_json(bot, A.EAR, [A.user(f"30초짜리 쇼츠다. 장면 이름은 s 하나다. 줄은 늘리지도 빼지도 않는다. 읽는 말은 지금 모두 {n}자(빈칸 빼고)고 {CHARS[1]}자를 넘으면 안 된다. 자막은 한 줄에 14자까지(빈칸 포함), 두 줄까지다.\n\n" + words(d))], "소리 내어 읽기", ok, tries=3, merge=A.merge_script, d=d, model=MODEL, effort=EFFORT)
    except A.Budget:
        raise
    except (RuntimeError, ValueError) as e:
        print(f"   소리 내어 읽기: 못 고치고 넘어간다 — {str(e)[:160]}", flush=True)
        return d
    a, b = words(d).splitlines(), words(new).splitlines()
    A.jsave(os.path.join(ep, "ear.json"), {"before": [x for x in a if x not in b], "after": [x for x in b if x not in a]})
    print(f"   소리 내어 읽기: {len([x for x in a if x not in b])}줄 고침", flush=True)
    return new


# ── 땅 ─────────────────────────────────────────────────
def fetch(P: list, geo: str) -> list[str]:
    """땅을 받는다. 못 받은 까닭을 돌려준다."""
    import place
    out = []
    for p in P:
        f = os.path.join(geo, (p[1] if len(p) > 1 else "world") + {"place": ".npz", "world": ".jpg"}.get(p[0], ".json"))
        if os.path.exists(f) and A.jload(f + ".key") == json.loads(json.dumps(p)):
            continue
        try:
            {"place": place.get, "town": place.buildings, "roads": place.roads, "world": place.world}[p[0]](geo, *[tuple(x) if isinstance(x, list) else x for x in p[1:]])
            A.jsave(f + ".key", p)
        except Exception as e:  # noqa: BLE001 — 자리를 잘못 적었거나 그 땅에 건물 자료가 없다. 모델이 고친다
            out.append(f"{p}: 못 받았다 — {type(e).__name__} {str(e)[:160]}")
    return out


def atlas(P: list, marks: list[dict], geo: str, work: str) -> tuple[list[str], list[str]]:
    """받은 땅을 위에서 본 그림(미터 눈금 · 자리 점). → (그림들, 적어 줄 말)"""
    import numpy as np
    from PIL import Image, ImageDraw, ImageFont
    pics, notes = [], []
    font = ImageFont.load_default(size=22)
    R = 40075016.686
    for p in P:
        if p[0] != "place" or (p[4] < 12 and any(q[0] == "place" and q[4] >= 12 for q in P) and p[4] > 9):
            continue                                        # 뒤에 깔 먼 땅은 보여 줄 게 없다
        d = np.load(os.path.join(geo, p[1] + ".npz"))
        la, lo, z, n, mul, x0, y0 = d["meta"]
        H = d["H"]
        N, r, kc = H.shape[0], R / 2 ** z / 256, math.cos(math.radians(la))
        merc = lambda a, b: (b / 360 * R, math.asinh(math.tan(math.radians(a))) * R / 2 / math.pi)  # noqa: E731
        ox, oy = merc(la, lo)
        left, top = (x0 * R / 2 ** z - R / 2 - ox) * kc, (R / 2 - y0 * R / 2 ** z - oy) * kc       # 그림 왼쪽 위 모서리(미터)
        rgb = np.clip((d["rgb"].astype("f4") / 255) ** 2 * 2.7, 0, 1) ** (1 / 2.2) if "rgb" in d else np.repeat(np.clip(H / max(1, H.max()), 0, 1)[..., None], 3, 2)
        S = 1000
        im = Image.fromarray((rgb * 255).astype("u1")).resize((S, S), Image.LANCZOS)
        g, m = ImageDraw.Draw(im), N * r * kc / S                                                       # m: 그림 한 점이 몇 미터
        step = next(s for s in (200, 500, 1000, 2000, 5000, 20000, 50000, 100000, 200000, 500000, 1000000) if N * r * kc / s <= 11)
        k = math.ceil(left / step)
        while k * step < left + S * m:
            x = (k * step - left) / m
            g.line([(x, 0), (x, S)], fill=(255, 225, 74) if k == 0 else (255, 255, 255), width=2 if k == 0 else 1)
            g.text((x + 3, 2), str(k * step), font=font, fill=(255, 225, 74), stroke_width=3, stroke_fill=(0, 0, 0))
            k += 1
        k = math.ceil((top - S * m) / step)
        while k * step < top:
            y = (top - k * step) / m
            g.line([(0, y), (S, y)], fill=(255, 225, 74) if k == 0 else (255, 255, 255), width=2 if k == 0 else 1)
            g.text((3, y + 2), str(k * step), font=font, fill=(255, 225, 74), stroke_width=3, stroke_fill=(0, 0, 0))
            k += 1
        for i, q in enumerate(marks):
            a, b = merc(q["lat"], q["lon"])
            x, y = (a - ox) * kc, (b - oy) * kc
            u, v = (x - left) / m, (top - y) / m
            if not (0 <= u < S and 0 <= v < S):
                notes.append(f"- {p[1]}: {i} {q['name']} 은 이 땅 밖이다")
                continue
            h = float(H[min(N - 1, int(v / S * N)), min(N - 1, int(u / S * N))])
            g.ellipse([u - 8, v - 8, u + 8, v + 8], fill=(255, 40, 30), outline=(255, 255, 255), width=3)
            g.text((u + 12, v - 14), f"{i} ({h:.0f}m)", font=font, fill=(255, 255, 255), stroke_width=3, stroke_fill=(0, 0, 0))
            notes.append(f"- {p[1]}: {i} {q['name']} 은 x={x:.0f}, y={y:.0f}, 땅 높이 {h:.0f}미터")
        f = os.path.join(work, f"map_{p[1]}.jpg")
        im.convert("RGB").save(f, quality=88)
        pics.append(f)
        notes.append(f"- {p[1]}: 가운데 {la:.4f}, {lo:.4f} · 높이 {float(H.min()):.0f}~{float(H.max()):.0f}미터")
    return pics, notes


def check_map(x: dict) -> list[str]:
    P, M = x.get("places"), x.get("marks")
    if not isinstance(P, list) or not isinstance(M, list):
        return ["places 와 marks 는 목록"]
    errs = G.place_problems(P)
    if len(M) > 10 or not all(isinstance(q, dict) and q.get("name") and isinstance(q.get("lat"), (int, float)) and isinstance(q.get("lon"), (int, float)) for q in M):
        errs.append("marks 는 name · lat · lon 이 있는 목록, 열까지")
    return errs


def survey(bot, ep: str, work: str, system: str, msgs: list[dict]) -> dict:
    """찍을 땅을 정하고 위에서 본 그림으로 자리를 맞춘다. 대화는 장면 쓰기로 이어진다."""
    p = os.path.join(ep, "map.json")
    mp = A.jload(p)
    if mp is not None:                                      # 이어서 할 때: 지난 그림을 다시 보여 준다
        errs = fetch(mp["places"], os.path.join(work, "geo"))
        if errs:
            raise RuntimeError(errs[0])
        pics, notes = atlas(mp["places"], mp["marks"], os.path.join(work, "geo"), work)
        msgs[-1]["content"].append({"type": "text", "text": "\n\n찍을 땅은 이렇게 정했다.\n" + json.dumps(mp, ensure_ascii=False)})
        msgs[-1]["content"] += A.user("위에서 본 그림이다.\n" + "\n".join(notes), pics[:3])["content"]
        return mp
    msgs[-1]["content"].append({"type": "text", "text": "\n\n" + MAPPER})
    for n in range(1, 4):
        x = A.ask_json(bot, system, msgs, f"땅 {n}", check_map, tries=3, ok=mp is not None, model=SCENE_MODEL, effort=EFFORT)
        if not x:
            break
        mp = {k: x.get(k) for k in ("places", "marks", "why")}
        if not mp["places"]:
            break
        errs = fetch(mp["places"], os.path.join(work, "geo"))
        good = [q for q in mp["places"] if not any(e.startswith(str(q)) for e in errs)]
        pics, notes = atlas(good, mp["marks"], os.path.join(work, "geo"), work)
        for e in errs:
            print(f"     {e[:200]}", flush=True)
        if n == 3:
            mp["places"] = good
            break
        msgs.append(A.user(MAPPED.format(notes="\n".join(notes + ["- " + e for e in errs])), pics[:3]))
    A.jsave(p, mp)
    return mp


# ── 찍어 보기 ──────────────────────────────────────────
def run(args: list[str], work: str, timeout: int) -> tuple[int, str]:
    """봇이 쓴 코드를 비밀 없는 환경에서 돌린다. 열쇠도 토큰도 물려주지 않는다."""
    env = {k: os.environ[k] for k in ("PATH", "HOME", "LANG", "TMPDIR", "LD_LIBRARY_PATH", "STORY_NODE_MODULES", "PLAYWRIGHT_BROWSERS_PATH") if k in os.environ}
    env.update(PYTHONUTF8="1", REAL_GEO=os.path.join(work, "geo"), TZ="Asia/Seoul")
    try:
        p = subprocess.run(args, env=env, capture_output=True, text=True, timeout=timeout)
        return p.returncode, p.stdout + "\n" + p.stderr
    except subprocess.TimeoutExpired:
        return 124, f"너무 오래 걸린다({timeout}초 넘음) — 물건 수를 줄이거나 반복문을 본다"


def people(code: str) -> list[str]:
    """사람을 직접 빚었나. 1/2 첫 편의 마지막 장면이 그래서 팔이 고무 같았다. 안전이 아니라 솜씨 문제라 guard.py 에는 안 넣는다."""
    m = re.search(r"""paint\(\s*["'](?:skin|hair|face|hand)["']""", code)
    return [f"{code[:m.start()].count(chr(10)) + 1}번째 줄: 사람을 직접 빚지 않는다. Q.person 이나 Q.hanbok 을 세운다(뒷모습)"] if m else []


def times(tm: dict) -> list[tuple[int, float]]:
    """줄마다 두 장: 시작하고 조금 뒤와 거의 끝. 첫 줄은 2.5초쯤을 하나 더(넘길지 말지 정하는 때다). [(줄, 시각)]"""
    out = []
    for i, x in enumerate(tm["L"]):
        nx = tm["L"][i + 1]["s"] if i + 1 < len(tm["L"]) else tm["dur"]
        a, b = round(x["s"] + min(.45, (nx - x["s"]) * .25), 2), round(max(x["s"] + .5, nx - .35), 2)
        out += [(i, a)] + ([(i, 2.5)] if i == 0 and a + .6 < 2.5 < b - .6 else []) + [(i, b)]
    return out


def slowest(fr: list[tuple[int, float]], n: int = D.PARTS) -> tuple[float, float]:
    """[(장면 장수, 한 장 초)] → (제일 오래 걸리는 한 대의 한 장 초, 그 한 대가 걸리는 분). render.py 가 나누는 대로 센다."""
    sec = [s for c, s in fr for _ in range(c)]
    tot, best = len(sec), (0., 0.)
    for k in range(n):
        x = sec[tot * k // n:tot * (k + 1) // n]
        if x and sum(x) / 60 > best[1]:
            best = (sum(x) / len(x), sum(x) / 60)
    return best


def keys(code: str, work: str) -> dict[str, str]:
    """장면마다 지문 — 안 바뀐 장면은 다시 찍지 않는다."""
    t = ast.parse(code)
    rest = "".join(ast.dump(n) for n in t.body if not (isinstance(n, ast.FunctionDef) and (n.name.startswith("shot_") or n.name == "labels")))
    with open(os.path.join(work, "timing.json"), encoding="utf-8") as f:
        rest += f.read()
    return {n.name[5:]: hashlib.sha256((rest + ast.dump(n)).encode()).hexdigest()[:16] for n in t.body if isinstance(n, ast.FunctionDef) and n.name.startswith("shot_")}


def tags(LB: list, d: dict) -> list[str]:
    """이름표는 사실 확인이 끝난 뒤에 붙는다. 대본에 없는 숫자가 적혀 있으면 막는다(1/1 시험: 물병 더미에 '아파트 8층 높이')."""
    t = re.sub(r"(?<=\d),(?=\d)", "", json.dumps(d.get("scenes") or [], ensure_ascii=False))
    have = set(re.findall(r"\d+(?:\.\d+)?", t))
    return [f"이름표 '{x[0]}' 에 대본에 없는 숫자가 있다. 이름표에는 자리나 물건 이름만, 숫자는 대본에 나온 것만 쓴다"
            for x in LB if set(re.findall(r"\d+(?:\.\d+)?", re.sub(r"(?<=\d),(?=\d)", "", re.sub(r"<[^>]*>", "", str(x[0]))))) - have]


def shoot(ep: str, work: str, out: str = "look") -> tuple[list[str], list[str], float]:
    """줄마다 두 장씩 찍고 글자를 얹어 본다. → (고칠 것, 사진들, 720x1280 한 장에 걸릴 초)"""
    import numpy as np
    from PIL import Image, ImageDraw, ImageFont
    import render as RR
    with open(os.path.join(work, "timing.json"), encoding="utf-8") as f:
        tm = json.load(f)[0]
    with open(os.path.join(ep, "scene.py"), encoding="utf-8") as f:
        code = f.read()
    T = RR.Time([tm])
    try:
        m = SH.scene(ep)                                    # 안전 검사를 넘은 코드다. 맨 바깥에는 값과 함수뿐이고 cuts 와 labels 만 부른다
        S = [(str(a), float(b), float(c)) for a, b, c in m.cuts(T)]
        LB = [(str(a), str(b), float(c), float(e)) for a, b, c, e in (m.labels(T) if hasattr(m, "labels") else [])]
    except Exception as e:  # noqa: BLE001
        return [f"cuts 나 labels 가 안 된다: {type(e).__name__} {str(e)[:200]}"], [], 0
    errs = []
    fs = {n.name for n in ast.parse(code).body if isinstance(n, ast.FunctionDef)}
    for a, b, c in S:
        if "shot_" + a not in fs:
            errs.append(f"shot_{a} 가 없다")
        if not 2.2 <= c - b <= 13:
            errs.append(f"장면 {a} 가 {c - b:.1f}초 — 3초에서 11초쯤으로")
    if not S or abs(S[0][1]) > 1e-6 or abs(S[-1][2] - T.end) > 1e-6 or any(abs(x[2] - y[1]) > 1e-6 for x, y in zip(S, S[1:])):
        errs.append("cuts 가 0 에서 T.end 까지 빈틈없이 이어지지 않는다")
    if not 3 <= len(S) <= 6:
        errs.append(f"장면이 {len(S)}개 — 셋에서 다섯")
    if errs:
        return errs, [], 0
    shots, K, had = times(tm), keys(code, work), A.jload(os.path.join(work, out, "keys.json"), {}) or {}
    for a, b, c in S:                                       # 바뀐 장면만 지우고 다시 찍는다
        if had.get(a) != K.get(a):
            shutil.rmtree(os.path.join(work, out, a), ignore_errors=True)
    todo = [t for _, t in shots if had.get(next(a for a, b, c in S if b <= t < c or c == S[-1][2])) != K.get(next(a for a, b, c in S if b <= t < c or c == S[-1][2]))]
    SE, broke = os.path.join(work, out, "sec.json"), {}
    sec = A.jload(SE, {}) or {}                             # 장면마다 한 장에 걸린 초(안 바뀐 장면은 앞에 잰 것)
    if todo:
        rc, log = run([PY, os.path.join(RD, "render.py"), ep, "--work", work, "--size", SIZE, "--spp", str(SPP), "--at", ",".join(map(str, todo)), "--keep", "--out", out], work, 1500)
        new: dict[str, list[float]] = {}
        for a, x in re.findall(r"^장 (\S+) \d+/\d+ ([0-9.]+)초", log, re.M):
            new.setdefault(a, []).append(float(x))
        sec.update({a: sum(v) / len(v) for a, v in new.items()})
        tail = lambda s: "\n".join(x.replace(ROOT, "")[:220] for x in [x for x in s.splitlines() if x.strip() and not re.search(r"Fra:|Saved|^Time|^장 |^✗", x)][-12:])  # noqa: E731
        for a, s in re.findall(r"^✗ 장면 (\S+)\n(.*?)^✗ 끝", log, re.M | re.S):          # 멈춘 장면만 빼고 나머지 사진은 보여 준다
            broke[a] = tail(s)
            errs.append(f"장면 {a} 의 코드가 멈췄다(나머지 장면은 찍었다):\n{broke[a]}")
        if rc and not broke:
            return ["코드가 멈췄다:\n" + tail(log)], [], 0
    os.makedirs(os.path.join(work, out), exist_ok=True)
    A.jsave(SE, sec)
    A.jsave(os.path.join(work, out, "keys.json"), {a: k for a, k in K.items() if a not in broke})
    X = SH.Dress(ep, work)
    FR = {a: (f0, n) for a, f0, n in RR.frames(S, 24)}
    font, G_, last = ImageFont.load_default(size=24), [], {}
    for i, t in shots:
        a = next(x for x in S if x[1] <= t < x[2] or x is S[-1])[0]
        if a in broke:
            continue
        f = min(FR[a][1] - 1, max(0, round(t * 24) - FR[a][0]))
        p = os.path.join(work, out, a, f"{f:04d}.jpg")
        im = np.asarray(Image.open(p).convert("RGB").resize((90, 160))).astype("f4") / 255
        lo, sd = float(im.mean()), float(im[24:110].std())
        if lo < .05:
            errs.append(f"{i}번 줄({t}초): 화면이 까맣다(밝기 {lo:.2f})")
        elif lo > .9 or sd < .035:
            errs.append(f"{i}번 줄({t}초): 화면이 비어 보인다(밝기 {lo:.2f}, 얼룩 {sd:.3f})")
        if last.get("a") == a and last["i"] == i and float(np.abs(im - last["im"]).mean()) < .004:
            errs.append(f"{i}번 줄: 처음과 끝 그림이 똑같다. 아무것도 안 움직인다")
        last = {"a": a, "i": i, "im": im}
        fr, bad = X.frame(p, t)
        errs += bad
        pin = A.jload(p[:-3] + "json", {})
        for tx, key, a0, a1 in LB:
            if a0 <= t <= a1:
                if key not in pin:
                    errs.append(f"이름표 '{tx}' 가 가리킬 w.pin('{key}', …) 이 그 장면에 없다")
        q = Image.fromarray(fr).resize((360, 640), Image.LANCZOS)
        ImageDraw.Draw(q).text((356, 4), f"{i} · {t:.1f}s", font=font, fill=(255, 255, 255), stroke_width=3, stroke_fill=(0, 0, 0), anchor="ra")
        G_.append(q)
    for tx, key, a0, a1 in LB:
        if a1 - a0 < .6:
            errs.append(f"이름표 '{tx}' 가 {a1 - a0:.1f}초만 뜬다. 줄 시작과 끝에 맞춘다")
    errs += tags(LB, A.jload(os.path.join(ep, "episode.json"), {}) or {})
    if len(LB) > 8:
        errs.append(f"이름표가 {len(LB)}개 — 여덟까지. 꼭 필요한 것만")
    pics = []
    for k in range(0, len(G_), 8):
        part = G_[k:k + 8]
        s = Image.new("RGB", (360 * 4, 640 * math.ceil(len(part) / 4)))
        for j, q in enumerate(part):
            s.paste(q, (j % 4 * 360, j // 4 * 640))
        f = os.path.join(work, f"sheet_{k // 8}.jpg")
        s.save(f, quality=86)
        pics.append(f)
    w, h = map(int, SIZE.split("x"))
    up = (720 * 1280 * 12) / (w * h * SPP)
    got = {a: sec[a] * up for a in FR if a in sec}
    per, mins = slowest([(FR[a][1], got.get(a, 0.)) for a, *_ in S])
    if mins > PART_MIN:
        errs.append(f"{SLOW}(열두 대가 나눠 찍는데 한 대가 {mins:.0f}분, {PART_MIN:.0f}분까지). 한 장에 걸리는 초는 장면마다 " + " · ".join(f"{a} {x:.0f}초" for a, x in sorted(got.items(), key=lambda q: -q[1])) + ". 제일 오래 걸리는 장면의 비치는 것, 김, 겹친 빛을 줄인다")
    return SH.once(errs)[:14], pics, per


def py_of(text: str) -> str | None:
    m = re.findall(r"```(?:python|py)\s*\n(.*?)```", text, re.S)
    return max(m, key=len).strip() + "\n" if m else None


def sounds(text: str, d: dict, n: int) -> list[str]:
    """답에 붙은 ```json 소리를 편에 넣는다. → 고칠 것"""
    m = re.findall(r"```json\s*\n(.*?)```", text, re.S)
    if not m:
        return []
    try:
        x = json.loads(m[-1])
        when = lambda v: f"+{v}" if re.fullmatch(r"[0-9.]+", str(v)) else v  # noqa: E731 — 0 이나 1.5 처럼 숫자로만 적어도 읽는다
        amb, cues = [[a[0], when(a[1]), when(a[2]), *a[3:]] for a in x.get("amb") or d["amb"]], [[when(c[0]), *c[1:]] for c in x.get("cues") or []]
        fake = {"dur": 60., "L": [{"s": i * 4., "e": i * 4. + 3} for i in range(n)]}
        errs = []
        for a in amb:
            if len(a) != 4 or a[0] not in SH.AMB or not 0 < float(a[3]) <= .3:
                errs.append(f"amb 를 읽을 수 없다: {a}")
            else:
                B.at(a[1], fake), B.at(a[2], fake)
        for c in cues:
            if len(c) < 3 or c[1] not in sound.SFX or not 0 < float(c[2]) <= .6 or len(c) - 3 > len(sound.SFX[c[1]]):
                errs.append(f"cues 를 읽을 수 없다: {c}")
            else:
                B.at(c[0], fake)
        if len(amb) > 4 or len(cues) > 14:
            errs.append("소리가 너무 많다(amb 넷, cues 열넷까지)")
        if errs:
            return errs
        d["amb"], d["cues"] = amb, cues
        return []
    except (ValueError, TypeError, IndexError, KeyError) as e:
        return [f"소리 JSON 을 읽을 수 없다: {str(e)[:120]}"]


def scene_system() -> str:
    with open(os.path.join(RD, "GUIDE.md"), encoding="utf-8") as f:
        g = f.read()
    ex = ""
    for s in EXAMPLES:
        with open(os.path.join(RD, "eps", s, "scene.py"), encoding="utf-8") as f:
            ex += f"\n\n# 본보기 {s} — 대사: " + " / ".join(f"{i} {x['say']}" for i, x in enumerate(SH.load(os.path.join(RD, 'eps', s))["scenes"][0]["lines"])) + "\n```python\n" + f.read() + "```"
    return SCENER + "\n\n" + g + ex


def brief(d: dict, tm: dict) -> str:
    L = d["scenes"][0]["lines"]
    return (f"# 이번 편: {d['title']}\n큰 제목 '{re.sub('<.*?>', '', d['head']).replace('|', ' / ')}' 은 {d['head_until']}번 줄 끝까지 떠 있다. 전체 {tm['dur']:.1f}초.\n\n## 줄과 시각\n"
            + "\n".join(f"L({i}) {x['s']:.2f}~{x['e']:.2f}초  {ln['say']}  [자막: {ln['show'].replace('|', ' / ')}]" for i, (x, ln) in enumerate(zip(tm["L"], L)))
            + "\n\n## 대본 쓴 사람이 떠올린 장면(더 좋은 그림이 있으면 바꿔도 된다. 장면 이름은 그대로 쓴다)\n"
            + "\n".join(f"- {s['name']} (줄 {', '.join(map(str, s['lines']))}): {s['see']}" for s in d["shots"]))


def scene(bot, ep: str, work: str, d: dict, more: list[dict] | None = None, rounds: int = ROUNDS) -> tuple[list[str], float]:
    """장면 코드를 쓰고 찍어 보며 고친다. more: 마지막으로 본 사람이 고치라고 한 것. → (사진, 한 장 초)"""
    with open(os.path.join(work, "timing.json"), encoding="utf-8") as f:
        tm = json.load(f)[0]
    sp, n = os.path.join(ep, "scene.py"), len(d["scenes"][0]["lines"])
    system, msgs, cur = scene_system(), [A.user(brief(d, tm))], ""
    mp = survey(bot, ep, work, system, msgs)
    tell = "찍을 땅은 정해졌다. PLACES 는 이대로 쓴다: " + json.dumps(mp["places"], ensure_ascii=False) + "\n" if mp["places"] else "진짜 땅 없이 찍는다(PLACES = []).\n"
    good, pics, per, errs = None, [], 0., ["아직 없다"]
    if more is not None or os.path.exists(sp):              # 다시 고치기 · 이어서 하기
        with open(sp, encoding="utf-8") as f:
            cur = good = f.read()
        errs, pics, per = shoot(ep, work)
        good = None if errs else good
        tell += f"지금 코드는 이렇다.\n```python\n{cur}```\n" + ("올리기 전에 마지막으로 본 사람이 고치라고 했다:\n" + A.bullets([f"{x.get('line')}번 줄: {x.get('fix')}" for x in more]) + "\n" if more else "")
        ask = A.user(tell + LOOK.format(problems=A.bullets(errs), more=""), pics)
    else:
        ask = A.user(tell + "이제 scene.py 전체와 소리를 낸다.")
    if msgs[-1]["role"] == "user":
        msgs[-1]["content"] += ask["content"]
    else:
        msgs.append(ask)
    k, more_time = 0, True
    while k < rounds:
        k += 1
        try:
            text = bot.ask(system, msgs, f"장면 {k}", model=SCENE_MODEL, effort=EFFORT, max_tokens=48000)
        except A.Budget as e:
            if good is None:
                raise
            print(f"   {e} — 마지막으로 괜찮았던 장면으로 간다", flush=True)
            break
        code, bad = py_of(text), []
        if code is None and A._EDIT.search(text) and cur:
            code, bad = A.patch(cur, text)
        bad += sounds(text, d, n)
        if code is None and "```json" in text and cur:
            code = cur
        if code is None:
            if good is not None and re.fullmatch(r"\W*OK\W*", text.strip()):
                break
            msgs.append(A.user("코드 전체는 ```python 과 ``` 사이에, 고칠 데만이면 <<<< ==== >>>> 꼴로 낸다." + ("" if good else " 기계 검사에 걸린 것이 남아서 아직 OK 가 아니다.\n" + A.bullets(errs))))
            continue
        cur = code
        g = G.problems(code) or people(code)
        g = g or G.place_problems(G.places(code))
        if not g:
            g = fetch([list(p) for p in G.places(code)], os.path.join(work, "geo"))
        if g:
            errs, pics = g[:12], []
        else:
            with open(sp, "w", encoding="utf-8") as f:
                f.write(code)
            errs, pics, per = shoot(ep, work)
        errs = bad + errs
        for x in errs:
            print(f"     {x[:220]}", flush=True)
        if not errs:
            good = code
            A.jsave(os.path.join(ep, "episode.json"), d)
            if k >= ENOUGH:                                 # 제 눈으로 더 다듬는 건 값이 안 된다(1/1 시험: 넷째 · 다섯째 번은 두세 줄만 바꾸고 .24달러). 처음 보는 눈에게 넘긴다
                break
        if k == rounds and more_time and errs and all(x.startswith(SLOW) for x in errs):
            rounds, more_time = rounds + 1, False           # 그림은 됐는데 느리기만 하면 한 번 더 준다(1/1 시험: 여기서 되돌려 고친 것을 다 잃었다)
        msgs.append(A.user(LOOK.format(problems=A.bullets(errs), more="" if k < rounds - 1 else "이번이 마지막이니 꼭 필요한 것만, 안전하게 고친다."), pics))
    if good is None:
        raise Drop(f"장면이 {rounds}번 고쳐도 기계 검사를 못 넘었다 — {errs[0][:200]}")
    if errs or cur != good:                                 # 마지막 고침이 망가졌으면 마지막으로 괜찮았던 것으로
        with open(sp, "w", encoding="utf-8") as f:
            f.write(good)
        errs, pics, p2 = shoot(ep, work)
        per = p2 or per
    return pics, per


def pins(ep: str, work: str) -> list[str]:
    """영상 처음부터 끝까지 이름표가 자막에 겹치거나 화면 밖으로 나가는 데(찍지 않고 자리만 잰다)."""
    import render as RR
    with open(os.path.join(work, "timing.json"), encoding="utf-8") as f:
        T = RR.Time(json.load(f))
    m = SH.scene(ep)
    if not (hasattr(m, "labels") and m.labels(T)):
        return []
    shutil.rmtree(os.path.join(work, "pins"), ignore_errors=True)
    rc, log = run([PY, os.path.join(RD, "render.py"), ep, "--work", work, "--pins", "6", "--out", "pins"], work, 900)
    return SH.labels(ep, work, 24, "pins") if not rc else [f"이름표 자리를 못 쟀다: {log[-300:]}"]


def judge(bot, d: dict, pics: list[str], label: str, before: list[str] = ()) -> dict:
    """처음 보는 눈. before 를 주면 고치기 전과 뒤를 나란히 보고 올릴 쪽(better)도 고른다."""
    ref = os.path.join(RD, "ref", "good.jpg")
    two = (f"그다음 {len(before)}장은 고치기 전, 마지막 {len(pics)}장은 고친 뒤다. 점수와 bad 는 고친 뒤를 보고 적는다. better 를 하나 더 적는다: 둘 중 그대로 올린다면 어느 쪽인지 \"before\" 나 \"after\"."
           " 고치다가 오히려 어색해지는 일이 잦다. 새로 이상해진 데가 있으면 before 다.") if before else "나머지가 이번 편이다."
    m = A.user(f"# 본보기(이게 4점)\n위 첫 사진이 본보기다. {two}\n\n# 이번 편 대본\n" + words(d), [ref, *before, *pics])

    def ok(x: dict) -> list[str]:
        e = [] if isinstance(x.get("score"), int) and 1 <= x["score"] <= 5 else ["score 는 1~5 정수"]
        if not isinstance(x.get("bad"), list) or not all(isinstance(q, dict) and q.get("fix") for q in x["bad"]):
            e.append("bad 는 line · fix 가 있는 목록")
        if before and x.get("better") not in ("before", "after"):
            e.append("better 는 before 나 after")
        return e
    return A.ask_json(bot, JUDGE, [m], label, ok, tries=3, model=MODEL, effort=EFFORT)


def finish(bot, ep: str, work: str, d: dict, pics: list[str], per: float) -> dict:
    """처음 보는 눈 → 모자라면 한 번 더 고치기 → 그래도 모자라면 버린다."""
    bad = bad0 = pins(ep, work)
    bot.cap = max(bot.cap, bot.usd() + .5)                  # 여기까지 온 편은 끝을 본다
    v = judge(bot, d, pics, "마지막 눈 1")
    print(f"   점수 {v['score']} · {v.get('stay')}", flush=True)
    log = [v]
    if bad or v["score"] < 4 and v["bad"]:
        old = [shutil.copyfile(p, os.path.join(work, "before_" + os.path.basename(p))) for p in pics]
        keep = {n: open(os.path.join(ep, n), encoding="utf-8").read() for n in ("scene.py", "episode.json")}
        try:
            pics, per = scene(bot, ep, work, d, [*v["bad"][:4], *({"line": "이름표", "fix": x} for x in bad[:4])], rounds=3)
            with open(os.path.join(ep, "scene.py"), encoding="utf-8") as f:
                if f.read() == keep["scene.py"]:            # 고친 것이 기계 검사를 못 넘어 처음 것으로 돌아왔다. 같은 것을 또 매기지 않는다
                    raise Drop("고친 것이 기계 검사를 못 넘었다")
            bad = pins(ep, work)
            bot.cap = max(bot.cap, bot.usd() + .3)          # 고쳐 놓고 못 매기면 고친 값만 날린다
            v2 = judge(bot, d, pics, "마지막 눈 2", old)
            print(f"   다시 본 점수 {v2['score']} · 나은 쪽 {v2['better']} · {v2.get('stay')}", flush=True)
            log.append(v2)
            if v2["better"] == "before" or v2["score"] < v["score"]:                    # 고치다 나빠졌으면 앞의 것으로
                raise Drop("고치기 전이 나았다")
            v = v2
        except (Drop, A.Budget) as e:                       # 한도를 넘어도 이미 점수를 받은 앞의 것은 살린다(1/1 시험에서 3점짜리를 버렸다)
            print(f"   고치기: {e}", flush=True)
            for n, t in keep.items():
                with open(os.path.join(ep, n), "w", encoding="utf-8") as f:
                    f.write(t)
            d.update(A.jload(os.path.join(ep, "episode.json")))
            bad = bad0
    A.jsave(os.path.join(ep, "verdict.json"), {"score": v["score"], "log": log, "labels": bad, "frame_sec": round(per, 1)})
    if v["score"] < PASS:
        raise Drop(f"마지막 눈이 {v['score']}점을 줬다(올리려면 {PASS}점) — {str((v['bad'] or [{}])[0].get('fix'))[:160]}")
    return v


# ── 한 편 ───────────────────────────────────────────────
def write(out: str, work: str, state: str, story: str, radar: str = "", pair: str = "", slot: str = "", client=None, batch: bool | None = None, tick: float = 15.) -> dict:
    """한 편을 끝까지. 결과는 out/(episode.json · scene.py …) 와 out/bot.json(무엇을 했고 얼마 들었나)."""
    ep = out
    os.makedirs(ep, exist_ok=True)
    os.makedirs(work, exist_ok=True)
    had = A.jload(os.path.join(ep, "bot.json"), {}) or {}
    if had.get("drop") or had.get("ok"):                    # 끝난 편이 남아 있으면 새로 시작한다
        shutil.rmtree(ep)
        os.makedirs(ep)
        had = {}
    bot = A.Bot(client, cap=EP_USD, spent=float(had.get("usd") or 0), batch=batch, tick=tick)
    os.environ.pop("ANTHROPIC_API_KEY", None)               # 묻는 쪽이 이미 쥐었다. 이 뒤로는 환경에 비밀이 없다
    at = D.slot_at(slot) if slot else dt.datetime.now(KST) + dt.timedelta(days=1)
    reg = A.jload(os.path.join(radar or "", "registry.json"), {}) or {}
    res: dict = {"ok": False, "slot": slot, "tries": int(had.get("tries") or 0) + 1}
    t0 = time.time()
    try:
        d = script(bot, ep, work, state, story, reg, at, pair)
        res["pair"] = d["pair"]
        pics, per = scene(bot, ep, work, d)
        v = finish(bot, ep, work, d, pics, per)
        errs = [x for x in SH.check(ep) if "폴더 이름" not in x]
        if errs:
            raise Drop("마지막 검사: " + errs[0])
        res.update(ok=True, slug=d["slug"], title=d["title"], score=v["score"])
    except (Drop, A.Budget) as e:
        res.update(drop=True, why=f"{type(e).__name__}: {e}"[:400], pair=(A.jload(os.path.join(ep, "pick.json"), {}) or {}).get("pick"))
        print(f"✗ 이 편은 버린다 — {e}", flush=True)
    except Exception as e:  # noqa: BLE001 — 다음에 깨어날 때 이어서 한다
        res.update(why=f"{type(e).__name__}: {e}"[:400], pair=(A.jload(os.path.join(ep, "pick.json"), {}) or {}).get("pick"))
        print(f"✗ 멈췄다(다음에 이어서) — {type(e).__name__}: {str(e)[:400]}", flush=True)
        if res["tries"] >= 3:
            res["drop"] = True
    res.update(usd=bot.usd(), usd_now=round(bot.usd() - float(had.get("usd") or 0), 3), tok=bot.tok, minutes=round((time.time() - t0) / 60, 1), day=f"{dt.datetime.now(KST):%Y-%m-%d}")
    A.jsave(os.path.join(ep, "bot.json"), res)
    print(json.dumps({k: res.get(k) for k in ("ok", "slug", "title", "score", "pair", "why", "usd", "minutes")}, ensure_ascii=False), flush=True)
    return res


def main() -> int:
    ap = argparse.ArgumentParser(description=(__doc__ or "").splitlines()[0])
    ap.add_argument("cmd", choices=["write"])
    ap.add_argument("--out", required=True)
    ap.add_argument("--work", required=True)
    ap.add_argument("--state", required=True)
    ap.add_argument("--story", required=True)
    ap.add_argument("--radar", default="")
    ap.add_argument("--pair", default="", help="이 긴 영상으로(비우면 봇이 고른다)")
    ap.add_argument("--slot", default="", help="나갈 칸(2027-01-14-1800)")
    a = ap.parse_args()
    r = write(os.path.abspath(a.out), os.path.abspath(a.work), a.state, a.story, a.radar, a.pair, a.slot)
    return 0 if r["ok"] or r.get("drop") else 1              # 버린 것은 고장이 아니다


if __name__ == "__main__":
    sys.exit(main())
