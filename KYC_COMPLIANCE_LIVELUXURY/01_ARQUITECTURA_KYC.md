# 01 — Arquitectura KYC Desacoplada (Sumsub / Veriff)

**Proyecto:** LiveLuxury Beta (`https://liveluxury-beta-81435484397.us-east1.run.app/#room`)  
**Estado:** Implementada en sandbox (`apps/api/src/compliance/kyc-orchestrator.ts` + `sumsub-adapter.ts`); contratación externa y claves productivas pendientes (`PROD-03`).

## Diagrama de Arquitectura

```mermaid
flowchart LR
  U["Usuario (6 Roles)"] -->|Solicita Sesión| API["Backend KycOrchestrator"]
  API -->|Interfaz KycProviderAdapter| AD["SumsubKycAdapter / VeriffKycAdapter"]
  U -->|SDK / Web Proveedor (Sin guardar fotos en LiveLuxury)| PR["Sumsub / Veriff Sandbox"]
  PR -->|Webhook Firmado HMAC| API
  API -->|Hash HMAC + Estado Canónico| DB["PostgreSQL 16 (verifications)"]
  API -->|Auditoría con correlationId| AUD["Audit Trail"]
  ADM["ADMIN / SUPER_ADMIN"] -->|Revisión Manual Auditada| API
```

- **Desacoplamiento:** Los 8 estados internos (`NOT_STARTED` .. `MANUAL_REVIEW`) no dependen de los literales de Sumsub o Veriff.
