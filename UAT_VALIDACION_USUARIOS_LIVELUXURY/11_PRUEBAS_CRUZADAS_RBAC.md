# 11. Pruebas Cruzadas RBAC / IDOR (Obligatorias)

| Caso cruzado | Resultado esperado | Resultado observado | Estado |
| --- | --- | --- | --- |
| Sin sesión -> `/api/v1/auth/session`, `/api/v1/legal/history` | `401` | `401` (tras corregir `UAT-BUG-01`) | `PASS` |
| `VIEWER` -> `/api/v1/studios/overview?studioId=studio_medellin_test` | `403` | `403` | `PASS` |
| `VIEWER`, `MODEL`, `STUDIO`, `MODERATOR` -> `/api/v1/admin/macro-overview` | `403` | `403` en los 4 roles | `PASS` |
| `VIEWER`, `MODEL`, `STUDIO`, `MODERATOR` -> `/api/v1/ledger/faucet` | `403` | `403` en los 4 roles | `PASS` |
| `STUDIO B` -> ticket de `STUDIO A` | `403` | `403` | `PASS` |
| `VIEWER 2` -> denuncia de `VIEWER 1` | `403` | `403` | `PASS` |
| `ADMIN` -> `getSuperAdminSecurityView` (`Fase 133`) | `403` | `403` | `PASS` |
