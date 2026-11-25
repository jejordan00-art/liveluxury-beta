# Diccionario Canónico de Métricas de Ganancias

- **Ingreso Bruto (`grossCentsUsd`):** Monto total de la operación antes de comisiones.
- **Comisión (`commissionCentsUsd`):** Porcentaje aplicado según la versión exacta del contrato vigente en la operación.
- **Ganancia Devengada (`accruedCreatorCentsUsd`):** `grossCentsUsd - commissionCentsUsd`.
- **Gastos Voluntarios (`recordedExpensesCentsUsd`):** Costos profesionales declarados (no mutan el ledger).
- **Resultado Neto Estimado (`estimatedNetResultCentsUsd`):** `accruedCreatorCentsUsd - recordedExpensesCentsUsd` (`taxesIncluded: false`).
