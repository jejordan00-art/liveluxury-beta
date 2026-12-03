# FASE 117 — FLUJO DE TICKETS, ESTADOS, ADJUNTOS Y NOTIFICACIONES

1. **Estados Soportados:** `NEW`, `OPEN`, `IN_PROGRESS`, `WAITING_FOR_USER`, `WAITING_FOR_INTERNAL_TEAM`, `ESCALATED`, `RESOLVED`, `CLOSED`.
2. **Prioridades:** `LOW`, `NORMAL`, `HIGH`, `CRITICAL` (usuarios finales no pueden forzar `CRITICAL` arbitrariamente).
3. **Propiedad e Idempotencia:** `ownerId` fijado al actor autenticado en backend; `idempotencyKey` evita duplicados por reintento.
4. **Adjuntos Seguros:** Permitidos `.png`, `.jpg`, `.jpeg`, `.webp`, `.pdf`, `.txt`, `.log` con hash `SHA-256`; rechazados `.exe`, `.bat`, `.sh`, `.ps1`, `.js`, `MZ` (`HTTP 422`).
5. **Notificaciones:** Emitidas ante creación, respuesta, asignación, cambio de estado y escalamiento sin exponer datos bancarios ni contraseñas.
