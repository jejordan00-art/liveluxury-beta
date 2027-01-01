# 04. Control de Acceso por Invitación (`ControlledBetaLaunchEngine` + `main.ts`)

- **Estados implementados en `ControlledBetaLaunchEngine`:** `PENDING`, `REDEEMED` (uso único), `EXPIRED`, `REVOKED` (mediante `revokeInvitation(code)`), además de estados de participante `ACTIVE`, `SUSPENDED`, `REVOKED` (`revokeParticipant`).
- **Bloqueo en backend:** Cuando `PRIVATE_BETA_INVITE_ONLY=true`, `POST /api/v1/auth/register` exige `inviteCode` válido, rechaza registro libre (`403 INVITE_CODE_REQUIRED`), valida correo asignado, rol permitido (nunca `ADMIN`/`SUPER_ADMIN`), expiración a 7 días, mayoría de edad 18+ y aceptación de términos.
- **No se emitieron invitaciones reales ni se enviaron correos externos.**
