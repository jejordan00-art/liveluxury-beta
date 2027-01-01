# 08. Plan de Recuperación y Rollback

1. **Revertir un commit en rama de trabajo:** `git revert <commit_sha>` (preserva historial auditable sin reescribir historia compartida).
2. **Revertir una versión en Cloud Run / Docker:** Redirigir tráfico `100%` a la revisión inmutable previa saludable (`gcloud run services update-traffic` en entorno autorizado).
3. **Restaurar una configuración:** Restaurar revisión previa de variables en `render.yaml` / Secret Manager manteniendo `ENFORCE_STRICT_SESSION_AUTH=true`, `PAYMENT_MODE=sandbox`, `REAL_PAYMENTS_ENABLED=false` y `BROADCAST_ENABLED=false`.
4. **Recuperar base de datos:** Ejecutar scripts de rollback reversibles `packages/database/migrations/002_least_privilege_rls.down.sql` / `001_roles_indexes_rls.down.sql` (sin `DROP TABLE`) o restaurar snapshot PITR en Cloud SQL cuando esté aprovisionado (`PROD-01`).
