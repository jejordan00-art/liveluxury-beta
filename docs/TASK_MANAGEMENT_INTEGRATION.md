# Integración de Gestión de Tareas Operativas

## 1. Estructura de Tareas de Estudio
- Cada tarea contiene: `id`, `studioId`, `title`, `description`, `assigneeId`, `priority` (`LOW`, `MEDIUM`, `HIGH`, `CRITICAL`), `status` (`TODO`, `IN_PROGRESS`, `IN_REVIEW`, `DONE`, `BLOCKED`) y `dueDateIso`.
- Trazabilidad: Vinculación opcional con proyectos de producción (`projectId`) o turnos de transmisión (`creatorId`).
- Notificaciones: Alertas al responsable asignado únicamente mediante canales laborales permitidos.
