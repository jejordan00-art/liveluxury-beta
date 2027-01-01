# 06. UAT del MODEL

| ID | Objetivo | Resultado esperado | Resultado obtenido | Estado |
| --- | --- | --- | --- | --- |
| `UAT-MDL-01` | Autenticación `MODEL` y KYC Sumsub sandbox | Login `200` (`role: MODEL`), `startVerificationSession` -> `201` | Verificado en `uat-six-roles.test.ts` | `PASS` |
| `UAT-MDL-02` | Recepción de propinas sandbox 80/20 | Propina de `10` créditos acredita `8` al modelo y `2` a `platform:commission` | `availableCredits === 8` verificado | `PASS` |
| `UAT-MDL-03` | Aislamiento frente a administración y faucet | `GET /api/v1/admin/macro-overview` -> `403`, `POST /api/v1/ledger/faucet` -> `403` | Verificado (`403` en ambos) | `PASS` |
| `UAT-MDL-04` | Verificación KYC y retiros reales | Dependientes de Sumsub/CCBill productivos | Marcado `BLOCKED` para producción (`PROD-02`, `PROD-03`) | `BLOCKED` (Prod) |
