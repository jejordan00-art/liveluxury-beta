# 05 — PROD-03: KYC Productivo, Verificación de Edad 18+ y Cumplimiento

**Estado:** `BLOCKED_EXTERNAL` (Persistencia KYC con hash HMAC implementada internamente; proveedor biométrico externo pendiente de contratación).

## Controles Internos Verificados
- `packages/database/postgres-kyc-repository.ts`: Almacenamiento de registros KYC mediante hash HMAC irreversible sin guardar documentos crudos en texto plano.
- `apps/api/src/ledger/ledger-controller.ts`: Bloqueo estricto (`403 AGE_VERIFICATION_REQUIRED`) en `handleGetBalance`, `handleFaucet`, `handleTip` y `handleGetTransactions` cuando `isAgeVerified` es falso.
- `apps/api/src/auth/auth-engine.ts`: Evaluación RBAC para impedir transmisiones de modelos sin `kycStatus === 'APPROVED'`.

## Requisitos Externos para Producción
1. **Proveedor KYC/KYB Certificado:** Integración de verificación documental + prueba de vida (liveness) para modelos/estudios y verificación de mayoría de edad (18+) para espectadores según jurisdicción.
2. **Custodia Legal (2257 / GDPR / Habeas Data):** Retención cifrada en bóveda del proveedor o bucket privado con KMS, nunca en el repositorio ni en tablas públicas.
3. **Webhooks de Estado:** Actualización asíncrona (`PENDING -> APPROVED | REJECTED`) firmada y auditada, revocando permisos de transmisión ante expiración o rechazo.

## Criterio de Aceptación
- Flujo completo de verificación con proveedor sandbox externo, rechazo automático de menores/documentos inválidos y auditoría legal aprobada.
