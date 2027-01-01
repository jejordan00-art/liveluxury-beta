# 16. Resiliencia bajo Carga

- **Degradación verificada en pruebas:**
  - Rate limiting (`RATE_LIMIT_MAX_PER_MIN`), `DisasterRecoveryEngine` (`circuit breaker`), `postgres-adapter.ts` (`strict=true` fail-closed), `ComplianceController` (`503` si KYC `UNCONFIGURED`).
- **Pendiente de prueba bajo carga real:** Caída de una instancia Cloud Run con clientes WS conectados, saturación de pool PostgreSQL y latencia elevada en Redis/LiveKit (`PROD-01`, `PROD-03` -> `BLOCKED`).
