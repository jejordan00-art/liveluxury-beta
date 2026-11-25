# Auditoría Real de Infraestructura y Costos (Entorno Local/Sandbox — Sin Facturación Productiva Conectada)

- **Fase:** 75 — AI Platform Infrastructure FinOps, Cloud Cost Intelligence & Sustainable Scaling Center 56.0
- **Motor:** `InfrastructureFinopsEngine` (`apps/api/src/infra-finops/infra-finops-engine.ts`)
- **Alcance:** Exclusivo para costos tecnológicos e infraestructura (NO duplica ledger ni ganancias de modelos).
- **Rutas API:** `/api/v1/infra-finops/*`
- **Interfaz UI:** `#view-infra-finops` (Atajo `Alt+3`)

## Guardrails FinOps Verificados
- `realBillingApiConnectedInProd = false` — Datos actuales estrictamente `SIMULADO` / `PENDIENTE_DE_VERIFICACION`.
- `autoBuyOrShutdownInfraAllowed = false` — Ningún servidor o servicio cloud se compra ni se apaga automáticamente.
- `aiCanDeleteBackupsOrRedundancy = false` — Solicitudes de apagar redundancia o borrar backups retornan `HTTP 403`.
- `securityOrModerationDisabledForCost = false` — Los límites de presupuesto jamás apagan seguridad, edad 18+ ni moderación.
- `RBAC`: Solo `ADMIN`, `FINOPS_ANALYST` o `SRE` acceden a información financiera de infraestructura (`403 FINOPS_ADMIN_ROLE_REQUIRED` a otros roles).
