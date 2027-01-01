# 10. Protección de Información Financiera

- **Integridad:** `LedgerEngine` y `SettlementSchedulingPayoutEngine` operan con enteros (`availableCredits`, `amountUsdCents`, `netPayableCentsUsd`) y conservación de suma cero (`commercial-financial-audit.test.ts` `3/3 PASS`).
- **No almacenamiento de tarjetas:** `CommercialPaymentOrchestrator` rechaza `rawCardNumber` con HTTP `400`.
- **Aislamiento RBAC/BOLA:** `getIntent` (`403` ante terceros), `reconcileAll` y `handleFaucet` restringidos a `ADMIN`/`SUPER_ADMIN`; en modo sandbox (`PAYMENT_MODE=sandbox`, `REAL_PAYMENTS_ENABLED=false`).
