# 05 — Ajustes Backend RBAC y Protección BOLA/IDOR

1. **`apps/api/src/ledger/ledger-controller.ts`:**
   - `handleFaucet()` ahora exige `session.role === 'ADMIN' || session.role === 'SUPER_ADMIN'` (retorna `403 FORBIDDEN_ROLE` a `VIEWER`, `MODEL`, `STUDIO` y `MODERATOR`), manteniendo intactos `creditFaucet()`, `TEST_FAUCET`, `SYSTEM_FAUCET` e integridad del ledger en `ledger-engine.ts`.
2. **`apps/api/src/main.ts`:**
   - Corregido el cableado hacia `ledgerController.handleFaucet`, `handleTip` y `handleGetTransactions`, y montado `POST /api/wallet/faucet` con la misma restricción administrativa.
   - Montados `/api/v1/legal/documents`, `/api/v1/legal/accept` y `/api/v1/legal/history`.
3. **`apps/api/src/legal/legal-acceptance.ts`:**
   - Servicio de aceptación legal explícita con historial inmutable, protección BOLA/IDOR (`403 FORBIDDEN_FOREIGN_LEGAL_HISTORY`) y rechazo de mutación histórica (`403 IMMUTABLE_LEGAL_HISTORY`).
