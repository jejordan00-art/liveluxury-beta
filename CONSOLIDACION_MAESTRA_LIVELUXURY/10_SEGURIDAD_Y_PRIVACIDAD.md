# 10. Consolidación de Seguridad y Privacidad

| Dimensión | Evidencia técnica (`VERIFIED`) | Documentación / Legal (`NEEDS_LEGAL_REVIEW` / `BLOCKED`) |
| --- | --- | --- |
| Sesiones y Autenticación | `ENFORCE_STRICT_SESSION_AUTH=true`, cookie `HttpOnly` `platform_session`, logout con revocación, bloqueo `?role=*` | N/A |
| Secretos y Logs | Sin fallback keys en `production` (`ai-service-client.ts`, `kyc-orchestrator.ts`); `redactLogPayload` | Secret Manager en GCP live pendiente (`PROD-01`) |
| Control de Edad (18+) | `session.isAgeVerified` validado en backend; `KycOrchestrator` exige `ageVerified18Plus` | Sumsub/Veriff productivo sin contratar (`PROD-03`); barrera visitante es declaración |
| Privacidad y DSR | `DataGovernanceEngine` (DSR, consentimientos, `TombstoneMarker`, sanitización de perfiles) | Falta entidad legal, DPO, tabla formal de retención y aviso `localStorage` (`COMP-01..05`) |
| Backups y Recuperación | Diseño RLS y `TombstoneMarker` en código | Backups/restore reales en Cloud SQL sin probar en vivo (`PROD-01`) |
