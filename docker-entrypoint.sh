#!/bin/sh
set -e
mkdir -p /app/data
# Keep a writable SQLite file for the free demo container
if [ ! -f /app/data/kineopolos.db ]; then
  echo "[kineopolos] missing seeded database"
  exit 1
fi
export DATABASE_URL="${DATABASE_URL:-file:/app/data/kineopolos.db}"
exec "$@"
