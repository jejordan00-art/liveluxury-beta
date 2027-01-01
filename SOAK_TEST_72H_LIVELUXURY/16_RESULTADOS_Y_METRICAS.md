# 16. Resultados y Métricas Consolidadas

- **Duración real ejecutada del soak test completo de 72 h:** **`0 h` (`NOT_EXECUTED`)**.
- **Duración real de la sonda base local ejecutada:** `9 s` (`2027-01-01T21:17:57.786Z` a `2027-01-01T21:18:07.760Z`, `24,790` reqs, `0` errores) + verificación de idempotencia `3 s` (`6,336` reqs, `0` errores, `sandboxIdempotencyOk: true`).
- **Servicios probados en sonda:** API HTTP local (`bootstrap(0)`), `/health`, `/api/v1/auth/login`, `/api/v1/auth/session`, `/api/v1/legal/documents`, `LedgerEngine`.
- **Servicios bloqueados:** Cloud SQL PostgreSQL 16 (`PROD-01`), Redis 7 (`PROD-01`), LiveKit SFU/coturn (`PROD-03`), SMTP (`PROD-03`).
