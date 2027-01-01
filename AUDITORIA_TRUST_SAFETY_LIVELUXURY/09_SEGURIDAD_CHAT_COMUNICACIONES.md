# 09 — Seguridad de Chat y Comunicaciones

- **Control de acceso en backend:** `/api/v1/communication/inbox`, `/messages` y `/api/v1/communication-ops/*` protegidos bajo `strictAuth` (`401`/`403`, validado en `auth-http-security.test.ts` y `streaming-chat-privacy.test.ts`).
- **Aislamiento de salas y anti-suplantación:** `LiveKitSfuService` liga `sub: session.userId` y `video.room: roomId` en el JWT, y `OperationalSafetyService.canInteractOrEnterPrivateRoom` bloquea interacción a usuarios restringidos.
