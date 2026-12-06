#!/usr/bin/env bash
# 레포의 오프라인 테스트 전부(pipeline·tools·gumiho/tales·insta·meow).
# 채널 맥박 PR(pulse.yml)이 PR 을 열기 전에 돌린다. 사람도 워크플로를 건드린 PR 전엔 이걸 돌린다(2026-10-01 #112 사고:
#   새 워크플로 하나가 test_ai_news 를 깨서 AI 소식 업로드가 하루 막혔다).
#   워크플로 전체 가드는 2026-10-24 부터 tools/test_workflows.py 에 있다(AI 소식을 접으며 test_ai_news 에서 옮김).
# ★2026-12-06 테스트 하나에 시간 제한(TEST_TIMEOUT 초, 기본 600): 11/30~12/5 채우기 PR(refill-pr.yml)이
#   test_shorts_bgm 에서 끝나지 않아 실행기가 20분쯤 뒤 통째로 죽었다(이름도 안 남고 '❌'도 안 찍혔다).
#   이제 넘기면 그 테스트만 ❌(시간 초과)로 찍고 다음으로 간다. 걸린 시간도 같이 찍는다.
set -u
cd "$(dirname "$0")/.."
PY="${PYTHON:-python}"
TO_SEC="${TEST_TIMEOUT:-600}"
TO=()
if command -v timeout >/dev/null 2>&1 && timeout --version >/dev/null 2>&1; then
  TO=(timeout -k 20 "$TO_SEC")      # GNU timeout 이 있을 때만(윈도 cmd 의 timeout.exe 는 다른 것)
fi
export PYTHONUNBUFFERED=1             # 시간 초과로 끊겨도 마지막 줄까지 로그에 남게(버퍼에 갇히지 않게)
FAIL=0
LOG="$(mktemp)"
for t in $(ls pipeline/test_*.py tools/test_*.py gumiho/tales/test_*.py insta/test_*.py meow/test_*.py 2>/dev/null | sort); do
  S=$SECONDS
  ${TO[@]+"${TO[@]}"} "$PY" "$t" > "$LOG" 2>&1
  RC=$?
  D=$((SECONDS - S))
  if [ "$RC" -eq 0 ]; then
    echo "✅ $t (${D}s)"
  else
    if [ "$RC" -eq 124 ] || [ "$RC" -eq 137 ]; then
      echo "❌ $t — 시간 초과(${TO_SEC}초 · 끝나지 않는 테스트)"
    else
      echo "❌ $t (${D}s)"
    fi
    tail -25 "$LOG"
    FAIL=$((FAIL + 1))
  fi
done
rm -f "$LOG"
if [ "$FAIL" -ne 0 ]; then
  echo "❌ 실패 $FAIL개"
  exit 1
fi
echo "✅ 전부 통과"
