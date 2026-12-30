# 09_AUDITORIA_INTEGRACIONES.md — Integraciones Externas, Correos y Notificaciones

**Fuentes Detalladas:** `EXTERNAL_INTEGRATIONS_AUDIT_REPORT.md` y `EMAIL_NOTIFICATIONS_AUDIT_REPORT.md`  

- **Activas y Verificadas (Staging/Sandbox):**
  - `AiServiceClient` → `apps/ai-service` (`5/5` Python `unittest`, timeout `500 ms`, Circuit Breaker, exige `INTERNAL_AI_API_KEY` en `production`).
  - `ConditionalPaymentsEngine` (`POST /api/v1/payments/webhook`, HMAC-SHA256 + idempotencia).
  - `SumsubVeriffAdapter` (sandbox HMAC, exige `SUMSUB_WEBHOOK_SECRET` en `production`).
  - Notificaciones internas (`CommunicationOpsEngine`) y `/api/v1/communication-ops/*` protegidos con `strictAuth`.
- **No Implementadas / Bloqueadas para Producción:**
  - **SMTP / Correo Saliente (`SPF/DKIM/DMARC`):** `No implementado` (`0` proveedores/plantillas SMTP en el repositorio).
  - **CCBill / Segpay Reales (`PROD-01`):** `BLOQUEADO`.
  - **LiveKit SFU + `coturn` (`PROD-02`):** `BLOQUEADO`.
