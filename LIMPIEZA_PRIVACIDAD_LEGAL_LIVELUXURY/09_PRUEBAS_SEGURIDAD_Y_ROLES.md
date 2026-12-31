# 09 — Pruebas de Seguridad, RBAC y BOLA/IDOR

- **`apps/api/src/legal/legal-acceptance.test.ts`:**
  - Rechazo de aceptación implícita (`400`), registro de aceptación explícita (`201`), aislamiento BOLA/IDOR en historial (`403` para otro `VIEWER`, `200` para `ADMIN`), rechazo de mutación (`403`), actualización de versión solo por `ADMIN`/`SUPER_ADMIN` (`403` a `VIEWER`) y detección automática de re-aceptación pendiente.
- **`apps/api/src/ledger/ledger-controller.test.ts` & `financial-audit.test.ts`:**
  - `handleFaucet()` bloqueado (`403 FORBIDDEN_ROLE`) para `VIEWER` y `MODEL`, permitido (`201`/`200` idempotente) solo para `ADMIN`/`SUPER_ADMIN`.
  - Concurrencia de 20 propinas simultáneas sin doble gasto ni saldo negativo.
- **`apps/web/src/features/wallet/wallet-client.test.ts`:**
  - `requestFaucet` bloqueado para `VIEWER` (`null`) y funcional para `ADMIN`; billetera normal de usuario (`syncBalance`, `sendTip`, `fetchTransactions`) operativa.
