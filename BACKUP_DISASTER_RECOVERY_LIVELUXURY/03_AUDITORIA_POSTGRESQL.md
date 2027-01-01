# 03. Auditoría de PostgreSQL

- **Implementado en repositorio:** `packages/database/schema.sql` (26 tablas), `migrations/001_roles_indexes_rls.sql` (+ `.down.sql`), `migrations/002_least_privilege_rls.sql` (+ `.down.sql`, `NOBYPASSRLS`, `FORCE ROW LEVEL SECURITY`) y `postgres-adapter.ts` (`withRlsTransaction`, TLS estricto en nube).
- **Estado real de backups/PITR:** **`BLOCKED`** (`PROD-01`). No existe instancia Cloud SQL PostgreSQL 16 aprovisionada ni `pg_dump`/`psql` en el entorno local (`CLOUD_DB_CLI_NOT_AVAILABLE`).
- **Estrategia propuesta para Cloud SQL:** Backups automatizados diarios cifrados, WAL archiving para PITR (Point-in-Time Recovery), verificación semanal de restauración en instancia aislada y nunca almacenar secretos sin cifrar.
