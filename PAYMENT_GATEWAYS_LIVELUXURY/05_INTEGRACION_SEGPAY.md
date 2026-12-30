# 05 — Integración Segpay (Sandbox)

- **Adaptador:** `SegpayGatewayAdapter` en `apps/api/src/payments/commercial-payment-orchestrator.ts`.
- **Checkout alojado:** Genera URL Segpay PayPage (`x-eticketid`, `amount`, `x-intent`, `x-user`) sin capturar PAN/CVV en LiveLuxury.
- **Eventos soportados:** `approved`, `declined`, `pending`, `cancelled`, `rebill_approved`, `rebill_declined`, `subscription_cancelled`, `refund`, `chargeback`.
- **Autenticación webhook:** Firma `HMAC-SHA256` con `SEGPAY_WEBHOOK_SECRET` verificada mediante `timingSafeEqual`.
- **Pendiente externo:** Alta comercial Segpay, `SEGPAY_WEBHOOK_SECRET` y pruebas contra sandbox oficial de Segpay.
