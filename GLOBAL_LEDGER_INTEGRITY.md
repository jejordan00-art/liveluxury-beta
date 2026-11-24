# Integridad del Libro Mayor Global (Ledger SSOT)

- Toda transacción sandbox se sella con hash SHA-256 (`integrityHash`) sobre `(txId, userId, baseAmountUsd, tokensIssued, contractCommissionRate, timestampUtc)`.
- Verificado en pruebas unitarias e integración: cambiar la moneda de presentación (ej. `COP` -> `EUR`) **NO altera** saldos históricos, tokens emitidos ni comisiones pactadas.
