# Master Platform Architecture 31.0 — LiveLuxury Monorepo

## 1. Visión Global de la Arquitectura
El sistema adopta una arquitectura modular monorepo con desacoplamiento vertical por dominios de negocio y coordinación mediante servicios canónicos certificados.

```mermaid
flowchart TB
    subgraph Frontend["Cliente Frontend & PWA (Obsidian Luxury Glass)"]
        UI["platform_showcase.html / index.html (Tailwind CSS, Single-File UI)"]
        PWA["sw.js & manifest.json (PWA Independiente)"]
        WCanvas["WebRTC Native Canvas & Video Mixer"]
    end

    subgraph Gateway["Edge & Ingress Gateway"]
        Proxy["HTTP/1.1 Standard Engine Router (Node.js Strip-Types)"]
        SecCheck["RBAC, Token Auth & Geoblocking Middleware"]
    end

    subgraph CoreBackend["Core Backend Engines (apps/api/src)"]
        AuthSvc["AuthEngine / IdentityShield"]
        LedgerSvc["LedgerEngine / GlobalPayments (Base USD)"]
        StreamSvc["StreamingEngine / ObsEngine / MobileEngine"]
        CreatorSvc["CreatorOSEngine / AgencyTalentEngine"]
        GovSvc["DataGovernanceEngine / Compliance"]
        OpsSvc["ProductionOpsEngine / MasterConsolidationEngine"]
    end

    subgraph AIService["Microservicio IA (apps/ai-service)"]
        FastAPI["Starlette / FastAPI Python Engine"]
        Agents["Model Recommendation, RAG Manuals, Moderation Guardrails"]
    end

    subgraph Persistence["Persistencia & Eventos (packages/database)"]
        PG["PostgreSQL / SQLite Atomic Ledger"]
        AuditVault["Immutable Audit Logs & KYC Hash Vault"]
    end

    UI --> Gateway
    PWA --> Gateway
    Gateway --> SecCheck
    SecCheck --> CoreBackend
    CoreBackend --> Persistence
    CoreBackend <--> AIService
```

## 2. Principios de Consolidación Aplicados
1. **Desacoplamiento Canónico:** Ningún motor secundario duplica lógica de negocio; interactúan a través de fachadas o adaptadores estables.
2. **Inmutabilidad Financiera:** Toda transacción monetaria es de doble partida, atómica e irreversible sin un contra-asiento formal.
3. **Resiliencia Operativa:** Circuit breakers con fallbacks elegantes para preservar la continuidad de transmisión aún bajo fallos parciales.
