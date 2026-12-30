# 01 — Auditoría del Módulo Financiero Existente

- **Controladores y Motores Existentes:**
  - `apps/api/src/ledger/ledger-engine.ts` y `ledger-controller.ts`: contabilidad de doble entrada (`creditFaucet`, `processTip` 80/20, `processReversal`), idempotencia y validación `401`/`403` (`isAgeVerified`).
  - `apps/api/src/payments/payments-controller.ts`, `conditional-payments-engine.ts` y `adult-gateways.ts`: intenciones condicionales, kill-switch y precios quincenales.
  - `packages/database/postgres-ledger-repository.ts`: persistencia atómica PostgreSQL.
- **Brecha Cubierta en esta Iteración:** Se integró `CommercialPaymentOrchestrator` (`apps/api/src/payments/commercial-payment-orchestrator.ts`) con adaptadores diferenciados `CCBillGatewayAdapter` (MD5 digest) y `SegpayGatewayAdapter` (HMAC-SHA256), suscripciones ligadas a estado del proveedor, reembolsos/contracargos sin destruir historial y rechazo explícito de PAN/CVV crudos.
