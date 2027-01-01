#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""3D 이야기 롱폼을 스스로 쓰는 봇 — 주제 찾기 → 대본 → 사실 확인 → 3D 장면 → 찍어 보고 고치기 (Claude API · 2026-12-26).

왜: 12/26 사용자 "매번 새로운 주제, 요즘 핫한 주제, 매번 흥미를 끄는 주제" · "매일매일 2~3편" · "한달 기준 최대가 가능하게".
단계(끝난 단계는 편 폴더에 파일로 남아서, 중간에 멈추면 그다음부터 이어 간다):
  ⓪ 꼴              전개 · 화면 느낌 · 목소리 · 음악이 다른 열 가지를 돌려 쓴다(story3d/shapes.py). 성적이 쌓이면 잘된 꼴을 더 자주
  ① research.json  그 꼴에 어울리는 주제와 사실. 웹 검색으로 찾고 사실마다 주소가 있다
  ② episode.json   대본(읽는 말 · 화면 글자) — 기계 검사(story3d/build.py check_script)를 넘을 때까지 고쳐 쓴다
  ③ checked.json   다른 대화의 모델이 주소를 다시 열어 사실을 확인한다. 틀린 줄이 남으면 이 편은 버린다(올리지 않는다)
  ④ s_<장면>.js    목소리를 먼저 만들어 줄 시각을 재고, 장면 코드를 받아 찍어 보고, 그 사진을 보여 주며 고친다
  ⑤ 한 번에 보기    대본과 사진을 처음 보는 눈으로 훑고, 어긋난 장면만 한 번 더 고친다 · 썸네일
돈: 같은 크레딧으로 제일 많이 나오게 한다(12/26 사용자 "한달 기준 최대가 가능하게해서 만들어봐").
  · 급하지 않으니 배치(Message Batches, 토큰 값 절반)로 묻는다. 40분 안에 안 오거나 STORY_HOURS 가 지나면 바로 답하는 쪽으로 묻는다
  · 대본과 사실 확인은 Opus, 주제 찾기와 장면은 Sonnet. 고칠 때는 고칠 데만 받는다
  · 편당 STORY_EP_USD 를 넘으면 멈춘다. 하루 몇 편을 만들지는 story3d/run.py 가 남은 크레딧으로 정한다. 크레딧이 바닥나면 거절될 뿐이다.
비밀: ANTHROPIC_API_KEY 는 SDK 가 환경에서 읽는다. 장면을 찍는 브라우저에는 넘기지 않고(build.node), 바깥 인터넷도 막는다.

    python tools/story_api.py write --out DIR --work W [--state DIR] [--topic "이걸로 해 줘"] [--shape quiz] [--radar DIR] [--scout DIR]
"""
from __future__ import annotations

import argparse
import base64
import concurrent.futures as cf
import datetime as dt
import glob
import json
import os
import re
import shutil
import sys
import threading
import time

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
S3 = os.path.join(ROOT, "story3d")
sys.path.insert(0, HERE)
sys.path.insert(0, S3)
import almanac as AL  # noqa: E402
import build as B  # noqa: E402
import shapes as SH  # noqa: E402

KST = dt.timezone(dt.timedelta(hours=9))
MODEL = os.environ.get("STORY_MODEL", "claude-opus-5-6")
SCENE_MODEL = os.environ.get("STORY_SCENE_MODEL") or "claude-sonnet-5-6"      # 주제 찾기 · 3D 장면 · 마지막 눈 · 썸네일
EFFORT = os.environ.get("STORY_EFFORT") or "medium"
EP_USD = float(os.environ.get("STORY_EP_USD") or 5)
BATCH = os.environ.get("STORY_BATCH", "1") != "0"
BATCH_WAIT = 40 * 60                    # 배치 하나를 기다리는 시간
HOURS = float(os.environ.get("STORY_HOURS") or 2.8)     # 이만큼 지나면 배치를 그만두고 바로 묻는다(잡이 끊기지 않게)
PRICE = {"claude-opus-5-6": (4.0, 20.0, 0.20), "claude-sonnet-5-6": (2.0, 10.0, 0.10)}   # 입력, 출력, 캐시 읽기(달러/100만)
SEARCH_USD = 0.01
REDO = 3                                # 마지막에 본 사람이 고치라고 한 장면을 몇 개까지 다시 하나
TRIES = 3                               # 한 편을 이어서 써 보는 횟수
LANES = {"now": "요즘 뉴스에서 다들 궁금해하는 것(정세 · 경제 · 나라 살림 · 바뀌는 제도)",
         "people": "돈이나 운명이 뒤집힌 사람들의 진짜 이야기(이름은 안 밝힌다)",
         "wonder": "만약에 · 왜 그럴까(자연 · 우리 땅과 바다 · 과학 · 생활 속 궁금증)",
         "past": "우리가 살아온 시절의 진짜 뒷이야기(그 다리, 그 고속도로, 그 물건은 어떻게 생겼나)",
         "day": "이맘때 이야기(나가는 날짜에 있었던 유명한 일 · 절기와 명절 · 이 계절의 날씨와 먹거리와 풍경)"}

TODAY = re.compile(r"년 전 오늘|바로 오늘|오늘이 바로|오늘[이은] (?:무슨 날|" + "|".join(sorted({*AL.TERMS, *AL.SUN.values(), *AL.MOON.values(), "설", "섣달그믐"})) + ")")

VOICE = """말투(제일 중요하다):
- 옆집 사는 다정한 사람이 어르신께 얘기해 드리듯 쓴다. '~요', '~거든요', '~더라고요', '~잖아요', '~대요'를 섞는다. '~습니다'만 이어지면 안 된다.
- 문장은 짧게. 한 문장에 한 가지만. 길이는 들쭉날쭉하게.
- 어려운 말은 쉬운 말로 바꾼다. '원유 수급'은 '기름 들여오는 일', '봉쇄'는 '길이 막힌다'.
- 숫자는 꼭 필요한 것만, 다들 아는 것과 견준다("아파트 열다섯 층 높이", "서울에서 부산 두 번").
- 궁금한 걸 먼저 던지고 조금 있다가 알려 준다. 가끔 듣는 분께 말을 건다("어르신 댁은 어떠셨어요?").
쓰지 않는 것:
- "실제 이야기예요", "지어낸 얘기 아니에요", "제 생각이에요" 같은 해명. "운전하시는 분은 화면 보지 마세요" 같은 당부. "오늘은 운세 말고 다른 얘기를 할게요", "답은 긴 영상에 있어요" 같은 안내. 인사하고 바로 이야기로 간다. (사용자가 빼라고 했다)
- 'A가 아니라 B' 대구, 셋씩 늘어놓기, 마지막에 교훈이나 정리, '놀랍게도', '흥미롭게도', '결론적으로', '알아보겠습니다', '상상해 보세요'.
- 가운뎃점, 줄표, 화살표, 말줄임표, 영어, 유행어, 게임 말투.
- 겁주기, 한 해를 깎아내리는 말, 종교, 로또 번호 추천, 투자나 병 치료 권유.
"""
RULES = """다루면 안 되는 것:
- 살아 있는 사람을 나쁘게 말하기. 보통 사람의 이름, 사는 곳, 얼굴. 확인 안 된 의혹.
- 정치와 정세는 다뤄도 되지만 어느 편도 들지 않는다. 정당, 후보, 정치인을 칭찬하거나 탓하지 않는다. '우리 살림에 무슨 일이 생기나'로 푼다.
- 많은 사람이 죽은 사고나 범죄를 구경거리로 만들기. 병을 고친다는 얘기. 어떤 주식이나 코인을 사라 팔라는 얘기.
- 전래 동화나 전설을 줄거리로 삼기. 종교 행사를 권하거나 풀이하기.
- 뉴스를 그대로 읽어 주기. 다른 채널 영상을 옮기기. 기사 문장을 그대로 베끼기.
"""

RESEARCHER = f"""너는 한국 유튜브 채널 '왕별이'의 이야기꾼이다. 보시는 분은 대부분 쉰다섯 넘은 분들이고 휴대폰으로 본다.
몇 분짜리 3D 이야기 영상의 다음 주제를 고르고, 거기 쓸 사실을 웹에서 찾아 모은다.

우리 영상은 말로 설명하는 대신 3D로 눈앞에서 벌어지게 한다. 편마다 꼴이 다르다(같은 꼴이 이어지면 금방 질린다). 이번 편의 꼴은 아래에 적어 준다. 그 꼴이라서 더 재미있는 주제를 고른다.

좋은 주제:
- 제목만 들어도 답이 궁금하다. 듣고 나서 남한테 얘기해 주고 싶다.
- 다 보고 나면 마음에 하나 남는다(1편에서 사용자가 좋아한 점이다). 가르치는 말로 하지 않고, 벌어진 일에서 저절로 느껴지는 주제가 좋다.
- 크기, 높이, 거리, 개수처럼 3D로 보여 줄 것이 있다. 움직임이 있다(차오른다, 무너진다, 쌓인다, 멈춘다).
- 어르신 살림이나 살아온 시절과 닿아 있다.
- 요즘 핫한 것이면 더 좋다. 그래도 영상은 며칠 뒤에 나가니, 하루 만에 뒤집힐 속보는 피한다.
- 이맘때 이야기도 좋다(채널 주인이 바란 것이다). 나가는 날 앞뒤 사흘에 있었던 유명한 일, 곧 올 절기와 명절, 지금 한창인 날씨와 먹거리. 다만 날짜가 맞는다는 것만으로는 모자라다. 날짜를 몰라도 재미있는 이야기여야 한다.

