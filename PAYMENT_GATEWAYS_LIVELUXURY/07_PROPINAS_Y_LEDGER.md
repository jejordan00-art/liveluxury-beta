# 07 — Propinas y Ledger Contable

- Las propinas utilizan `LedgerEngine.processTip` (reparto 80% creadora / 20% plataforma, validación de saldo suficiente `402`, prohibición de auto-propina `400` e idempotencia estricta).
- En la prueba de concurrencia de `commercial-payment-orchestrator.test.ts` se ejecutaron **20 propinas simultáneas** (`Promise.all`) sobre un saldo inicial de `200` créditos (`5` créditos c/u): saldo final espectador `100`, saldo final modelo `80` (80% exacto), `0` dobles gastos ni saldos negativos.
