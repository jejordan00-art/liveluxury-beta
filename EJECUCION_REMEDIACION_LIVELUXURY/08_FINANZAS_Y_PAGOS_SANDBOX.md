# 08. Finanzas y Pagos Sandbox

- **Suite verificada:** `apps/api/src/ledger/commercial-financial-audit.test.ts` (**3/3 PASS** en `59.4053ms`).
- **Controles confirmados:**
  - `PAYMENT_MODE=sandbox` y `REAL_PAYMENTS_ENABLED=false` intactos.
  - Precisión entera en `LedgerEngine` (propinas impares `7+13+1=21` -> `18` + `3`, suma cero exacta) y rechazo de decimales/negativos (`400`).
  - Rechazo de `rawCardNumber` (`400`), validación HMAC de webhooks CCBill/Segpay, rechazo de discrepancia monto/moneda (`422`), `rebill_declined` -> `PAST_DUE` vía `purchaseId` y RBAC 6 roles en `getIntent`/`reconcileAll`.
  - Ausencia de `750 TEST` y `Probar Recarga Válida` en UI pública (`Count: 0`).
- **Bloqueo externo:** Underwriting y credenciales reales CCBill/Segpay (`PROD-02`).
