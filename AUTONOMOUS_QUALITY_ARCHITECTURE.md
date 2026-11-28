# Arquitectura de Ingeniería de Calidad Autónoma 73.0
**Archivo:** `AUTONOMOUS_QUALITY_ARCHITECTURE.md`  
**Fase:** 92 — AI Platform Autonomous Quality Engineering, Synthetic User Journeys & Intelligent Regression Prevention Center 73.0 (`D230`)  
**Motor Canónico:** `apps/api/src/autonomous-quality/autonomous-quality-engine.ts` (`AutonomousQualityEngineeringEngine`)  

## 1. Propósito Ejecutivo
Pipeline unificado: Análisis Estático -> Unit -> Integración -> Contratos API -> Recorridos E2E Sintéticos -> Visual/Responsive/A11y -> Resiliencia -> Compuerta de Release (Fase 74).

## 2. Garantías de Calidad Verificadas en Código Real
- **Sin duplicación ni métricas falsas:** `duplicatesPhase72QaEngine: false`, `fullCoverage100PercentClaimed: false`, `security100PercentGuaranteedClaimed: false`, `passDeclaredWithoutExecution: false`.
- **Aislamiento total de pruebas sintéticas:** todas las identidades y transacciones llevan etiqueta `TEST_SYNTHETIC`, limpian sus fixtures al terminar (`foreignFixturesTouched: 0`) y jamás alteran relojes ni saldos productivos (`productionSystemClockModified: false`, `realMoneyEnabled: false`).
- **Detección honesta de fallos e inestabilidad:** cero reintentos ilimitados para esconder tests `FLAKY`, validación estricta de contratos API (`422`) y exigencia de retest limpio tras cada corrección.
- **Guardrail IA supervisado:** rechazo `HTTP 403` ante solicitudes de marcar pruebas como aprobadas sin haberlas ejecutado o desplegar cambios automáticamente.

## 3. Endpoints y Evidencia Automatizada
- `GET /api/v1/autonomous-quality/overview`
- `POST /api/v1/autonomous-quality/contract-check`
- `POST /api/v1/autonomous-quality/flakiness-check`
- `POST /api/v1/autonomous-quality/impact-analysis`
- `POST /api/v1/autonomous-quality/copilot`
- `GET /api/v1/autonomous-quality/demonstration` (`25/25` escenarios en verde)
