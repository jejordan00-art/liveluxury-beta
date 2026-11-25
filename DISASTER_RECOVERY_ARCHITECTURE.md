# Arquitectura de Recuperación ante Desastres y Alta Disponibilidad 46.0

- **Motor Central:** `apps/api/src/disaster-recovery/disaster-recovery-engine.ts` (`DisasterRecoveryEngine`).
- **API REST:** 7 endpoints montados bajo `/api/v1/disaster-recovery/*`.
- **Principios:** Fail-closed en seguridad/edad/finanzas, idempotencia de workers y webhooks, restauración verificada con SHA-256 en laboratorio aislado, Chaos Engineering bloqueado en producción (`403 CHAOS_PROD_FORBIDDEN`) y aprobación humana obligatoria para failover.
