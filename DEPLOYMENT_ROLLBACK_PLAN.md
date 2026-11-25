# Plan de Rollback ante Despliegue Defectuoso (Escenario 8)

- Validado en staging sin migraciones destructivas (`destructiveMigrationUsed: false`, `postRollbackHealthOk: true`).
- Cuando un rollback implique pérdida de datos, se aplica recuperación hacia adelante (roll-forward).
