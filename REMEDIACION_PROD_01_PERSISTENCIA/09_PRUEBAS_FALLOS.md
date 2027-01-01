# 09 — Pruebas de Fallos y Comportamiento Fail-Closed

- **Escenarios verificados en `packages/database/prod01-persistence-integration.test.ts` y `database-infra.test.ts`:**
  1. **PostgreSQL no disponible (`DB_UNAVAILABLE`):** `DomainPersistenceRepository` rechaza la operación financiera (`recordSandboxLedgerMovement`), incrementa `persistenceErrors` y no confirma movimientos no persistidos.
  2. **Redis no disponible (`REDIS_UNAVAILABLE`):** `isTokenRevoked` falla cerrado (`true`), `revokeSessionToken` lanza `REDIS_FAIL_CLOSED_AUTH`, y la caché no crítica (`getCacheJson`) retorna `null` sin romper transacciones financieras.
  3. **Error durante transacción / saldo insuficiente:** `INSUFFICIENT_SANDBOX_BALANCE` impide saldos negativos y revierte sin alterar saldos.
  4. **Migración fallida / alterada / duplicada:** `ControlledMigrationRunner` detiene la ejecución antes de aplicar cambios (`MIGRATION_DUPLICATE_VERSION`, `MIGRATION_CHECKSUM_MISMATCH`, `MIGRATION_DESTRUCTIVE_BLOCKED`).
  5. **Driver `pg` / `DATABASE_URL` ausente en producción:** `createDatabasePool(..., { strict: true })` falla cerrado (`DATABASE_FAIL_CLOSED`).
- **Escenarios bloqueados por ausencia de servidor vivo:** pool agotado real sobre red TCP y restauración incompleta real con `pg_restore`.
