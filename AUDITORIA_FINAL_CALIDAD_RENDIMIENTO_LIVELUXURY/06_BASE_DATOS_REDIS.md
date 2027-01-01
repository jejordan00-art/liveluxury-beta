# 06. Base de Datos y Redis

## Evidencia Técnica Verificada
- **Suites ejecutadas:** `packages/database/database-infra.test.ts` y `packages/database/postgres-repository.test.ts` (`PASS`, `0` fallos).
- **Controles verificados:**
  - `postgres-adapter.ts`: propagación de contexto RLS por transacción (`withRlsTransaction`) y fallo cerrado (`strict=true`) en producción.
  - Migraciones `001_roles_indexes_rls.sql` y `002_least_privilege_rls.sql`: 5 índices, `NOBYPASSRLS`, `FORCE ROW LEVEL SECURITY` y rollback sin `DROP TABLE`.
  - `redis-adapter.ts`: revocación de sesiones, rate limiting y TTL; **Redis no es fuente única de verdad para saldos financieros ni identidad** (que residen en el ledger / PostgreSQL).
- **Bloqueo externo:** No hay instancia viva de Cloud SQL PostgreSQL 16 ni Redis 7 conectada localmente (`PROD-01` -> `BLOCKED`).
