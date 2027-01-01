# 11. Resiliencia y Recuperación

## Degradación Controlada Verificada
- **KYC sin proveedor configurado:** `ComplianceController.handleSubmitKyc` responde `503 PROVIDER_NOT_CONFIGURED` en modo `UNCONFIGURED` sin conceder acceso.
- **Base de datos en modo estricto:** `postgres-adapter.ts` falla cerrado (`strict=true`) en producción si falta contexto/conexión.
- **Correo transaccional:** `TransactionalEmailService` opera con `NoopSandboxEmailAdapter` y cola con backoff exponencial (`email-queue-service.ts`) sin bloquear flujos principales.
- **Salud y recuperación (`Fase 133`):** `realtime-ops-133-engine.test.ts` valida detección de errores repetidos y recuperación segura (`2/2` PASS).

## Brechas de Backups y Recuperación en Vivo
- **Backups/Restore reales en Cloud SQL / Redis:** No probados en vivo por ausencia de infraestructura GCP conectada (`PROD-01` -> `BLOCKED`).
