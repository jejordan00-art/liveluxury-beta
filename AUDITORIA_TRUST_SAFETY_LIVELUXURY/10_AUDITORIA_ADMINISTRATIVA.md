# 10 — Auditoría Administrativa Inmutable

- **Trazabilidad obligatoria:** `OperationalSafetyService` registra `auditId`, `actorId`, `actorRole`, `action`, `resourceId`, `outcome`, `reason` y `createdAt`.
- **Inmutabilidad estricta:** `deleteAuditEntry()` rechaza con `403 IMMUTABLE_AUDIT_LOG` incluso si el solicitante es `ADMIN` o `SUPER_ADMIN`, dejando constancia del intento denegado (`ATTEMPT_DELETE_AUDIT_LOG`).
- **Acceso restringido:** `getAuditLog()` retorna `403 FORBIDDEN_ROLE` a `MODERATOR`, `STUDIO`, `MODEL` y `VIEWER`.
