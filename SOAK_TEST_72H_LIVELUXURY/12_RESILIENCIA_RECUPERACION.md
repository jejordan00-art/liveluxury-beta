# 12. Resiliencia y Recuperación

- **Verificado en código/suites previas:** `RealtimeOpsRecovery133Engine` (`Fase 133`), `postgres-adapter.ts` (`strict=true` fail-closed), `ComplianceController` (`503` si KYC `UNCONFIGURED`), `NoopSandboxEmailAdapter`.
- **Caídas simuladas durante 72 h (reinicio continuo, reconexión PG/Redis/LiveKit):** **`BLOCKED`** (`PROD-01`, `PROD-03`) / **`NOT_EXECUTED`**.
