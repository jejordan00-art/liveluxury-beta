# 07. Retiros y Liquidaciones

- **Hallazgo FIN-05 (HIGH / BLOCKED para producción, operativo en sandbox):** Motor de liquidaciones programadas operando con centavos enteros USD y máquina de 12 estados con estado terminal inmutable `CLOSED`.
- **Archivo afectado:** `apps/api/src/settlement-scheduling/settlement-scheduling-engine.ts`.
- **Evidencia:**
  - `SettlementSchedulingEngine` utiliza campos enteros `grossCentsUsd`, `commissionCentsUsd`, `heldCentsUsd`, `netPayableCentsUsd`, `paidCentsUsd` (`currency: 'USD'`).
  - Los retiros y pagos reales permanecen deshabilitados (`REAL_PAYMENTS_ENABLED=false`, `PAYMENT_MODE=sandbox`).
- **Estado:** `BLOCKED` (para desembolsos reales hasta completar `PROD-02`/`PROD-03`, KYC productivo y cuentas bancarias/pasarelas reales).
