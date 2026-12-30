# 05 — Estados Canónicos y Matriz de Permisos (6 Roles)

## 8 Estados Internos
`NOT_STARTED`, `PENDING`, `IN_REVIEW`, `VERIFIED`, `REJECTED`, `EXPIRED`, `RETRY_REQUIRED`, `MANUAL_REVIEW`.

## Reglas por Rol
| Rol | Requiere KYC para funciones restringidas | Puede aprobar/alterar KYC |
|---|---|---|
| `MODEL` | Sí (`VERIFIED` + `ageVerified18Plus`) para transmitir/cobrar | No (`403`) |
| `VIEWER` | Verificación 18+ obligatoria para funciones comerciales restringidas | No (`403`) |
| `STUDIO` | KYB empresarial (`STUDIO_KYB`) | No (`403` aprobar modelos propios) |
| `MODERATOR` | No aprueba KYC manualmente sin autorización específica | No (`403`) |
| `ADMIN` | Acceso a revisión manual con motivo obligatorio y auditoría | Sí (`submitManualReview` auditado) |
| `SUPER_ADMIN` | Acceso superior auditado | Sí (`submitManualReview` auditado) |
