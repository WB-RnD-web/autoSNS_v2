# story3d — 3D로 눈앞에서 보여 주는 이야기 롱폼 (2026-12-26~)

사용자가 보내 준 쇼츠 4편(바닷물 빼기, 메트로놈, 단위 바꾸기, 주가 자전거)의 느낌을 롱폼으로 옮긴 것.
"오 느낌난다잉?? 이 느낌으로 가자"(12/26). 배경과 공부한 내용은 `docs/handoff/knowledge/07` 21절.

**아직 업로드 자동화에는 붙이지 않았다.** 사람이 돌려서 mp4를 만들고 사용자가 먼저 본다.

## 폴더
- `lib.js` 하늘, 빛, 물, 집, 차, 나무, 돈, 글씨 같은 공통 부품
- `ep.html` 한 장면을 띄우는 화면. `window.draw(초)`를 부르면 그 순간이 그려진다(언제 뽑아도 똑같다)
- `ep1_lotto14/` 첫 편. `script.py`(대본), `s_*.js`(장면), `city.js`(여는 장면과 닫는 장면이 같이 씀)
  - `s_lake.js`(28년 전 약속 지킨 친구)와 `s_street.js`(네덜란드 옆집)는 첫 편에서 빠졌다. 다음 편 재료

## 만드는 순서
한 폴더에 `lib.js`, `ep.html`, 도구, 편 폴더의 파일, `pipeline/motion/assets/fonts/Pretendard-*.woff2`를 모아 놓고 돌린다.
1. `npm i three@0.170` , `pip install supertonic soundfile numpy scipy` , 목소리 모델은 Hugging Face `Supertone/supertonic-3`를 `../voice`에
2. `python tts.py 0 1` 줄마다 F2 목소리(집 장비 없이 CPU로 된다. 50줄에 1분 안쪽)
3. `python timing.py` 목소리 길이로 자막과 장면 시간을 정한다(`timing.json`)
4. `node shot.js <장면> still 1,5,9` 몇 장 찍어 보고 고친다
5. `node shot.js <장면> video <시작장> <끝장> 24` 를 네 개씩 같이 돌린다(720p로 1초에 13장쯤)
6. `python mix.py` 목소리, 피아노, 효과음 섞기. `python pack.py` 영상으로 묶기. `node thumb.js` 썸네일

## 지킬 것
- 사실만 쓴다. 기사 원문을 읽고 숫자는 계산해서 맞춘다. 어림으로 그린 화면에는 화면에 그렇게 적는다.
- 실제 사건 속 보통 사람은 이름을 밝히지 않는다. 사람 모습은 그리지 않는다(물건으로만 보여 준다).
- 화면 글자에 HUD 숫자와 이름표가 겹치지 않는지 장면마다 찍어 본다.
- 목소리는 받아쓰기(faster-whisper)로 확인한다. 세션은 소리를 못 듣는다.
