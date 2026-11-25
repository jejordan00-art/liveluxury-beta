# Reporte de Prevención de Doble Gasto Concurrente

- `spendTokensAtomic` aplica bloqueo transaccional por cuenta (`activeSpendLocks`) y validación de saldo derivado (`INSUFFICIENT_TOKEN_BALANCE`), impidiendo doble gasto.
