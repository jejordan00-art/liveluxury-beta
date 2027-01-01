# 01 — Auditoría del Almacenamiento Actual

**Fecha:** 2027-01-01  
**Rama:** `feat/cleanup-privacy-legal-rbac` (base `7d0a1e5`)

## Matriz de Almacenamiento Identificada en el Código

| Módulo | Almacenamiento Actual | Riesgo | Persistencia Necesaria |
| :--- | :--- | :--- | :--- |
| **Usuarios y Contraseñas** (`apps/api/src/auth/auth-service.ts`) | `Map` en memoria (`usersDatabase`, `passwordHashes`, `failedAttempts`, `revokedTokens`, `loginAuditLog`) | Pérdida total al reiniciar proceso/contenedor | **PostgreSQL 16** (`users`) + **Redis 7** (sesiones revocadas / intentos) |
| **Wallet y Ledger** (`apps/api/src/ledger/ledger-engine.ts`) | `Map` en memoria (`transactions`, `idempotencyIndex`, `accountBalances`, `auditLog`) | Pérdida contable e imposibilidad de multi-instancia | **PostgreSQL 16** (`wallets`, `ledger_transactions`, `audit_logs` ACID) |
| **Soporte y Reclamaciones** (`apps/api/src/support-helpdesk/support-operations-hub.ts`) | `Map` en memoria (`tickets`, `claims`) | Pérdida de tickets y trazabilidad de reclamos | **PostgreSQL 16** (`support_tickets`, `financial_claims`) |
| **Moderación y Trust & Safety** (`apps/api/src/trust-safety/operational-safety-service.ts`) | `Map` / Arrays (`reports`, `restrictions`, `auditLog`, `failedAuthAttempts`) | Pérdida de bloqueos y sanciones al reiniciar | **PostgreSQL 16** (`safety_reports`, `user_restrictions`, `audit_logs`) |
| **Beta Privada e Incidentes** (`apps/api/src/controlled-beta/controlled-beta-engine.ts`) | `Map` / Arrays (`cohorts`, `invitations`, `participants`, `incidents`, `featureFlags`) | Pérdida de invitaciones redimidas e incidentes | **PostgreSQL 16** (`beta_invitations`, `beta_incidents`) |
| **Consentimientos Legales** (`apps/api/src/legal/legal-acceptance.ts`) | `Map` / Array (`currentDocuments`, `history`) | Pérdida de evidencia de aceptación legal | **PostgreSQL 16** (`legal_acceptances`) |
| **Caché y Rate Limiting** (`packages/database/redis-adapter.ts`) | `MemoryRedisAdapter` en memoria local | No compartido entre réplicas | **Redis 7** (`liveluxury:<env>:*` con TTL y `failClosedAuth`) |
