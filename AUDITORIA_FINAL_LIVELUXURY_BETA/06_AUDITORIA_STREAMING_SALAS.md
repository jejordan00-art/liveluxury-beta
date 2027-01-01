# 06 — Auditoría de Streaming, Salas, WebRTC y Chat

**Estado:** `PASS` en arquitectura y streaming sintético | `BLOCKED` en audio/video real en vivo (`PROD-03`)

## 1. Controles Verificados

- **Bandera de protección:** `BROADCAST_ENABLED="false"` preservada en `render.yaml`.
- **Arquitectura LiveKit SFU + coturn (`apps/api/src/streaming/livekit-sfu-service.ts`):**
  - Emisión de JWT `HS256` diferenciada por los 6 roles.
  - Aislamiento de salas privadas/VIP y validación de edad/KYC (`403` si modelo no tiene KYC aprobado en `Fase 0.B`).
  - Credenciales efímeras `coturn` (`HMAC-SHA1`) y webhooks idempotentes (`HMAC-SHA256`), validado en `livekit-sfu-service.test.ts` (`4/4`).
- **Chat y Moderación:** `/ws/chat-ops`, `OperationalSafetyService` (bloqueos anti-evasión, denuncias privadas) y detección de texto en `apps/ai-service` (`5/5`).

## 2. Bloqueadores Externos (`PROD-03` y `SCAL-02`)

- Sin servidor `LiveKit SFU` ni `coturn` TURN/STUN desplegados en vivo ni prueba de audio/video real de 60 minutos (`BLOCKED`).
- `/ws/chat-ops` usa estado en memoria local de instancia única; requiere Redis 7 Pub/Sub (`PROD-01`) para escalado horizontal (`SCALABILITY_NOT_READY`).
