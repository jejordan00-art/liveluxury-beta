# 11 — Monitoreo y Alertas de Streaming (LiveKit + coturn)

**Estado en GCP:** `BLOQUEADA_EXTERNA` (pendiente de provisión de nodos GCE/GKE LiveKit y coturn).

## Métricas y Alertas Definidas
- **LiveKit SFU:** Salas activas (`sfuConfirmedLive`), participantes conectados, tracks publicados (`AUDIO`/`VIDEO`), fallos de señalización, reconexiones, CPU/RAM y ancho de banda de salida.
- **coturn:** Sesiones TURN activas, ancho de banda relevado (UDP vs TCP vs TURNS), errores de autenticación HMAC y expiraciones.
- **Backend Cloud Run:** Tasa de errores en `/api/rooms/:id/join`, rechazos `401/403` y webhooks rechazados por firma inválida (`401`).
- **Privacidad:** Ningún log debe incluir `LIVEKIT_API_SECRET`, `TURN_SHARED_SECRET` ni tokens JWT completos.
