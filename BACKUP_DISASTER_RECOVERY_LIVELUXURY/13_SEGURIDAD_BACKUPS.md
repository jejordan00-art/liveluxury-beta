# 13. Seguridad de Backups

- **Cifrado en código:** `BusinessContinuityOrchestrationEngine` utiliza `AES-256-GCM` y `DisasterRecoveryEngine` verifica `SHA-256`; migración `002` aplica `NOBYPASSRLS` y `FORCE ROW LEVEL SECURITY`.
- **Protección contra ransomware y eliminación:** En la nube (`PROD-01`), los backups deben almacenarse en cuenta/proyecto separado con inmutabilidad (WORM / Object Lock) y separación de permisos IAM para que una cuenta comprometida no pueda borrar todas las copias.
- **Estado actual:** **`BLOCKED`** en nube por falta de aprovisionamiento GCP.
