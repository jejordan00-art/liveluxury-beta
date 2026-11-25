# Reporte de Integridad de Backups

- Todo respaldo se sella con SHA-256 y se valida antes de la restauración. Si el hash difiere, la prueba se marca `RESTORE_FAILED`.
