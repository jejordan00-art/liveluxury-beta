# Esquema de Eventos de Interacción en Vivo

## 1. Estructura JSON Canónica de Eventos
Cada evento emitido durante una transmisión cumple con la siguiente especificación:

```json
{
  "eventId": "evt_9a4f21b7c8e3",
  "sessionId": "session_live_8842",
  "creatorId": "creator_val_01",
  "eventType": "TIP_RECEIVED | CHAT_MESSAGE | GOAL_PROGRESS | POLL_VOTE | VIEWER_HEARTBEAT",
  "timestamp": "2026-11-23T23:00:00.000Z",
  "payload": {
    "viewerId": "viewer_anon_551",
    "valueTokens": 100,
    "grossUsdEquivalent": 5.00,
    "metadata": {
      "channel": "PUBLIC_ROOM",
      "integrityVerified": true
    }
  }
}
```
