# 18. Hallazgos y Recomendaciones de Escalabilidad

| ID | Severidad | Descripción | Estado | Recomendación |
| --- | --- | --- | --- | --- |
| `SCAL-01` | CRITICAL | Estado en memoria local (`Map`/`Set`) impide escalado horizontal multi-instancia sin Cloud SQL y Redis en vivo (`PROD-01`) | `BLOCKED` | Provisionar Cloud SQL PG 16 + Redis 7 antes de usar `>= 2` réplicas |
| `SCAL-02` | HIGH | WebSocket `/ws/chat-ops` requiere Redis Pub/Sub para distribuir mensajes entre múltiples instancias | `OPEN` | Integrar canal Pub/Sub Redis al habilitar multi-réplica |
| `SCAL-03` | HIGH | Streaming WebRTC / LiveKit SFU / `coturn` sin infraestructura ni pruebas de ancho de banda (`PROD-03`) | `BLOCKED` | Desplegar SFU/TURN dedicado antes de `BROADCAST_ENABLED=true` |
| `OBS-FE-01` | MEDIUM | HTML monolítico ~`3.14 MB` | `ACCEPTED_RISK` (Beta) | Modularizar vistas tras cierre de beta |
