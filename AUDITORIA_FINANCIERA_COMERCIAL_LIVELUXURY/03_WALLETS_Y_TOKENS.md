# 03. Wallets y Tokens

- **Hallazgo FIN-01 (LOW / FIXED):** Validación de conservación contable de doble partida en billeteras (`system:faucet`, `VIEWER`, `MODEL`, `platform:commission`).
- **Archivo afectado:** `apps/api/src/ledger/ledger-engine.ts`, `apps/api/src/ledger/commercial-financial-audit.test.ts`.
- **Evidencia:**
  - `getWalletBalance(userId)` y `getBalance(accountId)` mantienen consistencia exacta de suma cero (`system:faucet` + wallets de usuarios + `platform:commission === 0`).
  - `creditFaucet` y `processTip` operan únicamente con créditos enteros positivos y rechazan montos decimales o negativos (`400`).
- **Estado:** `FIXED` (verificado en pruebas unitarias en modo sandbox).
