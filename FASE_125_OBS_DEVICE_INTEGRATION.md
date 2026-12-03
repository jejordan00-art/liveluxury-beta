# FASE 125 — OBS STUDIO & DEVICE INTEGRATION

## 1. Selección y Permisos de Dispositivos
- Soporta cámara física, cámara virtual OBS (`obsVirtualCamActive`) y micrófono por `modelId`.
- Estados de permiso manejados sin caídas: `GRANTED`, `DENIED`, `REVOKED`, `BUSY`, `DISCONNECTED`, `UNSUPPORTED`.
- Permisos `DENIED`/`REVOKED`/`BUSY` bloquean `startLocalPreview` con HTTP `409`; `UNSUPPORTED` rechaza selección con HTTP `422`.

## 2. Escenas OBS, Overlays y Widgets
- Escenas por defecto: `scene-main-cam`, `scene-chat-chill`, `scene-goal-stage`, `scene-privacy-brb`.
- Cambio de escena (`switchObsScene`) sin pérdida de estado ni emisión pública.
- **Alertas de Tokens:** `triggerTokenAlertWidget()` exige `confirmedLedgerTxId` no vacío y `confirmed === true`; rechaza alertas sintéticas o no confirmadas con HTTP `422`.
