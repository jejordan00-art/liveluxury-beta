# 01 — Arquitectura de Streaming (LiveKit SFU + coturn)

**Proyecto:** LiveLuxury Beta (`https://liveluxury-beta-81435484397.us-east1.run.app/#room`)  
**Región objetivo:** `us-east1`  
**Flag de seguridad vigente:** `BROADCAST_ENABLED=false` (emisión comercial deshabilitada).  
**Estado de infraestructura de medios en la nube:** `BLOQUEADA_EXTERNA` (sin VM/GKE con LiveKit/coturn desplegada ni pruebas de audio/video real en vivo en este entorno).

## Diagrama de Arquitectura

```mermaid
flowchart LR
  M["Modelo (Browser / OBS WHIP)"] -->|HTTPS Token Req| CR["Cloud Run (Node.js Backend)"]
  V["Espectadores (6 Roles)"] -->|HTTPS Token Req| CR
  CR -->|Secretos| SM["GCP Secret Manager"]
  CR -->|Estado Salas| PG["PostgreSQL 16"]
  CR -->|Presencia / Revocación| RED["Redis 7"]
  M -->|WSS + WebRTC UDP/TCP| LK["LiveKit SFU (GCE/GKE us-east1)"]
  V -->|WSS + WebRTC UDP/TCP| LK
  M <-->|STUN/TURN/TURNS 3478/5349| CT["coturn Server (GCE us-east1)"]
  V <-->|STUN/TURN/TURNS 3478/5349| CT
  LK -->|Webhooks Firmados| CR
```

## Por qué LiveKit y coturn no corren en Cloud Run
Cloud Run es HTTP/stateless y no soporta rangos de puertos UDP (`50000-60000/UDP` RTC) ni IP pública fija requerida por ICE/TURN. Por ello, Cloud Run aloja la API, emisión de tokens JWT, credenciales efímeras TURN y recepción de webhooks, mientras LiveKit SFU y `coturn` se despliegan en Compute Engine / GKE en `us-east1`.
