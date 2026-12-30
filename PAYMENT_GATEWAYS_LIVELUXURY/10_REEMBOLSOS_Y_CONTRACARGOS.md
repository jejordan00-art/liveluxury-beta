# 10 — Reembolsos, Contracargos y Conciliación

- **Inmutabilidad histórica:** Nunca se eliminan ni sobreescriben transacciones del ledger.
- **Trazabilidad contable:** Al recibir `REFUND` o `CHARGEBACK` en `handleProviderWebhook`, el sistema invoca `LedgerEngine.processReversal` creando un nuevo asiento inverso ligado al `ledgerTxId` original y lo registra en `intent.adjustmentTxIds`.
- **Conciliación:** `reconcileAll` (exclusivo para `ADMIN` y `SUPER_ADMIN`; `403` para roles menores) consolida total de intenciones, aprobadas y reembolsos/contracargos.
