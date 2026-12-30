# EXTERNAL_INTEGRATIONS_AUDIT_REPORT.md — Auditoría de Integraciones Externas, APIs y Servicios de Terceros

**Fecha:** 2026-12-30  
**URL de Referencia:** `https://liveluxury-beta-81435484397.us-east1.run.app/#room`  
**Alcance:** Proveedores reales en código, clientes HTTP salientes (`fetch`), adaptadores sandbox (pagos, KYC, WebRTC), webhooks HMAC y resiliencia.

---

## 1. Tabla Maestra de Integraciones Reales

| Integración | Función | Estado | Problema | Prioridad | Corrección |
|---|---|---|---|---|---|
| **Python AI Service (`apps/ai-service`)** | Moderación texto y métricas vía `AiServiceClient` (`AI_SERVICE_URL`) | **Funcionando (Local/Interno)** | Tenía clave de respaldo fija sin leer `INTERNAL_AI_API_KEY` ni bloquear fallback en `production` | **Alto** | Lee `INTERNAL_AI_API_KEY`/`AI_SERVICE_URL` y lanza `INTERNAL_AI_API_KEY_REQUIRED_IN_PRODUCTION` en `production`; `AbortController` 500ms + Circuit Breaker |
| **Webhooks Pagos (`POST /api/v1/payments/webhook`)** | Confirmación HMAC-SHA256 e idempotencia (`ConditionalPaymentsEngine`) | **Funcionando (Sandbox)** | Ruta en `main.ts` llamaba `handleWebhook` (500) en lugar de `handleProcessWebhook` | **Alto** | Corregido a `handleProcessWebhook(body, signature)` en `e0ba8b1` |
| **Sumsub / Veriff (`SumsubVeriffAdapter`)** | Verificación KYC/KYB y firma HMAC de webhook | **Funcionando (Sandbox)** | Tenía secreto fijo por defecto sin exigir `SUMSUB_WEBHOOK_SECRET` en `production` | **Alto** | Lee `SUMSUB_WEBHOOK_SECRET` y lanza `SUMSUB_WEBHOOK_SECRET_REQUIRED_IN_PRODUCTION` en `production` |
| **CCBill / Segpay (`AdultPaymentGatewaysEngine`)** | Cobros reales con tarjeta/banco adulto | **BLOCKED (`PROD-01`)** | Sin contrato mercantil/underwriting ni credenciales productivas (`PAYMENT_MODE=sandbox`) | **Crítico (Prod)** | Mantener `REAL_PAYMENTS_ENABLED=false` hasta contratación |
| **LiveKit SFU / `coturn` / OBS** | Video/Audio WebRTC en vivo 1080p | **BLOCKED (`PROD-02`)** | Sin clúster LiveKit/coturn desplegado (`BROADCAST_ENABLED=false`) | **Crítico (Prod)** | Desplegar nodos SFU/TURN dedicados pre-producción |
| **SMTP / Proveedor Email (SPF/DKIM/DMARC)** | Correos transaccionales y recuperación | **No implementado** | Sin transporte SMTP/API ni plantillas HTML | **Alto (Prod)** | Integrar proveedor transaccional + DNS SPF/DKIM/DMARC |
| **PostgreSQL 16 / Redis 7 (`docker-compose.yml`)** | Persistencia ACID y rate limit distribuido | **Parcial (Opcional)** | Sin instancia administrada conectada en staging efímero | **Alto (Prod)** | Conectar Cloud SQL / PostgreSQL + `001_roles_indexes_rls.sql` |

---

## 2. Seguridad, Resiliencia y Evidencia de Pruebas (Tras Última Edición)

- **Resiliencia `AiServiceClient`:** Timeout estricto con `AbortController` (`500 ms`), Circuit Breaker tras `3` fallos consecutivos (`resetTimeoutMs = 10s`) y degradación segura sin bloquear el servidor principal.
- **Autenticación Externa & Secretos:** Cero claves privadas expuestas en `platform_showcase.html`; `AiServiceClient` y `SumsubVeriffAdapter` prohíben secretos de respaldo en `NODE_ENV=production`.
- **Suite Focalizada (`ai-service-client.test.ts`, `compliance/*.test.ts`, `payments/*.test.ts`):** `38/38` **PASS** (`0` fallos).
- **Microservicio Python AI (`unittest`):** `5/5` **PASS** (verificado previamente sin cambios en `apps/ai-service`).
- **Regresión Completa Node.js (`npm test`):** `1852/1852` **PASS** en `147` suites (`0` fallos, `0` omitidas, `24.18s`).
