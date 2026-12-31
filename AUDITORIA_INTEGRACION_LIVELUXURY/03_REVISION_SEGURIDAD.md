# 03 — Revisión Independiente de Seguridad (RBAC, BOLA/IDOR, Sesiones)

| Control Auditado | Evidencia Verificada | Estado |
|---|---|---|
| `VIEWER` y `MODEL` bloqueados en `handleFaucet` | `403 FORBIDDEN_ROLE` (`ledger-controller.test.ts`, `financial-audit.test.ts`) | **PASS** |
| `strictAuth` y Cookie `HttpOnly` | `auth-http-security.test.ts` (`9/9` aprobadas) | **PASS** |
| Aislamiento BOLA/IDOR en historial legal | `403 FORBIDDEN_FOREIGN_LEGAL_HISTORY` para terceros; `200` para `ADMIN` (`legal-acceptance.test.ts`) | **PASS** |
| Inmutabilidad de historial legal y aceptación explícita | `400 EXPLICIT_ACCEPTANCE_REQUIRED` / `403 IMMUTABLE_LEGAL_HISTORY` | **PASS** |
| Re-aceptación tras cambio de versión | `bumpDocumentVersion` exclusivo `ADMIN`/`SUPER_ADMIN`; exige nueva aceptación | **PASS** |
| Flags de seguridad en `Dockerfile` | `ENFORCE_STRICT_SESSION_AUTH=true`, `PAYMENT_MODE=sandbox`, `REAL_PAYMENTS_ENABLED=false`, `BROADCAST_ENABLED=false` | **PASS** |
