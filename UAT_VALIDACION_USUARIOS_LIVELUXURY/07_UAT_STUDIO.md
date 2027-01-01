# 07. UAT del STUDIO

| ID | Objetivo | Resultado esperado | Resultado obtenido | Estado |
| --- | --- | --- | --- | --- |
| `UAT-STU-01` | Autenticación `STUDIO` | Login `200` (`role: STUDIO`) y cookie `HttpOnly` | Verificado en `uat-six-roles.test.ts` | `PASS` |
| `UAT-STU-02` | Aislamiento multi-estudio en soporte | `studio_b` intentando consultar ticket de `studio_a` recibe `403` | Verificado (`getTicket -> 403`) | `PASS` |
| `UAT-STU-03` | Restricción sobre administración y faucet | `GET /api/v1/admin/macro-overview` -> `403`, `POST /api/v1/ledger/faucet` -> `403` | Verificado (`403`) | `PASS` |
