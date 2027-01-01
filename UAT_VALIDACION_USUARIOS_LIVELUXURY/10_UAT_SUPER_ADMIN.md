# 10. UAT del SUPER_ADMIN

| ID | Objetivo | Resultado esperado | Resultado obtenido | Estado |
| --- | --- | --- | --- | --- |
| `UAT-SUP-01` | Autenticación y acceso global | Login `200`, `macro-overview` -> `200` | Verificado en `uat-six-roles.test.ts` | `PASS` |
| `UAT-SUP-02` | Vista de seguridad exclusiva (`Fase 133`) | `getSuperAdminSecurityView` permitido para `SUPER_ADMIN` | Retorna `criticalIncidents` correctamente | `PASS` |
| `UAT-SUP-03` | Protección contra acciones reales | `REAL_PAYMENTS_ENABLED=false`, `BROADCAST_ENABLED=false` intactos | Verificado en `render.yaml` | `PASS` |
