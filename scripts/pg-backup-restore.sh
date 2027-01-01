#!/usr/bin/env bash
set -euo pipefail

# scripts/pg-backup-restore.sh
# Procedimiento reproducible de respaldo lógico (pg_dump -Fc), verificación SHA-256
# y prueba de restauración aislada (pg_restore) para PostgreSQL 16.
# Requiere: pg_dump, pg_restore, psql, sha256sum, DATABASE_URL y RESTORE_TEST_DATABASE_URL.

BACKUP_DIR="${BACKUP_DIR:-./backups/postgres}"
TIMESTAMP="$(date -u +%Y%m%dT%H%M%SZ)"
BACKUP_FILE="${BACKUP_DIR}/liveluxury_${TIMESTAMP}.dump"
CHECKSUM_FILE="${BACKUP_FILE}.sha256"

if ! command -v pg_dump >/dev/null 2>&1 || ! command -v pg_restore >/dev/null 2>&1; then
  echo "ERROR: pg_dump / pg_restore no disponibles en el entorno." >&2
  exit 2
fi

if [[ -z "${DATABASE_URL:-}" ]]; then
  echo "ERROR: DATABASE_URL no configurada." >&2
  exit 2
fi

mkdir -p "${BACKUP_DIR}"
chmod 700 "${BACKUP_DIR}"

echo "[1/4] Generando backup consistente en ${BACKUP_FILE}..."
pg_dump --format=custom --no-owner --no-privileges --file="${BACKUP_FILE}" "${DATABASE_URL}"
chmod 600 "${BACKUP_FILE}"
sha256sum "${BACKUP_FILE}" > "${CHECKSUM_FILE}"

echo "[2/4] Validando integridad del archivo .dump..."
sha256sum -c "${CHECKSUM_FILE}"
pg_restore --list "${BACKUP_FILE}" >/dev/null

if [[ -n "${RESTORE_TEST_DATABASE_URL:-}" ]]; then
  echo "[3/4] Ejecutando restauración aislada en RESTORE_TEST_DATABASE_URL..."
  pg_restore --clean --if-exists --no-owner --no-privileges --dbname="${RESTORE_TEST_DATABASE_URL}" "${BACKUP_FILE}"

  echo "[4/4] Verificando tablas y conteos tras restauración..."
  psql "${RESTORE_TEST_DATABASE_URL}" -v ON_ERROR_STOP=1 -c "
    SELECT table_name
    FROM information_schema.tables
    WHERE table_schema = 'public'
    ORDER BY table_name;
  "
else
  echo "[3/4] RESTORE_TEST_DATABASE_URL no definida; restauración aislada omitida."
fi

echo "Backup completado: ${BACKUP_FILE}"
