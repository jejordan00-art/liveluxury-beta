# 08 — Flujo de Revisión Manual (Human-in-the-Loop)

Implementado en `KycOrchestrator.submitManualReview` (`apps/api/src/compliance/kyc-orchestrator.ts`):
- **Autorización estricta:** Solo `ADMIN` y `SUPER_ADMIN` pueden dictaminar revisión manual; `VIEWER`, `MODEL`, `STUDIO` y `MODERATOR` reciben `403 FORBIDDEN_MANUAL_KYC_APPROVAL`.
- **Campos obligatorios:** `reviewId`, `userId`, `status` (`VERIFIED | REJECTED | RETRY_REQUIRED`), `reason` (`>= 5` caracteres), `ageVerified18Plus` obligatorio si se aprueba, `reviewerId`, `reviewerRole`, `correlationId` y `createdAt`.
- **Privacidad:** El revisor no recibe fotografías crudas innecesarias ni documentos en logs.
