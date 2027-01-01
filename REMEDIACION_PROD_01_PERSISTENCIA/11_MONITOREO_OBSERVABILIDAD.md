# 11 — Monitoreo y Observabilidad de Persistencia

- **Indicadores implementados en código:**
  - `DatabasePool.checkHealth()` y `DatabasePool.getMetrics()` (`status`, `isRealDatabase`, `activeConnections`, `availableConnections`, `maxConnections`, `slowQueries`, `persistenceErrors`, `transactionFailures`, `avgLatencyMs`).
  - `RedisAdapter.checkHealth()` (`status`, `isRealRedis`, `available`, `commandErrors`, `lastErrorCode`, `lastLatencyMs`).
  - `DomainPersistenceRepository.getErrorCounters()` (`persistenceErrors`, `transactionFailures`).
  - `ControlledMigrationRunner.getAppliedMigrations()` (estado de migraciones).
- **Indicadores pendientes de infraestructura viva (no inventados):** último backup real y última restauración probada (`NO DISPONIBLE` hasta ejecutar `scripts/pg-backup-restore.sh` contra PostgreSQL 16 vivo).
