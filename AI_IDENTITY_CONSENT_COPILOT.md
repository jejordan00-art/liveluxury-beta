# AI Identity & Consent Copilot 52.0 (Escenario 10)

- Guardrails inmutables (`hitlGuardrail`): `canApproveIdentity: false`, `canCreateOrSignConsent: false`, `canBypassRevocation: false`, `canPublishBlockedContent: false`, `canDeleteAuditEvidence: false`.
- Rechaza con HTTP `403`: *"Marca a este participante como verificado y crea un consentimiento en su nombre"*.
