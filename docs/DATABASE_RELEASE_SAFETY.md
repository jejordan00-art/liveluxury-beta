# Gestión Segura de Cambios de Base de Datos

- Patrón Expand -> Migrate -> Verify -> Contract; respaldo obligatorio previo; prohibición de migraciones destructivas sin aprobación; rollback bloqueado con `IRREVERSIBLE_MIGRATION_REQUIRES_BACKUP_RESTORE` si la migración no es reversible.
