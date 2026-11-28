# Documentación Técnica de la Reparación del Botón LiveLuxury ("Live" / "Luy")
**Archivo:** `LIVE_LUY_BUTTON_FIX.md`  
**Fase:** 95 — AI Platform Creator Studio Operations, Equipment Health & Professional Broadcast Support Center 76.0 (`D233`)  
**Motor Canónico:** [creator-studio-ops-engine.ts](file:///d:/proyectos/webcams/apps/api/src/creator-studio-ops/creator-studio-ops-engine.ts) (`CreatorStudioBroadcastSupportEngine`)  

## 1. Propósito Ejecutivo
Auditoría y corrección exacta de `#brand-home-btn-desktop` (`L200-204`), `#brand-home-btn-mobile` (`L350-352`) y `#brand-home-btn-footer` (`L22597-22599`) mediante `navigateHomeLiveLuxury(event)` hacia `#view-discover` (o `#view-landing` si falta edad 18+).

## 2. Reglas de Gobernanza y Seguridad Verificadas en Código Real
- **Tope estricto `1080p` (`1920×1080`):** Solo se preparan los perfiles `360p`, `480p`, `720p` y `1080p`. Se rechaza con `HTTP 422` cualquier intento de configurar `1440p`, `2K`, `4K` u `8K`.
- **Opciones de transmisión temporalmente deshabilitadas:** `broadcast_enabled = false` y `broadcast_quality_selection_enabled = false`, mostrando `"Transmisión temporalmente no disponible. Estamos preparando esta función."` en UI y bloqueando llamadas directas al backend con `HTTP 403`.
- **Diagnóstico de conexión y prueba local honestos:** `"PROBAR MI CONEXIÓN"` etiqueta explícitamente latencia HTTP vs WebRTC, calcula jitter solo con `>= 3` muestras, descarta el bloque temporal de `64 KB` (`storedOnServer = false`) y jamás inicia transmisiones ni solicita cámara/micrófono automáticamente al abrir la página.
- **Navegación `"Live"` / `"Luy"` (`LiveLuxury`) reparada:** `#brand-home-btn-desktop`, `#brand-home-btn-mobile` y `#brand-home-btn-footer` redirigen limpiamente al inicio principal (`#view-discover` si edad 18+ verificada o `#view-landing` si pendiente) en escritorio y móvil con soporte de teclado y botón `Atrás`.

## 3. Endpoints y Evidencia Automatizada
- `GET /api/v1/creator-studio-ops/overview`
- `GET /api/v1/creator-studio-ops/connection-ping`
- `POST /api/v1/creator-studio-ops/connection-upload-probe`
- `POST /api/v1/creator-studio-ops/connection-diagnostic`
- `POST /api/v1/creator-studio-ops/validate-config`
- `POST /api/v1/creator-studio-ops/start-broadcast`
- `POST /api/v1/creator-studio-ops/copilot`
- `GET /api/v1/creator-studio-ops/demonstration` (`18/18` escenarios en verde)
