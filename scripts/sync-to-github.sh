#!/usr/bin/env bash
# sync-to-github.sh
# Run this at the end of each design sprint to commit all changes and push to
# the remote main branch on GitHub.
#
# Usage:
#   ./scripts/sync-to-github.sh "feat: implement Demandas screen"
#
# If no message is provided, a timestamped default is used.

set -euo pipefail

MSG="${1:-"chore: sync design changes $(date '+%Y-%m-%d %H:%M')"}"

echo "==> Staging all changes..."
git add -A

if git diff --cached --quiet; then
  echo "Nothing to commit — working tree is clean."
else
  echo "==> Committing: $MSG"
  git commit -m "$MSG"
fi

echo "==> Pushing to origin/main..."
git push origin HEAD:main

echo "==> Done. Remote main is up to date."
