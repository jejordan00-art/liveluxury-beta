# 04 — Flujo de Verificación y Mayoría de Edad 18+

1. El usuario inicia sesión autenticada en backend.
2. `KycOrchestrator.startVerificationSession` verifica que la cuenta no esté suspendida y genera una sesión efímera con `SumsubKycAdapter` o `VeriffKycAdapter`.
3. El usuario completa el flujo documental/biométrico en el SDK del proveedor (sin almacenar fotografías crudas en LiveLuxury).
4. El proveedor envía el webhook firmado; LiveLuxury valida firma, `eventId` (idempotencia), `applicantId` vinculado a `externalUserId` y timestamp (`eventTimestampMs`).
5. Si el proveedor no confirma `ageVerified18Plus === true`, el usuario **nunca** pasa a `VERIFIED` (se deriva a `MANUAL_REVIEW`), impidiendo usar casillas simples de declaración de edad como sustituto.
6. `canAccessRestrictedCommercialFeatures` bloquea cuentas no verificadas o suspendidas.
