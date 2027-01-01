# 10. Seguridad de la Información

## Controles Técnicos Verificados
- **Autenticación y Sesiones:** `ENFORCE_STRICT_SESSION_AUTH=true`, cookie `HttpOnly` `platform_session`, revocación en `/api/v1/auth/logout`, bloqueo de escalación por query (`?role=ADMIN`, `?role=SUPER_ADMIN`, `?role=MODEL`) y bloqueo de auto-registro privilegiado (`403 FORBIDDEN_ROLE`).
- **Autorización (RBAC/IDOR/BOLA):** Aislamiento validado en los 6 roles (`VIEWER`, `MODEL`, `STUDIO`, `MODERATOR`, `ADMIN`, `SUPER_ADMIN`) sobre `/api/v1/users/dashboard`, `/api/v1/studios/overview`, `/api/v1/admin/macro-overview`, `/api/v1/customer-support/tickets`, `/api/v1/legal/history` y transacciones de pago.
- **Cabeceras HTTP y Pentest Controlado:** `applySecurityHeaders` (`Permissions-Policy`, `CSP`, `HSTS`), protección contra path traversal (`404`) y paridad anti-enumeración (`401`).
- **Cifrado y Secretos:** `SUMSUB_WEBHOOK_SECRET`, `INTERNAL_AI_API_KEY`, `APP_SECRET` y `JWT_SECRET` sin valores por defecto permitidos en `NODE_ENV=production`; `redactLogPayload` en `DataGovernanceEngine`.
- **Auditoría inmutable:** Bitácora administrativa inmutable en `OperationalSafetyService` y `SupportOperationsHub`.

## Riesgos Críticos que Bloquean Lanzamiento Comercial
- **Infraestructura GCP / Backups / Recuperación en vivo (`PROD-01`):** No auditada ni aprovisionada en vivo (Cloud SQL PostgreSQL 16, Redis 7, Secret Manager, backups y restore reales pendientes; `gcloud`/`docker` ausentes localmente).
- **Escaneos CI/CD externos:** Semgrep, Trivy y OWASP ZAP configurados en `.github/workflows/ci-release-pipeline.yml`, pendientes de ejecución en pipeline remoto.
- **Estado:** Controles de aplicación `PASS` en sandbox; infraestructura cloud y backups en vivo `BLOCKED`.
