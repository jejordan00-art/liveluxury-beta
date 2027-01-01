# 11. Finanzas Sandbox durante Soak

- **Sonda local (`sandboxIdempotencyOk: true`):** Validada idempotencia de `LedgerEngine.processTip` (mismo `idempotencyKey` devuelve la transacción original sin duplicar cargos y conserva `mBal + comm === 10`), con `PAYMENT_MODE=sandbox` y `REAL_PAYMENTS_ENABLED=false`.
- **Prueba continua de 72 h de movimientos financieros:** **`NOT_EXECUTED`** en vivo (y `BLOCKED` sobre PostgreSQL Cloud SQL `PROD-01`).
