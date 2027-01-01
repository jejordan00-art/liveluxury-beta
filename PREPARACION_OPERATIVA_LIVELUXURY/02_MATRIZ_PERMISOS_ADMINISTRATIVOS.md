# 02. Matriz Real de Permisos Administrativos (6 Roles)

| Capacidad / Endpoint | `VIEWER` | `MODEL` | `STUDIO` | `MODERATOR` | `ADMIN` | `SUPER_ADMIN` |
| --- | --- | --- | --- | --- | --- | --- |
| Explorar / Billetera propia / Tickets propios | Sí | Sí | Sí (aislado estudio) | Sí | Sí | Sí |
| `POST /api/v1/auth/register` / `legal/accept` | Sí | Sí | Sí | No vía pública | Bloqueado (`403`) | Bloqueado (`403`) |
| `OperationalSafetyService.moderateReport` | `403` | `403` | `403` | **Sí (`200`)** | **Sí (`200`)** | **Sí (`200`)** |
| `SupportOperationsHub.updateTicketAdmin` / `addInternalNote` | `403` | `403` | `403` | `403` | **Sí (`200`)** | **Sí (`200`)** |
| `GET /api/v1/admin/macro-overview` | `403` | `403` | `403` | `403` | **Sí (`200`)** | **Sí (`200`)** |
| `POST /api/v1/ledger/faucet` / `reconcileAll` | `403` | `403` | `403` | `403` | **Sí (Sandbox)** | **Sí (Sandbox)** |
| `POST /api/v1/controlled-beta/invitations*` | `403` | `403` | `403` | `403` | **Sí (`201`/`200`)** | **Sí (`201`/`200`)** |
| `RealtimeOpsRecovery133Engine.getSuperAdminSecurityView` | `403` | `403` | `403` | `403` | `403` | **Sí (`200`)** |
| Borrar bitácora auditoría (`deleteAuditEntry`) | `403` | `403` | `403` | `403` | `403` | `403` (`IMMUTABLE`) |
