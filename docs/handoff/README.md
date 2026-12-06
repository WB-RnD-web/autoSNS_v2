# 인수인계 — 왕별이 자동 운영 (기준: 2026-12-06)

이전 작업자는 **다른 Claude 계정**의 세션이었다(사용자 PC의 Claude Code 데스크톱).
그 계정의 기억(메모리)과 claude.ai 페이지는 새 계정에서 볼 수 없어서, 필요한 내용을 이 폴더로 옮겼다.
새 세션은 **이 레포만 보고** 이어서 일한다. 규칙은 레포 루트의 `CLAUDE.md`에 있다.

| 문서 | 내용 |
|---|---|
| 이 파일 | 지금 상태, 편성, 스위치, 열린 문제, 운영 방법 |
| `knowledge/01_채널과_시청자.md` | 누가 보나, 수익화 상황, 생년 기준 |
| `knowledge/02_콘텐츠_규칙.md` | 사용자가 정한 문구·형식 규칙 |
| `knowledge/03_실험_기록.md` | 해 본 실험과 결과(새 제안 전에 필독) |
| `knowledge/04_운영_사고와_교훈.md` | 사고와 그 뒤 생긴 규칙 |
| `knowledge/05_PC_크롬_스튜디오_작업.md` | 사용자 PC·크롬이 있어야 하는 일 |
| `knowledge/06_접은_프로젝트.md` | 고양이·구미호·인스타 등 접은 것 |
| `knowledge/07_리서치_요약.md` | 벤치마크·수요 조사 |
| `명령_가이드.md` | 사용자용: 새 세션에 일 시키는 법 |
| `local-tools/studio_comments_v4.js` | 스튜디오 댓글 도우미(PC 크롬 콘솔용) |

---

## 0. 계정이 바뀌었다 — 먼저 확인할 것

- **옛 계정에서 따로 도는 자동 작업은 없다.** 2026-12-06에 확인했다.
  - 클라우드 루틴 12개, PC 예약 작업 3개가 전부 꺼져 있다.
  - 모든 자동화는 이 레포의 **GitHub Actions**에서 돈다. 그래서 Claude 계정이 바뀌어도 업로드는 그대로 계속된다.
- **GitHub 권한:** 새 계정이 연결한 GitHub 사용자에게 이 레포의 쓰기 권한(브랜치 push, PR)이 있어야 한다. Claude GitHub 앱도 `WB-RnD-web` 조직에 설치돼 이 레포에 접근할 수 있어야 한다. 안 되면 사용자가 조직 설정에서 연다.
- **⚠️ `ANTHROPIC_API_KEY`(Actions 시크릿)는 옛 계정 쪽 콘솔 조직의 키다.**
  - 크레딧: 그 계정에 매달 들어오는 US$200 프로모션 크레딧이다. 이월되지 않는다. 결제 수단은 없고, 조직 월 한도는 200달러다. 넘으면 API가 거절할 뿐 돈은 안 나간다.
  - 영향(추측): 옛 계정 구독을 정리하면 이 크레딧이 끊길 수 있다. 그러면 API를 쓰는 워크플로가 멈춘다. 해당하는 것은 라디오 밤 편 대본, 롱폼 대본, 채우기, 맥박, 정찰이다. 표 쇼츠는 코드로 만들어서 계속 나간다.
  - 할 일: 그럴 땐 **사용자가** 새 계정 콘솔에서 키를 만들어 시크릿을 바꾼다. 세션은 키 값을 다루지 않는다.
  - 사용자 목표(11/14): 크레딧은 이월이 안 되니 월 160~180달러 정도는 쓴다. 돈이 나가는 결제 수단은 붙이지 않는다.
- **계정과 상관없이 그대로인 것:**
  - `GH_PAT`: 봇 계정 토큰, 10/30 무기한으로 재발급
  - 유튜브·인스타 토큰(Actions 시크릿)
  - Spark(집 장비)

## 1. 한눈에

