# 07 — Backups y Recuperación ante Desastres

- **Script implementado:** `scripts/pg-backup-restore.sh` (`pg_dump --format=custom --no-owner --no-privileges`, `sha256sum`, `pg_restore --list`, restauración aislada sobre `RESTORE_TEST_DATABASE_URL` y verificación de tablas en `information_schema.tables`).
- **Objetivos propuestos (no garantías):**
  - **RPO propuesto (staging/beta):** `<= 15 minutos` (WAL archiving / snapshots frecuentes) o `<= 24 horas` en backup lógico diario.
  - **RTO propuesto:** `<= 60 minutos`.
  - **Retención propuesta:** `7` diarios, `4` semanales, con cifrado en reposo y permisos `0600`.
  - **Redis:** AOF (`--appendonly yes`) solo para datos efímeros/sesiones; en caso de pérdida total de Redis, PostgreSQL sigue siendo la fuente de verdad y `failClosedAuth` protege las sesiones.
- **Estado de prueba real de restauración:** **`BLOCKED`** — `pg_dump`, `pg_restore` y `psql` no existen en el host (`False`); no se declara ningún backup válido ni restaurado sin ejecución real.
