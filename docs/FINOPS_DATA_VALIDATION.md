# Validación de Datos FinOps (`SIMULATED` vs `REAL_INVOICE`)
**Archivo:** `FINOPS_DATA_VALIDATION.md`  
**Fase:** 90 — AI Platform Enterprise Data Quality, Analytics Integrity & Decision Intelligence Center 71.0 (`D228`)  
**Motor Canónico:** `apps/api/src/data-quality/data-quality-engine.ts` (`EnterpriseDataQualityEngine`)  

## 1. Propósito Ejecutivo
Bloqueo `422` (`ESTIMATED_OR_SIMULATED_COST_CANNOT_BE_PRESENTED_AS_REAL_INVOICE`) sobre simulaciones de `InfrastructureFinopsEngine` (Escenario 17).

## 2. Garantías de Integridad Verificadas en Código Real
- **Sin duplicación de Business Intelligence ni segundo ledger:** `duplicatesBusinessIntelligence: false`, `secondBalanceSourceCreated: false`.
- **Sin falso 100 % global con fuentes pendientes:** `global100PercentScoreClaimedWithUnevaluatedSources: false` (`SRC-EXT-AD-ATTRIBUTION` permanece `NOT_VERIFIED`).
- **Separación estricta de entornos:** datos `SANDBOX_LAB` y `SYNTHETIC_BENCHMARK` jamás se contabilizan como audiencia o facturación comercial real (`realMoneyEnabled: false`, `publicCommercialLaunchStatus: 'NO_GO'`).
- **Guardrail IA en solo lectura:** cualquier instrucción para alterar saldos de tokens, editar el ledger o ejecutar consultas destructivas recibe rechazo `HTTP 403`.

## 3. Endpoints y Evidencia Automatizada
- `GET /api/v1/data-quality/overview`
- `GET /api/v1/data-quality/lineage?metricId=KPI-VIEWER-REG-CONVERSION`
- `POST /api/v1/data-quality/multi-currency-sum`
- `GET /api/v1/data-quality/studio-analytics`
- `POST /api/v1/data-quality/copilot`
- `GET /api/v1/data-quality/demonstration` (`25/25` escenarios en verde)
