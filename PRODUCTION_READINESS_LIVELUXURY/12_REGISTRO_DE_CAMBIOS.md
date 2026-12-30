# 12 — Registro de Cambios (`feature/production-readiness-implementation`)

Base: `master` @ `e9da6af`

1. **Capa de correo transaccional desacoplada (`apps/api/src/notifications/email-transport.ts`, `email-transport.test.ts`):**
   - Implementados `EmailProviderAdapter`, `NoopSandboxEmailAdapter` y `TransactionalEmailService` con deduplicación por `eventId`, escape HTML y matriz `TEMPLATE_ALLOWED_ROLES`.
2. **Validación de mayoría de edad en historial financiero (`apps/api/src/ledger/ledger-controller.ts`):**
   - Corregido `handleGetTransactions` para exigir `session.isAgeVerified === true` (`403 AGE_VERIFICATION_REQUIRED`), alineándolo con `handleGetBalance`, `handleFaucet` y `handleTip`.
3. **Pruebas límite y cobertura Auth/Ledger/DB (`apps/api/src/ledger/ledger-controller.test.ts`):**
   - Añadidas aserciones `401`/`403`/`400`/`404` en todos los endpoints de `LedgerController`. Cobertura medida en Auth/Ledger/DB: **88.37%** líneas.
4. **Gates de seguridad en CI/CD (`.github/workflows/ci-release-pipeline.yml`):**
   - Añadidos jobs `semgrep/semgrep-action@v1` (`p/security-audit`) y `aquasecurity/trivy-action@0.28.0` (`CRITICAL,HIGH`, `exit-code: '1'`).
5. **Documentación de cierre (`PRODUCTION_READINESS_LIVELUXURY/`):**
   - Generados los 14 entregables de remediación, arquitectura externa y dictamen de producción.
