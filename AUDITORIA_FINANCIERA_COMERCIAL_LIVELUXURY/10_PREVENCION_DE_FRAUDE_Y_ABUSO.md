# 10. Prevención de Fraude y Abuso

- **Hallazgo FIN-08 (HIGH / FIXED):** Controles contra manipulación de parámetros de pago, replays de webhooks, eventos fuera de orden y tarjetas crudas.
- **Archivo afectado:** `apps/api/src/payments/commercial-payment-orchestrator.ts`, `apps/api/src/ledger/ledger-engine.ts`, `apps/api/src/ledger/commercial-financial-audit.test.ts`.
- **Evidencia:**
  - `initiateRecharge` con `rawCardNumber` es rechazado con HTTP `400`.
  - `handleProviderWebhook` rechaza firmas HMAC inválidas (`401`), deduplica `eventId`, ignora eventos fuera de orden (`ignoredOutOfOrder: true`) y rechaza alteración de monto/moneda (`422`).
  - `LedgerEngine` rechaza `idempotencyKey` duplicados y evita saldos negativos.
- **Estado:** `FIXED` (controles antifraude externos de red/pasarela pendientes -> `OPEN` para fase comercial).
