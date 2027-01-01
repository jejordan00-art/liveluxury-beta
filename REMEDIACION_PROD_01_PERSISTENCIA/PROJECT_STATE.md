# PROJECT_STATE — Remediación PROD-01

- **Fecha:** 2027-01-01
- **Rama:** `feat/cleanup-privacy-legal-rbac` (base previa `7d0a1e5`; `master` intacto en `cea3762`)
- **Pruebas verificadas:**
  - `npm test`: `1887/1887 PASS` en `158` suites (`0` fallos, `0` omitidas).
  - Focalizadas DB (`prod01-persistence-integration` + `database-infra` + `postgres-repository`): `16/16 PASS`.
  - Python AI: `5/5 OK`.
  - Paridad HTML: `True`.
- **Banderas preservadas:** `ENFORCE_STRICT_SESSION_AUTH=true`, `PAYMENT_MODE=sandbox`, `REAL_PAYMENTS_ENABLED=false`, `BROADCAST_ENABLED=false`.
- **Estado de `PROD-01`:** **`PARTIALLY RESOLVED`** (código, migración `003`, `ControlledMigrationRunner`, `DomainPersistenceRepository`, métricas, `docker-compose.yml` y `scripts/pg-backup-restore.sh` listos y probados en Node.js; conexión viva PostgreSQL 16 / Redis 7 en staging y `pg_restore` real **`BLOCKED`** por ausencia de `docker`/`psql`/`pg_dump`/`redis-cli`/`gcloud`).
