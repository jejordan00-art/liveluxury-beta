# FASE 108 — PRIVATE COMMUNICATION & STUDIO–MODEL ISOLATION (89.0)

## Canales Aislados
1. **MODEL ↔ VIEWER (`PRIVATE_MODEL_VIEWER`)**:
   - Acceso estricto únicamente a participantes (`channel.participants.includes(actorId)`).
   - Solicitudes (`PENDING` / `ACCEPTED` / `REJECTED`), bloqueos privados bidireccionales y notificaciones con `previewHidden: true`.
   - Prohibida la lectura indiscriminada por `STUDIO`, `MODERATOR` o `ADMIN` (`403 FORBIDDEN_PRIVATE_CONVERSATION`).
2. **STUDIO ↔ MODEL (`STUDIO_MODEL`)**:
   - Requiere vinculación verificada en `studioModelLinks`.
   - Bloquea `VIEWER` (`403 FORBIDDEN_STUDIO_CHANNEL`) y estudios externos (`403 FORBIDDEN_CROSS_STUDIO_CHAT`).
3. **AGENCY ↔ MODEL (`AGENCY_MODEL`)** y **SUPPORT (`SUPPORT`)**:
   - Canales independientes; soporte nunca se mezcla con chat público.
