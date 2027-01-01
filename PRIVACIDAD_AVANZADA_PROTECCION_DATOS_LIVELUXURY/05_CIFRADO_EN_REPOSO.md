# 05. Cifrado en Reposo

| Capa | Implementado en código / diseño | Estado en nube en vivo |
| --- | --- | --- |
| **Base de datos (PostgreSQL)** | Esquema + RLS (`002_least_privilege_rls.sql`) y hashes HMAC en `verifications` | Cifrado de disco/KMS en Cloud SQL pendiente (`PROD-01` -> `BLOCKED`) |
| **A nivel de campo / hash** | `scrypt` en `password.ts`, hashes HMAC en KYC, `SHA-256` en contratos agencia/activos | `PASS` (biblioteca estándar `node:crypto`) |
| **Backups** | `BusinessContinuityOrchestrationEngine` (`AES-256-GCM`) y `DisasterRecoveryEngine` (`SHA-256`) | Lab `PASS`; backups Cloud SQL/GCS pendientes (`PROD-01`) |
| **Redis / Logs** | TTL en `redis-adapter.ts`, `redactLogPayload` en `DataGovernanceEngine` | Memorystore en vivo pendiente (`PROD-01`) |
