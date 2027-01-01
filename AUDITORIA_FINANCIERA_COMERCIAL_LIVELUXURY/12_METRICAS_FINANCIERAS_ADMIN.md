# 12. Métricas Financieras de Administración

- **Hallazgo FIN-10 (LOW / ACCEPTED RISK en beta):** Exposición de métricas financieras agregadas y bitácoras administrativas restringida a `ADMIN` y `SUPER_ADMIN`.
- **Archivo afectado:** `apps/api/src/payments/commercial-payment-orchestrator.ts`, `apps/api/src/ledger/ledger-controller.ts`.
- **Evidencia:**
  - Los endpoints de conciliación y auditoría financiera responden `200` únicamente a `ADMIN` y `SUPER_ADMIN` y bloquean con `403` al resto de los roles.
  - En modo sandbox no existen ingresos reales ni facturación productiva; las métricas reflejan exclusivamente movimientos de prueba.
- **Estado:** `ACCEPTED RISK` (en beta sandbox; requiere tableros con datos reales tras habilitar Cloud SQL y pasarelas comerciales).
