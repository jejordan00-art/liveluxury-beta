# 07. Privacidad y Trust & Safety

- **Suites verificadas:**
  - `apps/api/src/legal/legal-acceptance.test.ts` (`1/1 PASS`).
  - `apps/api/src/data-governance/data-governance-engine.test.ts` (`15/15 PASS`).
  - `apps/api/src/compliance/kyc-orchestrator.test.ts` (`1/1 PASS`, 13 escenarios).
  - `apps/api/src/trust-safety/operational-safety-service.test.ts` (`2/2 PASS`).
  - `apps/api/src/support-helpdesk/support-operations-hub.test.ts` (`1/1 PASS`, 15 escenarios).
- **Controles:** Barrera 18+ en backend (`session.isAgeVerified`), denuncias privadas (`403`), bloqueos en backend (`403`), notas internas ocultas, bitácora inmutable, DSR con `TombstoneMarker` y transparencia técnica de `localStorage` en borrador `privacy`.
- **Pendiente externo:** Aprobación jurídica formal y credenciales productivas Sumsub/Veriff (`COMP-01..04`, `PROD-03`).
