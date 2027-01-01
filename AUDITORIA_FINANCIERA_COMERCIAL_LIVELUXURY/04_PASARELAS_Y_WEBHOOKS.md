# 04. Pasarelas y Webhooks (CCBill / Segpay)

- **Hallazgo FIN-02 (MEDIUM / FIXED):** Verificación de firma HMAC, deduplicación de `eventId`, rechazo de tarjeta cruda (`rawCardNumber` -> `400`), discrepancia de monto/moneda (`422 AMOUNT_OR_CURRENCY_MISMATCH`) y mapeo de webhooks Segpay (`purchaseId` + `rebill_declined`).
- **Archivo afectado:** `apps/api/src/payments/commercial-payment-orchestrator.ts`, `apps/api/src/payments/adult-gateways.ts`, `apps/api/src/ledger/commercial-financial-audit.test.ts`.
- **Evidencia:**
  - `SegpayGatewayAdapter.parseWebhook` extrae `d.purchaseId` como `subscriptionId` y mapea `rebill_declined` a `RENEWAL_FAILED`.
  - `handleProviderWebhook` verifica firma HMAC antes de procesar y rechaza discrepancias de `amountUsdCents` o `currency` con HTTP `422`.
- **Estado:** `FIXED` (en sandbox; credenciales productivas externas pendientes -> `BLOCKED` para producción).
