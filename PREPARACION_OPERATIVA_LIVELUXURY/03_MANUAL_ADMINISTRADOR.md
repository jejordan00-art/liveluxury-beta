# 03. Manual del Administrador (`ADMIN` / `SUPER_ADMIN`)

- **Objetivo:** Supervisar operación de beta privada, gestionar invitaciones, revisar KYC sandbox, atender escalamientos y auditar conciliación sandbox.
- **Permisos necesarios:** Rol `ADMIN` (o `SUPER_ADMIN` para seguridad crítica `Fase 133`).
- **Pasos operativos:**
  1. Verificar salud (`/health`) y revisar tickets `ESCALATED` / `CRITICAL` en `SupportOperationsHub`.
  2. Emitir o revocar invitaciones beta (`POST /api/v1/controlled-beta/invitations*`) únicamente tras aprobación.
  3. Revisar solicitudes KYC sandbox (`handleAdminReviewKyc`) sin descargar ni copiar documentos reales.
  4. Ejecutar conciliación sandbox (`reconcileAll`) y consultar bitácora (`getAuditLog`).
- **Acciones prohibidas:** Activar pagos reales, alterar saldos fuera de sandbox, borrar auditoría (`403 IMMUTABLE_AUDIT_LOG`), compartir credenciales.
- **Evidencia:** Registro automático en `audit_logs` / bitácora inmutable.
