# 07 — Webhooks KYC Seguros (Sumsub y Veriff)

Implementado en `KycOrchestrator.processProviderWebhook` (`apps/api/src/compliance/kyc-orchestrator.ts`):
- **Firma criptográfica:** Verifica `HMAC-SHA256` con `timingSafeEqual`; peticiones sin firma o firma alterada retornan `401 INVALID_WEBHOOK_SIGNATURE`.
- **Idempotencia:** `processedEventIds` ignora eventos duplicados retornando `200 { duplicate: true }` sin alterar el estado.
- **Eventos fuera de orden:** Compara `eventTimestampMs < current.lastEventTimestampMs`; eventos atrasados retornan `200 { ignoredOutOfOrder: true }` sin degradar una verificación más reciente.
- **Aislamiento de cuenta:** Valida `applicantOwner.get(applicantId) === externalUserId` (`403 APPLICANT_ACCOUNT_MISMATCH`).
