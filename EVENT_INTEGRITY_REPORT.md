# Reporte de Integridad y Deduplicación de Eventos

- Deduplicación idempotente por `idempotencyKey` (`DUPLICATE_EVENT_DEDUPLICATED`).
- Reconexiones WebRTC (`isWebRtcReconnect: true`) y bots de carga (`isLoadTestBot: true`) son excluidos automáticamente de conteos de audiencia (`RECORDED_EXCLUDED_FROM_AUDIENCE_COUNTS`).
