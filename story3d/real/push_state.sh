#!/usr/bin/env bash
# data/real 브랜치에 이 폴더를 커밋 하나로 잇는다(Actions 에서만 부른다). 달라진 게 없으면 그냥 끝낸다. 강제로 덮지 않는다 — 그새 바뀌었으면 거절되고 실패로 보인다.
#   bash story3d/real/push_state.sh <폴더> "<메시지>"
set -euo pipefail
ST="$1"; MSG="$2"; B="data/real"
[ -f "$ST/state.json" ] || { echo "::error::state.json 이 없다 — 올리지 않는다"; exit 1; }
export GIT_INDEX_FILE="${RUNNER_TEMP:?}/real.index"
rm -f "$GIT_INDEX_FILE"
export GIT_AUTHOR_NAME="wb-real" GIT_AUTHOR_EMAIL="41898282+github-actions[bot]@users.noreply.github.com"
export GIT_COMMITTER_NAME="$GIT_AUTHOR_NAME" GIT_COMMITTER_EMAIL="$GIT_AUTHOR_EMAIL"
REPO="$(git rev-parse --absolute-git-dir)"
P=()
if git ls-remote --exit-code --heads origin "$B" > /dev/null; then
  git fetch -q --no-tags --depth=1 origin "+refs/heads/$B:refs/remotes/origin/$B"
  P=(-p "$(git rev-parse "refs/remotes/origin/$B")")
else
  RC=$?; if [ "$RC" -ne 2 ]; then echo "::error::기록 브랜치를 확인하지 못했다($RC)"; exit 1; fi
fi
( cd "$ST" && git --git-dir="$REPO" --work-tree=. add -A -f . )
TREE=$(git --git-dir="$REPO" write-tree)
if [ "${#P[@]}" -gt 0 ] && [ "$TREE" = "$(git --git-dir="$REPO" rev-parse "${P[1]}^{tree}")" ]; then echo "달라진 게 없다"; exit 0; fi
COMMIT=$(git --git-dir="$REPO" commit-tree "$TREE" "${P[@]}" -m "data: 새 화질 쇼츠 $MSG")
git --git-dir="$REPO" push -q origin "$COMMIT:refs/heads/$B"
