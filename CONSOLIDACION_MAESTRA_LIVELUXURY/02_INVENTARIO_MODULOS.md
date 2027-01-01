# 02. Inventario Maestro de Módulos

Resumen consolidado de los dominios reales en `apps/` (`3` apps), `packages/` (`4` paquetes) y `apps/api/src/` (`144` subdirectorios):

| Dominio / Módulo | Archivos principales | Estado real | Pruebas | Próxima acción |
| --- | --- | --- | --- | --- |
| Frontend público / Accesibilidad / SEO | `platform_showcase.html`, `index.html` | `VERIFIED` (Sandbox; HTML monolítico ~3.14 MB) | Navegador 6 resoluciones, `robots.txt`/`sitemap.xml` | Evaluar división modular post-beta (`OBS-FE-01`) |
| Autenticación, Registro y 6 Roles RBAC | `apps/api/src/auth/*`, `users/*`, `main.ts` | `VERIFIED` (`ENFORCE_STRICT_SESSION_AUTH=true`) | `auth-http-security.test.ts` (`8/8`) | Mantener `strictAuth` en staging/prod |
| Paneles Modelo, Estudio, Admin y Super Admin | `apps/api/src/creators/*`, `studios/*`, `agency-talent/*`, `admin/*`, `global-admin-command/*` | `SANDBOX_TESTED` | `agency-talent-engine.test.ts`, `admin-controller.test.ts` | Conectar PostgreSQL en vivo (`PROD-01`) |
| Streaming, Chat, WebSocket, WebRTC, LiveKit | `apps/api/src/streaming/*`, `chat/*`, `communication/*` | `SANDBOX_TESTED` (`BROADCAST_ENABLED=false`) | `livekit-sfu-service.test.ts`, `streaming-chat-privacy.test.ts` | Aprovisionar LiveKit SFU y `coturn` (`PROD-03`) |
| PostgreSQL 16 y Redis 7 | `packages/database/*` (`schema.sql`, `001`, `002`, `postgres-adapter.ts`, `redis-adapter.ts`) | `IMPLEMENTED` / `BLOCKED` en vivo | `database-infra.test.ts`, `postgres-repository.test.ts` | Provisionar Cloud SQL y Memorystore (`PROD-01`) |
| Wallet, Tokens, Pagos, Comisiones, Suscripciones, Retiros | `apps/api/src/ledger/*`, `payments/*`, `settlement-scheduling/*`, `subscriptions-billing/*` | `SANDBOX_TESTED` (`PAYMENT_MODE=sandbox`) | `commercial-financial-audit.test.ts` (`3/3`), `commercial-payment-orchestrator.test.ts` | Underwriting CCBill/Segpay (`PROD-02`) |
| KYC y Control de Edad 18+ | `apps/api/src/compliance/*` (`kyc-orchestrator.ts`, `compliance-controller.ts`) | `SANDBOX_TESTED` | `kyc-orchestrator.test.ts`, `compliance-controller.test.ts` | Contratar Sumsub/Veriff real (`PROD-03`) |
| Moderación, Trust & Safety y Propiedad Intelectual | `apps/api/src/trust-safety/*`, `moderation/*`, `content-protection/*` | `VERIFIED` (Sandbox, HITL) | `operational-safety-service.test.ts`, `creator-content-protection-engine.test.ts` | Designar agente DMCA formal (`COMP-02`) |
| Soporte, Notificaciones y Email | `apps/api/src/support-helpdesk/*`, `notifications/*`, `communication-ops/*` | `VERIFIED` (`NoopSandboxEmailAdapter`) | `support-operations-hub.test.ts` (`15/15`), `email-queue-service.test.ts` | Configurar SMTP productivo + SPF/DKIM/DMARC (`PROD-03`) |
| Privacidad, Gobernanza DSR y Legal | `apps/api/src/data-governance/*`, `legal/legal-acceptance.ts` | `VERIFIED` técnico / `NEEDS_LEGAL_REVIEW` textos | `data-governance-engine.test.ts` (`15/15`), `legal-acceptance.test.ts` | Validación jurídica y entidad legal (`COMP-01..02`) |
| Infraestructura, DevOps y Seguridad CI/CD | `Dockerfile`, `.dockerignore`, `render.yaml`, `.github/workflows/ci-release-pipeline.yml` | `CONFIGURED` / `BLOCKED` en vivo | `auth-http-security.test.ts`, `realtime-ops-133-engine.test.ts` | Ejecutar CI remoto y auditar GCP live (`PROD-01`) |
