# 10. Infraestructura

- **Suite verificada:** `packages/database/database-infra.test.ts` (**4/4 PASS** en `9.6286ms`).
- **Configuración revisada:** `render.yaml` (`ENFORCE_STRICT_SESSION_AUTH=true`, `PAYMENT_MODE=sandbox`, `REAL_PAYMENTS_ENABLED=false`, `BROADCAST_ENABLED=false`), `Dockerfile`, `.dockerignore`, `.github/workflows/ci-release-pipeline.yml`, migraciones `001` y `002` (`NOBYPASSRLS`, `FORCE ROW LEVEL SECURITY`).
- **Bloqueos externos:** No se modificó ni desplegó infraestructura productiva; Cloud SQL PG 16, Redis 7, GCP IAM, Secret Manager y backups/restore en vivo permanecen `BLOCKED` (`PROD-01`).