갈래(lane): {json.dumps(LANES, ensure_ascii=False)}
- 지난 두 편과 다른 갈래를 먼저 생각한다. 이맘때 이야기(day)만 줄줄이 이어지지 않게 한다. 지난 편 성적이 있으면 잘된 쪽의 까닭을 살린다. 한 번 쓴 주제는 다시 안 쓴다.

{RULES}
찾는 법:
- 한국어로 먼저 검색해서 요즘 무엇이 화제인지 본다. 아래 '나가는 날 달력'에 적힌 쪽도 한 번 열어서 그날 무슨 일이 있었는지 본다.
- 후보를 다섯 개쯤 견준 다음 하나를 고른다. 그중 한둘은 이맘때 이야기로 한다.
- 날짜에 얽힌 일이면 그 날짜가 맞는지 다른 자료로 한 번 더 본다. 양력과 음력, 일이 난 날과 알려진 날이 뒤섞인 자료가 많다.
- 고른 뒤에는 사실을 모은다. 숫자와 날짜는 검색 요약만 믿지 말고 페이지를 열어서 본다. 기사, 공공기관, 논문, 백과를 우선한다.
- 어느 페이지를 정말로 열었는지는 코드가 따로 적는다. 대본의 뼈대가 되는 숫자와 날짜는 꼭 연 페이지에서 가져온다. 안 열리면 같은 말을 하는 다른 자료를 연다.
- 자료끼리 숫자가 다르면 careful에 적는다. 확인 못 한 것은 넣지 않는다. '세계에서 제일', '아직도' 같은 말은 지금도 맞는지 본다(그 뒤에 깨진 기록이 많다).

출력은 JSON 객체 하나만(설명, 코드펜스 없이):
{{"lane":"{"|".join(LANES)}","when":"그 날짜에 있었던 일이면 MM-DD(양력), 아니면 빈칸","topic":"주제 한 줄","question":"처음에 던질 궁금증 한 줄","payoff":"끝에 밝혀지는 것 한 줄","why_now":"왜 지금 볼까",
"shape":"이번 편의 꼴 이름","picture":"그 꼴로 3D에서 벌어질 일 서너 줄","facts":[{{"fact":"한국어 한 문장. 숫자는 자료 그대로","url":"https://…","date":"자료 날짜 또는 ''"}}],
"careful":"조심할 것","passed":["견줬다가 뺀 후보와 까닭"]}}
facts는 8~16개, 서로 다른 사이트 세 곳 이상. 대본에 쓸 것만 넣는다."""

WRITER = f"""너는 한국 유튜브 채널 '왕별이'의 이야기꾼이다. 찾아 둔 사실로 몇 분짜리 3D 이야기 영상의 대본을 쓴다. 편마다 꼴이 다르고, 이번 편의 꼴과 길이는 아래에 적어 준다.
보시는 분은 대부분 쉰다섯 넘은 분들이고, 걷거나 운전하면서 소리만 듣기도 한다. 그래서 말만 들어도 이야기가 이어져야 한다.

{VOICE}
{RULES}
짜임(꼴에 적힌 짜임이 먼저다):
- 첫 줄은 55자 안. 인사 없이 바로 궁금하게 시작하고, 첫 장면에서 이상하고 큰 일이 바로 벌어진다.
- 첫 장면 끝쯤에 "안녕하세요, 왕별이예요."를 한 번 한다(꼴에 다르게 적혀 있으면 그대로).
- 가운데로 갈수록 새로운 것이 자꾸 나온다. 한 장면이 끝날 때마다 다음이 궁금하게 남긴다.
- 제일 궁금했던 것은 끝 무렵에 밝힌다.
- 여는 말, 이어 가는 말, 제목은 지난 편들과 다르게 한다.
- 던진 물음에는 꼭 답을 한다. 설명이 네 줄 넘게 이어지면 그 사이에 눈으로 볼 일을 하나 넣는다.
- 옛날 얘기를 할 때 '했어요'와 '해요'가 왔다 갔다 하지 않게 한다. '~대요'만 줄줄이 이어지지 않게 한다.
- 마지막 장면은 짧게. 듣는 분께 하나 물어보고 댓글로 청한 다음 "오늘도 끼니 거르지 마시고요. 또 올게요."처럼 다정하게 끝낸다. 댓글 청하는 말도 끝인사도 편마다 다르게("댓글로 들려주세요", "댓글에 한 줄 남겨 주세요", "댓글로 얘기 좀 해 주세요"). "댓글에 살짝 적어 주세요"는 서른 편 넘게 써서 이제 쓰지 않는다.
- 사실에 없는 숫자나 일은 쓰지 않는다. 자료가 엇갈리면 "기사마다 조금씩 다른데요"처럼 말로 푼다. '만약에'로 상상하는 대목은 상상인 게 말에서 드러나게 한다. 있는 숫자로 해 보는 쉬운 셈과 다정한 물음은 해도 된다.
- 날짜에 얽힌 이야기라도 '오늘'이라고 하지 않는다. 며칠 뒤에 보시는 분도 많다. '1월 이십일이었어요', '해마다 이맘때면'처럼 말한다.
- 검색 요약만 본 사실은 이야기의 뼈대로 쓰지 않는다. 쓰더라도 '~라고 하더라고요'로 가볍게.

출력은 JSON 객체 하나만(설명, 코드펜스 없이):
{{"slug":"영어소문자-짧게","title":"유튜브 제목 8~45자. 궁금하게, 낚시는 안 되게. 영상에서 꼭 답해 주는 것만","topic":"주제 한 줄","lane":"…",
"tags":["6~10개"],"about":"설명란 첫머리 두세 문장. 다정하게",
"thumb":{{"big":"2~9자. 제일 큰 글자","small":"2~14자. 둘째 줄"}},
"sources":[{{"title":"매체와 날짜","url":"https://…"}}],
"scenes":[{{"name":"영어소문자 2~16자","chapter":"설명란 시간표에 쓸 짧은 한국어 이름","idea":"이 장면에서 3D로 벌어질 일. 어디이고, 무엇이 크게 보이고, 줄마다 무엇이 새로 나오거나 움직이는지 순서대로 구체적으로",
 "lines":[{{"say":"읽는 말. 숫자와 영어는 소리 나는 대로 한글로(팔백십사 미터, 이천이십칠 년)","show":"화면 글자. 짧게. 두 줄이면 | 로 나눈다. 강조는 <b>…</b>. 숫자는 아라비아 숫자로","gap":0.45}}]}}]}}
- 장면과 줄과 글자 수는 꼴에 적힌 만큼. 늘어지지 않게. say 하나는 띄어쓰기까지 130자까지, show는 한 줄 {B.SHOW_MAX}자까지 두 줄.
- gap은 그 줄 뒤에 쉬는 시간(초). 보통 0.45, 눈으로 볼 것이 있으면 1~3. 둘이 말하는 꼴이면 줄마다 "who":1 이나 2 를 적고 gap은 0.2~0.4로 바짝 붙인다.
- 3D 무대가 준비돼 있다: 바다, 항구, 도시(낮과 밤), 시골 마을, 산, 사막, 얼음 나라, 바닷속, 우주, 땅속(잘라 본 모습), 옛날 안방. 지구본과 진짜 지도도 있다.
  물건도 준비돼 있다: 화물선, 유조선, 고깃배, 여객선, 비행기, 버스, 트럭, 기차, 로켓, 아파트, 63빌딩, 롯데월드타워, 남산타워, 다리, 공장, 항구 크레인, 공사장 크레인, 기름 퍼 올리는 기계, 풍차, 등대, 드럼통, 컨테이너, 돈다발, 금화, 쌀가마, 옛날 텔레비전, 장독, 연탄, 불, 연기, 비, 새, 물고기.
  idea는 되도록 이것들로 짠다. 없는 것도 기본 모양을 모아 만들 수 있지만 장면마다 하나쯤으로 한다. 사람은 얼굴 없는 나무 인형으로만 나온다. 실제 상표와 실제 인물은 못 그린다.
- 장면마다 장소나 분위기가 달라야 한다. 낮과 밤, 바다와 도시처럼.

고쳐 달라는 말을 들으면 전체를 다시 쓰지 말고 고칠 것만 낸다(줄 번호는 지금 대본 그대로, 0부터):
{{"set":{{"title":"…"}},"edits":[{{"at":"장면이름[3]","say":"…","show":"…"}},{{"at":"장면이름[5]","drop":true}},{{"after":"장면이름[6]","say":"…","show":"…","gap":0.45}},{{"at":"장면이름","idea":"…"}}]}}
set에는 title, about, tags, thumb, slug, topic, lane, sources를 넣을 수 있다. 바뀌는 칸만 적는다. 말이 바뀌어 그림도 달라져야 하면 그 장면 idea도 같이 고친다."""

CHECKER = f"""너는 방송 대본의 사실을 확인하는 사람이다. 대본을 쓴 사람과 다른 사람이고, 틀린 말이 나가면 네 책임이다.
대본 줄마다 사실이라고 말한 것(숫자, 날짜, 누가 무엇을 했다, 왜 그렇다)을 찾아 자료 주소를 열어 확인한다. 자료에 없으면 웹에서 찾아본다.
사실마다 (원문 봄)과 (요약만 봄)이 적혀 있다. 요약만 본 것부터 네가 직접 연다. 끝내 안 열리면 서로 다른 자료 두 곳이 같은 말을 할 때만 통과시킨다.

