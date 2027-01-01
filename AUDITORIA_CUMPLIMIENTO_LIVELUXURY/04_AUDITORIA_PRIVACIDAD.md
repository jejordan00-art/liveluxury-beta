# 04. Auditoría de Política de Privacidad y Tratamiento de Datos

## Evidencia Técnica (`DataGovernanceEngine` + `LegalAcceptanceService`)
- `apps/api/src/data-governance/data-governance-engine.ts` (Fase 43) conectado en `apps/api/src/main.ts` (líneas 5931–6066) implementa:
  - Inventario y clasificación de 10 niveles (`PUBLIC`, `INTERNAL`, `CONFIDENTIAL`, `PERSONAL`, `FINANCIAL_SENSITIVE`, `IDENTITY_RESTRICTED`, `BIOMETRIC_RESTRICTED`, `PRIVATE_MEDIA`, `SECURITY_INFO`, `SECRETS_CREDENTIALS`).
  - Sanitización de perfil público de creadoras (`sanitizeCreatorProfileForPublic`) y enmascaramiento de suscripciones privadas (`sanitizeViewerProfile`).
  - Registro y revocación de consentimientos con IP enmascarada (`registerConsent`, `revokeConsent`).
  - Cortafuegos de privacidad para IA (`filterAiPrompt`) y sanitización de logs (`redactLogPayload`).
- En pagos (`CommercialPaymentOrchestrator`) se rechaza tarjeta cruda (`rawCardNumber` → `400`). En KYC (`SumsubKycAdapter` / `Veriff`), la UI declara conservación de hashes HMAC y estado sin almacenar fotos de documentos localmente.

## Brechas Documentales y Jurídicas
- El borrador `PRIVACY_POLICY` (`1.0.0-beta`) tiene `requiresLegalReview: true` y carece de razón social, domicilio, correo de privacidad, base jurídica detallada por jurisdicción y tabla formal de plazos de conservación aprobados.
- **Estado:** `NEEDS_LEGAL_REVIEW` (controles técnicos `PASS`; texto jurídico y bases legales formales pendientes).
