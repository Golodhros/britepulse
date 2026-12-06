#!/usr/bin/env bash
set -euo pipefail

if [[ "$BEFORE_SHA" =~ ^0+$ ]] || ! git cat-file -e "${BEFORE_SHA}^{commit}" 2>/dev/null; then
  BEFORE_SHA=$(git merge-base "origin/$DEFAULT_BRANCH" "$GITHUB_SHA")
fi
if [[ "$BEFORE_SHA" == "$GITHUB_SHA" ]]; then
  pnpm exec commitlint --last --verbose
else
  pnpm exec commitlint --from "$BEFORE_SHA" --to "$GITHUB_SHA" --verbose
fi