- **지금은 왕별이 하나에 집중한다.** 2026-11-28 사용자가 고양이 채널을 접고 왕별이에 몰빵하기로 했다.
- 매일 표 쇼츠 4~5편, 밤 20:00 라디오(롱폼 약 30분), 월·수·금 20:00 '2027 정미년 깊이 보기' 롱폼이 나간다.
- 구독자는 어르신이 대부분이다. 55세 이상이 약 72%이고, 휴대폰으로 본다. 자세한 건 `knowledge/01`에 있다.
- 대본은 대부분 코드가 만든다(`pipeline/*_card.py`, 날짜로 정해진다).
  - Claude API가 쓰는 것: 라디오 밤 편 대본, 롱폼 대본, 채우기, 분석.
- 목소리, 그림, 영상은 **Spark(집 장비) 게이트웨이**가 만든다. 워크플로 env는 `WBSPARK_BASE`다.
  - Spark가 꺼지면 표 쇼츠는 edge-tts 목소리와 검정 배경으로라도 나간다.
  - 라디오 밤 편은 Spark 목소리가 있어야 해서, Spark가 꺼진 날은 실패한다.

## 2. 매일 편성 (KST)

| 시각 | 무엇 | 만드는 곳 |
|---|---|---|
| 06:00 | 오늘의 띠 운세 표. 신년운세 시리즈 날(화·토, 12/8부터 화·금·토)엔 그 편 | `wb-triggers.yml` → `routine/fortune` → `shorts.yml` |
| 07:40 · 09:40 · 13:40 · 15:40 | '내 것 찾기' 표. 하루에 **한 칸만** 순환(해 끝자리·이름 글자·성씨·태어난 달/음력) | `routine/fortune_name` |
| 10:40 | 풀이형 표 | `routine/fortune_pulli` |
| 12:00 | 띠 테마 표(격일). 쉬는 날엔 출생연도 나이 표 | `routine/fortune_theme` |
| 17:40 | 말년 지혜 표. 2주 시험은 끝났고 특별한 날만 남았다(아래 3절) | `routine/wisdom` |
| 20:00 | 라디오 밤 편 '잠들기 전 복 받는 시간'. 내일 띠별 운세, 창작 이야기, 빗소리 30분 | `wb-radio.yml`(cron 17:07, 예약 공개) |
| 월·수·금 20:00 | 롱폼 '2027 정미년 깊이 보기' | `lf27-api.yml` → `routine/fortune_lf27` → `fortune-lf27*.yml` |

