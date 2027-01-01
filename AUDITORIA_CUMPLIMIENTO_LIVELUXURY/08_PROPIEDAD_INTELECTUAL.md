# 08. Propiedad Intelectual y Contenido

## Evidencia Técnica (`CreatorContentProtectionEngine`)
- `apps/api/src/content-protection/creator-content-protection-engine.ts` (Fase 53) implementa:
  - Registro de activos con huella criptográfica `SHA-256` y perceptual `pHash` (64-bit hex) y cálculo de similitud por distancia de Hamming.
  - Registro de titularidad (`CreatorRightsRecord`) validando mayoría de edad 18+ y referencia `usc2257RecordId` de participantes.
  - Enlaces firmados HMAC con expiración (`generateSignedExpiringUrl` / `verifySignedUrl`) y marcas de agua forenses con ID seudónimo sin PII.
  - Registro de incidentes de filtración con cadena de custodia inmutable (`recordLeakIncident`).
  - Redacción de borradores DMCA 512(c) (`prepareTakedownRequest`) con **aprobación humana obligatoria (HITL)** (`signOffTakedown`) y prohibición expresa de acciones jurídicas autónomas por IA (`getAIContentMatchAdvice`).

## Brechas Jurídicas
- Aunque el flujo técnico y los estados (`DETECTADO` .. `RETIRADO_CONFIRMADO`, `EN_APELACION`, `CERRADO`) están implementados y probados (`13/13`), no existe agente DMCA designado ni validación jurídica de que el procedimiento satisfaga requisitos formales de EE. UU. (17 U.S.C. § 512) u otras jurisdicciones.
- **Estado:** Controles técnicos `PASS`; validez legal y designación de agente DMCA `NEEDS_LEGAL_REVIEW`.
