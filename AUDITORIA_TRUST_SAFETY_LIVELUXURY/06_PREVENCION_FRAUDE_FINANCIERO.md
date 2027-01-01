# 06 — Prevención de Fraude Financiero

- **Controles verificados:**
  - `LedgerController.handleFaucet` y `/api/wallet/faucet` restringidos a `ADMIN`/`SUPER_ADMIN` (`403 FORBIDDEN_ROLE`).
  - Idempotencia estricta en recargas, propinas (`20` concurrentes sin saldo negativo ni doble gasto) y webhooks `CCBill`/`Segpay`.
  - Validación de importe y moneda en backend (`422 AMOUNT_OR_CURRENCY_MISMATCH`), rechazo de PAN/CVV (`400`) y conservación de `PAYMENT_MODE=sandbox`, `REAL_PAYMENTS_ENABLED=false`.
