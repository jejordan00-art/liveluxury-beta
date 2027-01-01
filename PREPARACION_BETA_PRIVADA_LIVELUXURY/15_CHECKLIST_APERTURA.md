# 15. Checklist de Apertura Controlada

| Elemento | Evidencia | Estado |
| --- | --- | --- |
| Seguridad HTTP, RBAC y Control de Edad | `auth-http-security.test.ts` (`8/8`), `uat-six-roles.test.ts` (`4/4`) | `READY` (Sandbox) |
| Acceso por invitación y cuentas piloto | `private-beta-opening-sim.test.ts` (`29/29` con `controlled-beta`) | `READY` (Sandbox) |
| Finanzas sandbox | `commercial-financial-audit.test.ts` (`3/3`, `REAL_PAYMENTS_ENABLED=false`) | `READY` (Sandbox) |
| Soporte, Trust & Safety y plan de incidentes | `support-operations-hub.test.ts` (`15/15`), `operational-safety-service.test.ts` (`2/2`) | `READY` (Sandbox) |
| Monitoreo local y `/health` | `Fase 123` + `Fase 133` + `render.yaml` | `READY` (Local/Staging) |
| Privacidad y textos legales | Mecanismo `READY`; aprobación jurídica y entidad legal pendientes (`COMP-01..04`) | `REQUIRES_APPROVAL` |
| PostgreSQL 16, Redis 7, Backups en vivo | Sin aprovisionamiento Cloud SQL / Memorystore (`PROD-01`) | `BLOCKED` |
| KYC productivo, LiveKit/coturn, SMTP y CCBill/Segpay | Sin contratos ni credenciales productivas (`PROD-02`, `PROD-03`) | `BLOCKED` |
| Rollback / Pull Request hacia `master` | `001`/`002` reversibles; PR pendiente de autorización | `REQUIRES_APPROVAL` |
