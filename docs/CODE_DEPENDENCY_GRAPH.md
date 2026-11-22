# Code Dependency Graph & Module Flow 32.0

```mermaid
graph TD
    DB[(packages/database)] --> Auth[apps/api/src/auth]
    DB --> Ledger[apps/api/src/ledger]
    Auth --> Compliance[apps/api/src/compliance]
    Auth --> Creators[apps/api/src/creators]
    Compliance --> Creators
    Creators --> Streaming[apps/api/src/streaming]
    Streaming --> Obs[apps/api/src/obs]
    Streaming --> Chat[apps/api/src/chat]
    Ledger --> Monetization[apps/api/src/monetization]
    Monetization --> GlobalPay[apps/api/src/global-payments]
    GlobalPay --> FinRisk[apps/api/src/financial-risk]
    Auth --> CodebaseIntel[apps/api/src/codebase-intel]
    Ledger --> CodebaseIntel
    Streaming --> CodebaseIntel
    CodebaseIntel --> Ops[apps/api/src/production-ops]
```

## 2. Invariante Acíclico (DAG)
El grafo de dependencias de la base de código no contiene ciclos de importación ni referencias circulares entre paquetes o módulos de dominio.
