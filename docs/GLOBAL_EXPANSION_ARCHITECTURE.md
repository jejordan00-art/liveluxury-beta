# Arquitectura del Centro de Expansión Internacional 39.0

## 1. Principio de Plataforma Única (Single Unified Platform)
Una sola base de código y servicios centrales gobiernan todos los países mediante políticas regionales versionadas en `GlobalExpansionCenterEngine` (`apps/api/src/global-expansion/global-expansion-engine.ts`).

```mermaid
flowchart TD
    Req[Solicitud Cliente Web/PWA] --> Edge[API Gateway & Backend Eligibility Gate]
    Edge --> Signals[Evaluador Multi-Señal: Residencia / Facturación / IP / Declarado]
    Signals --> Registry[Global Region Registry & Feature Flags Versionados]
    Registry -- Restringido / Bypass --> Deny[403 / 451 Bloqueo + Auditoría]
    Registry -- Staging Permitido --> AgeKYC[Identity Shield 18+ / KYC]
    AgeKYC --> Services[Servicios SSOT: Streaming, Translation Hub, Discovery, Ledger USD]
    Services --> Locale[Locale Format Engine Intl / BCP 47 / Timezones]
```
