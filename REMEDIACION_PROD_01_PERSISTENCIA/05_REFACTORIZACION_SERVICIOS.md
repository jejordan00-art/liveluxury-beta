# 05 — Refactorización de Servicios y Repositorios

- **Repositorio desacoplado implementado:** `packages/database/persistent-state-repository.ts` (`DomainPersistenceRepository`) + `PostgresLedgerRepository` + `PostgresKycRepository`.
- **Operaciones cubiertas con contrato transaccional:**
  - Usuarios y roles (`upsertUser`, `getUser`).
  - Wallet y Ledger (`recordSandboxLedgerMovement`, `getWalletBalanceCents`): atomicidad, precisión entera en centavos, idempotencia por `idempotencyKey`, rechazo estricto de saldos negativos (`INSUFFICIENT_SANDBOX_BALANCE`), y cero modificación directa del ledger.
  - Tickets de soporte (`saveSupportTicket`, `getSupportTicket`) y reportes de moderación (`saveModerationReport`, `getModerationReport`).
- **Compatibilidad:** Se preservaron las firmas actuales de `AuthService`, `LedgerEngine`, `SupportOperationsHub` y `OperationalSafetyService` para no romper ninguna de las 157 suites existentes.
