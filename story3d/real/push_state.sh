#!/usr/bin/env bash
# data/real 브랜치에 바뀐 파일만 커밋 하나로 잇는다(Actions 에서만 부른다). 달라진 게 없으면 그냥 끝낸다. 강제로 덮지 않는다.
#   bash story3d/real/push_state.sh <폴더> "<메시지>" <내가 바꾼 파일이나 폴더> …
# 올리는 일(wb-real)과 쓰는 일(wb-real-write)이 같은 브랜치에 적는다. 그래서 지금 브랜치에 있는 것 위에 내가 바꾼 것만 얹는다 — 남이 그새 적은 것을 지우지 않는다.
set -euo pipefail
ST="$1"; MSG="$2"; B="data/real"; shift 2
[ -f "$ST/state.json" ] || { echo "::error::state.json 이 없다 — 올리지 않는다"; exit 1; }
[ "$#" -gt 0 ] || { echo "::error::무엇을 바꿨는지 적어야 한다"; exit 1; }
export GIT_INDEX_FILE="${RUNNER_TEMP:?}/real.index"
export GIT_AUTHOR_NAME="wb-real" GIT_AUTHOR_EMAIL="41898282+github-actions[bot]@users.noreply.github.com"
export GIT_COMMITTER_NAME="$GIT_AUTHOR_NAME" GIT_COMMITTER_EMAIL="$GIT_AUTHOR_EMAIL"
REPO="$(git rev-parse --absolute-git-dir)"
for TRY in 1 2 3 4; do
  rm -f "$GIT_INDEX_FILE"
  P=()
  if git ls-remote --exit-code --heads origin "$B" > /dev/null; then
    git fetch -q --no-tags --depth=1 origin "+refs/heads/$B:refs/remotes/origin/$B"
    P=(-p "$(git rev-parse "refs/remotes/origin/$B")")
    git --git-dir="$REPO" read-tree "${P[1]}"
  else
    RC=$?; if [ "$RC" -ne 2 ]; then echo "::error::기록 브랜치를 확인하지 못했다($RC)"; exit 1; fi
  fi
  for F in "$@"; do
    git --git-dir="$REPO" rm -r -q -f --cached --ignore-unmatch -- "$F" > /dev/null      # -f: main 에도 같은 이름(README.md)이 있으면 git 이 말린다. 색인만 지우니 파일은 그대로다
    if [ -e "$ST/$F" ]; then ( cd "$ST" && git --git-dir="$REPO" --work-tree=. add -A -f -- "$F" ); fi
  done
  TREE=$(git --git-dir="$REPO" write-tree)
  if [ "${#P[@]}" -gt 0 ] && [ "$TREE" = "$(git --git-dir="$REPO" rev-parse "${P[1]}^{tree}")" ]; then echo "달라진 게 없다"; exit 0; fi
  COMMIT=$(git --git-dir="$REPO" commit-tree "$TREE" "${P[@]}" -m "data: 새 화질 쇼츠 $MSG")
  if git --git-dir="$REPO" push -q origin "$COMMIT:refs/heads/$B"; then exit 0; fi
  echo "그새 다른 일이 먼저 적었다. 새로 받아서 다시($TRY)"; sleep $((TRY * 5))
done
echo "::error::기록을 못 밀었다"; exit 1
