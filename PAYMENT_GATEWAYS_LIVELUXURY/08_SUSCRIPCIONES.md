# 08 — Suscripciones y Pagos Recurrentes

Implementado en `CommercialPaymentOrchestrator` (`createSubscription` y `handleProviderWebhook`):
- **Estados:** `PENDING`, `ACTIVE`, `PAST_DUE`, `CANCELLED`, `EXPIRED`.
- **Sincronización estricta con el proveedor:**
  - `PAYMENT_APPROVED` / `RENEWAL_SUCCESS` -> `ACTIVE`.
  - `PAYMENT_DECLINED` / `RENEWAL_FAILED` -> `PAST_DUE` (no se mantiene activa sin pago confirmado).
  - `SUBSCRIPTION_CANCELLED` / `REFUND` / `CHARGEBACK` -> `CANCELLED`.
