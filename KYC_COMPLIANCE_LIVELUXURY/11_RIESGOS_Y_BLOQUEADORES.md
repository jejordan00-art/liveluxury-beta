# 11 — Riesgos y Bloqueadores Abiertos (KYC)

## Bloqueadores Externos (`PROD-03`)
1. **Contratación Comercial Sumsub o Veriff:** Sin contrato firmado ni credenciales sandbox/producción emitidas por el proveedor (`SUMSUB_APP_TOKEN`, `SUMSUB_WEBHOOK_SECRET`, `VERIFF_WEBHOOK_SECRET`).
2. **Revisión Legal Jurisdiccional:** Pendiente dictamen de abogados sobre 18 U.S.C. §2257, Ley 1581 (Colombia), GDPR y requisitos contractuales de la pasarela high-risk.
3. **Pruebas HTTP Reales contra Sandbox del Proveedor:** Pendientes hasta contar con llaves sandbox reales del proveedor seleccionado.

## Mitigaciones Técnicas Cerradas en Código
- Bloqueo fail-closed en producción sin secretos reales, verificación `timingSafeEqual` en webhooks, deduplicación + orden temporal, anti-reutilización de `applicantId`, bloqueo de cuentas suspendidas y trazabilidad sin PII.
