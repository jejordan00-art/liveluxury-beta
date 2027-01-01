# 12. Dashboard de Operaciones (Métricas Reales vs No Disponibles)

| Indicador | Fuente de datos real | Cálculo / Permisos | Disponibilidad actual |
| --- | --- | --- | --- |
| Salud de servicios (`/health`) | `apps/api/src/main.ts` | Estado HTTP `200`; `ADMIN`/`SUPER_ADMIN` | Disponible |
| Tickets abiertos / por estado | `SupportOperationsHub.getOperationalMetrics` | Conteo por estado/categoría; `ADMIN` | Disponible (Sandbox) |
| Reportes y acciones de moderación | `OperationalSafetyService.getAuditLog` | Conteo de reportes/resoluciones; `MODERATOR`/`ADMIN` | Disponible (Sandbox) |
| Estado de invitaciones y cohortes | `ControlledBetaLaunchEngine.getBetaOverview` | Participantes activos/cupos; `ADMIN` | Disponible (Sandbox) |
| Estado flags sandbox | `render.yaml` / env runtime | Valores booleanos/modo; `ADMIN` | Disponible |
| Usuarios/sesiones persistentes en Cloud SQL/Redis | `packages/database/*` | Consultas DB/Redis en vivo; `ADMIN` | **NO DISPONIBLE (`PROD-01` `BLOCKED`)** |
| Entregabilidad SMTP real | `EmailQueueAndSecurityService` | Webhooks proveedor SMTP; `ADMIN` | **NO DISPONIBLE (`PROD-03` `BLOCKED`)** |
