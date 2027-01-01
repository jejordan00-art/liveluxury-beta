# 09. Streaming y Comunicación

- **Suite verificada:** `apps/api/src/streaming/livekit-sfu-service.test.ts` (**4/4 PASS** en `21.9262ms`).
- **Controles:** Permisos diferenciados por 6 roles (`canPublish=false` en `VIEWER`), protección de salas privadas, revocación de tokens al suspender cuenta, credenciales efímeras `coturn` HMAC-SHA1 y webhooks LiveKit idempotentes.
- **Estado:** `BROADCAST_ENABLED=false` intacto; transmisiones públicas deshabilitadas; infraestructura LiveKit SFU/`coturn` real pendiente (`PROD-03` -> `BLOCKED`).
