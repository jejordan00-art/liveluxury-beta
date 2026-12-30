# 11 — Backup y Recuperación ante Desastres

**Estado de ejecución de prueba de restauración:** `BLOCKED` (sin Cloud SQL ni `psql`/`gcloud` disponibles localmente; no se declara un backup recuperable sin restauración probada).

## Política Objetivo
- **Frecuencia y Retención:** Backup automático diario (`03:00` UTC) + PITR continuo (`WAL`), retención 7 días en staging / 30 días en producción.
- **Cifrado y Acceso:** Google Cloud KMS, acceso restringido a `sa-db-migrator@` / administradores autorizados.
- **RPO / RTO:** `RPO <= 5 min` (PITR), `RTO <= 30 min` en instancia aislada.
- **Validación pendiente:** Ejecutar `gcloud sql backups restore` hacia una instancia aislada y verificar conteos de las 26 tablas + ecuación `SUM(debit) == SUM(credit)`.
