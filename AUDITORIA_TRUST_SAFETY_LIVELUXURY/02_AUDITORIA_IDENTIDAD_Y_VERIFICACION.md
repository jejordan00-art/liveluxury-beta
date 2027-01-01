# 02 — Auditoría de Identidad, Verificación y Anti-Suplantación

- **Controles en los 6 roles (`VIEWER`, `MODEL`, `STUDIO`, `MODERATOR`, `ADMIN`, `SUPER_ADMIN`):**
  - Verificación documental/biométrica delegada a `KycOrchestrator` (`SumsubKycAdapter`, `VeriffKycAdapter`) con 8 estados canónicos.
  - Un usuario nunca puede auto-aprobarse ni reutilizar un `applicantId` de otra cuenta (`403 APPLICANT_ACCOUNT_MISMATCH`).
  - Cuentas suspendidas permanecen bloqueadas aunque tengan KYC previo (`ACCOUNT_SUSPENDED`).
  - `DataGovernanceEngine` suprime identidad legal en perfiles públicos y `PostgresKycRepository` almacena hashes HMAC irreversibles sin fotos crudas.
