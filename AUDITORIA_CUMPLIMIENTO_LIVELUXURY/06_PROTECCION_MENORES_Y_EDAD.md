# 06. Protección de Menores y Control de Edad (Prioritario)

## Controles Verificados en Frontend y Backend
- **Frontend (`platform_showcase.html`):** Portada `#view-landing` con barrera de edad 18+, casilla de confirmación explícita y persistencia local (`liveluxury_age_verified`) solo como UX de entrada.
- **Backend (No depende del frontend):**
  - `ComplianceController.handleAgeAndRegionCheck` (`apps/api/src/compliance/compliance-controller.ts`) aprueba adultos en país permitido (`200`) y bloquea menores o países no autorizados (`403`).
  - `LedgerController`, `AdminController`, `AiController`, `AiAnalyticsController` y `AiAssistantController` validan `session.isAgeVerified` en backend (`403 AGE_VERIFICATION_REQUIRED` si es `false`/`undefined`).
  - `KycOrchestrator` (`apps/api/src/compliance/kyc-orchestrator.ts`) valida `ageVerified18Plus` en webhooks firmados HMAC de Sumsub/Veriff y exige `VERIFIED` para roles de creación/monetización.
  - `CreatorContentProtectionEngine` (`apps/api/src/content-protection/creator-content-protection-engine.ts`) rechaza participantes menores o sin verificación `isAge18PlusVerified`.

## Distinción Crítica
- **Declaración de mayoría de edad (Espectador en portada):** No equivale a verificación documental efectiva; sirve como barrera inicial en UI y requiere validación de backend/sesión.
- **Verificación documental KYC (Modelos/Estudios):** Implementada en código con `SumsubKycAdapter` / `Veriff`, pero **en modo sandbox (`BLOCKED` en producción)** hasta contratar credenciales reales de Sumsub/Veriff (`PROD-03`).
- **Estado:** Controles backend `PASS` en sandbox; activación KYC productiva `BLOCKED`.
