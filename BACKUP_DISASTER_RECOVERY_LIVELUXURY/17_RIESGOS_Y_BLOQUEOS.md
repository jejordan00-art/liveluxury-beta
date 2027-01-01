# 17. Riesgos y Bloqueos

1. **`PROD-01` (`CRITICAL` / `BLOCKED`):** Sin Cloud SQL PostgreSQL 16, Redis 7, Secret Manager ni Object Storage aprovisionados; **ninguna restauración real en nube ha sido ejecutada**.
2. **`COMP-04` (`HIGH` / `NEEDS_LEGAL_REVIEW`):** Sin tabla jurídica aprobada de retención para definir ventanas de expiración/purga de backups.
3. **Persistencia en memoria sin DB:** Un reinicio del proceso actual en modo sandbox sin PostgreSQL externo borra los datos en memoria.
