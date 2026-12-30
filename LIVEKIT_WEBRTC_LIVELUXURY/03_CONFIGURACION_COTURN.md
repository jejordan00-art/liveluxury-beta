# 03 — Configuración de coturn (STUN / TURN / TURNS)

**Estado en la nube:** `BLOQUEADA_EXTERNA` (pendiente de provisión de VM con IP pública estática y certificado TLS).

## Parámetros de Configuración (`turnserver.conf` objetivo)
- **Puertos:** `listening-port=3478` (STUN + TURN UDP/TCP) y `tls-listening-port=5349` (TURNS sobre TLS).
- **Autenticación Efímera (`use-auth-secret`):** `static-auth-secret` almacenado en Secret Manager (`TURN_SHARED_SECRET`).
- **Generación Backend:** `LiveKitSfuService.generateCoturnIceServers(session, ttlSeconds)` en `apps/api/src/streaming/livekit-sfu-service.ts` emite `username = "<expiry>:<userId>"` y `credential = base64(HMAC-SHA1(TURN_SHARED_SECRET, username))` con TTL máximo `3600s`.
- **Seguridad:** `no-multicast-peers`, `denied-peer-ip=10.0.0.0-10.255.255.255`, `denied-peer-ip=127.0.0.0-127.255.255.255` (bloqueo SSRF contra red interna VPC), límites de cuota por usuario y cero credenciales permanentes en frontend.
