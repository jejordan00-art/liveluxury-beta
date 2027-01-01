# 05. Rendimiento del Backend

## Verificación de Motor de Rendimiento y Caché
- Suite `apps/api/src/performance/*.test.ts` (`Fase 40`): **15/15 PASS** (perfilado `p50`/`p95`/`p99`, detección N+1, caché con TTL y purga por patrón).
- **Medición real sobre servidor HTTP local (`bootstrap(0)`):**
  - `concurrency=1`: `499.3 req/s`, `p50=0.67ms`, `p95=1.65ms`.
  - `concurrency=10`: `1,796.5 req/s`, `p50=4.95ms`, `p95=8.91ms`.
  - `concurrency=25`: `2,476.6 req/s`, `p50=8.80ms`, `p95=18.41ms`, `0` errores.
- **Estado:** `PASS` en backend Node.js local; latencia contra Cloud SQL / Redis en vivo pendiente de entorno GCP (`BLOCKED`).
