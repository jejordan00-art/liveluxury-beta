# 07 — Gestión de Reembolsos y Reclamaciones Financieras

Implementado en `SupportOperationsHub.submitFinancialClaim` y `decideFinancialClaim`:
- Registra `claimId`, `requesterId`, `transactionId`, `reason`, `evidenceRef`, `assigneeId`, `reviewStatus` (`PENDING | UNDER_REVIEW | APPROVED_SANDBOX_ADJUSTMENT | REJECTED`), `decisionNotes` y `resolvedAt`.
- **Seguridad:** `MODERATOR` recibe `403 FORBIDDEN_FINANCIAL_CLAIM_DECISION`; solo `ADMIN`/`SUPER_ADMIN` dictaminan. **No ejecuta reembolsos reales ni altera saldos automáticamente.**
