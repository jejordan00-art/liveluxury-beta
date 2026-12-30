# 08 — Pruebas de Rendimiento y Concurrencia

**Estado de benchmark contra Cloud SQL/Memorystore en vivo:** `BLOQUEADA_EXTERNA` (sin instancias administradas provisionadas ni `gcloud`/`psql` disponibles localmente).

## Referencias de Auditoría Anteriores (Baselines)
- `/ledger/balance`: **p95 = 237.07 ms**
- Lecturas HTTP generales: **p95 = 198.44 ms**

## Qué se Verificó Localmente
- **Concurrencia / Atomicidad de Ledger y PostgreSQL Adapter (`packages/database/postgres-repository.test.ts` + `database-infra.test.ts`):**
  - Verificadas transacciones ACID simuladas, rechazo por fondos insuficientes, idempotencia de Faucet y propagación de contexto RLS `SET LOCAL` por transacción.
  - Verificado `MemoryRedisAdapter` para contadores concurrentes de rate-limit, revocación de tokens y expiración TTL (`4/4` pruebas aprobadas en `179.15 ms`).
- **Regla de Honestidad:** No se declara mejora de p95 en Cloud Run hasta ejecutar la prueba de carga comparativa contra Cloud SQL + Memorystore reales en staging.
