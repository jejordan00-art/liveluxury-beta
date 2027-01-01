# 08. Precisión Monetaria y Contable

- **Hallazgo FIN-06 (LOW / FIXED):** Ausencia de errores de punto flotante en créditos y centavos USD.
- **Archivo afectado:** `apps/api/src/ledger/ledger-engine.ts`, `apps/api/src/settlement-scheduling/settlement-scheduling-engine.ts`, `apps/api/src/ledger/commercial-financial-audit.test.ts`.
- **Evidencia:**
  - Rechazo HTTP `400` ante intentos de propina con decimales (`2.5`) o montos negativos (`-10`).
  - Uso de enteros (`availableCredits`, `amountUsdCents`, `netPayableCentsUsd`) y `Math.floor` en repartos.
- **Estado:** `FIXED`.
