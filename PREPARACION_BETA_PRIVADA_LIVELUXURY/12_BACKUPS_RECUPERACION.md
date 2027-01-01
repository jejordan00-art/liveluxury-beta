# 12. Backups y Recuperación

- **Implementado en código:** Migraciones reversibles `001` y `002` (`packages/database/migrations/`), `TombstoneMarker` en `DataGovernanceEngine` para coherencia ante copias inmutables y `SettlementSchedulingPayoutEngine` con estados auditables.
- **Limitación actual (`BLOCKED` en vivo):** No existen backups ni pruebas de restauración reales ejecutadas sobre Cloud SQL PostgreSQL 16 o Redis 7 en GCP porque dichas instancias aún no están aprovisionadas (`PROD-01`).
- **Criterio:** No almacenar datos reales de usuarios externos hasta contar con Cloud SQL y política de backup/restore verificada en vivo.
