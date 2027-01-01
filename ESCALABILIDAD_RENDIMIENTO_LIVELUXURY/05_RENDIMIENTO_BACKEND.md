# 05. Rendimiento del Backend

- **Throughput y latencia local medidos:** Hasta `1,625.5 req/s` con `100` usuarios concurrentes (`p50=50.44 ms`, `p95=100.07 ms`, `0` errores) en endpoints ligeros (`/health`, `/api/v1/auth/session`, `/api/v1/legal/documents`).
- **Motor de perfilado y caché:** `Fase 40` (`apps/api/src/performance/*.test.ts`, `15/15 PASS`) incluye perfilador `p50`/`p95`/`p99` y analizador N+1.
- **Impedimento de escalado horizontal actual:** En modo sandbox sin Cloud SQL/Redis conectados, `AuthService`, `LedgerEngine`, `ControlledBetaLaunchEngine`, `LegalAcceptanceService`, `OperationalSafetyService`, `SupportOperationsHub` y `creatorPrivacyStore` mantienen estado en `Map`/`Set` locales de cada proceso.
