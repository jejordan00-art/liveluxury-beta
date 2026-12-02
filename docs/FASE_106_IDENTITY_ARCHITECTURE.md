# FASE 106 — Identity Verification & Secure Onboarding Architecture 87.0

- **Motor Canónico:** `IdentityOnboardingComplianceEngine` (`apps/api/src/identity-onboarding/identity-onboarding-engine.ts`), reutilizando `IdentityConsentEngine` (Fase 71) y `ProductionHardeningSuperAdminEngine` (Fase 101) sin duplicar autenticación, Identity Shield ni Consent Lifecycle.
- **API REST:** 7 endpoints bajo `/api/v1/identity-onboarding/*` (`overview`, `register`, `upload-doc`, `webhook`, `review`, `copilot`, `demonstration`) en `apps/api/src/main.ts`.
- **Registro Seguro:** Bloqueo `HTTP 403` ante registro público de `ADMIN` / `SUPER_ADMIN`, invitación obligatoria para `MODERATOR`, y bloqueo de creadores menores de 18 años.
