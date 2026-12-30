# 07 — Backups, Retención y Restauración (PostgreSQL 16)

**Estado de ejecución en nube:** `BLOQUEADA_EXTERNA` (pendiente de provisión de Cloud SQL).

## Política Definida
- **Frecuencia:** Backup automático diario a las `03:00` UTC + Write-Ahead Log (WAL) continuo para Point-in-Time Recovery (PITR).
- **Retención:** 7 días en staging / 30 días en producción comercial.
- **Cifrado y Ubicación:** Cifrado en reposo gestionado por Google Cloud KMS en `us-east1` (sin copias en texto plano en máquinas locales).
- **RPO / RTO objetivo:** `RPO <= 5 minutos` (con PITR) / `RTO <= 30 minutos` mediante restauración a instancia aislada.

## Procedimiento de Prueba de Restauración (Obligatorio antes de Producción)
1. Clonar/restaurar a una instancia aislada (`liveluxury-pg16-restore-test`) con `gcloud sql backups restore` o `gcloud sql instances clone --point-in-time`.
2. Verificar conteos e integridad de `wallets`, `ledger_transactions` (balance Débito == Crédito) y políticas RLS.
3. Destruir la instancia temporal tras certificar la restauración.
