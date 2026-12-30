# 03 — Arquitectura de Correo Desacoplada

```mermaid
flowchart LR
  APP["Módulos Backend (Auth, KYC, Ledger, Studio)"] -->|Encola| Q["EmailQueueAndSecurityService"]
  Q -->|Supresión / Opt-Out / RBAC| TX["TransactionalEmailService"]
  TX -->|Interfaz EmailProviderAdapter| AD["NoopSandboxEmailAdapter / SMTP-API Adapter"]
  AD -->|Fallo temporal| Q
  PR["Proveedor SMTP/API"] -->|Webhook HMAC-SHA256| Q
  Q -->|delivered / bounced / complained| MET["Métricas & Suppression List"]
```

- **Resiliencia:** Un fallo del proveedor encola el mensaje para reintento con backoff exponencial (`1s * 2^attempts`) sin detener la aplicación principal.
