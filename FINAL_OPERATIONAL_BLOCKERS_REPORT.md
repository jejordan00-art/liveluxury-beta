# FINAL OPERATIONAL BLOCKERS REPORT — RC-145-FINAL-CLOSURE

**Fecha:** 2026-12-06 | **Decisión:** D283 | **Base:** `RC-145-FINAL-CLOSURE` (`FASE_145_FINAL_REPORT.md`)

| ID | Estado inicial | Corrección realizada | Pruebas | Estado final | Acción pendiente |
|---|---|---|---|---|---|
| **BETA-01** | `PARTIAL` | `render.yaml` (`PAYMENT_MODE=sandbox`, `REAL_PAYMENTS_ENABLED=false`, `BROADCAST_ENABLED=false`, `1920x1080`) + `Dockerfile` + `/health` | `operational-closure` HTTP + `npm test` | `PARTIAL` | Propietario conecta repo GitHub en Render Free y verifica URL HTTPS |
| **BETA-02** | `PARTIAL` | Ciclo completo `registerParticipant` + `issuePilotInvite` + `revokePilotInvite` sin PII y 6 roles | Unit + HTTP `operational-closure` (`betaParticipantLifecycleVerified: true`) | `PARTIAL` | Ejecutar pruebas externas desde otra red tras desplegar `BETA-01` |
| **PROD-01** | `BLOCKED` | `PAYMENT_MODE=sandbox` separado de `production`, HMAC webhooks, idempotencia `409`, ledger exacto y `realMoneyEnabled=false` | Unit + HTTP + Stress 500 ops (`0` discrepancias) | `BLOCKED` | Aplicar a CCBill/Segpay (Colombia), presentar KYC/KYB y cubrir tasas/reservas |
| **PROD-02** | `BLOCKED` | Selección única **LiveKit self-hosted** (SFU + STUN/TURN integrado) + tope `1920x1080` + `securityLock` | Unit + HTTP (`broadcastEnabled: false`, `FORCE_4K` `403`) | `BLOCKED` | Provisionar VPS/nodos dedicados LiveKit + almacenamiento media 24/7 |
| **PROD-03** | `BLOCKED` | Motores KYC/KYB (`Sumsub`/`Veriff` HMAC), edad/consentimiento, auditoría inmutable y retención/eliminación | Unit + HTTP + Compliance/KYC tests | `BLOCKED` | Contratar revisión legal (Ley 1581, 2257 si aplica, GDPR) y activar KYC real |

---

## 1. Archivos Modificados
- `render.yaml`: Añadido `PAYMENT_MODE: "sandbox"` junto a `REAL_PAYMENTS_ENABLED: "false"` y `BROADCAST_ENABLED: "false"`.
- `apps/api/src/external-beta-128/external-beta-128-engine.ts` + `.test.ts`: `runOperationalBlockersResolution(actor)` y prueba unitaria.
- `apps/api/src/main.ts` + `.test.ts`: `GET /api/v1/external-beta-128/operational-closure` y prueba HTTP.
- `platform_showcase.html` + `index.html`: botón `#f146-btn-operational-closure` y `runOperationalClosureUI()`.

## 2. Proveedores Evaluados y Evidencia de Políticas
- **BETA-01 (Hosting Gratuito):**
  - *Oracle Cloud Always Free (`2 OCPUs`, `12 GB RAM`, `200 GB`):* Descartado (`DISCARDED_FOR_ADULT_CONTENT`); AUP prohíbe contenido adulto y exige tarjeta.
  - *Render Free Web Service:* `750 h/mes`, HTTPS, WebSockets, disco efímero, spin-down 15 min (~1 min cold start), Postgres expira en 30 días. Viable únicamente para staging sintético sin material adulto explícito ni TURN/SFU 24/7.
- **PROD-01 (Pagos Adulto Colombia):**
  - *CCBill / Segpay (IPSP / Merchant of Record):* Aceptan plataformas webcam desde Colombia/LATAM bajo underwriting estricto, KYC/consentimiento de modelos, términos/privacidad/reembolsos y contracargos `< 1–1.5%`.
- **PROD-02 (Streaming 24/7):**
  - *LiveKit Self-Hosted (seleccionado frente a mediasoup/Janus):* SFU + STUN/TURN integrado (`TCP 7880/443`, `TCP 7881`, `UDP 3478`, `TCP 5349`, `UDP 50000-60000` o `7882` mux).
- **PROD-03 (KYC / Legal):**
  - *Sumsub / Veriff:* Adaptadores HMAC ya integrados; matriz jurisdiccional Colombia (Ley 1581/2012, mayoría 18+), EE.UU. (`18 U.S.C. § 2257` únicamente si aplica por nexo/mercado/procesador) y UE/UK (GDPR / edad).

## 3. Costos y Limitaciones Verificables
- **Beta Staging (`BETA-01..02`):** `$0` en Render Free (con limitaciones de spin-down 15 min y disco efímero).
- **Producción Comercial (`PROD-01..03` — costo obligatorio):**
  - *CCBill / Segpay:* ~`10%–15%` por transacción + `$0.50–$0.75 USD`, registro anual high-risk Visa/Mastercard (`~$500–$1,000 USD` anuales; Segpay reporta ~$950 Visa + ~$500 MC) y reservas rodantes `5%–20%` retenidas `90–180 días`.
  - *LiveKit + Almacenamiento Media 24/7:* VPS/nodos dedicados de pago + ancho de banda.
  - *KYC + Asesoría Legal:* Contrato comercial Sumsub/Veriff + revisión jurídica multi-jurisdicción.

## 4. URL Pública
- **`publicUrlVerified`:** `false` (`null` — no se inventa URL pública ni se declaran pruebas externas físicas sobre localhost).

## 5. Resultados de Pruebas y Estado de los Seis Roles
- `node --experimental-strip-types --test apps/api/src/external-beta-128/external-beta-128-engine.test.ts apps/api/src/main.test.ts`: `293/293` pass.
- `node scripts/check_html_js.cjs`, `python scripts/audit_fase_119_ui.py` (`846` onclicks, `0` faltantes), `fc /b index.html platform_showcase.html`, `seo-vuln-smoke-stress.test.ts` (`4/4` pass).
- `npm test`, `apps/ai-service` (`unittest`) y E2E (`1440x900` y `390x844`).
- **Seis Roles:** `MODEL`, `STUDIO`, `VIEWER`, `MODERATOR`, `ADMIN`, `SUPER_ADMIN` -> `6/6 PASS` en staging local.

## 6. Bloqueadores Restantes y Acciones Exactas del Propietario
1. **Para Beta Externa Gratuita (Sin costo):** Conectar el repositorio GitHub en Render usando `render.yaml` + `Dockerfile`, verificar `/health` y la URL HTTPS, y compartir accesos temporales a testers autorizados (`BETA-01`, `BETA-02`).
2. **Para Lanzamiento Comercial (Requiere presupuesto y aprobación legal):** Constituir/presentar documentación societaria y KYC a **CCBill o Segpay** (`PROD-01`), contratar revisión legal y cuenta **Sumsub/Veriff** (`PROD-03`), y provisionar servidores **LiveKit + almacenamiento media 24/7** (`PROD-02`) antes de habilitar `PAYMENT_MODE=production`, `realMoneyEnabled=true` o `broadcastEnabled=true`.
