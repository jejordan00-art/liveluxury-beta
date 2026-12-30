# 02 — Integración con Sumsub (Sandbox)

- **Adaptador:** `SumsubKycAdapter` (`apps/api/src/compliance/kyc-orchestrator.ts`) y `SumsubVeriffAdapter` (`apps/api/src/compliance/sumsub-adapter.ts`).
- **Mapeo de Eventos:** `applicantPending -> PENDING`, `applicantOnHold -> MANUAL_REVIEW`, `GREEN -> VERIFIED` (si `ageVerified18Plus === true`, si no `MANUAL_REVIEW`), `RETRY -> RETRY_REQUIRED`, `RED -> REJECTED`, `documentExpired -> EXPIRED`.
- **Seguridad:** Firma HMAC-SHA256 verificada con `timingSafeEqual` y fallo cerrado (`SUMSUB_WEBHOOK_SECRET_REQUIRED_IN_PRODUCTION`) en `NODE_ENV=production`.
- **Pendiente Externo:** Contrato comercial Sumsub, `SUMSUB_APP_TOKEN` y `SUMSUB_WEBHOOK_SECRET` en Secret Manager.
