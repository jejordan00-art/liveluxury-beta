# Auditoría Inicial de Infraestructura de Experimentación (Fase 91)
**Archivo:** `FASE_91_EXPERIMENTATION_AUDIT.md`  
**Fase:** 91 — AI Platform Advanced Experimentation, Causal Analytics & Responsible Product Optimization Center 72.0 (`D229`)  
**Motor Canónico:** `apps/api/src/experimentation/experimentation-causal-engine.ts` (`AdvancedExperimentationCausalEngine`)  

## 1. Propósito Ejecutivo
Inspección real del monorepo identificando `ReleaseEngineeringEngine` (Feature Flags), `EnterpriseDataQualityEngine` (eventos/KPIs), `DigitalExperienceRumEngine` (QoE) y `ConsumerProtectionDisputeEngine` (transparencia) para reutilizarlos sin duplicación.

## 2. Garantías Científicas y Éticas Verificadas en Código Real
- **Cero duplicación arquitectónica:** `duplicatesBusinessIntelligence: false`, `duplicatesDataQualityCenter: false`, `duplicatesFeatureFlagsOrReleaseEngineering: false`, `duplicatesFinancialOrLedger: false`.
- **Rigor estadístico y causal:** `defaultWinnerDisplayed: false`, `correlationPresentedAsProvenCausality: false`, detección automática de SRM (`Chi-cuadrado >= 6.635`), bloqueo de peeking en horizonte fijo y exigencia de muestra mínima (`INCONCLUSIVE` si no alcanza potencia).
- **Ética y seguridad no negociables:** bloqueo en backend de experimentos que debiliten verificación 18+ (`403`), oculten cancelaciones/precios (`422`) o utilicen riqueza privada o fingerprinting encubierto (`403`).
- **Supervisión humana obligatoria:** `aiCanSelfApproveExperiments: false`, `autoDeployWinnerToProductionAllowed: false`, `realMoneyEnabled: false` y `publicCommercialLaunchStatus: 'NO_GO'`.

## 3. Endpoints y Evidencia Automatizada
- `GET /api/v1/experimentation/overview`
- `POST /api/v1/experimentation/proposals`
- `POST /api/v1/experimentation/assign`
- `POST /api/v1/experimentation/srm-check`
- `POST /api/v1/experimentation/copilot`
- `GET /api/v1/experimentation/demonstration` (`24/24` escenarios en verde)
