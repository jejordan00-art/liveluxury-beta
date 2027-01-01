# 06. Procedimientos de Gestión de Usuarios

- **Registro y 18+:** Validación en backend (`POST /api/v1/auth/register`), `isAgeVerified: true`, aceptación legal explícita (`LegalAcceptanceService`) e `inviteCode` cuando `PRIVATE_BETA_INVITE_ONLY=true`.
- **KYC Modelos/Estudios:** `KycOrchestrator` (`Sumsub`/`Veriff` sandbox; `PROD-03` pendiente para real). No marcar verificada ninguna cuenta sin evidencia aprobada.
- **Recuperación:** `EmailQueueAndSecurityService.requestPasswordResetAntiEnumeration` (`202` genérico, sin revelar existencia del correo; envío SMTP externo `BLOCKED` por `PROD-03`).
- **Suspensión, Revocación y Eliminación:** `AuthService.suspendUser` invalida sesiones activas; `DataGovernanceEngine.submitDataSubjectRequest` (`ERASURE` + `TombstoneMarker`) sujeto a validación jurídica de retención (`COMP-04`).
- **Apelaciones:** Ticket asignado y revisado por rol distinto al que impuso la sanción.
