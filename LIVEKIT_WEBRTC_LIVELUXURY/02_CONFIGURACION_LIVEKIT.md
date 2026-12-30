# 02 — Configuración de LiveKit SFU

**Estado en la nube:** `BLOQUEADA_EXTERNA` (requiere VM/GKE en `us-east1`, puertos `443/TCP`, `7881/TCP`, `50000-60000/UDP` y dominio TLS).

## Parámetros de Configuración (`livekit.yaml` objetivo)
- **Puerto HTTP/Signal:** `7880` detrás de TLS (`wss://livekit.<dominio>`).
- **RTC:** `tcp_port: 7881`, `port_range_start: 50000`, `port_range_end: 60000`, `use_external_ip: true`.
- **Claves:** `keys: { <LIVEKIT_API_KEY>: <LIVEKIT_API_SECRET> }` inyectadas desde **Secret Manager** (nunca en el frontend).
- **Límites y Calidad:** Máximo `1920x1080` (`MAX_STREAM_RESOLUTION=1920x1080`), simulcast ABR, `auto_create: false` (salas creadas/autorizadas únicamente por el backend).
- **Webhooks:** `urls: ["https://<CLOUD_RUN_URL>/api/webhooks/livekit"]` firmados con `LIVEKIT_API_SECRET`.
