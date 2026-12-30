# 05 — Infraestructura PostgreSQL 16 y Redis 7

**Estado de provisión en GCP:** `BLOCKED` (sin instancias Cloud SQL / Memorystore provisionadas; preparación en código completada en `D301`).

- **Conectividad:** VPC privada (`Serverless VPC Access`) sin IP pública en Cloud SQL ni Memorystore; TLS obligatorio (`sslmode=require`, `rediss://`).
- **Node.js Pool y Fail-Closed:** `packages/database/db-config.ts` y `postgres-adapter.ts` (`maxConnections`, `connectionTimeoutMillis: 5000`, `statementTimeoutMillis`, `withRlsTransaction`, `DATABASE_FAIL_CLOSED` en producción).
- **Redis Fail-Closed:** `packages/database/redis-adapter.ts` nunca almacena saldos financieros ni desactiva `ENFORCE_STRICT_SESSION_AUTH=true`.
- **Referencia completa:** `POSTGRESQL_REDIS_LIVELUXURY/`.
