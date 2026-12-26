#!/usr/bin/env bash
# data/story3d 브랜치를 이 폴더 그대로의 고아 커밋 하나로 바꾼다(Actions 에서만 부른다).
#   bash story3d/push_state.sh <폴더> "<메시지>"
set -euo pipefail
ST="$1"; MSG="$2"
DATA_BRANCH="data/story3d"
[ -f "$ST/state.json" ] || { echo "::error::state.json 이 없다 — 올리지 않는다"; exit 1; }
{
  echo "# data/story3d — 자동 생성(손대지 않는다)"
  echo
  echo "- 만든 곳: .github/workflows/wb-story.yml (main)"
  echo "- state.json = 낸 편(done) · 달마다 쓴 달러(spend) · 칸마다 시도(tries) / eps = 봇이 쓴 편 / draft = 쓰던 편"
  echo "- 마지막: $(TZ=Asia/Seoul date '+%F %H:%M') KST · $MSG"
} > "$ST/README.md"
export GIT_INDEX_FILE="${RUNNER_TEMP:?}/story.index"
rm -f "$GIT_INDEX_FILE"
export GIT_AUTHOR_NAME="wb-story" GIT_AUTHOR_EMAIL="41898282+github-actions[bot]@users.noreply.github.com"
export GIT_COMMITTER_NAME="$GIT_AUTHOR_NAME" GIT_COMMITTER_EMAIL="$GIT_AUTHOR_EMAIL"
REPO="$(git rev-parse --absolute-git-dir)"
( cd "$ST" && git --git-dir="$REPO" --work-tree=. add -A -f . )
TREE=$(git --git-dir="$REPO" write-tree)
COMMIT=$(git --git-dir="$REPO" commit-tree "$TREE" -m "data: 3D 이야기 $MSG")
git --git-dir="$REPO" push -q -f origin "$COMMIT:refs/heads/$DATA_BRANCH"
