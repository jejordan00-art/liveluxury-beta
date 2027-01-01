# 06. PostgreSQL y Escalabilidad de Datos

- **Implementado en `packages/database/`:** `schema.sql` (26 tablas), migraciones `001` (5 índices) y `002` (`NOBYPASSRLS`, `FORCE ROW LEVEL SECURITY`), y `postgres-adapter.ts` (`withRlsTransaction`).
- **Estado en vivo:** **`BLOCKED`** (`PROD-01`). Sin instancia Cloud SQL activa para medir `EXPLAIN ANALYZE`, pool de conexiones ni crecimiento de tablas bajo carga.
- **Criterio de crecimiento:** Mantener paginación obligatoria en listados y evaluar particionamiento de `ledger_transactions` o réplicas de lectura únicamente cuando exista evidencia de volumen en producción.
