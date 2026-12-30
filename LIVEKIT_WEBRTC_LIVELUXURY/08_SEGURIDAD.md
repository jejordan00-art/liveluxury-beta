# 08 — Seguridad y Privacidad WebRTC / LiveKit

## Controles Implementados y Verificados
1. **Zero Secretos en Frontend:** `LIVEKIT_API_SECRET` y `TURN_SHARED_SECRET` residen únicamente en backend / Secret Manager; el frontend recibe solo JWT efímero (`exp <= 3600s`) y credenciales TURN temporales.
2. **Aislamiento de Salas Privadas y Exclusivas:** `issueAccessToken` bloquea con `403` a espectadores no incluidos en `allowedViewerIds`.
3. **Revocación Inmediata y Suspensión:** `suspendUser` y `revokeTokenJti` invalidan tokens activos e impiden emitir nuevos (`403` / `valid: false`).
4. **Prohibición de Grabación Automática:** `StreamingEngine` mantiene `record: false` como política fija.
5. **Seguridad de Producción Fail-Closed:** `LiveKitSfuService` lanza `LIVEKIT_SECURITY_ERROR` en `NODE_ENV=production` si se intentan usar claves de desarrollo por defecto.
6. **Bloqueo Comercial Preservado:** `BROADCAST_ENABLED=false` (`isCommercialBroadcastEnabled() === false`).
