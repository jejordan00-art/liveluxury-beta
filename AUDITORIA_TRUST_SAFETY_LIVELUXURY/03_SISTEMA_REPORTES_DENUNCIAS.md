# 03 — Sistema de Reportes y Denuncias (`OperationalSafetyService`)

Implementado en `apps/api/src/trust-safety/operational-safety-service.ts` complementando `TrustSafetyEngine`:
- **Categorías soportadas:** `HARASSMENT`, `IMPERSONATION`, `THREATS`, `FRAUD`, `PROHIBITED_CONTENT`, `ABUSIVE_BEHAVIOR`, `POLICY_VIOLATION`, `PRIVACY_ISSUE`, `SUSPICIOUS_ACTIVITY`.
- **Estados:** `PENDING`, `UNDER_REVIEW`, `ESCALATED`, `RESOLVED`, `REJECTED`.
- **Privacidad y Evidencia:** `getReport()` restringe lectura al denunciante original o personal autorizado (`MODERATOR`, `ADMIN`, `SUPER_ADMIN`), rechazando con `403 FORBIDDEN_FOREIGN_REPORT` a terceros.
