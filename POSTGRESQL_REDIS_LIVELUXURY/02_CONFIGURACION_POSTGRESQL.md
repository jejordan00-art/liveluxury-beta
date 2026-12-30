# 02 — Configuración de PostgreSQL 16 (Google Cloud SQL)

**Estado:** `BLOQUEADA_EXTERNA` (pendiente de acceso GCP y aprobación presupuestaria; comandos reproducibles preparados).

## Especificación Recomendada para Staging
- **Motor:** `POSTGRES_16`
- **Región:** `us-east1`
- **Tier inicial staging:** `db-custom-2-4096` (2 vCPU, 4 GB RAM) — escalable sin downtime a `db-custom-4-16384` o HA `REGIONAL` en producción.
- **Almacenamiento:** 20 GB SSD con `--storage-auto-increase` habilitado.
- **Red y Cifrado:** Sin IP pública (`--no-assign-ip`), VPC privada (`--network=default`), `--require-ssl` obligatorio.
- **Backups y Mantenimiento:** Backups diarios automáticos (`03:00` UTC), PITR habilitado (`--enable-point-in-time-recovery`), retención mínima 7 días en staging / 30 días en producción, ventana de mantenimiento domingo `04:00` UTC.

## Comandos `gcloud` Reproducibles (Requieren `roles/cloudsql.admin` y `roles/secretmanager.admin`)
```bash
gcloud sql instances create liveluxury-pg16-staging \
  --database-version=POSTGRES_16 \
  --region=us-east1 \
  --tier=db-custom-2-4096 \
  --storage-type=SSD \
  --storage-size=20GB \
  --storage-auto-increase \
  --no-assign-ip \
  --network=default \
  --require-ssl \
  --backup-start-time=03:00 \
  --enable-point-in-time-recovery \
  --retained-backups-count=7

gcloud sql databases create liveluxury_staging --instance=liveluxury-pg16-staging
gcloud sql users create liveluxury_app --instance=liveluxury-pg16-staging --password="<SECRET_FROM_SECRET_MANAGER>"
```
- **Nota de seguridad:** El backend se conecta exclusivamente con `liveluxury_app` (`NOBYPASSRLS`), nunca con `postgres`.
