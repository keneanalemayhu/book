#!/usr/bin/env bash
# Nightly database backup. Keeps 60 days locally; copy the folder off the server too.
# cron: 15 2 * * * /path/to/book/deploy/backup.sh >> /path/to/book/logs/backup.log 2>&1
set -euo pipefail
cd "$(dirname "$0")/.."
DATABASE_URL=$(grep '^DATABASE_URL=' .env | cut -d= -f2-)
DIR="${BACKUP_DIR:-$HOME/backups/book}"
mkdir -p "$DIR"
FILE="$DIR/book-$(date +%F).dump"
pg_dump -Fc "$DATABASE_URL" -f "$FILE"
find "$DIR" -name 'book-*.dump' -mtime +60 -delete
echo "$(date -Is) backup ok: $FILE ($(du -h "$FILE" | cut -f1))"
