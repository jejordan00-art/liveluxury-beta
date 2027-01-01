# 08 — Pruebas de Persistencia

- **Suite creada:** `packages/database/prod01-persistence-integration.test.ts` (combinada con `database-infra.test.ts` y `postgres-repository.test.ts`: **`16/16 PASS`**).
- **Cobertura verificada:**
  1. `buildPostgresPoolConfig` con variables `DATABASE_POOL_MIN`, `DATABASE_POOL_MAX`, `DATABASE_SSL`, `DATABASE_CONNECT_TIMEOUT`.
  2. `ControlledMigrationRunner` (orden ascendente, idempotencia, rechazo de duplicados, rechazo de alteración histórica, bloqueo de SQL destructivo).
  3. Persistencia de usuarios, roles, movimientos sandbox de wallet/ledger (idempotencia + no saldo negativo), tickets de soporte y reportes de moderación tras reinicio simulado del proceso (`DomainPersistenceRepository` recargando desde almacenamiento atómico en disco).
  4. **Nota honesta:** Se probó reinicio de proceso sobre almacenamiento atómico local, no reinicio de contenedor PostgreSQL 16 ni Redis 7 reales (`BLOCKED` en el host).
