# 07. Protección de Modelos y Estudios

## Mecanismos Verificados
- **KYC/KYB y Edad 18+:** `KycOrchestrator` (`apps/api/src/compliance/kyc-orchestrator.ts`) gestiona 8 estados canónicos (`NOT_STARTED` .. `VERIFIED`, `REJECTED`, `MANUAL_REVIEW`) y bloquea publicación/operación sin verificación aprobada.
- **Consentimiento y Representación:** `AgencyTalentEngine` (`apps/api/src/agency-talent/agency-talent-engine.ts`) exige aceptación voluntaria de la modelo con contrato SHA-256, límites de comisión (`5%–35%`), revocación granular de permisos, desvinculación inmediata (con protección IDOR) y consentimiento explícito de ambos creadores en colaboraciones.
- **Privacidad de identidad:** `DataGovernanceEngine.sanitizeCreatorProfileForPublic` oculta identidad legal y conserva únicamente el nombre artístico.
- **Trust & Safety:** `OperationalSafetyService` (`apps/api/src/trust-safety/operational-safety-service.ts`) protege denuncias privadas (`403 FORBIDDEN_FOREIGN_REPORT`), bloqueos en backend (`403 FORBIDDEN_SELF_UNBLOCK`), moderación proporcional y registro inmutable.

## Brechas
- Las credenciales productivas de Sumsub/Veriff (`PROD-03`) no están contratadas ni activadas.
- Los consentimientos y contratos digitales generados en sandbox requieren validación jurídica formal para su validez contractual en cada jurisdicción.
- **Estado:** Controles técnicos `PASS` en sandbox; `BLOCKED` en KYC productivo y `NEEDS_LEGAL_REVIEW` en validez contractual.
