# 05 — Integración con Node.js (Pool, Timeouts, RLS y Fail-Closed)

## Módulos Implementados/Actualizados
1. **`packages/database/db-config.ts`:**
   - Resuelve perfiles aislados por entorno (`development`, `test`, `staging`, `production`).
   - Configura `sslEnabled` obligatorio en `staging`/`production`, `sslRejectUnauthorized: true` en `production`, límites de pool (`maxConnections`: 5 dev, 10 staging, 20 prod), `connectionTimeoutMillis: 5000`, `idleTimeoutMillis: 30000` y `statementTimeoutMillis: 10000..15000`.
2. **`packages/database/postgres-adapter.ts`:**
   - Añade `withRlsTransaction(rls, callback)` usando consultas parametrizadas `SELECT set_config('app.current_*', $1, true)` para propagar usuario, rol y estudio únicamente dentro de la transacción activa.
   - Añade modo estricto (`strict: true` en `production`) que lanza `DATABASE_FAIL_CLOSED` si falta `DATABASE_URL` o el driver `pg`, evitando silenciosamente caer a memoria en producción.
   - Conserva `createDatabasePool()` compatible con los repositorios existentes (`postgres-ledger-repository.ts`, `postgres-kyc-repository.ts`).
3. **`packages/database/redis-adapter.ts`:**
   - Implementa `RedisAdapter` / `MemoryRedisAdapter` y `createRedisAdapter()` con prefijos por entorno, TTL, revocación de tokens, rate-limit y cierre ordenado (`close()`).
