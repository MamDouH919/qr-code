#!/usr/bin/env bash
# Deploy main to the production server: pull, install (only if deps changed), build, restart pm2.
# Usage: ./deploy.sh
set -euo pipefail

SERVER="root@187.126.16.192"
APP_DIR="/var/www/qr-code"
PM2_APP="qr-code" # by name: pm2 ids change when apps are re-added
BRANCH="main"

# Refuse to deploy commits that are not on GitHub yet.
git fetch -q origin "$BRANCH"
if [ "$(git rev-parse HEAD)" != "$(git rev-parse "origin/$BRANCH")" ]; then
    echo "Local HEAD is not the same as origin/$BRANCH. Push (or pull) first." >&2
    exit 1
fi

echo "Deploying $(git log --oneline -1) to $SERVER:$APP_DIR"

ssh "$SERVER" bash -s -- "$APP_DIR" "$PM2_APP" "$BRANCH" <<'REMOTE'
set -euo pipefail
APP_DIR="$1"; PM2_APP="$2"; BRANCH="$3"
cd "$APP_DIR"

BEFORE=$(git rev-parse HEAD)
git fetch origin "$BRANCH"
git checkout -q "$BRANCH"
git pull --ff-only origin "$BRANCH"
AFTER=$(git rev-parse HEAD)

if [ "$BEFORE" = "$AFTER" ]; then
    echo "Already up to date at $(git log --oneline -1); rebuilding anyway."
else
    git log --oneline "$BEFORE..$AFTER"
fi

if [ "$BEFORE" != "$AFTER" ] && git diff --name-only "$BEFORE" "$AFTER" | grep -qE '^(package\.json|package-lock\.json)$'; then
    echo "Dependencies changed, installing..."
    npm install --no-audit --no-fund
fi

npm run build
pm2 restart "$PM2_APP" --update-env
pm2 save >/dev/null
pm2 describe "$PM2_APP" | grep -E 'status|uptime|restarts' || true
echo "Done: $(git log --oneline -1)"
REMOTE
