# FASE 125 — VIDEO FRAMING, AUDIO CONTROLS & DIAGNOSTICS

## 1. Controles de Audio
- `micMuted`, `micGainDb` (`-30..+12 dB`), `noiseSuppression`, `echoCancellation`, `audioBitrateKbps` (`64..320 kbps`).

## 2. Encuadre y Tope de Video (<= 1080p)
- `mirrorPreview`, `aspectRatio` (`16:9` | `4:3`), `zoomPercent` (`100..200%`), `cropMode` (`FIT` | `FILL` | `CENTER_FACE`).
- Cualquier solicitud de `4K` / `2160p` / `3840x2160` / `1440p` es rechazada con HTTP `422` (`RESOLUTION_ABOVE_1080P_FORBIDDEN`).
- Con `resolutionSelectionEnabled=false`, cambios dinámicos de resolución se bloquean con HTTP `403`.

## 3. Reconexión Controlada
- `broadcastEnabled=false` o `securityLockActive=true` -> HTTP `403` (`BROADCAST_DISABLED_OR_LOCKED`).
- Detención manual por modelo (`intentionalStop=true`) -> HTTP `409` (`INTENTIONAL_STOP_NO_AUTO_RECONNECT`).
