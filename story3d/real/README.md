# 새 화질 시험 (진짜 지형 + 위성 사진 + 블렌더)

2026-12-29에 '평화의 댐' 쇼츠 27초를 만든 도구다. **아직 시험이다. 어떤 워크플로도 이걸 부르지 않는다.** 배경은 `docs/handoff/knowledge/07_리서치_요약.md` 24절.
사용자가 이 화면으로 가자고 하면 여기서 시작한다.

빈 폴더 하나를 만들고 그 안에서 차례로 돌린다. 받는 자료와 그림이 그 폴더에 쌓인다(`mkdir geo` 먼저).

| 순서 | 파일 | 하는 일 |
|---|---|---|
| 1 | `dem.py` → `tex.py` → `jan.py` | 댐 둘레 땅 높이, 봄 위성 사진, 겨울 위성 사진. `sat.py`는 구름 없는 날을 눈으로 고를 때 |
| 2 | `seoul_get.py`, `ov.py building` | 여의도 땅 높이와 사진, 건물 모양과 높이 |
| 3 | `voice.py` | 대사 목소리와 시간표(`w_dam/timing.json`). `STORY_VOICE_DIR`, `STORY_NODE_MODULES`가 있어야 한다 |
| 4 | `seoul_mv.py 480 852 12 A:all:mv/A B:all:mv/B` | 물에 잠긴 여의도 두 장면 |
| 5 | `dam_mv.py 480 852 12 C:all:mv/C D:all:mv/D`, 그다음 `dam_mv.py 480 852 12 F:all:mv/F` | 댐 앞에서 뒤로, 물 채우기, 겨울 얼음 물살. F는 겨울이라 따로 돌린다 |
| 6 | `node sp.cjs`, `mix.py`, `comp.py 나갈파일.mp4` | 자막과 이름표 그림, 소리, 이어 붙이기 |

- 쓴 것: `bpy==5.3.1`, `rasterio`, `pyarrow`, `shapely`, `scipy`, `numpy`, `pillow`, `soundfile`, ffmpeg, playwright. 전부 무료다.
- 4코어에서 한 장에 17~24초. 다 하면 한 시간 남짓이고 메모리는 9GB까지 쓴다.
- 장면은 초당 5~12장만 그리고 사이는 ffmpeg가 채운다. 얼음처럼 잘게 움직이는 장면은 8장이면 뭉개진다. 12장은 되어야 한다.
- 파일 경로를 이 폴더용으로 바꾼 뒤에는 처음부터 끝까지 다시 돌려 보지 않았다.
- 올릴 때는 설명란에 출처를 적는다: OpenStreetMap과 Overture, "Contains modified Copernicus Sentinel data", 지형 자료(Mapzen, SRTM).
- 겨울 얼음 물살의 크기는 연출이다. 실제 높이를 확인한 자료는 없다.
