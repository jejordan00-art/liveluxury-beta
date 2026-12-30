# 05 — Gestión de Salas y Sincronización SFU

Implementado en `LiveKitSfuService` (`apps/api/src/streaming/livekit-sfu-service.ts`):
- **Visibilidad:** `PUBLIC`, `PRIVATE`, `EXCLUSIVE` (`allowedViewerIds`).
- **Estado Real Confirmado por SFU:** Una sala no se marca `sfuConfirmedLive = true` ni `hasActiveMediaTrack = true` únicamente por petición del cliente; depende de webhooks firmados `room_started` y `track_published`.
- **Limpieza de Salas Abandonadas:** `cleanupAbandonedRooms(maxIdleMs)` cierra salas sin participantes tras el umbral de inactividad.
- **Integración Existente Preservada:** `StreamingEngine` y `StreamingController` conservan sus contratos REST (`/api/rooms/:id/join`, `/api/rooms/:id/status`).
