# 07 — Auditoría de Seguridad, Privacidad y Cumplimiento

**Estado:** `PRIVACY_CONDITIONAL` | `COMP-01..04`: `BLOCKED`

## 1. Controles Técnicos Verificados (`PASS`)

- **Contraseñas y Anti-enumeración:** `apps/api/src/auth/password.ts` utiliza `scryptSync` (64B) + salt `base64url` de 16B + `timingSafeEqual` + `dummy-salt-for-timing`.
- **Cabeceras HTTP y Sesiones:** `applySecurityHeaders` (`HSTS`, `CSP`, `Permissions-Policy`), `Cache-Control: no-store, private` en respuestas JSON y cookies `HttpOnly`/`SameSite=lax`/`Secure`.
- **Fail-Closed en Producción:** `AiServiceClient` y `SumsubVeriffAdapter` rechazan claves de respaldo silenciosas en `NODE_ENV=production`.
- **Protección de Datos y KYC:** Hashes HMAC irreversibles para KYC, `TombstoneMarker` para DSR, `redactLogPayload` en logs, aceptación explícita con casillas desmarcadas en registro (`LegalAcceptanceService`), y transparencia de `localStorage` funcional en `LEGAL_DOC_CONTENT.privacy`.
- **Sin secretos reales en repositorio:** Validado `.env.example`; secretos de staging en `render.yaml` usan `generateValue: true`.

## 2. Brechas Jurídicas y Externas (`BLOCKED`)

- **COMP-01:** Identidad legal/fiscal de la entidad operadora en estado `[PENDIENTE DE CONFIRMACIÓN LEGAL]`.
- **COMP-02:** Revisión jurídica formal de textos `1.0.0-beta` (Privacidad, Términos, Normas, 2257).
- **COMP-03:** Designación formal de DPO y Agente DMCA registrado.
- **COMP-04:** Política aprobada de retención y respuesta legal a incidentes/brechas.
- **PROD-03 (KYC/SMTP):** Sin contratación real de Sumsub/Veriff ni SMTP con `SPF`/`DKIM`/`DMARC`.
