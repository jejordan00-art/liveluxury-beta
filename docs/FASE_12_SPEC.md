# Especificación FASE 12.A — Streaming Público (LiveKit WebRTC, Tokens y Reconexión)

## 1. Alcance y Arquitectura de Streaming Público Backend
- **Generador de Tokens Multimedia Efímeros (`apps/api/src/streaming`)**:
  - LiveKit WebRTC con separación estricta de permisos de publicación (`canPublish: true/false`) y suscripción (`canSubscribe: true`).
  - Creadores con KYC aprobado: permiso de publicación de audio/video y suscripción a datos de sala.
  - Espectadores adultos autenticados: únicamente permisos de reproducción/suscripción (`canSubscribe: true`, `canPublish: false`).
  - Tokens firmados con HMAC-SHA256 y expiración breve (por defecto 10 minutos para reconexión segura).
- **Gestión de Estados de Sala WebRTC**:
  - `ACTIVE`: Emisión en vivo pública.
  - `PAUSED_PRIVACY`: Creador activó cortina de privacidad en el estudio.
  - `ENDED`: Emisión finalizada; revocación inmediata de tokens activos.
- **Políticas de Privacidad y No Grabación**:
  - Parámetro explícito `record: false` garantizado en la configuración del token WebRTC.
  - Cero persistencia no consentida de transmisiones públicas.

## 2. Contratos y Tipos de Datos Backend
- `StreamingGrant`: `canPublish`, `canSubscribe`, `roomName`, `participantIdentity`.
- `LiveKitTokenPayload`: `sub`, `room`, `grant`, `iat`, `exp`.
- `JoinPublicRoomInput`: `roomId`, `session`.
- `JoinRoomResult`: `token`, `wsUrl`, `roomName`, `grant`.

## 3. Criterios de Aceptación de FASE 12.A
- [x] Contratos y tipos en `apps/api/src/streaming/types.ts`.
- [x] Motor de streaming `StreamingEngine` en `apps/api/src/streaming/streaming-engine.ts`.
- [x] Suite de pruebas unitarias en `apps/api/src/streaming/streaming-engine.test.ts`.
