# 14 — Plan Operativo para Cerrar PROD-01 en Staging

1. **Paso 1 (En máquina/runner con Docker o Cloud SQL autorizado):** Levantar `docker compose up -d` (o aprovisionar Cloud SQL PostgreSQL 16 + Redis 7 en staging) configurando `DATABASE_URL` y `REDIS_URL` vía Secret Manager / `.env` fuera de Git.
2. **Paso 2:** Ejecutar `ControlledMigrationRunner` (`schema.sql` + `001`..`003`) verificando registros en `schema_migrations`.
3. **Paso 3:** Ejecutar prueba de reinicio controlado del contenedor Node.js y comprobar persistencia de usuarios, wallet/ledger, tickets y moderación en PostgreSQL 16.
4. **Paso 4:** Ejecutar `scripts/pg-backup-restore.sh` contra una base de datos aislada `RESTORE_TEST_DATABASE_URL` y validar conteos e integridad financiera.
5. **Paso 5:** Solo tras evidenciar los pasos 1–4, actualizar `PROD-01` de `PARTIALLY RESOLVED` a `RESOLVED`.