- **미리 만들고 예약 공개한다.** 표 트리거 cron은 공개 12시간 전에 깨운다(`tools/wb_trigger.py`의 `SLOT_KST`·`LEAD_H`).
  - 2026-12-03부터(#205)는 깨어날 때마다 **앞으로 24시간 안에 공개될 빈 편을 다 채운다.** 하루에 예약이 한 번만 와도 그 뒤 하루치가 예약된다.
- 표 쇼츠 편수, 재고, 끝나는 날은 `python tools/runway.py`가 정답이다. 이 표보다 그 출력을 믿는다.

분석과 채우기(API, 업로드 없음):

| 워크플로 | 시각(KST) | 하는 일 |
|---|---|---|
| `pulse-api.yml` | 10:10 | 채널 맥박. 조회·실험 수치와 해석(`data/pulse-api`) |
| `scout-api.yml` | 09:40 | 웹 정찰. 뜨는 주제 후보(`data/scout`) |
| `trend-radar.yml` | 04:17 | 참고 채널·우리 채널 주제별 떡상·끝물(`data/trend-radar`) |
| `refill-api.yml` → `refill-pr.yml` | 11:50 | 재고가 21일 안에 바닥나면 다음 편 명세를 써서 `refill/*` → 검사 통과 시 PR(12/6 #207로 다시 됨) |
| `judge-api.yml` | 맥박 뒤 · 13:23 예비 | **판정 PR 봇(12/6~).** 판정일이 지난 실험 하나를 기준대로 판정 → 고침 → 전체 테스트 → `judge/*` → PR. 머지는 사용자 |
| `orphan-check.yml` | 10:43 | 발행 감시(산출물이 엉뚱한 데로 갔나, 안 만들어졌나) |
| `retry-no-runner.yml` | 실행 끝날 때마다 | 실행기를 못 잡아 실패한 실행만 다시 돌린다(취소된 실행은 안 다시 돌린다) |
| `refresh-tokens.yml` | 월 12:00 | 인스타·쓰레드 장기 토큰 갱신(GH_PAT 필요) |

꺼진 것과 멈춘 것:
- 고양이(`meow-*`), 구미호·Nine Tails(`nt-*`, `tales*`), 주간 띠별 운세 롱폼(10/25 끝), 인스타 골라보기(11/06 뒤 실행 없음), 옛 맥박 루틴 PR(`pulse.yml`), 미아 복구(`orphan-rescue.yml`)
  - **12/6 워크플로 파일 13개를 지웠다**(사용자 "안 쓰는 워크플로 정리"). 코드·카탈로그·테스트는 그대로다. 그 테스트의 워크플로 검사는 파일이 없으면 건너뛴다.
  - Actions 왼쪽 목록에는 실행 기록이 남아 있는 동안 이름이 보일 수 있다(기록을 지워야 사라진다 · 지우기는 사용자 확인 뒤).
  - 다시 켜려면 사용자에게 먼저 묻고, git 기록에서 파일을 되살린다(`git log --diff-filter=D -- .github/workflows/<이름>.yml`). `tools/test_workflows.py`의 `RETIRED`에서도 뺀다. `knowledge/06`을 본다.

## 3. 진행 중인 실험·판정일

실험 정의는 `tools/pulse_experiments.json`에 있고, 수치는 채널 맥박이 낸다.

| 실험 | 기간 | 판정 | 메모 |
|---|---|---|---|
| 표 쇼츠 배경음 A/B `shorts-bgm` | 12/2~12/15(날짜 on/off) | **12/17** | on 날 12/3이 통째로 빠졌다(예약 누락) → on 6일 vs off 7일. 기준은 첫 48시간 조회 중앙값 on÷off ≥1.1이고 계속 시청 −2%p 이내면 늘 켠다, <0.9면 접는다 |
| 표 쇼츠 끝인사 끄기 A/B `outro-off` | 12/16~12/29(날짜 on/off) | **12/31** | 첫 끝인사 A/B(10/26~11/8)는 댓글 2.16배였지만 첫 48시간 조회 중앙값이 0.43배였다(12/6 확인). 이번엔 조회로 본다: 붙는 날 ÷ 안 붙는 날 ≤0.87이면 끈다(`outro.OUTRO_DEFAULT = False`), 아니면 켠 채 둔다. 12/24·25는 둘 다 붙는 날 |
| 라디오 밤 편 | 11/29~ | **12/6 무렵** | 기준(제안 당시): 평균 시청 10분↑, 하루 롱폼 시청 10시간↑, 정기 시청자 0%에서 움직임. 수치는 스튜디오에서 봐야 한다(PC) |
| 말년 지혜 표 `wisdom-trial` | 11/17~11/30 | 12/2 | 판정 결과가 기록에 없다 → **확인 필요**. 끄기: `SHORTS_PAUSED_TOPICS`에 `wisdom` 추가 |
| ~~신년운세 시리즈~~ | 10/27~**12/5 접음** | `newyear-slot` | 12/6 늦은 판정: 30일 첫 24시간 중앙값 매일 운세 표의 0.57배(기준 1배 미만 → 접기 · 사용자 승인). `newyear_series.SERIES_UNTIL = 12/5`. 12/8부터 06:13은 매일 운세 표 |
| YPP `ypp-wb` | ~2027-01-31 | 상시 | 2027-02-01부터 신규 기준이 바뀐다(8,000시간·쇼츠 2,000만). `knowledge/01` |

- 판정일이 지난 실험은 **판정 PR 봇**(`judge-api.yml`)이 하루 하나씩 판정해 PR로 올린다(6절 '판정'). 12/6 기준 남은 것: `nt-relaunch-3d`·`wisdom-trial`.
  - `lf27-series`는 사용자가 E17~E28을 머지해 '이어 간다'로 닫았다(12/6).

## 4. 열린 문제 (우선순위 순)

1. **롱폼 '2027 정미년 깊이 보기' 재고 → 12/6 #207로 고침(머지됨 · E17~E28, 1/4까지).**
   - PR(브랜치 `claude/wonderful-brown-y8wmyv`): 채우기 E17~E28 12편(12/9~2027-01-04, 월·수·금) + 채우기 PR을 막던 테스트 고침.
     - **머지 전엔 12/9부터 롱폼 0편.** `lf27-api.yml`(월·수·토 10:07)이 공개 3시간~3.5일 전 편을 쓴다. 12/7(월) 아침 전에 머지돼야 E17(12/9)이 넉넉하다.
     - 머지 = '이어 간다'는 결정이다(`knowledge/03`).
   - `refill-pr.yml`은 **11/18부터** 한 번도 PR을 못 열었다(README 옛 판의 '11/27부터'는 틀림). 원인 두 개:
     - ① 11/18~11/29: `tools/test_runway.py`가 깊이 보기 '16편·12/7·60일 안'을 박아 둬서, 채우면 깨졌다 → 그때그때 계산으로 고침.
     - ② 11/30~12/5: `pipeline/test_shorts_bgm.py`의 목소리만 섞기(`motion_short.vo_track`)가 **Actions의 ffmpeg 8에서 가끔 끝나지 않아** 실행기가 20분쯤 뒤 통째로 죽었다(exit 143). 라디오 테스트는 무관(15초에 통과).
       - Actions 실행기는 **ubuntu-26.04 · ffmpeg 8.0.1**이다. 클라우드 세션 컨테이너는 24.04 · ffmpeg 6.1이라 여기선 재현이 안 됐다.
       - 고침: `apad`를 아예 안 쓴다. 길이 total짜리 **무음 바탕(`anullsrc`) 위에 목소리를 얹고** `amix duration=first`로 끝낸다. `apad=whole_dur`도 ffmpeg 8에선 가끔 덧대기를 빼먹고 3.8초에서 끝났다(10번 중 1번).
       - 더해서 `-nostdin` · 시간 제한(`MIX_TIMEOUT` 120초, 배경음은 넘기면 목소리만, 목소리만은 한 번 더). 소리 크기는 같다(테스트가 본다).
       - `tools/run_tests.sh`: 테스트 하나에 시간 제한(`TEST_TIMEOUT` 기본 600초) · 걸린 시간 표시 · 출력 버퍼 끔. 끝나지 않는 테스트가 실행기를 죽이지 않고 이름과 함께 ❌로 남는다.
   - 옛 채우기 브랜치(`refill/wb_lf27-20261118`~`20261205`)는 12/6 사용자가 지웠다(`knowledge/06` 8절).
2. **발행 감시(`orphan-check.yml`) 실패 12/1~12/5 매일 — 대부분 거짓 경보다(12/6 확인).**
   - 12/5 경보 '`fortune_name`·`wisdom` 12/4 누락': 12/4 '내 것 찾기' 편은 12/3 21:50에 미리(예약) 올라가 있었다. 감시는 '그날 날짜의 커밋'만 봐서, 미리 만들기(#194)·하루치 채우기(#205) 뒤로는 빠진 걸로 오해한다. `wisdom`은 시험이 11/30에 끝나 특별한 날만 나간다.
   - 고칠 거리(미착수): 감시가 커밋 날짜 대신 파일 이름의 공개 날짜를 보게 하고, 끝난 시험(wisdom)은 빼기.
3. **GitHub 예약(cron)은 늦거나 빠진다.**
   - 12/1에는 약 21시간 늦었고, 12/2 몫은 통째로 안 왔다. 그래서 12/3 표 쇼츠가 0편이었다.
   - 대비책: 공개 12시간 전에 깨우기, 24시간 하루치 채우기(#205).
   - 라디오는 cron이 몇 시간 늦어도 그날 밤 편을 만들어 20:00 예약 공개한다(12/5·12/6 확인).
4. 표 쇼츠 전체 소리가 작다(약 −26 LUFS, 유튜브는 키워 주지 않는다). 따로 볼 거리다. 배경음 시험이 끝난 뒤에 손대야 A/B가 안 섞인다.
5. Actions의 Node.js 20 지원 종료 경고(`actions/checkout@v4`, `setup-python@v5`). 급하지 않다.
6. **목소리 받아쓰기 대조(12/6 PR · `pipeline/vo_check.py`).** Spark 받아쓰기(whisper)로 표 쇼츠 목소리의 순위·생년·날짜·띠를 대본과 맞춰 본다(`knowledge/07` 10절).
   - 볼 것: 쇼츠 로그의 `🎧 받아쓰기 대조` 줄, ledger `vo_check`(맞음·다시·edge·건너뜀). edge가 자주 나오면 받아쓰기 쪽 거짓 경보인지 먼저 본다.
   - 12/6 시험 렌더(올리지 않음): Spark 받아쓰기는 바르게 들었는데(클립당 약 7초) 우리 한글 숫자 변환이 '11일 일요일'을 '111일요일'로 바꿔 거짓 경보 → edge로 갔다. 같은 날 PR ④로 고침(앞이 숫자면 바꾸지 않음 · 실제 대본 4주치로 테스트).
   - Spark 게이트웨이(12/6 반영): `lang=ko`, 1분 이하 클립은 그림·영상과 따로 줄(4~7초 클립 왕복 1.5~2.5초), JSON 입력도 된다. Spark 권고: 목소리 버전이 바뀔 수 있으니 새 대본마다 자동 대조.
   - 라디오(F2)는 아직 안 본다. 생년을 한글로 써서 읽히기 때문(`radio_night.num_ko`). Spark 점검(12/6)에서 F2 오독은 0건이었다.

## 5. 스위치 (레포 변수 — 바꾸는 건 사용자 요청이 있을 때만)

| 변수 | 기본 | 뜻 |
|---|---|---|
| `WB_TRIGGERS` | 1 | 0이면 표 트리거 전부 끔 |
| `WB_CATCHUP` / `WB_CATCHUP_H` | 1 / 24 | 하루치 채우기 끔 / 창 길이(시간) |
| `SHORTS_PAUSED_TOPICS` | 지금 `horoscope,zodiac` | 쉬게 할 표 종류(쉼표). 예: `wisdom` 추가 |
| `SHORTS_BGM` / `SHORTS_BGM_DB` | ab / -16 | 배경음: `ab`(날짜 시험) · `1`(늘) · `0`(끔) / 크기 |
| `VO_STT_CHECK` | fix | 목소리 받아쓰기 대조: `fix`(다르면 한 번 더 · 또 다르면 그 장면만 edge) · `warn`(경고만) · `0`(끔). 한 편 예산 `VO_STT_BUDGET`(120초) |
| `RADIO_NIGHT` | 1 | 0이면 밤 편 끔. 그 밖에 `RADIO_MODEL`, `RADIO_VOICE`, `RADIO_TEMPO`, `RADIO_RAIN_MIN`, `RADIO_PUBLISH_HHMM` |
| `LF27_API` | 1 | 롱폼 대본(API) 끔. 그 밖에 `LF27_MODEL`, `LF27_VOICE`, `LF27_TEMPO`, `LF27_PUBLISH_HHMM`, `LF27_PLAYLIST` |
| `REFILL_API` / `REFILL_MODEL` | 1 | 채우기 끔 / 모델 |
| `JUDGE_API` / `JUDGE_MODEL` | 1 | 판정 PR 봇 끔 / 모델(없으면 `REFILL_MODEL`) |
| `PULSE_MODEL`, `SCOUT_MODEL` 등 | — | 분석 모델 |
| `PRESENTER`(0), `SOCIAL_CROSSPOST_TOPICS`(none), `INSTA_PUBLISH`(1), `INSTA_THREADS`(1), `MEOW_SLOTS`, `TALES_PUBLISH` | 지금 값 | 접은 것들의 흔적. 함부로 바꾸지 않는다 |

시크릿(이름만): `ANTHROPIC_API_KEY`, `GH_PAT`, `YT_CLIENT_SECRET_JSON`, `YT_TOKEN_JSON`(왕별이), `YT_TOKEN_JSON_NOVEL`, `YT_TOKEN_JSON_FORCESSL`, `YT_TOKEN_JSON_GUMIHO`, `YT_TOKEN_JSON_MEOW`, `SHORTS_BGM_KEY`, `IG_*`, `THREADS_*`, `CLOUDINARY_*`, `NVIDIA_API_KEY`, `FREESOUND_API_KEY`, `ASMR_PLAYLIST`
- `GH_PAT`: routine/* push와 인스타 토큰 갱신에 쓴다. `GITHUB_TOKEN`으로 push하면 다음 워크플로가 안 깨어난다.
- `SHORTS_BGM_KEY`: 배경음 `*.enc`를 푸는 열쇠다. 열쇠 파일 원본은 사용자 PC에만 있다.

## 6. 운영 방법

### 오늘 다 나갔나 확인
```bash
gh run list --workflow wb-triggers.yml --limit 30        # 어느 편을 만들었나(로그에 "공개 YYYY-MM-DD HH:MM KST 편을 만든다")
gh run list --workflow shorts.yml --limit 30             # 렌더·업로드(로그에 "⏰ 예약 공개", "✅ YouTube 업로드 완료")
gh run list --workflow wb-radio.yml --limit 5            # 밤 편(로그에 "✅ YouTube 업로드 … 예약")
python tools/runway.py                                    # 재고
```
- 실행 로그에서 실제 출력 줄만 보려면 `gh run view <id> --log | sed 's/^[^\t]*\t[^\t]*\t[^ ]* //' | grep -vE '^\x1b'`를 쓴다. 로그에는 스크립트 원문도 찍혀서, grep이 스크립트 글자에 걸리는 거짓 경보가 난다.
- Spark 목소리로 나갔는지는 쇼츠 로그의 `목소리 wbspark` 줄로 본다(edge면 Spark가 꺼졌던 것).

### 빠진 편 다시 넣기
- **앞으로 공개될 편:** `gh workflow run wb-triggers.yml -f which=catchup -f dry=false`. 한 번이면 24시간 치를 채운다. 이미 올라간 건 건너뛴다(브랜치 이력으로 확인).
- **공개 시각이 이미 지난 편:** `-f which=<fortune|name_year|name_am|pulli|theme|name_surname|name_pm|wisdom> -f dry=false`. 만들자마자 **바로 공개된다.** 밤에 '오늘 운세'가 뜨는 건 어색하니 **사용자에게 먼저 묻는다.**
- `dry` 기본값은 true다(만들기만 하고 push 안 함). 실제로 넣으려면 꼭 `-f dry=false`.
- **취소된 쇼츠 실행:** `shorts.yml`은 실행 1개와 대기 1개만 허용한다(concurrency `shorts-v2`). 대기가 있을 때 또 들어오면 앞의 대기가 취소된다.
  - 다시 돌릴 땐 **대기 중인 실행이 없을 때** `gh run rerun <id>`를 하나씩 넣는다. 한꺼번에 넣으면 또 취소된다.
- **밤 편 다시:** `gh workflow run wb-radio.yml -f no_upload=false -f force_private=false`. Spark가 켜져 있어야 한다.
- 중복 업로드는 두 겹으로 막혀 있다(브랜치 이력 검사와 업로드 ledger). 그래도 같은 편을 두 번 넣지 않게 확인하고 넣는다.

### Spark(집 장비)가 꺼졌을 때
- 밀린 건 자동으로 따라 들어오지 않는다.
- 표 쇼츠는 edge 목소리와 검정 배경으로 나간다. 라디오 밤 편은 그날 실패한다.
- 'Spark가 꺼져 있으면 몇 시간 기다렸다 만들기'를 제안했지만, 사용자 답은 "일단 더 지켜보자"(12/2)였다. 다시 밀지 않는다.

### 재고 채우기
- `python tools/runway.py`로 14일 안에 바닥나는 줄을 본다. 채우는 법은 `tools/REFILL.md`에 있다.
- 평소엔 `refill-api.yml`이 알아서 채운다(PR까지). 머지만 하면 된다.

### 판정
- `tools/pulse_experiments.json`의 기준대로, 채널 맥박(`data/pulse-api`)의 수치로 한다.
- '계속 시청함' 같은 스튜디오 숫자는 사용자 PC가 있어야 볼 수 있다(`knowledge/05`).
- 결과는 표와 결론 한 줄로 보고한다. 끄거나 켜는 변경은 PR이나 사용자 요청으로 한다.
- **판정 PR 봇(12/6~ · `judge-api.yml` · `tools/judge_api.py`)**: 판정일이 지난 실험(owner `pulse`)을 하루 하나씩 판정해 PR을 연다.
  - 왜: 정찰·맥박은 매일 돌았지만 '할 일'을 코드로 옮기는 손이 없었다. 06시 신년 시리즈는 판정일을 11일 넘겼다(12/6 사용자 "둘 다 해줘").
  - 하는 일: 맥박 숫자 + 기준 + 관련 코드 → Claude API → 판정·가장 작은 고침(`pipeline/`만) → 실험 기록 닫기·`knowledge/03` 한 줄 → 전체 테스트 통과 → `judge/<실험>-<날짜>` → PR.
  - 사용자 결정이 기준보다 먼저다(`user_decided`). 스튜디오 숫자가 필요하면 PR 본문 '머지 전에 볼 것'에 적는다. 표본이 모자라면 한 번만 7일 미룬다.
  - PR을 머지 안 하고 닫으면 그 실험은 다시 안 집는다(세션에서 사람이 정한다). 봇이 집지 않게 하려면 실험에 `"auto_judge": false`.
  - 시험: Actions에서 `judge-api.yml`을 수동 실행(`dry` 기본 켬 → push·PR 없이 판정·테스트만). 끄기: 레포 변수 `JUDGE_API=0`.

## 7. 새 세션(클라우드)에서 되는 것과 안 되는 것

| 된다 | 조건이 있다 | 안 된다 |
|---|---|---|
| 코드 읽기·고치기, 브랜치 push, PR 만들기 | `gh`가 로그인돼 있어야 Actions 실행 기록·로그 보기, 워크플로 돌리기, 변수 보기 | 유튜브 스튜디오·크롬 작업(댓글, 관련 동영상, 커뮤니티 글, 스튜디오 수치) |
| `tools/runway.py`, 대부분의 테스트 | ffmpeg가 있어야 렌더·소리 테스트(없으면 설치) | 사용자 PC 파일(`C:\wbtmp`) |
| | Spark 게이트웨이 호출은 네트워크가 막혀 있을 수 있다 | 업로드(시크릿은 Actions에만 있다, 그래서 안전하다) |

- `gh` 로그인은 **사용자가** 클라우드 환경 설정의 환경 변수(`GH_TOKEN`)로 넣는다. 세션이 토큰을 받거나 다루지 않는다.
  - 12/6 확인: `GH_TOKEN`이 들어가 있어 `gh run list`·`gh api repos/WB-RnD-web/autoSNS_v2/actions/...`가 된다. 실행 중인 job의 로그는 끝나야 받아진다.
  - 세션 토큰으로 **안 되는 것**(12/6 403): 워크플로 수동 실행, 실행 기록 지우기, 다른 브랜치 지우기. 사용자가 웹이나 PC의 `gh`로 한다.
    - 사용자 PC는 Windows PowerShell이다. 명령은 PowerShell 문법으로 준다(`foreach ($b in $brs) { … }` — bash `for … do` 는 안 된다). PC `gh`는 12/6에 로그인했다.
- **로컬 통과 ≠ Actions 통과.** Actions는 ubuntu-26.04(ffmpeg 8.0.1 · Python 3.12)이고, 클라우드 세션 컨테이너는 24.04(ffmpeg 6.1)다.
  - 세션 컨테이너엔 `pipeline/requirements.txt` 패키지와 `fonts-noto-cjk`가 없다. 전체 테스트 전에 `pip install -r pipeline/requirements.txt`, `apt-get install -y fonts-noto-cjk`(무료).
  - 12/6 이 레포용 개인 클라우드 환경 `autoSNS_v2`를 만들었다(사용자 승인). 위 설치를 준비 스크립트로 넣었고(새 세션에서 처음 돈다 · 아직 검증 전), 네트워크에 `www.instagram.com`을 열었다. 그래도 인스타는 로그인 없는 접속을 막는다(429 · 빈 화면) → 릴스는 사용자가 분석해 오거나 캡처를 준다.
  - Actions에서만 나는 문제는 **세션 브랜치에 임시 진단 워크플로**(push 트리거, `paths`로 그 파일만, `contents: read`, 업로드·시크릿 없음)를 올려 재고, PR 전에 지운다. 12/6에 이렇게 ffmpeg 8 멈춤을 찾았다. 멈춘 자리는 `python -X faulthandler`와 `faulthandler.dump_traceback_later(90, exit=True)`로 찍는다.

## 8. 사용자 PC에만 있는 것 (git 밖)

- `C:\wbtmp\…`: 작업 트리 여러 개와 실험 스크래치. 작업 트리는 2026-12-06에 확인했고, 올라가지 않은 의미 있는 커밋은 없다.
  - `routine/insta_pick`에 10/14 커밋 하나가 남아 있다. 옛것이니 **올리면 안 된다**(routine/*).
- 배경음 원본 곡과 견본, 열쇠 파일: 오디오 보관함 약관상 공개 레포에 못 올린다. 레포에는 잠근 `*.enc`만 있다.
- 스튜디오 댓글 도우미: 원본은 PC에 있고, 사본을 `local-tools/`에 넣었다.
- 분석·벤치마크 스크래치(HTML 보고서 등): 결론은 `knowledge/07`에 옮겼다.

## 9. 최근 PR 흐름

| PR | 내용 |
|---|---|
| #198~#202 | 라디오 밤 편(매일 20:00), 개편(창작 야담·노후 사연 맨 앞, 동화 뺌), 메모리·출력 한도 수정 |
| #203 · #204 | 표 쇼츠 배경음 날짜 A/B, 잠근 곡 5개, 배경음 편 목소리 −3dB 버그 수정 |
| #205 | 표 트리거 하루치 채우기, 쇼츠 대기 줄 지키기, 브랜치 이력으로 중복 검사 |
| 12/6 PR ③ | 목소리 받아쓰기 대조(`vo_check` · Spark whisper) · `wbspark.stt` · 스위치 `VO_STT_CHECK` |
| 12/6 PR ④ | 받아쓰기 대조 거짓 경보 고침('11일 일요일' → '111일'로 바꾸던 한글 숫자 변환) |
| 12/6 PR ⑤ | 06시 신년 시리즈 접기(`SERIES_UNTIL` 12/5 · 판정일 지난 `newyear-slot` · `newyear-pull-forward` 닫음) |
| 12/6 PR ⑥ | 판정 PR 봇(`judge-api.yml` · `tools/judge_api.py`) · `lf27-series` 사용자 결정으로 닫음 |
| 12/6 정리(사용자 PC) | 시험용 실행 기록 14건 · 옛 브랜치 66개(채우기 17 · 시험 3 · 머지된 작업 46) 지움 → 브랜치는 `main`·`routine/*`·`data/*`·세션 브랜치만 |
| 12/6 PR ⑦ | 안 쓰는 워크플로 13개 지움(인스타·고양이·구미호·옛 맥박 루틴·주간 롱폼·미아 복구) · 판정 PR 봇 첫 시험(dry: `nt-relaunch-3d` 접기 · 0.08달러 · 9분) |
| 12/6 PR ② | 끝인사 끄기 A/B(12/16~12/29) 날짜표 · 맥박이 실험 기간(start~end)만 세고 조회 비율(med48_ratio)도 냄 · 밤 라디오 빗소리 직전 구독 한마디 |
| 12/6 PR | 깊이 보기 E17~E28 채우기 + 채우기 PR 막던 테스트 2개(runway 고정 날짜 · ffmpeg 8 목소리 섞기 멈춤) + run_tests 시간 제한 + 인스타 릴스에서 배운 것(문서) · `wbspark.py`에 있던 집 장비 주소 지움 |
