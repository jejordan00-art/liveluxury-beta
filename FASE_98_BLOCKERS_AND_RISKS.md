# Bloqueadores Reales y Riesgos Operativos Documentados al Cierre de Fase 98
**Archivo:** `FASE_98_BLOCKERS_AND_RISKS.md`  
**Fase:** 98 — AI Platform Creator Live Interaction Studio, Customizable Room Widgets & Real-Time Engagement Experience Center 79.0 (`D236`)  
**Motor Canónico:** [interaction-studio-engine.ts](file:///d:/proyectos/webcams/apps/api/src/interaction-studio/interaction-studio-engine.ts) (`CreatorInteractionStudioEngine`)  

## 1. Propósito Ejecutivo
Registro transparente: `broadcast_enabled = false` mantenido por política operativa de Fase 95, tope máximo `1920×1080` (`1080p`), pagos comerciales reales deshabilitados (`realMoneyEnabled = false`, Regla 7 / `BLK-79-001`) y `publicCommercialLaunchStatus = NO_GO`.

## 2. Garantías Técnicas, Financieras y de Seguridad Verificadas
- **Cero mutación financiera ni de transmisión desde el editor:** ningún widget ni plantilla modifica saldos, ledger, comisiones (`80/20`), precios de catálogo ni el bloqueo operativo `broadcast_enabled = false` (`HTTP 403`) ni el tope `1920×1080` (`1080p`).
- **Seguridad multicapa:** sandbox estricto anti-XSS (`HTTP 422`), aislamiento multi-tenant entre creadores (`HTTP 403`), overlay OBS revocable con `Cache-Control: no-store, private` y copiloto IA con rechazo `HTTP 403` ante órdenes inseguras.
- **Experiencia responsive e inclusiva:** vista previa etiquetada como **`VISTA PREVIA — DATOS DE PRUEBA`**, reflujo móvil sin scroll horizontal (`390×844` / `412×915`) y compatibilidad total con `#floating-pip-window` y `#brand-home-btn-desktop`.

## 3. Endpoints Canónicos y Verificación Automatizada
- `GET /api/v1/interaction-studio/overview`
- `GET /api/v1/interaction-studio/designs` y `POST /api/v1/interaction-studio/designs`
- `POST /api/v1/interaction-studio/mutate`
- `POST /api/v1/interaction-studio/lifecycle`
- `GET /api/v1/interaction-studio/preview`
- `GET /api/v1/interaction-studio/obs-overlay` y `POST /api/v1/interaction-studio/obs-overlay/revoke`
- `POST /api/v1/interaction-studio/copilot`
- `GET /api/v1/interaction-studio/demonstration` (`26/26` escenarios en verde)
