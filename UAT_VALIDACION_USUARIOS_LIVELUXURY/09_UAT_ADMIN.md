# 09. UAT del ADMIN

| ID | Objetivo | Resultado esperado | Resultado obtenido | Estado |
| --- | --- | --- | --- | --- |
| `UAT-ADM-01` | Acceso a `GET /api/v1/admin/macro-overview` | `200` para `ADMIN` | Verificado en `uat-six-roles.test.ts` | `PASS` |
| `UAT-ADM-02` | Notas internas ocultas al usuario y faucet sandbox | `addInternalNote` -> `200` (usuario ve `[]`), `handleFaucet` -> `201` | Verificado en `uat-six-roles.test.ts` | `PASS` |
| `UAT-ADM-03` | Inmutabilidad de auditoría y límite frente a `SUPER_ADMIN` | `deleteAuditEntry` -> `403`, `getSuperAdminSecurityView` -> `403` | Verificado (`403` en ambos) | `PASS` |
