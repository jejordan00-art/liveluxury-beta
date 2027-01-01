# 09. RBAC Financiero y BOLA (6 Roles)

- **Hallazgo FIN-07 (HIGH / FIXED):** Aislamiento estricto por rol y propiedad de recursos en `VIEWER`, `MODEL`, `STUDIO`, `MODERATOR`, `ADMIN` y `SUPER_ADMIN`.
- **Archivo afectado:** `apps/api/src/payments/commercial-payment-orchestrator.ts`, `apps/api/src/ledger/commercial-financial-audit.test.ts`.
- **Evidencia:**
  - `getIntent(viewer2, intentId)`, `getIntent(model, intentId)` y `getIntent(studio, intentId)` devuelven HTTP `403` (`FORBIDDEN_FOREIGN_TRANSACTION`) al consultar transacciones ajenas.
  - `reconcileAll(mod)` devuelve HTTP `403`, mientras `reconcileAll(admin)` y `reconcileAll(superAdmin)` devuelven HTTP `200`.
- **Estado:** `FIXED`.
