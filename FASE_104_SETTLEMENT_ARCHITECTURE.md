# FASE 104 — Settlement Scheduling & Payout Architecture 85.0

- **Motor Canónico:** `SettlementSchedulingPayoutEngine` (`apps/api/src/settlement-scheduling/settlement-scheduling-engine.ts`), completando `FinancialAdminPayoutEngine` (Fase 103), `RevenueAssuranceEngine` (Fase 63) y `ProductionHardeningSuperAdminEngine` (Fase 101) sin duplicar el ledger ni el token engine.
- **Calendarios y Períodos:** `WEEKLY`, `BIWEEKLY`, `MONTHLY` (manejo real de meses de 28/29/30/31 días y bisiestos con `getDaysInMonth`) y `CUSTOM`, con zona horaria IANA (`America/Bogota`).
- **Versionado Contractual:** `updateContractVersion` incrementa la versión solo para períodos futuros, dejando intactas las liquidaciones cerradas (`CLOSED`).
