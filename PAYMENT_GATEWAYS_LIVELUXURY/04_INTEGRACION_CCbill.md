# 04 — Integración CCBill (Sandbox)

- **Adaptador:** `CCBillGatewayAdapter` en `apps/api/src/payments/commercial-payment-orchestrator.ts`.
- **Checkout alojado:** Genera URL FlexForms (`initialPrice`, `currencyCode=840`, `formDigest` MD5 con `CCBILL_SALT`, `customIntentId`).
- **Eventos soportados:** `NewSaleSuccess`, `NewSaleFailure`, `RenewalSuccess`, `RenewalFailure`, `Cancellation`, `Refund`, `Chargeback`, `Pending`.
- **Autenticación webhook:** Verificación MD5 digest con `CCBILL_SALT` mediante `timingSafeEqual`.
- **Pendiente externo:** Alta comercial CCBill, `CCBILL_SALT` y pruebas contra sandbox oficial de CCBill.
