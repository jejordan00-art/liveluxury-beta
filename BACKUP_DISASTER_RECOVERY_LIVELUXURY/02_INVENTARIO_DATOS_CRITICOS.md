# 02. Inventario de Información Crítica

| Dato / Activo | Almacenamiento objetivo | Criticidad | Sensibilidad | Método de respaldo | Riesgo de pérdida actual |
| --- | --- | --- | --- | --- | --- |
| `users`, `creator_profiles`, `studios`, `studio_model_relationships` | PostgreSQL 16 (`schema.sql`) | CRITICAL | PERSONAL / CONFIDENTIAL | Snapshot Cloud SQL + WAL PITR (propuesto) | `BLOCKED` en vivo (en memoria en sandbox) |
| `wallets`, `ledger_transactions`, `settlements`, `user_subscriptions` | PostgreSQL 16 (`schema.sql`) | CRITICAL | FINANCIAL_SENSITIVE | Snapshot diario + PITR + idempotencia | `BLOCKED` en vivo (`PAYMENT_MODE=sandbox`) |
| `verifications` (hashes HMAC KYC), `audit_logs`, `infractions` | PostgreSQL 16 (`schema.sql`) | CRITICAL | IDENTITY_RESTRICTED / SECURITY_INFO | Snapshot inmutable + `TombstoneMarker` | `BLOCKED` en vivo |
| Sesiones, rate limiting, revocaciones JWT | Redis 7 (`redis-adapter.ts`) | HIGH | INTERNAL / SECURITY_INFO | Efímero con TTL; reconstruible por re-login | Reconstruible (no es fuente de verdad financiera) |
| Multimedia, evidencias, adjuntos soporte | Object Storage S3/GCS | HIGH | PRIVATE_MEDIA / CONFIDENTIAL | Versionado + cifrado en reposo (propuesto) | `BLOCKED` (sin bucket productivo) |
| Secretos (`APP_SECRET`, `JWT_SECRET`, `DATABASE_URL`, llaves) | GCP Secret Manager / Render env | CRITICAL | SECRETS_CREDENTIALS | Nunca en backups planos; rotación IAM | `BLOCKED` en GCP live (`PROD-01`) |
