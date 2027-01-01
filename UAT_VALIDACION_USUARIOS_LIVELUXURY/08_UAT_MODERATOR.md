# 08. UAT del MODERATOR

| ID | Objetivo | Resultado esperado | Resultado obtenido | Estado |
| --- | --- | --- | --- | --- |
| `UAT-MOD-01` | Autenticación `MODERATOR` | Login `200` (`role: MODERATOR`) | Verificado en `uat-six-roles.test.ts` | `PASS` |
| `UAT-MOD-02` | Resolución de denuncias con auditoría | `moderateReport` -> `200` (`ACTION_TAKEN`) con registro en bitácora | Verificado en `uat-six-roles.test.ts` | `PASS` |
| `UAT-MOD-03` | Restricción sobre finanzas y administración | `GET /api/v1/admin/macro-overview` -> `403`, `POST /api/v1/ledger/faucet` -> `403` | Verificado (`403`) | `PASS` |
