# 15. Automatización de Backups

- **Estado actual:** No existen cron jobs destructivos ni tareas automáticas activas en la nube porque Cloud SQL / GCS no están aprovisionados (`PROD-01` -> `BLOCKED`) y las políticas de retención legal están pendientes (`COMP-04`).
- **Recomendación:** Configurar backups automáticos gestionados en Cloud SQL (diarios + PITR) y verificación automatizada de restauración en instancia efímera **antes** de habilitar cualquier purga automática.
