# 11. Conciliación y Auditoría

- **Hallazgo FIN-09 (MEDIUM / FIXED):** Conciliación global del ledger y de intenciones de pago restringida exclusivamente a roles administrativos (`ADMIN` y `SUPER_ADMIN`).
- **Archivo afectado:** `apps/api/src/payments/commercial-payment-orchestrator.ts`, `apps/api/src/ledger/commercial-financial-audit.test.ts`.
- **Evidencia:**
  - `reconcileAll` exige rol `ADMIN` o `SUPER_ADMIN` (`403` para `MODERATOR` y roles inferiores).
  - La suite existente `Fase 16.A` (`reconcileLedger`) y `commercial-financial-audit.test.ts` verifican el cuadre exacto entre emisión de sistema, billeteras y comisión de plataforma.
- **Estado:** `FIXED` (en memoria/sandbox; conciliación contra PostgreSQL Cloud SQL en vivo pendiente -> `BLOCKED`).
