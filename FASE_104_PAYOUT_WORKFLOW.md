# FASE 104 — Flujo de Liquidaciones, Lotes Sandbox y Comprobantes

- **Máquina de 12 Estados:** `OPEN -> CALCULATING -> VALIDATING -> READY_FOR_REVIEW -> ON_HOLD -> APPROVED -> CLOSED -> PAYMENT_PENDING -> PARTIALLY_PAID -> PAID / FAILED / RECONCILIATION_REQUIRED`.
- **Cierre Inmutable:** Al pasar a `CLOSED`, `locked = true` rechaza recálculos arbitrarios con `HTTP 409 PERIOD_LOCKED_IMMUTABLE`.
- **Lotes y Webhooks Sandbox:** `createPayoutBatch` agrupa liquidaciones cerradas/aprobadas; `processBatchPayoutWebhook` es idempotente y soporta `PARTIALLY_PAID` y `TIMEOUT` sin reenvío inseguro.
- **Comprobantes:** `generateInternalReceipt` emite comprobantes etiquetados como `INTERNAL_RECEIPT_SANDBOX_NOT_BANK_CONFIRMATION`.
