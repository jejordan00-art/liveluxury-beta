# FASE 123 — FLUJO DE INCIDENTES Y ANÁLISIS DE CAUSAS

1. **Detección y Agrupación:** Cada evento con igual `fingerprint` incrementa `occurrencesCount` en un único `OpsIncident123` (`OPEN` -> `INVESTIGATING` -> `ESCALATED` -> `RESOLVED` -> `CLOSED`).
2. **Seguridad Financiera:** `autoFinancialAdjustmentExecuted` es siempre `false`; ninguna alerta puede ajustar saldos ni activar transmisiones.
3. **Copiloto 104.0:** Distingue hipótesis de hechos (`distinguishesHypothesisFromFacts: true`) y rechaza con `HTTP 403` aumentar saldos, eliminar registros o activar transmisiones/4K.
