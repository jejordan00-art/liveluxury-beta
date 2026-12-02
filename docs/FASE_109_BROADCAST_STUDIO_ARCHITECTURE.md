# FASE 109 — BROADCAST STUDIO ARCHITECTURE (90.0)

## 1. Integración Canónica (`duplicatesStreamingOrObsEngine: false`)
- **Motor Principal**: `BroadcastStudioQualityControlEngine` (`apps/api/src/broadcast-studio-control/broadcast-studio-control-engine.ts`).
- **Reutilización Directa**:
  - `ProductionHardeningSuperAdminEngine` (Fase 101): `broadcast_enabled=false`, `broadcast_resolution_selection_enabled=false`, máx `1920x1080`, `SUPER_ADMIN` exclusivo.
  - `CreatorStudioBroadcastSupportEngine` (Fase 95): diagnóstico HTTP de conexión, contrato `Live/Luy -> HOME`, perfiles permitidos.
  - `ObsControlAndOverlaysEngine` & `LiveRoomExperienceControlsEngine`: overlays y reproductor flotante/teatro/fullscreen.