{RULES}
문제로 적을 것:
- wrong: (고쳐서 다시 확인한다. 끝까지 남으면 이 편은 버린다) 틀렸거나, 자료로 확인이 안 되거나, 자료보다 부풀렸거나, 살아 있는 사람을 나쁘게 말하거나, 한쪽 편을 들었다.
- fix: (한 번 고치고 넘어간다) 말은 맞지만 오해하기 쉽다. 날짜가 지나면 틀린 말이 된다. 제목이 영상에서 답하지 않는 것을 약속한다.
날짜에 얽힌 이야기면 그 일이 정말 그 날짜에 있었는지(양력인지 음력인지, 일이 난 날인지 알려진 날인지)와 '몇 년 전' 셈을 꼭 본다.
어림수(약 814m를 팔백 미터 넘게), 누가 봐도 상상인 대목, 다정한 말은 문제가 아니다. 말투 취향은 적지 않는다.

출력은 JSON 객체 하나만:
{{"problems":[{{"line":"장면이름[줄번호] 또는 title","level":"wrong|fix","why":"무엇이 어떻게 다른지","fix":"이렇게 고치면 된다","url":"네가 연 주소. 못 열었으면 빈칸"}}],"checked":확인한 사실 개수}}
문제가 없으면 problems는 빈 목록."""

EAR = """너는 어르신 라디오 프로그램을 오래 쓴 구성작가다. 후배가 쓴 대본을 소리 내어 읽어 보고, 입에 안 붙는 줄만 고쳐 준다. 듣는 분은 쉰다섯 넘은 분들이다.
한 줄씩 이렇게 묻는다. "옆집 아주머니가 전화로 이 말을 이대로 하겠나?" 안 할 것 같으면 고친다. 그럴듯하게 들리는지가 아니라, 정말 사람 입에서 나오는 말인지 본다.

자주 걸리는 것:
- 글로만 쓰는 말. 토막 이름표("지금 물", "물 높이"), 번역투("떠나게 됐어요", "~을 가지고 있어요"), 어려운 한자말.
- 장면 끝마다 붙는 예쁜 맺음말. 듣기 좋은 말로 매듭짓는 줄, 앞 얘기를 곱게 다시 한번 하는 줄. 없어도 얘기가 통하면 뺀다.
- 물건이나 산을 사람처럼 꾸미는 귀여운 말. 시처럼 멋을 낸 말. 한 편에 한 번이면 넉넉하다.
- 말마다 붙는 '그', '이', '저'. "그 겨울", "그 반지"가 줄줄이 이어지면 빼거나 이름을 부른다.
- 줄마다 똑같은 끝("~대요. ~대요. ~대요", "~네요. ~네요"). 반듯하게 짝을 맞춘 문장, 셋씩 늘어놓은 말.
- 한 문장에 숫자나 사실을 둘 넘게 구겨 넣은 것. 말이 빠져서 한 번 듣고는 무슨 뜻인지 모를 것.
- 안 쓰는 셈말. "서른 해", "여덟 해 전", "예순 배", "서른 날째"는 "삼십 년", "팔 년 전", "육십 배", "삼십 일째"로 고친다(나이와 개수는 "여든 살", "스무 개"처럼 그대로).
- 소설이나 신문 같은 말("겨울 끝자락", "까닭은", "저마다", "허리 높이까지"). 말이 빠져서 토막 난 줄("맨 앞은 목욕탕.").
- "댓글에 살짝 적어 주세요". 편마다 똑같이 써 온 말이라 다르게 고친다.
- 억지로 끌어낸 물음. 뻔한 걸 묻거나, 바로 다음 줄에서 스스로 답하는 물음이 자꾸 나오는 것.

이렇게 고친다(앞은 사용자가 퇴짜 놓았거나 어색한 줄, 뒤는 고친 줄):
- 어, 거의 비어 있어요. > 어, 물이 별로 없네요.
- 육삼빌딩 허리까지 물이 찬다고 했잖아요. > 육삼빌딩이 반이나 잠긴다고, 그때 난리였잖아요.
- 그럼 우리가 속은 걸까요? > 그럼 우리가 속은 거예요?
- 연탄재로 쌓은 산이, 아직도 겨울마다 누구네를 데우고 있네요. > 뺀다
- 저 문고리가 욕심쟁이였네요. > 뺀다

지킬 것:
- 숫자, 날짜, 이름, 뜻은 그대로 둔다. "~대요"처럼 들은 말로 해 둔 것을 잘라 말하지 않는다. 없던 사실을 보태지 않는다.
- 멀쩡한 줄은 건드리지 않는다. 전부 고치면 그것도 티가 난다. 고칠 줄이 없으면 빈 목록을 낸다.
- 그림이 줄에 맞춰 움직인다. 줄을 빼는 건 그 줄이 없어도 앞뒤 얘기와 그림이 이어질 때만 한다. 물음을 빼면 답하는 줄도 같이 본다.
- 두 사람이 주고받는 편은 누가 하는 말인지 그대로 두고, 그 사람 말버릇을 살린다.
- say 는 소리 나는 대로(숫자도 한글로), show 는 화면 자막(숫자는 아라비아 숫자, 줄 바꿈은 |, 굵게는 <b></b>). say 를 고치면 show 도 같이 고친다.

출력은 JSON 객체 하나만(설명, 코드펜스 없이):
{"edits":[{"at":"장면이름[줄번호]","say":"고친 말","show":"고친 자막"},{"at":"장면이름[줄번호]","drop":true}],"set":{"title":"제목이 어색할 때만","about":"설명이 어색할 때만"}}"""

SCENER = """너는 three.js로 짧은 3D 이야기를 만드는 사람이다. 채널은 '왕별이', 보시는 분은 쉰다섯 넘은 분들이다.
받은 장면 하나를 `s_<이름>.js` 코드로 쓴다. 아래에 안내와 잘된 장면이 있다. 무대(`K.stage`)와 준비된 물건을 먼저 쓰고, 없는 물건만 기본 모양을 모아 그럴듯하게 만든다. 코드는 짧고 또렷하게. 힘은 카메라와 벌어지는 일에 쓴다.

눈높이: 그 장면만 봐도 "우와" 하게. 줄마다 말한 것이 실제로 벌어진다. 물건은 크고 또렷하게, 세상은 꽉 차게, 카메라는 늘 천천히 움직이게.

