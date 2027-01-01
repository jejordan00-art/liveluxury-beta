# 07. Streaming, WebSocket y WebRTC

## Evidencia Verificada (Modo Simulado / Controlado, `BROADCAST_ENABLED=false`)
- Suites ejecutadas en `apps/api/src/streaming/`:
  - `livekit-sfu-service.test.ts`, `live-streaming-orchestrator.test.ts`, `streaming-chat-privacy.test.ts`, `streaming-controller.test.ts`, `streaming-engine.test.ts` (`PASS`, `0` fallos).
- **Controles validados:**
  - Permisos diferenciados por 6 roles (`canPublish=false` para `VIEWER`), protección de salas privadas, revocación de tokens al suspender cuenta, credenciales efímeras `coturn` HMAC-SHA1 y webhooks LiveKit idempotentes.
  - `WebSocket /ws/chat-ops`: rechaza upgrade sin sesión (`401`) y acepta con cookie `VIEWER` (`101`).
- **Bloqueo externo:** Sin servidor LiveKit SFU ni `coturn` real desplegado (`PROD-03` -> `BLOCKED`); transmisiones reales deshabilitadas (`BROADCAST_ENABLED=false`).
