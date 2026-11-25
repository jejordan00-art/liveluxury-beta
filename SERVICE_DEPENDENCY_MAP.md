# Mapa de Dependencias de Servicios Críticos

- `streaming-ingest-webrtc` -> `auth-age-gate` -> `postgres-primary` + `stream-key-vault` + `sfu-cdn-edge`.
- `financial-ledger` -> `postgres-primary` + `payment-provider-sandbox`.
- `chat-websockets` -> `auth-age-gate` + `moderation-engine`.
- `ai-recommendations` -> `api-gateway` (sin dependencia bloqueante sobre C0/C1).
