# 새 화질 쇼츠 (진짜 땅 + 위성 사진 + 블렌더)

매일 저녁 6시 한 편, 2026-12-31 ~ 2027-01-13 두 주 시험. 만들고 올리는 건 `.github/workflows/wb-real.yml`이 한다.
왜 이걸 하나: 12/29 사용자가 "딱 이 정도 수준"이라며 보내 준 쇼츠가 진짜 지형 3D였다. 평화의 댐 한 편을 만들어 보여 드렸고 "이 화질로 2주 해보자"로 정해졌다.
돈은 안 든다. 자료는 전부 키 없이 받는 공개 자료고, 찍는 건 GitHub 실행기 열두 대가 나눠 한다. API도 집 장비도 안 쓴다.

## 파일
| 파일 | 하는 일 |
|---|---|
| `plan.json` | 날짜표. 그날을 놓친 편은 표가 빈 뒷날로 간다. `only`면 그날이 지나면 안 낸다. 짝이 되는 긴 영상(`episode.json`의 `pair`)이 쇼츠보다 먼저 나가게 짠다 |
| `eps/<편>/episode.json` | 제목, 대사, 소리, 찾아본 곳 |
| `eps/<편>/scene.py` | 장면. `PLACES`(받을 땅) · `cuts`(언제 어느 장면) · `labels`(이름표) · `shot_<이름>` |
| `ready/<편>.mp4` + `.json` | 다 만들어 둔 영상. 찍지 않고 그대로 올린다(1/3 평화의 댐) |
| `place.py` | 땅 높이, 위성 사진, 땅 쓰임새, 건물, 길을 받는다 |
| `kit.py` | 무대. 땅·나무·물·구름·건물·길·카메라·이름표 자리 |
| `props.py` | 소품. 집·사람·배·기차·차·불빛·바람·눈·연기 |
| `render.py` | 찍기. `--part 3/12`처럼 나눠 찍는다 |
| `short.py` | 대사 검사, 목소리와 시간표, 자막, 소리, mp4 |
| `daily.py` · `push_state.sh` | 이번에 만들 편 고르기, 예약으로 올리기, 관련 동영상 달 목록(`links`), `data/real`에 기록 |

## 한 편 만들어 보기
블렌더(bpy)는 파이썬 3.13만 된다. 목소리는 `story3d/requirements.txt`가 있는 파이썬으로 돌린다.

```bash
python story3d/real/short.py check  story3d/real/eps/sun-first
python story3d/real/short.py prep   story3d/real/eps/sun-first --work W
python story3d/real/short.py sound  story3d/real/eps/sun-first --work W
python3.13 story3d/real/render.py   story3d/real/eps/sun-first --work W --size 270x480 --spp 8 --at 1,8,15,22 --out look
python story3d/real/short.py sheet  story3d/real/eps/sun-first --work W --frames look --out W/look.jpg
```

- PR에서 진짜 실행기로 끝까지 찍어 보려면 마지막 커밋 글에 `찍어보기: sun-first` 줄을 넣는다. 올리지 않고 아티팩트로만 남는다.
- 손으로 한 편: Actions → '왕별이 새 화질 쇼츠' → Run workflow → slug에 편 이름. `no_upload`가 기본으로 켜져 있어서 끄기 전에는 안 올라간다.
- 끄기: 레포 변수 `REAL_SHORTS=0`.
- 걸리는 시간: 첫 편 55분, 제일 무거운 구름 편 52분(2026-12-29, 열두 조각).
- 효과음 시각은 `L2+.7`(2번 줄이 시작하고 0.7초 뒤), `X1`(1번 줄 끝), `+0.3`(처음부터 0.3초)으로 적는다. 말하는 동안에는 바탕 소리와 효과음이 저절로 작아진다.

## 장면을 짤 때 배운 것
- 첫 장면에서 무슨 얘기인지 보여야 한다. 말하는 물건이 화면 가운데서 크게 보이게 카메라를 가까이 둔다. 멀리서 넓게 찍으면 빈 땅만 보인다.
- 자막은 화면 아래 3분의 1에 앉는다. 사람 발치나 집이 그 밑에 숨지 않게 카메라를 낮추거나 위를 본다.
- 재질의 잔무늬(bump)는 미터로 크기를 맞춘다. 깊으면 멀리서 모래알처럼 지글거린다.
- 김과 연기는 `soft`, 불빛 번짐은 `halo`, 구름은 `puff`를 쓴다. 공을 겹치면 팝콘처럼 보인다.
- 밤 도시 창문 불빛은 생각보다 훨씬 약하게 둔다.
- 멀리 내려다볼 때 안개(`haze`)는 230 넘게. 60이면 들판이 허옇게 뜬다.
- 대사를 고치면 이름표 시간이 밀린다. `sheet`를 다시 돌려 '이름표 자리 괜찮다'가 나오는지 본다.
- 평화의 댐을 만든 첫 도구는 `git show e96fc8d:story3d/real/dam_mv.py`에 있다. 그 영상 끝의 얼음 물살 크기는 자료를 못 찾아 짐작으로 그렸다.

## 출처 표기
설명란에 `daily.CREDIT`이 저절로 붙는다: AWS Terrain Tiles(Mapzen, SRTM, GMRT) · ESA WorldCover(Copernicus Sentinel, CC BY 4.0) · OpenStreetMap과 Overture Maps · Natural Earth.
