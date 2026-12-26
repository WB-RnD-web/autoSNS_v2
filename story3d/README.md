# story3d: 3D로 눈앞에서 보여 주는 이야기 롱폼 (2026-12-26~)

사용자가 보내 준 쇼츠 4편(바닷물 빼기, 메트로놈, 단위 바꾸기, 주가 자전거)의 느낌을 몇 분짜리 긴 영상으로 옮긴 것.
"오 느낌난다잉?? 이 느낌으로 가자" → "한달 기준 최대가 가능하게해서 만들어봐" → "다양한 형태를 구상하고 로테이션을 돌아도 좋고"(12/26).
배경과 공부한 내용은 `docs/handoff/knowledge/07` 21~22절.

## 어떻게 돌아가나
`.github/workflows/wb-story.yml` 하나가 다 한다. 집 장비(Spark)는 안 쓴다.
1. `run.py plan`: 비어 있는 다음 칸(20:00, 12:50, 17:30)을 고르고, 오늘까지 쓸 돈이 남았는지 본다. `stock.json`에 준비된 편이 있으면 그것부터 낸다.
2. `tools/story_api.py`: 꼴 고르기 → 주제 찾기 → 대본 → 사실 확인 → 장면 코드 → 찍어 보고 고치기 → 마지막 눈 → 썸네일. 중간에 끊겨도 다음에 이어서 쓴다.
3. `build.py all`: 목소리, 장면 찍기, 효과음과 음악, 1080p 영상, 썸네일.
4. `run.py upload`: 예약 공개로 올린다. 유튜브 토큰은 봇이 쓴 장면을 찍는 잡에는 없다.
5. 한 편이 끝나면 다음 칸을 이어서 만든다(GitHub 예약이 하루 두 번쯤만 와서 이렇게 한다).

기록은 `data/story3d` 브랜치에 남는다. `state.json`(낸 편, 달마다 쓴 달러, 칸마다 시도), `eps/`(봇이 쓴 편), `draft/`(쓰던 편).

## 폴더
- `shapes.py` 이야기 꼴 열 가지. 전개, 화면 느낌, 목소리, 음악, 길이가 다르다. 다섯 편 이어서 같은 꼴이 없고, 성적이 쌓이면 잘된 꼴을 더 자주 고른다
- `kit/` 화면 부품. `lib.js`(하늘, 빛, 물, 집, 차, 글씨), `world.js`(무대와 소품), `fx.js`(영사기 느낌, 문제판, 남은 시간 막대), `city.js`, `ep.html`(화면 틀과 자막), `shot.js`(찍는 도구), `example_stage.js`(본보기 장면)
- `SCENE_GUIDE.md` 봇이 읽는 장면 쓰는 법
- `sound.py` 효과음 만들기와 섞기. 곡은 잠근 `pipeline/assets/bgm/*.enc`를 풀어서 쓰고, 못 풀면 짐노페디
- `eps/` 레포에 있는 편, `stock.json` 먼저 낼 편 순서, `spare/` 첫 편에서 빠진 장면(다음 재료)

## 편 하나의 생김새
`episode.json`(제목, 꼴, 장면마다 줄: `say` 읽는 말, `show` 화면 글자, `gap` 쉬는 초, 둘이 말하면 `who`)과 `s_<장면>.js`(그 장면을 그리는 코드).
`window.draw(초)`를 부르면 그 순간이 그려진다. 언제 뽑아도 똑같다.

## 손으로 해 보기
```bash
python story3d/build.py check story3d/eps/lotto14        # 대본과 장면 검사
python story3d/build.py stills story3d/eps/lotto14 --work <작업 폴더> --scene open   # 한 장면만 몇 장 찍어 보기
python story3d/build.py all story3d/eps/lotto14 --work <작업 폴더> --out 편.mp4     # 영상까지(720p는 --pr 1)
python tools/test_story3d.py                             # 꼴, 칸과 돈, 검사, 봇(가짜 API)
```
처음 한 번: `npm i three@0.170`(위치는 `STORY_NODE_MODULES`), `pip install -r story3d/requirements.txt`, 목소리 모델은 Hugging Face `Supertone/supertonic-3`(위치는 `STORY_VOICE_DIR`).

## 지킬 것
- 사실만 쓴다. 찾아본 곳이 있는 숫자만 쓰고, 계산한 값은 계산해서 맞춘다.
- "실제 이야기예요", "거짓말은 없어요" 같은 해명과 "운전 중엔 듣기만 하세요" 같은 당부는 하지 않는다(12/26 사용자). 검사가 막는다.
- 정치나 정세도 다루지만 편은 들지 않는다. 보통 사람 이름은 밝히지 않고, 사람 얼굴은 그리지 않는다.
- 목소리는 받아쓰기로 확인한다. 세션은 소리를 못 듣는다.
