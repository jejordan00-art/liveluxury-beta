# 08. Matriz de Dependencias Externas

| Proveedor / Servicio | Función | Integración | Configuración | Contractual | Credenciales requeridas | Próximo paso |
| --- | --- | --- | --- | --- | --- | --- |
| Sumsub / Veriff | KYC / KYB y verificación 18+ | `SANDBOX_TESTED` | `CONFIGURED` (sandbox) | `PENDING_APPROVAL` | `SUMSUB_WEBHOOK_SECRET`, App Token | Contratar cuenta comercial (`PROD-03`) |
| CCBill / Segpay | Pagos, suscripciones, webhooks | `SANDBOX_TESTED` | `CONFIGURED` (sandbox) | `PENDING_APPROVAL` | Merchant IDs, Salt/Secret reales | Underwriting adulto (`PROD-02`) |
| Google Cloud Run / SQL PG 16 / Redis 7 | Hosting, DB RLS, caché/sesiones | `IMPLEMENTED` | `CONFIGURED` (`render.yaml`, `002`) | `BLOCKED` | `DATABASE_URL`, `REDIS_URL`, IAM | Aprovisionar GCP y validar en vivo (`PROD-01`) |
| LiveKit SFU + `coturn` | Video/audio WebRTC | `SANDBOX_TESTED` | `CONFIGURED` (tokens) | `NOT_STARTED` | `LIVEKIT_API_KEY/SECRET`, TURN secret | Desplegar SFU + TURN (`PROD-03`) |
| Amazon SES / Postmark (SMTP) | Correo transaccional | `IMPLEMENTED` (`NoopSandbox`) | `NOT_STARTED` | `NOT_STARTED` | API Key SMTP, DNS SPF/DKIM/DMARC | Alta proveedor + DNS (`PROD-03`) |
| Analítica / Ads terceros | Seguimiento | `NOT_STARTED` | `NOT_STARTED` | N/A | N/A | No añadir sin aviso/consentimiento |
| Python AI (`apps/ai-service`) | Moderación/clasificación auxiliar | `SANDBOX_TESTED` | `CONFIGURED` | Interno | `INTERNAL_AI_API_KEY` | Mantener HITL humano obligatorio |
