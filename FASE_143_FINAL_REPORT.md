# FASE 143 — FREE CLOUD DEPLOYMENT, EXTERNAL BETA ACCESS, SIX-ROLE VALIDATION & PUBLIC TESTING CENTER 124.0

**Fecha:** 2026-12-06 | **Decisión:** D280 | **Estado Despliegue:** `PARTIAL` (Staging sintético reproducible listo; Contenido adulto + WebRTC 24/7 gratuito: `BLOCKED`; `publicUrlVerified: false`)

---

## 1. Proveedores Evaluados (Documentación Oficial Vigente)
| Proveedor | Recursos Gratuitos | Tarjeta | Política Adulto | Veredicto |
|---|---|---|---|---|
| **Oracle Cloud Always Free** (`Ampere A1 Flex`) | 2 OCPUs, 12 GB RAM (1,500 OCPU-h / 9,000 GB-h), 200 GB Block, ARM64 | **Sí** (obligatoria) | **PROHIBIDO** por AUP (riesgo terminación de cuenta) | `DISCARDED_FOR_ADULT_CONTENT` |
| **Render Free Web Service** (`render.yaml` + `Dockerfile`) | 750 h/mes, HTTPS, WebSockets, disco efímero, spin-down 15 min (~1 min cold start), Postgres expira en 30 días | No | Restringido (solo staging sintético sin material adulto explícito) | `PARTIAL_SYNTHETIC_STAGING_ONLY` |
| **Cloudflare Pages / Workers Free** | Frontend estático + edge functions (sin backend Node/WebRTC persistente) | No | Requiere origen externo compatible | `PARTIAL_FRONTEND_ONLY` |

## 2. Condiciones, Restricciones y Riesgos de Facturación
- Ningún proveedor gratuito permanente admite simultáneamente contenido adulto explícito, base de datos persistente ilimitada y servidores TURN/SFU WebRTC 24/7 sin riesgo de suspensión o cobro.
- `billableResourcesActivated = false`, `dependsOnLocalPc = false`.

## 3. Estado del Despliegue y URL Pública
- `deploymentStatus = PARTIAL` (blueprint `render.yaml` + `Dockerfile` reproducibles listos para conectar cuenta del usuario en Render para staging sintético).
- `publicUrlVerified = false` (`publicUrl: null` — no se inventa URL pública ni se declaran pruebas externas físicas sin acceso a cuenta del propietario).

## 4. Pruebas Realizadas
- `node --experimental-strip-types --test apps/api/src/external-beta-128/external-beta-128-engine.test.ts apps/api/src/main.test.ts` (`287/287` pass)
- `node scripts/check_html_js.cjs`, `python scripts/audit_fase_119_ui.py` (`843` onclicks, `0` faltantes), `fc /b index.html platform_showcase.html`
- `node --experimental-strip-types --test apps/api/src/security-audit/seo-vuln-smoke-stress.test.ts` (`4/4` pass)
- `npm test`, `apps/ai-service` (`unittest`) y verificación E2E en navegador (`1440x900` y `390x844`).

## 5. Resultados de los Seis Roles
- `MODEL`, `STUDIO`, `VIEWER`, `MODERATOR`, `ADMIN`, `SUPER_ADMIN`: `6/6 PASS` en staging local.

## 6. Estado de Streaming y Finanzas Sandbox
- Streaming: OBS/preview local, guardia `403`, bloqueo `FORCE_4K`, tope `1920x1080`, `broadcast.manage_global` (`ADMIN`), `broadcast.security_lock` (`SUPER_ADMIN`), `broadcastEnabled = false`. WebRTC gratuito 24/7 externo: `BLOCKED`.
- Finanzas: `realMoneyEnabled = false`, `clientSideBalanceMutationAllowed = false`, idempotencia y ledger exacto en sandbox.

## 7. Vulnerabilidades Pendientes y Bloqueadores
- `0` vulnerabilidades `CRITICAL`/`HIGH` en código.
- **Bloqueadores:** `BETA-01` (autorización/conexión de cuenta Render del usuario para URL HTTPS sintética), `PROD-01..03` (pasarela adulta, TURN/SFU 24/7 dedicado y KYC legal).

## 8. Tareas Concretas para Fases 144 y 145
1. **Fase 144:** Preparación técnica de arquitectura de transición a producción (pasarela adulta, TURN/SFU WebRTC dedicado y checklist de cumplimiento/KYC sin activar cobros reales).
2. **Fase 145:** Auditoría final de cierre del proyecto, verificación integral y archivo definitivo.
