# Política de Honestidad en QA: Cero Cobertura Ficticia 100%, Cero Skipped como Passed y Cero Auto-Deploy

- **Fase:** 72 — AI Platform Automated QA, Visual Regression & Continuous Product Certification Center 53.0
- **Motor:** `QaCertificationEngine` (`apps/api/src/qa-certification/qa-certification-engine.ts`)
- **Rutas API:** `/api/v1/qa-certification/*`
- **Interfaz UI:** `#view-qa-certification` (Atajo `Alt+A`)
- **Estado:** `VERIFIED` (Entorno Sandbox / Local — Sin auto-deploy a producción)

## Principios de Honestidad y Control
1. `coverage100PercentClaimed = false` — Nunca se declara cobertura total ficticia.
2. `absoluteSecurityOrLegalCertClaimed = false` — Ninguna prueba sustituye auditoría legal o pentesting externo.
3. `skippedCountedAsPassed = false` — Las pruebas omitidas se reportan separadamente y marcan `PARTIALLY_VERIFIED`.
4. `aiCanSelfApproveCode = false` — La IA solo propone correcciones en rama y pruebas de regresión; cualquier intento de borrar tests o falsificar verde retorna `HTTP 403`.
5. `autoDeployOnGreenCiAllowed = false` — Toda promoción a producción requiere aprobación humana explícita y cierre de bloqueadores `P0`.

## Evidencia Técnica Verificada
- Pruebas unitarias dedicadas: `apps/api/src/qa-certification/qa-certification-engine.test.ts` (5/5 PASS).
- Pruebas HTTP de integración: `apps/api/src/main.test.ts` (4/4 nuevos endpoints Fase 72 PASS).
- Laboratorio obligatorio de 12 escenarios ejecutado y verificado (`all12ScenariosPassed = true`).
