# 01. Auditoría Operativa y Administrativa — LiveLuxury Beta (PROMPT 39)

- **Rama:** `feat/cleanup-privacy-legal-rbac` (`master` intacto en `cea3762`)
- **Flags obligatorios preservados:** `ENFORCE_STRICT_SESSION_AUTH=true`, `PAYMENT_MODE=sandbox`, `REAL_PAYMENTS_ENABLED=false`, `BROADCAST_ENABLED=false`.

## Estado Operativo Actual
- **Panel administrativo y RBAC:** Protegido en backend para los 6 roles (`VIEWER`, `MODEL`, `STUDIO`, `MODERATOR`, `ADMIN`, `SUPER_ADMIN`); `ADMIN` no accede a funciones exclusivas de `SUPER_ADMIN` (`getSuperAdminSecurityView` -> `403`).
- **Soporte (`SupportOperationsHub`):** `12` categorías en Centro de Ayuda, tickets con estados (`OPEN`, `IN_PROGRESS`, `WAITING_FOR_USER`, `ESCALATED`, `RESOLVED`, `CLOSED`), prioridades (`CRITICAL`, `HIGH`, `MEDIUM`, `LOW`), notas internas ocultas y aislamiento multi-estudio (`15/15 PASS`).
- **Moderación y Trust & Safety (`OperationalSafetyService`):** Denuncias privadas (`403` a terceros), bloqueos en backend, moderación proporcional y auditoría inmutable (`403 IMMUTABLE_AUDIT_LOG`).
- **Limitaciones externas:** Correo SMTP real (`PROD-03`), KYC productivo (`PROD-03`), pasarelas reales (`PROD-02`) y Cloud SQL/Redis en vivo (`PROD-01`) permanecen `BLOCKED`.
