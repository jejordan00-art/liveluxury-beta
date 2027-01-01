# 06. Suscripciones y Membresías

- **Hallazgo FIN-04 (MEDIUM / FIXED):** Transición de estado de suscripción ante renovación fallida (`rebill_declined` -> `RENEWAL_FAILED` -> `PAST_DUE`).
- **Archivo afectado:** `apps/api/src/payments/commercial-payment-orchestrator.ts`, `apps/api/src/subscriptions-billing/subscriptions-billing-engine.ts`, `apps/api/src/ledger/commercial-financial-audit.test.ts`.
- **Evidencia:**
  - Al recibir un webhook `rebill_declined` firmado con `purchaseId` correspondiente a la suscripción, `CommercialPaymentOrchestrator.handleProviderWebhook` transiciona la suscripción a `PAST_DUE` y devuelve HTTP `200`.
- **Estado:** `FIXED` (verificado en modo sandbox).
