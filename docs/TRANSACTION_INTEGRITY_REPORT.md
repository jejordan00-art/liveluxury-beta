# Reporte de Integridad Transaccional

- Cada asiento del ledger se sella con hash SHA-256 inmutable (`integrityHash`) sobre `(entryId, userId, operationRef, tokensDelta, amountCentsUsd, timestampUtc)`. Prohibidas ediciones silenciosas.
