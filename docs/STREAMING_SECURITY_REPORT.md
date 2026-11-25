# Reporte de Seguridad de Streaming (OBS / WHIP / RTMP / HLS)

- Validación de stream key en punto de ingesta (`POST /api/v1/security-ops/stream-keys/validate`).
- Registro inmediato de intentos de ingesta con clave inválida o revocada (`STREAM_KEY_REJECTED`).
