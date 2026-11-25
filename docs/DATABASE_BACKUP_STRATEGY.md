# Estrategia de Backups de Base de Datos

- Backups cifrados con validación de hash SHA-256 (`createSyntheticBackup`).
- **Transparencia PITR:** `pitrSupportedInCurrentInfra: false`; no se declara recuperación a punto en el tiempo hasta configurar WAL archiving continuo en producción.
