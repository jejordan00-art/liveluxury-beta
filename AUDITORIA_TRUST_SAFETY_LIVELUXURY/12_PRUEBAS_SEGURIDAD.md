# 12 — Pruebas de Seguridad Ejecutadas

Cubiertas en `apps/api/src/trust-safety/operational-safety-service.test.ts` (`2/2`), `auth-http-security.test.ts` (`9/9`), `legal-acceptance.test.ts` (`1/1`), `ledger-controller.test.ts` (`6/6`) y `financial-audit.test.ts` (`2/2`):
1. Registro y lectura privada de denuncias (`403 FORBIDDEN_FOREIGN_REPORT`).
2. Bloqueos y desbloqueos en backend (`403 FORBIDDEN_SELF_UNBLOCK` si el bloqueado intenta desbloquearse).
3. Moderación proporcional (`403` a `VIEWER`, `200` a `MODERATOR`).
4. Protección de conversaciones, billeteras, 20 propinas concurrentes e idempotencia de webhooks.
5. Auditoría administrativa inmutable (`403 IMMUTABLE_AUDIT_LOG`).
6. Verificación de widget VIP limpio (sin `750 TEST` ni `Probar Recarga Válida` en vistas públicas).
