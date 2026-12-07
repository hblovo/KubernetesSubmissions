#!/usr/bin/env bash
set -euo pipefail

if [ -n "${GOOGLE_APPLICATION_CREDENTIALS:-}" ] && [ -f "$GOOGLE_APPLICATION_CREDENTIALS" ]; then
  gcloud auth activate-service-account --key-file="$GOOGLE_APPLICATION_CREDENTIALS"
fi

TIMESTAMP=$(date -u +"%Y%m%dT%H%M%SZ")
BACKUP_FILE="/tmp/todos-backup-${TIMESTAMP}.sql.gz"

echo "Starting PostgreSQL backup to ${BACKUP_FILE}..."
pg_dump -h "$PGHOST" -p "$PGPORT" -U "$PGUSER" "$PGDATABASE" | gzip > "$BACKUP_FILE"

echo "Uploading backup to gs://${GCS_BUCKET}/backups/..."
gcloud storage cp "$BACKUP_FILE" "gs://${GCS_BUCKET}/backups/$(basename "$BACKUP_FILE")"

rm -f "$BACKUP_FILE"
echo "Backup completed successfully."
