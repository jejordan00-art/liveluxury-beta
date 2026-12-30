# 03 — Integración con Veriff (Sandbox)

- **Adaptador:** `VeriffKycAdapter` (`apps/api/src/compliance/kyc-orchestrator.ts`).
- **Mapeo de Eventos:** `approved -> VERIFIED` (exigiendo `ageVerified18Plus === true`), `declined -> REJECTED`, `resubmission_requested -> RETRY_REQUIRED`, `expired -> EXPIRED`, `review -> MANUAL_REVIEW`.
- **Seguridad:** Firma `HMAC-SHA256` verificada con `timingSafeEqual` y rechazo en producción sin `VERIFF_WEBHOOK_SECRET`.
- **Pendiente Externo:** Contrato comercial Veriff y credenciales en Secret Manager.
