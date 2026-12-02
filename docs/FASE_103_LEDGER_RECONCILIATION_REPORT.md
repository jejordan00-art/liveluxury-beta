# FASE 103 — Integridad del Ledger, Webhooks y Conciliación

- **Webhooks Idempotentes:** Eventos duplicados no acreditan tokens dos veces (`tokensCredited === 0`).
- **Aritmética Exacta en Centavos:** Distribución de ingresos (Modelo 80/20, Estudio 60/20/20, Agencia 55/20/15/10) calculada con enteros en centavos sin errores de punto flotante.
- **Reembolsos, Contracargos y Conciliación:** `recordRefundOrChargeback` preserva `originalEntryDeleted = false`; `runReconciliation` valida `discrepanciesDetected = 0` (`RECONCILED_SANDBOX`).
