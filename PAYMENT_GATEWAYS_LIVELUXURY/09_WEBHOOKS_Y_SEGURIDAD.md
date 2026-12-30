# 09 — Webhooks y Seguridad Transaccional

- **Autenticación diferenciada por proveedor:**
  - `CCBillGatewayAdapter.verifyWebhook`: Digest MD5 con `CCBILL_SALT` (`timingSafeEqual`).
  - `SegpayGatewayAdapter.verifyWebhook`: `HMAC-SHA256` con `SEGPAY_WEBHOOK_SECRET` (`timingSafeEqual`).
- **Controles de integridad:**
  - Idempotencia por `eventId` (`processedWebhookIds`).
  - Protección contra eventos fuera de orden (`eventTimestampMs < intent.lastEventTimestampMs`).
  - Validación de importe y moneda (`422 AMOUNT_OR_CURRENCY_MISMATCH`).
  - Rechazo de firma inválida (`401 INVALID_WEBHOOK_SIGNATURE`), garantizando que un evento falso nunca acredite saldo.
