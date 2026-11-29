# Auditoría Inicial Completa de Salas, Reproductor, Mini-Player, Chat y Controles (Fase 96)
**Archivo:** `FASE_96_INITIAL_AUDIT.md`  
**Fase:** 96 — AI Platform Creator Broadcast Experience, Live Room Interface & Interactive Streaming Controls Center 77.0 (`D234`)  
**Motor Canónico:** [live-room-experience-engine.ts](file:///d:/proyectos/webcams/apps/api/src/live-room-experience/live-room-experience-engine.ts) (`LiveRoomExperienceControlsEngine`)  

## 1. Propósito Ejecutivo
Inspección real de `#view-room`, `#floating-pip-window`, `#view-studio` y motores Fases 57, 79, 82, 84, 85 y 95: detección y corrección de ausencia de slider de volumen, separación de Modo Teatro vs Fullscreen, persistencia del mini-player entre vistas, cierre ante pérdida de autorización y confirmación en 2 pasos de membresía sandbox.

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
