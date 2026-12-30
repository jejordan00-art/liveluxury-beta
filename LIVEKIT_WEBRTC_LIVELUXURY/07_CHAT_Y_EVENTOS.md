# 07 — Chat, WebSockets y Sincronización de Eventos

## Integración Existente y Controles Verificados
- **Chat y Salas:** `StreamingEngine` y `LiveKitSfuService` emiten `canPublishData: true` por sala autorizada, ligando `sub: session.userId` y `video.room: roomId` en el JWT firmado (`HS256`).
- **Aislamiento entre Salas:** `verifyAccessToken(token, expectedRoomId)` rechaza tokens emitidos para otra sala, impidiendo mezclar mensajes o eventos entre salas.
- **Anti-Suplantación:** La identidad del participante (`sub`) proviene exclusivamente de la sesión autenticada en backend (`AuthSessionPayload`), ignorando identificadores manipulados en el cliente.
- **Webhooks Idempotentes (`processWebhook`):** Verifica firma `HMAC-SHA256` con `timingSafeEqual` y deduplica por `event.id` para `room_started`, `room_finished`, `participant_joined`, `participant_left`, `track_published` y `track_unpublished`.
