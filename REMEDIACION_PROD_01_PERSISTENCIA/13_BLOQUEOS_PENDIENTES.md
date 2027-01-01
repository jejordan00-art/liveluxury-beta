# 13 — Bloqueos Pendientes de PROD-01

1. **Ausencia de binarios y runtime en este host:** `psql`, `pg_dump`, `pg_restore`, `redis-cli`, `redis-server`, `docker` y `gcloud` no están instalados (`False`).
2. **Sin instancias vivas de PostgreSQL 16 ni Redis 7 en Staging:** No existe autorización para crear recursos cloud de pago ni credenciales de Cloud SQL / Memorystore conectadas.
3. **Prueba real de `pg_dump` / `pg_restore`:** Pendiente de ejecución en un entorno con PostgreSQL 16 activo.

Por estas razones verificables, **`PROD-01` NO puede declararse cerrado (`RESOLVED`)** y se clasifica honestamente como **`PARTIALLY RESOLVED`** (código, migraciones, adaptadores, Docker Compose, script de backup y pruebas locales listos; validación viva en staging **`BLOCKED`**).
