# 05. UAT del VIEWER

| ID | Objetivo | Resultado esperado | Resultado obtenido | Estado |
| --- | --- | --- | --- | --- |
| `UAT-VWR-01` | Registro web + login `HttpOnly` + logout | `POST /api/v1/auth/register` (`201`), login (`200`), sesión (`200`), logout revoca (`401`) | Verificado en navegador (`POST /api/v1/auth/register -> 201`) y en `uat-six-roles.test.ts` | `PASS` |
| `UAT-VWR-02` | Exploración `#view-discover` y billetera `#view-wallet` | `0` errores JS, `4/4` imágenes con `alt`, `#admin-only-wallet-tools` oculto | Verificado en `1920x1080` y `360x800` (`adminVisOnWallet: false`) | `PASS` |
| `UAT-VWR-03` | Comunicación, bloqueo y denuncia privada | Bloqueo (`201`), denuncia (`201`), consulta ajena bloqueada (`403`) | Verificado en `uat-six-roles.test.ts` | `PASS` |
| `UAT-VWR-04` | Finanzas sandbox y restricciones | Propina `10` -> `8` modelo / `2` comisión; bloqueo en faucet (`403`) y `macro-overview` (`403`) | Verificado en `uat-six-roles.test.ts` | `PASS` |
