# Control Deslizante de Volumen (`0–100%`) y Silencio Persistente
**Archivo:** `VIDEO_PLAYER_VOLUME_CONTROLS.md`  
**Fase:** 96 — AI Platform Creator Broadcast Experience, Live Room Interface & Interactive Streaming Controls Center 77.0 (`D234`)  
**Motor Canónico:** [live-room-experience-engine.ts](file:///d:/proyectos/webcams/apps/api/src/live-room-experience/live-room-experience-engine.ts) (`LiveRoomExperienceControlsEngine`)  

## 1. Propósito Ejecutivo
Implementación de `#player-volume-slider` y `#btn-player-mute` sincronizados con el mini-player flotante y persistidos en `localStorage` (`liveluxury_viewer_prefs_v77`), documentando las particularidades de volumen físico en iOS/móviles.

## 2. Garantías Técnicas y de Seguridad Verificadas en Código Real
- **Cuatro condiciones preservadas al 100 %:** `newBroadcastsEnabled = false` (`HTTP 403` en backend), `maxBroadcastResolution = '1920x1080'` (`HTTP 422` si supera `1080p`), botón `LiveLuxury` redirigiendo a Inicio (`#view-discover` / `#view-landing`) y mini-reproductor flotante `#floating-pip-window` operativo entre vistas autorizadas.
- **Cero controles decorativos ni salas duplicadas:** mejora directa sobre `#view-room` (`createsParallelLiveRoomPage = false`), reutilización de sesión al minimizar/maximizar (`duplicateConnectionsCreated = false`) y cierre inmediato ante pérdida de autorización (`floatingMiniPlayerTerminated = true`).
- **Transparencia comercial y privacidad:** confirmación obligatoria en 2 pasos para membresía sandbox (`$0 USD` dinero real), traducción etiquetada como automática y protección estricta de PII civil y claves OBS.

## 3. Endpoints y Evidencia Automatizada
- `GET /api/v1/live-room-experience/overview`
- `GET /api/v1/live-room-experience/button-audit`
- `POST /api/v1/live-room-experience/player-session`
- `POST /api/v1/live-room-experience/display-mode`
- `POST /api/v1/live-room-experience/revoke-access`
- `POST /api/v1/live-room-experience/chat-message`
- `POST /api/v1/live-room-experience/membership`
- `POST /api/v1/live-room-experience/copilot`
- `GET /api/v1/live-room-experience/demonstration` (`24/24` escenarios en verde)
