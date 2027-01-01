# 07. Arquitectura Actual Documentada

```mermaid
flowchart LR
  UI["Frontend HTML Monolítico (platform_showcase.html / index.html)"] -->|"HTTPS / Cookie HttpOnly + WS"| API["Backend Node.js (apps/api/src/main.ts)"]
  API -->|"HTTP Interno (INTERNAL_AI_API_KEY)"| AI["Microservicio Python AI (apps/ai-service)"]
  API -->|"RLS Strict Adapter (CONFIGURED / BLOCKED live)"| PG["PostgreSQL 16 (Cloud SQL - PENDIENTE)"]
  API -->|"TTL / Rate Limit / Revocación (CONFIGURED / BLOCKED live)"| REDIS["Redis 7 (Memorystore - PENDIENTE)"]
  API -->|"Sandbox Adapters"| PAY["CCBill / Segpay (SANDBOX / BLOCKED real)"]
  API -->|"Sandbox Adapters"| KYC["Sumsub / Veriff (SANDBOX / BLOCKED real)"]
  API -->|"Tokens HMAC / BROADCAST_ENABLED=false"| LK["LiveKit SFU + coturn (BLOCKED real)"]
  API -->|"NoopSandboxEmailAdapter"| MAIL["SMTP Transaccional (BLOCKED real)"]
```

## Clasificación Honesta de Componentes
- **Implementados y verificados en sandbox:** `main.ts`, `AuthService`, `LedgerEngine`, `CommercialPaymentOrchestrator`, `LegalAcceptanceService`, `DataGovernanceEngine`, `OperationalSafetyService`, `SupportOperationsHub`, `apps/ai-service`.
- **Simulados / deshabilitados en beta:** Pasarelas CCBill/Segpay (`PAYMENT_MODE=sandbox`), KYC Sumsub/Veriff, `NoopSandboxEmailAdapter`, streaming WebRTC (`BROADCAST_ENABLED=false`).
- **Pendientes en vivo (SPOF / bloqueadores de escala):** Instancia única en memoria en sandbox cuando no hay Cloud SQL PostgreSQL 16 ni Redis 7 conectados; ausencia de LiveKit SFU/coturn dedicado.
