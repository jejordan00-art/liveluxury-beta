# 12. Disaster Recovery Plan (DRP — Procedimiento Paso a Paso)

1. **Detección y Declaración:** Verificar `/health` y alertas; declarar incidente `P0`/`P1` en `ControlledBetaLaunchEngine`.
2. **Aislamiento:** Mantener `REAL_PAYMENTS_ENABLED=false` y `BROADCAST_ENABLED=false`; revocar sesiones comprometidas (`authService.revokeToken`).
3. **Selección y Verificación del Backup:** Seleccionar snapshot íntegro previo al incidente y validar `SHA-256` / etiqueta `AES-256-GCM`.
4. **Restauración en Entorno Aislado:** Restaurar Cloud SQL (PITR) o ejecutar migraciones base (`packages/database/schema.sql`, `001_roles_indexes_rls.sql`, `002_least_privilege_rls.sql`).
5. **Validación de Seguridad y Funcionalidad:**
   - `node --experimental-strip-types --test apps/api/src/business-continuity/business-continuity-engine.test.ts apps/api/src/disaster-recovery/disaster-recovery-engine.test.ts`
   - `npm test`
   - `apps\ai-service\.venv\Scripts\python.exe -m unittest apps\ai-service\tests\test_api.py -v`
6. **Reapertura Controlada y Post-Mortem:** Verificar cuadre financiero (`commercial-financial-audit.test.ts`) y documentar incidente.
