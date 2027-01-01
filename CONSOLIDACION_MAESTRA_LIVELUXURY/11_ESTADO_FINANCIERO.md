# 11. Consolidación Financiera

- **Modo activo verificado:** `PAYMENT_MODE=sandbox`, `REAL_PAYMENTS_ENABLED=false` (confirmado en `render.yaml` y en pruebas).
- **Integridad probada (`commercial-financial-audit.test.ts` `3/3` PASS):**
  - Precisión entera en `LedgerEngine` (cero pérdida en propinas impares `7+13+1=21` -> `18` modelo + `3` comisión) y suma cero contable.
  - Rechazo HTTP `400` a montos decimales/negativos y a `rawCardNumber`.
  - Validación HMAC de webhooks CCBill/Segpay, deduplicación por `eventId`, rechazo de discrepancia monto/moneda (`422`), mapeo `purchaseId` + `rebill_declined` -> `PAST_DUE`.
  - Aislamiento RBAC/BOLA de 6 roles en consultas de intención y conciliación (`403` vs `200`).
  - `platform_showcase.html` e `index.html` limpios de `750 TEST` y `Probar Recarga Válida` (`Count: 0`).
- **Impedimento comercial:** Sin contratos ni credenciales productivas CCBill/Segpay (`PROD-02` -> `BLOCKED`).
