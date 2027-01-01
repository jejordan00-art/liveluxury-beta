# 06 — Configuración de Staging y Docker

- **Archivo reproducible creado:** `docker-compose.yml` con versiones fijadas (`postgres:16.6-alpine`, `redis:7.4-alpine`), `healthcheck`, volúmenes persistentes (`pg16_data`, `redis7_data`), red interna (`liveluxury_internal`) y carga automática inicial de `schema.sql` + migraciones `001..003`.
- **Variables añadidas a `.env.example`:** `DATABASE_POOL_MIN`, `DATABASE_POOL_MAX`, `DATABASE_SSL`, `DATABASE_CONNECT_TIMEOUT`, `ENFORCE_STRICT_SESSION_AUTH=true`, `PAYMENT_MODE=sandbox`, `REAL_PAYMENTS_ENABLED=false`, `BROADCAST_ENABLED=false` (sin credenciales reales).
- **Limitación verificada en este host:** `docker`, `psql`, `pg_dump`, `pg_restore`, `redis-cli` y `gcloud` no están instalados (`False`), por lo que el arranque vivo de contenedores y la conexión a staging quedan **BLOQUEADOS** en este entorno local.
