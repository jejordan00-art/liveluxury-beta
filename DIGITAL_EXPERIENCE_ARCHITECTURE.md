# Arquitectura Unificada de Experiencia Digital 57.0 (Validación -> Minimización -> Agregación -> Diagnóstico)

- **Fase:** 76 — AI Platform Real User Monitoring, Digital Experience Intelligence & Quality of Experience Center 57.0
- **Motor:** `DigitalExperienceRumEngine` (`apps/api/src/digital-experience/digital-experience-rum-engine.ts`)
- **Rutas API:** `/api/v1/digital-experience/*`
- **Interfaz UI:** `#view-digital-experience` (Atajo `Alt+4`)

## Guardrails de Privacidad y Honestidad Verificados
- `realProdRumUsersMeasured = false` — Todos los resultados actuales están clasificados como `SYNTHETIC` o `NO_DISPONIBLE`.
- `screenRecordingOrSessionReplayEnabled = false` — Jamás se activa grabación de pantalla ni session replay.
- `cameraOrMicCapturedForTelemetry = false` y `privateChatContentStored = false`.
- `pingConfusedWithE2eLatency = false` — Si la latencia audiovisual E2E no se mide, se reporta `METRICA_NO_DISPONIBLE`.
- **Aislamiento Multi-Tenant:** `CROSS_ORG_TELEMETRY_DENIED` (`HTTP 403`) ante acceso entre organizaciones distintas.
- **HITL IA:** Solicitudes invasivas (grabar pantalla o capturar conversaciones) retornan `HTTP 403`.
