#!/usr/bin/env bash
# Pull the latest code and restart. Run from the repo folder on the server.
set -euo pipefail
cd "$(dirname "$0")/.."
git pull --ff-only
npm ci
npm run db:setup
npm run build
pm2 reload book --update-env
echo "Deployed $(git log -1 --oneline)"