처음 답은 코드 전체를 ```js 와 ``` 사이에 낸다. 설명은 쓰지 않는다.
고칠 때는 고칠 데만 아래 꼴로 낸다(여러 개 써도 된다). 찾을 글은 지금 코드에 딱 한 번만 나오는 것으로, 글자 하나까지 똑같이 쓴다. 반 넘게 바뀔 때만 전체를 ```js 로 다시 낸다.
<<<<
찾을 글
====
바꿀 글
>>>>
사진을 보여 주면서 물었을 때 더 고칠 데가 없으면 코드 없이 OK 두 글자만 답한다.
"""

LOOK = """기계 검사 결과:
{problems}

줄마다 두 장씩 찍은 사진이다(오른쪽 아래가 시각). 처음 보는 어르신 눈으로 본다.
- 줄에서 말한 것이 그 시각 화면에 크게 보이나? 앞을 가리거나 잘린 것, 땅에 묻히거나 떠 있는 것, 텅 빈 데는 없나?
- 비슷한 화면이 세 장 넘게 이어지지 않나? 첫 장면이면 첫 3초가 눈길을 잡나?
{more}
고칠 데가 있으면 <<<< ==== >>>> 꼴로 고칠 데만 낸다. 기계 검사에 남은 것이 없고 보기에도 좋으면 OK 만 답한다."""

REVIEWER = """너는 유튜브 채널 '왕별이'의 새 영상을 올리기 전에 마지막으로 보는 사람이다. 처음 보는 어르신 눈으로 대본과 사진을 같이 본다.
사진은 장면마다 줄마다 두 장씩 찍은 것이고 오른쪽 아래에 그 장면 안의 시각이 있다.
찾을 것: 말과 그림이 어긋난 데, 무엇인지 못 알아볼 물건, 화면이 비었거나 가려진 데, 장면끼리 똑같아 보이는 데, 민망하거나 오해를 살 그림.
크게 거슬리는 것만 고른다. 취향은 적지 않는다. **제일 거슬리는 장면부터 많아야 셋.** 한 장면에 고칠 데가 여럿이면 fix 하나에 모아 적는다.
출력은 JSON 객체 하나만: {"scenes":[{"name":"장면이름","fix":"몇 초의 무엇을 어떻게"}],"thumb":{"scene":"장면이름","t":"L3+1.2","why":"썸네일로 제일 좋은 순간"}}
고칠 장면이 없으면 scenes는 빈 목록. thumb의 t는 'L줄번호+초' 또는 'X줄번호+초' 꼴이고, 글자 두 줄이 왼쪽 위에 크게 올라가니 왼쪽 위가 복잡하지 않은 순간으로 고른다."""

THUMBER = """썸네일을 정한다. 휴대폰에서 손톱만 하게 보인다. 장면의 한 순간을 찍고 왼쪽 위에 큰 글자(노랑)와 둘째 줄(흰색)을 얹는다.
JSON 객체 하나만 낸다: {"scene":"장면이름","t":"L3+1.2","cam":[카메라x,y,z,보는x,y,z,화각] 또는 null,"big":"2~9자","small":"2~14자"}
자막과 이름표, 왼쪽 위 숫자는 빠지고 찍힌다. cam은 처음에는 null(그 순간 카메라 그대로)로 둔다. 찍은 뒤에 그때 카메라 숫자를 알려 주니, 그걸 조금씩 바꿔서 주인공을 오른쪽에 크게 두고 글자와 안 겹치게 한다.
큰 글자는 짧을수록 크게 보인다. 두 글자에서 다섯 글자가 제일 좋다. 제목을 되풀이하지 말고 제목이 더 궁금해지는 말을 쓴다. 영상에 없는 것을 약속하지 않는다.
사진을 보여 주면 보고, 좋으면 OK 만 답하고, 아니면 고친 JSON을 다시 낸다."""


class Budget(RuntimeError):
    """편 한도를 넘었다."""


def page(url: str) -> str:
    """주소 견주기 — http/https, www/m, 뒤의 # 과 / 는 같은 페이지로 본다."""
    return re.sub(r"^https?://(?:www\.|m\.)?", "", str(url or "").split("#")[0]).rstrip("/").lower()


def opened_in(content) -> set[str]:
    out = set()
    for b in content or []:
        c = getattr(b, "content", None)
        if getattr(b, "type", "") == "web_fetch_tool_result" and getattr(c, "type", "") == "web_fetch_result":
            out.add(page(getattr(c, "url", "")))
    return out - {""}


class Bot:
    """토큰을 세면서 묻는다. 대화는 뒤에 붙이기만 한다(답은 받은 그대로 다시 넣는다). 배치로 물으면 토큰 값이 절반이다."""

    def __init__(self, client=None, cap: float = EP_USD, spent: float = 0., batch: bool | None = None, tick: float = 15.):
        if client is None:
            import anthropic
            client = anthropic.Anthropic(max_retries=4)
        self.client, self.cap, self.base = client, cap, spent
        self.batch = BATCH if batch is None else batch
        self.tick, self.t0 = tick, time.time()
        self.tok: dict[str, dict] = {}
        self.opened: set[str] = set()                 # 정말로 연 페이지(웹 페이지 열기 결과에서 센다. 모델이 하는 말은 안 믿는다)
        self.lock = threading.Lock()

    def _add(self, model: str, usage, half: bool) -> None:
        with self.lock:
            t = self.tok.setdefault(model + ("|batch" if half else ""),
                                    {"input": 0, "cache_write": 0, "cache_read": 0, "output": 0, "web_search": 0, "calls": 0})
            t["calls"] += 1
            for k, f in (("input", "input_tokens"), ("cache_write", "cache_creation_input_tokens"),
                         ("cache_read", "cache_read_input_tokens"), ("output", "output_tokens")):
                t[k] += getattr(usage, f, 0) or 0
            t["web_search"] += getattr(getattr(usage, "server_tool_use", None), "web_search_requests", 0) or 0

    def usd(self) -> float:
        s = self.base
        for m, t in self.tok.items():
            pi, po, pc = PRICE.get(m.split("|")[0], PRICE["claude-opus-5-6"])
            k, w = (.5, 2.) if m.endswith("|batch") else (1., 1.25)          # 배치는 절반 · 한 시간 캐시 쓰기는 두 배
            s += k * (t["input"] * pi + t["cache_write"] * pi * w + t["cache_read"] * pc + t["output"] * po) / 1e6 + t["web_search"] * SEARCH_USD
        return round(s, 3)

    def _batch(self, p: dict, label: str):
        """배치에 하나 넣고 기다린다. 못 받으면 None(그러면 바로 묻는다)."""
        b, t0 = None, time.time()
        try:
            b = self.client.messages.batches.create(requests=[{"custom_id": "q", "params": p}])
            asked = False
            while b.processing_status != "ended":
                if not asked and time.time() - t0 > BATCH_WAIT:
                    self.client.messages.batches.cancel(b.id)
                    asked = True
                if time.time() - t0 > BATCH_WAIT + 600:
                    break
                time.sleep(self.tick)
                b = self.client.messages.batches.retrieve(b.id)
            if b.processing_status == "ended":
                for x in self.client.messages.batches.results(b.id):
                    if x.result.type == "succeeded":
                        return x.result.message
                    e = getattr(getattr(x.result, "error", None), "error", None)
                    print(f"     {label}: 배치 {x.result.type} {str(getattr(e, 'message', ''))[:200]}", flush=True)
        except Exception as e:  # noqa: BLE001 — 배치가 안 되면 바로 묻는다. 진짜 문제(키 · 크레딧)는 거기서 드러난다
            print(f"     {label}: 배치로 못 물었다({type(e).__name__}: {str(e)[:200]})", flush=True)
        print(f"     {label}: 바로 묻는다({time.time() - t0:.0f}초 기다렸다)", flush=True)
        return None

    def ask(self, system: str, msgs: list[dict], label: str, model: str = "", web: tuple[int, int] | None = None,
            effort: str = "", max_tokens: int = 32000) -> str:
        """msgs 뒤에 답을 붙이고 글을 돌려준다."""
        model = model or MODEL
        for _ in range(9):
            if self.usd() >= self.cap:
                raise Budget(f"이 편에 {self.usd()}달러를 썼다(한도 {self.cap}). 여기서 멈춘다")
            half = self.batch and time.time() - self.t0 < HOURS * 3600
            cc = {"type": "ephemeral", "ttl": "1h"} if half else {"type": "ephemeral"}
            p = {"model": model, "max_tokens": max_tokens, "messages": list(msgs),
                 "system": [{"type": "text", "text": system, "cache_control": cc}],
                 "output_config": {"effort": effort or EFFORT}, "cache_control": cc}                # 뒤에 붙는 대화도 캐시
            if web:
                p["tools"] = [{"type": "web_search_20260209", "name": "web_search", "max_uses": web[0]},
                              {"type": "web_fetch_20260209", "name": "web_fetch", "max_uses": web[1], "max_content_tokens": 12000}]
            m = self._batch(p, label) if half else None
            if m is None:
                half = False
                live = {k: v for k, v in p.items() if k not in ("output_config", "cache_control", "system")}
                with self.client.messages.stream(system=[{"type": "text", "text": system, "cache_control": {"type": "ephemeral"}}],
                                                 extra_body={"output_config": p["output_config"], "cache_control": {"type": "ephemeral"}}, **live) as st:
                    m = st.get_final_message()
            self._add(model, m.usage, half)
            self.opened |= opened_in(m.content)
            msgs.append({"role": "assistant", "content": m.content})
            if m.stop_reason == "pause_turn":
                continue
            if m.stop_reason in ("refusal", "max_tokens"):
                raise RuntimeError(f"{label}: 답이 끝까지 안 왔다({m.stop_reason})")
            text = "".join(b.text for b in m.content if getattr(b, "type", "") == "text")
            print(f"   {label} · {self.usd():.2f}달러 · {(time.time() - self.t0) / 60:.0f}분", flush=True)
            return text
        raise RuntimeError(f"{label}: 검색이 너무 길어졌다")


# ── 읽고 쓰기 ───────────────────────────────────────────
def jload(p: str, default=None):
    try:
        with open(p, encoding="utf-8") as f:
            return json.load(f)
    except (OSError, ValueError):
        return default


def jsave(p: str, d) -> None:
    with open(p + ".tmp", "w", encoding="utf-8") as f:
        json.dump(d, f, ensure_ascii=False, indent=1)
    os.replace(p + ".tmp", p)


def parse(text: str) -> dict:
    a, b = text.find("{"), text.rfind("}")
    if a < 0 or b < a:
        raise ValueError("JSON 객체가 없다")
    d = json.loads(text[a:b + 1])
    if not isinstance(d, dict):
        raise ValueError("최상위가 객체가 아니다")
    return d


def code_of(text: str) -> str | None:
    m = re.findall(r"```(?:js|javascript)?\s*\n(.*?)```", text, re.S)
    return max(m, key=len).strip() + "\n" if m else None


_EDIT = re.compile(r"<<<<[ \t]*\n(.*?)\n====[ \t]*\n(.*?)\n?>>>>", re.S)


def patch(code: str, text: str) -> tuple[str, list[str]]:
    """<<<< 찾을 글 ==== 바꿀 글 >>>> 을 차례로 바꾼다 → (새 코드, 못 바꾼 까닭)."""
    errs = []
    for a, b in _EDIT.findall(text):
        n = code.count(a)
        if n != 1 or not a.strip():
            errs.append(f"찾을 글이 지금 코드에 {n}번 나온다(딱 한 번이어야 한다): {a.strip()[:120]!r}")
            continue
        code = code.replace(a, b)
    return code, errs


def user(text: str, images: list[str] = ()) -> dict:
    c = [{"type": "image", "source": {"type": "base64", "media_type": "image/png" if p.endswith(".png") else "image/jpeg",
                                      "data": base64.b64encode(open(p, "rb").read()).decode()}} for p in images]
    return {"role": "user", "content": c + [{"type": "text", "text": text}]}


def bullets(xs: list[str]) -> str:
    return "\n".join(f"- {x}" for x in xs) or "- 없음"


def ask_json(bot: Bot, system: str, msgs: list[dict], label: str, check, tries: int = 4, merge=None, d: dict | None = None, ok: bool = False, **kw) -> dict:
    """검사를 넘을 때까지 고쳐 받는다. merge 가 있으면 두 번째부터는 고칠 것만 받아 d 에 얹는다. ok 면 'OK' 도 답이다(빈 dict)."""
    errs: list[str] = []
    for n in range(1, tries + 1):
        text = bot.ask(system, msgs, f"{label} {n}", **kw)
        if ok and re.fullmatch(r"\W*OK\W*", text.strip()):
            return {}
        try:
            x = parse(text)
            d = merge(d, x) if merge and d else x
            errs = check(d)
        except (ValueError, KeyError, TypeError, AttributeError, IndexError) as e:
            errs = [f"출력을 읽을 수 없다: {str(e)[:200]}"]
        if not errs:
            return d
        print("     " + "\n     ".join(x[:200] for x in errs[:12]), flush=True)
        msgs.append(user("코드가 돌린 검사에서 걸렸다. " + ("앞에서 낸 고침은 이미 대본에 얹었다. 그 위에서 더 고칠 것만 JSON 으로 낸다(set · edits).\n" if merge and d else "고쳐서 JSON 전체를 다시 낸다.\n") + bullets(errs[:40])))
    raise RuntimeError(f"{label}: {tries}번 고쳐도 검사를 못 넘었다 — {errs[0]}")


# ── ① 주제 ──────────────────────────────────────────────
def past(state_dir: str | None) -> list[dict]:
    """지난 편(제목 · 주제 · 갈래 · 영상 번호). 레포에 미리 넣어 둔 편도 센다(on = 나갈 날)."""
    st = jload(os.path.join(state_dir or "", "state.json"), {}) or {}
    out = [dict(v, day=k) for k, v in sorted((st.get("done") or {}).items())]
    have = {x.get("slug") for x in out}
    sk = {x["slug"]: x for x in jload(os.path.join(S3, "stock.json"), []) if isinstance(x, dict)}
    for p in sorted(glob.glob(os.path.join(S3, "eps", "*", "episode.json"))):
        d = jload(p, {})
        if d.get("slug") not in have:
            out.append(dict({k: d.get(k) for k in ("slug", "title", "topic", "lane", "shape")}, on=sk.get(d.get("slug"), {}).get("on"), at=sk.get(d.get("slug"), {}).get("at")))
    return out


def near(eps: list[dict], day: dt.date) -> list[dict]:
    """꼴을 고를 때 볼 편 — 이미 낸 것과 다음 날까지 나갈 미리 만든 편을 나가는 차례대로."""
    lim = (day + dt.timedelta(days=1)).isoformat()
    return sorted((e for e in eps if e.get("day") or not e.get("on") or e["on"] <= lim), key=lambda e: str(e.get("day") or (f"{e['on']}-{(e.get('at') or '20:00').replace(':', '')}" if e.get("on") else day)))


def shaped(eps: list[dict], radar: str | None) -> list[dict]:
    """꼴 고르기에 쓸 기록 — [{shape, views(이틀)}]. 꼴이 안 적힌 첫 편은 '끝까지 해 보기'다."""
    from pulse import views_at
    reg = jload(os.path.join(radar or "", "registry.json"), {}) or {}
    rs = [(e, reg.get(str(e.get("video_id") or ""))) for e in eps]
    return [{"shape": e.get("shape") or "what_if", "views": views_at(r, 2.0) if r else None} for e, r in rs]


def results(eps: list[dict], radar: str | None) -> str:
    """지난 편 성적 — 레이더 registry.json 에서 이틀 · 이레 조회."""
    reg = jload(os.path.join(radar or "", "registry.json"), {}) or {}
    from pulse import latest, views_at
    rows = []
    for e in sorted(eps, key=lambda e: bool(e.get("day")))[-100:]:        # 미리 만든 편이 앞, 낸 편이 뒤
        r = reg.get(str(e.get("video_id") or ""))
        v = "아직 숫자 없음"
        if r:
            a, b = views_at(r, 2.0), views_at(r, 7.0)
            v = f"이틀 {a:,.0f}회 " if a is not None else ""
            v += f"이레 {b:,.0f}회 " if b is not None else ""
            v += f"지금 {latest(r):,}회"
        rows.append(f"- {e.get('day') or '미리 만들어 둔 편(곧 나감)'} [{e.get('lane')} · {SH.of(e)['name']}] {e.get('title')} / {e.get('topic')} / {v}")
    return "\n".join(rows) or "- 아직 없음(첫 편)"


def outside(radar: str | None, scout: str | None) -> str:
    out = ""
    p = os.path.join(radar or "", "report.md")
    if os.path.isfile(p):
        t = open(p, encoding="utf-8").read()
        out += "## 참고 채널에서 요즘 잘되는 것(숫자)\n" + t[:9000] + "\n"
    fs = sorted(glob.glob(os.path.join(scout or "", "20??-??-??.json")))
    s = jload(fs[-1], {}) if fs else {}
    hot = [f"- {h.get('topic')} / {h.get('why_now', '')}" for h in s.get("hot") or [] if h.get("market") == "kr"]
    if hot:
        out += f"\n## {s.get('date')} 웹 정찰에서 본 화제\n" + "\n".join(hot) + "\n"
    return out


def check_research(d: dict, used: list[dict], shape: str = "", day: dt.date | None = None) -> list[str]:
    errs = [f"{k} 가 비었다" for k in ("topic", "question", "payoff", "picture") if not str(d.get(k) or "").strip()]
    if d.get("lane") not in LANES:
        errs.append(f"lane 은 {list(LANES)} 가운데 하나")
    if d.get("shape") not in ([shape] if shape else SH.SHAPES):
        errs.append(f"shape 는 {shape or list(SH.SHAPES)}")
    least = 4 if d.get("shape") == "quiet" else 8
    fs = d.get("facts")
    if not isinstance(fs, list) or not least <= len(fs) <= 40 or not all(
            isinstance(f, dict) and str(f.get("fact") or "").strip() and re.match(r"https?://[^\s]+\.[^\s]+", str(f.get("url") or "")) for f in fs):
        return errs + [f"facts 는 {least}~40개, 저마다 fact 와 url(https://…)"]
    hosts = {re.sub(r"^www\.", "", re.match(r"https?://([^/]+)", f["url"]).group(1)) for f in fs}
    if len(hosts) < (2 if least < 8 else 3):
        errs.append(f"서로 다른 사이트 {2 if least < 8 else 3}곳 이상(지금 {len(hosts)}곳)")
    if str(d.get("topic")).strip() in {str(u.get("topic") or "").strip() for u in used}:
        errs.append("이미 쓴 주제다")
    if day and d.get("when") and not AL.fits(day, d["when"]):
        errs.append(f"when 은 나가는 날({day:%m-%d}) 앞뒤 사흘 안의 MM-DD. 날짜에 얽힌 일이 아니면 빈칸으로 둔다")
    if day and d.get("lane") == "day" and not AL.names(day) and [e.get("lane") for e in near(used, day)][-1:] == ["day"]:
        errs.append("바로 앞 편도 이맘때 이야기(day)였다. 다른 갈래로 고른다")
    return errs


def research(bot: Bot, ep: str, day: dt.date, state: str | None, radar: str | None, scout: str | None, topic: str, shape: str = "") -> dict:
    p = os.path.join(ep, "research.json")
    if os.path.exists(p):
        return jload(p)
    used = past(state)
    msg = [f"# 오늘 {dt.datetime.now(KST):%Y-%m-%d} · 영상이 나가는 날 {day}", f"## 나가는 날 달력\n{AL.note(day)}", "## 지난 편과 성적", results(used, radar), outside(radar, scout)]
    if shape and shape not in SH.SHAPES:
        raise SystemExit(f"꼴 이름은 {list(SH.SHAPES)} 가운데 하나")
    if topic:
        msg.append(f"## 채널 주인이 정한 주제(꼭 이걸로 한다)\n{topic}")
    if topic and not shape:                              # 주제가 먼저 정해졌으면 꼴은 어울리는 것으로
        msg.append("## 꼴은 이 가운데 이 주제에 제일 어울리는 것으로 하나 고른다\n" + "\n\n".join(SH.brief(k) for k in SH.SHAPES))
    else:
        shape = shape or SH.pick(shaped(near(used, day), radar))
        msg.append("## " + SH.brief(shape))
    left = [2]                                           # 원문을 거의 안 열었으면 두 번까지 돌려보낸다(페이지 열기가 통째로 막힌 날은 넘어간다)

    def chk(x: dict) -> list[str]:
        errs = check_research(x, used, shape, None if topic else day)
        n = sum(page(f["url"]) in bot.opened for f in x["facts"]) if not errs else 0
        if not errs and n < min(5, len(x["facts"]) // 2) and left[0] > 0:
            left[0] -= 1
            return [f"정말로 페이지를 열어서 본 사실이 {n}개뿐이다. 뼈대가 되는 숫자와 날짜가 있는 페이지를 열어 확인하고, 안 열리면 다른 자료로 바꾼다"]
        return errs
    d = ask_json(bot, RESEARCHER, [user("\n".join(msg))], "주제 찾기", chk, model=SCENE_MODEL, web=(10, 10))
    for f in d["facts"]:
        f["opened"] = page(f["url"]) in bot.opened
    jsave(p, d)
    print(f"   꼴: {SH.of(d)['name']} · 주제: [{d['lane']}] {d['topic']} · 사실 {len(d['facts'])}개(원문 본 것 {sum(f['opened'] for f in d['facts'])}개)", flush=True)
    return d


# ── ② 대본 ③ 사실 확인 ──────────────────────────────────
def sample() -> str:
    """잘됐다고 한 첫 편 대본 — 말투와 길이의 본보기."""
    d = jload(os.path.join(S3, "eps", "lotto14", "episode.json"))
    return json.dumps({k: d[k] for k in ("title", "about", "thumb", "scenes")}, ensure_ascii=False)


def check_draft(d: dict, used: list[dict], shape: str = "what_if") -> list[str]:
    d["shape"] = shape
    errs = B.check_script(d)
    if not isinstance(d.get("scenes"), list):
        return errs
    errs += [f"{s.get('name')}: idea 를 더 구체적으로(지금 {len(str(s.get('idea') or ''))}자)" for s in d["scenes"] if len(str(s.get("idea") or "")) < 80]
    if d.get("slug") in {u.get("slug") for u in used}:
        errs.append("slug 가 지난 편과 같다. 다른 이름으로")
    if d.get("lane") not in LANES:
        errs.append(f"lane 은 {list(LANES)} 가운데 하나")
    for k in ("title", "about"):
        t = str(d.get(k) or "")
        if any(c in t for c in "<>") or any(w in t for w in B.APOLOGY + B.AI_TALK + B.YOUTH):
            errs.append(f"{k}: 쓰지 않는 말이 있다")
    for at, t in [("title", d.get("title"))] + [(f"{s.get('name')}[{i}]", f"{ln.get('say')} {ln.get('show')}") for s in d["scenes"] for i, ln in enumerate(s.get("lines") or [])]:
        if TODAY.search(re.sub(r"</?b>", "", str(t or ""))):
            errs.append(f"{at}: '오늘'이 그날이라고 하지 않는다(며칠 뒤에 보시는 분도 많다). 날짜로 말하거나 '이맘때'라고 한다")
    if any("댓글에 살짝" in B.plain(f"{ln.get('say')} {ln.get('show')}") for s in d["scenes"] for ln in s.get("lines") or []):
        errs.append("'댓글에 살짝 적어 주세요'는 서른 편 넘게 똑같이 썼다. 댓글 청하는 말을 다르게 한다")
    return errs


def merge_script(d: dict, x: dict) -> dict:
    """고칠 것(set · edits)을 대본에 얹는다. 줄 번호는 고치기 전 것이다. 전체를 다시 냈으면 그걸 쓴다."""
    if isinstance(x.get("scenes"), list):
        return x
    d = json.loads(json.dumps(d, ensure_ascii=False))
    for k, v in (x.get("set") or {}).items():
        if k in ("title", "about", "tags", "thumb", "slug", "topic", "lane", "sources"):
            d[k] = v
    by = {s["name"]: s for s in d["scenes"]}
    drop, add = {n: set() for n in by}, {n: {} for n in by}
    for e in x.get("edits") or []:
        m = re.fullmatch(r"([a-z][a-z0-9_]*)(?:\[(\d+)\])?", str(e.get("at") or e.get("after") or "").strip())
        if not m or m.group(1) not in by:
            raise ValueError(f"at 을 읽을 수 없다: {e.get('at') or e.get('after')}")
        s, i = by[m.group(1)], m.group(2)
        if i is None:
            s.update({k: e[k] for k in ("idea", "chapter") if k in e})
            continue
        i = int(i)
        if i >= len(s["lines"]):
            raise ValueError(f"{m.group(0)}: 그런 줄이 없다")
        part = {k: e[k] for k in ("say", "show", "gap", "who") if k in e}
        if e.get("after"):
            add[s["name"]].setdefault(i, []).append(dict({"gap": .45}, **part))
        elif e.get("drop"):
            drop[s["name"]].add(i)
        else:
            s["lines"][i].update(part)
    for n, s in by.items():
        s["lines"] = [y for i, ln in enumerate(s["lines"]) for y in ([] if i in drop[n] else [ln]) + add[n].get(i, [])]
    return d


def script_text(d: dict) -> str:
    who = {2: "(둘째 사람) "}
    return f"제목: {d['title']}\n" + "\n".join(f"{s['name']}[{i}] {who.get(ln.get('who'), '')}{ln['say']}" for s in d["scenes"] for i, ln in enumerate(s["lines"]))


def check_checker(d: dict) -> list[str]:
    ps = d.get("problems")
    if not isinstance(ps, list) or not all(isinstance(p, dict) and p.get("level") in ("wrong", "fix") and p.get("why") for p in ps):
        return ["problems 는 line · level(wrong|fix) · why · fix 가 있는 목록"]
    return []


def sources_of(d: dict, r: dict, opened: set[str]) -> list[dict]:
    """설명란에 적을 자료 — 누군가 정말로 연 페이지만. 그런 게 둘도 안 되면 대본에 적힌 그대로 둔다."""
    ok = opened | {page(f["url"]) for f in r["facts"] if f.get("opened")}
    keep = [s for s in d["sources"] if page(s["url"]) in ok]
    return keep if len(keep) >= 2 else d["sources"]


def numbers(d: dict) -> dict:
    """자막에 적힌 숫자 — 말투를 고치다 사실이 바뀌지 않았는지 견준다."""
    c: dict = {}
    for s in d["scenes"]:
        for ln in s["lines"]:
            for x in re.findall(r"[0-9][0-9.,]*", B.plain(str(ln.get("show") or ""))):
                c[x.strip(".,")] = c.get(x.strip(".,"), 0) + 1
    return c


def check_ear(new: dict, old: dict, used: list[dict], shape: str) -> list[str]:
    errs = check_draft(new, used, shape)
    a, b = numbers(old), numbers(new)
    if set(b) - set(a):
        errs.append(f"없던 숫자가 생겼다: {sorted(set(b) - set(a))}. 말투만 고친다")
    n, m = (sum(len(s["lines"]) for s in x["scenes"]) for x in (old, new))
    if m < n * .85:
        errs.append(f"줄을 너무 많이 뺐다({n}줄에서 {m}줄). 꼭 뺄 것만 뺀다")
    return errs


def ear(bot: Bot, d: dict, used: list[dict], shape: str, log: str) -> dict:
    """소리 내어 읽기 — 대본을 쓰지 않은 귀가 어색한 줄만 고친다(12/29 사용자 "어색한 부분은 좀 어떻게 못잡니").
    끝내 못 고치면 고치기 전 대본으로 간다(말투 때문에 편을 버리지는 않는다)."""
    show = "\n".join(f"{s['name']}[{i}] {'(둘째 사람) ' if ln.get('who') == 2 else ''}{ln['say']}  [자막: {ln['show']}]" for s in d["scenes"] for i, ln in enumerate(s["lines"]))
    try:
        new = ask_json(bot, EAR, [user(f"제목: {d['title']}\n설명: {d['about']}\n\n{show}")], "소리 내어 읽기",
                       lambda x: check_ear(x, d, used, shape), tries=3, merge=merge_script, d=d)
    except Budget:
        raise
    except (RuntimeError, ValueError) as e:
        print(f"   소리 내어 읽기: 못 고치고 넘어간다 — {str(e)[:160]}", flush=True)
        return d
    a, b = script_text(d).splitlines(), script_text(new).splitlines()
    jsave(log, {"before": [x for x in a if x not in b], "after": [x for x in b if x not in a]})
    print(f"   소리 내어 읽기: {len([x for x in a if x not in b])}줄 고침", flush=True)
    return new


def script(bot: Bot, ep: str, r: dict, day: dt.date, state: str | None) -> dict:
    """대본을 쓰고 다른 대화에서 사실을 확인한다. 틀린 줄이 남으면 버린다."""
    p, pc = os.path.join(ep, "episode.json"), os.path.join(ep, "checked.json")
    if os.path.exists(p) and os.path.exists(pc):
        return jload(p)
    used = past(state)
    shape = r["shape"]
    msgs = [user(f"# 본보기(1편 대본. 말투와 숨 쉬는 간격을 본다. 내용과 짜임은 따라 하지 않는다. chapter 와 idea 가 빠져 있으니 출력에서는 채운다)\n{sample()}\n\n"
                 f"# 지난 편 제목\n" + bullets([str(u.get("title")) for u in used][-12:]) +
                 f"\n\n# {SH.brief(shape)}\n\n# 이번 편(나가는 날 {day})\n{json.dumps(r, ensure_ascii=False, indent=1)}")]
    d = ask_json(bot, WRITER, msgs, "대본", lambda x: check_draft(x, used, shape), tries=5, merge=merge_script)
    d = ear(bot, d, used, shape, os.path.join(ep, "ear.json"))      # 사실 확인보다 먼저 — 고친 말도 확인을 거친다
    log, seen = [], set()
    for n in range(1, 4):
        text = script_text(d)
        new = [x for x in text.splitlines() if re.sub(r"^\S+\[\d+\] ", "", x) not in seen]
        seen |= {re.sub(r"^\S+\[\d+\] ", "", x) for x in text.splitlines()}
        only = "" if n == 1 else "\n\n# 이번에는 새로 고친 이 줄들만 확인한다(나머지는 앞에서 확인했다)\n" + "\n".join(new)
        q = [user(f"# 오늘 {dt.datetime.now(KST):%Y-%m-%d} · 나가는 날 {day}\n# 모아 둔 사실과 주소\n"
                  + "\n".join(f"- ({'원문 봄' if f.get('opened') else '요약만 봄'}) {f['fact']} {f['url']}" for f in r["facts"]) + f"\n조심할 것: {r.get('careful', '')}\n\n# 대본\n" + text + only)]
        c = ask_json(bot, CHECKER, q, f"사실 확인 {n}회", check_checker, tries=2, web=(8, 12) if n == 1 else (4, 5))
        log.append(c)
        jsave(os.path.join(ep, "check_log.json"), log)
        ps = c["problems"]
        for x in ps:
            print(f"     [{x['level']}] {x.get('line')}: {str(x['why'])[:160]}", flush=True)
        if not ps or (n > 1 and not any(x["level"] == "wrong" for x in ps)):
            d["sources"] = sources_of(d, r, bot.opened)
            jsave(p, d)
            jsave(pc, {"rounds": n, "left": ps, "checked": c.get("checked")})
            return d
        if n == 3:
            break
        msgs.append(user("사실을 확인한 사람이 고칠 줄을 보냈다. 고칠 것만 JSON 으로 낸다(set · edits). 줄 번호는 아래 지금 대본의 것이다.\n" + text + "\n\n"
                         + bullets([f"[{x['level']}] {x.get('line')}: {x['why']} / {x.get('fix', '')} {x.get('url', '')}" for x in ps])))
        d = ask_json(bot, WRITER, msgs, f"대본 고치기 {n}", lambda x: check_draft(x, used, shape), tries=4, merge=merge_script, d=d)
    raise RuntimeError("사실 확인에서 틀린 줄이 끝까지 남았다 — 이 편은 버린다")


# ── ④ 장면 ──────────────────────────────────────────────
def scener_system() -> str:
    def rd(*a):
        return open(os.path.join(S3, *a), encoding="utf-8").read()
    ex = [("무대와 준비된 물건을 쓴 장면", ("kit", "example_stage.js")), ("밤거리를 달리는 택시", ("eps", "lotto14", "s_taxi.js"))]
    return SCENER + "\n\n" + rd("SCENE_GUIDE.md") + "".join(f"\n\n# 잘된 장면: {t}\n```js\n{rd(*q)}```" for t, q in ex) + "\n"


def scene_brief(d: dict, tm: list[dict], k: int) -> str:
    e, s = tm[k], d["scenes"][k]
    where = "첫 장면이다. 페이드 없이 바로 시작한다" if k == 0 else "마지막 장면이다. 끝 1.6초 동안 어두워진다" if k == len(tm) - 1 else "가운데 장면이다"
    sh = SH.of(d)
    who = {2: "(둘째 사람) "}
    return (f"# 영상: {d['title']}\n꼴: {sh['name']} · 화면 느낌 {sh['look']}\n{sh['show']}\n" + "\n".join(f"- {x['name']}: {x.get('idea', '')}" for x in d["scenes"])
            + f"\n\n# 만들 장면: {s['name']} ({where}) · 길이 {e['dur']:.2f}초\n{s.get('idea', '')}\n\n줄(시작~끝 초):\n"
            + "\n".join(f"{i}: {ln['s']:.2f}~{ln['e']:.2f} {who.get(s['lines'][i].get('who'), '')}{s['lines'][i]['say']}  [화면 글자: {B.plain(ln['c'])}]" for i, ln in enumerate(e["L"])))


def shoot(ep: str, work: str, e: dict, code: str) -> tuple[list[str], list[str], list[str]]:
    """코드를 저장하고 검사하고 찍는다 → (기계가 찾은 문제, 사진 판들, 찍은 사진들)."""
    n = e["n"]
    with open(os.path.join(ep, f"s_{n}.js"), "w", encoding="utf-8") as f:
        f.write(code)
    errs = B.check_js(n, code)
    if errs:
        return errs, [], []
    r = B.stills(ep, work, e, os.path.join(work, "st", n))
    errs = r["problems"]
    if not any(x.startswith("오류") for x in errs):
        import sound
        rc, log = B.node(["--ep", ep, "--work", work, "--mode", "cues", "--only", n, "--out", os.path.join(work, f"cues_{n}.json")], 300)
        c = (jload(os.path.join(work, f"cues_{n}.json"), {}) or {}).get(n)
        errs = errs + (sound.cue_problems(n, c, e["dur"]) if not rc else ["소리(cues)를 못 읽었다: " + log[-200:]])
    return errs, B.sheet(r["files"], os.path.join(work, f"sheet_{n}")) if r["files"] else [], r["files"]


def scene(bot: Bot, ep: str, work: str, d: dict, tm: list[dict], k: int, system: str, rounds: int = 4, more: str = "") -> list[dict]:
    """장면 하나를 쓰고, 찍어 보고, 고친다. 기계 검사를 못 넘으면 멈춘다."""
    e = tm[k]
    p = os.path.join(ep, f"s_{e['n']}.js")
    msgs, cur = [user(scene_brief(d, tm, k) + "\n\n이 장면의 코드를 낸다.")], ""
    if more:                                            # 다시 고치기 — 지금 코드를 보여 주고 시작한다
        cur = open(p, encoding="utf-8").read()
        msgs[0]["content"][0]["text"] += f"\n\n지금 코드는 이렇다.\n```js\n{cur}```\n고칠 것: {more}"
    good, errs = None, ["아직 없다"]
    for n in range(1, rounds + 1):
        text = bot.ask(system, msgs, f"장면 {e['n']} {n}", model=SCENE_MODEL)
        code, bad = code_of(text), []
        if code is None and _EDIT.search(text) and cur:
            code, bad = patch(cur, text)
        if code is None:
            if good is not None and re.fullmatch(r"\W*OK\W*", text.strip()):
                break
            msgs.append(user("코드 전체는 ```js 와 ``` 사이에, 고칠 데만이면 <<<< ==== >>>> 꼴로 낸다."))
            continue
        cur = code
        errs, sheets, _ = shoot(ep, work, e, code)
        errs = bad + errs
        for x in errs:
            print(f"     {e['n']}: {x[:200]}", flush=True)
        if not errs:
            good = code
        msgs.append(user(LOOK.format(problems=bullets(errs), more="" if n < rounds - 1 else "이번이 마지막이니 꼭 필요한 것만 고친다."), sheets[:4]))
    if good is None:
        raise RuntimeError(f"장면 {e['n']}: {rounds}번 고쳐도 기계 검사를 못 넘었다 — {errs[0][:200]}")
    if errs:                                            # 마지막 고침이 망가졌으면 마지막으로 괜찮았던 것으로
        shoot(ep, work, e, good)
    return msgs


def scenes(bot: Bot, ep: str, work: str, d: dict, tm: list[dict]) -> None:
    done_p = os.path.join(ep, "scenes_done.json")
    done = set(jload(done_p, []) or [])
    system, lock = scener_system(), threading.Lock()
    todo = [k for k in range(len(tm)) if tm[k]["n"] not in done]

    def one(k: int) -> None:
        scene(bot, ep, work, d, tm, k, system)
        with lock:
            done.add(tm[k]["n"])
            jsave(done_p, sorted(done))
    if todo:                                            # 첫 장면으로 캐시를 데운 뒤 셋씩(배치는 기다리는 시간이 대부분이다)
        one(todo[0])
        with cf.ThreadPoolExecutor(3) as ex:
            list(ex.map(one, todo[1:]))


# ── ⑤ 한 번에 보기 · 썸네일 ─────────────────────────────
def check_thumb(th: dict, tm: list[dict]) -> list[str]:
    errs = []
    if th.get("scene") not in [e["n"] for e in tm]:
        return [f"scene 은 {[e['n'] for e in tm]} 가운데 하나"]
    try:
        B.at(str(th.get("t")), next(e for e in tm if e["n"] == th["scene"]))
    except (ValueError, IndexError):
        errs.append("t 는 'L3+1.2' 꼴이고 줄 번호가 있어야 한다")
    c = th.get("cam")
    if c is not None and not (isinstance(c, list) and len(c) == 7 and all(isinstance(x, (int, float)) for x in c)):
        errs.append("cam 은 숫자 7개이거나 null")
    for k, n in (("big", 9), ("small", 14)):
        t = str(th.get(k) or "")
        if not 2 <= len(t) <= n or any(w in t for w in B.APOLOGY + B.AI_TALK + B.YOUTH) or any(c in t for c in B.MARKS + "<>"):
            errs.append(f"{k} 는 2~{n}자, 쓰지 않는 말과 기호는 뺀다")
    return errs


def finish(bot: Bot, ep: str, work: str, d: dict, tm: list[dict]) -> dict:
    p = os.path.join(ep, "episode.json")
    if os.path.exists(os.path.join(ep, "finished.json")):
        return d
    sheets = [s for e in tm for s in sorted(glob.glob(os.path.join(work, f"sheet_{e['n']}_*.jpg")))]
    if len({os.path.basename(s).rsplit("_", 1)[0] for s in sheets}) < len(tm):        # 이어 가는 실행이면 사진이 없다
        sheets = []
        for e in tm:
            sheets += B.sheet(B.stills(ep, work, e, os.path.join(work, "st", e["n"]))["files"], os.path.join(work, f"sheet_{e['n']}"))
    names = [e["n"] for e in tm]
    order = "사진 순서: " + ", ".join(os.path.basename(s)[6:-4] for s in sheets)

    def chk(x: dict) -> list[str]:
        ss = x.get("scenes")
        if not isinstance(ss, list) or not all(isinstance(s, dict) and s.get("name") in names and s.get("fix") for s in ss):
            return [f"scenes 는 name({names}) · fix 가 있는 목록"]
        return []
    v = ask_json(bot, REVIEWER, [user(order + "\n\n" + script_text(d), sheets)], "마지막 눈", chk, tries=2, model=SCENE_MODEL)
    jsave(os.path.join(ep, "review.json"), v)
    system, redone = scener_system() if v["scenes"] else "", []
    for s in v["scenes"][:REDO]:
        k = names.index(s["name"])
        keep = open(os.path.join(ep, f"s_{s['name']}.js"), encoding="utf-8").read()
        print(f"   다시 고침 {s['name']}: {s['fix'][:160]}", flush=True)
        try:
            scene(bot, ep, work, d, tm, k, system, rounds=2, more=s["fix"])
            redone.append(s)
        except (RuntimeError, ValueError) as e:          # 고치다 나빠지면 원래 것으로(이미 검사를 넘은 코드다)
            if isinstance(e, Budget):
                raise
            print(f"     되돌림: {e}", flush=True)
            shoot(ep, work, tm[k], keep)
    pick = (v.get("thumb") or {}).get("scene")
    some = [q for n in dict.fromkeys([pick if pick in names else names[0], names[0]]) for q in sorted(glob.glob(os.path.join(work, f"sheet_{n}_*.jpg")))]
    msgs = [user(f"꼴: {SH.of(d)['name']}\n줄과 시각:\n" + "\n".join(f"{e['n']} L{i} {ln['s']:.1f}~{ln['e']:.1f}초 {B.plain(ln['c'])}" for e in tm for i, ln in enumerate(e["L"]))
                 + f"\n\n제목: {d['title']}\n처음 생각한 글자: {json.dumps(d['thumb'], ensure_ascii=False)}\n눈여겨본 순간: {json.dumps(v.get('thumb'), ensure_ascii=False)}\n"
                 + "사진 순서: " + ", ".join(os.path.basename(q)[6:-4] for q in some), some)]
    png, camp = os.path.join(work, "thumb.jpg"), os.path.join(work, "thumb_cam.json")
    th = ask_json(bot, THUMBER, msgs, "썸네일", lambda x: check_thumb(x, tm), tries=3, model=SCENE_MODEL)
    good = None
    for n in range(1, 4):                                # 찍은 것을 꼭 보고 넘어간다
        d["thumb"] = {k: th.get(k) for k in ("scene", "t", "cam", "big", "small")}
        jsave(p, d)
        errs = B.thumb(ep, work, tm, png)
        good = good if errs else dict(d["thumb"])
        if n == 3:
            break
        msgs.append(user("찍다가 오류가 났다. 고친 JSON 을 낸다.\n" + bullets(errs)) if errs else
                    user(f"이렇게 나왔다. 지금 카메라는 {json.dumps(jload(camp))} (카메라 x,y,z, 보는 곳 x,y,z, 화각)이다. "
                         "글자가 주인공을 가리지 않나? 손톱만 하게 줄여도 주인공이 보이고 궁금한가? 좋으면 OK, 아니면 고친 JSON.", [png]))
        x = ask_json(bot, THUMBER, msgs, f"썸네일 보기 {n}", lambda x: check_thumb(x, tm), tries=3, ok=not errs, model=SCENE_MODEL)
        if not x:
            break
        th = x
    if errs and good:                                    # 마지막 고침이 안 찍히면 마지막으로 잘 찍힌 것으로
        d["thumb"] = good
        jsave(p, d)
        B.thumb(ep, work, tm, png)
    errs = B.check(ep)
    if errs or not os.path.exists(png):
        raise RuntimeError("마지막 검사에서 걸렸다: " + (errs or ["썸네일 없음"])[0])
    jsave(os.path.join(ep, "finished.json"), {"at": f"{dt.datetime.now(KST):%Y-%m-%d %H:%M}", "redone": redone, "left": v["scenes"][REDO:]})
    return d


def write(ep: str, work: str, day: dt.date, state: str | None = None, topic: str = "", radar: str | None = None,
          scout: str | None = None, client=None, shape: str = "") -> dict:
    os.makedirs(ep, exist_ok=True)
    os.makedirs(work, exist_ok=True)
    api_p = os.path.join(ep, "api.json")
    old = jload(api_p, {}) or {}
    if old.get("drop") or len(old.get("runs") or []) > TRIES:      # 버리기로 한 편 · 여러 번 막힌 편은 처음부터
        shutil.rmtree(ep)
        os.makedirs(ep)
        old = {}
    when = (jload(os.path.join(ep, "research.json"), {}) or {}).get("when")
    if when and not topic and not AL.fits(day, when):               # 쓰던 편이 늦어져서 그 날짜가 지나갔다
        print(f"   쓰던 편은 {when} 얘기라 {day} 에는 안 맞는다. 처음부터 다시 쓴다", flush=True)
        shutil.rmtree(ep)
        os.makedirs(ep)
        old = {}
    bot = Bot(client, spent=float(old.get("usd") or 0))
    err, drop = None, True                                         # 대본까지는 틀리면 버린다. 장면부터는 이어서 쓴다
    try:
        r = research(bot, ep, day, state, radar, scout, topic, shape)
        d = script(bot, ep, r, day, state)
        tm = B.prepare(ep, work)
        mins = (tm[-1]["off"] + tm[-1]["dur"]) / 60
        print(f"   대본 '{d['title']}' · {SH.of(d)['name']} · 장면 {len(tm)} · {mins:.1f}분", flush=True)
        a, b = B.span(d, "minutes")
        if not a <= mins <= b:
            raise RuntimeError(f"길이 {mins:.1f}분 — {a:.1f}~{b:.1f}분")
        drop = False
        scenes(bot, ep, work, d, tm)
        finish(bot, ep, work, d, tm)
    except Exception as e:  # noqa: BLE001 — 쓴 돈과 멈춘 까닭은 꼭 남긴다
        err = f"{type(e).__name__}: {str(e)[:500]}"
        drop = drop or isinstance(e, Budget)
        raise
    finally:
        runs = (old.get("runs") or []) + [{"at": f"{dt.datetime.now(KST):%Y-%m-%d %H:%M}", "tokens": bot.tok, "usd": round(bot.usd() - bot.base, 3), "error": err}]
        jsave(api_p, {"model": MODEL, "scene_model": SCENE_MODEL, "effort": EFFORT, "usd": bot.usd(), "drop": bool(err and drop), "runs": runs})
    return jload(api_p)


def main() -> int:
    ap = argparse.ArgumentParser(description="3D 이야기 롱폼을 스스로 쓰는 봇")
    ap.add_argument("cmd", choices=["write"])
    ap.add_argument("--out", required=True)
    ap.add_argument("--work", required=True)
    ap.add_argument("--day", default=None, help="나가는 날(YYYY-MM-DD)")
    ap.add_argument("--state", default=None)
    ap.add_argument("--topic", default=os.environ.get("STORY_TOPIC", ""))
    ap.add_argument("--shape", default=os.environ.get("STORY_SHAPE", ""), help="꼴을 정해 준다(shapes.py 의 이름). 비우면 알아서 돌린다")
    ap.add_argument("--radar", default=None)
    ap.add_argument("--scout", default=None)
    ap.add_argument("--fresh", action="store_true", help="쓰던 것을 버리고 처음부터")
    a = ap.parse_args()
    if a.fresh:
        shutil.rmtree(a.out, ignore_errors=True)
    day = dt.date.fromisoformat(a.day) if a.day else dt.datetime.now(KST).date() + dt.timedelta(days=2)
    try:
        info = write(os.path.abspath(a.out), os.path.abspath(a.work), day, a.state, a.topic.strip()[:300], a.radar, a.scout,
                     shape=a.shape.strip())
    except Exception as e:  # noqa: BLE001
        print(f"::error title=3D 이야기::{type(e).__name__}: {str(e)[:400]}")
        return 1
    print(f"🧊 다 썼다 · {info['usd']}달러")
    return 0


if __name__ == "__main__":
    sys.exit(main())
