# Registro de Fuentes de Verdad Financiera

- **Ledger Inmutable Interno (`ledgerEntries`):** Fuente única de verdad para saldos derivados de tokens (`sum(credits) - sum(debits)`).
- **Webhooks Verificados HMAC (`providerEvents`):** Fuente externa de eventos de cobro; `AUTHORIZED` no equivale a `SETTLED`.
- **Liquidaciones de Retiro (`payouts`):** Aprobación interna no equivale a pago liquidado (`PENDIENTE_DE_LIQUIDACION`).
