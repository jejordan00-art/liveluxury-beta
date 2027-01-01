# 17. Seguridad durante el Escalado

- **Invariantes preservadas:** `ENFORCE_STRICT_SESSION_AUTH=true`, cookie `HttpOnly`, idempotencia en ledger/webhooks, RBAC en backend y `NOBYPASSRLS` en PostgreSQL.
- **Riesgo de carrera en múltiples instancias:** Si se despliegan `>= 2` réplicas **sin** conectar PostgreSQL (bloqueos transaccionales/idempotencia en DB) y Redis compartido (rate limit y revocación de tokens), cada réplica tendría estado aislado en memoria (`AuthService`, `LedgerEngine`). Por ello el escalado multi-instancia está bloqueado hasta resolver `PROD-01`.
