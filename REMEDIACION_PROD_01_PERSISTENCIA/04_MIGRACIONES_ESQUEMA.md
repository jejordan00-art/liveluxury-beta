# 04 — Migraciones y Evolución del Esquema

- **Motor implementado:** `packages/database/migration-runner.ts` (`ControlledMigrationRunner`).
- **Capacidades verificadas:**
  - Ejecución ordenada por versión ascendente dentro de transacciones (`withTransaction`).
  - Registro en `schema_migrations` (`version`, `name`, `checksum_sha256`, `applied_at`).
  - Detección de versiones duplicadas (`MIGRATION_DUPLICATE_VERSION`).
  - Detección de alteraciones históricas (`MIGRATION_CHECKSUM_MISMATCH`).
  - Bloqueo por defecto de SQL destructivo (`DROP DATABASE`, `TRUNCATE TABLE`, `DROP TABLE users/wallets/ledger_transactions`) salvo autorización explícita (`MIGRATION_DESTRUCTIVE_BLOCKED`).
- **Nueva migración creada sin modificar `001` ni `002`:** `packages/database/migrations/003_operational_persistence_tables.sql` (+ `003_operational_persistence_tables.down.sql`).
